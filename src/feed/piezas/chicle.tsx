// «El chicle que estrenó todas las cajas»: la primera compra con código de barras, contada con rayas. En cada lámina las rayas son otra cosa.
// Datos: Smithsonian Magazine y GS1 (idea de Joe Woodland en Miami Beach, enero de 1949; primera venta en Troy, Ohio, 26/6/1974, 67 centavos).
// Fotos: Pexels (arena, caja registradora), ilustrativas. El paquete es un modelo propio sin marca: scripts/feed/chicle.py.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Grano, Lamina, Marca, MONO, SANS, W} from '../base';

loadFont({family: 'Bowlby One', url: staticFile('fonts/bowlbyone.woff2')});
const HUESO = '#F6EDDA', TINTA = '#14100C', ROJO = '#E2321F', AMARILLO = '#FFC814';
const GORDA = '"Bowlby One"';

// Código UPC-A de muestra (0 12345 67890 5), con sus anchos reales.
const IZQ = '0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split(' ');
const COD = '012345678905';
const BITS = '101' + [...COD.slice(0, 6)].map((c) => IZQ[+c]).join('') + '01010' + [...COD.slice(6)].map((c) => [...IZQ[+c]].map((b) => 1 - +b).join('')).join('') + '101';
const BARRAS: [number, number][] = [];
for (let i = 0; i < 95; i++) if (BITS[i] === '1') { const u = BARRAS[BARRAS.length - 1]; if (u && u[0] + u[1] === i) u[1]++; else BARRAS.push([i, 1]); }

const Titulo: React.FC<{x?: number; y: number; w?: number; size: number; color?: string; children: React.ReactNode}> = ({x = 64, y, w = 960, size, color = TINTA, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: GORDA, fontSize: size, lineHeight: 1.02, letterSpacing: -size * 0.03, color}}>{children}</div>
);
const Texto: React.FC<{x?: number; y: number; w?: number; size?: number; color?: string; children: React.ReactNode}> = ({x = 64, y, w = 880, size = 44, color = TINTA, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: SANS, fontWeight: 600, fontSize: size, lineHeight: 1.24, letterSpacing: -size * 0.024, color}}>{children}</div>
);
const Dato: React.FC<{x: number; y: number; color?: string; size?: number; children: React.ReactNode}> = ({x, y, color = TINTA, size = 27, children}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: -0.6, color, whiteSpace: 'nowrap'}}>{children}</div>
);
/** El lector: un haz rojo que cruza la lámina a la misma altura en que cruzaría el código. */
const Laser: React.FC<{y: number}> = ({y}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y - 4, height: 8, background: '#FF2A17', boxShadow: '0 0 18px 6px rgba(255,42,23,.55), 0 0 60px 20px rgba(255,42,23,.28)'}} />
);

const Tapa: Lamina = () => {
  const m = W / 95;
  return (
    <AbsoluteFill style={{background: HUESO, overflow: 'hidden'}}>
      {BARRAS.map(([i, n]) => <div key={i} style={{position: 'absolute', left: i * m, top: 0, width: n * m, height: 846, background: TINTA}} />)}
      <Laser y={250} />
      <div style={{position: 'absolute', left: 90, top: 196, width: 900, height: 690, borderRadius: 26, background: AMARILLO, transform: 'rotate(-3deg)', boxShadow: '0 30px 60px rgba(20,10,0,.4)'}} />
      <Img src={staticFile('estudio/feed/chicle.png')} style={{position: 'absolute', width: 1130, left: -22, top: 96, maskImage: 'linear-gradient(90deg, transparent 10%, #000 16%, #000 89%, transparent 93%)', clipPath: 'inset(0 0 13% 0)'}} />
      <Titulo y={918} size={106}>Un chicle hizo el primer bip.</Titulo>
      <Texto y={1160} w={640} size={40}>La primera venta con código de barras, y lo que dejó anotado.</Texto>
      <Marca color={TINTA} uno size={40} style={{position: 'absolute', right: 64, top: 1262}} />
      <Grano o={0.12} />
    </AbsoluteFill>
  );
};

const DEDOS: [number, number, number][] = [[402, 668, 34], [508, 700, 16], [572, 684, 48], [706, 620, 26]];
const Arena: Lamina = () => (
  <AbsoluteFill style={{background: AMARILLO, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 760, overflow: 'hidden', clipPath: 'polygon(0 0, 100% 0, 100% 93%, 88% 94.5%, 71% 93.4%, 52% 96%, 33% 95%, 16% 98%, 0 97%)'}}>
      <Img src={staticFile('estudio/feed/fotos/arena.jpg')} style={{position: 'absolute', width: 2200, left: -1104, top: -946, filter: 'contrast(1.18) brightness(1.3)'}} />
    </div>
    {DEDOS.map(([x, y, w]) => <div key={x} style={{position: 'absolute', left: x, top: y, width: w, height: 930 - y, background: TINTA}} />)}
    <div style={{position: 'absolute', left: 64, top: 64, background: AMARILLO, padding: '10px 20px 12px', fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: -1, color: TINTA}}>Miami, enero de 1949</div>
    <Titulo y={950} size={62} w={990}>Hundió cuatro dedos en la arena y vio la solución.</Titulo>
    <Texto y={1160} w={950} size={37}>Joe Woodland buscaba que la caja reconociera sola cada producto. Esos surcos fueron las primeras rayas.</Texto>
    <Dato x={64} y={690} size={18} color="#fff">Foto ilustrativa</Dato>
    <Grano o={0.12} />
  </AbsoluteFill>
);

const Espera: Lamina = () => (
  <AbsoluteFill style={{background: ROJO, overflow: 'hidden'}}>
    <Titulo y={66} size={92} color={HUESO}>La idea tuvo que esperar 25 años.</Titulo>
    <Img src={staticFile('estudio/feed/codigo/caja.png')} style={{position: 'absolute', width: 880, left: -16, top: 336, filter: 'grayscale(1) contrast(1.25) brightness(1.12) drop-shadow(0 26px 30px rgba(60,0,0,.5))'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 306, background: ROJO, boxShadow: '0 -18px 26px rgba(70,0,0,.35)'}} />
    <Texto x={64} y={262} w={980} size={41} color={HUESO}>Mientras tanto, cada precio se tecleaba a mano.</Texto>
    {Array.from({length: 26}, (_, i) => {
      const ult = i === 25;
      return <div key={i} style={{position: 'absolute', left: 64 + i * 37.4, bottom: 116, width: i % 5 === 0 ? 20 : 9, height: ult ? 420 : 136, background: ult ? AMARILLO : i ? TINTA : HUESO}} />;
    })}
    <Dato x={64} y={1250} color={HUESO}>1949, la arena</Dato>
    <Dato x={800} y={1250} color={AMARILLO}>1974, el bip</Dato>
    <Grano o={0.12} />
  </AbsoluteFill>
);

const Primera: Lamina = () => (
  <AbsoluteFill style={{background: HUESO, overflow: 'hidden'}}>
    <Titulo y={66} size={84}>26 de junio de 1974, pasadas las 8.</Titulo>
    <Img src={staticFile('estudio/feed/chicle.png')} style={{position: 'absolute', width: 1560, left: -390, top: 130}} />
    <Laser y={420} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 436, background: AMARILLO}} />
    <div style={{position: 'absolute', left: 690, top: 672, width: 330, height: 214, background: '#fff', transform: 'rotate(5deg)', boxShadow: '0 4px 6px rgba(40,20,0,.3), 0 26px 40px rgba(40,20,0,.35)', display: 'grid', placeItems: 'center', fontFamily: GORDA, color: ROJO, fontSize: 124, letterSpacing: -6}}>67¢</div>
    <Texto y={990} w={950} size={49}>En un súper de Troy, Ohio, Clyde Dawson compró un paquete grande de chicles. Sharon Buchanan lo pasó por el lector y la caja supo sola qué era.</Texto>
    <Grano o={0.12} />
  </AbsoluteFill>
);

// Ventas por hora de un kiosco de ejemplo, de 8 a 22.
const HORAS = [9, 14, 11, 8, 15.5, 19, 12, 7, 9, 16, 24, 31, 27, 15];
const Dibujo: Lamina = () => (
  <AbsoluteFill style={{background: TINTA, overflow: 'hidden'}}>
    <Titulo y={66} size={84} color={HUESO}>Hoy, cada bip queda anotado.</Titulo>
    <Texto y={262} w={900} size={42} color={HUESO}>Juntalos por hora y las rayas te dibujan el día.</Texto>
    {HORAS.map((v, i) => {
      const x = 64 + i * 68.4, h = v * 19.5, pico = v === 31;
      return (
        <React.Fragment key={i}>
          {[[0, 12], [17, 5], [27, 20], [52, 8]].map(([d, w]) => <div key={d} style={{position: 'absolute', left: x + d, bottom: 236, width: w, height: h, background: pico ? AMARILLO : HUESO}} />)}
          <div style={{position: 'absolute', left: x, width: 60, bottom: 188, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 25, color: pico ? AMARILLO : HUESO}}>{i + 8}</div>
        </React.Fragment>
      );
    })}
    <Texto x={64} y={392} w={640} size={56} color={AMARILLO}><b>A las 19 se vende el doble que a las 12.</b></Texto>
    <Texto x={64} y={546} w={600} size={36} color={HUESO}>Ya sabés cuándo reponer y cuándo hace falta otra persona.</Texto>
    <Dato x={64} y={1216} color="#B9AE9B" size={24}>Ventas por hora de un kiosco de ejemplo</Dato>
    <Grano o={0.1} />
  </AbsoluteFill>
);

const Final: Lamina = () => {
  const m = 9.6;
  return (
    <AbsoluteFill style={{background: AMARILLO, overflow: 'hidden'}}>
      <Titulo y={66} size={104}>¿Qué es lo que más vendés un viernes a la tarde?</Titulo>
      <Texto y={562} w={900} size={48}>Si tu caja lo anota, lo sabés. Si no, lo estás adivinando.</Texto>
      <div style={{position: 'absolute', left: (W - 95 * m) / 2 - 40, top: 762, width: 95 * m + 80, height: 588, background: '#FFFDF6', boxShadow: '0 -10px 40px rgba(80,40,0,.22)'}}>
        {BARRAS.map(([i, n]) => <div key={i} style={{position: 'absolute', left: 40 + i * m, top: 46, width: n * m, height: 390, background: TINTA}} />)}
        <div style={{position: 'absolute', left: 40, right: 40, top: 462, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <Marca color={TINTA} size={54} />
          <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 29, letterSpacing: -0.8, color: TINTA}}>sistemas para comercios</span>
        </div>
      </div>
      <Grano o={0.12} />
    </AbsoluteFill>
  );
};
export const laminas: Lamina[] = [Tapa, Arena, Espera, Primera, Dibujo, Final];
