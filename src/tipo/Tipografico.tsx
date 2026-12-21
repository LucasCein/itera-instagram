import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {brand} from '../brand';
import {LogoMark} from '../campaign/components/Logo';
import plan from './plan.json';

// "Tu negocio cambió. ¿Tu tecnología también?" — Reel tipográfico editorial de Ítera.
// La voz manda: cada escena arranca con su frase (src/tipo/plan.json, generado por scripts/tipo/plan.mjs)
// y las palabras en pantalla son las mismas que se escuchan.
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});

export const FPS = 60;
export const TIPO_DURATION = Math.round(plan.end * FPS);

const C = {
  paper: '#F4F0FC',
  ink: '#0E0B16',
  violet: brand.accent,
  deep: brand.accentDark,
  lime: '#C8F560',
  white: '#FFFFFF',
  dim: '#2E2840',
};
const SANS = brand.font;
const SERIF = brand.serif;
const MONO = '"IBM Plex Mono", monospace';

const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  io: Easing.bezier(0.83, 0, 0.17, 1),
  cam: Easing.bezier(0.65, 0, 0.35, 1),
  back: Easing.bezier(0.34, 1.45, 0.64, 1),
};
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = E.out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

type Line = {id: string; text: string; at: number; dur: number};
const L: Record<string, Line> = Object.fromEntries((plan.lines as Line[]).map((l) => [l.id, l]));
// Momento aproximado en que se dice la palabra n de una frase (por cantidad de letras).
const wordAt = (id: string, n: number) => {
  const l = L[id];
  const words = l.text.split(' ');
  const total = words.reduce((s, w) => s + w.length + 1, 0);
  const before = words.slice(0, n).reduce((s, w) => s + w.length + 1, 0);
  return l.at + (before / total) * l.dur * 0.94;
};

// Palabra que sube desde una máscara.
const Rise: React.FC<{t: number; at: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number; from?: number}> = ({t, at, children, style, dur = 0.5, from = 105}) => {
  const p = tw(t, at, at + dur, 0, 1, E.out);
  return (
    <div style={{overflow: p < 1 ? 'hidden' : 'visible', ...style}}>
      <div style={{transform: `translateY(${(1 - p) * from}%)`}}>{children}</div>
    </div>
  );
};

const Mono: React.FC<{children: React.ReactNode; color: string; style?: React.CSSProperties}> = ({children, color, style}) => (
  <div style={{fontFamily: MONO, fontSize: 24, letterSpacing: 1, color, textTransform: 'uppercase', ...style}}>{children}</div>
);

// ---------- 1. TU NEGOCIO CAMBIÓ ----------
const S1: React.FC<{t: number}> = ({t}) => {
  const end = L.t2.at;
  const wTu = wordAt('t1', 0), wNeg = wordAt('t1', 1), wCam = wordAt('t1', 2);
  const weight = tw(t, wNeg - 0.05, wNeg + 0.45, 120, 900, E.io);
  const change = tw(t, wCam, wCam + 0.4, 0, 1, E.back);
  const grid = tw(t, 0, 0.7, 0, 1, E.io);
  const lettersA = ['N', 'E', 'G', 'O'];
  const lettersB = ['C', 'I', 'O'];
  const offs = [-46, 30, -18, 52, 34, -40, 0];
  const rots = [-7, 5, -3, 8, 6, -6, 0];
  const lw = [900, 200, 900, 300, 200, 900, 900];
  // círculo que nace de la "O" final y tapa la pantalla (transición a violeta)
  const grow = tw(t, end - 0.42, end, 0, 1, E.in);
  const ox = 536, oy = 924;
  const letter = (ch: string, i: number, sz: number) => {
    const isO = i === 6;
    return (
      <span key={i} style={{display: 'inline-block', fontWeight: change > 0 ? interpolate(change, [0, 1], [weight, lw[i]]) : weight,
        transform: `translateY(${offs[i] * change}px) rotate(${rots[i] * change}deg)`, color: isO && change > 0.5 ? C.violet : C.ink,
        fontSize: sz}}>{ch}</span>
    );
  };
  return (
    <AbsoluteFill style={{background: C.paper}}>
      {/* grilla suiza */}
      <div style={{position: 'absolute', left: 80, top: 0, width: 2, height: 1920 * grid, background: C.ink, opacity: 0.18}} />
      <div style={{position: 'absolute', left: 540, top: 0, width: 2, height: 1920 * grid, background: C.ink, opacity: 0.18}} />
      <div style={{position: 'absolute', left: 0, top: 250, width: 1080 * grid, height: 2, background: C.ink, opacity: 0.18}} />
      <div style={{position: 'absolute', left: 0, top: 1480, width: 1080 * grid, height: 2, background: C.ink, opacity: 0.18}} />
      <Mono color={C.ink} style={{position: 'absolute', left: 96, top: 210, opacity: grid}}>Nº 01 — Un aviso de Ítera</Mono>
      <Mono color={C.ink} style={{position: 'absolute', left: 556, top: 210, opacity: grid}}>2026 / Argentina</Mono>
      <Rise t={t} at={wTu - 0.1} style={{position: 'absolute', left: 90, top: 300}}>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 170, color: C.ink, lineHeight: 1}}>Tu</div>
      </Rise>
      <div style={{position: 'absolute', left: 60, top: 470, fontFamily: SANS, lineHeight: 0.82, letterSpacing: -14, color: C.ink}}>
        <Rise t={t} at={wNeg - 0.08} dur={0.45}><div>{lettersA.map((c, i) => letter(c, i, 370))}</div></Rise>
        <Rise t={t} at={wNeg - 0.02} dur={0.45}><div>{lettersB.map((c, i) => letter(c, i + 4, 370))}</div></Rise>
      </div>
      <Rise t={t} at={wCam - 0.05} dur={0.45} style={{position: 'absolute', right: 70, top: 1250}}>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 250, color: C.violet, lineHeight: 1}}>cambió.</div>
      </Rise>
      {grow > 0 && (
        <div style={{position: 'absolute', left: ox, top: oy, width: 10, height: 10, borderRadius: '50%', background: C.violet,
          transform: `translate(-50%, -50%) scale(${interpolate(grow, [0, 1], [14, 480])})`}} />
      )}
    </AbsoluteFill>
  );
};

// ---------- 2. VENDÉS / COBRÁS / RESPONDÉS ----------
const S2: React.FC<{t: number}> = ({t}) => {
  const a2 = L.t2.at, a3 = L.t3.at, a4 = L.t4.at, end = L.t5.at;
  // cámara que baja de panel en panel, con un giro leve
  const step1 = tw(t, a3 - 0.3, a3 + 0.15, 0, 1, E.cam);
  const step2 = tw(t, a4 - 0.3, a4 + 0.15, 0, 1, E.cam);
  const camY = -(step1 + step2) * 1350;
  const rot = interpolate(step1 + step2, [0, 1, 2], [-3, 1.5, 0]);
  // zambullida en los dos puntos de "23:00"
  const dive = tw(t, end - 0.45, end, 0, 1, E.in);
  const dvS = Math.exp(interpolate(dive, [0, 1], [0, Math.log(70)]));
  const fx = 548, fy = 2700 + 700 + 248; // centro del punto inferior de los dos puntos, en coordenadas del lienzo
  const igTx = tw(t, wordAt('t2', 2) - 0.1, a3, 0, -280, E.cam);
  const lime = tw(t, a3 - 0.25, a3 + 0.2, 0, 1, E.io);
  // reloj que avanza 18:00 → 23:00
  const hour = Math.round(tw(t, wordAt('t4', 3), wordAt('t4', 6) + 0.2, 18, 23, E.io));
  const hourP = tw(t, a4 + 0.2, a4 + 0.6);
  return (
    <AbsoluteFill style={{background: C.violet, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 4200, transformOrigin: `${fx}px ${fy + camY}px`,
        transform: `translateY(${camY}px) rotate(${rot}deg)`}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${fx}px ${fy}px`, transform: `scale(${dvS})`}}>
          {/* panel 1 */}
          <div style={{position: 'absolute', left: 90, top: 560, width: 70, height: 70, background: C.lime}} />
          <Rise t={t} at={wordAt('t2', 0) - 0.05} style={{position: 'absolute', left: 190, top: 560}}>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 64, color: C.white, lineHeight: 1.1}}>Vendés por</div>
          </Rise>
          <Rise t={t} at={wordAt('t2', 2) - 0.12} style={{position: 'absolute', left: 70, top: 660, width: 2000}}>
            <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 300, color: C.white, letterSpacing: -14, lineHeight: 1, whiteSpace: 'nowrap',
              transform: `translateX(${igTx}px)`}}>Instagram</div>
          </Rise>
          <Mono color={C.lime} style={{position: 'absolute', left: 90, top: 1010}}>01 — Canal de venta: nuevo</Mono>
          {/* panel 2: bloque lima */}
          <div style={{position: 'absolute', left: 0, top: 1350 + 180, width: 1080 * lime, height: 1100, background: C.lime}} />
          <Rise t={t} at={wordAt('t3', 0) - 0.05} style={{position: 'absolute', left: 90, top: 1350 + 470}}>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 64, color: C.ink}}>Cobrás por</div>
          </Rise>
          <div style={{position: 'absolute', left: 74, top: 1350 + 560, fontFamily: SANS, fontWeight: 900, fontSize: 250, color: C.ink, letterSpacing: -12, lineHeight: 0.86}}>
            <Rise t={t} at={wordAt('t3', 2) - 0.12}><div>transfe-</div></Rise>
            <Rise t={t} at={wordAt('t3', 2) - 0.02}><div>rencia</div></Rise>
          </div>
          <Mono color={C.ink} style={{position: 'absolute', left: 90, top: 1350 + 1040}}>02 — Medio de pago: nuevo</Mono>
          {/* panel 3: 23:00 */}
          <Rise t={t} at={wordAt('t4', 0) - 0.05} style={{position: 'absolute', left: 90, top: 2700 + 620}}>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 64, color: C.white}}>Respondés a las</div>
          </Rise>
          <div style={{position: 'absolute', left: 0, top: 2700 + 700, width: 1080, height: 360, opacity: hourP, transform: `translateY(${(1 - hourP) * 60}px)`,
            fontFamily: SANS, fontWeight: 900, fontSize: 360, color: C.lime, letterSpacing: -16, lineHeight: '360px', fontVariantNumeric: 'tabular-nums'}}>
            <span style={{position: 'absolute', right: 1080 - 505, top: 0}}>{hour}</span>
            <span style={{position: 'absolute', left: 520, top: 108, width: 56, height: 56, background: C.ink}} />
            <span style={{position: 'absolute', left: 520, top: 220, width: 56, height: 56, background: C.ink}} />
            <span style={{position: 'absolute', left: 600, top: 0}}>00</span>
          </div>
          <Mono color={C.white} style={{position: 'absolute', left: 90, top: 2700 + 1240, opacity: hourP}}>03 — Horario de atención: todos</Mono>
        </div>
      </div>
      <Mono color={C.white} style={{position: 'absolute', right: 90, top: 210, opacity: 1 - dive}}>02/07</Mono>
      {dive > 0.97 && <AbsoluteFill style={{background: C.ink}} />}
    </AbsoluteFill>
  );
};

// ---------- 3. TUS HERRAMIENTAS SIGUEN IGUAL ----------
const S3: React.FC<{t: number}> = ({t}) => {
  const a = L.t5.at, end = L.t6.at;
  const wSig = wordAt('t5', 3), wIg = wordAt('t5', 4);
  const rows = 6, cols = 3;
  const flash = t >= wIg ? 1 : 0;
  const coll = tw(t, end - 0.4, end - 0.05, 0, 1, E.in);
  const cx = 540, cy = 1130;
  const labels = ['Excel 2009', 'Cuaderno', 'Calculadora', 'WhatsApp personal'];
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Rise t={t} at={wordAt('t5', 0) - 0.05} style={{position: 'absolute', left: 90, top: 300}}>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 110, color: C.white, lineHeight: 1}}>Pero tus</div>
      </Rise>
      <Rise t={t} at={wordAt('t5', 2) - 0.1} style={{position: 'absolute', left: 80, top: 420}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 132, color: C.white, letterSpacing: -6, lineHeight: 1}}>herramientas</div>
      </Rise>
      <Rise t={t} at={wSig - 0.08} style={{position: 'absolute', left: 90, top: 580}}>
        <div style={{fontFamily: SANS, fontWeight: 300, fontSize: 110, color: C.white, lineHeight: 1}}>siguen</div>
      </Rise>
      {/* grilla rígida de "igual": aparece a saltos, sin suavizado, como algo viejo */}
      {Array.from({length: rows * cols}, (_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const show = t >= wSig + 0.05 + r * 0.06;
        if (!show) return null;
        const x = 90 + c * 310, y = 770 + r * 112;
        const k = coll * (0.6 + random(`c${i}`) * 0.4);
        const px = interpolate(k, [0, 1], [x + 130, cx]), py = interpolate(k, [0, 1], [y + 50, cy]);
        return (
          <div key={i} style={{position: 'absolute', left: px, top: py, transform: `translate(-50%, -50%) scale(${1 - k})`,
            fontFamily: SANS, fontWeight: 700, fontSize: 96, letterSpacing: -3, lineHeight: 1,
            color: flash ? (i === 7 ? C.lime : C.paper) : C.dim}}>igual</div>
        );
      })}
      {labels.map((s, i) => (
        <Mono key={s} color={C.lime} style={{position: 'absolute', left: 90 + (i % 2) * 470, top: 1490 + Math.floor(i / 2) * 44,
          opacity: (t > wIg + 0.1 + i * 0.07 ? 1 : 0) * (1 - coll)}}>× {s}</Mono>
      ))}
      <Mono color={C.white} style={{position: 'absolute', right: 90, top: 210}}>03/07</Mono>
      {/* el punto que queda al colapsar */}
      {coll > 0.6 && (
        <div style={{position: 'absolute', left: cx, top: cy, width: 90, height: 90, borderRadius: '50%', background: C.paper,
          transform: `translate(-50%, -50%) scale(${tw(t, end - 0.2, end, 0.2, 30, E.in)})`}} />
      )}
    </AbsoluteFill>
  );
};

// ---------- 4. ¿TU TECNOLOGÍA TAMBIÉN CAMBIÓ? ----------
const S4: React.FC<{t: number}> = ({t}) => {
  const a = L.t6.at;
  const q = tw(t, a - 0.05, a + 0.7, 0, 1, E.back);
  const fill = tw(t, wordAt('t6', 2) + 0.25, wordAt('t6', 2) + 0.6);
  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 560, top: -40, fontFamily: SERIF, fontStyle: 'italic', fontSize: 1700, lineHeight: 1, color: C.violet,
        transformOrigin: '60% 80%', transform: `rotate(${interpolate(q, [0, 1], [28, 0])}deg) scale(${interpolate(q, [0, 1], [0.6, 1])})`, opacity: tw(t, a - 0.05, a + 0.1)}}>?</div>
      <div style={{position: 'absolute', left: 80, top: 330, fontFamily: SANS, color: C.ink, lineHeight: 0.88}}>
        <Rise t={t} at={wordAt('t6', 0) - 0.1}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 150}}>¿Tu</div></Rise>
        <Rise t={t} at={wordAt('t6', 1) - 0.1}><div style={{fontWeight: 900, fontSize: 230, letterSpacing: -12}}>tecno</div></Rise>
        <Rise t={t} at={wordAt('t6', 1) - 0.02}>
          <div style={{fontWeight: 900, fontSize: 230, letterSpacing: -12, color: fill > 0 ? `rgba(14,11,22,${fill})` : 'transparent', WebkitTextStroke: `4px ${C.ink}`}}>logía</div>
        </Rise>
        <Rise t={t} at={wordAt('t6', 2) - 0.08}><div style={{fontWeight: 200, fontSize: 150, letterSpacing: -4, marginTop: 20}}>también</div></Rise>
        <Rise t={t} at={wordAt('t6', 3) - 0.08}><div style={{fontWeight: 900, fontSize: 200, letterSpacing: -10, color: C.violet}}>cambió?</div></Rise>
      </div>
      <Mono color={C.ink} style={{position: 'absolute', right: 90, top: 210}}>04/07</Mono>
      <Mono color={C.ink} style={{position: 'absolute', left: 90, top: 1500, opacity: tw(t, a + 1.2, a + 1.5)}}>Pregunta seria.</Mono>
    </AbsoluteFill>
  );
};

// ---------- 5. WEB / SISTEMAS / AUTOMATIZACIÓN ----------
const S5: React.FC<{t: number}> = ({t}) => {
  const a7 = L.t7.at, a8 = L.t8.at, a9 = L.t9.at, end = L.t10.at;
  const in1 = tw(t, a7 - 0.3, a7 + 0.05, 0, 1, E.io);
  const in2 = tw(t, a7 - 0.24, a7 + 0.11, 0, 1, E.io);
  const in3 = tw(t, a7 - 0.18, a7 + 0.17, 0, 1, E.io);
  const out = tw(t, end - 0.4, end, 0, 1, E.in);
  const H = 640;
  const poster = tw(t, a7, end, 0, 1, (v) => v);
  const sc = interpolate(poster, [0, 1], [1.06, 1]);
  const rot = interpolate(poster, [0, 1], [-2.5, 0]);
  const slam = (at: number) => interpolate(tw(t, at - 0.1, at + 0.35, 0, 1, E.out), [0, 1], [2.4, 1]);
  const draw = tw(t, a7 + 0.1, a7 + 0.8, 0, 1, E.io);
  const sis = 'SISTEMAS'.split('');
  const speed = t - a9;
  const marquee = -(speed > 0 ? 260 * speed + 380 * speed * speed : 0);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, background: C.ink, opacity: t > a7 + 0.2 ? 1 : 0}} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${sc}) rotate(${rot}deg)`}}>
        {/* 01 web */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: H + 4, background: C.ink, overflow: 'hidden',
          transform: `translateX(${(in1 - 1) * 1080 + out * 1100}px)`}}>
          <svg width={1080} height={H} style={{position: 'absolute'}}>
            <rect x={90} y={250} width={900} height={350} rx={18} fill="none" stroke={C.lime} strokeWidth={6} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
            <line x1={90} y1={310} x2={90 + 900 * draw} y2={310} stroke={C.lime} strokeWidth={6} />
            {[0, 1, 2].map((i) => <circle key={i} cx={124 + i * 34} cy={280} r={9} fill={C.lime} opacity={draw} />)}
          </svg>
          <div style={{position: 'absolute', left: 120, top: 300, fontFamily: SANS, fontWeight: 900, fontSize: 420, color: C.paper, letterSpacing: -24, lineHeight: 1,
            transformOrigin: '20% 60%', transform: `scale(${slam(wordAt('t7', 1))})`, opacity: t > wordAt('t7', 1) - 0.1 ? 1 : 0}}>web</div>
          <Mono color={C.lime} style={{position: 'absolute', left: 90, top: 205}}>01 — Páginas web</Mono>
        </div>
        {/* 02 sistemas */}
        <div style={{position: 'absolute', left: 0, top: H, width: 1080, height: H + 4, background: C.lime, overflow: 'hidden',
          transform: `translateX(${(1 - in2) * 1080 - out * 1100}px)`}}>
          <Mono color={C.ink} style={{position: 'absolute', left: 90, top: 50}}>02 — Sistemas a medida</Mono>
          <div style={{position: 'absolute', left: 60, top: 150, display: 'flex'}}>
            {sis.map((ch, i) => {
              const at = wordAt('t8', 0) - 0.05 + i * 0.045;
              const p = tw(t, at, at + 0.3, 0, 1, E.back);
              return (
                <div key={i} style={{width: 120, height: 300, border: `5px solid ${C.ink}`, marginLeft: i ? -5 : 0, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', opacity: t > at ? 1 : 0, background: i === 3 ? C.ink : 'transparent'}}>
                  <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 118, letterSpacing: -4, color: i === 3 ? C.lime : C.ink, transform: `translateY(${(1 - p) * 60}px)`,
                    display: 'inline-block'}}>{ch}</span>
                </div>
              );
            })}
          </div>
          <Rise t={t} at={wordAt('t8', 2) - 0.08} style={{position: 'absolute', left: 90, top: 480}}>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 100, color: C.ink, lineHeight: 1}}>a medida.</div>
          </Rise>
        </div>
        {/* 03 automatización */}
        <div style={{position: 'absolute', left: 0, top: 2 * H, width: 1080, height: H, background: C.violet, overflow: 'hidden',
          transform: `translateX(${(in3 - 1) * 1080 + out * 1100}px)`}}>
          <Mono color={C.lime} style={{position: 'absolute', left: 90, top: 50}}>03 — Automatización</Mono>
          <div style={{position: 'absolute', left: 60, top: 140, whiteSpace: 'nowrap', fontFamily: SANS, fontWeight: 900, fontSize: 300, color: C.white,
            letterSpacing: -14, lineHeight: 1, transform: `translateX(${marquee}px)`, opacity: t > a9 - 0.05 ? 1 : 0}}>
            automatización · automatización · automatización
          </div>
          <svg width={200} height={200} style={{position: 'absolute', right: 80, top: 410, transform: `rotate(${(t - a9) * 400}deg)`}} viewBox="-100 -100 200 200">
            <path d="M 60 0 A 60 60 0 1 1 18 -57" fill="none" stroke={C.lime} strokeWidth={16} strokeLinecap="round" />
            <path d="M 4 -82 L 34 -56 L -2 -36 Z" fill={C.lime} />
          </svg>
        </div>
      </div>
      <Mono color={C.ink} style={{position: 'absolute', right: 90, top: 210, opacity: 1 - out}}>05/07</Mono>
    </AbsoluteFill>
  );
};

// ---------- 6. A LA MEDIDA DE CÓMO TRABAJÁS HOY ----------
const S6: React.FC<{t: number}> = ({t}) => {
  const a = L.t10.at, end = L.t11.at;
  const wMed = wordAt('t10', 3), wHoy = wordAt('t10', 7);
  const tape = tw(t, wMed - 0.2, wMed + 0.6, 0, 1, E.out);
  const pull = (t - a) * 90;
  const hoy = tw(t, wHoy - 0.08, wHoy + 0.3, 0, 1, E.out);
  const sq = tw(t, end - 0.4, end, 0, 1, E.in);
  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      <Rise t={t} at={wordAt('t10', 0) - 0.08} style={{position: 'absolute', left: 90, top: 300}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 112, color: C.ink, letterSpacing: -5, lineHeight: 1}}>Tecnología</div>
      </Rise>
      <Rise t={t} at={wordAt('t10', 1) - 0.08} style={{position: 'absolute', left: 90, top: 430}}>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 100, color: C.ink, lineHeight: 1}}>a la</div>
      </Rise>
      {/* cinta métrica */}
      <div style={{position: 'absolute', left: 0, top: 760, width: 1080 * tape, height: 96, background: C.lime, overflow: 'hidden'}}>
        <svg width={1400} height={96} style={{position: 'absolute', left: -(pull % 100)}}>
          {Array.from({length: 70}, (_, i) => (
            <line key={i} x1={i * 20} x2={i * 20} y1={0} y2={i % 5 === 0 ? 44 : 22} stroke={C.ink} strokeWidth={3} />
          ))}
          {Array.from({length: 14}, (_, i) => (
            <text key={i} x={i * 100 + 6} y={82} fontFamily={MONO} fontSize={24} fill={C.ink}>{Math.floor(pull / 100) + i}</text>
          ))}
        </svg>
      </div>
      <div style={{position: 'absolute', left: 80, top: 520, fontFamily: SANS, fontWeight: 900, fontSize: 240, color: C.violet, letterSpacing: -12, lineHeight: 1,
        transformOrigin: '0 50%', transform: `scaleX(${interpolate(tape, [0, 1], [0.35, 1])})`, opacity: t > wMed - 0.1 ? 1 : 0}}>medida</div>
      <Rise t={t} at={wordAt('t10', 4) - 0.08} style={{position: 'absolute', left: 90, top: 920}}>
        <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 76, color: C.ink, lineHeight: 1}}>de cómo trabajás</div>
      </Rise>
      <div style={{position: 'absolute', left: 60, top: 1020, fontFamily: SANS, fontWeight: 900, fontSize: 470, color: C.ink, letterSpacing: -26, lineHeight: 1,
        transformOrigin: '30% 70%', transform: `scale(${interpolate(hoy, [0, 1], [3.4, 1])})`, opacity: hoy > 0 ? 1 : 0, display: 'flex', alignItems: 'flex-end'}}>
        hoy<span style={{display: 'inline-block', width: 96, height: 96, background: C.violet, marginLeft: 22, marginBottom: 74,
          transform: `scale(${1 + sq * 40})`, transformOrigin: '50% 50%'}} />
      </div>
      <Mono color={C.ink} style={{position: 'absolute', right: 90, top: 210}}>06/07</Mono>
    </AbsoluteFill>
  );
};

// ---------- 7. ÍTERA ----------
const S7: React.FC<{t: number}> = ({t}) => {
  const a = L.t11.at;
  const draw = tw(t, a - 0.1, a + 0.7, 0, 1, E.io);
  const word = tw(t, a + 0.1, a + 0.55, 0, 1, E.out);
  const cta = tw(t, wordAt('t11', 1) - 0.05, wordAt('t11', 1) + 0.4, 0, 1, E.back);
  const services = ['Páginas web', 'Sistemas a medida', 'Automatización'];
  return (
    <AbsoluteFill style={{background: C.violet, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 80, top: 0, width: 2, height: 1920, background: C.white, opacity: 0.15}} />
      <div style={{position: 'absolute', left: 0, top: 1480, width: 1080, height: 2, background: C.white, opacity: 0.15}} />
      <div style={{position: 'absolute', left: 80, top: 330}}>
        <LogoMark size={250} draw={draw} colorA={C.lime} colorB={C.white} />
      </div>
      <div style={{position: 'absolute', left: 60, top: 600, overflow: 'hidden'}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 300, color: C.white, letterSpacing: -14, lineHeight: 1.05,
          transform: `translateY(${(1 - word) * 105}%)`}}>Ítera</div>
      </div>
      {services.map((s, i) => (
        <Mono key={s} color={C.lime} style={{position: 'absolute', left: 90, top: 960 + i * 44, opacity: tw(t, a + 0.4 + i * 0.1, a + 0.6 + i * 0.1),
          fontSize: 28}}>{String(i + 1).padStart(2, '0')} — {s}</Mono>
      ))}
      <div style={{position: 'absolute', left: 90, top: 1170, transform: `translateY(${(1 - cta) * 80}px)`, opacity: Math.min(1, cta * 2)}}>
        <div style={{display: 'inline-block', background: C.lime, color: C.ink, fontFamily: SANS, fontWeight: 800, fontSize: 56, padding: '28px 52px', borderRadius: 999}}>
          Escribinos por DM →
        </div>
        <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 44, color: C.white, marginTop: 26}}>@iteraconsultora</div>
      </div>
      <Mono color={C.white} style={{position: 'absolute', right: 90, top: 210}}>07/07</Mono>
    </AbsoluteFill>
  );
};

const Grain: React.FC<{f: number}> = ({f}) => {
  const step = Math.floor(f / 2);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.06, mixBlendMode: 'multiply',
      backgroundImage: `url(${staticFile('campaign/grain.png')})`,
      backgroundPosition: `${Math.floor(random(`gx${step}`) * 256)}px ${Math.floor(random(`gy${step}`) * 256)}px`}} />
  );
};

export const Tipografico: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const scenes: [number, number, React.FC<{t: number}>][] = [
    [0, L.t2.at, S1],
    [L.t2.at, L.t5.at, S2],
    [L.t5.at, L.t6.at, S3],
    [L.t6.at, L.t7.at + 0.25, S4],
    [L.t7.at - 0.3, L.t10.at, S5],
    [L.t10.at, L.t11.at, S6],
    [L.t11.at, plan.end + 1, S7],
  ];
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {scenes.map(([a, b, S], i) => (t >= a && t < b ? <S key={i} t={t} /> : null))}
      <Grain f={f} />
      {withAudio && <Audio src={staticFile('tipo/sonido.wav')} />}
    </AbsoluteFill>
  );
};
