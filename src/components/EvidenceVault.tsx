import { useMemo, useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import {
  AUDIT_GENERATED_AT,
  LLMS_TXT,
  MCP_TOOLS,
  PROBE_ENTRIES,
  REDACTION_POLICY,
  ROBOTS_TXT,
} from '../data/evidenceData';

type FilterKey = 'all' | '200' | '403' | '405' | 'mcp';

export function EvidenceVault() {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeDoc, setActiveDoc] = useState<'robots' | 'llms' | 'mcp'>('robots');

  const filtered = useMemo(() => {
    return PROBE_ENTRIES.filter((p) => {
      if (filter === '200') return p.status === 200;
      if (filter === '403') return p.status === 403;
      if (filter === '405') return p.status === 405;
      if (filter === 'mcp') return p.url.includes('/api/mcp');
      return true;
    });
  }, [filter]);

  const maxLatency = useMemo(
    () => Math.max(...PROBE_ENTRIES.map((p) => p.latencyMs), 1),
    []
  );

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable in restricted sandbox
    }
  };

  const fullLogText = useMemo(
    () =>
      filtered
        .map(
          (p) =>
            `[${p.timestamp}] $ ${p.command}\n  -> HTTP ${p.status} | ${p.bytes} B | ${p.latencyMs} ms | UA=${p.userAgent}\n  -> ${p.snippet.replace(/\n/g, ' ').slice(0, 140)}`
        )
        .join('\n\n'),
    [filtered]
  );

  const statusTone = (status: number) => {
    if (status === 200) return 'text-emerald-400 border-emerald-500/35 bg-emerald-500/10';
    if (status === 403) return 'text-rose-400 border-rose-500/35 bg-rose-500/10';
    if (status === 405) return 'text-amber-300 border-amber-500/35 bg-amber-500/10';
    return 'text-slate-300 border-slate-700 bg-slate-800/40';
  };

  return (
    <section id="chapter-vault" className="relative py-20 md:py-28 border-t border-slate-800/70 bg-[#050811] isolate">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono-tabular text-rose-400 mb-2">
              03. Annotated Terminal & Evidence Vault
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Real HTTP 403, 405, and 200 probes — zero fabrications
            </h2>
            <p className="mt-3 text-slate-300 leading-relaxed">
              Every probe below ran live against <span className="font-mono-tabular text-slate-100">poidh.xyz</span> on{' '}
              <span className="font-mono-tabular text-slate-100">{AUDIT_GENERATED_AT.slice(0, 19)}Z</span>. Notice how{' '}
              <span className="font-mono-tabular text-rose-300">Python-urllib/3.11</span> hits a Cloudflare{' '}
              <span className="font-mono-tabular text-rose-300">error code: 1010</span> wall on all 5 endpoints even though{' '}
              <span className="font-mono-tabular text-slate-100">robots.txt</span> says AI agents are welcome.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy('all', fullLogText)}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono-tabular text-slate-200 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {copiedId === 'all' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedId === 'all' ? 'Copied logs' : 'Copy filtered log'}
          </button>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-950/90 rounded-lg border border-slate-800">
            {[
              { key: 'all', label: `All (${PROBE_ENTRIES.length})` },
              { key: '200', label: 'HTTP 200' },
              { key: '403', label: '403 Blocked' },
              { key: '405', label: '405 Method' },
              { key: 'mcp', label: '/api/mcp' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key as FilterKey)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === item.key ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="text-xs font-mono-tabular text-slate-400">{REDACTION_POLICY}</p>
        </div>

        {/* Annotated Probe Rows with Latency Bars */}
        <div className="glass-panel rounded-xl overflow-hidden mb-8">
          <div className="divide-y divide-slate-800/70">
            {filtered.map((p, i) => {
              const rowKey = `row-${i}`;
              const widthPct = Math.max(6, Math.round((p.latencyMs / maxLatency) * 100));
              const barColor =
                p.status === 200 ? '#10B981' : p.status === 403 ? '#F43F5E' : '#F5B841';
              return (
                <div key={`${p.url}-${p.userAgent}-${p.method}-${i}`} className="p-4 md:p-5 hover:bg-slate-900/50 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-mono-tabular border ${statusTone(p.status)}`}>
                        HTTP {p.status}
                      </span>
                      <span className="font-mono-tabular text-xs font-semibold text-white">{p.method}</span>
                      <span className="font-mono-tabular text-xs text-sky-300 break-all">{p.url}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-mono-tabular text-slate-400 shrink-0">
                      <span>{p.userAgent}</span>
                      <span>·</span>
                      <span>{p.bytes.toLocaleString()} B</span>
                      <span>·</span>
                      <span className="text-slate-200">{p.latencyMs} ms</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(rowKey, p.command)}
                        aria-label={`Copy command for ${p.url}`}
                        className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                      >
                        {copiedId === rowKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Latency bar */}
                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden mb-2.5">
                    <div className="h-full rounded-full" style={{ width: `${widthPct}%`, backgroundColor: barColor }} />
                  </div>

                  <div className="font-mono-tabular text-[11px] text-slate-400 flex items-start gap-2">
                    <Terminal className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                    <span className="break-all text-slate-300">
                      {p.status === 403
                        ? 'error code: 1010 (Cloudflare Browser Integrity / default Python UA blocked)'
                        : p.status === 405
                          ? `Empty 0-byte body · Access-Control-Allow-Methods: ${p.allowMethods || 'POST, OPTIONS'}`
                          : p.snippet.replace(/\n/g, ' ').slice(0, 155)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Captured Discovery Artifacts Drawer */}
        <div className="glass-panel rounded-xl p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-semibold text-white">Captured Discovery Artifacts</h3>
            <div className="flex items-center gap-1 p-1 bg-slate-950/90 rounded-lg border border-slate-800">
              {[
                { key: 'robots', label: 'robots.txt' },
                { key: 'llms', label: 'llms.txt' },
                { key: 'mcp', label: `MCP Tools (${MCP_TOOLS.length})` },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveDoc(t.key as 'robots' | 'llms' | 'mcp')}
                  className={`px-3 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeDoc === t.key ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {activeDoc === 'robots' && (
            <pre className="p-4 rounded-lg bg-[#04070f] border border-slate-800 text-xs font-mono-tabular text-emerald-200 overflow-x-auto leading-relaxed">
              {ROBOTS_TXT}
            </pre>
          )}
          {activeDoc === 'llms' && (
            <pre className="p-4 rounded-lg bg-[#04070f] border border-slate-800 text-xs font-mono-tabular text-sky-200 overflow-x-auto leading-relaxed">
              {LLMS_TXT}
            </pre>
          )}
          {activeDoc === 'mcp' && (
            <div className="p-4 rounded-lg bg-[#04070f] border border-slate-800">
              <p className="text-xs text-slate-400 mb-3">
                Returned live by <span className="font-mono-tabular text-slate-200">POST https://poidh.xyz/api/mcp</span> (<span className="font-mono-tabular text-emerald-400">tools/list</span> · HTTP 200 · 12,029 B):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 font-mono-tabular text-xs">
                {MCP_TOOLS.map((tool) => (
                  <div key={tool} className="px-3 py-2 rounded bg-slate-900/90 border border-slate-800 text-sky-200">
                    {tool}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
