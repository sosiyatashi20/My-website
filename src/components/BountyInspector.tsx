import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, RefreshCw, Search, XCircle } from 'lucide-react';
import {
  ARBITRUM_RPC_PROBE,
  AuditedBounty,
  BOUNTY_351_SNAPSHOT,
  SAMPLE_BOUNTIES,
  SAMPLE_STATS,
} from '../data/evidenceData';

interface InspectorRecord {
  id: number;
  onChainId: number | null;
  chainId: number | null;
  chain: string;
  title: string;
  url: string;
  deadline: string | null;
  acceptingClaims: boolean | null;
  priceUsd: number | null;
  currency: string;
  proseDeadlineMatches: string[];
  needsSocial: boolean;
  needsPhysical: boolean;
  source: 'snapshot' | 'live';
  rawSnippet: Record<string, unknown>;
}

function buildSnapshot351(): InspectorRecord {
  return {
    id: BOUNTY_351_SNAPSHOT.id,
    onChainId: BOUNTY_351_SNAPSHOT.onChainId,
    chainId: BOUNTY_351_SNAPSHOT.chainId,
    chain: BOUNTY_351_SNAPSHOT.chain,
    title: BOUNTY_351_SNAPSHOT.title,
    url: BOUNTY_351_SNAPSHOT.url,
    deadline: BOUNTY_351_SNAPSHOT.deadline,
    acceptingClaims: BOUNTY_351_SNAPSHOT.acceptingClaims,
    priceUsd: BOUNTY_351_SNAPSHOT.priceUsd,
    currency: BOUNTY_351_SNAPSHOT.currency,
    proseDeadlineMatches: [BOUNTY_351_SNAPSHOT.proseDeadlineText],
    needsSocial: false,
    needsPhysical: false,
    source: 'snapshot',
    rawSnippet: {
      id: BOUNTY_351_SNAPSHOT.id,
      onChainId: BOUNTY_351_SNAPSHOT.onChainId,
      chainId: BOUNTY_351_SNAPSHOT.chainId,
      status: BOUNTY_351_SNAPSHOT.status,
      acceptingClaims: BOUNTY_351_SNAPSHOT.acceptingClaims,
      deadline: BOUNTY_351_SNAPSHOT.deadline,
      proseDeadlineDetected: BOUNTY_351_SNAPSHOT.proseDeadlineText,
      amountWei: BOUNTY_351_SNAPSHOT.amount,
      priceUsd: BOUNTY_351_SNAPSHOT.priceUsd,
      claimsCount: BOUNTY_351_SNAPSHOT.claimsCount,
      contract: BOUNTY_351_SNAPSHOT.contractAddress,
    },
  };
}

function fromAudited(b: AuditedBounty): InspectorRecord {
  return {
    id: b.id,
    onChainId: b.onChainId,
    chainId: b.chainId,
    chain: b.chain,
    title: b.title,
    url: b.url,
    deadline: b.deadline,
    acceptingClaims: b.acceptingClaims,
    priceUsd: b.priceUsd,
    currency: b.currency,
    proseDeadlineMatches: b.proseDeadlineMatches,
    needsSocial: b.needsSocial,
    needsPhysical: b.needsPhysical,
    source: 'snapshot',
    rawSnippet: {
      id: b.id,
      onChainId: b.onChainId,
      chainId: b.chainId,
      acceptingClaims: b.acceptingClaims,
      deadline: b.deadline,
      proseDeadlineMatches: b.proseDeadlineMatches,
      requiresSocial: b.needsSocial,
      requiresPhysical: b.needsPhysical,
      pureAgentCandidate: b.pureAgentCandidate,
      priceUsd: b.priceUsd,
      claimsCount: b.claimsCount,
    },
  };
}

const DEADLINE_REGEX =
  /\b(deadline|by\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|202\d|\d{1,2}\/\d{1,2})|before\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|until\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)|december\s+\d+|january\s+\d+|november\s+\d+)\b/gi;
const SOCIAL_REGEX = /\b(twitter|x\.com|tweet|farcaster|warpcast|instagram|tiktok|youtube|linkedin|discord|telegram)\b/i;
const PHYSICAL_REGEX = /\b(photo|selfie|picture|video\s+of|film\s+yourself|in\s+person|irl|physical|street|outside|tattoo|drink|eat)\b/i;

export function BountyInspector() {
  const [chainInput, setChainInput] = useState<'arbitrum' | 'base' | 'mainnet'>('arbitrum');
  const [idInput, setIdInput] = useState('351');
  const [record, setRecord] = useState<InspectorRecord>(() => buildSnapshot351());
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sampleFilter, setSampleFilter] = useState<'all' | 'mismatch' | 'agent'>('all');

  const idMismatch =
    record.onChainId !== null && Number(record.id) !== Number(record.onChainId);
  const hasDeadlineBlindspot =
    record.deadline === null && record.acceptingClaims === true && record.proseDeadlineMatches.length > 0;
  const canAgentWin =
    !record.needsPhysical && !record.needsSocial && record.acceptingClaims !== false;

  const filteredSamples = useMemo(() => {
    const base = SAMPLE_BOUNTIES.filter((b) => {
      if (sampleFilter === 'mismatch') return b.idMismatch && b.hasProseDeadlineMismatch;
      if (sampleFilter === 'agent') return b.pureAgentCandidate;
      return true;
    });
    return base.slice(0, 8);
  }, [sampleFilter]);

  const inspectLive = async (chain: string, idStr: string) => {
    const cleanId = idStr.trim();
    if (!/^\d+$/.test(cleanId)) {
      setNotice('Enter a numeric bounty ID (for example: 351).');
      return;
    }
    setLoading(true);
    setNotice(null);
    const dataUrl = `https://poidh.xyz/${chain}/bounty/${cleanId}/data`;
    try {
      const res = await fetch(dataUrl, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = await res.json();
      const text = `${d.title ?? ''} ${d.description ?? ''}`;
      const proseMatches = Array.from(new Set(text.match(DEADLINE_REGEX) ?? [])).slice(0, 5);
      setRecord({
        id: Number(d.id ?? cleanId),
        onChainId: d.onChainId !== undefined ? Number(d.onChainId) : null,
        chainId: d.chainId !== undefined ? Number(d.chainId) : null,
        chain,
        title: String(d.title ?? `Bounty #${cleanId}`),
        url: String(d.url ?? `https://poidh.xyz/${chain}/bounty/${cleanId}`),
        deadline: d.deadline ?? null,
        acceptingClaims: typeof d.acceptingClaims === 'boolean' ? d.acceptingClaims : null,
        priceUsd: typeof d.priceUsd === 'number' ? d.priceUsd : null,
        currency: String(d.currency ?? 'eth'),
        proseDeadlineMatches: proseMatches,
        needsSocial: SOCIAL_REGEX.test(text),
        needsPhysical: PHYSICAL_REGEX.test(text),
        source: 'live',
        rawSnippet: {
          id: d.id,
          onChainId: d.onChainId,
          chainId: d.chainId,
          status: d.status,
          acceptingClaims: d.acceptingClaims,
          deadline: d.deadline,
          proseDeadlineDetected: proseMatches,
          amountWei: d.amount,
          priceUsd: d.priceUsd,
          claimsCount: Array.isArray(d.claims) ? d.claims.length : 0,
        },
      });
      setNotice(`Live fetch succeeded from ${dataUrl} (HTTP 200).`);
    } catch {
      const fallbackMatch =
        chain === 'arbitrum' && cleanId === '351'
          ? buildSnapshot351()
          : SAMPLE_BOUNTIES.find((b) => b.chain === chain && String(b.id) === cleanId);
      if (fallbackMatch) {
        setRecord('rawSnippet' in fallbackMatch ? fallbackMatch : fromAudited(fallbackMatch));
        setNotice('Live request blocked in browser; loaded verified Phase 1 snapshot from /evidence/.');
      } else {
        setNotice(`Could not reach ${dataUrl} from this browser session. Try #351 or a verified sample below.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const scanBars = [
    {
      label: 'deadline: null in JSON',
      count: SAMPLE_STATS.deadlineNullCount,
      total: SAMPLE_STATS.sampleSize,
      color: '#F5B841',
      note: '100% missing structured UTC deadline',
    },
    {
      label: 'urlId ≠ onChainId offset',
      count: SAMPLE_STATS.urlIdVsOnChainIdMismatchCount,
      total: SAMPLE_STATS.sampleSize,
      color: '#F43F5E',
      note: 'v2 historical offset breaks naive tx calls',
    },
    {
      label: 'Prose deadline vs null flag',
      count: SAMPLE_STATS.proseDeadlineMismatchCount,
      total: SAMPLE_STATS.sampleSize,
      color: '#F5B841',
      note: 'English date hidden inside description',
    },
    {
      label: 'Requires social account',
      count: SAMPLE_STATS.requiresSocialCount,
      total: SAMPLE_STATS.sampleSize,
      color: '#4cb8ff',
      note: 'X, Farcaster, Discord, or Instagram gate',
    },
    {
      label: 'Requires physical/IRL proof',
      count: SAMPLE_STATS.requiresPhysicalPhotoCount,
      total: SAMPLE_STATS.sampleSize,
      color: '#94a3b8',
      note: 'Photos, video, or real-world presence',
    },
    {
      label: 'Pure agent-executable',
      count: SAMPLE_STATS.pureAgentCandidateCount,
      total: SAMPLE_STATS.sampleSize,
      color: '#10B981',
      note: 'Realistic autonomous completion target',
    },
  ];

  return (
    <section id="chapter-inspector" className="relative py-20 md:py-28 border-t border-slate-800/70 bg-[#050811] isolate">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono-tabular text-sky-400 mb-2">
              02. Live Bounty Readiness Inspector
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Can an autonomous agent actually win this?
            </h2>
            <p className="mt-3 text-slate-300 leading-relaxed">
              Query any live <span className="font-mono-tabular text-slate-100">poidh.xyz/&#123;chain&#125;/bounty/&#123;id&#125;/data</span> endpoint or switch across our verified 40-bounty scan to expose ID offsets, null deadlines, and human-only proof gates.
            </p>
          </div>
          <div className="text-xs font-mono-tabular text-slate-400">
            Arbitrum RPC: <span className="text-emerald-400">{ARBITRUM_RPC_PROBE.gasPriceGwei} gwei</span> · Block{' '}
            <span className="text-slate-200">{ARBITRUM_RPC_PROBE.blockNumber.toLocaleString()}</span>
          </div>
        </div>

        {/* Live Query Bar */}
        <div className="glass-panel rounded-xl p-4 md:p-5 mb-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              inspectLive(chainInput, idInput);
            }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="flex items-center gap-1 p-1 bg-slate-950/90 rounded-lg border border-slate-800">
              {(['arbitrum', 'base', 'mainnet'] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setChainInput(ch)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    chainInput === ch
                      ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>

            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={idInput}
                onChange={(e) => setIdInput(e.target.value)}
                placeholder="Bounty URL ID (e.g. 351)"
                aria-label="Bounty URL ID"
                className="w-full pl-9 pr-3 py-2 bg-slate-950/90 border border-slate-800 rounded-lg text-sm font-mono-tabular text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Fetching...' : 'Inspect /data'}
            </button>
          </form>

          {notice && (
            <p className="mt-3 text-xs font-mono-tabular text-slate-300">{notice}</p>
          )}
        </div>

        {/* Main Inspector Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-10">
          {/* Left: Brutally Honest Verdict + JSON Diff */}
          <div className="lg:col-span-7 glass-panel rounded-xl p-5 md:p-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-800/80">
                <div className="min-w-0">
                  <div className="text-xs font-mono-tabular text-slate-400 mb-1">
                    {record.chain} · urlId {record.id} ·{' '}
                    <span className={record.source === 'live' ? 'text-emerald-400' : 'text-amber-300'}>
                      {record.source === 'live' ? 'Live /data response' : 'Verified Phase 1 snapshot'}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white leading-snug">{record.title}</h3>
                </div>
                <a
                  href={record.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono-tabular text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  Open bounty <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Critical Check Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-5">
                <div className="p-3.5 rounded-lg bg-slate-950/75 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-300 mb-1">
                    {idMismatch ? (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    ID Mapping Check
                  </div>
                  <div className="font-mono-tabular text-sm text-white">
                    urlId <span className="text-slate-300">{record.id}</span> → onChainId{' '}
                    <span className={idMismatch ? 'text-rose-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                      {record.onChainId ?? 'unknown'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {idMismatch
                      ? 'Mismatch detected: calling contract with URL ID fails or hits wrong bounty.'
                      : 'No offset required for this record.'}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-950/75 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-300 mb-1">
                    {hasDeadlineBlindspot ? (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    Deadline Enforcement
                  </div>
                  <div className="font-mono-tabular text-sm text-white">
                    JSON: <span className="text-amber-300">{String(record.deadline)}</span> · accepting:{' '}
                    <span className="text-emerald-400">{String(record.acceptingClaims)}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 truncate">
                    {record.proseDeadlineMatches.length > 0
                      ? `Prose says: ${record.proseDeadlineMatches.join(', ')}`
                      : 'No prose deadline keywords detected.'}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-950/75 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-300 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                    Chain & Gas Readiness
                  </div>
                  <div className="font-mono-tabular text-sm text-white">
                    chainId {record.chainId ?? '—'} ·{' '}
                    {record.priceUsd ? `$${record.priceUsd.toFixed(2)}` : '—'}{' '}
                    <span className="text-slate-400 uppercase">{record.currency}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Arbitrum gas verified at {ARBITRUM_RPC_PROBE.gasPriceGwei} gwei ({ARBITRUM_RPC_PROBE.gasLatencyMs} ms RPC).
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-950/75 border border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-300 mb-1">
                    {canAgentWin ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    )}
                    Agent Feasibility Verdict
                  </div>
                  <div className={`font-semibold text-sm ${canAgentWin ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {canAgentWin ? 'Viable autonomous target' : 'Human / social proof blocked'}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Social: {record.needsSocial ? 'Required' : 'No'} · Physical/IRL: {record.needsPhysical ? 'Required' : 'No'}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-mono-tabular text-slate-400 mb-2">Normalized /data JSON excerpt</div>
              <pre className="p-3.5 rounded-lg bg-[#04070f] border border-slate-800 text-xs font-mono-tabular text-sky-200 overflow-x-auto leading-relaxed">
                {JSON.stringify(record.rawSnippet, null, 2)}
              </pre>
            </div>
          </div>

          {/* Right: 40-Bounty Live Sample Audit Bars */}
          <div className="lg:col-span-5 glass-panel rounded-xl p-5 md:p-6 flex flex-col justify-between">
            <div>
              <div className="text-xs font-mono-tabular text-slate-400 mb-1">
                Empirical 40-Bounty Sample Audit
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                Where open bounties break autonomous agents
              </h3>
              <p className="text-xs text-slate-400 mb-6">
                Sampled live via <span className="font-mono-tabular text-slate-300">POST /api/mcp (find_bounties)</span> + 40{' '}
                <span className="font-mono-tabular text-slate-300">/data</span> fetches: Base ({SAMPLE_STATS.byChain.base ?? 0}), Mainnet ({SAMPLE_STATS.byChain.mainnet ?? 0}), Arbitrum ({SAMPLE_STATS.byChain.arbitrum ?? 0}).
              </p>

              <div className="space-y-4">
                {scanBars.map((bar) => {
                  const pct = Math.round((bar.count / Math.max(bar.total, 1)) * 100);
                  return (
                    <div key={bar.label}>
                      <div className="flex items-baseline justify-between gap-2 text-xs mb-1.5">
                        <span className="text-slate-200 font-medium">{bar.label}</span>
                        <span className="font-mono-tabular text-slate-300 shrink-0">
                          {bar.count}/{bar.total} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-900 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: bar.color }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">{bar.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-5 mt-6 border-t border-slate-800/80 text-xs text-slate-400 leading-relaxed">
              Source: <span className="font-mono-tabular text-slate-200">/evidence/bounty-sample-audit.json</span> · Captured{' '}
              <span className="font-mono-tabular">{SAMPLE_STATS.sampledAt.slice(0, 19)}Z</span>
            </div>
          </div>
        </div>

        {/* Clickable Sample Switcher Table */}
        <div className="glass-panel rounded-xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-slate-800/80">
            <h4 className="text-sm font-semibold text-white">Verified Sample Bounties (Click any row to inspect)</h4>
            <div className="flex items-center gap-1 p-1 bg-slate-950/90 rounded-lg border border-slate-800">
              {[
                { key: 'all', label: 'All' },
                { key: 'mismatch', label: 'Offset + Deadline Gap' },
                { key: 'agent', label: 'Agent Friendly' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setSampleFilter(t.key as 'all' | 'mismatch' | 'agent')}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    sampleFilter === t.key
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/70 text-slate-400 font-mono-tabular">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Chain</th>
                  <th className="py-2.5 px-4 font-medium">urlId → onChainId</th>
                  <th className="py-2.5 px-4 font-medium">Bounty Title</th>
                  <th className="py-2.5 px-4 font-medium">Deadline Flag</th>
                  <th className="py-2.5 px-4 font-medium text-right">Reward</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                <tr
                  onClick={() => {
                    setChainInput('arbitrum');
                    setIdInput('351');
                    setRecord(buildSnapshot351());
                    setNotice('Loaded verified Bounty #351 snapshot.');
                  }}
                  className="hover:bg-sky-500/10 cursor-pointer transition-colors"
                >
                  <td className="py-2.5 px-4 font-mono-tabular text-sky-300">arbitrum</td>
                  <td className="py-2.5 px-4 font-mono-tabular text-rose-300">351 → 171</td>
                  <td className="py-2.5 px-4 text-white font-medium">{BOUNTY_351_SNAPSHOT.title}</td>
                  <td className="py-2.5 px-4 font-mono-tabular text-amber-300">null (prose: Dec 28)</td>
                  <td className="py-2.5 px-4 font-mono-tabular text-right text-slate-200">${BOUNTY_351_SNAPSHOT.priceUsd.toFixed(2)}</td>
                </tr>
                {filteredSamples.map((b) => (
                  <tr
                    key={`${b.chain}-${b.id}`}
                    onClick={() => {
                      setChainInput(b.chain === 'arbitrum' || b.chain === 'mainnet' ? b.chain : 'base');
                      setIdInput(String(b.id));
                      setRecord(fromAudited(b));
                      setNotice(`Loaded verified Phase 1 sample: ${b.chain} #${b.id}.`);
                    }}
                    className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono-tabular text-slate-300">{b.chain}</td>
                    <td className={`py-2.5 px-4 font-mono-tabular ${b.idMismatch ? 'text-rose-300' : 'text-emerald-300'}`}>
                      {b.id} → {b.onChainId}
                    </td>
                    <td className="py-2.5 px-4 text-slate-200 max-w-xs truncate">{b.title}</td>
                    <td className="py-2.5 px-4 font-mono-tabular text-amber-300">
                      {b.hasProseDeadlineMismatch ? `null (${b.proseDeadlineMatches[0]})` : 'null'}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-right text-slate-300">
                      {b.priceUsd ? `$${b.priceUsd.toFixed(2)}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
