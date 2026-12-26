// Piezas del feed (1080×1350): lo común es la marca y las medidas; el diseño de cada pieza se hace desde cero en piezas/.
// Una pieza = un archivo en src/feed/piezas/ que exporta `laminas` (una sola = imagen; varias = carrusel).
// Render: node scripts/feed/render.mjs <pieza> queue/AAAA-MM-DD
import React from 'react';
import {staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../brand';
import {ISO_A, ISO_B} from '../estudio/lib/CierreItera';

loadFont({family: 'EB Garamond', url: staticFile('fonts/ebgaramond-700-normal.woff2'), weight: '700'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});
loadFont({family: 'Anton', url: staticFile('fonts/anton.woff2'), weight: '400'});

export const W = 1080;
export const H = 1350;
export const M = 72; // margen: el perfil recorta a 3:4, nada importante a menos de 45 px de los costados
export const SANS = '"DM Sans"';
export const SERIF = '"Instrument Serif"';
export const LIBRO = '"EB Garamond"';
export const MONO = '"IBM Plex Mono"';

export type Lamina = React.FC;

/** Logo chico: siempre el original, en los dos violetas o en un solo color sobre fondos de color. */
export const Marca: React.FC<{color: string; uno?: boolean; size?: number; style?: React.CSSProperties}> = ({color, uno, size = 40, style}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: size * 0.28, fontFamily: SANS, fontWeight: 700, fontSize: size * 0.9, letterSpacing: -size * 0.034, color, ...style}}>
    <svg viewBox="0 0 48 48" width={size} height={size} style={{overflow: 'visible'}}>
      <g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke={uno ? color : '#663ADA'} /><path d={ISO_B} stroke={uno ? color : '#382078'} opacity={uno ? 0.68 : 1} /></g>
    </svg>
    Ítera
  </div>
);

/** Grano de impresión, para que los colores planos no parezcan de pantalla. */
export const Grano: React.FC<{o?: number}> = ({o = 0.12}) => (
  <div style={{position: 'absolute', inset: 0, opacity: o, mixBlendMode: 'multiply', pointerEvents: 'none',
    backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.4 -0.45'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"}} />
);
