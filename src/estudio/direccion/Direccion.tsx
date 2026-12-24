// «La dirección y el terreno» (8/1) — En criollo. Barrio de papel a 12 cuadros por segundo; escena: scripts/estudio/direccion.py.
// Acá van la luz final, tres frases de letras recortadas y el sonido. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {Vineta} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Anton', url: staticFile('fonts/anton.woff2'), weight: '400'});
export const DIRECCION_DUR = Math.round(Q.dur * 24);

/** Letras de cartulina, pegadas de a una: mismas que las del título del set. */
const Recorte: React.FC<{t: number; a: number; b: number; texto: string; y: number; size: number; color?: string; vel?: number}> = ({t, a, b, texto, y, size, color = '#FFFDF4', vel = 24}) => {
  if (t < a || t >= b) return null;
  const n = Math.floor((t - a) * vel) + 1;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', fontFamily: 'Anton', fontSize: size, lineHeight: 1.15, color, filter: 'drop-shadow(-10px 22px 12px rgba(20,40,60,.34))'}}>
      {texto.split('').map((c, i) => {
        const u = Math.max(0, 1 - (n - i) / 3);
        return <span key={i} style={{whiteSpace: 'pre', visibility: i < n ? 'visible' : 'hidden', transform: `translateY(${(random(texto + i) - 0.5) * 12 - 40 * u}px) rotate(${(random(i + texto) - 0.5) * 5 + (random(texto + i + Math.floor(t * 6)) - 0.5) * 0.9}deg)`, textShadow: [1, 2, 3, 4, 5, 6, 7, 8].map((k) => `${-k * 0.4}px ${k}px 0 #4A27A8`).join(', ')}}>{c}</span>;
      })}
    </div>
  );
};

export const Direccion: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/direccion/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f12 = Math.min(Math.round(Q.dur * 12) - 1, fondo ?? Math.floor(frame / 2));
  const t = f12 / 12;
  return (
    <AbsoluteFill style={{background: '#8FD0EA'}}>
      <Img src={staticFile(`${dir}/${String(f12).padStart(4, '0')}.png`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(1.13) contrast(1.1) saturate(1.12)'}} />
      <AbsoluteFill style={{mixBlendMode: 'soft-light', background: 'radial-gradient(90% 60% at 12% 8%, rgba(255,232,170,.6), rgba(255,232,170,0) 100%)'}} />
      <Vineta fuerza={0.14} color="40,30,60" />
      <Recorte t={t} a={Q.renueva + 0.15} b={Q.renueva + 2.15} texto="NO ES PARA SIEMPRE" y={190} size={128} />
      <Recorte t={t} a={Q.renueva + 2.2} b={Q.cae} texto="SE RENUEVA" y={180} size={190} color="#FFD34D" />
      <Recorte t={t} a={Q.cae + 0.08} b={Q.otro - 0.25} texto="SI TE OLVIDÁS…" y={190} size={160} vel={36} />
      <Recorte t={t} a={Q.otro + 0.4} b={Q.ficha} texto="LA PUEDE" y={170} size={170} />
      <Recorte t={t} a={Q.otro + 0.7} b={Q.ficha} texto="USAR OTRO" y={365} size={170} color="#FFD34D" />
      {withAudio && <Audio src={staticFile('estudio/direccion/sonido.wav')} volume={0.8} />}
      {withAudio && Object.entries(Q.voz).map(([id, s]) => <Sequence key={id} from={Math.round(s * fps)}><Audio src={staticFile(`locucion/direccion/${id}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};
