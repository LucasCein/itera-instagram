// Concepto C — "Cursor": un puntero de mouse con personalidad. Frente de cerámica blanca,
// carcasa violeta, brazos de goma y manos de guante: hace clic, arrastra y señala interfaces.
import {THREE, PAL, phys, makeEye, makeBrow, makeMouth, makeHand, roundedShape, shadowAll} from './lib.js';
import {assemble, v3} from './character.js';

export const meta = {id: 'c', name: 'Cursor', floorY: -1.75};

const PTS = [[0, 0], [0, 16.2], [4.1, 12.6], [6.9, 18.6], [9.5, 17.5], [6.8, 11.7], [11.4, 11.7]];
const SX = 0.152, SY = 0.128, OX = -0.86, OY = 1.18;
const P = (x, y) => new THREE.Vector2(x * SX + OX, -y * SY + OY);

function offsetClosed(poly, d) {
  const n = poly.length;
  // orientación (área con signo) para saber hacia dónde es "afuera"
  let area = 0;
  for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; area += a.x * b.y - b.x * a.y; }
  const sgn = area > 0 ? 1 : -1;
  return poly.map((cur, i) => {
    const prev = poly[(i - 1 + n) % n], next = poly[(i + 1) % n];
    const d1 = cur.clone().sub(prev).normalize(), d2 = next.clone().sub(cur).normalize();
    const n1 = new THREE.Vector2(d1.y, -d1.x).multiplyScalar(sgn), n2 = new THREE.Vector2(d2.y, -d2.x).multiplyScalar(sgn);
    const m = n1.clone().add(n2).normalize();
    return cur.clone().add(m.multiplyScalar(d / Math.max(0.35, m.dot(n1))));
  });
}

export function build() {
  const root = new THREE.Group();
  const bodyG = new THREE.Group();
  const headG = new THREE.Group();
  root.add(bodyG);
  bodyG.add(headG);
  const tiltG = new THREE.Group();
  tiltG.rotation.z = -0.1;
  headG.add(tiltG);

  const poly = PTS.map(([x, y]) => P(x, y));
  const dF = 0.3, bF = 0.13;
  const fgeo = new THREE.ExtrudeGeometry(roundedShape(poly, 0.12), {depth: dF, bevelEnabled: true, bevelThickness: bF, bevelSize: 0.1, bevelSegments: 10, curveSegments: 20});
  fgeo.translate(0, 0, -dF / 2);
  const white = phys('#FBFAFF', {roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05});
  tiltG.add(new THREE.Mesh(fgeo, white));
  const bgeo = new THREE.ExtrudeGeometry(roundedShape(offsetClosed(poly, 0.1), 0.16), {depth: 0.34, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 8, curveSegments: 20});
  bgeo.translate(0, 0, -0.34 / 2 - 0.2);
  const violet = phys('#6A40DE', {roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1});
  tiltG.add(new THREE.Mesh(bgeo, violet));
  const front = dF / 2 + bF;

  const eyes = [[2.75, 1], [6.15, -1]].map(([ux, side]) => {
    const r = 0.205;
    const e = makeEye({r, lidMat: white, side, iris: ['#0B0618', '#7A50EA', '#3B1F8F', '#160A2E']});
    const p = P(ux, 8.2);
    e.socket.position.set(p.x, p.y, front - r * 0.5);
    tiltG.add(e.socket);
    return e;
  });
  const browMat = phys(PAL.violet, {roughness: 0.3, clearcoat: 0.8});
  const brows = [[2.75], [6.15]].map(([ux]) => {
    const b = makeBrow({len: 0.24, rad: 0.035, mat: browMat, arch: 0.2});
    const p = P(ux, 4.6);
    b.g.position.set(p.x, p.y, front + 0.03);
    tiltG.add(b.g);
    return b;
  });
  const mouth = makeMouth({W: 0.28, H: 0.11, R: 12});
  { const p = P(4.3, 11.4); mouth.g.position.set(p.x, p.y, front + 0.002); tiltG.add(mouth.g); }

  const hMat = phys('#FFFFFF', {roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06});
  const hands = [1, -1].map((side) => { const h = makeHand({size: 0.25, mat: hMat, side}); root.add(h.g); return h; });
  // hombros (marcadores dentro del cuerpo) y brazos de goma
  const shoulders = [P(0.6, 10.2), P(8.9, 10.4)].map((p) => { const o = new THREE.Object3D(); o.position.set(p.x, p.y, -0.1); tiltG.add(o); return o; });
  const armMat = phys(PAL.violet, {roughness: 0.35, clearcoat: 0.8});
  const arms = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), armMat); m.castShadow = true; root.add(m); return m; });
  shadowAll(root);
  const tmp = new THREE.Vector3();
  return assemble({
    root, bodyG, headG, eyes, brows, browBase: 0, browScale: 0.8, mouth, hands,
    handSpace: (p) => v3(p[0] * 1.0 + 0.02, p[1] * 1.1 - 0.12, p[2] * 0.8 + 0.15),
    extra() {
      root.updateMatrixWorld(true);
      arms.forEach((m, i) => {
        const s = root.worldToLocal(shoulders[i].getWorldPosition(tmp.clone()));
        const h = hands[i].g.position.clone();
        // la mano se conecta desde la muñeca (abajo de la palma, en su espacio local)
        const wrist = new THREE.Vector3(0, -0.13, -0.02).applyEuler(hands[i].g.rotation).add(h);
        const dir = i === 0 ? -1 : 1;
        const c1 = s.clone().add(new THREE.Vector3(dir * 0.32, -0.05, 0));
        const c2 = wrist.clone().add(new THREE.Vector3(0, -0.3, 0).applyEuler(hands[i].g.rotation));
        const curve = new THREE.CubicBezierCurve3(s, c1, c2, wrist);
        m.geometry.dispose();
        m.geometry = new THREE.TubeGeometry(curve, 40, 0.05, 12);
      });
    },
  });
}
