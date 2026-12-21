import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';

/** Fondo = secuencia renderizada en Blender (public/<dir>/NNNN.png). `fondo` fija un cuadro (style frames). */
export const Secuencia: React.FC<{dir: string; f: number; fondo?: number; brillo?: number}> = ({dir, f, fondo, brillo = 1}) => (
  <Img src={staticFile(`${dir}/${String(fondo ?? f).padStart(4, '0')}.png`)} style={{width: 1080, height: 1920, filter: `brightness(${brillo})`}} />
);

/** Grano fino: unifica 3D, fotografía e interfaz en una sola «película». */
export const Grano: React.FC<{opacidad?: number}> = ({opacidad = 0.05}) => (
  <AbsoluteFill style={{opacity: opacidad, mixBlendMode: 'overlay', backgroundImage: 'repeating-radial-gradient(circle at 17% 32%, #fff 0, #000 1px, #fff 2px)'}} />
);

/** Viñeta cinematográfica. */
export const Vineta: React.FC<{fuerza?: number; color?: string}> = ({fuerza = 0.45, color = '8,5,18'}) => (
  <AbsoluteFill style={{background: `radial-gradient(130% 90% at 50% 45%, transparent 55%, rgba(${color},${fuerza}) 100%)`}} />
);

/** Velo de legibilidad detrás del texto (arriba o abajo). Nunca poner texto sobre imagen sin velo. */
export const Velo: React.FC<{lado: 'arriba' | 'abajo'; fuerza?: number; alto?: number; color?: string; opacidad?: number}> = ({lado, fuerza = 0.9, alto = 34, color = '10,6,22', opacidad = 1}) => (
  <AbsoluteFill style={{opacity: opacidad, background: `linear-gradient(${lado === 'abajo' ? 'to top' : 'to bottom'}, rgba(${color},${fuerza}) 0%, rgba(${color},${fuerza * 0.8}) ${alto * 0.5}%, rgba(${color},0) ${alto}%)`}} />
);
