// «La misma palabra» — primera impresión de una web (27/12). La palabra física está en la escena 3D
// (scripts/estudio/palabra.py); acá van las frases, la ficha de materiales de cada mundo, el cierre y el audio.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CierreItera, E, MONO, SANS, SERIF, Secuencia, Velo, Vineta, tw} from '../lib';

export const PAL_DUR = 480; // 20 s
const VOZ: [string, number][] = [['p1', 0.3], ['p2', 1.7], ['p3', 5.0], ['p4', 9.6], ['p5', 15.4]];
const CIERRE = 16.4;
const TINTA = '#1E1426';
const HUESO = '#FBF4E8';

/** Línea alineada a la izquierda que sube desde una regla invisible, como una columna de revista. */
const Linea: React.FC<{t: number; a: number; b: number; texto: string; size: number; top: number; color: string; serif?: boolean}> = ({t, a, b, texto, size, top, color, serif}) => {
  if (t < a - 0.02 || t >= b) return null;
  const k = tw(t, a, a + 0.38, 0, 1, E.out);
  return (
    <div style={{position: 'absolute', left: 76, right: 60, top, overflow: 'hidden', padding: '0 0 0.16em', height: size * 1.26}}>
      <div style={{transform: `translateY(${(1 - k) * 112}%)`, fontFamily: serif ? SERIF : SANS, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : 750,
        fontSize: size, lineHeight: 1.08, letterSpacing: serif ? -1 : -size * 0.045, color, whiteSpace: 'nowrap'}}>{texto}</div>
    </div>
  );
};

/** Ficha técnica, como la de una obra: de qué está hecha la palabra. */
const Ficha: React.FC<{t: number; a: number; b: number; texto: string; color: string}> = ({t, a, b, texto, color}) => {
  if (t < a || t >= b) return null;
  const k = tw(t, a, a + 0.3, 0, 1, E.out);
  return (
    <div style={{position: 'absolute', left: 80, top: 1590, color, opacity: k, fontFamily: MONO, fontSize: 32, lineHeight: 1.45}}>
      <div style={{width: 64 * k, height: 4, background: color, marginBottom: 20}} />
      <div>«Confianza»</div>
      <div>{texto}</div>
    </div>
  );
};

export const Palabra: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/palabra/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const cierre = tw(t, CIERRE, CIERRE + 0.6, 0, 1, E.io);
  return (
    <AbsoluteFill style={{background: '#15121C'}}>
      <Secuencia dir={dir} f={f} />
      <Vineta fuerza={0.22} color="20,12,20" />
      {t >= 6.75 && t < 9.45 && <Velo lado="abajo" fuerza={0.92} alto={42} color="30,16,10" />}
      {t >= 11.75 && t < 15.1 && <Velo lado="arriba" fuerza={0.9} alto={40} color="244,234,218" />}

      <Linea t={t} a={1.7} b={3.35} texto="¿Le creés?" size={176} top={236} color={HUESO} />
      <Ficha t={t} a={1.45} b={3.35} texto="Cartón mojado y cinta" color={HUESO} />
      <Linea t={t} a={3.42} b={5.05} texto="¿Y a esta?" size={176} top={236} color={HUESO} />
      <Ficha t={t} a={3.5} b={5.05} texto="Chapa y óxido" color={HUESO} />
      <Linea t={t} a={5.1} b={6.75} texto="Es la misma" size={150} top={190} color={TINTA} />
      <Linea t={t} a={5.4} b={6.75} texto="palabra." size={184} top={330} color={TINTA} serif />
      <Ficha t={t} a={5.2} b={6.75} texto="Plástico y aire" color={TINTA} />
      <Linea t={t} a={6.85} b={9.45} texto="Lo que cambia" size={122} top={1400} color={HUESO} />
      <Linea t={t} a={7.45} b={9.45} texto="es cómo está hecha." size={132} top={1530} color="#FFD79A" serif />
      <Linea t={t} a={9.6} b={11.75} texto="Con tu página web" size={108} top={196} color={TINTA} />
      <Linea t={t} a={10.6} b={11.75} texto="pasa igual." size={166} top={306} color="#5A2FD0" serif />
      <Linea t={t} a={11.8} b={15.1} texto="Antes de leerte," size={122} top={196} color={TINTA} />
      <Linea t={t} a={12.75} b={15.1} texto="ya se hicieron" size={148} top={322} color="#5A2FD0" serif />
      <Linea t={t} a={13.3} b={15.1} texto="una idea de vos." size={148} top={466} color="#5A2FD0" serif />
      <Linea t={t} a={15.4} b={99} texto="Que sea" size={122} top={150} color={TINTA} />
      <Linea t={t} a={15.7} b={99} texto="la correcta." size={168} top={258} color="#5A2FD0" serif />

      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(244,240,252,${0.97 * cierre}) 0%, rgba(244,240,252,${0.93 * cierre}) 22%, rgba(244,240,252,0) 36%)`}} />
          <CierreItera t={t} a={CIERRE + 0.2} servicio="Páginas web a medida" top={1430} />
        </>
      )}
      {withAudio && <Audio src={staticFile('estudio/palabra/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/palabra/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
