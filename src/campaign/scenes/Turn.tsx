import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, ease, hit, tw} from '../theme';
import {Kinetic} from '../components/Kinetic';
import {LogoMark} from '../components/Logo';
import {Grain, Lights} from '../components/Backdrop';
import {SolutionBackdrop} from './Solution';

// ESCENA 3 · GIRO (8-10.5 s)
// De la línea de luz nace el isotipo de Ítera y "se prenden las luces": del modo noche al modo día.
export const Turn: React.FC = () => {
  const f = useCurrentFrame();
  const line = tw(f, 0, 22, 1, 0, ease.in); // la línea de la escena anterior se apaga
  const draw = tw(f, 6, 56, 0, 1, ease.soft);
  const ry = tw(f, 0, 60, -70, 0, ease.out);
  const logoScale = tw(f, 0, 60, 0.7, 1, ease.out) * (1 + tw(f, 104, 132, 0, 2.2, ease.in));
  const reveal = tw(f, 108, 136, 0, 1, ease.inOut);
  const textOut = tw(f, 100, 116, 0, 1, ease.in);
  const flash = hit(f, 120, 2, 18);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Lights base={C.ink} lights={[
        {x: 540, y: 760, r: 520 + draw * 160, color: `rgba(102,58,218,${0.25 + draw * 0.3})`, drift: 15},
        {x: 540, y: 1300, r: 600, color: 'rgba(56,32,120,0.5)'},
      ]} />
      <div style={{position: 'absolute', left: 537, top: 0, width: 6, height: 1920, opacity: line, background: C.lilac,
        boxShadow: `0 0 40px 10px ${C.glow}`, transform: `scaleX(${1 + (1 - line) * 4})`}} />

      {/* isotipo */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center', perspective: 1200}}>
        <div style={{transform: `rotateY(${ry}deg) scale(${logoScale})`, filter: `drop-shadow(0 0 ${30 + draw * 40}px rgba(142,107,255,0.7))`}}>
          <LogoMark size={250} draw={draw} light />
        </div>
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 900, opacity: 1 - textOut,
        transform: `translateY(${-textOut * 40}px) scale(${1 + textOut * 0.05})`}}>
        <Kinetic start={26} stagger={4} size={116} align="center" lines={['¿Y si el pedido', '*se cargara solo?*']} />
      </div>

      {/* se prenden las luces: círculo que abre el modo día */}
      <AbsoluteFill style={{clipPath: `circle(${reveal * 130}% at 50% 33%)`}}>
        <SolutionBackdrop />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.55, mixBlendMode: 'screen'}} />
      <Grain />
    </AbsoluteFill>
  );
};
