// «La cuadra»: títeres de papel articulados con ganchitos de bronce. Cada pieza es un recorte con filo claro y sombra sobre la de abajo.
import React from 'react';
import {random} from 'remotion';

export const K = {
  kraft: '#C99A63', kraftS: '#A87B48', crema: '#FBF1DC', verde: '#2B7C78', verdeS: '#1C5A5B', rojo: '#D9462B', mosta: '#F1B338', rosa: '#F0A79B', noche: '#2A2333', cielo: '#A9D3D6',
  piel: '#E9AE84', piel2: '#C98458', piel3: '#8E5A3E', gris: '#D8D2C6', violeta: '#6B45D8', celeste: '#6FAFC9',
};
type P = [number, number];
/** Recorte: sombra dura corrida, cuerpo y filo de papel. */
export const Rec: React.FC<{d: string; c: string; s?: number; filo?: number; o?: number}> = ({d, c, s = 7, filo = 3, o = 0.26}) => (
  <g>{s ? <path d={d} fill="#2A1A12" opacity={o} transform={`translate(${s} ${s * 1.25})`} /> : null}<path d={d} fill={c} />{filo ? <path d={d} fill="none" stroke="#FFF9EC" strokeWidth={filo} opacity={0.62} /> : null}</g>
);
/** Contorno cortado a mano: rectángulo o elipse con los bordes apenas quebrados. */
export const caja = (x: number, y: number, w: number, h: number, j = 3, s = `${x}${y}`) => { const r = (k: number) => (random(`${s}-${k}`) - 0.5) * 2 * j; return `M${x + r(1)} ${y + r(2)}L${x + w * 0.5 + r(9)} ${y + r(10)}L${x + w + r(3)} ${y + r(4)}L${x + w + r(5)} ${y + h + r(6)}L${x + r(7)} ${y + h + r(8)}Z`; };
export const oval = (x: number, y: number, a: number, b = a, n = 16, s = `${x}${y}`) => 'M' + Array.from({length: n}, (_, i) => { const t = (i / n) * Math.PI * 2, q = 1 + (random(`${s}o${i}`) - 0.5) * 0.045; return `${(x + Math.cos(t) * a * q).toFixed(1)} ${(y + Math.sin(t) * b * q).toFixed(1)}`; }).join('L') + 'Z';
export const Ganchito: React.FC<{p: P}> = ({p}) => <g><circle cx={p[0]} cy={p[1]} r={9} fill="#C08A2B" /><circle cx={p[0] - 2} cy={p[1] - 2} r={5} fill="#F6DA8C" /></g>;

/** Hueso de papel entre dos puntos, ancho a → b. */
const Hueso: React.FC<{a: P; b: P; w: number; w2?: number; c: string}> = ({a, b, w, w2 = w * 0.84, c}) => {
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(an), ny = Math.cos(an), ex = Math.cos(an), ey = Math.sin(an);
  const q = (p: P, u: number, v: number) => `${(p[0] + nx * u + ex * v).toFixed(1)} ${(p[1] + ny * u + ey * v).toFixed(1)}`;
  return <Rec c={c} d={`M${q(a, w / 2, 0)}L${q(a, w * 0.34, -w * 0.4)}L${q(a, -w * 0.34, -w * 0.4)}L${q(a, -w / 2, 0)}L${q(b, -w2 / 2, 0)}L${q(b, -w2 * 0.34, w2 * 0.4)}L${q(b, w2 * 0.34, w2 * 0.4)}L${q(b, w2 / 2, 0)}Z`} />;
};
const codo = (a: P, b: P, L: number, lado: number): P => { const dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1, d = Math.min(q, 2 * L - 1), h = Math.sqrt(L * L - (d * d) / 4); return [(a[0] + b[0]) / 2 + (lado * h * dy) / q, (a[1] + b[1]) / 2 - (lado * h * dx) / q]; };
/** Brazo o pierna: hombro, mano y largo; el codo se resuelve solo. */
export const Brazo: React.FC<{a: P; b: P; L: number; lado?: number; c: string; piel: string; w?: number; puno?: number; children?: React.ReactNode}> = ({a, b, L, lado = 1, c, piel, w = 58, children}) => {
  const q = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1, (2 * L - 2) / q), m: P = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], e = codo(a, m, L, lado), g = (Math.atan2(m[1] - e[1], m[0] - e[0]) * 180) / Math.PI;
  return <g><Hueso a={a} b={e} w={w} c={c} /><Hueso a={e} b={m} w={w * 0.82} c={c} /><g transform={`translate(${m[0]} ${m[1]}) rotate(${g})`}><Rec c={piel} d="M-6 -20L30 -24L56 -14L58 -2L40 0L58 6L54 18L30 24L-6 20Z" /><path d="M30 -6h22M30 8h20" stroke="#5A2F1E" strokeWidth={3} opacity={0.5} /></g><Ganchito p={e} />{children ? <g transform={`translate(${m[0]} ${m[1]})`}>{children}</g> : null}</g>;
};

export type Cara = {abre?: number; mira?: P; ceja?: number; cierra?: boolean; susto?: boolean};
const Ojos: React.FC<Cara & {x1: number; x2: number; y: number; r?: number}> = ({x1, x2, y, r = 13, mira = [0, 0], cierra, susto}) => (
  <g>{[x1, x2].map((x) => cierra ? <path key={x} d={`M${x - r} ${y}q${r} ${r} ${2 * r} 0`} stroke={K.noche} strokeWidth={6} fill="none" strokeLinecap="round" /> : <g key={x}><path d={oval(x, y, r * (susto ? 1.7 : 1.25), r * (susto ? 1.8 : 1.35), 12, `ojo${x}`)} fill="#fff" /><circle cx={x + mira[0] * r * 0.55} cy={y + mira[1] * r * 0.6} r={r * (susto ? 0.42 : 0.66)} fill={K.noche} /></g>)}</g>
);
const Boca: React.FC<{x: number; y: number; w: number; abre?: number; triste?: boolean}> = ({x, y, w, abre = 0, triste}) => abre > 0.12 ? <g><path d={`M${x - w / 2} ${y - 3}L${x + w / 2} ${y - 3}L${x + w * 0.36} ${y + abre * w * 0.72}L${x - w * 0.36} ${y + abre * w * 0.72}Z`} fill="#6E1F24" /><path d={`M${x - w * 0.4} ${y - 3}h${w * 0.8}v${Math.min(9, abre * 16)}h${-w * 0.8}z`} fill="#fff" /></g> : <path d={`M${x - w / 2} ${y}q${w / 2} ${triste ? -w * 0.28 : w * 0.3} ${w} 0`} stroke="#6E1F24" strokeWidth={6} fill="none" strokeLinecap="round" />;

/** Nico: flaco, rulos, anteojos y remera con una arroba. Origen: los pies. Alto ~930. */
export const Nico: React.FC<Cara & {mi: P; md: P; giro?: number; piernas?: [number, number]; inclina?: number; colgado?: boolean; t: number}> = ({mi, md, giro = 0, piernas = [0, 0], inclina = 0, t, colgado, ...c}) => {
  const pie = (x: number, a: number, k: number): React.ReactNode => { const r = (a * Math.PI) / 180, rod: P = [x + Math.sin(r) * 170, -400 + Math.cos(r) * 170], p: P = [rod[0] + Math.sin(r * (colgado ? -1.4 : 0.3)) * 175, rod[1] + Math.cos(r * (colgado ? -1.4 : 0.3)) * 175]; return <g key={k}><Hueso a={[x, -410]} b={rod} w={70} c="#3E5C93" /><Hueso a={rod} b={p} w={60} c="#3E5C93" /><Ganchito p={rod} /><Rec c={K.crema} d={`M${p[0] - 30} ${p[1] + 8}L${p[0] + 26} ${p[1] + 4}L${p[0] + 72} ${p[1] + 34}L${p[0] + 74} ${p[1] + 52}L${p[0] - 32} ${p[1] + 52}Z`} /><path d={`M${p[0] - 30} ${p[1] + 42}H${p[0] + 74}`} stroke={K.rojo} strokeWidth={9} /></g>; };
  return (
    <g>
      {pie(-38, -4 + piernas[0], 0)}{pie(38, 4 + piernas[1], 1)}
      <g transform={`translate(0 -410) rotate(${inclina}) translate(0 410)`}>
        <Brazo a={[86, -690]} b={md} L={158} lado={-1} c={K.verde} piel={K.piel} />
        <Rec c={K.verde} d="M-112 -730L-60 -752L60 -752L112 -730L96 -380L-92 -382Z" /><text x={2} y={-520} textAnchor="middle" fontFamily="DM Sans" fontWeight={800} fontSize={150} fill={K.crema}>@</text>
        <Rec c={K.piel} d="M-32 -790L34 -790L38 -736L0 -716L-38 -736Z" s={4} />
        <g transform={`translate(0 -760) rotate(${giro}) translate(0 760)`}>
          <Rec c="#5B3520" d={oval(-4, -935, 132, 104, 20, 'pelon')} />
          <Rec c={K.piel} d="M-92 -930L-70 -990L72 -990L96 -920L84 -830L40 -780L-34 -778L-84 -828Z" />
          <Rec c={K.piel} d={oval(-96, -880, 22, 28, 10, 'orejan')} s={3} />
          {[[-92, -976], [-46, -1004], [6, -1012], [58, -998], [98, -966], [-20, -966], [38, -964]].map(([x, y], i) => <Rec key={i} c={i % 2 ? '#6B4128' : '#5B3520'} d={oval(x, y, 40, 36, 12, `rulo${i}`)} s={4} filo={2} />)}
          <Ojos {...c} x1={-34} x2={42} y={-892} /><g fill="none" stroke={K.noche} strokeWidth={9}><rect x={-66} y={-922} width={62} height={56} rx={16} /><rect x={12} y={-922} width={62} height={56} rx={16} /><path d="M-4 -900h16M-66 -902l-26 -6" /></g>
          <Rec c={K.piel2} d="M2 -880L30 -838L-6 -836Z" s={2} filo={0} />
          <Boca x={8} y={-812} w={58} abre={c.abre} triste={c.susto} />
        </g>
        <Brazo a={[-88, -690]} b={mi} L={158} lado={1} c={K.verde} piel={K.piel} />
        <Ganchito p={[-88, -690]} /><Ganchito p={[84, -690]} />
      </g>
    </g>
  );
};

/** Beba: rodete con lapicera, delantal, anteojos en la punta de la nariz. Origen: detrás del mostrador (y = 0 es la tapa). */
export const Beba: React.FC<Cara & {mi: P; md: P; giro?: number; lapiz?: boolean}> = ({mi, md, giro = 0, lapiz = true, ...c}) => (
  <g>
    <Rec c={K.rojo} d="M-150 -300L-84 -346L84 -346L152 -300L176 60L-176 60Z" /><Rec c={K.crema} d="M-86 -250L-52 -340L-30 -340L-24 -270L28 -270L34 -340L56 -340L92 -250L104 60L-104 60Z" s={4} />
    <Rec c={K.mosta} d={caja(-46, -150, 92, 78)} s={3} /><path d="M-30 -122h60M-30 -100h42" stroke={K.noche} strokeWidth={5} opacity={0.6} />
    <Rec c={K.piel2} d="M-36 -390L36 -390L42 -336L0 -312L-42 -336Z" s={4} />
    <g transform={`translate(0 -360) rotate(${giro}) translate(0 360)`}>
      <Rec c="#B9B4BC" d={oval(8, -640, 66, 58, 14, 'rodete')} /><path d="M-52 -664L84 -610" stroke={K.mosta} strokeWidth={13} strokeLinecap="round" /><path d="M-52 -664l-18 -7" stroke={K.noche} strokeWidth={11} strokeLinecap="round" />
      <Rec c="#CFCBD2" d={oval(0, -510, 134, 124, 20, 'pelob')} />
      <Rec c={K.piel2} d="M-98 -520L-60 -584L58 -586L98 -520L92 -420L44 -362L-42 -362L-92 -420Z" />
      <Rec c="#CFCBD2" d="M-112 -520L-84 -606L0 -626L86 -608L114 -518L58 -566L-10 -578L-66 -560Z" s={4} />
      {[-104, 104].map((x) => <circle key={x} cx={x} cy={-440} r={13} fill={K.mosta} stroke="#FFF9EC" strokeWidth={3} />)}
      <Ojos {...c} x1={-40} x2={40} y={-486} /><path d={`M-66 ${-522 - (c.ceja ?? 0)}l46 ${-6 + (c.ceja ?? 0)}M22 ${-528 - (c.ceja ?? 0) * 0.3}l46 6`} stroke="#8D8792" strokeWidth={11} strokeLinecap="round" />
      <g fill="rgba(255,255,255,0.25)" stroke={K.rojo} strokeWidth={8}><path d="M-72 -470h60q0 42 -30 42q-30 0 -30 -42zM12 -470h60q0 42 -30 42q-30 0 -30 -42zM-12 -466h24" /></g>
      <Rec c={K.piel3} d="M-16 -462L14 -462L24 -424L-20 -424Z" s={2} filo={0} />
      {[-62, 62].map((x) => <path key={x} d={oval(x, -412, 21, 15, 10, `ch${x}`)} fill={K.rosa} opacity={0.75} />)}
      <Boca x={0} y={-396} w={54} abre={c.abre} />
    </g>
    <Brazo a={[-124, -282]} b={mi} L={136} lado={1} c={K.rojo} piel={K.piel2} w={64} />
    <Brazo a={[124, -282]} b={md} L={136} lado={-1} c={K.rojo} piel={K.piel2} w={64}>{lapiz ? <g transform="rotate(38)"><path d="M12 -8L-40 -74" stroke={K.celeste} strokeWidth={12} strokeLinecap="round" /><path d="M12 -8l9 12" stroke={K.noche} strokeWidth={7} strokeLinecap="round" /></g> : null}</Brazo>
    <Ganchito p={[-124, -282]} /><Ganchito p={[124, -282]} />
  </g>
);

/** Vecino que compra. Mira a la izquierda. Origen: los pies. */
export const Cliente: React.FC<Cara & {ropa: string; pelo: string; piel: string; mano: P; paso?: number; gorra?: boolean; alto?: number}> = ({ropa, pelo, piel, mano, paso = 0, gorra, alto = 1, ...c}) => (
  <g transform={`scale(${alto})`}>
    {[-1, 1].map((s) => { const r = Math.sin(paso) * 24 * s * (Math.PI / 180), k: P = [s * 26 + Math.sin(r) * 170, -400 + Math.cos(r) * 180], p: P = [k[0] + Math.sin(r * 0.4) * 170, k[1] + Math.cos(r * 0.4) * 172]; return <g key={s}><Hueso a={[s * 26, -410]} b={k} w={76} c={K.noche} /><Hueso a={k} b={p} w={64} c={K.noche} /><Rec c="#7A4A2C" d={`M${p[0] + 30} ${p[1] + 6}L${p[0] - 26} ${p[1] + 4}L${p[0] - 72} ${p[1] + 34}L${p[0] - 72} ${p[1] + 50}L${p[0] + 32} ${p[1] + 50}Z`} /></g>; })}
    <Rec c={ropa} d="M-116 -720L-58 -750L62 -750L118 -720L108 -372L-104 -372Z" />{[0, 1, 2].map((i) => <path key={i} d={`M-108 ${-640 + i * 90}H110`} stroke="#FFF9EC" strokeWidth={16} opacity={gorra ? 0.75 : 0} />)}
    <Rec c={piel} d="M-34 -792L34 -792L38 -736L0 -716L-38 -736Z" s={4} />
    <Rec c={pelo} d={oval(14, -920, 122, 112, 18, `p${ropa}`)} /><Rec c={piel} d="M-104 -930L-80 -990L58 -988L84 -920L70 -826L24 -778L-48 -780L-92 -834Z" />
    {gorra ? <><Rec c={K.mosta} d="M-104 -960Q-84 -1056 10 -1052Q104 -1044 108 -956Z" /><Rec c="#C98A1D" d="M-186 -952L-96 -978L30 -966L30 -944L-180 -930Z" /></> : <Rec c={pelo} d="M-112 -930L-94 -1024L10 -1052L112 -1010L132 -880L96 -780L84 -930L20 -986Z" />}
    <Ojos {...c} x1={-62} x2={10} y={-894} /><Rec c={piel} d="M-34 -884L-66 -836L-22 -832Z" s={3} /><Boca x={-34} y={-812} w={50} abre={c.abre} />
    <Brazo a={[-60, -684]} b={mano} L={168} lado={1} c={ropa} piel={piel} /><Ganchito p={[-60, -684]} />
  </g>
);

export const Alfajor: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><Rec c={K.rojo} d="M-52 -26L-34 -22L34 -22L52 -28L48 0L54 26L34 20L-34 20L-54 26L-48 0Z" s={4} /><path d={oval(0, -1, 25, 17, 14, 'alf')} fill={K.crema} /><path d="M-13 -1h26" stroke={K.rojo} strokeWidth={6} /></g>;
export const Balde: React.FC<{x: number; y: number; r?: number; c: string; txt: string; children?: React.ReactNode}> = ({x, y, r = 0, c, txt, children}) => <g transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-70 96Q0 -46 70 96" stroke={K.noche} strokeWidth={7} fill="none" />{children}<Rec c={c} d="M-84 90L84 90L62 214L-62 214Z" /><path d="M-82 106H80" stroke="#FFF9EC" strokeWidth={7} opacity={0.8} /><text y={172} textAnchor="middle" fontFamily="DM Sans" fontWeight={900} fontSize={33} fill="#FFF9EC">{txt}</text></g>;
export const Polea: React.FC<{x: number; y: number; g: number; r?: number}> = ({x, y, g, r = 44}) => <g transform={`translate(${x} ${y})`}><Rec c={K.kraftS} d={caja(-15, -110, 30, 116, 2, `po${x}`)} s={5} /><g transform={`rotate(${g})`}><Rec c={K.mosta} d={oval(0, 0, r, r, 18, 'pol')} />{[0, 60, 120].map((a) => <path key={a} d={`M${-r * 0.62} 0H${r * 0.62}`} stroke={K.kraftS} strokeWidth={8} transform={`rotate(${a})`} />)}</g><Ganchito p={[0, 0]} /></g>;
/** El perro sin nombre: hoy duerme en el balde o arriba del mostrador. Origen: apoyo. */
export const Perro: React.FC<{t: number; ojo?: boolean}> = ({t, ojo}) => { const b = Math.sin(t * 2.4) * 4; return <g><Rec c="#B57A45" d={`M-150 0Q-164 ${-84 - b} -60 ${-96 - b}Q50 ${-108 - b} 118 -52Q142 -24 134 0Z`} /><Rec c="#F3E3C6" d="M-20 0Q-10 -44 50 -40L70 0Z" s={0} /><Rec c="#B57A45" d="M70 -8Q56 -78 120 -84Q176 -84 206 -36Q210 -6 180 0L90 0Z" /><Rec c="#7E4E2A" d="M88 -76Q66 -50 84 -12Q112 -16 116 -64Z" s={4} /><path d={oval(203, -28, 13, 11, 10, 'hoc')} fill={K.noche} />{ojo ? <><circle cx={150} cy={-48} r={11} fill="#fff" /><circle cx={153} cy={-48} r={6} fill={K.noche} /></> : <path d="M138 -46q12 9 24 0" stroke={K.noche} strokeWidth={6} fill="none" strokeLinecap="round" />}<path d={`M-146 -14Q-196 -20 -188 ${-62 + Math.sin(t * 3) * 5}`} stroke="#B57A45" strokeWidth={21} fill="none" strokeLinecap="round" /></g>; };
/** Globo de papel cortado. */
export const Globo: React.FC<{x: number; y: number; txt: string; k: number; size?: number; pico?: P | null; c?: string; f?: string}> = ({x, y, txt, k, size = 62, pico = [0, 110], c = K.noche, f = K.crema}) => {
  if (k <= 0) return null;
  const ls = txt.split('\n'), w = Math.max(...ls.map((l) => l.length)) * size * 0.56 + 84, h = ls.length * size * 1.08 + 62;
  return <g transform={`translate(${x} ${y}) scale(${k}) rotate(${(1 - k) * 10 - 1.5})`}><Rec c={f} s={10} d={`M${-w / 2} ${-h / 2 + 14}L${-w / 2 + 18} ${-h / 2}${pico && pico[1] < 0 ? `L${pico[0] - 32} ${-h / 2 - 1}L${pico[0]} ${pico[1] - h / 2 + 40}L${pico[0] + 32} ${-h / 2 - 2}` : ''}L${w / 2 - 12} ${-h / 2 - 4}L${w / 2} ${-h / 2 + 16}L${w / 2 - 4} ${h / 2 - 12}L${w / 2 - 22} ${h / 2}${pico && pico[1] > 0 ? `L${pico[0] + 34} ${h / 2 + 2}L${pico[0]} ${pico[1] + h / 2 - 40}L${pico[0] - 30} ${h / 2}` : ''}L${-w / 2 + 14} ${h / 2 + 2}L${-w / 2 - 3} ${h / 2 - 16}Z`} />{ls.map((l, i) => <text key={i} y={-h / 2 + 31 + size * (0.88 + i * 1.08)} textAnchor="middle" fontFamily="DM Sans" fontWeight={900} fontSize={size} letterSpacing={-size * 0.03} fill={c}>{l}</text>)}</g>;
};
