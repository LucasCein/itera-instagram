// Publicación de imagen para fechas festivas (1080×1350) sobre un cuadro de las escenas 3D propias.
// Datos en historias/festivas.json; salida: queue/AAAA-MM-DD/post.jpg (daily.mjs la publica tal cual).
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import '../brand';
import {ISO_A, ISO_B, SANS, SERIF} from '../estudio/lib';

export type FestivaProps = {img: string; corrimiento: number; velo: string; arriba: string; abajo: string; pie: string; acento: string};

export const Festiva: React.FC<FestivaProps> = ({img, corrimiento, velo, arriba, abajo, pie, acento}) => (
  <AbsoluteFill style={{background: `rgb(${velo})`}}>
    <Img src={staticFile(img)} style={{position: 'absolute', left: 0, top: corrimiento, width: 1080, height: 1920}} />
    <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(${velo},0.96) 0%, rgba(${velo},0.86) 24%, rgba(${velo},0) 44%, rgba(${velo},0) 80%, rgba(${velo},0.85) 100%)`}} />
    <div style={{position: 'absolute', left: 72, right: 60, top: 78, color: '#FFF8EC', whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: SANS, fontWeight: 750, fontSize: arriba.length > 20 ? 88 : 102, letterSpacing: -4, lineHeight: 1.05}}>{arriba}</div>
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 142, letterSpacing: -1.5, lineHeight: 1.02, color: acento}}>{abajo}</div>
    </div>
    <div style={{position: 'absolute', left: 72, right: 72, bottom: 62, display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#FFF8EC', fontFamily: SANS}}>
      <span style={{fontWeight: 600, fontSize: 38, letterSpacing: -0.8}}>{pie}</span>
      <span style={{display: 'flex', alignItems: 'center', gap: 14, fontWeight: 700, fontSize: 50, letterSpacing: -1.8}}>
        <svg viewBox="0 0 48 48" width={56} height={56}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#B49AFF" /><path d={ISO_B} stroke="#E2D6FF" /></g></svg>
        Ítera
      </span>
    </div>
  </AbsoluteFill>
);
