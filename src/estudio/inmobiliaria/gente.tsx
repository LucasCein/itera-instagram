// Figuras de escala, como las que se dibujan en los planos: línea blanca, ropa plana y un gesto cada una.
import React from 'react';
import {Q} from './iso';

export type Ropa = {abrigo: string; pantalon: string; pelo: string; piel: string; largo?: boolean; rodete?: boolean; barba?: boolean; bolso?: string; bufanda?: string};
export const GENTE: Ropa[] = [
  {abrigo: '#FF7F56', pantalon: '#24487A', pelo: '#3A2430', piel: '#F0BE98', largo: true, bolso: '#FFCE54'},
  {abrigo: '#8C67F2', pantalon: '#1B3560', pelo: '#23202B', piel: '#C98C63', barba: true},
  {abrigo: '#FFCE54', pantalon: '#5A3E8F', pelo: '#8A4A2E', piel: '#F3C8A5', rodete: true, bufanda: '#FF7F56'},
  {abrigo: '#73DDBB', pantalon: '#2C3E66', pelo: '#D9DCE4', piel: '#EDBB96', bolso: '#FF7F56'},
  {abrigo: '#FFF3DC', pantalon: '#B4533A', pelo: '#2B1D1B', piel: '#A86D49', largo: true, bufanda: '#8C67F2'},
];
const T: React.FC<{d: string; c: string; w: number}> = ({d, c, w}) => (<g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={Q.linea} strokeWidth={w + 7} /><path d={d} stroke={c} strokeWidth={w} /></g>);

/** Mira a la derecha (dir -1 la da vuelta). `paso` en radianes; `mano` = dónde termina el brazo de adelante. */
export const Figura: React.FC<{q: number; x: number; y: number; k?: number; dir?: 1 | -1; paso?: number; mano?: [number, number]; quieta?: boolean; o?: number; children?: React.ReactNode}> = ({q, x, y, k = 1, dir = 1, paso = 0, mano, quieta, o = 1, children}) => {
  const r = GENTE[q], s = quieta ? 0 : Math.sin(paso), a = quieta ? 7 : 0, sube = quieta ? 0 : Math.abs(Math.cos(paso)) * 5;
  const pie = (v: number) => [v * 34, -Math.max(0, -Math.cos(paso + (v === s ? 0 : Math.PI))) * (quieta ? 0 : 12)];
  const [ax, ay] = pie(s), [bx, by] = pie(-s);
  const [mx, my] = mano ?? [16 - s * 30, -118];
  const cx = (6 + mx) / 2 - 6, cy = (-196 + my) / 2 + 20;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * dir} ${k})`} opacity={o}>
      <ellipse cx={6} cy={4} rx={56} ry={13} fill="#061F42" opacity={0.35} />
      <T w={23} c={r.pantalon} d={`M-4 ${-122 - sube} Q${bx * 0.5 + 6} -64 ${bx - a} ${by - 12}`} />
      <path d={`M${bx - a - 13} ${by - 14} h22 q18 4 20 14 h-42Z`} fill="#1A2233" stroke={Q.linea} strokeWidth={3.5} />
      <T w={23} c={r.pantalon} d={`M6 ${-122 - sube} Q${ax * 0.5 + 10} -64 ${ax + a} ${ay - 12}`} />
      <path d={`M${ax + a - 13} ${ay - 14} h22 q18 4 20 14 h-42Z`} fill="#1A2233" stroke={Q.linea} strokeWidth={3.5} />
      <g transform={`translate(0 ${-sube})`}>
        <T w={17} c={r.abrigo} d={`M-12 -198 Q${-24 + s * 14} -160 ${-14 + s * 28} -122`} />
        {r.largo && <path d="M-26 -262 Q-46 -210 -30 -176 Q-12 -170 2 -190 L6 -250Z" fill={r.pelo} stroke={Q.linea} strokeWidth={3.5} />}
        <path d="M-8 -236 h16 v30 h-16Z" fill={r.piel} stroke={Q.linea} strokeWidth={3} />
        <path d="M-26 -206 Q0 -222 26 -204 Q32 -160 30 -100 Q2 -88 -30 -100 Q-34 -160 -26 -206Z" fill={r.abrigo} stroke={Q.linea} strokeWidth={4} strokeLinejoin="round" />
        <path d="M8 -212 Q14 -160 12 -96 M-20 -128 h14 M20 -190 v40" fill="none" stroke={Q.tinta} strokeWidth={2.6} opacity={0.55} />
        <path d="M-30 -100 Q-34 -160 -26 -206 Q-20 -210 -14 -211 Q-20 -150 -14 -95Z" fill={Q.tinta} opacity={0.18} />
        <path d="M-20 -262 Q-22 -286 2 -288 Q24 -286 23 -262 L28 -251 L22 -249 Q22 -232 6 -231 Q-20 -232 -20 -262Z" fill={r.piel} stroke={Q.linea} strokeWidth={3.6} strokeLinejoin="round" />
        {r.barba && <path d="M-12 -254 Q-4 -246 10 -248 L22 -246 Q20 -230 6 -229 Q-12 -230 -12 -254Z" fill={r.pelo} />}
        <path d="M-24 -252 Q-34 -296 2 -302 Q30 -300 27 -276 Q8 -272 -4 -282 Q-8 -262 -14 -252Z" fill={r.pelo} stroke={Q.linea} strokeWidth={3.4} strokeLinejoin="round" />
        {r.rodete && <circle cx={-22} cy={-300} r={13} fill={r.pelo} stroke={Q.linea} strokeWidth={3.4} />}
        <circle cx={14} cy={-262} r={2.8} fill={Q.tinta} /><path d="M10 -243 Q15 -239 19 -243" stroke={Q.tinta} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        {r.bufanda && <path d="M-16 -222 Q4 -210 18 -222 L20 -206 Q4 -196 -10 -204 L-16 -168 L-30 -172 L-22 -212Z" fill={r.bufanda} stroke={Q.linea} strokeWidth={3.2} strokeLinejoin="round" />}
        {r.bolso && <g><path d="M-18 -204 L22 -128" stroke={Q.linea} strokeWidth={5} /><path d="M-40 -134 h36 l5 40 h-46Z" fill={r.bolso} stroke={Q.linea} strokeWidth={3.5} strokeLinejoin="round" /></g>}
        <T w={17} c={r.abrigo} d={`M8 -196 Q${cx} ${cy} ${mx - 6} ${my}`} />
        <circle cx={mx} cy={my} r={9.5} fill={r.piel} stroke={Q.linea} strokeWidth={3.4} />
        {children}
      </g>
    </g>
  );
};
/** Perro sentado; mueve la cola y la oreja. */
export const PerroSentado: React.FC<{x: number; y: number; k: number; t: number}> = ({x, y, k, t}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} stroke={Q.linea} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx={0} cy={4} rx={82} ry={16} fill="#061F42" opacity={0.35} stroke="none" />
    <g transform={`rotate(${Math.sin(t * 17) * 17} -52 -22)`}><path d="M-46 -14 Q-104 -22 -104 -84 Q-92 -60 -40 -44Z" fill="#E7A052" /></g>
    <path d="M-60 0 Q-78 -70 -30 -112 Q0 -150 30 -140 L44 -70 L40 0Z" fill="#E7A052" /><path d="M-60 0 Q-66 -52 -26 -58 Q8 -52 2 0Z" fill="#F0B469" />
    <path d="M14 -110 Q46 -96 40 0 H16 Q24 -60 14 -110Z" fill="#FFF3DC" /><path d="M10 0 V-46 M36 0 h18 q4 -14 -14 -14" fill="#FFF3DC" />
    <path d="M-10 -196 Q14 -224 48 -212 Q66 -196 96 -186 Q106 -168 90 -158 Q60 -146 40 -140 Q0 -132 -12 -156Z" fill="#E7A052" /><path d="M52 -188 Q80 -190 96 -186 Q106 -168 90 -158 Q66 -150 50 -154Z" fill="#FFF3DC" />
    <path d="M90 -188 q14 0 12 12 q-12 4 -16 -4Z" fill={Q.tinta} /><circle cx={46} cy={-190} r={4.5} fill={Q.tinta} stroke="none" />
    <g transform={`rotate(${Math.sin(t * 6) * 5} 4 -202)`}><path d="M10 -208 Q-34 -210 -30 -146 Q-10 -140 8 -168Z" fill="#A9632D" /></g>
    <path d="M-8 -146 Q16 -126 46 -140 L44 -124 Q16 -112 -8 -130Z" fill="#8C67F2" /><circle cx={24} cy={-114} r={8} fill="#FFCE54" />
    <path d={`M66 -152 q4 ${22 + Math.sin(t * 9) * 4} 14 0Z`} fill="#FF7F56" />
  </g>
);
export const Llave: React.FC<{x: number; y: number; k: number; g: number}> = ({x, y, k, g}) => (
  <g transform={`translate(${x} ${y}) rotate(${g}) scale(${k})`} stroke={Q.linea} strokeWidth={3} strokeLinejoin="round">
    <circle cx={0} cy={12} r={13} fill="none" strokeWidth={5} />
    <g transform="rotate(12 0 22)"><path fillRule="evenodd" d="M0 20 a21 21 0 1 1 -.1 0Z M0 27 a7 7 0 1 0 .1 0Z" fill="#FFCE54" /><path d="M-7 60 H7 V132 L0 140 L-7 132Z M7 98 h12 v8 h-5 v6 h5 v10 h-12Z" fill="#FFCE54" /><path d="M-1 64 V128" stroke="#B98618" strokeWidth={2.6} /></g>
    <g transform="rotate(-26 0 22)"><path d="M0 22 V44" /><path d="M-26 66 L0 42 L26 66 V98 H-26Z" fill="#8C67F2" /><path d="M-7 98 V78 H7 V98" fill="#FFF3DC" /></g>
  </g>
);
