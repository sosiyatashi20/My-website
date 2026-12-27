import { useState } from 'react';
import { Activity, Check, Copy, Play, ShieldAlert, Zap } from 'lucide-react';

interface LiveProbeResponse {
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
}

interface ArbitrumLive {
  probedAt: string;
  rpc: string;
  chainIdDec: number;
  chainIdHex: string;
  gasPriceWei: number;
  gasPriceGwei: number;
  blockNumber: number;
  latencyMs: number;
}

const TARGET_OPTIONS = [
  { key: 'robots', label: 'robots.txt', path: '/robots.txt' },
  { key: 'llms', label: 'llms.txt', path: '/llms.txt' },
  { key: 'skill', label: 'skill.md (84 KB)', path: '/skill.md' },
  { key: 'bounty351', label: 'Bounty #351 /data', path: '/arbitrum/bounty/351/data' },
  { key: 'mcp', label: '/api/mcp', path: '/api/mcp' },
] as const;

const UA_OPTIONS = [
  { key: 'python', label: 'Python-urllib/3.11 (triggers 403!)' },
  { key: 'curl', label: 'curl/7.88.1' },
  { key: 'browser', label: 'Chrome Browser UA' },
] as const;

export function LiveErrorLab() {
  const [target, setTarget] = useState<'robots' | 'llms' | 'skill' | 'bounty351' | 'mcp'>('bounty351');
  const [ua, setUa] = useState<'python' | 'curl' | 'browser'>('python');
  const [method, setMethod] = useState<'GET' | 'POST'>('GET');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<LiveProbeResponse[]>([]);
  const [arbLive, setArbLive] = useState<ArbitrumLive | null>(null);
  const [arbBusy, setArbBusy] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const runProbe = async (
    t: typeof target = target,
    u: typeof ua = ua,
    m: typeof method = method
  ) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: t, ua: u, method: m }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setHistory((prev) => [data, ...prev].slice(0, 6));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Live probe request failed.');
    } finally {
      setLoading(false);
    }
  };

  const checkArbitrum = async () => {
    setArbBusy(true);
    try {
      const res = await fetch('/api/arbitrum-status');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setArbLive(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Arbitrum RPC check failed.');
    } finally {
      setArbBusy(false);
    }
  };

  const copyCommand = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(key);
      window.setTimeout(() => setCopiedCmd(null), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const statusColor = (status: number) => {
    if (status === 200) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    if (status === 403) return 'text-rose-400 border-rose-500/40 bg-rose-500/10';
    if (status === 405) return 'text-amber-300 border-amber-500/40 bg-amber-500/10';
    return 'text-slate-300 border-slate-700 bg-slate-800/50';
  };

  return (
    <section id="chapter-live-lab" className="relative py-20 md:py-28 border-t border-slate-800/70 bg-[#050811] isolate">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono-tabular text-rose-400 mb-2">
              Live Interactive Experience · Not Just a Static Description
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Reproduce every real poidh error right here
            </h2>
            <p className="mt-3 text-slate-300 leading-relaxed">
              This workbench fires genuine live HTTP requests from our server to <span className="font-mono-tabular text-slate-100">poidh.xyz</span> and Arbitrum One RPC right now. Click any preset or customize headers to watch the real <span className="font-mono-tabular text-rose-300">403 (1010)</span>, <span className="font-mono-tabular text-amber-300">405</span>, and <span className="font-mono-tabular text-emerald-300">200</span> responses happen in real time.
            </p>
          </div>
          <button
            type="button"
            disabled={arbBusy}
            onClick={checkArbitrum}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-sky-500/40 text-xs font-mono-tabular text-sky-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Activity className={`w-3.5 h-3.5 ${arbBusy ? 'animate-pulse' : ''}`} />
            {arbBusy ? 'Pinging Arbitrum RPC...' : 'Ping Live Arbitrum RPC'}
          </button>
        </div>

        {/* One-Click Real Error Presets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setTarget('bounty351');
              setUa('python');
              setMethod('GET');
              runProbe('bounty351', 'python', 'GET');
            }}
            className="text-left p-4 rounded-xl glass-panel border-rose-500/35 hover:border-rose-400 transition-colors cursor-pointer disabled:opacity-60"
          >
            <div className="flex items-center gap-2 text-xs font-mono-tabular text-rose-400 mb-1">
              <ShieldAlert className="w-4 h-4" /> Trigger Real 403 Block
            </div>
            <div className="text-sm font-semibold text-white">Python-urllib/3.11 → /data</div>
            <p className="text-xs text-slate-400 mt-1">Watch Cloudflare return 17-byte &quot;error code: 1010&quot; live.</p>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setTarget('mcp');
              setUa('curl');
              setMethod('GET');
              runProbe('mcp', 'curl', 'GET');
            }}
            className="text-left p-4 rounded-xl glass-panel border-amber-500/35 hover:border-amber-400 transition-colors cursor-pointer disabled:opacity-60"
          >
            <div className="flex items-center gap-2 text-xs font-mono-tabular text-amber-300 mb-1">
              <Zap className="w-4 h-4" /> Trigger Real 405 Error
            </div>
            <div className="text-sm font-semibold text-white">GET /api/mcp (curl UA)</div>
            <p className="text-xs text-slate-400 mt-1">Empty 0-byte 405 response despite live MCP server.</p>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setTarget('mcp');
              setUa('curl');
              setMethod('POST');
              runProbe('mcp', 'curl', 'POST');
            }}
            className="text-left p-4 rounded-xl glass-panel border-emerald-500/35 hover:border-emerald-400 transition-colors cursor-pointer disabled:opacity-60"
          >
            <div className="flex items-center gap-2 text-xs font-mono-tabular text-emerald-400 mb-1">
              <Play className="w-4 h-4" /> Compare Real 200 Success
            </div>
            <div className="text-sm font-semibold text-white">POST /api/mcp (initialize)</div>
            <p className="text-xs text-slate-400 mt-1">Live JSON-RPC handshake returning serverInfo &amp; capabilities.</p>
          </button>
        </div>

        {/* Custom Request Composer */}
        <div className="glass-panel rounded-xl p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-[11px] font-mono-tabular text-slate-400 mb-1.5">
                Endpoint on poidh.xyz
              </label>
              <select
                value={target}
                onChange={(e) => {
                  const v = e.target.value as typeof target;
                  setTarget(v);
                  if (v !== 'mcp') setMethod('GET');
                }}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono-tabular text-white focus:outline-none focus:border-sky-400"
              >
                {TARGET_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label} ({o.path})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono-tabular text-slate-400 mb-1.5">
                User-Agent Header
              </label>
              <select
                value={ua}
                onChange={(e) => setUa(e.target.value as typeof ua)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono-tabular text-white focus:outline-none focus:border-sky-400"
              >
                {UA_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono-tabular text-slate-400 mb-1.5">
                HTTP Method
              </label>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-950 border border-slate-700">
                {(['GET', 'POST'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    disabled={m === 'POST' && target !== 'mcp'}
                    onClick={() => setMethod(m)}
                    className={`flex-1 py-1.5 text-xs font-mono-tabular rounded transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                      method === m ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => runProbe()}
              className="w-full py-2.5 px-4 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Zap className="w-3.5 h-3.5" />
              {loading ? 'Sending live request...' : 'Execute Live Probe'}
            </button>
          </div>
          {error && <p className="mt-3 text-xs font-mono-tabular text-rose-400">{error}</p>}
        </div>

        {/* Live Arbitrum One RPC Card */}
        {arbLive && (
          <div className="glass-panel rounded-xl p-4 mb-6 border-sky-500/35 flex flex-wrap items-center justify-between gap-4 text-xs font-mono-tabular">
            <div className="text-sky-300 font-semibold">Live Arbitrum One RPC ({arbLive.latencyMs} ms)</div>
            <div className="flex flex-wrap items-center gap-4 text-slate-200">
              <span>chainId: {arbLive.chainIdDec} ({arbLive.chainIdHex})</span>
              <span>gasPrice: <strong className="text-emerald-400">{arbLive.gasPriceGwei} gwei</strong></span>
              <span>block: #{arbLive.blockNumber.toLocaleString()}</span>
              <span className="text-slate-400">{arbLive.probedAt.slice(11, 19)}Z</span>
            </div>
          </div>
        )}

        {/* Live Probe Transcript Stream */}
        <div className="glass-panel rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-800/80 flex items-center justify-between text-xs font-mono-tabular text-slate-400">
            <span>Live Session Transcript ({history.length} executed right now)</span>
            <span>All CF-Ray suffixes redacted</span>
          </div>
          {history.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              Click one of the 3 presets above or press <span className="text-white font-medium">Execute Live Probe</span> to fire a real request to <span className="font-mono-tabular text-slate-200">poidh.xyz</span> and see the exact status code, latency, and response body live.
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70">
              {history.map((res, idx) => (
                <div key={`${res.timestamp}-${idx}`} className="p-4 md:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-mono-tabular border ${statusColor(res.status)}`}>
                        HTTP {res.status}
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-white">{res.method}</span>
                      <span className="font-mono-tabular text-xs text-sky-300 break-all">{res.url}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-mono-tabular text-slate-400">
                      <span>UA: {res.userAgent}</span>
                      <span>·</span>
                      <span>{res.bytes.toLocaleString()} B</span>
                      <span>·</span>
                      <span className="text-white">{res.latencyMs} ms</span>
                      <button
                        type="button"
                        onClick={() => copyCommand(`${idx}`, res.command)}
                        className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                        aria-label="Copy curl command"
                      >
                        {copiedCmd === `${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <pre className="p-3 rounded-lg bg-[#04070f] border border-slate-800 text-[11px] font-mono-tabular text-slate-200 overflow-x-auto whitespace-pre-wrap break-all max-h-40">
                    {res.snippet || '(empty 0-byte response body)'}
                  </pre>
                  {res.allowMethods && (
                    <div className="mt-2 text-[11px] font-mono-tabular text-amber-300">
                      Access-Control-Allow-Methods: {res.allowMethods}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
