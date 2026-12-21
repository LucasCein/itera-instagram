import React from 'react';
import {staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, tw} from './tiempo';

loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});

export const SANS = '"DM Sans", Arial, sans-serif';
export const SERIF = '"Instrument Serif", Georgia, serif';
export const MONO = '"IBM Plex Mono", monospace';

// Pares tipográficos de la v2: titular DM Sans 700-800 con tracking negativo + remate Instrument Serif itálica.
export const titular = (size = 104, color = '#fff'): React.CSSProperties => ({fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: -size * 0.04, color, lineHeight: 1});
export const remate = (size = 120, color = '#C9B3FF'): React.CSSProperties => ({fontFamily: SERIF, fontStyle: 'italic', fontSize: size, color, lineHeight: 1.02});

/** Palabras que suben desde una máscara, una por una, y salen hacia arriba en `b`. */
export const Rise: React.FC<{t: number; a: number; b?: number; words: string[]; style: React.CSSProperties; stagger?: number; align?: 'left' | 'center'}> = ({
  t, a, b = 999, words, style, stagger = 0.07, align = 'left',
}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: Number(style.fontSize ?? 96) * 0.26}}>
    {words.map((w, i) => (
      <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em'}}>
        <span style={{display: 'inline-block', ...style,
          transform: `translateY(${tw(t, a + i * stagger, a + i * stagger + 0.6, 135, 0) + tw(t, b + i * 0.03, b + i * 0.03 + 0.35, 0, -110, E.in)}%)`}}>{w}</span>
      </span>
    ))}
  </div>
);

/** Etiqueta mono de paso/contexto («01 · ELEGÍS», «20:58 · CIERRE DEL LOCAL»). */
export const Etiqueta: React.FC<{t: number; a: number; b: number; texto: string; x?: number; y?: number; color?: string}> = ({t, a, b, texto, x = 84, y = 196, color = '#fff'}) =>
  t > a - 0.1 && t < b + 0.3 ? (
    <div style={{position: 'absolute', left: x, top: y, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color,
      opacity: tw(t, a, a + 0.25) * (1 - tw(t, b, b + 0.2)), transform: `translateX(${tw(t, a, a + 0.4, -20, 0)}px)`}}>{texto}</div>
  ) : null;

/** Subrayado a mano que se dibuja bajo una palabra. */
export const Subrayado: React.FC<{t: number; a: number; ancho?: number; color?: string}> = ({t, a, ancho = 640, color = '#5A2FD6'}) => (
  <svg width={ancho} height="40" viewBox={`0 0 ${ancho} 40`} style={{position: 'absolute', left: '50%', marginLeft: -ancho / 2, bottom: -18}}>
    <path d={`M10 28 C ${ancho * 0.25} 6, ${ancho * 0.66} 6, ${ancho - 10} 22`} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" pathLength={1}
      strokeDasharray="1 1" strokeDashoffset={1 - tw(t, a, a + 0.6, 0, 1, E.io)} />
  </svg>
);
