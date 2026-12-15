// Loop, la mascota de Itera (concepto "Burbuja"): criatura blanda de vinilo violeta, ojos grandes,
// manos flotantes y un mechón con la forma del isotipo de Itera. Se construye una sola vez y se anima con poses.
import {THREE, PAL, phys, makeEye, makeBrow, makeMouth, makeHand, isoGeometries, surfacePoint, shadowAll, radialTex} from './lib.js';
import {assemble, v3} from './character.js';

export const meta = {id: 'loop', name: 'Loop', floorY: -1.5};

export function build() {
  const root = new THREE.Group();
  const bodyG = new THREE.Group();
  const headG = new THREE.Group();
  root.add(bodyG);
  bodyG.add(headG);

  // cuerpo: esfera deformada en forma de poroto, con degradé de color
  const geo = new THREE.SphereGeometry(1, 160, 120);
  const pos = geo.attributes.position;
  const cols = [];
  const top = new THREE.Color('#9A78F4'), bot = new THREE.Color('#5530C6');
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const k = 1 + 0.11 * -y;
    x *= k * 1.02; z *= k * 0.9; y *= 1.04;
    if (y < -0.85) y = -0.85 + (y + 0.85) * 0.55; // base apenas aplanada
    pos.setXYZ(i, x, y, z);
    const c = bot.clone().lerp(top, (y + 1) / 2.1);
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const skin = phys('#ffffff', {vertexColors: true, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.35,
    sheen: 0.8, sheenColor: new THREE.Color('#D9CCFF'), sheenRoughness: 0.45});
  const body = new THREE.Mesh(geo, skin);
  headG.add(body);
  headG.updateWorldMatrix(true, true);

  const lidMat = phys('#8562EE', {roughness: 0.5, clearcoat: 0.35, sheen: 0.8, sheenColor: new THREE.Color('#D9CCFF')});
  const eyes = [-1, 1].map((sx, i) => {
    const r = 0.29;
    const e = makeEye({r, lidMat, side: i === 0 ? 1 : -1, iris: ['#0F0820', '#6E46E0', '#2E1873', '#170B30']});
    const {p, n} = surfacePoint(body, sx * 0.36, 0.27);
    e.socket.position.copy(p).addScaledVector(n, -r * 0.42);
    e.socket.rotation.y = sx * 0.07;
    headG.add(e.socket);
    return e;
  });

  const browMat = phys(PAL.plum, {roughness: 0.45});
  const brows = [-1, 1].map((sx) => {
    const b = makeBrow({len: 0.3, rad: 0.042, mat: browMat, arch: 0.22});
    const {p, n} = surfacePoint(body, sx * 0.37, 0.71);
    b.g.position.copy(p).addScaledVector(n, 0.05);
    b.g.lookAt(p.clone().add(n));
    headG.add(b.g);
    return b;
  });

  const mouth = makeMouth({W: 0.34, H: 0.13, R: 1.0});
  {
    const {p, n} = surfacePoint(body, 0, -0.17);
    mouth.g.position.copy(p).addScaledVector(n, 0.004);
    mouth.g.lookAt(p.clone().add(n));
    headG.add(mouth.g);
  }

  // rubor
  const blushMat = new THREE.MeshBasicMaterial({map: radialTex(), color: '#FF86C8', transparent: true, opacity: 0.38, depthWrite: false});
  for (const sx of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), blushMat);
    const {p, n} = surfacePoint(body, sx * 0.62, -0.06);
    m.position.copy(p).addScaledVector(n, 0.01);
    m.lookAt(p.clone().add(n));
    headG.add(m);
  }

  // mechón isotipo
  const iso = isoGeometries({scale: 0.0165, stroke: 8.5, depth: 0.15, bevel: 0.05, round: 1.8});
  const tuft = new THREE.Group();
  const tuftInner = new THREE.Group();
  tuft.add(tuftInner);
  tuftInner.add(new THREE.Mesh(iso.a, phys(PAL.lav, {roughness: 0.22, clearcoat: 1})));
  tuftInner.add(new THREE.Mesh(iso.b, phys('#3A2189', {roughness: 0.22, clearcoat: 1})));
  tuftInner.position.y = 0.37;
  tuft.position.set(0.05, 0.99, 0.0);
  tuft.rotation.set(0.05, -0.12, -0.2);
  headG.add(tuft);

  const handMat = phys('#8C69F0', {roughness: 0.48, clearcoat: 0.35, sheen: 0.8, sheenColor: new THREE.Color('#D9CCFF')});
  const hands = [1, -1].map((side) => { const h = makeHand({size: 0.33, mat: handMat, side}); root.add(h.g); return h; });

  shadowAll(root);
  return assemble({
    root, bodyG, headG, eyes, brows, browBase: 0, browScale: 1, mouth, hands,
    handSpace: (p) => v3(p[0] * 1.05, p[1] * 1.05, p[2] * 0.95),
    extra(p, t) {
      tuft.rotation.z = -0.2 + Math.sin(t * 2.4 - 0.6) * 0.05 - p.head[2] * 0.004 + (p.body[0]) * 1.2;
      tuft.rotation.y = -0.12 + p.x.tuft;
    },
  });
}
