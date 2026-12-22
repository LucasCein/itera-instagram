// «Obra de papel» (30/12) — maqueta de papel y cartón a 12 cuadros por segundo. Escena: scripts/estudio/obra.py.
// Los textos son tiras de rotuladora: cada letra se marca de a una, al ritmo de la voz. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {CierreItera, E, tw, Vineta} from '../lib';

loadFont({family: 'Plex Mono Rotulo', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});

export const OBRA_DUR = 24 * 30;
const VOZ: [string, number][] = [['o1', 0.4], ['o2', 5.8], ['o3', 9.7], ['o4', 15.8], ['o5', 22.0], ['o6', 25.3]];
const FLASH = 17.9;
const CIERRE = 27.7;
const ROJO = '#C9281E';
const NEGRO = '#1B1B1F';
const AZUL = '#1F4FA3';

/** Tira de rotuladora: plástico brillante, letras blancas en relieve, corte dentado. a..b = segundos en pantalla. */
const Rotulo: React.FC<{t: number; a: number; b: number; texto: string; x: number; y: number; size: number; rot?: number; color?: string; vel?: number}> = ({t, a, b, texto, x, y, size, rot = 0, color = NEGRO, vel = 26}) => {
  if (t < a || t >= b) return null;
  const n = Math.min(texto.length, Math.floor((t - a) * vel) + 2);
  const paso = Math.floor(t * 6);
  const ancho = size * 0.735;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot + (random(texto + paso) - 0.5) * 0.35}deg)`, filter: 'drop-shadow(0 2px 1px rgba(0,0,0,.45)) drop-shadow(5px 14px 12px rgba(20,10,5,.4))'}}>
      <div style={{position: 'relative', height: size * 1.5, padding: `0 ${size * 0.42}px`, display: 'flex', alignItems: 'center', background: `linear-gradient(180deg, rgba(255,255,255,.34) 0%, rgba(255,255,255,.06) 16%, rgba(0,0,0,0) 50%, rgba(0,0,0,.24) 100%), ${color}`,
        clipPath: `polygon(0 0, 100% 0, calc(100% - ${size * 0.09}px) 25%, 100% 50%, calc(100% - ${size * 0.09}px) 75%, 100% 100%, 0 100%, ${size * 0.09}px 75%, 0 50%, ${size * 0.09}px 25%)`}}>
        {texto.split('').map((c, i) => (
          <span key={i} style={{width: ancho, textAlign: 'center', fontFamily: '"Plex Mono Rotulo", monospace', fontWeight: 700, fontSize: size, lineHeight: 1, color: '#FBFAF5', opacity: i < n ? 1 : 0, transform: `translateY(${(random(texto + i) - 0.5) * size * 0.05}px)`,
            textShadow: '0 -2px 1px rgba(255,255,255,.5), 0 3px 3px rgba(0,0,0,.55), 0 0 7px rgba(255,255,255,.35)'}}>{c}</span>
        ))}
      </div>
    </div>
  );
};

export const Obra: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/obra/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f12 = fondo ?? Math.floor(frame / 2);
  const t = f12 / 12;
  const marco = tw(t, 17.0, 17.3, 0, 1, E.out);
  const cierra = tw(t, FLASH - 0.25, FLASH, 0, 1, E.io);
  const m = 60 * (1 - marco) + 22 * cierra;
  const R = {x0: 70 + m, y0: 515 + m, x1: 1010 - m, y1: 1300 - m};
  const cierre = tw(t, CIERRE, CIERRE + 0.4, 1, 0, E.out);
  return (
    <AbsoluteFill style={{background: '#D8B98C'}}>
      <Img src={staticFile(`${dir}/${String(f12).padStart(4, '0')}.png`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      <Vineta fuerza={0.22} color="40,22,8" />

      {marco > 0 && t < 21.95 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 5px 5px rgba(20,10,5,.45))', opacity: marco}}>
          {([[R.x0, R.y0, 1, 1], [R.x1, R.y0, -1, 1], [R.x1, R.y1, -1, -1], [R.x0, R.y1, 1, -1]] as const).map(([x, y, a, b]) => (
            <polygon key={`${a}${b}`} fill="#FFFDF6" points={[[0, 0], [120, 3], [119, 22], [23, 21], [22, 119], [2, 120]].map(([p, q]) => `${x + a * p},${y + b * q}`).join(' ')} />
          ))}
        </svg>
      )}

      <Rotulo t={t} a={0.4} b={3} texto="UNA OBRA" x={330} y={250} size={92} rot={-2} />
      <Rotulo t={t} a={0.95} b={3} texto="SE LEVANTA" x={600} y={400} size={92} rot={1.2} color={ROJO} />
      <Rotulo t={t} a={3.05} b={5.7} texto="LADRILLOS" x={330} y={230} size={80} rot={-1.5} />
      <Rotulo t={t} a={3.65} b={5.7} texto="HIERRO" x={300} y={362} size={80} rot={1} color={AZUL} />
      <Rotulo t={t} a={4.3} b={5.7} texto="Y PAPELES" x={420} y={502} size={104} rot={-1.5} color={ROJO} />
      <Rotulo t={t} a={6.65} b={8.25} texto="FALTA UNO" x={540} y={1610} size={124} rot={-2} color={ROJO} />
      <Rotulo t={t} a={8.3} b={9.65} texto="SE FRENA TODO" x={540} y={1500} size={92} rot={1.5} />
      <Rotulo t={t} a={9.75} b={11.35} texto="¿QUIÉN TIENE" x={460} y={1440} size={92} rot={-1.5} />
      <Rotulo t={t} a={10.2} b={11.35} texto="EL REMITO?" x={620} y={1590} size={92} rot={1} color={ROJO} />
      <Rotulo t={t} a={11.4} b={12.7} texto="¿EL CAPATAZ?" x={520} y={1560} size={100} rot={-1.5} color={AZUL} />
      <Rotulo t={t} a={12.72} b={14.2} texto="¿LA CAMIONETA?" x={540} y={300} size={90} rot={1.2} />
      <Rotulo t={t} a={14.28} b={15.7} texto="¿UN PANTALÓN?" x={540} y={300} size={92} rot={-1.5} color={ROJO} />
      <Rotulo t={t} a={16.4} b={FLASH + 0.75} texto="UNA FOTO" x={540} y={330} size={118} rot={-1.5} />
      <Rotulo t={t} a={FLASH + 0.8} b={21.95} texto="Y QUEDA GUARDADO" x={540} y={330} size={76} rot={-1.5} color={AZUL} />
      <Rotulo t={t} a={19.65} b={21.95} texto="QUÉ: CEMENTO" x={430} y={1410} size={70} rot={-1} />
      <Rotulo t={t} a={20.5} b={21.95} texto="CUÁNTO: 40 BOLSAS" x={540} y={1530} size={70} rot={0.8} />
      <Rotulo t={t} a={21.0} b={21.95} texto="DE: CORRALÓN DEL SUR" x={540} y={1650} size={62} rot={-0.7} vel={40} />
      <Rotulo t={t} a={22.5} b={24.1} texto="NO SE PIERDE" x={450} y={250} size={92} rot={-1.5} />
      <Rotulo t={t} a={23.0} b={24.1} texto="NINGUNO" x={690} y={400} size={104} rot={1.2} color={ROJO} />
      <Rotulo t={t} a={24.15} b={25.15} texto="Y LA OBRA SIGUE" x={540} y={1610} size={84} rot={-1.2} color={AZUL} />
      <Rotulo t={t} a={25.35} b={26.7} texto="¿TENÉS UNA" x={355} y={130} size={76} rot={-1.5} />
      <Rotulo t={t} a={25.7} b={26.7} texto="CONSTRUCTORA?" x={450} y={250} size={80} rot={1} color={ROJO} />
      <Rotulo t={t} a={26.75} b={99} texto="ESCRIBINOS" x={360} y={130} size={76} rot={-1.5} />
      <Rotulo t={t} a={27.45} b={99} texto="«OBRA»" x={350} y={262} size={104} rot={1.2} color={ROJO} />

      {t >= FLASH && t < FLASH + 0.25 && <AbsoluteFill style={{background: '#fff', opacity: t < FLASH + 0.08 ? 0.92 : 0.4}} />}
      {t >= CIERRE && (
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${620 * cierre}px)`}}>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 -8px 16px rgba(10,5,20,.45))'}}>
            <polygon fill="#F6F1FD" points="-10,1452 170,1438 420,1456 700,1434 920,1452 1090,1440 1090,1930 -10,1930" />
          </svg>
          <CierreItera t={t} a={CIERRE + 0.1} servicio="Sistemas de compras a medida" top={1492} />
        </div>
      )}
      {withAudio && <Audio src={staticFile('estudio/obra/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, s]) => <Sequence key={id} from={Math.round(s * fps)}><Audio src={staticFile(`locucion/obra/${id}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};
