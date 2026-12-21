import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../brand';
import {LogoMark} from '../campaign/components/Logo';
import plan from './plan.json';

// «¿Seguís haciendo todo a mano?» — motion collage de técnicas mixtas para Ítera.
// Recortes en semitono/fotocopia (objetos dibujados y procesados por scripts/collage/prep.py),
// papel rasgado, tipografía gigante, marcador a mano y stop motion a 12 cuadros por segundo.

loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});

export const FPS = 30;
export const COLLAGE_DURATION = Math.round(plan.end * FPS);

type Line = {id: string; text: string; at: number; dur: number};
const L: Record<string, Line> = Object.fromEntries((plan.lines as Line[]).map((l) => [l.id, l]));
const at = (id: string) => L[id].at;
const end = (id: string) => L[id].at + L[id].dur;

const C = {
  paper: '#F2EDE3',
  paper2: '#E6DFD1',
  ink: '#141414',
  violet: '#663ADA',
  deep: '#382078',
  red: '#FF4B2B',
  lav: '#E9E1FB',
};
const ANTON = 'Anton';
const MARKER = 'Permanent Marker';
const SANS = 'DM Sans';

// ---------- utilidades ----------
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const outBack = (x: number) => {const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);};
const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const inExpo = (x: number) => (x <= 0 ? 0 : Math.pow(2, 10 * x - 10));
const p01 = (t: number, a: number, d: number) => clamp((t - a) / d);
// stop motion: el tiempo avanza a saltos de 1/12 s
const step = (t: number, fps = 12) => Math.floor(t * fps) / fps;
const jit = (t: number, seed: string, amp: number, fps = 12) => (random(`${seed}${Math.floor(t * fps)}`) - 0.5) * 2 * amp;

// Borde rasgado: polígono con dientes irregulares.
const tornPath = (w: number, h: number, seed: string, edges = {top: true, bottom: true, left: false, right: false}, tooth = 16) => {
  const pts: string[] = [];
  const n = (len: number) => Math.max(2, Math.round(len / tooth));
  const r = (i: number, s: string) => (random(`${seed}${s}${i}`) - 0.5) * tooth * 1.1;
  const nx = n(w), ny = n(h);
  for (let i = 0; i <= nx; i++) pts.push(`${(i / nx) * w},${edges.top ? r(i, 't') : 0}`);
  for (let i = 1; i <= ny; i++) pts.push(`${w + (edges.right ? r(i, 'r') : 0)},${(i / ny) * h}`);
  for (let i = nx - 1; i >= 0; i--) pts.push(`${(i / nx) * w},${h + (edges.bottom ? r(i, 'b') : 0)}`);
  for (let i = ny - 1; i > 0; i--) pts.push(`${edges.left ? r(i, 'l') : 0},${(i / ny) * h}`);
  return pts.join(' ');
};

// Tira de papel rasgado con texto (o sin texto).
const Strip: React.FC<{x: number; y: number; w: number; h: number; rot?: number; color: string; seed: string; children?: React.ReactNode; shadow?: boolean}> = ({x, y, w, h, rot = 0, color, seed, children, shadow = true}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, transformOrigin: '50% 50%'}}>
    <svg width={w + 40} height={h + 40} style={{position: 'absolute', left: -20, top: -20, overflow: 'visible'}}>
      {shadow && <polygon points={tornPath(w, h, seed)} transform="translate(26 30)" fill="#000" opacity={0.22} />}
      <polygon points={tornPath(w, h, seed)} transform="translate(20 20)" fill={color} />
    </svg>
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>{children}</div>
  </div>
);

// Cinta adhesiva
const Tape: React.FC<{x: number; y: number; w?: number; rot?: number}> = ({x, y, w = 160, rot = 0}) => (
  <svg width={w} height={60} style={{position: 'absolute', left: x - w / 2, top: y - 30, transform: `rotate(${rot}deg)`, overflow: 'visible'}}>
    <polygon points={tornPath(w, 50, `tape${x}${y}`, {top: false, bottom: false, left: true, right: true}, 10)} fill="#F5EFC8" opacity={0.78} />
  </svg>
);

// Recorte (objeto en semitono) con sombra de papel.
const Cut: React.FC<{src: string; x: number; y: number; w: number; rot?: number; s?: number; o?: number; flip?: boolean}> = ({src, x, y, w, rot = 0, s = 1, o = 1, flip}) => (
  <Img src={staticFile(`collage/${src}.png`)} style={{position: 'absolute', left: x - w / 2, top: y, width: w, opacity: o,
    transform: `translateY(-50%) rotate(${rot}deg) scale(${s * (flip ? -1 : 1)}, ${s})`, filter: 'drop-shadow(10px 14px 0 rgba(0,0,0,0.22))'}} />
);

// Texto gigante
const Big: React.FC<{children: React.ReactNode; size: number; color?: string; x: number; y: number; rot?: number; font?: string; ls?: number; style?: React.CSSProperties}> = ({children, size, color = C.ink, x, y, rot = 0, font = ANTON, ls = -2, style}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: font, fontSize: size, lineHeight: 0.86, color, letterSpacing: ls, textTransform: 'uppercase',
    transform: `rotate(${rot}deg)`, transformOrigin: '0 0', whiteSpace: 'nowrap', ...style}}>{children}</div>
);

// Trazo de marcador que se dibuja
const Draw: React.FC<{d: string; t: number; a: number; dur?: number; color?: string; w?: number}> = ({d, t, a, dur = 0.35, color = C.red, w = 16}) => {
  const p = outExpo(p01(t, a, dur));
  if (p <= 0) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
};

const Overlay: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>{children}</svg>
);

// Pop con rebote y stop motion
const pop = (t: number, a: number, dur = 0.3) => (t < a ? 0 : outBack(clamp((step(t) - a) / dur)));

const Paper: React.FC<{color: string; t: number}> = ({color, t}) => (
  <AbsoluteFill style={{background: color}}>
    <AbsoluteFill style={{opacity: 0.16, mixBlendMode: 'multiply', backgroundImage: `url(${staticFile('campaign/grain.png')})`,
      backgroundPosition: `${Math.floor(random(`pp${Math.floor(t * 12)}`) * 200)}px ${Math.floor(random(`pq${Math.floor(t * 12)}`) * 200)}px`}} />
  </AbsoluteFill>
);

// ---------- escenas ----------
// S1: ¿SEGUÍS / HACIENDO / TODO / A MANO? — una composición nueva por palabra.
const S1: React.FC<{t: number}> = ({t}) => {
  const a = at('p1'), d = L.p1.dur;
  const w = [a - 0.05, a + d * 0.22, a + d * 0.5, a + d * 0.66];
  const k = t < w[1] ? 0 : t < w[2] ? 1 : t < w[3] ? 2 : 3;
  const lt = t - w[k];
  const shake = jit(t, 's1', 4);
  if (k === 0) {
    // mano que entra de golpe desde abajo + ¿SEGUÍS en violeta
    const h = pop(t, a - 0.35, 0.25);
    return (
      <AbsoluteFill>
        <Paper color={C.violet} t={t} />
        <Big size={330} x={-30 + shake} y={300} color={C.paper} rot={-6}>¿SEGUÍS</Big>
        <Cut src="mano" x={600} y={lerp(2400, 1250, h)} w={760} rot={-8 + jit(t, 'm', 2)} />
        <Strip x={80} y={1640} w={620} h={120} rot={3} color={C.paper} seed="s1a"><span style={{fontFamily: MARKER, fontSize: 64, color: C.ink}}>pregunta seria</span></Strip>
      </AbsoluteFill>
    );
  }
  if (k === 1) {
    // HACIENDO vertical gigante sobre papel, recortes laterales
    return (
      <AbsoluteFill>
        <Paper color={C.paper} t={t} />
        <Big size={300} x={1040 + shake} y={60} rot={90} style={{transformOrigin: '0 0'}} color={C.ink}>HACIENDO</Big>
        <Cut src="senala" x={420} y={1250 + jit(t, 'h', 6)} w={lerp(1100, 820, outExpo(clamp(lt / 0.2)))} rot={-14} flip />
        <Strip x={-40} y={240} w={560} h={110} rot={-4} color={C.red} seed="s1b" />
      </AbsoluteFill>
    );
  }
  if (k === 2) {
    // TODO enorme, rojo, recortado sobre negro con semitono
    const z = lerp(1.6, 1, outExpo(clamp(lt / 0.18)));
    return (
      <AbsoluteFill style={{background: C.ink}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`}}>
          <Big size={620} x={-20 + shake} y={560} color={C.red} ls={-10}>TODO</Big>
        </div>
        <Cut src="reloj" x={830} y={420} w={420} rot={jit(t, 'r', 6)} />
        <Cut src="calendario" x={220} y={1540} w={380} rot={-10 + jit(t, 'c', 3)} />
      </AbsoluteFill>
    );
  }
  // A MANO? — la mano llena la pantalla, círculo de marcador
  const zoom = lerp(2.2, 1, outExpo(clamp(lt / 0.25)));
  return (
    <AbsoluteFill>
      <Paper color={C.paper} t={t} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 1100px'}}>
        <Cut src="mano" x={560} y={1150} w={980} rot={6 + jit(t, 'am', 1.5)} />
      </div>
      <Strip x={40} y={180} w={1000} h={330} rot={-3} color={C.violet} seed="s1d">
        <span style={{fontFamily: ANTON, fontSize: 250, color: C.paper, letterSpacing: -4, lineHeight: 1}}>A MANO?</span>
      </Strip>
      <Overlay>
        <Draw t={t} a={w[3] + 0.12} dur={0.4} d="M 120 220 C 300 120, 900 110, 1010 260 C 1080 400, 840 560, 520 560 C 220 560, 40 480, 60 330 C 70 260, 140 210, 240 190" w={14} />
      </Overlay>
    </AbsoluteFill>
  );
};

// Tareas: cada una con su composición, color y gesto gráfico.
type Task = {id: string; bg: string; ink: string; word: string; src: string; extra?: string};
const TASKS: Task[] = [
  {id: 'p2', bg: C.paper, ink: C.ink, word: 'CONTESTAR', src: 'celular'},
  {id: 'p3', bg: C.red, ink: C.paper, word: 'PRECIOS', src: 'etiqueta'},
  {id: 'p4', bg: C.paper2, ink: C.violet, word: 'VENTAS', src: 'cuaderno', extra: 'ticket'},
  {id: 'p5', bg: C.violet, ink: C.paper, word: 'STOCK', src: 'cajas'},
  {id: 'p6', bg: C.paper, ink: C.ink, word: 'PEDIDOS', src: 'registradora', extra: 'sello'},
];

// Montón: lo que ya pasó queda pegado en pantalla, cada vez más lleno.
const PILE = [
  {src: 'celular', x: 230, y: 360, w: 300, r: -18},
  {src: 'etiqueta', x: 170, y: 1780, w: 300, r: 14},
  {src: 'cuaderno', x: 820, y: 1500, w: 360, r: -8},
  {src: 'cajas', x: 930, y: 1620, w: 300, r: 9},
  {src: 'registradora', x: 560, y: 1700, w: 380, r: -4},
];

const TaskScene: React.FC<{t: number; i: number}> = ({t, i}) => {
  const k = TASKS[i];
  const a = at(k.id);
  const lt = t - a + 0.12;
  const s = pop(t, a - 0.12, 0.28);
  const wordIn = outExpo(clamp(lt / 0.22));
  const shake = jit(t, k.id, 3);
  const pile = PILE.slice(0, i);
  return (
    <AbsoluteFill>
      <Paper color={k.bg} t={t} />
      {/* lo anterior queda pegado (cada vez más) */}
      {pile.map((p, j) => <Cut key={j} src={p.src} x={p.x + jit(t, `pl${j}`, 3)} y={p.y} w={p.w} rot={p.r + jit(t, `pr${j}`, 2)} o={0.95} />)}
      {i === 0 && (
        <>
          <Big size={250} x={40 + shake} y={140} color={k.ink}>CONTES-</Big>
          <Big size={250} x={300 + shake} y={360} color={C.violet}>TAR</Big>
          <Cut src="celular" x={560} y={1180} w={lerp(300, 620, s)} rot={-6 + jit(t, 'cel', 2)} />
          {[0, 1, 2, 3].map((b) => {
            const bp = pop(t, a + 0.1 + b * 0.12, 0.2);
            return bp > 0 ? (
              <Strip key={b} x={[650, 120, 690, 150][b]} y={[830, 1020, 1300, 1470][b]} w={290} h={100} rot={[6, -5, 4, -7][b]} color={b % 2 ? C.paper : '#CFF3C8'} seed={`bb${b}`}>
                <span style={{fontFamily: MARKER, fontSize: 44, color: C.ink, transform: `scale(${bp})`}}>{['¿Hay stock?', '¿Precio?', '¿Envían?', '¿¿Hola??'][b]}</span>
              </Strip>
            ) : null;
          })}
        </>
      )}
      {i === 1 && (
        <>
          <Big size={300} x={lerp(-900, 30, wordIn) + shake} y={1380} color={k.ink}>PRECIOS</Big>
          <Cut src="etiqueta" x={540} y={820} w={lerp(200, 860, s)} rot={-4 + jit(t, 'et', 2)} />
          <Overlay>
            <Draw t={t} a={a + 0.15} dur={0.18} d="M 260 760 L 760 900" color={C.ink} w={22} />
            <Draw t={t} a={a + 0.3} dur={0.18} d="M 260 900 L 760 760" color={C.ink} w={22} />
          </Overlay>
          {t > a + 0.45 && <Big size={150} font={MARKER} x={420 + jit(t, 'np', 4)} y={500} rot={-8} color={C.ink} ls={0}>{t > a + 0.75 ? '$1.800' : '$1.450'}</Big>}
          <Tape x={300} y={560} rot={-30} /><Tape x={800} y={1080} rot={-20} />
        </>
      )}
      {i === 2 && (
        <>
          <Cut src="ticket" x={830} y={900} w={lerp(100, 400, pop(t, a, 0.25))} rot={12 + jit(t, 'tk', 2)} />
          <Cut src="cuaderno" x={420} y={1000} w={lerp(300, 700, s)} rot={-6} />
          <Strip x={-30} y={130} w={1140} h={300} rot={-2} color={C.ink} seed="vent">
            <span style={{fontFamily: ANTON, fontSize: 250, color: C.paper2, letterSpacing: -3, transform: `translateX(${lerp(300, 0, wordIn)}px)`}}>ANOTAR</span>
          </Strip>
          <Big size={280} x={120 + shake} y={1520} color={k.ink}>VENTAS</Big>
          <Overlay>
            <Draw t={t} a={a + 0.3} dur={0.3} d="M 200 1000 C 300 980, 500 1030, 640 990" color={C.red} w={12} />
            <Draw t={t} a={a + 0.45} dur={0.3} d="M 180 1120 C 320 1090, 480 1140, 650 1100" color={C.red} w={12} />
          </Overlay>
        </>
      )}
      {i === 3 && (
        <>
          <Big size={430} x={20 + shake} y={lerp(-500, 140, wordIn)} color={k.ink} ls={-6}>STOCK</Big>
          <Cut src="cajas" x={560} y={1200} w={lerp(260, 640, s)} rot={4 + jit(t, 'cj', 2)} />
          <Overlay>
            {[0, 1, 2, 3].map((m) => <Draw key={m} t={t} a={a + 0.1 + m * 0.1} dur={0.08} d={`M ${180 + m * 40} 1560 L ${170 + m * 40} 1720`} color={C.paper} w={14} />)}
            <Draw t={t} a={a + 0.55} dur={0.12} d="M 140 1700 L 340 1580" color={C.red} w={14} />
          </Overlay>
          {t > a + 0.25 && <Big size={120} font={MARKER} x={720} y={1560} color={C.paper} ls={0} rot={-6}>{Math.min(99, 1 + Math.floor((step(t) - a - 0.25) * 30))}?</Big>}
        </>
      )}
      {i === 4 && (
        <>
          <Cut src="registradora" x={560} y={940} w={lerp(300, 720, s)} rot={-3} />
          <Big size={270} x={lerp(1100, 70, wordIn) + shake} y={190} color={k.ink}>ARMAR</Big>
          <Strip x={60} y={1360} w={960} h={280} rot={3} color={C.violet} seed="ped">
            <span style={{fontFamily: ANTON, fontSize: 230, color: C.paper, letterSpacing: -3}}>PEDIDOS</span>
          </Strip>
          {/* sello que golpea */}
          {(() => {
            const hit = a + 0.45;
            const y = t < hit ? lerp(400, 1080, inExpo(p01(t, a + 0.15, 0.3))) : 1080 - 120 * outExpo(p01(t, hit + 0.1, 0.2));
            return (
              <>
                {t > hit && <Big size={110} font={ANTON} x={600} y={1110} rot={-12} color={C.red} style={{border: `10px solid ${C.red}`, padding: '6px 22px', opacity: 0.9}}>OTRO MÁS</Big>}
                <Cut src="sello" x={760} y={y} w={300} rot={-10} />
              </>
            );
          })()}
        </>
      )}
    </AbsoluteFill>
  );
};

// S3: Todos los días. Todo el día. ¡A mano! — la pantalla se llena hasta reventar.
const S3: React.FC<{t: number}> = ({t}) => {
  const a = at('p7');
  const lt = t - a;
  const n = Math.min(46, Math.floor(step(t, 15) * 15 - a * 15) + 6); // recortes que se multiplican
  const srcs = ['celular', 'etiqueta', 'cuaderno', 'cajas', 'ticket', 'registradora', 'calendario', 'reloj', 'sello', 'senala'];
  const shake = lt > 0.8 ? jit(t, 'sh3', 10 + lt * 6, 24) : 0;
  const z = 1 + lt * 0.06;
  const m = at('p9');
  const hand = t > m - 0.05 ? outExpo(clamp((t - m + 0.05) / 0.28)) : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Paper color={C.paper} t={t} />
      <div style={{position: 'absolute', inset: 0, transform: `translate(${shake}px, ${shake * 0.7}px) scale(${z})`}}>
        {Array.from({length: n}, (_, i) => (
          <Cut key={i} src={srcs[i % srcs.length]} x={random(`x${i}`) * 1080} y={random(`y${i}`) * 1920} w={260 + random(`w${i}`) * 240}
            rot={(random(`r${i}`) - 0.5) * 70 + jit(t, `j${i}`, 3)} />
        ))}
        {/* calendario que se pasa solo */}
        <Strip x={60} y={240} w={960} h={240} rot={-4} color={C.red} seed="dias">
          <span style={{whiteSpace: 'nowrap', fontFamily: ANTON, fontSize: 140, color: C.paper, letterSpacing: -2}}>
            {t < at('p8') ? 'TODOS LOS DÍAS' : 'TODO EL DÍA'}
          </span>
        </Strip>
        <Big size={190} font={ANTON} x={380} y={720} rot={6} color={C.ink} style={{background: C.paper, padding: '0 18px'}}>
          {['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'][Math.floor(step(t, 8) * 8) % 7]}
        </Big>
        <Big size={140} font={MARKER} x={120} y={1180} rot={-8} color={C.violet} ls={0} style={{background: C.paper, padding: '0 14px'}}>
          {`${String(8 + (Math.floor(step(t, 10) * 10) % 14)).padStart(2, '0')}:00`}
        </Big>
      </div>
      {/* ¡A MANO! — la mano tapa todo */}
      {hand > 0 && (
        <>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${lerp(0.3, 2.6, hand)})`, transformOrigin: '540px 1000px'}}>
            <Cut src="mano" x={540} y={1000} w={900} rot={-4 + jit(t, 'hm', 2)} />
          </div>
          <Big size={270} x={50 + jit(t, 'am2', 8)} y={740} color={C.red} ls={-6} rot={-5} style={{opacity: clamp(hand * 3), textShadow: `10px 10px 0 ${C.ink}`}}>¡A MANO!</Big>
        </>
      )}
    </AbsoluteFill>
  );
};


// Línea de desgarro vertical (con su borde blanco de fibra de papel).
const RIP = Array.from({length: 33}, (_, i) => [540 + (random(`rip${i}`) - 0.5) * 70 + Math.sin(i * 0.7) * 40, (i / 32) * 1920]);
const ripPoly = (left: boolean) => `polygon(${(left ? [[0, 0], ...RIP, [0, 1920]] : [[1080, 0], ...RIP, [1080, 1920]]).map(([x, y]) => `${x}px ${y}px`).join(',')})`;
const ripEdge = (left: boolean) => {
  const inner = RIP.map(([x, y], i) => [x + (left ? -1 : 1) * (10 + random(`re${i}`) * 14), y]);
  return `polygon(${[...RIP, ...inner.reverse()].map(([x, y]) => `${x}px ${y}px`).join(',')})`;
};

// S4: Ítera lo automatiza — un desgarro violeta abre el papel y todo se ordena en un circuito.
const FLOW = [
  {src: 'celular', label: 'Mensajes'},
  {src: 'etiqueta', label: 'Precios'},
  {src: 'cuaderno', label: 'Ventas'},
  {src: 'cajas', label: 'Stock'},
  {src: 'registradora', label: 'Pedidos'},
];
const SLOTS = [[300, 560], [780, 560], [780, 1040], [300, 1040], [540, 1480]] as [number, number][];

const S4: React.FC<{t: number}> = ({t}) => {
  const a = at('p10') - 0.35;
  const rip = outExpo(p01(t, a, 0.45));
  const order = p01(t, a + 0.35, 0.6);
  const textOut = p01(t, at('p11') - 0.2, 0.25);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Paper color={C.lav} t={t * 0.2} />
      {/* grilla de puntos prolija */}
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(#B9A6EE 3px, transparent 3.5px)', backgroundSize: '48px 48px', opacity: 0.7}} />
      {/* circuito: flechas dibujadas que conectan las tareas */}
      <Overlay>
        {[0, 1, 2, 3, 4].map((i) => {
          const [x1, y1] = SLOTS[i], [x2, y2] = SLOTS[(i + 1) % 5];
          const mx = (x1 + x2) / 2 + (y2 - y1) * 0.15, my = (y1 + y2) / 2 - (x2 - x1) * 0.15;
          return <Draw key={i} t={t} a={a + 0.75 + i * 0.1} dur={0.3} color={C.violet} w={10} d={`M ${lerp(x1, x2, 0.28)} ${lerp(y1, y2, 0.28)} Q ${mx} ${my} ${lerp(x1, x2, 0.72)} ${lerp(y1, y2, 0.72)}`} />;
        })}
      </Overlay>
      {FLOW.map((f, i) => {
        const [sx, sy] = SLOTS[i];
        const fx = random(`fx${i}`) * 1080, fy = random(`fy${i}`) * 1920;
        const u = outBack(clamp(order * 1.4 - i * 0.08));
        const x = lerp(fx, sx, u), y = lerp(fy, sy, u);
        const check = p01(t, a + 1.0 + i * 0.16, 0.18);
        const loop = t > a + 1.9 ? Math.sin((t - a) * 4 - i * 1.2) * 8 : 0;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x - 150, top: y - 150 + loop, width: 300, height: 300, background: C.paper, borderRadius: 26,
              transform: `rotate(${lerp((random(`fr${i}`) - 0.5) * 60, 0, u)}deg)`, boxShadow: '8px 10px 0 rgba(56,32,120,0.25)', border: `5px solid ${C.ink}`}}>
              <Img src={staticFile(`collage/${f.src}.png`)} style={{position: 'absolute', left: 40, top: 26, width: 220, height: 190, objectFit: 'contain'}} />
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 38, color: C.ink}}>{f.label}</div>
              {check > 0 && (
                <div style={{position: 'absolute', right: -26, top: -26, width: 84, height: 84, borderRadius: 42, background: C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transform: `scale(${outBack(check)})`}}>
                  <svg width={50} height={50} viewBox="0 0 50 50"><path d="M10 26 L21 37 L41 13" stroke="#FFF" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
              )}
            </div>
          </React.Fragment>
        );
      })}
      {/* centro: Ítera */}
      <div style={{position: 'absolute', left: 540 - 90, top: 800 - 90, width: 180, height: 180, borderRadius: 90, background: C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: `scale(${outBack(p01(t, a + 0.6, 0.35))}) rotate(${(t - a) * 40}deg)`}}>
        <LogoMark size={104} colorA="#FFFFFF" colorB={C.lav} />
      </div>
      <Strip x={60} y={140} w={960} h={190} rot={-2} color={C.ink} seed="auto">
        <span style={{fontFamily: ANTON, fontSize: 130, color: C.lav, letterSpacing: -1, transform: `translateY(${lerp(200, 0, outExpo(p01(t, at('p10'), 0.3)))}px)`, opacity: 1 - textOut}}>LO AUTOMATIZA</span>
      </Strip>
      {/* el desgarro: el caos se parte en dos y se va */}
      {rip < 1 && [0, 1].map((side) => (
        <div key={side} style={{position: 'absolute', inset: 0, clipPath: ripPoly(side === 0),
          transform: `translateX(${(side ? 1 : -1) * rip * 900}px) rotate(${(side ? 1 : -1) * rip * 10}deg)`, transformOrigin: side ? '1080px 1920px' : '0 1920px'}}>
          <S3 t={at('p9') + 0.7} />
          <div style={{position: 'absolute', inset: 0, background: C.paper, clipPath: ripEdge(side === 0)}} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

// S5: mensaje final — tipografía gigante sobre papel, marcador que subraya lo importante.
const S5: React.FC<{t: number}> = ({t}) => {
  const a = at('p11'), b = at('p12'), c = at('p13');
  const cut = t >= b - 0.05;
  const logo = outBack(p01(t, c - 0.1, 0.35));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Paper color={cut ? C.paper : C.violet} t={t} />
      {!cut && (
        <>
          <Big size={200} x={lerp(-1200, 50, outExpo(p01(t, a - 0.1, 0.3)))} y={420} color={C.paper}>AUTOMATIZÁ</Big>
          <Big size={200} x={lerp(1200, 50, outExpo(p01(t, a + 0.25, 0.3)))} y={620} color={C.ink}>LO REPE-</Big>
          <Big size={200} x={lerp(1200, 50, outExpo(p01(t, a + 0.4, 0.3)))} y={800} color={C.ink}>TITIVO.</Big>
          {/* lo repetitivo: el mismo recorte en loop, como una fotocopiadora */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Cut key={i} src="etiqueta" x={170 + i * 150} y={1420 + Math.sin(i) * 20} w={260} rot={-8 + i * 3} o={p01(t, a + 0.5 + i * 0.07, 0.01)} />
          ))}
        </>
      )}
      {cut && (
        <>
          <Big size={150} x={60} y={260} color={C.ink} style={{opacity: p01(t, b - 0.05, 0.05)}}>ENFOCATE EN</Big>
          <Strip x={40} y={470} w={1000} h={420} rot={-3} color={C.violet} seed="imp">
            <span style={{fontFamily: ANTON, fontSize: 170, color: C.paper, lineHeight: 0.95, textAlign: 'center', transform: `scale(${lerp(1.4, 1, outExpo(p01(t, b + 0.4, 0.25)))})`}}>LO<br />IMPORTANTE.</span>
          </Strip>
          <Overlay>
            <Draw t={t} a={b + 0.75} dur={0.35} d="M 130 940 C 380 900, 700 930, 960 880" w={18} />
            <Draw t={t} a={b + 0.95} dur={0.25} d="M 880 860 L 970 878 L 900 940" w={18} />
          </Overlay>
          <Cut src="mano" x={lerp(1300, 820, outExpo(p01(t, b + 0.3, 0.35)))} y={1340} w={520} rot={-18} />
          {logo > 0 && (
            <div style={{position: 'absolute', left: 70, top: 1500, display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${logo})`, transformOrigin: '0 50%'}}>
              <div style={{background: C.violet, borderRadius: 28, padding: 18}}><LogoMark size={92} colorA="#FFFFFF" colorB={C.lav} /></div>
              <div>
                <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 84, color: C.ink, lineHeight: 1}}>Ítera</div>
                <div style={{fontFamily: MARKER, fontSize: 44, color: C.red, marginTop: 6}}>Escribinos por DM</div>
                <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 32, color: C.ink, opacity: 0.7}}>@iteraconsultora</div>
              </div>
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

export const Collage: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  let scene: React.ReactNode;
  if (t < at('p2') - 0.12) scene = <S1 t={t} />;
  else if (t < at('p7') - 0.08) {
    let i = 0;
    for (let k = 0; k < TASKS.length; k++) if (t >= at(TASKS[k].id) - 0.12) i = k;
    scene = <TaskScene t={t} i={i} />;
  } else if (t < at('p10') - 0.35) scene = <S3 t={t} />;
  else if (t < at('p11') - 0.2) scene = <S4 t={t} />;
  else scene = <S5 t={t} />;
  // flash de corte: un cuadro de papel en cada cambio duro
  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      {scene}
      {/* imperfecciones de fotocopia: grano general y bordes oscurecidos */}
      <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.1, mixBlendMode: 'multiply', backgroundImage: `url(${staticFile('campaign/grain.png')})`,
        backgroundPosition: `${Math.floor(random(`g${Math.floor(f / 2)}`) * 256)}px ${Math.floor(random(`h${Math.floor(f / 2)}`) * 256)}px`}} />
      <AbsoluteFill style={{pointerEvents: 'none', boxShadow: 'inset 0 0 140px rgba(40,20,10,0.28)'}} />
      {withAudio && <Audio src={staticFile('collage/sonido.wav')} />}
    </AbsoluteFill>
  );
};
