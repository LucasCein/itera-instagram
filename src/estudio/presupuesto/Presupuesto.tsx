// «El presupuesto llegó el jueves» (22/1): un auto recortado vive en un almanaque de gomería y se cansa de esperar. Concepto: CONCEPTO.md.
// Recortes a 12 cuadros (en dos), fibrón que se escribe y hojas que se arrancan. Fotos: scripts/estudio/presupuesto_recortes.py.
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, Grano, ISO_A, ISO_B, SANS, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Anton', url: staticFile('fonts/anton.woff2')});
loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2')});
loadFont({family: 'DM Sans', url: staticFile('fonts/dmsans.woff2'), weight: '100 1000'});
export const PRESUPUESTO_DUR = Math.round(Q.dur * 24);
const ANTON = 'Anton, sans-serif', FIB = '"Permanent Marker", cursive';
const K = {pared: '#7DB9C9', hoja: '#FBF6EA', tinta: '#1D1B22', rojo: '#D3281F', azul: '#1B3F9C', amar: '#FFC93C', noche: '#101A33', verde: '#1C8A55'};
const img = (n: string) => staticFile(`estudio/presupuesto/${n}.png`);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lin = (x: number) => x;

type Ojos = 'abre' | 'medio' | 'enojo' | 'feliz' | 'sorpresa';
/** El auto. Origen: el centro entre las ruedas. 991 × 819. */
const Auto: React.FC<{t: number; x: number; y: number; s?: number; rot?: number; lado?: 'frente' | 'atras'; ojos?: Ojos; mira?: [number, number]; patente: string; flip?: number; sq?: number; luz?: number; tira?: string; sombra?: boolean}> = ({
  t, x, y, s = 1, rot = 0, lado = 'frente', ojos = 'abre', mira = [0, 0], patente, flip = 1, sq = 0, luz = 0, tira = 'YA ESTOY LLEGANDO', sombra = true,
}) => {
  const paso = Math.floor(t * 12), j = (random(`j${paso}`) - 0.5) * 0.9, pest = paso % 34 === 21;
  const parpado = pest ? 1 : ojos === 'medio' ? 0.5 : ojos === 'enojo' ? 0.34 : 0;
  const ojo = (cx: number, cy: number, w: number, h: number, i: number) => (
    <g key={i} transform={`translate(${cx} ${cy}) rotate(-3)`}>
      <clipPath id={`oj${i}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.42} /></clipPath>
      {luz > 0 ? <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.42} fill="#FFF3A6" opacity={luz} /> : null}
      {ojos === 'feliz' ? <path d={`M${-w * 0.36} ${h * 0.2}q${w * 0.36} ${-h * 0.85} ${w * 0.72} 0`} stroke={K.tinta} strokeWidth={17} strokeLinecap="round" fill="none" /> : (
        <g clipPath={`url(#oj${i})`}><circle cx={mira[0] * w * 0.27} cy={mira[1] * h * 0.2 + parpado * 8} r={ojos === 'sorpresa' ? 17 : 26} fill={K.tinta} /><circle cx={mira[0] * w * 0.27 + 8} cy={mira[1] * h * 0.2 - 8 + parpado * 8} r={7} fill="#fff" />
          {parpado ? <path d={`M${-w} ${-h}H${w}V${-h / 2 + h * parpado + (ojos === 'enojo' ? (i ? -14 : 14) : 0)}L${-w} ${-h / 2 + h * parpado + (ojos === 'enojo' ? (i ? 14 : -14) * 1.6 : 0)}z`} fill={K.rojo} stroke={K.tinta} strokeWidth={8} /> : null}</g>
      )}
    </g>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot + j}deg) scale(${s * flip * (1 + sq * 0.6)}, ${s * (1 - sq)})`, width: 0, height: 0}}>
      {sombra ? <div style={{position: 'absolute', left: -440, top: -52, width: 880, height: 76, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(20,18,30,0.42), rgba(20,18,30,0))'}} /> : null}
      <Img src={img(lado)} style={{position: 'absolute', left: -495, top: -806, filter: 'drop-shadow(7px 9px 3px rgba(20,18,30,0.33))'}} />
      <svg width={991} height={819} style={{position: 'absolute', left: -495, top: -806, overflow: 'visible'}}>
        {lado === 'frente' ? (
          <>
            <path d="M216 104Q500 80 796 94L797 143Q500 126 214 158z" fill={K.tinta} /><path id="tira" d="M222 146Q500 113 792 131" fill="none" />
            <text fontFamily={ANTON} fontSize={33} fill={K.amar} letterSpacing={5} textAnchor="middle"><textPath href="#tira" startOffset="50%">{tira}</textPath></text>
            {ojo(115, 502, 138, 88, 0)}{ojo(751, 476, 138, 84, 1)}
            <g transform="translate(437 664) rotate(-2.5)"><rect x={-106} y={-50} width={212} height={100} rx={9} fill="#F4F1E8" stroke={K.tinta} strokeWidth={6} /><rect x={-106} y={-50} width={212} height={21} fill={K.azul} /><text y={38} textAnchor="middle" fontFamily={ANTON} fontSize={58} fill={K.tinta} letterSpacing={2}>{patente}</text></g>
          </>
        ) : <g transform="translate(461 462)"><rect x={-172} y={-50} width={344} height={100} rx={9} fill="#F4F1E8" stroke={K.tinta} strokeWidth={6} /><text y={30} textAnchor="middle" fontFamily={ANTON} fontSize={80} fill={K.tinta} letterSpacing={4}>{patente}</text></g>}
      </svg>
    </div>
  );
};

/** Texto en fibrón que se escribe de izquierda a derecha. */
const Fibron: React.FC<{t: number; a: number; d?: number; x: number; y: number; size: number; c?: string; rot?: number; children: string}> = ({t, a, d = 0.35, x, y, size, c = K.rojo, rot = -4, children}) => {
  if (t < a) return null;
  const k = tw(t, a, a + d, 0, 1, lin), w = Math.floor(t * 8) % 3;
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot + (w - 1) * 0.25}deg)`, clipPath: `inset(-20% ${100 - k * 104}% -20% -5%)`, fontFamily: FIB, fontSize: size, lineHeight: 0.98, color: c, whiteSpace: 'pre', textAlign: 'center'}}>{children}</div>;
};
const Trazo: React.FC<{t: number; a: number; d?: number; p: string; w?: number; c?: string}> = ({t, a, d = 0.4, p, w = 11, c = K.rojo}) => (t < a ? null : <path d={p} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, a, a + d, 0, 1, E.io)} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />);
const Lienzo: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;

const DIAS: [string, string][] = [['LUNES', '18'], ['MARTES', '19'], ['MIÉRCOLES', '20'], ['JUEVES', '21']];
const HX = 74, HY = 176, HW = 932, HH = 1560;
/** Hoja del almanaque: día gigante, número y renglón de la gomería. */
const Hoja: React.FC<{i: number; children?: React.ReactNode}> = ({i, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
    <div style={{position: 'absolute', left: HX, top: HY, width: HW, height: HH, background: K.hoja, boxShadow: '0 5px 14px rgba(20,18,30,0.28)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 74, background: K.azul, color: K.hoja, fontFamily: ANTON, fontSize: 36, letterSpacing: 9, textAlign: 'center', lineHeight: '78px'}}>ENERO 2027</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 84, textAlign: 'center', fontFamily: ANTON, fontSize: [262, 246, 190, 238][i], lineHeight: '272px', color: K.rojo, whiteSpace: 'nowrap'}}>{DIAS[i][0]}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: ANTON, fontSize: 560, lineHeight: '600px', color: '#E4DCC8'}}>{DIAS[i][1]}</div>
      <div style={{position: 'absolute', left: 30, right: 30, bottom: 64, height: 5, background: K.azul}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 25, letterSpacing: 5, color: K.azul}}>GENTILEZA DE LA GOMERÍA DE LA VUELTA</div>
    </div>
    {children}
  </div>
);
/** Arranca la hoja: gira desde el gancho, se dobla y cae. k 0..1 */
const Arranca: React.FC<{k: number; lado?: number; children: React.ReactNode}> = ({k, lado = 1, children}) => (k >= 1 ? null : (
  <div style={{position: 'absolute', inset: 0, transformOrigin: `${lado > 0 ? 80 : 1000}px 190px`, transform: k > 0 ? `perspective(2200px) translate(${-lado * k * k * 500}px, ${k * k * 2300}px) rotate(${lado * k * 34}deg) rotateX(${-k * 48}deg) rotateY(${lado * k * 26}deg)` : undefined}}>
    {children}{k > 0 ? <div style={{position: 'absolute', left: HX, top: HY, width: HW, height: HH, background: `linear-gradient(${lado > 0 ? 100 : 260}deg, rgba(20,18,30,0) 40%, rgba(20,18,30,${0.4 * Math.min(1, k * 4)}) 75%, rgba(255,255,255,0.25) 100%)`}} /> : null}
  </div>
));

const Pared: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 24px 24px, rgba(16,40,56,0.5) 0 5px, transparent 6px) 0 0 / 48px 48px, linear-gradient(170deg, #8FC7D4, ${K.pared} 55%, #5F9FB2)`}}>
    <Img src={img('llaves')} style={{position: 'absolute', left: -190, top: 1510, width: 560, transform: 'rotate(38deg)', filter: 'drop-shadow(8px 12px 6px rgba(16,30,46,0.45))'}} />
    <Img src={img('ruedas')} style={{position: 'absolute', left: 800, top: 1590, width: 420, filter: 'drop-shadow(8px 12px 6px rgba(16,30,46,0.45))'}} />
  </AbsoluteFill>
);
const Ganchos: React.FC = () => <Lienzo>{Array.from({length: 11}, (_, i) => <g key={i}><circle cx={132 + i * 81.6} cy={196} r={10} fill="#1B2B3A" /><path d={`M${132 + i * 81.6} 198v-44q0 -22 -17 -20`} stroke="#E8ECEF" strokeWidth={9} fill="none" strokeLinecap="round" /><path d={`M${135 + i * 81.6} 198v-44`} stroke="#8996A1" strokeWidth={3} /></g>)}</Lienzo>;

const PISO = 1580;
const Lunes: React.FC<{t: number}> = ({t}) => {
  const e = tw(t, -0.25, 0.4, 0, 1, E.out), toca = t > 0.42 && t < 1.05 && Math.floor(t * 12) % 4 < 2;
  return (
    <>
      <Auto t={t} x={lerp(420, 540, e)} y={PISO - Math.sin(e * Math.PI) * 130} s={0.9} rot={lerp(-9, 0, e)} sq={t > 0.36 && t < 0.58 ? Math.sin(((t - 0.36) / 0.22) * Math.PI) * 0.09 : toca ? 0.025 : 0} luz={toca ? 0.9 : 0} ojos={t > 1.7 ? 'feliz' : 'abre'} mira={[0.1, -0.4]} patente="HOLA" />
      <Lienzo>
        {toca ? <g stroke={K.rojo} strokeWidth={13} strokeLinecap="round"><path d="M96 1210l-44 -32M84 1290h-54M978 1190l46 -34M988 1270h52" /></g> : null}
        <Trazo t={t} a={0.02} d={0.3} w={12} p="M190 870Q170 700 350 690L800 676Q958 690 934 790Q930 870 800 872L640 874L604 926L560 876L330 882Q200 894 190 870" c={K.tinta} />
        {t > 0.14 ? <path d="M190 870Q170 700 350 690L800 676Q958 690 934 790Q930 870 800 872L640 874L604 926L560 876L330 882Q200 894 190 870" fill={K.hoja} /> : null}
        <Trazo t={t} a={0.02} d={0.3} w={12} p="M190 870Q170 700 350 690L800 676Q958 690 934 790Q930 870 800 872L640 874L604 926L560 876L330 882Q200 894 190 870" c={K.tinta} />
      </Lienzo>
      <Fibron t={t} a={-0.3} d={0.55} x={562} y={778} size={96} rot={-2}>¿Cuánto sale?</Fibron>
    </>
  );
};
const Martes: React.FC<{t: number}> = ({t}) => {
  const a = Q.martes, v = [a + 0.3, a + 0.65, a + 1.0];
  return (
    <>
      <Auto t={t} x={540} y={PISO} s={0.9} ojos="medio" mira={[Math.sin((t - a) * 5) > 0 ? 0.9 : -0.9, 0.1]} patente="¿Y?" sq={Math.max(0, Math.sin((t - a) * 9)) * 0.02} tira="SIGO ESPERANDO" />
      <Fibron t={t} a={v[0]} d={0.14} x={250} y={640} size={150} rot={-12}>¿Y?</Fibron><Fibron t={t} a={v[1]} d={0.14} x={800} y={700} size={210} rot={9}>¿Y?</Fibron><Fibron t={t} a={v[2]} d={0.14} x={440} y={850} size={290} rot={-5}>¿Y?</Fibron>
    </>
  );
};
const Miercoles: React.FC<{t: number}> = ({t}) => {
  const a = Q.miercoles, g = tw(t, a + 0.3, a + 0.62, 0, 1, E.io), va = tw(t, a + 0.85, a + 1.75, 0, 1, E.io), sube = tw(t, a + 1.8, a + 2.2, 0, 1, E.io);
  const atras = g > 0.5, s = lerp(0.9, 0.3, va), x = lerp(540, 556, va) + Math.sin(va * Math.PI) * -150, y = lerp(PISO, 1010, va) - sube * 92;
  return (
    <>
      <div style={{position: 'absolute', left: 250, top: 660, width: 612, height: 366, background: K.hoja, opacity: tw(t, a + 0.1, a + 0.3)}} />
      <Lienzo>
        <Trazo t={t} a={a + 0.15} d={0.45} c={K.tinta} w={12} p="M262 1026V700L556 604L850 700V1026" /><Trazo t={t} a={a + 0.4} d={0.3} c={K.tinta} w={9} p="M338 1026V764H774V1026" />
        <Trazo t={t} a={a + 0.6} d={0.4} c={K.tinta} w={8} p="M150 1040H960" />
        <Trazo t={t} a={a + 0.9} d={0.7} w={8} c={K.tinta} p="M300 1600Q210 1300 440 1060M760 1600Q640 1300 660 1060" />
        {sube > 0 ? <path d={`M556 1030V${1018 - sube * 92}M440 ${1018 - sube * 92}H672`} stroke={K.azul} strokeWidth={14} strokeLinecap="round" /> : null}
      </Lienzo>
      <Fibron t={t} a={a + 0.45} d={0.3} x={556} y={722} size={48} c={K.azul} rot={-1}>EL DE ENFRENTE</Fibron>
      <Auto t={t} x={x} y={y} s={s} flip={Math.max(0.04, Math.abs(Math.cos(g * Math.PI)))} lado={atras ? 'atras' : 'frente'} ojos="enojo" mira={[0.7, 0]} patente={atras ? 'ME FUI' : 'BASTA'} rot={Math.sin(va * Math.PI) * -7} sombra={sube < 0.2} tira="SIGO ESPERANDO" />
      {[0, 1, 2, 3, 4].map((i) => { const k = tw(t, a + 0.85 + i * 0.13, a + 1.6 + i * 0.13, 0, 1); return k > 0 && k < 1 ? <div key={i} style={{position: 'absolute', left: 300 + i * 60 - k * 60, top: 1500 - i * 70 - k * 60, width: 60 + k * 150, height: 60 + k * 150, borderRadius: '50%', border: `9px solid ${K.tinta}`, background: K.hoja, opacity: 1 - k, transform: 'translate(-50%,-50%)'}} /> : null; })}
      <Fibron t={t} a={a + 2.05} d={0.3} x={540} y={1330} size={190} rot={-6}>Chau</Fibron>
    </>
  );
};
const RENGLONES: [string, string][] = [['Pastillas', '48.000'], ['Discos', '96.000'], ['Mano de obra', '60.000']];
const Papel: React.FC<{sello?: number; filas: (i: number) => number; total: number; t: number}> = ({filas, total, sello = 0}) => (
  <div style={{position: 'relative', width: 690, height: 790, background: '#fff', boxShadow: '0 14px 30px rgba(20,18,30,0.35)', border: `3px solid ${K.tinta}`, boxSizing: 'border-box'}}>
    <div style={{background: K.tinta, color: '#fff', fontFamily: ANTON, fontSize: 66, letterSpacing: 3, textAlign: 'center', lineHeight: '112px', height: 108}}>PRESUPUESTO</div>
    {RENGLONES.map(([n, p], i) => {
      const k = filas(i);
      return <div key={n} style={{position: 'absolute', left: 34, right: 34, top: 140 + i * 132, height: 116, borderBottom: '3px dashed #B9B4A6', display: 'flex', alignItems: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 41, color: K.tinta, opacity: k > 0.02 ? 1 : 0, transform: `translateX(${(1 - k) * 60}px)`}}>
        <div style={{width: 104, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lerp(2.2, 1, k)}) rotate(${(1 - k) * 60}deg)`}}>
          {i === 1 ? <Img src={img('ruedas')} style={{height: 92}} /> : i === 2 ? <Img src={img('tony')} style={{height: 112}} /> : <Img src={img('llaves')} style={{height: 84}} />}</div>
        <div style={{marginLeft: 20, flex: 1}}>{n}</div><div style={{fontFamily: ANTON, fontWeight: 400, fontSize: 48}}>$ {p}</div></div>;
    })}
    <div style={{position: 'absolute', left: 34, right: 34, top: 556, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: ANTON, color: K.rojo, fontSize: 104, opacity: total > 0.01 ? 1 : 0, transform: `scale(${lerp(1.25, 1, total)})`}}><span style={{fontSize: 60, color: K.tinta}}>TOTAL</span><span>$ 204.000</span></div>
    <div style={{position: 'absolute', left: 38, bottom: 14, fontFamily: SANS, fontWeight: 600, fontSize: 25, color: '#6D6879'}}>Precios de ejemplo</div>
    {sello > 0 ? <div style={{position: 'absolute', right: -40, bottom: -34, transform: `rotate(-7deg) scale(${lerp(1.7, 1, sello)})`, background: K.verde, color: '#fff', fontFamily: ANTON, fontSize: 58, padding: '10px 30px', border: '6px solid #fff', boxShadow: '0 6px 14px rgba(20,18,30,0.35)'}}>ENVIADO · LUNES 10:42</div> : null}
  </div>
);
const Jueves: React.FC<{t: number}> = ({t}) => {
  const a = Q.jueves, c = tw(t, a + 0.35, a + 0.8, 0, 1, E.in), reb = t > a + 0.8 ? Math.exp(-(t - a - 0.8) * 7) * Math.abs(Math.cos((t - a - 0.8) * 13)) : 0;
  return (
    <>
      <Img src={img('frente')} style={{position: 'absolute', left: 94, top: PISO - 726, width: 892, filter: 'brightness(0)', opacity: 0.1}} />
      <Lienzo><Trazo t={t} a={a + 0.1} d={0.4} c={K.tinta} w={7} p="M130 1590H950" /></Lienzo>
      <div style={{position: 'absolute', left: 195, top: lerp(-1000, 756, c) - reb * 130, transform: `rotate(${lerp(-14, 3, c) + reb * 4}deg) scale(${1 + reb * 0.03})`}}>
        <Papel t={t} filas={() => 1} total={1} />
        <svg width={690} height={790} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><path d="M590 -42l64 -40v96zM654 -34l66 -46v96z" fill={K.rojo} /><circle cx={654} cy={-34} r={21} fill="#9E1711" /></svg>
      </div>
      {t > a + 0.8 ? Array.from({length: 16}, (_, i) => { const u = t - a - 0.8, vx = (random(`cx${i}`) - 0.5) * 900, vy = -700 - random(`cy${i}`) * 600; return <div key={i} style={{position: 'absolute', left: 540 + vx * u, top: Math.min(1600 - random(`cz${i}`) * 26, 900 + vy * u + 1100 * u * u), width: 26, height: 15, background: [K.rojo, K.amar, K.azul][i % 3], transform: `rotate(${Math.min(u, 1.4) * 500 * (random(`cr${i}`) - 0.5)}deg)`}} />; }) : null}
      <Fibron t={t} a={Q.boton} d={0.45} x={520} y={612} size={112} rot={-4}>al divino botón</Fibron>
      <Lienzo><Trazo t={t} a={Q.boton + 0.45} d={0.3} p="M170 690Q540 640 880 654" /></Lienzo>
    </>
  );
};

/** De noche, el taller cerrado: Tony bajo la lámpara con las facturas encima. */
const Noche: React.FC<{t: number}> = ({t}) => {
  const a = Q.tony, k = tw(t, a, a + 0.5), n = tw(t, Q.noche - 0.1, Q.noche + 0.35, 0, 1, E.io), prende = t > Q.noche + 0.35 && !(t > Q.noche + 0.45 && t < Q.noche + 0.53) ? 1 : 0, luz = lerp(1, 0.32, n);
  return (
    <AbsoluteFill style={{background: K.amar, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `repeating-linear-gradient(90deg, #E9ECEB 0 88px, #CBD3D2 88px 96px), #ddd`, filter: `brightness(${lerp(1, 0.3, n)}) hue-rotate(${n * 10}deg)`}} />
      <AbsoluteFill style={{background: K.noche, opacity: n * 0.62}} />
      {prende ? <AbsoluteFill style={{background: 'radial-gradient(ellipse 640px 900px at 650px 1120px, rgba(255,214,120,0.75), rgba(255,190,90,0.2) 62%, transparent 76%)'}} /> : null}
      <Lienzo>
        <path d="M650 0V350" stroke={K.tinta} strokeWidth={9} /><path d="M520 470Q530 350 650 346Q770 350 780 470z" fill={K.rojo} stroke="#FCF8EE" strokeWidth={9} />{prende ? <circle cx={650} cy={478} r={42} fill="#FFF6CF" /> : null}
        {n > 0 ? <g transform={`translate(910 ${lerp(-200, 330, n)})`}><circle r={92} fill="#F6EED2" /><circle cx={-34} cy={-14} r={82} fill="#273251" /></g> : null}
      </Lienzo>
      <Img src={img('tony')} style={{position: 'absolute', left: 385, top: lerp(1100, 470, k) + Math.round(Math.sin(Math.floor(t * 6) * 1.1)) * 2, width: 600, transform: `rotate(${lerp(6, 0, k)}deg)`, filter: `brightness(${prende ? 1.05 : luz}) drop-shadow(10px 12px 5px rgba(10,12,30,0.45))`}} />
      <div style={{position: 'absolute', left: -20, top: 1460, width: 1120, height: 480, background: 'linear-gradient(#A9713F, #7C4B26)', borderTop: '10px solid #FCF8EE', filter: `brightness(${lerp(1, 0.75, n)})`}} />
      {[['REPUESTOS', -8, 40, 0], ['PRECIOS VIEJOS', 6, 330, 0.16], ['FACTURAS', -4, 660, 0.32], ['¿Y ESTO?', 11, 160, 0.5], ['PENDIENTES', -9, 560, 0.66]].map(([x, r, l, d], i) => {
        const c = tw(t, Q.noche + 0.3 + Number(d), Q.noche + 0.55 + Number(d), 0, 1, E.in);
        return c > 0 ? <div key={i} style={{position: 'absolute', left: Number(l), top: lerp(-500, 1400 + (i % 2) * 90 + (i > 2 ? -40 : 0), c), width: 380, height: 250, background: i % 2 ? '#FFF7D6' : '#fff', border: `3px solid ${K.tinta}`, transform: `rotate(${r}deg)`, boxShadow: '0 8px 16px rgba(10,12,30,0.4)', fontFamily: ANTON, fontSize: 48, color: i === 3 ? K.rojo : K.tinta, textAlign: 'center', paddingTop: 20, boxSizing: 'border-box'}}>{x}{[0, 1, 2].map((q) => <div key={q} style={{height: 6, background: '#C9C3B2', margin: '22px 40px 0'}} />)}</div> : null;
      })}
      <Fibron t={t} a={a + 0.35} d={0.4} x={258} y={560} size={86} c={n > 0.5 ? K.amar : K.rojo} rot={-8}>{'Tony es\nbuenísimo'}</Fibron>
      <Lienzo><Trazo t={t} a={a + 0.8} d={0.3} c={n > 0.5 ? K.amar : K.rojo} p="M270 680Q300 800 440 800M400 760L444 800L398 838" /></Lienzo>
      {['frenos', 'motor', 'embrague'].map((x, i) => <React.Fragment key={x}><Fibron t={t} a={a + 1.15 + i * 0.4} d={0.2} x={200} y={940 + i * 120} size={62} c={n > 0.5 ? K.amar : K.tinta} rot={-3}>{x}</Fibron><Lienzo><Trazo t={t} a={a + 1.32 + i * 0.4} d={0.15} w={13} c={K.verde} p={`M${352} ${932 + i * 120}l24 26l46 -64`} /></Lienzo></React.Fragment>)}
      <Fibron t={t} a={Q.noche + 0.45} d={0.3} x={910} y={520} size={104} c={K.hoja} rot={5}>23:40</Fibron>
    </AbsoluteFill>
  );
};
const Ficha: React.FC<{t: number}> = ({t}) => {
  const a = Q.ficha, k = tw(t, a + 0.1, a + 0.55, 0, 1, E.back), sale = tw(t, Q.queda - 0.35, Q.queda, 0, 1, E.in), fil = (i: number) => tw(t, a + 0.75 + i * 0.55, a + 1.0 + i * 0.55, 0, 1, E.out);
  return (
    <>
      <Auto t={t} x={540} y={PISO + 60} s={0.9} ojos={t > Q.enviado ? 'sorpresa' : 'abre'} mira={[0, -1]} patente="LUNES" tira="ESTA VEZ SÍ" sq={t > Q.enviado && t < Q.enviado + 0.25 ? 0.05 : 0} />
      <div style={{position: 'absolute', left: 195, top: lerp(2000, 470, k) - sale * 1500, transform: `rotate(${lerp(12, -2, k)}deg)`}}>
        <Papel t={t} filas={fil} total={tw(t, a + 2.4, a + 2.65)} sello={t > Q.enviado ? tw(t, Q.enviado, Q.enviado + 0.18) : 0} /></div>
    </>
  );
};
const Queda: React.FC<{t: number}> = ({t}) => {
  const a = Q.queda, sube = tw(t, a + 0.15, a + 1.0, 0, 1, E.io), y = PISO - sube * 190, m = Q.manda, br = t > a + 1 ? Math.sin((t - a - 1) * 7) * 4 : 0;
  return (
    <>
      <Lienzo><path d={`M540 1610V${y + 10}M250 ${y + 6}H830`} stroke={K.azul} strokeWidth={34} strokeLinecap="round" /><path d="M400 1616H680" stroke={K.azul} strokeWidth={40} strokeLinecap="round" /></Lienzo>
      <Auto t={t} x={540} y={y + br} s={0.86} ojos="feliz" patente="LUNES" tira="ACÁ ME QUEDO" sombra={false} luz={Math.floor(t * 6) % 5 === 0 ? 0.7 : 0} />
      {t < m ? <Fibron t={t} a={a + 0.75} d={0.3} x={540} y={606} size={140} c={K.verde} rot={-5}>Se queda</Fibron> : null}
    </>
  );
};
const Final: React.FC<{t: number}> = ({t}) => {
  const m = Q.manda;
  if (t < m) return null;
  return (
    <>
      <div style={{position: 'absolute', left: HX, top: HY + 74, width: HW, height: 470, background: K.hoja}} />
      <Fibron t={t} a={m + 0.02} d={0.6} x={540} y={452} size={94} rot={-3}>{'Mandáselo al que\nte debe un\npresupuesto'}</Fibron>
      <div style={{position: 'absolute', left: HX, top: 1650, width: HW, height: 86, background: K.hoja, opacity: tw(t, m + 0.5, m + 0.6)}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1636, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, opacity: tw(t, m + 0.6, m + 0.9)}}>
        <svg width={80} height={80} viewBox="0 0 48 48" style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#663ADA" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, m + 0.6, m + 1.2, 0, 1, E.io)} /><path d={ISO_B} stroke="#382078" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, m + 0.75, m + 1.35, 0, 1, E.io)} /></g></svg>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 78, letterSpacing: -3, color: '#140E26'}}>Ítera</div>
      </div>
    </>
  );
};

export const Presupuesto: React.FC = () => {
  const f = useCurrentFrame(), t = f / 24, ar = (x: number) => tw(t, x - 0.12, x + 0.3, 0, 1, E.in);
  const vuelta = Q.rebobina, noche = t >= Q.tony && t < vuelta;
  const golpeo = [Q.martes, Q.miercoles, Q.jueves, Q.jueves + 0.8, Q.enviado].reduce((s, c) => s + (t > c + 0.02 && t < c + 0.25 ? Math.sin((t - c) * 60) * 7 * (1 - (t - c) / 0.25) : 0), 0);
  // Al rebobinar, las hojas vuelven de abajo y tapan jueves, miércoles y martes hasta quedar otra vez en el lunes.
  const vuelve = (i: number) => 1 - tw(t, vuelta + i * 0.13, vuelta + 0.24 + i * 0.13, 0, 1, E.out);
  return (
    <AbsoluteFill style={{background: K.pared}}>
      <AbsoluteFill style={{transform: `translate(${golpeo}px, ${golpeo * 0.6}px) scale(1.012)`}}>
        <Pared />
        {t < vuelta ? (
          <>
            {t > Q.jueves - 0.2 ? <Hoja i={3}><Jueves t={t} /></Hoja> : null}
            {t > Q.miercoles - 0.2 ? <Arranca k={ar(Q.jueves)} lado={1}><Hoja i={2}><Miercoles t={t} /></Hoja></Arranca> : null}
            {t > Q.martes - 0.2 ? <Arranca k={ar(Q.miercoles)} lado={-1}><Hoja i={1}><Martes t={t} /></Hoja></Arranca> : null}
            <Arranca k={ar(Q.martes)}><Hoja i={0}><Lunes t={t} /></Hoja></Arranca>
          </>
        ) : (
          <>
            {t < vuelta + 0.8 ? <><Hoja i={3} /><Arranca k={vuelve(0)}><Hoja i={2} /></Arranca><Arranca k={vuelve(1)} lado={-1}><Hoja i={1} /></Arranca></> : null}
            <Arranca k={vuelve(2)}><Hoja i={0}>{t < Q.queda ? <Ficha t={t} /> : <Queda t={t} />}<Final t={t} /></Hoja></Arranca>
          </>
        )}
        <Ganchos />
        {noche ? <Noche t={t} /> : null}
      </AbsoluteFill>
      <Grano opacidad={0.08} />
    </AbsoluteFill>
  );
};
