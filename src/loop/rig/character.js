// Ensambla las partes de un concepto y aplica una pose semántica.
import {THREE} from './lib.js';

const D2R = Math.PI / 180;

export function assemble({root, bodyG, headG, eyes, brows, browBase, browScale = 1, mouth, hands, handSpace, extra, squashK = 1}) {
  return {
    root,
    apply(p, t = 0) {
      const [sq0, lean, y] = p.body;
      const sq = sq0 * squashK;
      root.position.set(p.pos[0], p.pos[1], p.pos[2]);
      root.scale.setScalar(Math.max(0.001, p.size));
      root.rotation.y = p.spinY * D2R;
      bodyG.position.y = y;
      bodyG.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5);
      bodyG.rotation.z = lean * D2R;
      headG.rotation.set(p.head[1] * D2R, p.head[0] * D2R, p.head[2] * D2R * -1);
      eyes.forEach((e, i) => e.set({look: p.look, pupil: p.pupil, blink: p.blink, lidU: p.lidU[i], lidL: p.lidL[i], tilt: p.tilt[i]}));
      if (brows) brows.forEach((b, i) => b.set(browBase + p.brow[i][0] * browScale, p.brow[i][1], i === 0 ? 1 : -1));
      if (mouth) mouth.set(p.mouth);
      hands.forEach((h, i) => {
        const hp = p.hand[i];
        h.g.position.copy(handSpace(hp.p, i));
        h.g.position.y += y;
        h.g.rotation.set(hp.r[0] * D2R, hp.r[1] * D2R, hp.r[2] * D2R);
        h.set(hp);
      });
      if (extra) extra(p, t);
    },
  };
}

export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
