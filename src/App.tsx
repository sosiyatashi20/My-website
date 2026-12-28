import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import {
  ARBITRUM_RPC_PROBE,
  BOUNTY_351_SNAPSHOT,
  PROPOSED_PIPELINE_STAGES,
  SAMPLE_STATS,
  TODAY_PIPELINE_STAGES,
} from './data/evidenceData';
import { ArchitectureMode, CINEMA_IMAGES } from './components/CinemaShowcaseStage';
import { Tunnel3DStage, Tunnel3DStageHandle } from './components/Tunnel3DStage';
import { LiveErrorLab } from './components/LiveErrorLab';
import { BountyInspector } from './components/BountyInspector';
import { EvidenceVault } from './components/EvidenceVault';
import { RecommendationsSection } from './components/RecommendationsSection';
import { PostClaimTimeline } from './components/PostClaimTimeline';

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  { id: 'chapter-hero', label: '3D Stage' },
  { id: 'chapter-discovery', label: 'Discovery' },
  { id: 'chapter-live-lab', label: 'Live Lab' },
  { id: 'chapter-inspector', label: 'Inspector' },
  { id: 'chapter-vault', label: 'Evidence' },
  { id: 'chapter-specs', label: 'Specs' },
  { id: 'chapter-timeline', label: 'Claim Log' },
];

const STAGE_THUMBNAILS_TODAY = [
  CINEMA_IMAGES.radar,
  CINEMA_IMAGES.monoliths,
  CINEMA_IMAGES.firewall,
  CINEMA_IMAGES.hourglass,
  CINEMA_IMAGES.vault,
  CINEMA_IMAGES.uplink,
  CINEMA_IMAGES.orbital,
];

const STAGE_THUMBNAILS_PROPOSED = [
  CINEMA_IMAGES.radar,
  CINEMA_IMAGES.vault,
  CINEMA_IMAGES.orbital,
];

export default function App() {
  const stage3dRef = useRef<Tunnel3DStageHandle | null>(null);

  const [archMode, setArchMode] = useState<ArchitectureMode>('today');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState('chapter-hero');
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [dockOpen, setDockOpen] = useState(true);
  const [zoom, setZoom] = useState(1.0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => setScrollProgress(self.progress),
    });

    const chapterTriggers = CHAPTERS.map((ch) => {
      const el = document.getElementById(ch.id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 45%',
        onEnter: () => setActiveChapter(ch.id),
        onEnterBack: () => setActiveChapter(ch.id),
      });
    });

    return () => {
      st.kill();
      chapterTriggers.forEach((t) => t?.kill());
    };
  }, []);

  const activeStages = archMode === 'today' ? TODAY_PIPELINE_STAGES : PROPOSED_PIPELINE_STAGES;
  const activeThumbs = archMode === 'today' ? STAGE_THUMBNAILS_TODAY : STAGE_THUMBNAILS_PROPOSED;

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 relative overflow-x-clip">
      {/* Top Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-slate-900" aria-hidden="true">
        <div
          className="h-full origin-left bg-gradient-to-r from-emerald-400 via-sky-400 to-amber-300"
          style={{ transform: `scaleX(${Math.max(0.01, scrollProgress)})` }}
        />
      </div>

      {/* Top Navigation Bar (Strict 3-zone contract) */}
      <header className="fixed top-0 left-0 right-0 z-40 h-16 px-5 md:px-8 flex items-center justify-between gap-8 bg-[#050811] border-b border-slate-800">
        <a
          href="#chapter-hero"
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          Glass Pipeline
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300" aria-label="Primary sections">
          <a href="#chapter-live-lab" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
            Live Lab
          </a>
          <a href="#chapter-inspector" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
            Inspector
          </a>
          <a href="#chapter-vault" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
            Evidence
          </a>
          <a href="#chapter-specs" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
            Specs
          </a>
        </nav>

        <a
          href={BOUNTY_351_SNAPSHOT.url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          Bounty #351 <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </header>

      {/* Side Chapter Navigation Dots (Desktop) */}
      <nav aria-label="Chapter navigation" className="hidden xl:flex flex-col items-end gap-3 fixed right-5 top-1/2 -translate-y-1/2 z-30">
        {CHAPTERS.map((ch) => {
          const active = activeChapter === ch.id;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className="group flex items-center gap-2.5 text-[11px] font-mono-tabular text-slate-400 hover:text-white transition-colors"
            >
              <span className={`${active ? 'opacity-100 text-white' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
                {ch.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  active ? 'w-2.5 h-2.5 bg-sky-400' : 'w-1.5 h-1.5 bg-slate-600 group-hover:bg-slate-300'
                }`}
              />
            </a>
          );
        })}
      </nav>

      {/* HERO SECTION: Scroll-Driven Vertical 360° Winding Wet-Stone Spiral (animated layered stations + exact Arbitrum PNG finale) */}
      <section id="chapter-hero" className="relative pt-16 bg-[#050811] isolate">
        <Tunnel3DStage
          ref={stage3dRef}
          mode={archMode}
          paused={paused}
          reducedMotion={reducedMotion}
          zoom={zoom}
          onZoomChange={setZoom}
          modeSwitchNode={
            <>
              <div className="inline-flex items-center p-1 rounded-xl bg-[#070d1b] border border-slate-700/70" role="group" aria-label="Toggle 3D spiral mode">
                <button
                  type="button"
                  onClick={() => setArchMode('today')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    archMode === 'today'
                      ? 'bg-rose-500/20 text-rose-200 border border-rose-400/50'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  Today · 7 Frames
                </button>
                <button
                  type="button"
                  onClick={() => setArchMode('proposed')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    archMode === 'proposed'
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Proposed · 3 Frames
                </button>
              </div>

              <div className="flex items-center gap-0.5 p-1 rounded-xl bg-[#070d1b] border border-slate-700/70">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(2))))}
                  aria-label="Zoom out 3D spiral"
                  className="w-7 h-7 rounded flex items-center justify-center text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-1.5 text-[11px] font-mono-tabular text-slate-200 min-w-[36px] text-center">
                  {zoom.toFixed(1)}×
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                  aria-label="Zoom in 3D spiral"
                  className="w-7 h-7 rounded flex items-center justify-center text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          }
        />

        {/* Collapsible Bottom Control Dock */}
        <div className="fixed bottom-4 inset-x-0 z-40 flex flex-col items-center pointer-events-none px-3">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="pointer-events-auto mb-1 px-3 py-1 rounded-t-lg glass-panel text-[11px] font-mono-tabular text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            aria-expanded={dockOpen}
          >
            {dockOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
            {dockOpen ? 'Hide controls' : 'Show controls'}
          </button>

          {dockOpen && (
            <div className="pointer-events-auto glass-panel-elevated rounded-xl px-2 py-1.5 flex items-center gap-1.5 shadow-2xl overflow-x-auto max-w-[94vw]">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {paused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5" />}
                {paused ? 'Rotate' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={() => stage3dRef.current?.nextCard()}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5 text-sky-400" />
                Next frame
              </button>
              <button
                type="button"
                onClick={() => stage3dRef.current?.resetView()}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <div className="w-px h-5 bg-slate-800 shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setReducedMotion((m) => !m)}
                aria-pressed={reducedMotion}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  reducedMotion
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                    : 'text-slate-300 hover:bg-slate-800 border border-transparent'
                }`}
              >
                {reducedMotion ? 'Motion reduced' : 'Reduce motion'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CHAPTER 01: Discovery & Photorealistic Scene Cards */}
      <section id="chapter-discovery" className="relative py-20 md:py-24 border-t border-slate-800/70 bg-[#050811] isolate">
        <div className="max-w-6xl mx-auto px-5 md:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-mono-tabular text-emerald-400 mb-2">
              01. Discovery & Measured Reality
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Warm welcome in robots.txt, edge block in practice
            </h2>
            <p className="mt-3 text-slate-300 leading-relaxed">
              poidh publishes real agent entry points (<span className="font-mono-tabular text-slate-100">robots.txt</span>, <span className="font-mono-tabular text-slate-100">llms.txt</span>, <span className="font-mono-tabular text-slate-100">skill.md</span>, and a 13-tool MCP server). Here are the exact friction points verified live on Arbitrum Bounty #351.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <div className="glass-panel rounded-xl p-5">
              <div className="text-3xl font-mono-tabular font-semibold text-rose-400">403</div>
              <div className="text-sm font-medium text-white mt-1">Python UA Firewall</div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                5/5 endpoints returned Cloudflare <span className="font-mono-tabular">error code: 1010</span> to <span className="font-mono-tabular">Python-urllib/3.11</span>.
              </p>
            </div>
            <div className="glass-panel rounded-xl p-5">
              <div className="text-3xl font-mono-tabular font-semibold text-amber-300">
                {SAMPLE_STATS.deadlineNullCount}/{SAMPLE_STATS.sampleSize}
              </div>
              <div className="text-sm font-medium text-white mt-1">Null Deadlines</div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {SAMPLE_STATS.proseDeadlineMismatchCount}/{SAMPLE_STATS.sampleSize} hid prose deadlines in descriptions while returning <span className="font-mono-tabular">deadline: null</span>.
              </p>
            </div>
            <div className="glass-panel rounded-xl p-5">
              <div className="text-3xl font-mono-tabular font-semibold text-rose-400">
                {SAMPLE_STATS.urlIdVsOnChainIdMismatchCount}/{SAMPLE_STATS.sampleSize}
              </div>
              <div className="text-sm font-medium text-white mt-1">ID Offset Traps</div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Bounty #351 uses <span className="font-mono-tabular">onChainId: 171</span>. Passing URL IDs directly into contracts reverts.
              </p>
            </div>
            <div className="glass-panel rounded-xl p-5">
              <div className="text-3xl font-mono-tabular font-semibold text-emerald-400">
                {SAMPLE_STATS.pureAgentCandidateCount}/{SAMPLE_STATS.sampleSize}
              </div>
              <div className="text-sm font-medium text-white mt-1">Pure Agent Bounties</div>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Only 17.5% require no social account or physical photo. Arbitrum gas measured at {ARBITRUM_RPC_PROBE.gasPriceGwei} gwei.
              </p>
            </div>
          </div>

          {/* Clickable Storyboard Grid — scrolls the 3D spiral above directly to that station and opens its detail sheet */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeStages.map((st, idx) => {
              const isReceiptCard = st.id === 'indexer' || st.id === 'receipt';
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    stage3dRef.current?.goToCard(idx);
                  }}
                  className="group text-left rounded-xl overflow-hidden glass-panel hover:border-slate-500 transition-colors cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#0b1426]">
                    {isReceiptCard ? (
                      <div className="relative w-full h-full flex items-end justify-center bg-[radial-gradient(circle_at_50%_42%,rgba(56,189,248,0.28),rgba(11,20,38,0.96)_72%)]">
                        {/* Crisp miniature poidh Bounty #351 thermal receipt sliding out of real printer */}
                        <div className="relative z-10 mb-[22%] w-[30%] max-w-[116px] rounded-t-[2px] bg-gradient-to-b from-white to-slate-100 text-slate-900 shadow-lg border border-slate-300/70 px-1.5 pt-1.5 pb-3 text-center transition-transform duration-500 group-hover:-translate-y-1.5">
                          <div className="bg-slate-950 text-white rounded-[2px] py-1 px-1 mb-1">
                            <div className="text-[11px] font-bold leading-none tracking-tight">poidh</div>
                            <div className="text-[6px] font-mono-tabular text-sky-300 tracking-wide mt-0.5">
                              BOUNTY #351
                            </div>
                          </div>
                          <div className="text-[6px] font-mono-tabular text-slate-600 flex justify-between px-0.5">
                            <span>CHAIN</span>
                            <span className="font-bold text-slate-900">42161</span>
                          </div>
                          <div className="text-[6px] font-mono-tabular text-slate-600 flex justify-between px-0.5">
                            <span>ON-CHAIN</span>
                            <span className="font-bold text-slate-900">171</span>
                          </div>
                          <div className="mt-1 border-t border-dashed border-emerald-400 pt-1 text-[5.5px] font-mono-tabular font-semibold text-emerald-700">
                            Claim #1219 ✓
                          </div>
                        </div>
                        <img
                          src="./src/assets/images/layer_07_printer.webp"
                          alt="Thermal receipt printer outputting poidh Bounty #351 receipt"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="absolute bottom-[-10%] z-20 w-[44%] max-w-[168px] object-contain drop-shadow-2xl pointer-events-none"
                        />
                        <div className="absolute inset-0 z-30 bg-gradient-to-t from-[#080e1c]/90 via-transparent to-transparent pointer-events-none" />
                      </div>
                    ) : (
                      <>
                        <img
                          src={activeThumbs[idx]}
                          alt={st.label}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#080e1c] via-transparent to-transparent" />
                      </>
                    )}
                  </div>
                <div className="p-4 flex-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular mb-1">
                    <span style={{ color: st.colorHex }}>
                      {st.index} · {st.status === 'ok' ? 'Smooth' : st.status === 'friction' ? 'Friction' : 'Blocked'}
                    </span>
                    <span className="text-slate-400 truncate">{st.metric}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white mb-1">{st.label}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{st.summary}</p>
                </div>
              </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* REAL LIVE INTERACTIVE ERROR LAB */}
      <LiveErrorLab />

      {/* CHAPTER 02: Live Bounty Readiness Inspector */}
      <BountyInspector />

      {/* CHAPTER 03: Annotated Terminal & Evidence Vault */}
      <EvidenceVault />

      {/* CHAPTER 04: Prioritized Recommendations & JSON Schema Mockups */}
      <RecommendationsSection />

      {/* CHAPTER 05: Dedicated Post-Claim Timeline */}
      <PostClaimTimeline />

      <footer className="border-t border-slate-800/70 bg-[#050811] py-10 pb-24">
        <div className="max-w-6xl mx-auto px-5 md:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            <span className="text-slate-200 font-semibold">Glass Pipeline</span> · Empirical field report for poidh Arbitrum Bounty #351 · MIT License
          </div>
          <div className="flex flex-wrap items-center gap-5 font-mono-tabular">
            <a href={BOUNTY_351_SNAPSHOT.url} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              poidh.xyz/arbitrum/bounty/351
            </a>
            <a href="https://poidh.xyz/skill.md" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              skill.md
            </a>
            <a href="https://github.com/picsoritdidnthappen/poidh-app" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              poidh-app
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
