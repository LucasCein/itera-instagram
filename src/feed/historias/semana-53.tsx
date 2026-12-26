// Historias desde el 2/1/2027. La ficha de cada una está en historias/DIA.json; las de video, en VIDEOS (al final).
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Grano, LIBRO, Marca, MONO, SANS} from '../base';
import {Caja, foto, Historias, HistoriasVideo, Renglon} from './base';

const ROJO = '#E6381F', CREMA = '#FFF1DC', T = '#1B0F0B';

/* ---------- 2/1 · secuencia comercial: el pedido en audio ---------- */
const azar = (i: number) => { const s = Math.sin(i * 91.7 + 4.1) * 43758.5; return s - Math.floor(s); };
const onda = Array.from({length: 46}, (_, i) => 90 + 560 * Math.abs(Math.sin(i * 0.31) * Math.sin(i * 0.093 + 0.5)) * (0.45 + 0.55 * azar(i)) + 60 * azar(i + 90));
const DICTADO: [string, number, number, number, number][] = [
  ['«mandame dos de las negras…', 84, 770, -3, 56], ['no, pará, tres', 470, 890, 4, 74], ['y la beige que te pedí la otra vez', 72, 1040, -2, 48],
  ['¿te acordás?', 590, 1150, 4, 64], ['ah, y si tenés azul…', 110, 1285, -4, 60], ['bueno, después te confirmo»', 170, 1420, 2, 54],
];
const Audio247: React.FC = () => (
  <AbsoluteFill style={{background: ROJO, overflow: 'hidden'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{onda.map((h, i) => <rect key={i} x={540 - h * 0.93} y={708 + i * 27} width={h * 1.86} height={13} rx={6.5} fill={CREMA} opacity={0.3} />)}</svg>
    <Caja x={72} y={262} w={940} style={{fontWeight: 840, fontSize: 134, lineHeight: 0.93, letterSpacing: -8, color: CREMA}}>Audio de 2:47.<br />Adentro hay<br />un pedido.</Caja>
    {DICTADO.map(([t, x, y, r, s], i) => <div key={i} style={{position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontFamily: '"Permanent Marker"', fontSize: s, letterSpacing: -1, color: T, background: CREMA, padding: '6px 24px 12px', transform: `rotate(${r}deg)`, boxShadow: '0 12px 22px rgba(90,10,0,.3)'}}>{t}</div>)}
    <Grano o={0.12} />
  </AbsoluteFill>
);
const Renglones: [string, string][] = [['3', 'gorras negras'], ['1', 'gorra beige'], ['1', 'gorra azul']];
const Ordenado: React.FC = () => (
  <AbsoluteFill style={{background: ROJO, overflow: 'hidden'}}>
    <Caja x={72} y={262} w={940} style={{fontWeight: 840, fontSize: 134, lineHeight: 0.93, letterSpacing: -8, color: CREMA}}>¿Y si ya te<br />llegara así?</Caja>
    <div style={{position: 'absolute', left: 150, top: 610, width: 780, height: 900, background: '#FFFBF3', transform: 'rotate(-2.2deg)', boxShadow: '0 4px 6px rgba(90,10,0,.3), 0 44px 70px rgba(90,10,0,.42)', fontFamily: MONO, color: T, clipPath: `polygon(0 0, 100% 0, 100% 97%, ${Array.from({length: 27}, (_, i) => `${100 - (i + 0.5) * 3.7}% ${i % 2 ? 97 : 100}%`).join(', ')}, 0 97%)`}}>
      <div style={{padding: '58px 60px'}}>
        <div style={{fontWeight: 700, fontSize: 60, letterSpacing: -3}}>Pedido nuevo</div>
        <div style={{fontWeight: 500, fontSize: 30, marginTop: 10, color: '#7d6a5f'}}>de ejemplo · lo armó el cliente</div>
        <div style={{borderTop: `4px dashed ${T}`, margin: '36px 0 30px'}} />
        {Renglones.map(([n, t]) => <div key={t} style={{display: 'flex', gap: 34, fontWeight: 700, fontSize: 52, lineHeight: 1.62, letterSpacing: -2}}><span style={{color: ROJO}}>{n}</span><span>{t}</span></div>)}
        <div style={{borderTop: `4px dashed ${T}`, margin: '32px 0 30px'}} />
        {['colores: elegidos', 'talle: elegido', 'envío: elegido'].map((t) => <div key={t} style={{display: 'flex', justifyContent: 'space-between', fontWeight: 500, fontSize: 40, lineHeight: 1.6, letterSpacing: -1.4}}><span>{t.split(':')[0]}</span><span>{t.split(':')[1]}</span></div>)}
      </div>
    </div>
    <Grano o={0.12} />
  </AbsoluteFill>
);
const Pregunta: React.FC = () => (
  <AbsoluteFill style={{background: CREMA, overflow: 'hidden'}}>
    <Caja x={72} y={262} w={960} style={{fontWeight: 840, fontSize: 150, lineHeight: 0.92, letterSpacing: -9, color: ROJO}}>¿Cómo<br />tomás hoy<br />los pedidos?</Caja>
    {([['por audio', 92, 800, -4, ROJO, CREMA], ['en un cuaderno', 420, 912, 3, T, CREMA], ['de memoria', 150, 1040, 2, '#FFC22E', T], ['donde caiga', 520, 1150, -5, '#1F6B57', CREMA]] as const).map(([t, x, y, r, f, c]) => (
      <div key={t} style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)`, background: f, color: c, fontFamily: '"Permanent Marker"', fontSize: 72, whiteSpace: 'nowrap', padding: '6px 30px 14px', boxShadow: '0 12px 22px rgba(90,40,0,.24)'}}>{t}</div>
    ))}
    <Caja x={72} y={1330} w={900} style={{fontWeight: 640, fontSize: 54, lineHeight: 1.16, letterSpacing: -1.8, color: T}}>Contanos por acá y vemos qué solución se adapta a tu negocio.</Caja>
    <Marca color={T} size={46} style={{position: 'absolute', left: 72, top: 1510}} />
    <Grano o={0.1} />
  </AbsoluteFill>
);

/* ---------- 3/1 · elegir entre dos diseños ---------- */
const Celular: React.FC<{x: number; y: number; r: number; children: React.ReactNode}> = ({x, y, r, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 484, height: 960, borderRadius: 66, background: '#0d0c0f', padding: 12, boxSizing: 'border-box', transform: `rotate(${r}deg)`, boxShadow: '0 40px 70px rgba(20,20,50,.38), 0 8px 16px rgba(20,20,50,.25), inset 0 0 0 3px #43414a'}}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 55, overflow: 'hidden'}}>{children}</div>
  </div>
);
const Voto: React.FC = () => (
  <AbsoluteFill style={{background: '#B9D3F2', overflow: 'hidden'}}>
    <Caja x={72} y={262} w={960} style={{fontWeight: 840, fontSize: 118, lineHeight: 0.94, letterSpacing: -7, color: '#14213F'}}>Misma heladería.<br />¿Dónde comprás?</Caja>
    <Celular x={50} y={536} r={-2.5}>
      <div style={{position: 'absolute', inset: 0, background: '#FBE9D2'}}><Img src={foto('helado')} style={{position: 'absolute', height: 780, left: -330, top: 190, maskImage: 'linear-gradient(transparent, #000 22%)'}} /></div>
      <div style={{position: 'absolute', left: 34, right: 34, top: 44, display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontWeight: 600, fontSize: 22, color: '#5B3A22'}}><span style={{fontFamily: LIBRO, fontSize: 30, fontWeight: 700}}>Copo</span><span>Menú</span></div>
      <div style={{position: 'absolute', left: 34, top: 116, fontFamily: LIBRO, fontWeight: 700, fontSize: 82, lineHeight: 0.92, letterSpacing: -3, color: '#5B3A22'}}>Un solo<br />gusto. Hoy,<br />crema.</div>
      <div style={{position: 'absolute', left: 34, top: 376, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: '#5B3A22', borderBottom: '3px solid #5B3A22', paddingBottom: 4}}>Ver el gusto del día</div>
    </Celular>
    <Celular x={548} y={570} r={2.5}>
      <div style={{position: 'absolute', inset: 0, background: '#FFE500'}}><Img src={foto('helados')} style={{position: 'absolute', height: 560, left: -20, bottom: 0, maskImage: 'linear-gradient(transparent, #000 34%)'}} /></div>
      <div style={{position: 'absolute', left: 28, right: 28, top: 44, display: 'flex', justifyContent: 'space-between', fontFamily: SANS, fontWeight: 850, fontSize: 28, color: '#E0197D'}}><span>COPO!</span><span>Pedir</span></div>
      <div style={{position: 'absolute', left: 26, top: 106, fontFamily: 'Anton', fontSize: 114, lineHeight: 1.0, textTransform: 'uppercase', color: '#E0197D'}}>Elegí<br />cuatro.</div>
      <div style={{position: 'absolute', left: 28, top: 358, display: 'flex', gap: 10}}>{['menta', 'naranja', 'frutilla'].map((t, i) => <span key={t} style={{fontFamily: SANS, fontWeight: 750, fontSize: 24, padding: '9px 18px 11px', borderRadius: 30, background: ['#C9F2C7', '#FF9F45', '#F6A8CF'][i], color: '#5a0833'}}>{t}</span>)}</div>
    </Celular>
    <Renglon size={76} fondo="#14213F" color="#fff" style={{left: 226, top: 1450}}>A</Renglon>
    <Renglon size={76} fondo="#14213F" color="#fff" style={{left: 760, top: 1450}}>B</Renglon>
    <Caja x={0} y={1600} w={1080} style={{textAlign: 'center', fontWeight: 600, fontSize: 38, color: '#14213F'}}>Dos diseños de ejemplo. Contestanos con la letra.</Caja>
    <Grano o={0.07} />
  </AbsoluteFill>
);
export const historias: Historias = {'2027-01-02/h1': Audio247, '2027-01-02/h2': Ordenado, '2027-01-02/h4': Pregunta, '2027-01-03/h2': Voto};

/* ---------- Grabaciones de pantalla (scripts/feed/grabar.mjs) ---------- */
const Pantalla: React.FC<{nombre: string; cuadros: number; x: number; y: number; w: number; zoom?: [number, number, number, string]}> = ({nombre, cuadros, x, y, w, zoom}) => {
  const f = useCurrentFrame();
  const n = String(Math.min(cuadros, f + 1)).padStart(4, '0');
  const s = zoom ? interpolate(f, [zoom[0], zoom[1]], [1, zoom[2]], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}) : 1;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: (w * 620) / 390, borderRadius: 48, overflow: 'hidden', background: '#fff', boxShadow: '0 0 0 9px #111014, 0 40px 70px rgba(40,5,10,.4)'}}>
      <Img src={staticFile(`estudio/feed/grabaciones/${nombre}/${n}.jpg`)} style={{width: '100%', display: 'block', transform: `scale(${s})`, transformOrigin: zoom?.[3]}} />
    </div>
  );
};
const Aparece: React.FC<{desde: number; hasta?: number; children: React.ReactNode}> = ({desde, hasta = 9999, children}) => {
  const f = useCurrentFrame();
  if (f < desde || f >= hasta) return null;
  const e = interpolate(f - desde, [0, 7], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.8))});
  return <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, e * 1.4), transform: `translateY(${(1 - e) * 26}px)`}}>{children}</div>;
};
const Musica: React.FC<{base: string; total: number}> = ({base, total}) => <Audio src={staticFile(`music/${base}.mp3`)} volume={(f) => 0.5 * interpolate(f, [0, 8, total - 24, total], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />;

const KhamCuatro: React.FC = () => (
  <AbsoluteFill style={{background: ROJO}}>
    <Pantalla nombre="kham" cuadros={267} x={130} y={300} w={820} zoom={[196, 226, 1.24, '0% 100%']} />
    <Aparece desde={0} hasta={62}><Renglon size={60} fondo={T} color="#fff" style={{left: 72, top: 330}}>Esta tienda la hicimos<br />nosotros: KHAM</Renglon></Aparece>
    <Aparece desde={66} hasta={150}><Renglon size={60} fondo="#fff" style={{left: 72, top: 420}}>El cliente suma gorras…</Renglon></Aparece>
    <Aparece desde={176}><Renglon size={66} fondo="#FFE04A" style={{left: 72, top: 300, transform: 'rotate(-2deg)'}}>…y a la cuarta el precio<br />mayorista entra solo</Renglon></Aparece>
    <Musica base="base-funk" total={315} />
  </AbsoluteFill>
);
const CurnutaTapa: React.FC = () => (
  <AbsoluteFill style={{background: '#F6C3D3', backgroundImage: 'linear-gradient(90deg, rgba(196,62,104,.2) 50%, transparent 50%), linear-gradient(rgba(196,62,104,.2) 50%, transparent 50%)', backgroundSize: '90px 90px'}}>
    <Pantalla nombre="curnuta" cuadros={272} x={130} y={300} w={820} />
    <Aparece desde={0} hasta={40}><Renglon size={60} fondo="#4A1226" color="#fff" style={{left: 72, top: 1210}}>Probando la tienda<br />de Curnuta</Renglon></Aparece>
    <Aparece desde={74} hasta={134}><Renglon size={64} fondo="#fff" color="#4A1226" style={{left: 72, top: 380}}>Le cambio la tapa…</Renglon></Aparece>
    <Aparece desde={164} hasta={206}><Renglon size={64} fondo="#fff" color="#4A1226" style={{left: 72, top: 1210}}>…y ya la tiene puesta</Renglon></Aparece>
    <Aparece desde={214}><Renglon size={64} fondo="#4A1226" color="#fff" style={{left: 72, top: 1190}}>También por adentro.<br />¿Qué foto le pondrías?</Renglon></Aparece>
    <Musica base="base-lofi" total={318} />
  </AbsoluteFill>
);
export const videos: HistoriasVideo = {'2027-01-02/h3': {cuadros: 315, C: KhamCuatro}, '2027-01-03/h1': {cuadros: 318, C: CurnutaTapa}};
