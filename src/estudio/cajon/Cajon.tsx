// «El invento del cajón» (18/1): collage documental a dos tintas. Una cámara de cartón que sale de un cajón, y la empresa que la volvió a guardar.
// Recortes: scripts/estudio/cajon_recortes.py. Concepto y fuentes: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, Grano, ISO_A, ISO_B, SANS, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Anton', url: staticFile('fonts/anton.woff2'), weight: '400'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});
export const CAJON_DUR = Math.round(Q.dur * 24);
const img = (n: string) => staticFile(`estudio/cajon/${n}`);
const TEAL = '#0F4A4A', CREMA = '#F6EAD0', TOMATE = '#D8432A', NOCHE = '#14201F', MOSTAZA = '#F0B12B', AZUL = '#2C62A6', CUERO = '#5A1710';
const TIT = 'Anton, sans-serif', MAQ = '"IBM Plex Mono", monospace';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lin = (x: number) => x;
const rnd = (s: string, a = -1, b = 1) => a + (b - a) * random(s);
/** Movimiento de cuadro a cuadro: el papel se mueve a 12 poses por segundo. */
const pose = (t: number) => Math.floor(t * 12) / 12;
const tiembla = (t: number, s: string, g = 0.6) => rnd(s + Math.floor(t * 6)) * g;

/** Contorno de papel cortado: rectángulo con los bordes apenas torcidos. */
const corte = (s: string, g = 1.6, n = 5) => {
  const p: string[] = [];
  for (let i = 0; i <= n; i++) p.push(`${(i / n) * 100}% ${rnd(s + 'a' + i, 0, g * 2.4)}%`);
  for (let i = 1; i < 3; i++) p.push(`${100 - rnd(s + 'b' + i, 0, g * 0.5)}% ${(i / 3) * 100}%`);
  for (let i = n; i >= 0; i--) p.push(`${(i / n) * 100}% ${100 - rnd(s + 'c' + i, 0, g * 2.4)}%`);
  for (let i = 2; i > 0; i--) p.push(`${rnd(s + 'd' + i, 0, g * 0.5)}% ${(i / 3) * 100}%`);
  return `polygon(${p.join(',')})`;
};
const Papel: React.FC<{c: string; children?: React.ReactNode; rayos?: string; cx?: number; cy?: number; giro?: number}> = ({c, children, rayos, cx = 50, cy = 45, giro = 0}) => (
  <AbsoluteFill style={{background: c, overflow: 'hidden'}}>
    {rayos && <AbsoluteFill style={{inset: -500, width: 2080, height: 2920, transform: `rotate(${giro}deg)`, transformOrigin: `${cx}% ${cy}%`, background: `repeating-conic-gradient(from 0deg at ${cx}% ${cy}%, ${rayos} 0deg 7.5deg, transparent 7.5deg 15deg)`}} />}
    <AbsoluteFill style={{backgroundImage: `url(${staticFile('estudio/luz/papel.jpg')})`, backgroundSize: '1500px', mixBlendMode: 'multiply', opacity: 0.42}} />
    {children}
  </AbsoluteFill>
);
const SOMBRA = 'drop-shadow(0 2px 1px rgba(10,5,0,.45)) drop-shadow(12px 20px 12px rgba(10,5,0,.38))';

/** Tira de papel con letras de afiche: cae, rebota apenas y queda pegada. */
const Tira: React.FC<{t: number; a: number; x: number; y: number; s: number; rot?: number; c?: string; f?: string; children: string; sale?: number; ya?: boolean}> = ({t, a, x, y, s, rot = 0, c = NOCHE, f = CREMA, children, sale, ya}) => {
  if (!ya && t < a) return null;
  const k = ya ? 1 : tw(t, a, a + 0.2, 0, 1, E.back), v = sale !== undefined ? Math.max(0, t - sale) : 0;
  if (v > 0.8) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateY(${v * v * 3400 - v * 300}px) rotate(${rot + (1 - k) * -9 + v * 40 + tiembla(t, children, 0.35)}deg) scale(${lerp(1.5, 1, k)})`, filter: SOMBRA, opacity: Math.min(1, k * 4)}}>
      <div style={{background: f, padding: `${s * 0.1}px ${s * 0.26}px ${s * 0.13}px`, clipPath: corte(children)}}>
        <div style={{fontFamily: TIT, fontSize: s, lineHeight: 1.12, color: c, whiteSpace: 'nowrap', letterSpacing: s * 0.008}}>{children}</div>
      </div>
    </div>
  );
};
const Cara: React.FC<{w: number; h: number; tr: string; c: string; children?: React.ReactNode; luz?: number}> = ({w, h, tr, c, children, luz = 0}) => (
  <div style={{position: 'absolute', left: -w / 2, top: -h / 2, width: w, height: h, transform: tr, background: c, backfaceVisibility: 'hidden', transformStyle: 'preserve-3d'}}>
    <div style={{position: 'absolute', inset: 0, backgroundImage: `url(${staticFile('estudio/luz/papel.jpg')})`, backgroundSize: '900px', mixBlendMode: 'multiply', opacity: 0.5}} />
    {luz !== 0 && <div style={{position: 'absolute', inset: 0, background: luz > 0 ? `rgba(255,245,220,${luz})` : `rgba(8,6,12,${-luz})`}} />}
    {children}
  </div>
);

/** La cámara de cartón. k: cuánto está armada cada pieza (0 = en el cajón, 1 = en su lugar). */
const CW = 620, CH = 440, CD = 340;
const Camara: React.FC<{x: number; y: number; s: number; ry: number; rx?: number; rz?: number; arma?: (i: number) => number; luzRoja?: number}> = ({x, y, s, ry, rx = -14, rz = 0, arma = () => 1, luzRoja = 0}) => {
  const vuelo = (i: number, dx: number) => { const k = arma(i), h = Math.sin(Math.min(1, k) * Math.PI) * -330; return `translate3d(${dx * (1 - k)}px, ${(1 - k) * 800 + h}px, ${(1 - k) * 260}px) rotateZ(${(1 - k) * (i % 2 ? 210 : -190)}deg) rotateX(${(1 - k) * 80}deg)`; };
  const oc = (i: number) => (arma(i) <= 0.02 ? 0 : 1);
  return (
    <div style={{position: 'absolute', left: x, top: y, transformStyle: 'preserve-3d', transform: `scale3d(${s},${s},${s}) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`}}>
      <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: vuelo(0, -60), opacity: oc(0)}}>
        <Cara w={CW} h={CH} tr={`translateZ(${CD / 2}px)`} c={AZUL}>
          <div style={{position: 'absolute', left: 26, top: 24, right: 26, bottom: 24, border: '5px solid rgba(246,234,208,.55)'}} />
          {[[34, 32], [CW - 56, 32], [34, CH - 54], [CW - 56, CH - 54]].map(([a, b]) => <div key={`${a}${b}`} style={{position: 'absolute', left: a, top: b, width: 22, height: 22, borderRadius: 11, background: CREMA, boxShadow: 'inset -3px -4px 0 rgba(0,0,0,.35)'}} />)}
          <div style={{position: 'absolute', right: 58, top: 66, width: 128, height: 70, background: NOCHE}}><div style={{position: 'absolute', left: 18, top: 18, width: 34, height: 34, borderRadius: 17, background: luzRoja ? '#FF4A2C' : '#5c1a10', boxShadow: luzRoja ? '0 0 40px 12px rgba(255,80,40,.8)' : 'none'}} /><div style={{position: 'absolute', right: 16, top: 16, width: 38, height: 38, background: MOSTAZA}} /></div>
          <div style={{position: 'absolute', right: 58, bottom: 62, width: 128, height: 150, background: `repeating-linear-gradient(0deg, ${NOCHE} 0 10px, transparent 10px 22px)`}} />
        </Cara>
        <Cara w={CW} h={CH} tr={`rotateY(180deg) translateZ(${CD / 2}px)`} c={AZUL} luz={-0.35} />
        <Cara w={CD} h={CH} tr={`rotateY(90deg) translateZ(${CW / 2}px)`} c={AZUL} luz={-0.3} />
        <Cara w={CD} h={CH} tr={`rotateY(-90deg) translateZ(${CW / 2}px)`} c={AZUL} luz={-0.12} />
        <Cara w={CW} h={CD} tr={`rotateX(90deg) translateZ(${CH / 2}px)`} c={AZUL} luz={0.22} />
        <Cara w={CW} h={CD} tr={`rotateX(-90deg) translateZ(${CH / 2}px)`} c="#1D4377" />
      </div>
      {/* placas: asoman por arriba */}
      <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: vuelo(1, 260), opacity: oc(1)}}><Img src={img('placa1.png')} style={{position: 'absolute', left: -50, top: -CH / 2 - 160, width: 300, transform: 'translateZ(60px) rotate(4deg)', clipPath: 'inset(0 0 38% 0)'}} /></div>
      <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: vuelo(2, -320), opacity: oc(2)}}><Img src={img('placa2.png')} style={{position: 'absolute', left: -270, top: -CH / 2 - 118, width: 270, transform: 'translateZ(-40px) rotate(-6deg)', clipPath: 'inset(0 0 52% 0)'}} /></div>
      {/* casete, pegado al costado */}
      <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: vuelo(3, 380), opacity: oc(3)}}><Img src={img('cassette.png')} style={{position: 'absolute', left: -170, top: -118, width: 340, transform: `rotateY(90deg) translateZ(${CW / 2 + 14}px)`}} /></div>
      {/* lente: tres capas para que tenga cuerpo */}
      <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: vuelo(4, 120), opacity: oc(4)}}>
        <div style={{position: 'absolute', left: -262, top: -168, width: 350, height: 350, borderRadius: 175, background: 'rgba(6,10,22,.45)', transform: `translateZ(${CD / 2 + 3}px)`, filter: 'blur(12px)'}} />
        <Img src={img('lente.png')} style={{position: 'absolute', left: -300, top: -178, width: 420, transform: `translateZ(${CD / 2 + 70}px)`, filter: 'drop-shadow(8px 14px 10px rgba(0,0,0,.45))'}} />
      </div>
    </div>
  );
};

const Rollo: React.FC<{x: number; y: number; w: number; rot?: number; children?: React.ReactNode}> = ({x, y, w, rot = 0, children}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.84, width: w, transform: `rotate(${rot}deg)`, filter: SOMBRA}}><Img src={img('rollo.png')} style={{width: w, display: 'block'}} />{children}</div>
);
/** Mueble con el cajón. abre: 0 cerrado, 1 abierto. */
const MY = 1010;
const Mueble: React.FC<{t: number; abre: number; rotulo: string; luz?: number; dentro?: React.ReactNode}> = ({abre, rotulo, luz = 0, dentro}) => {
  const W = 880, H = 330, P = 560, z = lerp(-P + 26, 0, abre);
  const madera = (o = 0): React.CSSProperties => ({backgroundImage: `linear-gradient(rgba(20,6,2,${o}),rgba(20,6,2,${o})), url(${img('madera.jpg')})`, backgroundSize: '1100px auto, 1100px auto'});
  return (
    <div style={{position: 'absolute', left: 540, top: MY, transformStyle: 'preserve-3d', transform: `translateZ(${-P}px) scale(1.44) rotateX(-13deg)`}}>
      {/* frente del mueble, con el hueco */}
      <div style={{position: 'absolute', left: -560, top: 0, width: 1120, height: 90, ...madera(0.12)}} />
      <div style={{position: 'absolute', left: -560, top: 90 + H, width: 1120, height: 700, ...madera(0.22)}}>
        <div style={{position: 'absolute', left: 120, top: 52, width: W, height: H, ...madera(0.05), boxShadow: '0 0 0 8px rgba(30,10,4,.75)'}} />
      </div>
      <div style={{position: 'absolute', left: -560, top: 90, width: 120, height: H, ...madera(0.2)}} /><div style={{position: 'absolute', left: 440, top: 90, width: 120, height: H, ...madera(0.2)}} />
      <div style={{position: 'absolute', left: -440, top: 90, width: W, height: H, background: '#160805', boxShadow: `inset 0 40px 60px #000`}} />
      <div style={{position: 'absolute', left: -560, top: 0, width: 1120, height: 500, transformOrigin: '50% 0', transform: 'rotateX(-90deg)', ...madera(0)}} />
      {/* cajón */}
      <div style={{position: 'absolute', left: -440, top: 90, transformStyle: 'preserve-3d', transform: `translateZ(${z + P}px)`}}>
        <div style={{position: 'absolute', left: 14, top: 40, width: W - 28, height: P, transformOrigin: '50% 0', transform: `translateY(${H - 60}px) rotateX(-90deg)`, background: '#2a120a'}} />
        <div style={{position: 'absolute', left: 14, top: 30, width: P, height: H - 40, transformOrigin: '0 50%', transform: 'rotateY(90deg)', ...madera(0.55)}} />
        <div style={{position: 'absolute', left: W - 14, top: 30, width: P, height: H - 40, transformOrigin: '0 50%', transform: 'rotateY(90deg)', ...madera(0.45)}} />
        <div style={{position: 'absolute', left: 14, top: 30, width: W - 28, height: P, transformOrigin: '50% 0', transform: 'translateY(6px) rotateX(-90deg)', background: `radial-gradient(60% 70% at 50% 60%, rgba(255,214,120,${luz}), rgba(120,70,255,${luz * 0.5}) 60%, transparent)`, filter: 'blur(8px)'}} />
        {dentro}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...madera(0), boxShadow: '0 0 0 5px rgba(40,14,6,.6), 0 30px 60px rgba(10,2,0,.55)'}}>
          <div style={{position: 'absolute', left: W / 2 - 190, top: 44, width: 380, height: 122, background: CREMA, clipPath: corte('rot' + 1), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TIT, fontSize: 92, color: NOCHE, letterSpacing: 4}}>{rotulo}</div>
          <div style={{position: 'absolute', left: W / 2 - 180, top: 208, width: 360, height: 58, borderRadius: 29, background: `linear-gradient(180deg,#5b3a2a,${NOCHE} 60%)`, boxShadow: '0 18px 14px rgba(20,5,0,.55), inset 0 6px 0 rgba(255,230,190,.35)'}} />
        </div>
      </div>
    </div>
  );
};
const Escena: React.FC<{children: React.ReactNode; tr?: string}> = ({children, tr}) => <AbsoluteFill style={{perspective: 1700, perspectiveOrigin: '50% 38%'}}><AbsoluteFill style={{transformStyle: 'preserve-3d', transform: tr}}>{children}</AbsoluteFill></AbsoluteFill>;
/** Barrido de papel entre escenas: la hoja nueva entra cortada en diagonal. */
const Entra: React.FC<{t: number; a: number; lado?: 1 | -1; children: React.ReactNode}> = ({t, a, lado = 1, children}) => {
  if (t < a) return null;
  const k = tw(t, a, a + 0.26, 0, 1, E.io), p = lerp(-30, 130, k), d = 14;
  const cl = lado > 0 ? `polygon(-5% 0, ${p + d}% 0, ${p + 3}% 30%, ${p + 5}% 50%, ${p - 4}% 75%, ${p - d}% 100%, -5% 100%)` : `polygon(105% 0, ${100 - p - d}% 0, ${100 - p + 2}% 28%, ${100 - p - 3}% 55%, ${100 - p + 6}% 80%, ${100 - p + d}% 100%, 105% 100%)`;
  return <AbsoluteFill style={{filter: k < 1 ? 'drop-shadow(0 0 26px rgba(0,0,0,.6))' : undefined}}><AbsoluteFill style={{clipPath: k < 1 ? cl : undefined}}>{children}</AbsoluteFill></AbsoluteFill>;
};

const Uno: React.FC<{t: number}> = ({t}) => {
  const p = pose(t), abre = tw(t, -0.35, 0.3, 0.45, 1, E.out);
  const arma = (i: number) => tw(p, Q.arma + i * 0.17 - 0.2, Q.arma + i * 0.17 + 0.42, i === 0 ? 0.32 : 0.12, 1, E.io);
  const cae = tw(t, 1.35, 1.6, 0, 1, E.in), gol = t > 1.6 ? Math.exp(-(t - 1.6) * 9) * Math.sin((t - 1.6) * 40) : 0;
  const s = Q.sinRollo, sube = tw(p, s - 0.3, s, 0, 1, E.out), pat = Math.max(0, t - s - 0.55);
  return (
    <Papel c={MOSTAZA} rayos="rgba(216,67,42,.34)" cx={50} cy={36} giro={t * 5}>
      <Escena tr={`scale(${1.06 + t * 0.012}) translateY(${gol * 12}px)`}>
        <Mueble t={t} abre={abre} rotulo="1975" />
        <Camara x={540} y={lerp(770, 812, cae)} s={0.84} ry={lerp(-46, -24, tw(t, 0.2, 1.6, 0, 1, E.io)) + Math.max(0, t - 1.6) * 3} rx={-13} rz={gol * 3} arma={arma} />
      </Escena>
      {t > s - 0.3 && <Rollo x={860 + pat * 1500} y={lerp(1150, 1000, sube) - Math.sin(sube * Math.PI) * 220 + pat * pat * 2600 - pat * 900} w={210} rot={8 + pat * 420}>
        <svg viewBox="0 0 200 330" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>{['M10 60L190 280', 'M190 60L10 280'].map((d, i) => <path key={d} d={d} pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - tw(t, s + 0.12 + i * 0.12, s + 0.24 + i * 0.12, 0, 1, lin)} stroke={TOMATE} strokeWidth={30} strokeLinecap="round" />)}</svg>
      </Rollo>}
      <Tira t={t} a={-1} ya x={375} y={284} s={122} rot={-3} f={NOCHE} c={CREMA}>ESTA CÁMARA</Tira>
      <Tira t={t} a={0.42} x={556} y={434} s={122} rot={1.5} f={CREMA} c={TOMATE}>SALIÓ DE UN CAJÓN</Tira>
    </Papel>
  );
};
const Balanza: React.FC<{t: number; a: number}> = ({t, a}) => {
  const u = Math.max(0, t - a), kg = 3.6 * (1 - Math.exp(-u * 7) * Math.cos(u * 19)), ang = (v: number) => -120 + (v / 5) * 240;
  return (
    <svg viewBox="0 0 700 760" style={{position: 'absolute', left: 190, top: 1010, width: 700, overflow: 'visible', filter: SOMBRA}}>
      <path d="M20 0L680 6L660 60L44 56Z" fill={NOCHE} /><path d="M300 56h100v70H300z" fill="#0a1312" />
      <path d="M120 120L584 112L640 700L64 706Z" fill={TOMATE} stroke={CREMA} strokeWidth={9} />
      <circle cx={350} cy={410} r={232} fill={CREMA} /><circle cx={350} cy={410} r={232} fill="none" stroke={CUERO} strokeWidth={14} />
      {Array.from({length: 26}, (_, i) => <path key={i} d={`M350 ${200}v${i % 5 ? 18 : 36}`} stroke={NOCHE} strokeWidth={i % 5 ? 5 : 10} transform={`rotate(${ang(i / 5)} 350 410)`} />)}
      {[0, 1, 2, 3, 4, 5].map((n) => { const r = (ang(n) - 90) * Math.PI / 180; return <text key={n} x={350 + 148 * Math.cos(r)} y={410 + 148 * Math.sin(r) + 24} textAnchor="middle" fontFamily={TIT} fontSize={62} fill={NOCHE}>{n}</text>; })}
      <text x={350} y={560} textAnchor="middle" fontFamily={TIT} fontSize={44} fill={CUERO}>KILOS</text>
      <path d="M340 440L350 214L360 440Z" fill={TOMATE} transform={`rotate(${ang(kg)} 350 410)`} /><circle cx={350} cy={410} r={26} fill={NOCHE} />
    </svg>
  );
};
const Dos: React.FC<{t: number}> = ({t}) => {
  const a = Q.anio, u = t - a, pe = Q.peso, cae = tw(t, pe - 0.18, pe + 0.02, 0, 1, E.in), v = Math.max(0, t - pe);
  const anio = tw(t, pe - 0.35, pe - 0.05, 0, 1, E.in);
  return (
    <Papel c={TEAL} rayos="rgba(246,234,208,.07)" cy={40} giro={-t * 4}>
      {'1975'.split('').map((d, i) => { const k = tw(t, a + 0.1 + i * 0.09, a + 0.34 + i * 0.09, 0, 1, E.back); return <div key={i} style={{position: 'absolute', left: 52 + i * 246, top: lerp(1500, 330, k) - anio * 1500 + (i % 2) * 34, fontFamily: TIT, fontSize: 640, lineHeight: 1, color: i % 2 ? CREMA : MOSTAZA, transform: `rotate(${rnd('n' + i) * 3 + tiembla(t, 'n' + i, 0.4)}deg) scaleX(.9)`, transformOrigin: '0 50%', filter: SOMBRA}}>{d}</div>; })}
      {t > pe - 0.35 && <div style={{position: 'absolute', inset: 0, transform: `translateY(${lerp(1100, 0, tw(t, pe - 0.35, pe - 0.08))}px)`}}><Balanza t={t} a={pe} /></div>}
      <Escena>
        <Camara x={540} y={lerp(lerp(1160, 640, cae), 768, cae) + Math.exp(-v * 8) * Math.sin(v * 30) * (v > 0 ? 22 : 0)} s={lerp(1.12 + u * 0.03, 0.92, cae)} ry={lerp(-60, 34, tw(t, a, pe - 0.2, 0, 1, E.io)) - tw(t, pe, pe + 2, 0, 60, E.io)} rx={-12} />
      </Escena>
      <Tira t={t} a={pe + 0.32} x={540} y={330} s={170} rot={-2} f={MOSTAZA} c={NOCHE}>CASI 4 KILOS</Tira>
    </Papel>
  );
};
const Tres: React.FC<{t: number}> = ({t}) => {
  const g = Q.graba, fin = Q.kodak - 0.75, k = tw(t, g + 0.35, fin, 0, 1, lin), z = tw(t, g, g + 0.5, 1.5, 1);
  const seg = Math.min(23, Math.floor(k * 23.99)), listo = t > fin;
  const F = 700;
  return (
    <Papel c={CREMA} rayos="rgba(15,74,74,.12)" cy={32} giro={t * 3}>
      <div style={{position: 'absolute', left: 540 - F / 2 - 34, top: 236, width: F + 68, height: F + 68, transform: `rotate(${-2 + tiembla(t, 'f', 0.3)}deg) scale(${1 + (listo ? Math.exp(-(t - fin) * 9) * 0.06 : 0)})`, background: NOCHE, clipPath: corte('foto', 0.8), filter: SOMBRA}}>
        <div style={{position: 'absolute', left: 34, top: 34, width: F, height: F, background: '#0b1514', overflow: 'hidden'}}>
          <Img src={img('planta.png')} style={{width: F, height: F, imageRendering: 'pixelated', clipPath: `inset(0 0 ${100 - Math.floor(k * 100)}% 0)`, filter: 'contrast(1.25) brightness(1.1)'}} />
          {!listo && <div style={{position: 'absolute', left: 0, right: 0, top: `${Math.floor(k * 100)}%`, height: 9, background: '#FFE9A8', boxShadow: '0 0 30px 9px rgba(255,190,70,.75)'}} />}
        </div>
      </div>
      <div style={{position: 'absolute', left: 80, top: 1075, width: 920, transform: `scale(${z}) rotate(${3 + tiembla(t, 'k', 0.25)}deg)`, filter: SOMBRA}}>
        <Img src={img('cassette.png')} style={{width: 920, display: 'block'}} />
        <svg viewBox="0 0 879 567" style={{position: 'absolute', inset: 0}}>
          {[266, 618].map((x) => <g key={x} transform={`translate(${x} 262) rotate(${-pose(t) * 170})`}><circle r={52} fill={CREMA} /><circle r={40} fill={CUERO} />{[0, 60, 120, 180, 240, 300].map((r) => <rect key={r} x={-8} y={-44} width={16} height={22} fill={CREMA} transform={`rotate(${r})`} />)}</g>)}
          <text x={110} y={128} fontFamily={MAQ} fontWeight={700} fontSize={56} fill={CUERO}>FOTO Nº 1</text>
        </svg>
      </div>
      <div style={{position: 'absolute', left: 660, top: 820, transform: `rotate(5deg) scale(${tw(t, g + 0.3, g + 0.55, 0, 1, E.back) * (1 + (listo ? Math.exp(-(t - fin) * 8) * 0.18 : 0))})`, filter: SOMBRA}}>
        <div style={{background: TOMATE, clipPath: corte('seg', 1.4), padding: '10px 36px 18px', fontFamily: TIT, fontSize: 178, lineHeight: 1.1, color: CREMA, minWidth: 300, textAlign: 'center'}}>{seg}<span style={{fontSize: 84}}> s</span></div>
      </div>
    </Papel>
  );
};
/** Pared de rollos. Llegan de a uno y tapan todo. */
const PARED = Array.from({length: 35}, (_, i) => ({c: i % 5, f: Math.floor(i / 5), i})).sort((a, b) => random('o' + a.i) - random('o' + b.i)).map((q, n) => ({...q, n}));
const Pared: React.FC<{t: number; a: number; cae?: number; paso?: number}> = ({t, a, cae, paso = 0.034}) => (
  <>{PARED.map(({c, f, i, n}) => {
    const k = tw(t, a + n * paso, a + n * paso + 0.16, 0, 1, E.out);
    if (k <= 0) return null;
    const v = cae !== undefined ? Math.max(0, t - cae - (6 - f) * 0.05 - random('q' + i) * 0.18) : 0;
    return <div key={i} style={{position: 'absolute', left: 540 + (c - 2) * 226, top: 40 + f * 300, transform: `translate(${v * rnd('vx' + i) * 340}px, ${v * v * 2700}px) scale(${lerp(1.7, 1, k)}) rotate(${rnd('r' + i) * 7 + v * rnd('w' + i) * 260}deg)`, opacity: Math.min(1, k * 3)}}><Img src={img('rollo.png')} style={{position: 'absolute', width: 236, left: -118, top: -60, filter: 'drop-shadow(8px 14px 7px rgba(20,4,0,.5))'}} /></div>;
  })}</>
);
const Cuatro: React.FC<{t: number}> = ({t}) => {
  const a = Q.kodak, r = Q.rollos;
  return (
    <Papel c={TOMATE} rayos="rgba(240,177,43,.24)" cy={48} giro={t * 4}>
      <Escena><Camara x={540} y={940} s={lerp(0.7, 1.02, tw(t, a, a + 0.5)) + (t - a) * 0.02} ry={lerp(20, -38, tw(t, a, r + 0.4, 0, 1, E.io))} rx={-12} /></Escena>
      <Tira t={t} a={a + 0.2} x={540} y={340} s={112} rot={-2} f={CREMA} c={NOCHE}>LA ARMÓ UN INGENIERO</Tira>
      <Tira t={t} a={a + 1.0} x={540} y={1430} s={210} rot={2} f={NOCHE} c={MOSTAZA}>DE KODAK</Tira>
      <Pared t={t} a={r - 0.12} />
      {t > r + 0.5 && <Tira t={t} a={r + 0.6} x={540} y={860} s={176} rot={-4} f={CREMA} c={TOMATE}>¡LOS ROLLOS!</Tira>}
    </Papel>
  );
};
const Cinco: React.FC<{t: number}> = ({t}) => {
  const a = Q.reunion, no = Q.no, ent = tw(t, a, a + 0.5, 0, 1, E.out);
  const JX = -40, JY = 872, JS = 0.72;                                        // el grupo de directivos (1676 px de ancho)
  const cab = [{x: 322, y: 262, w: 400, s: 0}, {x: 765, y: 300, w: 330, s: 0.13}, {x: 1372, y: 300, w: 290, s: 0.24}];
  const niega = (s: number) => { const u = t - no - s; return u > 0 && u < 1.5 ? Math.sin(u * 13) * 17 * Math.min(1, u * 6) * Math.min(1, (1.5 - u) * 3) : 0; };
  return (
    <Papel c={MOSTAZA} rayos="rgba(90,23,16,.13)" cy={46} giro={-t * 3}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${lerp(-300, 0, ent)}px, 0) scale(${1.04 + (t - a) * 0.014})`, transformOrigin: '45% 55%'}}>
        <div style={{position: 'absolute', left: JX, top: JY - 40, width: 1676 * JS, filter: SOMBRA}}><Img src={img('jefes.png')} style={{width: '100%', display: 'block'}} /></div>
        {cab.slice().reverse().map((c) => <div key={c.x} style={{position: 'absolute', left: JX + c.x * JS, top: JY - 40 + (c.y ) * JS}}>
          <div style={{position: 'absolute', left: -c.w * JS / 2, top: -c.w * JS * 1.62, width: c.w * JS, transformOrigin: '50% 96%', transform: `scaleX(${1 - Math.abs(niega(c.s)) * 0.012}) rotate(${niega(c.s) * 0.55 + tiembla(t, 'j' + c.x, 0.8)}deg) translateX(${niega(c.s) * 1.2}px)`, filter: SOMBRA}}><Img src={img('rollo.png')} style={{width: '100%', display: 'block'}} /></div></div>)}
      </div>
      {/* mesa de papel */}
      <div style={{position: 'absolute', left: -40, right: -40, top: 1410, height: 700, background: `linear-gradient(180deg, ${CUERO}, #3a0d08)`, clipPath: 'polygon(0 4%, 22% 1.5%, 48% 3%, 77% 0, 100% 3.4%, 100% 100%, 0 100%)'}}><div style={{position: 'absolute', inset: 0, backgroundImage: `url(${staticFile('estudio/luz/papel.jpg')})`, backgroundSize: '1200px', mixBlendMode: 'multiply', opacity: 0.6}} /></div>
      <Escena><Camara x={640} y={1390} s={lerp(1.3, 0.7, tw(t, a, a + 0.55, 0, 1, E.io))} ry={-28 + (t - a) * 4} rx={-14} luzRoja={Math.floor(t * 3) % 2} /></Escena>
      {t > no + 0.35 && <div style={{position: 'absolute', left: 540, top: 420, transform: `translate(-50%,-50%) rotate(-7deg) scale(${tw(t, no + 0.35, no + 0.52, 2.1, 1, E.in)})`, opacity: tw(t, no + 0.35, no + 0.45), fontFamily: TIT, fontSize: 178, lineHeight: 1.05, textAlign: 'center', color: TOMATE, border: `16px solid ${TOMATE}`, padding: '6px 40px 18px', whiteSpace: 'nowrap', background: 'rgba(246,234,208,.92)', filter: SOMBRA}}>SIN MERCADO</div>}
    </Papel>
  );
};
const Seis: React.FC<{t: number}> = ({t}) => {
  const a = Q.vuelve, p = Q.portazo, d = Q.dosmildoce, q = Q.quiebra, id = Q.idea, ci = Q.cierre;
  const cae = tw(t, a + 0.15, a + 0.6, 0, 1, E.in);
  const abre = t < p ? tw(t, p - 0.2, p, 1, 0, E.in) : tw(t, id + 0.15, id + 1.0, 0, 0.42, E.io) + tw(t, ci, ci + 0.7, 0, 0.3, E.io);
  const v = Math.max(0, t - p), sac = v > 0 ? Math.exp(-v * 8) * Math.sin(v * 46) : 0;
  const n = t < d + 0.35 ? 1975 : Math.min(2012, 1975 + Math.floor(tw(t, d + 0.35, d + 1.15, 0, 37.99, lin)));
  const osc = tw(t, p, p + 0.2), luz = tw(t, id + 0.3, id + 1.2) * (0.85 + 0.15 * Math.sin(t * 3));
  const zm = lerp(1.05, 1.5, tw(t, p - 0.1, p + 0.35, 0, 1, E.io)) - 0.45 * tw(t, d + 0.95, d + 1.4, 0, 1, E.io);
  return (
    <Papel c={osc > 0 ? NOCHE : TEAL} rayos={osc ? 'rgba(246,234,208,.05)' : 'rgba(246,234,208,.09)'} cy={40} giro={t * 3}>
      {t > d + 0.9 && t < id + 0.4 && <Pared t={t} a={d + 0.3} paso={0.012} cae={q} />}
      <Escena tr={`translateY(${lerp(0, -330, (zm - 1.05) / 0.45)}px) scale(${zm}) translate(${sac * 10}px, ${sac * 16}px)`}>
        <Mueble t={t} abre={Math.max(0, abre)} rotulo={t > id + 0.1 ? 'IDEAS' : String(n)} luz={luz} />
        {t < p && <Camara x={540} y={lerp(620, 1290, cae)} s={lerp(0.92, 0.62, cae)} ry={-24 + cae * 90} rx={-13 - cae * 30} />}
      </Escena>
      {luz > 0 && <div style={{position: 'absolute', left: 90, top: 330, width: 900, height: 900, background: `radial-gradient(50% 56% at 50% 100%, rgba(255,214,120,${0.75 * luz}), rgba(140,96,255,${0.42 * luz}) 45%, transparent 75%)`, mixBlendMode: 'screen'}} />}
      <Tira t={t} a={q} x={540} y={420} s={170} rot={-3} f={TOMATE} c={CREMA} sale={id - 0.1}>EN QUIEBRA</Tira>
      {t > id && t < ci + 0.1 && <><Tira t={t} a={id + 0.05} x={470} y={330} s={128} rot={-2} f={CREMA} c={NOCHE} sale={ci - 0.1}>¿QUÉ IDEA TENÉS</Tira><Tira t={t} a={id + 0.55} x={580} y={495} s={150} rot={1.5} f={MOSTAZA} c={NOCHE} sale={ci - 0.05}>GUARDADA?</Tira></>}
      {t >= ci && <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: tw(t, ci + 0.15, ci + 0.5), color: CREMA, fontFamily: SANS}}>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26}}><svg viewBox="0 0 48 48" width={122} height={122} style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#B79CFF" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, ci + 0.15, ci + 0.7, 0, 1, E.io)} /><path d={ISO_B} stroke="#8E66F5" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, ci + 0.3, ci + 0.85, 0, 1, E.io)} /></g></svg><span style={{fontWeight: 700, fontSize: 118, letterSpacing: -4}}>Ítera</span></div>
        <div style={{fontWeight: 700, fontSize: 56, marginTop: 16, letterSpacing: -1.2}}>Abrimos el cajón con vos</div>
      </div>}
    </Papel>
  );
};

export const Cajon: React.FC = () => {
  const t = useCurrentFrame() / 24;
  return (
    <AbsoluteFill style={{background: NOCHE}}>
      {t < Q.anio + 0.3 && <Uno t={t} />}
      {t < Q.graba + 0.3 && <Entra t={t} a={Q.anio}><Dos t={t} /></Entra>}
      {t < Q.kodak + 0.3 && <Entra t={t} a={Q.graba} lado={-1}><Tres t={t} /></Entra>}
      {t < Q.reunion + 0.3 && <Entra t={t} a={Q.kodak}><Cuatro t={t} /></Entra>}
      {t < Q.vuelve + 0.3 && <Entra t={t} a={Q.reunion} lado={-1}><Cinco t={t} /></Entra>}
      <Entra t={t} a={Q.vuelve}><Seis t={t} /></Entra>
      {t < Q.cierre && <div style={{position: 'absolute', left: 60, top: 150, fontFamily: MAQ, fontWeight: 700, fontSize: 26, padding: '6px 14px', background: 'rgba(20,32,31,.82)', color: CREMA}}>recreación en collage</div>}
      <AbsoluteFill style={{background: 'radial-gradient(100% 75% at 50% 45%, rgba(0,0,0,0) 60%, rgba(20,6,0,.38) 100%)'}} />
      <Grano opacidad={0.07} />
      <Audio src={staticFile('estudio/cajon/sonido.wav')} />
    </AbsoluteFill>
  );
};
