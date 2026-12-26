// «No puedo atender» (14/1) — humor. Documental de naturaleza susurrado sobre un teléfono que cruza la mesada a fuerza de vibrar.
// El 3D sale de scripts/estudio/migracion.py; acá van los rótulos de documental y el acabado. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {ISO_A, ISO_B, SANS, Secuencia, Velo, Vineta, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'EB Garamond', url: staticFile('fonts/ebgaramond-400-normal.woff2'), weight: '400'});
loadFont({family: 'EB Garamond', url: staticFile('fonts/ebgaramond-400-italic.woff2'), weight: '400', style: 'italic'});
loadFont({family: 'EB Garamond', url: staticFile('fonts/ebgaramond-700-normal.woff2'), weight: '700'});
export const MIGRACION_DUR = Q.total;
const SER = "'EB Garamond', serif";
const SOMBRA = '0 3px 22px rgba(60,10,30,.75), 0 1px 4px rgba(60,10,30,.6)';

/** Rótulo de documental: filete que se dibuja, nombre y nombre científico. */
const Rotulo: React.FC<{t: number; a: number; b: number; uno: string; dos: string; it?: boolean}> = ({t, a, b, uno, dos, it}) => {
  if (t < a || t > b) return null;
  const sale = 1 - tw(t, b - 0.25, b);
  return (
    <div style={{position: 'absolute', left: 76, top: 1290, opacity: sale, color: '#FFF9F2', textShadow: SOMBRA, fontFamily: SER, paddingLeft: 30}}>
      <div style={{position: 'absolute', left: 0, top: 10, width: 5, height: 134 * tw(t, a, a + 0.45), background: '#FFF9F2', boxShadow: '0 0 14px rgba(60,10,30,.5)'}} />
      <div style={{fontSize: 74, fontWeight: 700, lineHeight: 1.05, opacity: tw(t, a + 0.1, a + 0.45), transform: `translateX(${tw(t, a + 0.1, a + 0.6, -26, 0)}px)`}}>{uno}</div>
      <div style={{fontSize: 52, fontStyle: it ? 'italic' : 'normal', opacity: tw(t, a + 0.3, a + 0.65), transform: `translateX(${tw(t, a + 0.3, a + 0.8, -26, 0)}px)`}}>{dos}</div>
    </div>
  );
};

export const Migracion: React.FC<{audio?: boolean}> = ({audio}) => {
  const f = useCurrentFrame(), t = f / 24;
  const p = Q.voz.v5 - 0.1;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Secuencia dir="estudio/migracion/frames" f={f} />
      <Vineta fuerza={0.42} color="50,10,28" />
      <Velo lado="abajo" fuerza={0.86} alto={52} color="58,12,34" opacidad={tw(t, 0.3, 0.7) * (1 - tw(t, Q.borde - 0.1, Q.borde))} />
      <Rotulo t={t} a={0.5} b={2.5} uno="Salón de Vero" dos="Martes, 11:02 · caso de ejemplo" />
      <Rotulo t={t} a={3.0} b={6.25} uno="Teléfono de salón" dos="Telephonus vibrans" it />
      <Rotulo t={t} a={7.0} b={11.2} uno="Avance: 1 cm por mensaje" dos="Sin leer: 32" />
      <Rotulo t={t} a={13.4} b={16.05} uno="Vero" dos="Esmaltando. No puede atender." />
      {t >= p && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 250, textAlign: 'center', fontFamily: SER, fontWeight: 700, fontSize: 122, lineHeight: 0.98, letterSpacing: -2, color: '#FFF9F2', textShadow: '0 4px 30px rgba(16,60,62,.85), 0 2px 6px rgba(16,60,62,.7)', opacity: tw(t, p, p + 0.35), transform: `translateY(${tw(t, p, p + 0.6, 34, 0)}px)`}}>¿Cuántos sin leer<br />tenés ahora?</div>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1400, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: tw(t, p + 0.7, p + 1.1), filter: 'drop-shadow(0 3px 10px rgba(16,60,62,.7))'}}>
        <svg viewBox="0 0 48 48" width={62} height={62}><g fill="none" stroke="#FFF9F2" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} /><path d={ISO_B} /></g></svg><span style={{fontFamily: SANS, fontWeight: 700, fontSize: 58, letterSpacing: -2, color: '#FFF9F2'}}>Ítera</span>
      </div>
      {audio && <><Audio src={staticFile('estudio/migracion/fx.wav')} />{Object.entries(Q.voz).map(([v, a]) => <Sequence key={v} from={Math.round((a as number) * 24)}><Audio src={staticFile(`locucion/migracion/${v}.wav`)} /></Sequence>)}</>}
    </AbsoluteFill>
  );
};
