import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Beto, pose} from './Beto';
import {brand} from '../brand';

// Hoja de personaje: poses y expresiones de Beto (sirve para revisar el muñeco y para mostrarlo).
const ROWS = [
  [{t: 'Tranquilo', p: pose({mouth: 'smile', rSh: 12, lSh: 12})},
   {t: 'Contento', p: pose({mouth: 'grin', browUp: 0.6, rSh: 140, rEl: 40, lSh: 20, headTilt: 6})},
   {t: 'Preocupado', p: pose({mouth: 'wavy', brow: 1, sweat: 1, look: [-0.6, -0.2], lSh: 40, lEl: 110, rSh: 40, rEl: 110})}],
  [{t: 'Pánico', p: pose({mouth: 'scream', mouthOpen: 1, brow: 1, browUp: 1, eyeSize: 1.35, sweat: 1, messy: 1, lSh: 160, lEl: 20, rSh: 160, rEl: 20})},
   {t: 'Aturdido', p: pose({mouth: 'o', blink: 0.5, messy: 1, headTilt: -12, look: [0.4, 0.4]})},
   {t: 'Canchero', p: pose({mouth: 'smile', blink: 0.45, browUp: 0.2, lean: -10, headTilt: -6, rSh: 100, rEl: 120, lSh: 30})}],
];
export const HojaBeto: React.FC = () => (
  <AbsoluteFill style={{background: '#F6E9E2'}}>
    <svg width={1080} height={1920}>
      {ROWS.map((row, r) => row.map((c, i) => (
        <g key={`${r}${i}`}>
          <Beto p={c.p} x={180 + i * 360} y={560 + r * 860} scale={0.62} />
          <text x={180 + i * 360} y={800 + r * 860} textAnchor="middle" fontFamily={brand.font} fontWeight={700} fontSize={34} fill="#26305E">{c.t}</text>
        </g>
      )))}
    </svg>
  </AbsoluteFill>
);
