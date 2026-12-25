// «Lo pesado» (10/1) — caso de ejemplo para gimnasios y clubes. Hierro en 3D (scripts/estudio/pesado.py) y un forzudo de tiza
// hecho con una sola línea que se desarma y se vuelve sistema. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, tw} from '../lib';
import {contorno, GARABATO, mezclaLinea, mezclaPose, P, PISO, Pose, rectangulo, trazo} from './linea';
import Q from './tiempos.json';

loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});
export const PESADO_DUR = Math.round(Q.dur * 24);
const D = 'estudio/pesado';
const LETRA = '"Permanent Marker", cursive';
const TIZA = '#F4F0E8';
const VIOLETA = '#B79CFF';
const PIEL = '#E8A982';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Grano de tiza: agujerea el trazo y le tuerce el borde. Cambia 8 veces por segundo, como dibujado cuadro a cuadro. */
const Filtros: React.FC<{u: number}> = ({u}) => {
  const s = Math.floor(u * 8) % 4;
  return (
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <defs>
        {[['tiza', 5, -1.05, 4.6], ['tizaFina', 3, -0.7, 3.6], ['frotado', 14, -1.15, 4.0]].map(([id, d, b, m]) => (
          <filter key={id as string} id={id as string} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={3 + s} result="onda" />
            <feDisplacementMap in="SourceGraphic" in2="onda" scale={d as number} xChannelSelector="R" yChannelSelector="G" result="t" />
            <feTurbulence type="fractalNoise" baseFrequency={id === 'frotado' ? '0.10 0.55' : '0.62'} numOctaves={3} seed={11 + s} result="g" />
            <feColorMatrix in="g" type="matrix" values={`0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${m} ${b}`} result="masc" />
            <feComposite in="t" in2="masc" operator="in" />
          </filter>
        ))}
      </defs>
    </svg>
  );
};

const Linea: React.FC<{d: string; k?: number; w?: number; color?: string; o?: number}> = ({d, k = 1, w = 13, color = TIZA, o = 1}) => k <= 0 ? null : (
  <path d={d} pathLength={1} strokeDasharray={k < 1 ? '1 1.1' : undefined} strokeDashoffset={k < 1 ? 1 - k : undefined} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);

/** Texto escrito con tiza, de izquierda a derecha, renglón por renglón. */
const Escrito: React.FC<{u: number; a: number; renglones: string[]; x?: number; y: number; size: number; d?: number; color?: string; rot?: number; centro?: boolean}> = ({u, a, renglones, x = 80, y, size, d = 0.35, color = TIZA, rot = 0, centro}) => u < a ? null : (
  <div style={{position: 'absolute', left: centro ? 0 : x, width: centro ? 1080 : undefined, top: y, textAlign: centro ? 'center' : 'left', fontFamily: LETRA, fontSize: size, lineHeight: 1.12, color, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%', filter: 'url(#tizaFina)', whiteSpace: 'nowrap'}}>
    {renglones.map((r, i) => {
      const k = tw(u, a + i * d * 0.8, a + i * d * 0.8 + d, 0, 1, E.io);
      return <div key={i} style={{clipPath: `inset(-20% ${(1 - k) * 100}% -20% -5%)`}}>{r}</div>;
    })}
  </div>
);

// ---------------------------------------------------------------- poses
const BAJO: Pose = {cadera: [540, 1440], hombro: [540, 1262], rI: [408, 1500], rD: [672, 1500], pI: [432, PISO], pD: [648, PISO], cI: [392, 1400], cD: [688, 1400], mI: [372, 1500], mD: [708, 1500], cab: [540, 1130], giro: 0};
const ARRIBA: Pose = {cadera: [540, 1392], hombro: [540, 1160], rI: [472, 1520], rD: [608, 1520], pI: [440, PISO], pD: [640, PISO], cI: [366, 1010], cD: [714, 1010], mI: [352, 850], mD: [728, 850], cab: [540, 1018], giro: 0};
const TIRA_: Pose = {cadera: [540, 1372], hombro: [540, 1196], rI: [420, 1478], rD: [660, 1478], pI: [432, PISO], pD: [648, PISO], cI: [404, 1330], cD: [676, 1330], mI: [396, 1470], mD: [684, 1470], cab: [540, 1062], giro: 0};
const DEDO: Pose = {cadera: [540, 1392], hombro: [540, 1160], rI: [482, 1522], rD: [606, 1522], pI: [456, PISO], pD: [640, PISO], cI: [368, 1262], cD: [712, 1048], mI: [452, 1356], mD: [672, 890], cab: [528, 1022], giro: -5};

type Cara = 'feliz' | 'fuerza' | 'susto';
/** Lo que va adentro del contorno: musculosa frotada, vincha, ojos y bigote. */
const Detalle: React.FC<{p: Pose; cara: Cara; u: number; o?: number}> = ({p, cara, u, o = 1}) => {
  const [x, y] = p.cab;
  const {hombro: h, cadera: q} = p;
  const parpadea = u % 1.9 < 0.09;
  const remera = `M${h[0] - 64} ${h[1] - 28} C${h[0] - 40} ${h[1] + 34} ${h[0] + 40} ${h[1] + 34} ${h[0] + 64} ${h[1] - 28} L${h[0] + 96} ${h[1] + 46} C${h[0] + 74} ${(h[1] + q[1]) / 2} ${q[0] + 66} ${q[1] - 60} ${q[0] + 78} ${q[1] - 22} L${q[0] - 78} ${q[1] - 22} C${q[0] - 66} ${q[1] - 60} ${h[0] - 74} ${(h[1] + q[1]) / 2} ${h[0] - 96} ${h[1] + 46} Z`;
  const cej = cara === 'fuerza' ? 13 : cara === 'susto' ? -12 : -3;
  return (
    <g opacity={o}>
      <clipPath id="piernas"><rect x={q[0] - 112} y={q[1] - 24} width={224} height={Math.max(20, (p.rI[1] - q[1]) * 0.62 + 44)} /></clipPath>
      <clipPath id="pies"><rect x={200} y={PISO - 60} width={700} height={80} /></clipPath>
      <path d={trazo(contorno(p), true)} fill="#17151f" opacity={0.55} />
      <g filter="url(#frotado)">
        <path d={trazo(contorno(p), true)} fill={PIEL} opacity={0.62} />
        <path d={trazo(contorno(p), true)} fill={PIEL} opacity={0.35} transform="translate(5 3)" />
        <g clipPath="url(#piernas)"><path d={trazo(contorno(p), true)} fill="#4E63C9" opacity={0.95} /></g>
        <g clipPath="url(#pies)"><path d={trazo(contorno(p), true)} fill={TIZA} opacity={0.75} /></g>
        <path d={remera} fill="#8E63F0" opacity={0.95} />
        <path d={remera} fill={VIOLETA} opacity={0.5} transform="translate(-4 4)" />
      </g>
      <g filter="url(#tizaFina)">
        <Linea d={`M${h[0] - 64} ${h[1] - 28} C${h[0] - 40} ${h[1] + 34} ${h[0] + 40} ${h[1] + 34} ${h[0] + 64} ${h[1] - 28}`} w={8} color={VIOLETA} />
        <Linea d={`M${q[0] - 78} ${q[1] - 22} Q${q[0]} ${q[1] - 8} ${q[0] + 78} ${q[1] - 22}`} w={8} color={VIOLETA} />
        <g transform={`rotate(${p.giro} ${x} ${y})`}>
          <path d={`M${x - 74} ${y - 42} Q${x} ${y - 64} ${x + 74} ${y - 42} L${x + 77} ${y - 14} Q${x} ${y - 36} ${x - 77} ${y - 14} Z`} fill="#E5533F" opacity={0.9} />
          <Linea d={`M${x + 74} ${y - 30} q34 ${4 + Math.sin(u * 5) * 7} 46 34 M${x + 74} ${y - 26} q22 18 20 46`} w={9} color="#E5533F" />
          <Linea d={`M${x - 34} ${y - 78} q4 -34 26 -30 q-10 14 4 24 q4 -36 34 -30 q-14 14 -4 32`} w={9} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <Linea d={`M${x + s * 74} ${y - 4} q${s * 24} -6 ${s * 20} 16 q${s * -4} 18 ${s * -22} 14`} w={9} />
              {cara === 'fuerza' ? <Linea d={`M${x + s * 42} ${y + 1} L${x + s * 18} ${y + 11} L${x + s * 42} ${y + 20}`} w={8} />
                : <ellipse cx={x + s * 28} cy={y + 9} rx={cara === 'susto' ? 11 : 7.5} ry={parpadea ? 1.5 : cara === 'susto' ? 13 : 10} fill={cara === 'susto' ? 'none' : TIZA} stroke={TIZA} strokeWidth={cara === 'susto' ? 6 : 0} />}
              <Linea d={`M${x + s * 44} ${y - 13 - cej * 0.4} L${x + s * 16} ${y - 11 + cej}`} w={8} />
            </g>
          ))}
          <path d={`M${x} ${y + 33} C${x - 14} ${y + 24} ${x - 40} ${y + 30} ${x - 60} ${y + 18} C${x - 56} ${y + 46} ${x - 22} ${y + 54} ${x} ${y + 42} C${x + 22} ${y + 54} ${x + 56} ${y + 46} ${x + 60} ${y + 18} C${x + 40} ${y + 30} ${x + 14} ${y + 24} ${x} ${y + 33} Z`} fill={TIZA} />
          {cara === 'feliz' && <Linea d={`M${x - 15} ${y + 59} Q${x} ${y + 69} ${x + 15} ${y + 59}`} w={7} />}
          {cara === 'susto' && <ellipse cx={x} cy={y + 63} rx={9} ry={10} fill="none" stroke={TIZA} strokeWidth={6} />}
          {cara === 'fuerza' && <Linea d={`M${x - 20} ${y + 62} l10 -7 l10 7 l10 -7 l10 7`} w={6} />}
        </g>
      </g>
    </g>
  );
};

const BW = 1120, BH = (BW * 760) / 1500, UN = BW / 15;                         // px por unidad del render de la barra
const altoCentro = (juego: string, k: number) => (juego === 'carga' ? 1.9 * (k / 8) : 1.9 * (k / 8) * 0.8) * 0.55 * UN;
/** Barra 3D con el centro en (x, y): donde la agarra Fede. */
const Barra: React.FC<{juego: 'real' | 'carga' | 'sola'; k?: number; x?: number; y: number; rot?: number; o?: number}> = ({juego, k = 0, x = 540, y, rot = 0, o = 1}) => (
  <Img src={staticFile(`${D}/barra/${juego}${k}.png`)} style={{position: 'absolute', left: x - BW / 2, top: y - BH / 2 + altoCentro(juego, k), width: BW, height: BH, transform: `rotate(${rot}deg)`, opacity: o, filter: 'brightness(1.25) drop-shadow(0 26px 16px rgba(0,0,0,.55))'}} />
);

const Pared: React.FC<{x?: number; y?: number; z?: number; children: React.ReactNode}> = ({x = 0, y = 0, z = 1, children}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#1d1b26'}}>
    <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${z})`, transformOrigin: '50% 72%'}}>
      <Img src={staticFile(`${D}/fondo.png`)} style={{position: 'absolute', width: 1080, height: 1920}} />
      {children}
    </AbsoluteFill>
  </AbsoluteFill>
);
const Lienzo: React.FC<{children: React.ReactNode; f?: string}> = ({children, f = 'tiza'}) => <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><g filter={f ? `url(#${f})` : undefined}>{children}</g></svg>;

/** Nube de magnesia. */
const Polvo: React.FC<{u: number; a: number; x: number; y: number; r: number; seed: string; n?: number}> = ({u, a, x, y, r, seed, n = 26}) => {
  const l = u - a;
  if (l < 0 || l > 1.1) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const g = random(seed + i) * Math.PI * 2;
        const v = r * (0.75 + 0.75 * random(seed + 'v' + i)) * (1 - Math.exp(-l * 5));
        const t = 60 + 150 * random(seed + 't' + i) + l * 130;
        return <div key={i} style={{position: 'absolute', left: x + Math.cos(g) * v - t / 2, top: y + Math.sin(g) * v * 0.8 - t / 2, width: t, height: t, borderRadius: '50%', opacity: 0.42 * Math.exp(-l * 3.6), background: 'radial-gradient(circle, rgba(244,240,232,.8) 0%, rgba(244,240,232,.25) 45%, rgba(244,240,232,0) 70%)'}} />;
      })}
      {Array.from({length: 34}, (_, i) => {
        const g = random(seed + 'p' + i) * Math.PI * 2;
        const v = r * (0.9 + 1.5 * random(seed + 'q' + i)) * (1 - Math.exp(-l * 4));
        const s = 4 + 10 * random(seed + 's' + i);
        return <div key={`p${i}`} style={{position: 'absolute', left: x + Math.cos(g) * v, top: y + Math.sin(g) * v * 0.8 + 300 * l * l, width: s, height: s * 0.7, background: TIZA, transform: `rotate(${g * 90 + l * 300}deg)`, opacity: Math.max(0, 1 - l * 1.3)}} />;
      })}
    </>
  );
};

// ---------------------------------------------------------------- planos
const Disco: React.FC<{u: number; a: number; i: number; renglones: string[]; size?: number; escribe?: number; y?: number}> = ({u, a, i, renglones, size = 150, escribe = 0.1, y = 215}) => {
  const l = u - a;
  const f = Math.max(0, Math.min(17, Math.floor(l * 24)));
  const sac = l > 0.18 ? Math.exp(-(l - 0.18) * 11) * 20 : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#111'}}>
      <AbsoluteFill style={{transform: `translate(${Math.sin(l * 95) * sac}px, ${Math.cos(l * 81) * sac}px) scale(${1.04 + l * 0.05})`}}>
        <Img src={staticFile(`${D}/frames/${String(i * 18 + f).padStart(4, '0')}.png`)} style={{width: '100%', height: '100%'}} />
        <Polvo u={l} a={0.18} x={540} y={1010} r={520} seed={`d${i}`} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(12,10,18,.78) 0%, rgba(12,10,18,.5) 22%, rgba(12,10,18,0) 40%)'}} />
      <Escrito u={l} a={escribe} renglones={renglones} y={y} size={size} d={0.26} rot={-2} />
    </AbsoluteFill>
  );
};

const Fede: React.FC<{u: number}> = ({u}) => {
  const l = u - Q.fede;
  const dib = tw(u, Q.fede, Q.fede + 0.95, 0, 1, E.io);
  const alza = tw(u, Q.alza, Q.alza + 0.42, 0, 1, E.back);
  const mes = u > Q.mes;
  const respira = Math.sin(u * 3) * 4;
  let p = mezclaPose(BAJO, ARRIBA, alza);
  // salta en el lugar, sin despeinarse
  const baila = !mes && u > Q.alza + 0.6 ? Math.abs(Math.sin((u - Q.alza - 0.6) * 6.4)) * 16 : 0;
  p = {...p, hombro: [540, p.hombro[1] - respira - baila * 0.6], cab: [540, p.cab[1] - respira * 1.4 - baila], mI: [p.mI[0], p.mI[1] - baila * 1.4], mD: [p.mD[0], p.mD[1] - baila * 1.4]};
  const barra = p.mI[1] + 2;
  const z = lerp(1.22, 1.0, tw(u, Q.fede, Q.alza + 0.4, 0, 1, E.io)) + 0.03 * tw(u, Q.mes, Q.d1, 0, 1, E.io);
  return (
    <Pared z={z}>
      <Lienzo><Linea d={`M-60 ${PISO} C 120 ${PISO - 6} 260 ${PISO + 5} ${BAJO.pI[0] - 74} ${PISO - 4}`} k={tw(u, Q.fede - 0.1, Q.fede + 0.16, 0.2, 1)} w={12} /><Linea d={`M${BAJO.pD[0] + 74} ${PISO - 4} C 860 ${PISO + 4} 980 ${PISO - 5} 1150 ${PISO}`} k={tw(u, Q.fede + 0.7, Q.fede + 1.05)} w={12} /></Lienzo>
      <Lienzo f=""><Detalle p={p} cara={mes ? 'susto' : 'feliz'} u={u} o={tw(u, Q.fede + 0.62, Q.fede + 1.0)} /></Lienzo>
      <Barra juego="real" k={u < Q.alza || u > Q.alza + 0.55 ? 0 : 1} y={barra} />
      <Lienzo><Linea d={trazo(contorno(p))} k={dib} w={14} /></Lienzo>
      {!mes && <Escrito u={u} a={Q.fede + 0.12} renglones={['Fede']} y={215} size={230} rot={-3} />}
      {!mes && <Escrito u={u} a={Q.fede + 0.55} renglones={['tiene un gimnasio']} x={96} y={452} size={76} color={VIOLETA} rot={-3} />}
      {!mes && u > Q.alza + 0.2 && <Escrito u={u} a={Q.alza + 0.3} renglones={['120 kg']} x={700} y={585} size={96} rot={5} color="#FFD25E" />}
      {!mes && l > 0.3 && <div style={{position: 'absolute', left: 86, top: 1790, fontFamily: SANS, fontWeight: 600, fontSize: 34, color: 'rgba(244,240,232,.75)'}}>Caso de ejemplo</div>}
      {mes && (
        <>
          <Escrito u={u} a={Q.mes + 0.1} renglones={['Fin de mes']} y={215} size={150} rot={-2} />
          <Lienzo>
            <Linea d="M390 446 L692 438 L700 716 L384 722 Z" k={tw(u, Q.mes + 0.25, Q.mes + 0.65)} w={12} />
            <Linea d="M388 506 L694 500 M470 420 L470 470 M612 416 L612 466" k={tw(u, Q.mes + 0.5, Q.mes + 0.8)} w={11} />
          </Lienzo>
          <Escrito u={u} a={Q.mes + 0.6} renglones={['31']} x={452} y={500} size={186} color="#FF6B57" d={0.25} />
          <Lienzo f="tizaFina">{[0, 1, 2].map((i) => <Linea key={i} d={`M${640 + i * 26} ${964 + i * 26} q 10 16 0 26 q -12 -8 0 -26`} k={tw(u, Q.mes + 0.4 + i * 0.12, Q.mes + 0.6 + i * 0.12)} w={6} color="#8FD3FF" />)}</Lienzo>
        </>
      )}
    </Pared>
  );
};

const Nadie: React.FC<{u: number}> = ({u}) => {
  const l = u - Q.nadie;
  const fuerza = tw(u, Q.nadie + 0.15, Q.nadie + 1.35, 0, 1, E.io);
  const cae = tw(u, Q.cae, Q.cae + 0.34, 0, 1, E.in);
  const tem = (s: string, a: number) => (random(`${s}${Math.floor(u * 20)}`) - 0.5) * 2 * a * fuerza * (1 - cae);
  const k = Math.round(lerp(1, 5, fuerza) * (1 - cae));
  const base = PISO - 2.25 * UN;                                              // la barra apoyada: los discos tocan el piso
  const sube = altoCentro('carga', k) * 1.0;
  const y = base - sube;
  const p: Pose = {...TIRA_, hombro: [540 + tem('h', 7), 1196 - 26 * fuerza + tem('hy', 5)], cab: [540 + tem('c', 9), 1056 - 40 * fuerza + tem('cy', 6)], mI: [396, y], mD: [684, y], cI: [402, 1330 - 30 * fuerza], cD: [678, 1330 - 30 * fuerza], cadera: [540, 1372 - 14 * fuerza], giro: tem('g', 5)};
  const linea = mezclaLinea(contorno(p), GARABATO, cae);
  return (
    <Pared z={1.0 + 0.06 * fuerza - 0.06 * cae} x={tem('x', 5)} y={tem('y', 4)}>
      <Lienzo><Linea d={`M-60 ${PISO} C 120 ${PISO - 6} 260 ${PISO + 5} 358 ${PISO - 4} M722 ${PISO - 4} C 860 ${PISO + 4} 980 ${PISO - 5} 1150 ${PISO}`} w={12} /></Lienzo>
      <Lienzo f=""><Detalle p={p} cara="fuerza" u={u} o={1 - Math.min(1, cae * 2.5)} /></Lienzo>
      <Barra juego="carga" k={k} y={y} />
      <Lienzo>
        <Linea d={trazo(linea)} w={14} />
        {fuerza > 0.35 && cae === 0 && [-1, 1].map((s) => [0, 1, 2].map((i) => <Linea key={`${s}${i}`} d={`M${540 + s * (110 + i * 6)} ${p.cab[1] - 40 + i * 34} l${s * (30 + 12 * random(`r${i}${Math.floor(u * 8)}`))} ${-16 + i * 14}`} w={9} color="#FFD25E" />))}
      </Lienzo>
      <Escrito u={l} a={0.1} renglones={['Eso no lo', 'levanta nadie.']} y={215} size={132} d={0.32} rot={-2} />
      <Polvo u={u} a={Q.cae + 0.3} x={540} y={1600} r={330} seed="plop" />
    </Pared>
  );
};

const FILAS = [
  {p: 'PAGOS', c: '#D8432F', g: 'Al día', v: '84', s: 'se anotan al pagar'},
  {p: 'DEUDAS', c: '#C98A0E', g: 'Vencidas', v: '8', s: 'aviso enviado'},
  {p: 'ALTAS', c: '#1F8A62', g: 'Nuevos', v: '5', s: 'con ficha y plan'},
  {p: 'FALTAS', c: '#2B62C4', g: 'Sin venir', v: '3', s: 'hace dos semanas'},
];
const TX = 210, TY = 478, TW_ = 660, TH = 1120;
const Sistema: React.FC<{u: number}> = ({u}) => {
  const arma = tw(u, Q.tel - 0.12, Q.tel + 0.5, 0, 1, E.io);
  const ui = tw(u, Q.tel + 0.4, Q.tel + 0.62);
  const linea = mezclaLinea(GARABATO, rectangulo(TX, TY, TW_, TH, 84), arma);
  const base = PISO - 2.25 * UN;
  const baja = tw(u, Q.tel + 0.9, Q.tel + 1.5, 0, 1, E.io);
  const av = tw(u, Q.aviso, Q.aviso + 0.45, 0, 1, E.io);
  return (
    <Pared z={lerp(1.0, 1.04, tw(u, Q.tel, Q.dedo, 0, 1, E.io))}>
      <Lienzo><Linea d={`M-60 ${PISO} C 220 ${PISO - 8} 760 ${PISO + 6} 1150 ${PISO}`} w={12} /></Lienzo>
      <Barra juego="sola" y={base} o={1 - baja} />
      {ui > 0 && (
        <div style={{position: 'absolute', left: TX + 6, top: TY + 6, width: TW_ - 12, height: TH - 12, borderRadius: 78, overflow: 'hidden', opacity: ui, background: '#F6F3FC', boxShadow: '0 40px 80px rgba(0,0,0,.55)', fontFamily: SANS, color: '#1B1226'}}>
          <div style={{background: '#663ADA', color: '#fff', padding: '56px 46px 34px'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span style={{fontWeight: 600, fontSize: 30, opacity: 0.85}}>Gimnasio de Fede · ejemplo</span>
              <svg width={40} height={30} viewBox="0 0 40 30"><g stroke="#fff" strokeWidth={4} strokeLinecap="round"><path d="M4 5 H36 M4 15 H36 M4 25 H26" /></g></svg>
            </div>
            <div style={{fontWeight: 800, fontSize: 68, letterSpacing: -3, marginTop: 12}}>Socios de enero</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 20}}>
              <div style={{flex: 1, height: 16, borderRadius: 9, background: 'rgba(255,255,255,.28)'}}><div style={{width: `${lerp(20, 91, tw(u, Q.tel + 1.2, Q.aviso, 0, 1, E.io))}%`, height: 16, borderRadius: 9, background: '#FFD25E'}} /></div>
              <span style={{fontWeight: 800, fontSize: 34, fontVariantNumeric: 'tabular-nums'}}>{Math.round(lerp(20, 91, tw(u, Q.tel + 1.2, Q.aviso, 0, 1, E.io)))} %</span>
            </div>
          </div>
        </div>
      )}
      {/* los discos salen de la barra y se vuelven renglones */}
      {FILAS.map((f, i) => {
        const a = Q.tel + 0.5 + i * 0.2;
        const k = tw(u, a, a + 0.45, 0, 1, E.io);
        const lado = i < 2 ? -1 : 1;
        const x0 = 540 + lado * (4.35 + (i === 0 || i === 3 ? 1.66 : 0.62)) * UN;
        const w = lerp(1.0 * UN, 584, k), h = lerp(4.5 * UN, 164, k);
        const cx = lerp(x0, 540, k), cy = lerp(base, TY + 402 + i * 184, k) - Math.sin(k * Math.PI) * 240;
        const listo = tw(u, a + 0.5, a + 0.75);
        const n = Math.round(Number(f.v) * tw(u, a + 0.4, a + 1.0, 0, 1, E.out));
        const late = i === 1 ? av * (1 - tw(u, Q.aviso + 0.5, Q.aviso + 0.9)) : 0;
        return (
          <div key={f.p} style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: lerp(18, 34, k), background: k < 1 ? f.c : '#fff', boxShadow: k < 1 ? '0 20px 30px rgba(0,0,0,.4)' : `0 8px 24px rgba(56,32,120,.14), 0 0 0 ${late * 9}px rgba(201,138,14,.4)`, overflow: 'hidden', transform: `rotate(${Math.sin(k * Math.PI) * lado * 14}deg)`, fontFamily: SANS}}>
            {k < 1 ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><span style={{fontWeight: 900, fontSize: 62, color: '#F6F1E6', transform: `rotate(${-90 * (1 - Math.min(1, k * 1.6))}deg)`}}>{f.p}</span></div> : (
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 30px 0 0', color: '#1B1226'}}>
                <div style={{width: 22, height: '100%', background: f.c, marginRight: 26}} />
                <div style={{flex: 1}}><div style={{fontWeight: 800, fontSize: 48, letterSpacing: -2}}>{f.g}</div><div style={{fontWeight: 500, fontSize: 31, color: '#6B6280', display: 'flex', alignItems: 'center', gap: 10, opacity: 0.25 + 0.75 * listo}}>
                  <svg width={28} height={28} viewBox="0 0 28 28"><path d="M4 15 L11 22 L25 6" fill="none" stroke={f.c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - listo} /></svg>{f.s}</div></div>
                <span style={{fontWeight: 800, fontSize: 84, letterSpacing: -4, color: f.c, fontVariantNumeric: 'tabular-nums'}}>{n}</span>
              </div>
            )}
          </div>
        );
      })}
      <Lienzo><Linea d={trazo(linea)} w={15} /></Lienzo>
      {/* el aviso sale solo: una línea lo lleva */}
      {av > 0 && (
        <>
          <Lienzo><Linea d="M838 1066 C 960 1050 1010 960 930 900 C 860 850 820 940 900 950 C 990 960 1010 860 960 800" k={av} w={10} color="#FFD25E" /></Lienzo>
          <div style={{position: 'absolute', right: 46, top: 560, width: 640, transform: `scale(${tw(u, Q.aviso + 0.3, Q.aviso + 0.62, 0, 1, E.back)}) rotate(2deg)`, transformOrigin: '88% 100%', background: '#DDF6D2', borderRadius: '40px 40px 8px 40px', padding: '28px 36px 30px', boxShadow: '0 26px 50px rgba(0,0,0,.5)', fontFamily: SANS, color: '#1B1226'}}>
            <div style={{fontWeight: 600, fontSize: 42, lineHeight: 1.22, letterSpacing: -1}}>¡Hola, Sofi! Te dejamos el link para la cuota de enero.</div>
            <div style={{fontWeight: 600, fontSize: 28, color: '#4E7A40', marginTop: 10, textAlign: 'right'}}>enviado solo · 9:00</div>
          </div>
        </>
      )}
      {u < Q.aviso - 0.05 ? <Escrito u={u} a={Q.tel + 0.25} renglones={['Las cuotas', 'se anotan solas.']} y={205} size={118} d={0.35} rot={-1.5} /> : <Escrito u={u} a={Q.aviso + 0.02} renglones={['El aviso', 'sale solo.']} y={205} size={118} d={0.3} rot={-1.5} />}
    </Pared>
  );
};

const Dedo: React.FC<{u: number}> = ({u}) => {
  const k = tw(u, Q.dedo, Q.dedo + 0.42, 0, 1, E.io);
  const bal = Math.sin(u * 2.6) * 2.4;
  const p: Pose = {...DEDO, hombro: [540, 1160 - Math.sin(u * 3) * 4], cab: [528, 1022 - Math.sin(u * 3) * 6], mD: [672 + bal * 3, 890]};
  const linea = mezclaLinea(rectangulo(TX, TY, TW_, TH, 84), contorno(p), k);
  const cae = tw(u, Q.dedo + 0.22, Q.dedo + 0.5, 0, 1, E.in);
  const yB = lerp(200, 806, cae) + (u > Q.dedo + 0.5 ? -Math.abs(Math.sin((u - Q.dedo - 0.5) * 9)) * 40 * Math.exp(-(u - Q.dedo - 0.5) * 5) : 0);
  const club = u >= Q.club;
  return (
    <Pared z={1.0 + 0.03 * tw(u, Q.dedo, Q.dur, 0, 1)}>
      <Lienzo><Linea d={`M-60 ${PISO} C 120 ${PISO - 6} 260 ${PISO + 5} 382 ${PISO - 4} M714 ${PISO - 4} C 860 ${PISO + 4} 980 ${PISO - 5} 1150 ${PISO}`} w={12} /></Lienzo>
      <Lienzo f=""><Detalle p={p} cara="feliz" u={u} o={tw(u, Q.dedo + 0.3, Q.dedo + 0.55)} /></Lienzo>
      <Lienzo>
        <Linea d={trazo(linea)} w={14} />
        <Linea d={`M${p.mD[0] - 8} ${p.mD[1] - 26} L${p.mD[0] - 4} ${yB + 14} M${p.mD[0] + 14} ${p.mD[1] - 22} L${p.mD[0] + 10} ${yB + 14}`} k={tw(u, Q.dedo + 0.35, Q.dedo + 0.5)} w={11} />
      </Lienzo>
      <Barra juego="real" x={p.mD[0]} y={yB} rot={bal} o={cae > 0 ? 1 : 0} />
      {!club && <Escrito u={u} a={Q.dedo + 0.15} renglones={['Y lo pesado,', 'en la barra.']} y={205} size={128} d={0.32} rot={-1.5} />}
      {club && (
        <>
          <Escrito u={u} a={Q.club} renglones={['Escribinos']} y={165} size={92} color={VIOLETA} rot={-2} centro d={0.25} />
          <Escrito u={u} a={Q.club + 0.2} renglones={['CLUB']} y={218} size={300} centro d={0.45} rot={-1.5} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1722, display: 'none'}} />
        </>
      )}
    </Pared>
  );
};

const Firma: React.FC<{u: number}> = ({u}) => {
  const a = Q.club + 0.55;
  return u < a ? null : (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1478, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: -140, height: 640, background: 'linear-gradient(to bottom, rgba(18,15,28,0), rgba(18,15,28,.92) 26%, rgba(18,15,28,.96))', opacity: tw(u, a, a + 0.3)}} />
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 22}}>
        <svg viewBox="0 0 48 48" width={96} height={96} style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round">
          <path d={ISO_A} stroke="#9D7BFF" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(u, a, a + 0.5, 0, 1, E.io)} /><path d={ISO_B} stroke="#C9B3FF" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(u, a + 0.12, a + 0.62, 0, 1, E.io)} /></g></svg>
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 92, letterSpacing: -4, color: '#F4F0FC', opacity: tw(u, a + 0.15, a + 0.45)}}>Ítera</span>
      </div>
      <div style={{position: 'relative', fontFamily: SANS, fontWeight: 600, fontSize: 42, letterSpacing: -1, color: '#F4F0FC', marginTop: 10, opacity: tw(u, a + 0.35, a + 0.65)}}>Sistemas a medida para gimnasios y clubes</div>
    </div>
  );
};

export const Pesado: React.FC<{withAudio?: boolean}> = ({withAudio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const u = f / fps;
  return (
    <AbsoluteFill style={{background: '#14121c'}}>
      <Filtros u={u} />
      {u < Q.fede ? <Disco u={u} a={-0.09} i={0} renglones={['¿Qué es lo más', 'pesado de un', 'gimnasio?']} size={122} escribe={0.16} y={190} />
        : u < Q.d1 ? <Fede u={u} />
        : u < Q.d2 ? <Disco u={u} a={Q.d1 - 0.08} i={1} renglones={['¿Quién pagó?']} size={142} />
        : u < Q.d3 ? <Disco u={u} a={Q.d2 - 0.08} i={2} renglones={['¿Quién debe?']} size={142} />
        : u < Q.d4 ? <Disco u={u} a={Q.d3 - 0.08} i={3} renglones={['¿Quién', 'se anotó?']} size={150} />
        : u < Q.nadie ? <Disco u={u} a={Q.d4 - 0.08} i={4} renglones={['¿Quién dejó', 'de venir?']} size={142} />
        : u < Q.tel - 0.12 ? <Nadie u={u} /> : u < Q.dedo ? <Sistema u={u} /> : <Dedo u={u} />}
      <Firma u={u} />
      <AbsoluteFill style={{background: 'radial-gradient(75% 65% at 50% 52%, rgba(0,0,0,0) 60%, rgba(8,5,16,.45) 100%)', pointerEvents: 'none'}} />
      {withAudio && <Audio src={staticFile(`${D}/fx.wav`)} />}
      {withAudio && <Audio src={staticFile(`${D}/musica.wav`)} volume={0.5} />}
      {withAudio && Object.entries(Q.voz).map(([k, a]) => <Sequence key={k} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/pesado/${k}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};
