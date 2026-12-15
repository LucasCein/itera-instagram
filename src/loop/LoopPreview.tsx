import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Loop3D} from './Loop3D';
import {LoopAction} from './rig/index.js';

// Vista de prueba: Loop sobre fondo lavanda con una secuencia de acciones.
export const LoopPreview: React.FC<{actions: LoopAction[]; dark?: boolean; who?: 'loop' | 'host'; cam?: number[]}> = ({actions, dark, who = 'loop', cam}) => (
  <AbsoluteFill style={{background: dark ? 'radial-gradient(circle at 50% 55%, #2A1F4D, #0B0817 70%)' : 'linear-gradient(#FBF9FF, #E6DCFA)'}}>
    <div style={{position: 'absolute', left: 0, top: 420}}>
      <Loop3D width={1080} height={1300} actions={actions} who={who} cam={cam ?? [0, 0.3, 10, 0, -0.05, 0, 26]} />
    </div>
  </AbsoluteFill>
);
export const LOOP_PREVIEW_ACTIONS: LoopAction[] = [
  {do: 'enter', at: 0.1}, {do: 'wave', at: 0.9}, {do: 'overwhelmed', at: 2.6, dur: 1.8}, {do: 'snap', at: 5}, {do: 'celebrate', at: 6.6},
  {do: 'tap', at: 8.8, to: [1.4, 0.2]}, {do: 'type', at: 10.6, dur: 1.6}, {do: 'think', at: 12.8}, {do: 'facepalm', at: 14.8}, {do: 'expr', name: 'thumbs', at: 16.8, dur: 1.2},
];
