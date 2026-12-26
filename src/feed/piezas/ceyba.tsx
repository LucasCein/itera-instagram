// «Una constructora en seis pulgadas» · proyecto real · la web de Ceyba acotada como un plano de obra.
// Recortes de la captura pública: scripts/feed/ceyba.sh. Se dice solo lo que se ve en la página.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Grano, Lamina, M, Marca, MONO, SANS} from '../base';

const N = '#012B3D', L = '#A5DA68', P = '#EDF1E6', R = '#FF6B3D';
const img = (i: string) => staticFile(`estudio/feed/ceyba/${i}.png`);

const Hoja: React.FC<{n: number; noche?: boolean; children: React.ReactNode}> = ({n, noche, children}) => {
  const t = noche ? '#ffffff' : N;
  return (
    <AbsoluteFill style={{background: noche ? N : P, overflow: 'hidden', color: t}}>
      <svg width={1080} height={1350} style={{position: 'absolute', inset: 0}}>
        {/* la cuadrícula sigue de una lámina a la otra */}
        <g stroke={t} opacity={noche ? 0.1 : 0.13}>{Array.from({length: 28}, (_, i) => <line key={'v' + i} x1={i * 40} x2={i * 40} y1={0} y2={1350} strokeWidth={i % 9 ? 1 : 2.5} />)}
          {Array.from({length: 34}, (_, i) => <line key={'h' + i} y1={i * 40 + 15} y2={i * 40 + 15} x1={0} x2={1080} strokeWidth={i % 9 ? 1 : 2.5} />)}</g>
        <line x1={0} x2={1080} y1={1262} y2={1262} stroke={t} strokeWidth={3} />
        {Array.from({length: 28}, (_, i) => <line key={i} x1={i * 40} x2={i * 40} y1={1262} y2={i % 9 ? 1276 : 1290} stroke={t} strokeWidth={3} />)}
      </svg>
      {children}
      <div style={{position: 'absolute', left: M, right: M, bottom: 24, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 500, fontSize: 25, letterSpacing: -0.5}}>
        <span>ceyba.com.ar</span><span>plano {n} de 6</span>
      </div>
      <Grano o={noche ? 0.2 : 0.1} />
    </AbsoluteFill>
  );
};
const T: React.FC<{children: React.ReactNode; size?: number; style?: React.CSSProperties}> = ({children, size = 116, style}) => (
  <div style={{position: 'absolute', left: M - 4, top: 74, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 0.93, letterSpacing: -size * 0.058, ...style}}>{children}</div>
);
const B: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{position: 'absolute', fontFamily: SANS, fontWeight: 550, fontSize: 41, lineHeight: 1.24, letterSpacing: -0.9, ...style}}>{children}</div>
);
/** Cota: línea con topes y medida. */
const Cota: React.FC<{x1: number; y1: number; x2: number; y2: number; color?: string}> = ({x1, y1, x2, y2, color = R}) => {
  const v = x1 === x2;
  return <g stroke={color} strokeWidth={4} fill="none"><path d={`M${x1} ${y1}L${x2} ${y2}`} />{[[x1, y1], [x2, y2]].map(([x, y], i) => <path key={i} d={v ? `M${x - 18} ${y}h36M${x - 9} ${y + 9}l18 -18` : `M${x} ${y - 18}v36M${x - 9} ${y + 9}l18 -18`} />)}</g>;
};
const Capa: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1350} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>{children}</svg>;
const Nota: React.FC<{x: number; y: number; w?: number; children: React.ReactNode; color?: string}> = ({x, y, w = 300, children, color = R}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: MONO, fontWeight: 700, fontSize: 32, lineHeight: 1.18, letterSpacing: -1.2, color}}>{children}</div>
);
const Tel: React.FC<{x: number; y: number; w: number; i: string; alto: number}> = ({x, y, w, i, alto}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: alto, borderRadius: w * 0.135, background: '#0A0F14', padding: w * 0.026, boxSizing: 'border-box', boxShadow: '0 0 0 3px #35424C, 0 50px 90px rgba(1,30,45,.42), 0 14px 26px rgba(1,30,45,.3)'}}>
    <div style={{width: '100%', height: '100%', borderRadius: w * 0.112, overflow: 'hidden', background: N}}><Img src={img(i)} style={{width: '100%', display: 'block'}} /></div>
  </div>
);

/** Lo que se apoya en la regla no tapa el pie. */
const Recorte: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1261, overflow: 'hidden'}}>{children}</div>;

const Tapa: Lamina = () => (
  <Hoja n={1}>
    <T size={117}>Una constructora<br />en seis pulgadas.</T>
    <Recorte><Tel x={390} y={386} w={520} alto={1140} i="inicio" /></Recorte>
    <Capa><Cota x1={976} y1={400} x2={976} y2={1240} /><Cota x1={390} y1={346} x2={910} y2={346} /></Capa>
    <Nota x={M} y={440} w={280}>Escala: la palma de tu mano</Nota>
    <B style={{left: M, top: 960, width: 280}}>Así pensamos la web de Ceyba, de Salta.</B>
    <Marca color={N} style={{position: 'absolute', left: M, top: 1178}} />
  </Hoja>
);
const Inicio: Lamina = () => (
  <Hoja n={2} noche>
    <T>Primero, <span style={{color: L}}>tres<br />palabras.</span></T>
    <B style={{left: M, top: 322, width: 800, color: '#DCE8E4'}}>Quien entra no viene a leer. Viene a ver si está en el lugar correcto.</B>
    <div style={{position: 'absolute', left: 180, top: 476, width: 720, height: 706, borderRadius: 40, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,.5), 0 0 0 3px #ffffff30'}}><Img src={img('inicio')} style={{width: 720, marginTop: -475}} /></div>
    <Capa><g stroke={R} strokeWidth={4} fill="none"><path d="M150 650H84V770" /><path d="M930 1085H1006V960" /></g><circle cx={156} cy={650} r={9} fill={R} /><circle cx={924} cy={1085} r={9} fill={R} /></Capa>
    <div style={{position: 'absolute', left: 60, top: 780, width: 60, writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: -1, color: R, whiteSpace: 'nowrap', height: 330, textAlign: 'right'}}>qué hacen</div>
    <div style={{position: 'absolute', left: 980, top: 610, writingMode: 'vertical-rl', fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: -1, color: R, whiteSpace: 'nowrap', height: 340, textAlign: 'right'}}>dos caminos</div>
  </Hoja>
);
const Puertas: Lamina = () => (
  <Hoja n={3}>
    <T>Una puerta para<br />cada cliente.</T>
    <B style={{left: M, top: 316, width: 880}}>El que busca una escuela y el que busca un servicio minero no entran por el mismo lado.</B>
    {([['publica', 30, 486, -3], ['privada', 338, 560, 1.5], ['minera', 652, 478, 3]] as const).map(([i, x, y, r]) => (
      <Img key={i} src={img(i)} style={{position: 'absolute', left: x, top: y, width: 410, borderRadius: 40, transform: `rotate(${r}deg)`, boxShadow: '0 36px 60px rgba(1,30,45,.42)'}} />
    ))}
  </Hoja>
);
const Obra: Lamina = () => (
  <Hoja n={4} noche>
    <Img src={img('foto')} style={{position: 'absolute', left: -6, top: -40, width: 1160, height: 868, objectFit: 'cover', clipPath: 'inset(0 0 1% 0)'}} />
    <Capa><Cota x1={80} y1={92} x2={1000} y2={92} color="#fff" /></Capa>
    <T style={{top: 882}}>La obra se ve.<br /><span style={{color: L}}>No se cuenta.</span></T>
    <B style={{left: M, top: 1140, width: 920, color: '#DCE8E4', fontSize: 39}}>Un proyecto por pantalla, con su foto y su lugar.</B>
  </Hoja>
);
const Consulta: Lamina = () => (
  <Hoja n={5}>
    <T>Y al final,<br />tres preguntas.</T>
    <B style={{left: M, top: 326, width: 330}}>Quién sos, de qué empresa y qué necesitás.</B>
    <B style={{left: M, top: 640, width: 330, fontWeight: 750}}>Lo que escribís sale por WhatsApp, ya ordenado.</B>
    <Recorte><Tel x={452} y={326} w={556} alto={1010} i="form" /></Recorte>
    <Capa><g stroke={R} strokeWidth={4} fill="none"><path d="M250 940V985H470" /></g><circle cx={476} cy={985} r={9} fill={R} /></Capa>
    <Nota x={M} y={1010} w={330}>un solo botón</Nota>
  </Hoja>
);
const Cierre: Lamina = () => (
  <Hoja n={6} noche>
    <T size={150} style={{top: 96}}>¿Y la tuya<br /><span style={{color: L}}>entra?</span></T>
    <div style={{position: 'absolute', left: M, right: M, top: 452}}>
      {['Abrila en el celular, con datos.', '¿Se entiende qué hacés sin bajar?', '¿Cada cliente encuentra su puerta?', '¿Se puede consultar con un dedo?'].map((t, i) => (
        <div key={t} style={{display: 'flex', alignItems: 'baseline', gap: 34, padding: '27px 0', borderTop: '3px solid #ffffff40', fontFamily: SANS, fontWeight: 620, fontSize: 48, letterSpacing: -1.6}}><span style={{fontFamily: MONO, fontSize: 34, color: R, fontWeight: 700}}>{i + 1}</span>{t}</div>
      ))}
    </div>
    <B style={{left: M, top: 960, width: 640, color: '#DCE8E4'}}>Si alguna no pasa, contanos cuál. Miramos la tuya y te decimos por dónde empezar.</B>
    <Marca color="#fff" uno size={62} style={{position: 'absolute', left: M, top: 1166}} />
  </Hoja>
);
export const laminas: Lamina[] = [Tapa, Inicio, Puertas, Obra, Consulta, Cierre];
