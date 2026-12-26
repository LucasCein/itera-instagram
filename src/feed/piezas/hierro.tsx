// «Falta hierro» · proyecto real · el sistema interno de Ceyba contado con una sola varilla que atraviesa las seis láminas.
// Varilla: scripts/feed/hierro.py. Paneles del demo público, con datos ficticios: scripts/feed/erp.mjs.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Lamina, M, Marca, SANS} from '../base';

const FLUO = '#FF4206', T = '#17130F';
const erp = (n: string) => staticFile(`estudio/feed/erp/${n}.png`);

/** Pintura en aerosol de obra: borde irregular y grano que deja ver el hormigón. */
const Aerosol: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id="aerosol" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={4} result="g" />
      <feDisplacementMap in="SourceGraphic" in2="g" scale={7} result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={2} seed={9} result="f" />
      <feColorMatrix in="f" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5.5 4.1" result="m" />
      <feComposite in="d" in2="m" operator="in" result="p" />
      <feGaussianBlur in="d" stdDeviation={9} result="b" />
      <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.33 0" result="halo" />
      <feMerge><feMergeNode in="halo" /><feMergeNode in="p" /></feMerge>
    </filter>
  </svg>
);
const Spray: React.FC<{x?: number; y: number; size: number; color?: string; giro?: number; w?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = M, y, size, color = FLUO, giro = 0, w, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: 'Anton', fontSize: size, lineHeight: 1.04, letterSpacing: -size * 0.008, textTransform: 'uppercase', color, transform: `rotate(${giro}deg)`, transformOrigin: '0 0', filter: 'url(#aerosol)', whiteSpace: w ? undefined : 'nowrap', ...style}}>{children}</div>
);
const Dice: React.FC<{x?: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = M, y, w = 900, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: SANS, fontWeight: 620, fontSize: 43, lineHeight: 1.22, letterSpacing: -1.1, color: T, ...style}}>{children}</div>
);
/** Panel del sistema apoyado en el piso: recorte de la captura, en píxeles de la página. */
const Panel: React.FC<{i: string; ancho: number; x: number; y: number; w: number; h: number; cx?: number; cy?: number; escala: number; giro?: number}> = ({i, ancho, x, y, w, h, cx = 0, cy = 0, escala, giro = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, overflow: 'hidden', background: '#fff', transform: `rotate(${giro}deg)`, boxShadow: '0 2px 3px rgba(25,18,10,.4), 14px 26px 38px rgba(25,18,10,.42)'}}>
    <Img src={erp(i)} style={{position: 'absolute', left: -cx * escala, top: -cy * escala, width: ancho * escala}} />
  </div>
);
const Varilla: React.FC<{n: number; clip?: string}> = ({n, clip}) => <Img src={staticFile('estudio/feed/hierro/panorama.png')} style={{position: 'absolute', left: -1080 * n, top: 0, width: 6480, height: 1350, clipPath: clip}} />;
const Piso: React.FC<{n: number; children: React.ReactNode}> = ({n, children}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#a7a29c'}}>
    <Aerosol />
    <Img src={staticFile('estudio/feed/fotos/concreto.jpg')} style={{position: 'absolute', left: -1080 * (n % 2), top: -140, width: 2160, height: 1800, objectFit: 'cover', filter: 'brightness(1.13) contrast(1.08) saturate(.75)', transform: n % 4 > 1 ? 'scaleX(-1)' : undefined}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(120% 90% at 30% 15%, rgba(255,246,230,.22), rgba(40,28,14,.18))', pointerEvents: 'none'}} />
    {children}
  </AbsoluteFill>
);

const Tapa: Lamina = () => (
  <Piso n={0}>
    <Varilla n={0} />
    <Spray x={128} y={372} size={288} style={{lineHeight: 0.98}}>Falta<br />hierro.</Spray>
  </Piso>
);
const Alerta: Lamina = () => (
  <Piso n={1}>
    <Spray y={70} size={126}>El sistema<br />ya lo sabe.</Spray>
    <Dice y={362} w={880}>Quedan cero mallas en el depósito. Aparece en rojo al abrir la pantalla, antes de que alguien vaya a buscar una.</Dice>
    <Panel i="stock" ancho={392} x={176} y={590} w={728} h={446} cx={8} cy={8} escala={1.94} giro={-1.5} />
    <Varilla n={1} />
  </Piso>
);
const Pedido: Lamina = () => (
  <Piso n={2}>
    <Spray y={70} size={126}>Se pide<br />una vez.</Spray>
    <Dice y={1100} x={210} w={800}>La orden ya sabe a qué proveedor va y para qué obra es. Sin volver a escribirla en otra planilla.</Dice>
    <Varilla n={2} />
    <Panel i="ordenes" ancho={890} x={236} y={552} w={900} h={486} cx={66} cy={8} escala={1.72} />
  </Piso>
);
const Obra: Lamina = () => (
  <Piso n={3}>
    <Spray y={70} size={126}>Llega, y queda<br />anotado dónde.</Spray>
    <Panel i="obras" ancho={890} x={-30} y={556} w={864} h={474} cx={128} cy={34} escala={1.5} />
    <Dice y={1076} w={800}>Cada bolsa y cada kilo, en su obra. Con la compra de la que salió.</Dice>
    <Varilla n={3} />
  </Piso>
);
const Plata: Lamina = () => (
  <Piso n={4}>
    <Spray y={70} size={126}>Y el cheque<br />no sorprende.</Spray>
    <Dice y={364} w={900}>El mismo sistema avisa qué vence y cuándo.</Dice>
    <Panel i="cheques" ancho={392} x={190} y={592} w={700} h={392} cx={12} cy={78} escala={1.9} />
    <Varilla n={4} />
    <Dice y={1238} w={930} style={{fontSize: 32, fontWeight: 560}}>Pantallas del demo de Ceyba Interno, con datos ficticios.</Dice>
  </Piso>
);
const Cierre: Lamina = () => (
  <Piso n={5}>
    <Varilla n={5} />
    <Spray y={66} size={150}>¿Qué te enterás<br />siempre tarde?</Spray>
    <Dice y={408} w={910} style={{fontSize: 45}}>En una constructora es el hierro. En tu negocio tiene otro nombre, y también se puede ver venir.</Dice>
    <Marca color={T} uno size={48} style={{position: 'absolute', left: M, top: 606}} />
  </Piso>
);
export const laminas: Lamina[] = [Tapa, Alerta, Pedido, Obra, Plata, Cierre];
