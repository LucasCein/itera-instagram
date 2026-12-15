import React from 'react';

// Puntero con clic: click 0..1 achica el puntero y dispara la onda.
export const Cursor: React.FC<{x: number; y: number; click?: number; ripple?: number; dark?: boolean; size?: number}> = ({
  x, y, click = 0, ripple = -1, dark, size = 64,
}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0}}>
    {ripple >= 0 && ripple <= 1 && (
      <div style={{position: 'absolute', left: -60 * ripple - 10, top: -60 * ripple - 10, width: 120 * ripple + 20, height: 120 * ripple + 20,
        borderRadius: '50%', border: `3px solid rgba(201,184,255,${1 - ripple})`}} />
    )}
    <svg width={size} height={size} viewBox="0 0 32 32" style={{position: 'absolute', left: -4, top: -2,
      transform: `scale(${1 - click * 0.18})`, transformOrigin: '4px 2px', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.35))'}}>
      <path d="M5 3 L5 25 L11 19.5 L15 28.5 L19 26.8 L15.2 18 L23 18 Z" fill={dark ? '#111' : '#fff'} stroke={dark ? '#fff' : '#111'} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  </div>
);
