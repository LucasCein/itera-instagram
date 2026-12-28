// «Nadie te atendía»: la historia del primer autoservicio, contada con una foto real de 1917 y sus cartelitos colgados.
// Datos: Smithsonian Magazine y Time (Memphis, septiembre de 1916; 605 productos; nueve locales al año). Foto: Library of Congress, dominio público.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Grano, Lamina, Marca, SANS, W} from '../base';

loadFont({family: 'Caprasimo', url: staticFile('fonts/caprasimo.woff2')});
const MANTECA = '#F7DF9C', TINTA = '#1B1410', AZUL = '#2238B8', PAPEL = '#FFF9EA';
const GORDA = 'Caprasimo';
const FOTO = staticFile('estudio/feed/fotos/almacen.jpg'); // 1536×1245

/** La foto impresa sobre el papel manteca. w = ancho total; x, y = corrimiento. */
const Foto: React.FC<{w: number; x: number; y: number; alto?: number; top?: number; fondo?: string}> = ({w, x, y, alto = 1350, top = 0, fondo = MANTECA}) => (
  <div style={{position: 'absolute', left: 0, top, width: W, height: alto, overflow: 'hidden', background: fondo}}>
    <Img src={FOTO} style={{position: 'absolute', width: w, left: x, top: y, mixBlendMode: 'multiply', filter: 'contrast(1.12) brightness(1.12)'}} />
  </div>
);
/** Cartelito redondo colgado de su alambre, como los de la foto. */
const Cartel: React.FC<{x: number; y: number; d: number; desde?: number; r?: number; fondo?: string; color?: string; size?: number; children: React.ReactNode}> = ({x, y, d, desde = -20, r = 0, fondo = PAPEL, color = TINTA, size, children}) => (
  <div style={{position: 'absolute', left: x, top: desde, width: d, height: y - desde + d, transform: `rotate(${r}deg)`, transformOrigin: '50% 0'}}>
    <div style={{position: 'absolute', left: d / 2 - 3, top: 0, width: 6, height: y - desde + d * 0.075, background: 'linear-gradient(90deg, #6d6256, #e9e0cf 45%, #4c443b)', boxShadow: '7px 9px 8px rgba(20,10,0,.35)'}} />
    <div style={{position: 'absolute', left: 0, bottom: 0, width: d, height: d, borderRadius: '50%', background: `radial-gradient(circle at 36% 28%, rgba(255,255,255,.35), transparent 55%), ${fondo}`, boxShadow: '0 5px 8px rgba(20,10,0,.35), 0 34px 54px rgba(20,10,0,.42)', display: 'grid', placeItems: 'center', color, fontFamily: GORDA, fontSize: size ?? d * 0.24, lineHeight: 0.95, textAlign: 'center'}}>
      <div style={{position: 'absolute', inset: d * 0.035, borderRadius: '50%', border: `${Math.max(2, d * 0.008)}px solid ${color}`, opacity: 0.55}} />
      <div style={{position: 'absolute', left: d / 2 - d * 0.03, top: d * 0.055, width: d * 0.06, height: d * 0.06, borderRadius: '50%', background: '#3a2f25', boxShadow: 'inset 0 3px 4px rgba(0,0,0,.6)'}} />
      <div style={{paddingTop: d * 0.05}}>{children}</div>
    </div>
    <div style={{position: 'absolute', left: d / 2 - 3, top: y - desde, width: 6, height: d * 0.085, background: 'linear-gradient(90deg, #6d6256, #e9e0cf 45%, #4c443b)'}} />
  </div>
);
const Titulo: React.FC<{x?: number; y: number; w?: number; size: number; color?: string; children: React.ReactNode}> = ({x = 72, y, w = 936, size, color = TINTA, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: GORDA, fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.02, color}}>{children}</div>
);
const Texto: React.FC<{x?: number; y: number; w?: number; size?: number; color?: string; children: React.ReactNode}> = ({x = 72, y, w = 860, size = 46, color = TINTA, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: SANS, fontWeight: 600, fontSize: size, lineHeight: 1.22, letterSpacing: -size * 0.026, color}}>{children}</div>
);

const Tapa: Lamina = () => (
  <AbsoluteFill style={{background: MANTECA}}>
    <Foto w={1640} x={-535} y={-70} alto={838} />
    <Cartel x={548} y={220} d={470} r={-2.5} fondo={AZUL} color={MANTECA} size={150}>1916</Cartel>
    <Titulo y={884} size={116}>El almacén donde nadie te atendía.</Titulo>
    <Marca color={TINTA} uno size={40} style={{position: 'absolute', right: 72, top: 1262}} />
    <Grano o={0.16} />
  </AbsoluteFill>
);
const LISTA = ['harina', 'azúcar, 2 kilos', 'cacao (¿cuál hay?)', 'jabón (¿a cuánto?)', 'té'];
const Antes: Lamina = () => (
  <AbsoluteFill style={{background: AZUL}}>
    <Foto w={1760} x={-60} y={-180} alto={560} fondo="#D9C48A" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 540, height: 46, background: '#3D55DD', boxShadow: '0 -18px 34px rgba(10,5,0,.5)'}} />
    <div style={{position: 'absolute', left: 548, top: 474, width: 466, height: 640, background: PAPEL, transform: 'rotate(5deg)', boxShadow: '0 4px 6px rgba(0,0,30,.3), 0 40px 60px rgba(0,0,40,.45)', padding: '44px 40px', boxSizing: 'border-box', fontFamily: 'Caveat', fontWeight: 700, fontSize: 58, lineHeight: '88px', color: '#22307d', backgroundImage: 'repeating-linear-gradient(transparent 0 86px, rgba(40,60,150,.18) 86px 88px)', backgroundPosition: '0 36px'}}>
      {LISTA.map((t) => <div key={t} style={{whiteSpace: 'nowrap'}}>{t}</div>)}
    </div>
    <Titulo y={680} w={470} size={92} color={MANTECA}>Antes, comprar era pedir.</Titulo>
    <Texto y={1146} w={900} color={PAPEL}>Le dabas la lista a un empleado y él buscaba todo. Vos esperabas del otro lado del mostrador.</Texto>
    <Grano o={0.14} />
  </AbsoluteFill>
);
const Seiscientos: Lamina = () => (
  <AbsoluteFill style={{background: MANTECA}}>
    <Titulo y={84} size={92} w={900}>Un tal Clarence Saunders sacó el mostrador.</Titulo>
    <div style={{position: 'absolute', left: 40, top: 372, width: 1000, fontFamily: GORDA, fontSize: 590, lineHeight: 0.95, letterSpacing: -26, textAlign: 'center', color: 'transparent', backgroundImage: `url(${FOTO})`, backgroundSize: '1330px auto', backgroundPosition: '-180px -170px', WebkitBackgroundClip: 'text', backgroundClip: 'text', filter: 'sepia(.35) contrast(1.05)'}}>605</div>
    <Titulo y={936} size={58} color={AZUL} w={990}>productos al alcance de la mano.</Titulo>
    <Texto y={1062} w={900}>Memphis, septiembre de 1916. Agarrabas una canasta, recorrías cuatro pasillos y elegías solo.</Texto>
    <Grano o={0.14} />
  </AbsoluteFill>
);
const Cartelitos: Lamina = () => (
  <AbsoluteFill style={{background: MANTECA}}>
    <Foto w={2680} x={-1585} y={-330} alto={870} />
    <Cartel x={722} y={596} d={300} r={-3} fondo={AZUL} color={MANTECA} size={54}>9 locales<br />al año</Cartel>
    <Titulo y={920} size={88} w={640}>Mirá la foto: todo tiene su cartel.</Titulo>
    <Texto y={1206} w={620} size={33}>Uno de sus locales en 1917. Library of Congress, dominio público.</Texto>
    <Grano o={0.16} />
  </AbsoluteFill>
);
const Hoy: Lamina = () => (
  <AbsoluteFill style={{background: AZUL}}>
    <Titulo y={70} size={96} color={MANTECA}>110 años después, el estante cabe en la mano.</Titulo>
    <div style={{position: 'absolute', left: 316, top: 500, width: 560, height: 1100, borderRadius: 74, background: '#0d0c0f', padding: 14, boxSizing: 'border-box', transform: 'rotate(-3deg)', boxShadow: '0 50px 80px rgba(0,0,40,.55), inset 0 0 0 3px #45434d'}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 62, overflow: 'hidden', background: '#fff'}}><Img src={staticFile('estudio/feed/grabaciones/kham/0150.jpg')} style={{width: '100%', marginTop: 34}} /></div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 412, height: 30, background: MANTECA, boxShadow: '0 16px 24px rgba(0,0,40,.4)'}} />
    <Cartel x={70} y={640} d={250} desde={440} r={3} size={54}>el<br />precio</Cartel>
    <Cartel x={812} y={900} d={236} desde={440} r={0} size={44}>cuántas llevás</Cartel>
    <Cartel x={800} y={560} d={224} desde={440} r={-3} size={46}>el talle</Cartel>
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: MANTECA}} />
    <Texto y={1230} w={940} size={42}>KHAM, una tienda de gorras que hicimos en Ítera.</Texto>
    <Grano o={0.1} />
  </AbsoluteFill>
);
const Final: Lamina = () => (
  <AbsoluteFill style={{background: MANTECA}}>
    <Cartel x={60} y={150} d={270} r={2} fondo={AZUL} color={MANTECA} size={74}>elegir</Cartel>
    <Cartel x={318} y={318} d={270} r={-2} size={50}>reservar</Cartel>
    <Cartel x={574} y={110} d={270} r={1.5} fondo={TINTA} color={MANTECA} size={74}>pagar</Cartel>
    <Cartel x={774} y={350} d={270} r={-2} fondo={AZUL} color={MANTECA} size={46}>repetir el pedido</Cartel>
    <Titulo y={716} size={104}>¿Qué podría hacer solo tu cliente?</Titulo>
    <Texto y={980} w={860}>Sacar el mostrador no fue atender menos. Fue dejar que cada uno compre a su ritmo.</Texto>
    <Marca color={TINTA} uno size={48} style={{position: 'absolute', left: 72, top: 1238}} />
    <Grano o={0.14} />
  </AbsoluteFill>
);
export const laminas: Lamina[] = [Tapa, Antes, Seiscientos, Cartelitos, Hoy, Final];
