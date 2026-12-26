// «La dirección y el terreno» (8/1) — En criollo. Barrio de papel a 12 cuadros por segundo; escena: scripts/estudio/direccion.py.
// Acá van la luz final, tres frases de letras recortadas y el sonido. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {Vineta} from '../lib';
import Q from './tiempos.json';
import Q2 from './tiempos2.json';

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
      <Recorte t={t} a={Q.renueva + 0.15} b={Q.renueva + 2.35} texto="NO ES PARA SIEMPRE" y={190} size={116} />
      <Recorte t={t} a={Q.renueva + 2.4} b={Q.cae} texto="SE RENUEVA" y={180} size={190} color="#FFD34D" />
      <Recorte t={t} a={Q.cae + 0.08} b={Q.otro - 0.25} texto="SI TE OLVIDÁS…" y={190} size={160} vel={36} />
      <Recorte t={t} a={Q.otro + 0.4} b={Q.ficha} texto="LA PUEDE" y={170} size={170} />
      <Recorte t={t} a={Q.otro + 0.7} b={Q.ficha} texto="USAR OTRO" y={365} size={170} color="#FFD34D" />
      {withAudio && <Audio src={staticFile('estudio/direccion/sonido.wav')} volume={0.8} />}
      {withAudio && Object.entries(Q.voz).map(([id, s]) => <Sequence key={id} from={Math.round(s * fps)}><Audio src={staticFile(`locucion/direccion/${id}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};

/** Letras recortadas sobre una tira de cartulina violeta: se leen igual sobre el cielo y sobre la casa amarilla. */
const Tira: React.FC<{t: number; a: number; b: number; texto: string; y: number; size: number; color?: string; giro?: number}> = ({t, a, b, texto, y, size, color = '#FFFDF4', giro = -1.6}) => {
  if (t < a || t >= b) return null;
  const k = Math.min(1, (Math.floor((t - a) * 12) + 1) / 3);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `translateY(${-60 * (1 - k)}px) rotate(${giro + 4 * (1 - k)}deg)`, filter: 'drop-shadow(-10px 20px 12px rgba(20,30,60,.36))'}}>
      <span style={{fontFamily: 'Anton', fontSize: size, lineHeight: 1, color, background: '#4A27A8', padding: '26px 44px 30px', clipPath: 'polygon(0 4%, 100% 0, 99% 96%, 1% 100%)', whiteSpace: 'nowrap'}}>{texto}</span>
    </div>
  );
};

export const DIRECCION2_DUR = Math.round(Q2.dur * 24);
const fin = (i: number) => (i + 1 < Q2.tramos.length ? Q2.tramos[i + 1][0] : Q2.dur);

/** Versión del 26/12: mismo set, contado desde el problema («puede no ser tuya») y sin la parte del hosting. */
export const Direccion2: React.FC<{audio?: boolean}> = ({audio}) => {
  const frame = useCurrentFrame();
  const t = Math.floor(frame / 2) / 12;
  const i = Q2.tramos.reduce((k, x, j) => (t + 1e-6 >= x[0] ? j : k), 0);
  const [sale, src, vel] = Q2.tramos[i];
  const n = Math.min(305, Math.floor((src + (t - sale) * vel) * 12 + 1e-6));
  const u = (t - sale) / (fin(i) - sale);
  const cerca = i === 3 ? 1 + 0.16 * u : i === 0 ? 1.06 : 1;                 // solo el cartel se acerca: ahí está la pregunta
  return (
    <AbsoluteFill style={{background: '#8FD0EA'}}>
      <Img src={staticFile(`estudio/direccion/frames/${String(n).padStart(4, '0')}.png`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${cerca})`, transformOrigin: '50% 45%', filter: 'brightness(1.13) contrast(1.1) saturate(1.12)'}} />
      <AbsoluteFill style={{mixBlendMode: 'soft-light', background: 'radial-gradient(90% 60% at 12% 8%, rgba(255,232,170,.6), rgba(255,232,170,0) 100%)'}} />
      <Vineta fuerza={0.14} color="40,30,60" />
      <Tira t={t} a={0} b={3.25} texto="¿TU WEB" y={190} size={200} />
      <Tira t={t} a={0} b={3.25} texto="ES TUYA?" y={425} size={200} color="#FFD34D" giro={1.2} />
      <Tira t={t} a={12.3} b={13.8} texto="¿A NOMBRE" y={190} size={180} />
      <Tira t={t} a={12.6} b={13.8} texto="DE QUIÉN?" y={400} size={180} color="#FFD34D" giro={1.2} />
      <Tira t={t} a={13.85} b={15.4} texto="¿DEL QUE" y={190} size={180} />
      <Tira t={t} a={14.1} b={15.4} texto="TE LA HIZO?" y={400} size={180} color="#FFD34D" giro={1.2} />
      <Tira t={t} a={15.5} b={18.45} texto="¿VENCIÓ?" y={200} size={210} color="#FFD34D" />
      {audio && Object.entries(Q2.voz).map(([id, s]) => <Sequence key={id} from={Math.round(s * 24)}><Audio src={staticFile(`locucion/direccion2/${id}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};
