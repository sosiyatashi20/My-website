import * as THREE from 'three';

export interface AnimatedModel {
  group: THREE.Group;
  update: (elapsed: number, dt: number) => void;
  dispose: () => void;
}

export interface SharedTunnelMats {
  darkMetal: THREE.MeshStandardMaterial;
  brushedTitanium: THREE.MeshStandardMaterial;
  glassClear: THREE.MeshPhysicalMaterial;
  glassCyan: THREE.MeshPhysicalMaterial;
  glassEmerald: THREE.MeshPhysicalMaterial;
  glassAmber: THREE.MeshPhysicalMaterial;
  glassCrimson: THREE.MeshPhysicalMaterial;
  neonCyan: THREE.MeshBasicMaterial;
  neonEmerald: THREE.MeshBasicMaterial;
  neonAmber: THREE.MeshBasicMaterial;
  neonCrimson: THREE.MeshBasicMaterial;
  whiteTrim: THREE.MeshStandardMaterial;
  arbNavy: THREE.MeshStandardMaterial;
  arbBlue: THREE.MeshStandardMaterial;
  edgeCyan: THREE.LineBasicMaterial;
  edgeEmerald: THREE.LineBasicMaterial;
  edgeAmber: THREE.LineBasicMaterial;
  edgeCrimson: THREE.LineBasicMaterial;
  textures: THREE.Texture[];
  dispose: () => void;
}

export function createSharedTunnelMaterials(): SharedTunnelMats {
  const textures: THREE.Texture[] = [];

  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x0d1524,
    metalness: 0.78,
    roughness: 0.34,
  });

  const brushedTitanium = new THREE.MeshStandardMaterial({
    color: 0x45536b,
    metalness: 0.88,
    roughness: 0.24,
  });

  // High-FPS optical glass using clearcoat + Fresnel sheen (zero extra transmission render pass!)
  const makeGlass = (color: number, emissive: number, opacity: number) =>
    new THREE.MeshPhysicalMaterial({
      color,
      emissive,
      emissiveIntensity: 0.22,
      metalness: 0.12,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity,
      depthWrite: false,
      envMapIntensity: 1.6,
      side: THREE.DoubleSide,
    });

  const glassClear = makeGlass(0xbfdfff, 0x0c2238, 0.22);
  const glassCyan = makeGlass(0x12aaff, 0x064875, 0.26);
  const glassEmerald = makeGlass(0x10b981, 0x05402f, 0.26);
  const glassAmber = makeGlass(0xf5b841, 0x4a3106, 0.26);
  const glassCrimson = makeGlass(0xf43f5e, 0x520919, 0.26);

  const neonCyan = new THREE.MeshBasicMaterial({ color: 0x22c4ff });
  const neonEmerald = new THREE.MeshBasicMaterial({ color: 0x10e59f });
  const neonAmber = new THREE.MeshBasicMaterial({ color: 0xffc44d });
  const neonCrimson = new THREE.MeshBasicMaterial({ color: 0xff4668 });

  const whiteTrim = new THREE.MeshStandardMaterial({
    color: 0xf1f6ff,
    emissive: 0x2b3c54,
    emissiveIntensity: 0.35,
    metalness: 0.2,
    roughness: 0.28,
  });

  const arbNavy = new THREE.MeshStandardMaterial({
    color: 0x1c2c44,
    metalness: 0.85,
    roughness: 0.26,
  });

  const arbBlue = new THREE.MeshStandardMaterial({
    color: 0x12aaff,
    emissive: 0x0a5ea8,
    emissiveIntensity: 0.85,
    metalness: 0.35,
    roughness: 0.2,
  });

  const edgeCyan = new THREE.LineBasicMaterial({ color: 0x35d0ff, transparent: true, opacity: 0.72 });
  const edgeEmerald = new THREE.LineBasicMaterial({ color: 0x2ef2b0, transparent: true, opacity: 0.72 });
  const edgeAmber = new THREE.LineBasicMaterial({ color: 0xffcf66, transparent: true, opacity: 0.78 });
  const edgeCrimson = new THREE.LineBasicMaterial({ color: 0xff5a7a, transparent: true, opacity: 0.8 });

  return {
    darkMetal,
    brushedTitanium,
    glassClear,
    glassCyan,
    glassEmerald,
    glassAmber,
    glassCrimson,
    neonCyan,
    neonEmerald,
    neonAmber,
    neonCrimson,
    whiteTrim,
    arbNavy,
    arbBlue,
    edgeCyan,
    edgeEmerald,
    edgeAmber,
    edgeCrimson,
    textures,
    dispose() {
      const mats = [
        darkMetal,
        brushedTitanium,
        glassClear,
        glassCyan,
        glassEmerald,
        glassAmber,
        glassCrimson,
        neonCyan,
        neonEmerald,
        neonAmber,
        neonCrimson,
        whiteTrim,
        arbNavy,
        arbBlue,
        edgeCyan,
        edgeEmerald,
        edgeAmber,
        edgeCrimson,
      ];
      mats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function disposeGroupGeometries(root: THREE.Object3D, extraMats: THREE.Material[] = []) {
  const seenGeo = new Set<THREE.BufferGeometry>();
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).geometry && !seenGeo.has((obj as THREE.Mesh).geometry)) {
      seenGeo.add((obj as THREE.Mesh).geometry);
      (obj as THREE.Mesh).geometry.dispose();
    }
  });
  extraMats.forEach((m) => m.dispose());
}

function makeHexShape(radius: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function makeSlashShape(pts: Array<[number, number]>): THREE.Shape {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
}

/**
 * Cinematic 3D extruded Arbitrum emblem (beveled titanium hex, glowing cyan rim,
 * optical glass plate, raised 3D white & blue diagonal "A" slash bars, rotating halo).
 */
export function buildArbitrumCrest3D(mats: SharedTunnelMats, scale = 1): AnimatedModel {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  // Outer beveled titanium hexagon frame (ring with hole)
  const outerShape = makeHexShape(1.0);
  const innerHole = new THREE.Path();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    const x = Math.cos(a) * 0.86;
    const y = Math.sin(a) * 0.86;
    if (i === 0) innerHole.moveTo(x, y);
    else innerHole.lineTo(x, y);
  }
  innerHole.closePath();
  outerShape.holes.push(innerHole);

  const frameGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  frameGeo.center();
  const frameMesh = new THREE.Mesh(frameGeo, mats.arbBlue);
  group.add(frameMesh);

  // Solid dark navy backplate inside the hex
  const backGeo = new THREE.ExtrudeGeometry(makeHexShape(0.87), {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  backGeo.center();
  const backMesh = new THREE.Mesh(backGeo, mats.arbNavy);
  backMesh.position.z = -0.02;
  group.add(backMesh);

  // Subtle translucent glass faceplate in front
  const glassGeo = new THREE.CylinderGeometry(0.84, 0.84, 0.02, 6);
  glassGeo.rotateX(Math.PI / 2);
  glassGeo.rotateZ(Math.PI / 2);
  const glassPlate = new THREE.Mesh(glassGeo, mats.glassCyan);
  glassPlate.position.z = 0.085;
  glassPlate.renderOrder = 3;
  group.add(glassPlate);

  // Extruded 3D diagonal "A" bars (official Arbitrum proportions, crisp bevels)
  const barOpts = { depth: 0.085, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 1 };
  const barGroup = new THREE.Group();
  barGroup.position.z = 0.065;

  const leftWhite = new THREE.Mesh(
    new THREE.ExtrudeGeometry(
      makeSlashShape([
        [-0.14, 0.44],
        [-0.44, -0.44],
        [-0.25, -0.44],
        [0.01, 0.3],
      ]),
      barOpts
    ),
    mats.whiteTrim
  );
  const midWhite = new THREE.Mesh(
    new THREE.ExtrudeGeometry(
      makeSlashShape([
        [0.06, 0.44],
        [-0.23, -0.44],
        [-0.04, -0.44],
        [0.2, 0.27],
      ]),
      barOpts
    ),
    mats.whiteTrim
  );
  const rightBlue1 = new THREE.Mesh(
    new THREE.ExtrudeGeometry(
      makeSlashShape([
        [0.25, 0.16],
        [0.04, -0.44],
        [0.22, -0.44],
        [0.39, 0.03],
      ]),
      barOpts
    ),
    mats.arbBlue
  );
  const rightBlue2 = new THREE.Mesh(
    new THREE.ExtrudeGeometry(
      makeSlashShape([
        [0.44, -0.05],
        [0.29, -0.44],
        [0.46, -0.44],
        [0.57, -0.17],
      ]),
      barOpts
    ),
    mats.neonCyan
  );

  barGroup.add(leftWhite, midWhite, rightBlue1, rightBlue2);
  group.add(barGroup);

  // Subtle counter-rotating halo arcs framing the crest
  const halo1 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.018, 6, 36, Math.PI * 1.25), mats.neonCyan);
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.012, 6, 36, Math.PI * 0.9), mats.glassCyan);
  halo2.rotation.z = Math.PI;
  group.add(halo1, halo2);

  return {
    group,
    update(elapsed) {
      halo1.rotation.z = elapsed * 0.45;
      halo2.rotation.z = Math.PI - elapsed * 0.3;
      group.rotation.y = Math.sin(elapsed * 0.6) * 0.18;
      group.position.y = Math.sin(elapsed * 0.9) * 0.06;
    },
    dispose() {
      disposeGroupGeometries(group);
    },
  };
}

/** Creates crisp CanvasTexture for data pages, fuel gauge dial, and holographic receipt */
function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 01 DISCOVERY: Rotating parabolic radar dish emitting expanding concentric signal waves
 */
export function buildRadarModel(mats: SharedTunnelMats): AnimatedModel {
  const group = new THREE.Group();
  const extraMats: THREE.Material[] = [];

  // Weighted base plinth
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.85, 0.22, 8), mats.darkMetal);
  base.position.y = -1.1;
  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.022, 6, 8), mats.neonEmerald);
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.y = -1.19;
  group.add(base, baseTrim);

  // Rotating gimbal mast
  const turret = new THREE.Group();
  turret.position.y = -0.98;
  group.add(turret);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.72, 10), mats.brushedTitanium);
  mast.position.y = 0.36;
  turret.add(mast);

  // Elevation yoke
  const dishPivot = new THREE.Group();
  dishPivot.position.y = 0.78;
  dishPivot.rotation.x = -0.38;
  turret.add(dishPivot);

  const yokeBar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.16), mats.brushedTitanium);
  dishPivot.add(yokeBar);

  // Low-poly lathed parabolic dish
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 7; i++) {
    const r = 0.06 + (i / 7) * 0.92;
    const y = r * r * 0.42;
    pts.push(new THREE.Vector2(r, y));
  }
  const dishGeo = new THREE.LatheGeometry(pts, 20);
  dishGeo.rotateX(Math.PI / 2);
  const dish = new THREE.Mesh(dishGeo, mats.glassEmerald);
  dish.position.z = 0.08;
  dishPivot.add(dish);

  const dishRim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.025, 6, 20), mats.neonEmerald);
  dishRim.position.z = 0.47;
  dishPivot.add(dishRim);

  // Feedhorn tripod aligned strictly in local space toward (0, 0, 1.08)
  const feedPos = new THREE.Vector3(0, 0, 1.08);
  const upAxis = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const anchor = new THREE.Vector3(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.22);
    const dir = new THREE.Vector3().subVectors(feedPos, anchor);
    const len = dir.length();
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, len, 6), mats.brushedTitanium);
    strut.position.copy(anchor).addScaledVector(dir, 0.5);
    strut.quaternion.setFromUnitVectors(upAxis, dir.normalize());
    dishPivot.add(strut);
  }
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mats.neonEmerald);
  beacon.position.z = 1.08;
  dishPivot.add(beacon);

  // Expanding concentric signal wave rings
  const waves: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = [];
  const waveGeo = new THREE.TorusGeometry(0.28, 0.02, 6, 24);
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x10e59f,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    extraMats.push(mat);
    const mesh = new THREE.Mesh(waveGeo, mat);
    mesh.position.z = 1.1;
    dishPivot.add(mesh);
    waves.push({ mesh, mat, phase: i / 3 });
  }

  return {
    group,
    update(elapsed) {
      turret.rotation.y = Math.sin(elapsed * 0.65) * 0.75 + elapsed * 0.28;
      beacon.rotation.z = elapsed * 2.4;
      for (let i = 0; i < waves.length; i++) {
        const w = waves[i];
        const p = (elapsed * 0.65 + w.phase) % 1;
        w.mesh.position.z = 1.1 + p * 1.45;
        const sc = 0.65 + p * 2.9;
        w.mesh.scale.set(sc, sc, 1);
        w.mat.opacity = (1 - p) * 0.75;
      }
    },
    dispose() {
      disposeGroupGeometries(group, extraMats);
    },
  };
}

/**
 * 02 DOCS & /DATA: Glass documentation pages floating & flipping around a spinning data cube
 */
export function buildDocsCubeModel(mats: SharedTunnelMats, maxAnisotropy: number): AnimatedModel {
  const group = new THREE.Group();
  const extraMats: THREE.Material[] = [];

  // Spinning faceted inner data core + outer glass cube
  const coreGroup = new THREE.Group();
  group.add(coreGroup);

  const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), mats.neonEmerald);
  const outerBoxGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
  const outerCube = new THREE.Mesh(outerBoxGeo, mats.glassCyan);
  const outerEdges = new THREE.LineSegments(new THREE.EdgesGeometry(outerBoxGeo), mats.edgeCyan);
  coreGroup.add(innerCore, outerCube, outerEdges);

  // Subtle base emitter ring
  const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.018, 6, 32), mats.neonCyan);
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = -1.05;
  group.add(plinthRing);

  // Procedural crisp page texture
  const pageTex = makeCanvasTex(
    256,
    320,
    (ctx, w, h) => {
      ctx.fillStyle = 'rgba(10, 26, 48, 0.85)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(28, 34, 96, 14);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.82)';
      for (let i = 0; i < 8; i++) {
        const lw = i % 3 === 2 ? 120 : 185;
        ctx.fillRect(28, 72 + i * 26, lw, 9);
      }
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(28, 286, 130, 10);
    },
    maxAnisotropy
  );
  mats.textures.push(pageTex);

  const pageMat = new THREE.MeshBasicMaterial({
    map: pageTex,
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide,
  });
  extraMats.push(pageMat);

  const pageGeo = new THREE.BoxGeometry(0.56, 0.72, 0.022);
  const pages: Array<{ pivot: THREE.Group; mesh: THREE.Mesh; baseAngle: number; speed: number }> = [];
  for (let i = 0; i < 5; i++) {
    const pivot = new THREE.Group();
    const mesh = new THREE.Mesh(pageGeo, pageMat);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(pageGeo), mats.edgeEmerald);
    mesh.add(frame);
    const baseAngle = (i * Math.PI * 2) / 5;
    mesh.position.set(1.22, 0, 0);
    pivot.add(mesh);
    group.add(pivot);
    pages.push({ pivot, mesh, baseAngle, speed: 0.45 + (i % 2) * 0.1 });
  }

  return {
    group,
    update(elapsed) {
      coreGroup.rotation.y = elapsed * 0.85;
      coreGroup.rotation.x = Math.sin(elapsed * 0.6) * 0.35;
      innerCore.rotation.y = -elapsed * 1.4;
      for (let i = 0; i < pages.length; i++) {
        const p = pages[i];
        p.pivot.rotation.y = p.baseAngle + elapsed * p.speed;
        p.mesh.position.y = Math.sin(elapsed * 1.4 + i * 1.3) * 0.28;
        // Smooth page flip around its own vertical axis
        p.mesh.rotation.y = Math.sin(elapsed * 1.8 + i * 0.9) * 1.1;
        p.mesh.rotation.z = Math.cos(elapsed * 1.1 + i) * 0.16;
      }
    },
    dispose() {
      disposeGroupGeometries(group, extraMats);
    },
  };
}

/**
 * 03 UA FIREWALL: Glowing crimson shield pulsing while a small robot bumps into it & bounces back
 */
export function buildFirewallBotModel(mats: SharedTunnelMats): AnimatedModel {
  const group = new THREE.Group();
  const extraMats: THREE.Material[] = [];

  // Floor track strip linking robot and shield
  const track = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.72), mats.darkMetal);
  track.position.y = -0.96;
  const trackRail = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.02, 0.06), mats.neonCrimson);
  trackRail.position.set(0, -0.91, 0.28);
  const trackRail2 = trackRail.clone();
  trackRail2.position.z = -0.28;
  group.add(track, trackRail, trackRail2);

  // Hexagonal energy shield on the right side (x = +0.72)
  const shieldGroup = new THREE.Group();
  shieldGroup.position.set(0.72, 0.02, 0);
  shieldGroup.rotation.y = -Math.PI / 2;
  group.add(shieldGroup);

  const shieldHex = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    const x = Math.cos(a) * 0.95;
    const y = Math.sin(a) * 0.95;
    if (i === 0) shieldHex.moveTo(x, y);
    else shieldHex.lineTo(x, y);
  }
  shieldHex.closePath();

  const shieldGeo = new THREE.ExtrudeGeometry(shieldHex, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  shieldGeo.center();
  const shieldPane = new THREE.Mesh(shieldGeo, mats.glassCrimson);
  const shieldEdges = new THREE.LineSegments(new THREE.EdgesGeometry(shieldGeo), mats.edgeCrimson);
  shieldGroup.add(shieldPane, shieldEdges);

  // Horizontal laser scan bar inside shield
  const scanBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.055, 0.08), mats.neonCrimson);
  shieldGroup.add(scanBar);

  // Impact ripple torus flashing on robot hit
  const rippleMat = new THREE.MeshBasicMaterial({
    color: 0xff4668,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  extraMats.push(rippleMat);
  const ripple = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 6, 18), rippleMat);
  ripple.position.z = 0.08;
  shieldGroup.add(ripple);

  // Small articulated robot on left side (-0.85 → hits +0.25 → bounces back)
  const bot = new THREE.Group();
  bot.position.set(-0.78, -0.45, 0);
  group.add(bot);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.38), mats.brushedTitanium);
  const chestCore = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.04), mats.neonCyan);
  chestCore.position.set(0.23, 0.02, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.34), mats.whiteTrim);
  head.position.y = 0.37;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.28), mats.neonCyan);
  visor.position.set(0.18, 0.37, 0);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.2, 6), mats.brushedTitanium);
  antenna.position.set(0, 0.61, 0);
  const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mats.neonAmber);
  antTip.position.set(0, 0.72, 0);

  // Wheel pods
  const wheelGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12);
  wheelGeo.rotateX(Math.PI / 2);
  const wL = new THREE.Mesh(wheelGeo, mats.darkMetal);
  wL.position.set(0, -0.32, 0.21);
  const wR = wL.clone();
  wR.position.z = -0.21;

  // Bumper nose arm
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.22), mats.neonAmber);
  nose.position.set(0.27, -0.05, 0);

  bot.add(chassis, chestCore, head, visor, antenna, antTip, wL, wR, nose);

  return {
    group,
    update(elapsed) {
      // 2.6s loop: approach (0..0.38) -> hit & recoil (0.38..0.68) -> idle bob (0.68..1)
      const cycle = (elapsed % 2.6) / 2.6;
      let bx = -0.78;
      let tilt = 0;
      let rippleAlpha = 0;
      let rippleScale = 0.5;
      let squash = 1;

      if (cycle < 0.38) {
        const p = cycle / 0.38;
        const easeIn = p * p;
        bx = -0.78 + easeIn * 1.1; // hits right at x = 0.32 against shield
        tilt = -0.24 * easeIn;
      } else if (cycle < 0.55) {
        const p = (cycle - 0.38) / 0.17;
        const easeOut = 1 - (1 - p) * (1 - p);
        bx = 0.32 - easeOut * 1.15;
        tilt = 0.36 * (1 - p);
        squash = 1 - Math.sin(p * Math.PI) * 0.16;
        rippleAlpha = (1 - p) * 0.95;
        rippleScale = 0.5 + p * 2.4;
      } else {
        const p = (cycle - 0.55) / 0.45;
        bx = -0.83 + Math.sin(p * Math.PI * 2) * 0.04;
        tilt = Math.sin(p * Math.PI * 2) * 0.05;
      }

      bot.position.x = bx;
      bot.position.y = -0.46 + Math.abs(Math.sin(elapsed * 5.2)) * 0.03;
      bot.rotation.z = tilt;
      bot.scale.set(squash, 1 / squash, 1);

      wL.rotation.z = -bx * 6;
      wR.rotation.z = -bx * 6;

      // Shield pulse & vertical laser scan
      const pulse = 0.96 + Math.sin(elapsed * 3.8) * 0.04 + rippleAlpha * 0.06;
      shieldGroup.scale.setScalar(pulse);
      scanBar.position.y = Math.sin(elapsed * 2.7) * 0.65;
      rippleMat.opacity = rippleAlpha;
      ripple.scale.setScalar(rippleScale);
    },
    dispose() {
      disposeGroupGeometries(group, extraMats);
    },
  };
}

/**
 * 04 DEADLINE BLINDNESS: Cracked hourglass wearing a blindfold, sand falling, flips 180° & loops
 */
export function buildHourglassModel(mats: SharedTunnelMats): AnimatedModel {
  const group = new THREE.Group();
  const extraMats: THREE.Material[] = [];

  const flipRig = new THREE.Group();
  group.add(flipRig);

  // Titanium end caps + 3 slim structural rods
  const capGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.14, 12);
  const topCap = new THREE.Mesh(capGeo, mats.brushedTitanium);
  topCap.position.y = 1.02;
  const botCap = new THREE.Mesh(capGeo, mats.brushedTitanium);
  botCap.position.y = -1.02;
  flipRig.add(topCap, botCap);

  const rodGeo = new THREE.CylinderGeometry(0.032, 0.032, 2.04, 6);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.5;
    const rod = new THREE.Mesh(rodGeo, mats.darkMetal);
    rod.position.set(Math.cos(a) * 0.58, 0, Math.sin(a) * 0.58);
    flipRig.add(rod);
  }

  // Lathed double-bulb glass vessel
  const bulbPts = [
    new THREE.Vector2(0.06, 0.0),
    new THREE.Vector2(0.14, 0.14),
    new THREE.Vector2(0.46, 0.42),
    new THREE.Vector2(0.55, 0.72),
    new THREE.Vector2(0.52, 0.96),
  ];
  const upperGeo = new THREE.LatheGeometry(bulbPts, 18);
  const upperGlass = new THREE.Mesh(upperGeo, mats.glassClear);
  const lowerGlass = new THREE.Mesh(upperGeo, mats.glassClear);
  lowerGlass.rotation.x = Math.PI;
  flipRig.add(upperGlass, lowerGlass);

  // Jagged glowing amber crack lines etched across upper glass bulb
  const crackVerts = new Float32Array([
    -0.25, 0.62, 0.48, -0.1, 0.5, 0.51,
    -0.1, 0.5, 0.51, -0.16, 0.34, 0.41,
    -0.1, 0.5, 0.51, 0.08, 0.44, 0.49,
    0.08, 0.44, 0.49, 0.22, 0.57, 0.48,
  ]);
  const crackGeo = new THREE.BufferGeometry();
  crackGeo.setAttribute('position', new THREE.BufferAttribute(crackVerts, 3));
  const crackLines = new THREE.LineSegments(crackGeo, mats.edgeAmber);
  flipRig.add(crackLines);

  // Sleek blindfold band tied across the upper bulb with subtle trailing ribbon tails
  const blindfoldMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d14,
    roughness: 0.78,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  extraMats.push(blindfoldMat);
  const blindfold = new THREE.Mesh(new THREE.CylinderGeometry(0.565, 0.535, 0.24, 18, 1, true), blindfoldMat);
  blindfold.position.y = 0.66;
  const bandTrimTop = new THREE.Mesh(new THREE.TorusGeometry(0.562, 0.014, 6, 18), mats.neonCrimson);
  bandTrimTop.rotation.x = Math.PI / 2;
  bandTrimTop.position.y = 0.77;
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.1), blindfoldMat);
  knot.position.set(0, 0.65, -0.57);
  const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.02), blindfoldMat);
  tail1.position.set(-0.07, 0.44, -0.62);
  tail1.rotation.z = -0.18;
  const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.02), blindfoldMat);
  tail2.position.set(0.07, 0.48, -0.62);
  tail2.rotation.z = 0.2;
  flipRig.add(blindfold, bandTrimTop, knot, tail1, tail2);

  // Sand cones + falling golden stream
  const sandMat = new THREE.MeshStandardMaterial({
    color: 0xf5b841,
    emissive: 0x926008,
    emissiveIntensity: 0.45,
    roughness: 0.7,
    metalness: 0.05,
  });
  extraMats.push(sandMat);

  const sandConeGeo = new THREE.ConeGeometry(0.42, 0.58, 14);
  const topSand = new THREE.Mesh(sandConeGeo, sandMat);
  topSand.rotation.x = Math.PI;
  topSand.position.y = 0.32;
  const botSand = new THREE.Mesh(sandConeGeo, sandMat);
  botSand.position.y = -0.66;

  const streamGeo = new THREE.CylinderGeometry(0.024, 0.032, 0.88, 6);
  const sandStream = new THREE.Mesh(streamGeo, mats.neonAmber);
  sandStream.position.y = -0.3;

  flipRig.add(topSand, botSand, sandStream);

  return {
    group,
    update(elapsed) {
      // 6s cycle: 0..0.72 sand drains, 0.72..0.95 flips 180° smoothly, 0.95..1 brief settle
      const cycle = (elapsed % 6.0) / 6.0;
      const flipIndex = Math.floor(elapsed / 6.0);
      let drain = 0;
      let rotZ = flipIndex * Math.PI;

      if (cycle < 0.72) {
        drain = cycle / 0.72;
        sandStream.visible = true;
      } else if (cycle < 0.95) {
        drain = 1;
        const p = (cycle - 0.72) / 0.23;
        const ease = p * p * (3 - 2 * p);
        rotZ = flipIndex * Math.PI + ease * Math.PI;
        sandStream.visible = false;
      } else {
        drain = 1;
        rotZ = (flipIndex + 1) * Math.PI;
        sandStream.visible = false;
      }

      flipRig.rotation.z = rotZ;
      flipRig.rotation.y = elapsed * 0.28;
      // Visually keep draining sand relative to current top/bottom cleanly
      const topScale = Math.max(0.12, 1 - drain * 0.88);
      const botScale = Math.max(0.18, 0.18 + drain * 0.82);
      topSand.scale.set(topScale, topScale, topScale);
      botSand.scale.set(botScale, botScale, botScale);
      topSand.position.y = 0.08 + topScale * 0.24;
      botSand.position.y = -0.94 + botScale * 0.28;

      // Subtle blindfold ribbon flutter
      tail1.rotation.x = Math.sin(elapsed * 2.5) * 0.14;
      tail2.rotation.x = Math.cos(elapsed * 2.9) * 0.14;
    },
    dispose() {
      disposeGroupGeometries(group, extraMats);
    },
  };
}

/**
 * 05 WALLET & GAS: Hinged wallet opening/closing revealing Arbitrum card + swinging fuel gauge
 */
export function buildWalletFuelModel(mats: SharedTunnelMats, maxAnisotropy: number): AnimatedModel {
  const group = new THREE.Group();
  const extraMats: THREE.Material[] = [];

  // Left: hinged Wallet opening & closing
  const wallet = new THREE.Group();
  wallet.position.set(-0.56, -0.1, 0.1);
  wallet.rotation.y = 0.34;
  group.add(wallet);

  const backCover = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.72, 0.09), mats.arbNavy);
  backCover.position.z = -0.045;
  const frontPocket = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.44, 0.05), mats.darkMetal);
  frontPocket.position.set(0, -0.12, 0.025);
  wallet.add(backCover, frontPocket);

  // Glowing miniature 3D Arbitrum card tucked inside wallet
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.028), mats.arbBlue);
  card.position.set(0, 0.12, 0.01);
  const cardEdges = new THREE.LineSegments(new THREE.EdgesGeometry(card.geometry), mats.edgeCyan);
  card.add(cardEdges);
  wallet.add(card);

  // Hinged top lid / flap
  const lidPivot = new THREE.Group();
  lidPivot.position.set(-0.51, 0, 0.02);
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.72, 0.075), mats.brushedTitanium);
  lidMesh.position.set(0.51, 0, 0.038);
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), mats.neonCyan);
  clasp.position.set(0.92, 0, 0.08);
  lidPivot.add(lidMesh, clasp);
  wallet.add(lidPivot);

  // Right: Fuel gauge dial with swinging neon needle
  const gauge = new THREE.Group();
  gauge.position.set(0.78, 0.14, -0.08);
  gauge.rotation.y = -0.25;
  group.add(gauge);

  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.22, 24), mats.darkMetal);
  housing.rotation.x = Math.PI / 2;
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.045, 8, 24), mats.brushedTitanium);
  bezel.position.z = 0.1;
  gauge.add(housing, bezel);

  const dialTex = makeCanvasTex(
    256,
    256,
    (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      ctx.fillStyle = '#070f1d';
      ctx.beginPath();
      ctx.arc(cx, cy, 118, 0, Math.PI * 2);
      ctx.fill();

      // Colored arc segments
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(cx, cy, 88, Math.PI * 0.8, Math.PI * 1.15);
      ctx.stroke();

      ctx.strokeStyle = '#f5b841';
      ctx.beginPath();
      ctx.arc(cx, cy, 88, Math.PI * 1.15, Math.PI * 1.65);
      ctx.stroke();

      ctx.strokeStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(cx, cy, 88, Math.PI * 1.65, Math.PI * 2.2);
      ctx.stroke();

      // Labels
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 24px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('E', 58, 178);
      ctx.fillText('F', 198, 178);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('GAS', cx, 98);
      ctx.fillStyle = '#34d399';
      ctx.fillText('0.02 gwei', cx, 198);
    },
    maxAnisotropy
  );
  mats.textures.push(dialTex);

  const dialMat = new THREE.MeshBasicMaterial({ map: dialTex });
  extraMats.push(dialMat);
  const dialFace = new THREE.Mesh(new THREE.CircleGeometry(0.56, 24), dialMat);
  dialFace.position.z = 0.115;
  gauge.add(dialFace);

  // Needle pivot
  const needlePivot = new THREE.Group();
  needlePivot.position.z = 0.135;
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.025), mats.neonAmber);
  needle.position.y = 0.18;
  const capPin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10), mats.whiteTrim);
  capPin.rotation.x = Math.PI / 2;
  needlePivot.add(needle, capPin);
  gauge.add(needlePivot);

  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.56, 24), mats.glassClear);
  lens.position.z = 0.16;
  gauge.add(lens);

  return {
    group,
    update(elapsed) {
      // Wallet gently opens and closes showing the glowing Arbitrum card inside
      const openWave = (Math.sin(elapsed * 1.45) + 1) * 0.5;
      lidPivot.rotation.y = -openWave * 1.95;
      card.position.y = 0.08 + openWave * 0.24;

      // Gauge needle sweeps dynamically across the arc
      const swing = Math.sin(elapsed * 2.1) * 0.72 + Math.sin(elapsed * 4.3) * 0.15;
      needlePivot.rotation.z = swing;
      group.rotation.y = Math.sin(elapsed * 0.45) * 0.15;
    },
    dispose() {
      disposeGroupGeometries(group, extraMats);
    },
  };
}

/**
 * 06 UPLOAD & TX: Glowing light arrow flying upward into an interlocked chain of blocks, repeating
 */
export function buildUploadBlocksModel(mats: SharedTunnelMats): AnimatedModel {
  const group = new THREE.Group();
  const extraMats: THREE.Material[] = [];

  // Chain of 4 glass/neon blocks ascending diagonally above launch pad
  const blocks: Array<{ mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial }> = [];
  const blockGeo = new THREE.BoxGeometry(0.46, 0.46, 0.46);
  const edgeGeo = new THREE.EdgesGeometry(blockGeo);

  for (let i = 0; i < 4; i++) {
    const bMat = mats.glassCyan.clone();
    extraMats.push(bMat);
    const mesh = new THREE.Mesh(blockGeo, bMat);
    mesh.position.set(-0.62 + i * 0.42, 0.85 + (i % 2) * 0.28, (i - 1.5) * 0.16);
    const edges = new THREE.LineSegments(edgeGeo, mats.edgeCyan);
    mesh.add(edges);
    group.add(mesh);
    blocks.push({ mesh, mat: bMat });

    if (i > 0) {
      const link = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), mats.neonEmerald);
      const prev = blocks[i - 1].mesh.position;
      link.position.lerpVectors(prev, mesh.position, 0.5);
      link.lookAt(mesh.position);
      link.rotateX(Math.PI / 2);
      group.add(link);
    }
  }

  // Launch emitter pad at bottom
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, 0.16, 12), mats.darkMetal);
  pad.position.y = -1.08;
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.026, 6, 16), mats.neonCyan);
  padRing.rotation.x = Math.PI / 2;
  padRing.position.y = -0.99;
  group.add(pad, padRing);

  // Flying neon light arrow
  const arrow = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.72, 8), mats.neonEmerald);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.34, 8), mats.neonCyan);
  head.position.y = 0.48;
  const finGeo = new THREE.BoxGeometry(0.32, 0.14, 0.03);
  const fin1 = new THREE.Mesh(finGeo, mats.glassEmerald);
  fin1.position.y = -0.26;
  const fin2 = fin1.clone();
  fin2.rotation.y = Math.PI / 2;
  arrow.add(shaft, head, fin1, fin2);
  group.add(arrow);

  return {
    group,
    update(elapsed) {
      const cycle = (elapsed * 0.58) % 1;
      const travel = Math.min(cycle / 0.75, 1);
      const easeOut = 1 - Math.pow(1 - travel, 2.2);

      arrow.position.y = -0.78 + easeOut * 1.66;
      arrow.rotation.y = elapsed * 2.5;
      arrow.visible = cycle < 0.88;
      arrow.scale.setScalar(cycle < 0.78 ? 1 : Math.max(0.01, (0.88 - cycle) * 10));

      const impact = cycle > 0.68 && cycle < 0.96 ? Math.sin(((cycle - 0.68) / 0.28) * Math.PI) : 0;

      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];
        b.mesh.rotation.y = elapsed * 0.4 + i * 0.4;
        const pulse = Math.max(0, impact - i * 0.12);
        b.mat.emissiveIntensity = 0.22 + pulse * 1.2;
        b.mesh.scale.setScalar(1 + pulse * 0.16);
      }
    },
    dispose() {
      disposeGroupGeometries(group, extraMats);
    },
  };
}

/**
 * 07 INDEXER & RECEIPTS: Holographic receipt sliding out while glass rings counter-rotate around it
 */
export function buildReceiptRingsModel(mats: SharedTunnelMats, maxAnisotropy: number): AnimatedModel {
  const group = new THREE.Group();
  const extraMats: THREE.Material[] = [];

  // Slot dispenser projector bar at top
  const slot = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.18, 0.28), mats.brushedTitanium);
  slot.position.y = 0.78;
  const slotGlow = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 0.08), mats.neonCyan);
  slotGlow.position.set(0, 0.68, 0.04);
  group.add(slot, slotGlow);

  // Honest holographic receipt texture (ZERO fake tx hashes!)
  const recTex = makeCanvasTex(
    256,
    384,
    (ctx, w, h) => {
      ctx.fillStyle = 'rgba(7, 22, 42, 0.92)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, w - 16, h - 16);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('POIDH RECEIPT', w / 2, 52);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px monospace';
      ctx.fillText('BOUNTY #351', w / 2, 86);
      ctx.fillText('ONCHAIN ID: 171', w / 2, 112);

      ctx.strokeStyle = 'rgba(56,189,248,0.45)';
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(26, 134);
      ctx.lineTo(w - 26, 134);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('PENDING TX', w / 2, 178);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '14px monospace';
      ctx.fillText('NO FABRICATED HASH', w / 2, 212);
      ctx.fillStyle = '#34d399';
      ctx.fillText('CHAIN: ARBITRUM 42161', w / 2, 246);

      // Decorative receipt barcode bars
      ctx.fillStyle = '#38bdf8';
      for (let i = 0; i < 20; i++) {
        const bw = i % 3 === 0 ? 7 : 3;
        ctx.fillRect(36 + i * 9, 290, bw, 56);
      }
    },
    maxAnisotropy
  );
  mats.textures.push(recTex);

  const receiptMat = new THREE.MeshBasicMaterial({
    map: recTex,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  extraMats.push(receiptMat);

  const receipt = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.24, 0.02), receiptMat);
  const receiptEdge = new THREE.LineSegments(new THREE.EdgesGeometry(receipt.geometry), mats.edgeCyan);
  receipt.add(receiptEdge);
  group.add(receipt);

  // 3 tilted counter-rotating glass rings encircling the receipt
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.045, 8, 32), mats.glassCyan);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.024, 6, 32), mats.glassEmerald);
  const r3 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.016, 6, 32, Math.PI * 1.4), mats.neonCyan);
  r1.rotation.x = Math.PI * 0.35;
  r2.rotation.x = -Math.PI * 0.3;
  r2.rotation.y = Math.PI * 0.25;
  group.add(r1, r2, r3);

  return {
    group,
    update(elapsed) {
      // Receipt smoothly slides out of the slot, pauses, then resets
      const cycle = (elapsed * 0.36) % 1;
      const slide = cycle < 0.72 ? 1 - Math.pow(1 - cycle / 0.72, 2.2) : 1 - (cycle - 0.72) / 0.28;
      receipt.scale.y = Math.max(0.08, slide);
      receipt.position.y = 0.68 - receipt.scale.y * 0.62;
      receipt.rotation.y = Math.sin(elapsed * 0.8) * 0.14;

      r1.rotation.z = elapsed * 0.65;
      r1.rotation.y = Math.sin(elapsed * 0.4) * 0.28;
      r2.rotation.z = -elapsed * 0.5;
      r2.rotation.x = -Math.PI * 0.3 + Math.cos(elapsed * 0.5) * 0.2;
      r3.rotation.y = elapsed * 0.75;
    },
    dispose() {
      disposeGroupGeometries(group, extraMats);
    },
  };
}
