// «El turno de las diez» (19/1): corto animado. Nueve alumnas, seis camillas, y una agenda que hace la gimnasia por todos.
// Elenco: dibujo.tsx. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import '../../brand';
import {E, Grano, ISO_A, ISO_B, SANS, tw} from '../lib';
import {Vol, rect} from '../mesa/dibujo';
import {Acostada, Agenda, Camilla, Cenital, Figura, Look, P, T, Telefono, look} from './dibujo';
import Q from './tiempos.json';

export const TURNO_DUR = Math.round(Q.dur * 24);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mez = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const SERIF = '"Instrument Serif", serif';
const CARO: Look = {piel: ['#F1AE82', '#B9604F', '#FFD9AE'], pelo: ['#C2572F', '#7A2A30', '#F29A56'], ropa: [T.petroleo, T.petroleoS, T.petroleoL], calza: ['#3B2A5C', '#1D1236', '#6B5596'], rodete: true};
const CAMAS: P[] = [[205, 640], [540, 640], [875, 640], [205, 1370], [540, 1370], [875, 1370]];
const Svg: React.FC<{children: React.ReactNode; tr?: string}> = ({children, tr}) => <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: 1080, height: 1920, overflow: 'visible', transform: tr}}>{children}</svg>;

/** Piso de madera visto desde el techo, con la luz de los ventanales. */
const Piso: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-400} y={-400} width={1900} height={2800} fill={T.piso} />
    {Array.from({length: 17}, (_, i) => <g key={i}><rect x={-400 + i * 112} y={-400} width={108} height={2800} fill={i % 3 === 0 ? '#EDA96F' : i % 3 === 1 ? '#F4BC86' : '#EFB07A'} />{[0, 1, 2, 3].map((j) => <path key={j} d={`M${-400 + i * 112} ${-300 + j * 760 + (i * 311) % 700}h108`} stroke={T.pisoS} strokeWidth={4} />)}</g>)}
    <g opacity={0.55} transform={`translate(${t * 6} 0)`}>{[-250, 330, 910].map((y, i) => <path key={y} d={`M-420 ${y + 200}L1500 ${y - 420}V${y - 60}L-420 ${y + 560}Z`} fill={i === 1 ? '#FFE3A8' : '#FFD79A'} style={{mixBlendMode: 'screen'}} />)}</g>
  </g>
);
/** Carrera: vuelta alrededor de las camillas. */
const vuelta = (u: number): {p: P; a: number} => {
  const f = (v: number): P => { const c = Math.cos(v), s = Math.sin(v), n = 0.5; return [540 + 500 * Math.sign(c) * Math.abs(c) ** n, 1005 + 810 * Math.sign(s) * Math.abs(s) ** n]; };
  const p = f(u), q = f(u + 0.03);
  return {p, a: (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + 90};
};
const Rotulo: React.FC<{t: number; a: number; y: number; children: React.ReactNode; s?: number; sale?: number; c?: string; x?: number; al?: 'center' | 'left'; placa?: boolean}> = ({t, a, y, children, s = 120, sale = 999, c = '#fff', x = 0, al = 'center', placa = true}) => t < a || t > sale + 0.3 ? null : (
  <div style={{position: 'absolute', left: x, right: 0, top: y, textAlign: al, fontFamily: SANS, fontWeight: 800, fontSize: s, letterSpacing: -s * 0.045, lineHeight: 1.02, color: c, textShadow: placa ? undefined : '0 5px 0 rgba(90,20,50,.35), 0 12px 40px rgba(70,14,44,.55)', opacity: tw(t, a, a + 0.12) * (1 - tw(t, sale, sale + 0.2)), transform: `translateY(${tw(t, a, a + 0.3, 46, 0, E.back)}px)`}}>{placa ? <span style={{display: 'inline-block', background: T.tinta, padding: `${s * 0.06}px ${s * 0.3}px ${s * 0.14}px`, borderRadius: s * 0.3, boxShadow: '0 18px 40px rgba(60,10,40,.45)'}}>{children}</span> : children}</div>
);

const Uno: React.FC<{t: number}> = ({t}) => {
  const c = Q.corren, zoom = lerp(1.16, 1.0, tw(t, 0, 1.6, 0, 1, E.io)) + tw(t, Q.caro - 0.5, Q.caro + 0.3, 0, 1.6, E.in);
  const giro = lerp(-5, 0, tw(t, 0, 2));
  return (
    <AbsoluteFill style={{background: T.piso}}>
      <Svg tr={`scale(${zoom}) rotate(${giro}deg)`}>
        <Piso t={t} />
        {CAMAS.map(([x, y], i) => <Camilla key={i} x={x} y={y} u={t > c + 0.75 ? t * 5 + i : undefined} />)}
        {Array.from({length: 9}, (_, i) => {
          const base = -0.6 + (i / 9) * Math.PI * 2, w = (v: number) => vuelta(base + v * 1.35 + Math.sin(v * 3 + i) * 0.05);
          const k = tw(t, c + i * 0.02, c + 0.55 + i * 0.02, 0, 1, E.io), de = w(Math.min(t, c));
          if (i % 3 !== 2) {                                                                  // seis llegan
            const n = [0, 1, -1, 2, 3, -1, 4, 5, -1][i], cama = CAMAS[[2, 5, 4, 3, 0, 1][n]];
            if (t > c + 0.72) return <Acostada key={i} x={cama[0]} y={cama[1]} k={look(i)} u={t * 5 + [2, 5, 4, 3, 0, 1][n]} />;
            const p = mez(de.p, [cama[0], cama[1] + 60], k); return <Cenital key={i} x={p[0]} y={p[1]} a={lerp(de.a, 0, k)} fase={t * 21 + i * 2} k={look(i)} s={1.12 + Math.sin(k * Math.PI) * 0.35} />;
          }
          const fin: P = [[375, 1000], [540, 1040], [712, 990]][(i - 2) / 3] as P, p = mez(de.p, fin, k), listo = t > c + 0.62;
          return <g key={i}><Cenital x={p[0] + (listo ? Math.sin(t * 40) * 4 * Math.exp(-(t - c - 0.62) * 5) : 0)} y={p[1]} a={lerp(de.a, [-24, 8, 30][(i - 2) / 3], k)} fase={t * 21 + i} quieta={listo} brazos={listo ? tw(t, c + 0.7, c + 0.95, 0, 1, E.back) : 0} k={look(i)} s={1.12} />
            {listo && <text x={p[0] + 6} y={p[1] - 112} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={116} fill={T.violeta} stroke="#fff" strokeWidth={16} paintOrder="stroke" transform={`rotate(${[-9, 3, 10][(i - 2) / 3]} ${p[0]} ${p[1]}) scale(1)`} opacity={tw(t, c + 0.75, c + 0.85)}>?</text>}</g>;
        })}
      </Svg>
      <Rotulo t={t} a={-1} y={838} s={142} sale={c - 0.05}>9 alumnas</Rotulo>
      <Rotulo t={t} a={Q.seis} y={1022} s={142} sale={c - 0.05}>6 camillas</Rotulo>
      {t > c + 0.7 && <div style={{position: 'absolute', left: 0, right: 0, top: 232, display: 'flex', justifyContent: 'center', opacity: tw(t, c + 0.7, c + 0.85) * (1 - tw(t, Q.caro - 0.3, Q.caro))}}><div style={{background: T.tinta, color: T.sol, fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: -3, padding: '2px 44px 10px', borderRadius: 30, boxShadow: '0 18px 40px rgba(60,10,40,.45)'}}>9<span style={{opacity: Math.floor(t * 2.5) % 2 ? 1 : 0.25}}>:</span>58</div></div>}
    </AbsoluteFill>
  );
};

/** Estudio de frente: ventanal, plantas, espejo. par: corrimiento de cámara. */
const Estudio: React.FC<{t: number; par: number; tarde?: number}> = ({t, par, tarde = 0}) => (
  <g>
    <defs>
      <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={tarde ? '#6B4BB8' : '#8FD0D6'} /><stop offset=".55" stopColor={tarde ? '#F58A6A' : '#FFE7B8'} /><stop offset="1" stopColor={tarde ? '#FFD07A' : '#FFD39A'} /></linearGradient>
      <linearGradient id="paredG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={tarde ? '#D98577' : '#F9D8AE'} /><stop offset="1" stopColor={tarde ? '#7D3F66' : '#E2A07C'} /></linearGradient>
    </defs>
    <rect x={-300} y={-200} width={1700} height={1800} fill="url(#paredG)" />
    <g transform={`translate(${par * -0.3} 0)`}>
      <rect x={90} y={210} width={760} height={900} fill="url(#cielo)" />
      <circle cx={tarde ? 330 : 640} cy={tarde ? 760 : 400} r={tarde ? 120 : 74} fill={tarde ? '#FFE9A6' : '#FFF6D2'} style={{filter: `drop-shadow(0 0 60px ${T.sol})`}} />
      {Array.from({length: 9}, (_, i) => <path key={i} d={rect(70 + i * 92, 860 - ((i * 73) % 190), 86, 300)} fill={tarde ? '#5A3478' : '#6DA6AE'} opacity={0.75} />)}{Array.from({length: 26}, (_, i) => <rect key={i} x={88 + (i % 9) * 92 + (i * 13) % 40} y={880 + ((i * 47) % 190)} width={12} height={17} fill={T.sol} opacity={tarde ? 0.9 : 0.3} />)}
      {[90, 340, 600, 836].map((x) => <rect key={x} x={x} y={200} width={20} height={920} fill={T.maderaS} />)}{[200, 520, 1100].map((y) => <rect key={y} x={78} y={y} width={790} height={18} fill={T.maderaS} />)}
    </g>
    <rect x={-300} y={1400} width={1700} height={800} fill={tarde ? '#A55355' : '#E79B69'} /><rect x={-300} y={1388} width={1700} height={26} fill={T.maderaS} opacity={0.65} />
    {Array.from({length: 11}, (_, i) => <path key={i} d={`M${540 + (i - 5) * 130} 1414L${540 + (i - 5) * 330} 1960`} stroke={tarde ? '#7D3550' : '#C97B54'} strokeWidth={5} opacity={0.6} />)}
    <path d={`M${110 - par * 0.3} 1414L${860 - par * 0.3} 1414L${1240 - par * 0.3} 1960H${240 - par * 0.3}Z`} fill={T.sol} opacity={tarde ? 0.4 : 0.34} style={{filter: 'blur(10px)'}} />
    {/* planta */}
    <g transform={`translate(${980 - par * 0.5} 1440)`}>{[-62, -38, -14, 12, 38, 60].map((r, i) => <g key={r} transform={`rotate(${r + Math.sin(t * 1.3 + i) * 2}) translate(0 -120)`}><Vol d="M0 60C-52 -40 -46 -190 0 -300C46 -190 52 -40 0 60Z" c={i % 2 ? '#2F8A74' : '#23705F'} s="#123F47" l="#7CC9A4" dx={-9} b={6} /><path d="M0 40V-270" stroke="#123F47" strokeWidth={4} opacity={0.6} /></g>)}<Vol d="M-92 -120H92L70 60H-70Z" c="#FFF2DC" s="#C98F84" l="#fff" /></g>
  </g>
);
const Dos: React.FC<{t: number}> = ({t}) => {
  const g = Q.agenda, u = Q.una, o = Q.otra, r = Q.tercera, x = Q.revienta;
  const par = (t - Q.caro) * 14, res = Math.sin(t * 2.6) * 0.5 + 0.5;
  // Caro da la clase: equilibrio en una pierna, tranquila
  const baja = tw(t, g - 0.2, g + 0.45, 0, 1, E.io), b1 = tw(t, Q.caro + 1.15, Q.caro + 1.6, 0, 1, E.io), b2 = tw(t, Q.caro + 2.55, Q.caro + 3.0, 0, 1, E.io);
  const gira = Math.cos((b1 + b2) * Math.PI), salto = Math.sin(b1 * Math.PI) + Math.sin(b2 * Math.PI);   // cambia de lado con un saltito
  const k1 = tw(t, u - 0.05, u + 0.3, 0, 1, E.back), k2 = tw(t, o - 0.05, o + 0.3, 0, 1, E.back), k3 = tw(t, r - 0.05, r + 0.35, 0, 1, E.back), est = (k1 + k2 + k3) / 3;
  const tiem = est * est * 7, ax = 610 + Math.sin(t * 47) * tiem, ay = lerp(2300, 1110, tw(t, g, g + 0.5, 0, 1, E.back)) + Math.cos(t * 41) * tiem;
  const rel = (p: P): P => [p[0] - ax, p[1] - ay], calma = (i: number): P => [i ? 190 : -190, -70 + Math.sin(t * 7 + i * 3) * 22];
  const hojas = tw(t, x, x + 0.85, 0, 1, (v) => v);
  return (
    <AbsoluteFill style={{background: T.pared}}>
      <Svg tr={`scale(${lerp(1.06, 1.16, tw(t, u, x, 0, 1, E.io)) + lerp(0, 0.09, tw(t, Q.caro, g - 0.2)) * (1 - baja)}) translateX(${-par * 0.5}px)`}>
        <Estudio t={t} par={par} />
        <g transform={`translate(${lerp(540, 236, baja)} ${lerp(1600, 1462, baja)}) scale(${lerp(1.44, 0.84, baja)})`} opacity={1}>
          <ellipse cx={0} cy={8} rx={210} ry={24} fill="#7A2A3E" opacity={0.4} style={{filter: 'blur(8px)'}} />
          <Vol d={rect(-230, -2, 460, 24, 12)} c={T.coral} s={T.coralS} l={T.coralL} />
          <g transform={`translate(0 ${-salto * 80}) scale(${Math.abs(gira) < 0.12 ? 0.12 * Math.sign(gira || 1) : gira} 1)`}><Figura k={CARO} lp={157} H={[0, -330]} S={[lerp(40, 58, res), -520]} C={[lerp(58, 82, res), -622]} giro={lerp(0, 6, res)} manos={[[-150, lerp(-560, -600, res)], [lerp(236, 262, res), lerp(-560, -590, res)]]} pies={[[-lerp(250, 292, res), lerp(-290, -340, res)], [8, -22]]} pieRot={[-168, 0]} rod={[-1, 1]} codos={[1, -1]} boca={t < g ? 'habla' : 'sonrie'} ojos={t > g + 0.4 ? 'cerrados' : 'abiertos'} /></g>
        </g>
        {t > u - 0.3 && <Telefono t={t} x={lerp(-260, 236, tw(t, u - 0.3, u))} y={560} rot={-10} vibra={1} s={1.02} de="Sol" texto="¿Hay lugar|a las 10?" />}
        {t > o - 0.3 && <Telefono t={t} x={lerp(1360, 960, tw(t, o - 0.3, o))} y={470} rot={9} vibra={1} s={1.02} de="Mica" texto="Hoy no|llego :(" />}
        {t > r - 0.3 && <g transform={`translate(${lerp(1400, 930, tw(t, r - 0.3, r))} 1640) rotate(6)`} style={{filter: 'drop-shadow(10px 14px 8px rgba(60,14,40,.4))'}}><path d={rect(-140, -130, 280, 260, 6)} fill="#FFE06B" /><text x={-112} y={-52} fontFamily="Caveat, cursive" fontWeight={700} fontSize={62} fill={T.tinta}>¡Llamar</text><text x={-112} y={14} fontFamily="Caveat, cursive" fontWeight={700} fontSize={62} fill={T.tinta}>a Juli!</text><path d="M-108 50h170" stroke={T.coral} strokeWidth={9} strokeLinecap="round" /></g>}
        {t > g && t < x + 0.9 && <g transform={`translate(${ax} ${ay})`}>
          <ellipse cx={0} cy={1640 - ay} rx={200} ry={26} fill="#5E1A38" opacity={0.4} style={{filter: 'blur(9px)'}} />
          <g opacity={hojas > 0.12 ? 0 : 1}><Agenda t={t} est={est} rot={lerp(Math.sin(t * 5) * 3, -9, est)} susto={tw(t, o, r + 0.3)} suda={tw(t, u + 0.4, o)} manos={[mez(calma(0), rel([271, 700]), k1), mez(calma(1), rel([925, 640]), k2)]} pies={[rel([lerp(540, 470, est), 1640]), mez(rel([680, 1640]), rel([800, 1610]), k3)]} /></g>
          {hojas > 0 && <Agenda t={t} manos={[[0, 0], [0, 0]]} pies={[[0, 0], [0, 0]]} hojas={hojas} />}
        </g>}
      </Svg>
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(74,20,60,.42) 0%, rgba(74,20,60,0) 24%)`, opacity: 1 - tw(t, u - 0.3, u)}} />
      <Rotulo t={t} a={Q.caro + 0.15} y={176} s={92} sale={g - 0.15}>La clase<br />la da Caro</Rotulo>
      <Rotulo t={t} a={g + 0.15} y={176} s={92} sale={u - 0.2}>La gimnasia<br />la hace la agenda</Rotulo>
      <div style={{position: 'absolute', left: 60, top: 1800, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: 'rgba(255,255,255,.85)'}}>estudio de ejemplo</div>
    </AbsoluteFill>
  );
};
const Tres: React.FC<{t: number}> = ({t}) => {
  const a = Q.online, l = Q.llena, s7 = Q.septima, f = Q.falta, en = Q.entra, PASO = 0.27;
  const n = Math.max(0, Math.min(6, Math.floor((t - l) / PASO) + 1)), lista = t > s7 + 0.35 && t < en ? 1 : 0;
  const cupo = t < l ? 0 : t > f + 0.45 && t < en + 0.5 ? 5 : n;
  const LUG = 4, puerta: P = [540, 2080];
  return (
    <AbsoluteFill style={{background: T.piso}}>
      <Svg tr={`scale(${lerp(1.1, 1.0, tw(t, a, a + 1.4))}) translateY(${165}px)`}>
        <Piso t={t} />
        {CAMAS.map(([x, y], i) => { const lib = i === LUG && t > f + 0.3 && t < en + 0.5; const on = t > l + i * PASO + 0.1 && !lib; return <Camilla key={i} x={x} y={y} n={i + 1} luz={on ? tw(t, i === LUG && t > en ? en + 0.5 : l + i * PASO + 0.1, (i === LUG && t > en ? en + 0.5 : l + i * PASO + 0.1) + 0.25, 0, 1, E.back) : 0} u={on ? t * 3 + i * 0.4 : undefined} />; })}
        {/* cada una entra sabiendo dónde va */}
        {CAMAS.map(([x, y], i) => {
          const ta = l + i * PASO - 0.55, k = tw(t, ta, ta + 0.62, 0, 1, E.io);
          if (t < ta) return null;
          if (i === LUG && t > f) { const v = tw(t, f, f + 0.95, 0, 1, E.in), p = mez([x, y], [x + 40, 2250], v); return v < 1 ? <Cenital key={i} x={p[0]} y={p[1]} a={180} fase={t * 15} k={look(i)} s={1.12} /> : null; }
          if (k >= 1) return <Acostada key={i} x={x} y={y} k={look(i)} u={t * 3 + i * 0.4} />;
          const medio: P = [lerp(puerta[0], x, tw(t, ta, ta + 0.4, 0, 1, E.io)), lerp(puerta[1], y, k)]; return <Cenital key={i} x={medio[0]} y={medio[1]} a={(x - 540) * 0.05} fase={t * 18 + i} k={look(i)} s={1.12} />;
        })}
        {t > s7 - 0.3 && (() => {
          const esp: P = [540, 1000], ll = tw(t, s7 - 0.3, s7 + 0.35, 0, 1, E.out), k = tw(t, en - 0.05, en + 0.5, 0, 1, E.io), c = CAMAS[LUG];
          if (k >= 1) return <Acostada x={c[0]} y={c[1]} k={look(7)} u={t * 3 + LUG * 0.4} />;
          const p = mez(mez([-160, 1000], esp, ll), [c[0], c[1] + 40], k);
          return <g><circle cx={esp[0]} cy={esp[1]} r={108} fill="none" stroke={T.sol} strokeWidth={13} strokeDasharray="30 22" transform={`rotate(${t * 40} ${esp[0]} ${esp[1]})`} opacity={tw(t, s7 + 0.25, s7 + 0.5) * (1 - k)} /><Cenital x={p[0]} y={p[1]} a={lerp(lerp(90, 0, ll), k > 0 && k < 1 ? 180 : 0, Math.min(1, k * 5) * (k < 0.85 ? 1 : 0))} fase={t * 18} quieta={(ll > 0.97 && k === 0)} k={look(7)} s={1.12 + Math.sin(k * Math.PI) * 0.4} /></g>;
        })()}
      </Svg>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(74,20,60,.6) 0%, rgba(74,20,60,0) 26%)'}} />
      {/* la agenda online: una sola tarjeta que se actualiza sola */}
      <div style={{position: 'absolute', left: 90, right: 90, top: 218, height: 216, borderRadius: 48, background: '#fff', boxShadow: '0 30px 70px rgba(60,10,40,.45)', transform: `translateY(${tw(t, a + 0.1, a + 0.55, -520, 0, E.back)}px)`, fontFamily: SANS, color: T.tinta, display: 'flex', alignItems: 'center', padding: '0 44px', boxSizing: 'border-box', justifyContent: 'space-between'}}>
        <div><div style={{fontWeight: 800, fontSize: 58, letterSpacing: -2.4}}>Pilates 10:00</div><div style={{display: 'flex', gap: 12, marginTop: 16}}>{[0, 1, 2, 3, 4, 5].map((i) => { const lleno = i < cupo; return <div key={i} style={{width: 54, height: 22, borderRadius: 11, background: lleno ? T.violeta : '#E6DDF0'}} />; })}</div>
          <div style={{fontWeight: 700, fontSize: 32, marginTop: 12, color: lista ? '#B56A00' : cupo === 6 ? '#1F8A5B' : '#81718F'}}>{lista ? (cupo === 5 ? 'Se liberó un lugar' : 'Lista de espera: 1') : cupo === 6 ? 'Completo' : cupo === 5 && t > f ? 'Se liberó un lugar' : 'Turnos online'}</div></div>
        <div style={{fontWeight: 800, fontSize: 112, letterSpacing: -6, color: T.violeta, transform: `scale(${1 + 0.16 * Math.exp(-(((t - l) % PASO) * 14)) * (t > l && t < l + PASO * 6 ? 1 : 0)})`}}>{cupo}<span style={{fontSize: 60, color: '#A79BB8', letterSpacing: -2}}>/6</span></div>
      </div>
    </AbsoluteFill>
  );
};
const Cuatro: React.FC<{t: number}> = ({t}) => {
  const a = Q.estira, m = Q.marca, k = tw(t, a, a + 1.5, 0, 1, E.io), res = Math.sin(t * 1.9) * 0.5 + 0.5, d = lerp(0, 120, k) + res * 14;
  return (
    <AbsoluteFill style={{background: '#7D3F66'}}>
      <Svg tr={`scale(${lerp(1.16, 1.04, tw(t, a, a + 3, 0, 1, E.out))})`}>
        <Estudio t={t} par={(t - a) * 10} tarde={1} />
        <g transform="translate(500 1560)">
          <ellipse cx={0} cy={64} rx={520} ry={34} fill="#3B0F33" opacity={0.5} style={{filter: 'blur(12px)'}} />
          {[-400, 380].map((x) => <Vol key={x} d={rect(x - 22, -90, 44, 150, 8)} c={T.madera} s={T.maderaS} l="#D08A62" />)}
          <Vol d={rect(-470, -122, 940, 52, 18)} c={T.madera} s={T.maderaS} l="#D08A62" dx={-6} dy={-14} />
          <path d="M400 -110V-260H470" stroke="#F4E4D4" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <g transform={`translate(${-d} 0)`}><Vol d={rect(-270, -170, 400, 50, 22)} c={T.petroleo} s={T.petroleoS} l={T.petroleoL} dx={-6} dy={-12} />
            {/* estiramiento de sirena: una mano en la barra, el otro brazo dibuja un arco */}
            <Figura k={CARO} lp={158} lb={lerp(124, 150, k)} H={[-80, -214]} S={[lerp(-74, 30, k), lerp(-408, -372, k)]} C={[lerp(-70, 98, k), lerp(-512, -448, k)]} giro={lerp(0, 40, k)} manos={[[d + lerp(120, 402, k), lerp(-300, -262, k)], [lerp(-190, 262, k), lerp(-300, -566, k)]]} pies={[[-250, -186], [-236, -178]]} pieRot={[176, 176]} rod={[-1, -1]} codos={[1, lerp(1, -1, k) > 0 ? 1 : -1]} ojos="cerrados" />
          </g>
        </g>
        {/* la agenda, por fin, duerme la siesta */}
        <g transform={`translate(880 1665) scale(.62)`}><ellipse cx={0} cy={150} rx={210} ry={24} fill="#3B0F33" opacity={0.5} style={{filter: 'blur(9px)'}} /><Agenda t={t} dormida rot={-7 + res * 2} manos={[[-150, 120], [150, 118]]} pies={[[-170, 150], [150, 160]]} />
          {[0, 1, 2].map((i) => { const u = (t * 0.5 + i / 3) % 1; return <text key={i} x={120 + u * 90} y={-190 - u * 190} fontFamily={SERIF} fontStyle="italic" fontSize={90 + u * 60} fill="#fff" opacity={Math.sin(u * Math.PI) * 0.9}>z</text>; })}</g>
      </Svg>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(52,14,66,.72) 0%, rgba(52,14,66,.1) 34%, rgba(52,14,66,0) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center', color: '#fff', fontFamily: SANS, opacity: tw(t, m, m + 0.35), transform: `translateY(${tw(t, m, m + 0.5, 34, 0)}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24}}><svg viewBox="0 0 48 48" width={104} height={104}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#C9B3FF" /><path d={ISO_B} stroke="#9D7BFF" /></g></svg><span style={{fontWeight: 700, fontSize: 104, letterSpacing: -3.6}}>Ítera</span></div>
        <div style={{fontWeight: 700, fontSize: 52, marginTop: 10, letterSpacing: -1.2}}>Turnos online para tu negocio</div>
      </div>
    </AbsoluteFill>
  );
};

export const Turno: React.FC = () => {
  const t = useCurrentFrame() / 24, o = Q.online, e = Q.estira;
  const iris = tw(t, Q.caro, Q.caro + 0.45, 0, 78, E.io), luz = tw(t, e - 0.35, e, 0, 1, E.in) * (1 - tw(t, e, e + 0.6));
  return (
    <AbsoluteFill style={{background: T.tinta}}>
      {t < Q.caro + 0.5 && <Uno t={t} />}
      {t >= Q.caro && t < o + 0.35 && <AbsoluteFill style={{clipPath: iris < 78 ? `circle(${iris}% at 50% 52%)` : undefined}}><Dos t={t} /></AbsoluteFill>}
      {t >= o && t < e && <AbsoluteFill style={{opacity: 1, clipPath: t < o + 0.35 ? `circle(${tw(t, o, o + 0.35, 0, 80, E.io)}% at 50% 58%)` : undefined}}><Tres t={t} /></AbsoluteFill>}
      {t >= e && <Cuatro t={t} />}
      <AbsoluteFill style={{background: 'radial-gradient(80% 60% at 40% 45%, #FFF4CF, #FFC978)', opacity: luz}} />
      <AbsoluteFill style={{background: 'radial-gradient(105% 80% at 45% 42%, rgba(255,220,150,.1) 0%, rgba(0,0,0,0) 50%, rgba(60,10,50,.42) 100%)'}} />
      <Grano opacidad={0.06} />
      <Audio src={staticFile('estudio/turno/fx.wav')} />
    </AbsoluteFill>
  );
};
