// «Novedades de la versión 2027» (1/1) — escena y pantallas: scripts/estudio/novedades.py + novedades_ui.py. Concepto: CONCEPTO.md.
// Casi todo el texto está en la pantalla filmada; acá van solo la pregunta final y el cierre, con la misma interfaz.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../brand';
import {CierreItera, E, Secuencia, tw} from '../lib';

export const NOVEDADES_DUR = Math.round(24 * 24.5);
const VOZ: [string, number][] = [['n1', 0.3], ['n2', 4.15], ['n3', 7.25], ['n4', 11.0], ['n5', 14.6], ['n6', 19.0]];
const [PREGUNTA, CONTANOS] = [19.65, 21.8];
const ARRANQUE = 53 / 24;
const SIS = '"Liberation Sans", Arial, sans-serif';

/** Ventana del mismo sistema, en tamaño de cartel. Se abre de golpe, como las de antes. */
const Ventana: React.FC<{t: number; a: number; top: number; titulo: string; children: React.ReactNode}> = ({t, a, top, titulo, children}) => {
  if (t < a) return null;
  const k = tw(t, a, a + 0.22, 0.55, 1, E.back);
  return (
    <div style={{position: 'absolute', left: 80, width: 920, top, transform: `scale(${k})`, background: '#D6D0C4', border: '4px solid #1C1A22', boxShadow: 'inset 6px 6px 0 #FFFCF4, inset -6px -6px 0 #867E74, 18px 22px 0 rgba(20,40,54,.35)', padding: 14}}>
      <div style={{height: 74, background: 'linear-gradient(90deg, #E85C3E, #F6A046)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px 0 24px', fontFamily: SIS, fontWeight: 700, fontSize: 40, color: '#FFF'}}>
        {titulo}
        <span style={{width: 50, height: 50, background: '#D6D0C4', color: '#1C1A22', border: '3px solid #1C1A22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, lineHeight: 1}}>×</span>
      </div>
      {children}
    </div>
  );
};

export const Novedades: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/novedades/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const escrito = '¿Vos qué corregirías?'.slice(0, Math.max(0, Math.floor((t - PREGUNTA - 0.15) * 26)));
  const cierre = tw(t, CONTANOS, CONTANOS + 0.5, 0, 1, E.io);
  return (
    <AbsoluteFill style={{background: '#86B3C6'}}>
      <Secuencia dir={dir} f={f} />
      {/* 28/12: el aviso se lee desde el primer cuadro, aun sin sonido (retención) */}
      {t < ARRANQUE && (
        <Ventana t={t + 0.12} a={0} top={1235} titulo="Actualización disponible">
          <div style={{padding: '26px 24px 32px', fontFamily: SIS, fontWeight: 700, fontSize: 94, letterSpacing: -3, lineHeight: 1.03, color: '#1C1A22'}}>Tu negocio tiene<br />una versión nueva</div>
        </Ventana>
      )}
      <Ventana t={t} a={PREGUNTA} top={150} titulo="Próxima versión">
        <div style={{padding: '34px 22px 26px', fontFamily: SIS, color: '#1C1A22'}}>
          <div style={{fontWeight: 700, fontSize: 76, letterSpacing: -2, lineHeight: 1.05, minHeight: 80}}>
            {escrito}
            <span style={{opacity: Math.floor(t * 2.4) % 2 ? 0 : 1, fontWeight: 400}}>|</span>
          </div>
        </div>
      </Ventana>
      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(250,246,238,${0.98 * cierre}) 0%, rgba(250,246,238,${0.95 * cierre}) 22%, rgba(250,246,238,0) 36%)`}} />
          <CierreItera t={t} a={CONTANOS + 0.1} servicio="Sistemas a medida para tu negocio" cta="Contanos en los comentarios" top={1480} />
        </>
      )}
      {withAudio && <Audio src={staticFile('estudio/novedades/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, s]) => <Sequence key={id} from={Math.round(s * fps)}><Audio src={staticFile(`locucion/novedades/${id}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};
