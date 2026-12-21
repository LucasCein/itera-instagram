import React from 'react';

// BETO — comerciante de barrio. Personaje original y articulado de Ítera, pensado para reutilizarse.
// Silueta reconocible: pelo enrulado alto, nariz grande, bigote tupido, camisa coral con garabatos y delantal mostaza.
// Todo el muñeco se maneja con una "pose" (ángulos en grados) y una "cara" (expresión).
// Origen (0,0) = cadera. Y negativa = hacia arriba. Escala 1 ≈ 700 px de alto parado.

export const BETO = {
  skin: '#D08A62',
  skinDark: '#B36F4B',
  hair: '#2A1B2E',
  shirt: '#F07E62',
  shirtLine: '#FFD9CC',
  apron: '#F2B632',
  apronDark: '#D99A1E',
  pants: '#26305E',
  shoe: '#1B1A2A',
  white: '#FFFFFF',
  blush: '#F29A8E',
  ink: '#2A1B2E',
};

export type Mouth = 'smile' | 'grin' | 'open' | 'o' | 'flat' | 'wavy' | 'scream' | 'sip';

export type BetoPose = {
  lean: number; // inclinación del torso
  squash: number; // 1 = normal; <1 aplastado, >1 estirado
  headTilt: number;
  headTurn: number; // -1..1, corre los rasgos para dar giro
  lSh: number; lEl: number; // brazo izquierdo (de la pantalla): hombro y codo. 0 = colgando
  rSh: number; rEl: number; // brazo derecho
  lHip: number; lKnee: number; rHip: number; rKnee: number;
  look: [number, number]; // dirección de la mirada -1..1
  blink: number; // 0 abierto, 1 cerrado
  brow: number; // -1 enojado, 0 neutro, 1 preocupado (centro arriba)
  browUp: number; // subir ambas cejas (sorpresa)
  mouth: Mouth;
  mouthOpen: number; // 0..1, para hablar o gritar
  sweat: number; // 0..1
  blushAmt: number;
  messy: number; // pelo despeinado 0..1
  eyeSize: number; // 1 normal; >1 ojos muy abiertos (pánico)
  hairBounce: number; // movimiento secundario del pelo (grados)
  stache: number; // movimiento secundario del bigote
};

export const POSE: BetoPose = {
  lean: 0, squash: 1, headTilt: 0, headTurn: 0,
  lSh: 8, lEl: 10, rSh: 8, rEl: 10,
  lHip: 0, lKnee: 0, rHip: 0, rKnee: 0,
  look: [0, 0], blink: 0, brow: 0, browUp: 0, mouth: 'smile', mouthOpen: 0, sweat: 0, blushAmt: 0.6, messy: 0,
  eyeSize: 1, hairBounce: 0, stache: 0,
};

const rad = (d: number) => (d * Math.PI) / 180;
// Punto final de un hueso que cuelga desde (x,y) con ángulo a (0 = hacia abajo, positivo = hacia afuera del cuerpo).
const bone = (x: number, y: number, len: number, a: number, side: 1 | -1): [number, number] => [
  x + Math.sin(rad(a)) * len * side,
  y + Math.cos(rad(a)) * len,
];

const Arm: React.FC<{side: 1 | -1; sh: number; el: number; hold?: React.ReactNode; front: boolean}> = ({side, sh, el, hold}) => {
  const sx = 108 * side, sy = -232;
  const [ex, ey] = bone(sx, sy, 112, sh, side);
  const [wx, wy] = bone(ex, ey, 104, sh + el, side);
  const handAng = sh + el;
  return (
    <g>
      <path d={`M${sx} ${sy} L${ex} ${ey}`} stroke={BETO.shirt} strokeWidth={58} strokeLinecap="round" />
      <path d={`M${ex} ${ey} L${wx} ${wy}`} stroke={BETO.skin} strokeWidth={40} strokeLinecap="round" />
      {/* manga arremangada: termina un poco pasando el codo */}
      <path d={`M${sx} ${sy} L${ex + (wx - ex) * 0.12} ${ey + (wy - ey) * 0.12}`} stroke={BETO.shirt} strokeWidth={60} strokeLinecap="round" />
      <path d={`M${ex + (wx - ex) * 0.05} ${ey + (wy - ey) * 0.05} L${ex + (wx - ex) * 0.14} ${ey + (wy - ey) * 0.14}`} stroke={BETO.shirtLine} strokeWidth={62} strokeLinecap="butt" />
      <g transform={`translate(${wx} ${wy}) rotate(${-handAng * side})`}>
        <circle r={27} fill={BETO.skin} />
        <ellipse cx={-17 * side} cy={-6} rx={11} ry={16} fill={BETO.skin} transform={`rotate(${-30 * side} ${-17 * side} -6)`} />
        <path d={`M${-8 * side} 10 q ${10 * side} 8 ${20 * side} 0`} stroke={BETO.skinDark} strokeWidth={3} fill="none" strokeLinecap="round" />
        {hold && <g transform={`rotate(${handAng * side})`}>{hold}</g>}
      </g>
    </g>
  );
};

const Leg: React.FC<{side: 1 | -1; hip: number; knee: number}> = ({side, hip, knee}) => {
  const hx = 52 * side, hy = 20;
  const [kx, ky] = bone(hx, hy, 130, hip, side);
  const [ax, ay] = bone(kx, ky, 122, hip - knee, side);
  return (
    <g>
      <path d={`M${hx} ${hy} L${kx} ${ky} L${ax} ${ay}`} stroke={BETO.pants} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <g transform={`translate(${ax} ${ay}) rotate(${-(hip - knee) * side})`}>
        <ellipse cx={22 * side} cy={18} rx={52} ry={24} fill={BETO.shoe} />
        <ellipse cx={34 * side} cy={10} rx={18} ry={7} fill="#3A3950" />
      </g>
    </g>
  );
};

const Hair: React.FC<{messy: number; bounce: number}> = ({messy, bounce}) => {
  // rulos sobre un arco; al despeinarse se separan y se paran
  const curls = Array.from({length: 11}, (_, i) => {
    const a = Math.PI * (1.05 + (i / 10) * 0.9);
    const m = messy * (i % 2 ? 1 : -0.6);
    const r = 92 + m * 22;
    return {x: Math.cos(a) * r, y: Math.sin(a) * r - 30 - messy * 10 * (i % 3), s: 36 + (i % 3) * 6 + messy * 6};
  });
  return (
    <g transform={`rotate(${bounce} 0 -60)`}>
      <ellipse cx={0} cy={-70} rx={96} ry={62} fill={BETO.hair} />
      {curls.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.s} fill={BETO.hair} />)}
      {/* brillo */}
      <path d="M-50 -118 q 30 -26 66 -12" stroke="#4A3550" strokeWidth={9} fill="none" strokeLinecap="round" />
      {/* patillas */}
      <rect x={-102} y={-40} width={22} height={70} rx={10} fill={BETO.hair} />
      <rect x={80} y={-40} width={22} height={70} rx={10} fill={BETO.hair} />
    </g>
  );
};

const Face: React.FC<{p: BetoPose}> = ({p}) => {
  const tx = p.headTurn * 22;
  const eyeR = 22 * p.eyeSize;
  const open = Math.max(0.06, 1 - p.blink);
  const browY = -48 - p.browUp * 16;
  const mouthX = tx * 0.9, mouthY = 86;
  const mo = p.mouthOpen;
  const mouth = () => {
    switch (p.mouth) {
      case 'grin':
        return <path d={`M${mouthX - 38} ${mouthY - 4} Q ${mouthX} ${mouthY + 44} ${mouthX + 38} ${mouthY - 4} Z`} fill={BETO.ink} />;
      case 'open':
        return <ellipse cx={mouthX} cy={mouthY + 6} rx={22} ry={10 + mo * 18} fill={BETO.ink} />;
      case 'o':
        return <ellipse cx={mouthX} cy={mouthY + 8} rx={14 + mo * 4} ry={16 + mo * 10} fill={BETO.ink} />;
      case 'scream':
        return (
          <g>
            <path d={`M${mouthX - 34} ${mouthY - 6} Q ${mouthX} ${mouthY - 14} ${mouthX + 34} ${mouthY - 6} Q ${mouthX + 30} ${mouthY + 40 + mo * 20} ${mouthX} ${mouthY + 44 + mo * 20} Q ${mouthX - 30} ${mouthY + 40 + mo * 20} ${mouthX - 34} ${mouthY - 6} Z`} fill={BETO.ink} />
            <ellipse cx={mouthX} cy={mouthY + 30 + mo * 14} rx={16} ry={8} fill="#E2707A" />
          </g>
        );
      case 'flat':
        return <path d={`M${mouthX - 22} ${mouthY + 4} L${mouthX + 22} ${mouthY + 4}`} stroke={BETO.ink} strokeWidth={7} strokeLinecap="round" />;
      case 'wavy':
        return <path d={`M${mouthX - 30} ${mouthY + 6} q 10 -10 20 0 q 10 10 20 0 q 10 -10 20 0`} stroke={BETO.ink} strokeWidth={7} fill="none" strokeLinecap="round" />;
      case 'sip':
        return <ellipse cx={mouthX + 8} cy={mouthY + 4} rx={9} ry={7} fill={BETO.ink} />;
      default:
        return <path d={`M${mouthX - 30} ${mouthY} Q ${mouthX} ${mouthY + 26 + mo * 10} ${mouthX + 30} ${mouthY}`} stroke={BETO.ink} strokeWidth={7} fill={mo > 0.1 ? BETO.ink : 'none'} strokeLinecap="round" />;
    }
  };
  return (
    <g>
      {/* orejas */}
      <ellipse cx={-98 + tx * 0.3} cy={14} rx={20} ry={26} fill={BETO.skin} />
      <ellipse cx={98 + tx * 0.3} cy={14} rx={20} ry={26} fill={BETO.skin} />
      {/* cara */}
      <ellipse cx={0} cy={6} rx={100} ry={112} fill={BETO.skin} />
      <ellipse cx={-50 + tx} cy={46} rx={22} ry={13} fill={BETO.blush} opacity={p.blushAmt} />
      <ellipse cx={54 + tx} cy={46} rx={22} ry={13} fill={BETO.blush} opacity={p.blushAmt} />
      {/* ojos */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 40 + tx} ${-12})`}>
          <ellipse rx={eyeR} ry={eyeR * 1.2 * open} fill={BETO.white} />
          {open > 0.2 && <circle cx={p.look[0] * 9} cy={p.look[1] * 9} r={11 * Math.min(1.1, 1 / Math.sqrt(p.eyeSize))} fill={BETO.ink} />}
          {open > 0.2 && <circle cx={p.look[0] * 8 + 3} cy={p.look[1] * 8 - 4} r={3} fill={BETO.white} />}
          {/* párpado */}
          <path d={`M${-eyeR - 3} ${-eyeR * 1.2 * open} Q 0 ${-eyeR * 1.5 * open - 6} ${eyeR + 3} ${-eyeR * 1.2 * open}`} stroke={BETO.skinDark} strokeWidth={4} fill="none" />
        </g>
      ))}
      {/* cejas: brow>0 preocupado (punta interna arriba), brow<0 enojado (punta interna abajo) */}
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * 16 + tx} ${browY - p.brow * 14} Q ${s * 40 + tx} ${browY - 10 - p.brow * 4} ${s * 64 + tx} ${browY + p.brow * 8}`}
          stroke={BETO.hair} strokeWidth={13} strokeLinecap="round" fill="none" />
      ))}
      {/* nariz */}
      <ellipse cx={tx * 1.1} cy={26} rx={25} ry={22} fill={BETO.skinDark} />
      <ellipse cx={tx * 1.1 - 8} cy={18} rx={8} ry={5} fill="#E3A07C" />
      {mouth()}
      {/* bigote */}
      <g transform={`translate(${tx} 54) rotate(${p.stache})`}>
        <path d="M-50 6 C -36 -16, -8 -14, 0 -4 C 8 -14, 36 -16, 50 6 C 34 2, 16 10, 0 4 C -16 10, -34 2, -50 6 Z" fill={BETO.hair} />
      </g>
      {/* gotas de sudor */}
      {p.sweat > 0 && (
        <g opacity={p.sweat}>
          <path d="M92 -70 q 14 22 0 32 q -14 -10 0 -32 Z" fill="#8FD3F4" />
          <path d="M-96 -40 q 10 16 0 24 q -10 -8 0 -24 Z" fill="#8FD3F4" />
        </g>
      )}
    </g>
  );
};

export const Beto: React.FC<{p: BetoPose; x: number; y: number; scale?: number; showLegs?: boolean;
  holdR?: React.ReactNode; holdL?: React.ReactNode; faceProps?: React.ReactNode; headExtra?: React.ReactNode}> = ({
  p, x, y, scale = 1, showLegs = true, holdR, holdL, headExtra,
}) => {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {showLegs && (
        <g>
          <Leg side={-1} hip={p.lHip} knee={p.lKnee} />
          <Leg side={1} hip={p.rHip} knee={p.rKnee} />
        </g>
      )}
      <g transform={`rotate(${p.lean}) scale(${1 / Math.sqrt(p.squash)} ${p.squash})`}>
        {/* brazo de atrás */}
        <Arm side={-1} sh={p.lSh} el={p.lEl} hold={holdL} front={false} />
        {/* torso */}
        <path d="M-112 -252 C -150 -170, -176 -60, -118 40 L 118 40 C 176 -60, 150 -170, 112 -252 C 60 -280, -60 -280, -112 -252 Z" fill={BETO.shirt} />
        {/* sombra lateral (volumen) */}
        <path d="M60 -262 C 130 -200, 172 -70, 118 40 L 70 40 C 120 -60, 110 -180, 60 -262 Z" fill="#000" opacity={0.08} />
        {/* garabatos de la camisa (textura editorial) */}
        <g stroke={BETO.shirtLine} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85}>
          <path d="M-100 -200 q 20 -20 40 0 t 40 0" />
          <path d="M40 -160 q 16 -18 32 0 t 32 0" />
          <path d="M-110 -60 q 14 -16 28 0" />
          <path d="M70 -40 q 14 -16 28 0" />
        </g>
        {/* delantal */}
        <path d="M-78 -176 L 78 -176 C 110 -100, 130 -20, 112 64 C 40 80, -40 80, -112 64 C -130 -20, -110 -100, -78 -176 Z" fill={BETO.apron} />
        <path d="M-80 -170 L -112 -250 M 80 -170 L 112 -250" stroke={BETO.apronDark} strokeWidth={12} strokeLinecap="round" />
        <rect x={-44} y={-70} width={88} height={56} rx={10} fill={BETO.apronDark} />
        <path d="M-30 -70 L -30 -50 M 0 -70 L 0 -46" stroke={BETO.apron} strokeWidth={6} strokeLinecap="round" />
        {/* cuello */}
        <rect x={-30} y={-290} width={60} height={50} rx={14} fill={BETO.skinDark} />
        <path d="M-50 -262 L 0 -230 L 50 -262" stroke={BETO.shirtLine} strokeWidth={14} fill="none" strokeLinejoin="round" />
        {/* cabeza */}
        <g transform={`translate(0 -376) rotate(${p.headTilt} 0 100)`}>
          <Hair messy={p.messy} bounce={p.hairBounce} />
          <Face p={p} />
          {headExtra}
        </g>
        {/* brazo de adelante */}
        <Arm side={1} sh={p.rSh} el={p.rEl} hold={holdR} front />
      </g>
    </g>
  );
};

export const pose = (over: Partial<BetoPose>): BetoPose => ({...POSE, ...over});
