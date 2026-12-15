import React from 'react';

// Número que rueda dígito por dígito (como un contador mecánico).
export const Odometer: React.FC<{value: number; digits?: number; style?: React.CSSProperties}> = ({value, digits = 3, style}) => (
  <div style={{display: 'inline-flex', fontVariantNumeric: 'tabular-nums', lineHeight: 1, height: '1em', overflow: 'hidden', ...style}}>
    {Array.from({length: digits}, (_, i) => digits - 1 - i).map((p) => {
      const d = (value / 10 ** p) % 10;
      // los dígitos altos solo se mueven cuando cambia el de abajo
      const lower = value % 10 ** p;
      const snapped = p === 0 ? d : Math.floor(d) + Math.max(0, (lower - (10 ** p - 1))) ;
      const hidden = p > 0 && value < 10 ** p - 0.5;
      return (
        <div key={p} style={{display: 'flex', flexDirection: 'column', width: hidden ? 0 : '0.6em', overflow: hidden ? 'hidden' : undefined, textAlign: 'center', transform: `translateY(${-snapped}em)`}}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, k) => <div key={k} style={{height: '1em'}}>{n}</div>)}
        </div>
      );
    })}
  </div>
);
