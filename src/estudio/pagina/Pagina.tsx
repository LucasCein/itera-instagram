// «Página dos» (3/1) — En criollo: la página dos de Google es el dorso de la hoja. La tipografía está impresa en los papeles
// de la escena (scripts/estudio/pagina.py). Acá: el título del principio, la aclaración, el pie del cierre y el audio.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {E, SANS, SERIF, Secuencia, Vineta, tw} from '../lib';
import Q from './tiempos.json';

export const PAGINA_DUR = Math.round(Q.dur * 24);
const HUESO = '#FFF6E6';

const Linea: React.FC<{t: number; a: number; b: number; texto: string; size: number; top: number; serif?: boolean; color?: string}> = ({t, a, b, texto, size, top, serif, color = HUESO}) => {
  if (t < a || t >= b) return null;
  const k = a <= 0 ? 1 : tw(t, a, a + 0.32, 0, 1, E.out);
  const s = tw(t, b - 0.2, b, 0, 1, E.io);
  return (
    <div style={{position: 'absolute', left: 76, right: 40, top, overflow: 'hidden', paddingBottom: size * 0.2}}>
      <div style={{transform: `translateY(${(1 - k) * 115 - s * 125}%)`, fontFamily: serif ? SERIF : SANS, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : 780, fontSize: size, lineHeight: 1.04,
        letterSpacing: serif ? -1 : -size * 0.045, color, whiteSpace: 'nowrap', textShadow: '0 3px 30px rgba(25,12,4,.55)'}}>{texto}</div>
    </div>
  );
};
const Sombra: React.FC<{k: number}> = ({k}) => <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(24,13,8,${0.9 * k}) 0%, rgba(24,13,8,${0.72 * k}) 20%, rgba(24,13,8,0) 36%)`}} />;

export const Pagina: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/pagina/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const c = Q.p1 - 0.3; // corte a la prueba
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Secuencia dir={dir} f={f} />
      <Vineta fuerza={0.26} color="30,14,6" />
      <Sombra k={Math.max(1 - tw(t, Q.luz - 0.1, Q.luz + 0.2), 0)} />
      <Linea t={t} a={-1} b={Q.luz - 0.05} texto="¿Ves tu nombre" size={134} top={196} />
      <Linea t={t} a={-1} b={Q.luz - 0.05} texto="en esta hoja?" size={162} top={330} serif color="#FFD08A" />
      <Sombra k={tw(t, Q.espia, Q.espia + 0.3) * (t < c ? 1 : 0)} />
      <Linea t={t} a={Q.espia + 0.05} b={c} texto="La página dos" size={138} top={196} />
      <Linea t={t} a={Q.espia + 0.2} b={c} texto="es el otro lado." size={158} top={332} serif color="#FFD08A" />
      {withAudio && Object.entries(Q.voz).map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/pagina/${id}.wav`)} /></Sequence>
      ))}
      {withAudio && <Audio src={staticFile('estudio/pagina/sonido.wav')} volume={0.8} />}
    </AbsoluteFill>
  );
};
