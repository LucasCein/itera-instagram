import React from 'react';
import {random, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {F} from '../campaign/theme';
import {ease as E, tw, Ease} from '../personajes/anim';

loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});

// Paleta editorial de Ítera: papel, tinta y los violetas de la marca.
export const K = {
  paper: '#F5F2EC',
  ink: '#14111C',
  violet: '#663ADA',
  deep: '#382078',
  lilac: '#C9B8FF',
  gray: '#77727F',
  white: '#FFFFFF',
};
export const SANS = F.sans;
export const SERIF = F.serif;
export const MONO = '"IBM Plex Mono", ui-monospace, monospace';

// Medición real de texto (las fuentes ya están cargadas cuando Remotion dibuja el cuadro).
let ctx: CanvasRenderingContext2D | null = null;
export const measure = (text: string, size: number, family: string, weight = 900, italic = false) => {
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  ctx!.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${family}`;
  return ctx!.measureText(text).width;
};
// Tamaño de fuente para que el texto ocupe exactamente "width" con el interletrado dado (em).
export const fit = (text: string, width: number, family: string, weight = 900, ls = -0.05, italic = false, max = 600) => {
  const w100 = measure(text, 100, family, weight, italic) + ls * 100 * text.length;
  return Math.min(max, (width / w100) * 100);
};

// Texto letra por letra con máscara. Cada letra entra desde abajo (up), arriba (down), derecha (right) o izquierda (left).
export type LettersProps = {
  text: string; t: number; at: number; size: number; family?: string; weight?: number; italic?: boolean; color?: string;
  ls?: number; stagger?: number; dur?: number; from?: 'up' | 'down' | 'right' | 'left'; e?: Ease; outAt?: number; outTo?: 'up' | 'down';
  style?: React.CSSProperties; mask?: boolean; letterStyle?: (i: number) => React.CSSProperties;
};
export const Letters: React.FC<LettersProps> = ({
  text, t, at, size, family = SANS, weight = 900, italic, color = K.ink, ls = -0.05, stagger = 0.03, dur = 0.5, from = 'up',
  e = E.out, outAt = 999, outTo = 'up', style, mask = true, letterStyle,
}) => {
  const chars = [...text];
  return (
    <div style={{display: 'flex', whiteSpace: 'pre', fontFamily: family, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal',
      fontSize: size, color, lineHeight: 1, ...style}}>
      {chars.map((ch, i) => {
        const a = at + i * stagger;
        const p = tw(t, a, a + dur, 0, 1, e);
        const q = tw(t, outAt + i * stagger * 0.6, outAt + i * stagger * 0.6 + dur * 0.7, 0, 1, E.in);
        const off = (1 - p) * 115;
        const tr = from === 'up' ? `translateY(${off}%)` : from === 'down' ? `translateY(${-off}%)` : from === 'right' ? `translateX(${off * 3}%)` : `translateX(${-off * 3}%)`;
        const tOut = `translateY(${(outTo === 'up' ? -1 : 1) * q * 118}%)`;
        return (
          <span key={i} style={{display: 'inline-block', overflow: mask ? 'hidden' : 'visible', padding: `${size * 0.16}px 0 ${size * 0.1}px`,
            margin: `${-size * 0.16}px ${(ls * size) / 2}px ${-size * 0.1}px`}}>
            <span style={{display: 'inline-block', transform: `${tr} ${tOut}`, ...(letterStyle ? letterStyle(i) : {})}}>{ch === ' ' ? '\u00A0' : ch}</span>
          </span>
        );
      })}
    </div>
  );
};

// Una palabra que se convierte en otra mezclando caracteres.
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&/0123456789';
export const scramble = (from: string, to: string, p: number, seed: string, frame: number) => {
  if (p <= 0) return from;
  if (p >= 1) return to;
  const n = Math.max(from.length, to.length);
  let out = '';
  for (let i = 0; i < n; i++) {
    const th = (i / n) * 0.55 + random(`${seed}-${i}`) * 0.3;
    if (p > th + 0.15) out += to[i] ?? '';
    else if (p > th) out += GLYPHS[Math.floor(random(`${seed}-${i}-${Math.floor(frame / 3)}`) * GLYPHS.length)];
    else out += from[i] ?? '';
  }
  return out;
};

// Retícula editorial: márgenes y columnas en líneas finas.
export const Grid: React.FC<{color: string; opacity?: number}> = ({color, opacity = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
    {[90, 235, 380, 525, 670, 815, 960].map((x) => <line key={x} x1={x} x2={x} y1={0} y2={1920} stroke={color} strokeWidth={1} />)}
    {[250, 1480].map((y) => <line key={y} x1={0} x2={1080} y1={y} y2={y} stroke={color} strokeWidth={1} />)}
  </svg>
);
