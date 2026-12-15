import React from 'react';
import {C, F} from '../theme';

// Ventana de vidrio con barra de título (UI digital).
export const Glass: React.FC<{
  w: number; h: number; title?: string; dark?: boolean; children?: React.ReactNode; style?: React.CSSProperties;
  radius?: number; icon?: React.ReactNode;
}> = ({w, h, title, dark = true, children, style, radius = 34, icon}) => (
  <div style={{width: w, height: h, borderRadius: radius, overflow: 'hidden', position: 'relative',
    background: dark ? 'linear-gradient(160deg, rgba(40,32,66,0.92), rgba(20,15,36,0.94))'
      : 'linear-gradient(160deg, rgba(255,255,255,0.96), rgba(250,247,255,0.9))',
    border: dark ? '1.5px solid rgba(255,255,255,0.10)' : '1.5px solid rgba(102,58,218,0.12)',
    boxShadow: dark ? '0 40px 90px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)'
      : '0 40px 80px rgba(56,32,120,0.18), 0 6px 18px rgba(56,32,120,0.08), inset 0 1px 0 #fff',
    fontFamily: F.sans, color: dark ? C.white : C.text, ...style}}>
    {title !== undefined && (
      <div style={{height: 76, display: 'flex', alignItems: 'center', gap: 14, padding: '0 28px',
        borderBottom: dark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(102,58,218,0.08)'}}>
        <div style={{display: 'flex', gap: 9}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
            <div key={c} style={{width: 15, height: 15, borderRadius: 8, background: dark ? 'rgba(255,255,255,0.18)' : c, opacity: dark ? 1 : 0.85}} />
          ))}
        </div>
        {icon}
        <div style={{fontSize: 26, fontWeight: 650, opacity: 0.85, letterSpacing: '-0.01em'}}>{title}</div>
      </div>
    )}
    {children}
  </div>
);
