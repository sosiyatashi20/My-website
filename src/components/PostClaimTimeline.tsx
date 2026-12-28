import { ArrowUpRight, CheckCircle2, ExternalLink, ShieldCheck } from 'lucide-react';
import {
  ARBITRUM_RPC_PROBE,
  AUDIT_GENERATED_AT,
  BOUNTY_351_SNAPSHOT,
  SAMPLE_STATS,
  SUBMITTED_CLAIM,
} from '../data/evidenceData';

const TIMELINE_EVENTS = [
  {
    phase: 'Step 01 · Completed',
    title: 'Discovery & Live Endpoint Probes',
    time: AUDIT_GENERATED_AT.slice(0, 19) + 'Z',
    detail:
      'Probed robots.txt, llms.txt, skill.md, /arbitrum/bounty/351/data, and /api/mcp with both curl/7.88.1 and Python-urllib/3.11. Captured real 403 error code: 1010, 405 GET /api/mcp, and 200 POST /api/mcp.',
  },
  {
    phase: 'Step 02 · Completed',
    title: '40-Bounty Empirical Scan & Arbitrum RPC Check',
    time: ARBITRUM_RPC_PROBE.probedAt.slice(0, 19) + 'Z',
    detail: `Scanned ${SAMPLE_STATS.sampleSize} open bounties across Base, Mainnet, and Arbitrum. Confirmed 40/40 null deadlines, 35/40 urlId≠onChainId offsets, and live Arbitrum One gas at ${ARBITRUM_RPC_PROBE.gasPriceGwei} gwei (block ${ARBITRUM_RPC_PROBE.blockNumber.toLocaleString()}).`,
  },
  {
    phase: 'Step 03 · Completed',
    title: 'Free Static Deployment via GitHub Pages',
    time: '2026-12-28T00:29Z',
    detail:
      'Pruned unused assets (113 MB → 4.3 MB dist/), switched to relative asset paths with base: "./", added browser-direct Arbitrum RPC + static-host fallback, and fixed a Vite 8 / esbuild peer conflict in GitHub Actions (--legacy-peer-deps). First attempt also hit a blank page because Pages Source defaulted to branch instead of GitHub Actions.',
  },
  {
    phase: 'Step 04 · Confirmed On-Chain',
    title: `Screenshot Uploaded to IPFS & Claim #${SUBMITTED_CLAIM.claimId} Minted`,
    time: SUBMITTED_CLAIM.timestampUtc,
    detail: `Uploaded screenshot of the live site to Pinata IPFS and submitted the claim transaction on Arbitrum One (block ${SUBMITTED_CLAIM.blockNumber.toLocaleString()}). Minted poidh claims v3 ERC-721 Token ID #${SUBMITTED_CLAIM.tokenId} (${SUBMITTED_CLAIM.tokenSymbol}) for ${SUBMITTED_CLAIM.feeEth} ETH (${SUBMITTED_CLAIM.feeUsd}) at ${SUBMITTED_CLAIM.gasPriceGwei} gwei.`,
  },
  {
    phase: 'Step 05 · Indexed & Updated',
    title: 'poidh /data Indexing Verified & Same-URL Report Updated',
    time: '2026-12-28T00:51Z',
    detail: `Confirmed Claim #${SUBMITTED_CLAIM.claimId} appeared on /arbitrum/bounty/351/data (#${SUBMITTED_CLAIM.totalClaimsAtVerification} total claims). Extra real friction observed while verifying: arb1.arbitrum.io/rpc also returned HTTP 403 Forbidden to Python-urllib/3.11 (while curl succeeded).`,
  },
];

export function PostClaimTimeline() {
  return (
    <section id="chapter-timeline" className="relative py-20 md:py-28 border-t border-slate-800/70 bg-[#050811] isolate">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono-tabular text-emerald-400 mb-2">
              05. Verified Claim Receipt &amp; Post-Claim Log
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Confirmed on Arbitrum One — Claim #{SUBMITTED_CLAIM.claimId}
            </h2>
            <p className="mt-3 text-slate-300 leading-relaxed">
              Updated at the exact same URL after real on-chain confirmation, per Bounty #351 requirement #3. Every hash, block, fee, and IPFS proof link below is verified live on Arbiscan and poidh.
            </p>
          </div>
          <a
            href={SUBMITTED_CLAIM.arbiscanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-xs font-semibold text-emerald-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            View Tx on Arbiscan <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Verified On-Chain Receipt Summary Card */}
        <div className="glass-panel rounded-xl p-5 md:p-6 mb-8 border border-emerald-500/35">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800/80">
            <div className="flex items-center gap-2 text-xs font-mono-tabular text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              STATUS: SUCCESS (0x1) · {SUBMITTED_CLAIM.tokenSymbol} NFT #{SUBMITTED_CLAIM.tokenId}
            </div>
            <div className="text-xs font-mono-tabular text-slate-400">
              Block {SUBMITTED_CLAIM.blockNumber.toLocaleString()} · {SUBMITTED_CLAIM.timestampUtc}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <div>
              <div className="text-[11px] font-mono-tabular text-slate-400 mb-1">poidh Claim ID</div>
              <div className="text-lg font-mono-tabular font-semibold text-white">#{SUBMITTED_CLAIM.claimId}</div>
            </div>
            <div>
              <div className="text-[11px] font-mono-tabular text-slate-400 mb-1">ERC-721 Token ID</div>
              <div className="text-lg font-mono-tabular font-semibold text-white">
                #{SUBMITTED_CLAIM.tokenId} <span className="text-xs text-slate-400">({SUBMITTED_CLAIM.tokenSymbol})</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono-tabular text-slate-400 mb-1">Transaction Fee</div>
              <div className="text-lg font-mono-tabular font-semibold text-emerald-400">
                {SUBMITTED_CLAIM.feeUsd} <span className="text-xs text-slate-400">({SUBMITTED_CLAIM.feeEth} ETH)</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono-tabular text-slate-400 mb-1">Gas Used / Price</div>
              <div className="text-sm font-mono-tabular font-semibold text-white">
                {SUBMITTED_CLAIM.gasUsed.toLocaleString()} <span className="text-xs text-slate-400">(L1: {SUBMITTED_CLAIM.l1GasUsed})</span>
                <div className="text-xs text-slate-400">{SUBMITTED_CLAIM.gasPriceGwei} gwei</div>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-[#04070f] border border-slate-800 p-3 mb-4 font-mono-tabular text-xs break-all">
            <div className="text-slate-400 mb-1">Transaction Hash</div>
            <a
              href={SUBMITTED_CLAIM.arbiscanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-300 hover:text-sky-200 underline underline-offset-2"
            >
              {SUBMITTED_CLAIM.txHash}
            </a>
          </div>

          <div className="flex flex-wrap gap-3 text-xs font-mono-tabular">
            <a
              href={SUBMITTED_CLAIM.bountyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 inline-flex items-center gap-1.5"
            >
              Bounty #351 <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={SUBMITTED_CLAIM.proofUri}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 inline-flex items-center gap-1.5"
            >
              IPFS Proof Screenshot <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={SUBMITTED_CLAIM.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 inline-flex items-center gap-1.5"
            >
              Issuer Profile <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={SUBMITTED_CLAIM.githubRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 inline-flex items-center gap-1.5"
            >
              Open-Source Repo <ExternalLink className="w-3 h-3" />
            </a>
          </div>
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
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                    <span className="text-xs font-mono-tabular text-emerald-400">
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
              <div>claimId: #{SUBMITTED_CLAIM.claimId} · tokenId: #{SUBMITTED_CLAIM.tokenId}</div>
            </div>
          </div>

          <div className="glass-panel rounded-xl p-5">
            <div className="text-xs font-mono-tabular text-slate-400 mb-2">Environment &amp; Cost Disclosure</div>
            <div className="font-mono-tabular text-xs text-slate-200 space-y-1">
              <div>Hosting: GitHub Pages ($0.00)</div>
              <div>On-chain gas: {SUBMITTED_CLAIM.feeUsd} (0 ETH value)</div>
              <div>Stack: React · Vite · Three.js · GSAP</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
