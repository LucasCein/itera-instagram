import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Character} from '../Character';
import {C, ease, tw, Mode} from './kit';

// Presentador de Ítera (el personaje original) en un "set" con luz de estudio:
// disco de luz detrás, luz de contorno violeta, sombra en el piso y entrada con cámara.
export const Host: React.FC<{d: number; talk: number; mode: Mode; top?: number; width?: number}> = ({d, talk, mode, top = 700, width = 760}) => {
  const f = useCurrentFrame();
  const enter = tw(f, 0, 34, 0, 1, ease.out);
  const push = interpolate(f, [0, d], [1, 1.05]);
  const rim = mode === 'noche' ? 'rgba(160,130,255,0.9)' : 'rgba(102,58,218,0.35)';
  return (
    <div style={{position: 'absolute', left: (1080 - width) / 2, top, width, height: 1920 - top, transformOrigin: '50% 100%',
      transform: `translateY(${(1 - enter) * 260}px) scale(${push})`}}>
      {/* disco de luz */}
      <div style={{position: 'absolute', left: width / 2 - 360, top: 20, width: 720, height: 720, borderRadius: '50%',
        background: mode === 'noche'
          ? 'radial-gradient(circle, rgba(142,107,255,0.55) 0%, rgba(102,58,218,0.25) 40%, transparent 70%)'
          : 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(201,184,255,0.55) 45%, transparent 70%)',
        transform: `scale(${1 + Math.sin(f / 40) * 0.03})`}} />
      <div style={{position: 'absolute', left: width / 2 - 330, top: 70, width: 660, height: 660, borderRadius: '50%',
        border: `2px solid ${mode === 'noche' ? 'rgba(201,184,255,0.25)' : 'rgba(102,58,218,0.15)'}`}} />
      <div style={{position: 'relative', filter: `drop-shadow(0 0 2px ${rim}) drop-shadow(-10px 0 24px ${rim}) drop-shadow(0 30px 40px rgba(20,10,50,0.35))`}}>
        <Character talk={talk} width={width} />
      </div>
    </div>
  );
};
