import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F, ease, hit, tw} from '../theme';
import {Keycap} from '../components/Keycap';
import {Kinetic} from '../components/Kinetic';
import {Grain, Lights, Vignette} from '../components/Backdrop';

// ESCENA 1 · GANCHO (0-3 s)
// Ctrl+C / Ctrl+V cada vez más rápido: el ritmo del copiar-pegar que todos conocen.
export const HOOK_PRESSES = [8, 32, 52, 68, 81, 92, 101, 109, 116, 122, 127, 132, 136, 140, 144, 147];

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const done = HOOK_PRESSES.filter((p) => f >= p);
  const n = done.length;
  const last = n ? done[n - 1] : -100;
  const labelNow = n === 0 ? 'C' : (n - 1) % 2 === 0 ? 'C' : 'V';
  const press = Math.max(...HOOK_PRESSES.map((p) => hit(f, p, 3, 9)));
  const glow = Math.max(...HOOK_PRESSES.map((p) => hit(f, p, 2, 16)));

  // pila de palabras "Copiar. / Pegar." que sube con cada tecla
  const stackOut = tw(f, 72, 94, 0, 1, ease.in);
  const scroll = (() => {
    // posición suavizada: cada presión empuja la pila una línea
    let s = 0;
    for (const p of HOOK_PRESSES) s += tw(f, p, p + 7, 0, 1, ease.out);
    return s;
  })();
  const words = Array.from({length: Math.min(n, 6)}, (_, i) => i);

  // contador de pegados
  const count = 31 + n;

  // empuje final de cámara hacia la tecla V
  const push = tw(f, 150, 180, 1, 9, ease.in);
  const fade = tw(f, 166, 180, 0, 1, ease.in);

  // la cámara tiembla un poco con cada golpe
  const shakeY = press * 4;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '668px 1150px'}}>
        <Lights base={C.ink} intensity={0.8 + glow * 0.5} lights={[
          {x: 540, y: 1180, r: 620 + glow * 120, color: 'rgba(102,58,218,0.55)', drift: 20},
          {x: 160, y: 300, r: 500, color: 'rgba(56,32,120,0.45)'},
          {x: 980, y: 700, r: 420, color: 'rgba(142,107,255,0.18)'},
        ]} />

        {/* pila de palabras */}
        <div style={{position: 'absolute', left: 90, top: 380, width: 900, height: 570, overflow: 'hidden',
          opacity: 1 - stackOut, transform: `translateY(${-stackOut * 120}px)`,
          WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 45%, #000 100%)'}}>
          {words.map((i) => {
            const k = n - 1 - i; // índice real de la palabra (0 = primera)
            if (k < 0) return null;
            const isC = k % 2 === 0;
            const y = 330 - (scroll - 1 - k) * 190;
            const current = k === n - 1;
            const appear = tw(f, HOOK_PRESSES[k], HOOK_PRESSES[k] + 8, 0, 1, ease.back);
            return (
              <div key={k} style={{position: 'absolute', left: 0, top: y, fontFamily: F.sans, fontSize: 200, fontWeight: 800,
                letterSpacing: '-0.05em', lineHeight: 1, whiteSpace: 'nowrap',
                transform: `scale(${0.85 + appear * 0.15})`, transformOrigin: '0% 100%',
                color: current ? C.white : 'transparent', WebkitTextStroke: current ? '0px' : '2px rgba(201,184,255,0.45)'}}>
                {isC ? 'Copiar.' : 'Pegar.'}
              </div>
            );
          })}
        </div>

        {/* titular */}
        <div style={{position: 'absolute', left: 90, top: 370}}>
          <Kinetic start={88} stagger={3} size={114} lines={['Tu equipo no se', 'contrató para', '*copiar y pegar.*']} accent={C.lilac} />
        </div>

        {/* teclas */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center',
          perspective: 1400}}>
          <div style={{display: 'flex', gap: 34, transform: `rotateX(34deg) rotateZ(-7deg) translateY(${shakeY}px)`,
            transformStyle: 'preserve-3d'}}>
            <Keycap label="ctrl" size={250} w={1.42} press={0.55 + press * 0.25} glow={glow * 0.6} small />
            <Keycap label={labelNow} size={250} press={press} glow={glow} />
          </div>
        </div>

        {/* contador */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1395, display: 'flex', justifyContent: 'center',
          opacity: tw(f, 10, 24)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '16px 30px', borderRadius: 60,
            background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.12)', fontFamily: F.sans,
            color: 'rgba(255,255,255,0.75)', fontSize: 34, fontWeight: 500}}>
            <span>Pegados hoy</span>
            <span style={{fontWeight: 750, color: C.white, fontVariantNumeric: 'tabular-nums', minWidth: 56,
              transform: `scale(${1 + press * 0.12})`, display: 'inline-block'}}>{count}</span>
          </div>
        </div>
        <Vignette strength={0.6} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: C.ink, opacity: fade}} />
      <Grain />
    </AbsoluteFill>
  );
};
