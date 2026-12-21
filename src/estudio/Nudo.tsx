import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../brand';

// «El nudo» — Reel 3D abstracto (estilo 3). El 3D sale de Blender (scripts/estudio/nudo.py → PNG en
// public/estudio/nudo/NNNN.png, sin commitear); acá se suma la tipografía.
export const NUDO_FPS = 24;
export const NUDO_DURATION = 264;

const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inn = Easing.bezier(0.7, 0, 0.84, 0);
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

const Mask: React.FC<{t: number; a: number; b: number; top: number; style: React.CSSProperties; children: React.ReactNode}> = ({t, a, b, top, style, children}) => {
  if (t < a - 0.05 || t > b + 0.6) return null;
  const y = tw(t, a, a + 0.65, 115, 0) + tw(t, b, b + 0.45, 0, -115, inn);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, overflow: 'hidden', textAlign: 'center', paddingBottom: 16}}>
      <div style={{transform: `translateY(${y}%)`, ...style}}>{children}</div>
    </div>
  );
};

export const Nudo: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const ink = '#140E26';
  return (
    <AbsoluteFill style={{background: '#E9E2FA'}}>
      <Img src={staticFile(`estudio/nudo/${String(f).padStart(4, '0')}.png`)} style={{width: 1080, height: 1920}} />
      {/* velo claro arriba y abajo para la tipografía */}
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(244,240,252,0.93) 0%, rgba(244,240,252,0.6) 16%, rgba(244,240,252,0) 30%, rgba(244,240,252,0) 70%, rgba(244,240,252,0.8) 100%)',
        opacity: tw(t, 0, 0.4)}} />
      <Mask t={t} a={0.25} b={2.3} top={230} style={{fontFamily: SANS, fontWeight: 700, fontSize: 96, letterSpacing: -4, color: ink, lineHeight: 1}}>
        ¿Tu negocio
      </Mask>
      <Mask t={t} a={0.4} b={2.35} top={335} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 132, color: '#4B23C9', lineHeight: 1}}>
        es un nudo?
      </Mask>
      <Mask t={t} a={3.0} b={5.6} top={1500} style={{fontFamily: SANS, fontWeight: 700, fontSize: 92, letterSpacing: -4, color: ink, lineHeight: 1}}>
        Lo desenredamos.
      </Mask>
      <Mask t={t} a={6.6} b={99} top={1430} style={{fontFamily: SANS, fontWeight: 700, fontSize: 120, letterSpacing: -5, color: ink, lineHeight: 1}}>
        Ítera
      </Mask>
      <Mask t={t} a={6.9} b={99} top={1565} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 72, color: '#4B23C9', lineHeight: 1.05}}>
        Sistemas a medida<br />que ordenan tu negocio.
      </Mask>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1745, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 38,
        color: ink, opacity: tw(t, 7.5, 8.1)}}>
        @iteraconsultora
      </div>
    </AbsoluteFill>
  );
};
