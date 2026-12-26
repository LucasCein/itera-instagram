// Portada de un Reel: un cuadro del propio video, un título corto y el logo. El estilo de letra cambia con cada video;
// lo fijo es el lugar del título y el logo, para que el perfil se vea variado pero de una sola marca.
// Instagram recorta la portada en el perfil (3:4) y en otros lugares (1:1): todo lo importante va entre y = 430 y y = 1490.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../brand';
import {ISO_A, ISO_B} from '../estudio/lib/CierreItera';

loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});
loadFont({family: 'EB Garamond', url: staticFile('fonts/ebgaramond-700-normal.woff2'), weight: '700'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});

const LETRAS = {
  sans: {fontFamily: '"DM Sans"', fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.98},
  serif: {fontFamily: '"Instrument Serif"', fontStyle: 'italic', fontWeight: 400, letterSpacing: '-0.02em', lineHeight: 0.98},
  anton: {fontFamily: 'Anton', fontWeight: 400, textTransform: 'uppercase', lineHeight: 1.08},
  tiza: {fontFamily: '"Permanent Marker"', fontWeight: 400, lineHeight: 1.02},
  libro: {fontFamily: '"EB Garamond"', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 0.95},
  mono: {fontFamily: '"IBM Plex Mono"', fontWeight: 700, letterSpacing: '-0.06em', lineHeight: 1.04},
} satisfies Record<string, React.CSSProperties>;

export type PortadaProps = {
  fondo: string;
  titulo: string[]; // renglones
  letra: keyof typeof LETRAS;
  size?: number;
  color?: string;
  sombra?: string; // color rgb del degradado que sostiene el título: «20,14,38»
  zoom?: number;
  x?: number; // corrimiento del cuadro, en px
  y?: number;
};

export const Portada: React.FC<PortadaProps> = ({fondo, titulo, letra, size = 150, color = '#fff', sombra = '20,14,38', zoom = 1, x = 0, y = 0}) => (
  <AbsoluteFill style={{background: `rgb(${sombra})`}}>
    <Img src={staticFile(fondo)} style={{position: 'absolute', width: 1080, height: 1920, objectFit: 'cover', transform: `translate(${x}px, ${y}px) scale(${zoom})`}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(${sombra},0) 40%, rgba(${sombra},0.86) 56%, rgba(${sombra},0.97) 66%, rgba(${sombra},1) 74%)`}} />
    <div style={{position: 'absolute', left: 84, right: 84, bottom: 430, display: 'flex', flexDirection: 'column', gap: 34, color}}>
      <div style={{...LETRAS[letra], fontSize: size}}>{titulo.map((r) => <div key={r} style={{whiteSpace: 'nowrap'}}>{r}</div>)}</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <svg viewBox="0 0 48 48" width={52} height={52} style={{overflow: 'visible'}}>
          <g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke={color} /><path d={ISO_B} stroke={color} opacity={0.72} /></g>
        </svg>
        <div style={{fontFamily: '"DM Sans"', fontWeight: 700, fontSize: 46, letterSpacing: -1.6}}>Ítera</div>
      </div>
    </div>
  </AbsoluteFill>
);
