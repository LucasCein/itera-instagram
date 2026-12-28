// Afiche litográfico en movimiento: planos grandes de color y sombra de esponja (grano), figuras de perfil con abrigo.
import React, {useId} from 'react';
import {staticFile} from 'remotion';

export const K = {
  crema: '#F3E3C3', cielo: '#A9BDB8', niebla: '#CFD2BF', rojo: '#C9321F', rojoS: '#7E1620', rojoL: '#EE6A45', noche: '#18233F', azul: '#2F4A73', azulL: '#6F93AE',
  mostaza: '#E3A12F', mostazaS: '#A8621C', verde: '#2E6257', verdeL: '#6FA08C', piel: '#EDB48A', pielS: '#C27A55', pielO: '#8D5638', negro: '#121629', ambar: '#FFB52E', vereda: '#8E9188',
};
export type P = [number, number];
const nid = (s: string) => 'g' + s.replace(/[^a-zA-Z0-9]/g, '');

/** Plano de color con sombra de esponja. `s` y `l`: [ángulo, intensidad, alcance]. La caja `b` = [x, y, ancho, alto] ubica el grano. */
export const F: React.FC<{d: string; c: string; b: [number, number, number, number]; s?: [number, number, number?]; l?: [number, number, number?]; children?: React.ReactNode}> = ({d, c, b, s, l, children}) => {
  const id = nid(useId());
  const [x, y, w, h] = b, R = Math.hypot(w, h);
  const capa = (g: [number, number, number?], src: string) => (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) rotate(${g[0]})`} opacity={g[1]}>
      <image href={staticFile(`estudio/parada/${src}`)} x={-R / 2} y={-R / 2} width={R * (g[2] ?? 1)} height={R} preserveAspectRatio="none" />
    </g>
  );
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={c} />
      <g clipPath={`url(#${id})`}>{children}{s && capa(s, 'sombra.png')}{l && capa(l, 'luz.png')}</g>
    </g>
  );
};
export const R = (x: number, y: number, w: number, h: number, r = 0) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y}Z`;
export const O = (x: number, y: number, a: number, b = a) => `M${x - a} ${y} a${a} ${b} 0 1 0 ${2 * a} 0 a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const Linea: React.FC<{d: string; c: string; w: number}> = ({d, c, w}) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

// ------------------------------------------------------------------ el colectivo de dos pisos (mira a la derecha; origen: abajo a la izquierda)
export const Bus: React.FC<{rueda: number; t: number; roto?: boolean; linea?: string}> = ({rueda, t, roto, linea = '29'}) => {
  const L = 1560, A = 880;
  const cabezas = [[200, 0], [470, 1], [760, 2], [1010, 0], [1290, 3]];
  const Rueda = ({x}: {x: number}) => (
    <g transform={`translate(${x} -18)`}>
      <path d={O(0, 0, 128)} fill={K.negro} /><F d={O(0, 0, 112)} c="#2A2D3E" b={[-112, -112, 224, 224]} l={[-140, .4]} />
      <g transform={`rotate(${rueda})`}><F d={O(0, 0, 66)} c={K.rojo} b={[-66, -66, 132, 132]} s={[20, .8]} />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={40 * Math.cos(a / 57.3)} cy={40 * Math.sin(a / 57.3)} r={8} fill={K.crema} />)}<circle r={18} fill={K.crema} /></g>
    </g>
  );
  const Vent = ({x, y, w, h, q}: {x: number; y: number; w: number; h: number; q?: number}) => (
    <g>
      <path d={R(x - 9, y - 9, w + 18, h + 18, 22)} fill={K.crema} />
      <F d={R(x, y, w, h, 16)} c="#F6CF7A" b={[x, y, w, h]} s={[90, .35]}>
        <path d={`M${x} ${y + h} V${y + h - 34} H${x + w} V${y + h}Z`} fill={K.verde} />
        {q !== undefined && <g transform={`translate(${x + w / 2} ${y + h - 8 + Math.sin(t * 7 + x) * 3})`}>
          <path d="M-62 10 Q-60 -48 0 -52 Q60 -48 62 10Z" fill={[K.azul, K.noche, K.mostaza, K.verde][q]} /><path d="M-16 -46 V-80 H18 V-46Z" fill={K.pielS} />
          <path d="M-30 -118 Q-34 -66 2 -64 Q34 -68 36 -96 L48 -92 L38 -108 Q38 -140 4 -142 Q-26 -142 -30 -118Z" fill={[K.piel, K.pielO, K.piel, K.pielS][q]} />
          <path d={q % 2 ? 'M-40 -112 Q-46 -160 4 -160 Q44 -158 44 -126 L62 -118 L-36 -116Z' : 'M-46 -76 Q-54 -156 6 -158 Q42 -154 40 -124 Q4 -136 -10 -104 Q-14 -78 -46 -76Z'} fill={[K.rojoS, K.negro, '#6B2F22', K.noche][q]} />
        </g>}
        <path d={`M${x + w * .55} ${y} L${x + w * .8} ${y} L${x + w * .45} ${y + h} L${x + w * .2} ${y + h}Z`} fill="#FFF6DC" opacity={.28} />
      </F>
    </g>
  );
  return (
    <g>
      <ellipse cx={L / 2} cy={112} rx={L * .54} ry={26} fill={K.negro} opacity={.45} />
      <F d={`M34 -18 V-${A - 70} Q36 -${A} 110 -${A} H${L - 130} Q${L - 40} -${A} ${L - 24} -${A - 110} L${L} -400 V-18 Z`} c={K.rojo} b={[0, -A, L, A]} s={[-90, .75, .8]} l={[115, .5, .5]}>
        <rect x={0} y={-476} width={L} height={64} fill={K.crema} /><rect x={0} y={-406} width={L} height={9} fill={K.mostaza} /><rect x={0} y={-485} width={L} height={6} fill={K.mostaza} />
        <rect x={0} y={-A + 4} width={L} height={36} fill="#E9D8B6" />
        <rect x={0} y={-120} width={L} height={8} fill={K.mostaza} />
      </F>
      {[0, 1, 2, 3, 4].map((i) => <Vent key={i} x={96 + i * 268} y={-A + 92} w={228} h={236} q={cabezas[i][1]} />)}
      {[0, 1, 2, 3].map((i) => <Vent key={'b' + i} x={96 + i * 268} y={-376} w={228} h={206} q={i === 1 ? 1 : i === 3 ? 2 : undefined} />)}
      <F d={`M1190 -376 H1420 L1448 -176 H1190Z`} c="#BFD6D2" b={[1190, -376, 260, 200]} s={[60, .5]}>
        <g transform="translate(1320 -178)"><path d="M-70 10 Q-66 -62 0 -66 Q58 -60 66 10Z" fill={K.noche} /><path d="M-14 -60 V-92 H18 V-60Z" fill={K.pielS} /><path d="M-32 -128 Q-34 -80 4 -78 Q36 -82 36 -106 L50 -102 L38 -118 L36 -140 H-30Z" fill={K.piel} /><path d="M-42 -130 Q-44 -166 6 -166 Q44 -164 44 -138 L66 -128 L-40 -126Z" fill={K.noche} /></g>
      </F>
      <path d={R(1196, -470, 250, 52, 8)} fill={K.negro} /><text x={1321} y={-430} textAnchor="middle" fontFamily="DM Sans" fontWeight={800} fontSize={42} fill="#FFF3D0" letterSpacing={2}>{linea} CENTRO</text>
      <path d={R(330, -474, 620, 60, 4)} fill="#F8ECD0" /><text x={640} y={-430} textAnchor="middle" fontFamily="Anton" fontSize={44} fill={K.rojoS} letterSpacing={7}>TÉ · GALLETITAS · PARAGUAS</text>
      <circle cx={L - 34} cy={-150} r={38} fill={K.crema} /><circle cx={L - 28} cy={-150} r={27} fill="#FFE7A2" /><rect x={L - 80} y={-66} width={110} height={34} rx={12} fill={K.crema} />
      <Rueda x={330} /><Rueda x={1240} />
      {roto && <g transform={`translate(${L - 60} -210)`}>{Array.from({length: 9}, (_, i) => {const k = (t * .55 + i / 9) % 1; return <circle key={i} cx={40 + k * 120 + Math.sin(i * 5 + k * 5) * 36} cy={-k * 520} r={30 + k * 100} fill={i % 2 ? '#EFE8D4' : '#C9CCBF'} opacity={(1 - k) * .92} />;})}</g>}
    </g>
  );
};

// ------------------------------------------------------------------ los que esperan (miran a la izquierda; origen: los pies)
export type Animo = {gira?: number; aire?: number; pie?: number; tela?: number; luz?: number; feliz?: number; barba?: number};
export const Persona: React.FC<{q: 0 | 1 | 2 | 3; t: number; a?: Animo}> = ({q, t, a = {}}) => {
  const {gira = 0, pie = 0, tela = 0, luz = 0, feliz = 0, barba = 0} = a;
  const res = Math.sin(t * 2.1 + q * 1.7) * 3;
  const S = [{h: 1, c: K.noche, l: K.azul, pi: K.piel, ps: K.pielS}, {h: .93, c: K.mostaza, l: '#F2C469', pi: K.pielO, ps: '#5E3426'}, {h: 1.09, c: K.verde, l: K.verdeL, pi: K.piel, ps: K.pielS}, {h: .62, c: K.rojo, l: K.rojoL, pi: K.piel, ps: K.pielS}][q];
  const nino = q === 3;
  const golpe = Math.max(0, Math.sin(t * 9)) * pie * 20;
  return (
    <g transform={`scale(${S.h})`}>
      <ellipse cx={14} cy={4} rx={150} ry={17} fill={K.negro} opacity={.42} />
      {/* piernas y zapatos */}
      {q === 1 ? <><Linea d="M-26 -190 L-30 -26 M34 -190 L32 -26" c={K.pielO} w={30} /></> : <><F d={`M-66 -230 L-62 -20 H-6 L4 -230Z M8 -230 L12 -20 H68 L70 -230Z`} c={nino ? '#51607A' : '#2A2F48'} b={[-70, -230, 144, 212]} s={[180, .7]} /></>}
      <g transform={`rotate(${golpe} 0 -6)`}><F d="M-104 0 Q-106 -30 -62 -36 L-4 -44 V0Z" c={q === 1 ? K.rojoS : '#241B24'} b={[-104, -44, 100, 44]} l={[90, .5, .6]} /></g>
      <F d="M-30 0 Q-32 -30 10 -36 L72 -44 V0Z" c={q === 1 ? K.rojoS : '#1A141C'} b={[-30, -44, 104, 44]} l={[90, .4, .5]} />
      {/* cuerpo */}
      <g transform={`translate(0 ${res * .6})`}>
        {nino && <g><F d={R(38, -432, 92, 170, 18)} c={K.mostazaS} b={[38, -432, 92, 170]} s={[180, .7]} /><path d={R(52, -372, 66, 70, 10)} fill={K.mostaza} /></g>}
        {q === 1
          ? <F d="M-58 -536 Q0 -566 62 -534 Q88 -470 92 -390 Q132 -250 150 -150 Q10 -112 -128 -150 Q-104 -270 -76 -390 Q-78 -480 -58 -536Z" c={S.c} b={[-128, -566, 280, 450]} s={[180, .95]} l={[0, .5, .55]} />
          : <F d="M-66 -546 Q0 -580 78 -542 Q104 -460 106 -350 L126 -130 Q10 -100 -104 -130 L-86 -350 Q-90 -470 -66 -546Z" c={S.c} b={[-104, -580, 232, 480]} s={[180, .95]} l={[0, .45, .5]} />}
        <Linea d="M-30 -520 Q-44 -330 -48 -150" c={S.l} w={5} />{[-440, -380, -320, -260].map((y) => <circle key={y} cx={-62 + (y + 440) * -.02} cy={y} r={8} fill={q === 1 ? K.rojoS : K.crema} />)}
        {q !== 3 && <F d={`M-92 -368 Q8 -346 108 -372 L110 -338 Q8 -314 -90 -336Z`} c={q === 1 ? K.rojoS : K.negro} b={[-92, -372, 204, 60]} />}
        {/* brazo */}
        {q === 0 && <><g transform="translate(-116 -300)"><Linea d="M0 -10 V292" c={K.negro} w={11} /><path d="M-24 28 L0 250 L26 28 Q0 6 -24 28Z" fill={K.rojoS} /><Linea d="M0 -8 Q-2 -48 28 -44" c={K.mostaza} w={13} /></g></>}
        {q === 1 && <g transform={`translate(110 -250) rotate(${Math.sin(t * 2) * 4})`}><Linea d="M-34 0 Q-10 -96 28 0" c={K.rojoS} w={11} /><F d={R(-62, 0, 128, 104, 20)} c={K.rojo} b={[-62, 0, 128, 104]} s={[180, .8]} /><rect x={-10} y={-6} width={24} height={26} rx={6} fill={K.mostaza} /></g>}
        {q === 2
          ? <g transform={`rotate(${tela * 3} 40 -480)`}><F d="M44 -508 Q96 -480 60 -390 Q-20 -350 -120 -388 L-132 -430 Q-40 -424 0 -470Z" c={S.c} b={[-132, -508, 220, 160]} s={[150, .8]} /><F d="M-118 -432 Q-150 -440 -156 -414 Q-156 -388 -120 -386Z" c={S.pi} b={[-156, -440, 40, 56]} /><F d={R(-172, -424, 46, 46, 10)} c={K.mostaza} b={[-172, -424, 46, 46]} /></g>
          : <F d={q === 0 ? 'M28 -520 Q94 -500 86 -420 Q70 -330 -96 -302 L-114 -340 Q-14 -372 -4 -440Z' : q === 1 ? 'M28 -520 Q104 -500 122 -400 L134 -266 L88 -260 Q74 -380 6 -440Z' : 'M20 -520 Q78 -500 70 -430 L58 -290 L14 -292 L-2 -440Z'} c={S.c} b={[-114, -520, 250, 262]} s={[160, .85]} />}
        {q === 0 && <F d={O(-112, -320, 26)} c={S.pi} b={[-138, -346, 52, 52]} s={[180, .5]} />}{q === 1 && <F d={O(111, -250, 24)} c={S.pi} b={[88, -276, 48, 52]} />}{q === 3 && <F d={O(36, -282, 24)} c={S.pi} b={[10, -306, 52, 50]} />}
        <F d={q === 1 ? 'M-60 -540 Q0 -500 66 -540 L58 -588 H-46Z' : 'M-58 -548 Q6 -512 72 -546 L48 -592 H-34Z'} c={[K.rojo, K.verde, K.mostaza, K.crema][q]} b={[-60, -592, 130, 90]} s={[180, .8]} />
        {/* cabeza */}
        <g transform={`translate(4 -580) rotate(${gira * -9 + res * .4}) scale(${nino ? 1.28 : 1.04})`}>
          <F d="M-24 10 V-40 H38 V10Z" c={S.ps} b={[-24, -40, 62, 50]} />
          <F d="M52 -96 Q58 -32 12 -18 Q-28 -6 -52 -20 Q-64 -28 -58 -46 L-66 -54 L-60 -64 L-94 -76 Q-98 -88 -84 -98 L-66 -122 Q-66 -176 -8 -182 Q52 -178 52 -96Z" c={S.pi} b={[-98, -182, 156, 176]} s={[180, .55, .8]} l={[0, luz * .9 + .15, .5]} />
          <F d={O(24, -88, 15, 22)} c={S.ps} b={[9, -110, 30, 44]} /><circle cx={-36} cy={-60} r={17} fill={K.rojoL} opacity={.4} />
          <path d={feliz > .5 ? 'M-66 -106 Q-52 -122 -40 -106' : 'M-68 -108 H-42'} stroke={K.negro} strokeWidth={8} fill="none" strokeLinecap="round" />
          {feliz < .5 && <ellipse cx={-58} cy={-100} rx={6} ry={9 * (Math.sin(t * 1.3 + q * 2) > .985 ? .1 : 1)} fill={K.negro} />}
          <path d={`M-78 ${-124 + feliz * -8} L-40 ${-130 + gira * 6 - feliz * 6}`} stroke={q === 1 ? '#2A130F' : '#5B2F24'} strokeWidth={9} strokeLinecap="round" />
          <path d={feliz > .3 ? 'M-66 -48 Q-46 -26 -28 -46' : 'M-62 -40 Q-50 -48 -34 -38'} stroke="#6B1F22" strokeWidth={8} fill="none" strokeLinecap="round" />
          {q === 0 && <F d="M-88 -66 Q-60 -82 -30 -58 Q-46 -46 -62 -56 Q-80 -44 -96 -56Z" c="#6B3A28" b={[-96, -82, 66, 38]} s={[180, .5]} />}
          {barba > 0 && q !== 1 && !nino && <F d={`M-58 -50 Q-30 -30 40 -70 Q58 -20 ${30 - barba * 8} ${20 + barba * 170} Q-20 ${70 + barba * 200} -46 ${10 + barba * 130} Q-74 -10 -58 -50Z`} c={q === 0 ? '#7C4630' : '#D8D2C2'} b={[-74, -70, 132, 330]} s={[180, .7]} />}
          {q === 0 && <><F d="M-74 -140 Q-74 -246 0 -246 Q76 -244 72 -138Z" c={K.negro} b={[-74, -246, 150, 108]} l={[0, .5, .5]} /><path d="M-76 -160 Q0 -140 74 -160 V-138 Q0 -118 -76 -138Z" fill={K.rojo} /><F d="M-112 -134 Q0 -98 108 -134 Q104 -150 78 -148 Q0 -124 -78 -148 Q-110 -152 -112 -134Z" c={K.negro} b={[-112, -152, 220, 54]} l={[90, .3, .5]} /></>}
          {q === 1 && <><F d="M-46 -150 Q-60 -196 6 -200 Q88 -190 84 -96 Q80 -30 44 -18 Q20 -30 34 -78 Q30 -130 -46 -150Z" c="#2A130F" b={[-60, -200, 148, 186]} l={[0, .3, .5]} /><g transform={`rotate(${tela * 3})`}><F d="M-72 -160 Q-70 -240 24 -236 Q104 -224 96 -164 Q20 -190 -72 -160Z" c={K.rojo} b={[-72, -240, 176, 84]} s={[180, .8]} /><path d="M16 -236 l6 -18" stroke={K.rojoS} strokeWidth={10} strokeLinecap="round" /></g></>}
          {q === 2 && <><F d="M-56 -132 Q-40 -150 40 -150 Q66 -130 56 -86 L40 -96 Q34 -128 -56 -132Z" c="#D8D2C2" b={[-56, -150, 122, 64]} s={[180, .5]} /><F d="M-108 -140 Q-90 -158 -66 -160 Q-58 -210 14 -210 Q82 -204 70 -140 Q0 -156 -108 -140Z" c="#8A6A4A" b={[-108, -210, 190, 72]} s={[180, .9]} /></>}
          {nino && <><F d="M-60 -130 Q-30 -150 44 -148 Q66 -120 54 -76 L36 -92 Q20 -130 -60 -130Z" c="#8E4A22" b={[-60, -150, 122, 74]} s={[180, .5]} /><F d="M-104 -138 Q-84 -152 -66 -152 Q-62 -200 2 -204 Q70 -200 64 -140 Q0 -152 -104 -138Z" c={K.azul} b={[-104, -204, 172, 66]} s={[180, .9]} /><circle cx={2} cy={-206} r={9} fill={K.mostaza} /></>}
        </g>
      </g>
    </g>
  );
};

export const Perro: React.FC<{t: number; sienta?: number}> = ({t, sienta = 0}) => (
  <g>
    <ellipse cx={0} cy={2} rx={150} ry={12} fill={K.negro} opacity={.4} />
    <g transform={`rotate(${sienta * 16} 80 -30)`}>
      {[-84, -58, 62, 88].map((x, i) => <path key={x} d={R(x - 11, -46, 22, 46, 8)} fill={i % 2 ? '#4A2218' : '#6B3322'} />)}
      <g transform={`translate(118 -92) rotate(${Math.sin(t * 12) * 16 - 24})`}><path d="M0 0 Q44 -10 60 -50" stroke="#6B3322" strokeWidth={15} fill="none" strokeLinecap="round" /></g>
      <F d="M-112 -108 Q0 -128 116 -108 Q136 -70 112 -38 Q0 -22 -104 -38 Q-130 -74 -112 -108Z" c="#8A4528" b={[-130, -128, 266, 106]} s={[90, .8]} />
      <F d="M-70 -118 Q0 -128 84 -116 Q92 -70 84 -44 Q0 -34 -66 -46 Q-80 -80 -70 -118Z" c={K.mostaza} b={[-80, -128, 172, 94]} s={[90, .6]}><path d="M-80 -92 H100 M-80 -66 H100" stroke={K.rojo} strokeWidth={8} /></F>
      <g transform={`translate(-116 -108) rotate(${-10 + Math.sin(t * 1.6) * 6})`}><F d="M34 6 Q30 -56 -22 -60 Q-50 -58 -62 -36 L-112 -20 Q-122 -4 -104 4 L-50 14 Q-10 34 34 6Z" c="#8A4528" b={[-122, -60, 156, 94]} s={[90, .6]} /><circle cx={-112} cy={-14} r={10} fill={K.negro} /><circle cx={-42} cy={-34} r={7} fill={K.negro} /><F d="M-14 -56 Q30 -58 34 -10 Q32 34 6 30 Q-14 6 -14 -56Z" c="#4A2218" b={[-14, -58, 50, 92]} /></g>
    </g>
  </g>
);

// ------------------------------------------------------------------ el cartel de puntos de luz
const TIPOS: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], B: ['11110', '10001', '11110', '10001', '10001', '10001', '11110'], C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'], D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '11110', '10000', '10000', '10000', '11111'], F: ['11111', '10000', '11110', '10000', '10000', '10000', '10000'], G: ['01111', '10000', '10000', '10011', '10001', '10001', '01111'], H: ['10001', '10001', '11111', '10001', '10001', '10001', '10001'], I: ['111', '010', '010', '010', '010', '010', '111'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'], M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'], N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'], O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], P: ['11110', '10001', '11110', '10000', '10000', '10000', '10000'],
  R: ['11110', '10001', '11110', '10100', '10010', '10001', '10001'], S: ['01111', '10000', '01110', '00001', '00001', '00001', '11110'], T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'], U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'], V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'], 1: ['010', '110', '010', '010', '010', '010', '111'], 2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'], 3: ['11110', '00001', '01110', '00001', '00001', '00001', '11110'], 4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'], 9: ['01110', '10001', '10001', '01111', '00001', '00001', '01110'], ' ': ['00', '00', '00', '00', '00', '00', '00'], ':': ['0', '1', '0', '0', '0', '1', '0'], '#': ['01010', '11111', '01010', '01010', '01010', '11111', '01010'],
};
/** Renglones de texto en puntos. `hasta` = columnas ya encendidas (barrido al escribirse). */
export const Puntos: React.FC<{lineas: string[]; cols: number; paso: number; hasta?: number}> = ({lineas, cols, paso, hasta = 999}) => (
  <g>
    {lineas.map((l, k) => {
      const m: P[] = [];
      let x = 0;
      for (const ch of l) {const g = TIPOS[ch] ?? TIPOS[' ']; g.forEach((f, j) => [...f].forEach((v, i) => v === '1' && x + i < cols && m.push([x + i, j]))); x += g[0].length + 1;}
      const enc = new Set(m.map(([i, j]) => i + '_' + j));
      return <g key={k} transform={`translate(0 ${k * paso * 9.4})`}>
        <path d={Array.from({length: cols * 7}, (_, n) => [n % cols, Math.floor(n / cols)] as P).filter(([i, j]) => !enc.has(i + '_' + j)).map(([i, j]) => `M${i * paso} ${j * paso}h.1`).join('')} stroke="#3A2A1C" strokeWidth={paso * .62} strokeLinecap="round" />
        <path d={m.filter(([i]) => i <= hasta).map(([i, j]) => `M${i * paso} ${j * paso}h.1`).join('')} stroke={K.ambar} strokeWidth={paso * .84} strokeLinecap="round" />
      </g>;
    })}
  </g>
);
export const anchoTexto = (l: string) => [...l].reduce((s, c) => s + (TIPOS[c] ?? TIPOS[' '])[0].length + 1, -1);
