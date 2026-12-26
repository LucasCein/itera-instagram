// «Qué pasa cuando tocás Pagar» (13/1) — educativo, serie «La tecnología que no estás aprovechando».
// Cuento ilustrado de noche en un solo recorrido: la compra sale corriendo del botón, pasa dos puertas y vuelve con el sí.
// Dibujo a 12 cuadros por segundo, cámara a 24. Concepto: CONCEPTO.md. Personajes y decorados: dibujo.tsx.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, tw} from '../lib';
import {Vol, rect} from '../mesa/dibujo';
import {Banco, Compra, Defs, Garita, K, Negocio, Pulgar, Rueda, Telefono} from './dibujo';
import Q from './tiempos.json';

loadFont({family: 'Anton', url: staticFile('fonts/anton.woff2'), weight: '400'});
loadFont({family: 'Caveat', url: staticFile('fonts/caveat.woff2'), weight: '700'});
loadFont({family: 'Gochi Hand', url: staticFile('fonts/gochihand.woff2'), weight: '400'});
export const PAGAR_DUR = Math.round(Q.dur * 24);

const GAR = 1560, BAN = 3560, NEG = -1900;
const SELLO = BAN - 530;                       // debajo del brazo que sella
const a12 = (t: number) => Math.floor(t * 12 + 0.001) / 12;
type Clave = [number, ...number[]];
/** Interpola una lista de claves [segundo, valores…] con aceleración suave entre una y otra. */
const claves = (t: number, k: Clave[], e = E.io) => {
  let i = 0;
  while (i < k.length - 2 && t >= k[i + 1][0]) i++;
  return k[i].slice(1).map((v, j) => tw(t, k[i][0], Math.max(k[i][0] + 0.01, k[i + 1][0]), v, k[i + 1][j + 1], e));
};
const suave = (x: number) => x;

// ------------------------------------------------------------------ recorrido
const RUTA: Clave[] = [[Q.sale, 60], [Q.sale + 0.62, 560], [Q.garita, GAR - 420], [Q.barrera + 0.15, GAR - 420], [Q.banco, SELLO], [Q.vuelve, SELLO], [Q.negocio, NEG + 385], [Q.no, NEG + 385]];
const RUTA_NO: Clave[] = [[Q.no, SELLO], [Q.noVuelve, SELLO], [Q.noNegocio, SELLO - 330], [Q.telefono, SELLO - 420]];

const camara = (t: number): number[] => {
  if (t >= Q.telefono) return claves(t, [[Q.telefono, 0, -560, 0.92], [Q.ok + 0.25, 0, -520, 0.98], [Q.freno, 0, -480, 1.02], [Q.final + 0.5, 0, -400, 1.2], [Q.dur, 0, -392, 1.24]]);
  if (t >= Q.noNegocio) return claves(t, [[Q.noNegocio, NEG + 20, -560, 0.94], [Q.telefono, NEG - 20, -540, 1.0]]);
  if (t >= Q.no) return claves(t, [[Q.no, BAN - 250, -500, 0.86], [Q.noVuelve, BAN - 330, -430, 0.98], [Q.noNegocio, BAN - 420, -400, 1.02]]);
  return claves(t, [
    [0, 10, -330, 1.5], [Q.toca, 0, -330, 1.62], [Q.sale, 0, -330, 1.5], [Q.sale + 0.62, 420, -470, 0.95], [Q.garita, GAR - 120, -470, 0.92], [Q.barrera, GAR - 210, -430, 1.04], [Q.barrera + 0.3, GAR - 180, -430, 1.0],
    [Q.banco, BAN - 260, -520, 0.84], [8.05, BAN - 230, -520, 0.88], [9.0, BAN - 75, -610, 1.14], [Q.sella - 0.4, BAN - 70, -615, 1.2], [Q.sella - 0.12, BAN - 300, -480, 0.96], [Q.sella + 0.12, BAN - 400, -400, 1.06], [Q.vuelve, BAN - 420, -400, 1.02], [Q.negocio, NEG + 60, -560, 0.86], [Q.escribe + 0.2, NEG - 60, -480, 1.05], [Q.stock - 0.1, NEG - 50, -480, 1.06], [Q.stock + 0.3, NEG + 130, -560, 1.02], [Q.no, NEG + 130, -560, 1.05],
  ]);
};

// ------------------------------------------------------------------ mundo
const azar = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const loma = (y: number, amp: number, per: number, fase: number) => { let d = `M-1200 1920 L-1200 ${y}`; for (let x = -1200; x <= 3000; x += 100) d += ` L${x} ${y + Math.sin(x / per + fase) * amp + Math.sin(x / (per * 0.43) + fase * 2) * amp * 0.4}`; return d + ' L3000 1920Z'; };
const Cielo: React.FC<{t: number; cx: number; lluvia: number}> = ({t, cx, lluvia}) => (
  <g>
    <defs>
      <linearGradient id="cie" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={lluvia ? '#141D2E' : '#0C1C38'} /><stop offset="0.45" stopColor={lluvia ? '#2A3B50' : '#1B4A68'} /><stop offset="0.75" stopColor={lluvia ? '#4A5E70' : '#5A9C98'} /><stop offset="0.9" stopColor={lluvia ? '#5D6C78' : '#F0B27E'} /></linearGradient>
    </defs>
    <rect x={-400} y={-300} width={1900} height={2500} fill="url(#cie)" />
    {!lluvia && Array.from({length: 70}, (_, i) => <circle key={i} cx={((azar(i) * 1500 - cx * 0.03) % 1500 + 1500) % 1500 - 200} cy={azar(i + 90) * 900 - 60} r={1.5 + azar(i + 200) * 3.4} fill="#FFF3CF" opacity={0.45 + 0.5 * Math.sin(t * (1 + azar(i) * 2) + i)} />)}
    {!lluvia && <g transform={`translate(${840 - cx * 0.03} 330)`}><circle r={210} fill="#FFE9B5" opacity={0.22} style={{filter: 'blur(40px)'}} /><Vol d="M-84 0 a84 84 0 1 0 168 0 a84 84 0 1 0 -168 0Z" c="#FFF3D0" s="#D9A86C" l="#FFF" dx={-18} b={16}><circle cx={-26} cy={-18} r={15} fill="#E8C68C" opacity={0.7} /><circle cx={24} cy={26} r={22} fill="#E8C68C" opacity={0.6} /><circle cx={20} cy={-40} r={9} fill="#E8C68C" opacity={0.6} /></Vol></g>}
    {[0, 1, 2, 3].map((i) => { const x = ((i * 560 + t * 9 - cx * 0.07) % 2100 + 2100) % 2100 - 400; return <g key={i} transform={`translate(${x} ${300 + i * 130 - 90 * (i % 2)}) scale(${1 + (i % 3) * 0.3})`} opacity={lluvia ? 0.85 : 0.5}><path d="M-160 30 C-190 -20 -120 -50 -90 -34 C-70 -84 20 -84 40 -40 C90 -66 150 -20 130 30Z" fill={lluvia ? '#22303F' : '#6FB0B2'} style={{filter: 'blur(5px)'}} /></g>; })}
    <g transform={`translate(${-(((cx * 0.12) % 1500) + 1500) % 1500 / 1} 0)`}>{[0, 1500].map((q) => <g key={q} transform={`translate(${q} 0)`}><path d="M0 1240 C200 1080 380 1090 560 1190 C740 1060 980 1020 1140 1160 C1290 1090 1400 1130 1500 1240 V1920 H0Z" fill={lluvia ? '#2F4354' : '#3C7F88'} /></g>)}</g>
  </g>
);
/** Pueblo lejano con ventanas prendidas (paralaje 0,45). */
const Pueblo: React.FC<{cx: number; z: number; lluvia: number}> = ({cx, lluvia}) => (
  <g transform={`translate(${-cx * 0.45} 0)`}>
    {Array.from({length: 40}, (_, i) => {
      const x = -1700 + i * 118, h = 90 + azar(i) * 170, w = 78 + azar(i + 40) * 44, y = 1318;
      return <g key={i}><Vol d={`M${x} ${y} V${y - h} L${x + w / 2} ${y - h - 46} L${x + w} ${y - h} V${y}Z`} c={lluvia ? '#2A3C4E' : '#25607A'} s={lluvia ? '#1A2836' : '#123A56'} l={lluvia ? undefined : '#7FC4C4'} dx={-8} b={6} rim={4} />{Array.from({length: Math.floor(h / 52)}, (_, j) => azar(i * 7 + j) > 0.4 && <g key={j}><rect x={x + 18 + (j % 2) * 26} y={y - h + 20 + j * 46} width={18} height={24} rx={3} fill={K.luz} opacity={lluvia ? 0.4 : 0.95} /></g>)}</g>;
    })}
    <path d={loma(1300, 16, 210, 1).replace('M-1200', 'M-2400').replace('L-1200', 'L-2400')} fill={lluvia ? '#1C2C3A' : '#17455A'} />
  </g>
);
const Piso: React.FC<{cx: number}> = ({cx}) => {
  const x0 = Math.floor((cx - 1100) / 260) * 260;
  return (
    <g>
      <rect x={cx - 1400} y={-14} width={2800} height={1500} fill={K.tierra} /><path d={`M${cx - 1400} -12 H${cx + 1400}`} stroke="#5FA7A4" strokeWidth={10} opacity={0.8} />
      <rect x={cx - 1400} y={0} width={2800} height={86} fill="#173A52" />
      {Array.from({length: 10}, (_, i) => { const x = x0 + i * 260; return <g key={x}><path d={`M${x} 6 L${x - 26} 84`} stroke={K.tierra} strokeWidth={7} opacity={0.8} />{[0, 1, 2].map((j) => <ellipse key={j} cx={x + azar(x + j) * 240} cy={150 + azar(x * 2 + j) * 330} rx={16 + azar(x + j * 3) * 34} ry={11 + azar(x + j * 5) * 16} fill="#1B3C56" />)}<path d={`M${x + 90} -10 q-14 -46 -34 -58 M${x + 96} -10 q0 -56 8 -76 M${x + 102} -10 q14 -40 38 -52`} stroke="#3F8A86" strokeWidth={8} fill="none" strokeLinecap="round" /></g>; })}
      {/* cable enterrado: por ahí viaja todo en la vida real */}
      <path d={`M${cx - 1400} 250 ${Array.from({length: 14}, (_, i) => `q100 ${i % 2 ? -46 : 46} 200 0`).join(' ')}`} stroke="#2B6C7E" strokeWidth={26} fill="none" /><path d={`M${cx - 1400} 246 ${Array.from({length: 14}, (_, i) => `q100 ${i % 2 ? -46 : 46} 200 0`).join(' ')}`} stroke="#6FC4C2" strokeWidth={6} fill="none" opacity={0.7} />
    </g>
  );
};
const Postes: React.FC<{t: number}> = ({t}) => (
  <g>{[-1080, -780, 760, 2140, 2560].map((x, i) => <g key={x} transform={`translate(${x} 0)`}><Vol d={rect(-13, -760, 26, 760, 6)} c="#5B4A5C" s="#231B33" l="#C99B9A" dx={-6} b={4} /><Vol d={rect(-92, -720, 184, 20, 6)} c="#5B4A5C" s="#231B33" dy={-5} />
    <path d={`M0 -700 H70 Q92 -700 92 -676`} stroke="#231B33" strokeWidth={9} fill="none" /><circle cx={92} cy={-640} r={170} fill={K.luz} opacity={0.26 + 0.02 * Math.sin(t * 8 + i)} style={{filter: 'blur(30px)'}} /><path d="M62 -646 L74 -678 H110 L122 -646Z" fill={K.tinta} /><ellipse cx={92} cy={-644} rx={28} ry={14} fill={K.luzL} /><path d="M66 -640 L-40 -6 H224 L118 -640Z" fill={K.luz} opacity={0.10} /></g>)}</g>
);
const Frente: React.FC<{cx: number; t: number}> = ({cx, t}) => (
  <g transform={`translate(${540 - cx * 1.5} 1560)`} style={{filter: 'blur(9px)'}}>{Array.from({length: 26}, (_, i) => { const x = -3400 + i * 420; return Math.abs(x - cx * 1.5) < 1100 && <g key={i} transform={`translate(${x} 0) rotate(${Math.sin(t * 1.4 + i) * 2})`}><path d="M-120 400 C-110 180 -150 60 -190 -20 C-110 20 -80 100 -70 170 C-60 40 -20 -60 30 -120 C20 -10 0 90 10 180 C40 90 90 40 150 20 C90 100 70 200 80 400Z" fill="#050F1D" /></g>; })}</g>
);
const Globo: React.FC<{k: number; x: number; y: number; w: number; m?: number; texto: string[]; cola: number; color?: string}> = ({k, x, y, w, m = 1, texto, cola, color = K.crema}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${tw(k, 0, 0.26, 0.2, 1, E.back) * m}) rotate(${-2.5 + Math.sin(k * 5) * 0.7})`} opacity={tw(k, 0, 0.1)}>
    <Vol d={`M${-w / 2 + 40} ${-60 - texto.length * 74} H${w / 2 - 40} q40 0 40 40 v${texto.length * 74 - 10} q0 40 -40 40 H${cola + 34} L${cola + 6} 66 L${cola - 30} 10 H${-w / 2 + 40} q-40 0 -40 -40 v${-(texto.length * 74 - 10)} q0 -40 40 -40Z`} c={color} s={K.cremaS} l="#FFF" dy={-10} />
    {texto.map((l, i) => <text key={l} y={-(texto.length - 1 - i) * 78 - 22} textAnchor="middle" fontFamily="Gochi Hand" fontSize={86} fill={K.tinta}>{l}</text>)}
  </g>
);
const Lluvia: React.FC<{t: number}> = ({t}) => <g stroke="#B9D3E6" strokeLinecap="round">{Array.from({length: 90}, (_, i) => { const v = 1500 + azar(i) * 900; const y = ((azar(i + 5) * 2100 + t * v) % 2100) - 100; const x = azar(i + 77) * 1300 - 60 - y * 0.12; return <path key={i} d={`M${x} ${y} l-9 ${46 + azar(i) * 40}`} strokeWidth={2 + azar(i + 3) * 3} opacity={0.28 + azar(i) * 0.3} />; })}</g>;

// ------------------------------------------------------------------ escena
const Escena: React.FC<{t: number}> = ({t}) => {
  const u = a12(t);
  const [cx, cy, z] = camara(t);
  const lluvia = t >= Q.no && t < Q.telefono ? 1 : 0;
  const golpe = [Q.sella, Q.noSella, Q.toca].reduce((m, c) => m + (t >= c ? Math.exp(-(t - c) * 11) * Math.sin((t - c) * 75) : 0), 0) * 16;
  const seed = Math.floor(u * 6) % 3;
  const fin = t >= Q.telefono;
  const ruta = lluvia ? RUTA_NO : RUTA;
  const px = claves(u, ruta, suave)[0], antes = claves(u - 1 / 12, ruta, suave)[0];
  const vel = Math.abs(px - antes);
  const corre = Math.min(1, vel / 26);
  const dir: 1 | -1 = lluvia ? (u >= Q.noVuelve ? -1 : 1) : u >= Q.vuelve && u < Q.negocio + 0.1 ? -1 : u >= Q.negocio ? -1 : 1;
  const s = lluvia ? Q.noSella : Q.sella;
  const pren = tw(u, s - 0.16, s, 0, 1, E.in) * (1 - tw(u, s + 0.12, s + 0.5, 0, 1, E.io));
  const aplasta = u >= s - 0.02 ? (u < s + 0.14 ? 1 : Math.exp(-(u - s - 0.14) * 7) * Math.cos((u - s - 0.14) * 22) * 0.5) : 0;
  const salto0 = !lluvia && u < Q.sale + 0.62 ? Math.sin(Math.PI * Math.min(1, (u - Q.sale) / 0.62 + 0.0)) * 230 + 250 * (1 - (u - Q.sale) / 0.62) : 0;
  const festeja = !lluvia && u > Q.sella + 0.55 && u < Q.vuelve ? Math.abs(Math.sin((u - Q.sella - 0.55) * 9)) * 90 : 0;
  const pienso = tw(t, Q.banco + 0.5, Q.banco + 0.9) * (1 - tw(t, s - 0.3, s - 0.1));
  const mira: [number, number] = lluvia ? [-0.8, 0.5] : pienso > 0.4 ? [Math.sin(t * 3) * 0.7, -0.75] : [-0.8, 0.55];
  const parp = 1 - Math.max(0, 1 - Math.abs(t - Q.banco - 0.45) * 12) - Math.max(0, 1 - Math.abs(t - Q.vuelve - 0.4) * 12);
  const cerca = (x: number, m = 1500) => Math.abs(x - cx) < m;
  const enTel = !fin && t < Q.sale + 1.5;
  return (
    <AbsoluteFill style={{background: K.noche}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <Defs />
        <defs><filter id={`pin${seed}`} filterUnits="userSpaceOnUse" x={-60} y={-60} width={1200} height={2040}><feTurbulence type="fractalNoise" baseFrequency="0.018 0.026" numOctaves={3} seed={seed + 11} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={6} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
        <g filter={`url(#pin${seed})`}>
          <Cielo t={u} cx={cx} lluvia={lluvia} />
          <g transform={`translate(540 960) scale(${0.72 + z * 0.28}) translate(0 ${-960 + (-cy - 420) * 0.5})`}><Pueblo cx={cx} z={z} lluvia={lluvia} /></g>
          <g transform={`translate(${540 + golpe * 0.4} ${960 + golpe}) scale(${z}) translate(${-cx} ${-cy})`}>
            <Piso cx={cx} />
            {!fin && <Postes t={u} />}
            {cerca(0) && <Telefono t={t} boton={tw(t, Q.toca - 0.06, Q.toca, 0, 1) * (1 - tw(t, Q.toca + 0.14, Q.toca + 0.28))} abre={tw(t, Q.sale - 0.3, Q.sale - 0.05, 0, 1, E.back) * (1 - tw(t, Q.sale + 0.75, Q.sale + 0.95))} estado={fin ? (t >= Q.ok ? 'ok' : 'girando') : t >= Q.toca + 0.1 ? 'girando' : 'listo'} />}
            {cerca(GAR) && <g transform={`translate(${GAR} 0)`}><Garita t={u} lupa={tw(u, Q.garita - 0.25, Q.garita + 0.15, 0, 1, E.back) * (1 - tw(u, Q.barrera - 0.1, Q.barrera + 0.15))} barrera={tw(u, Q.barrera, Q.barrera + 0.3, 0, 1, E.back) * (u > Q.vuelve ? 1 : 1)} /></g>}
            {cerca(BAN, 1700) && <g transform={`translate(${BAN} 0)`}><Banco t={u} sello={pren} mira={mira} piensa={lluvia ? 1 : pienso} no={!!lluvia} parpadeo={Math.max(0, parp)} /></g>}
            {cerca(NEG, 1700) && <g transform={`translate(${NEG} 0)`}><Negocio t={u} apagado={!!lluvia} escribe={lluvia ? 0 : tw(u, Q.escribe, Q.stock - 0.25, 0, 1, suave)} vuela={lluvia ? 0 : tw(u, Q.stock, Q.stock + 0.7, 0, 1, suave)} stock={5} giro={lluvia ? 0 : tw(t, Q.stock + 0.25, Q.stock + 0.6, 0, 1, E.io)} /></g>}
            {!fin && t >= Q.sale - 0.05 && !(lluvia && t >= Q.noNegocio) && (
              <g transform={`translate(${px} ${40})`}><Compra t={u} fase={px / 62} dir={dir} corre={lluvia && u >= Q.noVuelve ? 0.45 : corre} salto={Math.max(0, salto0) + festeja} aplasta={aplasta} animo={lluvia && u > s ? -1 : 1} sello={u >= s ? (lluvia ? 'no' : 'si') : null} brazoAlto={festeja > 0 ? 1 : 0} parpadea={(u * 0.6) % 1 < 0.05} mira={corre < 0.3 && !lluvia && u < Q.sella ? [0.6, -1] : [1, 0]} /></g>
            )}
            {!lluvia && <Globo k={t < Q.barrera - 0.05 ? t - Q.gl1 : 0} x={GAR - 440} y={-690} w={560} texto={['¿Esta tarjeta', 'es tuya?']} cola={190} />}
            {!lluvia && <Globo k={t < Q.sella - 0.35 ? t - Q.gl2 : 0} x={BAN - 90} y={-1000} m={1.35} w={440} texto={['¿Alcanza?']} cola={120} />}
            {!!lluvia && <Globo k={t < Q.noNegocio ? t - Q.noSella - 0.1 : 0} x={BAN - 180} y={-1000} m={1.45} w={400} texto={['Hoy no.']} cola={120} color="#DCE4EA" />}
            {fin && (() => {
              // al final: la compra vuelve al botón y frena el segundo toque
              const e = tw(u, Q.ok + 0.1, Q.ok + 0.55, 0, 1, suave), c = tw(u, Q.freno, Q.freno + 0.3, 0, 1, E.back);
              const v0 = Q.telefono + 0.15, v1 = Q.ok - 0.28, vx = tw(u, v0, v1, -800, -230, suave), q = tw(u, v1, Q.ok, 0, 1, suave);
              const espera = t < Q.ok ? tw(t, v0, v0 + 0.5, 0, 0.42, E.io) + 0.05 * Math.abs(Math.sin(t * 11)) : 0.42;
              const baja = tw(t, Q.freno - 0.35, Q.freno + 0.05, espera, 1, E.io), reb = tw(t, Q.freno + 0.05, Q.freno + 0.3, 0, 1, E.back), idea = Math.sin(t * 5) * 6, otra = Math.max(0, Math.sin((t - 22.6) * 7)) * (t > 22.6 && t < 23.95 ? 1 : 0);
              return <g>
                {u >= v0 && u < Q.ok && <g transform={`translate(${vx + 230 * q} ${40 - 260 * q - Math.sin(q * Math.PI) * 170}) scale(${1 - 0.7 * q})`}><Compra t={u} fase={vx / 62} corre={1} sello="si" /></g>}
                {e > 0 && <g transform={`translate(${-100 * e} ${-220 - 80 * e - Math.sin(e * Math.PI) * 190}) scale(${0.3 + 0.52 * e})`}><Compra t={u} fase={u * 11} corre={e < 1 ? 1 : 0} salto={0} sello="si" brazoAlto={0} valija={false} mira={[1, -0.4]} parpadea={(u * 0.5) % 1 < 0.05} /></g>}
                <g transform={`translate(${250 + 330 * (1 - baja) + 95 * reb + otra * -46} ${-215 + 330 * (1 - baja) + 40 * reb + idea * 0.6}) rotate(${-58 + 10 * reb})`}><Pulgar /></g>
                {c > 0 && <g transform={`translate(150 -640) scale(${c}) rotate(${5 + Math.sin(u * 9) * 1.5 + otra * Math.sin(u * 40) * 9})`}><path d="M-120 60 L-150 210" stroke={K.mostazaS} strokeWidth={18} strokeLinecap="round" /><Vol d={rect(-215, -92, 400, 164, 16)} c={K.coral} s={K.coralS} l="#FFD0B4" dy={-10} /><text x={-15} y={28} textAnchor="middle" fontFamily="Anton" fontSize={94} fill="#FFF6E1">¡YA SALÍ!</text></g>}
              </g>;
            })()}
            {enTel && t < Q.sale + 0.1 && (() => { const b = tw(t, 0, Q.toca, 0, 1, E.io), v = tw(t, Q.toca + 0.15, Q.toca + 0.55, 0, 1, E.io); return <g transform={`translate(${70 + 90 * (1 - b) + 420 * v} ${-190 + 120 * (1 - b) + 520 * v}) rotate(${-14})`}><Pulgar /></g>; })()}
          </g>
          {!fin && <Frente cx={cx} t={u} />}
          {!!lluvia && <Lluvia t={u} />}
        </g>
      </svg>
      <Img src={staticFile('estudio/mesa/gouache.png')} style={{position: 'absolute', left: -50 + (Math.floor(u * 4) % 2) * 22, top: -50, width: 1180, height: 2020, mixBlendMode: 'overlay', opacity: 0.8}} />
      <AbsoluteFill style={{background: 'radial-gradient(95% 78% at 50% 48%, rgba(4,10,24,0) 55%, rgba(4,10,24,.6) 100%)'}} />
    </AbsoluteFill>
  );
};
/** Recuadro que recuerda lo que ve la persona mientras tanto. */
const Ruedita: React.FC<{t: number}> = ({t}) => {
  const k = tw(t, Q.sale + 0.8, Q.sale + 1.1, 0, 1, E.back) * (1 - tw(t, Q.telefono - 0.2, Q.telefono));
  return k <= 0 ? null : <div style={{position: 'absolute', left: 60, top: 1480, display: 'flex', alignItems: 'center', gap: 20, padding: '14px 30px 14px 18px', borderRadius: 60, background: 'rgba(8,20,38,.82)', transform: `scale(${k})`, transformOrigin: 'left center'}}>
    <svg width={64} height={64}><g transform="translate(32 32)"><Rueda t={t} r={23} c={K.luz} w={8} /></g></svg><span style={{fontFamily: SANS, fontWeight: 600, fontSize: 36, color: '#FFF6E1'}}>Lo que ves vos</span></div>;
};
const Final: React.FC<{t: number}> = ({t}) => t < Q.final ? null : (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: 70, right: 70, top: 236, padding: '30px 34px 34px', background: K.crema, borderRadius: 26, textAlign: 'center', fontFamily: 'Gochi Hand', fontSize: 88, lineHeight: 0.98, color: K.tinta, transform: `translateY(${tw(t, Q.final, Q.final + 0.4, -420, 0, E.back)}px) rotate(-1.4deg)`, boxShadow: '0 24px 50px rgba(4,10,24,.5)'}}>Mandáselo al que toca<br /><span style={{color: '#CF432C'}}>Pagar dos veces</span></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1420, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: tw(t, Q.final + 0.5, Q.final + 0.9)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(8,20,38,.86)', borderRadius: 50, padding: '12px 34px 12px 24px'}}><svg viewBox="0 0 48 48" width={58} height={58}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#9D7BFF" /><path d={ISO_B} stroke="#C9B3FF" /></g></svg><span style={{fontFamily: SANS, fontWeight: 700, fontSize: 52, letterSpacing: -2, color: '#FFF6E1'}}>Ítera</span></div>
    </div>
  </AbsoluteFill>
);

export const Pagar: React.FC<{audio?: boolean}> = ({audio}) => {
  const t = useCurrentFrame() / 24;
  return (
    <AbsoluteFill>
      <Escena t={t} /><Ruedita t={t} /><Final t={t} />
      {audio && <><Audio src={staticFile('estudio/pagar/fx.wav')} />{Object.entries(Q.voz).map(([v, a]) => <Sequence key={v} from={Math.round((a as number) * 24)}><Audio src={staticFile(`estudio/pagar/voz/${v}.wav`)} /></Sequence>)}</>}
    </AbsoluteFill>
  );
};
