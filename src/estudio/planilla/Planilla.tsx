// «No cambies tu Excel»: todo pasa adentro de una planilla. Las celdas se achican y dibujan; se ensanchan y vuelven a ser datos.
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {E, ISO_A, ISO_B, MONO, SANS, tw} from '../lib';
import {COLS, Cuadro, FILAS, distribuidora, gancho, visto} from './celdas';

export const PLANILLA_DUR = 620;
const Q = {galpon: 1.05, lista: 6.0, uno: 8.85, dos: 12.5, tres: 15.75, ninguna: 19.1, quedate: 20.15, dosmas: 21.9, hablemos: 22.95};
const Y0 = 300, X0 = 0, C = {verde: '#1E7A4C', verdeO: '#14532F', linea: '#D5DAD3', tinta: '#1D2A24', rojo: '#D6382B', cab: '#EEF1EC', violeta: '#663ADA', naranja: '#E8761E'};
const VACIO: Cuadro = new Array(COLS * FILAS).fill(null);
const azar = (i: number) => {const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s);};

/** Celdas en un lienzo. a → b con una ola de volteos; `ancho` 0..1 abre las columnas hasta que vuelven a ser una planilla común. */
const Lienzo: React.FC<{a: Cuadro; b: Cuadro; k: number; modo?: 'abajo' | 'centro' | 'diag'; ancho?: number; zoom?: [number, number, number]}> = ({a, b, k, modo = 'abajo', ancho = 0, zoom = [1, 540, 900]}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const x = ref.current!.getContext('2d')!;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, 1080, 1620);
    x.setTransform(zoom[0], 0, 0, zoom[0], zoom[1] * (1 - zoom[0]), zoom[2] * (1 - zoom[0]));
    const w = 20 + ancho * 160, h = 20 + ancho * 42;
    for (let r = 0; r < FILAS && r * h < 1660; r++) for (let c = 0; c < COLS && c * w < 1100; c++) {
      const i = r * COLS + c;
      const orden = (modo === 'abajo' ? r / FILAS : modo === 'diag' ? (r + c) / (FILAS + COLS) : Math.hypot(c - 27, r - 38) / 58) * .72 + azar(i) * .1;
      const g = Math.min(1, Math.max(0, (k * 1.02 - orden) / .18));
      const color = g < .5 ? a[i] : b[i], esc = a[i] === b[i] ? 1 : Math.abs(Math.cos(g * Math.PI)), alto = (a[i] === b[i] ? 0 : Math.sin(g * Math.PI)) * 9;
      const X = c * w, Y = r * h + (h * (1 - esc)) / 2;
      x.strokeStyle = C.linea; x.lineWidth = 1; x.strokeRect(X + .5, r * h + .5, w, h);
      if (!color) continue;
      x.globalAlpha = 1 - ancho;
      if (alto > .5) {x.fillStyle = 'rgba(20,40,30,.28)'; x.fillRect(X + alto * .7, Y + alto, w, h * esc);}
      x.fillStyle = color; x.fillRect(X, Y - alto * .5, w, h * esc);
      x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X, Y - alto * .5, w, 1.6); x.fillRect(X, Y - alto * .5, 1.6, h * esc);
      x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(X, Y - alto * .5 + h * esc - 1.6, w, 1.6); x.fillRect(X + w - 1.6, Y - alto * .5, 1.6, h * esc);
      x.globalAlpha = 1;
    }
  });
  return <canvas ref={ref} width={1080} height={1620} style={{position: 'absolute', left: X0, top: Y0}} />;
};

/** Marco del programa: título, barra de fórmulas y letras de columnas. Inventado: no es la interfaz de nadie. */
const Marco: React.FC<{celda: string; formula: React.ReactNode; altoF?: number; ancho?: number; estado?: string}> = ({celda, formula, altoF = 66, ancho = 1, estado = 'Guardado'}) => {
  const w = 20 + ancho * 160;
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: Y0 - 44, height: 44, background: C.cab, borderBottom: '2px solid #B9C2B8', overflow: 'hidden'}}>
        {Array.from({length: Math.ceil(1080 / w)}, (_, i) => <div key={i} style={{position: 'absolute', left: i * w, width: w, height: 44, borderRight: '1px solid #C4CCC2', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: w > 60 ? 26 : 12, lineHeight: '44px', color: '#5F6D64'}}>{i < 26 ? String.fromCharCode(65 + i) : 'A' + String.fromCharCode(65 + i - 26)}</div>)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 190, background: C.verde}}>
        <div style={{position: 'absolute', left: 44, bottom: 20, fontFamily: SANS, fontWeight: 700, fontSize: 36, color: '#fff'}}>pedidos_2026<span style={{fontWeight: 500, fontSize: 28, color: '#BFE5CF', marginLeft: 22}}>distribuidora de ejemplo</span></div>
        
        <div style={{position: 'absolute', right: 44, bottom: 23, fontFamily: SANS, fontWeight: 600, fontSize: 28, color: '#BFE5CF'}}>{estado}</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 190, minHeight: altoF, background: '#fff', borderBottom: '2px solid #B9C2B8', display: 'flex', boxShadow: altoF > 70 ? '0 26px 60px rgba(16,40,28,.35)' : undefined, height: altoF, overflow: 'hidden', zIndex: 3}}>
        <div style={{width: 132, height: 66, borderRight: '2px solid #D5DAD3', fontFamily: SANS, fontWeight: 700, fontSize: 28, lineHeight: '66px', textAlign: 'center', color: C.tinta}}>{celda}</div>
        <div style={{width: 66, fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: 32, lineHeight: '64px', textAlign: 'center', color: C.verde}}>fx</div>
        <div style={{flex: 1, fontFamily: MONO, fontSize: 30, lineHeight: '46px', padding: '10px 30px 0 6px', color: C.tinta, wordBreak: 'break-all'}}>{formula}</div>
      </div>
    </>
  );
};

const FA = 62, CA = 180; // alto de fila y ancho de columna de la planilla abierta
type Dato = {c: number; r: number; w?: number; h?: number; t: React.ReactNode; bg?: string; col?: string; b?: boolean; al?: 'left' | 'center' | 'right'; fs?: number; borde?: string; rot?: number; op?: number};
const Celda: React.FC<Dato> = ({c, r, w = 1, h = 1, t, bg, col = C.tinta, b, al = 'left', fs = 32, borde, rot = 0, op = 1}) => (
  <div style={{position: 'absolute', left: c * CA, top: r * FA, width: w * CA + 1, height: h * FA + 1, background: bg, border: borde ?? `1px solid ${C.linea}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', opacity: op,
    justifyContent: al === 'left' ? 'flex-start' : al === 'right' ? 'flex-end' : 'center', padding: '0 16px', fontFamily: SANS, fontWeight: b ? 800 : 500, fontSize: fs, letterSpacing: fs > 50 ? -fs * .035 : 0, color: col, whiteSpace: 'nowrap', overflow: 'hidden', transform: `perspective(700px) rotateX(${rot}deg)`}}>{t}</div>
);
const Grilla: React.FC<{children: React.ReactNode; cam?: [number, number, number]}> = ({children, cam = [1, 540, 700]}) => (
  <div style={{position: 'absolute', left: 0, top: Y0, width: 1080, height: 1620, overflow: 'hidden', background: '#fff'}}>
    <div style={{position: 'absolute', inset: 0, transformOrigin: `${cam[1]}px ${cam[2]}px`, transform: `scale(${cam[0]})`,
      backgroundImage: `linear-gradient(${C.linea} 1px, transparent 1px), linear-gradient(90deg, ${C.linea} 1px, transparent 1px)`, backgroundSize: `${CA}px ${FA}px`}}>{children}</div>
  </div>
);
/** Título en una celda combinada que se escribe solo. */
const Titulo: React.FC<{t: number; a: number; n: string; s: string; s2: string; r?: number}> = ({t, a, n, s, s2, r = 1}) => {
  const e = tw(t, a, a + .3, 0, 1, E.back);
  const l = (x: string, d: number) => x.slice(0, Math.max(0, Math.floor((t - a - d) * 34)));
  return (
    <div style={{position: 'absolute', left: 0, top: FA * r, width: 1080, height: FA * 4 + 1, background: '#FFE16B', borderTop: `4px solid ${C.verde}`, borderBottom: `4px solid ${C.verde}`, boxSizing: 'border-box', transform: `scaleY(${e})`, display: 'flex', alignItems: 'center'}}>
      <div style={{width: 236, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 210, letterSpacing: -10, color: C.verde, lineHeight: 1}}>{n}</div>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 76, letterSpacing: -2.6, lineHeight: 1.08, color: C.tinta}}>{l(s, .08)}<br />{l(s2, .08 + s.length / 34)}&nbsp;</div>
    </div>
  );
};
const Cursor: React.FC<{x: number; y: number; c: string; n: string; toca?: number}> = ({x, y, c, n, toca = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `scale(${1 - toca * .14})`, transformOrigin: '0 0', filter: 'drop-shadow(0 10px 12px rgba(0,0,0,.28))', zIndex: 5}}>
    <svg width={86} height={96} viewBox="0 0 43 48"><path d="M3 2 L3 37 L12 29 L18 43 L25 40 L19 26 L31 25Z" fill={c} stroke="#fff" strokeWidth={3} strokeLinejoin="round" /></svg>
    <div style={{position: 'absolute', left: 58, top: 72, background: c, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 36, padding: '6px 20px', borderRadius: 12, whiteSpace: 'nowrap'}}>{n}</div>
  </div>
);
const Hormigas: React.FC<{c: number; r: number; w: number; t: number; col: string}> = ({c, r, w, t, col}) => (
  <svg style={{position: 'absolute', left: c * CA - 4, top: r * FA - 4, overflow: 'visible'}} width={w * CA + 8} height={FA + 8}><rect x={2} y={2} width={w * CA + 4} height={FA + 4} fill="none" stroke={col} strokeWidth={7} strokeDasharray="22 14" strokeDashoffset={-t * 90} /></svg>
);

const CLIENTES = ['Almacén Sur', 'Kiosco 21', 'La Esquina', 'Súper Mitre', 'Bar Roma', 'Don Tito', 'El Trébol', 'Mini Paz', 'Lo de Ana', 'Despensa 9', 'La Curva', 'Maxi Sol', 'El Faro', 'Granja Luz', 'Punto Frío', 'La Plaza'];
const PROD = ['Yerba', 'Aceite', 'Fideos', 'Arroz', 'Harina', 'Azúcar', 'Café', 'Galletas'];
const Filas: React.FC<{desde: number; n: number; ola?: (r: number, c: number) => number; ocultar?: string}> = ({desde, n, ola, ocultar}) => (
  <>{Array.from({length: n}, (_, i) => {
    const r = desde + i, cj = [48, 12, 30, 96, 24, 18, 60, 36][(i * 5) % 8], pr = [2400, 3150, 980, 1290, 760, 1100, 5200, 840][i % 8];
    const v: [number, React.ReactNode, 'left' | 'right'][] = [[0, CLIENTES[i % 16], 'left'], [2, PROD[i % 8], 'left'], [3, cj, 'right'], [4, `$ ${(cj * pr).toLocaleString('es-AR')}`, 'right']];
    return v.map(([c, x, al]) => {
      if (ocultar === `${c}_${r}`) return null;
      const g = ola ? ola(r, c) : 0, mal = g > .5;
      return <Celda key={c + '_' + r} c={c} r={r} w={c === 0 || c === 4 ? 2 : 1} t={mal ? '#¡REF!' : x} al={mal ? 'center' : al} bg={mal ? '#F9C9C2' : i % 2 ? '#F3F8F3' : '#fff'} col={mal ? C.rojo : C.tinta} b={mal || c === 0} rot={g > 0 && g < 1 ? (g < .5 ? g * 170 : (g - 1) * 170) : 0} />;
    });
  })}</>
);
const Caja: React.FC<{on: number; col?: string}> = ({on, col = C.rojo}) => (
  <svg width={118} height={118} viewBox="0 0 60 60"><rect x={5} y={5} width={50} height={50} rx={8} fill={on > 0 ? col : '#fff'} stroke={on > 0 ? col : '#8C9A90'} strokeWidth={5} /><path d="M16 31 L26 42 L45 18" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - on} /></svg>
);
const SENALES = [['La abren', 'dos a la vez'], ['Nadie toca', 'la fórmula'], ['Copiás el dato', 'tres veces']];
const Lista: React.FC<{t: number; entra: number; on: number[]}> = ({t, entra, on}) => (
  <>{SENALES.map(([a, b], i) => {
    const e = tw(t, entra + i * .28, entra + .4 + i * .28, 0, 1, E.back);
    return <div key={i} style={{position: 'absolute', left: 0, top: FA * (7 + i * 4), width: 1080, height: FA * 4 + 1, boxSizing: 'border-box', border: `3px solid ${C.verde}`, background: on[i] > 0 ? '#FCE3DE' : i % 2 ? '#F3F8F3' : '#fff', display: 'flex', alignItems: 'center', paddingLeft: 62, gap: 44, transform: `translateX(${(1 - e) * -1100}px)`}}>
      <Caja on={on[i]} /><div style={{fontFamily: SANS, fontWeight: 800, fontSize: 70, letterSpacing: -2.4, lineHeight: 1.04, color: C.tinta}}>{a}<br />{b}</div></div>;
  })}</>
);
const FORMULA = '=SI(ESERROR(BUSCARV(C4;Precios!A:F;6;0));SI(D4>10;SI(E4="S";INDICE(Dto!B:B;COINCIDIR(C4;Dto!A:A;0))*0,93;1);SI(HOY()>F4+30;0,85;1));SI(Y(D4>=24;O(G4="A";G4="B"));BUSCARV(C4;Precios!A:F;6;0)*(1-SI.ERROR(BUSCARV(H4;Zonas!A:C;3;0);0));SUMAPRODUCTO((Viejo2019!A2:A999=C4)*(Viejo2019!B2:B999))/2))';
const COL_P = ['#D6382B', '#663ADA', '#1E7A4C', '#E8761E', '#2B5C8A'];
const Formula: React.FC<{n: number}> = ({n}) => {
  let nivel = 0;
  return <>{[...FORMULA.slice(0, n)].map((ch, i) => {if (ch === '(') nivel++; const c = '()'.includes(ch) ? COL_P[nivel % 5] : /[A-Z]/.test(ch) ? '#1F3F6B' : C.tinta; if (ch === ')') nivel--; return <span key={i} style={{color: c, fontWeight: '()'.includes(ch) ? 700 : 500}}>{ch}</span>;})}</>;
};

export const Planilla: React.FC = () => {
  const f = useCurrentFrame(), t = f / 24;
  let hoja: React.ReactNode, celda = 'A1', formula: React.ReactNode = '', altoF = 66, ancho = 1, estado = 'Guardado';
  if (t < Q.lista) {
    const abre = tw(t, Q.lista - .55, Q.lista - .05, 0, 1, E.io);
    ancho = abre; celda = t < Q.galpon ? 'NO' : 'B4'; formula = t < Q.galpon ? '="NO"' : '=TODO(BIEN)';
    const d = distribuidora(Math.max(0, t - Q.galpon));
    hoja = t < Q.galpon
      ? <Lienzo a={VACIO} b={gancho()} k={.6 + t * 1.5} modo="centro" zoom={[1.0 + tw(t, 0, 1.05, .1, 0), 540, 560]} />
      : <Lienzo a={gancho()} b={d} k={tw(t, Q.galpon, Q.galpon + .8, 0, 1, E.io)} modo="diag" ancho={abre} zoom={t > Q.galpon + 1.55 && t < Q.galpon + 2.55 ? [1.75 + (t - Q.galpon) * .04, 330, 1090] : t >= Q.galpon + 2.55 && t < Q.galpon + 3.55 ? [1.8 + (t - Q.galpon) * .04, 830, 1560] : [1 + tw(t, Q.galpon + .5, Q.lista - .6, .16, 0, E.io), 420, 1300]} />;
  } else if (t < Q.uno) {
    celda = 'A2'; formula = '=CUANDO(CAMBIAR)';
    const e = tw(t, Q.lista + .02, Q.lista + .35, 0, 1, E.back);
    hoja = <Grilla cam={[1 + tw(t, Q.lista, Q.uno, 0, .035), 540, 700]}>
      <div style={{position: 'absolute', left: 0, top: FA, width: 1080, height: FA * 5 + 1, background: C.verde, transform: `scaleY(${e})`, color: '#fff', fontFamily: SANS, fontWeight: 800, letterSpacing: -4, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 62, boxSizing: 'border-box'}}>
        <div style={{fontSize: 62, letterSpacing: -1.6, opacity: .86}}>Cambiala cuando pase</div><div style={{fontSize: 128, lineHeight: 1.05}}>una de estas 3</div></div>
      <Lista t={t} entra={Q.lista + .75} on={[0, 0, 0]} />
    </Grilla>;
  } else if (t < Q.dos) {
    const a = t - Q.uno, r = 11; celda = 'D12';
    const martin = a > 1.95, valor = a < .95 ? '48' : a < 1.12 ? '1' : a < 1.25 ? '12' : martin ? (a < 2.12 ? '8' : '80') : '120';
    formula = valor; estado = a > 1.3 && a < 1.95 ? 'Guardó Ceci' : a > 2.3 ? 'Guardó Martín' : 'Editando…';
    const cae = tw(t, Q.uno + 2.0, Q.uno + 2.9, 0, 1, E.in);
    hoja = <Grilla cam={[1 + tw(t, Q.uno + .3, Q.uno + .9, 0, 0, E.io), 300, 760]}>
      <Filas desde={6} n={20} ocultar={`3_${r}`} /><Titulo t={t} a={Q.uno + .02} n="1" s="La abren dos" s2="a la vez" />
      <Celda c={3} r={r} t={valor} al="right" b fs={46} bg={a > 2.12 ? '#FFE7D1' : a > .95 ? '#E8DEFF' : '#fff'} borde={`6px solid ${martin ? C.naranja : C.violeta}`} />
      {a > 2.0 && <div style={{position: 'absolute', left: 3 * CA + 20, top: r * FA + 6 + cae * 900, fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.violeta, transform: `rotate(${cae * 70}deg)`, opacity: 1 - cae * .6, zIndex: 6}}>120</div>}
      <Cursor x={tw(t, Q.uno + .1, Q.uno + .75, 60, 3 * CA + 40, E.io) - tw(t, Q.uno + 1.6, Q.uno + 2.3, 0, 330, E.io)} y={tw(t, Q.uno + .1, Q.uno + .75, 1080, r * FA + 40, E.io) + tw(t, Q.uno + 1.6, Q.uno + 2.3, 0, 190, E.io)} c={C.violeta} n="Ceci" toca={a > .75 && a < .92 ? 1 : 0} />
      <Cursor x={tw(t, Q.uno + 1.1, Q.uno + 1.85, 1010, 3 * CA + 70, E.io)} y={tw(t, Q.uno + 1.1, Q.uno + 1.85, 1120, r * FA + 42, E.io)} c={C.naranja} n="Martín" toca={a > 1.85 && a < 2.0 ? 1 : 0} />
    </Grilla>;
  } else if (t < Q.tres) {
    const a = t - Q.dos, r = 13; celda = 'E14';
    const n = Math.floor(tw(t, Q.dos + .15, Q.dos + 1.5, 6, FORMULA.length, E.io)), rota = Q.dos + 2.25;
    formula = <Formula n={n} />; altoF = 66 + Math.max(0, Math.ceil((n - 44) / 44)) * 46; estado = t > rota ? 'Error' : 'Guardado';
    const tiembla = a > 1.7 && a < 2.25 ? Math.sin(t * 90) * 7 : 0;
    hoja = <Grilla cam={[1, 540, 700]}><Titulo t={t} a={Q.dos + .02} n="2" s="Una fórmula que" s2="nadie toca" r={4} />
      <Filas desde={8} n={18} ola={(rr, c) => Math.min(1, Math.max(0, (t - rota - Math.hypot(rr - r, (c - 4) * 1.9) * .034) / .22))} />
      <div style={{position: 'absolute', left: 4 * CA - 6, top: r * FA - 6, width: 2 * CA + 12, height: FA + 12, border: `8px solid ${C.rojo}`, boxSizing: 'border-box', zIndex: 3}} />
      <div style={{position: 'absolute', left: 60, top: r * FA + 116, width: 590, background: '#FFF3A6', padding: '26px 34px 30px', boxSizing: 'border-box', boxShadow: '0 26px 40px rgba(16,40,28,.32)', transform: `rotate(${-2.4 + tiembla * .06}deg) scale(${tw(t, Q.dos + .75, Q.dos + 1.05, 0, 1, E.back)})`, transformOrigin: '100% 0', fontFamily: '"Permanent Marker", cursive', color: C.tinta, zIndex: 4}}>
        <div style={{fontSize: 78, color: C.rojo, lineHeight: 1}}>NO TOCAR</div><div style={{fontSize: 41, marginTop: 14, lineHeight: 1.12}}>Preguntarle a Omar.<br />(Omar ya no trabaja acá)</div></div>
      <Cursor x={tw(t, Q.dos + 1.05, Q.dos + 1.7, 980, 4 * CA + 190, E.io) + tiembla} y={tw(t, Q.dos + 1.05, Q.dos + 1.7, 1300, r * FA + 26, E.io)} c={C.violeta} n="Vos" toca={t > rota - .1 && t < rota + .1 ? 1 : 0} />
    </Grilla>;
  } else if (t < Q.ninguna) {
    const a = t - Q.tres; celda = 'A9'; formula = 'Almacén Sur'; estado = 'Copiando…';
    const hojas: [string, string, string][] = [['Pedidos', '48', C.verde], ['Remitos', '48', '#2B5C8A'], ['Caja', '84', C.naranja]];
    hoja = <Grilla cam={[1, 540, 700]}><Titulo t={t} a={Q.tres + .02} n="3" s="El mismo dato," s2="tres veces" />
      {hojas.map(([n, v, col], i) => {
        const e = tw(t, Q.tres + .35 + i * .62, Q.tres + .75 + i * .62, 0, 1, E.back), mal = i === 2 && a > 2.15, copia = a > .75 + i * .62;
        return <div key={n} style={{position: 'absolute', left: 40, top: 390 + i * 290, width: 1000, height: 300, transform: `translateY(${(1 - e) * 1300}px) rotate(${[-.8, .7, -.5][i]}deg)`, background: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 22px 50px rgba(16,40,28,.34)'}}>
          <div style={{height: 74, background: col, color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 40, lineHeight: '74px', paddingLeft: 32}}>{n}</div>
          <div style={{position: 'absolute', left: 32, top: 100, right: 32, display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontWeight: 500, fontSize: 30, color: '#7B887F'}}><span>Cliente</span><span>Cajas</span></div>
          <div style={{position: 'absolute', left: 20, top: 150, width: 960, height: 116, border: '1px solid ' + C.linea, background: mal ? '#F9C9C2' : copia ? '#EAF6EE' : '#fff'}}>
            <div style={{position: 'absolute', left: 14, top: 26, fontFamily: SANS, fontWeight: 700, fontSize: 54, letterSpacing: -1}}>{copia ? 'Almacén Sur' : ''}</div><div style={{position: 'absolute', right: 22, top: 10, fontFamily: SANS, fontWeight: 800, fontSize: 80, letterSpacing: -3, color: mal ? C.rojo : C.tinta, transform: `scale(${mal ? tw(t, Q.tres + 2.15, Q.tres + 2.4, 1.6, 1) : 1})`, transformOrigin: '100% 50%'}}>{copia ? v : ''}</div>
            {copia && !mal && <svg style={{position: 'absolute', inset: -4, overflow: 'visible'}} width={966} height={122}><rect x={2} y={2} width={964} height={120} fill="none" stroke={col} strokeWidth={6} strokeDasharray="24 15" strokeDashoffset={-t * 100} /></svg>}
          </div></div>;
      })}
    </Grilla>;
  } else if (t < Q.quedate) {
    celda = 'A2'; formula = '¿Ninguna?';
    hoja = <Grilla cam={[1, 540, 700]}><div style={{position: 'absolute', left: 0, top: FA, width: 1080, height: FA * 5 + 1, background: C.verde, color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: -6, display: 'flex', alignItems: 'center', paddingLeft: 62, boxSizing: 'border-box'}}>¿Ninguna?</div><Lista t={t} entra={Q.ninguna - 3} on={[0, 0, 0]} /></Grilla>;
  } else if (t < Q.dosmas) {
    ancho = 0; celda = 'OK'; formula = '=QUEDATE(TU_PLANILLA)';
    hoja = <><Lienzo a={VACIO} b={visto()} k={tw(t, Q.quedate + .02, Q.quedate + .75, 0, 1, E.io)} modo="diag" zoom={[1 + tw(t, Q.quedate, Q.dosmas, 0, .05), 540, 800]} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1300, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: -3.4, color: C.verdeO, opacity: tw(t, Q.quedate + .35, Q.quedate + .6)}}><span style={{background: '#fff', padding: '4px 30px'}}>Quedate con tu planilla</span></div></>;
  } else {
    celda = 'A2'; formula = '¿Dos o más?';
    const v = tw(t, Q.hablemos, Q.hablemos + .7, 0, 1, E.io);
    hoja = <><Grilla cam={[1, 540, 700]}><div style={{position: 'absolute', left: 0, top: FA, width: 1080, height: FA * 5 + 1, background: C.rojo, color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 146, letterSpacing: -6, display: 'flex', alignItems: 'center', paddingLeft: 62, boxSizing: 'border-box'}}>¿Dos o más?</div><Lista t={t} entra={0} on={[tw(t, Q.dosmas + .2, Q.dosmas + .4), 0, tw(t, Q.dosmas + .5, Q.dosmas + .7)]} /></Grilla>
      {v > 0 && <Violeta v={v} t={t} />}</>;
  }
  const cierra = t > Q.hablemos + .5;
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      {hoja}
      {!cierra && <Marco celda={celda} formula={formula} altoF={altoF} ancho={ancho} estado={estado} />}
      {cierra && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: Y0, background: '#5B32C8'}} />}
      {t > Q.hablemos + .55 && <Firma t={t} a={Q.hablemos + .6} />}
    </AbsoluteFill>
  );
};
/** La planilla se vuelve violeta, celda por celda. */
const Violeta: React.FC<{v: number; t: number}> = ({v}) => (
  <svg style={{position: 'absolute', left: 0, top: Y0}} width={1080} height={1620}>{Array.from({length: 27 * 6}, (_, i) => {const c = i % 6, r = Math.floor(i / 6), g = Math.min(1, Math.max(0, (v * 1.25 - (Math.hypot(c * 2 - 5, r - 9) / 20) * .95) / .25)); return g > 0 && <rect key={i} x={c * CA} y={r * FA + (FA * (1 - g)) / 2} width={CA + 1} height={FA * g + 1} fill={['#5B32C8', '#663ADA', '#5F35D0'][(c * 5 + r * 3) % 3]} stroke="#7C56E6" strokeWidth={1.5} />;})}</svg>
);
const Firma: React.FC<{t: number; a: number}> = ({t, a}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', color: '#fff', fontFamily: SANS}}>
    <svg viewBox="0 0 48 48" width={250} height={250} style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round">{[[ISO_A, '#FFFFFF', 0], [ISO_B, '#D9C8FF', .12]].map(([d, c, k]) => <path key={d as string} d={d as string} stroke={c as string} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, a + (k as number), a + .45 + (k as number), 0, 1, E.io)} />)}</g></svg>
    <div style={{fontWeight: 700, fontSize: 176, letterSpacing: -7, lineHeight: 1.05, opacity: tw(t, a + .1, a + .35)}}>Ítera</div>
    <div style={{fontWeight: 600, fontSize: 54, marginTop: 34, opacity: tw(t, a + .3, a + .55)}}>Sistemas a medida,<br />cuando hacen falta.</div>
    <div style={{display: 'inline-block', marginTop: 44, background: '#fff', color: C.violeta, fontWeight: 800, fontSize: 46, padding: '20px 48px', borderRadius: 60, transform: `scale(${tw(t, a + .5, a + .8, 0, 1, E.back)})`}}>Escribinos por DM</div>
  </div>
);
