// «La habitación 12» (20/1): casa de muñecas, dos valijas y un choque que se rebobina. Escena: scripts/estudio/hotel.py. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, Secuencia, Vineta, cuadro, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Caprasimo', url: staticFile('fonts/caprasimo.woff2'), weight: '400'});
export const HOTEL_DUR = Math.round(Q.dur * Q.fps);
const LETRA = 'Caprasimo, serif';
/** Letra de marquesina: crema, con la luz tibia del cartel. */
const Marq: React.FC<{t: number; a: number; b: number; y: number; s?: number; c?: string; children: string; ya?: boolean; placa?: boolean}> = ({t, a, b, y, s = 118, c = '#FFF1D6', children, ya, placa}) => {
  if (t < a || t >= b) return null;
  const k = ya ? 1 : tw(t, a, a + 0.28, 0, 1, E.back);
  return <div style={{position: 'absolute', left: 40, right: 40, top: y, textAlign: 'center', whiteSpace: 'pre-line', fontFamily: LETRA, fontSize: s, lineHeight: 1.02, letterSpacing: -s * 0.02, color: c, textShadow: '0 4px 0 rgba(70,20,10,.85), 0 0 46px rgba(255,170,80,.4), 0 12px 34px rgba(20,4,0,.75)', opacity: Math.min(1, k * 2) * (1 - tw(t, b - 0.14, b, 0, 1, E.in)), transform: `translateY(${(1 - k) * 36}px)`}}>{placa ? <span style={{display: 'inline-block', background: '#143B2E', border: '6px solid #E2A95E', borderRadius: 18, padding: '10px 40px 20px', textShadow: 'none', boxShadow: '0 22px 50px rgba(20,4,0,.6)'}}>{children}</span> : children}</div>;
};
export const Hotel: React.FC = () => {
  const f = useCurrentFrame(), t = f / Q.fps, reb = t >= Q.rebobina && t < Q.calendario, u = t - Q.rebobina, fin = tw(t, Q.cierre + 0.5, Q.cierre + 1, 0, 1, E.io);
  const golpe = t > Q.choque ? Math.exp(-(t - Q.choque) * 9) * Math.sin((t - Q.choque) * 60) : 0;
  return (
    <AbsoluteFill style={{background: '#1d0b08'}}>
      <AbsoluteFill style={{transform: `scale(${1.02 + Math.abs(golpe) * 0.012}) translate(${reb ? (random('r' + f) - 0.5) * 16 : golpe * 9}px, ${golpe * 6}px)`, filter: reb ? 'saturate(.75) contrast(1.12) hue-rotate(-6deg)' : undefined}}>
        <Secuencia dir="estudio/hotel/frames" f={cuadro(t, Q.mapa)[0]} />
        {cuadro(t, Q.mapa)[1] > 0.04 && <AbsoluteFill style={{opacity: cuadro(t, Q.mapa)[1]}}><Secuencia dir="estudio/hotel/frames" f={cuadro(t, Q.mapa)[0] + 1} /></AbsoluteFill>}
      </AbsoluteFill>
      {reb && <AbsoluteFill>
        {[0, 1, 2, 3].map((i) => { const y = ((random('b' + i) * 1920 + u * (900 + i * 340)) % 2000) - 40; return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: y, height: 26 + i * 22, background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,245,230,.5), rgba(255,255,255,0))', transform: `skewY(${(random(`k${i}${f}`) - 0.5) * 2}deg)`}} />; })}
        <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.2) 0 3px, transparent 3px 7px)'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center', opacity: Math.floor(u * 7) % 3 === 2 ? 0.45 : 1}}><svg viewBox="0 0 220 120" width={420} style={{filter: 'drop-shadow(0 8px 24px rgba(0,0,0,.6))'}}><path d="M104 8V112L10 60ZM212 8V112L118 60Z" fill="#FFF1D6" stroke="#5a1c10" strokeWidth={5} strokeLinejoin="round" /></svg></div>
      </AbsoluteFill>}
      <Vineta fuerza={0.18} color="24,6,4" />
      <Marq t={t} a={0} b={Q.general - 0.05} y={226} ya>{'Dos valijas.\nUna sola 12.'}</Marq>
      <Marq t={t} a={Q.general + 0.15} b={Q.internet - 0.05} y={236} s={128}>{'Por teléfono'}</Marq>
      <Marq t={t} a={Q.internet + 0.05} b={Q.mostrador} y={236} s={128}>{'Por internet'}</Marq>
      <Marq t={t} a={Q.mostrador + 0.2} b={Q.choque - 0.1} y={1470} s={100}>{'Y nadie\nlo sabe todavía'}</Marq>
      <Marq t={t} a={Q.calendario + 0.35} b={Q.dobla} y={132} s={92} placa>{'Un solo calendario'}</Marq>
      <Marq t={t} a={Q.dobla + 0.3} b={Q.cierre - 0.05} y={236} s={128}>{'A la 14'}</Marq>
      <Marq t={t} a={Q.cierre + 0.25} b={99} y={1420} s={92} placa>{'Reservas que\nno se pisan'}</Marq>
      {fin > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', opacity: fin, color: '#FFF1D6', textShadow: '0 4px 22px rgba(20,4,0,.8)', fontFamily: SANS, transform: `translateY(${(1 - fin) * 30}px)`}}>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18}}><svg viewBox="0 0 48 48" width={78} height={78} style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#C9B3FF" /><path d={ISO_B} stroke="#9D7BFF" /></g></svg><span style={{fontWeight: 700, fontSize: 78, letterSpacing: -3}}>Ítera</span></div>
      </div>}
      {t < Q.rebobina && <div style={{position: 'absolute', left: 60, top: 1790, fontFamily: SANS, fontWeight: 600, fontSize: 29, color: 'rgba(255,241,214,.75)'}}>hotel de ejemplo</div>}
    </AbsoluteFill>
  );
};
