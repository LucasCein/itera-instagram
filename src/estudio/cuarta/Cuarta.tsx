// «La cuarta gorra» — la tienda real de KHAM (28/12). Escena: scripts/estudio/cuarta.py. La captura de la web se pega
// nítida sobre el tótem con las esquinas de cuarta_esquinas.py; el resaltado marca la función real: «al combinar 4 o más».
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CierreItera, E, PantallaPegada, SANS, SERIF, Secuencia, Velo, Vineta, tw} from '../lib';
import {matrizEsquinas} from '../lib/esquinas';
import ESQ_JSON from './esquinas.json';

const ESQ = ESQ_JSON as unknown as Record<string, [number, number][]>;
export const CUA_DUR = 588; // 24,5 s
const VOZ: [string, number][] = [['k1', 0.2], ['k2', 7.9], ['k3', 13.55], ['k4', 18.2]];
const CIERRE = 21.0;
const C4 = 6.1; // la cuarta toca la pila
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

/** Reedición 22/12: cuatro golpes de gorra (una por color) donde antes la web quedaba quieta. [desde (s), cuadro de origen] */
const GOLPES: [number, number][] = [[10.0, 3], [10.4, 50], [10.8, 85], [11.2, 145]];
const FIN_GOLPES = 11.6;

/** Los mensajes que nadie quiere seguir contestando: caen encima de las gorras y después los barre la respuesta. */
const MENSAJES: [string, number, boolean][] = [['¿Precio por 10?', 19.2, false], ['¿Y por 20?', 19.48, false], ['Ahora te paso la lista', 19.76, true], ['¿Mezclo colores?', 20.04, false], ['¿Sigue este precio?', 20.3, false]];
const Mensajes: React.FC<{t: number}> = ({t}) => {
  if (t < 19.15 || t > 21.05) return null;
  const sale = tw(t, 20.75, 21.0, 0, 1, E.in);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${sale * 1300}px)`}}>
      {MENSAJES.map(([texto, a, mio], i) => {
        const k = tw(t, a, a + 0.2, 0, 1, E.back);
        return t < a ? null : (
          <div key={texto} style={{position: 'absolute', [mio ? 'right' : 'left']: mio ? 70 : 70 + (i % 2) * 60, top: 520 + i * 176, transform: `scale(${0.6 + 0.4 * k})`, transformOrigin: mio ? '100% 100%' : '0 100%',
            opacity: Math.min(1, k * 2), background: mio ? '#CFF3D6' : '#FFFFFF', color: TINTA, fontFamily: SANS, fontWeight: 600, fontSize: 66, letterSpacing: -2, padding: '26px 42px 30px',
            borderRadius: mio ? '44px 44px 10px 44px' : '44px 44px 44px 10px', boxShadow: '0 22px 44px rgba(40,28,12,0.28)'}}>{texto}</div>
        );
      })}
    </div>
  );
};

export const Cuarta: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/cuarta/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const q = ESQ[String(f)];
  const cierre = tw(t, CIERRE, CIERRE + 0.6, 0, 1, E.io);
  const marca = tw(t, 11.9, 12.4, 0, 1, E.io);
  const golpe = t < FIN_GOLPES ? [...GOLPES].reverse().find(([a]) => t >= a - 0.001) : undefined;
  // al volver a la web, la cámara se mete en la frase que importa
  const zoom = golpe ? 1.42 - 0.12 * E.out((t - golpe[0]) / 0.4) : t >= FIN_GOLPES && t < 13.45 ? tw(t, FIN_GOLPES, 12.5, 1, 1.14, E.io) : 1;
  return (
    <AbsoluteFill style={{background: '#EDE7DC'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: golpe ? '50% 44%' : '50% 69%'}}>
      <Secuencia dir={dir} f={golpe ? golpe[1] + Math.floor((t - golpe[0]) * fps) : f} />
      {q && t >= 9.15 && t < 13.45 && !golpe && (
        <>
          <PantallaPegada src="estudio/cuarta/web.png" w={780} h={1090} q={q} style={{opacity: tw(t, 9.15, 9.6, 0, 1, E.io), filter: 'brightness(0.97)'}} />
          {marca > 0 && (
            <div style={{position: 'absolute', left: 0, top: 0, width: 780, height: 1090, transformOrigin: '0 0', transform: matrizEsquinas(780, 1090, q), mixBlendMode: 'multiply'}}>
              <div style={{position: 'absolute', left: 334, top: 682, width: 266 * marca, height: 46, background: '#FFE066', borderRadius: 6}} />
            </div>
          )}
        </>
      )}
      </AbsoluteFill>
      {(t < 4.75 || (t >= C4 - 0.24 && t < 7.85) || t >= 18.05) && <Velo lado="arriba" fuerza={0.92} alto={34} color="246,240,230" />}
      {t >= 4.75 && t < C4 - 0.24 && <Velo lado="abajo" fuerza={0.9} alto={36} color="246,240,230" />}
      {t >= 7.85 && t < 13.45 && <Velo lado="abajo" fuerza={0.95} alto={32} color="246,240,230" />}
      {t >= 13.45 && t < 18.05 && <Velo lado="abajo" fuerza={1} alto={50} color="246,240,230" />}
      <Vineta fuerza={0.18} color="30,22,12" />

      <Sello t={t} a={0} b={2.05} texto="Una." size={250} top={150} color={TINTA} />
      <Sello t={t} a={2.05} b={3.5} texto="Dos." size={250} top={150} color={TINTA} />
      <Sello t={t} a={3.5} b={4.75} texto="Tres." size={250} top={150} color={TINTA} />
      <Sello t={t} a={1.12} b={2.05} texto="precio minorista" size={112} top={392} color={VERDE} serif />
      <Sello t={t} a={2.8} b={3.5} texto="lo mismo" size={112} top={392} color={VERDE} serif />
      <Sello t={t} a={4.14} b={4.75} texto="lo mismo" size={112} top={392} color={VERDE} serif />
      <Sello t={t} a={4.95} b={C4 - 0.24} texto="¿Y con la cuarta?" size={124} top={1500} color={TINTA} />
      <Sello t={t} a={C4 + 0.05} b={7.85} texto="Cambia el precio" size={120} top={176} color={TINTA} />
      <Sello t={t} a={C4 + 0.72} b={7.85} texto="¡de todas!" size={190} top={296} color={VERDE} serif />
      <Sello t={t} a={8.55} b={9.75} texto="La tienda de KHAM" size={104} top={1560} color={TINTA} />
      <Sello t={t} a={10.0} b={FIN_GOLPES} texto="Modelos y colores" size={104} top={1660} color={TINTA} />
      <Sello t={t} a={11.6} b={13.45} texto="4 o más: mayorista" size={102} top={1660} color={VERDE} />
      <Sello t={t} a={13.6} b={15.55} texto="Nadie manda" size={128} top={1430} color={TINTA} />
      <Sello t={t} a={13.95} b={15.55} texto="una lista." size={172} top={1560} color={VERDE} serif />
      <Sello t={t} a={15.6} b={18.05} texto="El carrito" size={140} top={1430} color={TINTA} />
      <Sello t={t} a={16.4} b={18.05} texto="lo calcula solo." size={168} top={1570} color={VERDE} serif />
      <Mensajes t={t} />
      <Sello t={t} a={18.25} b={20.75} texto="¿Vendés por mayor?" size={104} top={210} color={TINTA} />
      <Sello t={t} a={20.85} b={99} texto="Escribinos" size={104} top={170} color={TINTA} />
      <Sello t={t} a={21.35} b={99} texto="«mayorista»" size={176} top={278} color={VERDE} serif />

      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(244,240,252,${0.97 * cierre}) 0%, rgba(244,240,252,${0.94 * cierre}) 24%, rgba(244,240,252,0) 38%)`}} />
          <CierreItera t={t} a={CIERRE + 0.2} servicio="Tiendas mayoristas a medida" top={1430} />
        </>
      )}
      {withAudio && <Audio src={staticFile('estudio/cuarta/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/cuarta2/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
