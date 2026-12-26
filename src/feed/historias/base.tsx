// Historias (1080×1920). Zona segura: 250 px arriba (nombre de la cuenta) y 340 abajo (barra para responder).
// Dos registros que se alternan: diseñadas, y naturales (una foto y dos líneas, como hechas en el momento).
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Lamina, SANS} from '../base';

for (const [family, archivo] of [['Gochi Hand', 'gochihand'], ['Caveat', 'caveat'], ['Permanent Marker', 'permanentmarker'], ['Reenie Beanie', 'reeniebeanie']] as const) loadFont({family, url: staticFile(`fonts/${archivo}.woff2`)});
export type Historias = Record<string, Lamina>;
/** Historias en video, a 30 cuadros por segundo (Instagram acepta de 3 a 60 segundos). */
export type HistoriasVideo = Record<string, {cuadros: number; C: React.FC}>;
export const foto = (n: string) => staticFile(`estudio/feed/fotos/${n}.jpg`);

export const Fondo: React.FC<{src: string; pos?: string; escala?: number; origen?: string; filtro?: string; children?: React.ReactNode}> = ({src, pos = '50% 50%', escala = 1, origen = '50% 50%', filtro, children}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#111'}}>
    <Img src={src} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${escala})`, transformOrigin: origen, filter: filtro}} />
    {children}
  </AbsoluteFill>
);
/** Texto con fondo pegado a cada renglón, como el de la propia app. */
export const Renglon: React.FC<{children: React.ReactNode; fondo?: string; color?: string; size?: number; style?: React.CSSProperties}> = ({children, fondo = '#fff', color = '#141018', size = 58, style}) => (
  <div style={{position: 'absolute', fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.36, letterSpacing: -size * 0.025, color, ...style}}>
    <span style={{background: fondo, padding: `${size * 0.08}px ${size * 0.32}px ${size * 0.12}px`, borderRadius: size * 0.28, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>{children}</span>
  </div>
);
export const Caja: React.FC<{x: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: SANS, ...style}}>{children}</div>
);
