// Componentes para animar recursos de Nano Banana (estudio-ia) como capas, no como diapositivas con zoom:
// cámara con paralaje real entre planos, máscaras que revelan, recortes con volumen, sombra y brillo.
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export type Camara = {
  /** zoom inicial y final del plano */ z0?: number; z1?: number;
  /** desplazamiento en px (x, y) al final */ dx?: number; dy?: number;
  /** cuadros que dura el movimiento */ dur?: number;
};

/**
 * Plano de fondo. "profundidad" multiplica el movimiento de cámara: los planos lejanos se mueven menos que
 * los cercanos, así aparece el paralaje entre capas (fondo, recortes y UI).
 */
export const Plano: React.FC<{src: string; camara?: Camara; profundidad?: number; desenfoque?: number;
  gradacion?: string; style?: React.CSSProperties}> = ({src, camara = {}, profundidad = 1, desenfoque = 0, gradacion, style}) => {
  const f = useCurrentFrame();
  const {z0 = 1.08, z1 = 1.18, dx = 0, dy = -40, dur = 360} = camara;
  const t = interpolate(f, [0, dur], [0, 1], {...clamp, easing: Easing.bezier(0.33, 0, 0.2, 1)});
  const z = 1 + ((z0 - 1) + (z1 - z0) * t) * profundidad;
  return (
    <AbsoluteFill style={{overflow: 'hidden', ...style}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover',
        transform: `translate(${dx * t * profundidad}px, ${dy * t * profundidad}px) scale(${z})`,
        filter: [desenfoque ? `blur(${desenfoque}px)` : '', gradacion ?? ''].join(' ') || undefined}} />
    </AbsoluteFill>
  );
};

/** Máscara que revela su contenido: rendija (persiana), iris (círculo) o barrido diagonal. */
export const Revelar: React.FC<{tipo: 'rendija' | 'iris' | 'diagonal'; desde: number; dur: number;
  cx?: number; cy?: number; children: React.ReactNode; invertir?: boolean; z?: number}> = ({tipo, desde, dur, cx = 50, cy = 50, children, invertir, z}) => {
  const f = useCurrentFrame();
  let p = interpolate(f, [desde, desde + dur], [0, 1], {...clamp, easing: Easing.bezier(0.7, 0, 0.2, 1)});
  if (invertir) p = 1 - p;
  let clip: string;
  if (tipo === 'rendija') clip = `inset(${50 - p * 50}% 0 ${50 - p * 50}% 0)`;
  else if (tipo === 'iris') clip = `circle(${p * 120}% at ${cx}% ${cy}%)`;
  else clip = `polygon(0 0, ${p * 220}% 0, ${p * 220 - 100}% 100%, 0 100%)`;
  return <AbsoluteFill style={{clipPath: clip, zIndex: z}}>{children}</AbsoluteFill>;
};

/**
 * Recorte (PNG con transparencia) con entrada en 3D, flotación, sombra de contacto y un brillo
 * que barre solo la silueta del objeto (máscara con el mismo PNG).
 */
export const Recorte: React.FC<{src: string; x: number; y: number; ancho: number; entra: number;
  desde?: 'abajo' | 'arriba' | 'izquierda' | 'derecha'; giro?: number; flota?: number; brillo?: number;
  sombra?: boolean; z?: number}> = ({src, x, y, ancho, entra, desde = 'abajo', giro = 18, flota = 10, brillo, sombra = true, z = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - entra, fps, config: {damping: 14, stiffness: 90, mass: 0.9}});
  const lejos = 2000;
  if (f < entra) return null;
  const [ox, oy] = {abajo: [0, lejos], arriba: [0, -lejos], izquierda: [-lejos, 0], derecha: [lejos, 0]}[desde];
  const vaiven = Math.sin((f - entra) / 38) * flota * s;
  const ry = (1 - s) * giro * (desde === 'izquierda' ? -1 : 1) + Math.sin((f - entra) / 55) * 3;
  const rx = (1 - s) * giro * 0.6;
  const url = staticFile(src);
  const pb = brillo === undefined ? -1 : interpolate(f, [brillo, brillo + 40], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: ancho, transform: `translate(-50%, -50%) translate(${ox * (1 - s)}px, ${oy * (1 - s) + vaiven}px)`,
      perspective: 1400, zIndex: z}}>
      {sombra && (
        <div style={{position: 'absolute', left: '12%', right: '12%', bottom: -ancho * 0.05, height: ancho * 0.08, borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(10,6,25,0.45), transparent)', transform: `scale(${1 - vaiven / 120})`,
          opacity: s, filter: 'blur(6px)'}} />
      )}
      <div style={{position: 'relative', transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, transformStyle: 'preserve-3d'}}>
        <Img src={url} style={{width: '100%', display: 'block', filter: `drop-shadow(0 ${30 * s}px ${40 * s}px rgba(20,10,50,0.28))`}} />
        {pb > 0 && pb < 1 && (
          <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', WebkitMaskImage: `url(${url})`, WebkitMaskSize: '100% 100%',
            background: `linear-gradient(110deg, transparent ${pb * 160 - 40}%, rgba(255,255,255,0.7) ${pb * 160 - 22}%, transparent ${pb * 160 - 4}%)`}} />
        )}
      </div>
    </div>
  );
};

/** Barrido de luz cálida sobre toda la escena (ej. luz que entra por una persiana). */
export const HazDeLuz: React.FC<{desde: number; dur: number; color?: string; angulo?: number}> = ({desde, dur, color = 'rgba(255,190,120,0.35)', angulo = 115}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [desde, desde + dur], [-0.4, 1.4], clamp);
  return <AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none',
    background: `linear-gradient(${angulo}deg, transparent ${p * 100 - 25}%, ${color} ${p * 100}%, transparent ${p * 100 + 25}%)`}} />;
};
