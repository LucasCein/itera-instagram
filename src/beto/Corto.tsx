import React from 'react';
import {AbsoluteFill, Audio, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {Beto, BETO, BetoPose, pose, Mouth} from '../personajes/Beto';
import {k, tw, ease, wobble, breathe, jiggle, clamp01} from '../personajes/anim';
import {LogoMark} from '../campaign/components/Logo';
import plan from './plan.json';

// "Beto" — corto animado de Ítera. Un comerciante se ahoga entre WhatsApp, planillas y papelitos;
// Ítera transforma el caos en un sistema y Beto recupera su tiempo. Remate: "Menos tareas. Más tiempo para crecer."
// Los tiempos salen de la voz (src/beto/plan.json, scripts/beto/plan.mjs).

export const FPS = 30;
export const CORTO_DURATION = Math.round(plan.end * FPS);

type Line = {id: string; text: string; at: number; dur: number};
const L: Record<string, Line> = Object.fromEntries((plan.lines as Line[]).map((l) => [l.id, l]));
const wordAt = (id: string, n: number) => {
  const l = L[id];
  const words = l.text.split(' ');
  const total = words.reduce((s, w) => s + w.length + 1, 0);
  const before = words.slice(0, n).reduce((s, w) => s + w.length + 1, 0);
  return l.at + (before / total) * l.dur * 0.94;
};

const P = {
  wall: '#F6D3C8',
  wall2: '#F1C2B4',
  shelf: '#B8694A',
  counter: '#3B2A7A',
  counterTop: '#5B44B0',
  counterEdge: '#2A1D5C',
  cream: '#FFF6EE',
  navy: '#26305E',
  violet: brand.accent,
  deep: brand.accentDark,
  lilac: '#B9A2F6',
  mustard: '#F2B632',
  coral: '#F07E62',
  teal: '#3E8F8B',
  green: '#3FBF6E',
  paper: '#FFFDF8',
  postit: '#FFE066',
  sky: '#9FD2F0',
};
const SANS = brand.font;
const SERIF = brand.serif;

// ---------- tiempos clave ----------
const T = {
  wave: wordAt('b1', 0) + 0.1,
  phone: L.b2.at + 0.15,
  bubbles: wordAt('b3', 0),
  sheet: wordAt('b3', 3),
  papers: wordAt('b3', 4),
  mas1: wordAt('b4', 1), mas2: wordAt('b4', 3), mas3: wordAt('b4', 4),
  bury: L.b5.at - 0.2,
  flag: L.b5.at + 1.2,
  itera: wordAt('b6', 2),
  order: wordAt('b6', 5),
  reveal: wordAt('b6', 5) + 0.7,
  dash: L.b7.at,
  peel: L.b7.at + 1.6,
  relax: L.b8.at,
  water: L.b9.at - 0.2,
  logo: L.b10.at,
};

// ---------- utilidades ----------
const Shadow: React.FC<{d: string; o?: number}> = ({d, o = 0.12}) => <path d={d} fill="#3A1E2E" opacity={o} />;

// ---------- escenario ----------
const Shop: React.FC<{t: number; day: number}> = ({t}) => {
  const jars = [[150, P.coral], [230, P.mustard], [310, P.teal], [400, P.lilac], [700, P.coral], [790, P.teal], [880, P.mustard], [960, P.violet]] as [number, string][];
  const boxes = [[150, P.teal, 90], [255, P.mustard, 70], [345, P.coral, 110], [690, P.violet, 80], [790, P.mustard, 100], [905, P.teal, 70]] as [number, string, number][];
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill={P.wall} />
      {/* textura de pared: rayas suaves y puntitos */}
      {Array.from({length: 22}, (_, i) => <rect key={i} x={-200 + i * 70} y={-200} width={30} height={2400} fill={P.wall2} opacity={0.45} />)}
      {/* cartel */}
      <g transform="translate(540 300)">
        <rect x={-300} y={-70} width={600} height={140} rx={20} fill={P.navy} />
        <rect x={-286} y={-56} width={572} height={112} rx={14} fill="none" stroke={P.mustard} strokeWidth={4} strokeDasharray="10 10" />
        <text y={22} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={74} fill={P.cream}>Almacén Beto</text>
      </g>
      {/* ventana */}
      <g transform="translate(70 430)">
        <rect x={-10} y={-10} width={220} height={300} rx={16} fill={P.cream} />
        <rect x={0} y={0} width={200} height={280} rx={10} fill={P.sky} />
        <circle cx={140} cy={70} r={36} fill="#FFE08A" />
        <path d="M0 220 Q 60 180 120 210 T 200 200 L200 280 L0 280 Z" fill="#7CC59A" />
        <rect x={96} y={0} width={10} height={280} fill={P.cream} />
      </g>
      {/* estantes */}
      {[560, 820].map((y, s) => (
        <g key={y}>
          <rect x={110 + (s ? 0 : 260)} y={y} width={s ? 900 : 640} height={22} rx={4} fill={P.shelf} />
          <rect x={110 + (s ? 0 : 260)} y={y + 22} width={s ? 900 : 640} height={10} fill="#3A1E2E" opacity={0.12} />
        </g>
      ))}
      {jars.filter(([x]) => x > 360).map(([x, c], i) => (
        <g key={i} transform={`translate(${x} 560)`}>
          <rect x={-30} y={-96} width={60} height={96} rx={14} fill={c} />
          <rect x={-34} y={-108} width={68} height={18} rx={6} fill={P.navy} />
          <rect x={-20} y={-70} width={40} height={30} rx={6} fill={P.cream} opacity={0.85} />
          <rect x={14} y={-90} width={8} height={70} rx={4} fill="#FFFFFF" opacity={0.3} />
        </g>
      ))}
      {boxes.map(([x, c, h], i) => (
        <g key={i} transform={`translate(${x} 820)`}>
          <rect x={-40} y={-h} width={80} height={h} rx={6} fill={c} />
          <rect x={-40} y={-h} width={80} height={14} rx={6} fill="#000" opacity={0.12} />
          <circle cx={0} cy={-h / 2} r={12} fill={P.cream} opacity={0.8} />
        </g>
      ))}
      {/* lámpara */}
      <g transform={`translate(800 0) rotate(${Math.sin(t * 1.3) * 1.5} 0 0)`}>
        <line x1={0} y1={0} x2={0} y2={150} stroke={P.navy} strokeWidth={4} />
        <path d="M-60 200 Q 0 120 60 200 Z" fill={P.mustard} />
        <circle cx={0} cy={204} r={14} fill="#FFF3C4" />
      </g>
    </g>
  );
};

const Counter: React.FC = () => (
  <g>
    <rect x={-200} y={1236} width={1480} height={40} rx={8} fill={P.counterTop} />
    <rect x={-200} y={1270} width={1480} height={900} fill={P.counter} />
    {Array.from({length: 18}, (_, i) => <rect key={i} x={-200 + i * 90} y={1300} width={44} height={900} fill={P.counterEdge} opacity={0.35} />)}
    <rect x={-200} y={1270} width={1480} height={14} fill={P.counterEdge} />
  </g>
);

// ---------- utilería ----------
const Mate: React.FC<{tilt?: number}> = ({tilt = 0}) => (
  <g transform={`rotate(${tilt})`}>
    <line x1={8} y1={-50} x2={-34} y2={-150} stroke="#C9C2B8" strokeWidth={7} strokeLinecap="round" />
    <path d="M-30 -50 C -46 -10, -34 30, 0 34 C 34 30, 46 -10, 30 -50 Z" fill={P.teal} />
    <rect x={-33} y={-58} width={66} height={12} rx={5} fill="#C9C2B8" />
    <path d="M-30 -40 C -40 -6, -28 22, -6 30" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.3} strokeLinecap="round" />
  </g>
);

const Phone: React.FC<{x: number; y: number; t: number; buzz: number; badge: number; glow: number; rot?: number}> = ({x, y, t, buzz, badge, glow, rot = 0}) => {
  const jx = buzz * Math.sin(t * 90) * 5;
  return (
    <g transform={`translate(${x + jx} ${y}) rotate(${rot + buzz * Math.sin(t * 70) * 4})`}>
      {glow > 0 && <circle r={150 * glow} fill={P.lilac} opacity={0.35 * glow} />}
      <rect x={-44} y={-84} width={88} height={168} rx={18} fill={P.navy} />
      <rect x={-37} y={-74} width={74} height={148} rx={12} fill={glow > 0.5 ? P.violet : '#EFE9FF'} />
      {[0, 1, 2].map((i) => <rect key={i} x={-26} y={-54 + i * 30} width={52 - i * 10} height={16} rx={8} fill={P.green} opacity={badge > i ? 0.9 : 0} />)}
      {badge > 0 && (
        <g transform="translate(40 -84)">
          <circle r={badge > 9 ? 34 : 24} fill="#E5484D" />
          <text y={10} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={badge > 9 ? 26 : 26} fill="#FFF">{badge > 99 ? '99+' : Math.round(badge)}</text>
        </g>
      )}
    </g>
  );
};

const Bubble: React.FC<{w?: number}> = ({w = 150}) => (
  <g>
    <rect x={-w / 2 + 5} y={-34 + 7} width={w} height={68} rx={26} fill="#3A1E2E" opacity={0.15} />
    <rect x={-w / 2} y={-34} width={w} height={68} rx={26} fill={P.green} />
    <path d={`M${-w / 2 + 18} 30 l -12 20 l 30 -18 Z`} fill={P.green} />
    <rect x={-w / 2 + 20} y={-14} width={w - 50} height={10} rx={5} fill="#FFFFFF" opacity={0.9} />
    <rect x={-w / 2 + 20} y={4} width={w - 80} height={10} rx={5} fill="#FFFFFF" opacity={0.6} />
  </g>
);

const Paper: React.FC<{w?: number; h?: number; c?: string}> = ({w = 90, h = 110, c = P.paper}) => (
  <g>
    <rect x={-w / 2 + 4} y={-h / 2 + 6} width={w} height={h} fill="#3A1E2E" opacity={0.13} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill={c} />
    {c !== P.postit && [0, 1, 2, 3].map((i) => <rect key={i} x={-w / 2 + 12} y={-h / 2 + 18 + i * 20} width={w - 24 - (i % 2) * 18} height={6} rx={3} fill="#C9B9D8" />)}
    {c === P.postit && <path d={`M${-w / 2 + 14} ${-6} q 16 -14 30 0 t 30 0`} stroke="#3A1E2E" strokeWidth={4} fill="none" opacity={0.6} />}
  </g>
);

// Planilla que se desenrolla desde arriba.
const Sheet: React.FC<{t: number}> = ({t}) => {
  const p = tw(t, T.sheet - 0.05, T.sheet + 0.45, 0, 1, ease.back);
  const swing = wobble(t, T.sheet + 0.35, 4, 1.4, 2.5);
  if (p <= 0 || t > T.itera + 0.6) return null;
  const suck = tw(t, T.itera, T.itera + 0.6, 0, 1, ease.in);
  const h = 820 * p;
  return (
    <g transform={`translate(${interpolate(suck, [0, 1], [190, 640])} ${interpolate(suck, [0, 1], [-20, 1150])}) rotate(${-6 + swing + suck * 200}) scale(${1 - suck})`}>
      <rect x={-6} y={0} width={300} height={h} fill="#3A1E2E" opacity={0.12} transform="translate(8 10)" />
      <rect x={0} y={0} width={290} height={h} fill={P.paper} />
      <clipPath id="sheetClip"><rect x={0} y={0} width={290} height={h} /></clipPath>
      <g clipPath="url(#sheetClip)">
        {Array.from({length: 26}, (_, i) => <line key={`h${i}`} x1={0} x2={290} y1={i * 32} y2={i * 32} stroke={P.green} strokeWidth={2} opacity={0.6} />)}
        {[60, 140, 220].map((x) => <line key={x} x1={x} x2={x} y1={0} y2={840} stroke={P.green} strokeWidth={2} opacity={0.6} />)}
        <rect x={0} y={0} width={290} height={32} fill={P.green} opacity={0.85} />
        {Array.from({length: 22}, (_, i) => <rect key={i} x={70 + (i % 3) * 80} y={42 + i * 32} width={40 + random(`s${i}`) * 20} height={12} rx={4} fill={P.navy} opacity={0.35} />)}
      </g>
      <rect x={-12} y={h - 14} width={314} height={30} rx={15} fill="#E9E2F0" />
    </g>
  );
};

// ---------- caos: burbujas, papeles y post-its ----------
type Fly = {x0: number; y0: number; x1: number; y1: number; at: number; rot: number; kind: 'bubble' | 'paper' | 'postit'; s: number};
const FLY: Fly[] = (() => {
  const out: Fly[] = [];
  const rnd = (s: string) => random(s);
  // burbujas que salen del teléfono
  for (let i = 0; i < 7; i++) out.push({x0: 770, y0: 1180, x1: 640 + rnd(`bx${i}`) * 360, y1: 1080 - i * 95, at: T.bubbles + i * 0.16, rot: (rnd(`br${i}`) - 0.5) * 16, kind: 'bubble', s: 0.8 + rnd(`bs${i}`) * 0.3});
  // papelitos que llueven
  for (let i = 0; i < 12; i++) out.push({x0: 80 + rnd(`px${i}`) * 920, y0: -200, x1: 80 + rnd(`pX${i}`) * 920, y1: 1150 + rnd(`pY${i}`) * 90, at: T.papers + i * 0.07, rot: (rnd(`pr${i}`) - 0.5) * 70, kind: 'paper', s: 0.8 + rnd(`ps${i}`) * 0.4});
  // "más": tres oleadas
  [T.mas1, T.mas2, T.mas3].forEach((m, w) => {
    for (let i = 0; i < 6 + w * 3; i++) {
      const kind = i % 3 === 0 ? 'bubble' : 'paper';
      out.push({x0: kind === 'bubble' ? 770 : 80 + rnd(`m${w}${i}`) * 920, y0: kind === 'bubble' ? 1180 : -220,
        x1: 60 + rnd(`mx${w}${i}`) * 960, y1: 420 + rnd(`my${w}${i}`) * 780, at: m + i * 0.035, rot: (rnd(`mr${w}${i}`) - 0.5) * 80, kind, s: 0.8 + rnd(`ms${w}${i}`) * 0.5});
    }
  });
  return out;
})();

const Chaos: React.FC<{t: number}> = ({t}) => {
  if (t > T.itera + 1.2) return null;
  return (
    <g>
      {FLY.map((f, i) => {
        const d = t - f.at;
        if (d < 0) return null;
        // vuelo: burbujas con salto (arco), papeles como hojas (vaivén)
        let x: number, y: number, r: number, sc: number;
        if (f.kind === 'bubble') {
          const p = clamp01(d / 0.45);
          const e = ease.out(p);
          x = f.x0 + (f.x1 - f.x0) * e;
          y = f.y0 + (f.y1 - f.y0) * e - Math.sin(p * Math.PI) * 120;
          r = f.rot * e + wobble(t, f.at + 0.45, 6, 2, 5);
          sc = f.s * (p < 1 ? 0.3 + 0.7 * ease.back(p) : 1 + wobble(t, f.at + 0.45, 0.08, 3, 7));
        } else {
          const p = clamp01(d / 1.3);
          x = f.x0 + (f.x1 - f.x0) * p + Math.sin(d * 5 + i) * 60 * (1 - p);
          y = f.y0 + (f.y1 - f.y0) * ease.io(p);
          r = f.rot + Math.sin(d * 4 + i) * 30 * (1 - p);
          sc = f.s;
        }
        // succión hacia la tableta cuando llega Ítera
        const suck = tw(t, T.itera + (i % 10) * 0.03, T.itera + 0.55 + (i % 10) * 0.03, 0, 1, ease.in);
        if (suck > 0) {
          x = x + (640 - x) * suck;
          y = y + (1150 - y) * suck;
          r = r + suck * 360;
          sc = sc * (1 - suck);
        }
        if (sc <= 0.01) return null;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${sc})`}>
            {f.kind === 'bubble' ? <Bubble /> : <Paper c={i % 5 === 0 ? P.postit : P.paper} />}
          </g>
        );
      })}
    </g>
  );
};

// Montaña de papeles que tapa a Beto.
const Pile: React.FC<{t: number}> = ({t}) => {
  const grow = tw(t, T.bury - 0.6, T.bury + 0.9, 0, 1, ease.io);
  const suck = tw(t, T.itera, T.itera + 0.7, 0, 1, ease.in);
  const h = 640 * grow * (1 - suck);
  if (h < 2) return null;
  const papers = Array.from({length: 46}, (_, i) => {
    const u = random(`pl${i}`), v = random(`pv${i}`);
    const px = 540 + (u - 0.5) * 760 * (1 - v * 0.55);
    const py = 1250 - v * h;
    return {px, py, r: (random(`pr${i}`) - 0.5) * 90, c: i % 6 === 0 ? P.postit : i % 7 === 0 ? P.green : P.paper};
  });
  return (
    <g>
      <path d={`M${540 - 420} 1260 Q 540 ${1260 - h * 1.25} ${540 + 420} 1260 Z`} fill="#EDE4F2" />
      {papers.map((q, i) => (
        <g key={i} transform={`translate(${q.px} ${q.py + (1 - grow) * 40}) rotate(${q.r})`}>
          {q.c === P.green ? <Bubble w={120} /> : <Paper c={q.c} w={100} h={120} />}
        </g>
      ))}
    </g>
  );
};

// La bandera blanca: un papel que asoma con la mano de Beto.
const Flag: React.FC<{t: number}> = ({t}) => {
  const up = tw(t, T.flag, T.flag + 0.35, 0, 1, ease.back);
  const gone = tw(t, T.itera - 0.25, T.itera, 0, 1, ease.in);
  if (up <= 0 || gone >= 1) return null;
  const wave = Math.sin((t - T.flag) * 9) * 14;
  const y = 1250 - 640 * 0.95 - 100 * up + 180 * (1 - up);
  return (
    <g transform={`translate(600 ${y}) rotate(${wave} 0 120)`} opacity={1 - gone}>
      <line x1={0} y1={120} x2={0} y2={-60} stroke={BETO.skin} strokeWidth={36} strokeLinecap="round" />
      <circle cx={0} cy={-70} r={26} fill={BETO.skin} />
      <line x1={0} y1={-70} x2={0} y2={-210} stroke="#8B6A55" strokeWidth={8} />
      <path d={`M0 -210 Q 60 ${-200 + wave} 120 -205 L 120 -130 Q 60 ${-125 + wave} 0 -135 Z`} fill={P.paper} />
    </g>
  );
};

// Ícono de Ítera que llega girando y se vuelve la tableta.
const IteraArrival: React.FC<{t: number}> = ({t}) => {
  const a = T.itera - 0.45;
  const p = tw(t, a, T.itera, 0, 1, ease.out);
  const out = tw(t, T.order - 0.1, T.order + 0.25, 0, 1, ease.in);
  if (p <= 0 || out >= 1) return null;
  const x = interpolate(p, [0, 1], [1200, 640]);
  const y = interpolate(p, [0, 1], [500, 760]) - Math.sin(p * Math.PI) * 120;
  const spin = (t - a) * 540;
  return (
    <g transform={`translate(${x} ${y}) rotate(${spin}) scale(${(1 - out) * (0.9 + 0.1 * Math.sin(t * 20))})`}>
      <circle r={120} fill={P.lilac} opacity={0.35} />
      <circle r={86} fill={P.violet} />
      <g transform="translate(-50 -50)"><svg width={100} height={100} viewBox="0 0 48 48" overflow="visible">
        <g fill="none" strokeWidth="8" strokeLinejoin="round"><path d="M5 31V19l13-13h14L19 19v10" stroke="#FFFFFF" /><path d="M43 17v12L30 42H16l13-13V19" stroke={P.lilac} /></g>
      </svg></g>
    </g>
  );
};

// Tableta con el sistema ordenado (nace del teléfono).
const Tablet: React.FC<{t: number}> = ({t}) => {
  const p = tw(t, T.order - 0.15, T.order + 0.45, 0, 1, ease.back);
  if (p <= 0) return null;
  const w = interpolate(p, [0, 1], [88, 350]), h = interpolate(p, [0, 1], [168, 300]);
  const x = interpolate(p, [0, 1], [770, 765]), y = interpolate(p, [0, 1], [1180, 1080]);
  const cards = [
    {t: 'Pedido #231', s: 'Confirmado', at: T.order + 0.35},
    {t: 'Stock', s: 'Actualizado', at: T.order + 0.5},
    {t: 'Cobro', s: 'Recibido', at: T.order + 0.65},
  ];
  const newOrder = L.b7.at + 0.2;
  const no = tw(t, newOrder, newOrder + 0.35, 0, 1, ease.back);
  const check = tw(t, newOrder + 0.7, newOrder + 0.95, 0, 1, ease.out);
  const ding = wobble(t, newOrder + 0.7, 0.06, 3, 6);
  return (
    <g transform={`translate(${x} ${y}) scale(${1 + ding})`}>
      <rect x={-w / 2 + 8} y={-h / 2 + 12} width={w} height={h} rx={26} fill="#3A1E2E" opacity={0.18} />
      <rect x={-40} y={h / 2 - 6} width={80} height={60} fill={P.navy} />
      <rect x={-90} y={h / 2 + 46} width={180} height={18} rx={8} fill={P.navy} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill={P.navy} />
      <rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h - 24} rx={16} fill="#F7F4FF" />
      {p > 0.6 && (
        <g opacity={tw(t, T.order + 0.2, T.order + 0.4)}>
          <rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={50} rx={16} fill={P.violet} />
          <rect x={-w / 2 + 12} y={-h / 2 + 40} width={w - 24} height={22} fill={P.violet} />
          <g transform={`translate(${-w / 2 + 30} ${-h / 2 + 22})`}><svg width={30} height={30} viewBox="0 0 48 48" overflow="visible">
            <g fill="none" strokeWidth="8" strokeLinejoin="round"><path d="M5 31V19l13-13h14L19 19v10" stroke="#FFF" /><path d="M43 17v12L30 42H16l13-13V19" stroke={P.lilac} /></g></svg></g>
          <text x={-w / 2 + 70} y={-h / 2 + 46} fontFamily={SANS} fontWeight={800} fontSize={24} fill="#FFF">Ítera</text>
          {cards.map((c, i) => {
            const cp = tw(t, c.at, c.at + 0.3, 0, 1, ease.back);
            const cy = -h / 2 + 80 + i * 66 + (1 - cp) * 30 - no * 66;
            return (
              <g key={i} opacity={Math.min(1, cp * 2) * (i === 0 ? 1 - no : 1)} transform={`translate(0 ${cy})`}>
                <rect x={-w / 2 + 26} y={0} width={w - 52} height={56} rx={12} fill="#FFFFFF" stroke="#E3DBFA" strokeWidth={3} />
                <text x={-w / 2 + 44} y={25} fontFamily={SANS} fontWeight={800} fontSize={19} fill={P.navy}>{c.t}</text>
                <text x={-w / 2 + 44} y={46} fontFamily={SANS} fontWeight={500} fontSize={16} fill="#7A7290">{c.s}</text>
                <circle cx={w / 2 - 54} cy={28} r={15} fill={P.green} />
                <path d={`M${w / 2 - 61} 28 l 5 6 l 10 -11`} stroke="#FFF" strokeWidth={4} fill="none" strokeLinecap="round" />
              </g>
            );
          })}
          {/* pedido nuevo que entra y se confirma solo */}
          {no > 0 && (
            <g transform={`translate(${(1 - no) * 300} ${-h / 2 + 80 + 2 * 66})`}>
              <rect x={-w / 2 + 26} y={0} width={w - 52} height={56} rx={12} fill="#FFFFFF" stroke={P.violet} strokeWidth={4} />
              <text x={-w / 2 + 44} y={25} fontFamily={SANS} fontWeight={800} fontSize={19} fill={P.navy}>Pedido #232</text>
              <text x={-w / 2 + 44} y={46} fontFamily={SANS} fontWeight={500} fontSize={16} fill="#7A7290">{check > 0.5 ? 'Confirmado solo' : 'Entrando...'}</text>
              <circle cx={w / 2 - 54} cy={28} r={15 * (0.4 + 0.6 * check)} fill={check > 0 ? P.green : '#DDD'} />
              {check > 0 && <path d={`M${w / 2 - 61} 28 l 5 6 l 10 -11`} stroke="#FFF" strokeWidth={4} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check} />}
            </g>
          )}
        </g>
      )}
    </g>
  );
};

// Planta que crece (el remate "más tiempo para crecer").
const Plant: React.FC<{t: number}> = ({t}) => {
  const g = tw(t, T.water + 0.55, T.water + 1.9, 0, 1, ease.out);
  const sway = Math.sin(t * 2) * 2;
  const leaves = [[0.25, -1], [0.4, 1], [0.55, -1], [0.7, 1], [0.85, -1]] as [number, number][];
  const H = 40 + 330 * g;
  return (
    <g transform="translate(230 1240)">
      <path d="M-46 0 L 46 0 L 58 -96 L -58 -96 Z" fill={P.coral} />
      <rect x={-64} y={-104} width={128} height={22} rx={6} fill="#D9674D" />
      <g transform={`rotate(${sway} 0 -100)`}>
        <path d={`M0 -100 C 10 ${-100 - H * 0.4}, -10 ${-100 - H * 0.7}, 0 ${-100 - H}`} stroke="#3E8F5A" strokeWidth={10} fill="none" strokeLinecap="round" />
        {leaves.map(([u, s], i) => {
          const lp = tw(g, u - 0.2, u + 0.1, 0, 1, ease.back);
          return (
            <ellipse key={i} cx={s * 34 * lp} cy={-100 - H * u} rx={40 * lp} ry={18 * lp} fill={i % 2 ? '#56B36F' : '#3E9A5E'}
              transform={`rotate(${s * -28} ${s * 34 * lp} ${-100 - H * u})`} />
          );
        })}
        {g > 0.92 && <circle cx={0} cy={-100 - H - 14} r={22 * tw(t, T.water + 1.7, T.water + 2.0, 0, 1, ease.back)} fill={P.violet} />}
      </g>
    </g>
  );
};

const WateringCan: React.FC = () => (
  <g transform="rotate(-20)">
    <path d="M-50 -40 L 40 -40 L 46 30 L -56 30 Z" fill={P.teal} />
    <path d="M40 -20 L 110 -70" stroke={P.teal} strokeWidth={14} strokeLinecap="round" />
    <path d="M-50 -30 C -90 -30, -90 20, -52 20" stroke={P.teal} strokeWidth={10} fill="none" />
  </g>
);

// ---------- Beto en el tiempo ----------
const betoAt = (t: number): {p: BetoPose; holdR?: string; holdL?: string; postits: number; scaleY: number; x: number} => {
  const ch1 = tw(t, T.bubbles - 0.1, T.bubbles + 0.4); // primer caos
  const panic = tw(t, T.mas1 - 0.1, T.mas2); // pánico
  const buried = tw(t, T.bury - 0.3, T.bury + 0.8);
  const revealed = t > T.reveal;
  const relax = tw(t, T.relax, T.relax + 0.7);
  // respiración y sacudón general
  const br = breathe(t, 0.9, 1);
  const shake = panic > 0 && t < T.bury + 0.5 ? jiggle(t, 1, 6 * panic, 30) : 0;
  let mouth: Mouth = 'smile';
  let mouthOpen = 0;
  // labio "hablando" no aplica (narrador), pero reacciona
  if (t > T.phone - 0.05) mouth = 'flat';
  if (t > T.bubbles) mouth = 'wavy';
  if (t > T.mas1) {mouth = 'scream'; mouthOpen = 0.5 + 0.5 * Math.abs(Math.sin(t * 9));}
  if (revealed) mouth = 'o';
  if (t > L.b7.at + 1.05) mouth = 'grin';
  if (t > T.relax + 0.3) mouth = 'sip';
  if (t > T.relax + 1.3) mouth = 'smile';
  if (t > T.water + 1.8) mouth = 'grin';

  // brazos: ángulos por clave (anticipación, golpe, reposo)
  const flail = panic * (1 - buried);
  const lSh = k(t, [[0, 10], [T.wave - 0.15, 4, ease.io], [T.wave + 0.2, 150, ease.back], [T.wave + 1.2, 150], [T.wave + 1.5, 10, ease.io],
    [T.bubbles, 10], [T.bubbles + 0.3, 50, ease.back], [T.mas1, 60]]) + flail * (100 + Math.sin(t * 11) * 45);
  const lEl = k(t, [[0, 12], [T.wave + 0.2, 30], [T.wave + 1.5, 12], [T.bubbles + 0.3, 100, ease.back], [T.mas1, 80]]) + (T.wave < t && t < T.wave + 1.2 ? Math.sin((t - T.wave) * 14) * 25 : 0);
  // brazo derecho: mate → agarra el teléfono → manotea
  const rSh = k(t, [[0, -8], [T.phone, -8], [T.phone + 0.5, 50, ease.back], [T.bubbles + 0.2, 45], [T.mas1, 60]]) + flail * (95 + Math.cos(t * 12) * 50);
  const rEl = k(t, [[0, 150], [T.phone, 150], [T.phone + 0.5, 85, ease.back], [T.bubbles + 0.2, 60], [T.mas1, 70]]);

  let p = pose({
    lean: br * 0.8 + shake * 0.3 + k(t, [[0, 0], [T.phone, 0], [T.phone + 0.4, 6, ease.back], [T.bubbles, 0], [T.sheet + 0.2, -4, ease.back], [T.mas1, 0]]),
    squash: 1 + br * 0.008 + wobble(t, T.sheet + 0.35, 0.06, 3, 6) - tw(t, T.mas3, T.mas3 + 0.2, 0, 0.06, ease.out),
    headTilt: shake * 0.6 + k(t, [[0, 0], [T.wave + 0.2, 8, ease.back], [T.wave + 1.4, 0], [T.phone + 0.3, 10, ease.back], [T.bubbles, 0], [T.sheet + 0.2, -10, ease.back], [T.mas1, 0]]),
    headTurn: k(t, [[0, 0], [T.phone + 0.2, 0.5], [T.bubbles, 0.2], [T.sheet, -0.4], [T.papers, 0]]),
    lSh, lEl, rSh, rEl,
    look: [k(t, [[0, 0], [T.phone + 0.2, 0.6], [T.sheet, -0.6], [T.papers, 0], [T.order + 0.5, 0.8], [L.b7.at + 1.5, 0.2], [T.relax, 0]]),
      k(t, [[0, 0], [T.phone + 0.2, 0.8], [T.sheet, -0.8], [T.papers, -0.4], [T.mas1, 0], [T.order + 0.5, 0.6], [T.relax, 0]])],
    blink: Math.max(
      [1.6, 4.2, 7.6, 19.3, 24.6].some((b) => t > b && t < b + 0.12) ? 1 : 0,
      t > T.relax + 0.2 && t < T.relax + 1.4 ? 0.9 : 0,
      revealed && t < T.reveal + 0.4 ? 0.5 : 0,
    ),
    brow: k(t, [[0, 0], [T.phone, 0], [T.phone + 0.3, 0.3], [T.bubbles, 0.8], [T.mas1, 1], [T.reveal, 0.4], [L.b7.at + 1.0, 0], [T.relax, -0.1]]),
    browUp: k(t, [[0, 0], [T.phone + 0.2, 0.6, ease.back], [T.phone + 0.8, 0.2], [T.mas1, 1], [T.reveal, 0.2], [L.b7.at + 0.9, 1, ease.back], [L.b7.at + 1.4, 0.3]]),
    mouth, mouthOpen,
    sweat: tw(t, T.bubbles + 0.5, T.mas1) * (1 - tw(t, T.reveal + 0.5, T.dash + 0.5)),
    messy: tw(t, T.mas1, T.mas3) * (1 - tw(t, T.relax + 0.2, T.relax + 1.2)),
    eyeSize: 1 + panic * 0.4 * (1 - tw(t, T.reveal, T.reveal + 0.5)) + wobble(t, L.b7.at + 0.9, 0.15, 3, 5),
    hairBounce: wobble(t, T.wave + 0.2, 6, 2, 4) + wobble(t, T.sheet + 0.35, 10, 2.4, 4) + shake * 0.8,
    stache: wobble(t, T.phone + 0.3, 8, 3, 5) + shake * 0.5,
    blushAmt: 0.6,
  });
  // después del caos: más calmo, se relaja
  if (revealed) {
    const r = tw(t, T.reveal, T.reveal + 0.5, 0, 1, ease.back);
    p = {...p,
      lSh: k(t, [[T.reveal, 40], [T.reveal + 0.5, 15, ease.back], [T.peel - 0.3, 15], [T.peel, 165, ease.back], [T.peel + 0.4, 150], [T.peel + 0.65, 60, ease.snap],
        [T.relax, 30], [T.relax + 0.3, 30], [T.water - 0.2, 20], [T.water + 0.3, 60, ease.back], [T.logo, 60], [T.logo + 0.3, 150, ease.back]]),
      lEl: k(t, [[T.reveal, 60], [T.reveal + 0.5, 20], [T.peel - 0.3, 20], [T.peel, 90], [T.peel + 0.65, 10, ease.snap], [T.relax, 20], [T.water, 20], [T.water + 0.3, 50], [T.logo, 50], [T.logo + 0.3, 40]]),
      rSh: k(t, [[T.reveal, 40], [T.reveal + 0.5, 12, ease.back], [T.relax - 0.2, 12], [T.relax + 0.3, -8, ease.back]]),
      rEl: k(t, [[T.reveal, 60], [T.reveal + 0.5, 20], [T.relax - 0.2, 20], [T.relax + 0.3, 150, ease.back]]),
      lean: br * 0.8 + k(t, [[T.reveal, 0], [T.relax, 0], [T.relax + 0.6, -7, ease.io], [T.water - 0.2, -7], [T.water + 0.3, 8, ease.back], [T.water + 2.2, 8], [T.logo, 0]]),
      headTilt: k(t, [[T.reveal, -10], [T.reveal + 0.6, 0, ease.back], [T.order + 1, 6], [T.relax, 0], [T.relax + 0.5, -8], [T.water, -4], [T.water + 0.4, 10], [T.logo, 0], [T.logo + 0.3, 6, ease.back]]),
      squash: 1 + br * 0.008 + (1 - r) * -0.12 + wobble(t, T.reveal, 0.08, 2.5, 5),
    };
  }
  const holdR = t < T.phone + 0.25 ? 'mate' : t < T.mas1 ? 'phone' : t > T.relax ? 'mate' : undefined;
  const holdL = t > T.water - 0.2 && t < T.water + 2.3 ? 'can' : t > T.peel + 0.05 && t < T.peel + 0.62 ? 'ball' : undefined;
  const postits = t < T.mas2 ? 0 : t < T.mas3 ? 1 : t < T.peel + 0.05 ? 2 : 0;
  const scaleY = 1;
  return {p, holdR, holdL, postits: t > T.relax + 0.6 ? 0 : postits, scaleY, x: 480 + shake};
};

// ---------- composición ----------
export const Corto: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const b = betoAt(t);
  // cámara: empuje lento, golpes en cada "más", alivio al final
  const zoom = k(t, [[0, 1.08], [L.b2.at, 1.0, ease.io], [T.mas1, 1.0], [T.mas1 + 0.15, 1.08, ease.snap], [T.mas2, 1.08], [T.mas2 + 0.15, 1.16, ease.snap], [T.mas3, 1.16], [T.mas3 + 0.15, 1.26, ease.snap],
    [T.bury + 0.4, 1.12, ease.io], [T.itera, 1.08], [T.reveal + 0.3, 1.0, ease.io], [T.water, 1.0], [T.logo, 0.94, ease.io]]);
  const shake = (t > T.mas1 && t < T.bury + 0.5) ? jiggle(t, 7, 6 * tw(t, T.mas1, T.mas3), 40) : 0;
  const camY = k(t, [[0, -60], [L.b2.at, 0], [T.logo, 40]]);
  const cam = `translate(540 ${980 + camY}) scale(${zoom * 1.3}) translate(-540 -980) translate(${shake} ${shake * 0.6})`;
  const flash = tw(t, T.itera - 0.05, T.itera + 0.05) * (1 - tw(t, T.itera + 0.05, T.itera + 0.5));
  const day = tw(t, T.reveal, T.reveal + 1);
  const postitNodes = (
    <g>
      {b.postits >= 1 && (
        <g transform={`translate(-40 -70) rotate(${-12 + wobble(t, T.mas2, 18, 3, 6)})`}><Paper c={P.postit} w={84} h={84} /></g>
      )}
      {b.postits >= 2 && <g transform={`translate(70 30) rotate(${15 + wobble(t, T.mas3, 18, 3, 6)})`}><Paper c={P.postit} w={70} h={70} /></g>}
    </g>
  );
  const holdNode = (h?: string) => {
    if (h === 'mate') return <g transform="translate(0 -10) scale(0.75)"><Mate tilt={0} /></g>;
    if (h === 'phone') return <g transform="scale(0.7) rotate(-10)"><Phone x={0} y={-40} t={t} buzz={1} badge={Math.min(120, 3 + (t - T.bubbles) * 30)} glow={0} /></g>;
    if (h === 'can') return <g transform={`rotate(${tw(t, T.water + 0.3, T.water + 0.6, 0, 30)}) scale(0.9)`}><WateringCan /></g>;
    if (h === 'ball') return <circle r={22} fill={P.postit} />;
    return undefined;
  };
  // la bolita del post-it que Beto tira (vuela fuera de cuadro)
  const thr = t - (T.peel + 0.62);
  const sub = (plan.lines as Line[]).find((l) => t >= l.at - 0.1 && t < l.at + l.dur + 0.25);
  return (
    <AbsoluteFill style={{background: P.wall, overflow: 'hidden'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g transform={cam}>
          <Shop t={t} day={day} />
          <Sheet t={t} />
          {t < T.bury + 1.2 || t > T.itera + 0.3 ? (
            <Beto p={b.p} x={b.x} y={1370} scale={1.12} showLegs={false} holdR={holdNode(b.holdR)} holdL={holdNode(b.holdL)} headExtra={postitNodes} />
          ) : null}
          <Counter />
          {/* teléfono en el mostrador (hasta que Beto lo agarra) */}
          {t < T.phone + 0.45 && <Phone x={770} y={1180} t={t} buzz={t > T.phone && t < T.phone + 0.5 ? 1 : 0} badge={t > T.phone ? 1 : 0} glow={0} rot={-8} />}
          <Plant t={t} />
          <Pile t={t} />
          <Flag t={t} />
          <Chaos t={t} />
          <IteraArrival t={t} />
          <Tablet t={t} />
          {thr > 0 && thr < 0.9 && <circle cx={420 - thr * 900} cy={700 - thr * 500 + thr * thr * 1500} r={22} fill={P.postit} />}
          {/* agua de la regadera */}
          {t > T.water + 0.4 && t < T.water + 1.5 && Array.from({length: 8}, (_, i) => {
            const q = ((t - T.water) * 3 + i / 8) % 1;
            return <circle key={i} cx={300 - q * 60 + i * 4} cy={900 + q * 200} r={6} fill="#8FD3F4" opacity={1 - q} />;
          })}
        </g>
      </svg>
      {/* destello violeta cuando llega Ítera */}
      <AbsoluteFill style={{background: P.lilac, opacity: flash * 0.7, mixBlendMode: 'screen'}} />
      {/* remate tipográfico */}
      <EndText t={t} />
      {/* subtítulos de la voz, discretos, sobre el mostrador */}
      {sub && sub.id !== 'b9' && sub.id !== 'b10' && (
        <div style={{position: 'absolute', left: 90, right: 90, top: 1470, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 44,
          color: P.cream, lineHeight: 1.2, opacity: tw(t, sub.at - 0.1, sub.at + 0.1) * (1 - tw(t, sub.at + sub.dur + 0.1, sub.at + sub.dur + 0.25))}}>
          {sub.text}
        </div>
      )}
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.07, mixBlendMode: 'multiply',
        backgroundImage: `url(${staticFile('campaign/grain.png')})`, backgroundPosition: `${Math.floor(random(`g${Math.floor(f / 2)}`) * 256)}px 0px`}} />
      {withAudio && <Audio src={staticFile('beto/sonido.wav')} />}
    </AbsoluteFill>
  );
};

const EndText: React.FC<{t: number}> = ({t}) => {
  const w1 = wordAt('b9', 0), w2 = wordAt('b9', 2);
  if (t < w1 - 0.2) return null;
  const a = tw(t, w1 - 0.1, w1 + 0.4, 0, 1, ease.out);
  const b = tw(t, w2 - 0.1, w2 + 0.4, 0, 1, ease.out);
  const logo = tw(t, T.logo - 0.1, T.logo + 0.5, 0, 1, ease.back);
  const panel = tw(t, w1 - 0.25, w1 + 0.2, 0, 1, ease.out);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 560, background: P.navy, transform: `translateY(${(panel - 1) * 100}%)`,
        borderBottomLeftRadius: 60, borderBottomRightRadius: 60}} />
      <div style={{position: 'absolute', left: 80, top: 230, overflow: 'hidden'}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 92, color: P.cream, letterSpacing: -3, lineHeight: 1, transform: `translateY(${(1 - a) * 110}%)`}}>Menos tareas.</div>
      </div>
      <div style={{position: 'absolute', left: 80, top: 330, overflow: 'hidden'}}>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 104, color: P.mustard, lineHeight: 1.05, transform: `translateY(${(1 - b) * 110}%)`}}>Más tiempo para crecer.</div>
      </div>
      {logo > 0 && (
        <div style={{position: 'absolute', left: 80, top: 1520, display: 'flex', alignItems: 'center', gap: 22, transform: `scale(${logo})`, transformOrigin: '0 50%'}}>
          <div style={{background: P.cream, borderRadius: 26, padding: 14}}><LogoMark size={70} colorA={P.violet} colorB={P.deep} /></div>
          <div>
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 62, color: P.cream, lineHeight: 1}}>Ítera</div>
            <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 34, color: P.mustard, marginTop: 6}}>Escribinos por DM · @iteraconsultora</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
