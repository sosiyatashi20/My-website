import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Play,
  RotateCcw,
  Zap,
} from 'lucide-react';
import {
  PROPOSED_PIPELINE_STAGES,
  PipelineStage,
  TODAY_PIPELINE_STAGES,
} from '../data/evidenceData';

export type ArchitectureMode = 'today' | 'proposed';

export interface CinemaSceneItem {
  id: string;
  stage: PipelineStage;
  imageUrl: string;
  alt: string;
  kicker: string;
  headline: string;
  subtitle: string;
  liveAction?: {
    label: string;
    target?: 'robots' | 'llms' | 'skill' | 'bounty351' | 'mcp';
    ua?: 'python' | 'curl' | 'browser';
    method?: 'GET' | 'POST';
    kind: 'probe' | 'arbitrum' | 'scroll';
    scrollTo?: string;
  };
}

export const CINEMA_IMAGES = {
  radar: './src/assets/images/spiral_01_radar_1798328138109.webp',
  monoliths: './src/assets/images/spiral_02_docs_cube_1798328138890.webp',
  firewall: './src/assets/images/spiral_03_shield_robot_1798328139197.webp',
  hourglass: './src/assets/images/spiral_04_hourglass_blindfold_1798328139807.webp',
  vault: './src/assets/images/spiral_05_wallet_gauge_1798328139432.webp',
  uplink: './src/assets/images/spiral_06_beam_blocks_1798328140489.webp',
  orbital: './src/assets/images/spiral_07_receipt_rings_1798328141027.webp',
};

const TODAY_SCENES: CinemaSceneItem[] = [
  {
    id: 'discovery',
    stage: TODAY_PIPELINE_STAGES[0],
    imageUrl: CINEMA_IMAGES.radar,
    alt: 'Real radio telescope observatory radar dish scanning a starry night sky',
    kicker: 'Scene 01 · HTTP 200 · 85.2 ms',
    headline: 'Discovery starts welcoming',
    subtitle:
      'robots.txt and llms.txt warmly invite autonomous agents and point directly to skill.md and /data JSON endpoints.',
    liveAction: {
      label: 'Test robots.txt live',
      kind: 'probe',
      target: 'robots',
      ua: 'curl',
      method: 'GET',
    },
  },
  {
    id: 'docs',
    stage: TODAY_PIPELINE_STAGES[1],
    imageUrl: CINEMA_IMAGES.monoliths,
    alt: 'Thick optical-glass archive slabs etched with glowing emerald circuitry',
    kicker: 'Scene 02 · 20.7 KB /data · 84.1 KB skill.md',
    headline: 'Rich JSON, heavy manual',
    subtitle:
      '/arbitrum/bounty/351/data returns structured state in 108.9 ms, while skill.md weighs 84,131 bytes (2,916 lines).',
    liveAction: {
      label: 'Fetch Bounty #351 /data',
      kind: 'probe',
      target: 'bounty351',
      ua: 'curl',
      method: 'GET',
    },
  },
  {
    id: 'firewall',
    stage: TODAY_PIPELINE_STAGES[2],
    imageUrl: CINEMA_IMAGES.firewall,
    alt: 'High-speed freeze-frame of reinforced security glass shattering under crimson laser light',
    kicker: 'Scene 03 · HTTP 403 · error code: 1010',
    headline: 'The silent UA firewall',
    subtitle:
      'Despite robots.txt allowing all agents, Cloudflare rejects Python-urllib/3.11 with a 17-byte 403 block on 5 of 5 endpoints.',
    liveAction: {
      label: 'Reproduce HTTP 403 live',
      kind: 'probe',
      target: 'bounty351',
      ua: 'python',
      method: 'GET',
    },
  },
  {
    id: 'deadline',
    stage: TODAY_PIPELINE_STAGES[3],
    imageUrl: CINEMA_IMAGES.hourglass,
    alt: 'Real blown-glass hourglass with fine golden sand actively falling against midnight obsidian',
    kicker: 'Scene 04 · 40/40 null · 25/40 prose mismatch',
    headline: 'Time hidden in prose',
    subtitle:
      'Every sampled open bounty returns deadline: null. Bounty #351 hides "Dec 28, 2026 11:59pm PST" inside English text.',
    liveAction: {
      label: 'Inspect deadline mismatch',
      kind: 'scroll',
      scrollTo: 'chapter-inspector',
    },
  },
  {
    id: 'wallet',
    stage: TODAY_PIPELINE_STAGES[4],
    imageUrl: CINEMA_IMAGES.vault,
    alt: 'Precision titanium mechanical armillary gyroscope encasing a faceted sapphire crystal core',
    kicker: 'Scene 05 · chainId 42161 · 35/40 ID offset',
    headline: 'One bounty, two IDs',
    subtitle:
      'Bounty URL #351 maps to onChainId 171 on Arbitrum One. Passing URL IDs directly into the v3 contract reverts.',
    liveAction: {
      label: 'Read live Arbitrum gas',
      kind: 'arbitrum',
    },
  },
  {
    id: 'upload',
    stage: TODAY_PIPELINE_STAGES[5],
    imageUrl: CINEMA_IMAGES.uplink,
    alt: 'Glass-and-steel optical vacuum relay tower firing a vertical emerald laser beam inside an obsidian chamber',
    kicker: 'Scene 06 · GET /api/mcp 405 · POST 200',
    headline: 'Method mismatch at uplink',
    subtitle:
      'GET /api/mcp returns an empty 405 while POST works with 13 MCP tools — and proof URI accepts media only, not webpage URLs.',
    liveAction: {
      label: 'Trigger GET /api/mcp 405',
      kind: 'probe',
      target: 'mcp',
      ua: 'curl',
      method: 'GET',
    },
  },
  {
    id: 'indexer',
    stage: TODAY_PIPELINE_STAGES[6],
    imageUrl: CINEMA_IMAGES.orbital,
    alt: 'Orbital precision glass pipeline ring floating in deep space under sunrise and cyan light',
    kicker: 'Scene 07 · Pending real on-chain tx',
    headline: 'Waiting for the ledger',
    subtitle:
      'No canonical receipt URL exists yet after createClaim(). Per bounty rules, no tx hash is fabricated before real confirmation.',
    liveAction: {
      label: 'Jump to live claim log',
      kind: 'scroll',
      scrollTo: 'chapter-timeline',
    },
  },
];

const PROPOSED_SCENES: CinemaSceneItem[] = [
  {
    id: 'readiness',
    stage: PROPOSED_PIPELINE_STAGES[0],
    imageUrl: CINEMA_IMAGES.radar,
    alt: 'Observatory dish representing single idempotent GET /claim-readiness endpoint',
    kicker: 'Proposed 01 · Single Idempotent GET',
    headline: 'GET /claim-readiness',
    subtitle:
      'One compact JSON call returns onChainId, UTC submissionDeadline, gas estimate, proof-URI policy, and UA allowlist status.',
    liveAction: {
      label: 'View JSON schema spec',
      kind: 'scroll',
      scrollTo: 'chapter-specs',
    },
  },
  {
    id: 'submit',
    stage: PROPOSED_PIPELINE_STAGES[1],
    imageUrl: CINEMA_IMAGES.vault,
    alt: 'Sapphire mechanical core representing structured idempotent claim submission',
    kicker: 'Proposed 02 · Structured Submission',
    headline: 'POST /claims',
    subtitle:
      'Idempotency key, separated proofMediaUri vs evidenceUrls, unsigned EIP-1559 payload, and pre-flight simulation verdict.',
    liveAction: {
      label: 'Test live POST /api/mcp',
      kind: 'probe',
      target: 'mcp',
      ua: 'curl',
      method: 'POST',
    },
  },
  {
    id: 'receipt',
    stage: PROPOSED_PIPELINE_STAGES[2],
    imageUrl: CINEMA_IMAGES.uplink,
    alt: 'Laser relay chamber representing persistent live receipt lifecycle URL',
    kicker: 'Proposed 03 · Deterministic Receipt',
    headline: 'Persistent receipt URL',
    subtitle:
      'Single retry-safe receipt endpoint tracking pending → on-chain → indexed → accepted with observed indexer lag timing.',
    liveAction: {
      label: 'Jump to claim ledger',
      kind: 'scroll',
      scrollTo: 'chapter-timeline',
    },
  },
];

export interface CinemaShowcaseHandle {
  nextScene: () => void;
  prevScene: () => void;
  goToIndex: (idx: number) => void;
  resetView: () => void;
}

interface CinemaShowcaseStageProps {
  mode: ArchitectureMode;
  paused: boolean;
  reducedMotion: boolean;
  activeIndex: number;
  onIndexChange: (index: number) => void;
  onSelectStage: (stage: PipelineStage, index: number) => void;
  onZoomChange?: (zoomFactor: number) => void;
  zoom: number;
}

interface LiveQuickResult {
  status: number;
  latencyMs: number;
  bytes?: number;
  summary: string;
  url: string;
  raw?: string;
}

export const CinemaShowcaseStage = React.forwardRef<CinemaShowcaseHandle, CinemaShowcaseStageProps>(
  function CinemaShowcaseStage(
    { mode, paused, reducedMotion, activeIndex, onIndexChange, onSelectStage, zoom },
    ref
  ) {
    const scenes = mode === 'today' ? TODAY_SCENES : PROPOSED_SCENES;
    const safeIdx = activeIndex % scenes.length;
    const current = scenes[safeIdx];

    const stageRef = useRef<HTMLDivElement | null>(null);
    const [parallax, setParallax] = useState({ x: 0, y: 0 });
    const [quickBusy, setQuickBusy] = useState(false);
    const [quickResult, setQuickResult] = useState<LiveQuickResult | null>(null);

    useEffect(() => {
      setQuickResult(null);
    }, [safeIdx, mode]);

    // Auto-advance reel gently like a movie trailer unless paused or reduced motion
    useEffect(() => {
      if (paused || reducedMotion || quickResult) return;
      const timer = window.setInterval(() => {
        const next = (safeIdx + 1) % scenes.length;
        onIndexChange(next);
        onSelectStage(scenes[next].stage, next);
      }, 6500);
      return () => window.clearInterval(timer);
    }, [paused, reducedMotion, safeIdx, scenes, onIndexChange, onSelectStage, quickResult]);

    useImperativeHandle(ref, () => ({
      nextScene() {
        const next = (safeIdx + 1) % scenes.length;
        onIndexChange(next);
        onSelectStage(scenes[next].stage, next);
      },
      prevScene() {
        const prev = (safeIdx - 1 + scenes.length) % scenes.length;
        onIndexChange(prev);
        onSelectStage(scenes[prev].stage, prev);
      },
      goToIndex(idx: number) {
        const clamped = ((idx % scenes.length) + scenes.length) % scenes.length;
        onIndexChange(clamped);
        onSelectStage(scenes[clamped].stage, clamped);
      },
      resetView() {
        setParallax({ x: 0, y: 0 });
        setQuickResult(null);
        onIndexChange(0);
        onSelectStage(scenes[0].stage, 0);
      },
    }));

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || !stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      setParallax({ x: nx * -16, y: ny * -10 });
    };

    const runAction = async (action: NonNullable<CinemaSceneItem['liveAction']>) => {
      if (action.kind === 'scroll' && action.scrollTo) {
        document.getElementById(action.scrollTo)?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      setQuickBusy(true);
      setQuickResult(null);
      try {
        if (action.kind === 'arbitrum') {
          const r = await fetch('/api/arbitrum-status');
          const d = await r.json();
          if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`);
          setQuickResult({
            status: 200,
            latencyMs: d.latencyMs,
            url: d.rpc,
            summary: `chainId ${d.chainIdDec} (${d.chainIdHex}) · gasPrice ${d.gasPriceGwei} gwei · block #${Number(d.blockNumber).toLocaleString()}`,
            raw: JSON.stringify(d, null, 2),
          });
        } else {
          const r = await fetch('/api/probe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              target: action.target,
              ua: action.ua,
              method: action.method,
            }),
          });
          const d = await r.json();
          if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`);
          setQuickResult({
            status: d.status,
            latencyMs: d.latencyMs,
            bytes: d.bytes,
            url: d.url,
            summary:
              d.status === 403
                ? `LIVE REPRODUCTION: Blocked at edge (${d.bytes} B) — "${String(d.snippet).trim()}"`
                : d.status === 405
                  ? `LIVE REPRODUCTION: Method Not Allowed (${d.bytes} B) — Allow: ${d.allowMethods || 'POST, OPTIONS'}`
                  : `LIVE RESPONSE: ${d.bytes.toLocaleString()} B · ${d.contentType || 'ok'}`,
            raw: String(d.snippet || '').slice(0, 320),
          });
        }
      } catch (err) {
        setQuickResult({
          status: 502,
          latencyMs: 0,
          url: 'Live probe server',
          summary: err instanceof Error ? err.message : 'Unable to reach live endpoint.',
        });
      } finally {
        setQuickBusy(false);
      }
    };

    const statusAccent =
      current.stage.status === 'error'
        ? '#F43F5E'
        : current.stage.status === 'friction'
          ? '#F5B841'
          : mode === 'proposed' && safeIdx === 2
            ? '#4cb8ff'
            : '#10B981';

    return (
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setParallax({ x: 0, y: 0 })}
        className="relative w-full h-full overflow-hidden bg-[#050811] select-none"
      >
        {/* Full-bleed crossfading photorealistic cinema frames */}
        {scenes.map((scene, idx) => {
          const active = idx === safeIdx;
          return (
            <div
              key={`${mode}-${scene.id}`}
              aria-hidden={!active}
              className="absolute inset-0 transition-opacity duration-1000 ease-out"
              style={{
                opacity: active ? 1 : 0,
                pointerEvents: active ? 'auto' : 'none',
              }}
            >
              <img
                src={scene.imageUrl}
                alt={scene.alt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center transition-transform duration-[6500ms] ease-out"
                style={{
                  transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(${
                    active && !paused && !reducedMotion ? 1.07 * zoom : 1.02 * zoom
                  })`,
                }}
              />
            </div>
          );
        })}

        {/* Cinematic atmospheric scrims for crisp readability without dimming subject photography */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#050811] via-[#050811]/35 to-[#050811]/55 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#050811]/88 via-[#050811]/25 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Subtle colored edge rim line indicating real measured state */}
        <div
          className="absolute top-0 inset-x-0 h-[2px] opacity-80 transition-colors duration-500 pointer-events-none"
          style={{
            background: `linear-gradient(90deg, transparent, ${statusAccent}, transparent)`,
          }}
          aria-hidden="true"
        />

        {/* Active Photorealistic Scene Card + One-Click Live Error Reproduction */}
        <div className="absolute left-5 right-5 lg:left-10 lg:right-auto lg:max-w-lg top-6 lg:top-24 z-20">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono-tabular mb-2" style={{ color: statusAccent }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusAccent }} aria-hidden="true" />
            {current.kicker}
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight drop-shadow">
            {current.headline}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed max-w-md drop-shadow">
            {current.subtitle}
          </p>

          {current.liveAction && (
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={quickBusy}
                onClick={() => runAction(current.liveAction!)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 inline-flex items-center gap-2 cursor-pointer transition-transform active:scale-95 whitespace-nowrap disabled:opacity-60"
                style={{ backgroundColor: statusAccent }}
              >
                {quickBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : current.liveAction.kind === 'scroll' ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : (
                  <Zap className="w-3.5 h-3.5" />
                )}
                {quickBusy ? 'Running live probe...' : current.liveAction.label}
              </button>

              <button
                type="button"
                onClick={() => {
                  const prev = (safeIdx - 1 + scenes.length) % scenes.length;
                  onIndexChange(prev);
                  onSelectStage(scenes[prev].stage, prev);
                }}
                aria-label="Previous scene"
                className="w-9 h-9 rounded-lg glass-panel flex items-center justify-center text-slate-200 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = (safeIdx + 1) % scenes.length;
                  onIndexChange(next);
                  onSelectStage(scenes[next].stage, next);
                }}
                aria-label="Next scene"
                className="w-9 h-9 rounded-lg glass-panel flex items-center justify-center text-slate-200 hover:text-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Real Live Probe Output Overlay */}
          {quickResult && (
            <div className="mt-3 p-3.5 rounded-xl bg-[#04070f]/95 border border-slate-700/80 text-xs max-w-md shadow-2xl">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span
                  className={`font-mono-tabular font-semibold ${
                    quickResult.status === 200
                      ? 'text-emerald-400'
                      : quickResult.status === 403
                        ? 'text-rose-400'
                        : 'text-amber-300'
                  }`}
                >
                  HTTP {quickResult.status} · {quickResult.latencyMs} ms
                  {quickResult.bytes !== undefined ? ` · ${quickResult.bytes} B` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => setQuickResult(null)}
                  className="text-slate-400 hover:text-white text-[11px] font-mono-tabular cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Close
                </button>
              </div>
              <p className="text-slate-200 leading-relaxed mb-1.5">{quickResult.summary}</p>
              {quickResult.raw && (
                <pre className="p-2 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono-tabular text-sky-200 overflow-x-auto max-h-24 whitespace-pre-wrap break-all">
                  {quickResult.raw}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Bottom-Right Photorealistic Filmstrip Thumbnail Reel */}
        <div className="hidden sm:flex items-center gap-2 absolute right-6 bottom-24 z-30">
          {scenes.map((sc, idx) => {
            const active = idx === safeIdx;
            const ringColor =
              sc.stage.status === 'error'
                ? '#F43F5E'
                : sc.stage.status === 'friction'
                  ? '#F5B841'
                  : '#10B981';
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  onIndexChange(idx);
                  onSelectStage(sc.stage, idx);
                }}
                aria-label={`Jump to ${sc.stage.label}`}
                title={sc.stage.label}
                className={`group relative w-16 h-10 rounded-md overflow-hidden border transition-all cursor-pointer ${
                  active ? 'scale-110 shadow-xl' : 'opacity-65 hover:opacity-100 border-slate-700'
                }`}
                style={{ borderColor: active ? ringColor : undefined }}
              >
                <img
                  src={sc.imageUrl}
                  alt={sc.stage.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] font-mono-tabular text-white px-1 py-0.5 truncate">
                  {sc.stage.index}
                </span>
              </button>
            );
          })}
          {paused && (
            <span className="ml-1 text-[10px] font-mono-tabular text-slate-300 inline-flex items-center gap-1">
              <Play className="w-2.5 h-2.5" /> Paused
            </span>
          )}
        </div>
      </div>
    );
  }
);
