import React from 'react';
import {C} from '../theme';

// Isotipo de Ítera (dos piezas que se encastran). draw 0..1 lo dibuja de a trazo.
const A = 'M5 31V19l13-13h14L19 19v10';
const B = 'M43 17v12L30 42H16l13-13V19';

export const LogoMark: React.FC<{size: number; draw?: number; light?: boolean; colorA?: string; colorB?: string}> = ({
  size, draw = 1, light, colorA, colorB,
}) => (
  <svg viewBox="0 0 48 48" width={size} height={size} style={{overflow: 'visible'}}>
    <g fill="none" strokeWidth="8" strokeLinejoin="round" strokeLinecap="butt">
      <path d={A} stroke={colorA ?? (light ? C.lilac : C.violet)} pathLength={1} strokeDasharray="1 1"
        strokeDashoffset={1 - Math.min(1, draw * 1.4)} />
      <path d={B} stroke={colorB ?? (light ? C.white : C.deep)} pathLength={1} strokeDasharray="1 1"
        strokeDashoffset={1 - Math.max(0, Math.min(1, draw * 1.4 - 0.4))} />
    </g>
  </svg>
);

// Isotipo con volumen: capas apiladas que simulan la extrusión del logo 3D de la web.
export const Logo3D: React.FC<{size: number; depth?: number; rx?: number; ry?: number; shine?: number}> = ({
  size, depth = 18, rx = 0, ry = 0, shine = -1,
}) => {
  const layers = Array.from({length: depth}, (_, i) => i);
  return (
    <div style={{width: size, height: size, position: 'relative', transformStyle: 'preserve-3d',
      transform: `rotateX(${rx}deg) rotateY(${ry}deg)`}}>
      {layers.map((i) => (
        <div key={i} style={{position: 'absolute', inset: 0, transform: `translateZ(${-i * (size / 160)}px)`}}>
          <LogoMark size={size} colorA={i === 0 ? '#8A62F2' : '#4B2AA6'} colorB={i === 0 ? '#5A34C4' : '#2A1760'} />
        </div>
      ))}
      {/* brillo que barre la cara frontal */}
      {shine >= 0 && shine <= 1 && (
        <div style={{position: 'absolute', inset: 0, transform: 'translateZ(1px)', mixBlendMode: 'screen',
          WebkitMaskImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(
            `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><g fill='none' stroke='#000' stroke-width='8' stroke-linejoin='round'><path d='${A}'/><path d='${B}'/></g></svg>`)}")`,
          WebkitMaskSize: '100% 100%',
          background: `linear-gradient(105deg, transparent ${shine * 140 - 30}%, rgba(255,255,255,0.85) ${shine * 140 - 15}%, transparent ${shine * 140}%)`}} />
      )}
    </div>
  );
};
