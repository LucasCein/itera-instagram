// Lápiz de arquitecto: todo es una línea blanca que se dibuja en isométrico y después toma color.
import React from 'react';
import {E, tw} from '../lib';

export const S = 150;
export type V = [number, number, number];
export const iso = (x: number, y: number, z = 0): [number, number] => [(x - y) * 0.866 * S, ((x + y) * 0.5 - z) * S];
const pt = (v: V) => iso(...v).map((n) => n.toFixed(1)).join(' ');
export const poli = (...v: V[]) => 'M' + v.map(pt).join('L') + 'Z';
export const Q = {linea: '#EEF5FF', coral: '#FF7F56', amarillo: '#FFCE54', menta: '#73DDBB', violeta: '#8C67F2', crema: '#FFF3DC', tinta: '#0C2C58', azul: '#2F6FC0', cielo: '#A9D3FF'};

/** Trazo que se dibuja: p de 0 a 1. */
export const L: React.FC<{d: string; p: number; w?: number; c?: string; f?: string; fo?: number; dash?: string}> = ({d, p, w = 5, c = Q.linea, f, fo = 1, dash}) =>
  p <= 0 ? null : (
    <g>
      {f && <path d={d} fill={f} opacity={Math.min(1, Math.max(0, (p - 0.62) / 0.3)) * fo} />}
      <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" {...(dash ? {strokeDasharray: dash, opacity: p} : p < 1 ? {pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - p} : {})} />
    </g>
  );
const oscurece = (hex: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
/** Caja con tres caras a la vista, cada una con su luz. */
export const Caja: React.FC<{x: number; y: number; z?: number; w: number; d: number; h: number; p: number; f?: string; g?: number}> = ({x, y, z = 0, w, d, h, p, f, g = 4.5}) => (
  <g>
    <L p={p} w={g} f={f && oscurece(f, 0.84)} d={poli([x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h])} />
    <L p={p} w={g} f={f && oscurece(f, 0.64)} d={poli([x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h])} />
    <L p={p} w={g} f={f} d={poli([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} />
  </g>
);
/** Lo que se cuelga de la pared del fondo a la derecha (plano y = 0): u hacia la derecha, v hacia abajo, en unidades ×100. */
export const ParedD: React.FC<{x: number; y: number; z: number; children: React.ReactNode}> = ({x, y, z, children}) => {
  const [a, b] = iso(x, y, z), k = S / 100;
  return <g transform={`matrix(${0.866 * k} ${0.5 * k} 0 ${k} ${a} ${b})`}>{children}</g>;
};
/** Pared del fondo a la izquierda (plano x = 0): u va de la punta de la izquierda hacia el rincón. */
export const ParedI: React.FC<{x: number; y: number; z: number; children: React.ReactNode}> = ({x, y, z, children}) => {
  const [a, b] = iso(x, y, z), k = S / 100;
  return <g transform={`matrix(${0.866 * k} ${-0.5 * k} 0 ${k} ${a} ${b})`}>{children}</g>;
};
export const Piso: React.FC<{x: number; y: number; w: number; d: number; p: number; f: string}> = ({x, y, w, d, p, f}) => (
  <g>
    <L p={p} w={6} f={f} fo={0.55} d={poli([x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0])} />
    {Array.from({length: w - 1}, (_, i) => <L key={i} p={tw(p, 0.4, 1)} w={1.6} d={`M${pt([x + i + 1, y, 0])}L${pt([x + i + 1, y + d, 0])}`} />)}
    {Array.from({length: d - 1}, (_, i) => <L key={'d' + i} p={tw(p, 0.4, 1)} w={1.6} d={`M${pt([x, y + i + 1, 0])}L${pt([x + w, y + i + 1, 0])}`} />)}
  </g>
);
/** Ambiente: dos paredes del fondo con espesor, piso y rayado de sombra. */
export const Ambiente: React.FC<{x: number; y: number; w?: number; d?: number; h?: number; p: number; f: string; f2: string}> = ({x, y, w = 6, d = 6, h = 4, p, f, f2}) => (
  <g>
    <Piso x={x} y={y} w={w} d={d} p={p} f={f2} />
    <L p={p} w={6} f={oscurece(f, 0.86)} fo={0.95} d={poli([x, y, 0], [x, y + d, 0], [x, y + d, h], [x, y, h])} />
    <L p={p} w={6} f={f} fo={0.95} d={poli([x, y, 0], [x + w, y, 0], [x + w, y, h], [x, y, h])} />
    <L p={tw(p, 0.3, 1)} w={6} f={Q.linea} d={poli([x - 0.2, y - 0.2, h], [x + w, y - 0.2, h], [x + w, y, h], [x, y, h], [x, y + d, h], [x - 0.2, y + d, h])} />
  </g>
);
/** Cota con flechitas y medida, como en un plano. */
export const Cota: React.FC<{a: V; b: V; t: string; p: number}> = ({a, b, t, p}) => {
  const [x1, y1] = iso(...a), [x2, y2] = iso(...b), g = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return <g opacity={0.8}><L p={p} w={2.5} d={`M${x1} ${y1}L${x2} ${y2}`} />{[[x1, y1], [x2, y2]].map(([x, y], i) => <path key={i} d="M-12 -12 L12 12" stroke={Q.linea} strokeWidth={3.5} transform={`translate(${x} ${y})`} opacity={p} />)}
    <text transform={`translate(${(x1 + x2) / 2} ${(y1 + y2) / 2}) rotate(${g}) translate(0 -14)`} textAnchor="middle" fontFamily="IBM Plex Mono" fontSize={30} fill={Q.linea} opacity={tw(p, 0.6, 1)}>{t}</text></g>;
};
export const Planta: React.FC<{x: number; y: number; p: number; t: number; k?: number}> = ({x, y, p, t, k = 1}) => {
  const [a, b] = iso(x + 0.35, y + 0.35, 0.6 * k);
  return <g><Caja x={x} y={y} w={0.7 * k} d={0.7 * k} h={0.6 * k} p={p} f={Q.coral} /><g transform={`translate(${a} ${b}) scale(${k})`}>{[-62, -30, 4, 36, 66].map((g, i) => <g key={g} transform={`rotate(${g + Math.sin(t * 1.4 + i) * 3})`}><L p={p} w={4} f={i % 2 ? '#3FAE8B' : Q.menta} d="M0 0 C-44 -50 -34 -130 0 -176 C34 -130 44 -50 0 0Z" /><L p={p} w={2.5} d="M0 0 V-140" /></g>)}</g></g>;
};
/** Lápiz técnico real: cuerpo hexagonal, virola y punta. Origen: la punta. */
export const Lapiz: React.FC<{x: number; y: number; k?: number; g?: number}> = ({x, y, k = 1, g = 36}) => (
  <g transform={`translate(${x} ${y}) rotate(${g}) scale(${k})`}>
    <path d="M14 -20 L-10 -760 L70 -760 L64 -60Z" fill="#041B3A" opacity={0.35} transform="translate(46 34)" />
    <path d="M0 0 L-26 -92 H26Z" fill="#E9C79A" /><path d="M0 0 L-9 -32 H9Z" fill="#23262E" /><path d="M0 0 L26 -92 H8Z" fill="#C79A68" />
    <path d="M-28 -92 Q-14 -104 0 -92 Q14 -104 28 -92 V-680 H-28Z" fill="#7B52E8" /><path d="M-28 -92 Q-20 -100 -12 -96 V-680 H-28Z" fill="#A98BFF" /><path d="M12 -97 Q20 -101 28 -92 V-680 H12Z" fill="#5430B4" />
    <path d="M-29 -680 H29 V-742 H-29Z" fill="#C9CED6" /><path d="M-29 -694 H29 M-29 -712 H29 M-29 -728 H29" stroke="#8B929E" strokeWidth={4} /><path d="M-27 -742 V-792 Q0 -818 27 -792 V-742Z" fill="#FF8E8E" /><path d="M8 -742 V-806 Q22 -802 27 -792 V-742Z" fill="#D96A70" />
  </g>
);
export const entra = (t: number, a: number, d = 0.5) => tw(t, a, a + d, 0, 1, E.io);
