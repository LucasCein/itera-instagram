import React from 'react';

// ANA — ceramista que vende por Instagram. Personaje original de Ítera (2D, SVG), sentada al torno.
// Pelo enrulado oscuro con rodete y lápiz, anteojos redondos, remera rayada y delantal salvia manchado de arcilla.
// Origen (0,0) = cintura. Y negativa = arriba. Los brazos se manejan por objetivo (IK de dos huesos):
// se le dice dónde poner cada mano y el codo se acomoda solo.

export const ANA = {
  skin: '#B97A57',
  skinDark: '#9A5F42',
  hair: '#2B1A1F',
  hairHi: '#4A2E33',
  shirt: '#F6EFE4',
  stripe: '#2F3A66',
  apron: '#8FA382',
  apronDark: '#76896A',
  clay: '#C9835E',
  clayDark: '#A9643F',
  glasses: '#2B1A1F',
  blush: '#E98A7A',
  ink: '#2B1A1F',
  white: '#FFFDF8',
  pencil: '#F2B632',
};

export type AnaMouth = 'smile' | 'hum' | 'open' | 'o' | 'flat' | 'grimace' | 'grin' | 'wavy';

export type AnaPose = {
  lean: number; // grados, + hacia la derecha de la pantalla
  bob: number; // sube/baja el torso (px)
  squash: number;
  headTilt: number;
  headTurn: number; // -1..1
  lHand: [number, number]; // objetivo de la mano izquierda (de la pantalla), en coordenadas locales
  rHand: [number, number];
  look: [number, number];
  blink: number; // 0..1
  happyEyes: number; // 0..1, ojos cerrados de felicidad (^ ^)
  brow: number; // -1 enojado, 0, 1 preocupado
  browUp: number;
  mouth: AnaMouth;
  mouthOpen: number;
  sweat: number;
  blushAmt: number;
  messy: number; // 0..1, rodete que se desarma
  eyeSize: number;
  clayHands: number; // 0..1 manos con arcilla
  hairBounce: number;
};

export const ANA_POSE: AnaPose = {
  lean: 0, bob: 0, squash: 1, headTilt: 0, headTurn: 0,
  lHand: [-62, 18], rHand: [62, 18],
  look: [0, 0.5], blink: 0, happyEyes: 0, brow: 0, browUp: 0, mouth: 'smile', mouthOpen: 0,
  sweat: 0, blushAmt: 0.55, messy: 0, eyeSize: 1, clayHands: 0.6, hairBounce: 0,
};

const SH: [number, number][] = [[-92, -232], [92, -232]];
const L1 = 128;
const L2 = 132;

// IK de dos huesos: devuelve el codo y la muñeca. bend = +1 codo hacia afuera/abajo.
const ik = (s: [number, number], t: [number, number], side: 1 | -1): {e: [number, number]; w: [number, number]} => {
  let dx = t[0] - s[0];
  let dy = t[1] - s[1];
  let d = Math.hypot(dx, dy);
  const max = (L1 + L2) * 0.995;
  if (d > max) {
    dx *= max / d; dy *= max / d; d = max;
  }
  const min = Math.abs(L1 - L2) + 20;
  if (d < min) {
    dx *= min / d; dy *= min / d; d = min;
  }
  const a = Math.atan2(dy, dx);
  const b = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  // de las dos soluciones, el codo va hacia afuera del cuerpo (y un poco hacia abajo)
  const cand = [a + b, a - b].map((ang) => [s[0] + Math.cos(ang) * L1, s[1] + Math.sin(ang) * L1] as [number, number]);
  const score = (c: [number, number]) => c[0] * side + c[1] * 0.35;
  const e = score(cand[0]) > score(cand[1]) ? cand[0] : cand[1];
  return {e, w: [s[0] + dx, s[1] + dy]};
};

const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
};

const Arm: React.FC<{side: 1 | -1; target: [number, number]; clay: number; hold?: React.ReactNode}> = ({side, target, clay, hold}) => {
  const s = SH[side === -1 ? 0 : 1];
  const {e, w} = ik(s, target, side);
  const hand = mix(ANA.skin, ANA.clay, clay);
  const fa = Math.atan2(w[1] - e[1], w[0] - e[0]) * 180 / Math.PI;
  return (
    <g>
      {/* brazo: manga corta rayada + antebrazo */}
      <path d={`M${s[0]} ${s[1]} L${e[0]} ${e[1]}`} stroke={ANA.skin} strokeWidth={40} strokeLinecap="round" />
      <path d={`M${e[0]} ${e[1]} L${w[0]} ${w[1]}`} stroke={ANA.skin} strokeWidth={36} strokeLinecap="round" />
      {clay > 0.02 && (
        <path d={`M${e[0] + (w[0] - e[0]) * 0.55} ${e[1] + (w[1] - e[1]) * 0.55} L${w[0]} ${w[1]}`} stroke={ANA.clay} strokeOpacity={clay} strokeWidth={37} strokeLinecap="round" />
      )}
      <path d={`M${s[0]} ${s[1]} L${s[0] + (e[0] - s[0]) * 0.48} ${s[1] + (e[1] - s[1]) * 0.48}`} stroke={ANA.shirt} strokeWidth={58} strokeLinecap="round" />
      <path d={`M${s[0] + (e[0] - s[0]) * 0.3} ${s[1] + (e[1] - s[1]) * 0.3} L${s[0] + (e[0] - s[0]) * 0.38} ${s[1] + (e[1] - s[1]) * 0.38}`} stroke={ANA.stripe} strokeWidth={59} />
      <g transform={`translate(${w[0]} ${w[1]}) rotate(${fa - 90})`}>
        <ellipse cx={0} cy={12} rx={25} ry={28} fill={hand} />
        <ellipse cx={-20 * side} cy={2} rx={10} ry={17} fill={hand} transform={`rotate(${30 * side} ${-20 * side} 2)`} />
        <path d={`M-12 26 q 12 8 24 0`} stroke={mix(ANA.skinDark, ANA.clayDark, clay)} strokeWidth={3} fill="none" strokeLinecap="round" />
        {hold && <g transform={`rotate(${-(fa - 90)})`}>{hold}</g>}
      </g>
    </g>
  );
};

const Eye: React.FC<{x: number; p: AnaPose}> = ({x, p}) => {
  const ry = 21 * p.eyeSize * (1 - p.blink * 0.95) * (1 - p.happyEyes);
  return (
    <g>
      {p.happyEyes > 0.5 ? (
        <path d={`M${x - 15} -322 Q ${x} -342 ${x + 15} -322`} stroke={ANA.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      ) : (
        <g>
          <ellipse cx={x} cy={-328} rx={17 * p.eyeSize} ry={Math.max(1.5, ry)} fill={ANA.white} />
          {ry > 4 && (
            <g>
              <circle cx={x + p.look[0] * 7} cy={-328 + p.look[1] * 7} r={Math.min(10.5, ry * 0.55)} fill={ANA.ink} />
              <circle cx={x + p.look[0] * 7 + 3.5} cy={-332 + p.look[1] * 7} r={3} fill={ANA.white} />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

const Mouth: React.FC<{p: AnaPose}> = ({p}) => {
  const o = p.mouthOpen;
  const y = -262;
  switch (p.mouth) {
    case 'hum':
      return <path d={`M-14 ${y} Q 0 ${y + 6} 14 ${y}`} stroke={ANA.ink} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case 'open':
    case 'grin':
      return (
        <g>
          <path d={`M-26 ${y - 4} Q 0 ${y + 8 + o * 26} 26 ${y - 4} Q 0 ${y + 2} -26 ${y - 4}Z`} fill="#5B1E2A" stroke={ANA.ink} strokeWidth={4} strokeLinejoin="round" />
          {p.mouth === 'grin' && <path d={`M-20 ${y - 2} Q 0 ${y + 4} 20 ${y - 2}`} stroke={ANA.white} strokeWidth={6} fill="none" />}
          {o > 0.4 && <ellipse cx={0} cy={y + 6 + o * 12} rx={10} ry={4 + o * 3} fill="#E0707A" />}
        </g>
      );
    case 'o':
      return <ellipse cx={0} cy={y + 2} rx={9 + o * 4} ry={11 + o * 9} fill="#5B1E2A" stroke={ANA.ink} strokeWidth={4} />;
    case 'flat':
      return <path d={`M-16 ${y} L 16 ${y}`} stroke={ANA.ink} strokeWidth={5} strokeLinecap="round" />;
    case 'wavy':
      return <path d={`M-24 ${y} q 6 -7 12 0 t 12 0 t 12 0 t 12 0`} stroke={ANA.ink} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case 'grimace':
      return (
        <g>
          <rect x={-26} y={y - 10} width={52} height={20 + o * 10} rx={8} fill={ANA.white} stroke={ANA.ink} strokeWidth={4} />
          <path d={`M-26 ${y} L26 ${y} M-9 ${y - 10} L-9 ${y + 10 + o * 10} M9 ${y - 10} L9 ${y + 10 + o * 10}`} stroke={ANA.ink} strokeWidth={3} />
        </g>
      );
    default:
      return o > 0.15 ? (
        <path d={`M-22 ${y - 4} Q 0 ${y + 10 + o * 22} 22 ${y - 4} Q 0 ${y + 4} -22 ${y - 4}Z`} fill="#5B1E2A" stroke={ANA.ink} strokeWidth={4} strokeLinejoin="round" />
      ) : (
        <path d={`M-20 ${y - 4} Q 0 ${y + 12} 20 ${y - 4}`} stroke={ANA.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
      );
  }
};

export const Ana: React.FC<{p: AnaPose; holdR?: React.ReactNode; holdL?: React.ReactNode; front?: React.ReactNode}> = ({p, holdR, holdL, front}) => {
  const tx = p.headTurn * 16;
  const m = p.messy;
  return (
    <g transform={`translate(0 ${p.bob}) rotate(${p.lean} 0 40) scale(${1 / Math.sqrt(p.squash)} ${p.squash})`}>
      {/* pelo de atrás */}
      <g transform={`rotate(${p.headTilt} 0 -300)`}>
        <path d="M-118 -350 C -140 -250 -120 -200 -80 -188 L 80 -188 C 120 -200 140 -250 118 -350 Z" fill={ANA.hair} />
      </g>
      {/* torso */}
      <path d="M-104 -236 C -116 -150 -112 -60 -100 10 L 100 10 C 112 -60 116 -150 104 -236 C 70 -258 -70 -258 -104 -236 Z" fill={ANA.shirt} />
      {[-200, -168, -136, -104, -72, -40, -8].map((y) => (
        <path key={y} d={`M-112 ${y} L 112 ${y}`} stroke={ANA.stripe} strokeWidth={9} clipPath="url(#anaTorso)" />
      ))}
      <clipPath id="anaTorso">
        <path d="M-104 -236 C -116 -150 -112 -60 -100 10 L 100 10 C 112 -60 116 -150 104 -236 C 70 -258 -70 -258 -104 -236 Z" />
      </clipPath>
      {/* delantal */}
      <path d="M-70 -200 L 70 -200 L 86 12 L -86 12 Z" fill={ANA.apron} />
      <path d="M-70 -200 L -96 -246 M 70 -200 L 96 -246" stroke={ANA.apronDark} strokeWidth={10} strokeLinecap="round" />
      <path d="M-44 -96 h 88 v 50 a 8 8 0 0 1 -8 8 h -72 a 8 8 0 0 1 -8 -8 Z" fill={ANA.apronDark} />
      <circle cx={-38} cy={-150} r={9} fill={ANA.clay} opacity={0.8} />
      <circle cx={-24} cy={-140} r={5} fill={ANA.clay} opacity={0.8} />
      <path d="M30 -20 q 10 -14 24 -4 q 8 10 -6 16 q -12 4 -18 -12 Z" fill={ANA.clay} opacity={0.75} />
      {/* cuello */}
      <rect x={-22} y={-262} width={44} height={40} rx={14} fill={ANA.skinDark} />
      {/* cabeza */}
      <g transform={`rotate(${p.headTilt} 0 -250)`}>
        <ellipse cx={-92 + tx * 0.2} cy={-318} rx={14} ry={20} fill={ANA.skinDark} />
        <ellipse cx={92 + tx * 0.2} cy={-318} rx={14} ry={20} fill={ANA.skinDark} />
        <ellipse cx={0} cy={-322} rx={92} ry={100} fill={ANA.skin} />
        {/* rodete + lápiz */}
        <g transform={`rotate(${p.hairBounce + m * 22} 0 -410) translate(${m * 30} ${m * 18})`}>
          <rect x={-6} y={-520} width={12} height={110} rx={4} fill={ANA.pencil} transform={`rotate(${28 + m * 40} 0 -460)`} />
          <circle cx={8} cy={-452} r={58} fill={ANA.hair} />
          <path d="M-30 -470 q 30 -28 66 -6 M-36 -440 q 36 -20 76 2" stroke={ANA.hairHi} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
        {/* flequillo enrulado */}
        <path d={`M-96 -320 C -104 -400 -40 -438 10 -428 C 70 -420 108 -380 96 -318 C 84 -350 70 -366 50 -370 C 40 -350 20 -356 14 -372 C 0 -356 -24 -354 -30 -374 C -50 -360 -76 -356 -96 -320 Z`} fill={ANA.hair} />
        {m > 0.05 && (
          <g stroke={ANA.hair} strokeWidth={7} fill="none" strokeLinecap="round" opacity={Math.min(1, m * 2)}>
            <path d={`M-70 -392 q -30 ${-20 - m * 20} -10 ${-50 - m * 20}`} />
            <path d={`M60 -400 q 34 -10 30 ${-40 - m * 24}`} />
            <path d={`M90 -330 q 30 10 24 ${40 + m * 10}`} />
          </g>
        )}
        <g transform={`translate(${tx} 0)`}>
          {/* cejas */}
          <path d={`M-58 ${-372 - p.browUp * 14 + p.brow * 4} L -22 ${-376 - p.browUp * 14 - p.brow * 8}`} stroke={ANA.hair} strokeWidth={8} strokeLinecap="round" />
          <path d={`M22 ${-376 - p.browUp * 14 - p.brow * 8} L 58 ${-372 - p.browUp * 14 + p.brow * 4}`} stroke={ANA.hair} strokeWidth={8} strokeLinecap="round" />
          <Eye x={-39} p={p} />
          <Eye x={39} p={p} />
          {/* anteojos */}
          <g fill="none" stroke={ANA.glasses} strokeWidth={6}>
            <circle cx={-39} cy={-328} r={31} />
            <circle cx={39} cy={-328} r={31} />
            <path d="M-8 -332 q 8 -8 16 0 M-70 -332 L -90 -340 M70 -332 L 90 -340" />
          </g>
          <path d="M-22 -350 l 10 -6" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
          {/* nariz */}
          <path d="M-4 -306 q 10 14 -2 20" stroke={ANA.skinDark} strokeWidth={5} fill="none" strokeLinecap="round" />
          <ellipse cx={-58} cy={-288} rx={18} ry={10} fill={ANA.blush} opacity={p.blushAmt} />
          <ellipse cx={58} cy={-288} rx={18} ry={10} fill={ANA.blush} opacity={p.blushAmt} />
          <Mouth p={p} />
        </g>
        {p.sweat > 0.02 && (
          <path d={`M104 ${-370 + p.sweat * 30} q 14 22 0 30 q -14 -8 0 -30 Z`} fill="#8FD3F4" stroke="#3B8DB8" strokeWidth={3} opacity={Math.min(1, p.sweat * 2)} />
        )}
      </g>
      {front}
      <Arm side={-1} target={p.lHand} clay={p.clayHands} hold={holdL} />
      <Arm side={1} target={p.rHand} clay={p.clayHands} hold={holdR} />
    </g>
  );
};

// Mezcla de poses (para pasar suave de una a otra). Los campos discretos toman el de b desde k >= 0.5.
export const blendPose = (a: AnaPose, b: AnaPose, k: number): AnaPose => {
  const L = (x: number, y: number) => x + (y - x) * k;
  const out: any = {};
  for (const key of Object.keys(a) as (keyof AnaPose)[]) {
    const va = a[key] as any, vb = b[key] as any;
    if (typeof va === 'number') out[key] = L(va, vb);
    else if (Array.isArray(va)) out[key] = [L(va[0], vb[0]), L(va[1], vb[1])];
    else out[key] = k < 0.5 ? va : vb;
  }
  return out as AnaPose;
};
