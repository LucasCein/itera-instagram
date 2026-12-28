// Elenco de «El turno de las diez»: Caro y la agenda de perfil, y las alumnas vistas desde el techo. Usa los materiales de src/estudio/mesa/dibujo.tsx.
import React from 'react';
import {Miembro, Vol, circ, codo, rect} from '../mesa/dibujo';

export type P = [number, number];
export const T = {
  tinta: '#2B1430', crema: '#FFF2DC', piso: '#F0B27A', pisoS: '#D98B5F', pared: '#F7CDA0', petroleo: '#1F6F78', petroleoS: '#0E3A4C', petroleoL: '#5FB7B4', coral: '#F0664A', coralS: '#A5304A', coralL: '#FFB08A',
  violeta: '#6A3FE0', violetaS: '#38208A', violetaL: '#A98BFF', sol: '#FFD873', madera: '#8C4A3A', maderaS: '#4A2034',
};
export type Look = {piel: [string, string, string]; pelo: [string, string, string]; ropa: [string, string, string]; calza: [string, string, string]; rodete?: boolean};
const PIEL: [string, string, string][] = [['#F1AE82', '#B9604F', '#FFD9AE'], ['#C97B52', '#7D3B3C', '#F2AE7C'], ['#FFC9A3', '#CC7A6A', '#FFE9CE'], ['#94553F', '#532A33', '#C98660']];
const PELO: [string, string, string][] = [['#4A2436', '#25102A', '#8B4A56'], ['#C2572F', '#7A2A30', '#F29A56'], ['#2B2140', '#150E26', '#5E4C86'], ['#E8B35A', '#A8662F', '#FFE09A']];
const ROPA: [string, string, string][] = [[T.coral, T.coralS, T.coralL], ['#F4C04A', '#B26A2C', '#FFE79C'], ['#3F9C8C', '#1A5560', '#92DCC2'], ['#F08DA6', '#A8466E', '#FFC9D0'], ['#5C78D8', '#2E3A88', '#A9BDFF']];
export const look = (i: number): Look => ({piel: PIEL[(i * 3 + 1) % 4], pelo: PELO[(i * 5 + 2) % 4], ropa: ROPA[i % 5], calza: [['#3B2A5C', '#1D1236', '#6B5596'], ['#24505C', '#10293A', '#4F8C90'], ['#7A2F55', '#431436', '#B05A80']][i % 3] as [string, string, string], rodete: i % 3 !== 1});

/** Alumna vista desde arriba, mirando hacia -y. fase: ciclo de carrera. */
export const Cenital: React.FC<{x: number; y: number; a: number; fase?: number; quieta?: boolean; k: Look; s?: number; brazos?: number}> = ({x, y, a, fase = 0, quieta, k, s = 1, brazos = 0}) => {
  const z = quieta ? 0 : Math.sin(fase) * 54;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} style={{filter: 'drop-shadow(34px 46px 3px rgba(96,24,50,.36))'}}>
      {[[-1, z], [1, -z]].map(([l, d]) => <g key={l}><Miembro p={[[l * 20, 4], [l * 22, -d * 0.5], [l * 22, -d]]} w={30} c={k.calza[0]} s={k.calza[1]} /><Vol d={circ(l * 22, -d - 12, 14, 25)} c={T.crema} s="#C99A86" dx={-3} dy={-4} b={2} /></g>)}
      {[[-1, -z], [1, z]].map(([l, d]) => { const m: P = [l * lerp(66, 34, brazos), lerp(-d * 0.9 - 8, -104, brazos)]; return <g key={l}><Miembro p={[[l * 46, 0], [l * 74, lerp(-d * 0.3, -44, brazos)], m]} w={25} c={k.piel[0]} s={k.piel[1]} l={k.piel[2]} /><Vol d={circ(m[0], m[1], 15, 16)} c={k.piel[0]} s={k.piel[1]} dx={-3} dy={-3} b={2} /></g>; })}
      <Vol d="M-60 -4C-58 -34 -26 -34 0 -32C26 -34 58 -34 60 -4C60 26 30 34 0 34C-30 34 -60 26 -60 -4Z" c={k.ropa[0]} s={k.ropa[1]} l={k.ropa[2]} dx={-9} dy={-9} b={5} rim={5} />
      <Vol d={circ(0, -30, 13, 12)} c={k.piel[0]} s={k.piel[1]} dx={-2} dy={-3} b={2} />
      <Vol d={circ(0, -4, 36, 38)} c={k.pelo[0]} s={k.pelo[1]} l={k.pelo[2]} dx={-8} dy={-9} b={6} rim={5}><path d="M0 -40V34M-14 -36Q-26 0 -14 32M14 -36Q26 0 14 32" stroke={k.pelo[1]} strokeWidth={3.5} fill="none" opacity={0.6} /></Vol>
      {k.rodete ? <Vol d={circ(0, 26, 20, 19)} c={k.pelo[0]} s={k.pelo[1]} l={k.pelo[2]} dx={-5} dy={-6} b={4} rim={4} /> : <Vol d={`M-9 24C-16 60 ${-6 + z * 0.3} 84 ${2 + z * 0.35} 96C${14 + z * 0.2} 76 16 50 10 24Z`} c={k.pelo[0]} s={k.pelo[1]} l={k.pelo[2]} dx={-4} dy={-5} b={4} rim={4} />}
    </g>
  );
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Alumna acostada en la camilla, vista desde arriba. u: ciclo del ejercicio (empuja y vuelve). */
export const Acostada: React.FC<{x: number; y: number; k: Look; u?: number}> = ({x, y, k, u = 0}) => {
  const e = (Math.sin(u) + 1) / 2, py = -lerp(120, 206, e);
  return (
    <g transform={`translate(${x} ${y + lerp(-26, 26, e)})`} style={{filter: 'drop-shadow(14px 20px 5px rgba(60,14,40,.4))'}}>
      {[-1, 1].map((l) => <g key={l}><Miembro p={[[l * 20, 20], [l * lerp(52, 22, e), py * 0.45], [l * 24, py]]} w={34} c={k.calza[0]} s={k.calza[1]} l={k.calza[2]} /><Vol d={circ(l * 25, py - 12, 15, 24)} c={k.piel[0]} s={k.piel[1]} dx={-3} dy={-4} b={2} /></g>)}
      {[-1, 1].map((l) => <g key={l}><Miembro p={[[l * 44, 74], [l * 62, 40], [l * 58, 2]]} w={23} c={k.piel[0]} s={k.piel[1]} l={k.piel[2]} /><Vol d={circ(l * 58, -4, 13, 15)} c={k.piel[0]} s={k.piel[1]} dx={-3} dy={-3} b={2} /></g>)}
      <Vol d="M-34 20C-40 50 -52 70 -50 84C-40 100 40 100 50 84C52 70 40 50 34 20C20 8 -20 8 -34 20Z" c={k.ropa[0]} s={k.ropa[1]} l={k.ropa[2]} dx={-8} dy={-8} b={5} rim={5} />
      <Vol d={circ(0, 148, 46, 44)} c={k.pelo[0]} s={k.pelo[1]} l={k.pelo[2]} dx={-8} dy={-8} b={5} rim={4} />
      <Vol d={rect(-13, 84, 26, 30, 9)} c={k.piel[1]} s={k.piel[1]} />
      <Vol d={circ(0, 130, 33, 36)} c={k.piel[0]} s={k.piel[1]} l={k.piel[2]} dx={-6} dy={-7} b={5} rim={4} />
      <path d="M-20 134q7 7 14 0M6 134q7 7 14 0M-9 116q9 -8 18 0" stroke={T.tinta} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};
/** Camilla (reformer) desde arriba. */
export const Camilla: React.FC<{x: number; y: number; u?: number; luz?: number; n?: number}> = ({x, y, u, luz = 0, n}) => {
  const e = u === undefined ? 0.5 : (Math.sin(u) + 1) / 2, d = lerp(-26, 26, e);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g style={{filter: 'drop-shadow(26px 36px 6px rgba(96,24,50,.4))'}}>
        <Vol d={rect(-104, -262, 208, 540, 26)} c={T.madera} s={T.maderaS} l="#D08A62" dx={-8} dy={-10} b={5} />
        <path d={rect(-84, -240, 168, 496, 14)} fill="#3A1830" />
        {[-54, -18, 18, 54].map((q) => <path key={q} d={`M${q} -196${Array.from({length: 12}, (_, i) => `l${i % 2 ? -12 : 12} ${(150 + d) / 12}`).join('')}`} stroke="#D9C7C2" strokeWidth={4} fill="none" opacity={0.8} />)}
        <path d="M-92 -214H92" stroke="#F4E4D4" strokeWidth={17} strokeLinecap="round" /><path d="M-92 -218H92" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        <g transform={`translate(0 ${d})`}><Vol d={rect(-80, -36, 160, 250, 20)} c={T.petroleo} s={T.petroleoS} l={T.petroleoL} dx={-8} dy={-9} b={6} /><Vol d={rect(-52, 104, 104, 90, 22)} c={T.petroleoL} s={T.petroleo} dx={-5} dy={-6} b={4} />{[-1, 1].map((l) => <Vol key={l} d={rect(l * 62 - 14, 62, 28, 52, 12)} c="#3B2348" s="#1B0E28" l="#7B5C92" dx={-3} b={3} />)}</g>
      </g>
      {luz > 0 && <path d={rect(-120, -278, 240, 572, 36)} fill="none" stroke={T.violeta} strokeWidth={12} opacity={luz} />}
      {n !== undefined && luz > 0 && <g transform={`translate(104 -262) scale(${luz})`}><circle r={44} fill={T.violeta} stroke="#fff" strokeWidth={7} /><text y={19} textAnchor="middle" fontFamily='"DM Sans", sans-serif' fontWeight={800} fontSize={54} fill="#fff">{n}</text></g>}
    </g>
  );
};

/** Figura de perfil articulada. Todos los puntos en el mismo sistema: cadera H, hombro S, cabeza C. */
export const Figura: React.FC<{H: P; S: P; C: P; giro?: number; manos: [P, P]; pies: [P, P]; lb?: number; lp?: number; codos?: [1 | -1, 1 | -1]; rod?: [1 | -1, 1 | -1]; k: Look; ojos?: 'abiertos' | 'cerrados' | 'susto'; boca?: 'sonrie' | 'habla' | 'uf'; pieRot?: [number, number]}> = ({H, S, C, giro = 0, manos, pies, lb = 118, lp = 172, codos = [-1, -1], rod = [1, 1], k, ojos = 'abiertos', boca = 'sonrie', pieRot = [0, 0]}) => {
  const dx = S[0] - H[0], dy = S[1] - H[1], L = Math.hypot(dx, dy), n: P = [-dy / L, dx / L];
  const q = (u: number, w: number): P => [H[0] + dx * u + n[0] * w, H[1] + dy * u + n[1] * w];
  const torso = `M${q(-0.14, -46)}C${q(0.2, -56)} ${q(0.35, -30)} ${q(0.6, -44)}S${q(1.05, -50)} ${q(1.1, -14)}C${q(1.14, 20)} ${q(1.05, 42)} ${q(0.88, 48)}C${q(0.6, 64)} ${q(0.42, 34)} ${q(0.24, 40)}S${q(-0.1, 62)} ${q(-0.16, 30)}Z`;
  const pierna = (i: 0 | 1) => { const at = i === 0, F = pies[i], K = codo(H, F, lp, rod[i]); return <g><Miembro p={[H, K, F]} w={at ? 60 : 66} c={at ? k.calza[1] : k.calza[0]} s={at ? '#130A22' : k.calza[1]} l={at ? undefined : k.calza[2]} /><g transform={`translate(${F[0]} ${F[1]}) rotate(${pieRot[i]})`}><Vol d="M-22 -26C-34 -4 -30 18 -14 20L56 20C74 18 70 4 54 -2C34 -8 22 -14 18 -28Z" c={at ? k.piel[1] : k.piel[0]} s={k.piel[1]} l={at ? undefined : k.piel[2]} dx={-5} dy={-6} b={4} rim={4} /></g></g>; };
  const brazo = (i: 0 | 1) => { const at = i === 0, M = manos[i]; return <g><Miembro p={[S, codo(S, M, lb, codos[i]), M]} w={at ? 38 : 42} c={at ? k.piel[1] : k.piel[0]} s={at ? '#7B3A46' : k.piel[1]} l={at ? undefined : k.piel[2]} /><Vol d={circ(M[0], M[1], 25, 23)} c={at ? k.piel[1] : k.piel[0]} s={k.piel[1]} l={at ? undefined : k.piel[2]} dx={-4} dy={-5} b={3} rim={4} /></g>; };
  return (
    <g>
      {brazo(0)}{pierna(0)}
      <Miembro p={[S, C]} w={40} c={k.piel[1]} s="#7B3A46" />
      <Vol d={torso} c={k.ropa[0]} s={k.ropa[1]} l={k.ropa[2]} dx={-13} dy={-9} b={8} />
      {pierna(1)}
      <g transform={`translate(${C[0]} ${C[1]}) rotate(${giro})`}>
        {k.rodete && <Vol d={circ(-58, -56, 36, 34)} c={k.pelo[0]} s={k.pelo[1]} l={k.pelo[2]} dx={-8} dy={-8} b={6} />}
        <Vol d="M-58 -30C-62 -82 -26 -106 14 -100C52 -94 62 -66 60 -36C74 -22 78 -14 62 -8C58 30 28 48 0 46C-36 42 -54 10 -58 -30Z" c={k.piel[0]} s={k.piel[1]} l={k.piel[2]} dx={-7} dy={-8} b={7} rim={5}><circle cx={26} cy={12} r={18} fill="#E8553D" opacity={0.4} style={{filter: 'blur(6px)'}} /></Vol>
        <Vol d="M-66 -10C-82 -80 -34 -124 14 -118C52 -114 72 -88 64 -66C34 -58 8 -66 -10 -78C-16 -46 -30 -26 -44 -18C-44 6 -50 20 -56 26C-64 16 -66 4 -66 -10Z" c={k.pelo[0]} s={k.pelo[1]} l={k.pelo[2]} dx={-8} dy={-8} b={6} />
        <Vol d={circ(-26, -10, 11, 15)} c={k.piel[0]} s={k.piel[1]} dx={-2} dy={-3} b={2} />
        {ojos === 'cerrados' ? <path d="M20 -26Q31 -14 44 -26" stroke={T.tinta} strokeWidth={6} fill="none" strokeLinecap="round" /> : <><ellipse cx={34} cy={-28} rx={ojos === 'susto' ? 16 : 12} ry={ojos === 'susto' ? 20 : 15} fill="#fff" /><circle cx={38} cy={-27} r={ojos === 'susto' ? 6 : 8.5} fill={T.tinta} /></>}
        <path d={ojos === 'susto' ? 'M14 -58Q32 -72 50 -60' : 'M14 -50Q32 -60 50 -50'} stroke={k.pelo[1]} strokeWidth={7} fill="none" strokeLinecap="round" />
        {boca === 'sonrie' ? <path d="M26 14Q42 26 54 8" stroke="#7A2032" strokeWidth={6} fill="none" strokeLinecap="round" /> : boca === 'habla' ? <path d="M26 8Q42 40 56 6Z" fill="#7A2032" /> : <circle cx={44} cy={16} r={8} fill="#7A2032" />}
      </g>
      {brazo(1)}
    </g>
  );
};

/** La agenda que hace la gimnasia. Origen: centro del cuerpo. */
export const Agenda: React.FC<{manos: [P, P]; pies: [P, P]; rot?: number; est?: number; susto?: number; dormida?: boolean; suda?: number; t: number; hojas?: number}> = ({manos, pies, rot = 0, est = 0, susto = 0, dormida, suda = 0, t, hojas = 0}) => {
  const w = 250 * (1 - est * 0.16), h = 320 * (1 + est * 0.3);
  const miembro = (a: P, b: P, L: number, l: 1 | -1, pie?: boolean) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), fino = Math.max(15, 30 * Math.min(1, 300 / d)); return <g><Miembro p={[a, codo(a, b, Math.max(L, d / 2 + 2), l), b]} w={fino} c={T.tinta} s="#150818" l="#7A5A86" />{pie ? <Vol d={`M${b[0] - 26} ${b[1] - 20}h36q44 6 42 34h-80Z`} c={T.coral} s={T.coralS} l={T.coralL} dx={-5} dy={-6} b={4} rim={4} /> : <Vol d={circ(b[0], b[1], 29, 27)} c="#fff" s="#C9B2C4" dx={-5} dy={-5} b={4} />}</g>; };
  return (
    <g>
      {miembro([-w * 0.24, h / 2 - 14], pies[0], 105, 1, true)}{miembro([w * 0.24, h / 2 - 14], pies[1], 105, -1, true)}
      {miembro([-w / 2 + 8, -30], manos[0], 95, 1)}{miembro([w / 2 - 8, -30], manos[1], 95, -1)}
      <g transform={`rotate(${rot})`}>
        <Vol d={rect(-w / 2 + 16, -h / 2 + 12, w, h, 16)} c="#FFF6E4" s="#D2B39A" />{[0, 1, 2].map((i) => <path key={i} d={`M${w / 2 + 6 + i * 4} ${-h / 2 + 30}V${h / 2}`} stroke="#C7A58E" strokeWidth={2} />)}
        <Vol d={rect(-w / 2, -h / 2, w, h, 20)} c={T.violeta} s={T.violetaS} l={T.violetaL} dx={-16} dy={-14} b={12}><path d={`M${-w / 2 + 34} ${-h / 2}V${h / 2}`} stroke={T.violetaS} strokeWidth={6} opacity={0.6} /></Vol>
        {Array.from({length: 7}, (_, i) => <g key={i} transform={`translate(${-w / 2} ${-h / 2 + 34 + (i * (h - 68)) / 6})`}><circle cx={12} r={8} fill="#1D0F45" /><path d="M12 0C-4 -20 -30 -10 -20 6" stroke="#E9DDF2" strokeWidth={8} fill="none" strokeLinecap="round" /></g>)}
        <path d={rect(-w * 0.27, -h * 0.4, w * 0.62, 62, 9)} fill="#FFF6E4" /><text x={w * 0.04} y={-h * 0.4 + 47} textAnchor="middle" fontFamily="Caveat, cursive" fontWeight={700} fontSize={54} fill={T.tinta}>Turnos</text>
        <g transform="translate(14 6)">
          {dormida ? <path d="M-62 0q22 20 44 0M22 0q22 20 44 0" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" /> : [-40, 44].map((x) => <g key={x}><ellipse cx={x} cy={0} rx={26 + susto * 7} ry={30 + susto * 14} fill="#fff" /><circle cx={x + 4 + Math.sin(t * 9) * 5 * susto} cy={2} r={13 - susto * 6} fill={T.tinta} /></g>)}
          {dormida ? <path d="M-10 44q14 10 28 0" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" /> : <path d={susto > 0.5 ? `M-34 62q10 -14 18 0t18 0t18 0t18 0` : 'M-22 56q24 18 48 0'} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        </g>
        {suda > 0 && [0, 1, 2].map((i) => { const u = (t * 1.6 + i / 3) % 1; return <path key={i} transform={`translate(${(i - 1) * 100 + (i ? 30 : -30) * u} ${-h / 2 - 20 - 70 * u + 90 * u * u})`} opacity={suda * (1 - u)} d="M0 -20C14 0 14 14 0 16C-14 14 -14 0 0 -20Z" fill="#8FE0EA" stroke="#fff" strokeWidth={3} />; })}
      </g>
      {hojas > 0 && Array.from({length: 26}, (_, i) => { const a = i * 2.4, r = hojas * (500 + (i * 137) % 900); return <g key={i} transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r + hojas * hojas * 260}) rotate(${i * 50 + hojas * 300}) scale(${1 + hojas * 2.6})`}><path d={rect(-70, -90, 140, 180, 6)} fill={i % 3 ? '#FFF6E4' : '#F3DCC2'} />{[-50, -20, 10, 40].map((y) => <path key={y} d={`M-52 ${y}h${90 - ((i * 31) % 40)}`} stroke="#7A66A8" strokeWidth={6} />)}</g>; })}
    </g>
  );
};
export const Telefono: React.FC<{x: number; y: number; rot?: number; s?: number; vibra?: number; t: number; texto: string; de: string}> = ({x, y, rot = 0, s = 1, vibra = 1, t, texto, de}) => (
  <g transform={`translate(${x + Math.sin(t * 70) * 5 * vibra} ${y}) rotate(${rot + Math.sin(t * 60) * 2.4 * vibra}) scale(${s})`} style={{filter: 'drop-shadow(12px 18px 8px rgba(60,14,40,.4))'}}>
    <Vol d={rect(-105, -190, 210, 380, 34)} c="#33204A" s="#170B26" l="#8E74AE" dx={-7} dy={-7} b={5} /><path d={rect(-90, -174, 180, 348, 22)} fill="#EAF7EC" />
    <circle cx={-52} cy={-126} r={23} fill={T.coral} /><text x={-18} y={-114} fontFamily='"DM Sans", sans-serif' fontWeight={800} fontSize={34} fill={T.tinta}>{de}</text>
    <path d={rect(-76, -84, 152, 128, 18)} fill="#fff" />{texto.split('|').map((l, i) => <text key={l} x={-62} y={-48 + i * 34} fontFamily='"DM Sans", sans-serif' fontWeight={600} fontSize={27} fill={T.tinta}>{l}</text>)}
    <path d={rect(-76, 116, 152, 40, 20)} fill="#D6EBDA" />
  </g>
);
