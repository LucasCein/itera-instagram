import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../brand';

// «03:12» — motion tech premium (Remotion, 60 fps). Un pedido entra de madrugada y recorre solo
// facturación → stock → aviso al cliente → envío. Plano secuencia que sigue al pedido; a las 9 ya está todo hecho.
// Voz: locucion/tres.json (t1–t4). Sonido: scripts/estudio/tres_sound.py.

export const TRES_FPS = 60;
export const TRES_DUR = 1140; // 19 s
const VOZ: [string, number][] = [['t1', 0.4], ['t2', 3.6], ['t3', 9.4], ['t4', 13.9]];
export const T = {
  reloj: 0.4, pedido: 2.0, sale: 2.35, factura: 3.55, stock: 4.63, cliente: 6.05, envio: 7.68, fin: 8.75,
  nadie: 9.2, automatizar: 11.1, itera: 12.5, nueve: 13.15, llegas: 14.6, hecho: 15.15, card: 16.35,
};

const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const VIO = '#663ADA';
const LIME = '#C8F169';
const CORAL = '#FF8A65';
const SKY = '#8CCBFF';
const CREAM = '#FFF6E9';
const INK = '#160E2B';
const E = {out: Easing.bezier(0.16, 1, 0.3, 1), in: Easing.bezier(0.7, 0, 0.84, 0), io: Easing.bezier(0.65, 0, 0.35, 1), back: Easing.bezier(0.34, 1.5, 0.64, 1)};
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = E.out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const mixc = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
};

// ---------- recorrido ----------
// Estaciones (centro de cada tarjeta en el "mundo") y el camino del pedido.
const ST = [
  {x: 540, y: 1000}, // aviso de pedido
  {x: 390, y: 1720}, // factura
  {x: 690, y: 2480}, // stock
  {x: 390, y: 3240}, // cliente
  {x: 690, y: 4000}, // envío
  {x: 540, y: 4620}, // listo
];
const WORLD_H = 5000;
// curva por los centros (Catmull-Rom → Bézier)
const curvePath = () => {
  const p = ST;
  let d = `M${p[0].x} ${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    const c1 = {x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6};
    const c2 = {x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6};
    d += ` C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`;
  }
  return d;
};
const PATH = curvePath();
const bez = (i: number, u: number) => {
  const p = ST;
  const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
  const c1 = {x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6};
  const c2 = {x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6};
  const m = 1 - u;
  return {
    x: m * m * m * p1.x + 3 * m * m * u * c1.x + 3 * m * u * u * c2.x + u * u * u * p2.x,
    y: m * m * m * p1.y + 3 * m * m * u * c1.y + 3 * m * u * u * c2.y + u * u * u * p2.y,
  };
};
// llegada a cada estación
const ARR = [T.sale, T.factura, T.stock, T.cliente, T.envio, T.fin];
const pillAt = (t: number) => {
  if (t <= ARR[0]) return {...ST[0], seg: -1, k: 0};
  for (let i = 0; i < ARR.length - 1; i++) {
    // sale de la estación 0.25 s después de llegar (la tarjeta "procesa")
    const dep = i === 0 ? ARR[0] : ARR[i] + 0.32;
    if (t < ARR[i + 1]) {
      if (t < dep) return {...ST[i], seg: i, k: 0};
      const u = E.io(Math.min(1, (t - dep) / (ARR[i + 1] - dep)));
      return {...bez(i, u), seg: i, k: u};
    }
  }
  return {...ST[ST.length - 1], seg: 5, k: 1};
};

// ---------- piezas ----------
const Tarjeta: React.FC<{x: number; y: number; w: number; h: number; c: string; on: number; children: React.ReactNode; tilt?: number}> = ({x, y, w, h, c, on, children, tilt = 0}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${tilt}deg) scale(${1 + on * 0.04})`}}>
    <div style={{position: 'absolute', inset: 0, top: 18, borderRadius: 48, background: mixc(c, '#000000', 0.28)}} />
    <div style={{position: 'absolute', inset: 0, bottom: 18, borderRadius: 48, background: c, overflow: 'hidden',
      boxShadow: `0 0 ${on * 90}px ${on * 10}px ${c}88`}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(255,255,255,0.35), rgba(255,255,255,0) 45%)'}} />
      {children}
    </div>
  </div>
);

const Check: React.FC<{p: number; size?: number; c?: string; bg?: string}> = ({p, size = 64, c = INK, bg = '#fff'}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`}}>
    <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 30 30">
      <path d="M5 15.5l6.5 6.5L25 8.5" stroke={c} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, p)} />
    </svg>
  </div>
);

const Lbl: React.FC<{children: React.ReactNode; c?: string; s?: number}> = ({children, c = INK, s = 30}) => (
  <div style={{fontFamily: SANS, fontWeight: 700, fontSize: s, letterSpacing: s * 0.12, textTransform: 'uppercase', color: c, opacity: 0.75}}>{children}</div>
);

const Digitos: React.FC<{from: number; to: number; p: number; style: React.CSSProperties}> = ({from, to, p, style}) => {
  const v = from + (to - from) * p;
  const n = Math.round(v);
  const frac = v - Math.floor(v);
  return <span style={{...style, fontVariantNumeric: 'tabular-nums', display: 'inline-block', transform: `translateY(${p > 0 && p < 1 ? Math.sin(frac * Math.PI) * -6 : 0}px)`}}>{n}</span>;
};

// ---------- estaciones ----------
const Estaciones: React.FC<{t: number}> = ({t}) => {
  const act = (a: number) => tw(t, a - 0.05, a + 0.25) * (1 - tw(t, a + 0.6, a + 1.2));
  const done = (a: number) => tw(t, a + 0.15, a + 0.55, 0, 1, E.back);
  // 0 · pedido
  const ped = tw(t, T.pedido - 0.35, T.pedido + 0.15, 0, 1, E.back);
  // 1 · factura
  const fl = (i: number) => tw(t, T.factura + 0.05 + i * 0.07, T.factura + 0.3 + i * 0.07);
  // 2 · stock
  const sp = tw(t, T.stock, T.stock + 0.6, 0, 1, E.io);
  // 3 · cliente
  const typing = t > T.cliente - 0.05 && t < T.cliente + 0.3;
  const msg = tw(t, T.cliente + 0.25, T.cliente + 0.6, 0, 1, E.back);
  // 4 · envío
  const tapa = tw(t, T.envio, T.envio + 0.35, 0, 1, E.io);
  const etiqueta = tw(t, T.envio + 0.2, T.envio + 0.55, 0, 1, E.back);
  return (
    <>
      <Tarjeta x={ST[0].x} y={ST[0].y} w={820} h={250} c={CREAM} on={act(T.pedido)} tilt={-1.5}>
        <div style={{display: 'flex', alignItems: 'center', gap: 30, padding: '40px 44px', transform: `scale(${ped})`, transformOrigin: 'left center'}}>
          <div style={{width: 120, height: 120, borderRadius: 34, background: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={64} height={64} viewBox="0 0 32 32"><path d="M5 9h22l-2.5 13h-17z M11 9a5 5 0 0 1 10 0" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinejoin="round" /></svg>
          </div>
          <div style={{fontFamily: SANS, color: INK}}>
            <Lbl s={24}>Nuevo pedido · 03:12</Lbl>
            <div style={{fontWeight: 800, fontSize: 50, letterSpacing: -1.5, marginTop: 4}}>#2048 · 12 cajas</div>
            <div style={{fontWeight: 600, fontSize: 34, opacity: 0.6}}>$ 186.400 · pagado</div>
          </div>
        </div>
      </Tarjeta>

      <Tarjeta x={ST[1].x} y={ST[1].y} w={560} h={470} c={CORAL} on={act(T.factura)} tilt={2}>
        <div style={{padding: '40px 44px', fontFamily: SANS, color: INK}}>
          <Lbl>Facturación</Lbl>
          <div style={{marginTop: 22, background: '#fff', borderRadius: 24, padding: '26px 28px', position: 'relative'}}>
            <div style={{fontWeight: 800, fontSize: 36}}>Factura B 0004-2048</div>
            {[0.9, 0.7, 0.8].map((w, i) => <div key={i} style={{height: 16, width: `${w * 100 * fl(i)}%`, background: '#EDE6F5', borderRadius: 8, marginTop: 16}} />)}
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 20, fontWeight: 800, fontSize: 34, opacity: fl(3)}}><span>Total</span><span>$ 186.400</span></div>
            <div style={{position: 'absolute', right: -20, top: -30, padding: '10px 22px', border: `5px solid ${VIO}`, borderRadius: 16, color: VIO, fontWeight: 800, fontSize: 30,
              transform: `rotate(-10deg) scale(${(2 - done(T.factura)) * (done(T.factura) > 0.01 ? 1 : 0)})`, opacity: done(T.factura), background: '#fff'}}>EMITIDA</div>
          </div>
        </div>
      </Tarjeta>

      <Tarjeta x={ST[2].x} y={ST[2].y} w={560} h={470} c={LIME} on={act(T.stock)} tilt={-2}>
        <div style={{padding: '40px 44px', fontFamily: SANS, color: INK}}>
          <Lbl>Stock · Yerba 1 kg</Lbl>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 10}}>
            <Digitos from={340} to={328} p={sp} style={{fontWeight: 800, fontSize: 170, letterSpacing: -8, lineHeight: 1}} />
            <span style={{fontWeight: 700, fontSize: 40, opacity: 0.6}}>cajas</span>
          </div>
          <div style={{height: 34, borderRadius: 17, background: 'rgba(22,14,43,0.12)', marginTop: 26, overflow: 'hidden'}}>
            <div style={{height: '100%', width: `${68 - sp * 2.4}%`, borderRadius: 17, background: INK}} />
          </div>
          <div style={{marginTop: 18, fontWeight: 700, fontSize: 30, opacity: tw(t, T.stock + 0.4, T.stock + 0.7)}}>− 12 · actualizado en la web</div>
        </div>
      </Tarjeta>

      <Tarjeta x={ST[3].x} y={ST[3].y} w={560} h={470} c={SKY} on={act(T.cliente)} tilt={1.5}>
        <div style={{padding: '40px 44px', fontFamily: SANS, color: INK}}>
          <Lbl>Aviso al cliente</Lbl>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 20}}>
            <div style={{width: 70, height: 70, borderRadius: 35, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 34}}>M</div>
            <div style={{fontWeight: 800, fontSize: 36}}>Marta · Almacén</div>
          </div>
          <div style={{marginTop: 22, background: '#fff', borderRadius: '30px 30px 30px 8px', padding: '22px 26px', fontSize: 31, fontWeight: 600, lineHeight: 1.25,
            transform: `scale(${typing ? 0.6 : msg})`, transformOrigin: 'left bottom', minHeight: typing ? 0 : undefined}}>
            {typing ? (
              <div style={{display: 'flex', gap: 10}}>
                {[0, 1, 2].map((i) => <div key={i} style={{width: 16, height: 16, borderRadius: 8, background: INK, opacity: 0.3 + 0.7 * Math.max(0, Math.sin(t * 18 - i))}} />)}
              </div>
            ) : (
              <>¡Hola Marta! Tu pedido #2048 está confirmado y sale hoy. <span style={{color: '#3D8BFF', fontWeight: 800}}>✓✓</span></>
            )}
          </div>
        </div>
      </Tarjeta>

      <Tarjeta x={ST[4].x} y={ST[4].y} w={560} h={470} c={VIO} on={act(T.envio)} tilt={-1.5}>
        <div style={{padding: '40px 44px', fontFamily: SANS, color: '#fff'}}>
          <Lbl c="#fff">Envío</Lbl>
          <div style={{position: 'relative', height: 300, marginTop: 10}}>
            <svg width={470} height={300} viewBox="0 0 470 300">
              <path d="M95 120 L 235 80 L 375 120 L 375 260 L 235 296 L 95 260 Z" fill="#D9A46A" />
              <path d="M235 160 L 375 120 L 375 260 L 235 296 Z" fill="#C08950" />
              <path d={`M95 120 L 235 160 L 375 120`} stroke="#B47E47" strokeWidth={4} fill="none" />
              {/* tapas */}
              <path d={`M95 120 L 235 160 L ${235 - (1 - tapa) * 60} ${160 - (1 - tapa) * 110} L ${95 - (1 - tapa) * 50} ${120 - (1 - tapa) * 90} Z`} fill="#E5B27A" />
              <path d={`M375 120 L 235 160 L ${235 + (1 - tapa) * 60} ${160 - (1 - tapa) * 110} L ${375 + (1 - tapa) * 50} ${120 - (1 - tapa) * 90} Z`} fill="#E9BC88" />
              <path d="M235 160 L 235 296" stroke="#B47E47" strokeWidth={3} />
            </svg>
            <div style={{position: 'absolute', left: 250, top: 170, width: 200, padding: '12px 16px', background: '#fff', color: INK, borderRadius: 12, fontWeight: 800, fontSize: 24,
              transform: `rotate(-8deg) scale(${etiqueta})`, boxShadow: '0 8px 18px rgba(0,0,0,0.2)'}}>
              #2048 · Marta<div style={{height: 26, marginTop: 6, background: `repeating-linear-gradient(90deg, ${INK} 0 3px, transparent 3px 6px, ${INK} 6px 8px, transparent 8px 13px)`}} />
            </div>
          </div>
        </div>
      </Tarjeta>

      {/* llegada: listo */}
      <div style={{position: 'absolute', left: ST[5].x - 70, top: ST[5].y - 70, transform: `scale(${done(T.fin)})`}}>
        <Check p={done(T.fin)} size={140} bg={LIME} />
      </div>
    </>
  );
};

const Pedido: React.FC<{t: number}> = ({t}) => {
  const p = pillAt(t);
  const vis = tw(t, T.sale - 0.25, T.sale) * (1 - tw(t, T.fin - 0.05, T.fin + 0.15));
  // estela
  const trail = Array.from({length: 10}, (_, i) => pillAt(t - (i + 1) * 0.022));
  return (
    <>
      {trail.map((q, i) => (
        <div key={i} style={{position: 'absolute', left: q.x - 22, top: q.y - 22, width: 44, height: 44, borderRadius: 22, background: LIME, opacity: vis * 0.5 * (1 - i / 10), transform: `scale(${1 - i * 0.07})`}} />
      ))}
      <div style={{position: 'absolute', left: p.x - 90, top: p.y - 40, width: 180, height: 80, borderRadius: 40, background: LIME, opacity: vis,
        boxShadow: `0 0 60px 10px ${LIME}88, 0 10px 0 ${mixc(LIME, '#000000', 0.3)}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: SANS, fontWeight: 800, fontSize: 38, color: INK, transform: `scale(${0.6 + vis * 0.4})`}}>#2048</div>
    </>
  );
};

const Rise: React.FC<{t: number; a: number; b?: number; words: string[]; style: React.CSSProperties; stagger?: number; align?: 'left' | 'center'}> = ({
  t, a, b = 99, words, style, stagger = 0.06, align = 'left',
}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: Number(style.fontSize ?? 96) * 0.26}}>
    {words.map((w, i) => (
      <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: '0.14em', marginBottom: '-0.14em'}}>
        <span style={{display: 'inline-block', ...style,
          transform: `translateY(${tw(t, a + i * stagger, a + i * stagger + 0.5, 135, 0) + tw(t, b + i * 0.03, b + i * 0.03 + 0.3, 0, -120, E.in)}%)`}}>{w}</span>
      </span>
    ))}
  </div>
);
const Hd = (s: number, c = '#fff'): React.CSSProperties => ({fontFamily: SANS, fontWeight: 800, fontSize: s, letterSpacing: -s * 0.045, color: c, lineHeight: 1});
const It = (s: number, c = LIME): React.CSSProperties => ({fontFamily: SERIF, fontStyle: 'italic', fontSize: s, color: c, lineHeight: 1.02});
const LA = 'M5 31V19l13-13h14L19 19v10';
const LB = 'M43 17v12L30 42H16l13-13V19';

// Reloj de tipografía grande con dígitos que ruedan
const Reloj: React.FC<{t: number; size: number; c: string}> = ({t, size, c}) => {
  // 03:12 → 09:00 entre nueve-0.75 y nueve
  const k = tw(t, T.nueve - 0.1, T.nueve + 0.5, 0, 1, E.io);
  const mins = 3 * 60 + 12 + k * (9 * 60 - (3 * 60 + 12));
  const hh = Math.floor(mins / 60);
  const mm = Math.floor(mins % 60);
  const s = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  const blink = Math.floor(t * 2) % 2 === 0 ? 1 : 0.25;
  return (
    <div style={{fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.05, color: c, lineHeight: 0.9, fontVariantNumeric: 'tabular-nums', display: 'flex'}}>
      {s.split('').map((ch, i) => (
        <span key={i} style={{opacity: ch === ':' ? blink : 1, display: 'inline-block', transform: `translateY(${k > 0 && k < 1 && ch !== ':' ? Math.sin(k * 40 + i) * 6 : 0}px)`}}>{ch}</span>
      ))}
    </div>
  );
};

export const Tres: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // fondo: noche → mañana
  const dia = tw(t, T.nueve - 0.7, T.nueve + 0.1, 0, 1, E.io);
  const bg = '#140B2E';
  const sol = tw(t, T.nueve - 0.75, T.nueve + 0.05, 0, 1, E.in);

  // cámara: sigue al pedido; luego se aleja para ver todo el recorrido
  const p = pillAt(t);
  const camYFollow = Math.max(ST[0].y - 140, p.y) - 960 + 120;
  const intro = tw(t, T.pedido - 0.55, T.pedido + 0.15, 0, 1, E.io); // arranca mirando el reloj y baja al aviso
  const startY = ST[0].y - 960 - 1150;
  let camY = t < T.sale ? startY + (ST[0].y - 140 - 960 + 120 - startY) * intro : camYFollow;
  // suavizado simple: mezcla con la posición un poco antes
  if (t >= T.sale) {
    const prev = Math.max(ST[0].y - 140, pillAt(t - 0.12).y) - 960 + 120;
    camY = camY * 0.55 + prev * 0.45;
  }
  const out = tw(t, T.nadie, T.nadie + 1.1, 0, 1, E.io);
  const zoom = 1 - out * 0.62;
  const centerY = WORLD_H / 2 - 100;
  const camYfinal = camY + (centerY - 960 - camY) * out;
  const worldFade = 1 - tw(t, T.nueve - 0.45, T.nueve - 0.05);

  const relojTop = interpolate(intro, [0, 1], [620, -700]);
  const card = tw(t, T.card, T.card + 0.55, 0, 1, E.io);

  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      {/* estrellas / luna */}
      <AbsoluteFill style={{opacity: 1 - dia}}>
        {Array.from({length: 40}, (_, i) => {
          const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * 1080;
          const y = (Math.sin(i * 47.3 + 2) * 0.5 + 0.5) * 1920;
          return <div key={i} style={{position: 'absolute', left: x, top: (y - camYfinal * 0.08 + 4000) % 1920, width: 4, height: 4, borderRadius: 2, background: '#fff',
            opacity: 0.25 + 0.4 * (Math.sin(t * 2 + i) * 0.5 + 0.5)}} />;
        })}
      </AbsoluteFill>
      {/* mundo */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: WORLD_H, opacity: worldFade,
        transformOrigin: '0px 0px', transform: `translate(${540 * (1 - zoom)}px, ${960 - (camYfinal + 960) * zoom}px) scale(${zoom})`}}>
        <svg width={1080} height={WORLD_H} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={PATH} stroke="rgba(255,255,255,0.14)" strokeWidth={26} fill="none" strokeLinecap="round" />
          <path d={PATH} stroke="rgba(255,255,255,0.35)" strokeWidth={4} fill="none" strokeDasharray="2 22" strokeLinecap="round" strokeDashoffset={-t * 60} />
        </svg>
        <Pedido t={t} />
        <Estaciones t={t} />
      </div>
      {/* reloj inicial */}
      <div style={{position: 'absolute', left: 0, right: 0, top: relojTop, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - tw(t, T.pedido - 0.4, T.pedido)}}>
        <div style={{transform: `scale(${tw(t, 0, 0.8, 0.9, 1)})`, opacity: tw(t, 0.05, 0.4)}}><Reloj t={t} size={300} c="#fff" /></div>
        <div style={{marginTop: 24}}><Rise t={t} a={T.reloj + 0.2} align="center" words={['de', 'la', 'mañana.']} style={It(110, LIME)} /></div>
      </div>
      {sol > 0 && <AbsoluteFill style={{background: '#FFF1DC', clipPath: `circle(${sol * 125}% at 50% 115%)`}} />}
      {/* nadie movió un dedo */}
      {t > T.nadie && t < T.nueve && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(20,11,46,0.9) 0%, rgba(20,11,46,0.0) 30%, rgba(20,11,46,0) 70%, rgba(20,11,46,0.9) 100%)`, opacity: out}} />
          <div style={{position: 'absolute', left: 80, right: 80, top: 150}}>
            <Rise t={t} a={T.nadie + 0.1} b={T.nueve - 0.8} words={['Y', 'nadie', 'movió']} style={Hd(110)} />
            <Rise t={t} a={T.nadie + 0.35} b={T.nueve - 0.75} words={['un', 'dedo.']} style={Hd(110)} />
          </div>
          <div style={{position: 'absolute', left: 80, right: 80, top: 1530}}>
            <Rise t={t} a={T.automatizar} b={T.nueve - 0.7} words={['Eso', 'es', 'automatizar']} style={Hd(84)} />
            <Rise t={t} a={T.itera - 0.2} b={T.nueve - 0.65} words={['con', 'Ítera.']} style={It(130)} />
          </div>
        </>
      )}
      {/* 09:00 */}
      {t > T.nueve - 0.05 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: tw(t, T.nueve - 0.05, T.nueve + 0.15)}}>
          <Reloj t={t} size={300} c={INK} />
          <div style={{marginTop: 30}}>
            <Rise t={t} a={T.hecho} align="center" words={['Ya', 'está', 'todo']} style={Hd(96, INK)} />
            <Rise t={t} a={T.hecho + 0.25} align="center" words={['hecho.']} style={It(140, VIO)} />
          </div>
        </div>
      )}
      {t > T.nueve && (
        <div style={{position: 'absolute', left: 90, right: 90, top: 940}}>
          {[['14 pedidos facturados', CORAL], ['Stock al día', LIME], ['14 clientes avisados', SKY], ['14 envíos listos', VIO]].map(([s, c], i) => {
            const e = tw(t, T.llegas - 0.3 + i * 0.18, T.llegas + 0.15 + i * 0.18, 0, 1, E.back);
            return (
              <div key={s} style={{display: 'flex', alignItems: 'center', gap: 26, padding: '26px 32px', marginBottom: 20, borderRadius: 36, background: '#fff',
                boxShadow: `0 12px 0 ${mixc(c, '#000000', 0.15)}, 0 20px 40px rgba(22,14,43,0.10)`, border: `4px solid ${c}`,
                transform: `translateX(${(1 - e) * (i % 2 ? 300 : -300)}px) scale(${0.9 + e * 0.1})`, opacity: Math.min(1, e * 1.5)}}>
                <Check p={tw(t, T.llegas + i * 0.18, T.llegas + 0.4 + i * 0.18, 0, 1, E.back)} size={70} bg={c} c={c === VIO ? '#fff' : INK} />
                <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 46, color: INK, letterSpacing: -1}}>{s}</div>
              </div>
            );
          })}
        </div>
      )}
      {card > 0 && (
        <AbsoluteFill style={{background: VIO, clipPath: `circle(${card * 130}% at 50% 100%)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <svg viewBox="0 0 48 48" width={170} height={170} style={{overflow: 'visible', transform: `rotate(${tw(t, T.card + 0.2, T.card + 1.2, -14, 0, E.back)}deg)`}}>
              <g fill="none" strokeWidth={8} strokeLinejoin="round">
                <path d={LA} stroke="#FFFFFF" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, T.card + 0.2, T.card + 0.8, 0, 1, E.io)} />
                <path d={LB} stroke={LIME} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, T.card + 0.35, T.card + 0.95, 0, 1, E.io)} />
              </g>
            </svg>
            <div style={{marginTop: 26}}><Rise t={t} a={T.card + 0.4} align="center" words={['Ítera']} style={Hd(140)} /></div>
            <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 42, color: '#fff', marginTop: 22, opacity: tw(t, T.card + 0.7, T.card + 1.0)}}>Automatización de procesos</div>
            <div style={{marginTop: 50, padding: '24px 48px', borderRadius: 60, background: LIME, color: INK, fontFamily: SANS, fontWeight: 800, fontSize: 38,
              boxShadow: '0 12px 0 #9DC23F', opacity: tw(t, T.card + 0.15, T.card + 0.45), transform: `scale(${tw(t, T.card + 0.15, T.card + 0.65, 0.85, 1, E.back)})`}}>
              Escribinos por DM · @iteraconsultora
            </div>
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{opacity: 0.06, mixBlendMode: 'overlay',
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 8}'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")`}} />
      {withAudio && <Audio src={staticFile('estudio/tres/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/tres/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
