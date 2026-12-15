import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';

// Luces de fondo que se mueven lento (iluminación dinámica).
export type Light = {x: number; y: number; r: number; color: string; drift?: number; speed?: number};
export const Lights: React.FC<{base: string; lights: Light[]; intensity?: number}> = ({base, lights, intensity = 1}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: base}}>
      {lights.map((l, i) => {
        const d = l.drift ?? 60;
        const s = l.speed ?? 1;
        const x = l.x + Math.sin(f / 90 * s + i * 2.1) * d;
        const y = l.y + Math.cos(f / 110 * s + i * 1.3) * d;
        return (
          <div key={i} style={{position: 'absolute', left: x - l.r, top: y - l.r, width: l.r * 2, height: l.r * 2,
            borderRadius: '50%', opacity: intensity,
            background: `radial-gradient(circle, ${l.color} 0%, transparent 68%)`}} />
        );
      })}
    </AbsoluteFill>
  );
};

// Grano de película (textura generada por scripts/campaign/make_assets.py).
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const f = useCurrentFrame();
  const step = Math.floor(f / 2);
  const x = Math.floor(random(`gx${step}`) * 256);
  const y = Math.floor(random(`gy${step}`) * 256);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity, mixBlendMode: 'overlay',
      backgroundImage: `url(${staticFile('campaign/grain.png')})`, backgroundPosition: `${x}px ${y}px`}} />
  );
};

// Viñeta para dar profundidad a los bordes.
export const Vignette: React.FC<{strength?: number}> = ({strength = 0.55}) => (
  <AbsoluteFill style={{pointerEvents: 'none',
    background: `radial-gradient(ellipse 75% 60% at 50% 50%, transparent 55%, rgba(0,0,0,${strength}) 100%)`}} />
);

// Grilla de puntos (textura de "plano de trabajo" en el modo día).
export const DotGrid: React.FC<{color?: string; gap?: number; opacity?: number; offset?: number}> = ({
  color = '#663ADA', gap = 44, opacity = 0.16, offset = 0,
}) => (
  <AbsoluteFill style={{opacity, backgroundImage: `radial-gradient(${color} 1.6px, transparent 1.8px)`,
    backgroundSize: `${gap}px ${gap}px`, backgroundPosition: `0px ${offset}px`,
    WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 50%, #000 30%, transparent 85%)'}} />
);

export {Img};
