// «Mesa cuatro» (5/1) — humor. El salero y el pimentero relatan como un partido la comanda de Nati que nunca llega a la cocina.
// Ilustración animada a 12 cuadros por segundo; cámara a 24. Concepto: CONCEPTO.md. Dibujos: dibujo.tsx.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, tw} from '../lib';
import {C, Cliente, Comanda, Mantel, Mesita, Miembro, Nati, Salon, Silla, Sol, Vaso, Vol, circ, codo, rect} from './dibujo';
import BOCAS from './bocas.json';
import Q from './tiempos.json';

loadFont({family: 'Anton', url: staticFile('fonts/anton.woff2'), weight: '400'});
loadFont({family: 'Caveat', url: staticFile('fonts/caveat.woff2'), weight: '700'});
export const MESA_DUR = Math.round(Q.dur * 24);
const a12 = (t: number) => Math.floor(t * 12 + 0.001) / 12;
const boca = (t: number, quien: 'mesa/' | 'mesa2/') => {
  for (const [id, a] of Object.entries(Q.voz)) {
    if (!id.startsWith(quien)) continue;
    const v = (BOCAS as Record<string, number[]>)[id.split('/')[1]];
    const i = Math.floor((t - a) * 24);
    if (i >= 0 && i < v.length) return v[i];
  }
  return 0;
};

// ---------------------------------------------------------------- lienzo
const Lienzo: React.FC<{u: number; children: React.ReactNode; x?: number; y?: number; z?: number; rot?: number; blur?: number; escala?: number}> = ({u, children, x = 0, y = 0, z = 1, rot = 0, blur = 0, escala = 6}) => {
  const seed = Math.floor(u * 6) % 3;
  const id = `pincel${seed}${escala}`;
  return (
    <AbsoluteFill style={{filter: blur ? `blur(${blur}px)` : undefined, transform: `translate(${x}px, ${y}px) scale(${z}) rotate(${rot}deg)`}}>
      <svg width={1080} height={1920} style={{overflow: 'visible', position: 'absolute'}}>
        <defs><filter id={id} filterUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2320}><feTurbulence type="fractalNoise" baseFrequency="0.018 0.026" numOctaves={3} seed={seed + 3} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={escala} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
        <g filter={`url(#${id})`}>{children}</g>
      </svg>
    </AbsoluteFill>
  );
};
const Gouache: React.FC<{u: number}> = ({u}) => {
  const k = Math.floor(u * 4) % 4;
  return <Img src={staticFile('estudio/mesa/gouache.png')} style={{position: 'absolute', left: -50 + (k % 2) * 22, top: -50 + (k >> 1) * 26, width: 1180, height: 2020, mixBlendMode: 'overlay', opacity: 0.95, transform: k === 3 ? 'scaleX(-1)' : undefined}} />;
};
const Vineta: React.FC<{k?: number}> = ({k = 0.55}) => <AbsoluteFill style={{background: `linear-gradient(118deg, rgba(255,214,130,.2) 0%, rgba(255,214,130,0) 42%), radial-gradient(95% 78% at 46% 50%, rgba(45,8,24,0) 52%, rgba(45,8,24,${k}) 100%)`}} />;

// ---------------------------------------------------------------- transmisión
const Marcador: React.FC<{t: number}> = ({t}) => {
  const min = Math.min(47, Math.floor(12 + t * 1.98));
  const cta = t > Q.cuenta + 1.25;
  const pop = cta ? 1 + 0.14 * Math.exp(-(t - Q.cuenta - 1.25) * 6) : 1;
  return (
    <div style={{position: 'absolute', left: 60, top: 208, display: 'flex', alignItems: 'stretch', height: 78, fontFamily: 'Anton', fontSize: 45, lineHeight: '78px', color: '#FFF8E8', filter: 'drop-shadow(0 8px 10px rgba(40,8,20,.5))'}}>
      <div style={{background: C.rojo, padding: '0 22px'}}>MESA 4</div>
      <div style={{background: cta ? '#FFD23F' : '#FFF3D8', color: C.tinta, padding: '0 22px', transform: `scale(${pop})`}}>{cta ? 'PIDIÓ LA CUENTA' : '0 – 0'}</div>
      <div style={{background: C.verde, padding: '0 22px'}}>COCINA</div>
      {!cta && <div style={{background: C.tinta, padding: '0 20px', width: 112, textAlign: 'center', fontVariantNumeric: 'tabular-nums'}}>{min}&apos;</div>}
    </div>
  );
};
/** Relato escrito: cada frase entra con un golpe distinto según cómo se dice. */
const FRASES: {a: number; b: number; l: [string, number, string?][]; seco?: boolean}[] = [
  {a: -0.4, b: 1.58, l: [['¡Sale Nati con la', 88], ['COMANDA DE LA 4!', 134, '#FFD23F']]},
  {a: 1.6, b: 2.42, l: [['¡Esquiva', 100], ['LA SILLA!', 214, '#FFD23F']]},
  {a: 2.45, b: 3.58, l: [['¡La llaman de la ocho!', 100], ['NO ESCUCHA', 176, '#FFD23F']]},
  {a: 3.6, b: 4.48, l: [['¡SIGUE NATI!', 212, '#FFD23F']]},
  {a: 4.55, b: 5.83, l: [['¡Deja el papelito', 98], ['EN LA BARRA!', 186, '#FFD23F']]},
  {a: 5.87, b: 6.93, l: [['¡El', 100], ['VENTILADOR!', 208, '#FFD23F']]},
  {a: 6.97, b: 7.9, l: [['¡CUIDADO EL', 130], ['VENTILADOR!', 208, '#FFD23F']]},
  {a: 7.97, b: 9.43, l: [['¡SE VOLÓ!', 262, '#FFD23F']]},
  {a: 9.5, b: 10.98, l: [['¡Cae en', 104], ['LA SOPA DE LA 2!', 148, '#FFD23F']]},
  {a: 11.6, b: 13.2, l: [['Era una milanesa.', 104]], seco: true},
  {a: 13.65, b: 15.0, l: [['Nada más que', 100], ['una milanesa.', 100]], seco: true},
  {a: 15.4, b: 17.5, l: [['Y la cuatro', 100], ['ya pidió la cuenta.', 100]], seco: true},
];
const Relato: React.FC<{t: number}> = ({t}) => {
  const f = FRASES.find((x) => t >= x.a && t < x.b);
  if (!f) return null;
  return (
    <div style={{position: 'absolute', left: 56, right: 30, top: 318, transform: f.seco ? undefined : 'rotate(-2deg)', transformOrigin: '0 0'}}>
      {f.l.map(([s, z, c], i) => {
        const k = f.seco ? (t >= f.a + i * 0.35 ? 1 : 0) : tw(t, f.a + i * 0.12, f.a + 0.2 + i * 0.12, 0, 1, E.out);
        return <div key={i} style={{fontFamily: 'Anton', fontSize: z, lineHeight: 1.12, letterSpacing: f.seco ? 0 : -1, textTransform: f.seco ? 'none' : undefined, color: c ?? '#FFF8E8', whiteSpace: 'nowrap', opacity: k > 0 ? 1 : 0, transform: f.seco ? undefined : `scale(${1.35 - 0.35 * k})`, transformOrigin: '0 60%', WebkitTextStroke: `16px ${C.tinta}`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 9px 0 rgba(42,22,32,.55))'}}>{s}</div>;
      })}
    </div>
  );
};

// ---------------------------------------------------------------- planos
/** Salón de fondo + gente. px = cuánto se corrió la cámara. */
const Fondo: React.FC<{t: number; u: number; px: number; blur?: number; z?: number; y?: number; gente?: boolean}> = ({t, u, px, blur = 5, z = 1, y = 0, gente = true}) => (
  <Lienzo u={u} blur={blur} z={z} y={y}><g transform={`translate(${-px} 0)`}><Salon t={t} />{gente && <><Cliente x={830} y={1250} k={0} e={0.72} brazo={0.1 + 0.08 * Math.sin(u * 5)} /><Cliente x={1130} y={1250} k={1} mira={-1} e={0.72} brazo={0.12 + 0.08 * Math.sin(u * 4 + 2)} /><g transform="translate(985 1160) scale(.72)"><Mesita x={0} y={0} /></g></>}</g></Lienzo>
);
const Relatores: React.FC<{t: number; u: number; mira: [number, number]; brazos?: number; susto?: number; z?: number; x?: number; y?: number; parpado?: number}> = ({t, u, mira, brazos, susto = 0, z = 1, x = 0, y = 0, parpado}) => {
  const b1 = boca(t, 'mesa/'), b2 = boca(t, 'mesa2/');
  const salta = b1 > 0.55 ? -20 * b1 : 0;
  return (
    <Lienzo u={u} z={z} x={x} y={y}>
      <Mantel />
      <g transform="translate(560 1640) scale(.5)"><Vol d={rect(-90, -150, 180, 170, 12)} c={C.acero} s={C.aceroS} l="#FFF" dx={-20} /><path d="M-70 -140 L-56 -220 L60 -226 L74 -140Z" fill="#FFF8EA" /></g>
      <g transform={`translate(300 ${1800 + salta}) rotate(${-3 + Math.sin(u * 9) * 2.4 * (b1 > 0.1 ? 1 : 0.2)}) scale(.92)`}><Vaso quien="sal" boca={b1} mira={mira} susto={susto} brazos={brazos ?? 0.25 + b1 * 0.6} lat={Math.sin(u * 9)} /></g>
      <g transform={`translate(785 1822) rotate(${2 + (b2 > 0.1 ? Math.sin(u * 4) * 0.8 : 0)}) scale(.86)`}><Vaso quien="pimienta" boca={b2} mira={mira} susto={susto * 0.5} parpado={parpado ?? (susto ? 0.12 : 0.46)} brazos={0.02} lat={0} /></g>
    </Lienzo>
  );
};

const P1: React.FC<{t: number; u: number}> = ({t, u}) => {
  const x = -10 + u * 640;
  return (
    <AbsoluteFill>
      <Fondo t={t} u={u} px={60 + t * 130} />
      <Lienzo u={u}><g transform={`translate(${x} 1440) scale(.98)`}><Nati fase={u * 12.5} /></g></Lienzo>
      <AbsoluteFill><svg width={1080} height={1920}><g transform={`translate(${-60 - t * 130} 0)`}><Sol /></g></svg></AbsoluteFill>
      <Relatores t={t} u={u} mira={[Math.max(-1, Math.min(1, (x - 540) / 420)), -0.75]} y={330 - 40 * E.out(Math.min(1, t / 1.5))} z={0.86} />
    </AbsoluteFill>
  );
};
const P2: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = u - Q.silla;
  const xs = 1260 - l * 1650;
  const j = Math.max(0, 1 - ((xs - 560) / 430) ** 2);
  return (
    <AbsoluteFill>
      <Fondo t={t} u={u} px={420 + l * 900} blur={9} z={1.25} y={-40} />
      <Lienzo u={u} z={1.28} y={-60} rot={-2 + l * 3}>
        <g transform={`translate(${xs} 1665) scale(.98)`}><Silla /></g>
        <g transform={`translate(500 1640) scale(.86) rotate(${-j * 7})`}><Nati fase={j > 0.05 ? 0.35 : u * 13} salto={j * 215} grita={j} /></g>
        {j > 0.1 && Array.from({length: 7}, (_, i) => <path key={i} d={`M${120 - i * 24} ${900 + i * 84} h${-160 - (i * 53) % 130}`} stroke="#FFF3D0" strokeWidth={9} strokeLinecap="round" opacity={0.75} />)}
      </Lienzo>
    </AbsoluteFill>
  );
};
const P3: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = u - Q.ocho;
  const cae = tw(u, Q.ocho + 0.75, Q.ocho + 1.05, 0, 1, E.io);
  const ola = Math.sin(u * 15) * 34 * (1 - cae);
  return (
    <AbsoluteFill>
      <Fondo t={t} u={u} px={900 + l * 260} gente={false} />
      <Lienzo u={u}><g transform={`translate(${-60 + l * 950} 1500) scale(1.05)`}><Nati fase={u * 13} /></g></Lienzo>
      {/* la mesa ocho, en primer plano y de espaldas */}
      <Lienzo u={u} x={-l * 130} z={1.06} y={40}>
        {[[190, 0], [930, 2]].map(([x, k], i) => {
          const m: [number, number] = [x + (i ? -120 : 150) + ola * (i ? -1 : 1), 880 + cae * 760 + i * 70];
          const h: [number, number] = [x + (i ? -70 : 80), 1640];
          return (
            <g key={i}>
              <Miembro p={[h, codo(h, m, 400, i ? 1 : -1), m]} w={118} c={i ? '#A5433B' : '#3F7F8C'} s={i ? '#561A26' : '#1C4454'} l={i ? '#F08F70' : '#94CBCB'} />
              <Miembro p={[[m[0], m[1] + 20], [m[0] + 6, m[1] - 110]]} w={34} c={C.piel} s={C.pielS} l={C.pielL} /><Vol d={circ(m[0], m[1], 66, 62)} c={C.piel} s={C.pielS} l={C.pielL} />
              <Vol d={`M${x - 250} 2000 C${x - 250} 1640 ${x - 130} 1560 ${x} 1560 C${x + 130} 1560 ${x + 250} 1640 ${x + 250} 2000Z`} c={i ? '#A5433B' : '#3F7F8C'} s={i ? '#561A26' : '#1C4454'} l={i ? '#F08F70' : '#94CBCB'} dx={-30} />
              <Vol d={circ(x, 1430, 150, 168)} c={i ? '#8A4A28' : '#DAD3C8'} s={i ? '#3A1B1A' : '#8C8290'} l={i ? '#D08A50' : '#FFFFFF'} dx={-26} dy={-20} />
            </g>
          );
        })}
        <g transform="translate(560 1830) scale(1.35)"><path d="M0 60 V-90" stroke={C.aceroS} strokeWidth={14} /><Vol d={circ(0, -150, 84)} c={C.mostaza} s="#B26A22" l="#FFE9A8" /><text y={-112} fontFamily="Anton" fontSize={108} textAnchor="middle" fill={C.tinta}>8</text></g>
      </Lienzo>
    </AbsoluteFill>
  );
};
const P4: React.FC<{t: number; u: number}> = ({t, u}) => (
  <AbsoluteFill>
    <Fondo t={t} u={u} px={1000} blur={14} z={1.3} />
    <Relatores t={t} u={u} mira={[0.9, -0.3]} brazos={0.95} z={1.55 + 0.12 * (t - Q.sigue)} x={330} y={-470} />
  </AbsoluteFill>
);
const Barra: React.FC<{t: number; u: number; viento?: number}> = ({t, u, viento = 0}) => {
  const l = u - Q.barra;
  const baja = tw(u, Q.barra, Q.barra + 0.28, 0, 1, E.out), sube = tw(u, Q.barra + 0.55, Q.barra + 0.85, 0, 1, E.in);
  const m: [number, number] = [530 + sube * 730, 640 + baja * 560 - sube * 260];
  const linea = tw(t, Q.barra + 0.62, Q.barra + 0.95, 0, 1, E.out);
  return (
    <AbsoluteFill>
      <Lienzo u={u} blur={10} z={1.7} y={320}><g transform="translate(-2310 0)"><Salon t={t} /></g></Lienzo>
      <Lienzo u={u} z={1 + l * 0.03}>
        <Vol d="M-100 1130 H1180 V1420 H-100Z" c="#E9B26A" s="#8A4A2A" l="#FFF0BC" dy={-60} dx={0} b={40}>{[1168, 1215, 1290, 1370].map((y, i) => <path key={y} d={`M-100 ${y} Q300 ${y + 18 - i * 9} 640 ${y} T1200 ${y + 6}`} stroke="#B9763C" strokeWidth={6} fill="none" opacity={0.6} />)}</Vol>
        <Vol d="M-100 1420 H1180 V2000 H-100Z" c="#8A3B2A" s="#431621" l="#E58A58" dy={24} dx={0}>{[20, 330, 640, 950].map((x) => <path key={x} d={rect(x - 60, 1500, 250, 420, 8)} fill="none" stroke="#54201F" strokeWidth={16} />)}</Vol>
        <g transform="translate(150 1205)"><ellipse cx={20} cy={4} rx={110} ry={20} fill="#4A1C24" opacity={0.4} style={{filter: 'blur(9px)'}} /><Vol d="M-66 0 L-78 -150 Q0 -170 78 -150 L66 0 Q0 16 -66 0Z" c="#FFF8E8" s="#C6A08C" l="#FFF" /><ellipse cx={0} cy={-150} rx={74} ry={14} fill="#4A2418" /><path d="M76 -122 C130 -124 124 -44 70 -48" stroke="#E8D2BC" strokeWidth={17} fill="none" /></g>
        {/* la comanda queda en la barra */}
        {baja > 0.85 && <g transform={`translate(${430} ${1105 - viento * 30}) rotate(${-7 - viento * 14 + (viento ? Math.sin(u * 40) * 4 : 0)}) skewX(${-16}) scale(1.28 ${0.86 + viento * 0.16})`}><ellipse cx={110} cy={272} rx={120} ry={14} fill="#4A1C24" opacity={0.35} style={{filter: 'blur(8px)'}} /><Comanda w={200} /></g>}
        {baja <= 0.85 && <g transform={`translate(${m[0] - 150} ${m[1] - 60}) rotate(-8)`}><Comanda w={256} /></g>}
        {sube < 1 && <g>
          <Miembro p={[[1240, m[1] - 420], [m[0] + 210, m[1] - 120], [m[0] + 90, m[1] - 10]]} w={128} c={C.piel} s={C.pielS} l={C.pielL} />
          {[-48, -10, 28, 64].map((k, i) => <Miembro key={i} p={[[m[0] + 60, m[1] + k * 0.5], [m[0] - 40 + i * 6, m[1] + k], [m[0] - 96 + i * 18, m[1] + 40 + k * 0.9]]} w={44} c={C.piel} s={C.pielS} l={C.pielL} />)}
          <Vol d={circ(m[0] + 66, m[1], 86, 74)} c={C.piel} s={C.pielS} l={C.pielL} dx={-14} dy={-14} b={12} />
        </g>}
      </Lienzo>
      {linea > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <path d={`M740 1290 H${740 + linea * 270}`} stroke="#FFD23F" strokeWidth={12} strokeDasharray="28 14" /><path d="M740 1250 V1330 M1010 1250 V1330" stroke="#FFD23F" strokeWidth={12} opacity={linea} />
          <text x={1014} y={1440} fontFamily="Anton" fontSize={74} fill="#FFD23F" stroke={C.tinta} strokeWidth={14} paintOrder="stroke" opacity={linea} textAnchor="end">40 cm para la cocina</text>
        </svg>
      )}
    </AbsoluteFill>
  );
};
const P5: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = u - Q.ventilador;
  const g = -32 + 32 * E.io(Math.min(1, l / 0.55));
  const cx = 540, cy = 1130;
  const sx = Math.cos((g * Math.PI) / 180);
  return (
    <AbsoluteFill>
      <Lienzo u={u} blur={11} z={1.5} y={180}><g transform="translate(-1500 0)"><Salon t={t} /></g></Lienzo>
      <Lienzo u={u} z={1.04 + l * 0.14} y={l * 16}>
        <Vol d={`M${cx - 34} ${cy + 330} L${cx - 30} 1720 H${cx + 30} L${cx + 34} ${cy + 330}Z`} c={C.acero} s={C.aceroS} l="#FFF" /><Vol d={`M${cx - 230} 1800 Q${cx - 210} 1700 ${cx} 1690 Q${cx + 210} 1700 ${cx + 230} 1800Z`} c={C.verdeL} s={C.verdeS} l="#C9F2CE" />
        <g transform={`translate(${cx - Math.sin((g * Math.PI) / 180) * 60} ${cy}) scale(${sx} 1)`}>
          <Vol d={circ(44, 20, 392)} c="#38303A" s="#1E1520" /><circle r={384} fill="#7FB6A8" opacity={0.35} />
          {[0, 1, 2, 3].flatMap((k) => [0, 1, 2].map((e) => <g key={`${k}${e}`} transform={`rotate(${k * 90 + u * 1180 - e * 15})`} opacity={[0.95, 0.4, 0.2][e]}><Vol d="M20 -46 C90 -190 60 -330 150 -330 C260 -310 250 -120 52 26Z" c={C.verdeL} s={C.verdeS} l="#D6FFE0" /></g>))}
          {[384, 330, 276, 222, 168].map((r) => <g key={r}><circle r={r} fill="none" stroke="#5E6673" strokeWidth={r === 384 ? 26 : 9} cx={4} cy={4} /><circle r={r} fill="none" stroke="#F2F2EA" strokeWidth={r === 384 ? 17 : 5} /></g>)}
          {Array.from({length: 24}, (_, i) => <path key={i} d="M0 -100 Q22 -240 0 -384" transform={`rotate(${i * 15})`} stroke="#E3E4DC" strokeWidth={5} fill="none" />)}
          <Vol d={circ(0, 0, 104)} c={C.rojo} s={C.rojoS} l="#FF9A78" /><text y={22} textAnchor="middle" fontFamily="Anton" fontSize={62} fill="#FFF3D6">TURBO</text>
        </g>
        {l > 0.4 && Array.from({length: 9}, (_, i) => { const p = ((l * 2.6 + i * 0.23) % 1); return <path key={i} d={`M${540 + (i - 4) * 90 * (0.8 + p)} ${1130 + ((i * 71) % 9 - 4) * 70 * (0.6 + p * 1.4)} q40 -26 80 0 t80 0 t80 0`} stroke="#FFFBEA" strokeWidth={11} strokeLinecap="round" fill="none" opacity={(1 - p) * 0.85} transform={`translate(${-110} 0)`} />; })}
      </Lienzo>
    </AbsoluteFill>
  );
};
const P6: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = t - Q.susto;
  return (
    <AbsoluteFill>
      <Fondo t={t} u={u} px={1100} blur={14} z={1.3} />
      <Relatores t={t} u={u} mira={[Math.sin(u * 40) * 0.12, -0.1]} susto={1} brazos={1.05} z={1.22 + l * 0.25} x={0} y={-90 - l * 70} />
    </AbsoluteFill>
  );
};
const vuelo = (l: number): [number, number, number] => { const k = Math.min(1, l / 1.5); return [330 + 420 * Math.sin(k * 5.2 + 0.2) * (0.6 + 0.4 * k), 1290 - 430 * Math.sin(k * Math.PI * 0.92) + 110 * Math.sin(k * 9), l * 330]; };
const P7: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = u - Q.vuela;
  const [x, y, g] = vuelo(l);
  return (
    <AbsoluteFill>
      <Fondo t={t} u={u} px={1250 - l * 760} blur={7} z={1.16} />
      <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>{Array.from({length: 13}, (_, i) => { const q = l - i * 0.05; if (q < 0) return null; const p = vuelo(q); return <circle key={i} cx={p[0] + 90} cy={p[1]} r={17 - i} fill="#FFD23F" opacity={0.95 - i * 0.06} />; })}</svg>
      <Lienzo u={u}><g transform={`translate(${x + 90} ${y}) rotate(${g * 0.42}) scale(${1.45 * Math.cos((g * Math.PI) / 260)} 1.45) translate(-100 -135)`}><Comanda w={200} /></g></Lienzo>
      <Relatores t={t} u={u} mira={[Math.max(-1, Math.min(1, (x - 450) / 330)), -1]} susto={0.6} brazos={1} z={0.92} y={300} />
    </AbsoluteFill>
  );
};
const LETRAS = 'OTRAVEZSUMAPDOCEREMILANESAQUEUNKHORA'.split('');
const P8: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = u - Q.sopa, s = u - Q.plop;
  const k = Math.min(1, l / (Q.plop - Q.sopa));
  const cx = 540, cy = 1190;
  const diluye = s > 0 ? Math.min(1, s / 1.15) : 0;
  return (
    <AbsoluteFill>
      <Lienzo u={u} z={1.02 + 0.05 * (t - Q.sopa)}>
        <g transform="translate(0 0)">{Array.from({length: 12 * 20}, (_, i) => { const a = i % 12, b = Math.floor(i / 12); return <rect key={i} x={-60 + a * 104} y={-60 + b * 104} width={105} height={105} fill={(a & 1) + (b & 1) === 2 ? '#B32C2A' : (a & 1) + (b & 1) ? '#DE7A66' : '#FFF0DA'} />; })}</g>
        <ellipse cx={cx + 60} cy={cy + 70} rx={510} ry={505} fill="#3A0D12" opacity={0.55} style={{filter: 'blur(26px)'}} />
        <Vol d={circ(cx, cy, 495)} c="#FFFDF4" s="#D2B4A8" l="#FFFFFF" dx={-34} dy={-30} b={26} /><circle cx={cx} cy={cy} r={452} fill="none" stroke={C.verde} strokeWidth={11} /><circle cx={cx + 8} cy={cy + 10} r={378} fill="#A57A6C" opacity={0.6} style={{filter: 'blur(9px)'}} />
        <Vol d={circ(cx, cy, 366)} c="#F0952E" s="#B4501C" l="#FFD884" dx={26} dy={24} b={40} rim={14}>
          {s > 0 && [0, 0.18, 0.4].map((d) => { const q = Math.max(0, s - d); return <circle key={d} cx={cx} cy={cy} r={60 + q * 420} fill="none" stroke="#FFE0A0" strokeWidth={18 * Math.exp(-q * 2)} opacity={q > 0 ? Math.exp(-q * 1.8) : 0} />; })}
          {LETRAS.map((c, i) => {
            const a = i * 2.39996 + u * 0.12, r = 60 + Math.sqrt(i / 36) * 285;
            let x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, rot = i * 47 + Math.sin(u * 3 + i) * 6;
            if (i < 7) { const q = E.io(Math.max(0, Math.min(1, (s - 0.35) / 0.55))); const tx = cx - 205 + i * 62 + (i > 3 ? 40 : 0), ty = cy + 228 - Math.abs(i - 3) * 9; x += (tx - x) * q; y += (ty - y) * q; rot *= 1 - q; }
            else if (s > 0) { const e2 = 1 + 0.22 * Math.min(1, s * 3); x = cx + (x - cx) * e2; y = cy + (y - cy) * e2 - (y > cy + 90 ? Math.min(1, s * 2) * -40 : 0); }
            return <g key={i} opacity={i >= 7 && y > cy + 130 ? 1 - Math.max(0, Math.min(1, s * 3)) : 1} transform={`translate(${x} ${y}) rotate(${rot})`}><text textAnchor="middle" y={26} x={4} fontFamily={SANS} fontWeight={800} fontSize={i < 7 ? 76 : 56} fill="#8A3A14" opacity={0.6}>{c}</text><text textAnchor="middle" y={20} fontFamily={SANS} fontWeight={800} fontSize={i < 7 ? 76 : 56} fill="#FFEDB8">{c}</text></g>;
          })}
          <path d={`M${cx - 290} ${cy - 130} A318 318 0 0 1 ${cx - 90} ${cy - 304}`} stroke="#FFF6D6" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.75} />
        </Vol>
        <g transform="translate(1010 1230) rotate(8)"><ellipse cx={14} cy={-160} rx={62} ry={96} fill="#3A0D12" opacity={0.4} style={{filter: 'blur(9px)'}} /><Vol d={circ(0, -180, 58, 92)} c={C.acero} s={C.aceroS} l="#FFF" /><Vol d={rect(-15, -100, 30, 560, 14)} c={C.acero} s={C.aceroS} l="#FFF" dx={-6} /></g>
        {/* la comanda cae y se despinta */}
        <ellipse cx={cx + 90 * (1 - k)} cy={cy + 60 * (1 - k)} rx={150 - 20 * k} ry={170 - 20 * k} fill="#5A1C0C" opacity={s > 0 ? 0 : 0.2 + 0.25 * k} style={{filter: `blur(${34 - 22 * k}px)`}} />
        <g transform={`translate(${cx + (1 - k) * -300 * Math.cos(l * 5)} ${cy - 60 - (1 - k) * 640}) rotate(${-14 + (1 - k) * 210}) scale(${1.32 + (1 - k) * 1.1 - Math.max(0, 0.12 * Math.exp(-s * 7) * (s > 0 ? 1 : 0))}) translate(-100 -135)`} opacity={1 - 0.12 * diluye}><Comanda w={200} tinta={1 - diluye * 0.82} mojada={s > 0 ? 1 : 0} /></g>
        {s > 0 && s < 0.7 && Array.from({length: 15}, (_, i) => { const a = i * 0.42 + 0.2, r = 170 + s * (520 + (i * 97) % 340); return <g key={i} transform={`translate(${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r - 180 * Math.sin((s / 0.7) * Math.PI)})`}><Vol d={circ(0, 0, 13 + (i * 7) % 24)} c="#F0952E" s="#B4501C" l="#FFE6A8" dx={-5} dy={-5} b={2} /></g>; })}
      </Lienzo>
    </AbsoluteFill>
  );
};
const P9: React.FC<{t: number; u: number}> = ({t, u}) => (
  <AbsoluteFill>
    <Fondo t={t} u={u} px={620} blur={8} />
    <AbsoluteFill><svg width={1080} height={1920}><g transform="translate(-340 0)"><Sol k={0.8} /></g></svg></AbsoluteFill>
    <Relatores t={t} u={u} mira={[0.05, 0.02]} brazos={0} y={-20} z={1.02} parpado={u > 12.95 && u < 13.12 ? 1 : 0.5} />
  </AbsoluteFill>
);
const P10: React.FC<{t: number; u: number}> = ({t, u}) => (
  <AbsoluteFill>
    <Fondo t={t} u={u} px={1500} blur={16} z={1.3} />
    <Relatores t={t} u={u} mira={[0, 0]} z={1.95 + 0.05 * (t - Q.cerca)} x={-500} y={-590} parpado={u > 14.7 && u < 14.86 ? 1 : 0.5} />
  </AbsoluteFill>
);
const P11: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = u - Q.cuenta;
  const g = u * 15;
  const h: [number, number] = [606, 1200];
  const m: [number, number] = [770 + Math.sin(g) * 46 + ((l * 60) % 70), 850 + Math.cos(g * 1.7) * 20];
  return (
    <AbsoluteFill>
      <Fondo t={t} u={u} px={1000} gente={false} blur={6} />
      {/* la mesa cuatro pide la cuenta en el aire */}
      <Lienzo u={u} y={90}>
        <g transform="translate(560 1290) scale(1.12)"><Cliente x={-30} y={0} k={0} brazo={-1} /></g>
        <Miembro p={[h, codo(h, m, 225, -1), m]} w={58} c="#3F7F8C" s="#1C4454" l="#94CBCB" /><Vol d={circ(m[0], m[1] - 6, 42)} c={C.piel} s={C.pielS} l={C.pielL} /><Miembro p={[[m[0], m[1] - 14], [m[0] + 34, m[1] - 40]]} w={24} c={C.piel} s={C.pielS} />
        <path d={'M' + Array.from({length: 26}, (_, i) => { const q = u - i * 0.03; const a = q * 15; const ll = q - Q.cuenta; return `${812 + Math.sin(a) * 46 + ((Math.max(0, ll) * 60) % 70)} ${798 + Math.cos(a * 1.7) * 20}`; }).join('L')} stroke="#FFFBEA" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
        <Mesita x={650} y={1250} n="4" />
      </Lienzo>
      <Relatores t={t} u={u} mira={l < 0.35 ? [0.05, 0.05] : [0.15, -1]} brazos={0} z={0.9} y={330} parpado={0.42} />
    </AbsoluteFill>
  );
};
const Final: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = t - Q.fin;
  const p = (a: number, d = 0.32) => tw(t, Q.fin + a, Q.fin + a + d, 0, 1, E.out);
  const bal = 7 * Math.exp(-l * 1.1) * Math.sin(l * 6) + 1.5 * Math.sin(l * 2.2);
  return (
    <AbsoluteFill style={{background: '#EBC183'}}>
      <Lienzo u={u}>
        <rect x={-200} y={-200} width={1500} height={2400} fill="#EFC487" /><path d="M-200 -200 H620 L1300 1500 V2200 H700Z" fill="#FFE3A6" opacity={0.75} style={{filter: 'blur(26px)'}} />
        <rect x={-200} y={1500} width={1500} height={700} fill={C.verdeS} />{Array.from({length: 48}, (_, i) => <rect key={i} x={-100 + (i % 12) * 111} y={1530 + Math.floor(i / 12) * 111} width={105} height={105} rx={6} fill={(i * 37) % 11 > 5 ? '#2C6D5A' : '#235C4E'} />)}
        <Vol d="M-200 1470 H1300 V1526 H-200Z" c={C.madera} s={C.maderaS} l="#F0A661" dy={-14} />
        <path d="M-40 250 Q540 372 1120 240" stroke="#5A3A2A" strokeWidth={9} fill="none" />
        <g transform={`translate(540 306) rotate(${bal})`}>
          <g opacity={0.4} transform="translate(26 34)" style={{filter: 'blur(12px)'}}><rect x={-145} y={10} width={290} height={385} fill="#5A2A1C" /></g>
          <g transform="translate(-145 0)"><Comanda w={290} tinta={0.72} mojada={1} /><circle cx={214} cy={292} r={40} fill="#D98232" opacity={0.6} style={{filter: 'blur(4px)'}} /><circle cx={60} cy={350} r={24} fill="#D98232" opacity={0.55} style={{filter: 'blur(3px)'}} /></g>
          <Vol d="M-17 -40 H17 L13 52 H-13Z" c={C.maderaL} s={C.maderaS} l="#FFE0A0" dx={-7} />
          {[0, 0.8].map((d) => { const q = ((l + d) % 1.6) / 1.6; return <path key={d} d="M0 -14 C12 4 14 16 0 18 C-14 16 -12 4 0 -14Z" transform={`translate(${70 - d * 130} ${408 + q * q * 900})`} fill="#E08A30" opacity={q < 0.95 ? 1 : 0} />; })}
        </g>
        <g transform="translate(250 1850) scale(.5)"><Vaso quien="sal" boca={0} mira={[0.7, -1]} brazos={0.1} /></g><g transform="translate(850 1860) scale(.47)"><Vaso quien="pimienta" boca={0} mira={[-0.7, -0.7]} parpado={0.4} brazos={0.02} /></g>
      </Lienzo>
      <div style={{position: 'absolute', left: 0, right: 0, top: 830, textAlign: 'center', color: C.tinta, fontFamily: 'Anton'}}>
        <div style={{fontSize: 178, lineHeight: 1.08, transform: `scale(${1.3 - 0.3 * p(0.02)})`, opacity: p(0.02) > 0 ? 1 : 0, color: C.rojo}}>MANDÁSELO</div>
        <div style={{fontSize: 86, lineHeight: 1.22, opacity: p(0.24)}}>a alguien que labure<br />en gastronomía.</div>
        <div style={{marginTop: 54, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: p(0.6)}}>
          <svg viewBox="0 0 48 48" width={84} height={84} style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#663ADA" /><path d={ISO_B} stroke="#382078" /></g></svg>
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 78, letterSpacing: -3, color: '#2A1B3D'}}>Ítera</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PLANOS: [number, React.FC<{t: number; u: number}>][] = [[0, P1], [Q.silla, P2], [Q.ocho, P3], [Q.sigue, P4], [Q.barra, Barra], [Q.ventilador, P5], [Q.susto, P6], [Q.vuela, P7], [Q.sopa, P8], [Q.seco, P9], [Q.cerca, P10], [Q.cuenta, P11], [Q.fin, Final]];

export const Mesa: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const u = a12(t);
  const Plano = [...PLANOS].reverse().find(([a]) => t >= a - 0.001)![1];
  const fin = t >= Q.fin;
  return (
    <AbsoluteFill style={{background: '#3A1B1A', overflow: 'hidden'}}>
      <Plano t={t} u={u} />
      <Vineta k={fin ? 0.3 : 0.55} />
      <Gouache u={u} />
      {!fin && <Marcador t={t} />}
      {!fin && <Relato t={t} />}
      {t < 2.4 && <div style={{position: 'absolute', left: 60, top: 150, fontFamily: SANS, fontWeight: 700, fontSize: 31, color: '#FFF8E8', background: 'rgba(42,22,32,.86)', padding: '5px 16px', borderRadius: 6}}>Caso de ejemplo: el bodegón de Nati</div>}
      {withAudio && Object.entries(Q.voz).map(([id, a]) => <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/${id}.wav`)} /></Sequence>)}
      {withAudio && <Audio src={staticFile('estudio/mesa/sonido.wav')} volume={0.8} />}
    </AbsoluteFill>
  );
};
