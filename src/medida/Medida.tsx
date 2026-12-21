import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../campaign/theme';
import {Phone} from '../campaign/components/Devices';
import {Cursor} from '../campaign/components/Cursor';
import {LogoMark} from '../campaign/components/Logo';
import {Grain} from '../campaign/components/Backdrop';
import {ease as E, k, tw, wobble, jiggle} from '../personajes/anim';
import {
  BlurDefs, Chip, Crop, Headline, INK, MONO, Rect, Tag, Tape, TemplateScreen,
  ToolChat, ToolCuaderno, ToolPlanilla, ToolWeb, Wire, lerp, lerpRect, makeBlur,
} from './parts';

// «Tu negocio no es talle único»: Reel premium de Ítera, 1080x1920 a 60 fps, 26 s.
// Hilo conductor: una cinta métrica. Todas las posiciones son funciones del tiempo t (segundos),
// así cada cuadro es determinista. Los tiempos de sonido están en scripts/medida/sound.py.
export const MEDIDA_FPS = 60;
export const MEDIDA_DURATION = 26 * MEDIDA_FPS;

const CX = 525; // centro horizontal de la zona segura (los botones de Reels ocupan la derecha)
const R: Rect = {x: 129, y: 712, w: 792, h: 495}; // pantalla de la notebook (y del "plano")
const SQ: Rect = {x: CX - 110, y: 490, w: 220, h: 220}; // cuadrado que se vuelve isotipo

// Herramientas sueltas: centro, giro y tamaño en la escena del problema.
const P2 = [
  {x: 300, y: 735, r: -6, w: 380, h: 290},
  {x: 768, y: 815, r: 5, w: 360, h: 250},
  {x: 318, y: 1150, r: 4, w: 370, h: 280},
  {x: 752, y: 1240, r: -5, w: 350, h: 300},
];
// Lugar de cada herramienta en el plano (relativo a R) y qué mide.
const SLOT = [
  {x: 36, y: 392, w: 720, h: 82, label: 'tu stock'},
  {x: 36, y: 92, w: 340, h: 250, label: 'tus clientes'},
  {x: 0, y: 0, w: 792, h: 58, label: 'tu marca'},
  {x: 410, y: 80, w: 346, h: 290, label: 'tus pedidos'},
];
const WIRE_KIND = [0, 1, 2, 3];
const TOOLS = [ToolPlanilla, ToolChat, ToolWeb, ToolCuaderno];

// Captura de KHAM: tarjeta destacada en la web (1280 de ancho) y en la versión móvil (780).
const KW = 0.61875; // 792 / 1280
const DC: Rect = {x: R.x + 658 * KW, y: R.y + 148 * KW, w: 558 * KW, h: 570 * KW};
const PH_W = 440;
const PH_H = PH_W * 2.05;
const SCR_W = PH_W - PH_W * 0.035 * 2; // 409.2
const SCR_H = PH_H - PH_W * 0.035 * 2; // 871.2
const MS = SCR_W / 780;
const MSCROLL0 = 400;
const MC: Rect = {x: CX - SCR_W / 2 + 40 * MS, y: 1000 - SCR_H / 2 + (1092 - MSCROLL0) * MS, w: 702 * MS, h: 638 * MS};

const phoneScreen = (cx: number, cy: number, s: number): Rect => ({x: cx - (SCR_W * s) / 2, y: cy - (SCR_H * s) / 2, w: SCR_W * s, h: SCR_H * s});

const Abs: React.FC<{x: number; y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, ...style}}>{children}</div>
);

// Pantalla móvil con una captura larga que se desplaza.
const MobileShot: React.FC<{src: string; W: number; H: number; scroll: number; content?: number}> = ({src, W, H, scroll, content = 780}) => (
  <Crop src={src} W={W} H={H} sx={0} sy={scroll} sw={content} sh={content * (SCR_H / SCR_W)} w={SCR_W} h={SCR_H} />
);

export const Medida: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const dt = 1 / fps;
  const {list: blurs, blur} = makeBlur();
  const vel = (fn: (x: number) => number) => fn(t) - fn(t - dt);

  // ============ 1. Gancho: la plantilla "talle único" ============
  const cy1f = (x: number) => k(x, [[0, 1750], [0.72, 1000, E.back]]) + k(x, [[2.32, 0], [2.85, 340, E.in]]);
  const cy1 = cy1f(t);
  const s1 = k(t, [[0, 0.86], [0.72, 1, E.out], [2.32, 1], [2.85, 0.9, E.in]]);
  const squeeze = k(t, [[1.62, 0], [2.12, 1, E.in], [2.22, 0, E.snap]]);
  const sx1 = 1 - 0.085 * squeeze + wobble(t, 2.22, 0.045, 3.6, 7) + (squeeze > 0.3 ? jiggle(t, 2, 0.003, 70) : 0);
  const shellOp = 1 - tw(t, 2.45, 2.85);

  // cinta que abraza el celular
  const tapeY1 = cy1 - 70;
  const tapeIn = (x: number) => k(x, [[0.74, 1150], [1.12, -180, E.out]]);
  const snapL = (x: number) => k(x, [[2.2, 0], [2.7, -1150, E.in]]);
  const snapR = (x: number) => k(x, [[2.2, 0], [2.7, 1150, E.in]]);
  const tapeX1 = tapeIn(t);
  const tapeBob = wobble(t, 1.12, 10, 2.4, 5);
  const tagRot = t < 1.18 ? 0 : 32 * Math.exp(-2.4 * (t - 1.18)) * Math.cos((t - 1.18) * Math.PI * 2 * 1.05) + (t > 2.2 ? (t - 2.2) * 90 : 0);

  // ============ 2. Problema: herramientas sueltas ============
  const drag = (x: number) => k(x, [[5.08, 0], [5.66, 1, E.io], [5.86, 1], [6.38, 0, E.back]]);
  const misfit = k(t, [[5.55, 0], [5.66, 1], [6.0, 1], [6.2, 0]]);
  const sweepX = (x: number) => k(x, [[6.38, -2300], [7.25, 1180, E.io]]);

  const cardState = (i: number, x: number) => {
    const lx = (i % 2 ? 1 : -1) * (SCR_W * 0.25 * (420 / PH_W));
    const ly = (i < 2 ? -1 : 1) * (SCR_H * 0.25 * (420 / PH_W));
    const squeezeX = 1 - 0.085 * k(x, [[1.62, 0], [2.12, 1, E.in], [2.22, 0, E.snap]]);
    const sc = k(x, [[0, 0.86], [0.72, 1, E.out]]);
    const cy = k(x, [[0, 1750], [0.72, 1000, E.back]]);
    const tw0 = 195.3, th0 = 415.8;
    const pre = {cx: CX + lx * squeezeX * sc, cy: cy + ly * sc, w: tw0 * squeezeX * sc, h: th0 * sc};
    const crack = k(x, [[2.12, 0], [2.24, 1, E.snap]]) * 8;
    pre.cx += (i % 2 ? 1 : -1) * crack;
    pre.cy += (i < 2 ? -1 : 1) * crack;
    const ps = tw(x, 2.26 + i * 0.05, 2.98 + i * 0.05, 0, 1, E.out);
    const amp = tw(x, 2.8, 3.6);
    const f = P2[i];
    let fx = f.x + amp * 12 * Math.sin(x * 1.1 + i * 1.7);
    let fy = f.y + amp * 14 * Math.sin(x * 0.85 + i * 2.3);
    let fr = f.r + amp * 1.6 * Math.sin(x * 0.7 + i);
    if (i === 2) {
      const d = drag(x);
      fx += d * 205;
      fy += d * -150;
      fr += d * 9 + (x > 5.62 && x < 5.9 ? jiggle(x, 7, 2.2, 60) : 0);
    }
    const a = 6.6 + (f.x / 1080) * 0.42;
    const pa = tw(x, a, a + 0.7, 0, 1, E.io);
    const sl = SLOT[i];
    const scx = R.x + sl.x + sl.w / 2;
    const scy = R.y + sl.y + sl.h / 2;
    const cx = lerp(lerp(pre.cx, fx, ps), scx, pa);
    const cyy = lerp(lerp(pre.cy, fy, ps), scy, pa);
    const w = lerp(lerp(pre.w, f.w, ps), sl.w, pa);
    const h = lerp(lerp(pre.h, f.h, ps), sl.h, pa);
    return {cx, cy: cyy, w, h, ps, pa, amp, rz: lerp(fr * ps, 0, pa), pre};
  };

  // ============ 3. Medimos: el plano y la revelación ============
  const revealY = k(t, [[8.85, R.y - 56], [9.5, R.y + R.h + 6, E.io]]);
  const rulerX = (x: number) => k(x, [[7.3, 1250], [7.82, R.x, E.out], [9.5, R.x], [9.95, 1300, E.in]]);
  const rulerY = t < 8.85 ? R.y - 66 : revealY - 26;
  const planOp = tw(t, 6.95, 7.4);

  // ============ 4. Solución ============
  const lapF = t < 15 ? tw(t, 8.7, 9.12, 0, 1, E.out) : tw(t, 18.5, 18.9, 0, 1, E.out) * (1 - tw(t, 20.95, 21.25));
  const gx = (x: number) => k(x, [[11.95, 0], [12.6, -1050, E.in]]);
  const gs = k(t, [[9.4, 1], [11.9, 1.03, E.io], [12.6, 0.82, E.in]]);
  const gr = k(t, [[11.95, 0], [12.6, -7, E.in]]);
  const showKhamLaptop = t >= 8.84 && t < 12.65;
  const lift = k(t, [[11.5, 1], [11.6, 0.965, E.in], [11.95, 1.07, E.back]]);
  const fly = tw(t, 12.0, 12.86, 0, 1, E.io);
  const cardRect = lerpRect(DC, MC, fly);
  const flyArc = -150 * Math.sin(Math.PI * fly);
  const cardVis = t >= 11.5 && t < 12.98;

  // celular KHAM
  const phX = (x: number) => k(x, [[12.0, 1500], [12.72, CX, E.out]]);
  const phScale = k(t, [[14.75, 1], [15.35, 0.74, E.io]]) * (1 + wobble(t, 12.88, 0.018, 3, 6));
  const phY = k(t, [[14.75, 1000], [15.35, 1040, E.io]]);
  const phRot = k(t, [[12.0, 12], [12.72, 0, E.out]]);
  const khamScroll = k(t, [[13.3, MSCROLL0], [14.7, 1900, E.io], [15.4, 1950], [18.0, 2600, E.io]]);
  const lX = (x: number) => k(x, [[15.0, -520], [15.62, CX - 282, E.out], [17.9, CX - 282], [18.38, -700, E.in]]);
  const rX = (x: number) => k(x, [[15.12, 1600], [15.74, CX + 282, E.out], [17.9, CX + 282], [18.38, 1750, E.in]]);
  const tagTapeX = (x: number) => k(x, [[15.3, -1500], [15.78, -110, E.out], [17.85, -110], [18.35, 1300, E.in]]);

  // transformación a notebook (sistema de gestión) y cierre
  const PS = phoneScreen(CX, 1040, 0.74);
  const pm = tw(t, 18.05, 18.75, 0, 1, E.io);
  const p5 = tw(t, 21.0, 21.6, 0, 1, E.io);
  const morphRect = t < 21 ? lerpRect(PS, R, pm) : lerpRect(R, SQ, p5);
  const morphRad = t < 21 ? lerp(52.5 * 0.74, 6, pm) : lerp(6, 62, p5);
  const morphVis = t >= 18.05 && t < 22.0;
  const sqScale = k(t, [[21.58, 1], [21.95, 0, E.in]]);
  const sqRot = k(t, [[21.55, 0], [21.95, 90, E.in]]);

  const curStyle = (x: number, y: number, extra?: React.CSSProperties) => ({position: 'absolute' as const, left: x, top: y, ...extra});

  // ---------- dibujo ----------
  const tiles = [0, 1, 2, 3].map((i) => cardState(i, t));
  const order = [0, 1, 3, 2];

  return (
    <AbsoluteFill style={{overflow: 'hidden', fontFamily: F.sans}}>
      {/* Fondo: papel lavanda con grilla técnica muy suave */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #FAF8FE 0%, #F2EDFC 55%, #EAE1FA 100%)'}} />
      <AbsoluteFill style={{
        backgroundImage: 'linear-gradient(rgba(102,58,218,0.06) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(102,58,218,0.06) 1.5px, transparent 1.5px)',
        backgroundSize: '54px 54px', backgroundPosition: `${(CX % 54)}px ${(-t * 6) % 54}px`,
        WebkitMaskImage: 'radial-gradient(ellipse 75% 60% at 50% 52%, #000 30%, transparent 100%)',
        opacity: 0.55 + 0.45 * tw(t, 6.9, 7.6) * (1 - tw(t, 9.3, 10.2))}} />
      <AbsoluteFill style={{background: `radial-gradient(circle at ${30 + 8 * Math.sin(t * 0.3)}% ${38 + 6 * Math.cos(t * 0.25)}%, rgba(142,107,255,0.16), transparent 45%), radial-gradient(circle at ${75 + 6 * Math.cos(t * 0.35)}% ${70 + 5 * Math.sin(t * 0.3)}%, rgba(102,58,218,0.10), transparent 40%)`}} />

      {/* ===== Titulares ===== */}
      <Headline t={t} inAt={0.12} outAt={2.1} lines={['Tu negocio', 'no es *talle único.*']} size={88} />
      <Headline t={t} inAt={2.55} outAt={6.4} lines={['Herramientas sueltas.', 'Parches que *no encajan.*']} size={76} />
      <Headline t={t} inAt={6.85} outAt={8.9} lines={['Primero medimos', '*cómo trabajás.*']} size={88} />
      <Headline t={t} inAt={9.35} outAt={11.5} lines={['Diseñamos tu web', 'con *tu identidad.*']} size={84} />
      <Headline t={t} inAt={11.95} outAt={14.45} lines={['Que se adapta', 'a *cada pantalla.*']} size={88} />
      <Headline t={t} inAt={14.9} outAt={17.55} lines={['Cada negocio,', '*a su medida.*']} size={88} />
      <Headline t={t} inAt={18.0} outAt={20.85} lines={['Sistemas que', '*ordenan tu día.*']} size={88} />

      {/* ===== 1. Celular plantilla ===== */}
      {t < 2.9 && (
        <div style={{position: 'absolute', left: CX - 210, top: cy1 - 430.5, width: 420, height: 861, opacity: shellOp,
          transform: `scale(${s1 * sx1}, ${s1})`, filter: blur('b-shell', 0, vel(cy1f))}}>
          <Phone w={420} screenBg="#EFEDF3" glare={0.7} />
        </div>
      )}

      {/* conectores rotos entre herramientas */}
      {t > 3.2 && t < 6.8 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - tw(t, 6.4, 6.7)}}>
          {[[0, 1], [0, 2], [1, 3], [2, 3]].map(([a, b], j) => {
            const A = tiles[a];
            const B = tiles[b];
            const d = tw(t, 3.3 + j * 0.12, 3.75 + j * 0.12, 0, 1, E.out);
            const P = (u: number) => [lerp(A.cx, B.cx, u), lerp(A.cy, B.cy, u)];
            const [x1, y1] = P(0.25);
            const [x2, y2] = P(0.25 + 0.17 * d);
            const [x3, y3] = P(0.75);
            const [x4, y4] = P(0.75 - 0.17 * d);
            const [mx, my] = P(0.5);
            const xs = tw(t, 3.8 + j * 0.1, 4.1 + j * 0.1, 0, 1, E.back);
            return (
              <g key={j}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#E0475A" strokeWidth={4} strokeDasharray="10 9" strokeLinecap="round" />
                <line x1={x3} y1={y3} x2={x4} y2={y4} stroke="#E0475A" strokeWidth={4} strokeDasharray="10 9" strokeLinecap="round" />
                <g transform={`translate(${mx} ${my}) scale(${xs})`}>
                  <circle r={20} fill="#fff" stroke="#E0475A" strokeWidth={3.5} />
                  <path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#E0475A" strokeWidth={4} strokeLinecap="round" />
                </g>
              </g>
            );
          })}
        </svg>
      )}

      {/* ===== 3. Plano: fondo de la pantalla medida ===== */}
      {t > 6.9 && t < 9.6 && (
        <div style={{position: 'absolute', left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: 8,
          background: 'rgba(255,255,255,0.7)', border: '2.5px solid rgba(102,58,218,0.35)', opacity: planOp,
          transform: `scale(${lerp(0.94, 1, planOp)})`,
          clipPath: t > 8.85 ? `inset(${Math.max(0, revealY + 28 - R.y)}px 0 0 0)` : undefined}} />
      )}

      {/* ===== Notebook: carcasa ===== */}
      {lapF > 0.001 && (
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${R.x + R.w / 2}px ${R.y + R.h / 2}px`,
          transform: `translateX(${t < 18 ? gx(t) : 0}px) scale(${t < 18 ? gs : 1}) rotate(${t < 18 ? gr : 0}deg) translateY(${50 * tw(t, 20.95, 21.25, 0, 1, E.in)}px)`,
          filter: t < 18 ? blur('b-lap', vel(gx), 0) : undefined}}>
          <div style={{position: 'absolute', left: R.x - 17, top: R.y - 27, width: R.w + 34, height: R.h + 44, borderRadius: '30px 30px 10px 10px',
            background: 'linear-gradient(180deg, #2E2D34, #111115)', opacity: lapF,
            transform: `scale(${lerp(1.05, 1, lapF)})`, boxShadow: `0 60px 110px rgba(40,20,90,${0.32 * lapF})`}}>
            <div style={{position: 'absolute', top: 10, left: '50%', width: 8, height: 8, marginLeft: -4, borderRadius: 4, background: '#3a3a46'}} />
          </div>
          <div style={{position: 'absolute', left: R.x - 58, top: R.y + R.h + 15 + 30 * (1 - lapF), width: R.w + 116, height: 30, opacity: lapF,
            borderRadius: '4px 4px 26px 26px', background: 'linear-gradient(180deg, #ECEBF1 0%, #BAB9C3 55%, #8D8C97 100%)',
            boxShadow: '0 30px 50px rgba(40,20,90,0.25)'}}>
            <div style={{position: 'absolute', top: 0, left: '50%', width: 140, height: 11, marginLeft: -70, borderRadius: '0 0 10px 10px', background: '#A6A5B0'}} />
          </div>
          {/* web real de KHAM, revelada por la cinta */}
          {showKhamLaptop && (
            <div style={{position: 'absolute', left: R.x, top: R.y, width: R.w, height: R.h, overflow: 'hidden', borderRadius: 6, background: '#fff',
              clipPath: t < 9.55 ? `inset(0 0 ${Math.max(0, R.y + R.h - (revealY + 28))}px 0)` : undefined}}>
              <Crop src="projects/kham-web.jpg" W={1280} H={7348} sx={0} sy={0} sw={1280} sh={800} w={R.w} h={R.h} />
              {t >= 11.5 && (
                <div style={{position: 'absolute', left: DC.x - R.x, top: DC.y - R.y, width: DC.w, height: DC.h, borderRadius: 12,
                  background: '#ECECF0', boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.06)'}} />
              )}
              <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 35%)'}} />
            </div>
          )}
          {/* etiqueta de proyecto real */}
          {t > 9.9 && t < 12.7 && (
            <Abs x={0} y={R.y + R.h + 92} style={{width: 1050, display: 'flex', justifyContent: 'center',
              opacity: tw(t, 10.0, 10.45), transform: `translateY(${tw(t, 10.0, 10.6, 30, 0, E.out)}px)`}}>
              <Chip dot="#22C483">Tienda online real · KHAM</Chip>
            </Abs>
          )}
        </div>
      )}

      {/* ===== Herramientas / plano ===== */}
      {t < 9.6 && (
        <div style={{position: 'absolute', inset: 0, clipPath: t > 8.85 ? `inset(${revealY + 28}px 0 0 0)` : undefined}}>
          {order.map((i) => {
            const c = tiles[i];
            const ry = 180 * c.ps + (i % 2 ? -13 : 13) * c.amp * (1 - c.pa);
            const rx = 9 * c.amp * (1 - c.pa);
            const back = ry > 90;
            const outer = lerp(52.5, 26, c.ps);
            const inner = 26 * c.ps;
            const rad = c.pa > 0 ? `${lerp(26, 10, c.pa)}px` :
              [i === 0 ? outer : inner, i === 1 ? outer : inner, i === 3 ? outer : inner, i === 2 ? outer : inner].map((v) => `${v}px`).join(' ');
            const Tool = TOOLS[i];
            const f = P2[i];
            const toolOp = 1 - tw(c.pa, 0.25, 0.6);
            const wireOp = tw(c.pa, 0.3, 0.7);
            const prev = cardState(i, t - dt);
            const mb = blur(`b-tile${i}`, c.cx - prev.cx, c.cy - prev.cy, 0.18);
            if (t < 2.26) return null; // antes del corte, la pantalla es una sola pieza
            return (
              <div key={i} style={{position: 'absolute', left: c.cx - c.w / 2, top: c.cy - c.h / 2, width: c.w, height: c.h,
                transform: `perspective(1400px) rotateZ(${c.rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`, filter: mb}}>
                <div style={{position: 'absolute', inset: 0, borderRadius: rad, overflow: 'hidden',
                  boxShadow: `0 ${30 * c.ps}px ${60 * c.ps}px rgba(40,20,90,${0.2 * c.ps * (1 - c.pa)})${i === 2 && misfit > 0 ? `, 0 0 0 ${5 * misfit}px rgba(224,71,90,${misfit})` : ''}`}}>
                  {!back ? (
                    <div style={{position: 'absolute', left: 0, top: 0, width: 195.3, height: 415.8, transformOrigin: '0 0',
                      transform: `scale(${c.w / 195.3}, ${c.h / 415.8})`}}>
                      <div style={{position: 'absolute', left: -(i % 2) * 195.3, top: -(i < 2 ? 0 : 415.8)}}>
                        <TemplateScreen w={390.6} h={831.6} />
                      </div>
                    </div>
                  ) : (
                    <div style={{position: 'absolute', inset: 0, transform: 'scaleX(-1)'}}>
                      {toolOp > 0 && (
                        <div style={{position: 'absolute', left: (c.w - f.w) / 2, top: (c.h - f.h) / 2, width: f.w, height: f.h, opacity: toolOp,
                          transform: `scale(${c.w / f.w}, ${c.h / f.h})`}}>
                          <Tool />
                        </div>
                      )}
                      {wireOp > 0 && <div style={{position: 'absolute', inset: 0, opacity: wireOp}}><Wire kind={WIRE_KIND[i]} w={c.w} h={c.h} /></div>}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {/* pantalla del celular antes del corte (una sola pieza) */}
          {t < 2.5 && (
            <div style={{position: 'absolute', left: CX - SCR_W * (420 / PH_W) / 2, top: cy1 - SCR_H * (420 / PH_W) / 2,
              width: SCR_W * (420 / PH_W), height: SCR_H * (420 / PH_W), borderRadius: 52.5, overflow: 'hidden',
              transform: `scale(${s1 * sx1}, ${s1})`, opacity: t < 2.26 ? 1 : 0, filter: blur('b-scr', 0, vel(cy1f))}}>
              <TemplateScreen w={390.6} h={831.6} />
              <div style={{position: 'absolute', top: 12, left: '50%', width: 118, height: 34, marginLeft: -59, borderRadius: 20, background: '#000'}} />
            </div>
          )}
          {/* cotas de medida sobre el plano */}
          {t > 7.8 && SLOT.map((sl, i) => {
            const a = 7.9 + i * 0.13;
            const d = tw(t, a, a + 0.45, 0, 1, E.out);
            const pill = tw(t, a + 0.15, a + 0.55, 0, 1, E.back);
            const y = R.y + sl.y + sl.h / 2;
            return (
              <React.Fragment key={i}>
                <div style={{position: 'absolute', left: R.x + sl.x + 14, top: y - 1.5, width: sl.w - 28, height: 3, background: C.violet,
                  transform: `scaleX(${d})`}} />
                {[0, 1].map((e) => (
                  <div key={e} style={{position: 'absolute', left: R.x + sl.x + (e ? sl.w - 16 : 13), top: y - 13, width: 3, height: 26,
                    background: C.violet, opacity: d}} />
                ))}
                <div style={{position: 'absolute', left: R.x + sl.x + sl.w / 2, top: y, transform: `translate(-50%, -50%) scale(${pill})`,
                  padding: '9px 20px', borderRadius: 999, background: C.violet, color: '#fff', fontFamily: MONO, fontWeight: 700, fontSize: 23,
                  whiteSpace: 'nowrap', boxShadow: '0 10px 22px rgba(102,58,218,0.35)'}}>{sl.label}</div>
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* ===== 1. Cinta que abraza la plantilla ===== */}
      {t > 0.7 && t < 2.75 && (
        <>
          <div style={{position: 'absolute', left: tapeX1 + snapL(t), top: tapeY1 + tapeBob, transformOrigin: '100% 50%',
            transform: `rotate(${k(t, [[2.2, 0], [2.7, -10, E.in]])}deg)`, filter: blur('b-t1', vel(tapeIn) + vel(snapL), 0)}}>
            <Tape length={CX - tapeX1 + 2} thick={60} offset={0} />
          </div>
          <div style={{position: 'absolute', left: Math.max(CX, tapeX1) + snapR(t), top: tapeY1 + tapeBob, transformOrigin: '0 50%',
            transform: `rotate(${k(t, [[2.2, 0], [2.7, 10, E.in]])}deg)`, filter: blur('b-t2', vel(tapeIn) + vel(snapR), 0)}}>
            <Tape length={1300} thick={60} offset={Math.max(CX, tapeX1) - tapeX1} hook />
            {t > 1.15 && (
              <div style={{position: 'absolute', left: 92, top: 56, transformOrigin: '125px 0', transform: `rotate(${tagRot}deg)`,
                opacity: tw(t, 1.15, 1.25)}}>
                <Tag text="TALLE ÚNICO" sub="sirve para todos" />
              </div>
            )}
          </div>
        </>
      )}

      {/* ===== 2→3. Cinta que barre y ordena ===== */}
      {t > 6.35 && t < 7.3 && (
        <div style={{position: 'absolute', left: sweepX(t), top: 936, filter: blur('b-sweep', vel(sweepX), 0, 0.12)}}>
          <Tape length={2300} thick={64} offset={sweepX(t) * -1} hook />
        </div>
      )}

      {/* ===== 3. Regla sobre el plano, que después baja y revela ===== */}
      {t > 7.25 && t < 10.0 && (
        <div style={{position: 'absolute', left: rulerX(t), top: rulerY, filter: blur('b-ruler', vel(rulerX), 0, 0.15),
          opacity: 1 - tw(t, 9.8, 10.0)}}>
          <Tape length={R.w} thick={52} offset={0} />
        </div>
      )}

      {/* ===== 4. Tarjeta que salta de la web al celular ===== */}
      {/* celulares laterales */}
      {t > 14.95 && t < 18.45 && (
        <>
          {[{x: lX, rot: -7, src: 'projects/curnuta-movil.jpg', W: 780, H: 9978, sc: k(t, [[15.6, 0], [17.8, 1500, E.io]]), d: 0},
            {x: rX, rot: 7, src: 'projects/ceyba-movil.jpg', W: 876, H: 23000, sc: k(t, [[15.7, 0], [17.8, 1700, E.io]]), d: 0.12}].map((p, j) => {
            const x = p.x(t);
            const rot = p.rot + k(t, [[15.0 + p.d, j ? 14 : -14], [15.62 + p.d, 0, E.out], [17.9, 0], [18.38, j ? 16 : -16, E.in]]);
            return (
              <div key={j} style={{position: 'absolute', left: x - PH_W / 2, top: 1065 - PH_H / 2, width: PH_W, height: PH_H,
                transform: `scale(0.68) rotate(${rot}deg)`, filter: blur(`b-side${j}`, vel(p.x), 0)}}>
                <Phone w={PH_W} glare={0.6}>
                  <MobileShot src={p.src} W={p.W} H={p.H} scroll={p.sc} />
                </Phone>
              </div>
            );
          })}
        </>
      )}

      {/* celular KHAM */}
      {t > 11.98 && t < 18.4 && (
        <div style={{position: 'absolute', left: phX(t) - PH_W / 2, top: phY - PH_H / 2, width: PH_W, height: PH_H,
          transform: t < 18.05 ? `scale(${phScale}) rotate(${phRot}deg)` : `scale(${0.74 * (1 + 0.6 * pm)})`,
          opacity: t < 18.05 ? 1 : 1 - tw(t, 18.05, 18.32), filter: blur('b-ph', vel(phX), 0)}}>
          <Phone w={PH_W} glare={0.6} screenBg={t < 18.05 ? '#fff' : 'transparent'}>
            {t < 18.05 && <MobileShot src="projects/kham-movil.jpg" W={780} H={21224} scroll={khamScroll} />}
          </Phone>
        </div>
      )}

      {/* etiquetas "a medida" de cada proyecto */}
      {t > 15.25 && t < 18.4 && (
        <div style={{position: 'absolute', left: tagTapeX(t), top: 598, filter: blur('b-tagtape', vel(tagTapeX), 0)}}>
          <Tape length={1300} thick={44} offset={600} />
          {[{x: CX - 282, text: 'CURNUTA', sub: 'cuadernos', s: 70, at: 15.8},
            {x: CX, text: 'KHAM', sub: 'gorras al por mayor', s: 34, at: 15.7},
            {x: CX + 282, text: 'CEYBA', sub: 'construcción', s: 70, at: 15.9}].map((g) => {
            const d = t - g.at;
            const rot = d < 0 ? 0 : 26 * Math.exp(-2.6 * d) * Math.cos(d * Math.PI * 2 * 1.1);
            return (
              <div key={g.text} style={{position: 'absolute', left: g.x + 110 - 115, top: 40, transformOrigin: '115px 0',
                transform: `rotate(${rot}deg) translateY(${tw(t, g.at, g.at + 0.3, -30, 0, E.out)}px)`, opacity: tw(t, g.at, g.at + 0.15)}}>
                <Tag text={g.text} sub={g.sub} string={g.s} w={230} />
              </div>
            );
          })}
        </div>
      )}

      {/* tarjeta que vuela */}
      {cardVis && (
        <div style={{position: 'absolute', left: cardRect.x, top: cardRect.y + flyArc, width: cardRect.w, height: cardRect.h,
          borderRadius: lerp(12, 16, fly), overflow: 'hidden', transform: `scale(${lift * lerp(1, 1 / 1.07, fly)}) rotate(${-6 * Math.sin(Math.PI * fly)}deg)`,
          boxShadow: `0 ${40 * (lift - 0.9) * 5}px ${80 * (lift - 0.9) * 5}px rgba(30,15,70,0.3)`,
          opacity: 1 - tw(t, 12.86, 12.96), filter: blur('b-card', (t > 12 ? (lerpRect(DC, MC, tw(t, 12.0, 12.86, 0, 1, E.io)).x - lerpRect(DC, MC, tw(t - dt, 12.0, 12.86, 0, 1, E.io)).x) : 0), 0, 0.15)}}>
          <Crop src="projects/kham-web.jpg" W={1280} H={7348} sx={658} sy={148} sw={558} sh={570} w={cardRect.w} h={cardRect.h} opacity={1 - tw(t, 12.25, 12.65)} />
          <Crop src="projects/kham-movil.jpg" W={780} H={21224} sx={40} sy={1092} sw={702} sh={638} w={cardRect.w} h={cardRect.h} opacity={tw(t, 12.25, 12.65)} />
        </div>
      )}

      {/* ===== pantalla que cambia de forma: celular → notebook → isotipo ===== */}
      {morphVis && (
        <div style={{position: 'absolute', left: morphRect.x, top: morphRect.y, width: morphRect.w, height: morphRect.h,
          borderRadius: morphRad, overflow: 'hidden', background: '#fff',
          transform: `scale(${sqScale}) rotate(${sqRot}deg)`,
          boxShadow: t > 21 ? `0 30px 60px rgba(102,58,218,${0.35 * p5})` : undefined}}>
          <Crop src="projects/kham-movil.jpg" W={780} H={21224} sx={0} sy={khamScroll} sw={780} sh={780 * (morphRect.h / morphRect.w)} w={morphRect.w} h={morphRect.h}
            opacity={1 - tw(t, 18.22, 18.55)} />
          <Crop src="projects/ceyba-interno-web.jpg" W={1280} H={1060} sx={0} sy={k(t, [[19.0, 0], [20.9, 150, E.io]])} sw={1280}
            sh={1280 * (morphRect.h / morphRect.w)} w={morphRect.w} h={morphRect.h} opacity={tw(t, 18.22, 18.55)} />
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(135deg, #7A52EA, ${C.violet} 55%, ${C.deep})`, opacity: tw(t, 21.0, 21.4)}} />
        </div>
      )}

      {/* conexiones del sistema */}
      {t > 18.9 && t < 21.35 && (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - tw(t, 20.92, 21.3), transform: `translateY(${80 * tw(t, 20.92, 21.3, 0, 1, E.in)}px)`}}>
          {[{x: 235, label: 'Web', c: '#22C483'}, {x: CX, label: 'Gestión', c: C.violet}, {x: 815, label: 'Automatización', c: '#F2A93B'}].map((n, i) => {
            const a = 18.95 + i * 0.1;
            const p = tw(t, a, a + 0.5, 0, 1, E.back);
            const lineD = tw(t, a + 0.2, a + 0.6, 0, 1, E.out);
            const y0 = R.y + R.h + 46;
            const y1 = 1318;
            return (
              <React.Fragment key={n.label}>
                <div style={{position: 'absolute', left: n.x - 1.5, top: y0, width: 3, height: (y1 - y0) * lineD, background: 'rgba(102,58,218,0.35)'}} />
                {[0, 1].map((q) => {
                  const u = ((t - (a + 0.5)) * 1.3 + q * 0.5 + i * 0.17) % 1;
                  if (t < a + 0.5) return null;
                  return <div key={q} style={{position: 'absolute', left: n.x - 6, top: lerp(y1, y0, u) - 6, width: 12, height: 12, borderRadius: 6,
                    background: n.c, boxShadow: `0 0 12px ${n.c}`, opacity: Math.sin(u * Math.PI)}} />;
                })}
                <div style={{position: 'absolute', left: n.x, top: 1350, transform: `translate(-50%, -50%) scale(${p})`}}>
                  <Chip dot={n.c} size={28}>{n.label}</Chip>
                </div>
              </React.Fragment>
            );
          })}
          <div style={{position: 'absolute', left: 0, width: 1050, top: 1418, textAlign: 'center', fontFamily: MONO, fontSize: 21, color: '#6C6680',
            opacity: tw(t, 19.4, 19.8)}}>Sistema de gestión de Ceyba · demo con datos ficticios</div>
        </div>
      )}

      {/* ===== 5. Cierre ===== */}
      {t > 21.5 && (
        <>
          <div style={{position: 'absolute', left: CX - 120, top: 600 - 120, width: 240, height: 240,
            transform: `scale(${k(t, [[21.6, 0.6], [22.15, 1, E.back]])})`}}>
            <LogoMark size={240} draw={tw(t, 21.62, 22.4, 0, 1, E.out)} />
          </div>
          <Headline t={t} inAt={21.9} outAt={99} lines={['Tecnología', '*a tu medida.*']} size={104} top={770} />
          {t > 22.45 && (
            <div style={{position: 'absolute', left: CX - 310 * tw(t, 22.5, 23.0, 0, 1, E.out), top: 1030, width: 620 * tw(t, 22.5, 23.0, 0, 1, E.out),
              overflow: 'hidden'}}>
              <div style={{marginLeft: -310 + 310 * tw(t, 22.5, 23.0, 0, 1, E.out)}}><Tape length={620} thick={26} offset={0} /></div>
            </div>
          )}
          <div style={{position: 'absolute', left: 0, width: 1050, top: 1085, textAlign: 'center', fontSize: 44, fontWeight: 500, color: '#4B4560',
            letterSpacing: '-0.02em', opacity: tw(t, 22.8, 23.2), transform: `translateY(${tw(t, 22.8, 23.4, 24, 0, E.out)}px)`}}>
            Contanos cómo trabajás.
          </div>
          {t > 23.2 && (() => {
            const press = k(t, [[24.3, 0], [24.38, 1], [24.55, 0, E.out]]);
            return (
              <div style={{position: 'absolute', left: CX, top: 1245, transform: `translate(-50%, -50%) scale(${tw(t, 23.25, 23.75, 0.6, 1, E.back) * (1 - 0.05 * press)})`,
                opacity: tw(t, 23.25, 23.45), padding: '30px 58px', borderRadius: 999, background: `linear-gradient(135deg, #7A52EA, ${C.violet})`,
                color: '#fff', fontSize: 42, fontWeight: 700, letterSpacing: '-0.02em', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18,
                boxShadow: `0 24px 50px rgba(102,58,218,0.4), inset 0 1px 0 rgba(255,255,255,0.35)`}}>
                Escribinos por DM
                <svg width="34" height="34" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            );
          })()}
          <div style={{position: 'absolute', left: 0, width: 1050, top: 1335, textAlign: 'center', fontSize: 36, fontWeight: 600, color: INK,
            opacity: tw(t, 23.65, 24.0), transform: `translateY(${tw(t, 23.65, 24.2, 20, 0, E.out)}px)`}}>@iteraconsultora</div>
        </>
      )}

      {/* ===== Cursores ===== */}
      {t > 4.3 && t < 6.6 && (() => {
        const c2 = cardState(2, Math.min(t, 5.86));
        const gxp = c2.cx + 40;
        const gyp = c2.cy + 30;
        const x = t < 4.95 ? k(t, [[4.35, 1010], [4.95, gxp, E.io]]) : t < 5.86 ? gxp : k(t, [[6.0, gxp], [6.55, 1100, E.in]]);
        const y = t < 4.95 ? k(t, [[4.35, 1600], [4.95, gyp, E.io]]) : t < 5.86 ? gyp : k(t, [[6.0, gyp], [6.55, 1650, E.in]]);
        const click = k(t, [[4.98, 0], [5.05, 1], [5.82, 1], [5.9, 0]]);
        const rp = t > 5.0 && t < 5.45 ? tw(t, 5.0, 5.45) : -1;
        return <div style={curStyle(0, 0)}><Cursor x={x} y={y} click={click} ripple={rp} dark /></div>;
      })()}
      {t > 10.55 && t < 12.3 && (() => {
        const cx = DC.x + DC.w / 2 + 30;
        const cy = DC.y + DC.h / 2 + 40;
        const x = k(t, [[10.6, 1010], [11.35, cx, E.io], [11.75, cx], [12.25, 1100, E.in]]);
        const y = k(t, [[10.6, 1580], [11.35, cy, E.io], [11.75, cy], [12.25, 1650, E.in]]);
        const click = k(t, [[11.42, 0], [11.5, 1], [11.62, 0]]);
        const rp = t > 11.5 && t < 11.95 ? tw(t, 11.5, 11.95) : -1;
        return <Cursor x={x} y={y} click={click} ripple={rp} dark />;
      })()}
      {t > 23.6 && (() => {
        const x = k(t, [[23.7, 1010], [24.22, CX + 120, E.io]]);
        const y = k(t, [[23.7, 1620], [24.22, 1262, E.io]]);
        const click = k(t, [[24.28, 0], [24.36, 1], [24.5, 0]]);
        const rp = t > 24.36 && t < 24.85 ? tw(t, 24.36, 24.85) : -1;
        return <Cursor x={x} y={y} click={click} ripple={rp} dark />;
      })()}

      <Grain opacity={0.045} />
      <BlurDefs list={blurs} />
      {withAudio && <Audio src={staticFile('medida/sonido.wav')} />}
    </AbsoluteFill>
  );
};
