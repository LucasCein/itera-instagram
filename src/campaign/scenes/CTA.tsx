import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F, ease, hit, tw} from '../theme';
import {Kinetic} from '../components/Kinetic';
import {Logo3D} from '../components/Logo';
import {Cursor} from '../components/Cursor';
import {Grain, Lights, Vignette} from '../components/Backdrop';

// ESCENA 6 · LLAMADA A LA ACCIÓN (21.5-26 s)
// Toma la frase de la web ("te pedimos que nos muestres cómo la resolvés hoy").
export const CTA_CLICK = 165;

export const CTA: React.FC = () => {
  const f = useCurrentFrame();
  const ry = interpolate(f, [0, 60, 270], [95, -14, -24], {easing: ease.out, extrapolateRight: 'clamp'});
  const rx = 14 + Math.sin(f / 40) * 3;
  const logoIn = tw(f, 0, 50, 0, 1, ease.out);
  const btn = tw(f, 104, 130, 0, 1, ease.back);
  const click = hit(f, CTA_CLICK, 3, 12);
  const ripple = f >= CTA_CLICK ? tw(f, CTA_CLICK, CTA_CLICK + 30, 0, 1, ease.out) : -1;
  const cx = interpolate(f, [126, 162], [980, 640], {easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cy = interpolate(f, [126, 162], [1620, 1250], {easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cursorOut = tw(f, 200, 220);
  const glow = hit(f, CTA_CLICK, 2, 40);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Lights base={C.ink} lights={[
        {x: 540, y: 520, r: 560, color: 'rgba(102,58,218,0.5)', drift: 25},
        {x: 540, y: 1240, r: 520 + glow * 200, color: `rgba(142,107,255,${0.18 + glow * 0.3})`, drift: 10},
        {x: 900, y: 1700, r: 500, color: 'rgba(56,32,120,0.5)'},
      ]} />

      {/* órbitas como en la portada de la web */}
      <AbsoluteFill style={{perspective: 1200}}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: 540 - (260 + i * 110), top: 540 - (260 + i * 110), width: (260 + i * 110) * 2,
            height: (260 + i * 110) * 2, borderRadius: '50%', border: `3px solid rgba(201,184,255,${0.34 - i * 0.07})`,
            transform: `rotateX(62deg) rotateZ(${f * (0.3 + i * 0.12)}deg) scale(${tw(f, 4 + i * 6, 50 + i * 6, 0.4, 1)})`, opacity: tw(f, 4 + i * 6, 40 + i * 6)}}>
            <div style={{position: 'absolute', left: '50%', top: -6, width: 12, height: 12, borderRadius: 6, background: C.lilac,
              boxShadow: `0 0 16px ${C.glow}`}} />
          </div>
        ))}
      </AbsoluteFill>

      <div style={{position: 'absolute', left: 0, right: 0, top: 395, display: 'flex', justifyContent: 'center', perspective: 1100,
        opacity: logoIn}}>
        <div style={{transform: `translateY(${Math.sin(f / 30) * 8}px) scale(${0.6 + logoIn * 0.4})`, filter: 'drop-shadow(0 40px 50px rgba(0,0,0,0.5))'}}>
          <Logo3D size={290} rx={rx} ry={ry} depth={20} shine={tw(f, 50, 90, 0, 1, ease.soft)} />
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 790}}>
        <Kinetic start={24} stagger={4} size={98} align="center" weight={780} lines={['Mostranos cómo', 'lo hacés hoy.']} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1035}}>
        <Kinetic start={58} stagger={3} size={70} align="center" accent={C.lilac} lines={['*y te decimos qué automatizar.*']} />
      </div>

      {/* botón */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1180, display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', transform: `scale(${btn * (1 - click * 0.06)})`, opacity: tw(f, 104, 112)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '30px 54px', borderRadius: 80,
            background: `linear-gradient(180deg, #FFFFFF, #EFE9FF)`, color: C.deep, fontFamily: F.sans, fontWeight: 780, fontSize: 46,
            letterSpacing: '-0.02em', boxShadow: `0 20px 60px rgba(102,58,218,${0.45 + glow * 0.4}), inset 0 -4px 0 rgba(56,32,120,0.12)`}}>
            Escribinos por DM
            <svg width={44} height={44} viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke={C.violet} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"
              transform={`translate(${click * 4} 0)`} /></svg>
          </div>
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 1360, textAlign: 'center', fontFamily: F.sans, fontSize: 32,
        color: 'rgba(255,255,255,0.62)', fontWeight: 500, letterSpacing: '0.01em', opacity: tw(f, 130, 150),
        transform: `translateY(${(1 - tw(f, 130, 150)) * 20}px)`}}>
        @iteraconsultora · <span style={{color: 'rgba(255,255,255,0.85)'}}>Salta, Argentina</span>
      </div>

      {f >= 126 && (
        <div style={{opacity: 1 - cursorOut}}>
          <Cursor x={cx} y={cy} click={click} ripple={ripple} size={70} />
        </div>
      )}
      <Vignette strength={0.5} />
      <Grain />
    </AbsoluteFill>
  );
};
