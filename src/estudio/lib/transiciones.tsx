import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, tw} from './tiempo';

// Transiciones MOTIVADAS: algo del plano saliente se convierte en el plano entrante. Prohibido el fundido genérico.

/** Ranura de luz horizontal que se abre y estalla (v2: el último resquicio de la persiana → el canto del teléfono).
 *  Sirve para cualquier «línea» que conecte dos mundos: borde de puerta, papel, horizonte, pantalla que se enciende. */
export const RanuraDeLuz: React.FC<{t: number; a: number; y?: number; color?: string}> = ({t, a, y = 1080, color = '#FFE2B8'}) => {
  const slit = tw(t, a, a + 0.3, 0, 1, E.out) * (1 - tw(t, a + 0.43, a + 0.78, 0, 1));
  const flash = tw(t, a + 0.28, a + 0.38) * (1 - tw(t, a + 0.38, a + 0.73));
  if (slit <= 0 && flash <= 0) return null;
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: y - 3, height: 6 + flash * 40, transform: `scaleX(${slit})`,
        background: `linear-gradient(90deg, transparent, ${color} 20%, #fff 50%, ${color} 80%, transparent)`,
        boxShadow: `0 0 ${40 + flash * 160}px ${10 + flash * 60}px rgba(255,214,160,${0.5 + flash * 0.4})`, opacity: slit}} />
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.35, mixBlendMode: 'screen'}} />
    </>
  );
};

/** Barrido diagonal de color de marca (cambio de capítulo editorial). */
export const Barrido: React.FC<{t: number; a: number; dur?: number; color?: string}> = ({t, a, dur = 0.7, color = '#663ADA'}) => {
  const k = tw(t, a, a + dur, 0, 1, E.io);
  if (k <= 0 || k >= 1) return null;
  const p = k * 240 - 70;
  return <AbsoluteFill style={{background: `linear-gradient(120deg, transparent ${p - 40}%, ${color} ${p - 20}%, ${color} ${p + 20}%, transparent ${p + 40}%)`}} />;
};

/** Iris: el plano entrante se abre desde un punto del saliente (un botón, una lámpara, una lente). */
export const Iris: React.FC<{t: number; a: number; x: number; y: number; dur?: number; children: React.ReactNode}> = ({t, a, x, y, dur = 0.8, children}) => {
  const r = tw(t, a, a + dur, 0, 2300, E.io);
  if (r <= 0) return null;
  return <AbsoluteFill style={{clipPath: `circle(${r}px at ${x}px ${y}px)`}}>{children}</AbsoluteFill>;
};
