// Escena lista para renderizar a Loop sobre un canvas (fondo transparente por defecto).
import {makeStudio} from './lib.js';
import * as LOOP from './loop.js';
import * as HOST from './host.js';
const KINDS = {loop: LOOP, host: HOST};

export function createLoopScene(canvas, w, h, {pixelRatio = 1, transparent = true, shadow = 0.16, exposure = 1, who = 'loop'} = {}) {
  const {build, meta} = KINDS[who] || LOOP;
  const st = makeStudio(canvas, w, h, pixelRatio, {transparent, floorY: meta.floorY, shadowOpacity: shadow, blobOpacity: shadow * 2, exposure});
  const loop = build();
  st.scene.add(loop.root);
  return {
    st, loop,
    render(pose, t, cam = [0, 0.3, 10, 0, -0.05, 0, 26]) {
      loop.apply(pose, t);
      st.blob.position.x = pose.pos[0];
      st.blob.scale.set(2.6 * pose.size, 1.3 * pose.size, 1);
      st.camera.position.set(cam[0], cam[1], cam[2]);
      st.camera.fov = cam[6] ?? 26;
      st.camera.aspect = w / h;
      st.camera.updateProjectionMatrix();
      st.camera.lookAt(cam[3], cam[4], cam[5]);
      st.renderer.render(st.scene, st.camera);
    },
    dispose() { st.dispose(); },
  };
}
