// «Vendía zapatos que no tenía» (16/1): el caso Zappos investigado sobre una pared. Una sola pared enorme; la cámara sigue el hilo rojo.
// Piezas: scripts/estudio/zappos_piezas.py (render) y zappos_recortes.py (fotos). Concepto y fuentes: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});
export const ZAPPOS_DUR = Math.round(Q.dur * 24);
const D = 'estudio/zappos';
const img = (n: string) => staticFile(`${D}/${n}`);
const MARC = '"Permanent Marker", cursive', MAQ = '"IBM Plex Mono", monospace';
const ROJO = '#C8231B', TINTA = '#1D1B1A', PAPEL = '#F5F0E3';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const W = 2700;

/** Paradas de la cámara sobre la pared: [segundo en que arranca el viaje, duración, x, y, zoom, giro]. */
const VIAJE: [number, number, number, number, number, number][] = [
  [0, 0, 690, 860, 1.22, -3.5],
  [0.3, 0.55, 700, 900, 1.02, -1.2],
  [Q.anio - 0.15, 0.42, 1960, 640, 1.22, 1.5],
  [Q.local - 0.25, 0.6, 1960, 1560, 1.12, -1],
  [Q.pega[0] - 0.32, 0.4, 700, 2560, 1.0, 1.2],
  [Q.pedido - 0.05, 0.5, 690, 2690, 1.03, -1],
  [Q.vuelve - 0.1, 0.55, 1960, 1600, 1.05, 1.2],
  [Q.paga - 0.12, 0.45, 2010, 2560, 1.12, -1.4],
  [Q.manda - 0.15, 0.4, 1960, 3420, 1.0, 1],
  [Q.cuenta - 0.15, 0.42, 720, 3720, 1.16, -1],
  [Q.pregunta - 0.12, 0.5, 1000, 4720, 1.0, 1.2],
  [Q.zappos - 0.95, 0.5, 2020, 4600, 1.08, -1],
  [Q.deposito - 0.2, 0.45, 800, 5800, 1.0, 0.8],
  [Q.fotos[0] - 0.12, 0.5, 1900, 5950, 1.0, -0.6],
  [Q.cierre - 0.05, 0.75, 1900, 6190, 0.94, 0],
];
const camara = (t: number) => {
  let c = VIAJE[0].slice(2);
  for (const [a, d, ...q] of VIAJE) if (t >= a) { const k = d ? tw(t, a, a + d, 0, 1, E.io) : 1; c = c.map((v, i) => lerp(v, q[i], k)); }
  const ult = [...VIAJE].reverse().find(([a]) => t >= a) ?? VIAJE[0];
  c[2] *= 1 + 0.018 * Math.max(0, t - ult[0] - ult[1]);                      // siempre se acerca un poquito
  return {x: c[0] + Math.sin(t * 1.9) * 5, y: c[1] + Math.cos(t * 1.55) * 6, z: c[2], r: c[3] + Math.sin(t * 1.2) * 0.25};
};

/** Papel pinchado: cae sobre la pared, se hamaca del pinche y, si hace falta, se desprende. */
const P: React.FC<{t: number; a: number; x: number; y: number; w: number; h: number; rot?: number; pin?: [number, number] | null; sale?: number; seed: string; z?: number; children: React.ReactNode; desde?: 'aire' | 'ya'}> = ({t, a, x, y, w, h, rot = 0, pin = [0.5, 0.05], sale, seed, z, children, desde = 'aire'}) => {
  const u = t - a;
  if (u < 0 && desde === 'aire') return null;
  const k = desde === 'ya' ? 1 : tw(u, 0, 0.17, 0, 1, E.in);
  const ham = u > 0.17 ? Math.exp(-(u - 0.17) * 5) * Math.sin((u - 0.17) * 17) * (random(seed) > 0.5 ? 4 : -4) : 0;
  const v = sale !== undefined && t > sale ? t - sale : 0;
  if (v > 1.2) return null;
  const alza = (1 - k) * 60;
  const [px, py] = pin ?? [0.5, 0.5];
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, zIndex: z, transformOrigin: `${px * 100}% ${py * 100}%`,
      transform: `translate(${v * 90}px, ${2600 * v * v - 260 * v}px) rotate(${rot + ham + (1 - k) * 10 + v * 62}deg) scale(${1 + (1 - k) * 0.75})`, opacity: Math.min(1, k * 3 + 0.2)}}>
      <div style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 1px 1px rgba(0,10,8,.5)) drop-shadow(${10 + alza}px ${16 + alza * 1.4}px ${11 + alza}px rgba(0,14,10,.5))`}}>{children}</div>
      {pin && k >= 1 && !v && <Img src={img('chinche.png')} style={{position: 'absolute', left: px * w - 34, top: py * h - 34, width: 68, filter: 'drop-shadow(9px 13px 5px rgba(0,10,8,.55))'}} />}
    </div>
  );
};
const papelFondo = (c = PAPEL): React.CSSProperties => ({background: `radial-gradient(120% 90% at 25% 10%, rgba(255,255,255,.55), rgba(255,255,255,0) 60%), linear-gradient(160deg, rgba(120,90,50,0) 60%, rgba(120,90,50,.16)), ${c}`});
/** Copia fotográfica con marco blanco y brillo de flash. */
const Copia: React.FC<{src: string; pos?: string; pie?: string; borde?: number; bajo?: number; tam?: string; children?: React.ReactNode}> = ({src, pos = '50% 50%', pie, borde = 22, bajo = 86, tam = 'cover', children}) => (
  <div style={{position: 'absolute', inset: 0, ...papelFondo('#FBF9F3')}}>
    <div style={{position: 'absolute', left: borde, right: borde, top: borde, bottom: bajo, overflow: 'hidden'}}>
      <Img src={src} style={{width: '100%', height: '100%', objectFit: tam as 'cover', objectPosition: pos, filter: 'contrast(1.1) saturate(1.08)'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,.28) 0%, rgba(255,255,255,0) 34%), radial-gradient(90% 90% at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,5,0,.32))'}} />
    </div>
    {pie && <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', fontFamily: MARC, fontSize: 48, lineHeight: 1.1, color: TINTA}}>{pie}</div>}
    {children}
  </div>
);
/** Cinta rotuladora en relieve. */
const Rotulo: React.FC<{t: number; a: number; x: number; y: number; size?: number; rot?: number; children: string; color?: string; z?: number}> = ({t, a, x, y, size = 66, rot = 0, children, color = '#141416', z = 40}) => {
  if (t < a) return null;
  const n = Math.min(children.length, Math.floor((t - a) * 34) + 1);
  return (
    <div style={{position: 'absolute', left: x, top: y, zIndex: z, transform: `translate(-50%,-50%) rotate(${rot}deg)`, whiteSpace: 'pre', padding: `${size * 0.16}px ${size * 0.42}px`, borderRadius: 7, background: `linear-gradient(180deg, rgba(255,255,255,.26), rgba(255,255,255,.03) 24%, rgba(0,0,0,.2) 92%), ${color}`, boxShadow: '8px 13px 12px rgba(0,14,10,.5), inset 0 -2px 0 rgba(0,0,0,.4)', fontFamily: MAQ, fontWeight: 700, fontSize: size, letterSpacing: size * 0.09, lineHeight: 1.1, color: '#FDFDFB', textShadow: '0 2px 0 rgba(0,0,0,.55), 0 -1px 0 rgba(255,255,255,.5)', clipPath: `inset(-40px ${(1 - n / children.length) * 100}% -40px -40px)`}}>{children}</div>
  );
};
const Marca: React.FC<{t: number; a: number; d?: number; p: string; w?: number; color?: string; vb: string; style: React.CSSProperties}> = ({t, a, d = 0.35, p, w = 12, color = ROJO, vb, style}) => t < a ? null : (
  <svg viewBox={vb} style={{position: 'absolute', overflow: 'visible', mixBlendMode: 'multiply', ...style}}><path d={p} pathLength={1} strokeDasharray="1 1.1" strokeDashoffset={1 - tw(t, a, a + d, 0, 1, E.io)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const OVALO = 'M52 96C70 30 250 -4 380 26C500 54 520 150 380 186C230 222 20 200 24 116C28 60 150 14 300 16';
const Escribe: React.FC<{t: number; a: number; d?: number; style: React.CSSProperties; children: React.ReactNode}> = ({t, a, d = 0.4, style, children}) => t < a ? null : <div style={{position: 'absolute', whiteSpace: 'nowrap', lineHeight: 1.12, ...style, clipPath: `inset(-20% ${(1 - tw(t, a, a + d, 0, 1, (x) => x)) * 102}% -20% -5%)`}}>{children}</div>;

/** Los pares del gancho: foto entera hasta que el zapato se va, y después la foto agujereada. */
const PARES = [
  {n: 'rojo', x: 420, y: 560, w: 590, h: 610, r: -4, fw: 930, fh: 800, a: -0.2},
  {n: 'negro', x: 985, y: 700, w: 560, h: 500, r: 5, fw: 1440, fh: 990, a: -0.2},
  {n: 'mocasin', x: 440, y: 1200, w: 500, h: 660, r: 3, fw: 680, fh: 940, a: -0.2},
  {n: 'blanco', x: 990, y: 1230, w: 610, h: 430, r: -5, fw: 1800, fh: 870, a: -0.17},
];
const Par: React.FC<{t: number; q: (typeof PARES)[0]; i: number}> = ({t, q, i}) => {
  const b = 22, bajo = 70, iw = q.w - 2 * b, ih = q.h - b - bajo, s = Math.max(iw / q.fw, ih / q.fh);
  const ox = b + (iw - q.fw * s) / 2, oy = b + (ih - q.fh * s) / 2, va = Q.vuelan + i * 0.17, v = t - va, fue = v > 0;
  const k = tw(v, 0, 0.62, 0, 1, (x) => x);
  return (
    <>
      <P t={t} a={q.a} desde="ya" x={q.x} y={q.y} w={q.w} h={q.h} rot={q.r} seed={q.n}>
        {fue ? (
          <div style={{position: 'absolute', inset: 0}}>
            <svg width={q.w} height={q.h} style={{position: 'absolute'}}><path fillRule="evenodd" d={`M0 0H${q.w}V${q.h}H0ZM${b} ${b}V${q.h - bajo}H${q.w - b}V${b}Z`} fill="#FBF9F3" /></svg>
            <div style={{position: 'absolute', left: b, top: b, width: iw, height: ih, overflow: 'hidden'}}><Img src={img(`${q.n}_hueco.png`)} style={{position: 'absolute', left: ox - b, top: oy - b, width: q.fw * s, filter: 'contrast(1.1) saturate(1.08)'}} /></div>
          </div>
        ) : <Copia src={img(`${q.n}.jpg`)} bajo={bajo} />}
      </P>
      {fue && k < 1 && (
        <Img src={img(`${q.n}.png`)} style={{position: 'absolute', zIndex: 60, left: q.x - q.w / 2 + ox - 30 * s, top: q.y - q.h / 2 + oy - 30 * s, width: (q.fw + 60) * s, filter: `drop-shadow(${20 + 70 * k}px ${30 + 90 * k}px ${16 + 30 * k}px rgba(0,12,8,.5))`,
          transform: `translate(${(q.x < 700 ? -1 : 1) * 240 * k}px, ${-420 * k + 2300 * k * k}px) rotate(${q.r + (i % 2 ? 1 : -1) * 70 * k}deg) scale(${1 + 0.75 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2)})`}} />
      )}
    </>
  );
};

/** Hilo rojo: va de pinche en pinche a medida que avanza la investigación. */
const HILO: {de: [number, number]; a: [number, number]; t: number}[] = [
  {de: [985, 480], a: [1960, 330], t: Q.anio - 0.1}, {de: [1960, 330], a: [1960, 1130], t: Q.local - 0.25}, {de: [1960, 1130], a: [700, 2151], t: Q.pega[0] - 0.3},
  {de: [700, 2151], a: [2010, 2060], t: Q.paga - 0.2}, {de: [2010, 2060], a: [720, 3340], t: Q.cuenta - 0.2}, {de: [720, 3340], a: [1000, 4240], t: Q.pregunta - 0.15},
  {de: [1000, 4240], a: [2020, 4221], t: Q.zappos - 0.95}, {de: [2020, 4221], a: [800, 5368], t: Q.deposito - 0.2}, {de: [800, 5368], a: [1640, 5338], t: Q.fotos[0] - 0.1},
];
const Hilo: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={7200} style={{position: 'absolute', left: 0, top: 0, zIndex: 30, overflow: 'visible', pointerEvents: 'none', filter: 'drop-shadow(9px 15px 6px rgba(0,12,8,.5))'}}>
    {HILO.map((h, i) => {
      if (t < h.t) return null;
      const k = tw(t, h.t, h.t + 0.42, 0, 1, E.io), u = t - h.t - 0.42, vib = u > 0 ? Math.exp(-u * 5) * Math.sin(u * 32) * 26 : 0;
      const mx = (h.de[0] + h.a[0]) / 2, my = (h.de[1] + h.a[1]) / 2 + 34 + vib, p = `M${h.de[0]} ${h.de[1]}Q${mx} ${my} ${h.a[0]} ${h.a[1]}`;
      const L = Math.hypot(h.a[0] - h.de[0], h.a[1] - h.de[1]) + 12;
      return <g key={i} fill="none" strokeLinecap="round" strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - k)}><path d={p} stroke="#8E130E" strokeWidth={10} /><path d={p} stroke="#D92B21" strokeWidth={6.5} />{k >= 1 && <path d={p} stroke="#F2786C" strokeWidth={2.6} strokeDasharray="7 9" strokeDashoffset={0} transform="translate(0 -1.5)" />}</g>;
    })}
  </svg>
);

const Pared: React.FC = () => <>{[0, 1].map((i) => <Img key={i} src={img('pared.jpg')} style={{position: 'absolute', left: -300, top: -350 + i * 4060, width: 3300, height: 4070, transform: i ? 'scaleY(-1)' : undefined}} />)}</>;
const Sello: React.FC<{t: number; a: number; x: number; y: number; size: number; rot: number; children: string; color?: string; z?: number}> = ({t, a, x, y, size, rot, children, color = ROJO, z}) => t < a ? null : (
  <div style={{position: 'absolute', left: x, top: y, zIndex: z, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${tw(t, a, a + 0.1, 2.2, 1, E.in)})`, fontFamily: MAQ, fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: 4, color, border: `${size * 0.1}px solid ${color}`, borderRadius: size * 0.16, padding: `${size * 0.12}px ${size * 0.24}px`, whiteSpace: 'nowrap', mixBlendMode: 'multiply', filter: 'url(#sello)'}}>{children}</div>
);
const Volante: React.FC<{t: number; a: number; x: number; y: number; r: number; s: number}> = ({t, a, x, y, r, s}) => (
  <P t={t} a={a} x={x} y={y} w={430} h={280} rot={r} seed={`v${a}`} pin={[0.5, 0.09]} z={35}>
    <div style={{position: 'absolute', inset: 0, ...papelFondo('#FFFDF6')}}>
      <div style={{position: 'absolute', left: 30, top: 48, fontFamily: MAQ, fontWeight: 700, fontSize: 36, color: TINTA}}>PEDIDO NUEVO</div>
      {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 30, top: 112 + i * 34, width: 220 - i * 60, height: 11, background: '#8C8577'}} />)}
    </div>
    <Sello t={t} a={a + 0.14} x={300} y={190} size={78} rot={s}>¡SÍ!</Sello>
  </P>
);

export const Zappos: React.FC<{audio?: boolean}> = ({audio}) => {
  const f = useCurrentFrame(), t = f / 24;
  const c = camara(t), c0 = camara(t - 1 / 48), vel = Math.hypot(c.x - c0.x, c.y - c0.y);
  const golpe = [...PARES.map((p) => p.a + 0.17), ...Q.pega.map((a) => a + 0.17), Q.sello + 0.1, Q.nada + 0.1, ...Q.si.map((a) => a + 0.24), Q.amazon + 0.17, ...Q.fotos.map((a) => a + 0.17)].reduce((s, a) => s + (t > a ? Math.exp(-(t - a) * 16) * Math.cos((t - a) * 75) : 0), 0);
  const fl = Q.flash.reduce((s, a) => s + (t >= a ? Math.exp(-(t - a) * 9) : 0), 0) + 0.45 * Math.exp(-t * 11);
  const ve = (y: number, m = 1500) => Math.abs(c.y - y) < m;
  const gr = tw(t, 20.0, 20.35, 0, 1, E.io);
  const camA = tw(t, Q.nick + 0.1, Q.nick + 0.55, 0, 1, E.out), camB = tw(t, Q.pega[0] - 0.4, Q.pega[0] - 0.05, 0, 1, E.in);
  const tiro = Q.flash.reduce((s, a) => s + (t > a ? Math.exp(-(t - a) * 12) : 0), 0);
  return (
    <AbsoluteFill style={{background: '#173B36', overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><defs>
        <filter id="sello" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.09 0.12" numOctaves={3} seed={5} result="g" /><feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 5 -1.5" result="m" /><feComposite in="SourceGraphic" in2="m" operator="in" /></filter>
        <filter id="barrido"><feGaussianBlur stdDeviation={`${Math.min(14, Math.max(0, Math.abs(c.x - c0.x) - 14) * 0.16)} ${Math.min(14, Math.max(0, Math.abs(c.y - c0.y) - 14) * 0.16)}`} /></filter>
      </defs></svg>
      <div style={{position: 'absolute', inset: 0, filter: vel > 16 ? 'url(#barrido)' : undefined}}>
        <div style={{position: 'absolute', width: W, height: 7200, transformOrigin: '0 0', transform: `translate(540px, ${960 + golpe * 7}px) rotate(${c.r}deg) scale(${c.z * (1 + golpe * 0.006)}) translate(${-c.x}px, ${-c.y}px)`}}>
          <Pared />
          <Hilo t={t} />
          {ve(900) && <>{PARES.map((q, i) => <Par key={q.n} t={t} q={q} i={i} />)}{t < Q.vuelan + 0.12 && <Rotulo t={t} a={-1} x={700} y={925} size={88} rot={-3}>VENDÍA ZAPATOS</Rotulo>}<Rotulo t={t} a={Q.cero} x={700} y={925} size={104} rot={-3} color={ROJO}>0 PARES</Rotulo></>}

          {/* 1999 y la cámara con el nombre */}
          {ve(700) && t > 2 && (
            <P t={t} a={Q.anio - 0.12} x={1960} y={640} w={740} h={720} rot={-3} seed="1999" pin={[0.5, 0.07]}>
              <div style={{position: 'absolute', inset: 0, ...papelFondo()}}>
                <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, background: ROJO}} />
                <div style={{position: 'absolute', left: 0, right: 0, top: 176, textAlign: 'center', fontFamily: MAQ, fontWeight: 700, fontSize: 268, letterSpacing: -14, color: TINTA, lineHeight: 1.1}}>1999</div>
                <Escribe t={t} a={Q.anio + 0.75} d={0.5} style={{left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: MARC, fontSize: 74, color: '#2A3E9B'}}>San Francisco</Escribe>
              </div>
            </P>
          )}
          {/* el local */}
          {ve(1650, 1700) && t > 4 && (
            <P t={t} a={Q.local - 0.05} x={1960} y={1540} w={900} h={800} rot={2} seed="local" pin={[0.5, -0.0]}>
              <Copia src={img('src/336372.jpg')} bajo={100} pie="el local de zapatos" pos="55% 50%" />
            </P>
          )}

          {ve(1650) && t < Q.paga + 0.12 && <Rotulo t={t} a={Q.vuelve + 0.35} x={1960} y={2040} size={84} rot={-2.5} color={ROJO}>VOLVÍA AL LOCAL</Rotulo>}

          {/* la página */}
          {ve(2600) && t > 8 && (
            <>
              <P t={t} a={Q.pega[0] - 0.5} desde="ya" x={700} y={2560} w={980} h={1120} rot={-1.2} seed="web" pin={[0.5, 0.135 - 0.0]}>
                <div style={{position: 'absolute', inset: 0, ...papelFondo('#FCFAF4')}}>
                  <div style={{position: 'absolute', inset: 44, background: '#C3C7CB', border: '5px solid #6E7276', boxShadow: 'inset 4px 4px 0 #fff'}}>
                    <div style={{height: 66, background: '#1F2F8C', color: '#fff', fontFamily: MAQ, fontWeight: 700, fontSize: 38, lineHeight: '66px', paddingLeft: 22}}>Zapatos en internet<span style={{float: 'right', marginRight: 14, letterSpacing: 8}}>_□×</span></div>
                    <div style={{margin: '16px 16px 0', height: 58, background: '#fff', border: '4px solid #7E8286', fontFamily: MAQ, fontWeight: 500, fontSize: 32, lineHeight: '50px', paddingLeft: 16, color: '#333'}}>http://</div>
                    <div style={{position: 'absolute', left: 16, right: 16, top: 162, bottom: 16, background: '#fff', border: '4px solid #7E8286'}}>
                      {['rojo', 'negro', 'mocasin'].map((_, i) => <div key={i} style={{position: 'absolute', left: [46, 640, 215][i], top: 436, fontFamily: MAQ, fontWeight: 700, fontSize: 36, color: '#1F2FD0', textDecoration: 'underline', opacity: i > 1 ? 0 : 1}}>COMPRAR</div>)}
                    </div>
                  </div>
                </div>
              </P>
              {[['rojo', 440, 2410, 390, 400, -3], ['negro', 935, 2420, 440, 380, 4], ['mocasin', 700, 2880, 400, 430, -2]].map(([n, x, y, w, h, r], i) => (
                <P key={n} t={t} a={Q.pega[i]} x={x as number} y={y as number} w={w as number} h={h as number} rot={r as number} seed={`w${n}`} pin={null} z={32}><Copia src={img(`${n}.jpg`)} borde={16} bajo={40} /><div style={{position: 'absolute', left: '50%', top: -22, width: 150, height: 46, transform: 'translateX(-50%) rotate(-3deg)', background: 'rgba(236,214,150,.82)', boxShadow: '0 2px 3px rgba(0,0,0,.2)'}} /></P>
              ))}
              <Marca t={t} a={Q.pedido + 0.55} d={0.4} p={OVALO} vb="0 0 540 220" w={11} style={{left: 690, top: 2210, width: 500, height: 410, zIndex: 36}} />
              <P t={t} a={Q.pedido} x={600} y={2960} w={800} h={420} rot={-5} seed="pedido" pin={[0.5, 0.08]} z={38}>
                <div style={{position: 'absolute', inset: 0, ...papelFondo('#FFFDF6')}}>
                  <div style={{position: 'absolute', left: 46, top: 74, fontFamily: MAQ, fontWeight: 700, fontSize: 76, letterSpacing: -2, color: TINTA}}>PEDIDO NUEVO</div>
                  <Escribe t={t} a={Q.pedido + 0.35} style={{left: 46, top: 196, fontFamily: MARC, fontSize: 84, color: '#2A3E9B'}}>1 par, ¡ya!</Escribe>
                  <div style={{position: 'absolute', left: 46, top: 330, width: 520, height: 14, background: '#A29A8A'}} />
                </div>
              </P>
            </>
          )}

          {/* ticket: precio completo */}
          {ve(2600) && t > 12.5 && (
            <P t={t} a={Q.paga - 0.2} x={2010} y={2560} w={640} h={1080} rot={2} seed="ticket" pin={[0.5, 0.045]} z={31}>
              <div style={{position: 'absolute', inset: 0, ...papelFondo('#FDFBF4'), clipPath: `polygon(0 0,100% 0,100% 98%,${Array.from({length: 20}, (_, i) => `${100 - (i + 0.5) * 5}% ${i % 2 ? 98 : 100}%`).join(',')},0 98%)`, fontFamily: MAQ, color: TINTA}}>
                <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontWeight: 700, fontSize: 62}}>ZAPATERÍA</div>
                <div style={{position: 'absolute', left: 40, right: 40, top: 212, borderTop: `5px dashed ${TINTA}`}} />
                <div style={{position: 'absolute', left: 48, top: 252, fontWeight: 500, fontSize: 48}}>1 par de zapatos</div>
                <div style={{position: 'absolute', left: 48, top: 350, fontWeight: 500, fontSize: 48}}>Descuento</div><div style={{position: 'absolute', right: 48, top: 350, fontWeight: 700, fontSize: 48}}>NO</div>
                <div style={{position: 'absolute', left: 40, right: 40, top: 450, borderTop: `5px dashed ${TINTA}`}} />
                <Escribe t={t} a={Q.paga + 0.5} d={0.5} style={{left: 0, right: 0, top: 486, textAlign: 'center', fontWeight: 700, fontSize: 92, letterSpacing: -4, lineHeight: 1.05}}>PRECIO<br />COMPLETO</Escribe>
              </div>
              <Sello t={t} a={Q.sello} x={320} y={830} size={118} rot={-9}>PAGADO</Sello>
            </P>
          )}

          {/* la caja */}
          {ve(3420) && t > 15 && t < 18 && (
            <>
              <Rotulo t={t} a={Q.manda + 0.12} x={1960} y={3010} size={92} rot={-2}>Y LO MANDABA</Rotulo>
              <Img src={img('caja.png')} style={{position: 'absolute', zIndex: 34, opacity: t < Q.manda - 0.02 ? 0 : 1, left: 1960 - 480 + tw(t, Q.manda + 0.5, Q.manda + 0.95, 0, 1700, E.in), top: 3080 + tw(t, Q.manda - 0.05, Q.manda + 0.17, -560, 0, E.in), width: 960, transform: `rotate(${tw(t, Q.manda + 0.45, Q.manda + 0.75, 0, -7, E.io)}deg)`, filter: 'drop-shadow(26px 40px 24px rgba(0,12,8,.55))'}} />
            </>
          )}

          {/* la cuenta */}
          {ve(3720) && t > 16 && (
            <P t={t} a={Q.cuenta - 0.15} x={720} y={3740} w={860} h={860} rot={-2} seed="cuenta" pin={[0.5, 0.04]} z={31}>
              <div style={{position: 'absolute', inset: 0, ...papelFondo('#F4E9BF'), backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 88px, rgba(60,90,170,.28) 88px 92px)', backgroundColor: '#F4E9BF'}}>
                <div style={{position: 'absolute', left: 60, top: 108, fontFamily: MARC, fontSize: 76, color: '#2A3E9B', lineHeight: '92px', whiteSpace: 'pre'}}>{'  lo que cobraba\n– lo que pagaba'}</div>
                <div style={{position: 'absolute', left: 60, right: 60, top: 312, borderTop: '9px solid #2A3E9B'}} />
                <div style={{position: 'absolute', left: 60, top: 350, fontFamily: MARC, fontSize: 104, color: TINTA}}>ganancia:</div>
                {t > Q.nada && <div style={{position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center', fontFamily: MARC, fontSize: 380, lineHeight: 1.05, color: ROJO, transform: `scale(${tw(t, Q.nada, Q.nada + 0.1, 2, 1, E.in)}) rotate(-4deg)`}}>0</div>}
              </div>
            </P>
          )}

          {/* la pregunta */}
          {ve(4700) && t > 17.5 && (
            <P t={t} a={Q.pregunta - 0.15} x={1000} y={4720} w={960} h={1060} rot={1.5} seed="preg" pin={[0.5, 0.045]} z={31}>
              <div style={{position: 'absolute', inset: 0, ...papelFondo('#FBF8EF')}}>
                <div style={{position: 'absolute', left: 64, top: 110, transformOrigin: '0 0', transform: `translateY(${lerp(210, 0, gr)}px) scale(${lerp(1.88, 1, gr)})`, fontFamily: MAQ, fontWeight: 700, fontSize: 52, lineHeight: 1.2, color: gr > 0.5 ? '#7A7264' : TINTA}}>
                  {['QUERÍA SABER', 'UNA SOLA COSA:'].map((l, i) => <Escribe key={l} t={t} a={Q.pregunta + 0.2 + i * 0.75} d={0.55} style={{left: 0, top: i * 62}}>{l}</Escribe>)}
                </div>
                {[['¿Compran', 20.35], ['zapatos', 20.9], ['sin', 21.5], ['probárselos?', 21.85]].map(([s, a], i) => <Escribe key={i} t={t} a={(a as number) - 0.1} d={0.45} style={{left: 64, top: 270 + i * 172, fontFamily: MARC, fontSize: i > 2 ? 116 : 158, color: i > 1 ? ROJO : TINTA}}>{s}</Escribe>)}
              </div>
            </P>
          )}
          {t > Q.si[0] - 0.1 && ve(4700) && <><Volante t={t} a={Q.si[0]} x={760} y={4330} r={-7} s={-10} /><Volante t={t} a={Q.si[1]} x={1240} y={4560} r={6} s={8} /><Volante t={t} a={Q.si[2]} x={780} y={4830} r={4} s={-6} /><Volante t={t} a={Q.si[3]} x={1210} y={5080} r={-5} s={9} /></>}

          {/* en qué terminó */}
          {ve(4600) && t > 24 && (
            <>
              <P t={t} a={Q.zappos - 0.75} x={2020} y={4500} w={880} h={620} rot={-2} seed="fin" pin={[0.5, 0.05]} z={31}><Copia src={img('src/267320.jpg')} bajo={96} pos="60% 40%" pie="la página de las fotos" /></P>
              <Rotulo t={t} a={Q.zappos + 0.05} x={2020} y={4730} size={150} rot={-4}>ZAPPOS</Rotulo>
              <P t={t} a={Q.amazon - 0.1} x={2030} y={5080} w={820} h={400} rot={2.5} seed="amz" pin={[0.5, 0.08]} z={42}>
                <div style={{position: 'absolute', inset: 0, ...papelFondo('#FFFDF6')}}>
                  <div style={{position: 'absolute', left: 50, top: 62, fontFamily: MAQ, fontWeight: 700, fontSize: 150, letterSpacing: -8, lineHeight: 1, color: TINTA}}>2009</div>
                  <Escribe t={t} a={Q.amazon + 0.6} d={0.5} style={{left: 50, top: 240, fontFamily: MARC, fontSize: 76, color: ROJO}}>la compró Amazon</Escribe>
                </div>
              </P>
            </>
          )}

          {/* antes de llenar el depósito */}
          {ve(5900) && t > 27 && (
            <P t={t} a={Q.deposito - 0.15} x={800} y={5800} w={960} h={860} rot={-1.5} seed="dep" sale={Q.cae} pin={[0.5, -0.0]} z={31}>
              <Copia src={img('deposito.jpg')} bajo={104} pie="depósito lleno" />
              <Marca t={t} a={Q.tacha} d={0.18} p="M20 20L380 330" vb="0 0 400 350" w={18} style={{left: 90, top: 60, width: 780, height: 660, mixBlendMode: 'normal'}} />
              <Marca t={t} a={Q.tacha + 0.2} d={0.18} p="M380 22L24 326" vb="0 0 400 350" w={18} style={{left: 90, top: 60, width: 780, height: 660, mixBlendMode: 'normal'}} />
            </P>
          )}
          {ve(6000) && t > 29.5 && (
            <>
              {[['remera', 1640, 5590, 470, 560, -4, '50% 62%'], ['anteojos', 2150, 5640, 500, 520, 5, '58% 50%'], ['campera', 1880, 6140, 500, 590, -2, '50% 50%']].map(([n, x, y, w, h, r, pos], i) => (
                <P key={n} t={t} a={Q.fotos[i]} x={x as number} y={y as number} w={w as number} h={h as number} rot={r as number} seed={`f${n}`} z={31}><Copia src={img(`${n}.jpg`)} bajo={72} pos={pos as string} /></P>
              ))}
              <Rotulo t={t} a={Q.encargo} x={1900} y={5880} size={104} rot={-2.5} color={ROJO}>POR ENCARGO</Rotulo>
              {[['¿Precio?', 1580, 5340, -8], ['¿Hay en negro?', 2150, 5400, 6], ['¿Me guardás uno?', 1665, 6040, -5], ['¿Hacés envíos?', 2150, 6150, 6]].map(([s, x, y, r], i) => { const a = Q.quien[i]; return t < a ? null : (
                <div key={i} style={{position: 'absolute', zIndex: 45, left: x as number, top: y as number, transform: `translate(-50%,-50%) rotate(${r}deg) scale(${tw(t, a, a + 0.22, 0.2, 1, E.back)})`, background: '#FFE36B', padding: '24px 28px', fontFamily: MARC, fontSize: 56, lineHeight: 1.1, whiteSpace: 'nowrap', color: TINTA, boxShadow: '10px 16px 14px rgba(0,14,10,.45)'}}>{s}</div>); })}
              <P t={t} a={Q.cierre + 0.1} x={1900} y={6640} w={900} h={350} rot={1} seed="cierre" pin={null} z={46}>
                <div style={{position: 'absolute', inset: 0, ...papelFondo('#FFFDF8')}}>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center', fontFamily: MARC, fontSize: 53, whiteSpace: 'nowrap', lineHeight: 1.1, color: TINTA}}>Guardalo para tu próxima idea</div>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 176, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24}}>
                    <svg viewBox="0 0 48 48" width={104} height={104} style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#663ADA" /><path d={ISO_B} stroke="#382078" /></g></svg>
                    <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 100, letterSpacing: -4, color: '#1B1036'}}>Ítera</span>
                  </div>
                </div>
              </P>
            </>
          )}
        </div>
        {/* luz de linterna sobre la pared */}
        <AbsoluteFill style={{background: `radial-gradient(75% 55% at ${50 + Math.sin(t * 0.7) * 6}% ${44 + Math.cos(t * 0.6) * 4}%, rgba(255,240,205,.20), rgba(255,240,205,0) 60%), radial-gradient(85% 65% at 50% 47%, rgba(2,14,12,0) 50%, rgba(2,14,12,.62))`}} />
      </div>
      {/* la cámara de fotos, en primer plano */}
      {camA > 0 && camB < 1 && (
        <div style={{position: 'absolute', left: 540 - 520, top: 1000 + (1 - camA) * 1100 + camB * 1200 + tiro * 34, width: 1040, transform: `rotate(${-5 + Math.sin(t * 2.2) * 1.6 + tiro * 3 + (1 - camA) * 16}deg)`, filter: 'drop-shadow(0 34px 34px rgba(0,8,6,.6))'}}>
          <Img src={img('camara.png')} style={{width: '100%', display: 'block'}} />
          <div style={{position: 'absolute', left: 470, top: 640, transform: 'rotate(7deg)', transformOrigin: '0 0'}}>
            <div style={{position: 'absolute', left: 46, top: -96, width: 5, height: 116, background: '#E9DDC0', transform: 'rotate(-14deg)'}} />
            <div style={{...papelFondo('#EBD9AE'), padding: '22px 34px 22px 74px', clipPath: 'polygon(34px 0,100% 0,100% 100%,34px 100%,0 68%,0 32%)', fontFamily: MAQ, fontWeight: 700, fontSize: 52, lineHeight: 1.1, color: TINTA}}>NICK<br />SWINMURN</div>
          </div>
        </div>
      )}
      <AbsoluteFill style={{background: '#fff', opacity: Math.min(0.96, fl * 0.95)}} />
      {audio && <><Audio src={img('fx.wav')} />{Object.entries(Q.voz).map(([v, a]) => <Sequence key={v} from={Math.round((a as number) * 24)}><Audio src={staticFile(`locucion/zappos/${v}.wav`)} /></Sequence>)}</>}
    </AbsoluteFill>
  );
};
