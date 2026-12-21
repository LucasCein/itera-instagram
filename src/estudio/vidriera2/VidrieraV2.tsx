import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {horaEn} from './Pantalla';

// «Tu vidriera no cierra» v2 — edición final. El 3D viene de Blender (scripts/estudio/vidriera2.py →
// public/estudio/vidriera2/NNNN.png, sin commitear); acá van la tipografía, las transiciones y el sonido.
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});

export const V2_FPS = 24;
export const V2_DURATION = 360;

const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const MONO = '"IBM Plex Mono", monospace';
const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  io: Easing.bezier(0.65, 0, 0.35, 1),
  back: Easing.bezier(0.34, 1.4, 0.64, 1),
};
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = E.out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// Palabras que suben desde una máscara, una por una
const Rise: React.FC<{t: number; a: number; b?: number; words: string[]; style: React.CSSProperties; stagger?: number; align?: 'left' | 'center'}> = ({
  t, a, b = 99, words, style, stagger = 0.07, align = 'left',
}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: Number(style.fontSize ?? 96) * 0.26}}>
    {words.map((w, i) => (
      <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em'}}>
        <span style={{display: 'inline-block', ...style,
          transform: `translateY(${tw(t, a + i * stagger, a + i * stagger + 0.6, 135, 0) + tw(t, b + i * 0.03, b + i * 0.03 + 0.35, 0, -110, E.in)}%)`}}>{w}</span>
      </span>
    ))}
  </div>
);

const LA = 'M5 31V19l13-13h14L19 19v10';
const LB = 'M43 17v12L30 42H16l13-13V19';

export const VidrieraV2: React.FC<{dir?: string; withAudio?: boolean; fondo?: number}> = ({dir = 'estudio/vidriera2', withAudio = true, fondo}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const src = staticFile(`${dir}/${String(fondo ?? f).padStart(4, '0')}.png`);
  // ranura de luz: el último resquicio de la persiana se vuelve el canto del teléfono
  const slit = tw(t, 2.62, 2.92, 0, 1, E.out) * (1 - tw(t, 3.05, 3.4, 0, 1));
  const flash = tw(t, 2.9, 3.0) * (1 - tw(t, 3.0, 3.35));
  // pequeño destello en cada corte de plano
  const cuts = [6.0, 7.4, 8.5, 9.5, 11.0];
  const cutFlash = cuts.reduce((m, c) => Math.max(m, t >= c ? 1 - tw(t, c, c + 0.18) : 0), 0);
  const dark = t < 11 ? 1 : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Img src={src} style={{width: 1080, height: 1920, filter: `brightness(${1 + cutFlash * 0.25})`}} />
      {/* grano fino para unificar 3D y fotografía */}
      <AbsoluteFill style={{opacity: 0.05, mixBlendMode: 'overlay', backgroundImage: 'repeating-radial-gradient(circle at 17% 32%, #fff 0, #000 1px, #fff 2px)'}} />
      {/* viñeta */}
      <AbsoluteFill style={{background: 'radial-gradient(130% 90% at 50% 45%, transparent 55%, rgba(8,5,18,0.45) 100%)'}} />

      {/* ---------- escena 1: el local cierra ---------- */}
      {t < 3.1 && (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(10,6,22,0.75) 0%, rgba(10,6,22,0) 30%)', opacity: tw(t, 0.1, 0.6)}} />
          <div style={{position: 'absolute', left: 84, top: 196, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: 'rgba(255,255,255,0.8)', opacity: tw(t, 0.2, 0.6) * (1 - tw(t, 2.6, 2.8))}}>
            {horaEn(t)} · CIERRE DEL LOCAL
          </div>
          <div style={{position: 'absolute', left: 84, right: 84, top: 1560}}>
            <Rise t={t} a={0.35} b={2.55} words={['Bajás', 'la', 'persiana.']} style={{fontFamily: SANS, fontWeight: 700, fontSize: 104, letterSpacing: -4, color: '#fff', lineHeight: 1}} />
          </div>
        </>
      )}
      {/* la ranura de luz que conecta las dos escenas */}
      {slit > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1080 - 3, height: 6 + flash * 40, transform: `scaleX(${slit})`,
          background: 'linear-gradient(90deg, transparent, #FFE2B8 20%, #fff 50%, #FFE2B8 80%, transparent)',
          boxShadow: `0 0 ${40 + flash * 160}px ${10 + flash * 60}px rgba(255,214,160,${0.5 + flash * 0.4})`, opacity: slit}} />
      )}
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.35, mixBlendMode: 'screen'}} />

      {/* ---------- escena 2: la tienda online sigue abierta ---------- */}
      {t >= 3.2 && t < 6.1 && (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(10,6,22,0.78) 0%, rgba(10,6,22,0.35) 18%, rgba(10,6,22,0) 30%)'}} />
          <div style={{position: 'absolute', left: 84, right: 84, top: 170}}>
            <Rise t={t} a={4.55} b={5.85} words={['Tu', 'tienda', 'online']} style={{fontFamily: SANS, fontWeight: 700, fontSize: 92, letterSpacing: -4, color: '#fff', lineHeight: 1}} />
            <Rise t={t} a={4.72} b={5.9} words={['sigue', 'abierta.']} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 120, color: '#C9B3FF', lineHeight: 1.02}} />
          </div>
        </>
      )}

      {/* ---------- escena 3: compra y noche ---------- */}
      {t >= 6.0 && t < 11.05 && (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(to top, rgba(10,6,22,0.94) 0%, rgba(10,6,22,0.78) 17%, rgba(10,6,22,0) 36%)'}} />
          <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(10,6,22,0.62) 0%, rgba(10,6,22,0.25) 12%, rgba(10,6,22,0) 20%)'}} />
          {/* etiquetas de cada paso de la compra */}
          {[
            {a: 6.15, b: 7.3, txt: '01 · ELEGÍS'},
            {a: 7.5, b: 8.4, txt: '02 · AGREGÁS AL CARRITO'},
            {a: 8.6, b: 9.4, txt: '03 · PAGÁS'},
            {a: 9.6, b: 10.9, txt: '04 · LLEGAN LOS PEDIDOS'},
          ].map((s) => t > s.a - 0.1 && t < s.b + 0.3 && (
            <div key={s.txt} style={{position: 'absolute', left: 84, top: 196, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: '#fff',
              opacity: tw(t, s.a, s.a + 0.25) * (1 - tw(t, s.b, s.b + 0.2)), transform: `translateX(${tw(t, s.a, s.a + 0.4, -20, 0)}px)`}}>{s.txt}</div>
          ))}
          {/* reloj grande: pasan las horas */}
          <div style={{position: 'absolute', right: 84, top: 168, fontFamily: SANS, fontWeight: 300, fontSize: 84, color: '#fff', fontVariantNumeric: 'tabular-nums',
            letterSpacing: -2, opacity: tw(t, 6.1, 6.4) * (1 - tw(t, 10.85, 11.0))}}>
            {horaEn(t)}
          </div>
          <div style={{position: 'absolute', left: 84, right: 84, top: 1590}}>
            <Rise t={t} a={6.4} b={10.7} words={['Incluso', 'cuando']} style={{fontFamily: SANS, fontWeight: 700, fontSize: 96, letterSpacing: -4, color: '#fff', lineHeight: 1}} />
            <Rise t={t} a={6.6} b={10.75} words={['no', 'estás.']} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 118, color: '#C9B3FF', lineHeight: 1.02}} />
          </div>
        </>
      )}

      {/* ---------- escena 4: cierre ---------- */}
      {t >= 11.0 && (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(244,240,252,0.85) 0%, rgba(244,240,252,0) 24%, rgba(244,240,252,0) 72%, rgba(244,240,252,0.92) 100%)',
            opacity: tw(t, 11.0, 11.5)}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center'}}>
            <Rise t={t} a={11.3} align="center" words={['Tu', 'vidriera']} stagger={0.09} style={{fontFamily: SANS, fontWeight: 800, fontSize: 132, letterSpacing: -6, color: '#140E26', lineHeight: 1}} />
            <div style={{position: 'relative', display: 'inline-block'}}>
              <Rise t={t} a={11.6} align="center" words={['no', 'cierra.']} stagger={0.09} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 168, color: '#5A2FD6', lineHeight: 1}} />
              {/* subrayado que se dibuja */}
              <svg width="640" height="40" viewBox="0 0 640 40" style={{position: 'absolute', left: '50%', marginLeft: -320, bottom: -18}}>
                <path d="M10 28 C 160 6, 420 6, 630 22" fill="none" stroke="#5A2FD6" strokeWidth="7" strokeLinecap="round" pathLength={1}
                  strokeDasharray="1 1" strokeDashoffset={1 - tw(t, 12.1, 12.7, 0, 1, E.io)} />
              </svg>
            </div>
          </div>
          {/* firma de marca */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 1515, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: tw(t, 12.7, 13.1), transform: `translateY(${tw(t, 12.7, 13.3, 30, 0)}px)`}}>
              <svg viewBox="0 0 48 48" width={92} height={92} style={{overflow: 'visible'}}>
                <g fill="none" strokeWidth={8} strokeLinejoin="round">
                  <path d={LA} stroke="#663ADA" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, 12.7, 13.3, 0, 1, E.io)} />
                  <path d={LB} stroke="#382078" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, 12.85, 13.45, 0, 1, E.io)} />
                </g>
              </svg>
              <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 84, letterSpacing: -3, color: '#140E26'}}>Ítera</div>
            </div>
            <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: '#140E26', marginTop: 18, opacity: tw(t, 13.1, 13.5)}}>Tiendas online a medida</div>
            <div style={{marginTop: 28, padding: '22px 44px', borderRadius: 60, background: '#663ADA', color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 36,
              boxShadow: '0 18px 40px rgba(102,58,218,0.35)', opacity: tw(t, 13.4, 13.8), transform: `scale(${tw(t, 13.4, 13.9, 0.85, 1, E.back)})`}}>
              Escribinos por DM · @iteraconsultora
            </div>
          </div>
        </>
      )}
      {withAudio && <Audio src={staticFile('estudio/vidriera2-sonido.wav')} />}
      {dark === 2 && null}
    </AbsoluteFill>
  );
};
