import React from 'react';
import {AbsoluteFill, Composition, registerRoot, Still} from 'remotion';
import {Feed, PIEZAS} from './index';
import {HISTORIAS, VIDEOS} from './historias';
import {DESTACADAS} from './destacadas';

const Historia: React.FC<{clave: string; claves?: string[]}> = ({clave}) => {
  const L = HISTORIAS[clave];
  if (!L) throw new Error(`No existe la historia ${clave}`);
  return <AbsoluteFill><L /></AbsoluteFill>;
};
const HistoriaVideo: React.FC<{clave: string}> = ({clave}) => { const {C} = VIDEOS[clave]; return <C />; };
const Destacada: React.FC<{nombre: string; nombres?: string[]}> = ({nombre}) => { const L = DESTACADAS[nombre]; return <L />; };
registerRoot(() => (
  <>
    <Still id="Feed" component={Feed} width={1080} height={1350} defaultProps={{pieza: 'puerta', lamina: 0, total: 1}}
      calculateMetadata={({props}) => ({props: {...props, total: PIEZAS[props.pieza]?.length ?? 0}})} />
    <Still id="Historia" component={Historia} width={1080} height={1920} defaultProps={{clave: Object.keys(HISTORIAS)[0], claves: [...Object.keys(HISTORIAS), ...Object.keys(VIDEOS)].sort()}} />
    <Composition id="HistoriaVideo" component={HistoriaVideo} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{clave: Object.keys(VIDEOS)[0]}}
      calculateMetadata={({props}) => ({durationInFrames: VIDEOS[props.clave]?.cuadros ?? 1})} />
    <Still id="Destacada" component={Destacada} width={1080} height={1920} defaultProps={{nombre: 'nosotros', nombres: Object.keys(DESTACADAS)}} />
  </>
));
