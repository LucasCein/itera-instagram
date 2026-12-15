import React from 'react';
import {useVideoConfig} from 'remotion';
import {Loop3D} from './Loop3D';
import {LoopAction} from './rig/index.js';

// Loop se asoma por un costado en una escena del medio y reacciona a lo que se muestra.
const PROBLEM = ['storm', 'problem', 'loading', 'clock', 'sheet', 'chaos', 'compare', 'slider', 'stat'];
export const LoopCameo: React.FC<{type: string; d: number; mode: 'noche' | 'dia'; index: number}> = ({type, d, mode, index}) => {
  const {fps} = useVideoConfig();
  const secs = d / fps;
  const left = index % 2 === 0;
  const bad = PROBLEM.includes(type);
  const reactions = bad ? ['overwhelmed', 'facepalm', 'surprise'] : ['snap', 'celebrate', 'thumbs'];
  const r = reactions[index % reactions.length];
  const at = 0.75;
  const react: LoopAction = r === 'overwhelmed' ? {do: 'overwhelmed', at, dur: Math.min(1.8, secs - 1.6)}
    : r === 'facepalm' ? {do: 'facepalm', at, dur: 1.2}
    : r === 'surprise' ? {do: 'expr', name: 'surprise', at, dur: 1.1}
    : r === 'snap' ? {do: 'snap', at, hold: true}
    : r === 'celebrate' ? {do: 'celebrate', at, height: 0.5}
    : {do: 'expr', name: 'thumbs', at, dur: 1.3};
  const actions: LoopAction[] = [
    {do: 'place', at: 0, pos: [left ? -3.2 : 3.2, 0, 0], spinY: left ? 22 : -22},
    {do: 'moveTo', at: 0.15, to: [left ? -0.35 : 0.35, 0], dur: 0.55},
    react,
    {do: 'moveTo', at: Math.max(at + 1.6, secs - 0.75), to: [left ? -3.4 : 3.4, -0.2], dur: 0.6},
  ];
  return (
    <div style={{position: 'absolute', top: 1060, left: left ? -40 : 1080 - 500, width: 540, height: 620, pointerEvents: 'none'}}>
      <Loop3D who="loop" width={540} height={620} actions={actions} shadow={0} seed={index * 5 + 1} cam={[0, 0.3, 10.5, 0, 0.1, 0, 26]} />
    </div>
  );
};
