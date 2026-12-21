import React from 'react';
import {E, tw} from './tiempo';
import {SANS} from './tipografia';

// Isotipo real de Ítera (dos trazos). Se dibuja con stroke-dashoffset.
export const ISO_A = 'M5 31V19l13-13h14L19 19v10';
export const ISO_B = 'M43 17v12L30 42H16l13-13V19';

/** Firma de marca del cierre: isotipo que se dibuja + «Ítera», servicio y CTA en píldora.
 *  Variar el tratamiento según el video (claro/oscuro, posición), nunca la marca ni el CTA. */
export const CierreItera: React.FC<{t: number; a: number; servicio: string; cta?: string; top?: number; oscuro?: boolean}> = ({
  t, a, servicio, cta = 'Escribinos por DM · @iteraconsultora', top = 1515, oscuro = false,
}) => {
  const tinta = oscuro ? '#F4F0FC' : '#140E26';
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: tw(t, a, a + 0.4), transform: `translateY(${tw(t, a, a + 0.6, 30, 0)}px)`}}>
        <svg viewBox="0 0 48 48" width={92} height={92} style={{overflow: 'visible'}}>
          <g fill="none" strokeWidth={8} strokeLinejoin="round">
            <path d={ISO_A} stroke={oscuro ? '#9D7BFF' : '#663ADA'} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, a, a + 0.6, 0, 1, E.io)} />
            <path d={ISO_B} stroke={oscuro ? '#C9B3FF' : '#382078'} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, a + 0.15, a + 0.75, 0, 1, E.io)} />
          </g>
        </svg>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 84, letterSpacing: -3, color: tinta}}>Ítera</div>
      </div>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: tinta, marginTop: 18, opacity: tw(t, a + 0.4, a + 0.8)}}>{servicio}</div>
      <div style={{marginTop: 28, padding: '22px 44px', borderRadius: 60, background: '#663ADA', color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 36,
        boxShadow: '0 18px 40px rgba(102,58,218,0.35)', opacity: tw(t, a + 0.7, a + 1.1), transform: `scale(${tw(t, a + 0.7, a + 1.2, 0.85, 1, E.back)})`}}>
        {cta}
      </div>
    </div>
  );
};
