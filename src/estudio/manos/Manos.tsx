import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {BUZZ, T} from './PantallaManos';

// «Manos ocupadas» — edición final (publicidad cinematográfica). El 3D viene de Blender
// (scripts/estudio/manos.py → public/estudio/manos/frames/NNNN.png, sin commitear); acá van la tipografía,
// los cortes, el cierre de marca, la voz (Gemini) y el sonido (scripts/estudio/manos_sound.py).
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});

export const MANOS_FPS = 24;
export const MANOS_DUR = 492; // 20,5 s
const FRAMES_3D = 384;
const FIN = 16.6;
// locución: [archivo, inicio en s]
const VOZ: [string, number][] = [['m1', 0.1], ['m2', 6.6], ['m3', 12.0], ['m4', 14.8]];

const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const MONO = '"IBM Plex Mono", monospace';
const E = {out: Easing.bezier(0.16, 1, 0.3, 1), in: Easing.bezier(0.7, 0, 0.84, 0), io: Easing.bezier(0.65, 0, 0.35, 1), back: Easing.bezier(0.34, 1.4, 0.64, 1)};
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = E.out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

const Rise: React.FC<{t: number; a: number; b?: number; words: string[]; style: React.CSSProperties; stagger?: number; align?: 'left' | 'center'}> = ({
  t, a, b = 99, words, style, stagger = 0.07, align = 'left',
}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: Number(style.fontSize ?? 96) * 0.26}}>
    {words.map((w, i) => (
      <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: '0.14em', marginBottom: '-0.14em'}}>
        <span style={{display: 'inline-block', ...style,
          transform: `translateY(${tw(t, a + i * stagger, a + i * stagger + 0.6, 135, 0) + tw(t, b + i * 0.03, b + i * 0.03 + 0.35, 0, -120, E.in)}%)`}}>{w}</span>
      </span>
    ))}
  </div>
);

const Etiqueta: React.FC<{t: number; a: number; b: number; children: React.ReactNode; dark?: boolean}> = ({t, a, b, children, dark}) => (
  <div style={{position: 'absolute', left: 84, top: 196, fontFamily: MONO, fontSize: 27, letterSpacing: 3, color: dark ? '#2A1B5E' : 'rgba(255,255,255,0.88)',
    opacity: tw(t, a, a + 0.3) * (1 - tw(t, b, b + 0.25)), transform: `translateX(${tw(t, a, a + 0.5, -24, 0)}px)`}}>{children}</div>
);

// grano de película: ruido SVG que se desplaza cada cuadro
const GRANO = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="256" height="256" filter="url(#n)"/></svg>')}`;
const LA = 'M5 31V19l13-13h14L19 19v10';
const LB = 'M43 17v12L30 42H16l13-13V19';

export const Manos: React.FC<{dir?: string; withAudio?: boolean}> = ({dir = 'estudio/manos/frames', withAudio = true}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const src = staticFile(`${dir}/${String(Math.min(f, FRAMES_3D - 1)).padStart(4, '0')}.png`);
  // sacudón de cuadro con cada vibración (solo antes de que Ítera responda)
  let shake = 0;
  for (const b of BUZZ) if (t > b && t < b + 0.42) shake = Math.sin(t * 160) * 3 * Math.sin(((t - b) / 0.42) * Math.PI);
  if (t > 5.95 && t < 6.3) shake = Math.sin(t * 140) * 6 * (1 - (t - 5.95) / 0.35);
  const cortes = [3.2, T.chat, T.agenda];
  const corte = cortes.reduce((m, c) => Math.max(m, t >= c ? 1 - tw(t, c, c + 0.2) : 0), 0);
  // iris del cierre desde el teléfono
  const iris = tw(t, FIN, FIN + 0.75, 0, 1, E.io);
  return (
    <AbsoluteFill style={{background: '#0B0817', overflow: 'hidden'}}>
      <Img src={src} style={{width: 1080, height: 1920, transform: `translate(${shake}px, ${shake * 0.6}px) scale(${1.01 + tw(t, 16, FIN + 0.8, 0, 0.04, E.io)})`, filter: `brightness(${1 + corte * 0.22})`}} />
      <AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'overlay', backgroundImage: `url("${GRANO}")`, backgroundSize: '256px 256px',
        backgroundPosition: `${(f * 73) % 256}px ${(f * 151) % 256}px`}} />
      <AbsoluteFill style={{background: 'radial-gradient(130% 90% at 50% 50%, transparent 55%, rgba(20,10,40,0.42) 100%)'}} />

      {/* 1 · suena y vuelve a sonar */}
      {t < 3.3 && (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(18,10,38,0.72) 0%, rgba(18,10,38,0) 32%)', opacity: tw(t, 0.1, 0.5)}} />
          <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(18,10,38,0.5) 0%, rgba(18,10,38,0) 16%)'}} />
          <Etiqueta t={t} a={0.2} b={3.0}>10:42 · MÍA ESTUDIO</Etiqueta>
          <div style={{position: 'absolute', left: 84, right: 84, top: 1530}}>
            <Rise t={t} a={0.05} b={3.0} words={['Suena.']} style={{fontFamily: SANS, fontWeight: 700, fontSize: 112, letterSpacing: -4, color: '#fff', lineHeight: 1}} />
            <Rise t={t} a={1.0} b={3.05} words={['Y', 'vuelve', 'a', 'sonar.']} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 118, color: '#D7C8FF', lineHeight: 1.02}} />
          </div>
        </>
      )}
      {/* 2 · manos ocupadas */}
      {t >= 3.2 && t < 6.25 && (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(18,10,38,0.7) 0%, rgba(18,10,38,0.25) 20%, rgba(18,10,38,0) 32%)'}} />
          <Etiqueta t={t} a={3.3} b={5.9}>8 MENSAJES SIN RESPONDER</Etiqueta>
          <div style={{position: 'absolute', left: 84, right: 84, top: 270}}>
            <Rise t={t} a={4.15} b={5.85} words={['Tenés', 'las', 'manos']} style={{fontFamily: SANS, fontWeight: 700, fontSize: 104, letterSpacing: -4, color: '#fff', lineHeight: 1}} />
            <Rise t={t} a={4.75} b={5.9} words={['ocupadas.']} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 132, color: '#D7C8FF', lineHeight: 1}} />
          </div>
        </>
      )}
      {/* 3 · Ítera responde */}
      {t >= T.chat && t < T.agenda + 0.05 && (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(18,10,38,0.66) 0%, rgba(18,10,38,0.2) 20%, rgba(18,10,38,0) 30%)'}} />
          <Etiqueta t={t} a={T.chat + 0.4} b={T.agenda - 0.3}>RESPUESTA AUTOMÁTICA · 24 H</Etiqueta>
          <div style={{position: 'absolute', left: 84, right: 84, top: 270}}>
            <Rise t={t} a={T.chat + 0.6} b={T.agenda - 0.35} words={['Ítera', 'responde']} style={{fontFamily: SANS, fontWeight: 700, fontSize: 104, letterSpacing: -4, color: '#fff', lineHeight: 1}} />
            <Rise t={t} a={T.chat + 0.85} b={T.agenda - 0.3} words={['y', 'agenda', 'por', 'vos.']} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 120, color: '#D7C8FF', lineHeight: 1.02}} />
          </div>
        </>
      )}
      {/* 4 · la agenda se llena / remate sobre el plano cenital */}
      {t >= T.agenda && t < FIN + 0.8 && (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(244,240,252,0.9) 0%, rgba(244,240,252,0.4) 20%, rgba(244,240,252,0) 32%)'}} />
          <Etiqueta t={t} a={T.agenda + 0.3} b={14.2} dark>18 TURNOS · CERO MENSAJES PERDIDOS</Etiqueta>
          <div style={{position: 'absolute', left: 84, right: 84, top: 270}}>
            <Rise t={t} a={11.85} b={14.2} words={['Tu', 'agenda']} style={{fontFamily: SANS, fontWeight: 700, fontSize: 108, letterSpacing: -4, color: '#140E26', lineHeight: 1}} />
            <Rise t={t} a={12.25} b={14.25} words={['se', 'llena', 'sola.']} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 128, color: '#5A2FD6', lineHeight: 1.02}} />
          </div>
          <div style={{position: 'absolute', left: 84, right: 84, top: 250}}>
            <Rise t={t} a={14.75} b={FIN - 0.1} words={['Tenés', 'las', 'manos', 'ocupadas.']} style={{fontFamily: SANS, fontWeight: 700, fontSize: 84, letterSpacing: -3, color: '#140E26', lineHeight: 1.04}} />
          </div>
        </>
      )}
      {/* 5 · cierre de marca */}
      {iris > 0 && (
        <AbsoluteFill style={{background: '#F4F0FC', clipPath: `circle(${iris * 130}% at 50% 55%)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center'}}>
            <Rise t={t} a={16.7} align="center" words={['Tu', 'agenda,']} stagger={0.09} style={{fontFamily: SANS, fontWeight: 800, fontSize: 140, letterSpacing: -6, color: '#140E26', lineHeight: 1}} />
            <div style={{position: 'relative', display: 'inline-block'}}>
              <Rise t={t} a={17.8} align="center" words={['no.']} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 230, color: '#5A2FD6', lineHeight: 1}} />
              <svg width="420" height="40" viewBox="0 0 420 40" style={{position: 'absolute', left: '50%', marginLeft: -210, bottom: -10}}>
                <path d="M10 28 C 120 6, 280 6, 410 22" fill="none" stroke="#5A2FD6" strokeWidth="8" strokeLinecap="round" pathLength={1}
                  strokeDasharray="1 1" strokeDashoffset={1 - tw(t, 18.1, 18.6, 0, 1, E.io)} />
              </svg>
            </div>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1180, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: tw(t, 18.2, 18.6), transform: `translateY(${tw(t, 18.2, 18.8, 30, 0)}px)`}}>
              <svg viewBox="0 0 48 48" width={96} height={96} style={{overflow: 'visible'}}>
                <g fill="none" strokeWidth={8} strokeLinejoin="round">
                  <path d={LA} stroke="#663ADA" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, 18.2, 18.8, 0, 1, E.io)} />
                  <path d={LB} stroke="#382078" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, 18.35, 18.95, 0, 1, E.io)} />
                </g>
              </svg>
              <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 88, letterSpacing: -3, color: '#140E26'}}>Ítera</div>
            </div>
            <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: '#140E26', marginTop: 18, opacity: tw(t, 18.5, 18.9), textAlign: 'center', lineHeight: 1.3}}>
              Turnos online y WhatsApp automático
            </div>
            <div style={{marginTop: 30, padding: '22px 44px', borderRadius: 60, background: '#663ADA', color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 36,
              boxShadow: '0 18px 40px rgba(102,58,218,0.35)', opacity: tw(t, 18.7, 19.1), transform: `scale(${tw(t, 18.7, 19.2, 0.85, 1, E.back)})`}}>
              Escribinos por DM · @iteraconsultora
            </div>
          </div>
        </AbsoluteFill>
      )}
      {withAudio && <Audio src={staticFile('estudio/manos/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`estudio/manos/${id}.wav`)} volume={1.0} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
