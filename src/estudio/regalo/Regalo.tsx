import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../brand';
import {CierreItera, E, MONO, SANS, SERIF, Secuencia, Velo, Vineta, tw} from '../lib';

// «Regalate tiempo» — sistemas a medida, Nochebuena. Capa de edición sobre las maquetas de Blender (scripts/estudio/regalo.py).
// Tipografía propia: etiquetas de regalo que cuelgan de un hilo y se hamacan (los tres deseos) + frases centradas en serif.
// Voz: locucion/regalo (r1–r5). Sonido: scripts/estudio/regalo_sound.py.

export const REG_FPS = 24;
export const REG_DUR = 504; // 21 s
const VOZ: [string, number][] = [['r1', 0.4], ['r2', 3.1], ['r3', 8.7], ['r4', 11.5], ['r5', 16.7]];
const CIERRE = 16.4;
const CREMA = '#FFF6E6';
const TINTA = '#2A1840';

/** Etiqueta de regalo colgada: cae, se hamaca con amortiguación y se va hacia arriba. */
const Tarjeta: React.FC<{t: number; a: number; b: number; n: string; lineas: string[]; lado: 'izq' | 'der'}> = ({t, a, b, n, lineas, lado}) => {
  if (t < a - 0.05 || t > b + 0.3) return null;
  const u = Math.max(0, t - a);
  const y = -760 * (1 - tw(t, a, a + 0.5, 0, 1, E.out)) - 900 * tw(t, b, b + 0.28, 0, 1, E.in);
  const ang = (lado === 'izq' ? -1 : 1) * (3 + 11 * Math.exp(-u * 2.1) * Math.cos(u * 6.2));
  return (
    <div style={{position: 'absolute', top: -60, [lado === 'izq' ? 'left' : 'right']: 84, transformOrigin: '50% 0', transform: `translateY(${y}px) rotate(${ang}deg)`}}>
      <div style={{width: 4, height: 262, background: '#E2B65A', margin: '0 auto'}} />
      <div style={{position: 'relative', background: CREMA, color: TINTA, padding: '74px 52px 40px', marginTop: -34, minWidth: 480, textAlign: 'center',
        clipPath: 'polygon(16% 0, 84% 0, 100% 15%, 100% 100%, 0 100%, 0 15%)'}}>
        <div style={{position: 'absolute', top: 20, left: '50%', width: 30, height: 30, marginLeft: -15, borderRadius: 30, background: '#1B2B24', boxShadow: '0 0 0 7px #E2B65A'}} />
        <div style={{fontFamily: MONO, fontSize: 25, letterSpacing: 3, color: '#663ADA'}}>{n}</div>
        {lineas.map((l) => <div key={l} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 104, lineHeight: 0.98, letterSpacing: -1}}>{l}</div>)}
      </div>
    </div>
  );
};

/** Frase centrada: cada palabra asoma y se asienta como sacada de una caja. */
const Frase: React.FC<{t: number; a: number; b: number; texto: string; serif?: boolean; size: number; top: number; color?: string}> = ({t, a, b, texto, serif, size, top, color = CREMA}) => {
  if (t < a - 0.05 || t > b + 0.3) return null;
  const s = tw(t, b, b + 0.25, 0, 1, E.in);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: size * 0.24, opacity: 1 - s,
      transform: `translateY(${-24 * s}px)`, fontFamily: serif ? SERIF : SANS, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : 750, fontSize: size,
      letterSpacing: serif ? -1 : -size * 0.04, lineHeight: 1.04, color, textShadow: '0 4px 26px rgba(10,6,16,0.55)'}}>
      {texto.split(' ').map((w, i) => {
        const k = tw(t, a + i * 0.08, a + i * 0.08 + 0.45, 0, 1, E.out);
        return <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 60}px) rotate(${(1 - k) * (i % 2 ? 7 : -7)}deg)`}}>{w}</span>;
      })}
    </div>
  );
};

export const Regalo: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/regalo/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const cierre = tw(t, CIERRE, CIERRE + 0.6, 0, 1, E.io);
  return (
    <AbsoluteFill style={{background: '#140E16'}}>
      <Secuencia dir={dir} f={f} />
      <Velo lado="arriba" fuerza={0.5} alto={32} color="12,20,16" />
      {/* apaga las lamparitas justo detrás de las frases */}
      <AbsoluteFill style={{background: 'radial-gradient(62% 13% at 50% 20.5%, rgba(12,18,15,0.82) 0%, rgba(12,18,15,0.7) 55%, rgba(12,18,15,0) 100%)', opacity: t < 3 ? 1 - tw(t, 2.65, 2.95, 0, 1, E.io) : tw(t, 11.2, 11.7, 0, 1, E.io)}} />
      {t >= 11.3 && t < CIERRE && <Velo lado="arriba" fuerza={0.72} alto={44} color="12,18,16" />}
      <Vineta fuerza={0.3} color="12,8,16" />

      <Frase t={t} a={0.45} b={2.65} texto="Este año, todos" size={112} top={270} />
      <Frase t={t} a={1.45} b={2.7} texto="piden lo mismo." serif size={136} top={392} color="#FFD79A" />
      <Tarjeta t={t} a={3.0} b={4.2} n="DESEO 1" lineas={['Una tarde', 'libre']} lado="izq" />
      <Tarjeta t={t} a={4.55} b={6.25} n="DESEO 2" lineas={['Una cena', 'sin el celular']} lado="der" />
      <Tarjeta t={t} a={6.6} b={8.2} n="DESEO 3" lineas={['Un domingo', 'entero']} lado="izq" />
      <Frase t={t} a={8.7} b={9.85} texto="Eso no se compra." size={104} top={270} />
      <Frase t={t} a={9.98} b={11.1} texto="Pero se puede" size={104} top={250} />
      <Frase t={t} a={10.25} b={11.1} texto="construir." serif size={160} top={356} color="#D3C0FF" />
      <Frase t={t} a={11.5} b={14.5} texto="Un sistema a medida" size={92} top={250} />
      <Frase t={t} a={13.25} b={14.5} texto="trabaja por vos." serif size={132} top={352} color="#D3C0FF" />
      <Frase t={t} a={14.62} b={CIERRE - 0.12} texto="Y te devuelve" size={104} top={250} />
      <Frase t={t} a={15.22} b={CIERRE - 0.1} texto="el tiempo." serif size={160} top={356} color="#FFD79A" />
      <Frase t={t} a={16.6} b={99} texto="Regalate tiempo." serif size={150} top={262} color="#FFD79A" />
      <Frase t={t} a={17.9} b={99} texto="Felices fiestas" size={58} top={436} />

      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(244,240,252,${0.97 * cierre}) 0%, rgba(244,240,252,${0.93 * cierre}) 24%, rgba(244,240,252,0) 38%)`}} />
          <CierreItera t={t} a={CIERRE + 0.3} servicio="Sistemas a medida" top={1430} />
        </>
      )}
      {withAudio && <Audio src={staticFile('estudio/regalo/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/regalo/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
