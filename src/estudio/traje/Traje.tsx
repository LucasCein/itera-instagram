// «El traje de otro» (28/1): una panadería con el saco de otro. Escena: scripts/estudio/traje.py. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, Secuencia, Vineta, cuadro, tw} from '../lib';
import Q from './tiempos.json';

export const TRAJE_DUR = Math.round(Q.dur * Q.fps);
const SERIF = '"Instrument Serif", Georgia, serif';
/** Frase bordada en el cielo: entra palabra por palabra, como puntadas. */
const Frase: React.FC<{t: number; a: number; b: number; y: number; s?: number; children: string; ya?: boolean; osc?: boolean}> = ({t, a, b, y, s = 148, children, ya, osc}) => {
  if (t < a || t >= b) return null;
  let n = 0;
  return (
    <div style={{position: 'absolute', left: osc ? 400 : 60, right: 60, top: y, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: s, lineHeight: 0.98, letterSpacing: -s * 0.018, color: osc ? '#141C33' : '#FFF6E6', WebkitTextStroke: osc ? '2px #141C33' : '1.5px #FFF6E6', textShadow: osc ? '0 0 34px rgba(255,244,224,.55)' : '0 3px 5px rgba(12,18,44,.55), 0 10px 44px rgba(12,18,44,.65)', opacity: 1 - tw(t, b - 0.16, b, 0, 1, E.in)}}>
      {children.split('|').map((l) => <div key={l}>{l.split(' ').map((p) => { const i = n++; const k = ya ? 1 : tw(t, a + i * 0.07, a + 0.34 + i * 0.07); return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, transform: `translateY(${(1 - k) * 44}px) rotate(${(1 - k) * 5}deg)`}}>{p + ' '}</span>; })}</div>)}
    </div>
  );
};
export const Traje: React.FC = () => {
  const f = useCurrentFrame(), t = f / Q.fps, fin = tw(t, Q.justo + 0.9, Q.justo + 1.5, 0, 1, E.io);
  return (
    <AbsoluteFill style={{background: '#26304a'}}>
      <Secuencia dir="estudio/traje/frames" f={cuadro(t, Q.mapa)[0]} />
        {cuadro(t, Q.mapa)[1] > 0.04 && <AbsoluteFill style={{opacity: cuadro(t, Q.mapa)[1]}}><Secuencia dir="estudio/traje/frames" f={cuadro(t, Q.mapa)[0] + 1} /></AbsoluteFill>}
      <Vineta fuerza={0.18} color="14,16,34" />
      <Frase t={t} a={0} b={Q.otro - 0.05} y={262} s={134} ya>{'Un traje impecable'}</Frase>
      <Frase t={t} a={Q.otro + 0.85} b={Q.mangas} y={250}>{'…de otro'}</Frase>
      <Frase t={t} a={Q.mangas + 0.1} b={Q.puerta} y={1560} s={150} osc>{'Le sobra'}</Frase>
      <Frase t={t} a={Q.puerta + 0.1} b={Q.boton} y={1420}>{'Le aprieta'}</Frase>
      <Frase t={t} a={Q.boton + 0.2} b={Q.generico} y={1330} s={128}>{'Lo que más usa,|en la espalda'}</Frase>
      <Frase t={t} a={Q.generico + 0.15} b={Q.vos} y={1130} s={122}>{'Un sistema armado|para cualquiera'}</Frase>
      <Frase t={t} a={Q.vos + 0.3} b={Q.metro} y={240}>{'El que se adapta|sos vos'}</Frase>
      <Frase t={t} a={Q.metro + 0.35} b={Q.justo} y={1190} s={156}>{'Primero,|las medidas'}</Frase>
      {fin > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 236, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: fin, transform: `translateY(${(1 - fin) * 34}px)`, color: '#FFF6E6', textShadow: '0 4px 24px rgba(12,18,44,.6)'}}>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 132, letterSpacing: -2.4, lineHeight: 1}}>Sistemas a medida</div>
      </div>}
      {fin > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 1610, display: 'flex', justifyContent: 'center', opacity: fin}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, color: '#2A2338'}}><svg viewBox="0 0 48 48" width={76} height={76} style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#663ADA" /><path d={ISO_B} stroke="#382078" /></g></svg><span style={{fontFamily: SANS, fontWeight: 700, fontSize: 74, letterSpacing: -3}}>Ítera</span></div>
      </div>}
    </AbsoluteFill>
  );
};
