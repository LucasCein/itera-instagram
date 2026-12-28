// Dibujo hecho con celdas: una grilla de 54 × 81 casilleros de planilla, cada uno con su color. Todo se pinta acá, a mano y por código.
export const COLS = 54, FILAS = 81;
export type Cuadro = (string | null)[];
const vacio = (): Cuadro => new Array(COLS * FILAS).fill(null);

const LETRAS: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], B: ['11110', '10001', '11110', '10001', '10001', '10001', '11110'], C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  E: ['11111', '10000', '11110', '10000', '10000', '10000', '11111'], I: ['111', '010', '010', '010', '010', '010', '111'], L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'], N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'], O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  S: ['01111', '10000', '01110', '00001', '00001', '00001', '11110'], T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'], U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'], X: ['10001', '01010', '00100', '00100', '01010', '10001', '10001'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'], P: ['11110', '10001', '11110', '10000', '10000', '10000', '10000'], R: ['11110', '10001', '11110', '10100', '10010', '10001', '10001'], ' ': ['000', '000', '000', '000', '000', '000', '000'],
};
const pintor = (q: Cuadro) => {
  const p = (x: number, y: number, c: string) => {x = Math.round(x); y = Math.round(y); if (x >= 0 && x < COLS && y >= 0 && y < FILAS) q[y * COLS + x] = c;};
  const r = (x: number, y: number, w: number, h: number, c: string) => {for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);};
  const mapa = (x: number, y: number, filas: string[], pal: Record<string, string>) => filas.forEach((f, j) => [...f].forEach((k, i) => pal[k] && p(x + i, y + j, pal[k])));
  const disco = (x: number, y: number, a: number, c: string) => {for (let j = -a; j <= a; j++) for (let i = -a; i <= a; i++) if (i * i + j * j <= a * a + a * .6) p(x + i, y + j, c);};
  const texto = (s: string, x: number, y: number, k: number, c: string) => {for (const ch of s) {const g = LETRAS[ch]; g.forEach((f, j) => [...f].forEach((v, i) => v === '1' && r(x + i * k, y + j * k, k, k, c))); x += (g[0].length + 1) * k;}};
  return {p, r, mapa, disco, texto};
};
export const anchoL = (s: string, k = 1) => [...s].reduce((a, c) => a + (LETRAS[c][0].length + 1) * k, -k);

export const gancho = (): Cuadro => {
  const q = vacio(), {texto} = pintor(q);
  texto('NO', Math.round((COLS - anchoL('NO', 4)) / 2), 9, 4, '#D6382B');
  texto('CAMBIES', Math.round((COLS - anchoL('CAMBIES')) / 2), 42, 1, '#1E3B2E');
  texto('TU EXCEL', Math.round((COLS - anchoL('TU EXCEL')) / 2), 52, 1, '#1E7A4C');
  return q;
};

// ------------------------------------------------------------------ la distribuidora
const CAMION = [
  '..............................aaaaaaaa....',
  'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwabbbbbbba...',
  'wWWWWWWWWWWWWWWWWWWWWWWWWWWWWwabvvvvvba...',
  'wWWWWWWWWWWWWWWWWWWWWWWWWWWWWwabvvvvvvba..',
  'wWWWWWWWWWWWWWWWWWWWWWWWWWWWWwabvvffvvba..',
  'wWWWWWWWWWWWWWWWWWWWWWWWWWWWWwabvvffvvba..',
  'wWWWWWWWWWWWWWWWWWWWWWWWWWWWWwabvhhhhvba..',
  'wWWWWWWWWWWWWWWWWWWWWWWWWWWWWwabbbbbbbbaa.',
  'wGGGGGGGGGGGGGGGGGGGGGGGGGGGGwabbbbbbbbbba',
  'wgggggggggggggggggggggggggggggabbbbmbbbbba',
  'wWWWWWWWWWWWWWWWWWWWWWWWWWWWWwabbbbbbbbbla',
  'wWWWWWWWWWWWWWWWWWWWWWWWWWWWWwabbbbbbbbbLa',
  'ssssssssssssssssssssssssssssssaaaaaaaaaaaa',
  '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.',
];
const PC = {w: '#C9D3D0', W: '#F4F7F2', G: '#2E9A63', g: '#1E7A4C', n: '#1E7A4C', a: '#A8321F', b: '#E2553A', v: '#A9D6E4', f: '#E8B08A', h: '#2B3C6B', m: '#7A2417', l: '#FFE28A', L: '#F7B73C', s: '#6E7B80', k: '#2A2F3A'};
const OPER = [['..aaaa..', '.aaaaaa.', '..ffff..', '..feef..', '..ffff..', '.cccccc.', 'fccyyccf', 'f.cyyc.f', '..cccc..', '..pppp..', '..p..p..', '..p..p..', '.kk..kk.'], ['..aaaa..', '.aaaaaa.', '..ffff..', '..feef..', '..ffff..', '.cccccc.', 'fccyyccf', 'f.cyyc.f', '..cccc..', '..pppp..', '..pp.p..', '.kk..p..', '.....kk.'], ['..aaaa.f', '.aaaaaaf', '..ffff.c', '..feef.c', '..fmmf.c', '.ccccccc', 'fccyycc.', 'f.cyyc..', '..cccc..', '..pppp..', '..p..p..', '..p..p..', '.kk..kk.']];
const PO = {a: '#F0B429', f: '#E0A07A', e: '#2A1B18', c: '#2B5C8A', y: '#F4E04D', p: '#38445E', k: '#1D2029', m: '#8A2A22'};
const BULTO = ['cCCCCc', 'cCttCc', 'cCttCc', 'cccccc', 'cdddde'];
const PB = {c: '#B67A3E', C: '#D79B58', t: '#F1D9A0', d: '#9A6231', e: '#7E4D25'};

export const distribuidora = (t: number): Cuadro => {
  const q = vacio(), {p, r, mapa, disco, texto} = pintor(q);
  const s = Math.floor(t * 12) / 12;
  // cielo en franjas con trama
  const cielo = ['#5FB4DC', '#7CC4E3', '#9BD3E8', '#BCE2EC', '#D9EDE8'];
  for (let y = 0; y < 46; y++) for (let x = 0; x < COLS; x++) {const k = y / 9.2, i = Math.floor(k), d = k - i; p(x, y, cielo[Math.min(4, i + ((x + y * 2) % 4) / 4 < k - i + i && ((x * 2 + y) % 4) / 4 < d ? i + 1 : i)] ?? cielo[4]);}
  disco(45, 9, 4, '#FFE08A'); disco(45, 9, 3, '#FFC83D');
  for (const [x0, y, v] of [[4, 6, .9], [26, 12, 1.5], [44, 20, 1.1]]) {const x = ((x0 + s * v) % 66) - 10; r(x + 2, y, 6, 1, '#FFFFFF'); r(x, y + 1, 11, 2, '#FFFFFF'); r(x, y + 3, 11, 1, '#DCEBF0');}
  // galpón
  r(0, 26, 50, 36, '#C8CFC4'); for (let x = 1; x < 50; x += 3) r(x, 26, 1, 36, '#B4BDB2');
  for (let i = 0; i < 27; i++) {r(i - 1, 25 - Math.floor(i / 5), 1, 3, '#7E3A2A'); r(51 - i, 25 - Math.floor(i / 5), 1, 3, '#7E3A2A');}
  for (let i = 0; i < 26; i++) {r(i, 26 - Math.floor(i / 5) + 1, 1, Math.floor(i / 5), '#D8DDD2'); r(50 - i, 26 - Math.floor(i / 5) + 1, 1, Math.floor(i / 5), '#D8DDD2');}
  r(0, 28, 50, 11, '#1E7A4C'); r(0, 39, 50, 1, '#14532F'); r(0, 28, 50, 1, '#3FB07A');
  texto('PEDIDOS', 5, 30, 1, '#F7FBF4');
  // portón abierto con estanterías que se llenan y se vacían
  r(3, 42, 44, 20, '#3A3230'); r(3, 42, 44, 1, '#6B6E68'); r(3, 43, 44, 1, '#8B8F88');
  for (let e = 0; e < 3; e++) {
    r(5, 48 + e * 5, 27, 1, '#E8833A');
    for (let c = 0; c < 4; c++) {const n = (c * 7 + e * 3 + Math.floor(s * 2.2)) % 9; if (n > 1) mapa(5 + c * 7, 43 + e * 5, BULTO, n % 2 ? {...PB, t: '#7FC8E8'} : PB);}
  }
  for (const x of [4, 11, 18, 25, 32]) r(x, 44, 1, 18, '#355C9A');
  r(33, 44, 13, 17, '#5A4A40'); r(34, 45, 11, 6, '#22302B'); for (let i = 0; i < 5; i++) r(35 + i * 2, 50 - ((i * 3 + Math.floor(s * 4)) % 4) - 1, 1, ((i * 3 + Math.floor(s * 4)) % 4) + 1, ['#4FD18B', '#F4E04D', '#4FD18B', '#F27A54', '#4FD18B'][i]);
  // piso
  r(0, 62, COLS, 19, '#6F7780'); for (let i = 0; i < 90; i++) p((i * 37) % COLS, 62 + ((i * 11) % 19), i % 2 ? '#7D858D' : '#646C75'); r(0, 62, COLS, 1, '#D8D2BE'); r(0, 63, COLS, 1, '#A59F8C');
  for (let x = -((s * 0) % 12); x < COLS; x += 12) r(x, 78, 7, 1, '#F4E9C0');
  // operario que lleva bultos al camión
  const ida = (s * .55) % 2, k = ida < 1 ? ida : 2 - ida, ox = 6 + k * 17;
  const listo = t > 3.9;
  mapa(listo ? 38 : ox, listo ? 49 : 50, OPER[listo ? 2 : Math.floor(s * 6) % 2], PO); if (!listo && ida < 1) mapa(ox + 6, 53, BULTO, PB);
  // camión: entra, frena, espera y arranca
  const entra = Math.min(1, Math.max(0, (t - .55) / .9)), e2 = 1 - (1 - entra) ** 3;
  const cx = -44 + e2 * 50 + Math.max(0, t - 4.5) ** 2 * 26, bote = entra < 1 && Math.floor(s * 12) % 2 ? 1 : 0;
  mapa(cx, 62 - bote, CAMION, PC); for (const d of [4, 12, 20]) mapa(cx + d, 64 - bote, BULTO, PB);
  for (const w of [5, 11, 33]) {disco(cx + w + 1, 76, 3, '#1D2029'); disco(cx + w + 1, 76, 1, '#AEB6BC'); p(cx + w + 1 + (Math.floor(s * 8) % 2 && (entra < 1 || t > 4.5) ? 1 : 0), 75, '#5C656C');}
  if (t > 4.4) for (let i = 0; i < 3; i++) disco(cx - 3 - i * 4, 73 - i, 1 + (i % 2), i ? '#E4E8E4' : '#C4CAC8');
  return q;
};
/** Un visto enorme, para «quedate con tu planilla». */
export const visto = (): Cuadro => {
  const q = vacio(), {r} = pintor(q);
  for (let i = 0; i < 13; i++) r(9 + i, 34 + i, 7, 7, '#1E7A4C');
  for (let i = 0; i < 22; i++) r(21 + i, 46 - i, 7, 7, i % 1 ? '#1E7A4C' : '#2E9A63');
  return q;
};
