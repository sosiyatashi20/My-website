import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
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
import { ArchitectureMode, CINEMA_IMAGES } from './CinemaShowcaseStage';

// Pre-allocated scratch math helpers (zero GC inside animation loop)
const _ndc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();
const _pt = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _side = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);
const _lookTarget = new THREE.Vector3();
const _clipNormal = new THREE.Vector3(0, 1, 0);

// Exact verified local transparent WebP layer paths + exact uploaded Arbitrum PNG
const LAYER_01_RADAR_URL = '/src/assets/images/layer_01_radar.webp';
const LAYER_02_CUBE_URL = '/src/assets/images/layer_02_cube.webp';
const LAYER_02_PAGE_URL = '/src/assets/images/layer_02_page.webp';
const LAYER_03_SHIELD_URL = '/src/assets/images/layer_03_shield.webp';
const LAYER_03_ROBOT_URL = '/src/assets/images/layer_03_robot.webp';
const LAYER_04_HOURGLASS_URL = '/src/assets/images/layer_04_hourglass.webp';
const LAYER_05_WALLET_OPEN_URL = '/src/assets/images/layer_05_wallet_open.webp';
const LAYER_05_WALLET_FLAP_URL = '/src/assets/images/layer_05_wallet_flap.webp';
const LAYER_05_GAUGE_URL = '/src/assets/images/layer_05_gauge.webp';
const LAYER_06_BLOCK_URL = '/src/assets/images/layer_06_block.webp';
const LAYER_07_PRINTER_URL = '/src/assets/images/layer_07_printer.webp';
const WET_STONE_TEX_URL = '/src/assets/images/wet_stone_road_tex.webp';
const ARBITRUM_FINALE_URL = '/assets/aistudio/arbitrum-finale-transparent_1__df38606a.png';

// True 360-degree winding vertical dark wet stone spiral geometry (delicate refined scale)
const SPIRAL_RADIUS = 3.2;
const SPIRAL_STEP_Y = 2.0;
const ROAD_HALF_WIDTH = 0.22; // Slender ribbon cleanly beneath halved hero objects
const ROAD_OFFSET_Y = -0.92;
const HERO_SCALE = 0.52; // Half the previous size for refined, delicate mobile framing

export interface TunnelFrameData {
  id: string;
  shortIndex: string;
  shortTitle: string;
  kind:
    | 'layered-radar'
    | 'layered-docs'
    | 'layered-firewall'
    | 'layered-hourglass'
    | 'layered-wallet'
    | 'layered-chain'
    | 'layered-receipt'
    | 'arbitrum-finale';
  imageUrl: string;
  alt: string;
  stage: PipelineStage;
  kicker: string;
  headline: string;
  subtitle: string;
  isArbitrum?: boolean;
  haloInner: string;
  haloMid: string;
  liveAction?: {
    label: string;
    target?: 'robots' | 'llms' | 'skill' | 'bounty351' | 'mcp';
    ua?: 'python' | 'curl' | 'browser';
    method?: 'GET' | 'POST';
    kind: 'probe' | 'arbitrum' | 'scroll';
    scrollTo?: string;
  };
}

const ARBITRUM_FINALE_STAGE: PipelineStage = {
  id: 'arbitrum-finale',
  index: 'ARB',
  label: 'Arbitrum One',
  shortLabel: 'Arbitrum',
  status: 'ok',
  metric: 'chainId 42161 · onChainId 171',
  summary: 'Bounty #351 settles on Arbitrum One via the verified poidh v3 contract.',
  detail:
    'This finale emblem uses your exact uploaded Arbitrum logo without redrawing or neon outlines. All live gas checks query arb1.arbitrum.io/rpc directly.',
  chapterId: 'chapter-timeline',
  colorHex: '#6cb4ee',
};

const TODAY_FRAMES: TunnelFrameData[] = [
  {
    id: 'discovery',
    shortIndex: '01',
    shortTitle: 'Discovery',
    kind: 'layered-radar',
    imageUrl: CINEMA_IMAGES.radar,
    alt: 'Brushed steel radar dish sending expanding waves',
    stage: TODAY_PIPELINE_STAGES[0],
    kicker: '01 · HTTP 200 · 85.2 ms',
    headline: 'Discovery starts welcoming',
    subtitle:
      'robots.txt and llms.txt explicitly invite AI agents and point directly to skill.md, docs.poidh.xyz, and /data JSON endpoints.',
    haloInner: 'rgba(84, 182, 255, 0.56)',
    haloMid: 'rgba(26, 98, 180, 0.24)',
    liveAction: { label: 'Test robots.txt live', kind: 'probe', target: 'robots', ua: 'curl', method: 'GET' },
  },
  {
    id: 'docs',
    shortIndex: '02',
    shortTitle: 'Docs & /data',
    kind: 'layered-docs',
    imageUrl: CINEMA_IMAGES.monoliths,
    alt: 'Glass document plates orbiting a sapphire data cube',
    stage: TODAY_PIPELINE_STAGES[1],
    kicker: '02 · 20.7 KB /data · 84.1 KB skill.md',
    headline: 'Rich JSON, heavy manual',
    subtitle:
      '/arbitrum/bounty/351/data returns structured bounty state in 108.9 ms, while skill.md weighs 84,131 bytes (2,916 lines).',
    haloInner: 'rgba(64, 212, 232, 0.52)',
    haloMid: 'rgba(24, 118, 152, 0.22)',
    liveAction: { label: 'Fetch Bounty #351 /data', kind: 'probe', target: 'bounty351', ua: 'curl', method: 'GET' },
  },
  {
    id: 'firewall',
    shortIndex: '03',
    shortTitle: 'UA Firewall',
    kind: 'layered-firewall',
    imageUrl: CINEMA_IMAGES.firewall,
    alt: 'Real metal and glass shield stopping a compact industrial robot',
    stage: TODAY_PIPELINE_STAGES[2],
    kicker: '03 · HTTP 403 · error code: 1010',
    headline: 'The silent UA firewall',
    subtitle:
      'Despite robots.txt allowing all agents, Cloudflare blocks Python-urllib/3.11 with HTTP 403 on all 5 probed endpoints.',
    haloInner: 'rgba(255, 118, 128, 0.44)',
    haloMid: 'rgba(130, 56, 120, 0.20)',
    liveAction: { label: 'Reproduce HTTP 403 live', kind: 'probe', target: 'bounty351', ua: 'python', method: 'GET' },
  },
  {
    id: 'deadline',
    shortIndex: '04',
    shortTitle: 'Deadlines',
    kind: 'layered-hourglass',
    imageUrl: CINEMA_IMAGES.hourglass,
    alt: 'Real crystal hourglass with matte black blindfold and falling golden sand',
    stage: TODAY_PIPELINE_STAGES[3],
    kicker: '04 · 40/40 null · 25/40 prose mismatch',
    headline: 'Time hidden in prose',
    subtitle:
      'Every sampled open bounty returns deadline: null. Bounty #351 hides "Dec 28, 2026 11:59pm PST" inside English text.',
    haloInner: 'rgba(255, 200, 102, 0.54)',
    haloMid: 'rgba(155, 96, 36, 0.22)',
    liveAction: { label: 'Inspect deadline mismatch', kind: 'scroll', scrollTo: 'chapter-inspector' },
  },
  {
    id: 'wallet',
    shortIndex: '05',
    shortTitle: 'Wallet & Gas',
    kind: 'layered-wallet',
    imageUrl: CINEMA_IMAGES.vault,
    alt: 'Leather bifold wallet opening and closing beside an analog fuel gauge',
    stage: TODAY_PIPELINE_STAGES[4],
    kicker: '05 · Arbitrum One (chainId 42161) · 35/40 ID offset',
    headline: 'One bounty, two IDs',
    subtitle:
      'Bounty URL #351 maps to onChainId 171 on Arbitrum One. Passing URL IDs directly into the v3 contract reverts.',
    isArbitrum: true,
    haloInner: 'rgba(255, 186, 108, 0.52)',
    haloMid: 'rgba(56, 118, 178, 0.22)',
    liveAction: { label: 'Read live Arbitrum gas', kind: 'arbitrum' },
  },
  {
    id: 'upload',
    shortIndex: '06',
    shortTitle: 'Upload & Tx',
    kind: 'layered-chain',
    imageUrl: CINEMA_IMAGES.uplink,
    alt: 'Light pulse jumping across a chain of machined titanium blocks',
    stage: TODAY_PIPELINE_STAGES[5],
    kicker: '06 · GET /api/mcp 405 · POST 200',
    headline: 'Method mismatch at uplink',
    subtitle:
      'GET /api/mcp returns an empty 405 while POST works with 13 MCP tools — and proof URI accepts media only, not webpage URLs.',
    haloInner: 'rgba(82, 224, 245, 0.54)',
    haloMid: 'rgba(32, 96, 168, 0.22)',
    liveAction: { label: 'Trigger GET /api/mcp 405', kind: 'probe', target: 'mcp', ua: 'curl', method: 'GET' },
  },
  {
    id: 'indexer',
    shortIndex: '07',
    shortTitle: 'Receipts',
    kind: 'layered-receipt',
    imageUrl: CINEMA_IMAGES.orbital,
    alt: 'Printed white receipt sliding out of a compact thermal printer',
    stage: TODAY_PIPELINE_STAGES[6],
    kicker: '07 · Pending real on-chain tx',
    headline: 'Waiting for the ledger',
    subtitle:
      'No canonical receipt URL exists yet after createClaim(). Zero transaction hashes are fabricated before real confirmation.',
    haloInner: 'rgba(130, 206, 255, 0.54)',
    haloMid: 'rgba(42, 108, 168, 0.24)',
    liveAction: { label: 'Jump to claim log', kind: 'scroll', scrollTo: 'chapter-timeline' },
  },
  {
    id: 'arbitrum-finale',
    shortIndex: 'ARB',
    shortTitle: 'Arbitrum One',
    kind: 'arbitrum-finale',
    imageUrl: ARBITRUM_FINALE_URL,
    alt: 'Arbitrum One official emblem standing at the end of the dark wet stone road',
    stage: ARBITRUM_FINALE_STAGE,
    kicker: 'Finale · Arbitrum One · chainId 42161',
    headline: 'Built for Arbitrum Bounty #351',
    subtitle:
      'On-chain settlement happens on Arbitrum One (`onChainId: 171`). Gas measured live via public RPC — zero fabricated tx hashes.',
    isArbitrum: true,
    haloInner: 'rgba(88, 182, 255, 0.62)',
    haloMid: 'rgba(28, 98, 178, 0.28)',
    liveAction: { label: 'Read live Arbitrum gas', kind: 'arbitrum' },
  },
];

const PROPOSED_FRAMES: TunnelFrameData[] = [
  {
    id: 'readiness',
    shortIndex: '01',
    shortTitle: 'Readiness',
    kind: 'layered-radar',
    imageUrl: CINEMA_IMAGES.radar,
    alt: 'Brushed steel radar dish sending expanding waves',
    stage: PROPOSED_PIPELINE_STAGES[0],
    kicker: 'Proposed 01 · Single Idempotent GET',
    headline: 'GET /claim-readiness',
    subtitle:
      'One compact JSON call returns onChainId, UTC submissionDeadline, gas estimate, proof-URI policy, and UA allowlist status.',
    haloInner: 'rgba(72, 212, 176, 0.50)',
    haloMid: 'rgba(24, 108, 148, 0.22)',
    liveAction: { label: 'View JSON schema spec', kind: 'scroll', scrollTo: 'chapter-specs' },
  },
  {
    id: 'submit',
    shortIndex: '02',
    shortTitle: 'POST /claims',
    kind: 'layered-wallet',
    imageUrl: CINEMA_IMAGES.vault,
    alt: 'Leather wallet opening and closing beside an analog fuel gauge',
    stage: PROPOSED_PIPELINE_STAGES[1],
    kicker: 'Proposed 02 · Arbitrum Structured Submission',
    headline: 'POST /claims',
    subtitle:
      'Idempotency key, separated proofMediaUri vs evidenceUrls, unsigned EIP-1559 payload, and pre-flight simulation verdict.',
    isArbitrum: true,
    haloInner: 'rgba(255, 192, 118, 0.50)',
    haloMid: 'rgba(42, 118, 178, 0.22)',
    liveAction: { label: 'Test live POST /api/mcp', kind: 'probe', target: 'mcp', ua: 'curl', method: 'POST' },
  },
  {
    id: 'receipt',
    shortIndex: '03',
    shortTitle: 'Receipt URL',
    kind: 'layered-receipt',
    imageUrl: CINEMA_IMAGES.orbital,
    alt: 'Printed white receipt sliding out of a compact thermal printer',
    stage: PROPOSED_PIPELINE_STAGES[2],
    kicker: 'Proposed 03 · Deterministic Receipt',
    headline: 'Persistent receipt URL',
    subtitle:
      'Single retry-safe receipt endpoint tracking pending → on-chain → indexed → accepted with observed indexer lag timing.',
    haloInner: 'rgba(130, 206, 255, 0.54)',
    haloMid: 'rgba(42, 108, 168, 0.24)',
    liveAction: { label: 'Jump to claim ledger', kind: 'scroll', scrollTo: 'chapter-timeline' },
  },
  {
    id: 'arbitrum-finale',
    shortIndex: 'ARB',
    shortTitle: 'Arbitrum One',
    kind: 'arbitrum-finale',
    imageUrl: ARBITRUM_FINALE_URL,
    alt: 'Arbitrum One emblem at end of stone road',
    stage: ARBITRUM_FINALE_STAGE,
    kicker: 'Finale · Arbitrum One · chainId 42161',
    headline: 'Built for Arbitrum Bounty #351',
    subtitle:
      'On-chain settlement happens on Arbitrum One (`onChainId: 171`). Gas measured live via public RPC — zero fabricated tx hashes.',
    isArbitrum: true,
    haloInner: 'rgba(88, 182, 255, 0.62)',
    haloMid: 'rgba(28, 98, 178, 0.28)',
    liveAction: { label: 'Read live Arbitrum gas', kind: 'arbitrum' },
  },
];

export interface Tunnel3DStageHandle {
  nextCard: () => void;
  prevCard: () => void;
  goToCard: (index: number) => void;
  resetView: () => void;
}

interface Tunnel3DStageProps {
  mode: ArchitectureMode;
  paused: boolean;
  reducedMotion: boolean;
  zoom: number;
  onZoomChange: (z: number) => void;
  modeSwitchNode?: React.ReactNode;
}

interface LiveQuickResult {
  status: number;
  latencyMs: number;
  bytes?: number;
  summary: string;
  raw?: string;
}

const statusCss = (status: PipelineStage['status']) =>
  status === 'error' ? '#F43F5E' : status === 'friction' ? '#F5B841' : '#10B981';

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/** True full 360-degree spiral path across all stations from 0 to count - 1 */
function spiralAngleFor(s: number, stationCount: number): number {
  const span = Math.max(1, stationCount - 1);
  return (s / span) * Math.PI * 2;
}

function spiralPoint(s: number, stationCount: number, target: THREE.Vector3): THREE.Vector3 {
  const angle = spiralAngleFor(s, stationCount);
  const r = SPIRAL_RADIUS + Math.sin(angle * 2) * 0.25;
  return target.set(Math.sin(angle) * r, -s * SPIRAL_STEP_Y, Math.cos(angle) * r);
}

function texAspect(tex: THREE.Texture): number {
  const img = tex.image as { width?: number; height?: number } | undefined;
  const w = img?.width ?? 1;
  const h = img?.height ?? 1;
  return w / Math.max(1, h);
}

/** Soft radial shadow decal grounding objects naturally on the narrow wet stone road */
function createContactShadowTex(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(0,0,0,0.86)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.38)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/** Soft radial glow/mist puff texture for rich warm/cool studio halos & floating dust */
function createSoftGlowTex(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const size = 192;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.42, midRgba);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/** Crisp thin radar wave ring texture (soft glowing arcs radiating from dish horn) */
function createRadarWaveTex(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(128, 224, 255, 0.95)';
  ctx.lineWidth = 7;
  ctx.shadowColor = 'rgba(86, 198, 255, 0.95)';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/** Crisp high-DPI thermal receipt modeled after a poidh Bounty #351 page (0 KB download, zero fake tx hash!) */
function createPoidhReceiptTex(): THREE.CanvasTexture {
  const w = 512;
  const h = 980;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Paper body with serrated zigzag top edge
  const teeth = 16;
  const toothW = (w - 36) / teeth;
  const left = 18;
  const right = w - 18;
  const topY = 26;
  const bottomY = h - 18;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(left, topY + 14);
  for (let i = 0; i < teeth; i++) {
    ctx.lineTo(left + i * toothW + toothW * 0.5, topY);
    ctx.lineTo(left + (i + 1) * toothW, topY + 14);
  }
  ctx.lineTo(right, bottomY);
  ctx.lineTo(left, bottomY);
  ctx.closePath();

  const paperGrad = ctx.createLinearGradient(0, topY, 0, bottomY);
  paperGrad.addColorStop(0, '#ffffff');
  paperGrad.addColorStop(0.75, '#f6f8fb');
  paperGrad.addColorStop(1, '#e6ecf5');
  ctx.fillStyle = paperGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.stroke();

  // Subtle top accent band evoking poidh bounty page header
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(left + 26, 76, right - left - 52, 92);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(left + 26, 162, right - left - 52, 6);

  // Brand title: poidh
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('poidh', w / 2, 134);

  // Subheading: Bounty page title
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('ARBITRUM BOUNTY #351', w / 2, 156);

  // Bounty page pill badge
  const pillW = 240;
  const pillH = 38;
  const pillX = (w - pillW) / 2;
  const pillY = 196;
  ctx.fillStyle = '#e0f2fe';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 19);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0369a1';
  ctx.font = 'bold 19px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('BOUNTY PAGE · OPEN', w / 2, pillY + 26);

  // Horizontal dashed rule
  const drawRule = (y: number) => {
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left + 32, y);
    ctx.lineTo(right - 32, y);
    ctx.stroke();
    ctx.restore();
  };

  drawRule(262);

  // Bounty summary fields (100% honest, zero fabricated tx hashes!)
  const rows: Array<[string, string, string]> = [
    ['PLATFORM', 'poidh.xyz', '#0f172a'],
    ['NETWORK', 'Arbitrum One', '#0284c7'],
    ['CHAIN ID', '42161', '#0f172a'],
    ['URL ID', '#351', '#0f172a'],
    ['ON-CHAIN ID', '171', '#0f172a'],
    ['DEADLINE', 'null (in prose)', '#b45309'],
    ['PYTHON UA', 'HTTP 403', '#be123c'],
    ['MCP GET', 'HTTP 405', '#b45309'],
  ];

  let ry = 310;
  rows.forEach(([label, val, color]) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = '600 21px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(label, left + 34, ry);

    ctx.textAlign = 'right';
    ctx.fillStyle = color;
    ctx.font = 'bold 23px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(val, right - 34, ry);
    ry += 48;
  });

  drawRule(ry + 6);

  // Claim receipt status box (honestly awaiting real tx)
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(left + 30, ry + 28, right - left - 60, 88, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 17px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('TX RECEIPT STATUS', w / 2, ry + 58);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 21px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('Pending real on-chain tx', w / 2, ry + 92);

  // Crisp realistic barcode at bottom
  const barTop = ry + 144;
  const barH = 74;
  const barStart = left + 56;
  const barWidth = right - left - 112;
  ctx.fillStyle = '#0f172a';
  const pattern = [4, 2, 1, 3, 2, 1, 5, 2, 2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 4, 2, 1, 2, 3, 1, 4, 2, 2, 1, 3, 2, 1, 4, 2, 3, 1, 2, 2, 4, 1, 2];
  const totalUnits = pattern.reduce((a, b) => a + b, 0);
  let cursor = barStart;
  pattern.forEach((u, idx) => {
    const bw = (u / totalUnits) * barWidth;
    if (idx % 2 === 0) ctx.fillRect(cursor, barTop, Math.max(2, bw - 0.5), barH);
    cursor += bw;
  });

  // Footer URL
  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('poidh.xyz/arbitrum/bounty/351', w / 2, h - 42);

  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Slender dark wet basalt stone ribbon (~1/3 the width of halved hero objects) with rich film reflections */
function buildThinWetStoneSpiralRoad(
  stationCount: number,
  stoneTex: THREE.Texture | null
): { group: THREE.Group; material: THREE.MeshPhysicalMaterial; dispose: () => void } {
  const group = new THREE.Group();
  const samplePts: THREE.Vector3[] = [];
  const startS = -0.35;
  const endS = stationCount - 0.55;
  const steps = Math.max(72, stationCount * 22);

  for (let i = 0; i <= steps; i++) {
    const s = startS + (i / steps) * (endS - startS);
    samplePts.push(spiralPoint(s, stationCount, new THREE.Vector3()));
  }
  const curve = new THREE.CatmullRomCurve3(samplePts);

  const segs = Math.max(120, stationCount * 32);
  const positions = new Float32Array((segs + 1) * 2 * 3);
  const uvs = new Float32Array((segs + 1) * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    curve.getPointAt(u, _pt);
    curve.getTangentAt(u, _tan).normalize();
    _side.crossVectors(_tan, _worldUp).normalize();
    if (_side.lengthSq() < 0.001) _side.set(1, 0, 0);

    const lx = _pt.x - _side.x * ROAD_HALF_WIDTH;
    const ly = _pt.y + ROAD_OFFSET_Y;
    const lz = _pt.z - _side.z * ROAD_HALF_WIDTH;
    const rx = _pt.x + _side.x * ROAD_HALF_WIDTH;
    const ry = _pt.y + ROAD_OFFSET_Y;
    const rz = _pt.z + _side.z * ROAD_HALF_WIDTH;

    const vi = i * 6;
    positions[vi] = lx;
    positions[vi + 1] = ly;
    positions[vi + 2] = lz;
    positions[vi + 3] = rx;
    positions[vi + 4] = ry;
    positions[vi + 5] = rz;

    const ui = i * 4;
    uvs[ui] = 0;
    uvs[ui + 1] = u * stationCount * 3.2;
    uvs[ui + 2] = 0.5;
    uvs[ui + 3] = u * stationCount * 3.2;

    if (i < segs) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  roadGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  roadGeo.setIndex(indices);
  roadGeo.computeVertexNormals();

  // Rendered behind heroes (depthWrite: false, renderOrder: -5) with restrained dark wet-stone tone
  const material = new THREE.MeshPhysicalMaterial({
    color: 0x26354a,
    map: stoneTex,
    roughness: 0.28,
    metalness: 0.26,
    clearcoat: 0.72,
    clearcoatRoughness: 0.22,
    reflectivity: 0.65,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const roadMesh = new THREE.Mesh(roadGeo, material);
  roadMesh.renderOrder = -5;
  group.add(roadMesh);

  return {
    group,
    material,
    dispose() {
      roadGeo.dispose();
      material.dispose();
    },
  };
}

export const Tunnel3DStage = React.forwardRef<Tunnel3DStageHandle, Tunnel3DStageProps>(
  function Tunnel3DStage({ mode, paused, reducedMotion, zoom, onZoomChange, modeSwitchNode }, ref) {
    const frames = mode === 'today' ? TODAY_FRAMES : PROPOSED_FRAMES;
    const count = frames.length;

    const scrollTrackRef = useRef<HTMLDivElement | null>(null);
    const canvasMountRef = useRef<HTMLDivElement | null>(null);

    const [activeIdx, setActiveIdx] = useState(0);
    const [detailOpen, setDetailOpen] = useState(false);
    const [quickBusy, setQuickBusy] = useState(false);
    const [quickResult, setQuickResult] = useState<LiveQuickResult | null>(null);

    const modeRef = useRef<ArchitectureMode>(mode);
    const framesRef = useRef<TunnelFrameData[]>(frames);
    const pausedRef = useRef(paused);
    const reducedRef = useRef(reducedMotion);
    const zoomRef = useRef(zoom);
    const activeIdxRef = useRef(0);
    const scrollProgressRef = useRef(0);
    // Unclamped yaw offset allows FREE full 360-degree horizontal rotation by dragging!
    const dragOffsetRef = useRef({ yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0 });
    const isDraggingRef = useRef(false);
    const pointerDownPosRef = useRef({ x: 0, y: 0 });
    const inViewRef = useRef(true);
    const requestRenderRef = useRef<() => void>(() => {});
    const rebuildModeRef = useRef<(newMode: ArchitectureMode) => void>(() => {});
    const ensureTexturesRef = useRef<(idx: number) => void>(() => {});

    useEffect(() => {
      pausedRef.current = paused;
      if (!paused) requestRenderRef.current();
    }, [paused]);

    useEffect(() => {
      reducedRef.current = reducedMotion;
      requestRenderRef.current();
    }, [reducedMotion]);

    useEffect(() => {
      zoomRef.current = zoom;
      requestRenderRef.current();
    }, [zoom]);

    useEffect(() => {
      setQuickResult(null);
      ensureTexturesRef.current(activeIdx);
    }, [activeIdx, mode]);

    useEffect(() => {
      if (!detailOpen) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setDetailOpen(false);
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [detailOpen]);

    const scrollToStation = (idx: number, openDetails = false) => {
      const clamped = ((idx % count) + count) % count;
      activeIdxRef.current = clamped;
      setActiveIdx(clamped);
      ensureTexturesRef.current(clamped);
      if (openDetails) setDetailOpen(true);

      const track = scrollTrackRef.current;
      if (track && count > 1) {
        const rect = track.getBoundingClientRect();
        const trackTopDoc = window.scrollY + rect.top;
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight + 64);
        const ratio = clamped / (count - 1);
        const targetY = trackTopDoc - 64 + ratio * scrollable;
        window.scrollTo({ top: targetY, behavior: reducedRef.current ? 'auto' : 'smooth' });
      }
      requestRenderRef.current();
    };

    useImperativeHandle(ref, () => ({
      nextCard() {
        scrollToStation((activeIdxRef.current + 1) % count, detailOpen);
      },
      prevCard() {
        scrollToStation((activeIdxRef.current - 1 + count) % count, detailOpen);
      },
      goToCard(index: number) {
        scrollToStation(index, true);
      },
      resetView() {
        dragOffsetRef.current.targetYaw = 0;
        dragOffsetRef.current.targetPitch = 0;
        onZoomChange(1.0);
        setDetailOpen(false);
        scrollToStation(0, false);
      },
    }));

    useEffect(() => {
      if (modeRef.current === mode) return;
      modeRef.current = mode;
      framesRef.current = frames;
      activeIdxRef.current = 0;
      setActiveIdx(0);
      setDetailOpen(false);
      scrollProgressRef.current = 0;
      rebuildModeRef.current(mode);
      requestRenderRef.current();
    }, [mode, frames]);

    useEffect(() => {
      const onScroll = () => {
        const track = scrollTrackRef.current;
        if (!track) return;
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight + 64);
        const raw = (64 - rect.top) / scrollable;
        const clamped = Math.max(0, Math.min(1, raw));
        scrollProgressRef.current = clamped;

        const maxIdx = Math.max(1, framesRef.current.length - 1);
        const nearest = Math.round(clamped * maxIdx);
        if (nearest !== activeIdxRef.current) {
          activeIdxRef.current = nearest;
          setActiveIdx(nearest);
          ensureTexturesRef.current(nearest);
        }
        requestRenderRef.current();
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      };
    }, []);

    // One-time Three.js Brighter Rich 360-degree Cinematic Spiral initialization
    useEffect(() => {
      const mount = canvasMountRef.current;
      if (!mount) return;

      const isSoftwareGl = detectSoftwareGl();
      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.28;
      renderer.localClippingEnabled = true;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.shadowMap.enabled = false;
      renderer.setClearColor(0x0b1426, 1);

      const width = mount.clientWidth || window.innerWidth;
      const height = mount.clientHeight || window.innerHeight;
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b1426);
      scene.fog = new THREE.FogExp2(0x0c172b, 0.046);

      const camera = new THREE.PerspectiveCamera(40, width / Math.max(height, 1), 0.1, 70);
      _raycaster.layers.set(1);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      pmrem.dispose();

      // Rich warm/cool studio film lighting — bright crisp contrast on wet basalt & metal!
      const hemi = new THREE.HemisphereLight(0x8cc6ff, 0x1e2c44, 1.55);
      const warmKey = new THREE.DirectionalLight(0xffdfb0, 2.55);
      warmKey.position.set(8, 10, 7);
      const coolRim = new THREE.DirectionalLight(0x4eb8ff, 2.35);
      coolRim.position.set(-8, 6, -9);
      const camFillLight = new THREE.PointLight(0xffffff, 1.15, 16);
      scene.add(hemi, warmKey, coolRim, camFillLight);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const texLoader = new THREE.TextureLoader();

      const shadowTex = createContactShadowTex();
      const mistPuffTex = createSoftGlowTex('rgba(165, 200, 235, 0.24)', 'rgba(82, 118, 160, 0.10)');
      const sparkTex = createSoftGlowTex('rgba(255, 236, 155, 1.0)', 'rgba(255, 118, 52, 0.56)');
      const sweepTex = createSoftGlowTex('rgba(255, 248, 232, 0.65)', 'rgba(182, 224, 255, 0.22)');
      const pulseOrbTex = createSoftGlowTex('rgba(170, 248, 255, 1.0)', 'rgba(56, 198, 255, 0.52)');
      const dustTex = createSoftGlowTex('rgba(220, 238, 255, 0.9)', 'rgba(128, 196, 255, 0.35)');
      const radarWaveTex = createRadarWaveTex();
      const poidhReceiptTex = createPoidhReceiptTex();
      poidhReceiptTex.anisotropy = Math.min(4, maxAniso);

      // Gentle floating atmospheric particles throughout the spiral cylinder
      const dustCount = 120;
      const dustPositions = new Float32Array(dustCount * 3);
      const dustBaseY = new Float32Array(dustCount);
      const dustSpeeds = new Float32Array(dustCount);
      for (let i = 0; i < dustCount; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 1.6 + Math.random() * 5.2;
        dustPositions[i * 3] = Math.cos(ang) * rad;
        dustPositions[i * 3 + 1] = 2.0 - Math.random() * 20.0;
        dustPositions[i * 3 + 2] = Math.sin(ang) * rad;
        dustBaseY[i] = dustPositions[i * 3 + 1];
        dustSpeeds[i] = 0.25 + Math.random() * 0.55;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
      const dustMat = new THREE.PointsMaterial({
        map: dustTex,
        color: 0xd9ecff,
        size: 0.11,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const dustPoints = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPoints);

      // Load seamless wet dark stone road texture (tiny 62 KB WebP!)
      let stoneTex: THREE.Texture | null = null;
      let road: { group: THREE.Group; material: THREE.MeshPhysicalMaterial; dispose: () => void } | null = null;
      texLoader.load(WET_STONE_TEX_URL, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = Math.min(4, maxAniso);
        stoneTex = t;
        if (road) {
          road.material.map = t;
          road.material.needsUpdate = true;
        }
        requestRenderRef.current();
      });

      interface StationInstance {
        index: number;
        basePos: THREE.Vector3;
        data: TunnelFrameData;
        root: THREE.Group;
        content: THREE.Group;
        proxy: THREE.Mesh;
        requested: boolean;
        materialsToFade: Array<{ mat: THREE.Material; baseOpacity: number }>;
        texturesToDispose: THREE.Texture[];
        currentOpacity: number;
        // Station 01: Radar + waves
        radarGroup?: THREE.Group;
        radarWaves?: THREE.Mesh[];
        // Station 02: Data cube + orbiting glass pages
        cubeMesh?: THREE.Mesh;
        orbitPages?: THREE.Mesh[];
        // Station 03: Shield + Robot + Spark
        shieldMesh?: THREE.Mesh;
        robotMesh?: THREE.Mesh;
        robotShadow?: THREE.Mesh;
        sparkSprite?: THREE.Sprite;
        // Station 04: Blindfolded Hourglass + golden sand
        hourglassGroup?: THREE.Group;
        sandParticles?: THREE.Points;
        // Station 05: Opening/closing leather wallet + analog fuel gauge needle
        walletFlapPivot?: THREE.Group;
        gaugeNeedlePivot?: THREE.Group;
        // Station 06: Metal blocks + jumping light orb
        chainBlocks?: THREE.Mesh[];
        chainGlows?: THREE.Sprite[];
        chainOrb?: THREE.Sprite;
        // Station 07: Printer + sliding white receipt with world-Y slot clipping plane
        receiptMesh?: THREE.Mesh;
        receiptClipPlane?: THREE.Plane;
        receiptSlotOffsetY?: number;
        receiptHeight?: number;
        // Finale: Arbitrum emblem light sweep
        finaleSweepMesh?: THREE.Mesh;
        finaleArrived?: boolean;
        finaleArrivalTime?: number;
      }

      const worldRoot = new THREE.Group();
      scene.add(worldRoot);

      const shadowGeo = new THREE.PlaneGeometry(2.6, 1.15);
      shadowGeo.rotateX(-Math.PI / 2);
      const proxyGeo = new THREE.BoxGeometry(3.5, 2.9, 1.4);
      const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
      const mistGeo = new THREE.PlaneGeometry(4.4, 1.6);
      const waveGeo = new THREE.PlaneGeometry(1.0, 1.0);

      let stations: StationInstance[] = [];
      let proxyMeshes: THREE.Mesh[] = [];

      const loadSingleTex = (
        url: string,
        st: StationInstance,
        onReady: (tex: THREE.Texture) => void
      ) => {
        texLoader.load(url, (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = Math.min(4, maxAniso);
          st.texturesToDispose.push(tex);
          onReady(tex);
          requestRenderRef.current();
        });
      };

      const loadStationAssets = (st: StationInstance | undefined) => {
        if (!st || st.requested) return;
        st.requested = true;

        if (st.data.kind === 'layered-radar') {
          // 01: Gleaming brushed-steel radar dish + 3 expanding radio waves
          const rGroup = new THREE.Group();
          rGroup.position.set(0, -0.05, 0);
          st.content.add(rGroup);
          st.radarGroup = rGroup;

          loadSingleTex(LAYER_01_RADAR_URL, st, (tex) => {
            const h = 2.72;
            const w = h * texAspect(tex);
            const mat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: st.currentOpacity,
              depthWrite: false,
              side: THREE.FrontSide,
            });
            const dish = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
            dish.renderOrder = 3;
            rGroup.add(dish);
            st.materialsToFade.push({ mat, baseOpacity: 1.0 });
          });

          const waves: THREE.Mesh[] = [];
          for (let k = 0; k < 3; k++) {
            const wMat = new THREE.MeshBasicMaterial({
              map: radarWaveTex,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              side: THREE.DoubleSide,
            });
            const ring = new THREE.Mesh(waveGeo, wMat);
            ring.position.set(-0.06, 0.28, 0.22);
            ring.renderOrder = 4;
            rGroup.add(ring);
            waves.push(ring);
          }
          st.radarWaves = waves;
        } else if (st.data.kind === 'layered-docs') {
          // 02: Sapphire glowing data cube + 4 translucent glass document sheets circling around it
          loadSingleTex(LAYER_02_CUBE_URL, st, (tex) => {
            const h = 1.98;
            const w = h * texAspect(tex);
            const mat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: st.currentOpacity,
              depthWrite: false,
              side: THREE.FrontSide,
            });
            const cube = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
            cube.position.set(0, 0.06, 0);
            cube.renderOrder = 3;
            st.content.add(cube);
            st.cubeMesh = cube;
            st.materialsToFade.push({ mat, baseOpacity: 1.0 });
          });

          const pages: THREE.Mesh[] = [];
          loadSingleTex(LAYER_02_PAGE_URL, st, (tex) => {
            const h = 1.04;
            const w = h * texAspect(tex);
            const geo = new THREE.PlaneGeometry(w, h);
            for (let p = 0; p < 4; p++) {
              const pMat = new THREE.MeshBasicMaterial({
                map: tex,
                transparent: true,
                opacity: 0.9 * st.currentOpacity,
                depthWrite: false,
                side: THREE.DoubleSide,
              });
              const page = new THREE.Mesh(geo, pMat);
              page.renderOrder = 4;
              st.content.add(page);
              pages.push(page);
              st.materialsToFade.push({ mat: pMat, baseOpacity: 0.9 });
            }
            st.orbitPages = pages;
          });
        } else if (st.data.kind === 'layered-firewall') {
          // 03: Metal/glass shield + compact industrial robot rushing in, sparking, recoiling & bouncing back
          loadSingleTex(LAYER_03_SHIELD_URL, st, (tex) => {
            const h = 2.75;
            const w = h * texAspect(tex);
            const mat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: st.currentOpacity,
              depthWrite: false,
              side: THREE.FrontSide,
            });
            const shield = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
            shield.position.set(0.62, -0.04, 0.06);
            shield.renderOrder = 3;
            st.content.add(shield);
            st.shieldMesh = shield;
            st.materialsToFade.push({ mat, baseOpacity: 1.0 });
          });

          loadSingleTex(LAYER_03_ROBOT_URL, st, (tex) => {
            const h = 1.24;
            const w = h * texAspect(tex);
            const mat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: st.currentOpacity,
              depthWrite: false,
              side: THREE.FrontSide,
            });
            const robot = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
            robot.position.set(-0.92, -0.82, 0.16);
            robot.renderOrder = 4;
            st.content.add(robot);
            st.robotMesh = robot;
            st.materialsToFade.push({ mat, baseOpacity: 1.0 });

            const shMat = new THREE.MeshBasicMaterial({
              map: shadowTex,
              transparent: true,
              opacity: 0.72 * st.currentOpacity,
              depthWrite: false,
              polygonOffset: true,
              polygonOffsetFactor: -1,
            });
            const rShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.75), shMat);
            rShadow.rotation.x = -Math.PI / 2;
            rShadow.position.set(-0.92, -1.42, 0.14);
            st.content.add(rShadow);
            st.robotShadow = rShadow;
            st.materialsToFade.push({ mat: shMat, baseOpacity: 0.72 });
          });

          const spMat = new THREE.SpriteMaterial({
            map: sparkTex,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const spark = new THREE.Sprite(spMat);
          spark.position.set(0.24, -0.62, 0.28);
          spark.scale.set(0.95, 0.95, 1);
          spark.renderOrder = 5;
          st.content.add(spark);
          st.sparkSprite = spark;
        } else if (st.data.kind === 'layered-hourglass') {
          // 04: Blindfolded crystal hourglass + falling golden sand + smooth 180° flip loop
          const hgGroup = new THREE.Group();
          hgGroup.position.set(0, 0.04, 0);
          st.content.add(hgGroup);
          st.hourglassGroup = hgGroup;

          loadSingleTex(LAYER_04_HOURGLASS_URL, st, (tex) => {
            const h = 2.86;
            const w = h * texAspect(tex);
            const mat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: st.currentOpacity,
              depthWrite: false,
              side: THREE.DoubleSide,
            });
            const hgMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
            hgMesh.renderOrder = 3;
            hgGroup.add(hgMesh);
            st.materialsToFade.push({ mat, baseOpacity: 1.0 });
          });

          const grainCount = 34;
          const pos = new Float32Array(grainCount * 3);
          for (let i = 0; i < grainCount; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 0.09;
            pos[i * 3 + 1] = -Math.random() * 0.88;
            pos[i * 3 + 2] = 0.08;
          }
          const gGeo = new THREE.BufferGeometry();
          gGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
          const gMat = new THREE.PointsMaterial({
            color: 0xffd67a,
            size: 0.072,
            transparent: true,
            opacity: 0.95 * st.currentOpacity,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          const grains = new THREE.Points(gGeo, gMat);
          grains.renderOrder = 4;
          hgGroup.add(grains);
          st.sandParticles = grains;
          st.materialsToFade.push({ mat: gMat, baseOpacity: 0.95 });
        } else if (st.data.kind === 'layered-wallet') {
          // 05: Real leather wallet opening/closing via 3D hinged front flap + analog fuel gauge with rotating needle
          const walletGroup = new THREE.Group();
          walletGroup.position.set(-0.62, -0.15, 0.02);
          st.content.add(walletGroup);

          loadSingleTex(LAYER_05_WALLET_OPEN_URL, st, (tex) => {
            const w = 2.45;
            const h = w / texAspect(tex);
            const mat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: st.currentOpacity,
              depthWrite: false,
              side: THREE.FrontSide,
            });
            const body = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
            body.renderOrder = 2;
            walletGroup.add(body);
            st.materialsToFade.push({ mat, baseOpacity: 1.0 });
          });

          // Hinged right leather cover flap swinging smoothly open & closed at center spine (x = 0)
          const flapPivot = new THREE.Group();
          flapPivot.position.set(-0.02, 0, 0.06);
          walletGroup.add(flapPivot);
          st.walletFlapPivot = flapPivot;

          loadSingleTex(LAYER_05_WALLET_FLAP_URL, st, (tex) => {
            const h = 1.07;
            const w = 1.24;
            const mat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: st.currentOpacity,
              depthWrite: false,
              side: THREE.DoubleSide,
            });
            const flap = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
            flap.position.set(w / 2, 0, 0);
            flap.renderOrder = 4;
            flapPivot.add(flap);
            st.materialsToFade.push({ mat, baseOpacity: 1.0 });
          });

          // Analog machined stainless-steel fuel gauge dial + crisp swinging orange-red pointer needle
          const gaugeGroup = new THREE.Group();
          gaugeGroup.position.set(1.06, 0.34, 0.14);
          st.content.add(gaugeGroup);

          loadSingleTex(LAYER_05_GAUGE_URL, st, (tex) => {
            const d = 1.48;
            const mat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: st.currentOpacity,
              depthWrite: false,
              side: THREE.FrontSide,
            });
            const dial = new THREE.Mesh(new THREE.PlaneGeometry(d, d / texAspect(tex)), mat);
            dial.renderOrder = 3;
            gaugeGroup.add(dial);
            st.materialsToFade.push({ mat, baseOpacity: 1.0 });
          });

          // Glossy bright orange-red fuel needle rotating cleanly around center pivot
          const needlePivot = new THREE.Group();
          needlePivot.position.set(0, 0, 0.06);
          gaugeGroup.add(needlePivot);
          st.gaugeNeedlePivot = needlePivot;

          const needleShape = new THREE.Shape();
          needleShape.moveTo(-0.045, -0.10);
          needleShape.lineTo(0.045, -0.10);
          needleShape.lineTo(0.012, 0.44);
          needleShape.lineTo(-0.012, 0.44);
          needleShape.closePath();
          const nGeo = new THREE.ShapeGeometry(needleShape);
          const nMat = new THREE.MeshBasicMaterial({
            color: 0xff5a2c,
            transparent: true,
            opacity: st.currentOpacity,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          const needle = new THREE.Mesh(nGeo, nMat);
          needle.renderOrder = 5;
          needlePivot.add(needle);
          st.materialsToFade.push({ mat: nMat, baseOpacity: 1.0 });

          const capGeo = new THREE.CircleGeometry(0.11, 24);
          const capMat = new THREE.MeshBasicMaterial({
            color: 0xcbd5e1,
            transparent: true,
            opacity: st.currentOpacity,
            depthWrite: false,
          });
          const cap = new THREE.Mesh(capGeo, capMat);
          cap.position.z = 0.07;
          cap.renderOrder = 6;
          gaugeGroup.add(cap);
          st.materialsToFade.push({ mat: capMat, baseOpacity: 1.0 });
        } else if (st.data.kind === 'layered-chain') {
          // 06: Chain of 4 real titanium blocks + bright light orb jumping from block to block
          const blocks: THREE.Mesh[] = [];
          const glows: THREE.Sprite[] = [];
          const xOffsets = [-1.35, -0.45, 0.45, 1.35];
          const yOffsets = [-0.42, -0.12, 0.16, 0.42];

          loadSingleTex(LAYER_06_BLOCK_URL, st, (tex) => {
            const h = 0.96;
            const w = h * texAspect(tex);
            const geo = new THREE.PlaneGeometry(w, h);
            for (let b = 0; b < 4; b++) {
              const gMat = new THREE.SpriteMaterial({
                map: pulseOrbTex,
                transparent: true,
                opacity: 0.12 * st.currentOpacity,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              });
              const glow = new THREE.Sprite(gMat);
              glow.position.set(xOffsets[b], yOffsets[b], -0.05);
              glow.scale.set(1.5, 1.5, 1);
              glow.renderOrder = 2;
              st.content.add(glow);
              glows.push(glow);

              const mat = new THREE.MeshBasicMaterial({
                map: tex,
                transparent: true,
                opacity: st.currentOpacity,
                depthWrite: false,
                side: THREE.FrontSide,
              });
              const blk = new THREE.Mesh(geo, mat);
              blk.position.set(xOffsets[b], yOffsets[b], 0.02);
              blk.renderOrder = 3;
              st.content.add(blk);
              blocks.push(blk);
              st.materialsToFade.push({ mat, baseOpacity: 1.0 });
            }
            st.chainBlocks = blocks;
            st.chainGlows = glows;
          });

          const orbMat = new THREE.SpriteMaterial({
            map: pulseOrbTex,
            transparent: true,
            opacity: 0.98 * st.currentOpacity,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const orb = new THREE.Sprite(orbMat);
          orb.scale.set(0.85, 0.85, 1);
          orb.position.set(xOffsets[0], yOffsets[0] + 0.55, 0.18);
          orb.renderOrder = 6;
          st.content.add(orb);
          st.chainOrb = orb;
          st.materialsToFade.push({ mat: orbMat, baseOpacity: 0.98 });
        } else if (st.data.kind === 'layered-receipt') {
          // 07: Sleek thermal printer + crisp poidh Bounty #351 receipt sliding cleanly UP & OUT of the glowing slot
          const slotOffsetY = -0.06;
          const rHeight = 2.18;
          const clipPlane = new THREE.Plane(_clipNormal, -(st.basePos.y + slotOffsetY * HERO_SCALE));
          st.receiptClipPlane = clipPlane;
          st.receiptSlotOffsetY = slotOffsetY;
          st.receiptHeight = rHeight;

          loadSingleTex(LAYER_07_PRINTER_URL, st, (tex) => {
            const h = 1.62;
            const w = h * texAspect(tex);
            const mat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: st.currentOpacity,
              depthWrite: false,
              side: THREE.FrontSide,
            });
            const printer = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
            printer.position.set(0, -0.64, 0.08);
            printer.renderOrder = 5;
            st.content.add(printer);
            st.materialsToFade.push({ mat, baseOpacity: 1.0 });
          });

          const rAspect = 512 / 980;
          const rWidth = rHeight * rAspect;
          const rMat = new THREE.MeshBasicMaterial({
            map: poidhReceiptTex,
            transparent: true,
            opacity: st.currentOpacity,
            depthWrite: false,
            clippingPlanes: [clipPlane],
            side: THREE.FrontSide,
          });
          const receipt = new THREE.Mesh(new THREE.PlaneGeometry(rWidth, rHeight), rMat);
          receipt.position.set(-0.04, slotOffsetY - 0.35, 0.03);
          receipt.renderOrder = 4;
          st.content.add(receipt);
          st.receiptMesh = receipt;
          st.materialsToFade.push({ mat: rMat, baseOpacity: 1.0 });
        } else if (st.data.kind === 'arbitrum-finale') {
          // Exact uploaded Arbitrum PNG emblem — ZERO redrawing, ZERO neon outline, subtle 3D depth, ONE soft light sweep
          loadSingleTex(ARBITRUM_FINALE_URL, st, (tex) => {
            const h = 2.86;
            const w = h * texAspect(tex);
            const emblemGeo = new THREE.PlaneGeometry(w, h);

            for (let d = 1; d <= 3; d++) {
              const edgeMat = new THREE.MeshBasicMaterial({
                map: tex,
                color: d === 3 ? 0x3b4d66 : 0x6c809a,
                transparent: true,
                opacity: st.currentOpacity,
                depthWrite: false,
                side: THREE.FrontSide,
              });
              const edgeMesh = new THREE.Mesh(emblemGeo, edgeMat);
              edgeMesh.position.set(0, 0.06, -d * 0.038);
              edgeMesh.renderOrder = 2;
              st.content.add(edgeMesh);
              st.materialsToFade.push({ mat: edgeMat, baseOpacity: 1.0 });
            }

            const frontMat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: st.currentOpacity,
              depthWrite: false,
              side: THREE.FrontSide,
            });
            const front = new THREE.Mesh(emblemGeo, frontMat);
            front.position.set(0, 0.06, 0.01);
            front.renderOrder = 4;
            st.content.add(front);
            st.materialsToFade.push({ mat: frontMat, baseOpacity: 1.0 });

            const reflMat = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: 0.30 * st.currentOpacity,
              depthWrite: false,
              color: 0xaad0f5,
              side: THREE.FrontSide,
            });
            const refl = new THREE.Mesh(emblemGeo, reflMat);
            refl.scale.y = -0.46;
            refl.position.set(0, -1.96, 0.14);
            refl.renderOrder = 1;
            st.content.add(refl);
            st.materialsToFade.push({ mat: reflMat, baseOpacity: 0.30 });

            const swMat = new THREE.MeshBasicMaterial({
              map: sweepTex,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            });
            const sweep = new THREE.Mesh(new THREE.PlaneGeometry(1.2, h * 1.15), swMat);
            sweep.position.set(-2.2, 0.06, 0.06);
            sweep.rotation.z = -0.24;
            sweep.renderOrder = 5;
            st.content.add(sweep);
            st.finaleSweepMesh = sweep;
          });
        }
      };

      const ensureCurrentAndNext = (idx: number) => {
        loadStationAssets(stations[idx]);
        loadStationAssets(stations[idx + 1]);
      };
      ensureTexturesRef.current = ensureCurrentAndNext;

      const clearWorld = () => {
        if (road) {
          worldRoot.remove(road.group);
          road.dispose();
          road = null;
        }
        stations.forEach((st) => {
          st.texturesToDispose.forEach((t) => t.dispose());
          st.content.traverse((obj) => {
            const m = obj as THREE.Mesh;
            if (m.geometry && m.geometry !== shadowGeo && m.geometry !== proxyGeo && m.geometry !== mistGeo && m.geometry !== waveGeo) {
              m.geometry.dispose();
            }
            if (m.material) {
              const matsArr = Array.isArray(m.material) ? m.material : [m.material];
              matsArr.forEach((mt) => {
                if (mt !== proxyMat) mt.dispose();
              });
            }
          });
          worldRoot.remove(st.root);
        });
        stations = [];
        proxyMeshes = [];
      };

      const buildSpiralForMode = (targetMode: ArchitectureMode) => {
        clearWorld();
        const list = targetMode === 'today' ? TODAY_FRAMES : PROPOSED_FRAMES;

        road = buildThinWetStoneSpiralRoad(list.length, stoneTex);
        worldRoot.add(road.group);

        stations = list.map((data, idx) => {
          const basePos = spiralPoint(idx, list.length, new THREE.Vector3());

          const root = new THREE.Group();
          root.position.copy(basePos);

          const content = new THREE.Group();
          content.scale.setScalar(HERO_SCALE);
          content.position.set(0, -0.10, 0);
          root.add(content);

          // Grounded soft contact shadow resting directly on the slender wet stone road
          const shMat = new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          });
          const contactShadow = new THREE.Mesh(shadowGeo, shMat);
          contactShadow.position.set(0, -1.56, 0);
          content.add(contactShadow);

          // Subtle refined warm/cool studio backlight halo behind each halved station
          const haloTex = createSoftGlowTex(data.haloInner, data.haloMid);
          const haloMat = new THREE.SpriteMaterial({
            map: haloTex,
            transparent: true,
            opacity: 0.85,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          const haloSprite = new THREE.Sprite(haloMat);
          haloSprite.position.set(0, 0.08, -0.55);
          haloSprite.scale.set(4.1, 3.8, 1);
          haloSprite.renderOrder = 0;
          content.add(haloSprite);

          // Delicate atmospheric mist at base bend
          const mistMat = new THREE.MeshBasicMaterial({
            map: mistPuffTex,
            transparent: true,
            opacity: 0.30,
            depthWrite: false,
          });
          const mistSheet = new THREE.Mesh(mistGeo, mistMat);
          mistSheet.position.set(0, -1.16, -0.65);
          content.add(mistSheet);

          const proxy = new THREE.Mesh(proxyGeo, proxyMat);
          proxy.layers.set(1);
          proxy.userData.stationIndex = idx;
          content.add(proxy);
          proxyMeshes.push(proxy);

          worldRoot.add(root);

          return {
            index: idx,
            basePos,
            data,
            root,
            content,
            proxy,
            requested: false,
            materialsToFade: [
              { mat: shMat, baseOpacity: 0.72 },
              { mat: haloMat, baseOpacity: 0.92 },
              { mat: mistMat, baseOpacity: 0.34 },
            ],
            texturesToDispose: [haloTex],
            currentOpacity: idx === 0 ? 1 : 0,
            finaleArrived: false,
            finaleArrivalTime: 0,
          };
        });

        ensureCurrentAndNext(0);
      };

      buildSpiralForMode(modeRef.current);
      rebuildModeRef.current = buildSpiralForMode;

      if (!isSoftwareGl) renderer.compile(scene, camera);

      const dom = renderer.domElement;
      let downClientX = 0;
      let downClientY = 0;

      const onPointerDown = (e: PointerEvent) => {
        isDraggingRef.current = true;
        downClientX = e.clientX;
        downClientY = e.clientY;
        pointerDownPosRef.current.x = e.clientX;
        pointerDownPosRef.current.y = e.clientY;
        dom.setPointerCapture?.(e.pointerId);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!isDraggingRef.current) return;
        const dx = e.clientX - pointerDownPosRef.current.x;
        const dy = e.clientY - pointerDownPosRef.current.y;
        pointerDownPosRef.current.x = e.clientX;
        pointerDownPosRef.current.y = e.clientY;
        // UNCLAMPED full 360-degree horizontal rotation!
        dragOffsetRef.current.targetYaw -= dx * 0.009;
        dragOffsetRef.current.targetPitch = THREE.MathUtils.clamp(
          dragOffsetRef.current.targetPitch + dy * 0.004,
          -0.28,
          0.32
        );
        requestRenderRef.current();
      };

      const onPointerUp = (e: PointerEvent) => {
        isDraggingRef.current = false;
        const moved = Math.hypot(e.clientX - downClientX, e.clientY - downClientY);
        if (moved < 8) {
          const rect = dom.getBoundingClientRect();
          _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          _raycaster.setFromCamera(_ndc, camera);
          const hits = _raycaster.intersectObjects(proxyMeshes, false);
          if (hits.length > 0) {
            const hitIdx = hits[0].object.userData.stationIndex as number;
            if (typeof hitIdx === 'number') {
              activeIdxRef.current = hitIdx;
              setActiveIdx(hitIdx);
              ensureCurrentAndNext(hitIdx);
              setDetailOpen(true);
              scrollToStation(hitIdx, true);
            }
          }
        }
      };

      dom.addEventListener('pointerdown', onPointerDown);
      dom.addEventListener('pointermove', onPointerMove);
      dom.addEventListener('pointerup', onPointerUp);
      dom.addEventListener('pointercancel', () => {
        isDraggingRef.current = false;
      });

      const onResize = () => {
        const w = mount.clientWidth || 320;
        const h = mount.clientHeight || 220;
        camera.aspect = w / Math.max(h, 1);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRenderRef.current();
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(mount);

      let tabVisible = !document.hidden;
      const io = new IntersectionObserver(
        (entries) => {
          const visible = Boolean(entries[0]?.isIntersecting);
          inViewRef.current = visible;
          if (visible && tabVisible) {
            scheduleLoop();
          } else if (!visible && frameId) {
            cancelAnimationFrame(frameId);
            window.clearTimeout(frameId);
            frameId = 0;
          }
        },
        { threshold: 0.01 }
      );
      io.observe(mount);

      const onVisibility = () => {
        tabVisible = !document.hidden;
        if (tabVisible && inViewRef.current) scheduleLoop();
      };
      document.addEventListener('visibilitychange', onVisibility);

      let frameId = 0;
      let disposed = false;
      let lastTime = performance.now();
      let animElapsed = 0;
      let currentS = 0;

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      };

      const renderFrame = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const isActiveMotion = !pausedRef.current && !reducedRef.current;
        if (isActiveMotion) animElapsed += dt;

        // Gentle floating dust motes drift slowly upward across the scene
        if (isActiveMotion) {
          const dPos = dustGeo.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < dustCount; i++) {
            const drift = Math.sin(animElapsed * dustSpeeds[i] + i) * 0.45;
            dPos.setY(i, dustBaseY[i] + drift);
          }
          dPos.needsUpdate = true;
        }

        const stCount = stations.length;
        const maxS = Math.max(0, stCount - 1);
        const targetS = scrollProgressRef.current * maxS;
        currentS = THREE.MathUtils.damp(currentS, targetS, isSoftwareGl ? 9 : 6.2, dt);

        const dOff = dragOffsetRef.current;
        dOff.yaw = THREE.MathUtils.damp(dOff.yaw, dOff.targetYaw, 8, dt);
        dOff.pitch = THREE.MathUtils.damp(dOff.pitch, dOff.targetPitch, 8, dt);

        // True 360-degree camera orbit following the full spiral + unclamped user drag!
        // Aspect-aware distance keeps halved hero objects delicate, refined & never cropped on narrow phones!
        spiralPoint(currentS, stCount, _pt);
        const angle = spiralAngleFor(currentS, stCount) + dOff.yaw;
        const isPortrait = camera.aspect < 0.85;
        const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
        const minDistForHeight = 3.9 / (2 * tanHalfFov);
        const minDistForWidth = 3.0 / (2 * tanHalfFov * Math.max(camera.aspect, 0.34));
        const baseDist = Math.max(minDistForHeight, minDistForWidth) * (isPortrait ? 1.0 : 0.92);
        const zoomFactor = 1 / Math.min(Math.max(zoomRef.current, 0.8), 1.25);
        const camDist = baseDist * zoomFactor;

        camera.position.set(
          _pt.x + Math.sin(angle) * camDist,
          _pt.y + (isPortrait ? 0.62 : 0.48) + dOff.pitch * 1.9,
          _pt.z + Math.cos(angle) * camDist
        );
        _lookTarget.set(_pt.x, _pt.y - 0.14, _pt.z);
        camera.lookAt(_lookTarget);
        camFillLight.position.copy(camera.position);

        // Show one active station brightly at a time; always face the camera cleanly!
        for (let i = 0; i < stCount; i++) {
          const st = stations[i];
          const sDist = Math.abs(i - currentS);
          const targetOp = Math.max(0, 1 - sDist * 1.48);
          st.currentOpacity = THREE.MathUtils.damp(st.currentOpacity, targetOp, 8.0, dt);

          st.root.visible = st.currentOpacity > 0.015;
          if (!st.root.visible) continue;

          // Y-axis billboarding: hero object ALWAYS faces the camera from any 360° angle!
          st.content.rotation.y = Math.atan2(
            camera.position.x - st.basePos.x,
            camera.position.z - st.basePos.z
          );

          for (let m = 0; m < st.materialsToFade.length; m++) {
            const entry = st.materialsToFade[m];
            (entry.mat as THREE.MeshBasicMaterial).opacity = entry.baseOpacity * st.currentOpacity;
          }

          if (st.data.kind === 'layered-radar') {
            // 01: Gentle radar sweep + 3 expanding radio wave rings
            if (st.radarGroup) {
              st.radarGroup.rotation.z = Math.sin(animElapsed * 0.85) * 0.055;
            }
            if (st.radarWaves) {
              for (let k = 0; k < st.radarWaves.length; k++) {
                const phase = ((animElapsed * 0.55 + k / st.radarWaves.length) % 1);
                const wave = st.radarWaves[k];
                const sc = 0.55 + phase * 3.1;
                wave.scale.set(sc, sc, 1);
                (wave.material as THREE.MeshBasicMaterial).opacity =
                  Math.sin(phase * Math.PI) * 0.72 * (1 - phase * 0.5) * st.currentOpacity;
              }
            }
          } else if (st.data.kind === 'layered-docs') {
            // 02: Data cube hovers while 4 glass pages circle cleanly in 3D depth around it
            if (st.cubeMesh) {
              st.cubeMesh.position.y = 0.06 + Math.sin(animElapsed * 1.4) * 0.08;
            }
            if (st.orbitPages) {
              for (let p = 0; p < st.orbitPages.length; p++) {
                const ang = animElapsed * 0.72 + (p * Math.PI * 2) / st.orbitPages.length;
                const page = st.orbitPages[p];
                const px = Math.cos(ang) * 1.48;
                const pz = Math.sin(ang) * 0.72;
                const py = Math.sin(ang * 2) * 0.24 + 0.05;
                page.position.set(px, py, pz);
                page.rotation.y = -ang * 0.35;
                page.renderOrder = pz >= 0 ? 5 : 2;
                const scaleMod = 0.86 + (pz + 0.72) * 0.16;
                page.scale.setScalar(scaleMod);
              }
            }
          } else if (st.data.kind === 'layered-firewall' && st.robotMesh && st.shieldMesh) {
            // 03: Robot rushes in, impacts shield with bright spark burst & recoil, bounces back
            const cycle = (animElapsed % 2.6) / 2.6;
            let rx = -0.96;
            let recoil = 0;
            let sparkOp = 0;
            if (cycle < 0.36) {
              const p = cycle / 0.36;
              rx = -0.96 + p * p * 0.96;
            } else if (cycle < 0.58) {
              const p = (cycle - 0.36) / 0.22;
              const easeOut = 1 - (1 - p) * (1 - p);
              rx = 0.0 - easeOut * 1.0;
              recoil = Math.sin(p * Math.PI) * 0.11;
              sparkOp = (1 - p) * st.currentOpacity;
            } else {
              rx = -1.0 + Math.sin(animElapsed * 3.8) * 0.035;
            }
            st.robotMesh.position.x = rx;
            st.robotMesh.rotation.z = cycle >= 0.36 && cycle < 0.5 ? 0.09 * (1 - (cycle - 0.36) / 0.14) : 0;
            if (st.robotShadow) st.robotShadow.position.x = rx;
            st.shieldMesh.position.x = 0.62 + recoil;
            if (st.sparkSprite) {
              (st.sparkSprite.material as THREE.SpriteMaterial).opacity = sparkOp;
              st.sparkSprite.scale.setScalar(0.65 + (1 - sparkOp) * 0.85);
            }
          } else if (st.data.kind === 'layered-hourglass' && st.hourglassGroup) {
            // 04: Falling golden sand grains + smooth 180° flip loop
            const cycle = (animElapsed % 5.8) / 5.8;
            const flipIndex = Math.floor(animElapsed / 5.8);
            let rotZ = flipIndex * Math.PI;
            let liftY = 0.04;
            if (cycle >= 0.72 && cycle < 0.96) {
              const p = (cycle - 0.72) / 0.24;
              const ease = p * p * (3 - 2 * p);
              rotZ = flipIndex * Math.PI + ease * Math.PI;
              liftY = 0.04 + Math.sin(p * Math.PI) * 0.28;
            } else if (cycle >= 0.96) {
              rotZ = (flipIndex + 1) * Math.PI;
            }
            st.hourglassGroup.rotation.z = rotZ;
            st.hourglassGroup.position.y = liftY;

            if (st.sandParticles) {
              st.sandParticles.visible = cycle < 0.72;
              const posAttr = st.sandParticles.geometry.attributes.position as THREE.BufferAttribute;
              for (let g = 0; g < posAttr.count; g++) {
                let py = posAttr.getY(g) - dt * (isActiveMotion ? 0.95 : 0);
                if (py < -0.88) py = 0.06;
                posAttr.setY(g, py);
              }
              posAttr.needsUpdate = true;
            }
          } else if (st.data.kind === 'layered-wallet') {
            // 05: Stitched leather wallet flap swings smoothly open/closed + fuel gauge needle sweeps E ↔ F
            if (st.walletFlapPivot) {
              const flapWave = (Math.sin(animElapsed * 1.15 - Math.PI / 2) + 1) / 2; // 0 = closed, 1 = open
              st.walletFlapPivot.rotation.y = -flapWave * (Math.PI * 0.88);
            }
            if (st.gaugeNeedlePivot) {
              const sweep = Math.sin(animElapsed * 1.45);
              st.gaugeNeedlePivot.rotation.z = sweep * 1.85; // Smoothly sweeps from E to F
            }
          } else if (st.data.kind === 'layered-chain') {
            // 06: Luminous light orb jumps cleanly from block to block in repeating parabolic arcs!
            const xOffsets = [-1.35, -0.45, 0.45, 1.35];
            const yOffsets = [-0.42, -0.12, 0.16, 0.42];
            const hopDur = 0.78;
            const totalT = (animElapsed / hopDur) % 3.6;
            if (st.chainBlocks) {
              for (let b = 0; b < st.chainBlocks.length; b++) {
                st.chainBlocks[b].position.y = yOffsets[b] + Math.sin(animElapsed * 1.8 + b * 0.9) * 0.04;
              }
            }
            if (st.chainOrb) {
              if (totalT < 3.0) {
                const seg = Math.floor(totalT);
                const frac = totalT - seg;
                const x0 = xOffsets[seg];
                const y0 = yOffsets[seg] + 0.46;
                const x1 = xOffsets[seg + 1];
                const y1 = yOffsets[seg + 1] + 0.46;
                st.chainOrb.position.x = THREE.MathUtils.lerp(x0, x1, frac);
                st.chainOrb.position.y = THREE.MathUtils.lerp(y0, y1, frac) + Math.sin(frac * Math.PI) * 0.72;
                (st.chainOrb.material as THREE.SpriteMaterial).opacity = 0.98 * st.currentOpacity;
              } else {
                const fadeOut = 1 - (totalT - 3.0) / 0.6;
                st.chainOrb.position.set(xOffsets[3], yOffsets[3] + 0.46, 0.18);
                (st.chainOrb.material as THREE.SpriteMaterial).opacity = fadeOut * 0.98 * st.currentOpacity;
              }

              if (st.chainGlows) {
                for (let b = 0; b < st.chainGlows.length; b++) {
                  const dist = Math.abs(st.chainOrb.position.x - xOffsets[b]);
                  const activeGlow = Math.max(0, 1 - dist * 1.45);
                  (st.chainGlows[b].material as THREE.SpriteMaterial).opacity =
                    (0.14 + activeGlow * 0.76) * st.currentOpacity;
                }
              }
            }
          } else if (st.data.kind === 'layered-receipt') {
            // 07: Crisp poidh Bounty #351 receipt slides cleanly upward out of glowing printer slot (scaled clip plane!)
            if (st.receiptMesh && st.receiptClipPlane !== undefined) {
              const slotY = st.receiptSlotOffsetY ?? -0.06;
              const rH = st.receiptHeight ?? 2.18;
              st.receiptClipPlane.constant = -(st.basePos.y + st.content.position.y + slotY * HERO_SCALE);
              const cycle = (animElapsed % 4.6) / 4.6;
              let emerge = 0;
              if (cycle < 0.56) {
                const p = cycle / 0.56;
                emerge = 1 - Math.pow(1 - p, 2);
              } else if (cycle < 0.88) {
                emerge = 1.0;
              } else {
                emerge = Math.max(0, 1 - (cycle - 0.88) / 0.12);
              }
              const bottomY = slotY - rH * (1 - emerge * 0.96);
              st.receiptMesh.position.y = bottomY + rH / 2;
              st.receiptMesh.rotation.z = emerge > 0.35 ? Math.sin(animElapsed * 2.0) * 0.015 * emerge : 0;
            }
          } else if (st.data.kind === 'arbitrum-finale') {
            if (sDist < 0.45 && !st.finaleArrived) {
              st.finaleArrived = true;
              st.finaleArrivalTime = animElapsed;
            } else if (sDist > 0.9) {
              st.finaleArrived = false;
            }
            if (st.finaleSweepMesh && st.finaleArrived) {
              const tSince = animElapsed - (st.finaleArrivalTime || 0);
              const mat = st.finaleSweepMesh.material as THREE.MeshBasicMaterial;
              if (tSince < 1.35) {
                const p = tSince / 1.35;
                st.finaleSweepMesh.position.x = -2.0 + p * 4.0;
                mat.opacity = Math.sin(p * Math.PI) * 0.65 * st.currentOpacity;
              } else {
                mat.opacity = 0;
              }
            }
            st.content.position.y = (1 - st.currentOpacity) * -0.35;
          }
        }

        renderer.render(scene, camera);
      };

      const loop = (now: number) => {
        if (disposed) return;
        frameId = 0;
        if (!inViewRef.current || !tabVisible) return;
        renderFrame(now);
        if (!pausedRef.current && !reducedRef.current) {
          if (isSoftwareGl) afterDraw(() => loop(performance.now()));
          else frameId = requestAnimationFrame(loop);
        }
      };

      const scheduleLoop = () => {
        if (disposed || frameId) return;
        frameId = requestAnimationFrame(loop);
      };

      requestRenderRef.current = () => {
        if (!disposed && inViewRef.current && tabVisible && !frameId) {
          frameId = requestAnimationFrame(loop);
        }
      };

      renderFrame(performance.now());
      if (!pausedRef.current && !reducedRef.current) scheduleLoop();

      return () => {
        disposed = true;
        if (frameId) {
          cancelAnimationFrame(frameId);
          window.clearTimeout(frameId);
        }
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', onVisibility);
        dom.removeEventListener('pointerdown', onPointerDown);
        dom.removeEventListener('pointermove', onPointerMove);
        dom.removeEventListener('pointerup', onPointerUp);
        clearWorld();
        stoneTex?.dispose();
        shadowTex.dispose();
        mistPuffTex.dispose();
        sparkTex.dispose();
        sweepTex.dispose();
        pulseOrbTex.dispose();
        dustTex.dispose();
        radarWaveTex.dispose();
        poidhReceiptTex.dispose();
        dustGeo.dispose();
        dustMat.dispose();
        shadowGeo.dispose();
        mistGeo.dispose();
        waveGeo.dispose();
        proxyGeo.dispose();
        proxyMat.dispose();
        envRT.dispose();
        renderer.dispose();
        if (dom.parentNode === mount) mount.removeChild(dom);
      };
    }, []);

    const runAction = async (action: NonNullable<TunnelFrameData['liveAction']>) => {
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

    const currentFrame = frames[activeIdx % frames.length];
    const accent = currentFrame.isArbitrum ? '#6cb4ee' : statusCss(currentFrame.stage.status);

    return (
      <div
        ref={scrollTrackRef}
        className="relative w-full bg-[#0b1426]"
        style={{ height: mode === 'today' ? '440vh' : '270vh' }}
      >
        {/* Sticky Full-Viewport 360° Cinematic Scene (details open cleanly BELOW the scene!) */}
        <div className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden flex flex-col bg-[#0b1426] isolate">
          {/* Minimal Top Mode Strip */}
          <div className="relative z-20 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-3 pb-1 flex flex-wrap items-center justify-between gap-2 shrink-0 pointer-events-none">
            <div className="pointer-events-auto">
              <div className="text-[11px] font-mono-tabular text-slate-300">
                poidh Arbitrum Bounty #351 · onChainId 171
              </div>
            </div>
            {modeSwitchNode && (
              <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                {modeSwitchNode}
              </div>
            )}
          </div>

          {/* 3D 360-Degree Spiral Road Viewport — stays full size, never jumps or shrinks! */}
          <div
            ref={canvasMountRef}
            className="relative w-full flex-1 min-h-[220px] cursor-grab active:cursor-grabbing"
            style={{ touchAction: 'pan-y' }}
          />

          {/* Minimal Caption Under Object: Number + Short Title + subtle tap cue */}
          <div className="relative z-20 flex flex-col items-center shrink-0 pt-2 pb-1 px-4">
            <button
              type="button"
              onClick={() => setDetailOpen((v) => !v)}
              className="group text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg px-4 py-1.5 hover:bg-slate-800/40 transition-colors"
            >
              <div className="inline-flex items-center gap-2">
                <span
                  className="text-xs font-mono-tabular tracking-widest"
                  style={{ color: accent }}
                >
                  {currentFrame.shortIndex}
                </span>
                <span className="text-base sm:text-xl font-semibold text-white tracking-tight group-hover:text-sky-200 transition-colors">
                  {currentFrame.shortTitle}
                </span>
                <ChevronUp className="w-4 h-4 text-slate-400 group-hover:text-sky-300 transition-transform" />
              </div>
              <div className="text-[10px] font-mono-tabular text-slate-400 mt-0.5">
                Tap object or title for details
              </div>
            </button>
          </div>

          {/* Compact Jump Dots (01–07 + ARB) Above Fixed Bottom Control Dock */}
          <div className="relative z-20 flex items-center justify-center gap-1 pb-[96px] pt-1 px-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToStation((activeIdx - 1 + count) % count, false)}
              aria-label="Previous station"
              className="hidden sm:flex items-center justify-center w-7 h-7 rounded-full text-slate-300 hover:text-white hover:bg-slate-800/80 cursor-pointer mr-1"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <nav aria-label="Jump to station" className="flex items-center gap-1 overflow-x-auto max-w-[92vw]">
              {frames.map((fr, idx) => {
                const active = idx === activeIdx;
                const c = fr.isArbitrum ? '#6cb4ee' : statusCss(fr.stage.status);
                return (
                  <button
                    key={`${mode}-${fr.id}`}
                    type="button"
                    onClick={() => scrollToStation(idx, false)}
                    aria-label={`Jump to ${fr.shortIndex} ${fr.shortTitle}`}
                    aria-current={active ? 'step' : undefined}
                    className={`px-2 py-1 rounded text-[10px] sm:text-[11px] font-mono-tabular transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'text-slate-950 font-bold'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                    }`}
                    style={active ? { backgroundColor: c } : undefined}
                  >
                    {fr.shortIndex}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => scrollToStation((activeIdx + 1) % count, false)}
              aria-label="Next station"
              className="hidden sm:flex items-center justify-center w-7 h-7 rounded-full text-slate-300 hover:text-white hover:bg-slate-800/80 cursor-pointer ml-1"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Spacious Slide-Up Bottom Sheet Details Drawer (ALWAYS fully readable above control dock on mobile!) */}
        {detailOpen && (
          <>
            <div
              onClick={() => setDetailOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 z-[65] bg-[#040812]/80"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${currentFrame.shortIndex} ${currentFrame.shortTitle} details`}
              className="fixed inset-x-0 bottom-0 sm:bottom-6 z-[70] mx-auto w-full max-w-2xl px-0 sm:px-4"
            >
              <div className="rounded-t-2xl sm:rounded-2xl bg-[#0d182d] border-t sm:border border-slate-600/80 shadow-2xl flex flex-col max-h-[72vh] overflow-hidden">
                {/* Sticky Drawer Header with Drag Pill, Prev/Next Station Controls & Prominent Close Button */}
                <div className="px-4 sm:px-5 pt-2.5 pb-3 border-b border-slate-700/60 shrink-0 bg-[#0d182d]">
                  <div className="w-10 h-1 rounded-full bg-slate-600/80 mx-auto mb-2.5 sm:hidden" />
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div
                        className="text-[11px] font-mono-tabular font-semibold truncate"
                        style={{ color: accent }}
                      >
                        {currentFrame.kicker}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => scrollToStation((activeIdx - 1 + count) % count, true)}
                        aria-label="Previous station details"
                        className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollToStation((activeIdx + 1) % count, true)}
                        aria-label="Next station details"
                        className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailOpen(false)}
                        aria-label="Close frame details"
                        className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer ml-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Scrollable Full Body Content */}
                <div className="px-4 sm:px-5 py-4 overflow-y-auto flex-1 min-h-0">
                  <div className="text-[11px] font-mono-tabular text-slate-400 mb-1">
                    Station {currentFrame.shortIndex} · {currentFrame.shortTitle}
                  </div>
                  <h2 className="text-lg sm:text-2xl font-bold text-white mb-2 leading-snug">
                    {currentFrame.headline}
                  </h2>
                  <p className="text-sm text-slate-100 leading-relaxed mb-3">
                    {currentFrame.subtitle}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {currentFrame.stage.detail}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 pb-2">
                    {currentFrame.liveAction && (
                      <button
                        type="button"
                        disabled={quickBusy}
                        onClick={() => runAction(currentFrame.liveAction!)}
                        className="px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-950 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                        style={{ backgroundColor: accent }}
                      >
                        {quickBusy ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : currentFrame.liveAction.kind === 'scroll' ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <Zap className="w-4 h-4" />
                        )}
                        {quickBusy ? 'Running...' : currentFrame.liveAction.label}
                      </button>
                    )}
                    <a
                      href={`#${currentFrame.stage.chapterId}`}
                      onClick={() => setDetailOpen(false)}
                      className="text-xs sm:text-sm font-mono-tabular text-sky-300 hover:text-sky-200 inline-flex items-center gap-1 py-2"
                    >
                      Open full section <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>

                  {quickResult && (
                    <div className="mt-3 p-3.5 rounded-xl bg-[#070d19] border border-slate-700 text-xs">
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
                          className="text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Clear
                        </button>
                      </div>
                      <p className="text-slate-100 mb-1.5">{quickResult.summary}</p>
                      {quickResult.raw && (
                        <pre className="p-2.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono-tabular text-sky-200 overflow-x-auto max-h-28 whitespace-pre-wrap break-all">
                          {quickResult.raw}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
);
