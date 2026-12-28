// «La pregunta repetida» (15/1): una semana de palitos en un cuaderno. Las tres preguntas con más palitos se contestan una sola vez.
// Fondo y birome: scripts/estudio/palitos_set.py. Todo lo demás es tinta dibujada acá. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Gochi Hand', url: staticFile('fonts/gochihand.woff2'), weight: '400'});
export const PALITOS_DUR = Math.round(Q.dur * 24);
const D = 'estudio/palitos';
const LETRA = '"Gochi Hand", cursive';
const TINTA = '#1B3AA6', ROJO = '#C8352B';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rr = (s: string, a: number) => (random(s) - 0.5) * 2 * a;
type S = {x1: number; y1: number; x2: number; y2: number};

const FILAS = [
  {p: '¿Hacen envíos?', n: 23}, {p: '¿Tienen local?', n: 17}, {p: '¿Cuánto sale?', n: 14}, {p: '¿Abren los domingos?', n: 6}, {p: '¿Aceptan perros?', n: 3},
];
const Y0 = 332, ALTO = 245, X0 = 196;
/** Palito i de la fila f: cuatro parados y el quinto cruzado. */
const palito = (f: number, i: number): S => {
  const g = Math.floor(i / 5), k = i % 5, x = X0 + 10 + g * 154, y = Y0 + f * ALTO + 104;
  const j = (n: string, a = 5) => rr(`${f}-${i}-${n}`, a);
  return k < 4 ? {x1: x + k * 27 + j('a'), y1: y + j('b'), x2: x + k * 27 + j('c'), y2: y + 100 + j('d', 7)} : {x1: x - 20 + j('a'), y1: y + 78 + j('b'), x2: x + 104 + j('c'), y2: y + 22 + j('d')};
};
type Uno = {f: number; i: number; a: number; s: S};
const TODOS: Uno[] = [];
FILAS.forEach(({n}, f) => { for (let i = 0; i < n; i++) TODOS.push({f, i, s: palito(f, i), a: f === 0 && i < 3 ? Q.toc[i] : lerp(Q.cuenta, Q.llena, Math.pow((i + 0.2 + random(`t${f}${i}`) * 0.9) / (n + 1), 0.9))}); });

/** El contorno del celular, partido en tantos pedacitos como palitos hay en las tres primeras filas. */
const VIVOS = TODOS.filter((q) => q.f < 3);
const CEL = {x: 252, y: 290, w: 578, h: 1070, r: 84};
const borde = (s: number): [number, number] => {
  const {x, y, w, h, r} = CEL, a = (Math.PI * r) / 2, L = [w - 2 * r, a, h - 2 * r, a, w - 2 * r, a, h - 2 * r, a];
  let t = ((s % 1) + 1) % 1 * L.reduce((p, q) => p + q, 0), i = 0;
  while (t > L[i]) { t -= L[i]; i++; }
  const c = (cx: number, cy: number, g: number): [number, number] => [cx + r * Math.cos(g + t / r), cy + r * Math.sin(g + t / r)];
  return [() => [x + r + t, y], () => c(x + w - r, y + r, -Math.PI / 2), () => [x + w, y + r + t], () => c(x + w - r, y + h - r, 0), () => [x + w - r - t, y + h], () => c(x + r, y + h - r, Math.PI / 2), () => [x, y + h - r - t], () => c(x + r, y + r, Math.PI)][i]() as [number, number];
};
const DESTINO: S[] = VIVOS.map((_, i) => { const n = VIVOS.length, [x1, y1] = borde(i / n), [x2, y2] = borde((i + 0.87) / n); return {x1, y1, x2, y2}; });
const ORDEN = VIVOS.map((_, i) => i).sort((a, b) => random(`o${a}`) - random(`o${b}`));

const Filtro: React.FC<{u: number}> = ({u}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}><defs>
    <filter id="tinta" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={2 + (Math.floor(u * 6) % 3)} result="o" />
      <feDisplacementMap in="SourceGraphic" in2="o" scale={4} xChannelSelector="R" yChannelSelector="G" result="t" />
      <feTurbulence type="fractalNoise" baseFrequency="0.5 0.32" numOctaves={2} seed={7} result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3.4 -0.72" result="m" />
      <feComposite in="t" in2="m" operator="in" />
    </filter>
  </defs></svg>
);
const Tinta: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <div style={{position: 'absolute', inset: 0, filter: 'url(#tinta)', mixBlendMode: 'multiply', ...style}}>{children}</div>;
const Escrito: React.FC<{t: number; a: number; d?: number; x: number; y: number; size: number; color?: string; children: string; rot?: number; ancho?: number; peso?: number}> = ({t, a, d = 0.35, x, y, size, color = TINTA, children, rot = 0, ancho, peso = 1.4}) => t < a ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: ancho, textAlign: ancho ? 'center' : 'left', fontFamily: LETRA, fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', color, WebkitTextStroke: `${peso}px ${color}`, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%', clipPath: `inset(-20% ${(1 - tw(t, a, a + d, 0, 1, E.io)) * 100}% -20% -4%)`}}>{children}</div>
);
const Trazo: React.FC<{t: number; a: number; d?: number; p: string; w?: number; color?: string; relleno?: string}> = ({t, a, d = 0.3, p, w = 7, color = TINTA, relleno}) => t < a ? null : (
  <path d={p} pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - tw(t, a, a + d, 0, 1, E.io)} fill={relleno ?? 'none'} fillOpacity={relleno ? tw(t, a + d * 0.6, a + d * 1.3) : 0} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);
const caja = (x: number, y: number, w: number, h: number, r: number, s = '') => {
  const j = (n: number) => rr(`${s}${x}${y}${n}`, 3);
  return `M${x + r} ${y + j(1)}L${x + w - r} ${y + j(2)}Q${x + w} ${y} ${x + w + j(3)} ${y + r}L${x + w + j(4)} ${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h + j(5)}L${x + r} ${y + h + j(6)}Q${x} ${y + h} ${x + j(7)} ${y + h - r}L${x + j(8)} ${y + r}Q${x} ${y} ${x + r + 6} ${y + j(9)}`;
};
const Hoja: React.FC = () => <Img src={staticFile(`${D}/hoja.jpg`)} style={{position: 'absolute', width: 1080, height: 1920, filter: 'brightness(1.13) contrast(1.04) saturate(1.06)'}} />;

export const Palitos: React.FC<{audio?: boolean}> = ({audio}) => {
  const f = useCurrentFrame(), t = f / 24;
  // cámara: muy cerca de la primera pregunta, y se abre para ver la semana entera
  const k = tw(t, Q.abre, Q.abre + 0.85, 0, 1, E.io);
  const cerca = 1.45 + Q.toc.reduce((s, a, i) => s + [0.18, 0.17, 0.15][i] * tw(t, a - 0.04, a + 0.14, 0, 1, E.out), 0); // cada palito acerca un paso (retención, 27/12)
  const golpe = Q.toc.reduce((s, a) => s + (t > a + 0.06 ? Math.exp(-(t - a - 0.06) * 14) * Math.sin((t - a - 0.06) * 70) : 0), 0);
  const fin = tw(t, Q.fija - 0.35, Q.fija + 0.5, 0, 1, E.io) * (1 - tw(t, Q.cierre - 0.1, Q.cierre + 0.55, 0, 1, E.io));
  const z = lerp(cerca, 1.0, k) * (1 + (0.36 + 0.1 * tw(t, Q.llega - 0.1, Q.llega + 0.7, 0, 1, E.io)) * fin) + (t > Q.abre + 0.85 && t < Q.salta ? 0.03 * ((t - Q.abre - 0.85) / 5) : 0);
  const cx = lerp(lerp(436, 540, k), 541, fin), cy = lerp(lerp(520, 960, k), lerp(850, 1010, tw(t, Q.llega - 0.1, Q.llega + 0.7, 0, 1, E.io)), fin) + golpe * 6;
  const salta = t >= Q.salta;
  const giro = tw(t, Q.salta - 0.05, Q.salta + 0.5, 0, 118, E.in);
  const tilde = tw(t, Q.tilde, Q.tilde + 0.4, 0, 1, E.io);

  const vivos = VIVOS.map((q, i) => {
    const o = q.s, d = DESTINO[i], e = ORDEN.indexOf(i) / VIVOS.length;
    const a = Q.salta - 0.35 + e * 0.35, b = a + 0.62;
    const m = tw(t, a, b, 0, 1, E.io);
    // antes de saltar se despiertan: se balancean como si estiraran las piernas
    const des = t > Q.marca + 0.6 + q.f * 0.3 && t < a ? Math.sin((t - Q.marca) * 15 + q.i * 1.7) * 7 * tw(t, Q.marca + 0.6 + q.f * 0.3, Q.marca + 1.4 + q.f * 0.3) : 0;
    const brinco = -Math.sin(m * Math.PI) * (190 + 150 * random(`b${i}`));
    const g = m * Math.PI * 2 * (random(`g${i}`) > 0.5 ? 1 : -1);
    const ox = lerp((o.x1 + o.x2) / 2, (d.x1 + d.x2) / 2, m), oy = lerp((o.y1 + o.y2) / 2, (d.y1 + d.y2) / 2, m) + brinco;
    const A0 = Math.atan2(o.y2 - o.y1, o.x2 - o.x1); let A1 = Math.atan2(d.y2 - d.y1, d.x2 - d.x1);
    while (A1 - A0 > Math.PI / 2) A1 -= Math.PI; while (A1 - A0 < -Math.PI / 2) A1 += Math.PI;
    const an = lerp(A0, A1, m) + g, L = lerp(Math.hypot(o.x2 - o.x1, o.y2 - o.y1), Math.hypot(d.x2 - d.x1, d.y2 - d.y1), m) / 2;
    const nace = tw(t, q.a, q.a + 0.09, 0, 1, (x) => x);
    return t < q.a ? null : {x1: ox - Math.cos(an) * L + des, y1: oy - Math.sin(an) * L, x2: ox - Math.cos(an) * L + des * (1 - nace) + Math.cos(an) * 2 * L * nace, y2: oy - Math.sin(an) * L + Math.sin(an) * 2 * L * nace, m};
  });
  const linea = (s: S | null, key: React.Key, w = 9) => s && <line key={key} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={TINTA} strokeWidth={w} strokeLinecap="round" />;
  const dias = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  // birome: clava los tres primeros palitos y se va
  const pen = (() => {
    const p = TODOS.filter((q) => q.f === 0 && q.i < 3).map((q) => ({a: q.a, s: q.s}));
    let x = 640, y = 610;
    p.forEach(({a, s}, i) => {
      const e = tw(t, a - 0.16, a - 0.01, 0, 1, E.io), h = tw(t, a, a + 0.09, 0, 1, (v) => v);
      if (t > a - 0.16) { const px = i ? p[i - 1].s.x2 + 60 : 640, py = i ? p[i - 1].s.y2 - 30 : 610; x = lerp(px, s.x1, e); y = lerp(py, s.y1, e); }
      if (t >= a) { x = lerp(s.x1, s.x2, h); y = lerp(s.y1, s.y2, h); }
      if (t > a + 0.12) { const w = tw(t, a + 0.12, a + 0.4, 0, 1, E.io); x += 60 * w; y -= 30 * w; }
    });
    const sale = tw(t, Q.abre + 0.1, Q.abre + 0.8, 0, 1, E.in);
    return {x: x + 500 * sale, y: y + 900 * sale, ver: sale < 1};
  })();
  const c0 = VIVOS.length;
  return (
    <AbsoluteFill style={{background: '#5a3a22', overflow: 'hidden'}}>
      <Filtro u={t} />
      <div style={{position: 'absolute', width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${540 - cx * z}px, ${960 - cy * z}px) scale(${z})`}}>
        <Hoja />
        {/* hoja nueva: el celular */}
        {salta && (
          <Tinta>
            <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>
              <Trazo t={t} a={Q.fija - 0.1} p="M480 330L602 330" w={10} />
              <Trazo t={t} a={Q.fija - 0.05} p="M395 440A46 46 0 1 1 394 439" />
              <Trazo t={t} a={Q.fija + 0.02} p="M438 418L640 414" />
              <Trazo t={t} a={Q.fija + 0.06} p="M438 456L570 453" w={5} />
              {[0, 1, 2].map((i) => <Trazo key={i} t={t} a={Q.fija + 0.12 + i * 0.16} p={caja(282 + i * 176, 522, 164, 190, 18)} relleno="rgba(255,206,58,1)" />)}
              {[0, 1, 2].map((i) => { const x = 420 + i * 176, a = Q.fija + 0.34 + i * 0.16, y = 536 + tw(t, a, a + 0.14, -90, 0, E.in); return t < a ? null : <g key={i} transform={`translate(${x} ${y}) rotate(24)`}><path d="M-15 -16L15 -16L10 8L20 20L-20 20L-10 8Z" fill={ROJO} stroke={ROJO} strokeWidth={4} strokeLinejoin="round" /><path d="M0 20L0 42" stroke={ROJO} strokeWidth={6} strokeLinecap="round" /></g>; })}
              <Trazo t={t} a={Q.rapidas - 0.1} p="M282 770L800 766" w={4} />
              {t < Q.llega && <Trazo t={t} a={Q.rapidas} p={caja(286, 1196, 508, 104, 46)} />}
              {t < Q.llega && <Trazo t={t} a={Q.rapidas + 0.55} d={0.25} p={caja(286, 930, 508, 218, 28)} relleno="rgba(255,206,58,1)" />}
              <Trazo t={t} a={Q.llega} d={0.25} p={caja(286, 810, 424, 112, 36)} />
              <Trazo t={t} a={Q.contesta} d={0.25} p={caja(330, 962, 470, 236, 36)} relleno="rgba(178,205,255,1)" />
            </svg>
            {['Envíos', 'Local', 'Precios'].map((s, i) => <Escrito key={s} t={t} a={Q.fija + 0.3 + i * 0.16} d={0.2} x={282 + i * 176} ancho={164} y={612} size={i === 2 ? 48 : 52}>{s}</Escrito>)}
            {t < Q.llega && <Escrito t={t} a={Q.rapidas + 0.15} d={0.4} x={330} y={1216} size={66}>/envios</Escrito>}
            {t < Q.llega && <><Escrito t={t} a={Q.rapidas + 0.65} d={0.3} x={318} y={962} size={62}>Sí, a todo el país.</Escrito><Escrito t={t} a={Q.rapidas + 0.8} d={0.3} x={318} y={1046} size={62}>Martes y viernes.</Escrito></>}
            <Escrito t={t} a={Q.llega + 0.1} d={0.25} x={312} y={834} size={62}>¿Hacen envíos?</Escrito>
            <Escrito t={t} a={Q.contesta + 0.1} d={0.2} x={362} y={988} size={56}>Sí, a todo el país.</Escrito>
            <Escrito t={t} a={Q.contesta + 0.2} d={0.2} x={362} y={1060} size={56}>Martes y viernes.</Escrito>
          </Tinta>
        )}
        {/* hoja de la semana, que se da vuelta hacia arriba */}
        {giro < 90 && (
          <div style={{position: 'absolute', inset: 0, perspective: 3200, perspectiveOrigin: '50% 30%'}}>
            <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 60px', transform: `rotateX(${giro}deg)`, clipPath: giro > 0 ? 'inset(30px 44px 26px 50px)' : undefined, boxShadow: giro > 0 ? '0 30px 60px rgba(0,0,0,.4)' : undefined}}>
              {giro > 0 && <Hoja />}
              <svg width={1080} height={1920} style={{position: 'absolute', mixBlendMode: 'multiply'}}>
                {[0, 1, 2].map((i) => { const y = Y0 + i * ALTO + 38, w = [525, 490, 480][i]; return <path key={i} d={`M${X0 - 12} ${y + 6}L${X0 + w} ${y - 4}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, Q.marca + i * 0.3, Q.marca + 0.26 + i * 0.3, 0, 1, E.io)} stroke="#FFD23F" strokeWidth={72} fill="none" opacity={t > Q.marca + i * 0.3 ? 0.9 : 0} />; })}
              </svg>
              <Tinta>
                <Escrito t={t} a={Q.abre + 0.3} x={X0} y={212} size={64} color={ROJO}>Esta semana:</Escrito>
                {dias.map((d, i) => { const a = lerp(Q.cuenta, Q.llena, i / 7); return <React.Fragment key={i}><Escrito t={t} a={Q.abre + 0.5 + i * 0.04} d={0.1} x={588 + i * 62} y={214} size={60}>{d}</Escrito>
                  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><Trazo t={t} a={a} d={0.2} p={`M${584 + i * 62} 272L${620 + i * 62} 212`} color={ROJO} w={6} /></svg></React.Fragment>; })}
                {FILAS.map(({p}, i) => <Escrito key={p} t={t} a={i ? Q.abre + 0.25 + i * 0.12 : -1} x={X0} y={Y0 + i * ALTO} size={82}>{p}</Escrito>)}
                <svg width={1080} height={1920} style={{position: 'absolute'}}>{TODOS.filter((q) => q.f > 2 && t >= q.a).map((q) => linea({...q.s, x2: lerp(q.s.x1, q.s.x2, tw(t, q.a, q.a + 0.09)), y2: lerp(q.s.y1, q.s.y2, tw(t, q.a, q.a + 0.09))}, `${q.f}${q.i}`))}</svg>
              </Tinta>
            </div>
          </div>
        )}
        {/* los palitos que cobran vida van sueltos, por encima de las dos hojas */}
        <Tinta><svg width={1080} height={1920} style={{position: 'absolute', overflow: 'visible'}}>{vivos.map((s, i) => i < c0 ? linea(s, i, s && s.m > 0 && s.m < 1 ? 11 : 9.5) : null)}
          {/* los dos últimos: doble tilde */}
          {t > Q.contesta + 0.35 && [0, 1].map((i) => { const x = 716 + i * 30, y = 1160, b = tilde; return <path key={i} d={`M${lerp(x, x - 20, b)} ${lerp(y - 34, y - 8, b)}L${lerp(x, x - 8, b)} ${lerp(y - 8, y + 6, b)}L${lerp(x, x + 22, b)} ${lerp(y + 18, y - 28, b)}`} fill="none" stroke={TINTA} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />; })}
        </svg></Tinta>
        {/* cierre */}
        <Tinta>
          <Escrito t={t} a={Q.cierre + 0.1} d={0.5} x={0} ancho={1080} y={1410} size={104} color={TINTA} peso={2}>Probalo esta semana</Escrito>
          <svg width={1080} height={1920} style={{position: 'absolute'}}><Trazo t={t} a={Q.cierre + 0.55} d={0.3} p="M178 1520Q520 1496 905 1514" color={ROJO} w={8} /></svg>
        </Tinta>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1552, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, mixBlendMode: 'multiply', opacity: tw(t, Q.cierre + 0.7, Q.cierre + 1)}}>
          <svg viewBox="0 0 48 48" width={84} height={84} style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round">{[[ISO_A, '#663ADA'], [ISO_B, '#382078']].map(([p, c], i) => <path key={i} d={p} stroke={c} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, Q.cierre + 0.7 + i * 0.12, Q.cierre + 1.25 + i * 0.12, 0, 1, E.io)} />)}</g></svg>
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 78, letterSpacing: -3, color: '#1B1036'}}>Ítera</span>
        </div>
        {pen.ver && <Img src={staticFile(`${D}/birome.png`)} style={{position: 'absolute', left: pen.x - 87 * 0.62, top: pen.y - 1011 * 0.62, width: 1100 * 0.62, transformOrigin: `${87 * 0.62}px ${1011 * 0.62}px`, transform: `rotate(${72 + 5 * Math.sin(t * 5)}deg)`, filter: 'drop-shadow(20px 14px 9px rgba(30,20,20,.38)) brightness(1.12)'}} />}
      </div>
      {audio && <><Audio src={staticFile(`${D}/fx.wav`)} />{Object.entries(Q.voz).map(([v, a]) => <Sequence key={v} from={Math.round((a as number) * 24)}><Audio src={staticFile(`locucion/palitos/${v}.wav`)} /></Sequence>)}</>}
    </AbsoluteFill>
  );
};
