// Portadas de las destacadas (1080×1920). El perfil muestra un círculo: el objeto va en el centro y sin texto, porque el nombre ya va abajo.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Grano} from './base';

const f = (n: string) => staticFile(`estudio/feed/destacadas/${n}.png`);
const Objeto: React.FC<{fondo: string; n: string; w: number; x?: number; y?: number; r?: number}> = ({fondo, n, w, x = 0, y = 0, r = 0}) => (
  <AbsoluteFill style={{background: fondo, alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
    <Img src={f(n)} style={{width: w, flex: 'none', transform: `translate(${x}px, ${y}px) rotate(${r}deg)`, filter: 'drop-shadow(0 26px 26px rgba(20,8,40,.34))'}} />
    <Grano o={0.1} />
  </AbsoluteFill>
);
const Pantalla: React.FC = () => (
  <AbsoluteFill style={{background: '#FF7A59', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{position: 'relative', width: 390, height: 642, transform: 'rotate(6deg)', filter: 'drop-shadow(0 26px 26px rgba(60,8,20,.34))'}}>
      <div style={{position: 'absolute', left: '21%', top: '4%', width: '74%', height: '93%', borderRadius: 34, overflow: 'hidden', background: '#012B3D'}}><Img src={staticFile('estudio/feed/ceyba/inicio.png')} style={{width: '100%'}} /></div>
      <Img src={staticFile('estudio/feed/fantasma/mano.png')} style={{position: 'absolute', width: '100%'}} />
    </div>
  </AbsoluteFill>
);
export const DESTACADAS: Record<string, React.FC> = {
  nosotros: () => <Objeto fondo="#D2F03C" n="mate" w={470} />,
  proyectos: Pantalla,
  servicios: () => <Objeto fondo="#FFC93C" n="llave" w={1350} x={300} y={170} r={8} />,
  automatizacion: () => <Objeto fondo="#F1E9DA" n="robot" w={395} r={-5} />,
  clientes: () => <Objeto fondo="#5B2FD3" n="timbre" w={600} r={-4} />,
  contacto: () => <Objeto fondo="#8FD3F0" n="telefono" w={580} r={5} />,
};
