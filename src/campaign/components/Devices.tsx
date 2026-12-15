import React from 'react';
import {C} from '../theme';

// Celular realista: marco de titanio, isla dinámica, botones laterales y reflejo.
export const Phone: React.FC<{w?: number; children?: React.ReactNode; screenBg?: string; glare?: number}> = ({
  w = 420, children, screenBg = '#fff', glare = 0.5,
}) => {
  const h = w * 2.05;
  const bez = w * 0.035;
  const r = w * 0.16;
  return (
    <div style={{width: w, height: h, position: 'relative'}}>
      {/* botones */}
      <div style={{position: 'absolute', left: -5, top: h * 0.2, width: 6, height: h * 0.06, borderRadius: 3, background: '#2b2b33'}} />
      <div style={{position: 'absolute', left: -5, top: h * 0.29, width: 6, height: h * 0.1, borderRadius: 3, background: '#2b2b33'}} />
      <div style={{position: 'absolute', right: -5, top: h * 0.26, width: 6, height: h * 0.13, borderRadius: 3, background: '#2b2b33'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: r,
        background: 'linear-gradient(135deg, #5b5866 0%, #1d1c22 18%, #0c0c10 50%, #2a2930 82%, #6a6775 100%)',
        boxShadow: '0 60px 120px rgba(20,10,50,0.45), 0 20px 40px rgba(20,10,50,0.25)'}} />
      <div style={{position: 'absolute', inset: bez * 0.35, borderRadius: r - bez * 0.35, background: '#050507'}} />
      <div style={{position: 'absolute', inset: bez, borderRadius: r - bez, overflow: 'hidden', background: screenBg}}>
        {children}
        {/* isla dinámica */}
        <div style={{position: 'absolute', top: w * 0.03, left: '50%', width: w * 0.3, height: w * 0.085, marginLeft: -w * 0.15,
          borderRadius: w, background: '#000'}} />
        {/* reflejo */}
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
          background: `linear-gradient(115deg, rgba(255,255,255,${0.22 * glare}) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,255,255,${0.08 * glare}) 100%)`}} />
      </div>
    </div>
  );
};

// Notebook: pantalla con bisel negro, cámara y base de aluminio.
export const Laptop: React.FC<{w?: number; children?: React.ReactNode; glare?: number}> = ({w = 940, children, glare = 0.5}) => {
  const sw = w * 0.88;
  const sh = sw * 0.625;
  const bez = w * 0.018;
  return (
    <div style={{width: w, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{width: sw + bez * 2, height: sh + bez * 2.6, borderRadius: `${w * 0.03}px ${w * 0.03}px 8px 8px`, position: 'relative',
        background: 'linear-gradient(180deg, #2c2b31, #121216)', padding: `${bez * 1.6}px ${bez}px ${bez}px`,
        boxShadow: '0 50px 100px rgba(20,10,50,0.35)'}}>
        <div style={{position: 'absolute', top: bez * 0.55, left: '50%', width: 8, height: 8, marginLeft: -4, borderRadius: 4, background: '#3a3a46'}} />
        <div style={{width: sw, height: sh, overflow: 'hidden', borderRadius: 6, background: '#fff', position: 'relative'}}>
          {children}
          <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
            background: `linear-gradient(125deg, rgba(255,255,255,${0.16 * glare}) 0%, rgba(255,255,255,0) 35%)`}} />
        </div>
      </div>
      {/* base */}
      <div style={{width: w, height: w * 0.032, marginTop: -2, borderRadius: `4px 4px ${w * 0.03}px ${w * 0.03}px`,
        background: 'linear-gradient(180deg, #e9e8ee 0%, #b9b8c2 55%, #8d8c97 100%)', position: 'relative',
        boxShadow: '0 30px 50px rgba(20,10,50,0.3)'}}>
        <div style={{position: 'absolute', top: 0, left: '50%', width: w * 0.16, height: w * 0.012, marginLeft: -w * 0.08,
          borderRadius: '0 0 10px 10px', background: '#a6a5b0'}} />
      </div>
    </div>
  );
};

// Captura real de un proyecto que se desplaza dentro de una pantalla.
export const ScrollShot: React.FC<{src: string; progress: number; travel: number}> = ({src, progress, travel}) => (
  <img src={src} style={{width: '100%', display: 'block', transform: `translateY(${-progress * travel}%)`}} />
);

export const Check: React.FC<{size?: number; color?: string; draw?: number; stroke?: number}> = ({size = 28, color = C.green, draw = 1, stroke = 3.2}) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
  </svg>
);
