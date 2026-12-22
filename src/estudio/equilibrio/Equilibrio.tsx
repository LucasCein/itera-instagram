import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';

// «Equilibrio» — 3D abstracto (Blender: scripts/estudio/equilibrio.py → public/estudio/equilibrio/frames, sin commitear).
// Acá van la tipografía, el cierre de marca, la voz y el sonido (scripts/estudio/equilibrio_sound.py).
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});

export const EQ_FPS = 24;
export const EQ_DUR = 504; // 21 s
const FRAMES_3D = 468;
const CARD = 19.1;
const VOZ: [string, number][] = [['e1', 0.3], ['e2', 6.6], ['e3', 10.5], ['e4', 16.3]];

const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const MONO = '"IBM Plex Mono", monospace';
const INK = '#1A1426';
const VIO = '#5A2FD6';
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
const H = (s: number): React.CSSProperties => ({fontFamily: SANS, fontWeight: 700, fontSize: s, letterSpacing: -s * 0.04, color: INK, lineHeight: 1});
const I = (s: number): React.CSSProperties => ({fontFamily: SERIF, fontStyle: 'italic', fontSize: s, color: VIO, lineHeight: 1.02});

const Etiqueta: React.FC<{t: number; a: number; b: number; children: React.ReactNode}> = ({t, a, b, children}) => (
  <div style={{position: 'absolute', left: 84, top: 200, fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: '#5B4E6E',
    opacity: tw(t, a, a + 0.3) * (1 - tw(t, b, b + 0.25))}}>{children}</div>
);

const LA = 'M5 31V19l13-13h14L19 19v10';
const LB = 'M43 17v12L30 42H16l13-13V19';

export const Equilibrio: React.FC<{dir?: string; withAudio?: boolean}> = ({dir = 'estudio/equilibrio/frames', withAudio = true}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const src = staticFile(`${dir}/${String(Math.min(f, FRAMES_3D - 1)).padStart(4, '0')}.png`);
  const card = tw(t, CARD, CARD + 0.7, 0, 1, E.io);
  const lista = [['Más ventas.', 2.45], ['Más stock.', 3.8], ['Más clientes.', 5.2]] as const;
  return (
    <AbsoluteFill style={{background: '#E3D9CC', overflow: 'hidden'}}>
      <Img src={src} style={{width: 1080, height: 1920}} />
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(236,228,216,0.75) 0%, rgba(236,228,216,0.35) 22%, rgba(236,228,216,0) 36%)'}} />

      {t < 6.5 && (
        <>
          <Etiqueta t={t} a={0.2} b={6.2}>ESCULTURA MÓVIL · TU NEGOCIO</Etiqueta>
          <div style={{position: 'absolute', left: 84, right: 84, top: 270}}>
            <Rise t={t} a={0.3} b={2.2} words={['Tu', 'negocio']} style={H(112)} />
            <Rise t={t} a={1.2} b={2.25} words={['crece.']} style={I(150)} />
          </div>
          <div style={{position: 'absolute', left: 84, right: 84, top: 270}}>
            {lista.map(([txt, a], i) => (
              <div key={txt} style={{marginBottom: 8}}>
                <Rise t={t} a={a} b={6.2 + i * 0.05} words={txt.split(' ')} style={i === 2 ? I(124) : H(100)} />
              </div>
            ))}
          </div>
        </>
      )}
      {t >= 6.5 && t < 10.4 && (
        <>
          <Etiqueta t={t} a={6.6} b={10.1}>+1 PEDIDO · +1 PROVEEDOR · +1 SUCURSAL</Etiqueta>
          <div style={{position: 'absolute', left: 84, right: 84, top: 270}}>
            <Rise t={t} a={6.6} b={10.1} words={['Y', 'cada', 'cosa', 'nueva']} style={H(100)} />
            <Rise t={t} a={7.7} b={10.15} words={['desacomoda', 'todo.']} style={I(124)} />
          </div>
        </>
      )}
      {t >= 10.4 && t < 16.3 && (
        <>
          <Etiqueta t={t} a={10.5} b={16.0}>ÍTERA · SISTEMA DE GESTIÓN A MEDIDA</Etiqueta>
          <div style={{position: 'absolute', left: 84, right: 84, top: 270}}>
            <Rise t={t} a={10.5} b={13.9} words={['Ítera', 'conecta']} style={H(110)} />
            <Rise t={t} a={11.4} b={13.95} words={['cada', 'pieza.']} style={I(140)} />
          </div>
          <div style={{position: 'absolute', left: 84, right: 84, top: 270}}>
            <Rise t={t} a={14.0} b={16.0} words={['Un', 'solo', 'sistema,']} style={H(100)} />
            <Rise t={t} a={14.6} b={16.05} words={['hecho', 'para', 'tu', 'negocio.']} style={I(112)} />
          </div>
        </>
      )}
      {t >= 16.3 && t < CARD + 0.8 && (
        <div style={{position: 'absolute', left: 84, right: 84, top: 270}}>
          <Rise t={t} a={16.3} b={CARD - 0.1} words={['Para', 'que', 'crecer']} style={H(100)} />
          <Rise t={t} a={16.8} b={CARD - 0.05} words={['no', 'te', 'saque', 'de']} style={H(100)} />
          <Rise t={t} a={17.6} b={CARD} words={['equilibrio.']} style={I(150)} />
        </div>
      )}
      {card > 0 && (
        <AbsoluteFill style={{background: '#EEE7DC', clipPath: `inset(${(1 - card) * 100}% 0 0 0)`}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <svg viewBox="0 0 48 48" width={170} height={170} style={{overflow: 'visible', transform: `rotate(${tw(t, CARD + 0.2, CARD + 1.2, -14, 0, E.back)}deg)`}}>
              <g fill="none" strokeWidth={8} strokeLinejoin="round">
                <path d={LA} stroke="#663ADA" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, CARD + 0.2, CARD + 0.8, 0, 1, E.io)} />
                <path d={LB} stroke="#382078" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, CARD + 0.35, CARD + 0.95, 0, 1, E.io)} />
              </g>
            </svg>
            <div style={{marginTop: 26}}><Rise t={t} a={CARD + 0.4} align="center" words={['Ítera']} style={{...H(140), fontWeight: 800}} /></div>
            <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 42, color: INK, marginTop: 22, opacity: tw(t, CARD + 0.7, CARD + 1.0)}}>Sistemas de gestión a medida</div>
            <div style={{marginTop: 50, padding: '24px 48px', borderRadius: 60, background: '#663ADA', color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 38,
              boxShadow: '0 18px 40px rgba(102,58,218,0.3)', opacity: tw(t, CARD + 0.4, CARD + 0.7), transform: `scale(${tw(t, CARD + 0.4, CARD + 0.9, 0.85, 1, E.back)})`}}>
              Escribinos por DM · @iteraconsultora
            </div>
          </div>
        </AbsoluteFill>
      )}
      {withAudio && <Audio src={staticFile('estudio/equilibrio/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/equilibrio/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
