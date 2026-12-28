// «La tinta se levanta» (24/1): la hoja de pedidos de Elsa se despega del papel y se acomoda hasta ser una pantalla. Un solo movimiento.
// Todo vive en una hoja de 1400 × 2100 con cámara 3D de CSS; cada palabra tiene lugar en el papel y lugar en la pantalla. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, Grano, ISO_A, ISO_B, SANS, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Reenie Beanie', url: staticFile('fonts/reeniebeanie.woff2')});
loadFont({family: 'DM Sans', url: staticFile('fonts/dmsans.woff2'), weight: '100 1000'});
export const TINTA_DUR = Math.round(Q.dur * 24);
const W = 1400, H = 2100;
const MANO = '"Reenie Beanie", cursive', AZUL = '#1D3C9E', ROJO = '#C4302B', NEGRO = '#17152B', GRIS = '#6E6A82', VIO = '#663ADA', VERDE = '#12805C';
const img = (n: string) => staticFile(`estudio/${n}`);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Cámara: [t de llegada, duración, x, y, zoom, giroX, giroZ]. Mira un punto de la hoja. */
const VIAJE: number[][] = [
  [0, 0, 830, 400, 1.62, 40, -8],
  [2.0, 2.0, 1010, 430, 1.5, 34, -4],
  [Q.lee + 0.55, 0.6, 760, 800, 1.35, 28, 6],
  [Q.lee2 + 0.4, 0.55, 640, 1320, 1.35, 30, -7],
  [Q.lee3 + 0.5, 0.6, 700, 1050, 0.76, 8, 2],
  [Q.mira + 0.35, 0.5, 700, 960, 0.86, 48, -7],
  [Q.mira + 1.25, 0.8, 700, 960, 0.75, 14, 0],
  [Q.tachado + 0.6, 0.65, 700, 690, 0.83, 16, -3],
  [Q.flecha + 0.55, 0.6, 700, 1480, 0.93, 24, 4],
  [Q.cabeza + 0.6, 0.65, 720, 1640, 0.95, 18, -3],
  [Q.misma + 0.8, 0.9, 700, 1050, 0.72, 8, 0],
  [Q.pantalla + 1.0, 1.1, 700, 1010, 0.56, 0, 0],
];
const camara = (t: number) => {
  let c = VIAJE[0].slice(2);
  for (const [fin, d, ...q] of VIAJE) if (d && t > fin - d) { const k = tw(t, fin - d, fin, 0, 1, E.io); c = c.map((v, i) => lerp(v, q[i], k)); }
  const vivo = 1 - tw(t, Q.pantalla, Q.pantalla + 1, 0, 1, E.io);
  return {x: c[0] + Math.sin(t * 1.3) * 7 * vivo, y: c[1] + Math.cos(t * 1.1) * 7 * vivo, z: c[2] * (1 + 0.012 * Math.sin(t * 0.9) * vivo), rx: c[3] + Math.sin(t * 0.8) * 1.2 * vivo, rz: c[4] + Math.cos(t * 0.7) * 0.6 * vivo};
};

/** Cuánto despegó (0 papel, 1 pantalla) y a qué altura vuela una pieza que sale en `d` segundos después de «mirá». */
const vuelo = (t: number, d: number, dur = 0.95) => {
  const k = tw(t, Q.mira + d, Q.mira + d + dur, 0, 1, E.io);
  return {k, alto: Math.sin(Math.PI * k) * 330 + (k >= 1 ? 0 : k * 8)};
};

type Pieza = {id: string; m: [number, number, number, number]; tm: string; p: [number, number, number]; tp: string; c?: string; cp?: string; peso?: number; d?: number; ancla?: 'fin'};
const FILA = (i: number) => 360 + i * 150;
const PIEZAS: Pieza[] = [
  {id: 'dia', m: [170, 60, 130, -2], tm: 'Reparto lunes', p: [90, 92, 74], tp: 'Reparto de hoy', peso: 800, d: 0},
  // cliente · pedido (renglones torcidos, cada uno con su apuro)
  {id: 'c1', m: [210, 290, 118, -1.5], tm: 'Kiosco Sol', p: [90, FILA(0), 50], tp: 'Kiosco Sol', peso: 700, d: 0.05},
  {id: 'p1', m: [690, 300, 112, 1], tm: '12 soda, 4 cola', p: [90, FILA(0) + 58, 38], tp: '12 soda · 4 cola', cp: GRIS, peso: 500, d: 0.1},
  {id: 'c2', m: [190, 510, 118, 1], tm: 'Almacén Tita', p: [90, FILA(1), 50], tp: 'Almacén Tita', peso: 700, d: 0.12},
  {id: 'p2', m: [790, 505, 112, -1], tm: '6 agua', p: [90, FILA(1) + 58, 38], tp: '6 agua ·', cp: GRIS, peso: 500, d: 0.18},
  {id: 'p2b', m: [1150, 425, 116, -4], tm: '10 cola', p: [240, FILA(1) + 58, 38], tp: '10 cola', cp: VIO, peso: 800, d: 0.24},
  {id: 'c3', m: [230, 760, 118, -2], tm: 'Bar Central', p: [90, FILA(2), 50], tp: 'Bar Central', peso: 700, d: 0.2},
  {id: 'p3', m: [800, 775, 112, 0], tm: '20 soda', p: [90, FILA(2) + 58, 38], tp: '20 soda', cp: GRIS, peso: 500, d: 0.26},
  {id: 'c4', m: [180, 1020, 118, 2], tm: 'Don Pepe', p: [90, FILA(3), 50], tp: 'Don Pepe', peso: 700, d: 0.28},
  {id: 'p4', m: [640, 1010, 120, -3], tm: 'DEBE 14.500', p: [90, FILA(3) + 58, 38], tp: 'Debe $ 14.500', c: ROJO, cp: ROJO, peso: 700, d: 0.34},
  {id: 'c5', m: [240, 1270, 118, -1], tm: 'Club Norte', p: [90, FILA(4), 50], tp: 'Club Norte', peso: 700, d: 0.36},
  {id: 'p5', m: [740, 1280, 112, 2], tm: '3 cajones (¿?)', p: [90, FILA(4) + 58, 38], tp: '3 cajones · a confirmar', cp: GRIS, peso: 500, d: 0.42},
  {id: 'n1', m: [150, 1880, 104, -5], tm: 'OJO: Tita paga los viernes', p: [220, 1890, 42], tp: 'Tita paga los viernes', peso: 700, d: 0.5},
];
const CHIPS: {i: number; t: string; c: string; b: string; a: number}[] = [
  {i: 0, t: 'En camino', c: VIO, b: '#ECE5FF', a: 0.95}, {i: 1, t: 'Listo', c: VERDE, b: '#DDF3EA', a: 1.02}, {i: 2, t: 'En camino', c: VIO, b: '#ECE5FF', a: 1.09},
  {i: 3, t: 'Cobrar', c: ROJO, b: '#FCE4E2', a: 1.16}, {i: 4, t: 'Preguntar', c: '#8A5A00', b: '#FFF0CC', a: 1.23},
];

/** Puntos que se transforman: la flecha apurada de Elsa se vuelve el recorrido; el tachón, un tilde. */
const muestrea = (pts: number[][], n: number) => {
  const L = pts.map((p, i) => (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0)); let s = 0; const ac = L.map((l) => (s += l));
  return Array.from({length: n}, (_, i) => { const q = (s * i) / (n - 1); let j = 1; while (j < pts.length - 1 && ac[j] < q) j++; const k = (q - ac[j - 1]) / (ac[j] - ac[j - 1] || 1); return [lerp(pts[j - 1][0], pts[j][0], k), lerp(pts[j - 1][1], pts[j][1], k)]; });
};
const N = 90;
const curva = (P: number[][]) => P.slice(0, -1).flatMap((p1, i) => { const p0 = P[i - 1] ?? p1, p2 = P[i + 1], p3 = P[i + 2] ?? p2; return Array.from({length: 8}, (_, n) => { const u = n / 8; return [0, 1].map((e) => 0.5 * (2 * p1[e] + (p2[e] - p0[e]) * u + (2 * p0[e] - 5 * p1[e] + 4 * p2[e] - p3[e]) * u * u + (3 * p1[e] - p0[e] - 3 * p2[e] + p3[e]) * u ** 3)); }); });
const FLECHA = muestrea([...curva([[1090, 835], [1230, 860], [1320, 960], [1330, 1110], [1270, 1290], [1130, 1450], [940, 1560], [760, 1630], [600, 1672]]), [600, 1672], [655, 1605], [600, 1672], [684, 1692]], N);
const RUTA = muestrea([[210, 1690], [210, 1570], [470, 1570], [470, 1420], [790, 1420], [790, 1640], [1040, 1640], [1040, 1500], [1210, 1500]], N);
const TACHON = muestrea([[1010, 540], [1110, 590], [1010, 600], [1115, 540], [1005, 570], [1120, 565], [1015, 610], [1100, 530], [1030, 545], [1118, 600]], N);
const TILDE = muestrea([[1066, FILA(1) + 48], [1082, FILA(1) + 64], [1112, FILA(1) + 32]], N);
const CIRCULO = muestrea(Array.from({length: 40}, (_, i) => { const a = -2.4 + (i / 39) * 7.0; return [860 + Math.cos(a) * (270 + i * 0.6), 1080 + Math.sin(a) * (92 + i * 0.4)]; }), N);
const PASTILLA = muestrea(Array.from({length: 61}, (_, i) => { const a = -Math.PI / 2 + (i / 60) * Math.PI * 2, c = Math.cos(a); return [1155 + (c > 0.001 ? 126 : c < -0.001 ? -126 : 0) + c * 37, FILA(3) + 41 + Math.sin(a) * 37]; }), N);
const via = (a: number[][], b: number[][], k: number, bola = 0) => a.map(([x, y], i) => { const q = Math.min(1, Math.max(0, k * 1.35 - (i / N) * 0.35)); const e = q * q * (3 - 2 * q); return [lerp(x, b[i][0], e) + Math.sin(i * 0.5 + k * 6) * bola * Math.sin(Math.PI * e), lerp(y, b[i][1], e) + Math.cos(i * 0.4) * bola * Math.sin(Math.PI * e)]; });
const d = (p: number[][]) => 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

/** Trazo que vuela con su sombra. */
const Trazo: React.FC<{p: number[][]; alto: number; c: string; w: number; dibuja?: number; op?: number}> = ({p, alto, c, w, dibuja = 1, op = 1}) => {
  const s = (sombra: boolean) => (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: op * (sombra ? 0.28 : 1), transform: `translateZ(${sombra ? 1 : 2 + alto}px)${sombra ? ` translate(${alto * 0.24}px, ${alto * 0.34}px)` : ''}`, filter: sombra ? `blur(${2 + alto * 0.05}px)` : undefined, mixBlendMode: sombra || alto > 1 ? undefined : 'multiply'}}>
      <path d={d(p)} fill="none" stroke={sombra ? '#2A1E10' : c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={dibuja < 1 ? `${dibuja} 2` : undefined} />
    </svg>
  );
  return <>{alto > 1 && s(true)}{s(false)}</>;
};

const Palabra: React.FC<{q: Pieza; t: number}> = ({q, t}) => {
  const {k, alto} = vuelo(t, q.d ?? 0);
  const [mx, my, ms, mr] = q.m, [px, py, ps] = q.p;
  const x = lerp(mx, px, k), y = lerp(my, py, k), giro = lerp(mr, 0, k) + Math.sin(Math.PI * k) * (random(q.id) - 0.5) * 34;
  const inc = Math.sin(Math.PI * k) * (random(q.id + 'x') - 0.5) * 50;
  const cap = (letra: 'm' | 'p', sombra: boolean): React.CSSProperties => {
    const esM = letra === 'm';
    // la letra manuscrita se achica hacia el tamaño prolijo y al revés: en el cruce miden lo mismo
    const s0 = esM ? ms : ps, alt = esM ? ps * 1.55 : ms / 1.55;
    const op = esM ? 1 - tw(k, 0.42, 0.62, 0, 1, E.io) : tw(k, 0.42, 0.62, 0, 1, E.io);
    return {position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', transformOrigin: '0 0', transform: `scale(${lerp(esM ? 1 : alt / s0, esM ? alt / s0 : 1, k)})`, opacity: op * (sombra ? 0.3 : 1),
      fontFamily: esM ? MANO : SANS, fontSize: s0, lineHeight: 1, fontWeight: esM ? 400 : q.peso ?? 600, letterSpacing: esM ? 0 : -0.02 * s0, color: sombra ? '#2A1E10' : esM ? q.c ?? AZUL : q.cp ?? NEGRO,
      WebkitTextStroke: esM && !sombra ? `1.6px ${q.c ?? AZUL}` : undefined};
  };
  const cuerpo = (sombra: boolean) => (
    <div style={{position: 'absolute', left: 0, top: 0, transform: `translate3d(${x + (sombra ? alto * 0.24 : 0)}px, ${y + (sombra ? alto * 0.34 : 0)}px, ${sombra ? 1 : 2 + alto}px) rotateZ(${giro}deg) rotateX(${sombra ? 0 : inc}deg)`, filter: sombra ? `blur(${2 + alto * 0.05}px)` : undefined}}>
      {k < 0.64 && <div style={cap('m', sombra)}>{q.tm}</div>}
      {k > 0.4 && <div style={cap('p', sombra)}>{q.tp}</div>}
    </div>
  );
  return <>{alto > 1 && cuerpo(true)}{cuerpo(false)}</>;
};

const Mapa: React.FC<{t: number}> = ({t}) => {
  const a = tw(t, Q.mira + 0.75, Q.mira + 1.3);
  if (a <= 0) return null;
  const calles = '#E2DDEC';
  return (
    <div style={{position: 'absolute', left: 60, top: 1190, width: 1280, height: 610, borderRadius: 44, background: '#F1EEF7', overflow: 'hidden', opacity: a, transform: 'translateZ(1px)'}}>
      <svg width={1280} height={610}>
        {[[0, 230, 1280, 230], [0, 380, 1280, 380], [0, 450, 1280, 450], [0, 500, 1280, 500], [150, 0, 150, 610], [410, 0, 410, 610], [730, 0, 730, 610], [980, 0, 980, 610], [1150, 0, 1150, 610], [0, 90, 1280, 90], [560, 0, 640, 610]].map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke={calles} strokeWidth={i % 3 ? 20 : 32} />)}
        {Array.from({length: 46}, (_, i) => { const x = 20 + (i % 12) * 106 + random('m' + i) * 20, y = 20 + Math.floor(i / 12) * 150 + random('n' + i) * 20; return <rect key={i} x={x} y={y} width={54 + random('w' + i) * 26} height={42 + random('h' + i) * 26} rx={8} fill={i % 9 === 4 ? '#D5EBD9' : '#E8E3F1'} />; })}
      </svg>
    </div>
  );
};

const Camion: React.FC<{x: number; y: number; a: number; s: number}> = ({x, y, a, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={52} fill="#fff" stroke={VIO} strokeWidth={9} />
    <g transform={`scale(${Math.cos(a) < -0.2 ? -1 : 1} 1) translate(-31 -22)`}><path d="M0 4h36v28H0z M39 13h13l10 11v8H39z" fill={VIO} /><circle cx={13} cy={36} r={7.5} fill={NEGRO} stroke="#fff" strokeWidth={3} /><circle cx={48} cy={36} r={7.5} fill={NEGRO} stroke="#fff" strokeWidth={3} /></g>
  </g>
);

export const Tinta: React.FC = () => {
  const f = useCurrentFrame(), t = f / 24, c = camara(t);
  const limpio = tw(t, Q.mira + 0.35, Q.mira + 1.2, 0, 1, E.io);          // el papel se alisa y se aclara
  const slab = tw(t, Q.pantalla - 0.1, Q.pantalla + 0.8, 0, 1, E.io);     // la hoja gana marco: es una pantalla
  const kF = vuelo(t, 0.3, 1.1), kT = vuelo(t, 0.22), kC = vuelo(t, 0.34);
  const ruta = via(FLECHA, RUTA, kF.k, 70);
  const va = tw(t, Q.flecha + 0.35, Q.cabeza + 0.6, 0, 0.62, E.io) + tw(t, Q.cabeza + 0.6, Q.dur, 0, 0.3, (x) => x);
  const j = Math.min(N - 2, Math.floor(va * (N - 1))), fr = va * (N - 1) - j;
  const cx = lerp(RUTA[j][0], RUTA[j + 1][0], fr), cy = lerp(RUTA[j][1], RUTA[j + 1][1], fr);
  const pasos = [[0, 0], [30, 0.27], [52, 0.5], [70, 0.72], [89, 0.98]];
  const cierre = tw(t, Q.cierre, Q.cierre + 0.5);
  const escribe = tw(t, 0.05, 1.5, 0, 1, (x) => x);
  const renglones = 30;
  return (
    <AbsoluteFill style={{background: '#2B1C12', overflow: 'hidden'}}>
      <AbsoluteFill style={{perspective: 1700, perspectiveOrigin: '50% 46%'}}>
        <div style={{position: 'absolute', left: 540, top: lerp(960, 800, slab), width: 0, height: 0, transformStyle: 'preserve-3d', transform: `scale3d(${c.z}, ${c.z}, ${c.z}) rotateX(${c.rx}deg) rotateZ(${c.rz}deg) translate3d(${-c.x}px, ${-c.y}px, 0)`}}>
          {/* mesa */}
          <Img src={img('luz/mesa.jpg')} style={{position: 'absolute', left: -2300, top: -3200, width: 6000, height: 7000, objectFit: 'cover', transform: 'translateZ(-30px)', filter: 'brightness(.72) saturate(.95) contrast(1.05)'}} />
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, borderRadius: lerp(6, 70, slab), transform: 'translateZ(-28px) translate(34px, 52px)', background: 'rgba(15,6,0,.62)', filter: 'blur(38px)'}} />
          {/* marco del dispositivo */}
          {slab > 0 && <div style={{position: 'absolute', left: -46 * slab, top: -46 * slab, width: W + 92 * slab, height: H + 92 * slab, borderRadius: 112 * slab, background: 'linear-gradient(135deg,#3A3844,#16151B 40%,#0C0B10)', boxShadow: 'inset 0 0 0 5px #55525F, inset 0 0 14px 8px rgba(0,0,0,.8)', transform: 'translateZ(-2px)'}} />}
          {/* la hoja */}
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, borderRadius: lerp(6, 70, slab), overflow: 'hidden', background: '#F6F0E0'}}>
            <Img src={img('luz/papel.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H, mixBlendMode: 'multiply', opacity: lerp(0.95, 0, limpio)}} />
            <div style={{position: 'absolute', inset: 0, background: '#FCFBFE', opacity: limpio}} />
            {/* renglones: de a tres se juntan y separan los pedidos */}
            {Array.from({length: renglones}, (_, i) => {
              const y0 = 190 + i * 64, g = Math.floor(i / 6), y1 = i < 30 ? FILA(g) + 122 : y0;
              return <div key={i} style={{position: 'absolute', left: lerp(0, 90, limpio), right: lerp(0, 90, limpio), top: lerp(y0, y1, limpio), height: 3, background: limpio < 0.5 ? '#8FB1DB' : '#E7E3F0', opacity: lerp(0.75, i % 6 ? 0 : g < 4 ? 1 : 0, limpio)}} />;
            })}
            <div style={{position: 'absolute', left: 128, top: 0, width: 4, height: H, background: '#E08A8A', opacity: 0.8 * (1 - limpio)}} />
            {/* la taza dejó su marca */}
            <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: 0.42 * (1 - limpio), mixBlendMode: 'multiply'}}>
              <circle cx={1180} cy={1760} r={190} fill="none" stroke="#9A6A3A" strokeWidth={13} strokeDasharray="980 60 90 30" opacity={0.7} /><circle cx={1183} cy={1757} r={181} fill="none" stroke="#7A4C22" strokeWidth={3} />
              <circle cx={960} cy={1930} r={12} fill="#9A6A3A" /><circle cx={925} cy={1960} r={6} fill="#9A6A3A" />
            </svg>
          </div>
          <div style={{position: 'absolute', left: 90, top: 190, fontFamily: SANS, fontWeight: 600, fontSize: 36, color: GRIS, opacity: tw(t, Q.mira + 1.1, Q.mira + 1.5), transform: 'translateZ(2px)', whiteSpace: 'nowrap'}}>5 entregas · distribuidora de ejemplo</div>
          <Mapa t={t} />
          {CHIPS.map((q) => { const a = tw(t, Q.mira + q.a, Q.mira + q.a + 0.35, 0, 1, E.back); return a > 0 && (
            <div key={q.i} style={{position: 'absolute', left: 992, top: FILA(q.i) + 4, width: 326, height: 74, borderRadius: 40, background: q.b, color: q.c, fontFamily: SANS, fontWeight: 800, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingLeft: q.i === 1 ? 44 : 0, boxSizing: 'border-box', transform: `translateZ(2px) scale(${a})`}}>{q.t}</div>); })}
          {/* recordatorio que ahora ven todos */}
          {limpio > 0 && <div style={{position: 'absolute', left: 60, top: 1838, width: 1280, height: 170, borderRadius: 44, background: '#FFF6DF', opacity: tw(t, Q.mira + 1.0, Q.mira + 1.4), transform: 'translateZ(1px)'}}>
            <div style={{position: 'absolute', left: 38, top: 42, width: 86, height: 86, borderRadius: 43, background: '#F2B62B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 60, color: '#fff'}}>!</div>
            <div style={{position: 'absolute', left: 160, top: 106, fontFamily: SANS, fontWeight: 600, fontSize: 32, color: '#8A5A00'}}>Lo ve todo el equipo</div>
            {['E', 'J', 'M', 'R'].map((l, i) => { const a = tw(t, Q.cabeza + 1.15 + i * 0.22, Q.cabeza + 1.5 + i * 0.22, 0, 1, E.back); return <div key={l} style={{position: 'absolute', right: 40 + (3 - i) * 78, top: 38, width: 94, height: 94, borderRadius: 47, border: '7px solid #FFF6DF', boxSizing: 'border-box', background: [VIO, '#12805C', '#C4302B', '#2C6E9E'][i], color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${a})`}}>{l}</div>; })}
          </div>}
          {/* tinta suelta */}
          <Trazo p={via(TACHON, TILDE, kT.k, 40)} alto={kT.alto} c={kT.k > 0.6 ? VERDE : AZUL} w={lerp(9, 11, kT.k)} />
          <Trazo p={via(CIRCULO, PASTILLA, kC.k, 30)} alto={kC.alto} c={ROJO} w={lerp(8, 5, kC.k)} />
          <Trazo p={ruta} alto={kF.alto} c={kF.k > 0.55 ? VIO : AZUL} w={lerp(9, 17, kF.k)} />
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transform: 'translateZ(4px)'}}>
            {kF.k >= 1 && pasos.map(([i, u], n) => { const a = tw(t, Q.mira + 1.45 + n * 0.07, Q.mira + 1.75 + n * 0.07, 0, 1, E.back), ok = va >= u - 0.01 && t > Q.flecha; return <g key={n} transform={`translate(${RUTA[i][0]} ${RUTA[i][1]}) scale(${a})`}><circle r={25} fill={ok ? VIO : '#fff'} stroke={VIO} strokeWidth={9} />{ok && <path d="M-10 0l7 8 14-15" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}</g>; })}
            {kF.k >= 1 && <Camion x={cx} y={cy} a={Math.atan2(RUTA[j + 1][1] - RUTA[j][1], RUTA[j + 1][0] - RUTA[j][0])} s={tw(t, Q.mira + 1.5, Q.mira + 1.8, 0, 1.15, E.back)} />}
          </svg>
          <div style={{position: 'absolute', left: 0, top: 0, transform: `translate3d(1020px, 520px, ${2}px) rotate(-3deg)`, fontFamily: MANO, fontSize: 128, lineHeight: 1, color: AZUL, WebkitTextStroke: `1.6px ${AZUL}`, opacity: 1 - tw(t, Q.mira + 0.2, Q.mira + 0.5)}}>8</div>
          {PIEZAS.map((q) => q.id === 'p1' && t < 2.4
            ? <div key={q.id} style={{position: 'absolute', left: 0, top: 0, transform: `translate3d(${q.m[0]}px, ${q.m[1]}px, 2px) rotate(1deg)`, fontFamily: MANO, fontSize: q.m[2], lineHeight: 1, color: AZUL, WebkitTextStroke: `1.6px ${AZUL}`, whiteSpace: 'nowrap', clipPath: `inset(-20px ${100 - 100 * escribe}% -20px 0)`}}>{q.tm}</div>
            : <Palabra key={q.id} q={q} t={t} />)}
          {/* la mano de Elsa termina el renglón y se va */}
          {t < 2.6 && <Img src={img('ticket/mano.png')} style={{position: 'absolute', left: lerp(676, 1190, escribe) + tw(t, 1.55, 2.4, 0, 900, E.in), top: -205 + Math.sin(t * 34) * 13 * (escribe < 1 ? 1 : 0) + tw(t, 1.55, 2.4, 0, 300, E.in), width: 1050, transform: 'translateZ(26px)', filter: 'drop-shadow(26px 40px 20px rgba(30,15,0,.42))'}} />}
          {/* reflejo del vidrio */}
          {slab > 0 && <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, borderRadius: 70, transform: 'translateZ(6px)', opacity: slab * 0.5, background: `linear-gradient(118deg, rgba(255,255,255,0) ${lerp(-30, 40, tw(t, Q.pantalla, Q.pantalla + 1.6))}%, rgba(255,255,255,.55) ${lerp(-14, 52, tw(t, Q.pantalla, Q.pantalla + 1.6))}%, rgba(255,255,255,0) ${lerp(-13, 53, tw(t, Q.pantalla, Q.pantalla + 1.6))}%)`}} />}
        </div>
      </AbsoluteFill>
      {/* foco: bordes apenas borrosos y luz de ventana que se mueve */}
      <AbsoluteFill style={{backdropFilter: 'blur(7px)', WebkitMaskImage: `radial-gradient(75% 58% at 50% 46%, transparent 62%, #000 100%)`, opacity: 1 - limpio}} />
      <AbsoluteFill style={{mixBlendMode: 'multiply', background: `linear-gradient(${112 + t * 0.6}deg, rgba(255,236,205,1) 0%, rgba(255,246,228,1) 30%, rgba(205,170,140,1) 58%, rgba(130,96,84,1) 100%)`, opacity: lerp(0.75, 0.4, limpio)}} />
      <AbsoluteFill style={{background: 'radial-gradient(100% 75% at 50% 45%, rgba(0,0,0,0) 55%, rgba(20,8,0,.5) 100%)'}} />
      <AbsoluteFill style={{background: `linear-gradient(0deg, rgba(28,14,6,.92) 0%, rgba(28,14,6,.8) 20%, rgba(28,14,6,0) 40%)`, opacity: cierre}} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(28,14,6,.9) 0%, rgba(28,14,6,.72) 32%, rgba(28,14,6,0) 52%)', opacity: 1 - tw(t, Q.lee - 0.2, Q.lee + 0.2)}} />
      {/* gancho y cierre */}
      {t < Q.lee && <div style={{position: 'absolute', left: 84, right: 84, top: 1290, opacity: 1 - tw(t, Q.lee - 0.3, Q.lee), fontFamily: SANS, fontWeight: 800, fontSize: 112, lineHeight: 1.0, letterSpacing: -5, color: '#fff', textShadow: '0 4px 34px rgba(20,8,0,.75), 0 2px 5px rgba(20,8,0,.5)'}}>
        {['Esta hoja maneja', 'una distribuidora'].map((l, i) => <div key={l} style={{overflow: 'hidden', paddingBottom: 14}}><div style={{transform: `translateY(${tw(t, i * 0.16 - 0.1, i * 0.16 + 0.35, 100, 0)}%)`}}>{l}</div></div>)}
      </div>}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1510, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: cierre, transform: `translateY(${lerp(30, 0, cierre)}px)`, color: '#fff', fontFamily: SANS}}>
        <div style={{fontWeight: 800, fontSize: 70, letterSpacing: -2.5}}>Tu forma de trabajar,</div><div style={{fontWeight: 800, fontSize: 70, letterSpacing: -2.5, marginTop: -4}}>con una pantalla</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 24}}>
          <svg viewBox="0 0 48 48" width={56} height={56}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#B79CFF" /><path d={ISO_B} stroke="#8E66F5" /></g></svg><span style={{fontWeight: 700, fontSize: 54, letterSpacing: -2}}>Ítera</span>
        </div>
      </div>
      <Grano opacidad={0.06} />
      <Audio src={staticFile('estudio/tinta/sonido.wav')} />
    </AbsoluteFill>
  );
};
