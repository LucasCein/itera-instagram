// «El primer ticket» (4/1) — La primera vez. Diorama de fotos recortadas en capas, a 12 cuadros por segundo: el local cambia
// alrededor del ticket de la primera venta. Concepto y fotos: CONCEPTO.md y scripts/estudio/ticket_recortes.py.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, SERIF, tw} from '../lib';
import {matrizEsquinas} from '../lib/esquinas';
import Q from './tiempos.json';

loadFont({family: 'Termica', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});
loadFont({family: 'Caveat', url: staticFile('fonts/caveat.woff2'), weight: '700'});
loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});
export const TICKET_DUR = Math.round(Q.dur * 24);
const D = 'estudio/ticket';
const TERMICA = '"Termica", monospace';
const a12 = (t: number) => Math.floor(t * 12 + 0.001) / 12;
const tiembla = (t: number, s: string, amp: number) => (random(`${s}${Math.floor(t * 6)}`) - 0.5) * 2 * amp;
const sombra = (h: number, o = 0.5) => `drop-shadow(0 ${h * 0.12}px ${h * 0.12}px rgba(30,14,6,${o * 0.9})) drop-shadow(${h * 0.35}px ${h}px ${h}px rgba(30,14,6,${o}))`;
const Foto: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => <Img src={staticFile(`${D}/${src}`)} style={style} />;

/** Papel térmico con borde dentado. `renglones` se imprimen de a uno; `borra` los hace desaparecer letra por letra; `vejez` lo pone amarillo. */
type Renglon = {t: string; r?: string; size?: number; centro?: boolean; tinta?: string};
const dientes = (w: number, h: number, n = 34) => {
  const p = [`0px 0px`];
  for (let i = 0; i <= n; i++) p.push(`${(i / n) * w}px ${i % 2 ? 0 : 9}px`);
  for (let i = n; i >= 0; i--) p.push(`${(i / n) * w}px ${h - (i % 2 ? 0 : 11)}px`);
  return `polygon(${p.slice(1).join(',')})`;
};
const Letras: React.FC<{texto: string; borra: number; seed: string}> = ({texto, borra, seed}) => (
  <span style={{whiteSpace: 'pre'}}>{texto.split('').map((c, i) => {
    const k = Math.max(0, Math.min(1, (borra * 1.7 - random(seed + i) * 0.7) / 0.9));
    return <span key={i} style={{opacity: (1 - k) * (0.84 + 0.16 * random(seed + 'd' + i))}}>{c}</span>;
  })}</span>
);
const PapelTermico: React.FC<{w: number; h: number; renglones: Renglon[]; size: number; borra?: number; vejez?: number; top?: number; children?: React.ReactNode}> = ({w, h, renglones, size, borra = 0, vejez = 0, top = 64, children}) => (
  <div style={{position: 'relative', width: w, height: h, clipPath: dientes(w, h), background: `rgb(${252 - 10 * vejez},${250 - 24 * vejez},${245 - 66 * vejez})`, overflow: 'hidden'}}>
    <Foto src="pa2.jpg" style={{position: 'absolute', left: 0, top: 0, width: w, height: Math.max(h, w * 1.42), objectFit: 'cover', mixBlendMode: 'multiply', filter: 'contrast(1.9) brightness(.97)'}} />
    {vejez > 0 && <div style={{position: 'absolute', inset: 0, opacity: vejez, background: 'radial-gradient(120% 90% at 50% 45%, rgba(190,140,70,0) 45%, rgba(150,95,35,.42) 100%)'}} />}
    <div style={{position: 'absolute', left: w * 0.075, right: w * 0.075, top, fontFamily: TERMICA, fontWeight: 700, fontSize: size, lineHeight: 1.42, letterSpacing: -size * 0.03, color: '#2A2733'}}>
      {renglones.map((r, i) => (
        <div key={i} style={{display: 'flex', justifyContent: r.centro ? 'center' : 'space-between', fontSize: r.size, color: r.tinta}}>
          <Letras texto={r.t} borra={borra} seed={`t${i}`} />{r.r !== undefined && <Letras texto={r.r} borra={borra} seed={`r${i}`} />}
        </div>
      ))}
    </div>
    {children}
  </div>
);
const RAYA = '- - - - - - - - - - - - - - - - -';
const PRIMERO: Renglon[] = [
  {t: 'LIBRERÍA', size: 104, centro: true}, {t: 'útiles · fotocopias · regalos', size: 37, centro: true}, {t: RAYA, size: 40},
  {t: 'Lun 08/03/2004', r: '16:50'}, {t: 'Ticket', r: '0001'}, {t: RAYA, size: 40},
  {t: '1 BIROME AZUL', r: '0,60', size: 68}, {t: RAYA, size: 40}, {t: 'TOTAL', r: '0,60', size: 84}, {t: 'Efectivo', r: '1,00'}, {t: 'Su vuelto', r: '0,40'}, {t: ' ', size: 30},
  {t: '¡GRACIAS POR', size: 60, centro: true}, {t: 'SU COMPRA!', size: 60, centro: true}];
const TW = 860;
const TH = 1230;
const Primero: React.FC<{borra?: number; vejez?: number; circulo?: number; memoria?: number}> = ({borra = 0, vejez = 0, circulo = 0, memoria = 0}) => (
  <PapelTermico w={TW} h={TH} renglones={PRIMERO} size={52} borra={borra} vejez={vejez} top={66}>
    <svg width={TW} height={TH} style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: 0.93 - 0.55 * vejez}}>
      <path d={CIRCULO} fill="none" stroke="#1F49C9" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1.1" strokeDashoffset={1 - circulo} />
    </svg>
    {/* lo que decía, de memoria y a mano */}
    {memoria > 0 && <div style={{position: 'absolute', left: 62, top: 508, fontFamily: '"Caveat", cursive', fontWeight: 700, fontSize: 106, lineHeight: 1.2, whiteSpace: 'nowrap', color: '#1F49C9', transform: 'rotate(-2deg)', transformOrigin: '0 50%', padding: '0 20px 0 6px', clipPath: `inset(-10% ${(1 - memoria) * 100}% -10% 0)`}}>1 birome azul</div>}
  </PapelTermico>
);
// óvalo a mano alrededor del renglón; la punta de la birome lo sigue
const OV = {x: 306, y: 574, a: 292, b: 66};
const ovalo = (k: number) => {
  const g = -0.5 - k * Math.PI * 2.12;
  const q = 1 + 0.05 * Math.sin(k * 5) + 0.05 * k;
  return [OV.x + Math.cos(g) * OV.a * q, OV.y + Math.sin(g) * OV.b * q - Math.cos(g) * 7] as const;
};
const CIRCULO = Array.from({length: 61}, (_, i) => ovalo(i / 60)).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Rótulo impreso: aparece como un ticket que sale de la impresora, a saltos. */
const Tira: React.FC<{t: number; a: number; b?: number; renglones: [number, Renglon][]; x: number; y: number; w: number; size: number; paso?: number; rot?: number; cae?: boolean}> = ({t, a, b = 99, renglones, x, y, w, size, paso = 0.2, rot = 0, cae}) => {
  if (t < a || t >= b + 0.5) return null;
  const visibles = renglones.filter(([q]) => t >= q).map(([, r]) => r);
  const alto = renglones.reduce((h, [q, r]) => h + (r.size ?? size) * 1.42 * Math.min(1, Math.ceil(Math.max(0, (t - q + paso) / paso) * 4) / 4), 0) + size * 1.15;
  const s = tw(t, b, b + 0.42, 0, 1, E.in);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: cae ? `translateY(${s * 1500}px) rotate(${rot + s * 24}deg)` : `translateY(${s * 900}px) rotate(${rot + s * 5}deg)`, transformOrigin: '20% 100%', filter: sombra(22, 0.45)}}>
      <PapelTermico w={w} h={alto} renglones={visibles} size={size} top={size * 0.5} />
    </div>
  );
};

// ---------------------------------------------------------------- escenas
const Vidrio: React.FC<{k: number}> = ({k}) => (
  <AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: -700 + k * 900, top: -300, width: 330, height: 2700, transform: 'rotate(24deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,250,240,.26) 30%, rgba(255,250,240,.2) 70%, rgba(255,255,255,0))'}} />
    <div style={{position: 'absolute', left: -240 + k * 900, top: -300, width: 90, height: 2700, transform: 'rotate(24deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,250,240,.2), rgba(255,255,255,0))'}} />
  </AbsoluteFill>
);

const Venta: React.FC<{t: number; u: number}> = ({t, u}) => {
  const k = tw(u, Q.birome, Q.birome + 1.15, 0, 1, E.io);
  const [px, py] = ovalo(k);
  const z = tw(t, 0, 4.7, 1.17, 1.04, E.io);
  const sale = tw(u, Q.birome + 1.45, Q.birome + 2.0, 0, 1, E.in);
  const S = 1.08;
  const X0 = 540 - (TW * S) / 2;
  const Y0 = 330;
  return (
    <AbsoluteFill style={{background: '#3B2314', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${z}) rotate(${tw(t, 0, 4.7, -3.4, -1.6, E.io)}deg)`, transformOrigin: '42% 52%'}}>
        <Foto src="m8.jpg" style={{position: 'absolute', left: -700, top: -140, width: 2700, height: 2200, objectFit: 'cover', filter: 'brightness(.72) saturate(1.2) sepia(.25)'}} />
        <div style={{position: 'absolute', left: X0, top: Y0, transform: `scale(${S})`, transformOrigin: '0 0', filter: sombra(16, 0.6)}}><Primero circulo={k} /></div>
        <div style={{position: 'absolute', left: X0 + px * S - 26, top: Y0 + py * S - 588, transform: `translate(${sale * 900}px, ${sale * 420}px) rotate(${tiembla(u, 'mano', 0.5)}deg)`, filter: sombra(34, 0.42)}}>
          <Foto src="mano.png" style={{width: 1150, display: 'block'}} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(115deg, rgba(255,214,150,.28) 0%, rgba(255,214,150,0) 45%), radial-gradient(90% 70% at 45% 45%, rgba(20,8,2,0) 55%, rgba(20,8,2,.55) 100%)'}} />
      <Tira t={u} a={-1} b={90} renglones={[[-1, {t: 'Todo lo que vendiste'}], [-0.6, {t: 'el primer día.'}]]} x={96} y={1400} w={870} size={66} rot={-2} />
    </AbsoluteFill>
  );
};

const Hora: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = t - Q.reloj;
  const entra = t - Q.entra;
  const seg = Math.floor(l * 1.6) * 6 + 168 + (l * 1.6 % 1 < 0.09 ? 2 : 0);
  const aguja = (g: number, L: number, c: number, w: number, color = '#1C1D1B') => <rect x={-w / 2} y={-L} width={w} height={L + c} rx={w * 0.2} fill={color} transform={`translate(546 555) rotate(${g})`} />;
  // el cartelito va a darse vuelta, y vuelve cuando entra alguien
  const giro = tw(t, Q.cierra, Q.cierra + 0.7, 0, 78, E.io) - tw(t, Q.entra + 0.02, Q.entra + 0.4, 0, 78, E.out);
  const vaiven = entra > 0 ? Math.exp(-entra * 2.6) * Math.sin(entra * 11) * 9 : tiembla(u, 'cart', 0.3);
  const luz = tw(t, Q.entra, Q.entra + 0.5, 0, 1, E.out);
  const z = 1.1 - 0.05 * l / 3.8;
  const puerta = `polygon(${108 - 46 * luz}% 0%, 130% 0%, 130% 100%, ${108 - 118 * luz}% 100%)`;
  return (
    <AbsoluteFill style={{background: '#6F7D74', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 40%'}}>
        <Foto src="lisa.jpg" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.25) brightness(1.12)'}} />
        <AbsoluteFill style={{background: '#8DA596', mixBlendMode: 'multiply'}} />
        <AbsoluteFill style={{background: 'linear-gradient(200deg, rgba(18,22,30,0) 0%, rgba(18,22,30,.62) 80%)', opacity: 1 - luz * 0.75}} />
        <div style={{position: 'absolute', left: 200, top: 190, width: 680, height: 694, filter: `${sombra(44, 0.5)} brightness(${0.9 + 0.12 * luz})`}}>
          <Foto src="reloj.png" style={{width: '100%', height: '100%'}} />
          <svg viewBox="0 0 1101 1122" style={{position: 'absolute', inset: 0, filter: 'drop-shadow(6px 14px 6px rgba(20,14,8,.35))'}}>
            {aguja(145, 235, 40, 25)}{aguja(300, 372, 48, 18)}{aguja(seg, 400, 90, 6, '#C4281C')}
            <circle cx={546} cy={555} r={24} fill="#1C1D1B" />
          </svg>
        </div>
        {/* luz de la puerta que se abre */}
        <div style={{position: 'absolute', inset: 0, mixBlendMode: 'soft-light', opacity: luz, filter: 'blur(16px)'}}><div style={{position: 'absolute', inset: -60, clipPath: puerta, background: 'linear-gradient(200deg, rgba(255,206,128,.9), rgba(255,190,110,.5))'}} /></div>
        <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: luz * 0.24, filter: 'blur(16px)'}}><div style={{position: 'absolute', inset: -60, clipPath: puerta, background: '#FFC46E'}} /></div>
        <div style={{position: 'absolute', left: 540, top: 872, transform: `rotate(${vaiven}deg)`, transformOrigin: '0 0'}}>
          <svg width={700} height={260} style={{position: 'absolute', left: -350, top: 0, overflow: 'visible'}}><path d="M350 0 L110 212 M350 0 L590 212" stroke="#4B3423" strokeWidth={9} fill="none" /><circle cx={350} cy={2} r={14} fill="#2A2320" /></svg>
          <div style={{position: 'absolute', left: -340, top: 200, width: 680, height: 300, transform: `perspective(1700px) rotateY(${giro}deg)`, filter: sombra(40, 0.5)}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 26, overflow: 'hidden', boxShadow: 'inset 0 0 0 3px rgba(255,220,170,.25), inset 0 -10px 24px rgba(20,8,0,.5)'}}>
              <Foto src="m2.jpg" style={{position: 'absolute', left: -200, top: -300, width: 1200, transform: 'rotate(90deg)', filter: 'brightness(1.15)'}} />
              <div style={{position: 'absolute', inset: 22, border: '5px solid rgba(255,240,214,.85)', borderRadius: 14}} />
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 138, letterSpacing: -5, color: '#FFF3DC', textShadow: '0 3px 3px rgba(20,8,0,.55)'}}>ABIERTO</div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <Tira t={u} a={Q.reloj + 0.35} b={90} renglones={[[Q.reloj + 0.35, {t: 'Ya ibas a cerrar.'}], [Q.entra + 0.02, {t: 'Y entró alguien.'}]]} x={110} y={1475} w={760} size={66} rot={1.5} />
    </AbsoluteFill>
  );
};

const PINTURAS = ['#7FA9B8', '#E0744A'];
const N = (n: number) => n.toLocaleString('es-AR');
const Etiqueta: React.FC<{t: number; x: number; y: number; base: number; seed: string; rot: number}> = ({t, x, y, base, seed, rot}) => {
  const l = Math.max(0, t - Q.precios);
  const paso = Math.floor(l * 12);
  const v = l <= 0 ? base : base * Math.pow(1.36, paso) * (0.92 + 0.16 * random(seed + paso));
  const txt = v < 10 ? v.toFixed(2).replace('.', ',') : N(Math.round(v / (v > 1000 ? 50 : 1)) * (v > 1000 ? 50 : 1));
  const s = l > 0 ? 1 + Math.min(0.3, l * 0.2) + (paso % 2 ? 0.05 : 0) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) rotate(${rot + (l > 0 ? (paso % 2 ? 4 : -4) : 0)}deg) scale(${s})`, transformOrigin: '50% 0', filter: sombra(12, 0.5)}}>
      <div style={{background: l > 0 && paso % 3 === 0 ? '#FFD23F' : '#FFF6DF', padding: '12px 24px 14px', borderRadius: 10, fontFamily: SANS, fontWeight: 800, fontSize: 56, letterSpacing: -2, color: '#C4281C', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>
        <div style={{width: 13, height: 13, borderRadius: 9, background: '#6A5038', margin: '0 auto 2px'}} />$ {txt}
      </div>
    </div>
  );
};

const Local: React.FC<{t: number; u: number}> = ({t, u}) => {
  const vac = tw(t, Q.vacio, Q.vacio + 0.55, 0, 1, E.in);
  const p = tw(u, Q.pintura, Q.pintura + 0.85, 0, 1, E.io);
  const vejez = tw(t, Q.cartel, Q.vacio + 1.5, 0.05, 1, E.io);
  const acerca = tw(t, Q.vacio + 0.35, Q.cerca, 0, 1, E.io);
  const z = tw(t, Q.local, Q.vacio, 1, 1.05, E.io) + 1.25 * acerca;
  const px = 14 * Math.sin((t - Q.local) * 0.8) * (1 - acerca);              // la cámara se hamaca apenas: cada capa se mueve distinto
  const golpe = [Q.cartel, Q.mostrador, Q.caja2, Q.caja3].reduce((m, q) => m + (u >= q + 0.16 && u < q + 0.32 ? 9 : 0), 0);
  const caeDe = (a: number, dy: number) => (1 - tw(u, a, a + 0.25, 0, 1, E.out)) * dy;
  const seVa = (a: number, d = 0.25) => tw(u, a, a + d, 0, 1, E.in);
  const cartel = u < Q.cartel + 0.12 ? 0 : 1;
  const most = u < Q.mostrador + 0.12 ? 0 : 1;
  const caja = u < Q.caja2 ? 0 : u < Q.caja3 ? 1 : 2;
  const MARCO = {x: 345, y: 830, w: 470};
  return (
    <AbsoluteFill style={{background: '#33241A', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateY(${golpe}px) scale(${z})`, transformOrigin: `${MARCO.x}px ${MARCO.y}px`}}>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${(acerca * 195) / z}px, ${(acerca * 20) / z}px)`}}>
          {/* pared: la vieja descascarada y, encima, la pintura nueva a rodillo */}
          <div style={{position: 'absolute', inset: -60, transform: `translateX(${px * 0.3}px)`}}>
            <Foto src="pared1.jpg" style={{position: 'absolute', left: -820, top: 0, width: 3060, height: 2040, filter: 'saturate(.8) brightness(.95)'}} />
            {p > 0 && Array.from({length: 5}, (_, i) => {
              const k = Math.max(0, Math.min(1, p * 5.4 - i));
              if (k <= 0) return null;
              const h = 2100 * k;
              const borde = Array.from({length: 25}, (_, j) => `${(j / 24) * 100}% ${j % 24 === 0 ? 97 : 97 + random(`b${i}${j}`) * 3}%`).reverse().join(',');
              return (
                <div key={i} style={{position: 'absolute', left: i * 238 - 12, top: i % 2 ? undefined : -20, bottom: i % 2 ? -20 : undefined, width: 268, height: h, overflow: 'hidden', clipPath: `polygon(0% 0%, 100% 0%, ${borde})`, transform: i % 2 ? 'scaleY(-1)' : undefined}}>
                  <Foto src="lisa.jpg" style={{position: 'absolute', left: -i * 238, top: 0, width: 1220, height: 2100, objectFit: 'cover', filter: 'contrast(1.7) brightness(1.25)'}} />
                  <div style={{position: 'absolute', inset: 0, background: PINTURAS[1], mixBlendMode: 'multiply'}} />
                  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(60,14,0,.16), rgba(255,230,200,.1) 12%, rgba(255,230,200,0) 80%, rgba(60,14,0,.14))'}} />
                </div>
              );
            })}
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(75% 55% at 38% 42%, rgba(255,226,170,.34) 0%, rgba(255,226,170,0) 60%), linear-gradient(to bottom, rgba(24,10,4,.5) 0%, rgba(24,10,4,.08) 24%, rgba(24,10,4,.05) 60%, rgba(24,10,4,.55) 80%)'}} />
          </div>
          {/* estante con mercadería y precios */}
          <div style={{position: 'absolute', left: 640 + px * 0.7 + vac * 900, top: 660, transform: 'scale(.84)', transformOrigin: '0 0'}}>
            <div style={{position: 'absolute', left: 40, top: -238, filter: sombra(16, 0.5)}}><Foto src="lapices.png" style={{width: 205}} /></div>
            <div style={{position: 'absolute', left: 214, top: -166, filter: sombra(16, 0.5)}}><Foto src="cuadernos.png" style={{width: 290}} /></div>
            <div style={{position: 'absolute', left: 0, top: 0, width: 520, height: 46, overflow: 'hidden', filter: sombra(24, 0.55)}}>
              <Foto src="m1.jpg" style={{position: 'absolute', left: -300, top: -520, width: 1100, transform: 'rotate(90deg)', filter: 'brightness(1.7) saturate(.9)'}} />
              <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 4px 0 rgba(255,220,170,.35), inset 0 -8px 10px rgba(0,0,0,.4)'}} />
            </div>
            <Etiqueta t={t} x={110} y={34} base={0.6} seed="e1" rot={-3} />
            <Etiqueta t={t} x={345} y={34} base={2.5} seed="e2" rot={2} />
          </div>
          {/* cartel */}
          <div style={{position: 'absolute', left: 60 + px * 0.6, top: 170, transform: `translateY(${-vac * 700}px)`}}>
            {cartel === 0 ? (
              <div style={{position: 'relative', width: 960, height: 250, transform: `translateY(${seVa(Q.cartel, 0.14) * 420}px) rotate(${-1.2 + seVa(Q.cartel, 0.14) * 16}deg)`, transformOrigin: '96% 0', filter: sombra(26, 0.55)}}>
                <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 6}}>
                  <Foto src="m3.jpg" style={{position: 'absolute', left: 0, top: -210, width: 1000, filter: 'saturate(.75) brightness(.8)'}} />
                  <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 40px rgba(0,20,8,.7)'}} />
                </div>
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Permanent Marker", cursive', fontSize: 176, color: '#FFF4D8', textShadow: '0 4px 3px rgba(0,30,10,.5)'}}>Librería</div>
              </div>
            ) : (
              <div style={{position: 'relative', width: 960, height: 250, transform: `translateY(${caeDe(Q.cartel + 0.12, -460)}px)`}}>
                <div style={{position: 'absolute', left: 40, top: 0, fontFamily: SANS, fontWeight: 800, fontSize: 228, lineHeight: '250px', letterSpacing: -14, color: '#FFF7E8',
                  textShadow: '0 2px 0 #E4D6BE, 0 4px 0 #D8C8AC, 0 6px 0 #CBB998, 0 8px 0 #BDA985, 10px 30px 24px rgba(40,14,4,.55)'}}>librería</div>
              </div>
            )}
          </div>
          {/* el ticket, siempre en el mismo lugar */}
          <div style={{position: 'absolute', left: MARCO.x - MARCO.w / 2 + px * 0.5, top: MARCO.y - (MARCO.w * 1180) / 900 / 2, width: MARCO.w, height: (MARCO.w * 1180) / 900, filter: sombra(26, 0.6)}}>
            <Foto src="marco.jpg" style={{position: 'absolute', width: '100%', height: '100%', borderRadius: 3}} />
            <div style={{position: 'absolute', left: '6.5%', right: '6.5%', top: '5.5%', bottom: '5%', background: `rgba(250,${246 - 8 * vejez},${236 - 26 * vejez},.94)`, boxShadow: 'inset 5px 7px 14px rgba(30,16,6,.45)'}} />
            <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) rotate(-1.5deg) scale(${(MARCO.w * 0.72) / TW})`, filter: 'drop-shadow(0 12px 12px rgba(40,20,6,.42))'}}><Primero circulo={1} vejez={vejez} borra={0.3 * vejez} /></div>
          </div>
          {/* mostrador */}
          <div style={{position: 'absolute', left: -80, right: -80, top: 1440, height: 640, transform: `translate(${px * 1.2}px, ${vac * 760 + (most ? caeDe(Q.mostrador + 0.12, 640) : seVa(Q.mostrador, 0.14) * 640)}px)`}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 58, bottom: 0, overflow: 'hidden'}}>
              <Foto src={most ? 'm6.jpg' : 'm3.jpg'} style={{position: 'absolute', left: 0, top: most ? -300 : -60, width: 1300, filter: most ? 'brightness(.92) sepia(.25) saturate(1.3)' : 'saturate(.5) brightness(.62) hue-rotate(-20deg)'}} />
              <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(20,8,2,.72) 0%, rgba(20,8,2,.12) 14%, rgba(20,8,2,.5) 100%)'}} />
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 74, overflow: 'hidden', boxShadow: '0 14px 26px rgba(20,8,2,.55)'}}>
              <Foto src={most ? 'm8.jpg' : 'm1.jpg'} style={{position: 'absolute', left: -60, top: -620, width: 1400, height: 1400, objectFit: 'cover', transform: 'rotate(90deg)', filter: most ? 'brightness(1.5) saturate(.9)' : 'brightness(1.2)'}} />
              <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 5px 0 rgba(255,226,180,.45), inset 0 -10px 12px rgba(10,4,0,.5)'}} />
            </div>
          </div>
          {/* caja: tres veces */}
          <div style={{position: 'absolute', left: px * 1.2, top: 0, transform: `translateX(${vac * 900}px) translateY(${most ? caeDe(Q.mostrador + 0.12, 90) : seVa(Q.mostrador, 0.14) * 60}px)`}}>
            {caja === 0 && <div style={{position: 'absolute', left: 690, top: 1468 - 616, transform: `translateX(${seVa(Q.caja2 - 0.12, 0.12) * 700}px)`, filter: sombra(18, 0.6)}}>
              <Foto src="caja1.png" style={{width: 392, display: 'block'}} />
              <div style={{position: 'absolute', left: 128, top: 118, width: 268, transform: 'rotate(-8deg)', background: '#FFF3C2', padding: '14px 18px 16px', fontFamily: '"Permanent Marker", cursive', fontSize: 33, lineHeight: 1.08, color: '#2B3A8C', boxShadow: '0 10px 14px rgba(30,14,4,.45)'}}>el 4 se traba.<br />pegarle suave</div>
              <div style={{position: 'absolute', left: 220, top: 100, width: 96, height: 36, transform: 'rotate(-5deg)', background: 'rgba(240,224,180,.75)'}} />
            </div>}
            {caja === 1 && <div style={{position: 'absolute', left: 560, top: 1490 - 652, transform: `translateY(${caeDe(Q.caja2, -500)}px) translateX(${seVa(Q.caja3 - 0.12, 0.12) * 700}px)`, filter: sombra(18, 0.6)}}><Foto src="caja2.png" style={{width: 500, display: 'block'}} /></div>}
            {caja === 2 && <div style={{position: 'absolute', left: 520, top: 1480 - 432, transform: `translateY(${caeDe(Q.caja3, -500)}px)`, filter: sombra(20, 0.6)}}><Foto src="caja3.png" style={{width: 560, display: 'block'}} /></div>}
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(85% 70% at 45% 45%, rgba(20,8,2,0) 60%, rgba(20,8,2,.5) 100%)', opacity: 1 - acerca * 0.4}} />
      {/* la cuenta de los cambios, renglón por renglón */}
      <Tira t={u} a={Q.local + 0.2} b={Q.vacio} cae x={56} y={1236} w={600} size={52} paso={0.17} rot={-1.6} renglones={[
        [Q.local + 0.2, {t: 'DESPUÉS CAMBIASTE', size: 46}], [Q.cartel, {t: 'el cartel', r: 'x1'}], [Q.pintura + 0.1, {t: 'la pintura', r: 'x2'}], [Q.mostrador + 0.1, {t: 'el mostrador', r: 'x1'}],
        [Q.caja2 - 0.02, {t: 'la caja', r: u < Q.caja3 - 0.1 ? 'x2' : 'x3'}], [Q.precios + 0.05, {t: 'los precios', r: `x${Math.min(999, Math.round(4 * Math.pow(1.3, Math.max(0, Math.floor((u - Q.precios) * 12)))))}`, tinta: '#C4281C'}]]} />
      <Tira t={u} a={Q.vacio + 0.5} b={Q.cerca - 0.1} x={90} y={1430} w={880} size={66} rot={-1.5} renglones={[[Q.vacio + 0.5, {t: 'Lo único que'}], [Q.vacio + 0.85, {t: 'no tocó nadie.'}]]} />
    </AbsoluteFill>
  );
};

const Blanco: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = t - Q.cerca;
  const k = tw(t, Q.borra, Q.borra + 1.9, 0.3, 1.01, E.io);
  const f = t - Q.frase;
  const sube = f > 0 ? 250 : 0;
  return (
    <AbsoluteFill style={{background: '#EFE3CB', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.06 + 0.035 * E.io(Math.min(1, l / 7.5))}) rotate(-1.2deg)`, transformOrigin: '50% 45%'}}>
        <div style={{position: 'absolute', inset: -100, background: 'linear-gradient(160deg, #F4EAD6, #D9C7A6)'}} />
        <div style={{position: 'absolute', left: 540 - (TW * 1.12) / 2, top: 230 - sube, transform: 'scale(1.12)', transformOrigin: '0 0', filter: sombra(24, 0.4)}}><Primero circulo={1} vejez={1} borra={k} memoria={Math.ceil(tw(t, 21.25, 22.5, 0, 1, E.io) * 15) / 15} /></div>
      </AbsoluteFill>
      <Vidrio k={tw(t, Q.cerca, Q.dur, 0.2, 1.7, E.io)} />
      <AbsoluteFill style={{background: 'radial-gradient(90% 75% at 50% 45%, rgba(60,30,8,0) 55%, rgba(60,30,8,.5) 100%)'}} />
      {f > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', color: '#2A1B3D', transform: 'rotate(-1.2deg)'}}>
          {([['De la primera', SANS, 92, 0.1], ['te acordás vos.', SERIF, 132, 0.45], ['De las otras diez mil,', SANS, 78, 1.75], ['nosotros.', SERIF, 168, 2.75]] as const).map(([s, ff, z, a], i) => (
            <div key={i} style={{overflow: 'hidden', paddingBottom: 22, marginBottom: i === 1 ? 14 : -16}}>
              <div style={{transform: `translateY(${(1 - tw(t, Q.frase + a, Q.frase + a + 0.45, 0, 1, E.out)) * 118}%)`, fontFamily: ff, fontStyle: ff === SERIF ? 'italic' : 'normal', fontWeight: ff === SERIF ? 400 : 750, fontSize: z, lineHeight: 1.06, letterSpacing: ff === SERIF ? -1 : -3.5, color: ff === SERIF ? '#5A2FD0' : undefined}}>{s}</div>
            </div>
          ))}
          <div style={{marginTop: 135, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, opacity: tw(t, Q.frase + 3.5, Q.frase + 3.9)}}>
            <svg viewBox="0 0 48 48" width={92} height={92} style={{overflow: 'visible'}}>
              <g fill="none" strokeWidth={8} strokeLinejoin="round">
                {[ISO_A, ISO_B].map((d, i) => <path key={i} d={d} stroke={i ? '#382078' : '#663ADA'} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, Q.frase + 3.5 + i * 0.15, Q.frase + 4.2 + i * 0.15, 0, 1, E.io)} />)}
              </g>
            </svg>
            <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 84, letterSpacing: -3}}>Ítera</span>
          </div>
          <div style={{marginTop: 10, fontFamily: SANS, fontWeight: 650, fontSize: 43, letterSpacing: -1, opacity: tw(t, Q.frase + 3.9, Q.frase + 4.3)}}>Sistemas de ventas a medida. Escribinos.</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- el sistema: la misma venta, guardada
const UI_W = 1200, UI_H = 800, FILA = 100;
const VENTAS: [string, string, string, string][] = [
  ['23/12/2026', 'Mochila con ruedas', 'Carla', '48.900'], ['23/12/2026', '2 resmas A4', 'Estudio Paz', '17.800'], ['22/12/2026', 'Caja de 24 lápices', 'Una abuela', '21.500'], ['22/12/2026', 'Agenda 2027', 'Marcos', '15.200'],
  ['14/03/2022', 'Lista de 4.º grado', 'Mamá de Juana', '6.340'], ['02/03/2020', '40 fotocopias', 'El profe de Física', '320'], ['09/08/2017', 'Cartulina, 21:58', 'Un papá', '18'], ['05/03/2014', 'Compás', 'Ludmila, 3.º B', '45'],
  ['11/06/2010', 'Figuritas, 10 sobres', 'Los mellizos', '20'], ['04/03/2007', 'Cuaderno rayado', 'Rosa', '9,50'], ['09/03/2004', 'Goma de borrar', 'El mismo de ayer', '0,40'], ['08/03/2004', '1 birome azul', 'Un nene', '0,60']];
const Sistema: React.FC<{t: number; u: number}> = ({t, u}) => {
  const l = t - Q.sistema;
  const ini = Q.voz['../ticket2/k6'];
  const baja = tw(t, ini + 1.7, Q.primera, 0, 1, E.io);
  const y = baja * (VENTAS.length * FILA - 560);
  const col = [ini + 2.62, ini + 3.55, ini + 4.05];
  const circ = Math.ceil(tw(t, Q.primera, Q.primera + 0.5, 0, 1, E.io) * 8) / 8;
  // la cámara se acerca y se endereza: la foto y la pantalla se mueven con la misma perspectiva
  const c = tw(t, Q.sistema + 0.25, Q.sistema + 1.9, 0, 1, E.io), z = 1 + 0.03 * l;
  const de = [[125, 135], [800, 76], [1255, 430], [560, 578]], pos = de.map(([a, b]) => [a * 0.82 + 20, b * 0.82 + 860]);
  const a = [[56, 700], [955, 645], [985, 1230], [92, 1300]];
  const q = pos.map(([x0, y0], i) => [540 + (x0 + (a[i][0] - x0) * c - 540) * z, 980 + (y0 + (a[i][1] - y0) * c - 980) * z]) as [number, number][];
  const foto = matrizFoto(de as [number, number][], q);
  return (
    <AbsoluteFill style={{background: '#33241A', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${1.05 + 0.1 * c})`, filter: `blur(${2 + 5 * c}px)`}}>
        <Foto src="lisa.jpg" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.7) brightness(1.25)'}} />
        <AbsoluteFill style={{background: PINTURAS[1], mixBlendMode: 'multiply'}} />
        <div style={{position: 'absolute', left: 130, top: 150, width: 440, height: 577, filter: sombra(26, 0.6)}}><Foto src="marco.jpg" style={{position: 'absolute', width: '100%', height: '100%'}} />
          <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%,-50%) rotate(-1.5deg) scale(${(440 * 0.72) / TW})`}}><Primero circulo={1} vejez={1} borra={1.01} memoria={1} /></div></div>
        <div style={{position: 'absolute', left: 660, top: 330, filter: sombra(16, 0.5)}}><Foto src="lapices.png" style={{width: 230}} /></div>
        <div style={{position: 'absolute', left: 600, top: 610, width: 520, height: 40, overflow: 'hidden', boxShadow: '0 18px 24px rgba(40,14,4,.5)'}}><Foto src="m1.jpg" style={{position: 'absolute', left: -300, top: -520, width: 1100, transform: 'rotate(90deg)', filter: 'brightness(1.7) saturate(.9)'}} /></div>
        <div style={{position: 'absolute', left: -60, right: -60, top: 1560, height: 90, overflow: 'hidden'}}><Foto src="m8.jpg" style={{position: 'absolute', left: -60, top: -620, width: 1400, height: 1400, objectFit: 'cover', transform: 'rotate(90deg)', filter: 'brightness(1.5) saturate(.9)'}} /></div>
        <div style={{position: 'absolute', left: -60, right: -60, top: 1640, height: 400, overflow: 'hidden'}}><Foto src="m6.jpg" style={{position: 'absolute', width: 1300, top: -300, filter: 'brightness(.8) sepia(.25) saturate(1.3)'}} /></div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: 0, filter: sombra(34, 0.5)}}><Foto src="caja3.png" style={{display: 'block', width: 1347, height: 1038, transformOrigin: '0 0', transform: foto}} /></div>
      <div style={{position: 'absolute', left: 0, top: 0, width: UI_W, height: UI_H, transformOrigin: '0 0', transform: matrizEsquinas(UI_W, UI_H, q), background: '#FFFCF5', overflow: 'hidden', borderRadius: 10, fontFamily: SANS, color: '#2A1B3D'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 196, transform: `translateY(${-y}px)`}}>
          {VENTAS.map(([f, v, quien, p], i) => {
            const es = i === VENTAS.length - 1;
            const cel = (k: number, texto: string, x: number, w: number, tam: number, peso: number) => <span style={{position: 'absolute', left: x, width: w, top: 24, fontSize: tam, fontWeight: peso, letterSpacing: -1, whiteSpace: 'nowrap', color: t > col[k] ? '#5A2FD0' : undefined}}>{texto}</span>;
            return (
              <div key={i} style={{position: 'relative', height: FILA, borderBottom: '2px solid #E9DFCF', background: es && t > Q.primera ? '#FFF0B8' : i % 2 ? '#FBF4E7' : undefined, fontVariantNumeric: 'tabular-nums'}}>
                {cel(1, f, 40, 220, 38, 550)}{cel(0, v, 306, 430, 42, 700)}{cel(2, quien, 712, 330, 34, 550)}<span style={{position: 'absolute', right: 34, top: 24, fontSize: 40, fontWeight: 700}}>${p}</span>
                {es && <svg width={1200} height={130} style={{position: 'absolute', left: 12, top: -16, overflow: 'visible'}}><path d="M270 66 C258 6 540 0 586 48 C612 98 440 126 326 114 C256 104 244 58 336 26" fill="none" stroke="#1F49C9" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1.1" strokeDashoffset={1 - circ} /></svg>}
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 196, background: '#2A1B3D', color: '#FFF7E8'}}>
          <div style={{position: 'absolute', left: 40, top: 22, fontSize: 62, fontWeight: 750, letterSpacing: -2}}>Ventas</div><div style={{position: 'absolute', right: 36, top: 40, fontSize: 32, fontWeight: 600, color: '#C9B8FF'}}>Sistema de ejemplo</div>
          {([['Cuándo', 40, 1], ['Qué', 306, 0], ['A quién', 712, 2]] as const).map(([s, x, k]) => <div key={s} style={{position: 'absolute', left: x - 14, top: 124, padding: '4px 16px', borderRadius: 12, fontSize: 38, fontWeight: 700, background: t > col[k] ? '#FFD23F' : 'transparent', color: t > col[k] ? '#2A1B3D' : '#D9CCF5'}}>{s}</div>)}
        </div>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(112deg, rgba(255,255,255,.34) 0%, rgba(255,255,255,.1) 26%, rgba(255,255,255,0) 26.5%), linear-gradient(to right, rgba(60,30,10,0) 60%, rgba(60,30,10,.12))'}} />
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(90% 75% at 50% 50%, rgba(20,8,2,0) 60%, rgba(20,8,2,.5) 100%)'}} />
      <Tira t={u} a={ini + 0.1} b={90} x={90} y={1450} w={880} size={64} rot={-1.5} renglones={[[ini + 0.1, {t: 'Un sistema que guarda'}], [ini + 1.55, {t: 'cada venta.'}]]} />
    </AbsoluteFill>
  );
};
/** La misma perspectiva que lleva `de` a `a`, para una foto de 1347×1038. */
const matrizFoto = (de: [number, number][], a: [number, number][]) => {
  const n = (s: string) => { const v = s.slice(9, -1).split(',').map(Number); return new Mat3([v[0], v[4], v[12], v[1], v[5], v[13], v[3], v[7], v[15]]); };
  const m = n(matrizEsquinas(1, 1, a)).por(n(matrizEsquinas(1, 1, de)).inversa()).v;
  const [p, q, r, s, t, u, v, w, x] = m.map((k) => k / m[8]);
  return `matrix3d(${p},${s},0,${v},${q},${t},0,${w},0,0,1,0,${r},${u},0,${x})`;
};
class Mat3 {
  constructor(public v: number[]) {}
  por(o: Mat3) { return new Mat3([0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [0, 1, 2].reduce((s, k) => s + this.v[3 * i + k] * o.v[3 * k + j], 0)))); }
  inversa() { const [a, b, c, d, e, f, g, h, i] = this.v; return new Mat3([e * i - f * h, c * h - b * i, b * f - c * e, f * g - d * i, a * i - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d]); }
}

export const Ticket: React.FC<{withAudio?: boolean; fondo?: number}> = ({withAudio = true, fondo}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (fondo ?? frame) / fps;
  const u = a12(t);
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      {t < Q.reloj ? <Venta t={t} u={u} /> : t < Q.local ? <Hora t={t} u={u} /> : t < Q.cerca ? <Local t={t} u={u} /> : t >= Q.sistema && t < Q.frase ? <Sistema t={t} u={u} /> : <Blanco t={t} u={u} />}
      {withAudio && Object.entries(Q.voz).map(([id, a]) => <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/ticket/${id}.wav`)} /></Sequence>)}
      {withAudio && <Audio src={staticFile(`${D}/sonido.wav`)} volume={0.8} />}
    </AbsoluteFill>
  );
};
