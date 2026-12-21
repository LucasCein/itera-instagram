import React from 'react';
import {AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../brand';

// «Una vez.» — Reel editorial / tipografía cinética de Ítera (estilo 2).
// Principios tomados de Studio Dumbar (DEMO: tipografía generativa, peso variable, ritmo de póster),
// BUCK para J.P. Morgan Payments (línea fina de precisión, arcos, números) y BUCK para Comfy
// (barridos con formas de la marca). Idea: la tarea repetida es un bucle; Ítera lo corta en una
// línea recta: lo hacemos una vez y se repite solo.

loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});

export const UNAVEZ_FPS = 60;
export const UNAVEZ_DURATION = Math.round(16 * UNAVEZ_FPS);

const C = {
  ink: '#0C0817',
  ink2: '#1A1330',
  dim: '#2B2247',
  paper: '#F4F0FC',
  lav: '#CDBDF7',
  violet: '#663ADA',
  bright: '#7B4DFF',
  deep: '#382078',
  white: '#FFFFFF',
};
const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const MONO = '"IBM Plex Mono", monospace';

const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  io: Easing.bezier(0.83, 0, 0.17, 1),
  snap: Easing.bezier(0.9, 0, 0.1, 1),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
  lin: Easing.linear,
};
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = E.out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ---------------------------------------------------------------- escena 1: el bucle
// Un punto da vueltas a un círculo cada vez más rápido; cada vuelta es «otra vez».
const lapTimes = [0.35, 1.0, 1.5, 1.88, 2.18, 2.42];
const S1: React.FC<{t: number}> = ({t}) => {
  // progreso angular: interpola entre vueltas (cada vuelta más corta = aceleración)
  let ang = 0;
  let laps = 0;
  for (let i = 0; i < lapTimes.length - 1; i++) {
    if (t >= lapTimes[i]) {
      laps = i;
      const p = clamp((t - lapTimes[i]) / (lapTimes[i + 1] - lapTimes[i]));
      ang = (i + E.io(p)) * 360;
    }
  }
  if (t >= lapTimes[lapTimes.length - 1]) {
    ang = (lapTimes.length - 1) * 360;
    laps = lapTimes.length - 1;
  }
  const R = 430;
  const intro = tw(t, 0, 0.5, 0, 1, E.out);
  // el círculo se expande y se vuelve la máscara que revela la escena 2
  const lapPunch = (i: number) => tw(t, lapTimes[i], lapTimes[i] + 0.25, 1, 0, E.out);
  const punch = lapTimes.reduce((m, _, i) => Math.max(m, t >= lapTimes[i] ? lapPunch(i) : 0), 0);
  const weight = [200, 900, 300, 1000, 150, 800][Math.min(laps, 5)];
  const words = Array(6).fill('otra\nvez');
  const rad = (ang - 90) * (Math.PI / 180);
  const dot = {x: 540 + Math.cos(rad) * R, y: 900 + Math.sin(rad) * R};
  const arcLen = 2 * Math.PI * R;
  const trail = (ang % 360) / 360;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {/* retícula fina de precisión */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <g stroke={C.dim} strokeWidth={1.5} opacity={intro}>
          <line x1={540} y1={0} x2={540} y2={1920 * intro} />
          <line x1={0} y1={900} x2={1080 * intro} y2={900} />
        </g>
        <circle cx={540} cy={900} r={R} fill="none" stroke={C.dim} strokeWidth={2}
          strokeDasharray={arcLen} strokeDashoffset={arcLen * (1 - intro)} transform="rotate(-90 540 900)" />
        {/* estela del punto */}
        <circle cx={540} cy={900} r={R} fill="none" stroke={C.bright} strokeWidth={6} strokeLinecap="round"
          strokeDasharray={`${arcLen * Math.min(0.32, trail + (laps > 0 ? 0.32 : 0))} ${arcLen}`}
          transform={`rotate(${ang - 90 - Math.min(0.32, trail + (laps > 0 ? 0.32 : 0)) * 360} 540 900)`} opacity={t > 0.35 ? 1 : 0} />
        <circle cx={dot.x} cy={dot.y} r={16 + punch * 10} fill={C.white} opacity={t > 0.3 ? 1 : 0} />
        {/* marcas de cada vuelta, como en un dial */}
        {Array.from({length: 60}, (_, i) => {
          const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
          const long = i % 5 === 0;
          const r1 = R + 28;
          const r2 = R + (long ? 58 : 40);
          return (
            <line key={i} x1={540 + Math.cos(a) * r1} y1={900 + Math.sin(a) * r1} x2={540 + Math.cos(a) * r2}
              y2={900 + Math.sin(a) * r2} stroke={i / 60 < intro ? '#4A3D73' : 'transparent'} strokeWidth={long ? 3 : 1.5} />
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 900 - 200, textAlign: 'center', fontFamily: SANS,
        fontSize: 205, lineHeight: '200px', color: C.white, fontWeight: weight, letterSpacing: -8, whiteSpace: 'pre-line',
        transform: `scale(${(1 + punch * 0.08) * tw(t, 0.1, 0.6, 0.6, 1, E.back)})`, opacity: tw(t, 0.1, 0.4)}}>
        {words[Math.min(laps, 5)]}
      </div>
      {/* contador tipo ficha técnica */}
      <div style={{position: 'absolute', left: 80, top: 230, fontFamily: MONO, fontSize: 30, color: '#8C7FB8', letterSpacing: 2,
        opacity: tw(t, 0.2, 0.6)}}>
        TAREA REPETIDA
      </div>
      <div style={{position: 'absolute', right: 80, top: 214, fontFamily: SANS, fontWeight: 300, fontSize: 64, color: C.white,
        fontVariantNumeric: 'tabular-nums', opacity: tw(t, 0.2, 0.6)}}>
        ×{String(Math.max(1, laps * 7 + Math.floor(((ang % 360) / 360) * 7))).padStart(2, '0')}
      </div>
      <div style={{position: 'absolute', left: 80, bottom: 300, right: 80, fontFamily: MONO, fontSize: 28, color: '#6E6296',
        display: 'flex', justifyContent: 'space-between', opacity: tw(t, 0.4, 0.8)}}>
        <span>LUN 09:00</span><span>LUN 09:12</span><span>LUN 09:31</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- escena 2: la repetición
const ROWS = 15;
const ROW_H = 128;
const PHRASES = ['el mismo mensaje.', 'la misma planilla.', 'el mismo pedido.'];
const S2: React.FC<{t: number}> = ({t}) => {
  // t local desde 0 (= 2.45 s global)
  const collapse = (i: number) => tw(t, 3.55 + Math.abs(i - 7) * 0.035, 4.25 + Math.abs(i - 7) * 0.035, 0, 1, E.snap);
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      {Array.from({length: ROWS}, (_, i) => {
        const dir = i % 2 === 0 ? -1 : 1;
        const speed = 140 + ((i * 53) % 5) * 45;
        const x = -1400 + dir * speed * t + (i % 3) * 210;
        // onda de peso que baja por las filas (tipografía generativa)
        const wave = Math.sin(t * 3.2 - i * 0.55);
        const weight = Math.round(interpolate(wave, [-1, 1], [120, 1000]));
        const hl = Math.abs(((t * 3.4) % (ROWS + 4)) - 2 - i) < 0.6;
        const c = collapse(i);
        const y0 = 960 - (ROWS * ROW_H) / 2 + i * ROW_H;
        const y = interpolate(c, [0, 1], [y0, 960 - ROW_H / 2]);
        return (
          <div key={i} style={{position: 'absolute', top: y, left: 0, height: ROW_H, whiteSpace: 'nowrap', fontFamily: SANS,
            fontSize: 118, lineHeight: `${ROW_H}px`, fontWeight: weight, letterSpacing: -3, color: hl ? C.bright : '#3A2F5E',
            transform: `translateX(${x}px) scaleY(${1 - c * 0.985})`, opacity: 1 - tw(t, 4.1, 4.3)}}>
            {'otra vez · '.repeat(9)}
          </div>
        );
      })}
      {/* banda editorial con la frase que cambia */}
      <div style={{position: 'absolute', left: -60, right: -60, top: 960 - 150, height: 300, background: C.violet,
        transform: `rotate(-5deg) scaleY(${tw(t, 0.25, 0.75, 0, 1, E.out) * (1 - tw(t, 3.2, 3.6, 0, 1, E.in))})`,
        overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.35)'}}>
        {PHRASES.map((p, k) => {
          const a = 0.55 + k * 0.95;
          const nextIn = 0.55 + (k + 1) * 0.95;
          const yin = tw(t, a, a + 0.45, 300, 0, E.out);
          const yout = k < PHRASES.length - 1 ? tw(t, nextIn, nextIn + 0.45, 0, -300, E.out) : 0;
          return (
            <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 132, color: C.white, letterSpacing: -2,
              transform: `translateY(${yin + yout}px)`}}>
              {p}
            </div>
          );
        })}
      </div>
      {/* la línea en la que colapsa todo */}
      <div style={{position: 'absolute', left: 0, top: 958, height: 4, width: 1080, background: C.white,
        transformOrigin: 'center', transform: `scaleX(${tw(t, 3.9, 4.3)})`, opacity: t > 3.9 ? 1 : 0}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- barrido con formas a 45° (diagonales del isotipo)
const Wipe: React.FC<{p: number; color: string; flip?: boolean}> = ({p, color, flip}) => {
  // paralelogramo enorme que cruza la pantalla en diagonal
  const off = interpolate(p, [0, 1], [-2600, 2600]);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${flip ? -off : off} ${-off * 0.2})`}>
        <polygon points="-1400,2600 600,600 2400,600 400,2600" fill={color} transform="translate(-200 -1000)" />
        <polygon points="-1400,2600 600,600 2400,600 400,2600" fill={color} transform="translate(-1500 300)" />
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- escena 3: una vez
const bez = (p0: number[], p1: number[], p2: number[], p3: number[], u: number) => {
  const m = 1 - u;
  return [0, 1].map((k) => m * m * m * p0[k] + 3 * m * m * u * p1[k] + 3 * m * u * u * p2[k] + u * u * u * p3[k]);
};
const BR = [
  {end: [190, 1560], c1: [700, 1180], c2: [190, 1290], label: 'RESPONDE SOLO'},
  {end: [540, 1640], c1: [760, 1260], c2: [540, 1360], label: 'CARGA SOLO'},
  {end: [890, 1560], c1: [820, 1180], c2: [890, 1290], label: 'AVISA SOLO'},
];
const LINE_Y = 1080;
const JUNC = [620, LINE_Y];

const S3: React.FC<{t: number}> = ({t}) => {
  // t local desde 0 (= 6.75 s global)
  const lineIn = tw(t, 0, 0.6, 0, 1, E.out);
  const runner = tw(t, 0.9, 1.7, 0, 1, E.io); // el punto recorre la recta UNA vez
  const branch = tw(t, 1.8, 2.7, 0, 1, E.io);
  const letters = 'Lo hacemos'.split('');
  const exit = tw(t, 4.6, 5.3, 0, 1, E.in);
  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden', transform: `translateY(${-exit * 700}px)`}}>
      {/* números de la retícula, finos, como plano técnico */}
      <div style={{position: 'absolute', left: 80, top: 230, fontFamily: MONO, fontSize: 28, color: '#9387B8', letterSpacing: 2,
        opacity: tw(t, 0.3, 0.8)}}>CONFIGURACIÓN · 1 VEZ</div>
      <div style={{position: 'absolute', right: 80, top: 214, fontFamily: SANS, fontSize: 64, fontWeight: 300, color: C.ink,
        opacity: tw(t, 0.3, 0.8)}}>×01</div>
      {/* título */}
      <div style={{position: 'absolute', left: 80, top: 470, fontFamily: SANS, fontSize: 132, fontWeight: 700, color: C.ink,
        letterSpacing: -5, display: 'flex', overflow: 'hidden', height: 160}}>
        {letters.map((l, i) => (
          <span key={i} style={{display: 'inline-block', whiteSpace: 'pre',
            transform: `translateY(${tw(t, 0.15 + i * 0.03, 0.75 + i * 0.03, 150, 0, E.out)}px)`}}>{l}</span>
        ))}
      </div>
      <div style={{position: 'absolute', left: 64, top: 590, fontFamily: SERIF, fontStyle: 'italic', fontSize: 300, lineHeight: '320px',
        color: C.violet, letterSpacing: -8, clipPath: `inset(0 ${100 - runner * 100}% 0 0)`}}>
        una vez.
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {/* recta principal */}
        <line x1={-10} y1={LINE_Y} x2={-10 + 1100 * lineIn} y2={LINE_Y} stroke={C.ink} strokeWidth={4} />
        {/* ramas que se abren desde la recta (línea de precisión) */}
        {BR.map((b, k) => {
          const N = 40;
          const upto = clamp(branch * 1.15 - k * 0.07);
          const pts = Array.from({length: N + 1}, (_, i) => bez(JUNC, b.c1, b.c2, b.end, (i / N) * upto));
          const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
          return <path key={k} d={d} fill="none" stroke={C.ink} strokeWidth={3} />;
        })}
        {/* datos que fluyen solos por las ramas, sin parar */}
        {BR.map((b, k) =>
          Array.from({length: 4}, (_, j) => {
            const u = ((t - 2.5) * 0.55 + j / 4 + k * 0.13) % 1;
            if (t < 2.5 + (j / 4) * 0.4) return null;
            const p = bez(JUNC, b.c1, b.c2, b.end, u);
            return <circle key={`${k}-${j}`} cx={p[0]} cy={p[1]} r={11} fill={C.violet} opacity={tw(u, 0, 0.08) * (1 - tw(u, 0.92, 1))} />;
          }),
        )}
        {/* el punto que viene del bucle, ahora en línea recta */}
        {t > 0.85 && (
          <circle cx={interpolate(runner, [0, 1], [-20, JUNC[0]])} cy={LINE_Y} r={18} fill={C.ink}
            opacity={1 - tw(t, 2.4, 2.6)} />
        )}
        <circle cx={JUNC[0]} cy={LINE_Y} r={tw(t, 1.65, 1.95, 0, 14, E.back)} fill={C.paper} stroke={C.ink} strokeWidth={4} />
      </svg>
      {BR.map((b, k) => (
        <div key={k} style={{position: 'absolute', left: b.end[0] - 170, width: 340, top: b.end[1] + 30, textAlign: 'center',
          fontFamily: MONO, fontSize: 27, letterSpacing: 1.5, color: C.ink, opacity: tw(t, 2.5 + k * 0.12, 2.9 + k * 0.12),
          transform: `translateY(${tw(t, 2.5 + k * 0.12, 3.0 + k * 0.12, 20, 0)}px)`}}>
          <div style={{width: 18, height: 18, borderRadius: 9, background: C.violet, margin: '0 auto 16px'}} />
          {b.label}
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- escena 4: marca
const LA = 'M5 31V19l13-13h14L19 19v10';
const LB = 'M43 17v12L30 42H16l13-13V19';
const S4: React.FC<{t: number}> = ({t}) => {
  // t local desde 0 (= 11.35 s global); entra desde abajo empujando a la escena 3
  const rise = tw(t, 0, 0.75, 1920, 0, E.out);
  const drawA = tw(t, 0.55, 1.35, 0, 1, E.io);
  const drawB = tw(t, 0.8, 1.6, 0, 1, E.io);
  const settle = tw(t, 1.5, 2.1, 0, 1, E.back);
  const arcs = tw(t, 0.3, 2.2, 0, 1, E.out);
  return (
    <AbsoluteFill style={{transform: `translateY(${rise}px)`, overflow: 'hidden',
      background: `radial-gradient(130% 70% at 50% 108%, #9B7BFF 0%, ${C.violet} 26%, ${C.deep} 58%, ${C.ink} 100%)`}}>
      {/* arcos de horizonte, línea fina */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {[0, 1, 2, 3].map((i) => {
          const r = 900 + i * 260;
          const L = Math.PI * r;
          return (
            <path key={i} d={`M ${540 - r} 2040 A ${r} ${r} 0 0 1 ${540 + r} 2040`} fill="none"
              stroke="rgba(255,255,255,0.22)" strokeWidth={2} strokeDasharray={L} strokeDashoffset={L * (1 - clamp(arcs * 1.3 - i * 0.1))} />
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: 540 - 230, top: 470, width: 460, height: 460,
        transform: `scale(${0.9 + settle * 0.1}) rotate(${(1 - settle) * -8}deg)`}}>
        <svg viewBox="0 0 48 48" width={460} height={460} style={{overflow: 'visible'}}>
          <g fill="none" strokeWidth={8} strokeLinejoin="round" strokeLinecap={drawB < 1 ? 'round' : 'butt'}>
            <path d={LA} stroke="#B9A2FF" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - drawA} />
            <path d={LB} stroke={C.white} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - drawB} />
          </g>
        </svg>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center', fontFamily: SANS, fontWeight: 700,
        fontSize: 150, letterSpacing: -6, color: C.white, overflow: 'hidden', height: 190}}>
        {'Ítera'.split('').map((l, i) => (
          <span key={i} style={{display: 'inline-block', transform: `translateY(${tw(t, 1.3 + i * 0.05, 1.9 + i * 0.05, 200, 0)}px)`}}>{l}</span>
        ))}
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 1250, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic',
        fontSize: 76, lineHeight: '86px', color: '#E6DDFF', opacity: tw(t, 1.9, 2.5), transform: `translateY(${tw(t, 1.9, 2.6, 30, 0)}px)`}}>
        Hacelo una vez.<br />Que se repita solo.
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1520, textAlign: 'center', fontFamily: MONO, fontSize: 28,
        letterSpacing: 2, color: 'rgba(255,255,255,0.75)', opacity: tw(t, 2.4, 2.9)}}>
        AUTOMATIZACIONES · SISTEMAS · WEBS
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1600, textAlign: 'center', fontFamily: SANS, fontSize: 40,
        fontWeight: 600, color: C.white, opacity: tw(t, 2.7, 3.2)}}>
        @iteraconsultora
      </div>
    </AbsoluteFill>
  );
};

export const UnaVez: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // escena 1 → 2: el círculo se agranda y revela la repetición
  const T2 = 2.45;
  const T3 = 6.75;
  const T4 = 11.35;
  const reveal = tw(t, T2 - 0.05, T2 + 0.55, 0, 1, E.in);
  const wipe1 = tw(t, T3 - 0.55, T3 + 0.25, 0, 1, E.io);
  // cámara global: leve deriva y empujones que conectan escenas
  const camScale = 1 + 0.04 * tw(t, 0, T2, 0, 1, E.lin) + 0.06 * tw(t, T2 + 0.3, T3, 0, 1, E.lin);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{transform: `scale(${t < T3 ? camScale : 1})`}}>
        {t < T2 + 0.6 && <S1 t={t} />}
        {t >= T2 - 0.05 && t < T3 + 0.3 && (
          <AbsoluteFill style={{clipPath: reveal < 1 ? `circle(${reveal * 1750}px at 540px 470px)` : undefined}}>
            <S2 t={t - T2} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      {t >= T3 - 0.2 && t < T4 + 0.9 && (
        <AbsoluteFill style={{clipPath: t < T3 + 0.25 ? `polygon(${(1 - wipe1) * 220 - 120}% 0, 220% 0, 220% 100%, ${(1 - wipe1) * 220 - 120 - 60}% 100%)` : undefined}}>
          <S3 t={t - T3} />
        </AbsoluteFill>
      )}
      {t >= T3 - 0.55 && t < T3 + 0.35 && <Wipe p={tw(t, T3 - 0.55, T3 + 0.35, 0, 1, E.io)} color={C.violet} />}
      {t >= T4 && <S4 t={t - T4} />}
    </AbsoluteFill>
  );
};
