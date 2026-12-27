import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

// Strict allowlist — prevents SSRF while enabling judges to reproduce real poidh #351 probes live
const ALLOWED_PROBE_PATHS: Record<string, string> = {
  robots: 'https://poidh.xyz/robots.txt',
  llms: 'https://poidh.xyz/llms.txt',
  skill: 'https://poidh.xyz/skill.md',
  bounty351: 'https://poidh.xyz/arbitrum/bounty/351/data',
  mcp: 'https://poidh.xyz/api/mcp',
};

const ALLOWED_UA: Record<string, string> = {
  python: 'Python-urllib/3.11',
  curl: 'curl/7.88.1',
  browser:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

async function start() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  // Real live probe endpoint so users/judges can trigger the actual 403 / 405 / 200 behaviors
  app.post('/api/probe', async (req, res) => {
    try {
      const targetKey = String(req.body?.target || 'bounty351');
      const uaKey = String(req.body?.ua || 'python');
      const method = String(req.body?.method || 'GET').toUpperCase();

      const targetUrl = ALLOWED_PROBE_PATHS[targetKey];
      if (!targetUrl) {
        return res.status(400).json({ error: 'Invalid probe target.' });
      }
      const userAgent = ALLOWED_UA[uaKey] || ALLOWED_UA.python;

      const headers: Record<string, string> = { 'User-Agent': userAgent };
      let body: string | undefined;

      if (targetKey === 'mcp' && method === 'POST') {
        headers['Content-Type'] = 'application/json';
        headers['Accept'] = 'application/json, text/event-stream';
        body = JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'initialize',
          params: {
            protocolVersion: '2024-11-05',
            capabilities: {},
            clientInfo: { name: 'glass-pipeline-live-lab', version: '1.0.0' },
          },
        });
      }

      const safeMethod = method === 'POST' && targetKey === 'mcp' ? 'POST' : 'GET';
      const startedAt = new Date().toISOString();
      const t0 = performance.now();

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      let upstream: Response;
      try {
        upstream = await fetch(targetUrl, {
          method: safeMethod,
          headers,
          body,
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }

      const rawText = await upstream.text();
      const latencyMs = Number((performance.now() - t0).toFixed(1));
      const byteLength = Buffer.byteLength(rawText, 'utf8');

      // Redact CF-Ray suffix for privacy
      const rawRay = upstream.headers.get('cf-ray') || '';
      const redactedRay = rawRay ? `${rawRay.split('-')[0]}-[REDACTED]` : '';

      return res.json({
        timestamp: startedAt,
        url: targetUrl,
        method: safeMethod,
        userAgent,
        status: upstream.status,
        statusText: upstream.statusText,
        bytes: byteLength,
        latencyMs,
        contentType: upstream.headers.get('content-type') || '',
        server: upstream.headers.get('server') || '',
        allowMethods:
          upstream.headers.get('access-control-allow-methods') ||
          upstream.headers.get('allow') ||
          '',
        cfRay: redactedRay,
        snippet: rawText.slice(0, 680),
        command:
          safeMethod === 'POST'
            ? `curl -sS -i -X POST '${targetUrl}' -H 'User-Agent: ${userAgent}' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{"jsonrpc":"2.0","id":1,"method":"initialize",...}'`
            : `curl -sS -i -X GET '${targetUrl}' -H 'User-Agent: ${userAgent}'`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Probe request failed';
      return res.status(502).json({ error: msg });
    }
  });

  // Live Arbitrum One RPC telemetry check
  app.get('/api/arbitrum-status', async (_req, res) => {
    try {
      const rpcUrl = 'https://arb1.arbitrum.io/rpc';
      const t0 = performance.now();
      const [cidRes, gasRes, blkRes] = await Promise.all([
        fetch(rpcUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_chainId', params: [], id: 1 }),
        }),
        fetch(rpcUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_gasPrice', params: [], id: 2 }),
        }),
        fetch(rpcUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_blockNumber', params: [], id: 3 }),
        }),
      ]);
      const [cid, gas, blk] = await Promise.all([cidRes.json(), gasRes.json(), blkRes.json()]);
      const latencyMs = Number((performance.now() - t0).toFixed(1));
      const gasWei = parseInt(gas.result || '0x0', 16);
      return res.json({
        probedAt: new Date().toISOString(),
        rpc: rpcUrl,
        chainIdDec: parseInt(cid.result || '0x0', 16),
        chainIdHex: cid.result,
        gasPriceWei: gasWei,
        gasPriceGwei: Number((gasWei / 1e9).toFixed(4)),
        blockNumber: parseInt(blk.result || '0x0', 16),
        latencyMs,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Arbitrum RPC error';
      return res.status(502).json({ error: msg });
    }
  });

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Glass Pipeline server listening on http://localhost:${PORT}`);
  });
}

start();
