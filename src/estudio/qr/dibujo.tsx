// Piezas de «Adentro del QR»: casas-módulo, vecinos cuadrados, celular y rótulos, todo estampado con dos tintas (violeta y naranja).
import React from 'react';
import {random} from 'remotion';
import {E, tw} from '../lib';
import MATRIZ from './matriz.json';

export const T = {papel: '#FFF4E0', vio: '#3A1FA6', negro: '#1B1236', nar: '#FF5B2A', ama: '#FFCB47', fondo: '#5B33D6', cafe: '#7B4322'};
export const TITULO = '"Bowlby One", sans-serif';
export const C = 100, N = MATRIZ.length;
/** El módulo donde vive el cartero: es el hueco que deja cuando sale. */
export const CASA: [number, number] = [14, 28];
export const hay = (c: number, f: number) => f >= 0 && c >= 0 && f < N && c < N && MATRIZ[f][c] === '1';
export const esPlaza = (c: number, f: number) => (c < 7 && f < 7) || (c > N - 8 && f < 7) || (c < 7 && f > N - 8);
const az = (s: string, c: number, f: number) => random(`qr${s}${c}-${f}`);

const cuadro = (x: number, y: number, w: number, h: number, s: string, j = 2.4) => {
  const d = (k: number) => (random(`${s}${k}`) - 0.5) * 2 * j;
  return `M${x + d(1)} ${y + d(2)} L${x + w + d(3)} ${y + d(4)} L${x + w + d(5)} ${y + h + d(6)} L${x + d(7)} ${y + h + d(8)}Z`;
};
export const PLANO = MATRIZ.flatMap((r, f) => [...r].map((v, c) => (v === '1' ? `M${c * C - 0.5} ${f * C - 0.5}h${C + 1}v${C + 1}h${-C - 1}z` : ''))).join('');

/** Pop de sello: cae grande y asienta. */
export const golpe = (t: number, a: number, d = 0.16) => (t < a ? 0 : tw(t, a, a + d, 1.5, 1, E.out));

const CARTELES = ['BAR', 'KIOSCO', 'PAN', 'FLORES', 'LIBROS'];
/** Frente de una casa. `det` 0..1: de lejos es un cuadradito de QR; de cerca tiene ventanas, techo y puerta. */
export const Casa: React.FC<{c: number; f: number; det: number; t: number}> = ({c, f, det, t}) => {
  const x = c * C, y = f * C, k = `h${c}-${f}`, r = (s: string) => az(s, c, f);
  const color = r('col') < 0.24 ? T.negro : T.vio, piso = !hay(c, f + 1), techo = !hay(c, f - 1);
  const tipo = Math.floor(r('tipo') * 5), luz = (i: number) => (random(`${k}l${i}${Math.floor(t * 0.9 + r('d') * 9)}`) < 0.42 ? T.ama : T.papel);
  const vent = (vx: number, vy: number, w: number, h: number, i: number) => (
    <g key={i}><path d={cuadro(vx, vy, w, h, `${k}v${i}`, 1.4)} fill={luz(i)} /><path d={`M${vx + w / 2} ${vy}v${h}M${vx} ${vy + h * 0.45}h${w}`} stroke={color} strokeWidth={2.6} />
      {i % 3 === 1 ? <path d={`M${vx - 3} ${vy + h + 1}h${w + 6}`} stroke={T.nar} strokeWidth={6} /> : null}</g>
  );
  return (
    <g>
      {det > 0 ? <path d={cuadro(x + 5, y + 5, C, C, `${k}n`, 2.5)} fill={T.nar} opacity={det} /> : null}
      <path d={det > 0 ? cuadro(x - 0.5, y - 0.5, C + 1, C + 1, k, 1.8) : `M${x - 0.5} ${y - 0.5}h${C + 1}v${C + 1}h${-C - 1}z`} fill={color} />
      {det > 0.02 ? (
        <g opacity={det}>
          {piso ? (
            <>
              {r('neg') < 0.45 ? (
                <>
                  <path d={`M${x + 8} ${y + 34}h84v13q-7 8 -14 0q-7 8 -14 0q-7 8 -14 0q-7 8 -14 0q-7 8 -14 0q-7 8 -14 0z`} fill={T.nar} />
                  <text x={x + 50} y={y + 26} textAnchor="middle" fontFamily={TITULO} fontSize={17} fill={T.papel}>{CARTELES[Math.floor(r('car') * 5)]}</text>
                  {vent(x + 12, y + 55, 40, 28, 1)}
                </>
              ) : (<>{vent(x + 14, y + 16, 26, 28, 0)}{vent(x + 58, y + 16, 26, 28, 2)}{vent(x + 14, y + 58, 26, 24, 4)}</>)}
              <path d={`M${x + 62} ${y + 100}v-36q12 -14 24 0v36z`} fill={T.papel} /><circle cx={x + 80} cy={y + 82} r={2.6} fill={color} />
            </>
          ) : tipo === 0 ? [0, 1, 2, 3].map((i) => vent(x + 14 + (i % 2) * 44, y + 14 + Math.floor(i / 2) * 42, 28, 30, i))
            : tipo === 1 ? <>{vent(x + 14, y + 20, 72, 34, 1)}<path d={`M${x + 8} ${y + 78}h84M${x + 12} ${y + 60}v18M${x + 27} ${y + 60}v18M${x + 42} ${y + 60}v18M${x + 57} ${y + 60}v18M${x + 72} ${y + 60}v18M${x + 88} ${y + 60}v18M${x + 8} ${y + 60}h84`} stroke={T.papel} strokeWidth={3} fill="none" /></>
            : tipo === 2 ? <><circle cx={x + 50} cy={y + 50} r={27} fill={luz(7)} /><path d={`M${x + 50} ${y + 23}v54M${x + 23} ${y + 50}h54`} stroke={color} strokeWidth={3.4} /></>
            : tipo === 3 ? [0, 1, 2].map((i) => vent(x + 13 + i * 27, y + 18, 20, 58, i))
            : <>{vent(x + 16, y + 18, 30, 56, 1)}<g><circle cx={x + 71} cy={y + 46} r={11} fill={T.papel} /><path d={`M${x + 55} ${y + 76}q0 -18 16 -18q16 0 16 18z`} fill={T.papel} /><path d={`M${x + 52} ${y + 78}h38`} stroke={T.nar} strokeWidth={6} /></g></>}
          {techo ? <Techo x={x} y={y} n={Math.floor(r('te') * 6)} t={t + r('f') * 6} color={color} /> : null}
        </g>
      ) : null}
    </g>
  );
};

const Techo: React.FC<{x: number; y: number; n: number; t: number; color: string}> = ({x, y, n, t, color}) => {
  const s = {stroke: color, strokeWidth: 4, fill: 'none', strokeLinecap: 'round' as const};
  if (n === 0) return <g><path d={`M${x + 66} ${y}v-26h16v26`} fill={color} />{[0, 1, 2].map((i) => { const k = (t * 0.55 + i / 3) % 1; return <circle key={i} cx={x + 74 + Math.sin(k * 5) * 7} cy={y - 32 - k * 34} r={4 + k * 7} fill="none" stroke={color} strokeWidth={3} opacity={1 - k} />; })}</g>;
  if (n === 1) return <g><path d={`M${x + 30} ${y}v-42M${x + 14} ${y - 40}h32M${x + 19} ${y - 30}h22`} {...s} /></g>;
  if (n === 2) return <g><path d={`M${x + 8} ${y}v-34M${x + 92} ${y}v-34M${x + 8} ${y - 30}q42 14 84 0`} {...s} />{[0, 1, 2].map((i) => <path key={i} d={`M${x + 20 + i * 22} ${y - 25 + (i === 1 ? 4 : 0)}l${Math.sin(t * 4 + i) * 5} 18h15l${-Math.sin(t * 4 + i) * 5} -18z`} fill={i === 1 ? T.nar : color} />)}</g>;
  if (n === 3) return <g transform={`translate(${x + 48} ${y})`}><path d="M-15 0q-5 -26 10 -26q3 -14 16 -8l-2 -8l7 4l6 -4q5 14 -4 20l2 22z" fill={color} /><path d={`M-14 -4q-22 -2 -18 ${-20 + Math.sin(t * 5) * 7}`} {...s} strokeWidth={5} /></g>;
  if (n === 4) return <g><path d={`M${x + 26} ${y}v-10M${x + 58} ${y}v-10`} {...s} /><path d={`M${x + 20} ${y - 9}h44v-26q-22 -10 -44 0z`} fill={T.nar} /></g>;
  return null;
};

/** Plaza (patrón de esquina): reja, árboles y un monumento que apunta para arriba. */
export const Plaza: React.FC<{c: number; f: number; det: number; t: number; aviso: number}> = ({c, f, det, t, aviso}) => {
  const x = c * C, y = f * C, A = 700;
  const k = 1 + 0.1 * Math.sin(Math.min(1, aviso) * Math.PI);
  return (
    <g transform={`translate(${x + 350} ${y + 350}) scale(${k}) translate(${-x - 350} ${-y - 350})`}>
      <path d={`M${x + 6 * det} ${y + 6 * det}h${A}v${A}h${-A}z M${x + 106} ${y + 106}v488h488v-488z`} fill={T.nar} opacity={det} fillRule="evenodd" />
      <path d={`M${x} ${y}h${A}v${A}h${-A}z M${x + 100} ${y + 100}v500h500v-500z`} fill={T.vio} fillRule="evenodd" />
      <rect x={x + 200} y={y + 200} width={300} height={300} fill={aviso > 0.05 ? T.nar : T.negro} />
      <g opacity={det}>
        {Array.from({length: 13}, (_, i) => <path key={i} d={`M${x + 25 + i * 54} ${y + 20}v56M${x + 25 + i * 54} ${y + 624}v56`} stroke={T.papel} strokeWidth={7} />)}
        {Array.from({length: 9}, (_, i) => <path key={i} d={`M${x + 24} ${y + 122 + i * 54}h52M${x + 624} ${y + 122 + i * 54}h52`} stroke={T.papel} strokeWidth={7} />)}
        {[130, 552].map((dx, i) => <g key={i} transform={`translate(${x + dx + 9} ${y + 600}) rotate(${Math.sin(t * 2 + i) * 2.5})`}><path d="M0 0v-50" stroke={T.negro} strokeWidth={8} /><path d="M-27 -44q-14 -30 8 -42q4 -26 26 -20q26 0 22 26q20 20 -4 36z" fill={T.vio} /><circle cx={-6} cy={-66} r={5} fill={T.nar} /><circle cx={12} cy={-82} r={5} fill={T.nar} /></g>)}
      </g>
      <path d={`M${x + 350} ${y + 232}l92 106h-54v130h-76v-130h-54z`} fill={T.papel} opacity={Math.max(det, Math.min(1, aviso * 3))} />
    </g>
  );
};

export type Gesto = {bi?: [number, number]; bd?: [number, number]; mira?: [number, number]; boca?: 'o' | 'risa' | 'recta'; cierra?: boolean};
/** Vecino: un módulo con patas. Origen en el piso; mide ~100. */
export const Vecino: React.FC<Gesto & {x: number; y: number; s?: number; fase?: number; camina?: number; color?: string; gorra?: 'cartero' | 'casco' | null; bolso?: boolean; sq?: number; rot?: number; dir?: number; sentado?: boolean}> = ({
  x, y, s = 1, fase = 0, camina = 0, color = T.nar, gorra = null, bolso, sq = 0, rot = 0, dir = 1, bi = [-30, 30], bd = [30, 30], mira = [0, 0], boca = 'risa', cierra, sentado,
}) => {
  const bob = -Math.abs(Math.sin(fase)) * 9 * camina, oy = -30 + bob, ln = {stroke: T.negro, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};
  const pie = (f: number, b: number) => (sentado ? [b + 26, 2 + Math.sin(f) * 12] : [b + Math.cos(f) * 22 * camina, -Math.max(0, Math.sin(f)) * 16 * camina]);
  const p1 = pie(fase, -18), p2 = pie(fase + Math.PI, 18);
  const brazo = (lado: number, [dx, dy]: [number, number]) => <g><path d={`M${lado * 38} ${oy - 34} q${dx * 0.6 + lado * 8} ${dy * 0.2 + 8} ${dx} ${dy}`} {...ln} strokeWidth={17} stroke={T.papel} /><path d={`M${lado * 38} ${oy - 34} q${dx * 0.6 + lado * 8} ${dy * 0.2 + 8} ${dx} ${dy}`} {...ln} /><circle cx={lado * 38 + dx} cy={oy - 34 + dy} r={10} fill={T.papel} stroke={T.negro} strokeWidth={6} /></g>;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * dir * (1 + sq * 0.5)} ${s * (1 - sq)})`}>
      {[p1, p2].map((p, i) => <g key={i}><path d={`M${i ? 18 : -18} ${oy - 4}L${p[0]} ${p[1] - 5}`} {...ln} strokeWidth={18} stroke={T.papel} /><path d={`M${i ? 18 : -18} ${oy - 4}L${p[0]} ${p[1] - 5}`} {...ln} /><path d={`M${p[0] - 7} ${p[1]}h22q0 -13 -14 -12z`} fill={T.negro} stroke={T.negro} strokeWidth={5} strokeLinejoin="round" /></g>)}
      <rect x={-46} y={oy - 92} width={92} height={92} rx={5} fill={T.papel} stroke={T.papel} strokeWidth={14} />
      <path d={cuadro(-45, oy - 90, 90, 90, `vec${color}`, 2)} fill={color} />
      <path d={`M45 ${oy - 88}V${oy}H-42`} stroke={T.negro} strokeWidth={6} fill="none" opacity={0.85} />
      {bolso ? <g><path d={`M-40 ${oy - 88}L40 ${oy - 18}`} stroke={T.vio} strokeWidth={8} /><path d={cuadro(24, oy - 34, 44, 36, 'bolso')} fill={T.vio} stroke={T.papel} strokeWidth={4} /><path d={`M24 ${oy - 32}l22 17l22 -17`} stroke={T.papel} strokeWidth={4} fill="none" /></g> : null}
      {[-17, 19].map((ex, i) => <g key={i}>{cierra ? <path d={`M${ex - 11} ${oy - 54}q11 9 22 0`} stroke={T.negro} strokeWidth={6} fill="none" strokeLinecap="round" /> : <><ellipse cx={ex} cy={oy - 55} rx={13} ry={16} fill={T.papel} /><circle cx={ex + mira[0] * 6} cy={oy - 55 + mira[1] * 7} r={7} fill={T.negro} /></>}</g>)}
      {boca === 'o' ? <ellipse cx={1} cy={oy - 24} rx={9} ry={11} fill={T.negro} /> : boca === 'risa' ? <path d={`M-13 ${oy - 30}h28q-3 17 -14 17q-12 0 -14 -17z`} fill={T.negro} /> : <path d={`M-10 ${oy - 23}h22`} stroke={T.negro} strokeWidth={6} strokeLinecap="round" />}
      {brazo(-1, bi)}{brazo(1, bd)}
      {gorra === 'cartero' ? <g transform={`translate(0 ${oy - 90}) rotate(-4)`}><path d="M-44 2q-8 -34 44 -36q50 0 44 36z" fill={T.vio} stroke={T.papel} strokeWidth={5} /><path d="M-10 3h70q-6 15 -30 13z" fill={T.negro} /><path d="M-11 -22h22v14h-22zl11 8l11 -8" fill={T.papel} stroke={T.vio} strokeWidth={2.5} /></g> : null}
      {gorra === 'casco' ? <g transform={`translate(0 ${oy - 88})`}><path d="M-42 2q0 -40 42 -40q42 0 42 40z" fill={T.nar} stroke={T.papel} strokeWidth={5} /><path d="M-54 3h108" stroke={T.nar} strokeWidth={11} strokeLinecap="round" /><path d="M-9 -36v30M9 -36v30" stroke={T.papel} strokeWidth={4} /></g> : null}
    </g>
  );
};

export const Bici: React.FC<{x: number; y: number; giro: number}> = ({x, y, giro}) => (
  <g transform={`translate(${x} ${y})`}>
    {[T.papel, T.negro].map((c, i) => (
      <g key={c} stroke={c} strokeWidth={i ? 7 : 17} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx={-58} cy={-32} r={29} /><circle cx={62} cy={-32} r={29} /><path d="M-58 -32L-22 -74H40L62 -32M-22 -74L4 -32L40 -74M-58 -32H4M40 -74L34 -96H52M-22 -74V-84M-34 -84h24" />
      </g>
    ))}
    {[-58, 62].map((cx) => <path key={cx} d={[0, 1, 2].map((i) => { const a = giro + (i * Math.PI) / 3; return `M${cx - Math.cos(a) * 27} ${-32 - Math.sin(a) * 27}L${cx + Math.cos(a) * 27} ${-32 + Math.sin(a) * 27}`; }).join('')} stroke={T.negro} strokeWidth={3} />)}
  </g>
);

/** Sello de goma con mango: baja sobre (x, y). `alto` = cuánto falta para tocar. */
export const SelloMango: React.FC<{x: number; y: number; alto: number; s?: number}> = ({x, y, alto, s = 1}) => (
  <g transform={`translate(${x} ${y - alto}) scale(${s})`} stroke={T.papel} strokeWidth={6}>
    <path d="M-20 -58q-6 -40 -22 -62q-4 -44 42 -44q46 0 42 44q-16 22 -22 62z" fill={T.nar} /><path d="M-58 -58h116v34h-116z" fill={T.negro} /><path d="M-52 -24h104v22h-104z" fill={T.vio} />
    <path d="M-16 -140q14 -12 30 -4" stroke={T.papel} strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

/** Rótulo estampado: cae, asienta y queda apenas torcido. */
export const Rotulo: React.FC<{t: number; a: number; b?: number; x?: number; y: number; txt: string; size?: number; c?: string; f?: string; rot?: number; ancho?: number}> = ({t, a, b = 99, x = 540, y, txt, size = 92, c = T.papel, f = T.negro, rot = -2, ancho}) => {
  if (t < a || t > b + 0.14) return null;
  const k = golpe(t, a), w = ancho ?? txt.length * size * 0.735 + size * 0.75, h = size * 1.5, sal = tw(t, b, b + 0.14, 1, 0, E.in);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k * sal})`}>
      <path d={cuadro(-w / 2 + 9, -h / 2 + 9, w, h, `${txt}s`, 4)} fill={f === T.nar ? T.negro : T.nar} />
      <path d={cuadro(-w / 2, -h / 2, w, h, txt, 4)} fill={f} />
      <text textAnchor="middle" y={size * 0.37} fontFamily={TITULO} fontSize={size} fill={c} textLength={ancho ? undefined : w - size * 0.7} lengthAdjust="spacingAndGlyphs">{txt}</text>
    </g>
  );
};
