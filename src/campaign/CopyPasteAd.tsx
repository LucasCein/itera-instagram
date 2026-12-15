import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import timeline from './timeline.json';
import {Hook} from './scenes/Hook';
import {Problem} from './scenes/Problem';
import {Turn} from './scenes/Turn';
import {Solution} from './scenes/Solution';
import {Projects} from './scenes/Projects';
import {CTA} from './scenes/CTA';
import {C, SAFE} from './theme';

// Campaña "Copiar y pegar" · Reel 1080x1920 a 60 fps, 26 s.
// La banda sonora (música + efectos) sale de scripts/campaign/soundtrack.py con los mismos cuadros de timeline.json.
const SCENES: Record<string, React.FC> = {hook: Hook, problem: Problem, turn: Turn, solution: Solution, projects: Projects, cta: CTA};
export const COPY_PASTE_DURATION = timeline.scenes.reduce((m, s) => Math.max(m, s.from + s.dur), 0);

export const SafeZone: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE.right - SAFE.left, height: SAFE.bottom - SAFE.top,
      border: '3px dashed rgba(0,255,170,0.8)'}} />
  </AbsoluteFill>
);

export const CopyPasteAd: React.FC<{showSafeZone?: boolean; withAudio?: boolean}> = ({showSafeZone = false, withAudio = true}) => (
  <AbsoluteFill style={{background: C.ink}}>
    {timeline.scenes.map((s) => {
      const Scene = SCENES[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          <Scene />
        </Sequence>
      );
    })}
    {withAudio && <Audio src={staticFile('campaign/soundtrack.wav')} />}
    {showSafeZone && <SafeZone />}
  </AbsoluteFill>
);
