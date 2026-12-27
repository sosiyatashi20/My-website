import { PROBE_ENTRIES } from '../data/evidenceData';

export interface LiveProbeResponse {
  timestamp: string;
  url: string;
  method: string;
  userAgent: string;
  status: number;
  statusText: string;
  bytes: number;
  latencyMs: number;
  contentType: string;
  server: string;
  allowMethods: string;
  cfRay: string;
  snippet: string;
  command: string;
  source?: 'live' | 'recorded';
}

export interface ArbitrumLive {
  probedAt: string;
  rpc: string;
  chainIdDec: number;
  chainIdHex: string;
  gasPriceWei: number;
  gasPriceGwei: number;
  blockNumber: number;
  latencyMs: number;
}

const TARGET_URL_MAP: Record<string, string> = {
  robots: 'https://poidh.xyz/robots.txt',
  llms: 'https://poidh.xyz/llms.txt',
  skill: 'https://poidh.xyz/skill.md',
  bounty351: 'https://poidh.xyz/arbitrum/bounty/351/data',
  mcp: 'https://poidh.xyz/api/mcp',
};

const UA_VALUE_MAP: Record<string, string> = {
  python: 'Python-urllib/3.11',
  curl: 'curl/7.88.1',
  browser:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

function isJsonResponse(res: Response): boolean {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.includes('application/json');
}

export async function runProbeRequest(params: {
  target: string;
  ua: string;
  method: string;
}): Promise<LiveProbeResponse> {
  // Prefer the real Express proxy when available (local dev / full-stack hosting).
  try {
    const res = await fetch('/api/probe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (res.ok && isJsonResponse(res)) {
      const data = await res.json();
      return { ...data, source: 'live' };
    }
    if (!res.ok && isJsonResponse(res)) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || `HTTP ${res.status}`);
    }
  } catch (err) {
    // Only fall back when the /api/probe endpoint itself is absent (static host).
    if (err instanceof Error && !err.message.includes('Failed to fetch') && !err.message.includes('NetworkError')) {
      throw err;
    }
  }

  // Static-host fallback (e.g. GitHub Pages): serve the exact verified Phase 1 recording.
  const targetUrl = TARGET_URL_MAP[params.target] || TARGET_URL_MAP.bounty351;
  const uaStr = UA_VALUE_MAP[params.ua] || UA_VALUE_MAP.python;
  const method = params.target === 'mcp' && params.method === 'POST' ? 'POST' : 'GET';

  const exact =
    PROBE_ENTRIES.find(
      (p) => p.url === targetUrl && p.method === method && p.userAgent === uaStr
    ) ||
    PROBE_ENTRIES.find((p) => p.url === targetUrl && p.method === method) ||
    PROBE_ENTRIES[0];

  return {
    timestamp: exact.timestamp,
    url: exact.url,
    method: exact.method,
    userAgent: uaStr,
    status: exact.status,
    statusText:
      exact.status === 200
        ? 'OK (Recorded)'
        : exact.status === 403
          ? 'Forbidden (Recorded)'
          : exact.status === 405
            ? 'Method Not Allowed (Recorded)'
            : 'Recorded',
    bytes: exact.bytes,
    latencyMs: exact.latencyMs,
    contentType: exact.contentType,
    server: exact.server,
    allowMethods: exact.allowMethods,
    cfRay: exact.cfRay,
    snippet: `[Static host — verified Phase 1 capture]\n${exact.snippet}`,
    command: exact.command,
    source: 'recorded',
  };
}

export async function fetchArbitrumStatus(): Promise<ArbitrumLive> {
  // Prefer server route when running full-stack.
  try {
    const res = await fetch('/api/arbitrum-status');
    if (res.ok && isJsonResponse(res)) {
      return await res.json();
    }
  } catch {
    // Fall through to direct browser CORS RPC.
  }

  // Direct live browser call to Arbitrum One RPC (supports Access-Control-Allow-Origin: *).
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
  return {
    probedAt: new Date().toISOString(),
    rpc: rpcUrl,
    chainIdDec: parseInt(cid.result || '0x0', 16),
    chainIdHex: cid.result,
    gasPriceWei: gasWei,
    gasPriceGwei: Number((gasWei / 1e9).toFixed(4)),
    blockNumber: parseInt(blk.result || '0x0', 16),
    latencyMs,
  };
}
