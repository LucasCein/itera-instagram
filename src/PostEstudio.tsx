import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {brand} from './brand';
import {matrixFor} from './pro/intermedio';
import SETS from '../public/sets/sets.json';

// Imagen diaria 1080×1350 con el estándar nuevo (Lucas, 21/12/2026): escenarios fotorrealistas de Blender
// (scripts/estudio/sets_diarios.py --post → public/sets/post-*.jpg) con la información proyectada en la pantalla
// del teléfono o la laptop del set, o tipografía editorial sobre un set desenfocado. Rota entre 5 composiciones.

type Quad = [number, number][];
const sets = SETS as unknown as Record<string, {w: number; h: number; quad?: Quad; aspecto?: number}>;

export type PostEstudioProps = {kicker?: string; title: string; points?: string[]; footer?: string; variant?: 'light' | 'dark'; layout?: string};

const V = {violet: '#663ADA', deep: '#382078', lilac: '#C9B6FF', ink: '#120D22', lav: '#F4F0FC', text: '#1D1534', muted: '#6B6283'};
const strip = (t = '') => t.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
const hash = (t: string) => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const LAYOUTS = ['podio', 'escritorio', 'laptop', 'editorial-estudio', 'editorial-escritorio'] as const;

const Logo: React.FC<{size: number; light?: boolean}> = ({size, light}) => (
  <svg viewBox="0 0 48 48" width={size} height={size}>
    <g fill="none" strokeWidth="8" strokeLinejoin="round">
      <path stroke={light ? '#B9A3FF' : V.violet} d="M5 31V19l13-13h14L19 19v10" />
      <path stroke={light ? '#FFFFFF' : V.deep} d="M43 17v12L30 42H16l13-13V19" />
    </g>
  </svg>
);

const Titulo: React.FC<{title: string; size: number; noche: boolean; align?: 'left' | 'center'}> = ({title, size, noche, align = 'left'}) => {
  const [main, accent] = strip(title).split('|');
  return (
    <div style={{fontFamily: brand.font, fontWeight: 750, fontSize: size, lineHeight: 1.02, letterSpacing: -size * 0.03, textAlign: align,
      color: noche ? '#fff' : V.text, textShadow: noche ? '0 6px 30px rgba(0,0,0,0.35)' : '0 4px 24px rgba(255,255,255,0.6)'}}>
      {main}
      {accent && <span style={{fontFamily: brand.serif, fontStyle: 'italic', fontWeight: 400, fontSize: size * 1.12, letterSpacing: 0,
        color: noche ? V.lilac : V.violet}}>{accent}</span>}
    </div>
  );
};

const Kicker: React.FC<{text?: string; noche: boolean}> = ({text, noche}) => !text ? null : (
  <div style={{alignSelf: 'flex-start', fontFamily: brand.font, fontSize: 26, fontWeight: 700, letterSpacing: 2.5, textTransform: 'uppercase',
    color: noche ? V.lilac : V.violet, display: 'flex', alignItems: 'center', gap: 14}}>
    <span style={{width: 34, height: 3, background: noche ? V.lilac : V.violet, borderRadius: 2}} />{strip(text)}
  </div>
);

const Marca: React.FC<{noche: boolean}> = ({noche}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: brand.font, fontWeight: 800, fontSize: 32, color: noche ? '#fff' : V.text}}>
    <Logo size={42} light={noche} />Ítera
  </div>
);

const Cta: React.FC<{text?: string}> = ({text}) => !text ? null : (
  <div style={{alignSelf: 'flex-start', fontFamily: brand.font, fontSize: 30, fontWeight: 750, color: '#fff', padding: '18px 30px', borderRadius: 999,
    background: `linear-gradient(135deg, #7B52EE, ${V.violet} 55%, ${V.deep})`, boxShadow: '0 18px 40px rgba(56,32,120,0.45), inset 0 1px 0 rgba(255,255,255,0.3)'}}>
    {strip(text)} →
  </div>
);

// Pantalla proyectada en el equipo del set.
const Pantalla: React.FC<{set: string; W: number; radius: number; children: React.ReactNode}> = ({set, W, radius, children}) => {
  const info = sets[set];
  if (!info?.quad) return null;
  const H = W * (info.aspecto ?? 2.16);
  const q = info.quad.map(([x, y]) => [(x * 1080) / info.w, (y * 1350) / info.h]) as Quad;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: matrixFor(W, H, q), borderRadius: radius, overflow: 'hidden'}}>
      {children}
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(118deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 32%, rgba(255,255,255,0) 48%)'}} />
      <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 ${W * 0.08}px rgba(0,0,0,0.2)`}} />
    </div>
  );
};

// Interfaz de app (teléfono): la lista de puntos como tarjetas.
const AppLista: React.FC<{kicker?: string; points: string[]; footer?: string; W: number}> = ({kicker, points, footer, W}) => (
  <div style={{width: '100%', height: '100%', background: '#F4F0FC', fontFamily: brand.font, color: V.text, display: 'flex', flexDirection: 'column'}}>
    <div style={{height: W * 0.15}} />
    <div style={{padding: `0 ${W * 0.07}px`, fontSize: W * 0.045, fontWeight: 700, color: V.violet, letterSpacing: 1.5, textTransform: 'uppercase'}}>{strip(kicker || 'Ítera')}</div>
    <div style={{padding: `${W * 0.02}px ${W * 0.07}px ${W * 0.05}px`, fontSize: W * 0.085, fontWeight: 800, letterSpacing: -1}}>Revisión rápida</div>
    <div style={{display: 'flex', flexDirection: 'column', gap: W * 0.035, padding: `0 ${W * 0.05}px`}}>
      {points.slice(0, 4).map((p, i) => (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: W * 0.04, background: '#fff', borderRadius: W * 0.05, padding: `${W * 0.045}px ${W * 0.05}px`,
          boxShadow: '0 8px 22px rgba(56,32,120,0.10)'}}>
          <div style={{width: W * 0.11, height: W * 0.11, borderRadius: W * 0.03, background: `linear-gradient(135deg, #8E6BFF, ${V.violet})`, color: '#fff',
            display: 'grid', placeItems: 'center', fontSize: W * 0.055, fontWeight: 800, flexShrink: 0}}>{i + 1}</div>
          <div style={{fontSize: W * 0.058, fontWeight: 650, lineHeight: 1.2}}>{strip(p)}</div>
        </div>
      ))}
    </div>
    <div style={{flex: 1}} />
    {footer && <div style={{margin: `0 ${W * 0.05}px ${W * 0.1}px`, padding: `${W * 0.045}px`, borderRadius: W * 0.05, background: V.violet, color: '#fff',
      textAlign: 'center', fontSize: W * 0.055, fontWeight: 750}}>{strip(footer)}</div>}
  </div>
);

// Interfaz de escritorio (laptop): checklist tipo documento.
const DocLista: React.FC<{kicker?: string; points: string[]; W: number}> = ({kicker, points, W}) => (
  <div style={{width: '100%', height: '100%', background: '#fff', fontFamily: brand.font, color: V.text, display: 'flex'}}>
    <div style={{width: W * 0.2, background: '#F4F0FC', padding: W * 0.025, display: 'flex', flexDirection: 'column', gap: W * 0.016}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: W * 0.024}}><Logo size={W * 0.03} />Ítera</div>
      {['Inicio', strip(kicker || 'Proyecto'), 'Clientes', 'Ajustes'].map((t, i) => (
        <div key={i} style={{fontSize: W * 0.019, fontWeight: 600, padding: `${W * 0.008}px ${W * 0.012}px`, borderRadius: 8,
          background: i === 1 ? V.violet : 'transparent', color: i === 1 ? '#fff' : V.muted}}>{t}</div>
      ))}
    </div>
    <div style={{flex: 1, padding: `${W * 0.04}px ${W * 0.045}px`}}>
      <div style={{fontSize: W * 0.02, fontWeight: 700, color: V.violet, letterSpacing: 1.5, textTransform: 'uppercase'}}>{strip(kicker || 'Checklist')}</div>
      <div style={{fontSize: W * 0.042, fontWeight: 800, marginTop: W * 0.006, marginBottom: W * 0.025, letterSpacing: -1}}>Checklist</div>
      {points.slice(0, 4).map((p, i) => (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: W * 0.018, padding: `${W * 0.016}px 0`, borderBottom: '1px solid #EEE8FA'}}>
          <div style={{width: W * 0.03, height: W * 0.03, borderRadius: W * 0.008, background: V.violet, color: '#fff', display: 'grid', placeItems: 'center',
            fontSize: W * 0.02, fontWeight: 800}}>✓</div>
          <div style={{fontSize: W * 0.028, fontWeight: 600}}>{strip(p)}</div>
        </div>
      ))}
    </div>
  </div>
);

const Grano: React.FC<{o: number}> = ({o}) => (
  <AbsoluteFill style={{opacity: o, mixBlendMode: 'overlay',
    backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"}} />
);

export const PostEstudio: React.FC<PostEstudioProps> = ({kicker, title, points = [], footer, variant = 'light', layout}) => {
  const noche = variant === 'dark';
  const m = noche ? 'noche' : 'dia';
  const lay = layout && (LAYOUTS as readonly string[]).includes(layout) ? layout : LAYOUTS[hash(title) % LAYOUTS.length];
  const len = strip(title).replace('|', '').length;
  const veloIzq = noche
    ? 'linear-gradient(90deg, rgba(14,9,30,0.9) 0%, rgba(14,9,30,0.7) 46%, rgba(14,9,30,0) 68%)'
    : 'linear-gradient(90deg, rgba(246,242,252,0.94) 0%, rgba(246,242,252,0.78) 46%, rgba(246,242,252,0) 68%)';

  if (lay === 'podio' || lay === 'escritorio') {
    const set = `post-telefono-${lay}-${m}`;
    const size = (len > 34 ? 66 : len > 22 ? 76 : 90) * (lay === 'escritorio' ? 0.9 : 1);
    return (
      <AbsoluteFill style={{background: V.ink}}>
        <Img src={staticFile(`sets/${set}.jpg`)} style={{width: 1080, height: 1350}} />
        <Pantalla set={set} W={420} radius={52}><AppLista kicker={kicker} points={points} footer={footer} W={420} /></Pantalla>
        <AbsoluteFill style={{background: veloIzq}} />
        <AbsoluteFill style={{padding: '80px 0 90px 80px', width: lay === 'escritorio' ? 520 : 600, display: 'flex', flexDirection: 'column', gap: 34}}>
          <Marca noche={noche} />
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 30}}>
            <Kicker text={kicker} noche={noche} />
            <Titulo title={title} size={size} noche={noche} />
          </div>
          <Cta text={footer} />
        </AbsoluteFill>
        <Grano o={noche ? 0.12 : 0.08} />
      </AbsoluteFill>
    );
  }

  if (lay === 'laptop') {
    const set = `post-laptop-oficina-${m}`;
    return (
      <AbsoluteFill style={{background: V.ink}}>
        <Img src={staticFile(`sets/${set}.jpg`)} style={{width: 1080, height: 1350}} />
        <Pantalla set={set} W={1100} radius={4}><DocLista kicker={kicker} points={points} W={1100} /></Pantalla>
        <AbsoluteFill style={{background: noche
          ? 'linear-gradient(180deg, rgba(14,9,30,0.85) 0%, rgba(14,9,30,0.4) 24%, rgba(14,9,30,0) 34%, rgba(14,9,30,0) 82%, rgba(14,9,30,0.7) 100%)'
          : 'linear-gradient(180deg, rgba(246,242,252,0.9) 0%, rgba(246,242,252,0.45) 24%, rgba(246,242,252,0) 34%, rgba(246,242,252,0) 82%, rgba(246,242,252,0.75) 100%)'}} />
        <AbsoluteFill style={{padding: '70px 80px 70px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
          <Marca noche={noche} />
          <Titulo title={title} size={len > 30 ? 64 : 76} noche={noche} align="center" />
          <div style={{flex: 1}} />
          <div style={{alignSelf: 'center'}}><Cta text={footer} /></div>
        </AbsoluteFill>
        <Grano o={noche ? 0.12 : 0.08} />
      </AbsoluteFill>
    );
  }

  // Editorial: set desenfocado, título grande y puntos en tarjetas de vidrio.
  const fondo = `fondo-${lay === 'editorial-estudio' ? 'estudio' : 'escritorio'}-${m}`;
  return (
    <AbsoluteFill style={{background: V.ink, overflow: 'hidden'}}>
      <Img src={staticFile(`sets/${fondo}.jpg`)} style={{position: 'absolute', width: 1080, height: 1920, top: -420, filter: 'blur(10px)', transform: 'scale(1.06)'}} />
      <AbsoluteFill style={{background: noche ? 'rgba(14,9,30,0.48)' : 'rgba(246,242,252,0.42)'}} />
      <AbsoluteFill style={{padding: 80, display: 'flex', flexDirection: 'column', gap: 34}}>
        <Marca noche={noche} />
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 34}}>
          <Kicker text={kicker} noche={noche} />
          <Titulo title={title} size={points.length ? (len > 30 ? 80 : 94) : 112} noche={noche} />
          <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 10}}>
            {points.slice(0, 4).map((p, i) => (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '22px 28px', borderRadius: 26, fontFamily: brand.font,
                background: noche ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.62)', backdropFilter: 'blur(14px)',
                border: noche ? '1px solid rgba(255,255,255,0.14)' : '1px solid rgba(255,255,255,0.9)',
                boxShadow: noche ? '0 20px 50px rgba(0,0,0,0.35)' : '0 18px 40px rgba(56,32,120,0.12)'}}>
                <div style={{fontFamily: brand.serif, fontStyle: 'italic', fontSize: 54, lineHeight: 1, color: noche ? V.lilac : V.violet, width: 44}}>{i + 1}</div>
                <div style={{fontSize: 36, fontWeight: 600, color: noche ? '#fff' : V.text}}>{strip(p)}</div>
              </div>
            ))}
          </div>
        </div>
        <Cta text={footer} />
      </AbsoluteFill>
      <Grano o={noche ? 0.12 : 0.08} />
    </AbsoluteFill>
  );
};
