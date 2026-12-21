import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F, ease, tw} from '../campaign/theme';
import {Kinetic} from '../campaign/components/Kinetic';
import {DotGrid, Grain, Lights, Vignette} from '../campaign/components/Backdrop';
import {SetFondo, useIntermedio} from './intermedio';

export {C, F, ease, tw};
export type Mode = 'noche' | 'dia';
export type SceneProps = {s: any; d: number; mode: Mode; index: number; total: number; talk?: number; presenter?: boolean; cast?: 'host' | 'loop' | 'duo'};

// Saca emojis (en el servidor pueden salir como cuadraditos) y espacios dobles.
export const clean = (t = '') => t.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();

// "Texto normal |texto destacado" → líneas para <Kinetic>, con lo destacado en serif itálica.
export const titleLines = (raw: string, highlight?: string, maxChars?: number) => {
  const txt = clean(raw);
  const [a, b] = txt.includes('|') ? txt.split('|') : [txt, ''];
  const words = [
    ...a.split(' ').filter(Boolean).map((w) => ({w, em: !!highlight && w.toLowerCase().replace(/[^\p{L}]/gu, '') === highlight.toLowerCase().replace(/[^\p{L}]/gu, '')})),
    ...b.split(' ').filter(Boolean).map((w) => ({w, em: true})),
  ];
  const len = words.reduce((n, x) => n + x.w.length + 1, 0);
  const size = len <= 16 ? 112 : len <= 30 ? 94 : len <= 46 ? 80 : 68;
  const max = maxChars ?? (size >= 112 ? 13 : size >= 94 ? 16 : size >= 80 ? 19 : 23);
  const lines: string[] = [];
  let cur: string[] = [];
  let curLen = 0;
  for (const x of words) {
    const wl = x.w.length * (x.em ? 0.85 : 1);
    if (cur.length && curLen + wl > max) { lines.push(cur.join(' ')); cur = []; curLen = 0; }
    cur.push(x.em ? `*${x.w}*` : x.w);
    curLen += wl + 1;
  }
  if (cur.length) lines.push(cur.join(' '));
  return {lines, size};
};

export const Title: React.FC<{text?: string; highlight?: string; mode: Mode; start?: number; top?: number; align?: 'left' | 'center'; scale?: number; exitAt?: number}> = ({
  text, highlight, mode, start = 8, top = 280, align = 'left', scale = 1, exitAt,
}) => {
  if (!text) return null;
  const {lines, size} = titleLines(text, highlight);
  return (
    <div style={{position: 'absolute', left: align === 'center' ? 0 : 90, right: align === 'center' ? 0 : undefined, top}}>
      <Kinetic start={start} lines={lines} size={size * scale} align={align} exitAt={exitAt}
        color={mode === 'noche' ? C.white : C.text} accent={mode === 'noche' ? C.lilac : C.violet} />
    </div>
  );
};

// Fondo + cámara + textura según el modo de luz.
export const Stage: React.FC<{mode: Mode; d: number; children: React.ReactNode; glow?: number; drift?: boolean; red?: number}> = ({mode, d, children, glow = 0, drift = true, red = 0}) => {
  const f = useCurrentFrame();
  const z = drift ? interpolate(f, [0, d], [1.0, 1.035]) : 1;
  const nivel = useIntermedio();
  if (nivel.on) {
    // Nivel intermedio: set fotorrealista de fondo (ver ./intermedio.tsx).
    return (
      <AbsoluteFill style={{overflow: 'hidden', background: C.ink}}>
        <SetFondo d={d} mode={mode} z={1} />
        {red > 0 && <AbsoluteFill style={{background: `radial-gradient(circle at 50% 58%, rgba(255,77,94,${0.28 * red}) 0%, rgba(255,77,94,0) 60%)`}} />}
        {glow > 0 && <AbsoluteFill style={{background: `radial-gradient(circle at 50% 60%, rgba(142,107,255,${0.25 * glow}) 0%, rgba(142,107,255,0) 55%)`}} />}
        <AbsoluteFill style={{transform: `scale(${z})`}}>{children}</AbsoluteFill>
        <Vignette strength={mode === 'noche' ? 0.5 : 0.25} />
        <Grain opacity={mode === 'noche' ? 0.075 : 0.055} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {mode === 'noche' ? (
        <Lights base={C.ink} intensity={1 + glow * 0.4} lights={[
          {x: 540, y: 1150, r: 640 + glow * 120, color: 'rgba(102,58,218,0.42)', drift: 30},
          {x: 140, y: 380, r: 520, color: 'rgba(56,32,120,0.45)'},
          {x: 980, y: 760, r: 420, color: 'rgba(142,107,255,0.16)'},
          {x: 540, y: 1100, r: 700, color: `rgba(255,77,94,${0.3 * red})`, drift: 10},
        ]} />
      ) : (
        <>
          <Lights base={`linear-gradient(170deg, ${C.lav} 0%, ${C.lav2} 60%, ${C.lav3} 100%)`} lights={[
            {x: 900, y: 520, r: 600, color: 'rgba(142,107,255,0.26)'},
            {x: 150, y: 1500, r: 700, color: 'rgba(102,58,218,0.16)'},
            {x: 540, y: 1000, r: 520, color: 'rgba(255,255,255,0.65)'},
          ]} />
          <DotGrid offset={-f * 0.6} />
        </>
      )}
      <AbsoluteFill style={{transform: `scale(${z})`}}>{children}</AbsoluteFill>
      {mode === 'noche' && <Vignette strength={0.55} />}
      <Grain opacity={mode === 'noche' ? 0.07 : 0.045} />
    </AbsoluteFill>
  );
};

// Tarjeta blanca (día) o de vidrio (noche).
export const Card: React.FC<{mode: Mode; style?: React.CSSProperties; children?: React.ReactNode; active?: number}> = ({mode, style, children, active = 0}) => (
  <div style={{borderRadius: 32, fontFamily: F.sans, overflow: 'hidden', position: 'relative',
    ...(mode === 'dia'
      ? {background: 'linear-gradient(160deg,#FFFFFF,#FBF9FF)', color: C.text,
        boxShadow: `0 34px 70px rgba(56,32,120,0.15), 0 6px 16px rgba(56,32,120,0.07), 0 0 0 ${2 + active * 3}px rgba(102,58,218,${0.08 + active * 0.5}), 0 0 ${active * 60}px rgba(102,58,218,${active * 0.35})`}
      : {background: 'linear-gradient(160deg, rgba(44,35,72,0.92), rgba(20,15,36,0.94))', color: C.white,
        border: '1.5px solid rgba(255,255,255,0.10)',
        boxShadow: `0 40px 90px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12), 0 0 ${active * 70}px rgba(142,107,255,${active * 0.5})`}),
    ...style}}>
    {children}
  </div>
);

// Íconos de línea (se eligen por palabra clave o emoji).
export const ICONS: Record<string, string> = {
  box: 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5 12 12l9-4.5M12 12v9',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  truck: 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01',
  card: 'M3 6h18v12H3zM3 10h18M7 15h4',
  bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
  chat: 'M4 5h16v11H9l-5 4z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',
  check: 'M4 12.5l5 5L20 6.5',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7z',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .3-1.4-1.4L17 5l-3-1-1 2h-2l-1-2-3 1 .4 2L6 8.3 4 8 3 11l2 1v0l-2 1 1 3 2-.3 1.4 1.4L7 19l3 1 1-2h2l1 2 3-1-.4-2 1.4-1.4 2 .3 1-3z',
  send: 'M3 11l18-8-8 18-2-8z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
};
const EMOJI: [RegExp, string][] = [
  [/🛍|🛒|compra|elige|carrito|tienda/i, 'bag'], [/💳|💰|paga|pago|cobr/i, 'card'], [/🚚|📦|envío|envio|despach|stock|caja/i, 'truck'],
  [/📅|🗓|turno|agenda|reserva/i, 'calendar'], [/💬|📱|whatsapp|mensaje|responde|consulta|chat/i, 'chat'], [/📊|📈|reporte|panel|dato/i, 'chart'],
  [/🔔|aviso|recordatorio|notific/i, 'bell'], [/✅|listo|confirm/i, 'check'], [/👤|cliente/i, 'user'], [/⚡|auto/i, 'bolt'],
  [/🔍|busca|google/i, 'search'], [/⏰|⏱|hora|tiempo/i, 'clock'], [/🌐|web|página|pagina/i, 'globe'], [/factura|📄|📝/i, 'doc'],
];
export const iconFor = (...hints: (string | undefined)[]) => {
  const h = hints.filter(Boolean).join(' ');
  for (const [re, k] of EMOJI) if (re.test(h)) return k;
  return 'bolt';
};
export const Icon: React.FC<{name: string; size?: number; color?: string; bg?: string; box?: number}> = ({name, size = 30, color = C.violet, bg, box = 58}) => (
  <div style={{width: box, height: box, borderRadius: box * 0.31, background: bg ?? C.lav2, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
    <svg viewBox="0 0 24 24" width={size} height={size}><path d={ICONS[name] || ICONS.bolt} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

// Entrada estándar de un elemento: sube, gira apenas y aparece.
export const rise = (f: number, at: number, dist = 90, dur = 30) => {
  const p = tw(f, at, at + dur, 0, 1, ease.out);
  return {opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * dist}px) rotateX(${(1 - p) * -18}deg)`};
};
export const pop = (f: number, at: number, dur = 16) => tw(f, at, at + dur, 0, 1, ease.back);

// Línea de datos con un punto de luz que la recorre.
export const FlowLine: React.FC<{d: string; at: number; dur?: number; dark?: boolean; keep?: boolean}> = ({d, at, dur = 28, dark, keep}) => {
  const f = useCurrentFrame();
  const p = tw(f, at, at + dur, 0, 1, ease.inOut);
  if (f < at) return null;
  const col = dark ? C.lilac : C.violet;
  return (
    <g opacity={keep ? 1 : 1 - tw(f, at + dur + 40, at + dur + 70, 0, 0.6)}>
      <path d={d} fill="none" stroke={dark ? 'rgba(201,184,255,0.25)' : 'rgba(102,58,218,0.22)'} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" />
      <path d={d} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {p < 1 && <path d={d} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="0.04 1" strokeDashoffset={0.04 - p}
        style={{filter: 'drop-shadow(0 0 10px #8E6BFF) drop-shadow(0 0 20px #8E6BFF)'}} />}
    </g>
  );
};

// Subtítulos (opcionales): la frase de la voz, abajo, en una píldora.
export const Caption: React.FC<{text?: string; d: number; mode: Mode}> = ({text, d, mode}) => {
  const f = useCurrentFrame();
  if (!text) return null;
  const p = tw(f, 10, 26) * (1 - tw(f, d - 14, d));
  return (
    <div style={{position: 'absolute', left: 90, right: 120, top: 1500, display: 'flex', justifyContent: 'center', opacity: p}}>
      <div style={{fontFamily: F.sans, fontSize: 34, fontWeight: 600, lineHeight: 1.3, textAlign: 'center', padding: '14px 26px', borderRadius: 22,
        color: mode === 'noche' ? '#fff' : C.text, background: mode === 'noche' ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.7)'}}>{clean(text)}</div>
    </div>
  );
};
