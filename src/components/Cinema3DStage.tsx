import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RotateCcw,
  X,
  Zap,
} from 'lucide-react';
import {
  PROPOSED_PIPELINE_STAGES,
  PipelineStage,
  TODAY_PIPELINE_STAGES,
} from '../data/evidenceData';
import { CINEMA_IMAGES, ArchitectureMode } from './CinemaShowcaseStage';

// Crisp official-style Arbitrum brand mark (hexagon shield + diagonal blue/white A bars)
export function ArbitrumLogo({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 132"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Arbitrum Logo"
    >
      <path
        d="M60 4L112 34V98L60 128L8 98V34L60 4Z"
        fill="#213147"
        stroke="#12AAFF"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M60 14L103 39V93L60 118L17 93V39L60 14Z"
        stroke="#9DCCED"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Left white pillar of the Arbitrum A */}
      <path d="M51 34L32 92H44L59 44L51 34Z" fill="#FFFFFF" />
      {/* Center white diagonal leg */}
      <path d="M62 34L44 92H56L70 46L62 34Z" fill="#FFFFFF" />
      {/* Right Arbitrum blue dual slash bars */}
      <path d="M74 52L61 92H72L82 60L74 52Z" fill="#12AAFF" />
      <path d="M85 65L76 92H87L93 73L85 65Z" fill="#9DCCED" />
    </svg>
  );
}

interface SpatialCard {
  id: string;
  stage: PipelineStage;
  imageUrl: string;
  alt: string;
  kicker: string;
  headline: string;
  subtitle: string;
  isArbitrum?: boolean;
  liveAction?: {
    label: string;
    target?: 'robots' | 'llms' | 'skill' | 'bounty351' | 'mcp';
    ua?: 'python' | 'curl' | 'browser';
    method?: 'GET' | 'POST';
    kind: 'probe' | 'arbitrum' | 'scroll';
    scrollTo?: string;
  };
}

const TODAY_CARDS: SpatialCard[] = [
  {
    id: 'discovery',
    stage: TODAY_PIPELINE_STAGES[0],
    imageUrl: CINEMA_IMAGES.radar,
    alt: 'Real radio telescope observatory radar dish scanning starry sky',
    kicker: '01 · HTTP 200 · 85.2 ms',
    headline: 'Discovery starts welcoming',
    subtitle:
      'robots.txt and llms.txt explicitly invite AI agents and point directly to skill.md, docs.poidh.xyz, and /data JSON endpoints.',
    liveAction: { label: 'Test robots.txt live', kind: 'probe', target: 'robots', ua: 'curl', method: 'GET' },
  },
  {
    id: 'docs',
    stage: TODAY_PIPELINE_STAGES[1],
    imageUrl: CINEMA_IMAGES.monoliths,
    alt: 'Thick beveled optical-glass archive slabs etched with glowing emerald circuitry',
    kicker: '02 · 20.7 KB /data · 84.1 KB skill.md',
    headline: 'Rich JSON, heavy manual',
    subtitle:
      '/arbitrum/bounty/351/data returns structured bounty state in 108.9 ms, while skill.md weighs 84,131 bytes (2,916 lines).',
    liveAction: { label: 'Fetch Bounty #351 /data', kind: 'probe', target: 'bounty351', ua: 'curl', method: 'GET' },
  },
  {
    id: 'firewall',
    stage: TODAY_PIPELINE_STAGES[2],
    imageUrl: CINEMA_IMAGES.firewall,
    alt: 'High-speed photograph of tempered security glass shattering under crimson laser light',
    kicker: '03 · HTTP 403 · error code: 1010',
    headline: 'The silent UA firewall',
    subtitle:
      'Despite robots.txt allowing all agents, Cloudflare blocks Python-urllib/3.11 with HTTP 403 on all 5 probed endpoints.',
    liveAction: { label: 'Reproduce HTTP 403 live', kind: 'probe', target: 'bounty351', ua: 'python', method: 'GET' },
  },
  {
    id: 'deadline',
    stage: TODAY_PIPELINE_STAGES[3],
    imageUrl: CINEMA_IMAGES.hourglass,
    alt: 'Real hand-blown crystal glass hourglass with golden sand actively falling',
    kicker: '04 · 40/40 null · 25/40 prose mismatch',
    headline: 'Time hidden in prose',
    subtitle:
      'Every sampled open bounty returns deadline: null. Bounty #351 hides "Dec 28, 2026 11:59pm PST" inside English text.',
    liveAction: { label: 'Inspect deadline mismatch', kind: 'scroll', scrollTo: 'chapter-inspector' },
  },
  {
    id: 'wallet',
    stage: TODAY_PIPELINE_STAGES[4],
    imageUrl: CINEMA_IMAGES.vault,
    alt: 'Precision titanium mechanical armillary gyroscope encasing faceted sapphire crystal core',
    kicker: '05 · Arbitrum One (chainId 42161) · 35/40 ID offset',
    headline: 'One bounty, two IDs',
    subtitle:
      'Bounty URL #351 maps to onChainId 171 on Arbitrum One. Passing URL IDs directly into the v3 contract reverts.',
    isArbitrum: true,
    liveAction: { label: 'Read live Arbitrum gas', kind: 'arbitrum' },
  },
  {
    id: 'upload',
    stage: TODAY_PIPELINE_STAGES[5],
    imageUrl: CINEMA_IMAGES.uplink,
    alt: 'Glass-and-steel optical vacuum relay tower firing vertical emerald laser beam',
    kicker: '06 · GET /api/mcp 405 · POST 200',
    headline: 'Method mismatch at uplink',
    subtitle:
      'GET /api/mcp returns an empty 405 while POST works with 13 MCP tools — and proof URI accepts media only, not webpage URLs.',
    liveAction: { label: 'Trigger GET /api/mcp 405', kind: 'probe', target: 'mcp', ua: 'curl', method: 'GET' },
  },
  {
    id: 'indexer',
    stage: TODAY_PIPELINE_STAGES[6],
    imageUrl: CINEMA_IMAGES.orbital,
    alt: 'Precision orbital glass pipeline ring floating in deep space',
    kicker: '07 · Pending real on-chain tx',
    headline: 'Waiting for the ledger',
    subtitle:
      'No canonical receipt URL exists yet after createClaim(). Zero transaction hashes are fabricated before real confirmation.',
    liveAction: { label: 'Jump to claim log', kind: 'scroll', scrollTo: 'chapter-timeline' },
  },
];

const PROPOSED_CARDS: SpatialCard[] = [
  {
    id: 'readiness',
    stage: PROPOSED_PIPELINE_STAGES[0],
    imageUrl: CINEMA_IMAGES.radar,
    alt: 'Observatory dish representing GET /claim-readiness',
    kicker: 'Proposed 01 · Single Idempotent GET',
    headline: 'GET /claim-readiness',
    subtitle:
      'One compact JSON call returns onChainId, UTC submissionDeadline, gas estimate, proof-URI policy, and UA allowlist status.',
    liveAction: { label: 'View JSON schema spec', kind: 'scroll', scrollTo: 'chapter-specs' },
  },
  {
    id: 'submit',
    stage: PROPOSED_PIPELINE_STAGES[1],
    imageUrl: CINEMA_IMAGES.vault,
    alt: 'Titanium sapphire gyroscope representing POST /claims on Arbitrum',
    kicker: 'Proposed 02 · Arbitrum Structured Submission',
    headline: 'POST /claims',
    subtitle:
      'Idempotency key, separated proofMediaUri vs evidenceUrls, unsigned EIP-1559 payload, and pre-flight simulation verdict.',
    isArbitrum: true,
    liveAction: { label: 'Test live POST /api/mcp', kind: 'probe', target: 'mcp', ua: 'curl', method: 'POST' },
  },
  {
    id: 'receipt',
    stage: PROPOSED_PIPELINE_STAGES[2],
    imageUrl: CINEMA_IMAGES.uplink,
    alt: 'Laser relay tower representing persistent receipt URL',
    kicker: 'Proposed 03 · Deterministic Receipt',
    headline: 'Persistent receipt URL',
    subtitle:
      'Single retry-safe receipt endpoint tracking pending → on-chain → indexed → accepted with observed indexer lag timing.',
    liveAction: { label: 'Jump to claim ledger', kind: 'scroll', scrollTo: 'chapter-timeline' },
  },
];

export interface Cinema3DStageHandle {
  nextCard: () => void;
  prevCard: () => void;
  goToCard: (index: number) => void;
  resetView: () => void;
}

interface Cinema3DStageProps {
  mode: ArchitectureMode;
  scrollProgress: number;
  paused: boolean;
  reducedMotion: boolean;
  zoom: number;
  onZoomChange: (z: number) => void;
}

interface LiveQuickResult {
  status: number;
  latencyMs: number;
  bytes?: number;
  summary: string;
  raw?: string;
}

export const Cinema3DStage = React.forwardRef<Cinema3DStageHandle, Cinema3DStageProps>(
  function Cinema3DStage({ mode, scrollProgress, paused, reducedMotion, zoom, onZoomChange }, ref) {
    const cards = mode === 'today' ? TODAY_CARDS : PROPOSED_CARDS;
    const count = cards.length;
    const stepRad = (Math.PI * 2) / count;

    const stageRef = useRef<HTMLDivElement | null>(null);
    const [stageSize, setStageSize] = useState({ width: 960, height: 420 });
    const [orbitAngle, setOrbitAngle] = useState(0); // radians
    const [targetAngle, setTargetAngle] = useState<number | null>(null);
    const [selectedIdx, setSelectedIdx] = useState<number | null>(0);
    const [quickBusy, setQuickBusy] = useState(false);
    const [quickResult, setQuickResult] = useState<LiveQuickResult | null>(null);

    const orbitAngleRef = useRef(0);
    const targetAngleRef = useRef<number | null>(null);

    const dragRef = useRef({
      active: false,
      startX: 0,
      startAngle: 0,
      pinchDist: 0,
    });

    // Keep refs in sync with React state
    useEffect(() => {
      orbitAngleRef.current = orbitAngle;
    }, [orbitAngle]);

    useEffect(() => {
      targetAngleRef.current = targetAngle;
    }, [targetAngle]);

    // Track real container dimensions so ALL 7 cards stay 100% inside the viewport on mobile & desktop
    useEffect(() => {
      const el = stageRef.current;
      if (!el) return;
      const update = () => {
        setStageSize({ width: el.clientWidth || 360, height: el.clientHeight || 360 });
      };
      update();
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    useEffect(() => {
      orbitAngleRef.current = 0;
      targetAngleRef.current = null;
      setOrbitAngle(0);
      setTargetAngle(null);
      setSelectedIdx(0);
      setQuickResult(null);
    }, [mode]);

    useEffect(() => {
      setQuickResult(null);
    }, [selectedIdx]);

    // Smooth continuous elliptical planetarium orbit (or glide to selected card)
    useEffect(() => {
      let raf = 0;
      let last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (!dragRef.current.active) {
          const target = targetAngleRef.current;
          if (target !== null) {
            const cur = orbitAngleRef.current;
            const diff = target - cur;
            if (Math.abs(diff) < 0.005) {
              orbitAngleRef.current = target;
              targetAngleRef.current = null;
              setOrbitAngle(target);
              setTargetAngle(null);
            } else {
              const next = cur + diff * Math.min(1, dt * 6.5);
              orbitAngleRef.current = next;
              setOrbitAngle(next);
            }
          } else if (!paused && !reducedMotion) {
            const next = orbitAngleRef.current - dt * 0.22;
            orbitAngleRef.current = next;
            setOrbitAngle(next);
          }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }, [paused, reducedMotion]);

    const focusIndex = (idx: number) => {
      const clamped = ((idx % count) + count) % count;
      setSelectedIdx(clamped);
      // Bring card i to theta = 0 (front-center bottom of ellipse) via shortest arc
      const desired = -clamped * stepRad;
      const tau = Math.PI * 2;
      const cur = orbitAngleRef.current;
      const diff = ((((desired - cur) % tau) + tau * 1.5) % tau) - Math.PI;
      const nextTarget = cur + diff;
      targetAngleRef.current = nextTarget;
      setTargetAngle(nextTarget);
    };

    useImperativeHandle(ref, () => ({
      nextCard() {
        focusIndex(((selectedIdx ?? 0) + 1) % count);
      },
      prevCard() {
        focusIndex(((selectedIdx ?? 0) - 1 + count) % count);
      },
      goToCard(index: number) {
        focusIndex(index);
      },
      resetView() {
        onZoomChange(1.0);
        focusIndex(0);
      },
    }));

    const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('button')) return;
      dragRef.current.active = true;
      dragRef.current.startX = e.clientX;
      dragRef.current.startAngle = orbitAngleRef.current;
      targetAngleRef.current = null;
      setTargetAngle(null);
    };

    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.startX;
      const next = dragRef.current.startAngle + dx * 0.0085;
      orbitAngleRef.current = next;
      setOrbitAngle(next);
    };

    const onPointerUp = () => {
      dragRef.current.active = false;
    };

    const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
      if (e.touches.length === 2) {
        dragRef.current.pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };

    const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
      if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (dragRef.current.pinchDist > 0) {
          const delta = (dist - dragRef.current.pinchDist) * 0.002;
          onZoomChange(Math.max(0.8, Math.min(1.25, Number((zoom + delta).toFixed(2)))));
        }
        dragRef.current.pinchDist = dist;
      }
    };

    const runAction = async (action: NonNullable<SpatialCard['liveAction']>) => {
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
            summary: `chainId ${d.chainIdDec} (${d.chainIdHex}) · gasPrice ${d.gasPriceGwei} gwei · block #${Number(d.blockNumber).toLocaleString()}`,
            raw: JSON.stringify(d, null, 2),
          });
        } else {
          const r = await fetch('/api/probe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ target: action.target, ua: action.ua, method: action.method }),
          });
          const d = await r.json();
          if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`);
          setQuickResult({
            status: d.status,
            latencyMs: d.latencyMs,
            bytes: d.bytes,
            summary:
              d.status === 403
                ? `Live reproduction confirmed: Cloudflare blocked request with HTTP 403 (${d.bytes} B).`
                : d.status === 405
                  ? `Live reproduction confirmed: GET /api/mcp returned empty HTTP 405 (Allow: ${d.allowMethods || 'POST, OPTIONS'}).`
                  : `Live HTTP 200 response (${d.bytes.toLocaleString()} B · ${d.contentType || 'ok'}).`,
            raw: String(d.snippet || '').slice(0, 380),
          });
        }
      } catch (err) {
        setQuickResult({
          status: 502,
          latencyMs: 0,
          summary: err instanceof Error ? err.message : 'Unable to reach live server.',
        });
      } finally {
        setQuickBusy(false);
      }
    };

    // Exact responsive orbital geometry — mathematically GUARANTEES all 7 plates stay visible inside stage!
    const isNarrow = stageSize.width < 640;
    const isTablet = stageSize.width >= 640 && stageSize.width < 1024;
    const clampedZoom = Math.min(Math.max(zoom, 0.8), 1.25);

    const baseCardW = isNarrow ? 94 : isTablet ? 152 : 192;
    const baseCardH = isNarrow ? 60 : isTablet ? 96 : 120;
    const zoomScaleFactor = 0.88 + (clampedZoom - 0.8) * 0.27; // 0.88..1.00
    const cardW = Math.round(baseCardW * zoomScaleFactor);
    const cardH = Math.round(baseCardH * zoomScaleFactor);

    // Reserve full max selected card half-size + edge padding so zoomed & selected cards NEVER clip
    const safeSelectedScale = 1.12;
    const maxRx = Math.max(76, (stageSize.width - cardW * safeSelectedScale - (isNarrow ? 16 : 36)) / 2);
    const maxRy = Math.max(58, (stageSize.height - cardH * safeSelectedScale - (isNarrow ? 50 : 62)) / 2);
    const baseRx = isNarrow ? 124 : isTablet ? 255 : 370;
    const baseRy = isNarrow ? 92 : isTablet ? 104 : 116;
    const rx = Math.min(maxRx, baseRx * clampedZoom);
    const ry = Math.min(maxRy, baseRy * clampedZoom);

    // Subtle scroll glide rotates the planetarium smoothly as the user scrolls
    const totalAngle = orbitAngle + scrollProgress * 1.2;

    const selectedCard = selectedIdx !== null ? cards[selectedIdx % cards.length] : null;
    const statusColor = (status: PipelineStage['status']) =>
      status === 'error' ? '#F43F5E' : status === 'friction' ? '#F5B841' : '#10B981';

    return (
      <div className="relative w-full">
        {/* FULL-VISIBILITY ELLIPTICAL PLANETARIUM STAGE — ALL 7 FRAMES VISIBLE, ZERO MIRRORED TEXT */}
        <div
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          className="relative w-full h-[330px] sm:h-[400px] lg:h-[445px] overflow-hidden cursor-grab active:cursor-grabbing select-none"
          style={{ touchAction: 'pan-y' }}
        >
          {/* Ambient radial space glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 68% 60% at 50% 50%, rgba(18, 170, 255, 0.16), rgba(16, 185, 129, 0.06) 46%, transparent 76%)',
            }}
            aria-hidden="true"
          />

          {/* Orbital Path Ellipse SVG + Center Official Arbitrum Hub */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
            aria-hidden="true"
          >
            <ellipse
              cx={stageSize.width / 2}
              cy={stageSize.height / 2 - 6}
              rx={rx}
              ry={ry}
              fill="none"
              stroke="rgba(18, 170, 255, 0.34)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <ellipse
              cx={stageSize.width / 2}
              cy={stageSize.height / 2 - 6}
              rx={rx * 0.62}
              ry={ry * 0.62}
              fill="none"
              stroke="rgba(148, 163, 184, 0.16)"
              strokeWidth="1"
            />
          </svg>

          {/* Center Planetarium Core: Official Arbitrum One Hub */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center pointer-events-none z-20"
            style={{ marginTop: '-6px' }}
          >
            <div className="relative p-2.5 sm:p-3 rounded-full bg-[#091224]/92 border border-[#12AAFF]/50 shadow-[0_0_36px_rgba(18,170,255,0.38)]">
              <ArbitrumLogo className="w-8 h-8 sm:w-11 sm:h-11" />
            </div>
            <span className="mt-1.5 text-[10px] font-mono-tabular text-sky-300 bg-[#050811]/85 px-2 py-0.5 rounded border border-sky-500/25 whitespace-nowrap">
              Arbitrum · #351
            </span>
          </div>

          {/* All 7 (or 3) Real Photorealistic Frames Orbiting Upright — NEVER Mirrored, NEVER Hidden */}
          {cards.map((card, i) => {
            const theta = i * stepRad + totalAngle;
            const x = Math.sin(theta) * rx;
            const y = Math.cos(theta) * ry - 6;
            const depth = (Math.cos(theta) + 1) * 0.5; // 0 back .. 1 front
            const isSelected = selectedIdx === i;
            const accent = statusColor(card.stage.status);

            // Smooth readable depth scaling — back cards stay crisp and clearly visible!
            const scale = (0.76 + depth * 0.28) * (isSelected ? 1.12 : 1.0);
            const opacity = isSelected ? 1 : 0.72 + depth * 0.28;
            const zIndex = isSelected ? 90 : 30 + Math.round(depth * 40);

            return (
              <button
                key={`${mode}-${card.id}`}
                type="button"
                onClick={() => focusIndex(i)}
                aria-label={`Select ${card.stage.label}`}
                className="group absolute left-1/2 top-1/2 rounded-lg overflow-hidden border text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                style={{
                  width: `${cardW}px`,
                  height: `${cardH}px`,
                  transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
                  zIndex,
                  opacity,
                  borderColor: isSelected ? accent : 'rgba(148, 163, 184, 0.42)',
                  boxShadow: isSelected
                    ? `0 12px 34px rgba(0,0,0,0.8), 0 0 24px ${accent}70`
                    : '0 8px 20px rgba(0,0,0,0.65)',
                  transition: 'border-color 200ms ease, box-shadow 200ms ease',
                }}
              >
                <img
                  src={card.imageUrl}
                  alt={card.alt}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/92 via-[#050811]/12 to-transparent" />

                {/* Top badge row: stage index + Official Arbitrum mini emblem on Stage 05 */}
                <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-mono-tabular px-1.5 py-0.5 rounded bg-[#050811]/88 border border-white/15 text-white">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
                    {card.stage.index}
                  </span>
                  {card.isArbitrum && (
                    <span className="p-0.5 rounded bg-[#050811]/85 border border-[#12AAFF]/50">
                      <ArbitrumLogo className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </span>
                  )}
                </div>

                {/* Always upright, crisp readable label */}
                <div className="absolute bottom-1.5 left-2 right-2">
                  <div className="text-[10px] sm:text-xs font-bold text-white leading-tight truncate drop-shadow">
                    {card.stage.label}
                  </div>
                </div>
              </button>
            );
          })}

          {/* Left / Right Orbit Buttons */}
          <button
            type="button"
            onClick={() => focusIndex(((selectedIdx ?? 0) - 1 + count) % count)}
            aria-label="Rotate orbit left"
            className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full glass-panel text-slate-200 hover:text-white absolute left-4 top-1/2 -translate-y-1/2 z-[95] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => focusIndex(((selectedIdx ?? 0) + 1) % count)}
            aria-label="Rotate orbit right"
            className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full glass-panel text-slate-200 hover:text-white absolute right-4 top-1/2 -translate-y-1/2 z-[95] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] sm:text-[11px] font-mono-tabular text-slate-400 pointer-events-none whitespace-nowrap z-[95]">
            All {count} frames visible · Drag to orbit · Tap any frame to expand below
          </div>
        </div>

        {/* EXPANDABLE DETAIL PANEL CLEANLY BELOW THE FULL ORBIT (NEVER COVERS BACK CARDS!) */}
        {selectedCard && (
          <div className="max-w-5xl mx-auto px-5 md:px-8 mt-4 mb-6">
            <div
              className="glass-panel-elevated rounded-2xl overflow-hidden border transition-colors"
              style={{ borderColor: `${statusColor(selectedCard.stage.status)}55` }}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                <div className="md:col-span-5 relative min-h-[190px] bg-slate-950 overflow-hidden">
                  <img
                    src={selectedCard.imageUrl}
                    alt={selectedCard.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {selectedCard.isArbitrum && (
                    <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#050811]/88 border border-[#12AAFF]/50 text-xs font-mono-tabular text-sky-200">
                      <ArbitrumLogo className="w-4 h-4" />
                      Arbitrum One · 42161
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080e1c]/80 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0a1122]/80 pointer-events-none" />
                </div>

                <div className="md:col-span-7 p-5 md:p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="text-xs font-mono-tabular" style={{ color: statusColor(selectedCard.stage.status) }}>
                        {selectedCard.kicker}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedIdx(null)}
                        aria-label="Collapse detail panel"
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">{selectedCard.headline}</h2>
                    <p className="text-sm text-slate-300 leading-relaxed mb-3">{selectedCard.subtitle}</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{selectedCard.stage.detail}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {selectedCard.liveAction && (
                      <button
                        type="button"
                        disabled={quickBusy}
                        onClick={() => runAction(selectedCard.liveAction!)}
                        className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                        style={{ backgroundColor: statusColor(selectedCard.stage.status) }}
                      >
                        {quickBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : selectedCard.liveAction.kind === 'scroll' ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <Zap className="w-3.5 h-3.5" />
                        )}
                        {quickBusy ? 'Running live check...' : selectedCard.liveAction.label}
                      </button>
                    )}

                    <a
                      href={`#${selectedCard.stage.chapterId}`}
                      className="text-xs font-mono-tabular text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      Open full section <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {quickResult && (
                    <div className="mt-4 p-3 rounded-lg bg-[#04070f] border border-slate-700 text-xs">
                      <div className="flex items-center justify-between gap-2 mb-1">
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
                          className="text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Clear
                        </button>
                      </div>
                      <p className="text-slate-200 mb-1.5">{quickResult.summary}</p>
                      {quickResult.raw && (
                        <pre className="p-2 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono-tabular text-sky-200 overflow-x-auto max-h-24 whitespace-pre-wrap break-all">
                          {quickResult.raw}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);
