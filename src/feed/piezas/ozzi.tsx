// «Bienvenidos, Ozzi»: una sola media tejida que cruza las cuatro láminas, del puño a la puntera. La tienda aparece apoyada sobre el tejido.
// Media: scripts/feed/media.py (el logo y el koala son de Ozzi, pasados a puntos). Pantallas: capturas de www.ozzisocks.com del 28/12/2026.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Grano, Marca, SANS, W, type Lamina} from '../base';

const VERDE = '#B7D07C';
const TINTA = '#262522';

const Base: React.FC<{n: number; children?: React.ReactNode}> = ({n, children}) => (
  <AbsoluteFill style={{background: VERDE, overflow: 'hidden', fontFamily: SANS, color: TINTA}}>
    <Img src={staticFile('estudio/feed/ozzi/media.png')} style={{position: 'absolute', left: -W * n, top: 0, width: W * 4}} />
    {children}
    <Grano o={0.08} />
  </AbsoluteFill>
);
const Texto: React.FC<{w: number; y?: number; children: React.ReactNode}> = ({w, y = 1062, children}) => (
  <div style={{position: 'absolute', left: 70, top: y, width: w, fontWeight: 700, fontSize: 46, lineHeight: 1.18, letterSpacing: -1.1}}>{children}</div>
);
const Celular: React.FC<{src: string; x: number; y: number; w?: number; giro: number}> = ({src, x, y, w = 420, giro}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${giro}deg)`, padding: 12, borderRadius: 62, background: '#141412',
    boxShadow: 'inset 0 0 0 2px #55534c, 10px 26px 44px rgba(24,32,8,.48), 3px 6px 10px rgba(24,32,8,.4)'}}>
    <Img src={staticFile(src)} style={{display: 'block', width: '100%', borderRadius: 50}} />
  </div>
);

const Puno: Lamina = () => (
  <Base n={0}>
    <Texto w={640}>Una marca de medias con tienda online nueva.</Texto>
    <div style={{position: 'absolute', left: 70, top: 1200, fontWeight: 500, fontSize: 38, letterSpacing: -0.6}}>@ozzisocks</div>
    <Marca color={TINTA} uno size={40} style={{position: 'absolute', right: 70, top: 1200}} />
  </Base>
);
const Elegir: Lamina = () => (
  <Base n={1}>
    <Celular src="projects/ozzi-catalogo.jpg" x={560} y={424} giro={4} />
    <Texto w={440}>Urbanas, deportivas y soquetes, con filtros y favoritos.</Texto>
  </Base>
);
const Combinar: Lamina = () => (
  <Base n={2}>
    <Celular src="projects/ozzi-pack.jpg" x={560} y={424} giro={-4} />
    <Texto w={450}>El pack de dos o tres pares lo arma cada uno a su gusto.</Texto>
  </Base>
);
const Puntera: Lamina = () => (
  <Base n={3}>
    <Texto w={900}>Pasá a conocerla:<br />www.ozzisocks.com</Texto>
    <div style={{position: 'absolute', left: 70, top: 1208, display: 'flex', alignItems: 'center', gap: 16, fontWeight: 500, fontSize: 36, letterSpacing: -0.6}}>La tienda la hicimos en <Marca color={TINTA} uno size={38} /></div>
  </Base>
);

export const laminas: Lamina[] = [Puno, Elegir, Combinar, Puntera];
