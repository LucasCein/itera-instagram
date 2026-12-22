import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../brand';
import {CierreItera, E, MONO, SERIF, SANS, Secuencia, Velo, Vineta, tw} from '../lib';

// «Hecha a mano» — desarrollo web a medida. Capa de edición sobre el taller de Blender (scripts/estudio/imprenta.py).
// Tipografía propia de este video: palabras que se «imprimen» (golpe de prensa: escala, desenfoque y tinta que asienta),
// arriba del cuadro y en crema, con un ticket de trabajo de imprenta abajo. Transición: pasada de tinta violeta.
// Cuadros: public/estudio/imprenta/frames · style frames con `fondo` + dir. Voz: locucion/imprenta (i1–i4).

export const IMP_FPS = 24;
export const IMP_DUR = 480; // 20 s
const VOZ: [string, number][] = [['i1', 0.5], ['i2', 3.9], ['i3', 9.3], ['i4', 14.4]];
const CIERRE = 16.2;
const CREMA = '#FBF3E4';
const TINTA = '#6A45E0';

type P = {withAudio?: boolean; fondo?: number; dir?: string};

/** Palabras que se imprimen de a una: bajan como la platina, asientan con un leve rebote y quedan con «ganancia» de tinta. */
const Impreso: React.FC<{t: number; a: number; b: number; lineas: [string, 'sans' | 'serif'][]; size?: number; top?: number}> = ({t, a, b, lineas, size = 112, top = 250}) => {
  if (t < a - 0.05 || t > b + 0.4) return null;
  let n = 0;
  const salida = tw(t, b, b + 0.3, 0, 1, E.in);
  return (
    <div style={{position: 'absolute', left: 84, right: 84, top, opacity: 1 - salida, transform: `translateY(${-30 * salida}px)`}}>
      {lineas.map(([texto, tipo], li) => (
        <div key={li} style={{display: 'flex', flexWrap: 'wrap', columnGap: size * 0.24}}>
          {texto.split(' ').map((w, i) => {
            const s = a + (n++) * 0.09;
            const k = tw(t, s, s + 0.22, 0, 1, E.out);
            const sello = tw(t, s, s + 0.12, 1.16, 1, E.in) + tw(t, s + 0.12, s + 0.3, 0, 0.0, E.out);
            const base: React.CSSProperties = tipo === 'serif'
              ? {fontFamily: SERIF, fontStyle: 'italic', fontSize: size * 1.12, lineHeight: 1.04, color: '#D9C8FF'}
              : {fontFamily: SANS, fontWeight: 750, fontSize: size, letterSpacing: -size * 0.04, lineHeight: 1.02, color: CREMA};
            return (
              <span key={i} style={{...base, display: 'inline-block', opacity: k, transform: `scale(${sello})`, transformOrigin: '50% 60%',
                filter: `blur(${(1 - k) * 6}px)`, textShadow: `0 ${3 + (1 - k) * 18}px ${16 + (1 - k) * 30}px rgba(20,10,30,${0.45})`}}>{w}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Ticket de trabajo de imprenta: número de paso + nombre, abajo a la izquierda. */
const Ticket: React.FC<{t: number; a: number; b: number; n: string; texto: string}> = ({t, a, b, n, texto}) =>
  t > a - 0.1 && t < b + 0.3 ? (
    <div style={{position: 'absolute', left: 84, bottom: 250, display: 'flex', alignItems: 'center', gap: 18, fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: CREMA,
      opacity: tw(t, a, a + 0.25) * (1 - tw(t, b, b + 0.2)), transform: `translateY(${tw(t, a, a + 0.35, 16, 0)}px)`}}>
      <span style={{border: `2px solid ${CREMA}`, borderRadius: 6, padding: '6px 12px'}}>N.º {n}</span>
      <span>{texto}</span>
    </div>
  ) : null;

/** Pasada de tinta: un rodillo violeta cruza el cuadro en el corte (en vez de destello). */
const PasadaTinta: React.FC<{t: number; a: number; dur?: number}> = ({t, a, dur = 0.42}) => {
  const k = (t - (a - dur / 2)) / dur;
  if (k <= 0 || k >= 1) return null;
  const x = E.io(k) * 2400 - 1200;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: -200, bottom: -200, left: x - 300, width: 900, transform: 'skewX(-8deg)',
        background: `linear-gradient(90deg, rgba(74,37,196,0) 0%, ${TINTA} 18%, #4A25C4 50%, ${TINTA} 82%, rgba(74,37,196,0) 100%)`}} />
    </AbsoluteFill>
  );
};

export const Imprenta: React.FC<P> = ({withAudio = true, fondo, dir = 'estudio/imprenta/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const cierre = tw(t, CIERRE - 0.1, CIERRE + 0.5, 0, 1, E.io);
  // Los planos con papel claro ya vienen expuestos; el resto se levanta un poco.
  const componedor = t >= 3.7 && t < 6.3;
  const luz = componedor ? 0.95 : t >= 9.3 && t < 11.6 ? 1.04 : t >= 11.6 && t < 14.4 ? 1.08 : 1.16;
  return (
    <AbsoluteFill style={{background: '#120C08'}}>
      <AbsoluteFill style={{filter: `brightness(${luz}) contrast(1.03)`}}><Secuencia dir={dir} f={f} /></AbsoluteFill>
      <Velo lado="arriba" fuerza={componedor ? 0.82 : 0.6} alto={componedor ? 36 : 32} color="24,12,6" />
      <Velo lado="abajo" fuerza={componedor ? 0.7 : 0.45} alto={componedor ? 26 : 22} color="24,12,6" />
      <Vineta fuerza={0.22} color="24,12,6" />

      {/* 1 · caja de tipos */}
      <Impreso t={t} a={0.55} b={3.45} lineas={[['Las mejores cosas', 'sans'], ['no salen de una', 'serif'], ['plantilla.', 'serif']]} size={96} />
      <Ticket t={t} a={0.4} b={3.5} n="01" texto="CAJA DE TIPOS" />
      {/* 2 · componedor */}
      <Impreso t={t} a={3.95} b={6.0} lineas={[['Se eligen', 'sans'], ['letra por letra.', 'serif']]} />
      <Ticket t={t} a={3.85} b={6.15} n="02" texto="COMPOSICIÓN" />
      {/* 3 · rodillo */}
      <Impreso t={t} a={6.55} b={7.6} lineas={[['Se entintan.', 'sans']]} />
      <Ticket t={t} a={6.45} b={7.6} n="03" texto="ENTINTADO" />
      {/* 4 · prensa */}
      <Impreso t={t} a={8.0} b={8.98} lineas={[['Se prueban.', 'sans']]} />
      <Ticket t={t} a={7.95} b={9.1} n="04" texto="PRUEBA DE IMPRENTA" />
      {/* 5 · el pliego: es una web */}
      <Impreso t={t} a={9.35} b={11.25} lineas={[['Así hacemos', 'sans'], ['tu web.', 'serif']]} size={118} />
      <Ticket t={t} a={9.5} b={11.4} n="05" texto="BRASA · INICIO" />
      {/* 6 · la web viva */}
      <Impreso t={t} a={11.6} b={14.15} lineas={[['A medida.', 'sans'], ['Pensada para tu marca.', 'serif']]} size={90} />
      <Ticket t={t} a={11.7} b={14.2} n="06" texto="EN VIVO · BRASA (DEMO)" />
      {/* 7 · taller */}
      <Impreso t={t} a={14.45} b={99} lineas={[['Que se note', 'sans'], ['que es tuya.', 'serif']]} size={118} />

      {[6.3, 7.8].map((c) => <PasadaTinta key={c} t={t} a={c} />)}
      {[3.7, 9.3, 11.6, 14.4].map((c) => {
        const fl = Math.max(0, 1 - Math.abs(t - c) / 0.12);
        return fl > 0 ? <AbsoluteFill key={c} style={{background: '#FFF1DC', opacity: fl * 0.3, mixBlendMode: 'screen'}} /> : null;
      })}
      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(244,240,252,${0.97 * cierre}) 0%, rgba(244,240,252,${0.9 * cierre}) 30%, rgba(244,240,252,0) 52%)`}} />
          <CierreItera t={t} a={CIERRE + 0.1} servicio="Desarrollo web a medida" top={1390} />
        </>
      )}
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay',
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 8}'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")`}} />
      {withAudio && <Audio src={staticFile('estudio/imprenta/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/imprenta/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
