// Concepto B — "Isotipo vivo": las dos piezas del isotipo de Itera son el cuerpo.
// Cada pieza lleva un ojo; las piezas se separan, giran y "cargan" para expresar emociones.
import {THREE, PAL, phys, makeEye, makeBrow, makeMouth, makeHand, isoGeometries, shadowAll} from './lib.js';
import {assemble, v3} from './character.js';

export const meta = {id: 'b', name: 'Isotipo vivo', floorY: -1.95};

export function build() {
  const root = new THREE.Group();
  const bodyG = new THREE.Group();
  const headG = new THREE.Group();
  root.add(bodyG);
  bodyG.add(headG);
  const S = 0.066, depth = 0.5, bevel = 0.11;
  const iso = isoGeometries({scale: S, stroke: 9, depth, bevel, round: 1.4});
  const matA = phys('#7B52EC', {roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.3, sheenColor: new THREE.Color('#C9B8FF')});
  const matB = phys('#3A2189', {roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.3, sheenColor: new THREE.Color('#8E6BFF')});
  const pa = new THREE.Group(), pb = new THREE.Group();
  pa.add(new THREE.Mesh(iso.a, matA));
  pb.add(new THREE.Mesh(iso.b, matB));
  headG.add(pa, pb);
  const front = depth / 2 + bevel;
  const X = (x) => (x - 24) * S, Y = (y) => -(y - 24) * S;

  const eyes = [[pa, X(19), matA, 1], [pb, X(29), matB, -1]].map(([piece, x, mat, side]) => {
    const r = 0.215;
    const e = makeEye({r, lidMat: mat, style: 'screen', scale: [0.92, 1.3, 0.6], side});
    e.socket.position.set(x, Y(24.2), front - r * 0.6 * 0.25);
    piece.add(e.socket);
    return e;
  });
  const browMat = phys('#1B1030', {roughness: 0.35, clearcoat: 0.6});
  const brows = [[pa, X(19)], [pb, X(29)]].map(([piece, x]) => {
    const b = makeBrow({len: 0.27, rad: 0.04, mat: browMat, arch: 0.18});
    b.g.position.set(x, Y(17.6), front + 0.08);
    piece.add(b.g);
    return b;
  });
  const mouth = makeMouth({W: 0.3, H: 0.11, R: 40, color: '#EDE6FB', glyph: true});
  mouth.g.position.set(X(23.4), Y(35.2), front + 0.004);
  pb.add(mouth.g);

  const handMat = phys('#FFFFFF', {roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06});
  const hands = [1, -1].map((side) => { const h = makeHand({size: 0.36, mat: handMat, side}); root.add(h.g); return h; });
  shadowAll(root);
  return assemble({
    root, bodyG, headG, eyes, brows, browBase: 0, browScale: 1, mouth, hands,
    handSpace: (p) => v3(p[0] * 1.42, p[1] * 1.25 - 0.05, p[2] * 0.9 + 0.15),
    extra(p, t) {
      const sp = p.x.split;
      pa.position.set(-sp * 0.32 + Math.sin(t * 2.1) * 0.012, sp * 0.32 + Math.sin(t * 2.1) * 0.02, 0);
      pb.position.set(sp * 0.32 - Math.sin(t * 2.1 + 1.3) * 0.012, -sp * 0.32 + Math.sin(t * 2.1 + 1.3) * 0.02, 0);
      pa.rotation.z = sp * 0.12 + p.x.spin;
      pb.rotation.z = -sp * 0.12 + p.x.spin;
    },
  });
}
