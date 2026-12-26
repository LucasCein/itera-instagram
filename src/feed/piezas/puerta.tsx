// «Abierto» · publicidad conceptual · escena 3D (scripts/feed/puerta.py): el local tiene todo, menos el picaporte.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Lamina, M, Marca, SANS, SERIF} from '../base';

const Unica: Lamina = () => (
  <AbsoluteFill style={{background: '#E59F85'}}>
    <Img src={staticFile('estudio/feed/puerta.png')} style={{width: 1080, height: 1350}} />
    <div style={{position: 'absolute', left: M, top: 66, color: '#3A1410'}}>
      <div style={{fontFamily: SANS, fontWeight: 780, fontSize: 118, lineHeight: 0.96, letterSpacing: -6}}>Está abierto.</div>
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 124, lineHeight: 1, letterSpacing: -2}}>¿Y cómo entro?</div>
    </div>
    <div style={{position: 'absolute', left: M, top: 420, width: 196, fontFamily: SANS, fontWeight: 620, fontSize: 32, lineHeight: 1.18, letterSpacing: -0.8, color: '#3A1410'}}>
      Así se siente una página sin un botón para escribirte.
    </div>
    <Marca color="#fff" uno style={{position: 'absolute', right: M, top: 640}} size={44} />
  </AbsoluteFill>
);
export const laminas: Lamina[] = [Unica];
