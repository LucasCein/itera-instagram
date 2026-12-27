// «Lo sabe Raúl» (13/1): dos ferreterías, un tornillo y dos relojes. Escena: scripts/estudio/raul.py. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, Secuencia, Vineta, tw} from '../lib';
import Q from './tiempos.json';

export const RAUL_DUR = Math.round(Q.dur * Q.fps);
const D = 'estudio/raul';
const TINTA = '#1E2226', CREMA = '#F6F1E4', AMARILLO = '#F3C557', ROJO = '#C9352A', VERDE = '#12806E';

/** Etiqueta de cajón: cartulina en su marco de bronce, como las del decorado. */
const Etiqueta: React.FC<{t: number; a: number; b?: number; x: number; y: number; size: number; fondo?: string; color?: string; rot?: number; children: React.ReactNode; ya?: boolean}> = ({t, a, b = 99, x, y, size, fondo = CREMA, color = TINTA, rot = 0, children, ya}) => {
  if (t < a || t >= b) return null;
  const k = ya ? 1 : tw(t, a, a + 0.22, 0, 1, E.back), s = tw(t, b - 0.14, b, 0, 1, E.in);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + (1 - k) * 6}deg) scale(${(0.6 + 0.4 * k) * (1 - 0.4 * s)})`, opacity: Math.min(1, k * 2.5) * (1 - s), padding: 11, borderRadius: 20, background: 'linear-gradient(150deg,#F0CE7B 0%,#B9842F 38%,#E9C26A 62%,#9A6A22 100%)', boxShadow: '0 20px 34px rgba(18,12,20,.45), 0 3px 5px rgba(18,12,20,.4)'}}>
      <div style={{background: fondo, borderRadius: 11, padding: `${size * 0.2}px ${size * 0.38}px ${size * 0.24}px`, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: -size * 0.045, color, textAlign: 'center', whiteSpace: 'pre', boxShadow: 'inset 0 5px 8px rgba(40,25,10,.28)'}}>{children}</div>
    </div>
  );
};
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const tramo = (t: number, p: [number, number][]) => { let v = p[0][1]; for (let i = 1; i < p.length; i++) if (t >= p[i - 1][0]) v = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * Math.min(1, (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return v; };
const Reloj: React.FC<{t: number; a: number; b?: number; x: number; y: number; size: number; s: number; tono: string; ok?: boolean; ya?: boolean}> = ({s, tono, ok, ...r}) => (
  <Etiqueta {...r} color={tono} fondo={ok ? AMARILLO : CREMA}>
    <span style={{display: 'inline-flex', alignItems: 'center', gap: r.size * 0.22, fontVariantNumeric: 'tabular-nums'}}>
      <svg viewBox="0 0 40 44" width={r.size * 0.72} height={r.size * 0.8}><path d="M15 3H25M20 3V9" stroke={tono} strokeWidth={5} strokeLinecap="round" /><circle cx={20} cy={26} r={15} fill="none" stroke={tono} strokeWidth={5} />{ok ? <path d="M13 26L18.5 31.5L28 20.5" fill="none" stroke={tono} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" /> : <path d="M20 26V17" stroke={tono} strokeWidth={4.6} strokeLinecap="round" transform={`rotate(${s * 6} 20 26)`} />}</svg>
      {mmss(s)}
    </span>
  </Etiqueta>
);

export const Raul: React.FC<{audio?: boolean}> = ({audio}) => {
  const f = useCurrentFrame(), t = f / Q.fps;
  const rA = tramo(t, [[Q.macro + 1.1, 0], [Q.sale, 9], [Q.cajA, 38], [Q.cajB, 215], [Q.cajC, 590], [Q.bis, 984], [Q.arriba, 1500], [Q.cartel, 1866], [Q.dur, 2100]]);
  const rB = tramo(t, [[Q.abajo, 0], [Q.sale214, 8], [Q.abre + 0.55, 19]]);
  const fin = tw(t, Q.cierre, Q.cierre + 0.5, 0, 1, E.io);
  return (
    <AbsoluteFill style={{background: '#231C36'}}>
      <Secuencia dir={`${D}/frames`} f={f} />
      <Vineta fuerza={0.2} color="24,14,20" />
      {/* gancho */}
      <Etiqueta t={t} a={0} b={Q.macro + 0.02} ya x={540} y={330} size={122}>{'Un tornillo.\nDos ferreterías.'}</Etiqueta>
      <Reloj t={t} a={Q.macro + 0.55} b={Q.sale} x={540} y={866} size={104} s={rA} tono={ROJO} />
      {/* arriba: cada vez pasa más tiempo */}
      <Reloj t={t} a={Q.sale + 0.25} b={Q.abajo} x={540} y={215} size={128} s={rA} tono={ROJO} />
      <Etiqueta t={t} a={Q.cajA + 0.3} b={Q.cajB} x={540} y={1530} size={118} rot={-3}>Acá no.</Etiqueta>
      <Etiqueta t={t} a={Q.cajB + 0.3} b={Q.cajC} x={540} y={1530} size={118} rot={2}>Acá tampoco.</Etiqueta>
      <Etiqueta t={t} a={Q.bis + 0.05} b={Q.abajo} x={540} y={1530} size={118} rot={-2} fondo={ROJO} color="#fff">Bisagras.</Etiqueta>
      {/* abajo: 19 segundos */}
      <Reloj t={t} a={Q.abajo + 0.15} b={Q.arriba} x={540} y={215} size={128} s={rB} tono={rB >= 19 ? TINTA : VERDE} ok={rB >= 19} />
      {/* las dos juntas */}
      <Reloj t={t} a={Q.arriba + 0.2} b={Q.cartel} x={540} y={420} size={112} s={rA} tono={ROJO} />
      <Reloj t={t} a={Q.arriba + 0.35} b={Q.cartel} x={540} y={1330} size={112} s={19} tono={TINTA} ok />
      <Etiqueta t={t} a={Q.numeros} b={Q.cartel} x={540} y={868} size={72}>No es memoria: es un número.</Etiqueta>
      {/* la pregunta */}
      <Etiqueta t={t} a={Q.cartel + 0.95} x={540} y={250} size={112} rot={-1.5}>¿Está anotado…</Etiqueta>
      <Etiqueta t={t} a={Q.cartel + 2.15} x={540} y={455} size={112} rot={1.5} fondo={AMARILLO}>…o lo sabe Raúl?</Etiqueta>
      {fin > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1400, textAlign: 'center', opacity: fin, transform: `translateY(${(1 - fin) * 40}px)`, color: '#FFF8EA', textShadow: '0 4px 18px rgba(40,18,4,.75)'}}>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 82, lineHeight: 1.04, letterSpacing: -3.4}}>¿Quién es el Raúl<br />de tu negocio?</div>
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, marginTop: 30}}>
            <svg viewBox="0 0 48 48" width={74} height={74} style={{overflow: 'visible', filter: 'drop-shadow(0 3px 8px rgba(40,18,4,.6))'}}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#fff" /><path d={ISO_B} stroke="#E6D9FF" /></g></svg>
            <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 72, letterSpacing: -3}}>Ítera</span>
          </div>
        </div>
      )}
      {audio && <><Audio src={staticFile(`${D}/fx.wav`)} />{Object.entries(Q.voz).map(([v, a]) => <Sequence key={v} from={Math.round((a as number) * Q.fps)}><Audio src={staticFile(`locucion/raul/${v}.wav`)} /></Sequence>)}</>}
    </AbsoluteFill>
  );
};
