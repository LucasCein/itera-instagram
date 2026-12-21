import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../brand';
import {ANA, ANA_POSE, Ana, AnaPose, blendPose} from './AnaPersonaje';

// «Ana» — corto con personaje (2D, SVG). Ana hace cerámica y vende por Instagram; los "¿precio?" la tapan;
// una tienda online contesta por ella. Voz: locucion/ana.json (a1–a4). Sonido: scripts/estudio/ana_sound.py.

export const ANA_FPS = 30;
export const ANA_DUR = 720; // 24 s
const VOZ: [string, number][] = [['a1', 0.3], ['a2', 4.1], ['a3', 11.0], ['a4', 18.6]];
// Momentos (s), medidos sobre la voz con silencedetect.
export const T = {
  tazas: 0.95, bueno: 2.2, buzz: 2.05, intenta: 2.8,
  agarra: 4.3, q1: 5.72, q2: 6.42, q3: 7.23, q4: 8.1, alud: 8.8, zoom: 10.25, tienda: 11.0,
  contesta: 12.55, precios: 15.03, stock: 16.06, envios: 16.5, pagos: 17.48, vuelve: 18.3,
  tuyo: 18.6, vende: 19.95, card: 21.15,
};

const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const INK = '#2B1A1F';
const VIO = '#663ADA';
const E = {out: Easing.bezier(0.16, 1, 0.3, 1), in: Easing.bezier(0.7, 0, 0.84, 0), io: Easing.bezier(0.65, 0, 0.35, 1), back: Easing.bezier(0.34, 1.5, 0.64, 1)};
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = E.out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// Ana en el plano general
const AX = 500;
const AY = 1190;
const AS = 1.55;

// ---------- poses ----------
type K = [number, Partial<AnaPose>];
const HANDS_VASE: Partial<AnaPose> = {lHand: [-78, -14], rHand: [78, -14]};
const KEYS: K[] = [
  [0, {...HANDS_VASE, look: [0, 0.75], mouth: 'hum', headTilt: -4, clayHands: 0.7}],
  [1.0, {headTilt: 4, happyEyes: 1}],
  [1.95, {happyEyes: 1, headTilt: 3}],
  [2.12, {happyEyes: 0, eyeSize: 1.25, browUp: 1, look: [0.9, 0.2], headTurn: 0.5, mouth: 'o', lHand: [-86, -6], rHand: [90, -4], bob: -6}],
  [2.6, {eyeSize: 1, browUp: 0.3, brow: 1, mouth: 'flat', look: [0.9, 0.4], headTurn: 0.6, bob: 0}],
  [3.3, {mouth: 'wavy', look: [-0.1, 0.8], headTurn: 0, headTilt: -2, ...HANDS_VASE}],
  [3.95, {mouth: 'wavy', look: [0.2, 0.8]}],
  [4.35, {lean: 11, rHand: [214, -22], lHand: [-70, -4], look: [0.9, 0.7], headTurn: 0.6, mouth: 'flat', brow: 0.6}],
  [4.85, {lean: 0, rHand: [62, -150], lHand: [8, -128], look: [0.45, 0.9], headTurn: 0.3, headTilt: 7, mouth: 'flat', brow: 0.4}],
  [5.72, {browUp: 0.9, mouth: 'o', mouthOpen: 0.3}],
  [6.2, {browUp: 0.2, brow: 1, mouth: 'grimace', mouthOpen: 0, sweat: 0.3}],
  [7.23, {eyeSize: 1.2, mouth: 'open', mouthOpen: 0.35, sweat: 0.6, messy: 0.35, headTilt: -5}],
  [8.1, {eyeSize: 1.32, mouth: 'grimace', mouthOpen: 0.7, messy: 0.6, sweat: 1, brow: 1, headTilt: 4}],
  [8.75, {eyeSize: 1.3}],
  [9.15, {rHand: [118, -476], lHand: [-150, -380], mouth: 'open', mouthOpen: 1, look: [0.55, -0.7], headTilt: -9, messy: 1, sweat: 1, eyeSize: 1.35, bob: -10}],
  [10.6, {}],
  // vuelta a la calma
  [18.29, {...HANDS_VASE, lean: 0, bob: 0, eyeSize: 1, brow: 0, browUp: 0, mouth: 'smile', mouthOpen: 0, sweat: 0, messy: 0, look: [0, 0.75], headTilt: 5, headTurn: 0, happyEyes: 1}],
  [19.55, {happyEyes: 1}],
  [19.8, {happyEyes: 0, look: [0.85, 0.35], headTurn: 0.45, browUp: 0.4, mouth: 'grin'}],
  [20.9, {happyEyes: 1, look: [0, 0.75], headTurn: 0, browUp: 0, mouth: 'hum', headTilt: -3}],
];
const FULL: [number, AnaPose][] = (() => {
  let cur = {...ANA_POSE};
  return KEYS.map(([t, k]) => {
    cur = {...cur, ...k};
    return [t, cur] as [number, AnaPose];
  });
})();
const poseAt = (t: number): AnaPose => {
  if (t <= FULL[0][0]) return FULL[0][1];
  for (let i = 0; i < FULL.length - 1; i++) {
    const [a, pa] = FULL[i];
    const [b, pb] = FULL[i + 1];
    if (t < b) {
      // salto duro si la pose siguiente es un corte (más de 2 s de diferencia y es la calma)
      if (b - a > 6) return pa;
      return blendPose(pa, pb, E.io(clamp01((t - a) / Math.min(b - a, 0.45))));
    }
  }
  return FULL[FULL.length - 1][1];
};
const BLINKS = [0.7, 3.1, 5.2, 6.9, 12, 19.2, 22.3];
const withLife = (p: AnaPose, t: number): AnaPose => {
  const q = {...p, lHand: [...p.lHand] as [number, number], rHand: [...p.rHand] as [number, number], look: [...p.look] as [number, number]};
  q.bob += Math.sin(t * 2.2) * 3;
  for (const b of BLINKS) {
    const d = Math.abs(t - b);
    if (d < 0.09) q.blink = Math.max(q.blink, 1 - d / 0.09);
  }
  // moldea: las manos acompañan el giro
  if (t < 2.1 || t > 18.3) {
    q.lHand[1] += Math.sin(t * 9) * 2.5;
    q.rHand[1] += Math.sin(t * 9 + 1.3) * 2.5;
  }
  // tipea con el pulgar
  if (t > 4.9 && t < 8.9) {
    const k = Math.sin(t * 34) * 0.5 + 0.5;
    q.lHand[0] += k * 8;
    q.lHand[1] -= k * 6;
    q.rHand[1] += Math.sin(t * 7) * 2;
  }
  // se ahoga entre mensajes
  if (t > 9.1 && t < 18) {
    q.lHand[0] += Math.sin(t * 11) * 22;
    q.lHand[1] += Math.cos(t * 11) * 16;
    q.rHand[0] += Math.sin(t * 5) * 8;
    q.hairBounce = Math.sin(t * 11) * 6;
  }
  return q;
};

// ---------- objetos ----------
const Telefono: React.FC<{w?: number; buzz?: number; badge?: number; screen?: 'chat' | 'venta' | 'off'}> = ({w = 70, buzz = 0, badge = 0, screen = 'chat'}) => {
  const h = w * 2;
  const j = buzz > 0 ? Math.sin(buzz * 90) * 3 * buzz : 0;
  return (
    <g transform={`translate(${j} 0) rotate(${j})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.16} fill="#211A26" />
      <rect x={-w / 2 + 4} y={-h / 2 + 4} width={w - 8} height={h - 8} rx={w * 0.12} fill={screen === 'off' ? '#2E2836' : '#F7F1FF'} />
      {screen === 'chat' && [0, 1, 2, 3].map((i) => (
        <rect key={i} x={-w / 2 + 10 + (i % 2) * 10} y={-h / 2 + 22 + i * 26} width={w - 30} height={16} rx={8} fill={i % 2 ? '#DCCCFF' : '#FFFFFF'} stroke="#E3D9F2" strokeWidth={1} />
      ))}
      {screen === 'venta' && (
        <g>
          <circle cx={0} cy={-12} r={w * 0.22} fill="#3DBE7A" />
          <path d={`M${-w * 0.1} -12 l ${w * 0.07} ${w * 0.07} l ${w * 0.13} ${-w * 0.14}`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {badge > 0 && (
        <g transform={`translate(${w / 2 - 4} ${-h / 2 + 4})`}>
          <circle r={16} fill="#E5484D" />
          <text y={6} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={badge > 99 ? 12 : 16} fill="#fff">{badge > 99 ? '99+' : badge}</text>
        </g>
      )}
    </g>
  );
};

// Vasija en el torno: h = cuánto creció (0..1), c = colapso (0..1), w = tambaleo.
const Vasija: React.FC<{h: number; c: number; w: number; t: number}> = ({h, c, w, t}) => {
  const H = 34 + 150 * h * (1 - c * 0.72);
  const pts: [number, number][] = [];
  const N = 18;
  const rad = (u: number) => {
    const base = 46 + 22 * h;
    return base + 26 * h * Math.sin(Math.PI * Math.min(1, u * 1.15)) - 18 * h * u * u + (u > 0.9 ? (u - 0.9) * 120 * h : 0) + c * 34 * (1 - u);
  };
  const xo = (u: number) => c * 110 * Math.pow(u, 2.2) + Math.sin(t * 6) * w * 12 * u;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    pts.push([-rad(u) + xo(u), 36 - u * H]);
  }
  const right: [number, number][] = [];
  for (let i = N; i >= 0; i--) {
    const u = i / N;
    right.push([rad(u) + xo(u), 36 - u * H]);
  }
  const d = `M${pts.map((p) => p.join(' ')).join(' L')} L${right.map((p) => p.join(' ')).join(' L')} Z`;
  const top = 36 - H;
  const lines = [0, 1, 2, 3, 4].map((k) => ((k / 5 + t * 0.9) % 1));
  return (
    <g>
      <clipPath id="vasijaClip"><path d={d} /></clipPath>
      <path d={d} fill={ANA.clay} />
      <g clipPath="url(#vasijaClip)">
        <rect x={20 + xo(0.5)} y={top - 20} width={140} height={H + 60} fill={ANA.clayDark} opacity={0.55} />
        <rect x={-48 + xo(0.5)} y={top - 20} width={22} height={H + 60} fill="#E7A882" opacity={0.6} />
        {lines.map((u, i) => (
          <path key={i} d={`M${-rad(u) + xo(u) - 4} ${36 - u * H} Q ${xo(u)} ${36 - u * H + 7} ${rad(u) + xo(u) + 4} ${36 - u * H}`} stroke={ANA.clayDark} strokeWidth={2.5} fill="none" opacity={0.45} />
        ))}
      </g>
      {h > 0.3 && c < 0.6 && (
        <ellipse cx={xo(1)} cy={top} rx={rad(1) - 3} ry={9 + 4 * h} fill={ANA.clayDark} />
      )}
    </g>
  );
};

const Torno: React.FC<{front?: boolean}> = ({front}) =>
  front ? (
    <g>
      <path d="M-170 66 L -150 330 L 150 330 L 170 66 Z" fill="#56636B" />
      <path d="M-250 52 a 250 62 0 0 0 500 0 L 240 78 a 240 58 0 0 1 -480 0 Z" fill="#6D7B83" />
      <ellipse cx={0} cy={52} rx={250} ry={62} fill="none" stroke="#7F8E96" strokeWidth={6} />
      <path d="M-150 330 h 300" stroke="#3F4A50" strokeWidth={10} />
    </g>
  ) : (
    <g>
      <ellipse cx={0} cy={52} rx={250} ry={62} fill="#4E5A61" />
      <ellipse cx={0} cy={40} rx={150} ry={34} fill="#A7B2B8" />
      <ellipse cx={0} cy={36} rx={150} ry={34} fill="#B9C3C8" />
    </g>
  );

const Taza: React.FC<{c: string; x: number; y: number; s?: number; kind?: number}> = ({c, x, y, s = 1, kind = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {kind === 0 && (
      <g>
        <path d="M-30 -50 L 30 -50 L 26 0 Q 0 8 -26 0 Z" fill={c} />
        <path d="M28 -38 q 22 2 18 18 q -4 12 -20 10" stroke={c} strokeWidth={8} fill="none" />
        <ellipse cx={0} cy={-50} rx={30} ry={7} fill="#00000022" />
      </g>
    )}
    {kind === 1 && (
      <g>
        <path d="M-22 -70 Q -40 -40 -30 -10 Q 0 6 30 -10 Q 40 -40 22 -70 Z" fill={c} />
        <rect x={-14} y={-86} width={28} height={18} rx={4} fill={c} />
      </g>
    )}
    {kind === 2 && <path d="M-40 -34 Q 0 -26 40 -34 Q 34 0 0 2 Q -34 0 -40 -34 Z" fill={c} />}
    <path d="M-30 4 h 60" stroke="#00000018" strokeWidth={6} strokeLinecap="round" />
  </g>
);

const GLAZES = ['#5A2FD6', '#2F3A66', '#D9A441', '#8FA382', '#E07A5F', '#F4EDE3', '#9C6ADE', '#3E6B5A'];

const Taller: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={1080} height={1920} fill="#EFE1CC" />
    {/* ventana con luz de tarde */}
    <g>
      <rect x={70} y={170} width={360} height={470} rx={10} fill="#F9EAD0" />
      <rect x={70} y={170} width={360} height={470} rx={10} fill="none" stroke="#B98F6B" strokeWidth={18} />
      <path d="M250 170 V 640 M 70 405 H 430" stroke="#B98F6B" strokeWidth={12} />
      <path d="M110 600 q 30 -110 10 -190 q 40 60 30 190 Z" fill="#7E9A6C" />
      <path d="M140 600 q 50 -80 90 -110 q -20 60 -40 110 Z" fill="#8FA382" />
      <rect x={96} y={598} width={120} height={60} rx={6} fill="#C9835E" />
    </g>
    {/* haz de luz */}
    <path d="M70 640 L 430 640 L 980 1500 L 360 1500 Z" fill="#FFF3DD" opacity={0.28} />
    {/* estantes con piezas */}
    {[360, 610].map((y, r) => (
      <g key={y}>
        <rect x={520} y={y} width={500} height={18} rx={4} fill="#B98F6B" />
        <rect x={520} y={y + 18} width={500} height={8} fill="#9C7556" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Taza key={i} c={GLAZES[(i + r * 3) % GLAZES.length]} x={570 + i * 100} y={y} s={0.95 - (i % 2) * 0.12} kind={(i + r) % 3} />
        ))}
      </g>
    ))}
    {/* cartelito */}
    <g transform="translate(700 180) rotate(-3)">
      <rect x={-120} y={-56} width={240} height={112} rx={8} fill="#FFFDF8" />
      <text y={-6} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={56} fill={ANA.clayDark}>ana</text>
      <text y={34} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={22} letterSpacing={6} fill={INK}>CERÁMICA</text>
    </g>
    {/* piso */}
    <rect y={1480} width={1080} height={440} fill="#D7BE9D" />
    {[1560, 1680, 1830].map((y) => <path key={y} d={`M0 ${y} H 1080`} stroke="#C8AC88" strokeWidth={4} />)}
    <ellipse cx={540} cy={1700} rx={480} ry={70} fill="#00000014" />
    {/* banqueta del teléfono */}
    <g>
      <rect x={810} y={1190} width={150} height={26} rx={8} fill="#8A6347" />
      <path d="M826 1216 L 806 1560 M 944 1216 L 964 1560 M 816 1400 H 954" stroke="#6F4E37" strokeWidth={16} strokeLinecap="round" />
    </g>
    {/* motas de polvo en la luz */}
    {Array.from({length: 18}, (_, i) => (
      <circle key={i} cx={200 + rnd(i) * 650 + Math.sin(t * 0.6 + i) * 20} cy={700 + rnd(i + 40) * 700 - ((t * 14 + i * 37) % 120)} r={2 + rnd(i + 9) * 2.5} fill="#FFF8E8" opacity={0.55} />
    ))}
  </g>
);

// ---------- mensajes ----------
const Burbuja: React.FC<{text: string; x: number; y: number; s?: number; rot?: number; tone?: number; o?: number}> = ({text, x, y, s = 1, rot = 0, tone = 0, o = 1}) => {
  const fs = 40;
  const w = text.length * fs * 0.52 + 64;
  const fill = tone === 1 ? '#EBDDFF' : tone === 2 ? '#FFE9D6' : '#FFFFFF';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <path d={`M${-w / 2 + 26} 30 L ${-w / 2 + 10} 58 L ${-w / 2 + 52} 32 Z`} fill={fill} />
      <rect x={-w / 2} y={-40} width={w} height={80} rx={40} fill={fill} stroke="#2B1A1F" strokeWidth={4} />
      <path d={`M${-w / 2 + 26} 34 L ${-w / 2 + 10} 58 L ${-w / 2 + 48} 38`} fill="none" stroke="#2B1A1F" strokeWidth={4} strokeLinejoin="round" />
      <text y={14} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={fs} fill={INK}>{text}</text>
    </g>
  );
};

const PREGUNTAS: [string, number, number, number, number][] = [
  // texto, t, x, y, rot
  ['¿Precio?', T.q1, 700, 520, -4],
  ['¿Tenés stock?', T.q2, 380, 400, 3],
  ['¿Hacés envíos?', T.q3, 690, 290, -2],
  ['¿PRECIO?', T.q4, 420, 170, 4],
];
const ALUD = ['precio?', 'hola!!', 'info porfa', '¿sigue disponible?', 'precio x priv', '¿en azul?', 'cuánto sale?', '¿envío a Córdoba?',
  'precio??', '¿hacen factura?', 'info', 'pasame precio', '¿la taza luna?', 'hola, precio', '¿tenés 6?', 'precio porfi', '¿y el bowl?',
  '¿retiro?', 'PRECIO', '¿cuotas?', 'holaa', '¿mayorista?', 'precio?', '¿stock?', '¿alias?', 'precio!', '¿hay verde?', 'info x fa', '¿envío?', 'precio'];

const Alud: React.FC<{t: number}> = ({t}) => {
  // montaña de mensajes: se apilan en filas desde abajo
  const items: React.ReactNode[] = [];
  let i = 0;
  const rows = 11;
  for (let r = 0; r < rows; r++) {
    const y = 1860 - r * 118;
    const n = r < 6 ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const text = ALUD[i % ALUD.length];
      const x = (k + 0.5) * (1080 / n) + (rnd(i) - 0.5) * 140 + (r % 2 ? 60 : -60);
      const at = T.alud + r * 0.1 + rnd(i + 7) * 0.1;
      const p = tw(t, at, at + 0.42, 0, 1, E.back);
      const yy = interpolate(p, [0, 1], [y - 900, y]);
      if (t > at - 0.05) items.push(<Burbuja key={i} text={text} x={x} y={yy} s={0.95 + rnd(i + 3) * 0.3} rot={(rnd(i + 5) - 0.5) * 22} tone={i % 3} />);
      i++;
    }
  }
  return <g>{items}</g>;
};

// ---------- tienda online (dentro del teléfono) ----------
const PRODUCTOS = [
  {n: 'Taza Luna', p: '$ 14.900', s: 8, c: '#5A2FD6', k: 0},
  {n: 'Jarrón Bruma', p: '$ 21.500', s: 3, c: '#8FA382', k: 1},
  {n: 'Bowl Arcilla', p: '$ 18.200', s: 12, c: '#E07A5F', k: 2},
  {n: 'Taza Sal', p: '$ 12.800', s: 5, c: '#2F3A66', k: 0},
];

const Tienda: React.FC<{t: number}> = ({t}) => {
  const a = T.tienda;
  const pr = (i: number) => tw(t, T.precios + i * 0.12, T.precios + i * 0.12 + 0.4, 0, 1, E.back);
  const st = (i: number) => tw(t, T.stock + i * 0.08, T.stock + i * 0.08 + 0.35, 0, 1, E.back);
  const env = tw(t, T.envios, T.envios + 0.45);
  const pay = tw(t, T.pagos, T.pagos + 0.4);
  const press = t > T.pagos - 0.25 && t < T.pagos + 0.05 ? 0.94 : 1;
  const ok = tw(t, T.pagos + 0.25, T.pagos + 0.7, 0, 1, E.back);
  const scroll = tw(t, a, a + 1.2, 60, 0);
  return (
    <AbsoluteFill style={{background: '#FBF6EE', fontFamily: SANS, color: INK}}>
      <div style={{transform: `translateY(${scroll}px)`}}>
        {/* encabezado de la tienda */}
        <div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '150px 70px 36px'}}>
          <div style={{width: 110, height: 110, borderRadius: 55, background: ANA.clay, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: '#FFFDF8'}}>a</div>
          <div>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 70, lineHeight: 1}}>ana cerámica</div>
            <div style={{fontSize: 30, fontWeight: 600, opacity: 0.6, marginTop: 6}}>Tienda online · hecho a mano</div>
          </div>
        </div>
        {/* banner de envíos */}
        <div style={{margin: '10px 70px 0', height: 96 * env, overflow: 'hidden', borderRadius: 24, background: '#2F3A66', color: '#fff', display: 'flex', alignItems: 'center',
          gap: 18, padding: '0 34px', fontSize: 34, fontWeight: 700, opacity: env}}>
          <svg width={58} height={40} viewBox="0 0 58 40"><path d="M2 6h32v22H2z M34 14h12l8 9v5H34z" fill="none" stroke="#fff" strokeWidth={4} strokeLinejoin="round" /><circle cx={13} cy={32} r={5} fill="#fff" /><circle cx={44} cy={32} r={5} fill="#fff" /></svg>
          Envíos a todo el país
        </div>
        {/* grilla */}
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 34, padding: '34px 70px'}}>
          {PRODUCTOS.map((p, i) => {
            const e = tw(t, a + 0.3 + i * 0.1, a + 0.9 + i * 0.1);
            return (
              <div key={p.n} style={{background: '#fff', borderRadius: 34, overflow: 'hidden', boxShadow: '0 14px 34px rgba(43,26,31,0.08)', opacity: e, transform: `translateY(${(1 - e) * 60}px)`}}>
                <div style={{height: 440, background: `${p.c}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'}}>
                  <svg width={330} height={330} viewBox="-90 -130 180 180"><Taza c={p.c} x={0} y={20} s={1.7} kind={p.k} /></svg>
                  <div style={{position: 'absolute', left: 20, top: 20, padding: '8px 18px', borderRadius: 30, background: p.s <= 3 ? '#E5484D' : '#3DBE7A', color: '#fff',
                    fontSize: 26, fontWeight: 800, transform: `scale(${st(i)})`, transformOrigin: 'left center'}}>
                    {p.s <= 3 ? `¡Últimas ${p.s}!` : `Quedan ${p.s}`}
                  </div>
                </div>
                <div style={{padding: '22px 26px 26px'}}>
                  <div style={{fontSize: 36, fontWeight: 700}}>{p.n}</div>
                  <div style={{position: 'relative', height: 50, marginTop: 6}}>
                    <div style={{position: 'absolute', top: 10, width: 170, height: 30, borderRadius: 15, background: '#EEE6DA', opacity: 1 - pr(i)}} />
                    <div style={{position: 'absolute', fontSize: 40, fontWeight: 800, color: VIO, transform: `scale(${pr(i)})`, transformOrigin: 'left center'}}>{p.p}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {/* botón de compra */}
        <div style={{margin: '0 70px', height: 120, borderRadius: 60, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 42, fontWeight: 800, opacity: pay, transform: `scale(${press * (0.9 + pay * 0.1)})`, boxShadow: '0 20px 40px rgba(102,58,218,0.35)'}}>
          Comprar · tarjeta o transferencia
        </div>
      </div>
      {/* las preguntas vuelven y se contestan solas */}
      {PREGUNTAS.map(([q], i) => {
        const at = T.contesta + i * 0.22;
        const target = [T.precios, T.stock, T.envios, T.pagos][i];
        const inn = tw(t, at, at + 0.5, 0, 1, E.back);
        const out = tw(t, target - 0.1, target + 0.25, 0, 1, E.in);
        if (t < at || out >= 1) return null;
        return (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center',
            transform: `translate(${(i - 1.5) * 200 * (1 - out)}px, ${(i % 2 ? 70 : -40) - out * 300}px) scale(${inn * (1 - out * 0.6)})`, opacity: 1 - out}}>
            <div style={{padding: '20px 36px', borderRadius: 50, background: i % 2 ? '#EBDDFF' : '#fff', border: `4px solid ${INK}`, fontSize: 40, fontWeight: 700,
              transform: `rotate(${(i % 2 ? 3 : -3)}deg)`}}>{q}</div>
          </div>
        );
      })}
      {/* título */}
      <div style={{position: 'absolute', left: 70, right: 70, top: 1600, opacity: tw(t, T.contesta, T.contesta + 0.4) * (1 - tw(t, T.precios - 0.4, T.precios))}}>
        <div style={{fontSize: 84, fontWeight: 800, letterSpacing: -3, lineHeight: 1}}>El catálogo</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 110, color: VIO, lineHeight: 1}}>contesta solo.</div>
      </div>
      {/* pago aprobado + ventas */}
      {ok > 0 && (
        <div style={{position: 'absolute', left: 50, right: 50, top: 60, transform: `translateY(${(1 - ok) * -200}px)`, opacity: ok}}>
          {[0, 1, 2].map((k) => {
            const e = tw(t, T.pagos + 0.25 + k * 0.22, T.pagos + 0.6 + k * 0.22, 0, 1, E.back);
            const txt = [['Nueva venta', 'Taza Luna × 2', '$ 29.800'], ['Nueva venta', 'Bowl Arcilla', '$ 18.200'], ['Nueva venta', 'Jarrón Bruma', '$ 21.500']][k];
            return (
              <div key={k} style={{display: 'flex', alignItems: 'center', gap: 22, background: '#fff', borderRadius: 30, padding: '20px 28px', marginBottom: 16,
                boxShadow: '0 14px 30px rgba(43,26,31,0.12)', transform: `scale(${e})`, opacity: e}}>
                <div style={{width: 60, height: 60, borderRadius: 30, background: '#3DBE7A', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <svg width={30} height={30} viewBox="0 0 30 30"><path d="M6 15l6 6 12-12" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                <div style={{flex: 1}}>
                  <div style={{fontSize: 30, fontWeight: 800}}>{txt[0]}</div>
                  <div style={{fontSize: 28, opacity: 0.6}}>{txt[1]}</div>
                </div>
                <div style={{fontSize: 36, fontWeight: 800, color: '#2E9E62'}}>{txt[2]}</div>
              </div>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- texto ----------
const Rise: React.FC<{t: number; a: number; b?: number; words: string[]; style: React.CSSProperties; stagger?: number; align?: 'left' | 'center'}> = ({
  t, a, b = 99, words, style, stagger = 0.07, align = 'left',
}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: Number(style.fontSize ?? 96) * 0.26}}>
    {words.map((w, i) => (
      <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: '0.14em', marginBottom: '-0.14em'}}>
        <span style={{display: 'inline-block', ...style,
          transform: `translateY(${tw(t, a + i * stagger, a + i * stagger + 0.55, 135, 0) + tw(t, b + i * 0.03, b + i * 0.03 + 0.3, 0, -120, E.in)}%)`}}>{w}</span>
      </span>
    ))}
  </div>
);
const Hd = (s: number): React.CSSProperties => ({fontFamily: SANS, fontWeight: 800, fontSize: s, letterSpacing: -s * 0.04, color: INK, lineHeight: 1});
const It = (s: number): React.CSSProperties => ({fontFamily: SERIF, fontStyle: 'italic', fontSize: s, color: VIO, lineHeight: 1.02});
const LA = 'M5 31V19l13-13h14L19 19v10';
const LB = 'M43 17v12L30 42H16l13-13V19';

// ---------- composición ----------
export const TallerAna: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const enTienda = t >= T.tienda && t < T.vuelve;
  const final = t >= T.vuelve;

  // vasija
  let vh = tw(t, 0.15, 1.9, 0.15, 1, E.io);
  let vc = tw(t, 4.5, 8.4, 0, 0.55, Easing.linear) + tw(t, 8.6, 9.0, 0, 0.45, E.back);
  let vw = tw(t, 2.15, 2.4) * (1 - tw(t, 3.3, 3.8)) * 0.6 + tw(t, 4.4, 5.5) * 0.5;
  if (final) {
    vh = tw(t, T.vuelve, T.vuelve + 2.2, 0.35, 1, E.io);
    vc = 0;
    vw = 0;
  }
  const p = withLife(poseAt(t), t);
  const holding = t > 4.62 && !final;
  const telBuzz = (at: number) => (t > at && t < at + 0.45 ? 1 - (t - at) / 0.45 : 0);
  const buzz = Math.max(telBuzz(T.buzz), telBuzz(T.q1), telBuzz(T.q2), telBuzz(T.q3), telBuzz(T.q4));
  const badge = t < T.buzz ? 0 : t < T.q1 ? 1 : t < T.q2 ? 2 : t < T.q3 ? 3 : t < T.q4 ? 4 : t < T.alud ? 5 : Math.min(140, 5 + Math.floor((t - T.alud) * 90));

  // zoom al teléfono
  const z = final ? 0 : tw(t, T.zoom, T.tienda, 0, 1, E.in);
  const PX = 700;
  const PY = 330;
  const zs = 1 + z * 13;
  const fade = final ? 0 : tw(t, T.tienda - 0.18, T.tienda);
  // vuelta: pequeño zoom out
  const back = final ? tw(t, T.vuelve, T.vuelve + 0.7, 1.12, 1) : 1;
  const card = tw(t, T.card, T.card + 0.55, 0, 1, E.io);

  const telefono = <Telefono w={70} buzz={buzz} badge={final ? 0 : badge} screen={final ? 'venta' : 'chat'} />;

  return (
    <AbsoluteFill style={{background: '#EFE1CC'}}>
      {!enTienda && (
        <AbsoluteFill style={{transform: `scale(${back})`, transformOrigin: '540px 1100px'}}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', transformOrigin: `${PX}px ${PY}px`,
            transform: `translate(${(540 - PX) * z}px, ${(960 - PY) * z}px) scale(${zs})`}}>
            <Taller t={t} />
            {/* teléfono en la banqueta */}
            {!holding && (
              <g transform="translate(885 1150) rotate(-8)">
                {telefono}
              </g>
            )}
            <g transform={`translate(${AX} ${AY}) scale(${AS})`}>
              <Ana p={p} holdR={holding ? <g transform="translate(0 -52)">{telefono}</g> : undefined}
                front={<g><Torno /><Vasija h={vh} c={vc} w={vw} t={t} /><Torno front /></g>} />
            </g>
            {/* preguntas */}
            {!final && PREGUNTAS.map(([q, at, x, y, rot], i) => {
              const e = tw(t, at - 0.05, at + 0.3, 0, 1, E.back);
              return t > at - 0.05 ? <Burbuja key={i} text={q} x={x} y={y + (1 - e) * 60} s={e * (i === 3 ? 1.35 : 1.15)} rot={rot} tone={i % 2} /> : null;
            })}
            {!final && t > T.alud - 0.1 && <Alud t={t} />}
            {/* ventas (final) */}
            {final && [0, 1, 2].map((k) => {
              const at = T.vuelve + 0.6 + k * 0.95;
              const e = tw(t, at, at + 0.4, 0, 1, E.back);
              const up = tw(t, at + 0.4, at + 2.6, 0, 1, E.io);
              return t > at ? (
                <g key={k} transform={`translate(${885} ${1060 - up * 130}) scale(${e})`} opacity={1 - up}>
                  <rect x={-130} y={-36} width={260} height={72} rx={36} fill="#fff" stroke={INK} strokeWidth={4} />
                  <circle cx={-92} cy={0} r={20} fill="#3DBE7A" />
                  <text x={-58} y={12} fontFamily={SANS} fontWeight={800} fontSize={32} fill="#2E9E62">+ $ {['29.800', '18.200', '21.500'][k]}</text>
                </g>
              ) : null;
            })}
          </svg>
          {(t < 4.1 || final) && (
            <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(239,225,204,0.9) 0%, rgba(239,225,204,0.8) 15%, rgba(239,225,204,0) 25%)',
              opacity: final ? tw(t, T.tuyo - 0.2, T.tuyo + 0.3) : 1 - tw(t, 3.9, 4.2)}} />
          )}
          {/* textos del principio */}
          {t < 4.1 && (
            <div style={{position: 'absolute', left: 80, right: 80, top: 230}}>
              <Rise t={t} a={0.3} b={3.95} words={['Ana', 'hace', 'tazas.']} style={Hd(104)} />
              <div style={{height: 10}} />
              <Rise t={t} a={T.bueno} b={4.0} words={['Bueno...', 'eso', 'intenta.']} style={It(96)} />
            </div>
          )}
          {final && t < T.card + 0.6 && (
            <div style={{position: 'absolute', left: 80, right: 80, top: 210}}>
              <Rise t={t} a={T.tuyo} b={T.card - 0.1} words={['Vos', 'hacé', 'lo', 'tuyo.']} style={Hd(104)} />
              <div style={{height: 10}} />
              <Rise t={t} a={T.vende} b={T.card} words={['Tu', 'tienda', 'vende.']} style={It(128)} />
            </div>
          )}
          {fade > 0 && <AbsoluteFill style={{background: '#FBF6EE', opacity: fade}} />}
        </AbsoluteFill>
      )}
      {enTienda && <Tienda t={t} />}
      {final && t < T.vuelve + 0.25 && <AbsoluteFill style={{background: '#FBF6EE', opacity: 1 - tw(t, T.vuelve, T.vuelve + 0.25)}} />}
      {/* grano */}
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'multiply',
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 8}'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")`}} />
      {card > 0 && (
        <AbsoluteFill style={{background: '#F4F0FC', clipPath: `circle(${card * 130}% at 82% 62%)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <svg viewBox="0 0 48 48" width={170} height={170} style={{overflow: 'visible', transform: `rotate(${tw(t, T.card + 0.2, T.card + 1.2, -14, 0, E.back)}deg)`}}>
              <g fill="none" strokeWidth={8} strokeLinejoin="round">
                <path d={LA} stroke="#663ADA" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, T.card + 0.2, T.card + 0.8, 0, 1, E.io)} />
                <path d={LB} stroke="#382078" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, T.card + 0.35, T.card + 0.95, 0, 1, E.io)} />
              </g>
            </svg>
            <div style={{marginTop: 26}}><Rise t={t} a={T.card + 0.4} align="center" words={['Ítera']} style={{...Hd(140), color: '#1A1426'}} /></div>
            <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 42, color: '#1A1426', marginTop: 22, opacity: tw(t, T.card + 0.7, T.card + 1.0)}}>Tiendas online para emprendedores</div>
            <div style={{marginTop: 50, padding: '24px 48px', borderRadius: 60, background: VIO, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 38,
              boxShadow: '0 18px 40px rgba(102,58,218,0.3)', opacity: tw(t, T.card + 0.35, T.card + 0.6), transform: `scale(${tw(t, T.card + 0.35, T.card + 0.85, 0.85, 1, E.back)})`}}>
              Escribinos por DM · @iteraconsultora
            </div>
          </div>
        </AbsoluteFill>
      )}
      {withAudio && <Audio src={staticFile('estudio/ana/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/ana/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
