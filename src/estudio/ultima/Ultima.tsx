// «Última hoja» (31/12) — fin de año en una dietética de barrio. Escena: scripts/estudio/ultima.py. Concepto: CONCEPTO.md.
// Pocos textos, escritos con el mismo lápiz del almanaque: aparecen como si alguien los anotara.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {CierreItera, E, Secuencia, tw, Velo, Vineta} from '../lib';
import {matrizEsquinas} from '../lib/esquinas';
import ESQ_JSON from './esquinas.json';
import {DUR, T, VOZ} from './tiempos';

const ESQ = ESQ_JSON as unknown as Record<string, [number, number][]>;

loadFont({family: 'Caveat Nota', url: staticFile('fonts/caveat.woff2'), weight: '400 700'});
export const ULTIMA_DUR = Math.round(24 * DUR);

/** Línea a mano que se descubre de izquierda a derecha. */
const Nota: React.FC<{t: number; a: number; b: number; texto: string; top: number; size: number; color?: string; dur?: number; rot?: number; lapiz?: boolean}> = ({t, a, b, texto, top, size, color = '#FFF6E4', dur = 0.6, rot = -2, lapiz}) => {
  if (t < a || t >= b) return null;
  const k = tw(t, a, a + dur, 0, 1, E.io);
  const sale = tw(t, b - 0.2, b, 1, 0, E.io);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', transform: `rotate(${rot}deg)`, opacity: sale}}>
      <span style={{display: 'inline-block', padding: '0.1em 0.3em', fontFamily: '"Caveat Nota", cursive', fontWeight: 700, fontSize: size, lineHeight: 1, color, whiteSpace: 'nowrap', textShadow: lapiz ? undefined : '0 3px 22px rgba(0,0,0,.55)',
        WebkitMaskImage: `linear-gradient(100deg, #000 ${k * 112 - 12}%, transparent ${k * 112}%)`, maskImage: `linear-gradient(100deg, #000 ${k * 112 - 12}%, transparent ${k * 112}%)`}}>{texto}</span>
    </div>
  );
};

/** Arranque: el año pasa en un segundo y frena en la última hoja (retención, 27/12). [hasta, cuadro, zoom] */
const PASA: [number, number, number][] = [[0.17, 84, 1.12], [0.34, 128, 1.16], [0.5, 190, 1.2], [0.63, 100, 1.24], [0.75, 150, 1.28], [0.88, 215, 1.32]];

export const Ultima: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/ultima/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const pasa = PASA.find(([b]) => t < b);
  const q = ESQ[String(f)];
  const cierre = tw(t, T.cierre, T.cierre + 0.7, 0, 1, E.io);
  return (
    <AbsoluteFill style={{background: '#0A0D12'}}>
      <AbsoluteFill style={{transform: `scale(${pasa ? pasa[2] : t < T.lluvia ? 1.32 - 0.3 * tw(t, 0.88, 1.35, 0, 1, E.out) : 1})`, transformOrigin: pasa ? '50% 40%' : '46% 48%'}}>
        <Secuencia dir={dir} f={pasa ? pasa[1] + (f % 6) : f} />
      </AbsoluteFill>
      {t < T.lluvia && <Velo lado="abajo" fuerza={0.55} alto={34} color="20,28,20" />}
      {t >= T.local && t < T.arranca && <Velo lado="abajo" fuerza={0.6} alto={40} color="8,14,10" />}
      {t >= T.arranca && t < T.final && <Velo lado="abajo" fuerza={0.62} alto={36} color="8,12,18" />}
      {t >= T.final && <Velo lado="arriba" fuerza={0.72} alto={36} color="8,10,18" />}
      <Vineta fuerza={0.26} color="8,8,14" />
      <Nota t={t} a={0.88} b={T.lluvia} dur={0.4} texto="última hoja del año" top={1490} size={138} />
      <Nota t={t} a={T.apaga} b={T.arrancala} texto="apagá las luces…" top={1480} size={140} />
      <Nota t={t} a={T.arrancala} b={T.arrancala + 1.35} texto="y arrancala" top={1480} size={170} />
      <Nota t={t} a={T.blanco} b={T.final} texto="la que viene está en blanco" top={1500} size={112} />
      {q && t >= T.escribis && t < T.final && (
        <div style={{position: 'absolute', left: 0, top: 0, width: 900, height: 1020, transformOrigin: '0 0', transform: matrizEsquinas(900, 1020, q), mixBlendMode: 'multiply'}}>
          <Nota t={t} a={T.escribis} b={99} texto="y la" top={270} size={186} color="#3B3B45" dur={0.3} rot={-3} lapiz />
          <Nota t={t} a={T.escribis + 0.28} b={99} texto="escribís vos" top={450} size={196} color="#3B3B45" rot={-3} lapiz />
        </div>
      )}
      <Nota t={t} a={T.gracias} b={T.feliz} texto="gracias por este año" top={215} size={132} />
      <Nota t={t} a={T.feliz} b={99} texto="feliz 2027" top={190} size={220} color="#FFD98A" />
      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(8,8,18,${0.94 * cierre}) 0%, rgba(8,8,18,${0.86 * cierre}) 20%, rgba(8,8,18,0) 36%)`}} />
          <CierreItera t={t} a={T.cierre + 0.2} servicio="Nos vemos el año que viene" cta="Contanos qué querés cambiar en 2027" top={1480} oscuro />
        </>
      )}
      {withAudio && <Audio src={staticFile('estudio/ultima/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, s]) => <Sequence key={id} from={Math.round(s * fps)}><Audio src={staticFile(`locucion/ultima/${id}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};
