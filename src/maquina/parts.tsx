import React from 'react';
import {interpolate} from 'remotion';
import {P, FONT, tw, ease, spring01, pulse} from './style';
import {RAMPS, R, EV, FUNNEL, MATE, FLAP_X, DOMINO_SHELF} from './sim.js';

type Seg = number[][];
const SH = 'rgba(70,45,20,0.17)'; // sombra proyectada sobre la pared
const SHX = 12, SHY = 16;

const segInfo = (s: Seg) => {
  let [[ax, ay], [bx, by]] = s;
  if (ax > bx) [ax, ay, bx, by] = [bx, by, ax, ay];
  return {ax, ay, ang: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI, L: Math.hypot(bx - ax, by - ay)};
};

// Rampa hecha con un objeto cotidiano. La cara de arriba coincide con el segmento de la física.
export const Plank: React.FC<{seg: Seg; kind: 'ruler' | 'book' | 'plank' | 'pencil' | 'ruler2'; ext?: number}> = ({seg, kind, ext = 0}) => {
  const {ax, ay, ang, L: L0} = segInfo(seg);
  const L = L0 + ext * 2;
  const th = kind === 'book' ? 40 : kind === 'pencil' ? 30 : kind === 'plank' ? 30 : 26;
  const body = () => {
    if (kind === 'ruler' || kind === 'ruler2') {
      const c = kind === 'ruler' ? P.mustard : P.sage;
      const c2 = kind === 'ruler' ? P.mustard2 : '#6E8F6A';
      return (
        <g>
          <rect x={0} y={0} width={L} height={th} rx={4} fill={c} />
          <rect x={0} y={th - 6} width={L} height={6} rx={3} fill={c2} />
          {Array.from({length: Math.floor(L / 14)}, (_, i) => (
            <line key={i} x1={8 + i * 14} x2={8 + i * 14} y1={0} y2={i % 5 === 0 ? 12 : 6} stroke={P.ink} strokeWidth={2} opacity={0.55} />
          ))}
        </g>
      );
    }
    if (kind === 'book') {
      return (
        <g>
          <rect x={0} y={0} width={L} height={th} rx={5} fill={P.teal} />
          <rect x={6} y={6} width={L - 12} height={th - 16} rx={2} fill={P.paper} opacity={0.92} />
          {Array.from({length: 6}, (_, i) => (
            <line key={i} x1={10} x2={L - 10} y1={9 + i * 3.4} y2={9 + i * 3.4} stroke={P.wall2} strokeWidth={1.2} />
          ))}
          <rect x={0} y={th - 8} width={L} height={8} rx={3} fill={P.teal2} />
        </g>
      );
    }
    if (kind === 'pencil') {
      return (
        <g>
          <rect x={56} y={0} width={L - 56 - 70} height={th} fill={P.mustard} />
          <rect x={56} y={th / 2 - 3} width={L - 56 - 70} height={6} fill={P.mustard2} opacity={0.7} />
          <path d={`M56 0 L0 ${th / 2} L56 ${th} Z`} fill="#F2CFA0" />
          <path d={`M18 ${th / 2 - 10} L0 ${th / 2} L18 ${th / 2 + 10} Z`} fill={P.ink2} />
          <rect x={L - 70} y={-1} width={22} height={th + 2} fill="#B9B4AE" />
          <rect x={L - 48} y={-1} width={48} height={th + 2} rx={8} fill={P.pink} />
        </g>
      );
    }
    return (
      <g>
        <rect x={0} y={0} width={L} height={th} rx={4} fill={P.wood} />
        <path d={`M20 ${th * 0.35} C ${L * 0.3} ${th * 0.2}, ${L * 0.5} ${th * 0.6}, ${L - 20} ${th * 0.4}`} stroke={P.wood2} strokeWidth={2} fill="none" opacity={0.6} />
        <path d={`M40 ${th * 0.7} C ${L * 0.4} ${th * 0.85}, ${L * 0.7} ${th * 0.5}, ${L - 50} ${th * 0.72}`} stroke={P.wood2} strokeWidth={2} fill="none" opacity={0.45} />
      </g>
    );
  };
  return (
    <g transform={`translate(${ax} ${ay}) rotate(${ang}) translate(${-ext} 0)`}>
      {/* ménsulas */}
      {[0.18, 0.82].map((u) => (
        <g key={u} transform={`translate(${L * u} ${th}) rotate(${-ang})`}>
          <path d="M-4 0 L4 0 L4 70 L-4 70 Z" fill={P.ink2} opacity={0.75} />
          <circle cx={0} cy={66} r={7} fill={P.ink2} />
        </g>
      ))}
      <g transform={`translate(${SHX} ${SHY})`} opacity={1}>
        <rect x={0} y={0} width={L} height={th} rx={4} fill={SH} />
      </g>
      {body()}
    </g>
  );
};

// Libro parado que hace de tope.
export const StandingBook: React.FC<{x: number; y0: number; y1: number; side: 'left' | 'right'; color: string; t: number; hitT?: number}> = ({x, y0, y1, side, color, t, hitT}) => {
  const w = 46;
  const x0 = side === 'right' ? x : x - w;
  const wob = hitT !== undefined ? Math.sin((t - hitT) * 40) * Math.exp(-(t - hitT) * 9) * (t > hitT ? 3 : 0) : 0;
  return (
    <g transform={`rotate(${wob} ${x0 + w / 2} ${y1})`}>
      <rect x={x0 + SHX} y={y0 + SHY} width={w} height={y1 - y0} rx={5} fill={SH} />
      <rect x={x0} y={y0} width={w} height={y1 - y0} rx={5} fill={color} />
      <rect x={x0} y={y0 + 26} width={w} height={8} fill={P.cream} opacity={0.75} />
      <rect x={x0} y={y1 - 40} width={w} height={8} fill={P.cream} opacity={0.75} />
      <rect x={x0 + 10} y={y0 + 60} width={w - 20} height={y1 - y0 - 120} rx={3} fill="rgba(0,0,0,0.12)" />
    </g>
  );
};

// Cinta de papel con marcador: etiqueta cada paso. Se "pega" con un golpecito.
export const Tape: React.FC<{x: number; y: number; text: string; rot: number; t: number; at: number; size?: number; n?: number}> = ({x, y, text, rot, t, at, size = 46, n}) => {
  const k = t - at;
  if (k < 0) return null;
  const s = interpolate(spring01(k, 1.6, 7), [0, 1], [1.35, 1]);
  const o = tw(k, 0, 0.08);
  const w = text.length * size * 0.56 + (n ? size * 1.5 : 0) + 56;
  const h = size * 1.55;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <path d={`M${-w / 2} ${-h / 2} l6 6 l-6 6 l6 6 l-6 6 l6 6 l-6 6 l6 6 l-6 6 l6 6 L${-w / 2} ${h / 2} L${w / 2} ${h / 2} l-6 -6 l6 -6 l-6 -6 l6 -6 l-6 -6 l6 -6 l-6 -6 l6 -6 l-6 -6 L${w / 2} ${-h / 2} Z`}
        fill={P.tape} opacity={0.96} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="url(#tapeTex)" opacity={0.5} />
      {n !== undefined && (
        <g>
          <circle cx={-w / 2 + 28 + size * 0.5} cy={0} r={size * 0.55} fill={P.violet} />
          <text x={-w / 2 + 28 + size * 0.5} y={size * 0.2} textAnchor="middle" fontFamily={FONT.marker} fontSize={size * 0.62} fill={P.cream}>{n}</text>
        </g>
      )}
      <text x={n !== undefined ? -w / 2 + 28 + size * 1.25 : 0} y={size * 0.35} textAnchor={n !== undefined ? 'start' : 'middle'}
        fontFamily={FONT.marker} fontSize={size} fill={P.ink}>{text}</text>
    </g>
  );
};

// Reloj de pared. hours en horas decimales (3.2 = 3:12).
export const Clock: React.FC<{x: number; y: number; r: number; hours: number}> = ({x, y, r, hours}) => {
  const ha = (hours % 12) * 30;
  const ma = (hours % 1) * 360;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={SHX * 0.8} cy={SHY * 0.8} r={r + 10} fill={SH} />
      <circle r={r + 10} fill={P.terracotta} />
      <circle r={r} fill={P.paper} />
      {Array.from({length: 12}, (_, i) => (
        <line key={i} x1={0} x2={0} y1={-r + 8} y2={-r + (i % 3 === 0 ? 24 : 16)} stroke={P.ink} strokeWidth={i % 3 === 0 ? 6 : 3}
          strokeLinecap="round" transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={8} x2={0} y2={-r * 0.5} stroke={P.ink} strokeWidth={9} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={10} x2={0} y2={-r * 0.78} stroke={P.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${ma})`} />
      <circle r={8} fill={P.terracotta} />
    </g>
  );
};

// Clipboard con la lista de pedidos: la fila nueva se escribe sola mientras pasa la bolita.
export const Clipboard: React.FC<{t: number}> = ({t}) => {
  const x = 78, y = 1135, w = 292, h = 380;
  const t0 = (EV.touch_r2 as number) + 0.05;
  const row = '#1042  Mate imperial x2';
  const typed = Math.floor(tw(t, t0, t0 + 0.95, 0, row.length, (v) => v));
  const check = tw(t, t0 + 1.0, t0 + 1.25, 0, 1, ease.inOut);
  const hl = tw(t, t0 - 0.05, t0 + 0.2);
  const rows = ['#1039', '#1040', '#1041'];
  return (
    <g>
      <rect x={x + SHX} y={y + SHY} width={w} height={h} rx={14} fill={SH} />
      <rect x={x} y={y} width={w} height={h} rx={14} fill={P.wood2} />
      <rect x={x + 16} y={y + 34} width={w - 32} height={h - 50} rx={4} fill={P.paper} />
      <rect x={x + w / 2 - 60} y={y - 14} width={120} height={46} rx={10} fill="#9EA3AE" />
      <rect x={x + w / 2 - 36} y={y - 4} width={72} height={14} rx={6} fill="#C9CDD4" />
      <text x={x + 34} y={y + 84} fontFamily={FONT.marker} fontSize={34} fill={P.ink}>PEDIDOS</text>
      {rows.map((r, i) => (
        <g key={r}>
          <text x={x + 34} y={y + 136 + i * 52} fontFamily={FONT.sans} fontWeight={600} fontSize={25} fill={P.ink2}>{r}</text>
          <line x1={x + 120} x2={x + 210} y1={y + 128 + i * 52} y2={y + 128 + i * 52} stroke={P.wall2} strokeWidth={10} strokeLinecap="round" />
          <path d={`M${x + 228} ${y + 126 + i * 52} l9 10 l18 -22`} stroke={P.teal} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <rect x={x + 24} y={y + 136 + 3 * 52 - 30} width={(w - 48) * hl} height={68} rx={8} fill={P.violet} opacity={0.14} />
      <text x={x + 34} y={y + 136 + 3 * 52} fontFamily={FONT.sans} fontWeight={700} fontSize={24} fill={P.violet}>
        {row.slice(0, 5)}
      </text>
      <text x={x + 34} y={y + 136 + 3 * 52 + 30} fontFamily={FONT.sans} fontWeight={600} fontSize={22} fill={P.ink}>
        {typed > 7 ? row.slice(7, typed) : ''}
        {typed > 0 && typed < row.length ? '|' : ''}
      </text>
      {typed >= 5 && typed < 7 ? null : null}
      <path d={`M${x + 228} ${y + 126 + 3 * 52} l9 10 l18 -22`} stroke={P.violet} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round"
        pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check} />
      {typed < 5 && t > t0 ? null : null}
    </g>
  );
};

// Fichas de dominó: caen en cadena, cada una con su propio tiempo.
export const DOMINO_N = 6;
const DGAP = 44, DH = 124, DW = 24;
export const dominoTimes = () => {
  const t0 = EV.touch_domino1 as number;
  return Array.from({length: DOMINO_N}, (_, i) => t0 + i * 0.085 + (i > 0 ? 0.06 : 0));
};
export const Dominoes: React.FC<{t: number}> = ({t}) => {
  const times = dominoTimes();
  const x0 = 792;
  const yb = DOMINO_SHELF.y;
  const lean = (Math.asin((DGAP - DW) / DH) * 180) / Math.PI + 4; // ángulo al apoyarse en la siguiente
  return (
    <g>
      {/* estante */}
      <rect x={DOMINO_SHELF.x0 + SHX} y={yb + SHY} width={DOMINO_SHELF.x1 - DOMINO_SHELF.x0} height={22} fill={SH} />
      <rect x={DOMINO_SHELF.x0} y={yb} width={DOMINO_SHELF.x1 - DOMINO_SHELF.x0} height={22} rx={3} fill={P.wood} />
      {times.map((tt, i) => {
        const last = i === DOMINO_N - 1;
        const target = last ? 88 : lean + (DOMINO_N - 2 - i) * 1.2;
        const k = t - tt;
        // caída acelerada y un rebote chico al apoyarse
        const fall = k <= 0 ? 0 : k < 0.17 ? (k / 0.17) ** 2 : 1 - Math.exp(-(k - 0.17) * 18) * Math.sin((k - 0.17) * 50) * 0.06;
        const a = target * fall;
        const x = x0 + i * DGAP;
        return (
          <g key={i} transform={`rotate(${a} ${x + DW} ${yb})`}>
            <rect x={x + 6} y={yb - DH + 8} width={DW} height={DH} rx={5} fill={SH} />
            <rect x={x} y={yb - DH} width={DW} height={DH} rx={5} fill={P.ink} />
            <line x1={x + 4} x2={x + DW - 4} y1={yb - DH / 2} y2={yb - DH / 2} stroke={P.cream} strokeWidth={2} opacity={0.6} />
            <circle cx={x + DW / 2} cy={yb - DH * 0.75} r={3.5} fill={P.cream} />
            <circle cx={x + DW / 2} cy={yb - DH * 0.25} r={3.5} fill={P.cream} />
          </g>
        );
      })}
    </g>
  );
};

// Cartel de stock con dígitos que giran (12 → 10).
export const StockSign: React.FC<{t: number}> = ({t}) => {
  const tLast = dominoTimes()[DOMINO_N - 1] + 0.17;
  const x = 820, y = 1690, w = 220, h = 150;
  const flip1 = tw(t, tLast, tLast + 0.22, 0, 1, ease.inOut);
  const flip2 = tw(t, tLast + 0.16, tLast + 0.38, 0, 1, ease.inOut);
  const sh = pulse(t - tLast, 0.02, 0.3);
  const digit = (cx: number, from: string, to: string, p: number) => {
    const sc = Math.abs(Math.cos(p * Math.PI));
    const show = p < 0.5 ? from : to;
    return (
      <g>
        <rect x={cx - 26} y={y + 54} width={52} height={74} rx={6} fill={P.ink} />
        <g transform={`translate(${cx} ${y + 91}) scale(1 ${Math.max(0.04, sc)}) translate(${-cx} ${-(y + 91)})`}>
          <text x={cx} y={y + 114} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={60} fill={p >= 0.5 ? P.mustard : P.cream}>{show}</text>
        </g>
        <line x1={cx - 26} x2={cx + 26} y1={y + 91} y2={y + 91} stroke={P.wall} strokeWidth={2} opacity={0.5} />
      </g>
    );
  };
  return (
    <g transform={`rotate(${sh * 2.5} ${x + w / 2} ${y - 30})`}>
      <line x1={x + w / 2} y1={y - 30} x2={x + 30} y2={y} stroke={P.ink2} strokeWidth={3} />
      <line x1={x + w / 2} y1={y - 30} x2={x + w - 30} y2={y} stroke={P.ink2} strokeWidth={3} />
      <circle cx={x + w / 2} cy={y - 30} r={7} fill={P.ink2} />
      <rect x={x + SHX} y={y + SHY} width={w} height={h} rx={12} fill={SH} />
      <rect x={x} y={y} width={w} height={h} rx={12} fill={P.terracotta} />
      <text x={x + w / 2} y={y + 40} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={24} letterSpacing={3} fill={P.cream}>STOCK</text>
      {digit(x + w / 2 - 30, '1', '1', 0)}
      {digit(x + w / 2 + 30, '2', '0', Math.max(flip1, 0) * (flip2 >= 0 ? 1 : 1))}
    </g>
  );
};

// Botón en la rampa 4 + hilo + polea + sello que cae sobre la factura.
export const STAMP = {x: 975, rest: 2395, paperY: 2640};
export const stampState = (t: number) => {
  const tf = EV.flap as number;
  const fallT = Math.sqrt((2 * 92) / 2700);
  const k = t - tf;
  let dy = 0;
  if (k > 0 && k < fallT) dy = 92 * (k / fallT) ** 2;
  else if (k >= fallT && k < fallT + 0.42) dy = 92 - Math.abs(Math.sin((k - fallT) * 22)) * Math.exp(-(k - fallT) * 14) * 12;
  else if (k >= fallT + 0.42) dy = 92 * (1 - tw(k, fallT + 0.42, fallT + 0.8, 0, 1, ease.inOut));
  return {dy, impact: tf + fallT};
};
export const Stamp: React.FC<{t: number}> = ({t}) => {
  const {dy, impact} = stampState(t);
  const tf = EV.flap as number;
  const bx = FLAP_X;
  const by = 2230 + ((905 - bx) / 595) * 135; // altura de la rampa 4 en el botón
  const press = pulse(t - tf, 0.03, 0.25);
  const slack = t > tf ? Math.min(1, (t - tf) * 6) : 0;
  const px = STAMP.x, py = 2330;
  const sx = STAMP.x, sy = STAMP.rest + dy;
  const paperRise = tw(t, impact + 0.55, impact + 0.85, 0, 1, ease.back);
  const ink = t > impact ? 1 : 0;
  const splash = pulse(t - impact, 0.02, 0.25);
  // hilo: del botón (debajo de la rampa) a la polea y de la polea al sello
  const midX = (bx + px) / 2, midY = Math.max(by + 34, py) + 26 * slack;
  return (
    <g>
      {/* botón rojo en la rampa */}
      <g transform={`translate(${bx} ${by}) rotate(13)`}>
        <rect x={-18} y={-12 + press * 8} width={36} height={14} rx={5} fill={P.terracotta} />
      </g>
      <path d={`M${bx} ${by + 30} Q ${midX} ${midY} ${px - 18} ${py}`} stroke={P.ink2} strokeWidth={3} fill="none" />
      <line x1={px + 18} y1={py} x2={sx + 0} y2={sy} stroke={P.ink2} strokeWidth={3} />
      <circle cx={px} cy={py} r={20} fill={P.ink2} />
      <circle cx={px} cy={py} r={8} fill={P.mustard} />
      {/* estante y factura */}
      <rect x={865 + SHX} y={STAMP.paperY + 10 + SHY} width={200} height={22} fill={SH} />
      <rect x={865} y={STAMP.paperY + 10} width={200} height={22} rx={3} fill={P.wood} />
      <g transform={`translate(${975} ${STAMP.paperY + 10}) scale(1 ${interpolate(paperRise, [0, 1], [0.09, 1])}) translate(${-975} ${-(STAMP.paperY + 10)})`}>
        <rect x={895} y={STAMP.paperY + 10 - 122} width={160} height={122} rx={4} fill={P.paper} stroke={P.wall2} strokeWidth={3} />
        <text x={975} y={STAMP.paperY - 84} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={22} fill={P.ink}>FACTURA</text>
        <text x={975} y={STAMP.paperY - 60} textAnchor="middle" fontFamily={FONT.sans} fontWeight={600} fontSize={18} fill={P.ink2}>#1042 · $48.500</text>
        {ink > 0 && (
          <g transform={`rotate(-9 975 ${STAMP.paperY - 22})`} opacity={0.92}>
            <rect x={912} y={STAMP.paperY - 46} width={126} height={46} rx={6} fill="none" stroke={P.violet} strokeWidth={5} />
            <text x={975} y={STAMP.paperY - 13} textAnchor="middle" fontFamily={FONT.marker} fontSize={26} fill={P.violet}>EMITIDA</text>
          </g>
        )}
      </g>
      {/* sello */}
      <g transform={`translate(${sx} ${sy})`}>
        <rect x={-60 + SHX} y={92 + SHY} width={120} height={40} rx={6} fill={SH} />
        <circle cx={0} cy={18} r={26} fill={P.terracotta} />
        <rect x={-14} y={36} width={28} height={48} fill={P.wood2} />
        <rect x={-62} y={80} width={124} height={34} rx={6} fill={P.wood} />
        <rect x={-58} y={114} width={116} height={16} rx={3} fill={P.violet} />
      </g>
      {/* salpicón de tinta / líneas de impacto */}
      {splash > 0 && [-1, 1].map((d) => (
        <g key={d} opacity={splash}>
          {[0, 1, 2].map((i) => (
            <line key={i} x1={975 + d * (78 + i * 4)} y1={STAMP.paperY - 14 - i * 14} x2={975 + d * (108 + i * 14)} y2={STAMP.paperY - 30 - i * 22}
              stroke={P.ink} strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
      ))}
    </g>
  );
};

// Timbre de mostrador + avión de papel con el mensaje al cliente.
export const Bell: React.FC<{t: number}> = ({t}) => {
  const hb = EV.touch_bell as number;
  const ring = pulse(t - hb, 0.02, 0.6);
  const wob = Math.sin((t - hb) * 60) * Math.exp(-(t - hb) * 8) * (t > hb ? 4 : 0);
  const cx = 852, by = 2792;
  return (
    <g>
      <rect x={770 + SHX} y={by + SHY} width={300} height={22} fill={SH} />
      <rect x={770} y={by} width={300} height={22} rx={3} fill={P.wood} />
      <g transform={`rotate(${wob} ${cx} ${by})`}>
        <rect x={cx - 60} y={by - 14} width={120} height={14} rx={5} fill={P.ink2} />
        <path d={`M${cx - 48} ${by - 14} A 48 52 0 0 1 ${cx + 48} ${by - 14} Z`} fill="#D8B56A" />
        <path d={`M${cx - 30} ${by - 40} A 30 30 0 0 1 ${cx - 6} ${by - 60}`} stroke={P.cream} strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
        <rect x={cx - 5} y={by - 80} width={10} height={16} fill={P.ink2} />
        <circle cx={cx} cy={by - 82} r={9} fill={P.ink2} />
      </g>
      {ring > 0 && [0, 1, 2].map((i) => (
        <path key={i} d={`M${cx - 70 - i * 26} ${by - 70 - i * 22} A ${90 + i * 30} ${90 + i * 30} 0 0 1 ${cx + 70 + i * 26} ${by - 70 - i * 22}`}
          stroke={P.ink} strokeWidth={5} fill="none" strokeLinecap="round" opacity={ring * (1 - i * 0.25)}
          transform={`translate(0 ${-ring * 6})`} />
      ))}
    </g>
  );
};

export const PLANE_DUR = 1.9;
export const planePos = (t: number) => {
  const t0 = (EV.touch_bell as number) + 0.08;
  const p = (t - t0) / PLANE_DUR;
  if (p < 0) return {x: 990, y: 2770, ang: 0, p: 0, on: false};
  const e = p < 0.2 ? (p / 0.2) ** 2 * 0.12 : 0.12 + (p - 0.2) * 1.1;
  const x = 990 - e * 1500;
  const y = 2770 - Math.sin(Math.min(1, p) * Math.PI) * 220 + p * 360 + Math.sin(p * 9) * 18;
  const ang = Math.cos(p * 9) * 8 - 10 + p * 10;
  return {x, y, ang, p, on: true};
};
export const Plane: React.FC<{t: number}> = ({t}) => {
  const {x, y, ang, p} = planePos(t);
  if (p > 1.05) return null;
  const bub = tw(p, 0.08, 0.22, 0, 1, ease.back);
  // estela punteada
  const trail = Array.from({length: 14}, (_, i) => planePos(t - i * 0.035)).filter((q) => q.on);
  return (
    <g>
      <path d={'M' + trail.map((q) => `${q.x + 60} ${q.y + 6}`).join(' L ')} stroke={P.ink2} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" fill="none" opacity={0.5} />
      <g transform={`translate(${x} ${y}) rotate(${ang})`}>
        <path d="M-70 0 L70 -26 L36 20 Z" fill={P.paper} />
        <path d="M-70 0 L70 -26 L10 8 Z" fill="#E6E0D4" />
        <path d="M-70 0 L10 8 L22 26 Z" fill="#CFC7B8" />
      </g>
      <g transform={`translate(${x + 60} ${y - 35}) scale(${bub}) translate(-390 -140)`}>
        <rect x={8} y={10} width={400} height={104} rx={30} fill={SH} />
        <rect x={0} y={0} width={400} height={104} rx={30} fill={P.cream} stroke={P.ink} strokeWidth={4} />
        <path d="M330 100 L390 140 L370 102" fill={P.cream} stroke={P.ink} strokeWidth={4} strokeLinejoin="round" />
        <rect x={318} y={97} width={62} height={10} fill={P.cream} />
        <text x={28} y={44} fontFamily={FONT.sans} fontWeight={800} fontSize={28} fill={P.ink}>¡Hola Sofi!</text>
        <text x={28} y={80} fontFamily={FONT.sans} fontWeight={500} fontSize={26} fill={P.ink2}>Tu pedido ya salió.</text>
      </g>
    </g>
  );
};

// Embudo de vidrio + caja registradora que imprime el ticket.
export const FunnelBack: React.FC = () => {
  const {x, top, bottom, rTop, rBottom} = FUNNEL;
  return (
    <g>
      <path d={`M${x - rTop} ${top} L${x - rBottom} ${bottom} L${x - rBottom} ${bottom + 60} L${x + rBottom} ${bottom + 60} L${x + rBottom} ${bottom} L${x + rTop} ${top} Z`}
        transform={`translate(${SHX} ${SHY})`} fill={SH} />
      <path d={`M${x - rTop} ${top} L${x - rBottom} ${bottom} L${x + rBottom} ${bottom} L${x + rTop} ${top} Z`} fill="#E9E2F7" opacity={0.85} />
      <ellipse cx={x} cy={top} rx={rTop} ry={rTop * 0.16} fill="#D6CBEF" />
    </g>
  );
};
export const FunnelFront: React.FC<{t: number}> = ({t}) => {
  const {x, top, bottom, rTop, rBottom} = FUNNEL;
  const spin = t > (EV.funnel as number) && t < (EV.funnel_out as number) + 0.2;
  return (
    <g>
      <path d={`M${x - rTop} ${top} L${x - rBottom} ${bottom} L${x - rBottom} ${bottom + 60} L${x + rBottom} ${bottom + 60} L${x + rBottom} ${bottom} L${x + rTop} ${top}
        A ${rTop} ${rTop * 0.16} 0 0 1 ${x - rTop} ${top} Z`} fill="rgba(190,170,240,0.28)" stroke={P.ink2} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x - rTop} ${top} A ${rTop} ${rTop * 0.16} 0 0 0 ${x + rTop} ${top}`} fill="none" stroke={P.ink2} strokeWidth={5} />
      <path d={`M${x - rTop * 0.62} ${top + 40} L${x - rBottom * 0.5} ${bottom - 10}`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.75} />
      <path d={`M${x - rTop * 0.45} ${top + 50} L${x - rTop * 0.4} ${top + 90}`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
      {spin && <ellipse cx={x} cy={top + 6} rx={rTop * 0.9} ry={rTop * 0.12} fill="none" stroke={P.violet} strokeWidth={3} strokeDasharray="10 22" opacity={0.35}
        transform={`rotate(0)`} strokeDashoffset={-t * 600} />}
    </g>
  );
};

export const Register: React.FC<{t: number}> = ({t}) => {
  const t0 = (EV.funnel as number) + 0.3;
  const x = 60, y = 3110, w = 200, h = 150;
  const out = tw(t, t0, t0 + 1.5, 0, 1, (v) => v);
  const ding = pulse(t - (t0 + 1.55), 0.02, 0.4);
  const recH = 170 * out;
  return (
    <g>
      {/* ticket que sale por arriba */}
      <g>
        <clipPath id="recClip"><rect x={x + 40} y={y - 400} width={120} height={400 + 6} /></clipPath>
        <g clipPath="url(#recClip)">
          <g transform={`translate(0 ${-recH})`}>
            <rect x={x + 46} y={y} width={108} height={220} fill={P.paper} />
            <text x={x + 100} y={y + 34} textAnchor="middle" fontFamily={FONT.sans} fontWeight={800} fontSize={19} fill={P.ink}>COBRADO</text>
            <text x={x + 100} y={y + 64} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={22} fill={P.violet}>$48.500</text>
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={x + 60} x2={x + 140 - (i % 2) * 20} y1={y + 92 + i * 18} y2={y + 92 + i * 18} stroke={P.wall2} strokeWidth={5} strokeLinecap="round" />
            ))}
            <path d={`M${x + 84} ${y + 186} l10 11 l20 -24`} stroke={P.teal} strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        </g>
      </g>
      <rect x={x + SHX} y={y + SHY} width={w} height={h} rx={16} fill={SH} />
      <rect x={x} y={y} width={w} height={h} rx={16} fill={P.teal} />
      <rect x={x + 36} y={y - 8} width={128} height={16} rx={6} fill={P.ink2} />
      <rect x={x + 22} y={y + 26} width={w - 44} height={44} rx={6} fill={P.ink} />
      <text x={x + w - 34} y={y + 58} textAnchor="end" fontFamily={FONT.sans} fontWeight={700} fontSize={24} fill={ding > 0 ? P.mustard : '#7BD3B0'}>
        {out < 1 ? '...' : '$48.500'}
      </text>
      {Array.from({length: 6}, (_, i) => (
        <rect key={i} x={x + 26 + (i % 3) * 52} y={y + 88 + Math.floor(i / 3) * 28} width={42} height={20} rx={5} fill={P.cream} opacity={0.85} />
      ))}
      <rect x={x - 10} y={y + h} width={w + 20} height={22} rx={3} fill={P.wood} />
    </g>
  );
};

// Mesa con el mate (donde termina la bolita).
export const Mate: React.FC<{t: number}> = ({t}) => {
  const tp = EV.plop as number;
  const k = t - tp;
  const wob = k > 0 ? Math.sin(k * 26) * Math.exp(-k * 5) * 9 : 0;
  const squash = k > 0 ? 1 + Math.sin(k * 30) * Math.exp(-k * 9) * 0.06 : 1;
  const {x, y} = MATE;
  return (
    <g>
      {/* mesa */}
      <rect x={x - 130 + SHX} y={y + 120 + SHY} width={260} height={24} fill={SH} />
      <rect x={x - 100} y={y + 140} width={16} height={4150 - y - 140} fill={P.wood2} />
      <rect x={x + 84} y={y + 140} width={16} height={4150 - y - 140} fill={P.wood2} />
      <rect x={x - 130} y={y + 120} width={260} height={24} rx={4} fill={P.wood} />
      {/* mate */}
      <g transform={`translate(${x} ${y + 120}) scale(${1 / squash} ${squash}) translate(${-x} ${-(y + 120)})`}>
        <ellipse cx={x} cy={y + 121} rx={44} ry={7} fill={SH} />
        <path d={`M${x - 46} ${y + 4} C ${x - 70} ${y + 50}, ${x - 52} ${y + 112}, ${x} ${y + 118} C ${x + 52} ${y + 112}, ${x + 70} ${y + 50}, ${x + 46} ${y + 4} Z`} fill={P.terracotta2} />
        <path d={`M${x - 46} ${y + 4} C ${x - 64} ${y + 46}, ${x - 50} ${y + 100}, ${x - 12} ${y + 114}`} stroke={P.terracotta} strokeWidth={14} fill="none" opacity={0.8} />
        <rect x={x - 52} y={y - 8} width={104} height={16} rx={6} fill="#C9C2B8" />
        <ellipse cx={x} cy={y - 1} rx={44} ry={7} fill="#6F8A3E" />
        <g transform={`rotate(${wob} ${x + 6} ${y})`}>
          <rect x={x + 8} y={y - 120} width={9} height={124} rx={4} fill="#C9C2B8" transform={`rotate(16 ${x + 12} ${y})`} />
          <rect x={x + 8} y={y - 120} width={4} height={120} rx={2} fill="#FFFFFF" opacity={0.5} transform={`rotate(16 ${x + 12} ${y})`} />
        </g>
      </g>
      {/* salpicón de yerba */}
      {k > 0 && k < 0.6 && Array.from({length: 7}, (_, i) => {
        const a = -Math.PI / 2 + (i - 3) * 0.38;
        const v = 260 + (i % 3) * 70;
        const px = x + Math.cos(a) * v * k;
        const py = y - 6 + Math.sin(a) * v * k + 0.5 * 1800 * k * k;
        return <circle key={i} cx={px} cy={py} r={7 - (i % 3)} fill="#6F8A3E" opacity={1 - k / 0.6} />;
      })}
    </g>
  );
};

// La dueña/el dueño del negocio, dormido en el sillón. Personaje original, sin rasgos de nadie real.
export const Sleeper: React.FC<{t: number; wake: number}> = ({t, wake}) => {
  const br = Math.sin(t * 2.4) * 0.5 + 0.5; // respiración
  const x = 850, y = 3800;
  const eyeOpen = wake;
  return (
    <g>
      {/* sillón */}
      <rect x={x - 220 + SHX} y={y - 180 + SHY} width={440} height={530} rx={70} fill={SH} />
      <rect x={x - 200} y={y - 220} width={400} height={380} rx={90} fill={P.teal} />
      <rect x={x - 230} y={y + 20} width={460} height={200} rx={60} fill={P.teal2} />
      <rect x={x - 250} y={y - 40} width={90} height={260} rx={45} fill={P.teal} />
      <rect x={x + 160} y={y - 40} width={90} height={260} rx={45} fill={P.teal} />
      <rect x={x - 200} y={y + 200} width={20} height={150} fill={P.wood2} />
      <rect x={x + 180} y={y + 200} width={20} height={150} fill={P.wood2} />
      {/* cuerpo bajo la manta */}
      <g transform={`translate(0 ${-br * 4})`}>
        <path d={`M${x - 120} ${y - 40} C ${x - 120} ${y - 120}, ${x + 120} ${y - 120}, ${x + 120} ${y - 40} L ${x + 150} ${y + 120} L ${x - 150} ${y + 120} Z`} fill={P.violetDark} opacity={0.0} />
        <path d={`M${x - 135} ${y - 70} C ${x - 140} ${y - 150}, ${x + 130} ${y - 160}, ${x + 135} ${y - 70} L${x + 170} ${y + 140} L${x - 170} ${y + 140} Z`} fill={P.sage} />
        {/* manta escocesa */}
        <path d={`M${x - 165} ${y - 30} L${x + 165} ${y - 50} L${x + 185} ${y + 150} L${x - 185} ${y + 150} Z`} fill={P.mustard} />
        {[0, 1, 2, 3].map((i) => (
          <line key={`v${i}`} x1={x - 120 + i * 80} y1={y - 40} x2={x - 132 + i * 88} y2={y + 150} stroke={P.terracotta} strokeWidth={10} opacity={0.55} />
        ))}
        {[0, 1].map((i) => (
          <line key={`h${i}`} x1={x - 170} y1={y + 20 + i * 70} x2={x + 172} y2={y + 6 + i * 70} stroke={P.terracotta} strokeWidth={10} opacity={0.55} />
        ))}
        {/* brazo que cuelga */}
        <path d={`M${x - 150} ${y - 20} C ${x - 190} ${y + 40}, ${x - 200} ${y + 90}, ${x - 196} ${y + 130}`} stroke={P.sage} strokeWidth={42} fill="none" strokeLinecap="round" />
        <circle cx={x - 196} cy={y + 140} r={22} fill="#C98B6B" />
      </g>
      {/* cabeza inclinada */}
      <g transform={`translate(${x - 10} ${y - 200 - br * 5}) rotate(${-18 + wake * 18})`}>
        <rect x={-22} y={40} width={44} height={50} fill="#B9785A" />
        <ellipse cx={0} cy={0} rx={78} ry={86} fill="#C98B6B" />
        {/* pelo */}
        <path d="M-80 -6 C -86 -80, 20 -120, 74 -60 C 88 -40, 84 -10, 78 6 C 60 -40, 10 -52, -30 -40 C -52 -32, -70 -16, -80 -6 Z" fill={P.ink} />
        <ellipse cx={-78} cy={6} rx={12} ry={20} fill="#B9785A" />
        {/* ojos */}
        {[-28, 28].map((ex) => (
          eyeOpen > 0.5 ? (
            <g key={ex}><ellipse cx={ex} cy={8} rx={8} ry={10 * eyeOpen} fill={P.ink} /></g>
          ) : (
            <path key={ex} d={`M${ex - 14} 6 Q ${ex} 18 ${ex + 14} 6`} stroke={P.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
          )
        ))}
        <ellipse cx={-44} cy={34} rx={13} ry={8} fill={P.pink} opacity={0.6} />
        <ellipse cx={44} cy={34} rx={13} ry={8} fill={P.pink} opacity={0.6} />
        {/* boca */}
        {eyeOpen > 0.5 ? (
          <path d="M-18 44 Q 0 62 18 44" stroke={P.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <ellipse cx={4} cy={48} rx={8} ry={6 + br * 4} fill={P.ink} />
        )}
      </g>
      {/* Zzz */}
      {wake < 0.5 && [0, 1, 2].map((i) => {
        const ph = ((t * 0.55 + i / 3) % 1);
        return (
          <text key={i} x={x + 40 + ph * 120} y={y - 320 - ph * 200} fontFamily={FONT.marker} fontSize={44 + ph * 40}
            fill={P.ink} opacity={Math.sin(ph * Math.PI)} transform={`rotate(-12 ${x + 40 + ph * 120} ${y - 320 - ph * 200})`}>z</text>
        );
      })}
    </g>
  );
};

// Ventana: de noche con luna; al amanecer, cielo cálido (y será la puerta al cierre).
export const WIN = {x: 70, y: 3440, w: 300, h: 420};
export const Window: React.FC<{day: number; t: number}> = ({day, t}) => {
  const {x, y, w, h} = WIN;
  const sunY = interpolate(day, [0, 1], [y + h + 80, y + h * 0.55]);
  return (
    <g>
      <rect x={x - 18 + SHX} y={y - 18 + SHY} width={w + 36} height={h + 36} rx={10} fill={SH} />
      <defs>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1F2550" />
          <stop offset="1" stopColor="#3D3F7A" />
        </linearGradient>
        <linearGradient id="daySky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={P.sky3} />
          <stop offset="0.6" stopColor={P.sky2} />
          <stop offset="1" stopColor={P.sky1} />
        </linearGradient>
        <clipPath id="winClip"><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <g clipPath="url(#winClip)">
        <rect x={x} y={y} width={w} height={h} fill="url(#nightSky)" />
        <rect x={x} y={y} width={w} height={h} fill="url(#daySky)" opacity={day} />
        {[[0.2, 0.2], [0.7, 0.12], [0.5, 0.35], [0.85, 0.42], [0.3, 0.55]].map(([sx, sy], i) => (
          <circle key={i} cx={x + w * sx} cy={y + h * sy} r={3 + (i % 2)} fill="#FFFFFF" opacity={(1 - day) * (0.6 + 0.4 * Math.sin(t * 3 + i))} />
        ))}
        <circle cx={x + w * 0.7} cy={y + h * 0.25 - day * 200} r={34} fill="#F7F1DC" opacity={1 - day} />
        <circle cx={x + w * 0.7 + 14} cy={y + h * 0.25 - 10 - day * 200} r={30} fill="#262B58" opacity={1 - day} />
        <circle cx={x + w * 0.45} cy={sunY} r={70} fill="#FFE7A3" opacity={day} />
        <path d={`M${x} ${y + h - 70} Q ${x + 80} ${y + h - 120} ${x + 170} ${y + h - 80} T ${x + w} ${y + h - 90} L ${x + w} ${y + h} L ${x} ${y + h} Z`}
          fill={interpolate(day, [0, 1], [0, 1]) > 0.5 ? '#C77B6A' : '#2A2E5C'} opacity={1} />
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={P.cream} strokeWidth={22} />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={P.cream} strokeWidth={14} />
      <line x1={x} y1={y + h * 0.48} x2={x + w} y2={y + h * 0.48} stroke={P.cream} strokeWidth={14} />
      <rect x={x - 30} y={y + h + 4} width={w + 60} height={20} rx={4} fill={P.cream} />
    </g>
  );
};

export const SEGS = RAMPS;
export const BALL_R = R;
