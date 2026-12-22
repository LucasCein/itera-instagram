import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../brand';
import {CierreItera, E, Etiqueta, PantallaPegada, Rise, Secuencia, Velo, Vineta, destelloCorte, remate, titular, tw} from '../lib';
import ESQ_JSON from './esquinas.json';
const ESQ = ESQ_JSON as unknown as Record<string, [number, number][]>;

// «03:12 · Madrugada» — automatización. Capa de edición sobre el depósito de Blender (scripts/estudio/madrugada.py).
// Cuadros: public/estudio/madrugada/frames (final) · public/estudio/madrugada/sf (style frames, con `fondo`).
// Voz: locucion/tres.json (t1–t4). Sonido: scripts/estudio/madrugada_sound.py.

export const MAD_FPS = 24;
export const MAD_DUR = 456; // 19 s
const VOZ: [string, number][] = [['t1', 0.4], ['t2', 3.6], ['t3', 9.4], ['t4', 13.9]];
const CORTES = [2.0, 3.5, 4.65, 6.0, 7.6, 9.2, 13.6];
const CIERRE = 16.3;

type P = {withAudio?: boolean; fondo?: number; dir?: string};

export const Madrugada: React.FC<P> = ({withAudio = true, fondo, dir = 'estudio/madrugada/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const flash = destelloCorte(t, CORTES, 0.16);
  const cierre = tw(t, CIERRE - 0.1, CIERRE + 0.5, 0, 1, E.io);
  const pasos: [number, number, string, string][] = [
    [3.5, 4.65, '01 · FACTURACIÓN', 'Se factura.'],
    [4.65, 6.0, '02 · STOCK', 'Se descuenta.'],
    [6.0, 7.6, '03 · CLIENTE', 'Se avisa.'],
    [7.6, 9.2, '04 · ENVÍO', 'Se prepara.'],
  ];
  return (
    <AbsoluteFill style={{background: '#06070D'}}>
      <Secuencia dir={dir} f={f} />
      {/* planos de pantalla: la UI nítida pegada sobre la pantalla 3D (esquinas medidas en Blender), con el brillo del render debajo */}
      {ESQ[String(f)] && (
        <PantallaPegada src={`estudio/madrugada/pantalla/${String(f).padStart(4, '0')}.png`} w={1200} h={750}
          q={ESQ[String(f)]} style={{opacity: 0.94, filter: 'brightness(0.9) blur(0.6px)'}} />
      )}
      <Velo lado="abajo" fuerza={0.85} alto={36} />
      <Velo lado="arriba" fuerza={0.55} alto={18} />
      <Vineta fuerza={0.4} />

      {/* 1 · la oficina dormida */}
      <Etiqueta t={t} a={0.3} b={1.85} texto="DISTRIBUIDORA SUR · DEPÓSITO" />
      {t < 2.05 && (
        <div style={{position: 'absolute', left: 84, right: 84, bottom: 300}}>
          <Rise t={t} a={0.4} b={1.85} words={['Tres', 'y', 'doce']} style={titular(108)} />
          <Rise t={t} a={0.75} b={1.9} words={['de', 'la', 'mañana.']} style={remate(128)} />
        </div>
      )}
      {/* 2 · entra un pedido */}
      <Etiqueta t={t} a={2.05} b={3.35} texto="03:12 · PEDIDO #2048" />
      {t > 1.95 && t < 3.55 && (
        <div style={{position: 'absolute', left: 84, right: 84, bottom: 300}}>
          <Rise t={t} a={2.05} b={3.35} words={['Entra', 'un']} style={titular(108)} />
          <Rise t={t} a={2.25} b={3.4} words={['pedido.']} style={remate(140)} />
        </div>
      )}
      {/* 3-6 · los cuatro pasos */}
      {pasos.map(([a, b, eti, txt]) => (
        <React.Fragment key={eti}>
          <Etiqueta t={t} a={a + 0.05} b={b - 0.15} texto={eti} />
          {t > a - 0.05 && t < b + 0.05 && (
            <div style={{position: 'absolute', left: 84, right: 84, bottom: 300}}>
              <Rise t={t} a={a + 0.08} b={b - 0.2} words={txt.split(' ')} style={titular(118)} />
            </div>
          )}
        </React.Fragment>
      ))}
      {/* 7 · nadie movió un dedo → amanecer */}
      <Etiqueta t={t} a={9.3} b={13.3} texto="03:12 → 09:00" />
      {t > 9.2 && t < 11.0 && (
        <div style={{position: 'absolute', left: 84, right: 84, bottom: 300}}>
          <Rise t={t} a={9.4} b={10.85} words={['Y', 'nadie', 'movió']} style={titular(108)} />
          <Rise t={t} a={9.75} b={10.9} words={['un', 'dedo.']} style={remate(140)} />
        </div>
      )}
      {t > 10.95 && t < 13.65 && (
        <div style={{position: 'absolute', left: 84, right: 84, bottom: 300}}>
          <Rise t={t} a={11.1} b={13.4} words={['Eso', 'es', 'automatizar']} style={titular(100)} />
          <Rise t={t} a={12.45} b={13.45} words={['con', 'Ítera.']} style={remate(140)} />
        </div>
      )}
      {/* 8 · mañana */}
      {t > 13.6 && t < CIERRE + 0.4 && (
        <div style={{position: 'absolute', left: 84, right: 84, bottom: 300}}>
          <Rise t={t} a={13.9} b={CIERRE - 0.2} words={['A', 'las', 'nueve,']} style={titular(108)} />
          <Rise t={t} a={15.15} b={CIERRE - 0.15} words={['ya', 'está', 'todo', 'hecho.']} style={remate(124)} />
        </div>
      )}
      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(244,240,252,${0.97 * cierre}) 0%, rgba(244,240,252,${0.9 * cierre}) 30%, rgba(244,240,252,0) 52%)`}} />
          <CierreItera t={t} a={CIERRE + 0.1} servicio="Automatización de procesos" top={1390} />
        </>
      )}
      {flash > 0 && <AbsoluteFill style={{background: '#FFF4E6', opacity: flash * 0.35, mixBlendMode: 'screen'}} />}
      <AbsoluteFill style={{opacity: 0.06, mixBlendMode: 'overlay',
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 8}'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")`}} />
      {withAudio && <Audio src={staticFile('estudio/madrugada/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/tres/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
