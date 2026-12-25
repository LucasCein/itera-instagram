// Fede: un forzudo hecho con una sola línea. La pose son articulaciones; el contorno sale de ahí y siempre tiene la misma
// cantidad de puntos, así que puede volverse cualquier otra cosa (un garabato, un teléfono) sin cortar el trazo.
export type P = [number, number];
export type Pose = {cadera: P; hombro: P; rI: P; rD: P; pI: P; pD: P; cI: P; cD: P; mI: P; mD: P; cab: P; giro: number};
export const PISO = 1668;
const mas = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const mezcla = (a: P, b: P, k: number): P => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const dir = (a: P, b: P): P => {const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];};

/** Contorno de un brazo de la axila al hombro. lado: -1 izquierda del cuadro, 1 derecha. */
const brazo = (h: P, c: P, m: P, lado: number): P[] => {
  const n = (d: P): P => (lado < 0 ? [d[1], -d[0]] : [-d[1], d[0]]);
  const a = dir(h, c), b = dir(c, m), na = n(a), nb = n(b);
  const nm = dir([0, 0], [na[0] + nb[0], na[1] + nb[1]]);
  return [
    mas(mas(h, na, 34), a, 26), mas(mezcla(h, c, 0.55), na, 44), mas(c, nm, 25), mas(mezcla(c, m, 0.4), nb, 33), mas(mezcla(c, m, 0.85), nb, 19),
    mas(mas(m, nb, 30), b, 6), mas(mas(m, nb, 24), b, 34), mas(m, b, 42), mas(mas(m, nb, -24), b, 34), mas(mas(m, nb, -30), b, 6),
    mas(mezcla(c, m, 0.85), nb, -19), mas(mezcla(c, m, 0.4), nb, -31), mas(c, nm, -26), mas(mezcla(h, c, 0.55), na, -46), mas(h, na, -40),
  ];
};
const cabeza = (p: Pose, n = 11): P[] => Array.from({length: n}, (_, i) => {
  const a = ((130 + (280 * i) / (n - 1)) * Math.PI) / 180 + (p.giro * Math.PI) / 180;
  return [p.cab[0] + Math.cos(a) * 76, p.cab[1] + Math.sin(a) * 88] as P;
});
export const contorno = (p: Pose): P[] => {
  const {cadera: q, hombro: h, rI, rD, pI, pD, cI, cD, mI, mD} = p;
  const hI: P = [h[0] - 92, h[1]], hD: P = [h[0] + 92, h[1]];
  const pierna = (r: P, f: P, s: number) => {
    const a = dir(q, r), b = dir(r, f);
    const nA: P = s < 0 ? [a[1], -a[0]] : [-a[1], a[0]], nB: P = s < 0 ? [b[1], -b[0]] : [-b[1], b[0]];
    const base: P = [q[0] + s * 40, q[1] + 12];
    // de afuera (desde el pie) y de adentro
    const fuera: P[] = [[f[0] + s * 74, PISO - 6], [f[0] + s * 66, PISO - 32], [f[0] + s * 26, PISO - 52], mas(mezcla(r, f, 0.45), nB, -40), mas(r, nB, -34), mas(mezcla(base, r, 0.45), nA, -56)];
    const dentro: P[] = [mas(mezcla(base, r, 0.6), nA, 34), mas(r, nB, 26), mas(mezcla(r, f, 0.45), nB, 26), [f[0] - s * 22, PISO - 50], [f[0] - s * 26, PISO - 6]];
    return {fuera, dentro};
  };
  const I = pierna(rI, pI, -1), D = pierna(rD, pD, 1);
  const cuello: P[] = [[p.cab[0] - 40, h[1] - 44]], cuelloD: P[] = [[p.cab[0] + 40, h[1] - 44]];
  return [
    ...I.fuera, [q[0] - 82, q[1] - 6], [h[0] * 0.45 + q[0] * 0.55 - 72, h[1] * 0.45 + q[1] * 0.55],
    ...brazo(hI, cI, mI, -1), ...cuello, ...cabeza(p), ...cuelloD, ...brazo(hD, cD, mD, 1).reverse(),
    [h[0] * 0.45 + q[0] * 0.55 + 72, h[1] * 0.45 + q[1] * 0.55], [q[0] + 82, q[1] - 6],
    ...D.fuera.reverse(), ...[...D.dentro].reverse(), [q[0], q[1] + 62], ...I.dentro, [pI[0] - 74, PISO - 4],
  ];
};
export const N = contorno({cadera: [540, 1370], hombro: [540, 1130], rI: [470, 1500], rD: [610, 1500], pI: [460, PISO], pD: [620, PISO], cI: [400, 1200], cD: [680, 1200], mI: [430, 1300], mD: [650, 1300], cab: [540, 1000], giro: 0}).length;

/** Curva suave por los puntos (Catmull-Rom). */
export const trazo = (q: P[], cerrado = false) => {
  const n = q.length;
  const g = (i: number) => (cerrado ? q[(i + n) % n] : q[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`;
  for (let i = 0; i < (cerrado ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
};
const largo = (q: P[]) => q.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - q[i][0], p[1] - q[i][1]), 0);
/** n puntos repartidos parejo sobre un camino. */
export const repartir = (q: P[], n = N): P[] => {
  const T = largo(q);
  const r: P[] = [];
  let i = 0, ac = 0;
  for (let k = 0; k < n; k++) {
    const s = (T * k) / (n - 1);
    while (i < q.length - 2 && ac + Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) < s) {ac += Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]); i++;}
    const L = Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) || 1;
    r.push(mezcla(q[i], q[i + 1], Math.min(1, (s - ac) / L)));
  }
  return r;
};
/** Garabato en el piso: lo que queda de Fede. */
export const GARABATO: P[] = Array.from({length: N}, (_, i) => {
  const a = (i / (N - 1)) * Math.PI * 2;
  return [540 + 250 * Math.sin(a * 2 + 0.4) + 90 * Math.sin(a * 9), 1595 + 48 * Math.sin(a * 5 + 1) + 34 * Math.cos(a * 11)] as P;
});
/** Rectángulo redondeado que empieza abajo a la izquierda, como el pie de Fede. */
export const rectangulo = (x: number, y: number, w: number, h: number, r: number): P[] => {
  const q: P[] = [];
  const arco = (cx: number, cy: number, a0: number) => {for (let i = 0; i <= 8; i++) {const a = ((a0 + (90 * i) / 8) * Math.PI) / 180; q.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);}};
  arco(x + r, y + h - r, 90); arco(x + r, y + r, 180); arco(x + w - r, y + r, 270); arco(x + w - r, y + h - r, 0);
  q.push([x + r, y + h]);
  return repartir(q);
};
export const mezclaLinea = (a: P[], b: P[], k: number) => a.map((p, i) => mezcla(p, b[i], k));
export const mezclaPose = (a: Pose, b: Pose, k: number): Pose => {
  const r = {} as Record<string, unknown>;
  (Object.keys(a) as (keyof Pose)[]).forEach((q) => {r[q] = q === 'giro' ? a.giro + (b.giro - a.giro) * k : mezcla(a[q] as P, b[q] as P, k);});
  return r as Pose;
};
