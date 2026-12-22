// «A horario» — sistemas de turnos (25/12). La copy la dice el cartel de paletas dentro de la escena 3D
// (scripts/estudio/estacion.py); acá van grado, una sola línea de apoyo en el plano del reloj, cierre y audio.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CierreItera, E, SANS, SERIF, Secuencia, Velo, Vineta, tw} from '../lib';

export const EST_DUR = 516; // 21,5 s
const VOZ: [string, number][] = [['e1', 0.3], ['e2', 4.7], ['e3', 7.2], ['e4', 12.7], ['e5', 17.0]];
const CIERRE = 17.4;

const Linea: React.FC<{t: number; a: number; b: number; texto: string; serif?: boolean; size: number; top: number}> = ({t, a, b, texto, serif, size, top}) => {
  if (t < a - 0.05 || t > b + 0.25) return null;
  const s = tw(t, b, b + 0.2, 0, 1, E.in);
  // entra como paleta: gira sobre su eje horizontal y cae
  const k = tw(t, a, a + 0.32, 0, 1, E.out);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', perspective: 900, opacity: 1 - s}}>
      <div style={{display: 'inline-block', transform: `rotateX(${-88 * (1 - k)}deg)`, transformOrigin: '50% 0', opacity: Math.min(1, k * 3),
        fontFamily: serif ? SERIF : SANS, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : 750, fontSize: size, lineHeight: 1.02,
        letterSpacing: serif ? -1 : -size * 0.04, color: serif ? '#5A2FD0' : '#1B1530'}}>{texto}</div>
    </div>
  );
};

export const Estacion: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/estacion/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const cierre = tw(t, CIERRE, CIERRE + 0.6, 0, 1, E.io);
  const reloj = t >= 10.7 && t < 13;
  return (
    <AbsoluteFill style={{background: '#15121C'}}>
      <AbsoluteFill style={{filter: 'contrast(1.08) saturate(1.12)'}}><Secuencia dir={dir} f={f} /></AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(60% 40% at 30% 62%, rgba(255,190,120,0.16), rgba(255,190,120,0) 100%)', mixBlendMode: 'screen'}} />
      <Vineta fuerza={0.3} color="18,10,28" />
      {reloj && <Velo lado="abajo" fuerza={0.9} alto={36} color="255,241,222" />}
      <Linea t={t} a={10.85} b={12.8} texto="Y reciben" size={112} top={1400} />
      <Linea t={t} a={11.05} b={12.8} texto="el recordatorio." serif size={138} top={1512} />
      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(244,240,252,${0.97 * cierre}) 0%, rgba(244,240,252,${0.93 * cierre}) 24%, rgba(244,240,252,0) 40%)`}} />
          <CierreItera t={t} a={CIERRE + 0.2} servicio="Turnos y reservas online" top={1430} />
        </>
      )}
      {withAudio && <Audio src={staticFile('estudio/estacion/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/estacion/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
