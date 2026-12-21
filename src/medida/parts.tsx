import React from 'react';
import {Img, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {C, F} from '../campaign/theme';
import {ease as E, tw} from '../personajes/anim';

loadFont({family: 'Caveat', url: staticFile('fonts/caveat.woff2'), weight: '500 700'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});

export const MONO = '"IBM Plex Mono", ui-monospace, monospace';
export const HAND = '"Caveat", cursive';
export const INK = '#15121F';

export type Rect = {x: number; y: number; w: number; h: number};
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const lerpRect = (a: Rect, b: Rect, p: number): Rect => ({
  x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p),
});

// ---------- Desenfoque de movimiento ----------
// Cada elemento que se mueve rápido pide un filtro SVG con desenfoque direccional
// proporcional a su velocidad (px por cuadro). Se dibujan todos juntos en <BlurDefs>.
export type BlurReq = {id: string; x: number; y: number};
export const makeBlur = () => {
  const list: BlurReq[] = [];
  const blur = (id: string, vx: number, vy: number, k = 0.22): string | undefined => {
    const x = Math.min(28, Math.abs(vx) * k);
    const y = Math.min(28, Math.abs(vy) * k);
    if (x < 0.35 && y < 0.35) return undefined;
    list.push({id, x, y});
    return `url(#${id})`;
  };
  return {list, blur};
};
export const BlurDefs: React.FC<{list: BlurReq[]}> = ({list}) => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <defs>
      {list.map((b) => (
        <filter key={b.id} id={b.id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${b.x.toFixed(2)} ${b.y.toFixed(2)}`} />
        </filter>
      ))}
    </defs>
  </svg>
);

// ---------- Cinta métrica ----------
// Banda violeta con marcas cada 10 px y números cada 100 px. offset desplaza la graduación.
export const Tape: React.FC<{length: number; thick?: number; offset?: number; vertical?: boolean; hook?: boolean}> = ({
  length, thick = 56, offset = 0, hook = false,
}) => {
  const step = 10;
  const phase = -(((offset % 100) + 100) % 100);
  const base = Math.floor(offset / 100);
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i < length / step + 12; i++) {
    const x = phase + i * step;
    if (x < 2 || x > length - 2) continue;
    const long = i % 10 === 0;
    const mid = i % 5 === 0;
    const h = long ? thick * 0.46 : mid ? thick * 0.32 : thick * 0.2;
    ticks.push(<line key={`t${i}`} x1={x} x2={x} y1={0} y2={h} stroke="#fff" strokeWidth={long ? 2.4 : 1.6} opacity={long ? 0.95 : 0.7} />);
    if (long) {
      ticks.push(
        <text key={`n${i}`} x={x + 4} y={thick - thick * 0.16} fill="#fff" fontFamily={MONO} fontWeight={700}
          fontSize={thick * 0.3} opacity={0.92}>{(base + i / 10) * 10}</text>,
      );
    }
  }
  return (
    <div style={{width: length, height: thick, position: 'relative'}}>
      <svg width={length} height={thick} style={{display: 'block', overflow: 'visible',
        filter: 'drop-shadow(0 10px 18px rgba(56,32,120,0.28))'}}>
        <defs>
          <linearGradient id="tapeG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7A52EA" />
            <stop offset="0.55" stopColor={C.violet} />
            <stop offset="1" stopColor="#5129C2" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={length} height={thick} rx={5} fill="url(#tapeG)" />
        <rect x={0} y={1} width={length} height={2} fill="rgba(255,255,255,0.35)" />
        {ticks}
        {hook && <rect x={length - 6} y={-8} width={16} height={thick + 16} rx={3} fill="#C9C7D1" stroke="#8D8A99" strokeWidth={2} />}
      </svg>
    </div>
  );
};

// Etiqueta colgante (como la de una prenda): hilo + cartel.
export const Tag: React.FC<{text: string; sub?: string; string?: number; w?: number; dark?: boolean}> = ({
  text, sub, string = 46, w = 250, dark,
}) => (
  <div style={{position: 'relative', width: w, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <div style={{width: 2.5, height: string, background: dark ? '#fff' : INK, opacity: 0.8}} />
    <div style={{width: w, padding: '18px 16px 16px', borderRadius: 14, position: 'relative',
      background: dark ? INK : '#fff', color: dark ? '#fff' : INK, textAlign: 'center',
      border: `2.5px solid ${INK}`, boxShadow: '0 18px 34px rgba(40,20,90,0.22)'}}>
      <div style={{position: 'absolute', top: 8, left: '50%', marginLeft: -7, width: 14, height: 14, borderRadius: 7,
        border: `2.5px solid ${dark ? '#fff' : INK}`, background: dark ? INK : C.lav}} />
      <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: '0.08em', marginTop: 8, whiteSpace: 'nowrap'}}>{text}</div>
      {sub && <div style={{fontFamily: F.sans, fontSize: 21, fontWeight: 500, opacity: 0.6, marginTop: 2, whiteSpace: 'nowrap'}}>{sub}</div>}
    </div>
  </div>
);

// ---------- Titulares con máscara ----------
// "*texto*" va en Instrument Serif itálica violeta. Cada palabra sube desde una máscara y sale hacia arriba.
type Seg = {t: string; s: boolean};
const parse = (line: string): Seg[][] => {
  const segs: Seg[] = [];
  line.split('*').forEach((part, i) => part && segs.push({t: part, s: i % 2 === 1}));
  const words: Seg[][] = [];
  segs.forEach((sg) => sg.t.split(' ').filter(Boolean).forEach((w) => words.push([{t: w, s: sg.s}])));
  return words;
};
export const Headline: React.FC<{t: number; inAt: number; outAt: number; lines: string[]; top?: number; size?: number; align?: 'center' | 'left'}> = ({
  t, inAt, outAt, lines, top = 285, size = 84,
}) => {
  if (t < inAt - 0.05 || t > outAt + 0.6) return null;
  let wi = 0;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', color: INK}}>
      {lines.map((ln, li) => {
        const words = parse(ln);
        return (
          <div key={li} style={{display: 'block', whiteSpace: 'nowrap', lineHeight: 1.02, height: size * 1.12}}>
            {words.map(([w], i) => {
              const n = wi++;
              const a = inAt + n * 0.055 + li * 0.08;
              const yin = tw(t, a, a + 0.62, 112, 0, E.out);
              const b = outAt + n * 0.022;
              const yout = tw(t, b, b + 0.3, 0, -118, E.in);
              const rot = tw(t, a, a + 0.62, 7, 0, E.out);
              return (
                <span key={i} style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom',
                  padding: `0 ${size * 0.04}px ${size * 0.16}px`, margin: `0 ${size * 0.1}px ${-size * 0.16}px`}}>
                  <span style={{display: 'inline-block', transform: `translateY(${yin + yout}%) rotate(${rot}deg)`, transformOrigin: '0 100%',
                    fontFamily: w.s ? F.serif : F.sans, fontStyle: w.s ? 'italic' : 'normal',
                    fontWeight: w.s ? 400 : 700, fontSize: w.s ? size * 1.2 : size,
                    letterSpacing: w.s ? '-0.01em' : '-0.045em', color: w.s ? C.violet : INK}}>{w.t}</span>
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Plantilla genérica (el "talle único") ----------
export const TemplateScreen: React.FC<{w: number; h: number}> = ({w, h}) => {
  const g = '#D9D6E0';
  const g2 = '#C7C3D0';
  return (
    <div style={{width: w, height: h, background: '#EFEDF3', position: 'relative', fontFamily: F.sans}}>
      <div style={{position: 'absolute', top: 70, left: 26, right: 26, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{padding: '8px 14px', border: `3px dashed ${g2}`, borderRadius: 8, fontFamily: MONO, fontWeight: 700, fontSize: 17, color: '#9C97A8'}}>TU LOGO</div>
        <div style={{display: 'flex', gap: 7}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 30, height: 5, borderRadius: 3, background: g2}} />)}</div>
      </div>
      <div style={{position: 'absolute', top: 140, left: 26, right: 26, height: 260, borderRadius: 18, background: g, overflow: 'hidden'}}>
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="0" y1="0" x2="100" y2="100" stroke="#C3BFCC" strokeWidth="0.6" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="#C3BFCC" strokeWidth="0.6" />
        </svg>
      </div>
      <div style={{position: 'absolute', top: 430, left: 26, fontSize: 30, fontWeight: 700, color: '#A9A4B4', letterSpacing: '-0.02em'}}>Título genérico</div>
      {[0, 1].map((i) => <div key={i} style={{position: 'absolute', top: 484 + i * 22, left: 26, width: i ? 220 : 300, height: 10, borderRadius: 5, background: g}} />)}
      <div style={{position: 'absolute', top: 550, left: 26, width: 150, height: 50, borderRadius: 25, background: g2,
        color: '#fff', fontWeight: 700, fontSize: 19, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Botón</div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{position: 'absolute', top: 630 + Math.floor(i / 2) * 112, left: 26 + (i % 2) * 176, width: 162, height: 100, borderRadius: 14, background: g}} />
      ))}
    </div>
  );
};

// ---------- Herramientas sueltas ----------
const CardShell: React.FC<{title: string; children: React.ReactNode; accent?: string}> = ({title, children, accent = '#8E8A99'}) => (
  <div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 26, overflow: 'hidden', fontFamily: F.sans, color: INK,
    border: '1.5px solid rgba(21,18,31,0.08)'}}>
    <div style={{height: 54, display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px', borderBottom: '1px solid rgba(21,18,31,0.08)', background: '#FAFAFC'}}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.85}} />)}
      <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 19, color: accent, marginLeft: 6, whiteSpace: 'nowrap'}}>{title}</div>
    </div>
    <div style={{position: 'absolute', top: 54, left: 0, right: 0, bottom: 0}}>{children}</div>
  </div>
);

export const ToolPlanilla: React.FC = () => (
  <CardShell title="planilla_final_v3.xlsx">
    <div style={{position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '44px 1fr 1fr 1fr', gridAutoRows: 40}}>
      {Array.from({length: 24}, (_, i) => {
        const r = Math.floor(i / 4);
        const c = i % 4;
        const head = r === 0;
        const err = r === 3 && c === 3;
        return (
          <div key={i} style={{borderRight: '1px solid #E6E4EC', borderBottom: '1px solid #E6E4EC', display: 'flex', alignItems: 'center',
            padding: '0 10px', background: head ? '#F1F0F5' : err ? '#FFE3E6' : c === 0 ? '#FAFAFC' : '#fff',
            fontFamily: MONO, fontSize: 16, color: err ? '#D63A4B' : '#77738A', fontWeight: head || err ? 700 : 500}}>
            {head ? ['', 'PEDIDO', 'CLIENTE', 'ESTADO'][c] : c === 0 ? r : err ? '#¡REF!' :
              <div style={{width: `${40 + ((r * 7 + c * 13) % 45)}%`, height: 8, borderRadius: 4, background: '#DCDAE3'}} />}
          </div>
        );
      })}
    </div>
  </CardShell>
);

export const ToolChat: React.FC = () => (
  <CardShell title="47 chats sin leer" accent="#D63A4B">
    <div style={{position: 'absolute', inset: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10}}>
      {['¿Tenés stock?', '¿Precio por mayor?', '¿Y mi pedido?'].map((m, i) => (
        <div key={m} style={{alignSelf: i === 1 ? 'flex-end' : 'flex-start', background: i === 1 ? '#EDE7FF' : '#F1F0F5',
          borderRadius: 18, padding: '10px 16px', fontSize: 22, fontWeight: 500, color: INK, display: 'flex', gap: 10, alignItems: 'baseline'}}>
          {m}<span style={{fontSize: 14, opacity: 0.45, fontFamily: MONO}}>{['09:12', '09:13', '09:15'][i]}</span>
        </div>
      ))}
    </div>
  </CardShell>
);

export const ToolWeb: React.FC = () => (
  <CardShell title="plantilla-gratis.com">
    <div style={{position: 'absolute', inset: 16}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{padding: '4px 10px', border: '2.5px dashed #C7C3D0', borderRadius: 6, fontFamily: MONO, fontWeight: 700, fontSize: 14, color: '#9C97A8'}}>TU LOGO</div>
        <div style={{display: 'flex', gap: 6}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 26, height: 5, borderRadius: 3, background: '#D9D6E0'}} />)}</div>
      </div>
      <div style={{marginTop: 14, height: 96, borderRadius: 12, background: '#E6E3EC'}} />
      <div style={{marginTop: 12, fontSize: 22, fontWeight: 700, color: '#A9A4B4'}}>Bienvenidos a mi sitio</div>
      <div style={{marginTop: 8, width: 200, height: 8, borderRadius: 4, background: '#E1DEE8'}} />
    </div>
  </CardShell>
);

export const ToolCuaderno: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, borderRadius: 22, overflow: 'hidden', background: '#FFFBEC',
    border: '1.5px solid rgba(21,18,31,0.1)',
    backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 41px, rgba(80,120,200,0.28) 41px 43px)', backgroundPositionY: 22}}>
    <div style={{position: 'absolute', top: 0, bottom: 0, left: 58, width: 2.5, background: 'rgba(220,70,80,0.5)'}} />
    <div style={{position: 'absolute', top: 30, left: 74, right: 14, fontFamily: HAND, fontWeight: 600, fontSize: 36, lineHeight: '43px', color: '#2B3A78'}}>
      <div>Pedido Juan → 3 u.</div>
      <div><span style={{textDecoration: 'line-through'}}>¿pagó?</span> ¿¿no??</div>
      <div>Llamar a Marta!!</div>
      <div style={{color: '#C2364A'}}>stock ???</div>
      <div>Envío martes</div>
    </div>
  </div>
);

// Versión "plano" de cada herramienta: la misma caja medida y ordenada.
export const Wire: React.FC<{kind: number; w: number; h: number}> = ({kind, w, h}) => {
  const bar = (x: number, y: number, ww: number, hh = 8, o = 1) => (
    <div style={{position: 'absolute', left: x, top: y, width: ww, height: hh, borderRadius: hh / 2, background: 'rgba(102,58,218,0.22)', opacity: o}} />
  );
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: 10, background: 'rgba(255,255,255,0.92)',
      border: `2px dashed rgba(102,58,218,0.55)`}}>
      {kind === 2 && (<>{bar(16, h / 2 - 9, 70, 18)}{bar(w - 220, h / 2 - 4, 50)}{bar(w - 155, h / 2 - 4, 50)}{bar(w - 90, h / 2 - 4, 50)}</>)}
      {kind === 1 && (<>{bar(20, 30, w * 0.7, 26)}{bar(20, 68, w * 0.55, 26)}{bar(20, 118, w * 0.8)}{bar(20, 136, w * 0.6)}
        <div style={{position: 'absolute', left: 20, top: 172, width: 120, height: 36, borderRadius: 18, background: 'rgba(102,58,218,0.35)'}} /></>)}
      {kind === 3 && (
        <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
          <line x1={14} y1={14} x2={w - 14} y2={h - 14} stroke="rgba(102,58,218,0.25)" strokeWidth={2} />
          <line x1={w - 14} y1={14} x2={14} y2={h - 14} stroke="rgba(102,58,218,0.25)" strokeWidth={2} />
        </svg>
      )}
      {kind === 0 && [0, 1, 2, 3].map((i) => (
        <div key={i} style={{position: 'absolute', top: 12, bottom: 12, left: 12 + i * ((w - 24) / 4), width: (w - 24) / 4 - 12,
          borderRadius: 8, background: 'rgba(102,58,218,0.12)'}} />
      ))}
    </div>
  );
};

// Recorte de una captura: muestra la región (sx,sy,sw,sh) de una imagen W×H llenando la caja.
export const Crop: React.FC<{src: string; W: number; H: number; sx: number; sy: number; sw: number; sh: number; w: number; h: number; opacity?: number}> = ({
  src, W, H, sx, sy, sw, sh, w, h, opacity = 1,
}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: -sx * (w / sw), top: -sy * (h / sh), width: W * (w / sw), height: H * (h / sh),
    maxWidth: 'none', opacity}} />
);

// Pastilla de vidrio claro.
export const Chip: React.FC<{children: React.ReactNode; dot?: string; size?: number}> = ({children, dot, size = 26}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: `${size * 0.5}px ${size * 0.9}px`, borderRadius: 999,
    background: 'rgba(255,255,255,0.86)', border: '1.5px solid rgba(102,58,218,0.14)', boxShadow: '0 16px 36px rgba(56,32,120,0.14)',
    fontFamily: F.sans, fontWeight: 600, fontSize: size, color: INK, whiteSpace: 'nowrap', letterSpacing: '-0.01em'}}>
    {dot && <div style={{width: size * 0.42, height: size * 0.42, borderRadius: '50%', background: dot, boxShadow: `0 0 0 5px ${dot}33`}} />}
    {children}
  </div>
);
