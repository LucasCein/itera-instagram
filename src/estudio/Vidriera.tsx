import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../brand';
import {createVidriera, ORDERS} from './vidriera-scene.js';

// «Tu vidriera no cierra» — Reel de estilo 1 (motion tecnológico premium, 3D en Three.js).
// 20:00: el local baja la persiana. La tienda online, no: los pedidos siguen entrando toda la noche
// y a la mañana están apilados esperando. Servicio: tiendas online a medida.
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});

export const VIDRIERA_FPS = 30;
export const VIDRIERA_DURATION = 13 * VIDRIERA_FPS;

const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const MONO = '"IBM Plex Mono", monospace';
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inn = Easing.bezier(0.7, 0, 0.84, 0);
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// línea de texto que sube desde una máscara y se va hacia arriba
const Line: React.FC<{t: number; a: number; b: number; children: React.ReactNode; style: React.CSSProperties; top: number; delay?: number}> = ({
  t, a, b, children, style, top, delay = 0,
}) => {
  if (t < a + delay - 0.05 || t > b + 0.6) return null;
  const y = tw(t, a + delay, a + delay + 0.7, 110, 0) + tw(t, b + delay * 0.5, b + delay * 0.5 + 0.45, 0, -110, inn);
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top, overflow: 'hidden', paddingBottom: 14}}>
      <div style={{transform: `translateY(${y}%)`, ...style}}>{children}</div>
    </div>
  );
};

export const Vidriera: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = f / fps;
  const ref = useRef<HTMLCanvasElement>(null);
  const sc = useRef<ReturnType<typeof createVidriera> | null>(null);
  useLayoutEffect(() => () => { sc.current?.dispose(); sc.current = null; }, []);
  useLayoutEffect(() => {
    if (!ref.current) return;
    if (!sc.current) sc.current = createVidriera(ref.current, width, height);
    sc.current.render(t);
  });
  const night = tw(t, 1.2, 2.8, 0, 1) * (1 - tw(t, 8.4, 10.0, 0, 1));
  const ink = night > 0.5 ? '#FFFFFF' : '#140E26';
  // reloj: 20:00 → horas de los pedidos → 08:00
  let clock = '20:00';
  for (const o of ORDERS) if (t >= o.at) clock = o.hour;
  if (t > 8.7) clock = '08:00';
  const count = ORDERS.filter((o) => t >= o.at).length;
  return (
    <AbsoluteFill style={{background: '#EEE8FA'}}>
      <canvas ref={ref} width={width} height={height} style={{width, height, display: 'block'}} />
      {/* viñeta suave para darle profundidad de lente */}
      <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 45%, transparent 55%, rgba(12,8,24,0.28) 100%)'}} />
      {/* velo inferior para que la tipografía respire sobre el 3D */}
      <AbsoluteFill style={{background: `linear-gradient(to top, rgba(18,12,38,${0.85 * night}) 0%, rgba(18,12,38,${0.6 * night}) 22%, transparent 38%)`}} />
      <AbsoluteFill style={{background: `linear-gradient(to top, rgba(238,232,250,${0.92 * (1 - night)}) 0%, rgba(238,232,250,${0.7 * (1 - night)}) 24%, transparent 40%)`}} />
      {/* reloj de la noche, arriba */}
      <div style={{position: 'absolute', left: 80, top: 190, fontFamily: MONO, fontSize: 28, letterSpacing: 2, color: ink, opacity: 0.75 * tw(t, 0.2, 0.6)}}>
        {t < 2.6 ? 'LOCAL' : 'TIENDA ONLINE'}
      </div>
      <div style={{position: 'absolute', right: 80, top: 168, fontFamily: SANS, fontWeight: 300, fontSize: 72, color: ink,
        fontVariantNumeric: 'tabular-nums', opacity: tw(t, 0.2, 0.6)}}>
        {clock}
      </div>
      {count > 0 && t < 11 && (
        <div style={{position: 'absolute', right: 80, top: 262, fontFamily: MONO, fontSize: 26, letterSpacing: 1.5, color: '#2EDB8F',
          opacity: 1 - tw(t, 10.4, 10.9)}}>
          {count} {count === 1 ? 'PEDIDO' : 'PEDIDOS'} NUEVOS
        </div>
      )}
      {/* titulares */}
      <Line t={t} a={0.25} b={2.4} top={1480} style={{fontFamily: SANS, fontWeight: 700, fontSize: 104, letterSpacing: -4, color: ink, lineHeight: 1}}>
        Bajás la persiana.
      </Line>
      <Line t={t} a={2.9} b={4.6} top={1440} style={{fontFamily: SANS, fontWeight: 700, fontSize: 96, letterSpacing: -4, color: '#FFFFFF', lineHeight: 1}}>
        Tu tienda online
      </Line>
      <Line t={t} a={2.9} b={4.6} top={1550} delay={0.12} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 120, color: '#B9A2FF', lineHeight: 1}}>
        sigue abierta.
      </Line>
      <Line t={t} a={5.0} b={8.3} top={1530} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 86, maxWidth: 520, color: '#FFFFFF', lineHeight: 1}}>
        y vende aunque<br />no estés.
      </Line>
      {/* cierre */}
      <Line t={t} a={10.0} b={99} top={1300} style={{fontFamily: SANS, fontWeight: 700, fontSize: 110, letterSpacing: -5, color: '#140E26', lineHeight: 1}}>
        Tu vidriera
      </Line>
      <Line t={t} a={10.0} b={99} top={1415} delay={0.12} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 132, color: '#663ADA', lineHeight: 1}}>
        no cierra.
      </Line>
      <div style={{position: 'absolute', left: 80, right: 80, top: 1610, display: 'flex', alignItems: 'center', gap: 22,
        opacity: tw(t, 10.9, 11.5), transform: `translateY(${tw(t, 10.9, 11.6, 24, 0)}px)`}}>
        <svg viewBox="0 0 48 48" width={64} height={64}>
          <g fill="none" strokeWidth={8} strokeLinejoin="round">
            <path d="M5 31V19l13-13h14L19 19v10" stroke="#663ADA" />
            <path d="M43 17v12L30 42H16l13-13V19" stroke="#382078" />
          </g>
        </svg>
        <div style={{fontFamily: SANS, color: '#140E26'}}>
          <div style={{fontWeight: 700, fontSize: 40}}>Tiendas online a medida</div>
          <div style={{fontFamily: MONO, fontSize: 26, letterSpacing: 1.5, opacity: 0.7, marginTop: 4}}>ÍTERA · @iteraconsultora</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
