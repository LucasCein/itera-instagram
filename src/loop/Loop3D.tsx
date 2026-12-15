import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {buildTimeline, createLoopScene, LoopAction} from './rig/index.js';

// Loop, la mascota 3D de Ítera, dentro de un video de Remotion.
// actions: lista de acciones con tiempo en segundos (ver src/loop/README.md). talk: 0..1 para mover la boca con la voz.
// cam: [x, y, z, mirarX, mirarY, mirarZ, fov]. El canvas es transparente: se apoya sobre cualquier fondo.
export const Loop3D: React.FC<{
  width: number; height: number; actions?: LoopAction[]; talk?: number; cam?: number[]; start?: string;
  pos?: number[]; size?: number; shadow?: number; seed?: number; style?: React.CSSProperties; delay?: number; who?: 'loop' | 'host';
}> = ({width, height, actions = [], talk = 0, cam, start, pos, size, shadow = 0.16, seed = 3, style, delay = 0, who = 'loop'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createLoopScene> | null>(null);
  const key = JSON.stringify({actions, start, pos, size, seed});
  const timeline = useMemo(() => buildTimeline(actions, {start, pos, size, seed}), [key]);
  useLayoutEffect(() => () => { scene.current?.dispose(); scene.current = null; }, []);
  useLayoutEffect(() => {
    if (!ref.current) return;
    if (!scene.current) scene.current = createLoopScene(ref.current, width, height, {shadow, who});
    const t = Math.max(0, f / fps - delay);
    scene.current.render(timeline(t, talk), t, cam);
  });
  return <canvas ref={ref} width={width} height={height} style={{width, height, display: 'block', ...style}} />;
};
