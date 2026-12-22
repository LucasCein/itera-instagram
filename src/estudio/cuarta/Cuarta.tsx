// «La cuarta gorra» — la tienda real de KHAM (28/12). Escena: scripts/estudio/cuarta.py. La captura de la web se pega
// nítida sobre el tótem con las esquinas de cuarta_esquinas.py; el resaltado marca la función real: «al combinar 4 o más».
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CierreItera, E, PantallaPegada, SANS, SERIF, Secuencia, Velo, Vineta, tw} from '../lib';
import {matrizEsquinas} from '../lib/esquinas';
import ESQ_JSON from './esquinas.json';

const ESQ = ESQ_JSON as unknown as Record<string, [number, number][]>;
export const CUA_DUR = 540; // 22,5 s
const VOZ: [string, number][] = [['k1', 0.35], ['k2', 3.7], ['k3', 7.7], ['k4', 14.7], ['k5', 18.0]];
const CIERRE = 19.2;
const TINTA = '#17201F';
const VERDE = '#0B6670';

/** Estampa: entra grande y se asienta de golpe, como un sello de precio. */
const Sello: React.FC<{t: number; a: number; b: number; texto: string; size: number; top: number; color: string; serif?: boolean}> = ({t, a, b, texto, size, top, color, serif}) => {
  if (t < a || t >= b) return null;
  const k = tw(t, a, a + 0.2, 0, 1, E.out);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top, textAlign: 'center', opacity: Math.min(1, k * 2), transform: `scale(${1.28 - 0.28 * k})`,
      fontFamily: serif ? SERIF : SANS, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : 800, fontSize: size, lineHeight: 1,
      letterSpacing: serif ? -2 : -size * 0.05, color, whiteSpace: 'nowrap'}}>{texto}</div>
  );
};

export const Cuarta: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/cuarta/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const q = ESQ[String(f)];
  const cierre = tw(t, CIERRE, CIERRE + 0.6, 0, 1, E.io);
  const marca = tw(t, 11.75, 12.35, 0, 1, E.io);
  return (
    <AbsoluteFill style={{background: '#EDE7DC'}}>
      <Secuencia dir={dir} f={f} />
      {q && t >= 9.6 && t < 14.5 && (
        <>
          <PantallaPegada src="estudio/cuarta/web.png" w={780} h={1090} q={q} style={{opacity: tw(t, 9.6, 10.1, 0, 1, E.io), filter: 'brightness(0.97)'}} />
          {marca > 0 && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 780, height: 1090, transformOrigin: '0 0', transform: matrizEsquinas(780, 1090, q), mixBlendMode: 'multiply'}}>
              <div style={{position: 'absolute', left: 334, top: 682, width: 266 * marca, height: 46, background: '#FFE066', borderRadius: 6}} />
            </div>
          )}
        </>
      )}
      {(t < 3.6 || t >= 17.75) && <Velo lado="arriba" fuerza={0.9} alto={34} color="246,240,230" />}
      {t >= 5.38 && t < 7.65 && <Velo lado="arriba" fuerza={0.92} alto={34} color="246,240,230" />}
      {t >= 3.6 && t < 5.38 && <Velo lado="abajo" fuerza={0.9} alto={36} color="246,240,230" />}
      {t >= 10.25 && t < 14.5 && <Velo lado="abajo" fuerza={0.95} alto={30} color="246,240,230" />}
      {t >= 14.5 && t < 17.75 && <Velo lado="abajo" fuerza={0.95} alto={42} color="246,240,230" />}
      <Vineta fuerza={0.18} color="30,22,12" />

      <Sello t={t} a={0.42} b={1.78} texto="Una." size={250} top={170} color={TINTA} />
      <Sello t={t} a={1.78} b={2.86} texto="Dos." size={250} top={170} color={TINTA} />
      <Sello t={t} a={2.86} b={3.6} texto="Tres." size={250} top={170} color={TINTA} />
      <Sello t={t} a={3.75} b={5.38} texto="Con la cuarta" size={138} top={1430} color={TINTA} />
      <Sello t={t} a={4.62} b={5.38} texto="pasa algo." size={176} top={1572} color={VERDE} serif />
      <Sello t={t} a={5.7} b={7.65} texto="Cambia el precio" size={120} top={196} color={TINTA} />
      <Sello t={t} a={6.45} b={7.65} texto="de todas." size={196} top={320} color={VERDE} serif />
      <Sello t={t} a={10.4} b={14.5} texto="La tienda que hicimos para KHAM" size={58} top={1690} color={TINTA} />
      <Sello t={t} a={14.72} b={17.75} texto="Sin pedir la lista." size={112} top={1420} color={TINTA} />
      <Sello t={t} a={16.42} b={17.75} texto="Sin esperar respuesta." size={122} top={1552} color={VERDE} serif />
      <Sello t={t} a={18.05} b={99} texto="¿Vendés por mayor?" size={104} top={180} color={TINTA} />
      <Sello t={t} a={19.35} b={99} texto="Hagamos la tuya." size={150} top={296} color={VERDE} serif />

      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(244,240,252,${0.97 * cierre}) 0%, rgba(244,240,252,${0.94 * cierre}) 24%, rgba(244,240,252,0) 38%)`}} />
          <CierreItera t={t} a={CIERRE + 0.2} servicio="Tiendas mayoristas a medida" top={1430} />
        </>
      )}
      {withAudio && <Audio src={staticFile('estudio/cuarta/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/cuarta/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
