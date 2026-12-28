// «Hay, no hay» (10/2): mixed media. Platos fotografiados, tipos de madera mal entintados y tiza que corrige en vivo.
// Fotos y tinta: scripts/estudio/carta_recortes.py. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, Grano, ISO_A, ISO_B, SANS, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Caprasimo', url: staticFile('fonts/caprasimo.woff2'), weight: '400'});
loadFont({family: 'Anton', url: staticFile('fonts/anton.woff2'), weight: '400'});
loadFont({family: 'Gochi Hand', url: staticFile('fonts/gochihand.woff2'), weight: '400'});
export const CARTA_DUR = Math.round(Q.dur * 24);
const img = (n: string) => staticFile(`estudio/carta/${n}`);
const KRAFT = '#CFA26A', NEGRO = '#1B1613', ROJO = '#D7361F', HUESO = '#F7EFDF', VERDE = '#1F5B45';
const MAD = 'Caprasimo, serif', AF = 'Anton, sans-serif', TIZA = '"Gochi Hand", cursive';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lin = (x: number) => x;
const rnd = (s: string, a = -1, b = 1) => a + (b - a) * random(s);
const pose = (t: number) => Math.floor(t * 12) / 12;
const mov = (t: number, s: string, g: number) => rnd(s + Math.floor(t * 8)) * g;
const PAPEL: React.CSSProperties = {position: 'absolute', inset: 0, backgroundImage: `url(${staticFile('estudio/luz/papel.jpg')})`, backgroundSize: '1400px', mixBlendMode: 'multiply'};
const GASTADA = (s: string): React.CSSProperties => ({WebkitMaskImage: `url(${img('tinta.png')})`, WebkitMaskSize: '1200px', WebkitMaskPosition: `${Math.round(rnd(s, 0, 1200))}px ${Math.round(rnd(s + 'y', 0, 1200))}px`});

const Filtros: React.FC<{t: number}> = ({t}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id="tiza" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={Math.floor(t * 8) % 4} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={9} result="d" /><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={2} seed={3} result="g" /><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 4.6" result="m" /><feComposite in="d" in2="m" operator="in" /></filter>
  </svg>
);
/** Trazo de tiza que se dibuja. */
const Tiza: React.FC<{t: number; a: number; d?: number; p: string; w?: number; c?: string}> = ({t, a, d = 0.22, p, w = 20, c = '#fff'}) => t < a ? null : <path d={p} pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - tw(t, a, a + d, 0, 1, E.io)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const Lienzo: React.FC<{children: React.ReactNode; style?: React.CSSProperties; vb?: string}> = ({children, style, vb = '0 0 1080 1920'}) => <svg viewBox={vb} style={{position: 'absolute', inset: 0, width: '100%', overflow: 'visible', filter: 'url(#tiza)', ...style}}>{children}</svg>;
/** Palabra impresa con tipos de madera: baja la prensa, golpea y deja la tinta despareja. */
const Tipo: React.FC<{t: number; a: number; y: number; s: number; c: string; children: string; f?: string; x?: number; rot?: number; ya?: boolean; ls?: number}> = ({t, a, y, s, c, children, f = MAD, x = 540, rot = 0, ya, ls = -0.02}) => {
  if (!ya && t < a) return null;
  const k = ya ? 1 : tw(t, a, a + 0.1, 0, 1, E.in);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(1.22, 1, k)})`, opacity: k, whiteSpace: 'nowrap', padding: '0.1em 0.2em', ...GASTADA(children)}}>
      <div style={{fontFamily: f, fontSize: s, lineHeight: 1.1, letterSpacing: s * ls, color: c, display: 'flex'}}>{children.split('').map((l, i) => <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${rnd(children + i) * s * 0.022}px) rotate(${rnd(children + 'r' + i) * 1.4}deg)`}}>{l}</span>)}</div>
    </div>
  );
};
const SOMBRA = 'drop-shadow(0 4px 3px rgba(30,10,0,.4)) drop-shadow(26px 44px 30px rgba(30,10,0,.42))';
/** Plato enlozado con la comida arriba. come: 0 lleno, 1 vacío (a mordidas, cuadro por cuadro). */
const Plato: React.FC<{x: number; y: number; d: number; rot: number; comida: string; w: number; come?: number; id: string; borde?: string; children?: React.ReactNode}> = ({x, y, d, rot, comida, w, come = 0, id, borde = ROJO, children}) => {
  const bocas = Array.from({length: 11}, (_, i) => { const ang = (i / 11) * 6.28 * 2.1 + rnd(id + i) * 0.5, r = i < 7 ? 0.42 : i < 10 ? 0.2 : 0; return {x: 50 + Math.cos(ang) * r * 100, y: 50 + Math.sin(ang) * r * 100, r: 21 + rnd(id + 'r' + i, 0, 6)}; });
  const n = Math.floor(come * bocas.length + 0.001);
  return (
    <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, filter: SOMBRA}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 34% 26%, #fff 0%, #FBF7EE 30%, #EFE7D8 62%, #D9CDBB 100%)`, boxShadow: `inset 0 0 0 ${d * 0.018}px ${borde}, inset ${-d * 0.02}px ${-d * 0.03}px ${d * 0.05}px rgba(90,50,20,.28)`}} />
      <div style={{position: 'absolute', inset: '15%', borderRadius: '50%', background: 'radial-gradient(circle at 60% 70%, #fff 0%, #F6F0E4 60%, #E6DCCB 100%)', boxShadow: `inset ${d * 0.016}px ${d * 0.024}px ${d * 0.035}px rgba(90,50,20,.3), 0 0 0 2px rgba(255,255,255,.6)`}} />
      <div style={{position: 'absolute', inset: 0, transform: `rotate(${rot}deg)`}}>
        {n < bocas.length && <svg viewBox="0 0 100 100" style={{position: 'absolute', left: '50%', top: '50%', width: w, height: w, transform: 'translate(-50%,-50%)', overflow: 'visible'}}>
          <mask id={`m${id}`} maskUnits="userSpaceOnUse" x={-60} y={-60} width={220} height={220}><rect x={-60} y={-60} width={220} height={220} fill="#fff" />{bocas.slice(0, n).map((b, i) => <g key={i} fill="#000"><circle cx={b.x} cy={b.y} r={b.r} /><circle cx={b.x + 13} cy={b.y + 7} r={b.r * 0.62} /></g>)}</mask>
          <g mask={`url(#m${id})`} style={{filter: 'drop-shadow(1.2px 2px 1.4px rgba(40,15,0,.5))'}}><image href={img(comida)} x={0} y={0} width={100} height={100} preserveAspectRatio="xMidYMid meet" /></g>
        </svg>}
        {children}
      </div>
    </div>
  );
};
const Fondo: React.FC<{c: string; children?: React.ReactNode}> = ({c, children}) => <AbsoluteFill style={{background: c, overflow: 'hidden'}}><div style={{...PAPEL, opacity: 0.55}} />{children}</AbsoluteFill>;
/** Corte de escena: la hoja nueva cae de golpe, girando, como en la prensa. */
const Hoja: React.FC<{t: number; a: number; fin: number; children: React.ReactNode; g?: number}> = ({t, a, fin, children, g = 1}) => {
  if (t < a || t >= fin) return null;
  const k = a <= 0 ? 1 : tw(t, a, a + 0.24, 0, 1, E.out), v = Math.max(0, t - a - 0.24);
  return <AbsoluteFill style={{transform: `translateY(${(1 - k) * -1980}px) rotate(${(1 - k) * 9 * g}deg) scale(${1 + v * 0.007})`, boxShadow: '0 40px 90px rgba(0,0,0,.6)'}}>{children}</AbsoluteFill>;
};

const Noquis: React.FC<{t: number}> = ({t}) => {
  const n = Q.nohay, p = pose(t);
  return (
    <Fondo c={KRAFT}>
      <Tipo t={t} a={-1} ya y={395} s={222} c={NEGRO} rot={-1.2}>ÑOQUIS</Tipo>
      <Plato id="n" x={540 + mov(t, 'x', 3)} y={1010} d={900} rot={lerp(-34, 0, tw(t, -0.3, 0.6)) + t * 1.4} comida="noquis.png" w={640} come={tw(p, 0.42, n + 0.12, 0, 1, lin)} />
      <Lienzo>
        {Array.from({length: 9}, (_, i) => { const x = 540 + rnd('gx' + i) * 200, y = 1010 + rnd('gy' + i) * 170, r = rnd('gr' + i) * 60; return <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><Tiza t={t} a={n + 0.1 + i * 0.03} p="M-46 0C-46 -34 46 -34 46 0C46 34 -46 34 -46 0M-20 -20L-26 20M4 -24L0 24M26 -20L24 20" w={6} c="#8b7355" /></g>; })}
        <Tiza t={t} a={n - 0.12} d={0.2} p="M120 470C330 370 660 440 975 312" w={46} c={ROJO} />
      </Lienzo>
      <Tipo t={t} a={n + 0.12} y={1530} s={300} c={ROJO} f={AF} rot={-3} ls={0.01}>NO HAY</Tipo>
    </Fondo>
  );
};
const Flan: React.FC<{t: number}> = ({t}) => {
  const a = Q.flan, q = Q.quedaba, va = Math.max(0, t - q + 0.28);
  return (
    <Fondo c={ROJO}>
      <Tipo t={t} a={a + 0.05} y={400} s={345} c={HUESO} rot={1}>FLAN</Tipo>
      <Plato id="f" x={540} y={1030} d={820} rot={0} borde={NEGRO} comida="flan.png" w={0.1} />
      <div style={{position: 'absolute', left: 540, top: 1030, width: 420, transform: `translate(-50%,-50%) translate(${va * va * 5200}px, ${-va * va * 3400}px) rotate(${va * 260}deg) scale(${1 + va * 0.7 + Math.abs(Math.sin(t * 9)) * 0.02}, ${1 + va * 0.7 - Math.abs(Math.sin(t * 9)) * 0.02})`, filter: 'drop-shadow(14px 22px 12px rgba(60,20,0,.5))'}}><Img src={img('flan.png')} style={{width: '100%', display: 'block'}} /></div>
      <Lienzo>
        {t < q ? <Tiza t={t} a={a + 0.75} p="M820 1390L880 1330L880 1590M800 1596L962 1588" w={34} /> : <><Tiza t={t} a={q} d={0.26} p="M880 1330C770 1330 770 1590 880 1590C992 1590 992 1330 880 1330" w={34} />
          <Tiza t={t} a={q + 0.05} d={0.1} p="M690 850L760 790" w={14} /><Tiza t={t} a={q + 0.08} d={0.1} p="M740 920L830 870" w={14} /><Tiza t={t} a={q + 0.02} d={0.1} p="M620 800L660 720" w={14} />
          <Tiza t={t} a={q + 0.15} d={0.3} p="M348 1030A192 200 0 1 1 732 1030A192 200 0 1 1 348 1030" w={9} c="#B9713A" /></>}
      </Lienzo>
      <Tipo t={t} a={a + 0.7} x={400} y={1480} s={190} c={HUESO} f={AF} rot={-2} ls={0.01}>{t < q ? 'QUEDA' : 'QUEDABA'}</Tipo>
    </Fondo>
  );
};
const Bife: React.FC<{t: number}> = ({t}) => {
  const a = Q.bife, m = Q.marzo;
  const bal = Math.sin((t - m) * 7) * 9 * Math.exp(-Math.max(0, t - m) * 1.4);
  return (
    <Fondo c={NEGRO}>
      <Tipo t={t} a={a + 0.05} y={400} s={370} c={KRAFT} rot={-1}>BIFE</Tipo>
      <Plato id="b" x={540} y={1050} d={900} rot={lerp(70, 38, tw(t, a, a + 0.7)) - (t - a) * 1.5} comida="bife.png" w={720} borde={KRAFT} />
      {t > m - 0.25 && <div style={{position: 'absolute', left: 660, top: lerp(-900, 700, tw(t, m - 0.25, m)), transformOrigin: '50% 0', transform: `rotate(${bal + 5}deg)`}}>
        <div style={{position: 'absolute', left: -3, top: -900, width: 6, height: 940, background: HUESO}} />
        <div style={{position: 'absolute', left: -210, top: 30, width: 420, height: 560, background: HUESO, clipPath: 'polygon(18% 0, 82% 0, 100% 15%, 100% 100%, 0 100%, 0 15%)', filter: SOMBRA}}><div style={{...PAPEL, opacity: 0.5}} />
          <div style={{position: 'absolute', left: 184, top: 26, width: 52, height: 52, borderRadius: 26, background: NEGRO}} />
          <div style={{position: 'absolute', top: 104, left: 0, right: 0, textAlign: 'center', fontFamily: TIZA, fontSize: 82, lineHeight: 1, color: '#6b5a45'}}>precio de</div>
          <div style={{position: 'absolute', top: 188, left: 0, right: 0, textAlign: 'center', fontFamily: AF, fontSize: 146, lineHeight: 1.3, color: ROJO, ...GASTADA('mz')}}>MARZO</div>
          <div style={{position: 'absolute', top: 424, left: 0, right: 0, textAlign: 'center', fontFamily: TIZA, fontSize: 46, whiteSpace: 'nowrap', color: '#6b5a45'}}>(y ya es febrero)</div>
        </div>
        <svg viewBox="0 0 420 560" style={{position: 'absolute', left: -210, top: 30, width: 420, overflow: 'visible', filter: 'url(#tiza)'}}>
          {/* telaraña */}
          {['M0 90L170 250', 'M0 90L60 300', 'M0 90L230 130', 'M0 90L0 330', 'M75 78Q58 140 0 160', 'M135 112Q120 210 24 240', 'M190 122Q170 260 45 290'].map((d, i) => <Tiza key={d} t={t} a={m + 0.35 + i * 0.05} d={0.2} p={d} w={5} c="#8a7c6c" />)}
          <Tiza t={t} a={m + 0.75} d={0.2} p="M170 250V380" w={4} c="#8a7c6c" />{t > m + 0.9 && <g transform={`translate(170 ${392 + Math.sin(t * 5) * 12})`}><circle r={17} fill={NEGRO} />{[-1, 1].map((s) => [0, 1, 2].map((i) => <path key={`${s}${i}`} d={`M0 0Q${s * 26} ${-20 + i * 14} ${s * 34} ${-2 + i * 16}`} stroke={NEGRO} strokeWidth={5} fill="none" />))}</g>}
        </svg>
      </div>}
    </Fondo>
  );
};
type R = {n: string; p: string; hay: boolean};
const PLATOS: R[] = [{n: 'Ñoquis', p: '1', hay: false}, {n: 'Milanesa', p: '2', hay: true}, {n: 'Bife', p: '3', hay: true}, {n: 'Sopa', p: '4', hay: true}, {n: 'Flan', p: '5', hay: false}];
/** La carta: afiche impreso. tacha: momento en que la tiza borra lo que no hay. */
const Hojita: React.FC<{t: number; w: number; sin?: number; cara?: number; nueve?: number}> = ({t, w, sin, cara, nueve}) => {
  const k = w / 700;
  let y = 236;
  return (
    <div style={{width: 700, height: 1000, transform: `scale(${k})`, transformOrigin: '0 0', position: 'absolute', background: HUESO, boxShadow: '0 5px 6px rgba(30,10,0,.45), 24px 44px 60px rgba(30,10,0,.45)'}}>
      <div style={{...PAPEL, opacity: 0.45}} />
      <div style={{position: 'absolute', inset: 24, border: `7px double ${ROJO}`, borderWidth: 12}} />
      <div style={{position: 'absolute', top: 58, left: 0, right: 0, textAlign: 'center', fontFamily: AF, fontSize: 132, lineHeight: 1.1, color: ROJO, ...GASTADA('ca')}}>LO DE NORA</div>
      {PLATOS.map((q, i) => {
        const f = sin !== undefined && !q.hay ? tw(t, sin + 0.28, sin + 0.6, 0, 1, E.io) : 0, h = 142 * (1 - f), yy = y;
        y += h;
        return <div key={q.n} style={{position: 'absolute', left: 70, right: 70, top: yy, height: 142, opacity: 1 - f, transform: `scaleY(${1 - f})`, transformOrigin: '0 0'}}>
          <div style={{fontFamily: MAD, fontSize: 104, lineHeight: '132px', color: NEGRO, letterSpacing: -2, ...GASTADA(q.n)}}>{q.n}</div>
          {sin !== undefined && !q.hay && <svg viewBox="0 0 560 142" style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'url(#tiza)'}}><Tiza t={t} a={sin} d={0.22} p="M-14 86C120 40 300 100 470 52" w={24} c={ROJO} /></svg>}
        </div>;
      })}
      {cara !== undefined && t > cara - 0.3 && <svg viewBox="0 0 700 1000" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {/* la carta pone cara de yo no fui y le crece la nariz */}
        {[238, 462].map((x) => <g key={x}><circle cx={x} cy={420} r={74 * tw(t, cara - 0.3, cara - 0.1, 0, 1, E.back)} fill="#fff" stroke={NEGRO} strokeWidth={11} /><circle cx={x + 30 * Math.sin((t - cara) * 4)} cy={430} r={28 * tw(t, cara - 0.25, cara - 0.05, 0, 1, E.back)} fill={NEGRO} /></g>)}
        <Tiza t={t} a={cara - 0.1} p="M160 300Q230 262 300 312M400 312Q470 262 540 300" w={14} c={NEGRO} />
        <Tiza t={t} a={cara + 0.02} p="M270 740Q350 790 470 716" w={16} c={NEGRO} />
        {(() => { const L = 80 + 350 * tw(t, cara, cara + 0.75, 0, 1, E.io) + Math.sin(t * 22) * 6 * Math.exp(-Math.max(0, t - cara - 0.75) * 4); return <g transform="rotate(-13 300 560)"><path d={`M300 510H${300 + L}Q${332 + L} 556 ${300 + L} 600H300Z`} fill={KRAFT} stroke={NEGRO} strokeWidth={11} strokeLinejoin="round" />{[0.3, 0.55, 0.8].map((u) => <path key={u} d={`M${300 + L * u} 520q16 34 0 68`} stroke={NEGRO} strokeWidth={6} fill="none" />)}{L > 330 && <path d={`M${300 + L - 60} 508q-24 -92 40 -120q36 64 -26 116`} fill={VERDE} stroke={NEGRO} strokeWidth={8} transform={`scale(1)`} />}</g>; })()}
      </svg>}
      {nueve !== undefined && t > nueve && <div style={{position: 'absolute', left: 40, top: 850, transform: `rotate(-6deg) scale(${tw(t, nueve, nueve + 0.14, 1.8, 1, E.in)})`, background: NEGRO, color: HUESO, fontFamily: AF, fontSize: 118, lineHeight: 1.15, padding: '0 30px 8px'}}>21:00 HS</div>}
    </div>
  );
};
const Nora: React.FC<{t: number}> = ({t}) => {
  const a = Q.nora, m = Q.miente, z = lerp(1, 1.04, tw(t, m - 0.4, m, 0, 1, E.io));
  return (
    <Fondo c={VERDE}>
      <div style={{position: 'absolute', left: 540, top: 1010, transform: `scale(${z}) translate(${lerp(0, -40, tw(t, m - 0.4, m, 0, 1, E.io))}px,0) rotate(${lerp(4, -2, tw(t, a, a + 0.8)) + mov(t, 'h', 0.25)}deg)`}}><div style={{position: 'absolute', left: -420, top: -600}}><Hojita t={t} w={840} cara={m} nueve={Q.nueve} /></div></div>
      <div style={{position: 'absolute', left: 60, top: 215, fontFamily: TIZA, fontSize: 56, color: 'rgba(255,255,255,.85)'}}>restaurante de ejemplo</div>
    </Fondo>
  );
};
const Cocina: React.FC<{t: number}> = ({t}) => {
  const a = Q.cocina, to = Q.toca, b = Q.borra, sube = tw(t, a + 0.1, a + 0.6), al = tw(t, b - 0.35, b + 0.15, 0, 1, E.io);
  const CART: [number, number, number][] = [[60, 250, -3], [560, 226, 2.5], [40, 880, 2], [580, 900, -2.5]];
  const off = (i: number) => tw(t, to + i * 0.42, to + i * 0.42 + 0.14, 0, 1, E.io);
  const dedo = i4(t, to);
  return (
    <Fondo c={KRAFT}>
      {CART.map(([x, y, r], i) => { const k = tw(t, a + 0.15 + i * 0.09, a + 0.4 + i * 0.09, 0, 1, E.back); return <div key={i} style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg) scale(${k})`, transformOrigin: '220px 300px', width: 440, height: 630}}><Hojita t={t} w={440} sin={b + i * 0.09} /></div>; })}
      <AbsoluteFill style={{background: 'rgba(40,18,4,.5)', opacity: sube * (1 - al)}} />
      <div style={{position: 'absolute', left: 240, top: 330, transform: `translate(${lerp(500, 0, sube) + al * 240}px, ${lerp(1700, 0, sube) + al * 830}px) rotate(${lerp(18, -3, sube) + mov(t, 'm', 0.2)}deg) scale(${lerp(tw(t, a + 0.4, b, 1.25, 1.44, E.io), 0.86, al)})`, transformOrigin: '290px 430px', width: 1146, filter: 'drop-shadow(30px 50px 40px rgba(30,10,0,.55))'}}>
        <Img src={img('mano.png')} style={{width: 1146, display: 'block'}} />
        <div style={{position: 'absolute', left: 97, top: 66, width: 388, height: 780, fontFamily: SANS, color: '#241a15'}}>
          <div style={{fontWeight: 800, fontSize: 45, letterSpacing: -1.6, padding: '4px 20px 0'}}>Cocina</div><div style={{fontWeight: 500, fontSize: 22, padding: '0 20px 14px', color: '#85766b'}}>¿Qué hay ahora?</div>
          {PLATOS.map((q, i) => { const o = q.n === 'Ñoquis' ? off(0) : q.n === 'Flan' ? off(1) : 0, si = tw(t, a + 0.75 + i * 0.36, a + 0.92 + i * 0.36, 0, 1, E.io), ve = tw(t, a + 0.55 + i * 0.36, a + 0.8 + i * 0.36); return <div key={q.n} style={{opacity: ve, transform: `translateX(${(1 - ve) * 60}px)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 116, margin: '0 16px', borderTop: '2px solid #ECE4DC'}}>
            <div><div style={{fontWeight: 700, fontSize: 37, letterSpacing: -1, opacity: lerp(1, 0.4, o), textDecoration: o > 0.5 ? 'line-through' : 'none'}}>{q.n}</div><div style={{fontWeight: 600, fontSize: 21, color: o > 0.5 ? ROJO : '#1F8A5B', opacity: si}}>{o > 0.5 ? 'No hay más' : 'Hay'}</div></div>
            <div style={{width: 92, height: 54, borderRadius: 27, background: o > 0.5 || si < 0.5 ? '#CFC5BB' : '#1F8A5B', position: 'relative'}}><div style={{position: 'absolute', top: 5, left: lerp(43, 5, Math.max(o, 1 - si)), width: 44, height: 44, borderRadius: 22, background: '#fff', boxShadow: '0 3px 6px rgba(0,0,0,.3)'}} /></div>
          </div>; })}
        </div>
        {dedo.map((d, i) => d > 0 && d < 1 && <div key={i} style={{position: 'absolute', left: 422 - 70 * d - 10, top: (i ? 698 : 234) - 70 * d - 6, width: 140 * d + 20, height: 140 * d + 20, borderRadius: '50%', border: `${10 * (1 - d)}px solid ${ROJO}`, opacity: 1 - d}} />)}
      </div>
    </Fondo>
  );
};
const i4 = (t: number, to: number) => [0, 1].map((i) => tw(t, to + i * 0.42, to + i * 0.42 + 0.45));
const Final: React.FC<{t: number}> = ({t}) => {
  const a = Q.cierre, m = Q.marca;
  return (
    <Fondo c={ROJO}>
      <Tipo t={t} a={a + 0.1} y={300} s={150} c={HUESO} rot={-1}>UNA CARTA</Tipo>
      <Tipo t={t} a={a + 0.45} y={450} s={150} c={HUESO} rot={0.6}>QUE DICE</Tipo>
      <Tipo t={t} a={a + 0.8} y={690} s={248} c={NEGRO} rot={-1.5}>LO QUE</Tipo>
      <Tipo t={t} a={a + 1.0} y={1010} s={430} c={HUESO} rot={1}>HAY</Tipo>
      <Plato id="z" x={540} y={lerp(2700, 1960, tw(t, a + 1.15, a + 1.55, 0, 1, E.out))} d={940} rot={60 + t * 7} comida="bife.png" w={760} borde={NEGRO} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1222, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: tw(t, m, m + 0.35), transform: `translateY(${tw(t, m, m + 0.5, 40, 0)}px)`, color: HUESO, fontFamily: SANS}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}><svg viewBox="0 0 48 48" width={92} height={92}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#fff" /><path d={ISO_B} stroke="#FFD9C9" /></g></svg><span style={{fontWeight: 700, fontSize: 90, letterSpacing: -3}}>Ítera</span></div>
        <div style={{fontWeight: 700, fontSize: 46, marginTop: 12, letterSpacing: -0.8}}>Cartas y sistemas para tu negocio</div>
      </div>
    </Fondo>
  );
};

export const Carta: React.FC = () => {
  const t = useCurrentFrame() / 24, c = 0.24;
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <Filtros t={t} />
      <Hoja t={t} a={-1} fin={Q.flan + c}><Noquis t={t} /></Hoja>
      <Hoja t={t} a={Q.flan} fin={Q.bife + c} g={-1}><Flan t={t} /></Hoja>
      <Hoja t={t} a={Q.bife} fin={Q.nora + c}><Bife t={t} /></Hoja>
      <Hoja t={t} a={Q.nora} fin={Q.cocina + c} g={-1}><Nora t={t} /></Hoja>
      <Hoja t={t} a={Q.cocina} fin={Q.cierre + c}><Cocina t={t} /></Hoja>
      <Hoja t={t} a={Q.cierre} fin={99} g={-1}><Final t={t} /></Hoja>
      <AbsoluteFill style={{background: 'radial-gradient(100% 75% at 45% 40%, rgba(255,240,210,.08) 0%, rgba(0,0,0,0) 55%, rgba(20,6,0,.4) 100%)'}} />
      <Grano opacidad={0.06} />
      <Audio src={staticFile('estudio/carta/fx.wav')} />
    </AbsoluteFill>
  );
};
