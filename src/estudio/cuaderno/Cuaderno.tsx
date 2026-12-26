// «Tu cuaderno» (12/1) — proyecto real: la tienda de Curnuta. Un cuaderno de discos se desarma, se arma con lo que elige el cliente y existe.
// El 3D sale de scripts/estudio/cuaderno.py; la tienda que se ve en el teléfono y la notebook es la captura real. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, Secuencia, relojEn, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Instrument Serif', url: staticFile('fonts/instrumentserif-italic.woff2'), weight: '400', style: 'italic'});
export const CUADERNO_DUR = Q.total;
const BORDO = '#4A1127', CREMA = '#FFF8F2';
const C = Q.caen;

/** Palabra grande que cae con cada pieza y se apoya. */
const Palabra: React.FC<{t: number; a: number; b: number; top: number; size?: number; color?: string; sans?: boolean; children: React.ReactNode}> = ({t, a, b, top, size = 170, color = BORDO, sans, children}) => t < a || t >= b ? null : (
  <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', fontFamily: sans ? SANS : 'Instrument Serif', fontStyle: sans ? 'normal' : 'italic', fontWeight: sans ? 700 : 400, fontSize: size, lineHeight: 0.95, letterSpacing: sans ? -4 : -3, color,
    transform: `translateY(${tw(t, a, a + 0.22, -60, 0, E.back)}px) rotate(${tw(t, a, a + 0.3, -3, 0, E.back)}deg)`, opacity: tw(t, a, a + 0.1)}}>{children}</div>
);
export const Cuaderno: React.FC<{audio?: boolean}> = ({audio}) => {
  const f = useCurrentFrame(), t = f / 24;
  const L = Q.chas + 0.75;
  return (
    <AbsoluteFill style={{background: '#79B4EC'}}>
      <Secuencia dir="estudio/cuaderno/frames" f={f} />
      <Palabra t={t} a={Q.estalla + 0.02} b={Q.discos} top={1270} size={138}><span style={{background: CREMA, borderRadius: 22, padding: '4px 34px 18px', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', boxShadow: '0 18px 40px rgba(20,50,90,.28)'}}>todavía no existe</span></Palabra>
      <Palabra t={t} a={3.35} b={Q.hojas} top={300}>las hojas</Palabra>
      {([['rayadas', C.rayada, C.cuadriculada], ['cuadriculadas', C.cuadriculada, C.punteada], ['punteadas', C.punteada, C.lisa], ['lisas', C.lisa, Q.tapa]] as [string, number, number][]).map(([p, a, b]) => <Palabra key={p} t={t} a={a - 0.04} b={b - 0.04} top={236}>{p}</Palabra>)}
      <Palabra t={t} a={C.sol - 0.04} b={C.lunares - 0.04} top={232}>la tapa</Palabra>
      <Palabra t={t} a={C.lunares - 0.04} b={C.dibujo - 0.04} top={232}>de la colección</Palabra>
      <Palabra t={t} a={C.dibujo - 0.02} b={Q.compra} top={232}>o la tuya</Palabra>
      {t >= Q.compra + 0.1 && t < Q.tienda && <div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 150, lineHeight: 1, letterSpacing: -7, fontVariantNumeric: 'tabular-nums', color: CREMA, opacity: tw(t, Q.compra + 0.1, Q.compra + 0.3)}}><span style={{display: 'inline-block', background: BORDO, borderRadius: 40, padding: '14px 46px 20px 40px', boxShadow: '0 18px 40px rgba(20,10,40,.3)'}}>{relojEn(t, [[Q.compra + 0.1, '13:05'], [13.35, '19:40'], [13.9, '23:52'], [14.45, '06:30'], [15.1, '09:10']])}</span></div>}
      {t >= Q.tienda + 0.35 && t < Q.junta && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 196, textAlign: 'center', color: BORDO, opacity: tw(t, Q.tienda + 0.35, Q.tienda + 0.6), transform: `translateY(${tw(t, Q.tienda + 0.35, Q.tienda + 0.8, 24, 0)}px)`}}>
          <div style={{fontFamily: 'Instrument Serif', fontStyle: 'italic', fontSize: 112, lineHeight: 0.92, letterSpacing: -3}}>Curnuta</div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 42, marginTop: 4}}>Proyecto real · tienda online</div>
        </div>
      )}
      <Palabra t={t} a={Q.chas + 0.02} b={99} top={210} size={168} color={CREMA}>Existe.</Palabra>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1352, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: tw(t, L, L + 0.35), transform: `translateY(${tw(t, L, L + 0.5, 26, 0)}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <svg viewBox="0 0 48 48" width={86} height={86}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#663ADA" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, L, L + 0.5, 0, 1, E.io)} /><path d={ISO_B} stroke="#382078" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, L + 0.12, L + 0.62, 0, 1, E.io)} /></g></svg>
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 82, letterSpacing: -3, color: '#1B1036'}}>Ítera</span>
        </div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 42, color: '#1B1036', marginTop: 12}}>Tiendas online para lo que hacés vos</div>
      </div>
      {audio && <><Audio src={staticFile('estudio/cuaderno/fx.wav')} />{Object.entries(Q.voz).map(([v, a]) => <Sequence key={v} from={Math.round((a as number) * 24)}><Audio src={staticFile(`locucion/cuaderno/${v}.wav`)} /></Sequence>)}</>}
    </AbsoluteFill>
  );
};
