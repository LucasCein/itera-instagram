// «Un almacén con torre de control» (23/1): las cajas piden pista. Escena: scripts/estudio/torre.py. Concepto: CONCEPTO.md.
// Encima del 3D: resplandor de las balizas y la radio de la torre, que habla con un renglón corto y se calla cuando la apagan.
import React from 'react';
import {AbsoluteFill, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, Secuencia, Vineta, cuadro, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});
loadFont({family: 'DM Sans', url: staticFile('fonts/dmsans.woff2'), weight: '100 1000'});
export const TORRE_DUR = Math.round(Q.dur * Q.fps);
const DIR = 'estudio/torre/frames', MONO = '"IBM Plex Mono", monospace';

/** Renglón de radio: la onda se mueve mientras «hablan» y el texto entra letra por letra. */
const Radio: React.FC<{t: number; a: number; b: number; quien: string; children: string; y?: number; alerta?: boolean; ya?: boolean}> = ({t, a, b, quien, children, y = 236, alerta, ya}) => {
  if (t < a || t >= b) return null;
  const n = ya ? children.length : Math.floor((t - a - 0.08) * 38), habla = n < children.length + 12, k = ya ? 1 : tw(t, a, a + 0.2, 0, 1, E.out), c = alerta ? '#FF5A3C' : '#FFC247';
  return (
    <div style={{position: 'absolute', left: 64, right: 64, top: y, opacity: k * (1 - tw(t, b - 0.12, b, 0, 1, E.in)), transform: `translateY(${(1 - k) * -26}px)`}}>
      <div style={{display: 'inline-block', background: 'rgba(16,19,28,0.86)', borderRadius: 22, padding: '22px 34px 28px', borderLeft: `12px solid ${c}`, boxShadow: '0 22px 60px rgba(6,8,16,.45)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, height: 44, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: c}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 5, height: 36}}>{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{width: 7, borderRadius: 4, background: c, height: habla ? 8 + random(`${i}-${Math.floor(t * 12)}`) * 28 : 7}} />)}</div>{quien}
        </div>
        <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 74, lineHeight: 1.08, letterSpacing: -3, color: '#FFF6E2', whiteSpace: 'pre', marginTop: 8}}>{children.slice(0, Math.max(0, n))}<span style={{opacity: 0}}>{children.slice(Math.max(0, n))}</span></div>
      </div>
    </div>
  );
};

export const Torre: React.FC = () => {
  const f = useCurrentFrame(), t = f / Q.fps, [n, mz] = cuadro(t, Q.mapa), fin = tw(t, Q.hacemos + 0.5, Q.hacemos + 1.1, 0, 1, E.io);
  const corte = t > Q.apaga ? Math.exp(-(t - Q.apaga) * 7) : 0;
  return (
    <AbsoluteFill style={{background: '#0c0e16'}}>
      <Secuencia dir={DIR} f={n} />
      {mz > 0.04 ? <AbsoluteFill style={{opacity: mz}}><Secuencia dir={DIR} f={n + 1} /></AbsoluteFill> : null}
      <AbsoluteFill style={{filter: 'brightness(0.72) contrast(2.3) blur(22px)', mixBlendMode: 'screen', opacity: 0.38}}><Secuencia dir={DIR} f={n} /></AbsoluteFill>
      <AbsoluteFill style={{background: '#05060c', opacity: corte * 0.75}} />
      <Vineta fuerza={0.3} />
      <Radio t={t} a={0} b={Q.despega - 0.05} quien="Caja 1" ya>{'Torre,\npido pista'}</Radio>
      <Radio t={t} a={Q.despega + 0.05} b={Q.torre - 0.1} quien="Torre">{'Despegá'}</Radio>
      <Radio t={t} a={Q.pista + 0.1} b={Q.apaga} quien="Torre">{'Ahora sale\nla de 9:10'}</Radio>
      <Radio t={t} a={Q.tres + 0.1} b={Q.falta - 0.1} quien="Sin señal" alerta>{'¿Quién sale?'}</Radio>
      <Radio t={t} a={Q.falta + 2.0} b={Q.vuelve} quien="Sin señal" alerta>{'¿Qué va primero?'}</Radio>
      <Radio t={t} a={Q.vuelve + 0.1} b={Q.hacemos - 0.1} quien="Torre">{'De a una.\nPrimero, 9:00'}</Radio>
      {fin > 0 ? <AbsoluteFill style={{opacity: fin, background: 'linear-gradient(180deg, rgba(8,10,20,.82) 0%, rgba(8,10,20,.7) 24%, rgba(8,10,20,0) 40%)'}} /> : null}
      {fin > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center', opacity: fin, transform: `translateY(${(1 - fin) * 30}px)`, color: '#FFF6E2', fontFamily: SANS, textShadow: '0 4px 30px rgba(8,10,20,.75)'}}>
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22}}><svg viewBox="0 0 48 48" width={104} height={104} style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#C9B3FF" /><path d={ISO_B} stroke="#9D7BFF" /></g></svg><span style={{fontWeight: 700, fontSize: 104, letterSpacing: -4}}>Ítera</span></div>
          <div style={{fontWeight: 700, fontSize: 56, letterSpacing: -1.5, marginTop: 14}}>Sistemas para depósitos</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
