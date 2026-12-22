// Imágenes festivas en collage (1080×1350): fin de año, año nuevo y Reyes. Recortes: scripts/estudio/festivas_recortes.py.
// Salida: npx remotion still src/index.ts FestivaCollage queue/DIA/post.jpg --props='{"dia":"fin"}'
import React from 'react';
import {AbsoluteFill, Img, random, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../brand';
import {ISO_A, ISO_B, SANS} from '../estudio/lib';
import {ANTON, C, circulo, MARCADOR, Papel, Textura, Tira} from '../estudio/bruno/piezas';

loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});

const Foto: React.FC<{img: string; x: number; y: number; w: number; rot?: number}> = ({img, x, y, w, rot = 0}) => (
  <Img src={staticFile(`estudio/festivas/${img}`)} style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(0 2px 2px rgba(15,8,5,.45)) drop-shadow(6px 18px 16px rgba(15,8,5,.4))'}} />
);

const Marca: React.FC<{color: string}> = ({color}) => (
  <div style={{position: 'absolute', right: 58, bottom: 48, display: 'flex', alignItems: 'center', gap: 13, fontFamily: SANS, fontWeight: 700, fontSize: 48, letterSpacing: -1.8, color}}>
    <svg viewBox="0 0 48 48" width={54} height={54}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke={color === C.crema ? '#B49AFF' : '#663ADA'} /><path d={ISO_B} stroke={color === C.crema ? '#E2D6FF' : '#382078'} /></g></svg>
    Ítera
  </div>
);

/** Fuego artificial de papel: tiras finas pegadas en ronda. */
const Fuego: React.FC<{x: number; y: number; r: number; n: number; colores: string[]; seed: string}> = ({x, y, r, n, colores, seed}) => (
  <svg width={1080} height={1350} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 6px 5px rgba(5,5,20,.45))'}}>
    {Array.from({length: n}, (_, i) => {
      const a = (i / n) * 360 + random(seed + i) * 6;
      const l = r * (i % 2 ? 0.72 : 1) * (0.92 + random(seed + 'l' + i) * 0.16);
      return <polygon key={i} points={`${r * 0.24},-4 ${l},-${9 + random(seed + 'g' + i) * 5} ${l + 12},4 ${l - 6},12 ${r * 0.24},5`} fill={colores[i % colores.length]} transform={`translate(${x} ${y}) rotate(${a})`} />;
    })}
  </svg>
);

const Fin: React.FC = () => (
  <AbsoluteFill style={{background: C.noche}}>
    <Textura />
    <Fuego x={215} y={520} r={250} n={26} colores={[C.mostaza, C.tomate]} seed="f1" />
    <Fuego x={885} y={440} r={205} n={22} colores={[C.lavanda, C.cielo]} seed="f2" />
    <Fuego x={905} y={905} r={130} n={18} colores={[C.menta, C.mostaza]} seed="f3" />
    <Foto img="brindis.png" x={540} y={290} w={1084} />
    <Papel pts={[[-40, 1228], [250, 1212], [560, 1232], [860, 1210], [1130, 1226], [1130, 1420], [-40, 1420]]} color={C.crema} />
    <Tira u={9} a={0} texto="CHIN CHIN" x={540} y={168} size={232} rot={-3} seed="chin" />
    <Tira u={9} a={0} texto="por todo lo que remaste este año" x={540} y={1128} size={52} rot={-1.5} marcador fondo={C.mostaza} />
    <div style={{position: 'absolute', left: 64, bottom: 54, fontFamily: SANS, fontWeight: 650, fontSize: 38, letterSpacing: -0.8, color: C.tinta}}>Feliz fin de año</div>
    <Marca color={C.tinta} />
  </AbsoluteFill>
);

const Nuevo: React.FC = () => (
  <AbsoluteFill style={{background: C.tomate}}>
    <Textura />
    {Array.from({length: 46}, (_, i) => {
      const [x, y, r] = [random('x' + i) * 1080, random('y' + i) * 1190, random('r' + i) * 360];
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: 22 + random('w' + i) * 26, height: 14 + random('h' + i) * 12, background: [C.mostaza, C.crema, C.cielo, C.menta, C.lavanda][i % 5], transform: `rotate(${r}deg)`, boxShadow: '0 5px 5px rgba(60,10,0,.35)'}} />;
    })}
    {[5.5, 3, -2].map((r, i) => <div key={r} style={{position: 'absolute', left: 190, top: 150, width: 700, height: 860, background: ['#E9DFCB', '#F2EAD9', C.crema][i], transform: `rotate(${r}deg)`, boxShadow: '4px 16px 24px rgba(60,10,0,.4)'}} />)}
    <div style={{position: 'absolute', left: 190, top: 150, width: 700, height: 860, transform: 'rotate(-2deg)', textAlign: 'center', color: C.tinta}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, background: C.tinta, color: C.crema, fontFamily: ANTON, fontSize: 80, lineHeight: '148px', letterSpacing: 2}}>ENERO 2027</div>
      {[80, 620].map((x) => <div key={x} style={{position: 'absolute', left: x - 21, top: 26, width: 42, height: 42, borderRadius: 21, background: '#5A0F06', boxShadow: 'inset 0 5px 6px rgba(0,0,0,.6)'}} />)}
      <div style={{position: 'absolute', left: 0, right: 0, top: 172, fontFamily: ANTON, fontSize: 560, lineHeight: '640px', color: C.tomate}}>1</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, fontFamily: MARCADOR, fontSize: 50}}>viernes, feriado, siesta</div>
      <Textura fuerza={0.6} />
    </div>
    <Tira u={9} a={0} texto="PÁGINA 1 DE 365" x={540} y={1090} size={138} rot={2} fondo={C.mostaza} />
    <div style={{position: 'absolute', left: 64, bottom: 54, fontFamily: SANS, fontWeight: 650, fontSize: 38, letterSpacing: -0.8, color: C.crema}}>Feliz año nuevo</div>
    <Marca color={C.crema} />
  </AbsoluteFill>
);

const estrella = (x: number, y: number, r: number): [number, number][] => Array.from({length: 16}, (_, i) => {
  const q = i % 2 ? r * 0.36 : i % 4 ? r * 0.62 : r;
  return [x + Math.sin((i / 16) * Math.PI * 2) * q, y - Math.cos((i / 16) * Math.PI * 2) * q];
});

const Reyes: React.FC = () => (
  <AbsoluteFill style={{background: '#2E7D74'}}>
    <Textura />
    <Papel pts={circulo(360, 900, 500, 'luz')} color="#3F9488" sombra={4} />
    <Papel pts={estrella(905, 190, 130)} color={C.mostaza} />
    <Papel pts={[[-40, 1085], [360, 1060], [760, 1092], [1130, 1066], [1130, 1420], [-40, 1420]]} color={C.kraft} />
    <div style={{position: 'absolute', left: 560, top: 468, width: 462, height: 440, background: C.crema, transform: 'rotate(5deg)', boxShadow: '6px 18px 24px rgba(5,30,25,.45)', padding: '34px 36px', boxSizing: 'border-box', fontFamily: MARCADOR, color: C.tinta, fontSize: 41, lineHeight: 1.3}}>
      Queridos Reyes:<br />
      <span style={{color: C.tomate}}>1.</span> Más tiempo<br />
      <span style={{color: C.tomate}}>2.</span> Menos mensajes de madrugada<br />
      <span style={{color: C.tomate}}>3.</span> Una siesta
      <Textura fuerza={0.55} />
    </div>
    <Foto img="zapatos.png" x={385} y={742} w={690} rot={-3} />
    <svg width={1080} height={1350} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 5px 4px rgba(20,25,5,.4))'}}>
      {Array.from({length: 30}, (_, i) => {
        const x = 800 + random('p' + i) * 190;
        const dx = (random('q' + i) - 0.5) * 130;
        return <polygon key={i} points={`${x - 8},1180 ${x + dx},${1010 + random('t' + i) * 90} ${x + 8},1182`} fill={['#7FB05A', '#5E9443', '#A5C978'][i % 3]} />;
      })}
    </svg>
    <Tira u={9} a={0} texto="YA DEJÉ" x={330} y={150} size={170} rot={-3} />
    <Tira u={9} a={0} texto="LOS ZAPATOS" x={478} y={345} size={160} rot={1.5} fondo={C.tomate} color={C.crema} />
    <div style={{position: 'absolute', left: 64, bottom: 54, fontFamily: SANS, fontWeight: 650, fontSize: 38, letterSpacing: -0.8, color: C.tinta}}>Feliz Día de Reyes</div>
    <Marca color={C.tinta} />
  </AbsoluteFill>
);

export const FestivaCollage: React.FC<{dia: 'fin' | 'nuevo' | 'reyes'}> = ({dia}) => ({fin: <Fin />, nuevo: <Nuevo />, reyes: <Reyes />}[dia]);
