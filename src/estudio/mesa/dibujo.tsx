// Materiales de la ilustración de «Mesa cuatro»: formas con volumen (luz de la ventana, arriba a la izquierda), miembros
// articulados y borde de pincel. Todo se dibuja acá; nada de stock.
import React, {useId} from 'react';

export const C = {
  tinta: '#2A1620', crema: '#FFF1D2', mostaza: '#EFB23C', rojo: '#C8402F', rojoS: '#7F1F28', verde: '#23614F', verdeS: '#123A36', verdeL: '#4D9A78',
  pared: '#EBC183', paredS: '#B97C4E', madera: '#8E4B2B', maderaS: '#4E2420', maderaL: '#CC7F43', piel: '#E8A273', pielS: '#B4603F', pielL: '#FFD0A0',
  violeta: '#6238D0', violetaS: '#35207C', violetaL: '#9C7BFF', vidrio: '#BFE0D6', acero: '#C9CDD0', aceroS: '#5E6673', luz: '#FFE2A0',
};
type P = [number, number];
const nid = (s: string) => 'v' + s.replace(/[^a-zA-Z0-9]/g, '');

/** Forma con volumen: base en sombra, cuerpo iluminado corrido hacia la luz y filo claro. */
export const Vol: React.FC<{d: string; c: string; s: string; l?: string; dx?: number; dy?: number; b?: number; rim?: number; children?: React.ReactNode}> = ({d, c, s, l, dx = -16, dy = -12, b = 7, rim = 7, children}) => {
  const id = nid(useId());
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={s} />
        <path d={d} fill={c} transform={`translate(${dx} ${dy})`} style={{filter: `blur(${b}px)`}} />
        {children}
        {l && <path d={d} fill="none" stroke={l} strokeWidth={rim} transform={`translate(${-dx * 0.32} ${-dy * 0.32})`} opacity={0.75} style={{filter: 'blur(1.5px)'}} />}
      </g>
    </g>
  );
};
export const circ = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
export const rect = (x: number, y: number, w: number, h: number, r = 0) => `M${x + r} ${y} h${w - 2 * r} q${r} 0 ${r} ${r} v${h - 2 * r} q0 ${r} ${-r} ${r} h${-(w - 2 * r)} q${-r} 0 ${-r} ${-r} v${-(h - 2 * r)} q0 ${-r} ${r} ${-r}Z`;

export const Miembro: React.FC<{p: P[]; w: number; c: string; s: string; l?: string}> = ({p, w, c, s, l}) => {
  const d = p.length === 3 ? `M${p[0]} Q${2 * p[1][0] - (p[0][0] + p[2][0]) / 2} ${2 * p[1][1] - (p[0][1] + p[2][1]) / 2} ${p[2]}` : 'M' + p.join('L');
  const k = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, d};
  return <g><path {...k} stroke={s} strokeWidth={w} /><path {...k} stroke={c} strokeWidth={w * 0.72} transform={`translate(${-w * 0.12} ${-w * 0.1})`} />{l && <path {...k} stroke={l} strokeWidth={w * 0.12} opacity={0.7} transform={`translate(${-w * 0.33} ${-w * 0.22})`} />}</g>;
};
/** Codo o rodilla: dos huesos iguales de largo L; lado = hacia dónde dobla. */
export const codo = (a: P, b: P, L: number, lado: 1 | -1): P => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.min(Math.hypot(dx, dy), 2 * L - 1);
  const h = Math.sqrt(L * L - (d * d) / 4), q = Math.hypot(dx, dy) || 1;
  return [(a[0] + b[0]) / 2 + (lado * h * dy) / q, (a[1] + b[1]) / 2 - (lado * h * dx) / q];
};

export const Comanda: React.FC<{w?: number; tinta?: number; mojada?: number}> = ({w = 200, tinta = 1, mojada = 0}) => (
  <g transform={`scale(${w / 200})`}>
    <Vol d="M4 6 L52 0 L104 5 L150 1 L198 6 L200 262 L168 268 L140 262 L108 270 L74 263 L40 269 L2 262Z" c={mojada ? '#F3C98A' : '#FFFBEC'} s={mojada ? '#D79A55' : '#DCC9A6'} l="#FFFFFF" dx={-8} dy={-8}>
      {[92, 134, 176, 218].map((y) => <path key={y} d={`M14 ${y} H188`} stroke="#8FB4C4" strokeWidth={1.6} opacity={0.6} />)}
    </Vol>
    <g opacity={tinta} fontFamily="Caveat, cursive" fontWeight={700} fill="#23347F" style={{filter: tinta < 1 ? `blur(${(1 - tinta) * 7}px)` : undefined}}>
      <text x={100} y={66} fontSize={66} textAnchor="middle">Mesa 4</text>
      <text x={18} y={130} fontSize={49}>1 milanesa</text><text x={18} y={172} fontSize={45}>c/ puré</text>
      <text x={18} y={224} fontSize={47} fill={C.rojo}>¡SIN SAL!</text>
    </g>
  </g>
);

// ------------------------------------------------------------------ Nati
/** fase: ángulo del ciclo de carrera (2π = dos pasos). Origen: el piso, debajo de la cadera. Mira a la derecha. */
export const Nati: React.FC<{fase: number; salto?: number; papel?: boolean; grita?: number}> = ({fase, salto = 0, papel = true, grita = 0}) => {
  const bob = -Math.abs(Math.sin(fase)) * 22 - salto;
  const H: P = [0, -352 + bob];
  const pierna = (f: number, atras: boolean) => {
    const x = 178 * Math.cos(f), alza = Math.max(0, -Math.sin(f)) * (Math.cos(f) < 0 ? 185 : 120);
    const F: P = [H[0] + x + (salto > 30 ? (atras ? -70 : 60) : 0), Math.min(-26 - alza, -26 - salto * 1.12)];
    const K = codo(H, F, 176, 1);
    const g = Math.max(-10, Math.min(75, alza * 0.42)) + (Math.cos(f) > 0.6 ? -16 : 0);
    const [c, s, l] = atras ? ['#26335F', '#171C3C', undefined] : ['#3C5597', '#1F2A5C', '#7F9BDA'];
    return (
      <g>
        <Miembro p={[H, K, [F[0], F[1] - 22]]} w={74} c={c} s={s} l={l} />
        <g transform={`translate(${F[0]} ${F[1]}) rotate(${g})`}>
          <Vol d="M-42 -34 Q-46 18 -34 24 L82 24 Q92 2 58 -8 Q34 -16 26 -38Z" c={atras ? '#B8A78F' : '#FFF6E4'} s={atras ? '#6D5B57' : '#C1A58D'} dx={-8} dy={-8}><path d="M-46 14 H94 V30 H-46Z" fill={C.rojo} /></Vol>
        </g>
      </g>
    );
  };
  const bal = Math.sin(fase * 2) * 8;
  const HB: P = [0, -208];
  const mano: P = [206, -262 + Math.sin(fase * 2 + 1) * 16];
  const band: P = [-168, -318 + Math.sin(fase * 2) * 12];
  return (
    <g>
      <ellipse cx={10} cy={4} rx={190 - salto * 0.4} ry={24} fill="#2A0F14" opacity={0.42} style={{filter: 'blur(9px)'}} />
      {pierna(fase + Math.PI, true)}
      {pierna(fase, false)}
      <g transform={`translate(${H[0]} ${H[1]}) rotate(${13 + bal * 0.3})`}>
        {/* brazo de atrás con la bandeja */}
        <Miembro p={[[-8, HB[1]], codo([-8, HB[1]], band, 112, 1), band]} w={48} c={C.pielS} s="#8A412F" />
        <g transform={`translate(${band[0]} ${band[1] - 22}) rotate(${-13 + bal})`}>
          <g transform="translate(-52 -8)"><Vol d="M-26 0 L-30 -88 Q-30 -116 -12 -122 L-12 -140 H12 L12 -122 Q30 -116 30 -88 L26 0Z" c="#78C0AE" s="#2F6F6C" l="#E8FFF4" dx={-9} /><path d="M-15 -140 H15 V-160 H36 V-151 H22 V-140Z" fill={C.acero} /></g>
          <g transform={`translate(42 -8) rotate(${-bal * 1.6})`}><Vol d="M-24 0 L-30 -78 H30 L24 0Z" c="#FFC65A" s="#C06A28" l="#FFF3C4" dx={-8}><path d="M-32 -80 H32 V-60 H-32Z" fill="#FFF6E0" /></Vol></g>
          <Vol d={circ(0, 2, 132, 15)} c={C.acero} s={C.aceroS} l="#FFFFFF" dx={-10} dy={-6} b={3} />
        </g>
        {/* moño del delantal */}
        <g transform={`translate(-72 -34) rotate(${bal * 2})`}><path d="M0 0 C-62 -44 -86 -14 -66 8 C-50 22 -20 12 0 0 M0 0 C-56 20 -84 62 -60 74 C-40 78 -12 32 0 0" fill={C.violetaS} /><path d="M0 0 C-54 -34 -74 -12 -58 2" fill="none" stroke={C.violetaL} strokeWidth={6} /></g>
        {/* cuerpo */}
        <Vol d="M-76 34 C-92 -60 -84 -190 -34 -236 C0 -256 44 -246 62 -206 C84 -140 84 -40 78 34 C40 56 -40 56 -76 34Z" c="#FFF3DC" s="#C99B7C" l="#FFFFFF">
          {[-226, -186, -146, -106, -66, -26].map((y) => <path key={y} d={`M-110 ${y} Q0 ${y + 26} 110 ${y - 4}`} stroke={C.rojo} strokeWidth={17} fill="none" />)}
        </Vol>
        <Vol d="M-20 -178 C10 -170 44 -172 60 -178 C86 -110 92 0 96 104 C60 132 -30 128 -74 92 C-84 40 -84 0 -80 -46 C-50 -60 -28 -110 -20 -178Z" c={C.violeta} s={C.violetaS} l={C.violetaL} dx={-20}>
          <path d="M-8 -4 H64 V62 Q28 78 -8 62Z" fill={C.violetaS} opacity={0.7} /><path d="M-8 -4 H64" stroke={C.violetaL} strokeWidth={5} />
        </Vol>
        <path d="M-16 -178 Q-30 -220 -14 -240 M54 -178 Q52 -214 34 -240" stroke={C.violetaS} strokeWidth={13} fill="none" strokeLinecap="round" />
        {/* cabeza */}
        <g transform={`translate(18 -262) rotate(${-9 + bal * 0.5})`}>
          <Miembro p={[[-6, 34], [0, -30]]} w={52} c={C.pielS} s="#8A412F" />
          <g transform={`translate(-74 -128) rotate(${-bal * 2.4})`}>
            <Vol d="M10 6 C-30 30 -84 18 -92 -22 C-104 -62 -66 -96 -30 -88 C6 -92 34 -52 10 6Z" c="#5A2C2A" s="#2A1218" l="#B0693F" /><path d="M-4 -8 Q-14 -34 8 -50" stroke={C.rojo} strokeWidth={17} fill="none" strokeLinecap="round" />
          </g>
          <Vol d="M-80 -84 C-84 -150 -36 -178 14 -172 C64 -166 80 -128 78 -88 C78 -40 48 2 6 4 C-44 6 -76 -34 -80 -84Z" c={C.piel} s={C.pielS} l={C.pielL} dx={12} dy={-10} rim={9}>
            <circle cx={36} cy={-52} r={24} fill="#E0563C" opacity={0.42} style={{filter: 'blur(7px)'}} />
          </Vol>
          <Vol d="M-88 -62 C-110 -150 -56 -206 10 -196 C62 -192 88 -164 84 -138 C40 -122 8 -140 -8 -152 C-20 -116 -36 -98 -48 -92 C-46 -66 -60 -44 -70 -36 C-82 -42 -86 -52 -88 -62Z" c="#5A2C2A" s="#2A1218" l="#C67C46" dx={10} dy={-8}>
            <path d="M-76 -80 Q-66 -160 4 -178 M-60 -84 Q-44 -146 16 -164" stroke="#8D4A33" strokeWidth={5} fill="none" opacity={0.8} />
          </Vol>
          <Vol d={circ(-46, -70, 17, 22)} c={C.piel} s={C.pielS} dx={4} dy={-4} b={3} /><circle cx={-46} cy={-40} r={9} fill={C.mostaza} />
          <path d="M-60 -98 L22 -128" stroke={C.mostaza} strokeWidth={12} strokeLinecap="round" /><path d="M14 -125 L28 -130" stroke={C.tinta} strokeWidth={10} strokeLinecap="round" />
          <Vol d="M66 -96 C92 -88 112 -72 102 -58 C92 -46 72 -52 62 -58Z" c={C.piel} s={C.pielS} l={C.pielL} dx={-2} dy={-8} b={4} />
          <ellipse cx={40} cy={-92} rx={20} ry={25} fill="#FFFDF4" /><circle cx={49} cy={-91} r={12} fill={C.tinta} /><circle cx={53} cy={-97} r={4.5} fill="#FFF" />
          <path d="M14 -128 Q38 -142 66 -122" stroke="#3A1A1C" strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d={`M26 -28 Q50 ${-24 + grita * 34} 70 -36 Q50 -38 26 -28Z`} fill="#5E1420" stroke="#7A2A28" strokeWidth={5} strokeLinejoin="round" /><path d="M34 -30 Q52 -28 64 -34" stroke="#FFF7E8" strokeWidth={6} fill="none" />
          <path d={`M-14 -150 l-10 ${8 + bal}`} stroke="#FFF" strokeWidth={0} />
        </g>
        {/* brazo de adelante con la comanda */}
        {papel && <g transform={`translate(${mano[0] - 8} ${mano[1] - 14}) rotate(${-22 + bal * 1.4}) translate(-64 -178)`}><Comanda w={138} /></g>}
        <Miembro p={[[6, HB[1] + 6], codo([6, HB[1] + 6], mano, 118, -1), mano]} w={50} c={C.piel} s={C.pielS} l={C.pielL} />
        <Miembro p={[[6, HB[1] + 6], [40, HB[1] + 44]]} w={76} c="#FFF3DC" s="#C99B7C" />
        <path d={`M26 ${HB[1] + 62} L72 ${HB[1] + 22}`} stroke={C.rojo} strokeWidth={14} />
        <Vol d={circ(mano[0] + 4, mano[1] - 4, 32, 29)} c={C.piel} s={C.pielS} l={C.pielL} dx={-7} dy={-7} b={4} />
        <path d={`M${mano[0] + 2} ${mano[1] - 26} q14 -10 24 2 M${mano[0] + 18} ${mano[1] - 14} q14 -4 18 8`} stroke={C.pielS} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      <g transform={`translate(${H[0]} ${H[1]}) rotate(${13 + bal * 0.3})`}>
        <Vol d={`M-80 16 C-40 34 40 40 86 24 C104 70 ${110 + bal} 120 ${116 + bal * 2} 168 C70 ${196 - bal} -10 194 -66 ${160 + bal} C-86 110 -86 60 -80 16Z`} c={C.violeta} s={C.violetaS} l={C.violetaL} dx={-18} />
      </g>
    </g>
  );
};

// ------------------------------------------------------------------ los relatores
export const Vaso: React.FC<{quien: 'sal' | 'pimienta'; boca: number; mira?: P; susto?: number; brazos?: number; lat?: number; parpado?: number}> = ({quien, boca, mira = [0, 0], susto = 0, brazos = 0, lat = 0, parpado}) => {
  const sal = quien === 'sal';
  const cuerpo = 'M-150 -6 Q-168 -20 -160 -70 L-128 -462 Q-122 -506 -84 -508 L84 -508 Q122 -506 128 -462 L160 -70 Q168 -20 150 -6 Q0 22 -150 -6Z';
  const [g, gS, gL] = sal ? ['#F7F3E6', '#B9B4C4', '#FFFFFF'] : ['#4A3A3C', '#1E1520', '#8D7468'];
  const nivel = sal ? -372 : -318;
  const id = sal ? 'vs' : 'vp';
  const pe = parpado ?? (sal ? 0 : 0.46);
  const ey = -330, ex = 58, r = sal ? 55 : 49;
  const manoI: P = [-196 - brazos * 60, -90 - brazos * 390 + lat * 22], manoD: P = [196 + brazos * 60, -90 - brazos * 430 - lat * 22];
  const manga = sal ? ['#E8553D', '#94262B', '#FF9A78'] : ['#2F7566', '#153F3E', '#73B79A'];
  const Brazo = ({m, x, k}: {m: P; x: number; k: 1 | -1}) => (
    <g><Miembro p={[[x, -236], codo([x, -236], m, brazos < 0.15 ? 112 : 178, brazos < 0.15 ? (k === 1 ? -1 : 1) : k), m]} w={34} c={manga[0]} s={manga[1]} l={manga[2]} />
      <Vol d={circ(m[0], m[1], 36, 33)} c="#FFF7E6" s="#C9A78E" l="#FFFFFF" dx={-8} dy={-8} b={4} /><path d={`M${m[0] - 10} ${m[1] - 30} v16 M${m[0] + 8} ${m[1] - 32} v16`} stroke="#A98572" strokeWidth={5} strokeLinecap="round" /></g>
  );
  return (
    <g>
      <ellipse cx={46} cy={2} rx={226} ry={36} fill="#3A0D12" opacity={0.5} style={{filter: 'blur(13px)'}} />
      <Brazo m={manoI} x={-128} k={1} />
      <Vol d={cuerpo} c={sal ? '#CFE9E0' : '#C9D9C2'} s={sal ? '#6F9FA6' : '#5D7C73'} l="#FFFFFF" dx={-26} dy={-10} b={14} rim={11}>
        {/* contenido con superficie que se mueve */}
        <path d={`M-170 10 L-146 ${nivel + lat * 26} Q-60 ${nivel - 22 + lat * 6} 0 ${nivel + 4} T146 ${nivel - lat * 26} L170 10 Z`} fill={gS} />
        <path d={`M-176 0 L-156 ${nivel + 10 + lat * 26} Q-60 ${nivel - 14 + lat * 6} -10 ${nivel + 12} T112 ${nivel - lat * 26 + 8} L118 6 Z`} fill={g} style={{filter: 'blur(8px)'}} />
        {Array.from({length: 150}, (_, i) => {
          const a = (i * 0.61803) % 1, b2 = (i * 0.7549) % 1;
          return <circle key={i} cx={-150 + a * 300} cy={-10 + b2 * (nivel + 26)} r={2 + ((i * 7) % 5) * 0.8} fill={i % 3 ? gL : gS} opacity={0.55} />;
        })}
        {/* facetas del vidrio */}
        {[-104, -36, 36, 104].map((x) => <path key={x} d={`M${x * 1.14} 20 L${x * 0.86} -520`} stroke="#FFFFFF" strokeWidth={4} opacity={0.36} />)}
        <path d="M-134 -30 L-108 -486 L-84 -486 L-100 -30Z" fill="#FFF" opacity={0.42} /><path d="M112 -60 L98 -440 L108 -440 L130 -60Z" fill="#FFF" opacity={0.28} />
        <path d="M-170 -34 Q0 -4 170 -34 V30 H-170Z" fill="#FFF" opacity={0.24} />
      </Vol>
      {/* tapa de metal */}
      <Vol d="M-116 -496 Q-124 -540 -112 -560 C-104 -650 -56 -694 0 -694 C56 -694 104 -650 112 -560 Q124 -540 116 -496 Q0 -474 -116 -496Z" c="#D9DCD8" s="#555C6E" l="#FFFFFF" dx={-30} dy={-14} b={13} rim={9}>
        <path d="M-124 -554 Q0 -526 124 -554 V-540 Q0 -512 -124 -540Z" fill="#4A5062" opacity={0.7} /><path d="M-72 -580 Q-60 -650 -18 -672" stroke="#FFF" strokeWidth={15} fill="none" strokeLinecap="round" opacity={0.9} />
        <path d="M58 -570 Q62 -620 36 -654" stroke="#F0A35E" strokeWidth={11} fill="none" strokeLinecap="round" opacity={0.65} />
        {[[0, -668], [-30, -652], [30, -652], [-14, -636], [16, -636]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={7} ry={5} fill="#2A2530" />)}
      </Vol>
      {/* auriculares de transmisión */}
      <path d="M-136 -372 C-152 -620 -110 -716 0 -716 C110 -716 152 -620 136 -372" fill="none" stroke={C.tinta} strokeWidth={24} /><path d="M-138 -400 C-150 -616 -108 -708 -4 -709" fill="none" stroke="#7B5A62" strokeWidth={6} />
      {[-1, 1].map((k) => <Vol key={k} d={rect(k * 146 - 30, -404, 60, 118, 27)} c={manga[0]} s={manga[1]} l={manga[2]} dx={-10} />)}
      <path d={`M-146 -300 C-150 -190 -110 -166 -72 -168`} fill="none" stroke={C.tinta} strokeWidth={11} strokeLinecap="round" /><Vol d={circ(-58, -168, 24, 19)} c="#4B3842" s={C.tinta} l="#A88" dx={-6} b={3} />
      {/* cara */}
      <clipPath id={id + 'o'}><path d={circ(-ex, ey, r, r * (1.08 + susto * 0.22)) + circ(ex, ey, r, r * (1.08 + susto * 0.22))} /></clipPath>
      <path d={circ(-ex + 5, ey + 7, r + 4, r * (1.1 + susto * 0.22)) + circ(ex + 5, ey + 7, r + 4, r * (1.1 + susto * 0.22))} fill="#2A1620" opacity={0.4} style={{filter: 'blur(4px)'}} />
      <g clipPath={`url(#${id}o)`}>
        <rect x={-140} y={ey - 100} width={280} height={200} fill="#FFFDF5" /><path d={`M-140 ${ey + 34} Q0 ${ey + 14} 140 ${ey + 34} V${ey + 110} H-140Z`} fill="#D9C6C4" opacity={0.7} style={{filter: 'blur(6px)'}} />
        {[-1, 1].map((k) => { const pr = 25 - susto * 12; const px = k * ex + mira[0] * 25, py = ey + mira[1] * 24 + (sal ? 0 : 8); return <g key={k}><circle cx={px} cy={py} r={pr} fill={C.tinta} /><circle cx={px - 8} cy={py - 9} r={pr * 0.3} fill="#FFF" /></g>; })}
        <path d={`M-140 ${ey - 110} H140 V${ey - 64 + pe * 122} Q${ex} ${ey - 70 + pe * 128} 0 ${ey - 64 + pe * 122} Q${-ex} ${ey - 70 + pe * 128} -140 ${ey - 64 + pe * 122}Z`} fill={sal ? '#E9E4DA' : '#7C6460'} opacity={pe > 0.02 ? 1 : 0} /><path d={`M-140 ${ey - 64 + pe * 122} H140`} stroke={C.tinta} strokeWidth={pe > 0.02 ? 8 : 0} />
      </g>
      {sal
        ? <path d={`M${-ex - 44} ${ey - 78 - susto * 26} Q${-ex} ${ey - 108 - susto * 30 - boca * 14} ${-ex + 38} ${ey - 78 - susto * 34} M${ex - 38} ${ey - 78 - susto * 34} Q${ex} ${ey - 108 - susto * 30 - boca * 14} ${ex + 44} ${ey - 78 - susto * 26}`} stroke="#6A4A48" strokeWidth={17} fill="none" strokeLinecap="round" />
        : <path d={`M${-ex - 48} ${ey - 52} L${-ex + 40} ${ey - 68} M${ex - 40} ${ey - 68} L${ex + 48} ${ey - 52}`} stroke="#F1E3CE" strokeWidth={24} fill="none" strokeLinecap="round" />}
      {sal ? (
        <g transform={`translate(${mira[0] * 8} ${-206 + boca * 10})`}>
          {boca < 0.08 && !susto ? <path d="M-46 4 Q-20 -12 2 0 T44 -4" stroke="#5E1420" strokeWidth={13} fill="none" strokeLinecap="round" /> : <path d={`M-64 -14 C-40 ${-30 - boca * 16} 40 ${-30 - boca * 16} 64 -14 C${66 + boca * 6} ${14 + boca * 62} 34 ${16 + boca * 106} 0 ${16 + boca * 106} C-34 ${16 + boca * 106} ${-66 - boca * 6} ${14 + boca * 62} -64 -14Z`} fill="#6B1226" stroke="#3A0C18" strokeWidth={6} />}
          {boca > 0.15 && <><path d={`M-50 -15 C-34 ${-24 - boca * 12} 34 ${-24 - boca * 12} 50 -15 L44 ${-6 + boca * 12} Q0 ${2 + boca * 12} -44 ${-6 + boca * 12}Z`} fill="#FFFDF2" /><ellipse cx={4} cy={14 + boca * 84} rx={34} ry={boca * 24} fill="#F0605A" /></>}
        </g>
      ) : (
        <g transform="translate(0 -196)">
          <path d={`M-30 ${12} Q0 ${8 + boca * 6} 30 12 Q${26} ${22 + boca * 42} 0 ${24 + boca * 44} Q-26 ${22 + boca * 42} -30 12Z`} fill="#6B1226" />
          <g transform={`translate(0 ${-boca * 7})`}><Vol d="M0 -30 C28 -52 74 -34 88 -4 C94 10 112 12 120 2 C116 34 74 42 42 26 C22 18 8 12 0 6 C-8 12 -22 18 -42 26 C-74 42 -116 34 -120 2 C-112 12 -94 10 -88 -4 C-74 -34 -28 -52 0 -30Z" c="#FFF1DA" s="#B99684" l="#FFFFFF" dx={-6} dy={-10} b={5} /></g>
        </g>
      )}
      <Brazo m={manoD} x={128} k={-1} />
    </g>
  );
};

// ------------------------------------------------------------------ mesa a cuadros en perspectiva
export const Mantel: React.FC<{y?: number; h?: number; vx?: number}> = ({y = 1540, h = 420, vx = 540}) => {
  const f: React.ReactNode[] = [];
  const pr = (u: number, v: number): P => { const k = 0.5 + v * v * 0.9 + v * 0.4; return [vx + u * k * 210, y + v * h]; };
  for (let j = 0; j < 5; j++) for (let i = -9; i < 9; i++) {
    const a = pr(i, j / 5), b = pr(i + 1, j / 5), c = pr(i + 1, (j + 1) / 5), d = pr(i, (j + 1) / 5);
    const osc = (i & 1 ? 1 : 0) + (j & 1);
    f.push(<path key={`${i}_${j}`} d={`M${a}L${b}L${c}L${d}Z`} fill={osc === 2 ? '#B32C2A' : osc === 1 ? '#DE7A66' : '#FFF0DA'} stroke={osc === 2 ? '#B32C2A' : 'none'} strokeWidth={1} />);
  }
  return (
    <g>
      <rect x={-100} y={y - 14} width={1280} height={30} fill="#FFF6E2" />{f}
      <defs><linearGradient id="mnt" x1="0" x2="1" y1="0" y2="0.5"><stop offset="0" stopColor="#FFE9B0" stopOpacity={0.55} /><stop offset="0.45" stopColor="#FFE9B0" stopOpacity={0} /><stop offset="1" stopColor="#4A0F22" stopOpacity={0.55} /></linearGradient></defs>
      <rect x={-100} y={y - 14} width={1280} height={h + 100} fill="url(#mnt)" />
      <path d={`M-100 ${y - 14} H1180`} stroke="#FFF" strokeWidth={6} opacity={0.8} />
    </g>
  );
};

// ------------------------------------------------------------------ el bodegón
const Botella: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => {
  const T = [['#2E6B4A', '#123A2E', '#9BD4A0'], ['#8C2F2C', '#4A1420', '#F09A78'], ['#D99A35', '#8A4A1C', '#FFE39A'], ['#4F8F93', '#1F4A58', '#CFF4EA'], ['#6A3B22', '#331612', '#C98A55']][k % 5];
  const a = [150, 128, 168, 140][k % 4], w = [25, 31, 23, 28][(k * 3) % 4];
  return <g transform={`translate(${x} ${y})`}><Vol d={`M${-w} 0 L${-w} ${-a * 0.55} Q${-w} ${-a * 0.72} -9 ${-a * 0.78} L-9 ${-a} H9 L9 ${-a * 0.78} Q${w} ${-a * 0.72} ${w} ${-a * 0.55} L${w} 0Z`} c={T[0]} s={T[1]} l={T[2]} dx={-9} b={4} rim={6}><rect x={-w} y={-a * 0.46} width={2 * w} height={a * 0.27} fill={k % 2 ? '#FFF0CF' : C.mostaza} opacity={0.9} /></Vol></g>;
};
export const Cliente: React.FC<{x: number; y: number; k: number; mira?: 1 | -1; brazo?: number; e?: number}> = ({x, y, k, mira = 1, brazo = 0, e = 1}) => {
  const R = [['#3F7F8C', '#1C4454', '#94CBCB'], ['#D98A2E', '#8A4320', '#FFD27F'], ['#A5433B', '#561A26', '#F08F70'], ['#5F7F48', '#2C4328', '#B5CF85']][k % 4];
  const pelo = ['#D8D2C8', '#3A1B1A', '#9A5A2A', '#1F1620'][(k * 5 + 1) % 4];
  const m: P = [96, -150 - brazo * 330];
  return (
    <g transform={`translate(${x} ${y}) scale(${mira * e} ${e})`}>
      <Vol d="M-128 60 C-140 -110 -96 -212 0 -216 C96 -212 134 -110 126 60Z" c={R[0]} s={R[1]} l={R[2]} dx={-20 * mira} />
      <Miembro p={[[-4, -196], [0, -256]]} w={54} c={C.pielS} s="#7E3A2C" />
      <Vol d="M-76 -322 C-78 -392 -34 -412 6 -410 C58 -408 76 -372 76 -326 C76 -276 44 -240 4 -240 C-40 -240 -74 -272 -76 -322Z" c={C.piel} s={C.pielS} l={C.pielL} dx={-12 * mira} />
      <path d="M72 -340 C98 -334 104 -312 92 -304 C82 -298 72 -302 66 -306Z" fill={C.piel} />
      <path d={k % 2 ? 'M-84 -300 C-104 -400 -44 -442 14 -430 C64 -424 86 -392 76 -366 C40 -360 -10 -372 -30 -376 C-40 -340 -60 -310 -84 -300Z' : 'M-80 -296 C-92 -340 -84 -372 -62 -390 C-60 -350 -58 -330 -60 -300Z'} fill={pelo} />
      <circle cx={38} cy={-334} r={9} fill={C.tinta} /><path d="M22 -360 Q40 -370 58 -358" stroke={pelo} strokeWidth={9} fill="none" strokeLinecap="round" /><path d="M30 -284 Q46 -276 62 -286" stroke="#7A2A28" strokeWidth={7} fill="none" strokeLinecap="round" />
      {brazo >= 0 && <g><Miembro p={[[70, -150], codo([70, -150], m, 170, 1), m]} w={48} c={R[0]} s={R[1]} l={R[2]} /><Vol d={circ(m[0], m[1] - 8, 31)} c={C.piel} s={C.pielS} l={C.pielL} dx={-7} dy={-7} b={4} /></g>}
    </g>
  );
};
export const Mesita: React.FC<{x: number; y: number; n?: string}> = ({x, y, n}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-14 0 V230 M-90 236 H90" stroke={C.maderaS} strokeWidth={26} strokeLinecap="round" />
    <Vol d="M-206 -8 Q0 -40 206 -8 L222 84 Q180 66 150 92 Q100 68 58 96 Q0 70 -50 96 Q-100 68 -146 92 Q-190 66 -222 84Z" c="#FFF3DC" s="#C79A7E" l="#FFF" dx={-24} />
    <Vol d={circ(-84, -20, 62, 14)} c="#FFFFFF" s="#C8B0A4" dx={-8} dy={-4} b={3} /><Botella x={92} y={-14} k={1} />
    {n && <g transform="translate(6 -20)"><path d="M0 0 V-70" stroke={C.aceroS} strokeWidth={8} /><Vol d={circ(0, -104, 44)} c={C.mostaza} s="#B26A22" l="#FFE9A8" dx={-8} b={4} /><text y={-84} fontFamily="Anton" fontSize={58} textAnchor="middle" fill={C.tinta}>{n}</text></g>}
  </g>
);
export const Silla: React.FC = () => (
  <g>
    <ellipse cx={0} cy={2} rx={120} ry={16} fill="#2A0F14" opacity={0.4} style={{filter: 'blur(7px)'}} />
    {[[-78, -96], [70, 96]].map(([a, b], i) => <Miembro key={i} p={[[a, -190], [b, -6]]} w={24} c={C.madera} s={C.maderaS} l={C.maderaL} />)}
    <Miembro p={[[70, -190], [104, -470]]} w={28} c={C.madera} s={C.maderaS} l={C.maderaL} /><Vol d="M60 -480 Q110 -500 126 -470 L112 -330 Q84 -318 70 -334Z" c={C.maderaL} s={C.maderaS} l="#FFC27C" dx={-8} />
    <Vol d="M-112 -214 Q0 -236 106 -210 L98 -176 Q0 -164 -106 -178Z" c="#E0A55C" s="#8C4B28" l="#FFE0A0" dx={-14} dy={-10} />
  </g>
);

/** Salón completo, 3300 px de ancho. La ventana está a la izquierda, la barra en el medio y la cocina a la derecha. */
export const Salon: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs>
      <linearGradient id="par" x1="0" x2="1" y1="0" y2="0.25"><stop offset="0" stopColor="#FFE0A0" /><stop offset="0.35" stopColor="#E8B070" /><stop offset="1" stopColor="#9B5540" /></linearGradient>
      <linearGradient id="pis" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5A2A2A" /><stop offset="1" stopColor="#2F131C" /></linearGradient>
      <linearGradient id="cie" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFFBE0" /><stop offset="1" stopColor="#FFD98C" /></linearGradient>
    </defs>
    <rect x={-300} y={-200} width={3900} height={1300} fill="url(#par)" />
    <rect x={-300} y={-200} width={3900} height={210} fill="#5A2430" opacity={0.75} style={{filter: 'blur(40px)'}} />
    {/* azulejos */}
    <rect x={-300} y={905} width={3900} height={390} fill={C.verdeS} />
    {Array.from({length: 4 * 43}, (_, i) => { const q = Math.floor(i / 4), j = i % 4; const v = (i * 37) % 11; return <rect key={i} x={-300 + q * 91} y={925 + j * 92} width={86} height={87} rx={5} fill={v > 7 ? '#3A8068' : v > 3 ? '#2C6D5A' : '#235C4E'} />; })}
    {Array.from({length: 43}, (_, q) => <path key={q} d={`M${-292 + q * 91} 931 h60`} stroke="#A9E0BE" strokeWidth={6} opacity={0.4 * Math.max(0.2, 1 - q / 26)} strokeLinecap="round" />)}
    <Vol d="M-300 880 H3600 V926 H-300Z" c={C.madera} s={C.maderaS} l="#F0A661" dy={-14} />
    <rect x={-300} y={1290} width={3900} height={900} fill="url(#pis)" />
    {Array.from({length: 26}, (_, i) => <path key={i} d={`M${-300 + i * 150} 1290 L${-900 + i * 200} 2100`} stroke="#7C3B34" strokeWidth={5} opacity={0.6} />)}
    {[1330, 1390, 1480, 1620].map((y) => <path key={y} d={`M-300 ${y} H3600`} stroke="#7C3B34" strokeWidth={5} opacity={0.6} />)}
    {/* ventana */}
    <g transform="translate(60 180)">
      <Vol d={rect(-30, -30, 640, 720, 10)} c={C.madera} s={C.maderaS} l="#FFC27C" /><rect width={580} height={660} fill="url(#cie)" />
      <path d="M0 470 Q90 380 180 440 Q270 340 380 430 Q470 360 580 450 V660 H0Z" fill="#C6D08A" opacity={0.75} style={{filter: 'blur(10px)'}} />
      <path d="M290 0 V660 M0 230 H580" stroke={C.maderaS} strokeWidth={26} /><text x={290} y={170} textAnchor="middle" fontFamily="Anton" fontSize={118} letterSpacing={8} fill={C.rojo} opacity={0.85} transform="matrix(-1 0 0 1 580 0)">BODEGÓN</text>
      <path d="M0 420 Q40 436 72 420 T145 420 T218 420 T290 420 T362 420 T435 420 T508 420 T580 420 V660 H0Z" fill="#FFF6E0" opacity={0.82} />{Array.from({length: 12}, (_, i) => <path key={i} d={`M${24 + i * 48} 430 V660`} stroke="#E0B98C" strokeWidth={8} opacity={0.6} />)}
    </g>
    {/* cuadros y banderín */}
    {[[800, 330, 170, 220, 1], [1010, 420, 150, 150, 2]].map(([x, y, w, h, k]) => <g key={k}><Vol d={rect(x, y, w, h, 4)} c={C.maderaL} s={C.maderaS} l="#FFD79A" /><rect x={x + 20} y={y + 20} width={w - 40} height={h - 40} fill={k === 1 ? '#F3DDB4' : '#97B9A2'} /><circle cx={x + w / 2} cy={y + h * 0.48} r={30} fill={C.pielS} /><path d={`M${x + 30} ${y + h - 20} Q${x + w / 2} ${y + h * 0.5} ${x + w - 30} ${y + h - 20}Z`} fill="#3F2A34" /></g>)}
    {/* barra */}
    <g transform="translate(1290 0)">
      {[330, 560].map((y, j) => <g key={y}><rect x={0} y={y + 6} width={960} height={90} fill="#4A1C24" opacity={0.35} style={{filter: 'blur(14px)'}} />{Array.from({length: 13}, (_, i) => <Botella key={i} x={50 + i * 71} y={y} k={i * 3 + j * 2} />)}<Vol d={rect(-10, y, 980, 26, 3)} c={C.maderaL} s={C.maderaS} l="#FFD08A" dy={-8} /></g>)}
      {[120, 210, 850].map((x, i) => <g key={x} transform={`translate(${x} 0) rotate(${Math.sin(t * 1.3 + i) * 1.6})`}><path d="M0 -40 V90" stroke="#3A1B1A" strokeWidth={7} /><Vol d="M0 84 C50 100 66 190 44 262 C30 300 -30 300 -44 262 C-66 190 -50 100 0 84Z" c="#B4463A" s="#5E1A24" l="#FF9F7A"><path d="M-60 150 L60 130 M-60 200 L60 180 M-56 244 L56 226" stroke="#F3D9B0" strokeWidth={6} /></Vol></g>)}
      <g transform="translate(520 640)"><Vol d={rect(0, 0, 380, 210, 8)} c={C.maderaL} s={C.maderaS} /><rect x={16} y={16} width={348} height={178} fill="#20302E" /><text x={190} y={82} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={64} fill="#FFF3D6">Hoy: milanesa</text><text x={190} y={148} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={54} fill={C.mostaza}>(como todos los días)</text></g>
      <Vol d="M-60 960 H1010 V1420 H-60Z" c="#8A3B2A" s="#431621" l="#E58A58" dx={-30}>{[90, 280, 470, 660, 850].map((x) => <path key={x} d={rect(x - 70, 1040, 150, 320, 6)} fill="none" stroke="#54201F" strokeWidth={12} />)}</Vol>
      <Vol d={rect(-90, 922, 1130, 56, 12)} c="#E9B26A" s="#8A4A2A" l="#FFF0BC" dy={-14} />
    </g>
    {/* cocina */}
    <g transform="translate(2460 0)">
      <Vol d={rect(-30, 380, 600, 500, 8)} c={C.maderaL} s={C.maderaS} l="#FFD08A" /><rect x={0} y={410} width={540} height={440} fill="#FFB347" /><rect x={0} y={410} width={540} height={440} fill="#B5341E" opacity={0.35} style={{filter: 'blur(30px)'}} />
      <path d="M90 850 C70 690 120 640 200 640 C290 640 330 700 316 850Z" fill="#6E2320" /><path d="M136 640 C100 560 160 520 204 540 C250 510 310 560 268 640Z" fill="#6E2320" />
      <Vol d={rect(70, 270, 400, 96, 10)} c={C.rojo} s={C.rojoS} l="#FF9A78" /><text x={270} y={346} textAnchor="middle" fontFamily="Anton" fontSize={76} letterSpacing={6} fill="#FFF3D6">COCINA</text>
    </g>
    {/* lámparas */}
    {[700, 1180, 1800, 2340].map((x, i) => <g key={x} transform={`translate(${x} 0) rotate(${Math.sin(t * 1.1 + i * 2) * 1.2})`}><path d="M0 -200 V96" stroke="#3A1B1A" strokeWidth={7} /><Vol d="M-20 90 H20 C40 120 96 140 104 196 H-104 C-96 140 -40 120 -20 90Z" c={C.verdeL} s={C.verdeS} l="#C9F2CE" /><ellipse cx={0} cy={197} rx={100} ry={15} fill="#FFF3B8" /><circle cx={0} cy={210} r={190} fill="#FFDF8A" opacity={0.2} style={{filter: 'blur(40px)'}} /></g>)}
  </g>
);
/** Haces de luz de la ventana, por delante del salón. */
export const Sol: React.FC<{k?: number}> = ({k = 1}) => (
  <g style={{mixBlendMode: 'screen'}} opacity={0.42 * k}><g style={{filter: 'blur(22px)'}}><path d="M70 190 L330 190 L1180 1560 L560 1560Z M370 190 L630 190 L1760 1560 L1260 1560Z" fill="#FFCF7A" opacity={0.55} /></g></g>
);
