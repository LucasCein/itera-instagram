import React from 'react';
import {Img, staticFile} from 'remotion';

// «Corner pin»: pega una imagen plana (UI nítida) sobre un cuadrilátero medido en Blender (pantalla en perspectiva).
// Las esquinas se exportan por cuadro desde Blender (ver scripts/estudio/madrugada_esquinas.py) en px de 1080×1920,
// en orden sup-izq, sup-der, inf-der, inf-izq de la imagen.

type Pt = [number, number];

const adj = (m: number[]) => [
  m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4],
  m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
  m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3],
];
const mul = (a: number[], b: number[]) => {
  const c = Array(9).fill(0);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) c[3 * i + j] += a[3 * i + k] * b[3 * k + j];
  return c;
};
const mulv = (m: number[], v: number[]) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const base = (p: Pt[]) => {
  const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1];
  const v = mulv(adj(m), [p[3][0], p[3][1], 1]);
  return mul(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
};

/** matrix3d CSS que lleva el rectángulo w×h (origen arriba a la izquierda) al cuadrilátero q. */
export const matrizEsquinas = (w: number, h: number, q: Pt[]) => {
  const s = base([[0, 0], [w, 0], [w, h], [0, h]]);
  const d = base(q);
  const t = mul(d, adj(s));
  const n = t.map((x) => x / t[8]);
  return `matrix3d(${n[0]},${n[3]},0,${n[6]},${n[1]},${n[4]},0,${n[7]},0,0,1,0,${n[2]},${n[5]},0,1)`;
};

export const PantallaPegada: React.FC<{src: string; w: number; h: number; q: Pt[]; style?: React.CSSProperties}> = ({src, w, h, q, style}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '0 0', transform: matrizEsquinas(w, h, q), ...style}} />
);
