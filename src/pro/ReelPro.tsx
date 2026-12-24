import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {C, ease, tw, Mode, SceneProps, Caption} from './kit';
import {layout, modeOf, OVERLAP, PRO_FPS, totalFrames} from './timing.js';
import {Hook, BigText, CTA} from './scenes/TextScenes';
import {Project, Chat, PhoneNotifs, Search, Ecommerce, Loading, Calendar, Dashboard} from './scenes/DeviceScenes';
import {LoopCameo} from '../loop/LoopCameo';
import {EscenaIntermedia} from './intermedio';

const Nivel: React.FC<{on: boolean; s: ProScene; mode: string; index: number; estilo?: string; children: React.ReactNode}> = ({on, children, ...p}) =>
  on ? <EscenaIntermedia {...p}>{children}</EscenaIntermedia> : <>{children}</>;
import {Flow, Automation, Steps, Problem, Storm, Sheet, Boxes, Compare, Slider, Clock, Stat} from './scenes/SystemScenes';
import {Cartel, Grilla, Lista, Pila, Columnas} from './scenes/EditorialScenes';

// Reel premium automático (1080x1920, 60 fps). Usa los MISMOS guiones JSON de queue/ (mismos tipos de escena),
// pero cada escena está rediseñada con la calidad de la campaña "Copiar y pegar".
export type ProScene = {type: string; say?: string; seconds?: number; audio?: string; mode?: Mode; [k: string]: any};
export type ReelProProps = {scenes: ProScene[]; bed?: string; format?: string; subtitles?: boolean; music?: string; nivel?: 'intermedio'; estilo?: string};

const SCENES: Record<string, React.FC<SceneProps>> = {
  hook: Hook, bigtext: BigText, cta: CTA, project: Project, chat: Chat, phone: PhoneNotifs, search: Search, ecommerce: Ecommerce,
  loading: Loading, calendar: Calendar, dashboard: Dashboard, flow: Flow, automation: Automation, steps: Steps, problem: Problem,
  storm: Storm, sheet: Sheet, boxes: Boxes, compare: Compare, slider: Slider, clock: Clock, stat: Stat,
  cartel: Cartel, grilla: Grilla, lista: Lista, pila: Pila, columnas: Columnas,
};
export const reelProDuration = (p: ReelProProps) => totalFrames(p.scenes);

// Transición de entrada de cada escena: circular si cambia la luz (noche ↔ día), si no rota entre cortina, empuje y zoom.
const Enter: React.FC<{i: number; change: boolean; children: React.ReactNode}> = ({i, change, children}) => {
  const f = useCurrentFrame();
  if (i === 0) return <>{children}</>;
  const p = tw(f, 0, OVERLAP, 0, 1, ease.inOut);
  if (p >= 1) return <>{children}</>;
  if (change) return <AbsoluteFill style={{clipPath: `circle(${p * 125}% at 50% 48%)`}}>{children}</AbsoluteFill>;
  const kind = i % 3;
  if (kind === 0) return <AbsoluteFill style={{clipPath: `inset(${(1 - p) * 100}% 0 0 0 round ${(1 - p) * 80}px)`, transform: `translateY(${(1 - p) * 160}px)`}}>{children}</AbsoluteFill>;
  if (kind === 1) return <AbsoluteFill style={{clipPath: `inset(0 0 0 ${(1 - p) * 100}%)`, transform: `translateX(${(1 - p) * 240}px)`}}>{children}</AbsoluteFill>;
  return <AbsoluteFill style={{opacity: p, transform: `scale(${1.18 - p * 0.18})`}}>{children}</AbsoluteFill>;
};

// Boca del presentador: sigue el volumen de la voz.
const WithTalk: React.FC<{audio: string; offset: number; render: (talk: number) => React.ReactNode}> = ({audio, offset, render}) => {
  const f = useCurrentFrame();
  const data = useAudioData(staticFile(audio));
  let talk = 0;
  if (audio && data && f >= offset) {
    const v = visualizeAudio({fps: PRO_FPS, frame: f - offset, audioData: data, numberOfSamples: 16});
    talk = Math.min(1, (v.slice(1, 8).reduce((a, b) => a + b, 0) / 7) * 9);
  }
  return <>{render(talk)}</>;
};
const Talk: React.FC<{audio?: string; offset: number; render: (talk: number) => React.ReactNode}> = (p) =>
  p.audio ? <WithTalk audio={p.audio} offset={p.offset} render={p.render} /> : <>{p.render(0)}</>;

export const ReelPro: React.FC<ReelProProps> = ({scenes, bed, format, subtitles, nivel, estilo}) => {
  const lay = layout(scenes);
  // Formatos: 'presentador' (solo presentador), 'loop' (solo Loop), 'duo' (los dos), 'pantalla' (sin personajes).
  const cast = format === 'loop' ? 'loop' : format === 'duo' ? 'duo' : format === 'presentador' || format === 'guia' || format === 'podcast' ? 'host' : undefined;
  const presenter = !!cast;
  // Loop se asoma en algunas escenas del medio (formatos con Loop).
  const middle = scenes.map((s, i) => i).filter((i) => i > 0 && i < scenes.length - 1 && scenes[i].type !== 'bigtext');
  const cameos = cast === 'loop' || cast === 'duo' ? middle.filter((_, k) => k % 2 === (cast === 'loop' ? 0 : 1)).slice(0, cast === 'loop' ? 2 : 1) : [];
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {scenes.map((s, i) => {
        const Scene = SCENES[s.type] || BigText;
        const l = lay[i];
        const mode = modeOf(s) as Mode;
        const change = i > 0 && modeOf(scenes[i - 1]) !== mode;
        const withHost = presenter && (s.type === 'hook' || s.type === 'cta');
        const voiceOffset = l.voiceAt - l.from;
        return (
          <Sequence key={i} from={l.from} durationInFrames={l.dur} name={`${i} ${s.type}`}>
            <Enter i={i} change={change}>
              <Nivel on={nivel === 'intermedio'} s={s} mode={mode} index={i} estilo={estilo}>
              {withHost ? (
                <Talk audio={s.audio} offset={voiceOffset} render={(talk) => <Scene s={s} d={l.dur} mode={mode} index={i} total={scenes.length} presenter cast={cast} talk={talk} />} />
              ) : (
                <Scene s={s} d={l.dur} mode={mode} index={i} total={scenes.length} />
              )}
              </Nivel>
              {cameos.includes(i) && <LoopCameo type={s.type} d={l.dur} mode={mode} index={i} />}
              {subtitles && <Caption text={s.say} d={l.dur} mode={mode} />}
            </Enter>
            {s.audio && <Sequence from={voiceOffset}><Audio src={staticFile(s.audio)} /></Sequence>}
          </Sequence>
        );
      })}
      {bed && <Audio src={staticFile(bed)} />}
    </AbsoluteFill>
  );
};
