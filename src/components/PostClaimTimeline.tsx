import { ArrowUpRight, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import {
  ARBITRUM_RPC_PROBE,
  AUDIT_GENERATED_AT,
  BOUNTY_351_SNAPSHOT,
  SAMPLE_STATS,
} from '../data/evidenceData';

const TIMELINE_EVENTS = [
  {
    phase: 'Step 01 · Completed',
    status: 'done' as const,
    title: 'Discovery & Live Endpoint Probes',
    time: AUDIT_GENERATED_AT.slice(0, 19) + 'Z',
    detail:
      'Probed robots.txt, llms.txt, skill.md, /arbitrum/bounty/351/data, and /api/mcp with both curl/7.88.1 and Python-urllib/3.11. Captured real 403 error code: 1010, 405 GET /api/mcp, and 200 POST /api/mcp.',
  },
  {
    phase: 'Step 02 · Completed',
    status: 'done' as const,
    title: '40-Bounty Empirical Scan & Arbitrum RPC Check',
    time: ARBITRUM_RPC_PROBE.probedAt.slice(0, 19) + 'Z',
    detail: `Scanned ${SAMPLE_STATS.sampleSize} open bounties across Base, Mainnet, and Arbitrum. Confirmed 40/40 null deadlines, 35/40 urlId≠onChainId offsets, and live Arbitrum One gas at ${ARBITRUM_RPC_PROBE.gasPriceGwei} gwei (block ${ARBITRUM_RPC_PROBE.blockNumber.toLocaleString()}).`,
  },
  {
    phase: 'Step 03 · Completed',
    status: 'done' as const,
    title: '3D Scrollytelling Field Report & Open-Source Evidence Archive',
    time: 'Phase 2 Build Complete',
    detail:
      'Built interactive Three.js Glass Pipeline, Today vs. Proposed live rewiring, Live /data Readiness Inspector, redacted /evidence/ logs, MIT LICENSE, and 1200×630 public/og.png preview card.',
  },
  {
    phase: 'Step 04 · Pending On-Chain Submission',
    status: 'pending' as const,
    title: 'Screenshot Proof Upload & Arbitrum Claim Transaction',
    time: 'Awaiting live wallet signature',
    detail:
      'Upload deployed site screenshot as claim media URI (per skill.md rule: media only, external links in description), then sign createClaim(171, ...) on Arbitrum core contract 0x5555Fa783936C260f77385b4E153B9725feF1719.',
  },
  {
    phase: 'Step 05 · Pending Post-Claim Update',
    status: 'pending' as const,
    title: 'Indexer Lag Measurement & Same-URL Update',
    time: 'Reserved for real confirmed tx',
    detail:
      'Per bounty disqualification rules, no transaction hash, gas spent, or claim ID is fabricated here. After real confirmation, update this exact URL with the published claim link, tx hash, confirmation latency, and observed indexer delay.',
  },
];

export function PostClaimTimeline() {
  return (
    <section id="chapter-timeline" className="relative py-20 md:py-28 border-t border-slate-800/70 bg-[#050811] isolate">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono-tabular text-amber-300 mb-2">
              05. Post-Claim Execution Timeline
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Transparent proof ledger — zero fabricated hashes
            </h2>
            <p className="mt-3 text-slate-300 leading-relaxed">
              This section strictly separates verified empirical milestones from pending on-chain actions. Once the claim transaction confirms on Arbitrum One, this exact same URL updates with the real claim link, tx hash, and indexer lag.
            </p>
          </div>
          <a
            href={BOUNTY_351_SNAPSHOT.url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-xs font-semibold text-sky-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            View poidh Bounty #351 <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Timeline List */}
        <div className="glass-panel rounded-xl p-5 md:p-7 mb-8">
          <ol className="space-y-6">
            {TIMELINE_EVENTS.map((ev, i) => (
              <li
                key={ev.phase}
                className={`flex items-start gap-4 ${i < TIMELINE_EVENTS.length - 1 ? 'pb-6 border-b border-slate-800/70' : ''}`}
              >
                <div className="mt-0.5 shrink-0">
                  {ev.status === 'done' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Clock className="w-5 h-5 text-amber-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                    <span className={`text-xs font-mono-tabular ${ev.status === 'done' ? 'text-emerald-400' : 'text-amber-300'}`}>
                      {ev.phase}
                    </span>
                    <span className="text-xs font-mono-tabular text-slate-400">{ev.time}</span>
                  </div>
                  <h3 className="text-base font-semibold text-white mb-1">{ev.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{ev.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Agent, Contract & Cost Disclosure */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass-panel rounded-xl p-5">
            <div className="flex items-center gap-2 text-xs font-mono-tabular text-sky-400 mb-2">
              <ShieldCheck className="w-4 h-4" /> Target Contract (Arbitrum One)
            </div>
            <div className="font-mono-tabular text-xs text-white break-all mb-1.5">
              {BOUNTY_351_SNAPSHOT.contractAddress}
            </div>
            <a
              href={`https://arbiscan.io/address/${BOUNTY_351_SNAPSHOT.contractAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
            >
              Inspect on Arbiscan <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>

          <div className="glass-panel rounded-xl p-5">
            <div className="text-xs font-mono-tabular text-slate-400 mb-2">On-Chain Identifiers</div>
            <div className="font-mono-tabular text-xs text-slate-200 space-y-1">
              <div>chainId: 42161 (0xa4b1)</div>
              <div>urlId: 351 · onChainId: 171</div>
              <div>Competing claims: {BOUNTY_351_SNAPSHOT.claimsCount} observed</div>
            </div>
          </div>

          <div className="glass-panel rounded-xl p-5">
            <div className="text-xs font-mono-tabular text-slate-400 mb-2">Environment & Tooling Disclosure</div>
            <div className="font-mono-tabular text-xs text-slate-200 space-y-1">
              <div>Probes: curl 7.88.1 · Python 3.11</div>
              <div>Stack: React · Vite · Three.js · GSAP</div>
              <div>License: MIT · /evidence/ included</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
