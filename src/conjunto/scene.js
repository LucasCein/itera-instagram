// «Cuando todo funciona en conjunto» — escena 3D procedural (Three.js).
// Cuatro mecanismos sueltos (las áreas de un negocio) quedan unidos por piezas cerámicas que encajan a inglete;
// esas piezas, vistas desde arriba, son el isotipo de Ítera. Todo es determinista: state(t) → render.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {TL, SHOTS} from './timeline.js';

// ---------- utilidades ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const p01 = (t, a, d) => clamp((t - a) / d);
export const E = {
  io: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x) => 1 - Math.pow(1 - x, 3),
  in: (x) => x * x * x,
  elastic: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3.2) + 1),
  back: (x) => {const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);},
};
// rebote amortiguado (0 → 1 → reposo)
const settle = (t, at, amp, freq = 3, damp = 5) => (t < at ? 0 : amp * Math.exp(-damp * (t - at)) * Math.sin((t - at) * freq * 2 * Math.PI));

// ---------- geometría del isotipo ----------
// Polilíneas del isotipo (unidades de 48). x → x, y → z.
const S = 0.25;
const W = ([x, y]) => new THREE.Vector2((x - 24) * S, (y - 24) * S);
export const PATH_A = [[5, 31], [5, 19], [18, 6], [32, 6], [19, 19], [19, 29]].map(W);
export const PATH_B = [[43, 17], [43, 29], [30, 42], [16, 42], [29, 29], [29, 19]].map(W);
const HW = 4 * S; // media anchura del trazo
const PR = 1.0; // radio de los pedestales (= ancho del trazo)
export const H = 0.62; // altura de las piezas (y de los pedestales)

// esquinas a inglete a cada lado del trazo
function miter(pts) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const d0 = i > 0 ? pts[i].clone().sub(pts[i - 1]).normalize() : null;
    const d1 = i < pts.length - 1 ? pts[i + 1].clone().sub(pts[i]).normalize() : null;
    const n0 = d0 && new THREE.Vector2(-d0.y, d0.x), n1 = d1 && new THREE.Vector2(-d1.y, d1.x);
    let m, len = HW;
    if (n0 && n1) { m = n0.clone().add(n1).normalize(); len = HW / m.dot(n0); } else m = (n0 || n1).clone();
    L.push(pts[i].clone().addScaledVector(m, len));
    R.push(pts[i].clone().addScaledVector(m, -len));
  }
  return {L, R};
}

// Un tramo extruido (encaja a inglete con los vecinos). Shape en XY con y = -z; luego rotateX(-90°).
function segmentGeo(a, b, c, d) {
  const sh = new THREE.Shape([a, b, c, d].map((p) => new THREE.Vector2(p.x, -p.y)));
  const g = new THREE.ExtrudeGeometry(sh, {depth: H - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelOffset: -0.035, bevelSegments: 3, curveSegments: 4});
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0.04, 0);
  g.computeVertexNormals();
  return g;
}

// canaleta: una ranura oscura por el centro, donde ruedan las bolitas
function grooveGeo(p0, p1, ext0, ext1) {
  const d = p1.clone().sub(p0);
  const len = d.length() + ext0 + ext1;
  const g = new THREE.BoxGeometry(len, 0.02, 0.36);
  const mid = p0.clone().add(p1).multiplyScalar(0.5).addScaledVector(d.clone().normalize(), (ext1 - ext0) / 2);
  g.rotateY(-Math.atan2(d.y, d.x));
  g.translate(mid.x, H + 0.002, mid.y);
  return g;
}

// recorrido por longitud de arco
function pathSampler(pts) {
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const total = lens[lens.length - 1];
  return {
    total,
    at(s) {
      s = clamp(s, 0, total);
      let i = 1;
      while (i < lens.length - 1 && lens[i] < s) i++;
      const u = (s - lens[i - 1]) / (lens[i] - lens[i - 1]);
      const p = pts[i - 1].clone().lerp(pts[i], u);
      const dir = pts[i].clone().sub(pts[i - 1]).normalize();
      return {p, dir};
    },
  };
}

// ---------- texturas procedurales ----------
function canvasTex(w, h, draw, repeat = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 4;
  return t;
}
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// terrazo: base + chispas de colores
const terrazzo = (base, chips, seed = 7) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = rnd(seed);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = chips[Math.floor(r() * chips.length)];
    g.globalAlpha = 0.5 + r() * 0.5;
    const x = r() * w, y = r() * h, s = 1 + r() * (r() < 0.08 ? 7 : 2.5);
    g.beginPath(); g.ellipse(x, y, s, s * (0.5 + r() * 0.6), r() * 3, 0, Math.PI * 2); g.fill();
  }
});
// piso: papel/yeso cálido con variación suave
const plaster = () => canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#EDE4D8'; g.fillRect(0, 0, w, h);
  const r = rnd(3);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(120,90,60,0.02)';
    const s = 10 + r() * 60;
    g.beginPath(); g.arc(r() * w, r() * h, s, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(90,60,40,${0.05 + r() * 0.08})`; g.fillRect(r() * w, r() * h, 1.2, 1.2); }
}, 3);
// madera clara (veta)
const wood = () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#D9BC94'; g.fillRect(0, 0, w, h);
  const r = rnd(11);
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(140,96,58,${0.12 + r() * 0.2})`; g.lineWidth = 1 + r() * 3;
    const x = r() * w; g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * 0.02 + i) * 6, y);
    g.stroke();
  }
});

// ---------- materiales ----------
function makeMaterials() {
  return {
    violet: new THREE.MeshPhysicalMaterial({color: '#663ADA', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2}),
    lilac: new THREE.MeshPhysicalMaterial({color: '#3A2280', roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3}),
    groove: new THREE.MeshStandardMaterial({color: '#C9B8FF', roughness: 0.7}),
    groove2: new THREE.MeshStandardMaterial({color: '#B9A3F5', roughness: 0.7}),
    sage: new THREE.MeshPhysicalMaterial({map: terrazzo('#9DB8A8', ['#EDE8DF', '#5E7B6C', '#C9A57E', '#FFFFFF'], 5), roughness: 0.55, clearcoat: 0.35}),
    blush: new THREE.MeshPhysicalMaterial({map: terrazzo('#E8B9B0', ['#FFFFFF', '#B8796E', '#7E8F86'], 9), roughness: 0.5, clearcoat: 0.3}),
    cream: new THREE.MeshPhysicalMaterial({map: terrazzo('#EFE7DC', ['#C9A57E', '#9DB8A8', '#B9A3F5', '#7A6A5A'], 13), roughness: 0.6}),
    brass: new THREE.MeshPhysicalMaterial({color: '#D9A94E', metalness: 1, roughness: 0.22, clearcoat: 0.3}),
    chrome: new THREE.MeshPhysicalMaterial({color: '#E6E6EA', metalness: 1, roughness: 0.12}),
    rubber: new THREE.MeshStandardMaterial({color: '#F0866E', roughness: 0.85}),
    wood: new THREE.MeshStandardMaterial({map: wood(), roughness: 0.7}),
    glass: new THREE.MeshPhysicalMaterial({color: '#FFFFFF', roughness: 0.04, transmission: 1, thickness: 0.9, ior: 1.45, attenuationColor: '#CDBDFF', attenuationDistance: 2.2, clearcoat: 1, specularIntensity: 1}),
    terracotta: new THREE.MeshPhysicalMaterial({color: '#D9805A', roughness: 0.7}),
    floor: new THREE.MeshStandardMaterial({map: plaster(), roughness: 0.95}),
  };
}

// ---------- construcción ----------
function shadowAll(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

function buildPiece(pts, mat, grooveMat) {
  const {L, R} = miter(pts);
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(segmentGeo(L[i], L[i + 1], R[i + 1], R[i]), mat);
    g.add(m);
    const ext0 = i === 0 ? -0.0 : 0.18, ext1 = i === pts.length - 2 ? 0 : 0.18;
    g.add(new THREE.Mesh(grooveGeo(pts[i], pts[i + 1], ext0, ext1), grooveMat));
    shadowAll(g);
    segs.push(g);
  }
  return segs;
}

// pedestal hexagonal / cilíndrico a la altura de las piezas
function pedestal(mat, r = 0.85, sides = 6) {
  const g = new THREE.CylinderGeometry(r, r, H, sides, 1);
  g.translate(0, H / 2, 0);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

// anillo hexagonal con agujero (la pieza que "recibe")
function hexRing(mat, rOut = 0.72, rIn = 0.42, h = 0.5) {
  const sh = new THREE.Shape();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; i ? sh.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut) : sh.moveTo(Math.cos(a) * rOut, Math.sin(a) * rOut); }
  const hole = new THREE.Path();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; i ? hole.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn) : hole.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn); }
  sh.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(sh, {depth: h, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2});
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function createConjunto(canvas, w, h) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#E9DFD2');
  scene.fog = new THREE.Fog('#E9DFD2', 45, 95);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.55;

  // luz de estudio: key cálida grande y suave, relleno frío, contra luz
  const key = new THREE.DirectionalLight('#FFF1E2', 2.6);
  key.position.set(-7, 12, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40});
  key.shadow.radius = 12;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0006;
  scene.add(key);
  const fill = new THREE.DirectionalLight('#D9D2FF', 0.9);
  fill.position.set(8, 6, 4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight('#FFFFFF', 1.4);
  rim.position.set(3, 5, -10);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#CDBFAE', 0.5));

  const M = makeMaterials();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // piezas del isotipo (cada tramo sube desde abajo del piso)
  const trim = (pts, d = PR - 0.02) => {
    const q = pts.map((v) => v.clone());
    q[0].addScaledVector(pts[1].clone().sub(pts[0]).normalize(), d);
    const n = q.length - 1;
    q[n].addScaledVector(pts[n - 1].clone().sub(pts[n]).normalize(), d);
    return q;
  };
  const segA = buildPiece(trim(PATH_A), M.violet, M.groove);
  const segB = buildPiece(trim(PATH_B), M.lilac, M.groove2);
  [...segA, ...segB].forEach((s) => scene.add(s));

  // posiciones de los cuatro mecanismos (afuera de cada extremo)
  // los mecanismos están en las puntas del isotipo: cada pedestal es el remate de un trazo
  const P1 = PATH_A[0], P2 = PATH_A[PATH_A.length - 1], P3 = PATH_B[0], P4 = PATH_B[PATH_B.length - 1];
  const MECH = {P1, P2, P3, P4};

  // M1 ventas: pedestal salvia + pad de goma + bolita de bronce que rebota sola
  const m1 = new THREE.Group(); m1.position.set(P1.x, 0, P1.y);
  m1.add(pedestal(M.sage, PR, 48));
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.12, 40), M.rubber); pad.position.y = H + 0.06; shadowAll(pad); m1.add(pad);
  scene.add(m1);
  // M2 stock: pedestal rosa + anillo hexagonal que gira + cilindro de madera
  const m2 = new THREE.Group(); m2.position.set(P2.x, 0, P2.y);
  m2.add(pedestal(M.blush, PR, 48));
  const ring = hexRing(M.sage); ring.position.y = H; m2.add(ring);
  const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 32), M.wood); peg.position.y = H + 0.25; shadowAll(peg); m2.add(peg);
  scene.add(m2);
  // M3 pedidos: pedestal crema + cubo de vidrio que va y viene
  const m3 = new THREE.Group(); m3.position.set(P3.x, 0, P3.y);
  m3.add(pedestal(M.cream, PR, 48));
  scene.add(m3);
  const cube = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.62, 0.62, 4, 0.08), M.glass); cube.castShadow = true; scene.add(cube);
  // M4 cobros: pedestal salvia + pila de discos que se tambalea
  const m4 = new THREE.Group(); m4.position.set(P4.x, 0, P4.y);
  m4.add(pedestal(M.sage, PR, 48));
  const discs = [M.terracotta, M.blush, M.violet].map((mat, i) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.55 - i * 0.08, 0.55 - i * 0.08, 0.16, 48), mat);
    shadowAll(d); scene.add(d); return d;
  });
  scene.add(m4);

  // bolitas (la primera es la de M1; el resto circula en la etapa automática)
  const NB = 18;
  const balls = Array.from({length: NB}, (_, i) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 48, 32), i % 3 === 2 ? M.chrome : M.brass);
    b.castShadow = true; scene.add(b); return b;
  });
  // cubitos de vidrio que circulan por B
  const NC = 9;
  const cubes = Array.from({length: NC}, () => {
    const c = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.34, 0.34, 3, 0.05), M.glass);
    c.castShadow = true; scene.add(c); return c;
  });

  const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 100);
  const pathA = pathSampler(PATH_A), pathB = pathSampler(PATH_B);
  const R = 0.2, TOP = H + R + 0.005;
  const tmp = new THREE.Vector3();

  function placeBallOnPath(b, sampler, s, startPt, endPt, spin = true) {
    // s puede ser negativo (todavía en el pedestal de entrada) o > total (cayendo en el de salida)
    let p, dir;
    if (s < 0) { const a = sampler.at(0); dir = a.dir; p = a.p.clone().addScaledVector(dir, s); }
    else if (s > sampler.total) { const a = sampler.at(sampler.total); dir = a.dir; p = a.p.clone().addScaledVector(dir, s - sampler.total); }
    else ({p, dir} = sampler.at(s));
    b.position.set(p.x, TOP, p.y);
    if (spin) { tmp.set(dir.y, 0, -dir.x); b.quaternion.setFromAxisAngle(tmp.normalize(), -s / R); }
    return p;
  }

  function state(t) {
    // --- tramos que suben y encajan ---
    const rise = (seg, i, at) => {
      const u = p01(t, at, 0.5);
      seg.position.y = lerp(-H - 0.3, 0, E.elastic(u));
      seg.rotation.z = (1 - E.out(u)) * 0.05 * (i % 2 ? 1 : -1);
      seg.visible = u > 0;
    };
    segA.forEach((s, i) => rise(s, i, TL.connect + i * TL.segGap * 2));
    segB.forEach((s, i) => rise(s, i, TL.connect + TL.segGap + i * TL.segGap * 2));

    // --- M1: bolita que rebota sola (desorden) y luego sale por A ---
    const b0 = balls[0];
    if (t < TL.launchA) {
      const period = 0.72;
      const ph = (t % period) / period;
      const hgt = 4 * ph * (1 - ph) * 1.5;
      b0.position.set(P1.x + Math.sin(t * 1.7) * 0.12, H + 0.12 + R + hgt, P1.y + Math.cos(t * 1.3) * 0.1);
      const sq = ph < 0.06 || ph > 0.94 ? 0.78 : 1;
      b0.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      pad.scale.y = ph < 0.06 || ph > 0.94 ? 0.6 : 1;
    } else {
      b0.scale.set(1, 1, 1); pad.scale.y = 1;
      const u = t - TL.launchA;
      // acelera desde el pad, recorre A y cae en el anillo
      const s = 1.6 * u * u + 2.2 * u;
      const total = pathA.total;
      if (s < total) {
        placeBallOnPath(b0, pathA, s);
        if (s < 0.5) b0.position.y = lerp(H + 0.12 + R, TOP, s / 0.5) + Math.sin(s / 0.5 * Math.PI) * 0.25;
        if (s > total - 0.6) { const k = (s - total + 0.6) / 0.6; b0.position.y = TOP + Math.sin(k * Math.PI) * 0.3 - k * 0.5; }
      } else {
        b0.position.set(P2.x, H + 0.05, P2.y);
        b0.visible = t < TL.automate;
      }
    }

    // --- M2: el anillo gira a destiempo; después gira 60° exactos con cada bolita ---
    const arrivals = [];
    if (t < TL.ringLock) {
      ring.rotation.y = t * 1.3 + Math.sin(t * 5) * 0.4;
    } else {
      const base = Math.round((TL.ringLock * 1.3 + Math.sin(TL.ringLock * 5) * 0.4) / (Math.PI / 3)) * (Math.PI / 3);
      let steps = 0, last = -9;
      for (const a of TL.ringClicks(t)) { if (a <= t) { steps++; last = a; } arrivals.push(a); }
      const lockU = E.back(p01(t, TL.ringLock, 0.4));
      const now = TL.ringLock * 1.3 + Math.sin(TL.ringLock * 5) * 0.4;
      const click = E.back(p01(t, last, 0.22));
      ring.rotation.y = lerp(now, base, lockU) + (steps - 1 + click) * (Math.PI / 3) * (steps > 0 ? 1 : 0) + (steps === 0 ? 0 : 0);
      ring.position.y = H + settle(t, last + 0.05, 0.04, 4, 8);
    }
    peg.position.y = H + 0.25 + settle(t, TL.ringLock, 0.12, 3, 6) + (t < TL.ringLock ? Math.abs(Math.sin(t * 3)) * 0.08 : 0);

    // --- M3: cubo de vidrio que va y viene; después recorre B y se apoya sobre M4 ---
    if (t < TL.launchB) {
      const x = Math.sin(t * 2.3) * 0.55;
      cube.position.set(P3.x + x * 0.7, H + 0.31 + Math.abs(Math.cos(t * 2.3)) * 0.0, P3.y + x * 0.7);
      cube.rotation.set(0, Math.PI / 4 + Math.sin(t * 2.3) * 0.25, 0);
    } else {
      const u = t - TL.launchB;
      const s = 1.3 * u * u + 2.0 * u;
      const total = pathB.total;
      if (s < total) {
        const a = pathB.at(s);
        const p = a.p;
        cube.position.set(p.x, H + 0.31 + (s > total - 0.8 ? Math.sin((s - total + 0.8) / 0.8 * Math.PI) * 0.5 : 0), p.y);
        cube.rotation.set(0, -Math.atan2(a.dir.y, a.dir.x), 0);
      } else {
        // aterriza sobre la pila y queda
        const land = p01(t, TL.cubeLand, 0.3);
        cube.position.set(P4.x, lerp(H + 0.31, H + 0.16 * 3 + 0.31, E.back(land)), P4.y);
        cube.rotation.set(0, settle(t, TL.cubeLand, 0.15, 2, 5), 0);
      }
    }

    // --- M4: discos que se tambalean hasta que el cubo los ordena ---
    const calm = p01(t, TL.cubeLand - 0.1, 0.5);
    discs.forEach((d, i) => {
      const wob = (1 - calm) * 0.18 * Math.sin(t * (3 + i * 1.3) + i);
      const off = (1 - calm) * 0.14 * Math.sin(t * (2 + i * 0.7) + i * 2);
      d.position.set(P4.x + off, H + 0.08 + i * 0.16 + settle(t, TL.cubeLand, 0.03 * (i + 1), 4, 7), P4.y + off * 0.6);
      d.rotation.set(wob, i * 0.3 + t * (1 - calm) * (i + 1), wob * 0.6);
    });

    // --- automático: flujo continuo por A (bolitas) y por B (cubitos) ---
    for (let i = 1; i < NB; i++) {
      const b = balls[i];
      const st = TL.automate + (i - 1) * TL.flowGap;
      if (t < st) { b.visible = false; continue; }
      b.visible = true;
      const s = -0.6 + (t - st) * TL.flowSpeed;
      const total = pathA.total;
      if (s > total) { b.visible = false; continue; }
      placeBallOnPath(b, pathA, Math.max(0, s));
      if (s < 0) { b.position.y = TOP + (-s) * 2.5; b.scale.setScalar(clamp(1 + s * 1.2)); }   // cae sobre el primer pedestal
      else b.scale.setScalar(1);
      if (s > total - 0.5) { const k = (s - total + 0.5) / 0.5; b.position.y = TOP - k * k * 0.45; b.scale.setScalar(1 - k * 0.3); }
    }
    for (let i = 0; i < NC; i++) {
      const c = cubes[i];
      const st = TL.automate + 0.25 + i * TL.flowGap * 1.6;
      if (t < st) { c.visible = false; continue; }
      const s = -0.6 + (t - st) * TL.flowSpeed * 0.9;
      const total = pathB.total - 1.0;
      if (s > total) { c.visible = false; continue; }
      c.visible = true;
      const a = pathB.at(clamp(s, 0, total));
      c.position.set(a.p.x, H + 0.17 + (s < 0 ? -s * 2.5 : 0), a.p.y);
      c.rotation.set(0, -Math.atan2(a.dir.y, a.dir.x), 0);
      c.scale.setScalar(s < 0 ? clamp(1 + s * 1.2) : s > total - 0.3 ? (total - s) / 0.3 : 1);
    }

    // --- cámara ---
    let shot = SHOTS[SHOTS.length - 1];
    for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { shot = sh; break; }
    const u = (shot.ease || E.io)(p01(t, shot.t0, shot.t1 - shot.t0));
    const pos = shot.from.pos.map((v, i) => lerp(v, shot.to.pos[i], u));
    const tgt = shot.from.tgt.map((v, i) => lerp(v, shot.to.tgt[i], u));
    camera.position.set(...pos);
    camera.fov = lerp(shot.from.fov ?? 30, shot.to.fov ?? 30, u);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    camera.lookAt(...tgt);
  }

  return {
    MECH,
    render(t) { state(t); renderer.render(scene, camera); },
    dispose() { pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss?.(); },
  };
}
