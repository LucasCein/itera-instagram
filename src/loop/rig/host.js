// Presentador de Itera en 3D (basado en el personaje original de src/Character.tsx: pelo corto con jopo,
// barba corta, camisa violeta con escote en V y el isotipo en el pecho). Usa el mismo rig y poses que Loop.
import {THREE, PAL, phys, makeEye, makeBrow, makeMouth, makeHand, isoGeometries, surfacePoint, shadowAll} from './lib.js';
import {assemble, v3} from './character.js';

export const meta = {id: 'host', name: 'Presentador', floorY: -3.2};
const HY = 0.85; // altura de la cabeza en el mundo (headG 0.1 + headM 1.0)

const SKIN = '#E7B48F', SKIN_D = '#D39A74', HAIR = '#2A1D1A', BEARD = '#34241F';

// forma de cabeza: esfera alargada con mandíbula más angosta
function headDeform(geo, k = 1) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const yy = y;
    if (yy < 0) { const t = Math.pow(-yy, 1.6); x *= 1 - 0.2 * t; z *= 1 - 0.1 * t; }
    x *= 0.92; y *= 1.16; z *= 0.98;
    p.setXYZ(i, x * k, y * k, z * k);
  }
  geo.computeVertexNormals();
  return geo;
}
function cap(thetaStart, thetaLen, tilt, k) {
  const g = new THREE.SphereGeometry(1, 128, 64, 0, Math.PI * 2, thetaStart, thetaLen);
  g.rotateX(tilt);
  return headDeform(g, k);
}

export function build() {
  const root = new THREE.Group();
  const bodyG = new THREE.Group();
  root.add(bodyG);
  const skin = phys(SKIN, {roughness: 0.55, clearcoat: 0.08, sheen: 0.6, sheenColor: new THREE.Color('#FFD9C2'), sheenRoughness: 0.6});
  const hairM = phys(HAIR, {roughness: 0.75, clearcoat: 0.15, sheen: 1, sheenColor: new THREE.Color('#6B4C3E'), sheenRoughness: 0.4});
  const beardM = phys(BEARD, {roughness: 0.85, sheen: 1, sheenColor: new THREE.Color('#5A4036'), sheenRoughness: 0.5});
  const shirt = phys(PAL.violet, {roughness: 0.62, clearcoat: 0.05, sheen: 0.7, sheenColor: new THREE.Color('#B9A2FF'), sheenRoughness: 0.5});
  const shirtD = phys('#4A28A8', {roughness: 0.6, sheen: 0.6, sheenColor: new THREE.Color('#9A80F0')});

  // ---- torso (camisa) ----
  const tg = new THREE.SphereGeometry(1, 128, 80);
  {
    const p = tg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (y > 0.2) { const t = (y - 0.2) / 0.8; y = 0.2 + (y - 0.2) * (1 - 0.62 * t); }
      if (y < 0) y *= 1.45;
      const wx = 1.78 - 0.38 * Math.max(0, -y) - 0.1 * Math.max(0, y - 0.3);
      p.setXYZ(i, x * wx, y * 1.5, z * 0.74);
    }
    tg.computeVertexNormals();
  }
  const torso = new THREE.Mesh(tg, shirt);
  torso.position.y = -1.35;
  bodyG.add(torso);
  torso.updateWorldMatrix(true, false);

  // cuello
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.8, 48), phys(SKIN_D, {roughness: 0.6, sheen: 0.5, sheenColor: new THREE.Color('#FFD9C2')}));
  neck.position.set(0, -0.2, -0.05);
  bodyG.add(neck);

  // escote en V: cuello de la camisa (violeta oscuro) + piel
  const addV = (w, h, mat, dz) => {
    const s = new THREE.Shape();
    s.moveTo(-w, 0); s.quadraticCurveTo(0, 0.04, w, 0); s.quadraticCurveTo(w * 0.25, -h * 0.55, 0, -h); s.quadraticCurveTo(-w * 0.25, -h * 0.55, -w, 0);
    const g = new THREE.ShapeGeometry(s, 24);
    const pp = g.attributes.position;
    const R = 2.2;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i); pp.setZ(i, Math.sqrt(R * R - x * x) - R + dz); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    const {p, n} = surfacePoint(torso, 0, -0.68);
    m.position.copy(p);
    m.lookAt(p.clone().add(n));
    m.position.y += 0.06;
    bodyG.add(m);
  };
  addV(0.46, 0.62, shirtD, 0.01);
  addV(0.33, 0.46, phys(SKIN_D, {roughness: 0.6}), 0.02);

  // isotipo en el pecho
  {
    const iso = isoGeometries({scale: 0.0105, stroke: 8, depth: 0.04, bevel: 0.015, round: 1.6});
    const g = new THREE.Group();
    g.add(new THREE.Mesh(iso.a, phys('#FFFFFF', {roughness: 0.3, clearcoat: 0.6})));
    g.add(new THREE.Mesh(iso.b, phys('#D9CCFF', {roughness: 0.3, clearcoat: 0.6})));
    const {p, n} = surfacePoint(torso, 0.72, -0.95);
    g.position.copy(p).addScaledVector(n, 0.025);
    g.lookAt(p.clone().add(n));
    bodyG.add(g);
  }

  // ---- cabeza ----
  const headG = new THREE.Group(); // pivote en el cuello
  headG.position.set(0, -0.15, 0);
  bodyG.add(headG);
  const headM = new THREE.Group();
  headM.position.set(0, 1.0, 0);
  headG.add(headM);
  const head = new THREE.Mesh(headDeform(new THREE.SphereGeometry(1, 160, 120)), skin);
  headM.add(head);
  headM.updateWorldMatrix(true, true);

  // pelo: casquete inclinado (frente más alta) + jopo + patillas
  const hair = new THREE.Mesh(cap(0, 1.3, -0.5, 1.045), hairM);
  headM.add(hair);
  const quiff = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), hairM);
  quiff.scale.set(0.62, 0.24, 0.42);
  quiff.position.set(0.08, 0.98, 0.42);
  quiff.rotation.set(0.35, 0, -0.12);
  headM.add(quiff);
  // barba: casquete inferior
  const beard = new THREE.Mesh(cap(Math.PI - 1.38, 1.38, 0.5, 1.025), beardM);
  headM.add(beard);
  for (const sx of [-1, 1]) {
    const sb = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 8, 16), beardM);
    sb.position.set(sx * 0.875, 0.08, 0.0);
    sb.rotation.z = sx * 0.08;
    sb.scale.set(1, 1, 0.75);
    headM.add(sb);
  }
  // orejas
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), skin);
    ear.scale.set(0.12, 0.24, 0.17);
    ear.position.set(sx * 0.92, 0.02, -0.1);
    headM.add(ear);
  }
  // nariz
  {
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 30), skin);
    nose.scale.set(0.15, 0.2, 0.17);
    const {p} = surfacePoint(head, 0, HY - 0.12);
    nose.position.set(0, -0.08, p.z - 0.07);
    headM.add(nose);
  }

  const lidMat = phys(SKIN, {roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color('#FFD9C2')});
  const eyes = [-1, 1].map((sx, i) => {
    const r = 0.165;
    const e = makeEye({r, lidMat, side: i === 0 ? 1 : -1, iris: ['#0E0705', '#6B4428', '#3F2614', '#1A0E07']});
    const {p, n} = surfacePoint(head, sx * 0.33, HY + 0.17);
    e.socket.position.set(sx * 0.33, 0.17, p.z - r * 0.62);
    e.socket.rotation.y = sx * 0.12;
    headM.add(e.socket);
    return e;
  });
  const browMat = phys(HAIR, {roughness: 0.7, sheen: 1, sheenColor: new THREE.Color('#6B4C3E')});
  const brows = [-1, 1].map((sx) => {
    const b = makeBrow({len: 0.34, rad: 0.055, mat: browMat, arch: 0.12});
    const {p, n} = surfacePoint(head, sx * 0.34, HY + 0.46);
    b.g.position.set(sx * 0.34, 0.46, p.z + 0.03);
    b.g.lookAt(b.g.position.clone().add(n));
    headM.add(b.g);
    return b;
  });
  // bigote
  {
    const curve = new THREE.CubicBezierCurve3(v3(-0.19, -0.33, 0), v3(-0.07, -0.3, 0.04), v3(0.07, -0.3, 0.04), v3(0.19, -0.33, 0));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.038, 12), beardM);
    const {p} = surfacePoint(head, 0, HY - 0.32);
    m.position.z = p.z + 0.03;
    headM.add(m);
  }
  const mouth = makeMouth({W: 0.36, H: 0.14, R: 1.1, color: '#3E1219', tongue: '#D9707C', lip: '#C47A6E'});
  {
    const {p, n} = surfacePoint(head, 0, HY - 0.47);
    mouth.g.position.copy(headM.worldToLocal(p.clone())).addScaledVector(n, 0.045);
    mouth.g.lookAt(mouth.g.position.clone().add(n));
    headM.add(mouth.g);
  }

  // ---- brazos (mangas) y manos ----
  const handMat = phys(SKIN, {roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color('#FFD9C2')});
  const hands = [1, -1].map((side) => { const h = makeHand({size: 0.46, mat: handMat, side, fingers: 4}); root.add(h.g); return h; });
  const shoulders = [-1, 1].map((sx) => { const o = new THREE.Object3D(); o.position.set(sx * 1.38, -0.62, -0.05); bodyG.add(o); return o; });
  const sleeves = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), shirt); m.castShadow = true; root.add(m); return m; });
  const cuffs = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 12, 32), shirtD); root.add(m); return m; });

  shadowAll(root);
  const tmp = new THREE.Vector3();
  return assemble({
    root, bodyG, headG, eyes, brows, browBase: 0, browScale: 0.9, mouth, hands, squashK: 0.25,
    handSpace: (p) => v3(p[0] * 1.35, p[1] * 1.25 - 0.75, p[2] * 0.9 + 0.45),
    extra() {
      root.updateMatrixWorld(true);
      sleeves.forEach((m, i) => {
        const s = root.worldToLocal(shoulders[i].getWorldPosition(tmp.clone()));
        const hg = hands[i].g;
        const wrist = new THREE.Vector3(0, -0.3, -0.02).applyEuler(hg.rotation).add(hg.position);
        const dir = i === 0 ? -1 : 1;
        const d = wrist.distanceTo(s);
        const bend = Math.max(0, 2.1 - d) * 0.55;
        const elbow = s.clone().lerp(wrist, 0.5).add(new THREE.Vector3(dir * (0.25 + bend * 0.6), -0.25 - bend, -0.15));
        const curve = new THREE.CatmullRomCurve3([s, elbow, wrist], false, 'centripetal');
        m.geometry.dispose();
        m.geometry = new THREE.TubeGeometry(curve, 48, 0.21, 20);
        const c = cuffs[i];
        c.position.copy(wrist);
        const tan = curve.getTangent(1);
        c.lookAt(wrist.clone().add(tan));
      });
    },
  });
}
