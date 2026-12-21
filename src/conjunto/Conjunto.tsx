import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand} from '../brand';
import {LogoMark} from '../campaign/components/Logo';
import {createConjunto} from './scene.js';
import plan from './plan.json';

// «Cuando todo funciona en conjunto» — Reel 3D procedural de Ítera (Three.js dentro de Remotion).
export const CONJUNTO_FPS = 30;
export const CONJUNTO_DURATION = Math.round(plan.end * CONJUNTO_FPS);

type Line = {id: string; text: string; at: number; dur: number};
const L: Record<string, Line> = Object.fromEntries((plan.lines as Line[]).map((l) => [l.id, l]));
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const p01 = (t: number, a: number, d: number) => clamp((t - a) / d);
const out = (x: number) => 1 - Math.pow(1 - x, 3);

const INK = '#2B2230';

// Palabra clave: entra desde abajo con máscara, se queda y se va hacia arriba.
const Word: React.FC<{t: number; at: number; until: number; children: React.ReactNode; size?: number; top?: number}> = ({t, at, until, children, size = 92, top = 210}) => {
  if (t < at - 0.1 || t > until + 0.5) return null;
  const a = out(p01(t, at - 0.1, 0.45));
  const b = out(p01(t, until, 0.4));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', overflow: 'hidden', paddingBottom: 12}}>
      <div style={{fontFamily: brand.serif, fontStyle: 'italic', fontSize: size, color: INK, letterSpacing: -1, textShadow: '0 0 24px #E9DFD2, 0 0 48px #E9DFD2',
        transform: `translateY(${(1 - a) * 110 - b * 110}%)`, opacity: 1 - b}}>{children}</div>
    </div>
  );
};

export const Conjunto: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const f = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = f / fps;
  const ref = useRef<HTMLCanvasElement>(null);
  const sc = useRef<ReturnType<typeof createConjunto> | null>(null);
  useLayoutEffect(() => () => { sc.current?.dispose(); sc.current = null; }, []);
  useLayoutEffect(() => {
    if (!ref.current) return;
    if (!sc.current) sc.current = createConjunto(ref.current, width, height);
    sc.current.render(t);
  });
  const d1 = L.d1, d5 = L.d5;
  const endA = out(p01(t, d5.at - 0.1, 0.6));
  const endB = out(p01(t, d5.at + 0.7, 0.6));
  return (
    <AbsoluteFill style={{background: '#E9DFD2'}}>
      <canvas ref={ref} width={width} height={height} style={{width, height, display: 'block'}} />
      {/* subtítulo discreto de la primera frase */}
      {t > d1.at - 0.1 && t < d1.at + d1.dur + 0.5 && (
        <div style={{position: 'absolute', left: 90, right: 90, bottom: 250, textAlign: 'center', fontFamily: brand.font, fontWeight: 500, fontSize: 40,
          color: INK, opacity: p01(t, d1.at - 0.1, 0.3) * (1 - p01(t, d1.at + d1.dur + 0.1, 0.4)), letterSpacing: 0.2}}>
          {d1.text}
        </div>
      )}
      <Word t={t} at={L.d2.at} until={L.d3.at - 0.5}>Conectamos.</Word>
      <Word t={t} at={L.d3.at} until={L.d4.at - 0.5}>Simplificamos.</Word>
      <Word t={t} at={L.d4.at} until={d5.at - 0.6}>Automatizamos.</Word>
      {/* cierre */}
      {t > d5.at - 0.2 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', opacity: endA, transform: `translateY(${(1 - endA) * 40}px)`}}>
            <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 120, color: INK, letterSpacing: -4}}>Ítera.</div>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1450, textAlign: 'center', opacity: endB, transform: `translateY(${(1 - endB) * 30}px)`}}>
            <div style={{fontFamily: brand.serif, fontStyle: 'italic', fontSize: 84, color: INK, lineHeight: 1.05}}>Todo funcionando<br />en conjunto.</div>
            <div style={{display: 'inline-flex', alignItems: 'center', gap: 14, marginTop: 46, padding: '16px 30px', borderRadius: 60, background: '#FFFFFF66', border: `2px solid ${INK}22`}}>
              <LogoMark size={40} colorA={brand.accent} colorB={brand.accentDark} />
              <span style={{fontFamily: brand.font, fontWeight: 600, fontSize: 34, color: INK}}>Escribinos por DM · @iteraconsultora</span>
            </div>
          </div>
        </>
      )}
      {withAudio && <Audio src={staticFile('conjunto/sonido.wav')} />}
    </AbsoluteFill>
  );
};
