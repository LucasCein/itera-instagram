// Piezas de collage: papeles, recortes, tiras rasgadas, cinta y marcador. Todo se mueve a 12 cuadros por segundo.
import React from 'react';
import {AbsoluteFill, Img, random, staticFile} from 'remotion';
import {tw, E} from '../lib';

export const CARPETA = 'estudio/bruno';
export const ANTON = '"Anton", Impact, sans-serif';
export const MARCADOR = '"Permanent Marker", cursive';
export const C = {mostaza: '#F2B434', tomate: '#D9432F', noche: '#1D2947', cielo: '#8FCBDC', menta: '#BFE4D0', crema: '#FBF5E8', tinta: '#1D191B', violeta: '#663ADA', lavanda: '#D9CBF8', kraft: '#C99F6B'};

/** Tiempo a 12 cuadros por segundo: es lo que da el movimiento cortado del recorte. */
export const a12 = (t: number) => Math.floor(t * 12 + 0.001) / 12;
/** Temblor de mesa de animación: cambia en cada paso, siempre chiquito. */
export const tiembla = (t: number, seed: string, amp = 1) => (random(`${seed}${Math.floor(t * 6)}`) - 0.5) * 2 * amp;

const rasgado = (seed: string, dientes = 26, prof = 2.2) => {
  const p: string[] = [];
  for (let i = 0; i <= dientes; i++) p.push(`${(i / dientes) * 100}% ${random(seed + 'a' + i) * prof * 2}%`);
  for (let i = 0; i <= 4; i++) p.push(`${100 - random(seed + 'b' + i) * 0.9}% ${(i / 4) * 100}%`);
  for (let i = dientes; i >= 0; i--) p.push(`${(i / dientes) * 100}% ${100 - random(seed + 'c' + i) * prof * 2}%`);
  for (let i = 4; i >= 0; i--) p.push(`${random(seed + 'd' + i) * 0.9}% ${(i / 4) * 100}%`);
  return `polygon(${p.join(',')})`;
};

export const Textura: React.FC<{fuerza?: number; giro?: boolean}> = ({fuerza = 0.75, giro}) => (
  <Img src={staticFile(`${CARPETA}/papel.png`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply', opacity: fuerza, transform: giro ? 'scale(-1,1)' : undefined}} />
);

/** Hoja de fondo que entra de golpe y tapa la escena anterior. `desde` = lado por el que entra. */
export const Hoja: React.FC<{u: number; color: string; desde?: 'izq' | 'der' | 'abajo' | 'arriba'; seed: string; children?: React.ReactNode}> = ({u, color, desde = 'der', seed, children}) => {
  const k = tw(u, 0, 0.26, 1, 0, E.out);
  const [dx, dy, r] = {der: [1180, 0, 5], izq: [-1180, 0, -5], abajo: [0, 2050, 3], arriba: [0, -2050, -3]}[desde];
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translate(${dx * k}px, ${dy * k}px) rotate(${r * k}deg)`}}>
      <div style={{position: 'absolute', inset: -60, background: color, boxShadow: k > 0 ? '0 0 70px rgba(20,10,5,.55)' : undefined}} />
      <Textura giro={desde === 'izq'} />
      {children}
    </div>
  );
};

/** Papel recortado con tijera (polígono de lados rectos). Puntos en px. */
export const Papel: React.FC<{pts: [number, number][]; color: string; sombra?: number; style?: React.CSSProperties}> = ({pts, color, sombra = 10, style}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: `drop-shadow(0 ${sombra}px ${sombra * 0.9}px rgba(25,12,5,.34))`, ...style}}>
    <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} />
  </svg>
);
export const circulo = (cx: number, cy: number, r: number, seed: string, n = 26): [number, number][] =>
  Array.from({length: n}, (_, i) => {
    const a = ((i + random(seed + i) * 0.5) / n) * Math.PI * 2;
    const q = r * (0.975 + random(seed + 'r' + i) * 0.05);
    return [cx + Math.cos(a) * q, cy + Math.sin(a) * q];
  });

/** Recorte de foto. (x, y) = centro; entra cayendo sobre la mesa (escala grande → 1) o deslizándose. */
export const Recorte: React.FC<{u: number; a: number; img: string; x: number; y: number; w: number; rot?: number; entra?: 'cae' | 'abajo' | 'izq' | 'der' | 'ya'; temblor?: number; escala?: [number, number]; origen?: string; children?: React.ReactNode}> = ({
  u, a, img, x, y, w, rot = 0, entra = 'cae', temblor = 0.5, escala = [1, 1], origen = '50% 50%', children,
}) => {
  if (u < a) return null;
  const k = tw(u, a, a + 0.3, 1, 0, E.out);
  const [dx, dy] = {cae: [0, 0], abajo: [0, 1300], izq: [-1100, 60], der: [1100, 60], ya: [0, 0]}[entra];
  const s = entra === 'cae' ? 1 + 0.55 * k : 1;
  const alto = 14 + (entra === 'cae' ? 60 * k : 0);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `translate(${dx * k}px, ${dy * k}px) rotate(${rot + (entra === 'ya' ? 0 : -9 * k) + tiembla(u, img, temblor)}deg) scale(${s})`}}>
      <div style={{position: 'absolute', width: w, transform: `translate(-50%, -50%) scale(${escala[0]}, ${escala[1]})`, transformOrigin: origen, opacity: entra === 'cae' ? Math.min(1, (1 - k) * 4 + 0.15) : 1}}>
        <Img src={staticFile(`${CARPETA}/${img}`)} style={{width: '100%', display: 'block', filter: `drop-shadow(0 2px 2px rgba(25,12,5,.4)) drop-shadow(${alto * 0.35}px ${alto}px ${alto}px rgba(25,12,5,.36))`}} />
        {children}
      </div>
    </div>
  );
};

/** Texto en Anton sobre tira de papel rasgada. */
export const Tira: React.FC<{u: number; a: number; texto: string; x: number; y: number; size: number; rot?: number; fondo?: string; color?: string; seed?: string; marcador?: boolean; desde?: number}> = ({
  u, a, texto, x, y, size, rot = 0, fondo = C.crema, color = C.tinta, seed, marcador, desde = 1,
}) => {
  if (u < a) return null;
  const k = tw(u, a, a + 0.24, 1, 0, E.out);
  const s = seed ?? texto;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) translateX(${desde * 260 * k}px) rotate(${rot + 7 * desde * k + tiembla(u, s, 0.35)}deg) scale(${1 + 0.25 * k})`, opacity: Math.min(1, (1 - k) * 5 + 0.2), filter: 'drop-shadow(0 3px 2px rgba(25,12,5,.35)) drop-shadow(4px 13px 11px rgba(25,12,5,.3))'}}>
      <div style={{position: 'relative', background: fondo, clipPath: rasgado(s), padding: marcador ? `${size * 0.16}px ${size * 0.42}px ${size * 0.2}px` : `${size * 0.13}px ${size * 0.3}px ${size * 0.17}px`, whiteSpace: 'nowrap',
        fontFamily: marcador ? MARCADOR : ANTON, fontSize: size, lineHeight: 1.06, letterSpacing: marcador ? 0 : size * 0.004, color, overflow: 'hidden'}}>
        {texto}
        <Textura fuerza={0.8} />
      </div>
    </div>
  );
};

/** Trazo de marcador que se dibuja entre a y b; el borde irregular cambia cada dos cuadros. */
export const Trazo: React.FC<{u: number; a: number; dur?: number; d: string; color?: string; ancho?: number; id: string; opacidad?: number}> = ({u, a, dur = 0.25, d, color = C.tinta, ancho = 13, id, opacidad = 1}) => {
  if (u < a) return null;
  const seed = Math.floor(u * 6) % 4;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: opacidad}}>
      <filter id={`m-${id}`} x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={seed + 3} /><feDisplacementMap in="SourceGraphic" scale={9} /></filter>
      <path d={d} fill="none" stroke={color} strokeWidth={ancho} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - tw(u, a, a + dur, 0, 1, E.io)} filter={`url(#m-${id})`} />
    </svg>
  );
};

/** Globo de diálogo de papel. */
export const Globo: React.FC<{u: number; a: number; texto: string; x: number; y: number; size?: number; rot?: number; fondo?: string; color?: string; cola?: 'izq' | 'der'}> = ({u, a, texto, x, y, size = 66, rot = 0, fondo = C.crema, color = C.tinta, cola = 'izq'}) => {
  if (u < a) return null;
  const k = tw(u, a, a + 0.22, 0, 1, E.back);
  const lineas = texto.split('\n');
  const w = Math.max(...lineas.map((l) => l.length)) * size * 0.56 + 100;
  const h = lineas.length * size * 1.12 + 74;
  const q = (i: number, m: number) => random(texto + i) * m;
  const pts = [[20 + q(1, 14), q(2, 12)], [w * 0.5, q(3, 10) - 5], [w - 22 - q(4, 12), 4], [w, 26 + q(5, 10)], [w - 4, h - 26], [w - 26, h - q(6, 8)],
    ...(cola === 'der' ? [[w * 0.86, h], [w * 0.84, h + 66], [w * 0.7, h + 2]] : [[w * 0.32, h], [w * 0.15, h + 66], [w * 0.16, h + 2]]), [24, h - 4], [0, h - 28], [5, 24]];
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot + tiembla(u, texto, 0.7)}deg) scale(${k})`, transformOrigin: cola === 'der' ? '80% 100%' : '20% 100%'}}>
      <svg width={w} height={h + 70} style={{display: 'block', overflow: 'visible', filter: 'drop-shadow(0 2px 2px rgba(25,12,5,.35)) drop-shadow(5px 15px 12px rgba(25,12,5,.32))'}}><polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fondo} /></svg>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: MARCADOR, fontSize: size, lineHeight: 1.12, color}}>
        {lineas.map((l) => <div key={l} style={{whiteSpace: 'nowrap'}}>{l}</div>)}
      </div>
    </div>
  );
};

export const Cinta: React.FC<{x: number; y: number; w?: number; rot?: number}> = ({x, y, w = 190, rot = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 56, transform: `translate(-50%,-50%) rotate(${rot}deg)`, background: 'rgba(244,226,170,.78)', clipPath: rasgado(`c${x}${y}`, 6, 1), boxShadow: 'inset 0 0 18px rgba(160,120,40,.35)'}} />
);

/** Salpicadura de harina: gotas y polvo que saltan desde (x, y) y caen. */
export const Harina: React.FC<{u: number; a: number; x: number; y: number; n?: number; seed: string; fuerza?: number}> = ({u, a, x, y, n = 34, seed, fuerza = 1}) => {
  const k = u - a;
  if (k < 0 || k > 0.75) return null;
  return (
    <AbsoluteFill>
      {Array.from({length: n}, (_, i) => {
        const g = -Math.PI * random(seed + i);
        const v = (420 + 900 * random(seed + 'v' + i)) * fuerza;
        const r = (5 + 24 * random(seed + 's' + i) ** 2) * (1 - k * 0.9);
        return <div key={i} style={{position: 'absolute', left: x + Math.cos(g) * v * k, top: y + Math.sin(g) * v * k + 1500 * k * k, width: r * 2, height: r * 1.8, borderRadius: '48% 52% 45% 55%', background: '#FFFDF6', opacity: 0.94}} />;
      })}
    </AbsoluteFill>
  );
};
