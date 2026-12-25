// Historias de Instagram (1080×1920, 7 s, sin sonido): dos por día, se publican solas como imagen. Los datos van en
// historias/AAAA-MM-DD.json y el fondo sale de las escenas 3D ya renderizadas. Lo importante queda entre y=250 e y=1580
// (Instagram tapa el resto) y cada historia se ve completa sin stickers (la API no los admite).
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../brand';
import {E, ISO_A, ISO_B, SANS, SERIF, tw} from '../estudio/lib';

export type HistoriaProps = {
  dir: string; desde: number; hasta: number; cada?: number; // cuadros de fondo; `cada` = cuadros de video por cuadro de fondo
  tono: 'oscuro' | 'claro';
  velo?: string; // rgb del velo
  fuerzaVelo?: number; // 0 a 1: menos velo cuando el fondo ya deja lugar al texto
  lineas: {texto: string; serif?: boolean; size: number; color?: string; aire?: number}[];
  top: number;
  lista?: string[]; topLista?: number;
  pie?: string; topPie?: number;
  alinear?: 'izq' | 'centro';
  lado?: 'arriba' | 'abajo'; // dónde está el texto (y el velo)
  mensaje?: {titulo: string; texto: string; hora: string}; topMensaje?: number; // globo de chat listo para copiar
};

const Firma: React.FC<{tinta: string; oscuro: boolean}> = ({tinta, oscuro}) => (
  <div style={{position: 'absolute', left: 76, top: 262, display: 'flex', alignItems: 'center', gap: 14}}>
    <svg viewBox="0 0 48 48" width={52} height={52}>
      <g fill="none" strokeWidth={8} strokeLinejoin="round">
        <path d={ISO_A} stroke={oscuro ? '#9D7BFF' : '#663ADA'} />
        <path d={ISO_B} stroke={oscuro ? '#C9B3FF' : '#382078'} />
      </g>
    </svg>
    <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 46, letterSpacing: -1.6, color: tinta}}>Ítera</span>
  </div>
);

export const Historia: React.FC<HistoriaProps> = ({dir, desde, hasta, cada = 1, tono, velo, fuerzaVelo = 1, lineas, top, lista, topLista = 1000, pie, topPie = 1480, alinear = 'izq', lado = 'arriba', mensaje, topMensaje = 760}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const f = Math.min(hasta, desde + Math.floor(frame / cada));
  const oscuro = tono === 'oscuro';
  const tinta = oscuro ? '#FBF6EC' : '#1B1226';
  const v = velo ?? (oscuro ? '10,8,18' : '248,243,235');
  const centro = alinear === 'centro';
  return (
    <AbsoluteFill style={{background: `rgb(${v})`}}>
      <Img src={staticFile(`${dir}/${String(f).padStart(4, '0')}.png`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      {lado === 'arriba'
        ? <AbsoluteFill style={{opacity: fuerzaVelo, background: `linear-gradient(to bottom, rgba(${v},0.92) 0%, rgba(${v},0.8) 34%, rgba(${v},0) 60%)`}} />
        : <AbsoluteFill style={{opacity: fuerzaVelo, background: `linear-gradient(to top, rgba(${v},0.95) 0%, rgba(${v},0.84) 40%, rgba(${v},0) 66%), linear-gradient(to bottom, rgba(${v},0.75) 0%, rgba(${v},0) 26%)`}} />}
      {lista && <AbsoluteFill style={{opacity: fuerzaVelo, background: `linear-gradient(to top, rgba(${v},0.94) 0%, rgba(${v},0.86) ${100 - (topLista / 19.2)}%, rgba(${v},0) ${116 - topLista / 19.2}%)`}} />}
      <Firma tinta={tinta} oscuro={oscuro} />
      <div style={{position: 'absolute', left: 76, right: 76, top, textAlign: centro ? 'center' : 'left'}}>
        {lineas.map((l, i) => {
          const k = tw(t, 0.15 + i * 0.22, 0.65 + i * 0.22, 0, 1, E.out);
          return (
            <div key={i} style={{overflow: 'hidden', paddingBottom: l.size * 0.14, marginBottom: -l.size * 0.1, marginTop: l.aire ?? 0}}>
              <div style={{transform: `translateY(${(1 - k) * 110}%)`, fontFamily: l.serif ? SERIF : SANS, fontStyle: l.serif ? 'italic' : 'normal', fontWeight: l.serif ? 400 : 750,
                fontSize: l.size, lineHeight: 1.04, whiteSpace: 'nowrap', letterSpacing: l.serif ? -1 : -l.size * 0.045, color: l.color ?? tinta}}>{l.texto}</div>
            </div>
          );
        })}
      </div>
      {mensaje && (
        <div style={{position: 'absolute', left: 76, right: 76, top: topMensaje, opacity: tw(t, 0.9, 1.3), background: '#FFFDF8', borderRadius: '44px 44px 44px 10px', padding: '46px 52px 34px', boxShadow: '0 40px 90px rgba(20,10,4,.38)', fontFamily: SANS, color: '#1B1226'}}>
          <div style={{fontWeight: 700, fontSize: 38, letterSpacing: -0.8, color: '#663ADA', marginBottom: 18}}>{mensaje.titulo}</div>
          <div style={{fontWeight: 500, fontSize: 56, lineHeight: 1.24, letterSpacing: -1.4, whiteSpace: 'pre-line'}}>{mensaje.texto}</div>
          <div style={{textAlign: 'right', fontWeight: 500, fontSize: 32, color: '#7A7287', marginTop: 10}}>{mensaje.hora}</div>
        </div>
      )}
      {lista && (
        <div style={{position: 'absolute', left: 76, right: 76, top: topLista}}>
          {lista.map((x, i) => {
            const k = tw(t, 1.3 + i * 0.35, 1.7 + i * 0.35, 0, 1, E.out);
            return (
              <div key={x} style={{display: 'flex', alignItems: 'center', gap: 24, marginBottom: 22, opacity: k, transform: `translateX(${(1 - k) * -40}px)`, fontFamily: SANS, fontWeight: 650, fontSize: 50, letterSpacing: -1.4, color: tinta}}>
                <svg width={46} height={46} viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke={oscuro ? '#FFD79A' : '#663ADA'} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} /></svg>
                {x}
              </div>
            );
          })}
        </div>
      )}
      {pie && <div style={{position: 'absolute', left: 76, right: 76, top: topPie, textAlign: centro ? 'center' : 'left', opacity: tw(t, 2.6, 3.1), fontFamily: SANS, fontWeight: 650, fontSize: 44, letterSpacing: -1, color: tinta, textShadow: `0 2px 22px rgba(${v},0.9)`}}>{pie}</div>}
    </AbsoluteFill>
  );
};
