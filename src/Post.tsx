import React from 'react';
import {AbsoluteFill} from 'remotion';
import {brand} from './brand';
import {PostEstudio} from './PostEstudio';

// Publicación de imagen 1080x1350. En "title", lo que va después de "|" sale en serif violeta.
export type PostProps = {
  kicker?: string;          // etiqueta chica arriba, ej. "Automatización"
  title: string;
  points?: string[];        // hasta 4 puntos
  footer?: string;          // llamado a la acción
  variant?: 'light' | 'dark';
  plantilla?: boolean;      // true = diseño plano anterior; por defecto, imagen con el estándar nuevo (PostEstudio)
  layout?: string;          // fuerza una composición de PostEstudio
};

const Logo: React.FC<{size: number; light?: boolean}> = ({size, light}) => (
  <svg viewBox="0 0 48 48" width={size} height={size}>
    <g fill="none" strokeWidth="8" strokeLinejoin="round">
      <path stroke={light ? '#B9A3FF' : brand.accent} d="M5 31V19l13-13h14L19 19v10" />
      <path stroke={light ? '#FFFFFF' : brand.accentDark} d="M43 17v12L30 42H16l13-13V19" />
    </g>
  </svg>
);

export const Post: React.FC<PostProps> = (p) => (p.plantilla ? <PostPlano {...p} /> : <PostEstudio {...p} />);

const PostPlano: React.FC<PostProps> = ({kicker, title, points = [], footer, variant = 'light'}) => {
  const dark = variant === 'dark';
  const fg = dark ? '#FFFFFF' : brand.text;
  const [main, accent] = title.split('|');
  return (
    <AbsoluteFill style={{
      background: dark
        ? `linear-gradient(150deg, ${brand.accentDark}, #1B1035)`
        : `linear-gradient(150deg, ${brand.bgA} 10%, ${brand.bgB} 55%, ${brand.bgC})`,
      fontFamily: brand.font, color: fg, padding: 90, display: 'flex', flexDirection: 'column'}}>
      {[0, 1].map((i) => (
        <div key={i} style={{position: 'absolute', right: -220 - i * 140, bottom: -220 - i * 140, width: 700 + i * 280,
          height: 700 + i * 280, borderRadius: '50%', border: `2px solid ${dark ? '#FFFFFF14' : brand.accent + '1C'}`}} />
      ))}
      <div style={{display: 'flex', alignItems: 'center', gap: 16, fontWeight: 800, fontSize: 40}}>
        <Logo size={54} light={dark} />Ítera
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40}}>
        {kicker && <div style={{alignSelf: 'flex-start', fontSize: 30, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase',
          color: dark ? '#D9CCFF' : brand.accent, background: dark ? '#FFFFFF14' : brand.accent + '14',
          padding: '10px 22px', borderRadius: 999}}>{kicker}</div>}
        <div style={{fontSize: points.length ? 84 : 104, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2}}>
          {main}
          {accent && <span style={{fontFamily: brand.serif, fontStyle: 'italic', fontWeight: 400,
            color: dark ? '#C9B6FF' : brand.accent2, fontSize: (points.length ? 84 : 104) * 1.12}}>{accent}</span>}
        </div>
        {points.length > 0 && (
          <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
            {points.slice(0, 4).map((p, i) => (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, background: dark ? '#FFFFFF10' : '#FFFFFF',
                borderRadius: 24, padding: '22px 28px', boxShadow: dark ? 'none' : `0 14px 36px ${brand.accentDark}18`}}>
                <div style={{width: 52, height: 52, borderRadius: 16, display: 'grid', placeItems: 'center', fontSize: 28, fontWeight: 800,
                  color: '#fff', background: brand.accent, flexShrink: 0}}>{i + 1}</div>
                <div style={{fontSize: 38, fontWeight: 500}}>{p}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      {footer && <div style={{fontSize: 34, fontWeight: 700, color: dark ? '#D9CCFF' : brand.muted}}>{footer}</div>}
    </AbsoluteFill>
  );
};
