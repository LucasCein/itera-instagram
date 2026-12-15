import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Loop3D} from '../loop/Loop3D';
import {LoopAction} from '../loop/rig/index.js';
import {C, ease, tw, Mode} from './kit';

export type Cast = 'host' | 'loop' | 'duo';

// Presentador de Ítera y/o Loop (personajes 3D con el mismo sistema de animación) en un "set" con luz de estudio.
// cast: 'host' = solo presentador, 'loop' = solo Loop, 'duo' = los dos. kind: 'hook' (abre) o 'cta' (cierra, toca el botón en clickAt).
export const Host: React.FC<{d: number; talk: number; mode: Mode; cast?: Cast; kind?: 'hook' | 'cta'; clickAt?: number; top?: number}> = ({
  d, talk, mode, cast = 'host', kind = 'hook', clickAt, top = 700,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const secs = d / fps;
  const enter = tw(f, 0, 34, 0, 1, ease.out);
  const push = interpolate(f, [0, d], [1, 1.04]);
  const H = 1920 - top;
  const click = clickAt !== undefined ? clickAt / fps : secs * 0.55;

  // ---- acciones del presentador ----
  const hostActs: LoopAction[] = kind === 'hook'
    ? [{do: 'wave', at: 0.15, times: 2}, {do: 'explain', at: 1.3, dur: Math.max(1, secs - 1.3)}]
    : [{do: 'point', at: Math.max(0.2, click - 1.1), to: [0.7, 1.6], dur: 0.9}, {do: 'expr', name: 'thumbs', at: click + 0.1, dur: 1.2},
      {do: 'explain', at: click + 1.6, dur: Math.max(0.6, secs - click - 1.6), seed: 1}];
  // ---- acciones de Loop ----
  const loopSolo: LoopAction[] = kind === 'hook'
    ? [{do: 'enter', at: 0.05}, {do: 'wave', at: 0.75, times: 2}, {do: 'explain', at: 2, dur: Math.max(0.6, secs - 2)}]
    : [{do: 'enter', at: 0.05}, {do: 'tap', at: Math.max(0.9, click - 0.55), to: [0.5, 1.6], hold: true}, {do: 'celebrate', at: click + 0.9}];
  const loopDuo: LoopAction[] = kind === 'hook'
    ? [{do: 'enter', at: 0.6, from: 'right'}, {do: 'wave', at: 1.3, times: 2, hand: 0}, {do: 'lookAt', at: 2.6, to: [-0.9, 0.3]}, {do: 'nod', at: 3.4}]
    : [{do: 'enter', at: 0.3, from: 'right'}, {do: 'tap', at: Math.max(0.9, click - 0.55), to: [-0.6, 1.6]}, {do: 'celebrate', at: click + 1.0}];

  const glow = (
    <>
      <div style={{position: 'absolute', left: 540 - 360, top: 20, width: 720, height: 720, borderRadius: '50%',
        background: mode === 'noche'
          ? 'radial-gradient(circle, rgba(142,107,255,0.55) 0%, rgba(102,58,218,0.25) 40%, transparent 70%)'
          : 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(201,184,255,0.55) 45%, transparent 70%)',
        transform: `scale(${1 + Math.sin(f / 40) * 0.03})`}} />
      <div style={{position: 'absolute', left: 540 - 330, top: 70, width: 660, height: 660, borderRadius: '50%',
        border: `2px solid ${mode === 'noche' ? 'rgba(201,184,255,0.25)' : 'rgba(102,58,218,0.15)'}`}} />
    </>
  );
  const shadow = mode === 'noche' ? 0.3 : 0.16;
  return (
    <div style={{position: 'absolute', left: 0, top, width: 1080, height: H, transformOrigin: '50% 100%',
      transform: `translateY(${(1 - enter) * (cast === 'loop' ? 0 : 260)}px) scale(${push})`}}>
      {glow}
      {cast !== 'loop' && (
        <Loop3D who="host" width={1080} height={H} actions={hostActs} talk={talk} shadow={0} seed={7}
          cam={cast === 'duo' ? [0.85, 0.05, 11.2, 0.85, -0.45, 0, 26] : [0, 0.1, 10.9, 0, -0.4, 0, 26]} />
      )}
      {cast === 'loop' && (
        <Loop3D who="loop" width={1080} height={H} actions={loopSolo} talk={talk} shadow={shadow}
          cam={[0, 0.25, 9.2, 0, 0.55, 0, 26]} />
      )}
      {cast === 'duo' && (
        <div style={{position: 'absolute', left: 560, top: 300}}>
          <Loop3D who="loop" width={560} height={720} actions={loopDuo} shadow={shadow} seed={11}
            cam={[0, 0.3, 10.5, 0, -0.1, 0, 26]} />
        </div>
      )}
    </div>
  );
};
