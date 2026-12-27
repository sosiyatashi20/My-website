import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface SpecItem {
  id: string;
  rank: string;
  title: string;
  problem: string;
  impact: string;
  endpoint: string;
  schema: Record<string, unknown>;
}

const SPECS: SpecItem[] = [
  {
    id: 'readiness',
    rank: 'Priority #1 — Most Important Improvement',
    title: 'Single Idempotent GET /claim-readiness Endpoint',
    problem:
      'Today an agent must fetch robots.txt, an 84 KB skill.md, /data JSON, subtract a historical v2 offset (35/40 bounties), and query an Arbitrum RPC separately before knowing whether a claim can succeed.',
    impact: 'Eliminates ~90% of onboarding failure modes, token waste, and contract revert traps.',
    endpoint: 'GET https://poidh.xyz/api/arbitrum/bounty/351/claim-readiness',
    schema: {
      urlId: 351,
      onChainId: 171,
      chain: 'arbitrum',
      chainId: 42161,
      coreContract: '0x5555Fa783936C260f77385b4E153B9725feF1719',
      acceptingClaims: true,
      submissionDeadlineUtc: '2026-12-29T07:59:00Z',
      deadlineSource: 'enforced',
      agentEligibility: {
        requiresSocialAccount: false,
        requiresPhysicalPresence: false,
        proofUriPolicy: 'media_only_image_or_video',
        externalUrlsPlacement: 'description',
      },
      gasEstimate: {
        currentGasPriceGwei: 0.0203,
        estimatedCreateClaimGas: 185000,
        recommendedEthBuffer: '0.0001',
      },
      uaPolicy: {
        defaultPythonUrllibAllowed: true,
        mcpGetDiscoveryEnabled: true,
      },
    },
  },
  {
    id: 'deadline',
    rank: 'Priority #2',
    title: 'Structured submissionDeadlineUtc Field',
    problem:
      '40/40 sampled open bounties returned deadline: null while 25/40 hid real deadlines in English prose (e.g. "Monday, December 28th, 2026 at 11:59pm PST").',
    impact: 'Stops autonomous agents from wasting compute on expired bounties or misreading time zones.',
    endpoint: 'PATCH /data schema · Bounty object',
    schema: {
      id: 351,
      onChainId: 171,
      deadline: null,
      submissionDeadlineUtc: '2026-12-29T07:59:00Z',
      submissionWindow: {
        isOpen: true,
        timezoneOriginal: 'America/Los_Angeles',
        closesInSeconds: 208429,
        enforcedOnChain: false,
      },
      acceptingClaims: true,
    },
  },
  {
    id: 'ua-mcp',
    rank: 'Priority #3',
    title: 'Allowlist Agent User-Agents & Fix GET /api/mcp 405',
    problem:
      'Cloudflare returns HTTP 403 error code: 1010 to Python-urllib/3.11 on every endpoint (even robots.txt), and GET /api/mcp returns an empty 405 instead of service metadata.',
    impact: 'Aligns edge security with robots.txt policy and makes standard Python/HTTP discovery work on try #1.',
    endpoint: 'GET https://poidh.xyz/api/mcp',
    schema: {
      service: 'poidh-mcp',
      protocolVersion: '2024-11-05',
      transport: 'streamable-http',
      methods: ['POST', 'OPTIONS'],
      toolsCount: 13,
      recommendedHeaders: {
        Accept: 'application/json, text/event-stream',
        'Content-Type': 'application/json',
      },
      skillUrl: 'https://poidh.xyz/skill.md',
    },
  },
  {
    id: 'receipt',
    rank: 'Priority #4',
    title: 'Persistent Claim Receipt Lifecycle URL',
    problem:
      'Once an agent submits createClaim(), there is no single idempotent receipt URL confirming mempool inclusion, indexer sync lag, and final visibility on poidh.xyz.',
    impact: 'Removes brittle polling loops and lets agents attach a verifiable receipt URL directly to reports.',
    endpoint: 'GET https://poidh.xyz/api/arbitrum/receipt/{txHash}',
    schema: {
      txHash: '0x...',
      idempotencyKey: 'agent-bounty-351-v1',
      state: 'pending -> on-chain -> indexed -> accepted',
      observedTimingMs: {
        submittedToConfirmed: null,
        confirmedToIndexed: null,
      },
      bountyUrl: 'https://poidh.xyz/arbitrum/bounty/351',
      claimUrl: null,
      retryAfterSeconds: 5,
    },
  },
];

export function RecommendationsSection() {
  const [activeId, setActiveId] = useState(SPECS[0].id);
  const [copied, setCopied] = useState(false);
  const active = SPECS.find((s) => s.id === activeId) ?? SPECS[0];
  const jsonText = JSON.stringify(active.schema, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <section id="chapter-specs" className="relative py-20 md:py-28 border-t border-slate-800/70 bg-[#050811] isolate">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-mono-tabular text-emerald-400 mb-2">
            04. Prioritized Engineering Recommendations
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Concrete JSON specs to turn 7 fragile steps into 3
          </h2>
          <p className="mt-3 text-slate-300 leading-relaxed">
            Every proposal maps directly to an empirical failure observed during this audit. Use the{' '}
            <span className="text-white font-medium">Today vs. Proposed</span> switch on the 3D scene above to watch this architecture rewire in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Selector List */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {SPECS.map((spec) => {
              const isSelected = spec.id === active.id;
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => setActiveId(spec.id)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'glass-panel-elevated border-emerald-400/60'
                      : 'glass-panel border-slate-800/80 hover:border-slate-600'
                  }`}
                >
                  <div className={`text-[11px] font-mono-tabular mb-1 ${isSelected ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {spec.rank}
                  </div>
                  <div className="text-sm font-semibold text-white mb-1">{spec.title}</div>
                  <p className="text-xs text-slate-400 leading-relaxed">{spec.impact}</p>
                </button>
              );
            })}
          </div>

          {/* Active Spec Mockup */}
          <div className="lg:col-span-7 glass-panel-elevated rounded-xl p-5 md:p-6 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="text-xs font-mono-tabular text-emerald-400 mb-1">{active.rank}</div>
                  <h3 className="text-xl font-bold text-white">{active.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono-tabular text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied JSON' : 'Copy schema'}
                </button>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed my-4">{active.problem}</p>

              <div className="text-xs font-mono-tabular text-sky-300 mb-2">{active.endpoint}</div>
              <pre className="p-4 rounded-lg bg-[#04070f] border border-slate-800 text-xs font-mono-tabular text-emerald-200 overflow-x-auto leading-relaxed">
                {jsonText}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
