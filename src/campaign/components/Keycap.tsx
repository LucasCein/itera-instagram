import React from 'react';
import {C, F} from '../theme';

// Tecla 3D. press: 0 (suelta) a 1 (apretada a fondo). glow: luz violeta debajo.
export const Keycap: React.FC<{label: string; size?: number; w?: number; press?: number; glow?: number; small?: boolean}> = ({
  label, size = 240, w = 1, press = 0, glow = 0, small,
}) => {
  const travel = 22;
  const depth = travel * (1 - press) + 6;
  const r = size * 0.2;
  return (
    <div style={{width: size * w, height: size, position: 'relative', transform: `translateY(${press * travel}px)`}}>
      {/* cuerpo / laterales */}
      <div style={{position: 'absolute', inset: 0, borderRadius: r, background: '#120D22',
        boxShadow: `0 ${depth}px 0 #07050E, 0 ${depth + 4}px 0 rgba(142,107,255,${0.25 + glow * 0.5}),
          0 ${depth + 40}px ${70 - press * 30}px rgba(0,0,0,0.65), 0 0 ${120 * glow}px rgba(142,107,255,${glow * 0.55})`}} />
      {/* cara superior */}
      <div style={{position: 'absolute', left: '7%', right: '7%', top: '6%', bottom: '14%', borderRadius: r * 0.8,
        background: `linear-gradient(170deg, #3A2F5C 0%, #241C3D 55%, #1A1430 100%)`,
        boxShadow: `inset 0 2px 0 rgba(255,255,255,0.18), inset 0 -10px 24px rgba(0,0,0,0.35)`,
        display: 'flex', alignItems: small ? 'flex-end' : 'center', justifyContent: small ? 'flex-start' : 'center',
        padding: small ? `0 0 ${size * 0.12}px ${size * 0.14}px` : 0,
        fontFamily: F.sans, fontWeight: 600, color: `rgba(255,255,255,${0.86 + glow * 0.14})`,
        fontSize: small ? size * 0.2 : size * 0.42, letterSpacing: '-0.02em',
        textShadow: `0 0 ${30 * glow}px rgba(201,184,255,${glow})`}}>
        {label}
      </div>
    </div>
  );
};
