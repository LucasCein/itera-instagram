import React from 'react';
import {AbsoluteFill, Audio, interpolate, interpolateColors, staticFile, useCurrentFrame} from 'remotion';
import {P, FONT, tw, ease, spring01, pulse} from './style';
import {SIM, EV, FPS, R, RAMPS, T, MATE, TL, DURATION} from './sim.js';
import {
  Plank, StandingBook, Tape, Clock, Clipboard, Dominoes, StockSign, Stamp, Bell, Plane, FunnelBack, FunnelFront,
  Register, Mate, Sleeper, Window, WIN,
} from './parts';
import {Grain} from '../campaign/components/Backdrop';
import {LogoMark} from '../campaign/components/Logo';

// "La máquina" — Reel publicitario de Ítera.
// Idea: a las 3:12 AM entra un pedido y una máquina casera, hecha con objetos de todos los días,
// lo anota, descuenta stock, factura, avisa al cliente y cobra. Al final se ve que el dueño duerme.
// Remate: "Tu negocio puede trabajar mientras dormís."

export const WORLD_H = 4400;
const t = (f: number) => f / FPS;

const PLOP = EV.plop as number;
export const MAQUINA_DURATION = DURATION;

// ---------- cámara ----------
type Cam = {cx: number; cy: number; s: number};
const CAM: Cam[] = (() => {
  const out: Cam[] = [];
  let y = -170, v = 0;
  const w = 7.5; // resorte críticamente amortiguado
  const dt = 1 / FPS;
  const overview: Cam = {cx: 540, cy: 1745, s: 0.389}; // del teléfono al piso, debajo del texto
  const win: Cam = {cx: WIN.x + WIN.w / 2, cy: WIN.y + WIN.h * 0.42, s: 5.2};
  let pullFrom: Cam | null = null;
  for (let f = 0; f < MAQUINA_DURATION; f++) {
    const tt = f / FPS;
    const b = SIM.frames[Math.min(f, SIM.frames.length - 1)];
    const target = Math.max(-170, Math.min(WORLD_H - 1920, b ? b.y - 880 : -170));
    const a = w * w * (target - y) - 2 * w * v;
    v += a * dt;
    y += v * dt;
    // empuje inicial: arrancamos más cerca del teléfono
    const hookS = interpolate(tt, [0, 1.6], [1.16, 1], {extrapolateRight: 'clamp', easing: ease.inOut});
    const track: Cam = {cx: 540, cy: y + 960 + (hookS - 1) * 260, s: hookS};
    if (tt < TL.pull) {
      out.push(track);
      pullFrom = track;
    } else if (tt < TL.dive) {
      const p = tw(tt, TL.pull, TL.pull + TL.pullDur, 0, 1, ease.cam);
      const from = pullFrom!;
      const ls = Math.exp(interpolate(p, [0, 1], [Math.log(from.s), Math.log(overview.s)]));
      const hold = tw(tt, TL.pull + TL.pullDur, TL.dive, 0, 1, (v) => v); // empuje lento mientras amanece
      out.push({cx: 540, cy: interpolate(p, [0, 1], [from.cy, overview.cy]), s: ls * (1 + hold * 0.035)});
    } else {
      const p = tw(tt, TL.dive, TL.dive + TL.diveDur, 0, 1, ease.dive);
      const ls = Math.exp(interpolate(p, [0, 1], [Math.log(overview.s * 1.035), Math.log(win.s)]));
      // la ventana viaja desde donde está en el plano general hasta el centro, al ritmo del zoom
      const k = Math.log(ls / overview.s) / Math.log(win.s / overview.s);
      const s0 = overview.s * 1.035;
      const p0x = (win.cx - overview.cx) * s0 + 540, p0y = (win.cy - overview.cy) * s0 + 960;
      const px = interpolate(k, [0, 1], [p0x, 540]), py = interpolate(k, [0, 1], [p0y, 960]);
      out.push({cx: win.cx - (px - 540) / ls, cy: win.cy - (py - 960) / ls, s: ls});
    }
  }
  return out;
})();

// ---------- fondo del mundo ----------
const Room: React.FC = () => (
  <g>
    <defs>
      <pattern id="wallpaper" width="72" height="72" patternUnits="userSpaceOnUse">
        <rect width="72" height="72" fill={P.wall} />
        <rect x="0" width="36" height="72" fill={P.wall2} opacity="0.45" />
        <circle cx="54" cy="18" r="3" fill={P.wood} opacity="0.25" />
        <circle cx="54" cy="54" r="3" fill={P.wood} opacity="0.25" />
      </pattern>
      <pattern id="tapeTex" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="none" />
        <line x1="0" y1="0" x2="6" y2="6" stroke="#FFFFFF" strokeWidth="1" opacity="0.5" />
      </pattern>
      <pattern id="floor" width="220" height="60" patternUnits="userSpaceOnUse">
        <rect width="220" height="60" fill={P.wood} />
        <rect width="220" height="30" fill={P.wood2} opacity="0.35" />
        <line x1="0" y1="0" x2="220" y2="0" stroke={P.wood2} strokeWidth="3" />
        <line x1="140" y1="0" x2="140" y2="30" stroke={P.wood2} strokeWidth="3" />
        <line x1="60" y1="30" x2="60" y2="60" stroke={P.wood2} strokeWidth="3" />
      </pattern>
    </defs>
    <rect x={-1600} y={-400} width={4280} height={4550 + 400} fill="url(#wallpaper)" />
    <rect x={-1600} y={4150} width={4280} height={30} fill={P.cream} />
    <rect x={-1600} y={4180} width={4280} height={600} fill="url(#floor)" />
    <ellipse cx={720} cy={4250} rx={520} ry={60} fill={P.terracotta} opacity={0.85} />
    <ellipse cx={720} cy={4250} rx={440} ry={44} fill="none" stroke={P.cream} strokeWidth={6} strokeDasharray="18 14" opacity={0.6} />
  </g>
);

// ---------- teléfono y notificación (gancho) ----------
const PH = {x: 395, y: 430, w: 290, h: 580};
const NOTI = {x: 410, y: 585, w: 260, h: 115};
const Phone: React.FC<{tt: number}> = ({tt}) => {
  const on = 1 - tw(tt, 2.8, 3.3);
  const buzz = tt > 0.35 && tt < 1.0 ? Math.sin(tt * 95) * 3.2 * (1 - (tt - 0.35) / 0.65) : 0;
  return (
    <g transform={`translate(${buzz} 0) rotate(${buzz * 0.4} 540 1010)`}>
      {/* estante */}
      <rect x={300 + 12} y={1010 + 16} width={480} height={30} fill="rgba(70,45,20,0.17)" />
      <rect x={300} y={1010} width={480} height={30} rx={4} fill={P.wood} />
      <rect x={PH.x + 12} y={PH.y + 16} width={PH.w} height={PH.h} rx={46} fill="rgba(70,45,20,0.17)" />
      <rect x={PH.x} y={PH.y} width={PH.w} height={PH.h} rx={46} fill={P.ink} />
      <rect x={PH.x + 12} y={PH.y + 12} width={PH.w - 24} height={PH.h - 24} rx={36} fill="#14162A" />
      <g opacity={on}>
        <defs>
          <linearGradient id="lock" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#3B2A7E" />
            <stop offset="1" stopColor="#8D5BD8" />
          </linearGradient>
        </defs>
        <rect x={PH.x + 12} y={PH.y + 12} width={PH.w - 24} height={PH.h - 24} rx={36} fill="url(#lock)" />
        <text x={540} y={PH.y + 118} textAnchor="middle" fontFamily={FONT.sans} fontWeight={300} fontSize={80} fill="#FFFFFF">3:12</text>
        <text x={540} y={PH.y + 150} textAnchor="middle" fontFamily={FONT.sans} fontWeight={500} fontSize={20} fill="#FFFFFF" opacity={0.8}>lunes 21 de diciembre</text>
      </g>
      <rect x={510} y={PH.y + 22} width={60} height={14} rx={7} fill={P.ink} />
    </g>
  );
};

const Notification: React.FC<{tt: number}> = ({tt}) => {
  if (tt < 0.3 || tt > T.pop + 0.02) return null;
  const slide = tw(tt, 0.3, 0.58, 0, 1, ease.back);
  const lift = tw(tt, 0.95, 1.12, 0, 1, ease.out);
  const m = tw(tt, 1.12, T.pop, 0, 1, ease.inOut);
  const cx = 540, cy0 = NOTI.y + NOTI.h / 2;
  const w = interpolate(m, [0, 1], [NOTI.w, R * 2]) * (1 + lift * 0.06 * (1 - m));
  const h = interpolate(m, [0, 1], [NOTI.h, R * 2]) * (1 + lift * 0.06 * (1 - m));
  const cy = interpolate(slide, [0, 1], [cy0 - 60, cy0]) - lift * 8 - m * 2;
  const rx = interpolate(m, [0, 1], [24, R]);
  const fill = interpolateColors(m, [0, 1], ['#FFFFFF', P.violet]);
  const textO = 1 - tw(tt, 1.12, 1.24);
  return (
    <g opacity={tw(tt, 0.3, 0.4)}>
      <rect x={cx - w / 2 + 6} y={cy - h / 2 + 10 + lift * 10} width={w} height={h} rx={rx} fill="rgba(20,10,50,0.35)" />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={rx} fill={fill} />
      <g opacity={textO}>
        <rect x={cx - w / 2 + 16} y={cy - 38} width={44} height={44} rx={11} fill={P.violet} />
        <g transform={`translate(${cx - w / 2 + 22} ${cy - 32})`}><LogoSvg size={32} /></g>
        <text x={cx - w / 2 + 72} y={cy - 22} fontFamily={FONT.sans} fontWeight={600} fontSize={15} fill="#6B6680">TIENDA ONLINE · ahora</text>
        <text x={cx - w / 2 + 72} y={cy + 4} fontFamily={FONT.sans} fontWeight={800} fontSize={21} fill={P.ink}>Nuevo pedido #1042</text>
        <text x={cx - w / 2 + 16} y={cy + 40} fontFamily={FONT.sans} fontWeight={500} fontSize={19} fill={P.ink2}>Mate imperial x2 · $48.500</text>
      </g>
    </g>
  );
};

// Isotipo blanco chiquito (para el ícono y la bolita).
const LogoSvg: React.FC<{size: number; color?: string}> = ({size, color = '#FFFFFF'}) => (
  <svg viewBox="0 0 48 48" width={size} height={size} x={0} y={0} overflow="visible">
    <g fill="none" strokeWidth="8" strokeLinejoin="round" stroke={color}>
      <path d="M5 31V19l13-13h14L19 19v10" />
      <path d="M43 17v12L30 42H16l13-13V19" opacity={0.75} />
    </g>
  </svg>
);

// ---------- la bolita (el pedido) ----------
const Ball: React.FC<{f: number; night: number}> = ({f, night}) => {
  const tt = t(f);
  if (tt < T.pop) return null;
  const b = SIM.frames[Math.min(f, SIM.frames.length - 1)];
  if (!b) return null;
  if (b.mode === 'in' && tt > PLOP + 0.25) return null;
  const prev = [1, 2, 3].map((k) => SIM.frames[Math.max(0, f - k)]).filter(Boolean) as {x: number; y: number}[];
  const sp = prev[0] ? Math.hypot(b.x - prev[0].x, b.y - prev[0].y) : 0;
  const pop = spring01(tt - T.pop, 2.4, 7);
  const s = interpolate(pop, [0, 1], [0.6, 1]);
  const sink = b.mode === 'in' ? tw(tt, PLOP, PLOP + 0.2) : 0;
  return (
    <g>
      {/* estela de movimiento */}
      {sp > 9 && prev.map((q, i) => (
        <circle key={i} cx={q.x} cy={q.y} r={R * (1 - i * 0.12)} fill={P.violet} opacity={0.18 - i * 0.05} />
      ))}
      <circle cx={b.x} cy={b.y} r={R * 3.2} fill="url(#ballGlow)" opacity={0.55 * night + 0.1} />
      <g transform={`translate(${b.x} ${b.y}) scale(${s * (1 - sink * 0.3)})`} opacity={1 - sink}>
        <circle cx={SHX_B} cy={SHY_B} r={R} fill="rgba(70,45,20,0.2)" />
        <circle r={R} fill="url(#ballFill)" />
        <g transform={`rotate(${(b.a * 180) / Math.PI})`}>
          <g transform="translate(-13 -13)"><LogoSvg size={26} /></g>
        </g>
        <ellipse cx={-9} cy={-11} rx={8} ry={5} fill="#FFFFFF" opacity={0.7} transform="rotate(-30 -9 -11)" />
      </g>
      {/* onda del "pop" al nacer */}
      {tt - T.pop < 0.5 && (
        <circle cx={540} cy={640} r={R + (tt - T.pop) * 260} fill="none" stroke={P.violetLight} strokeWidth={6 * (1 - (tt - T.pop) / 0.5)} opacity={1 - (tt - T.pop) / 0.5} />
      )}
    </g>
  );
};
const SHX_B = 10, SHY_B = 14;

// ---------- textos en pantalla ----------
const Note: React.FC<{tt: number; at: number; out: number; y: number; children: React.ReactNode; rot?: number; w?: number}> = ({tt, at, out, y, children, rot = -2, w = 760}) => {
  const k = tt - at;
  if (k < 0 || tt > out + 0.4) return null;
  const inn = spring01(k, 1.4, 7.5);
  const o = tw(tt, out, out + 0.3, 1, 0, ease.in);
  const dy = interpolate(inn, [0, 1], [-40, 0]) + tw(tt, out, out + 0.3, 0, -30, ease.in);
  return (
    <div style={{position: 'absolute', left: (1080 - w) / 2, top: y, width: w, display: 'flex', justifyContent: 'center',
      transform: `translateY(${dy}px) rotate(${rot}deg) scale(${interpolate(inn, [0, 1], [0.9, 1])})`, opacity: Math.min(tw(k, 0, 0.1), o)}}>
      <div style={{background: P.cream, padding: '26px 44px 30px', borderRadius: 6, boxShadow: '10px 14px 0 rgba(30,34,48,0.22)',
        fontFamily: FONT.sans, color: P.ink, textAlign: 'center'}}>
        {children}
      </div>
    </div>
  );
};

// ---------- cierre ----------
const Word: React.FC<{tt: number; at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({tt, at, children, style}) => {
  const p = tw(tt, at, at + 0.55, 0, 1, ease.out);
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: 8, marginBottom: -8}}>
      <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 110}%) rotate(${(1 - p) * 6}deg)`, ...style}}>{children}</span>
    </span>
  );
};

const EndCard: React.FC<{tt: number}> = ({tt}) => {
  const e = TL.end - 0.35;
  const k = tt - e;
  if (tt < TL.dive + TL.diveDur - 0.12) return null;
  // la bolita vuelve, rueda y se convierte en el logo
  const rollP = tw(tt, e + 2.0, e + 2.75, 0, 1, ease.out);
  const ballX = interpolate(rollP, [0, 1], [-80, 540]);
  const morph = tw(tt, e + 2.75, e + 3.05, 0, 1, ease.inOut);
  const logoDraw = tw(tt, e + 2.85, e + 3.5, 0, 1, ease.out);
  const cta = spring01(tt - (e + 3.4), 1.5, 7);
  const sunDrift = k * 14;
  // el sol arranca exactamente donde estaba en la ventana y se acomoda
  const sunMove = tw(tt, TL.dive + TL.diveDur, TL.dive + TL.diveDur + 1.1, 0, 1, ease.inOut);
  const sunX = interpolate(sunMove, [0, 1], [462, 760]);
  const sunY = interpolate(sunMove, [0, 1], [1246, 1500]);
  const sunR = interpolate(sunMove, [0, 1], [364, 330]);
  return (
    <AbsoluteFill style={{opacity: tw(tt, TL.dive + TL.diveDur - 0.12, TL.dive + TL.diveDur + 0.06)}}>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${P.sky3} 0%, ${P.sky2} 55%, ${P.sky1} 100%)`}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={sunX} cy={sunY - sunDrift} r={sunR} fill="#FFE7A3" opacity={0.9} />
        <circle cx={sunX} cy={sunY - sunDrift} r={sunR * 1.27} fill="#FFE7A3" opacity={0.25 * sunMove} />
        {/* nubes de papel recortado */}
        {[[930, 930, 0.9], [880, 300, 0.8], [260, 1640, 1.2]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x + k * (8 + i * 6)} ${y}) scale(${s})`}>
            <path d="M-120 30 C -120 -10, -70 -20, -50 -5 C -40 -50, 30 -55, 45 -10 C 80 -25, 125 0, 120 30 Z" fill="rgba(70,45,20,0.12)" transform="translate(10 14)" />
            <path d="M-120 30 C -120 -10, -70 -20, -50 -5 C -40 -50, 30 -55, 45 -10 C 80 -25, 125 0, 120 30 Z" fill={P.cream} />
          </g>
        ))}
        <rect x={0} y={1830} width={1080} height={90} fill="#C77B6A" />
        {/* bolita que rueda hasta el centro */}
        {morph < 1 && rollP > 0 && (
          <g transform={`translate(${ballX} ${1120}) scale(${1 + morph * 0.6})`} opacity={1 - morph}>
            <circle cx={10} cy={14} r={34} fill="rgba(70,45,20,0.2)" />
            <circle r={34} fill={P.violet} />
            <g transform={`rotate(${(ballX / 34) * 57.3}) translate(-17 -17)`}><LogoSvg size={34} /></g>
          </g>
        )}
      </svg>
      <div style={{position: 'absolute', top: 330, left: 90, right: 90, fontFamily: FONT.sans, color: P.ink, textAlign: 'left'}}>
        <div style={{fontSize: 96, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3}}>
          <Word tt={tt} at={e + 0.05}>Tu</Word> <Word tt={tt} at={e + 0.12}>negocio</Word><br />
          <Word tt={tt} at={e + 0.22}>puede</Word> <Word tt={tt} at={e + 0.29}>trabajar</Word>
        </div>
        <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 150, lineHeight: 1.0, color: P.violetDark, letterSpacing: -2, marginTop: 6}}>
          <Word tt={tt} at={e + 0.5}>mientras</Word><br />
          <Word tt={tt} at={e + 0.62}>dormís.</Word>
        </div>
        <svg width={520} height={40} style={{marginTop: -6}}>
          <path d="M6 26 C 120 8, 300 6, 510 20" stroke={P.terracotta} strokeWidth={10} fill="none" strokeLinecap="round"
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(tt, e + 0.95, e + 1.35, 0, 1, ease.inOut)} />
        </svg>
        <div style={{fontSize: 40, fontWeight: 500, lineHeight: 1.3, color: P.ink2, marginTop: 24, opacity: tw(tt, e + 1.25, e + 1.6),
          transform: `translateY(${tw(tt, e + 1.25, e + 1.6, 20, 0)}px)`}}>
          Automatizamos pedidos, stock,<br />facturas y avisos de tu negocio.
        </div>
      </div>
      {/* logo + CTA */}
      <div style={{position: 'absolute', top: 1040, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: tw(tt, e + 2.8, e + 2.95), transform: `scale(${interpolate(spring01(tt - (e + 2.8), 1.6, 7), [0, 1], [0.7, 1])})`}}>
          <LogoMark size={150} draw={logoDraw} colorA={P.violet} colorB={P.violetDark} />
          <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 104, color: P.ink, letterSpacing: -3}}>Ítera</div>
        </div>
        <div style={{marginTop: 46, opacity: tw(tt, e + 3.4, e + 3.55), transform: `translateY(${interpolate(cta, [0, 1], [40, 0])}px)`,
          display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{background: P.ink, color: P.cream, fontFamily: FONT.sans, fontWeight: 700, fontSize: 46, padding: '26px 56px', borderRadius: 999,
            boxShadow: '8px 12px 0 rgba(30,34,48,0.25)'}}>Escribinos por DM</div>
          <div style={{fontFamily: FONT.marker, fontSize: 44, color: P.ink, marginTop: 26, transform: 'rotate(-2deg)'}}>@iteraconsultora</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- composición ----------
export const Maquina: React.FC<{withAudio?: boolean; showSafeZone?: boolean}> = ({withAudio = true, showSafeZone = false}) => {
  const f = useCurrentFrame();
  const tt = t(f);
  const cam = CAM[Math.min(f, CAM.length - 1)];
  const night = 1 - tw(tt, TL.sunrise, TL.sunrise + TL.sunDur, 0, 1, ease.inOut);
  const day = 1 - night;
  const hours = 3.2 + tw(tt, TL.sunrise, TL.sunrise + TL.sunDur, 0, 4.3, ease.inOut);
  const wake = tw(tt, TL.wake, TL.wake + 0.25);
  const phoneLight = 1 - tw(tt, 2.6, 3.3);
  const transform = `translate(540px, 960px) scale(${cam.s}) translate(${-cam.cx}px, ${-cam.cy}px)`;
  const fade = tw(tt, MAQUINA_DURATION / FPS - 0.35, MAQUINA_DURATION / FPS, 0, 1, ease.in);

  return (
    <AbsoluteFill style={{background: P.wall, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: WORLD_H, transformOrigin: '0 0', transform}}>
        <svg width={1080} height={WORLD_H} viewBox={`0 0 1080 ${WORLD_H}`} style={{overflow: 'visible', position: 'absolute'}}>
          <defs>
            <radialGradient id="ballFill" cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor={P.violetLight} />
              <stop offset="0.55" stopColor={P.violet} />
              <stop offset="1" stopColor={P.violetDark} />
            </radialGradient>
            <radialGradient id="ballGlow">
              <stop offset="0" stopColor="#B79CFF" stopOpacity="0.9" />
              <stop offset="1" stopColor="#B79CFF" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="phoneGlow">
              <stop offset="0" stopColor="#C8B4FF" stopOpacity="0.85" />
              <stop offset="0.5" stopColor="#9B7BEF" stopOpacity="0.25" />
              <stop offset="1" stopColor="#9B7BEF" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFD9A0" stopOpacity="0.75" />
              <stop offset="1" stopColor="#FFD9A0" stopOpacity="0" />
            </linearGradient>
          </defs>
          <Room />
          <Clock x={190} y={760} r={92} hours={hours} />
          <Window day={day} t={tt} />
          <Phone tt={tt} />
          {/* rampas y topes */}
          <Plank seg={RAMPS.r1} kind="ruler" ext={8} />
          <StandingBook x={1050} y0={1150} y1={1530} side="right" color={P.terracotta} t={tt} hitT={EV.hit_stop1 as number} />
          <Plank seg={RAMPS.r2} kind="book" ext={6} />
          <Clipboard t={tt} />
          <StandingBook x={150} y0={1700} y1={1905} side="left" color={P.mustard} t={tt} hitT={EV.hit_stop2 as number} />
          <Plank seg={RAMPS.r3} kind="plank" ext={6} />
          <StockSign t={tt} />
          <Dominoes t={tt} />
          <Plank seg={RAMPS.r4} kind="ruler2" ext={6} />
          <Stamp t={tt} />
          <StandingBook x={110} y0={2400} y1={2660} side="left" color={P.teal} t={tt} hitT={EV.hit_stop3 as number} />
          <Plank seg={RAMPS.r5} kind="pencil" ext={4} />
          <Bell t={tt} />
          <Register t={tt} />
          <FunnelBack />
          <Mate t={tt} />
          <Sleeper t={tt} wake={wake} />
          {/* noche: un multiplicador azul sobre todo el cuarto */}
          <rect x={-1600} y={-400} width={4280} height={5400} fill={P.night} opacity={0.42 * night} style={{mixBlendMode: 'multiply'}} />
          {/* luces que no se tiñen */}
          <circle cx={540} cy={720} r={520} fill="url(#phoneGlow)" opacity={phoneLight} style={{mixBlendMode: 'screen'}} />
          <path d={`M${WIN.x} ${WIN.y} L${WIN.x + WIN.w} ${WIN.y} L ${WIN.x + WIN.w + 900} ${WIN.y + 1100} L ${WIN.x + 300} ${WIN.y + 1200} Z`}
            fill="url(#sunBeam)" opacity={day * 0.55} style={{mixBlendMode: 'screen'}} />
          <Phone2Screen tt={tt} />
          <Notification tt={tt} />
          <Ball f={f} night={night} />
          <FunnelFront t={tt} />
          <Plane t={tt} />
          {/* etiquetas de cada paso */}
          <Tape x={225} y={1075} rot={-4} t={tt} at={(EV.touch_r2 as number) - 0.1} text="Se anota solo" n={1} size={40} />
          <Tape x={575} y={1722} rot={3} t={tt} at={EV.touch_domino1 as number} text="Descuenta stock" n={2} size={40} />
          <Tape x={610} y={2505} rot={-3} t={tt} at={EV.flap as number} text="Hace la factura" n={3} size={40} />
          <Tape x={560} y={2880} rot={2.5} t={tt} at={EV.touch_bell as number} text="Le avisa al cliente" n={4} size={40} />
          <Tape x={205} y={3345} rot={-3} t={tt} at={(EV.funnel as number) + 0.3} text="Cobra solo" n={5} size={40} />
        </svg>
      </div>

      {/* textos en pantalla */}
      <Note tt={tt} at={-0.12} out={2.55} y={250}>
        <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 92, lineHeight: 1, color: P.violetDark}}>3:12 AM.</div>
        <div style={{fontSize: 58, fontWeight: 800, letterSpacing: -1.5, marginTop: 8}}>Entra un pedido.</div>
      </Note>
      <Note tt={tt} at={2.7} out={4.3} y={250} rot={1.5}>
        <div style={{fontSize: 54, fontWeight: 800, letterSpacing: -1.5}}>
          Y no hay <span style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, fontSize: 70, color: P.violetDark}}>nadie</span> despierto.
        </div>
      </Note>
      <Note tt={tt} at={TL.pull + 0.9} out={TL.dive - 0.05} y={250} rot={-1.5} w={900}>
        <div style={{fontSize: 56, fontWeight: 800, letterSpacing: -1.5}}>
          Todo esto pasó <span style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, fontSize: 74, color: P.violetDark}}>solo.</span>
        </div>
      </Note>
      <EndCard tt={tt} />
      <Grain opacity={0.08} />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, transparent 60%, rgba(40,25,10,0.22) 100%)'}} />
      <AbsoluteFill style={{background: P.cream, opacity: 0 * fade}} />
      {showSafeZone && (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <div style={{position: 'absolute', left: 90, top: 250, width: 870, height: 1230, border: '4px dashed rgba(255,0,0,0.7)'}} />
        </AbsoluteFill>
      )}
      {withAudio && <Audio src={staticFile('maquina/sonido.wav')} />}
    </AbsoluteFill>
  );
};

// Brillo de la pantalla del teléfono encima del tinte nocturno (para que "ilumine" el cuarto).
const Phone2Screen: React.FC<{tt: number}> = ({tt}) => {
  const on = 1 - tw(tt, 2.8, 3.3);
  if (on <= 0) return null;
  const buzz = tt > 0.35 && tt < 1.0 ? Math.sin(tt * 95) * 3.2 * (1 - (tt - 0.35) / 0.65) : 0;
  return (
    <g transform={`translate(${buzz} 0) rotate(${buzz * 0.4} 540 1010)`} opacity={on}>
      <rect x={PH.x + 12} y={PH.y + 12} width={PH.w - 24} height={PH.h - 24} rx={36} fill="url(#lock)" />
      <text x={540} y={PH.y + 118} textAnchor="middle" fontFamily={FONT.sans} fontWeight={300} fontSize={80} fill="#FFFFFF">3:12</text>
      <text x={540} y={PH.y + 150} textAnchor="middle" fontFamily={FONT.sans} fontWeight={500} fontSize={20} fill="#FFFFFF" opacity={0.8}>lunes 21 de diciembre</text>
      <rect x={510} y={PH.y + 22} width={60} height={14} rx={7} fill={P.ink} />
    </g>
  );
};

void MATE; void pulse;
