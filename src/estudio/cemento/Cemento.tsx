// «140 bolsas de cemento» (14/1): el sistema real de Ceyba, con datos de demostración. Escena: scripts/estudio/cemento.py.
// La pantalla es la grabación de la demo (scripts/feed/recorridos/ceyba.mjs) pegada sobre el teléfono con esquinas.json. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, Secuencia, Vineta, tw} from '../lib';
import {matrizEsquinas} from '../lib/esquinas';
import ESQ_JSON from './esquinas.json';
import Q from './tiempos.json';

loadFont({family: 'Anton', url: staticFile('fonts/anton.woff2'), weight: '400'});
const ESQ = ESQ_JSON as unknown as Record<string, [number, number][]>;
export const CEMENTO_DUR = Math.round(Q.dur * 24);
const D = 'estudio/cemento', ANTON = '"Anton", Impact, sans-serif', TINTA = '#20242A', NARANJA = '#F0642B', PAPEL = '#F3E9D6';

/** Qué cuadro de la grabación se ve en cada momento: la pantalla se mueve con la voz. */
const PASOS: [number, number][] = [[Q.tel, 1], [Q.tel + 1.1, 48], [Q.toque, 84], [Q.toque + 0.32, 93], [12.0, 147], [13.0, 152], [13.9, 195], [14.9, 243], [Q.etiqueta, 272]];
const cuadro = (t: number) => { let v = 1; for (let i = 1; i < PASOS.length; i++) if (t >= PASOS[i - 1][0]) v = PASOS[i - 1][1] + (PASOS[i][1] - PASOS[i - 1][1]) * Math.min(1, (t - PASOS[i - 1][0]) / (PASOS[i][0] - PASOS[i - 1][0])); return Math.round(v); };

const Llamado: React.FC<{t: number; a: number; x: number; y: number; r: number; de: string; dice: string}> = ({t, a, x, y, r, de, dice}) => {
  if (t < a || t >= Q.tel) return null;
  const k = tw(t, a, a + 0.24, 0, 1, E.back), tiembla = t < a + 0.55 ? Math.sin((t - a) * 90) * 5 : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${tiembla}px,0) rotate(${r}deg) scale(${0.5 + 0.5 * k})`, transformOrigin: '20% 100%', opacity: Math.min(1, k * 2), background: '#fff', borderRadius: 40, padding: '22px 40px 26px 30px', display: 'flex', gap: 26, alignItems: 'center', boxShadow: '0 22px 40px rgba(60,38,18,.34)', fontFamily: SANS, color: TINTA, whiteSpace: 'nowrap'}}>
      <div style={{width: 92, height: 92, borderRadius: 46, background: NARANJA, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${tiembla * 3}deg)`}}>
        <svg viewBox="0 0 24 24" width={50} height={50}><path fill="#fff" d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02z" /></svg>
      </div>
      <div><div style={{fontWeight: 500, fontSize: 40, lineHeight: 1, color: '#7C7468'}}>{de}</div><div style={{fontWeight: 800, fontSize: 64, lineHeight: 1.12, letterSpacing: -2.6}}>{dice}</div></div>
    </div>
  );
};
/** Respuesta: tira de papel de bolsa con la pregunta tachada y el dato. */
const Dato: React.FC<{t: number; a: number; y: number; r: number; p: string; d: string}> = ({t, a, y, r, p, d}) => {
  if (t < a || t >= Q.etiqueta) return null;
  const k = tw(t, a, a + 0.2, 0, 1, E.out);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: y, transform: `translateY(${(1 - k) * 90}px) rotate(${r + (1 - k) * 4}deg)`, opacity: Math.min(1, k * 3), background: `linear-gradient(170deg, rgba(255,255,255,.35), rgba(120,84,40,.12)), ${PAPEL}`, borderLeft: `22px solid ${NARANJA}`, padding: '20px 34px 24px', boxShadow: '0 22px 36px rgba(20,14,8,.42)', fontFamily: SANS, color: TINTA}}>
      <div style={{fontWeight: 600, fontSize: 42, lineHeight: 1.05, color: '#7A6B56'}}>{p}</div>
      <div style={{fontWeight: 800, fontSize: d.length > 20 ? 64 : 78, lineHeight: d.length > 20 ? 1.32 : 1.08, letterSpacing: d.length > 20 ? -2.8 : -3.4, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{d}</div>
    </div>
  );
};

export const Cemento: React.FC<{audio?: boolean}> = ({audio}) => {
  const f = useCurrentFrame(), t = f / 24, q = ESQ[String(f)];
  const n = Math.round(140 * tw(t, 0, 1.2, 0.06, 1, (x) => x));
  const z = 1 + 0.27 * tw(t, 11.15, 11.9, 0, 1, E.io) + 0.09 * tw(t, 14.6, 17.35, 0, 1, (x) => x);
  const pesos = Math.round((1652000 * tw(t, 14.8, 16.3, 0, 1, E.out)) / 11800) * 11800; // sube de a una bolsa
  const fin = tw(t, Q.cierre, Q.cierre + 0.45, 0, 1, E.io);
  const g = String(cuadro(t)).padStart(4, '0');
  return (
    <AbsoluteFill style={{background: '#B9A78C'}}>
      <AbsoluteFill style={{transform: `scale(${t < Q.etiqueta ? z : 1})`, transformOrigin: '50% 100%'}}>
        <Secuencia dir={`${D}/frames`} f={f} />
        {q && t < Q.etiqueta && (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 2337, transformOrigin: '0 0', transform: matrizEsquinas(1080, 2337, q), borderRadius: 120, overflow: 'hidden', filter: 'brightness(.98)'}}>
            <Img src={staticFile(`estudio/feed/grabaciones/ceyba/${g}.jpg`)} style={{width: 1080, height: 2337, display: 'block'}} />
          </div>
        )}
      </AbsoluteFill>
      <Vineta fuerza={0.18} color="40,26,12" />
      {/* 140 */}
      {t < Q.cenital && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: ANTON, color: '#fff', textShadow: '0 10px 34px rgba(70,40,14,.55)'}}>
          <div style={{fontSize: 400, lineHeight: 1, fontVariantNumeric: 'tabular-nums', transform: `scale(${1 + 0.06 * Math.exp(-Math.max(0, t - 1.2) * 12) * (t > 1.2 ? 1 : 0)})`}}>{n}</div>
        </div>
      )}
      <Llamado t={t} a={Q.lejos + 0.35} x={70} y={190} r={-2} de="Compras" dice="Preguntale a Martín" />
      <Llamado t={t} a={Q.lejos + 0.85} x={250} y={385} r={2} de="Martín" dice="Yo no fui" />
      <Llamado t={t} a={Q.lejos + 1.35} x={90} y={580} r={-1.5} de="Depósito" dice="Está ocupado…" />
      <Llamado t={t} a={Q.lejos + 1.9} x={210} y={775} r={1.5} de="La obra" dice="Fijate en el cuaderno" />
      <Dato t={t} a={11.55} y={1090} r={-1} p="¿Quién las pidió?" d="El equipo de obra" />
      <Dato t={t} a={13.0} y={1290} r={0.8} p="¿Para qué obra?" d="Complejo Residencial Lomas" />
      <Dato t={t} a={14.75} y={1490} r={-0.8} p="¿Cuánto salieron?" d={`$ ${pesos.toLocaleString('es-AR')}`} />
      {t >= Q.tel + 0.7 && t < Q.etiqueta && <div style={{position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', opacity: tw(t, Q.tel + 0.7, Q.tel + 1)}}><span style={{fontFamily: SANS, fontWeight: 600, fontSize: 38, letterSpacing: -0.6, color: '#fff', background: 'rgba(24,26,30,.82)', borderRadius: 40, padding: '14px 32px 16px'}}>Sistema real de Ceyba · datos de ejemplo</span></div>}
      {fin > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 108, textAlign: 'center', opacity: fin, transform: `translateY(${(1 - fin) * -40}px)`, color: '#fff', textShadow: '0 6px 26px rgba(60,36,12,.65)', fontFamily: SANS}}>
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26}}>
            <svg viewBox="0 0 48 48" width={104} height={104} style={{overflow: 'visible', filter: 'drop-shadow(0 4px 12px rgba(60,36,12,.5))'}}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#fff" /><path d={ISO_B} stroke="#EFE6FF" /></g></svg>
            <span style={{fontWeight: 700, fontSize: 112, letterSpacing: -4.6}}>Ítera</span>
          </div>
          <div style={{fontWeight: 700, fontSize: 62, letterSpacing: -2.2, marginTop: -4}}>Sistemas a medida</div>
          <div style={{position: 'absolute', left: 190, width: 700, whiteSpace: 'nowrap', top: 1110, background: NARANJA, borderRadius: 60, padding: '20px 48px 24px', fontWeight: 800, fontSize: 70, letterSpacing: -2.4, textShadow: 'none', boxShadow: '0 18px 34px rgba(80,40,10,.4)', transform: `scale(${tw(t, Q.cierre + 0.35, Q.cierre + 0.65, 0.7, 1, E.back)})`}}>Escribinos «obra»</div>
        </div>
      )}
      {audio && <><Audio src={staticFile(`${D}/fx.wav`)} />{Object.entries(Q.voz).map(([v, a]) => <Sequence key={v} from={Math.round((a as number) * 24)}><Audio src={staticFile(`locucion/cemento/${v}.wav`)} /></Sequence>)}</>}
    </AbsoluteFill>
  );
};
