// «El carrito» — abandono del carrito (29/12). Escena: scripts/estudio/carrito.py. El chango habla en primera persona:
// sus frases aparecen palabra por palabra, como un pensamiento. Los carteles de las trabas son físicos, están en la escena.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CierreItera, E, SANS, SERIF, Secuencia, Velo, Vineta, tw} from '../lib';

export const CARRITO_DUR = 552; // 23 s
const VOZ: [string, number][] = [['c1', 0.5], ['c2', 3.2], ['c3', 7.2], ['c4', 13.7], ['c5', 18.1]];
const CIERRE = 20.2;
const ABRE = 1.55;
const CREMA = '#FFF1DC';
const AMBAR = '#FFC27A';

const Pensamiento: React.FC<{t: number; a: number; b: number; texto: string; size: number; top: number; paso?: number; color?: string; sans?: boolean}> = ({t, a, b, texto, size, top, paso = 0.16, color = CREMA, sans}) => {
  if (t < a || t >= b) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', fontFamily: sans ? SANS : SERIF, fontStyle: sans ? 'normal' : 'italic', fontWeight: sans ? 700 : 400,
      fontSize: size, lineHeight: 1.02, letterSpacing: sans ? -size * 0.04 : -1.5, color, textShadow: '0 4px 34px rgba(4,8,12,.6)'}}>
      {texto.split(' ').map((p, i) => {
        const k = tw(t, a + i * paso, a + i * paso + 0.35, 0, 1, E.out);
        return <span key={i} style={{display: 'inline-block', marginRight: '0.24em', opacity: k, transform: `translateY(${(1 - k) * 22}px)`, filter: `blur(${(1 - k) * 8}px)`}}>{p}</span>;
      })}
    </div>
  );
};

export const Carrito: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/carrito/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const cierre = tw(t, CIERRE, CIERRE + 0.6, 0, 1, E.io);
  const noche = '6,11,16';
  return (
    <AbsoluteFill style={{background: '#070C10'}}>
      {/* Arranque: primero se cierran las barreras y recién después se ve el chango solo (retención, 27/12). */}
      <AbsoluteFill style={t < ABRE ? {transform: `scale(${1.3 - 0.08 * t})`, transformOrigin: '52% 48%'} : t < 3.1 ? {transform: `scale(${1.55 - 0.3 * tw(t, ABRE, 3.1)})`, transformOrigin: '40% 52%'} : undefined}>
        <Secuencia dir={dir} f={t < ABRE ? 226 + f : f} brillo={t < 3.1 ? 1.18 : 1} />
      </AbsoluteFill>
      {t < 3.1 && <Velo lado="abajo" fuerza={0.75} alto={36} color={noche} />}
      {t >= 3.1 && t < 7 && <Velo lado="arriba" fuerza={0.8} alto={34} color={noche} />}
      {t >= 13.6 && t < 16 && <Velo lado="abajo" fuerza={0.75} alto={40} color={noche} />}
      {t >= 16 && <Velo lado="arriba" fuerza={0.8} alto={36} color={noche} />}
      <Vineta fuerza={0.4} color={noche} />

      <Pensamiento t={t} a={0.3} b={3.1} texto="Me dijo que volvía enseguida." size={124} top={1420} paso={0.2} />
      <Pensamiento t={t} a={3.3} b={7} texto="Ya había elegido el talle." size={104} top={150} paso={0.18} />
      <Pensamiento t={t} a={5.25} b={7} texto="El color." size={104} top={270} />
      <Pensamiento t={t} a={6.45} b={7} texto="Todo." size={150} top={385} color={AMBAR} />
      <Pensamiento t={t} a={13.75} b={16} texto="Muchas veces" size={96} top={1390} sans />
      <Pensamiento t={t} a={14.85} b={16} texto="no es el precio." size={150} top={1505} />
      <Pensamiento t={t} a={16.62} b={18} texto="Son las vueltas." size={168} top={200} color={AMBAR} />
      <Pensamiento t={t} a={18.2} b={99} texto="Tiendas online donde" size={86} top={175} sans />
      <Pensamiento t={t} a={19.3} b={99} texto="comprar es fácil." size={138} top={272} color={AMBAR} />

      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(${noche},${0.96 * cierre}) 0%, rgba(${noche},${0.9 * cierre}) 22%, rgba(${noche},0) 38%)`}} />
          <CierreItera t={t} a={CIERRE + 0.2} servicio="Tiendas online a medida" top={1450} oscuro />
        </>
      )}
      {withAudio && <Audio src={staticFile('estudio/carrito/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/carrito/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
