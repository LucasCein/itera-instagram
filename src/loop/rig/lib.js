// Piezas compartidas del personaje: estudio, materiales, ojos, cejas, boca, manos, isotipo.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

export {THREE};

export const PAL = {
  violet: '#663ADA', violet2: '#6235D5', deep: '#382078', lilac: '#8A62F2',
  lav: '#F4F0FC', lav2: '#EDE6FB', lav3: '#DFD1FA', ink: '#221C2D', plum: '#2A1446',
};

const D2R = Math.PI / 180;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function phys(color, o = {}) {
  return new THREE.MeshPhysicalMaterial({color, roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.25, ...o});
}

// ---------- Estudio ----------
export function makeStudio(canvas, w, h, pr = 1, opts = {}) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, alpha: !!opts.transparent, premultipliedAlpha: true});
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = opts.exposure ?? 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  if (opts.transparent) renderer.setClearColor(0x000000, 0);
  else scene.background = gradientBg(opts.bg ?? ['#FBF9FF', '#E6DCFA'], opts.glow ?? 'rgba(255,255,255,0.9)');
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = opts.env ?? 0.6;

  const key = new THREE.DirectionalLight('#fff4ea', 2.3);
  key.position.set(-3, 9, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 25});
  key.shadow.radius = 7;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.025;
  scene.add(key);
  const rim = new THREE.DirectionalLight('#c3afff', 2.2);
  rim.position.set(5, 3.5, -5);
  scene.add(rim);
  const rim2 = new THREE.DirectionalLight('#ffffff', 0.9);
  rim2.position.set(-6, 2, -4);
  scene.add(rim2);
  scene.add(new THREE.HemisphereLight('#ffffff', '#cdb9f7', 0.45));

  const floorY = opts.floorY ?? -1.75;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({color: opts.shadowColor ?? PAL.deep, opacity: opts.shadowOpacity ?? 0.16}));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = floorY;
  floor.receiveShadow = true;
  scene.add(floor);

  // sombra de contacto suave
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({
    map: radialTex(), color: opts.shadowColor ?? PAL.deep, transparent: true, opacity: opts.blobOpacity ?? 0.32, depthWrite: false}));
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = floorY + 0.002;
  blob.scale.set(2.6, 1.3, 1);
  scene.add(blob);

  const camera = new THREE.PerspectiveCamera(opts.fov ?? 26, w / h, 0.1, 100);
  camera.position.set(0, 0.5, 11);
  camera.lookAt(0, 0, 0);
  return {renderer, scene, camera, key, rim, floor, blob, floorY,
    dispose() { pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss?.(); }};
}

function gradientBg([top, bottom], glow) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 1024;
  const g = c.getContext('2d');
  const lg = g.createLinearGradient(0, 0, 0, 1024);
  lg.addColorStop(0, top); lg.addColorStop(1, bottom);
  g.fillStyle = lg; g.fillRect(0, 0, 512, 1024);
  const rg = g.createRadialGradient(256, 430, 10, 256, 430, 420);
  rg.addColorStop(0, glow); rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 512, 1024);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

let _radial;
export function radialTex() {
  if (_radial) return _radial;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.45, 'rgba(255,255,255,0.45)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  _radial = new THREE.CanvasTexture(c);
  return _radial;
}

export function shadowAll(obj, cast = true, receive = true) {
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } });
}

// Punto de superficie visto desde adelante (raycast en +Z hacia -Z).
const _rc = new THREE.Raycaster();
export function surfacePoint(mesh, x, y) {
  mesh.updateWorldMatrix(true, false);
  _rc.set(new THREE.Vector3(x, y, 20), new THREE.Vector3(0, 0, -1));
  const hit = _rc.intersectObject(mesh, false)[0];
  if (!hit) return {p: new THREE.Vector3(x, y, 0), n: new THREE.Vector3(0, 0, 1)};
  const n = hit.face.normal.clone().transformDirection(mesh.matrixWorld);
  return {p: hit.point.clone(), n};
}

// ---------- Ojo (globo, iris, párpados, brillo) ----------
function capGeo(r, theta, segs = 64) {
  const geo = new THREE.SphereGeometry(r, segs, 24, 0, Math.PI * 2, 0, theta);
  geo.rotateX(Math.PI / 2);
  return geo;
}

export function makeEye({r, lidMat, iris = ['#120A20', '#7E55EE', '#3B1F8F', '#1B0E38'], style = 'pixar', scale = [1, 1, 1], side = 1}) {
  const socket = new THREE.Group(); // fijo al cuerpo
  const shaper = new THREE.Group(); // escala no uniforme (ojos ovalados)
  shaper.scale.set(...scale);
  socket.add(shaper);
  const ball = new THREE.Group();
  shaper.add(ball);
  let irisMesh = null;
  if (style === 'pixar') {
    ball.add(new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), phys('#FCFBFF', {roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04})));
    const theta = 0.62;
    const geo = capGeo(r * 1.004, theta);
    const pos = geo.attributes.position;
    const cols = [];
    const cPupil = new THREE.Color(iris[0]), cIn = new THREE.Color(iris[1]), cOut = new THREE.Color(iris[2]), cRim = new THREE.Color(iris[3]);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).normalize();
      const a = Math.acos(clamp(v.z, -1, 1)) / theta; // 0 centro, 1 borde
      let c;
      if (a < 0.42) c = cPupil.clone();
      else if (a < 0.48) c = cPupil.clone().lerp(cIn, (a - 0.42) / 0.06);
      else if (a < 0.86) c = cIn.clone().lerp(cOut, (a - 0.48) / 0.38);
      else c = cOut.clone().lerp(cRim, (a - 0.86) / 0.14);
      cols.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    irisMesh = new THREE.Mesh(geo, phys('#ffffff', {vertexColors: true, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02}));
    ball.add(irisMesh);
  } else {
    // ojo "pantalla": esfera oscura brillante
    ball.add(new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), phys('#120A22', {roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02, metalness: 0})));
  }
  // brillos fijos (no giran con el globo)
  const hl = new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false});
  const glints = new THREE.Group();
  const g1 = new THREE.Mesh(new THREE.CircleGeometry(r * (style === 'pixar' ? 0.13 : 0.2), 24), hl);
  const d1 = new THREE.Vector3(-0.32 * side + 0.05, 0.42, 0.85).normalize().multiplyScalar(r * 1.02);
  g1.position.copy(d1); g1.lookAt(d1.clone().multiplyScalar(2));
  const g2 = new THREE.Mesh(new THREE.CircleGeometry(r * (style === 'pixar' ? 0.06 : 0.09), 20), hl);
  const d2 = new THREE.Vector3(0.18, -0.28, 0.94).normalize().multiplyScalar(r * 1.015);
  g2.position.copy(d2); g2.lookAt(d2.clone().multiplyScalar(2));
  glints.add(g1, g2);
  shaper.add(glints);

  // párpados: semiesferas que giran sobre X; borde con labio (toro)
  const R = r * 1.045;
  const mkLid = (upper) => {
    const pivot = new THREE.Group();
    const rollG = new THREE.Group();
    rollG.add(pivot);
    const geo = new THREE.SphereGeometry(R, 64, 24, 0, Math.PI * 2, upper ? 0 : Math.PI / 2, Math.PI / 2);
    const m = new THREE.Mesh(geo, lidMat);
    pivot.add(m);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(R, r * 0.05, 12, 96), lidMat);
    lip.rotation.x = Math.PI / 2;
    pivot.add(lip);
    shaper.add(rollG);
    return {pivot, rollG};
  };
  const up = mkLid(true), lo = mkLid(false);
  const api = {
    socket, ball, glints,
    set({look = [0, 0], pupil = 1, lidU = 32, lidL = -58, tilt = 0, blink = 0}) {
      ball.rotation.y = look[0] * 0.5;
      ball.rotation.x = -look[1] * 0.42;
      if (irisMesh) irisMesh.scale.setScalar(1).multiply(new THREE.Vector3(pupil, pupil, 1));
      if (style !== 'pixar') { ball.position.x = look[0] * r * 0.25; ball.position.y = look[1] * r * 0.25; glints.position.copy(ball.position); }
      const meet = lerp(lidL, lidU, 0.35) - 6;
      const eu = lerp(lidU, Math.min(meet, lidU), blink);
      const el = lerp(lidL, Math.min(meet + 1, lidU), blink);
      up.pivot.rotation.x = -eu * D2R;
      lo.pivot.rotation.x = -el * D2R;
      // tilt: positivo = esquina interna baja (side: +1 ojo izq. en pantalla)
      up.rollG.rotation.z = -tilt * side * D2R;
      lo.rollG.rotation.z = tilt * 0.4 * side * D2R;
    },
  };
  return api;
}

// ---------- Ceja ----------
export function makeBrow({len, rad, mat, arch = 0.25}) {
  const g = new THREE.Group();
  const pivot = new THREE.Group();
  g.add(pivot);
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-len / 2, 0, 0), new THREE.Vector3(0, len * arch, len * 0.12), new THREE.Vector3(len / 2, 0, 0));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, rad, 16), mat);
  pivot.add(tube);
  for (const x of [-len / 2, len / 2]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(rad, 16, 12), mat);
    cap.position.set(x, 0, 0);
    pivot.add(cap);
  }
  return {g, pivot, set(y, rot, side) { pivot.position.y = y; pivot.rotation.z = rot * side; }};
}

// ---------- Boca (forma dinámica que se adapta a la curvatura) ----------
export function makeMouth({W, H, R = 3, color = PAL.plum, tongue = '#D86F9B', glyph = false, lip = null}) {
  const g = new THREE.Group();
  const mat = glyph
    ? new THREE.MeshBasicMaterial({color, toneMapped: false})
    : phys(color, {roughness: 0.55, clearcoat: 0.2});
  const tmat = phys(tongue, {roughness: 0.6, clearcoat: 0.1});
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  const tmesh = new THREE.Mesh(new THREE.BufferGeometry(), tmat);
  g.add(mesh, tmesh);
  const lmesh = lip ? new THREE.Mesh(new THREE.BufferGeometry(), phys(lip, {roughness: 0.5, clearcoat: 0.3})) : null;
  if (lmesh) g.add(lmesh);
  const wrap = (geo, dz) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      p.setZ(i, Math.sqrt(Math.max(0, R * R - x * x - y * y)) - R + dz);
    }
    geo.computeVertexNormals();
    return geo;
  };
  return {
    g,
    set({smile = 0.3, open = 0, width = 1, asym = 0}) {
      const w = (W / 2) * width;
      const yl = smile * 0.42 * w + asym * 0.35 * w;
      const yr = smile * 0.42 * w - asym * 0.35 * w;
      const th = H * 0.2;
      const uy = -smile * 0.28 * w + open * H * 0.25;
      const ly = uy - th - open * H * 1.5 - Math.max(0, smile) * 0.32 * w * (0.4 + open);
      const hx = w * (0.55 + 0.42 * clamp(open * 1.4));
      const s = new THREE.Shape();
      s.moveTo(-w, yl);
      s.bezierCurveTo(-hx, uy + (uy - yl) * 0.2, hx, uy + (uy - yr) * 0.2, w, yr);
      s.bezierCurveTo(hx, ly, -hx, ly, -w, yl);
      mesh.geometry.dispose();
      mesh.geometry = wrap(new THREE.ShapeGeometry(s, 32), 0);
      if (lmesh) {
        const lg = new THREE.ShapeGeometry(s, 32);
        const c = (yl + yr) / 2;
        lg.translate(0, -c, 0); lg.scale(1.12, 1 + 0.06 / Math.max(0.02, Math.abs(ly - uy)), 1); lg.translate(0, c, 0);
        lmesh.geometry.dispose();
        lmesh.geometry = wrap(lg, -0.004);
      }
      tmesh.visible = !glyph && open > 0.25 && smile > 0.3;
      if (tmesh.visible) {
        const t = new THREE.Shape();
        const tw = w * 0.5, cy = ly * 0.62 + uy * 0.1, th2 = Math.abs(ly - uy) * 0.32;
        t.moveTo(-tw, cy);
        t.bezierCurveTo(-tw, cy + th2, tw, cy + th2, tw, cy);
        t.bezierCurveTo(tw, cy - th2 * 1.4, -tw, cy - th2 * 1.4, -tw, cy);
        tmesh.geometry.dispose();
        tmesh.geometry = wrap(new THREE.ShapeGeometry(t, 24), 0.004);
      }
    },
  };
}

// ---------- Mano (palma + 3 dedos + pulgar, cada dedo se dobla) ----------
export function makeHand({size = 1, mat, side = 1, fingers: nF = 3}) {
  const s = size;
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.5 * s, 40, 28), mat);
  palm.scale.set(1, 0.95, 0.62);
  g.add(palm);
  const fingers = [];
  const fx = nF === 4 ? [-0.3, -0.1, 0.1, 0.3] : [-0.27, 0, 0.27];
  const fl = nF === 4 ? [0.36, 0.44, 0.42, 0.34] : [0.4, 0.46, 0.4];
  const fr = nF === 4 ? 0.105 : 0.135;
  for (let i = 0; i < nF; i++) {
    const knuckle = new THREE.Group();
    knuckle.position.set(fx[i] * s * side * -1, 0.3 * s, 0.02 * s);
    const len = fl[i] * s;
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(fr * s, len, 8, 20), mat);
    f.position.y = len / 2 + 0.05 * s;
    knuckle.add(f);
    g.add(knuckle);
    fingers.push(knuckle);
  }
  const thumb = new THREE.Group();
  thumb.position.set(0.36 * s * side, -0.05 * s, 0.08 * s);
  const tf = new THREE.Mesh(new THREE.CapsuleGeometry(0.14 * s, 0.32 * s, 8, 20), mat);
  tf.position.y = 0.2 * s;
  thumb.add(tf);
  g.add(thumb);
  return {
    g,
    set({curl = [0.15, 0.15, 0.15], thumb: th = 0.2, spread = 0.3}) {
      fingers.forEach((k, i) => {
        const c = curl[Math.min(2, i)];
        k.rotation.x = c * 2.3;
        k.rotation.z = -((nF - 1) / 2 - i) * spread * (nF === 4 ? 0.22 : 0.35) * side;
        k.position.z = 0.02 * s;
      });
      // pulgar: 0 = pegado, 1 = hacia arriba/afuera
      thumb.rotation.z = -side * (0.9 - th * 0.9);
      thumb.rotation.x = (1 - th) * 0.6;
    },
  };
}

// Formas de mano habituales
export const HANDS = {
  relaxed: {curl: [0.25, 0.2, 0.3], thumb: 0.3, spread: 0.2},
  open: {curl: [0, 0, 0], thumb: 0.8, spread: 1},
  fist: {curl: [1, 1, 1], thumb: 0.1, spread: 0},
  point: {curl: [0, 1, 1], thumb: 0.15, spread: 0},
  thumbsUp: {curl: [1, 1, 1], thumb: 1, spread: 0},
  pinch: {curl: [0.55, 0.7, 0.8], thumb: 0.5, spread: 0.1},
};

// ---------- Isotipo de Itera (dos piezas que se encastran) ----------
export const ISO_A = [[5, 31], [5, 19], [18, 6], [32, 6], [19, 19], [19, 29]];
export const ISO_B = [[43, 17], [43, 29], [30, 42], [16, 42], [29, 29], [29, 19]];

function strokePolygon(pts, w) {
  const h = w / 2;
  const L = [], Rr = [];
  const P = pts.map(([x, y]) => new THREE.Vector2(x, y));
  for (let i = 0; i < P.length; i++) {
    const prev = P[i - 1], cur = P[i], next = P[i + 1];
    const dirIn = prev ? cur.clone().sub(prev).normalize() : null;
    const dirOut = next ? next.clone().sub(cur).normalize() : null;
    const nrm = (d) => new THREE.Vector2(-d.y, d.x);
    let off;
    if (!dirIn) off = nrm(dirOut).multiplyScalar(h);
    else if (!dirOut) off = nrm(dirIn).multiplyScalar(h);
    else {
      const n1 = nrm(dirIn), n2 = nrm(dirOut);
      const m = n1.clone().add(n2).normalize();
      off = m.multiplyScalar(h / Math.max(0.3, m.dot(n1)));
    }
    L.push(cur.clone().add(off));
    Rr.push(cur.clone().sub(off));
  }
  return L.concat(Rr.reverse());
}

// polígono con esquinas redondeadas -> THREE.Shape
export function roundedShape(poly, rad) {
  const s = new THREE.Shape();
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const p0 = poly[(i - 1 + n) % n], p1 = poly[i], p2 = poly[(i + 1) % n];
    const a = p0.clone().sub(p1), b = p2.clone().sub(p1);
    const r = Math.min(rad, a.length() * 0.45, b.length() * 0.45);
    const A = p1.clone().add(a.normalize().multiplyScalar(r));
    const B = p1.clone().add(b.normalize().multiplyScalar(r));
    if (i === 0) s.moveTo(A.x, A.y); else s.lineTo(A.x, A.y);
    s.quadraticCurveTo(p1.x, p1.y, B.x, B.y);
  }
  s.closePath();
  return s;
}

// Devuelve geometrías extruidas de las dos piezas, centradas, en unidades de escena.
export function isoGeometries({scale = 0.06, stroke = 8, depth = 0.5, bevel = 0.08, round = 1.6}) {
  const conv = (pts) => strokePolygon(pts, stroke).map((v) => new THREE.Vector2((v.x - 24) * scale, -(v.y - 24) * scale));
  const mk = (pts) => {
    const geo = new THREE.ExtrudeGeometry(roundedShape(conv(pts), round * scale), {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.9, bevelSegments: 8, curveSegments: 16, steps: 1});
    geo.translate(0, 0, -depth / 2);
    geo.computeVertexNormals();
    return geo;
  };
  return {a: mk(ISO_A), b: mk(ISO_B)};
}

// ---------- Utilería: tarjeta de interfaz flotante ----------
export function makeUICard({w = 1.9, h = 1.3, accent = PAL.violet}) {
  const g = new THREE.Group();
  const card = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.07, 6, 0.08), phys('#FFFFFF', {roughness: 0.25, clearcoat: 1}));
  g.add(card);
  const z = 0.04;
  const bar = (x, y, bw, bh, color, d = 0.02) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(bw, bh, d, 3, Math.min(bw, bh) * 0.45), phys(color, {roughness: 0.35}));
    m.position.set(x, y, z + d / 2);
    g.add(m);
    return m;
  };
  bar(-w / 2 + 0.36, h / 2 - 0.2, 0.44, 0.07, PAL.ink);
  bar(-w / 2 + 0.28, h / 2 - 0.33, 0.28, 0.05, '#B9AEDA');
  for (const [i, c] of [[0, '#FF6B6B'], [1, '#FFC24B'], [2, '#3DD68C']]) {
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.03, 20), new THREE.MeshBasicMaterial({color: c}));
    dot.position.set(w / 2 - 0.32 + i * 0.09, h / 2 - 0.17, z + 0.002);
    g.add(dot);
  }
  const bars = [];
  const vals = [0.35, 0.55, 0.45, 0.75, 0.62, 0.95];
  vals.forEach((v, i) => {
    const bh = v * 0.62;
    const m = bar(-w / 2 + 0.3 + i * 0.26, -h / 2 + 0.16 + bh / 2, 0.15, bh, i === vals.length - 1 ? accent : '#C9B8FF', 0.05);
    bars.push(m);
  });
  return {g, bars};
}
