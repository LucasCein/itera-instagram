import React, {createContext, useContext} from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {brand, layout} from './brand';
import {Character} from './Character';
import {PodcastSet} from './Podcaster';

type Base = {seconds: number; say?: string; audio?: string};
export type Scene = Base & (
  | {type: 'hook'; text: string; highlight?: string}
  | {type: 'bigtext'; text: string}
  | {type: 'problem'; title: string; items: string[]}
  | {type: 'stat'; value: number; prefix?: string; suffix?: string; label: string}
  | {type: 'ecommerce'; title: string}
  | {type: 'dashboard'; title: string}
  | {type: 'automation'; title: string; nodes: string[]}
  | {type: 'steps'; title: string; steps: string[]}
  | {type: 'chat'; title?: string; contact?: string; messages: {me?: boolean; text: string}[]}
  | {type: 'calendar'; title: string; note?: string}
  | {type: 'sheet'; title: string; mode?: 'chaos' | 'ok'}
  | {type: 'search'; query: string; title?: string; found?: boolean; business?: string}
  | {type: 'phone'; title: string; notifications: string[]}
  | {type: 'compare'; title?: string; before: string[]; after: string[]; beforeLabel?: string; afterLabel?: string}
  | {type: 'clock'; title: string}
  | {type: 'loading'; title: string; end?: string}
  | {type: 'storm'; title?: string; items: string[]}
  | {type: 'flow'; title: string; steps: {icon: string; label: string}[]}
  | {type: 'boxes'; title: string; alert?: string}
  | {type: 'slider'; title?: string; before: string; after: string; beforeIcons?: string[]; afterIcons?: string[]}
  | {type: 'project'; title?: string; image: string; device?: 'web' | 'movil'; url: string; tag?: string; points?: string[]; scroll?: number}
  | {type: 'cta'; text: string; sub?: string}
);

// look: estilo visual del video (fondo, colores, transición, posición del personaje).
// 0 lavanda, 1 noche, 2 cuadrícula, 3 violeta. Si no viene, se usa 0.
// format: 'presentador' (con el personaje) o 'pantalla' (sin personaje: animación a pantalla completa
// con subtítulos grandes palabra por palabra). Si no viene, 'presentador'.
// 'podcast': arriba la animación, en el medio la palabra que se dice y abajo el presentador en su escritorio (estilo neón).
// 'guia': el vendedor (imágenes de IA en public/character) abre y cierra el video; en el medio, animación a pantalla completa.
export type CharacterImgs = {base: string; a?: string; o?: string; blink?: string; logo?: {x: number; y: number; w: number}};
export type ReelProps = {scenes: Scene[]; music?: string; look?: number; format?: 'presentador' | 'pantalla' | 'podcast' | 'guia'; character?: CharacterImgs};

const FPS = 30;
export const reelDuration = (p: ReelProps) =>
  Math.max(1, Math.round(p.scenes.reduce((a, s) => a + s.seconds, 0) * FPS));

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Theme = {
  id: number; dark: boolean; text: string; muted: string; card: string; cardBorder: string; soft: string;
  serifColor: string; subBg: string; subFg: string; charLeft: number; shirt?: string; shirtDark?: string;
  transition: 'fade' | 'slide' | 'zoom' | 'wipe'; hook: 'pop' | 'type' | 'zoom' | 'lines'; condensed?: boolean;
};
const THEMES: Theme[] = [
  {id: 0, dark: false, text: brand.text, muted: brand.muted, card: '#FFFFFF', cardBorder: brand.accent + '18', soft: brand.bgA,
    serifColor: brand.accent2, subBg: brand.text, subFg: '#fff', charLeft: 230, transition: 'fade', hook: 'pop'},
  {id: 1, dark: true, text: '#FFFFFF', muted: '#C9BEE8', card: '#2A1F47', cardBorder: '#FFFFFF14', soft: '#3A2C62',
    serifColor: '#B89CFF', subBg: '#FFFFFF', subFg: brand.text, charLeft: 40, transition: 'slide', hook: 'type'},
  {id: 2, dark: false, text: brand.text, muted: brand.muted, card: '#FFFFFF', cardBorder: brand.text + '14', soft: '#F6F4FA',
    serifColor: brand.accent2, subBg: brand.accent, subFg: '#fff', charLeft: 420, transition: 'zoom', hook: 'zoom',
    shirt: brand.text, shirtDark: '#000000'},
  {id: 3, dark: true, text: '#FFFFFF', muted: '#E6DDFF', card: '#FFFFFF1C', cardBorder: '#FFFFFF30', soft: '#FFFFFF22',
    serifColor: '#FFE9A8', subBg: '#FFFFFF', subFg: brand.accentDark, charLeft: 230, transition: 'wipe', hook: 'lines',
    shirt: '#1C1530', shirtDark: '#0E0A1A'},
  // 4 neón: fondo casi negro, tarjetas de vidrio, títulos gruesos en mayúsculas con brillo violeta.
  {id: 4, dark: true, text: '#FFFFFF', muted: '#A99BC9', card: '#15111FEE', cardBorder: '#8B5CF655', soft: '#211A33',
    serifColor: '#A98BFF', subBg: '#8B5CF6', subFg: '#fff', charLeft: 230, transition: 'zoom', hook: 'pop', condensed: true,
    shirt: '#5B35C9', shirtDark: '#3A2290'},
];
const ThemeCtx = createContext<Theme>(THEMES[0]);
const FullCtx = createContext(false);
const PodCtx = createContext(false);
const useT = () => useContext(ThemeCtx);

const usePop = (delay = 0) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping: 14, stiffness: 160}});
};

const Logo: React.FC<{size: number; light?: boolean}> = ({size, light}) => (
  <svg viewBox="0 0 48 48" width={size} height={size}>
    <g fill="none" strokeWidth="8" strokeLinejoin="round">
      <path stroke={light ? '#C7B3FF' : brand.accent} d="M5 31V19l13-13h14L19 19v10" />
      <path stroke={light ? '#FFFFFF' : brand.accentDark} d="M43 17v12L30 42H16l13-13V19" />
    </g>
  </svg>
);

const Background: React.FC = () => {
  const f = useCurrentFrame();
  const T = useT();
  let deco: React.ReactNode = null;
  let bg = '';
  if (T.id === 0) {
    bg = `linear-gradient(160deg, ${brand.bgA} 10%, ${brand.bgB} 55%, ${brand.bgC})`;
    deco = [0, 1, 2].map((i) => (
      <div key={i} style={{position: 'absolute', left: 540 - 380 - i * 120, top: 1450 - 380 - i * 120,
        width: 760 + i * 240, height: 760 + i * 240, borderRadius: '50%',
        border: `2px solid ${brand.accent}${['22', '18', '10'][i]}`,
        transform: `scale(${1 + Math.sin(f / 30 + i) * 0.02})`}} />
    ));
  } else if (T.id === 1) {
    bg = `radial-gradient(circle at 80% 15%, #4A2E9A 0%, #241845 45%, #140E26 100%)`;
    deco = Array.from({length: 26}).map((_, i) => {
      const x = (i * 137) % 1080;
      const y = ((i * 263 + f * (0.6 + (i % 4) * 0.3)) % 2000) - 40;
      return <div key={i} style={{position: 'absolute', left: x, top: 1920 - y, width: 6 + (i % 3) * 4, height: 6 + (i % 3) * 4,
        borderRadius: '50%', background: '#B89CFF', opacity: 0.18 + (i % 5) * 0.06}} />;
    });
  } else if (T.id === 2) {
    bg = '#FBFAFE';
    deco = (
      <>
        <div style={{position: 'absolute', inset: 0, backgroundImage: `radial-gradient(${brand.accent}30 2.5px, transparent 2.5px)`,
          backgroundSize: '44px 44px', backgroundPosition: `${f * 0.4}px ${f * 0.4}px`}} />
        {[0, 1].map((i) => (
          <div key={i} style={{position: 'absolute', width: 620, height: 620, borderRadius: '50%', filter: 'blur(60px)',
            background: i ? '#C7B3FF' : '#FFD9F0', opacity: 0.55,
            left: (i ? 560 : -200) + Math.sin(f / 40 + i) * 60, top: (i ? 1250 : 250) + Math.cos(f / 50 + i) * 60}} />
        ))}
        <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 14, background: brand.accent}} />
      </>
    );
  } else if (T.id === 4) {
    bg = '#07060B';
    deco = (
      <>
        <div style={{position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(#8B5CF614 2px, transparent 2px), linear-gradient(90deg, #8B5CF614 2px, transparent 2px)',
          backgroundSize: '90px 90px', backgroundPosition: `0 ${f * 0.5}px`, maskImage: 'radial-gradient(circle at 50% 35%, #000 20%, transparent 75%)'}} />
        <div style={{position: 'absolute', left: 140, top: 250, width: 800, height: 600, borderRadius: '50%', background: '#7B55F0',
          opacity: 0.16 + 0.04 * Math.sin(f / 20), filter: 'blur(120px)'}} />
      </>
    );
  } else {
    bg = `linear-gradient(200deg, ${brand.accent} 0%, ${brand.accentDark} 75%)`;
    deco = [0, 1, 2, 3].map((i) => (
      <div key={i} style={{position: 'absolute', left: -300 + i * 380, top: -200, width: 120, height: 2600,
        background: '#FFFFFF0C', transform: `rotate(25deg) translateY(${Math.sin(f / 45 + i) * 40}px)`}} />
    ));
  }
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      {deco}
      <div style={{position: 'absolute', top: 90, left: 80, display: 'flex', alignItems: 'center', gap: 16,
        fontFamily: brand.font, fontWeight: 800, fontSize: 44, color: T.text}}>
        <Logo size={56} light={T.dark} />{brand.name}
      </div>
    </AbsoluteFill>
  );
};

const Content: React.FC<{children: React.ReactNode; center?: boolean}> = ({children, center}) => {
  const T = useT();
  const full = useContext(FullCtx);
  const pod = useContext(PodCtx);
  const f = useCurrentFrame();
  // Sin personaje: el contenido ocupa el centro de la pantalla y se ve más grande. Podcast: mitad de arriba.
  const top = pod ? 120 : full ? 330 : layout.contentTop;
  const h = pod ? 760 : full ? 1040 : layout.contentHeight;
  const sc = (pod ? 0.9 : full ? 1.05 : 1) * (1 + Math.min(f, 150) * 0.0002);
  return (
    <div style={{transform: `scale(${sc})`, transformOrigin: '50% 50%', position: 'absolute', top, left: layout.contentLeft, width: layout.contentWidth,
      height: h, display: 'flex', flexDirection: 'column',
      justifyContent: center || full || pod ? 'center' : 'flex-start', gap: 26, fontFamily: brand.font, color: T.text}}>
      {children}
    </div>
  );
};

// Título: lo que va después de "|" sale en serif itálica, como en la web.
const Title: React.FC<{text: string; size?: number; delay?: number}> = ({text, size = 72, delay = 0}) => {
  const p = usePop(delay);
  const T = useT();
  const [main, accent] = text.split('|');
  if (T.condensed) {
    return (
      <div style={{fontFamily: brand.condensed, fontSize: size * 1.15, lineHeight: 1, textTransform: 'uppercase', letterSpacing: 0,
        transform: `translateY(${(1 - p) * 40}px)`, opacity: p, color: '#E9E4F5'}}>
        {main}
        {accent && <span style={{color: T.serifColor, textShadow: `0 0 24px ${T.serifColor}AA`}}>{accent}</span>}
      </div>
    );
  }
  return (
    <div style={{fontSize: size, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5,
      transform: `translateY(${(1 - p) * 40}px)`, opacity: p}}>
      {main}
      {accent && <span style={{fontFamily: brand.serif, fontStyle: 'italic', fontWeight: 400, color: T.serifColor,
        fontSize: size * 1.12}}>{accent}</span>}
    </div>
  );
};

const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const T = useT();
  return (
    <div style={{background: T.card, borderRadius: 28, padding: 30,
      boxShadow: T.dark ? '0 20px 50px #00000033' : `0 20px 50px ${brand.accentDark}22`, border: `1.5px solid ${T.cardBorder}`, ...style}}>{children}</div>
  );
};

const isHl = (w: string, hl: string[]) => hl.includes(w.toLowerCase().replace(/[.,!?¿¡:]/g, ''));

const Hook: React.FC<{text: string; highlight?: string}> = ({text, highlight}) => {
  const f = useCurrentFrame();
  const T = useT();
  const hl = (highlight || '').toLowerCase().split(' ').filter(Boolean);
  const words = text.split(' ');
  const hlStyle: React.CSSProperties = {fontFamily: brand.serif, fontStyle: 'italic', fontWeight: 400, color: T.serifColor, fontSize: 112};
  if (T.hook === 'type') {
    const chars = Math.floor(interpolate(f, [0, Math.max(12, text.length * 1.1)], [0, text.length], clamp));
    let used = 0;
    return (
      <Content center>
        <div style={{fontSize: 92, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2}}>
          {words.map((w, i) => {
            const k = Math.max(0, chars - used);
            used += w.length + 1;
            const cursor = k > 0 && k <= w.length && chars < text.length;
            return <span key={i} style={{display: 'inline-block', marginRight: 22, ...(isHl(w, hl) ? hlStyle : {})}}>
              {w.slice(0, k)}
              {cursor && <span style={{display: 'inline-block', width: 6, height: 80, marginRight: -6, background: T.serifColor, verticalAlign: 'middle'}} />}
              <span style={{color: 'transparent'}}>{w.slice(k)}</span>
            </span>;
          })}
        </div>
      </Content>
    );
  }
  if (T.hook === 'zoom') {
    const p = spring({frame: f, fps: FPS, config: {damping: 11, stiffness: 120}});
    return (
      <Content center>
        <div style={{fontSize: 100, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3, transform: `scale(${2.2 - 1.2 * p})`,
          opacity: p, transformOrigin: 'center'}}>
          {words.map((w, i) => <span key={i} style={{marginRight: 22, ...(isHl(w, hl) ? {...hlStyle,
            background: brand.accent + '1C', borderRadius: 16, padding: '0 10px'} : {})}}>{w} </span>)}
        </div>
      </Content>
    );
  }
  if (T.hook === 'lines') {
    const lines: string[] = [];
    let cur = '';
    for (const w of words) { if ((cur + ' ' + w).trim().length > 16 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
    if (cur) lines.push(cur);
    return (
      <Content center>
        {lines.map((l, i) => {
          const p = spring({frame: f - i * 6, fps: FPS, config: {damping: 15}});
          return (
            <div key={i} style={{fontSize: 100, fontWeight: 800, letterSpacing: -3, lineHeight: 1, overflow: 'hidden'}}>
              <div style={{transform: `translateX(${(1 - p) * (i % 2 ? 900 : -900)}px)`}}>
                {l.split(' ').map((w, j) => <span key={j} style={{marginRight: 22, ...(isHl(w, hl) ? hlStyle : {})}}>{w} </span>)}
              </div>
            </div>
          );
        })}
      </Content>
    );
  }
  const cond: React.CSSProperties = T.condensed ? {fontFamily: brand.condensed, fontWeight: 400, textTransform: 'uppercase', letterSpacing: 0, fontSize: 118, lineHeight: 1.0} : {};
  const hlC: React.CSSProperties = T.condensed ? {color: T.serifColor, textShadow: `0 0 28px ${T.serifColor}`} : hlStyle;
  return (
    <Content center>
      <div style={{fontSize: 96, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2.5, ...cond}}>
        {words.map((w, i) => {
          const p = spring({frame: f - i * 3, fps: FPS, config: {damping: 12}});
          return <span key={i} style={{display: 'inline-block', marginRight: 22, opacity: p,
            transform: `translateY(${(1 - p) * 60}px)`, ...(isHl(w, hl) ? hlC : {})}}>{w}</span>;
        })}
      </div>
    </Content>
  );
};

// Frase grande con palabras que entran una por una, alternando lados.
const BigText: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const T = useT();
  const [main, accent] = text.split('|');
  const words = main.trim().split(' ');
  return (
    <Content center>
      <div style={{fontSize: 104, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3}}>
        {words.map((w, i) => {
          const p = spring({frame: f - i * 4, fps: FPS, config: {damping: 13}});
          return <span key={i} style={{display: 'inline-block', marginRight: 24, opacity: p,
            transform: `translateX(${(1 - p) * (i % 2 ? 120 : -120)}px) rotate(${(1 - p) * (i % 2 ? 6 : -6)}deg)`}}>{w}</span>;
        })}
      </div>
      {accent && (() => {
        const p = spring({frame: f - words.length * 4 - 4, fps: FPS, config: {damping: 10}});
        return <div style={{fontFamily: brand.serif, fontStyle: 'italic', fontSize: 130, color: T.serifColor, lineHeight: 1,
          transform: `scale(${0.4 + 0.6 * p})`, opacity: p, transformOrigin: 'left'}}>{accent.trim()}</div>;
      })()}
    </Content>
  );
};

const ListItem: React.FC<{text: string; delay: number; bad?: boolean; n?: number}> = ({text, delay, bad, n}) => {
  const p = usePop(delay);
  return (
    <Card style={{display: 'flex', alignItems: 'center', gap: 24, padding: 24, opacity: p,
      transform: `translateX(${(1 - p) * -100}px)`}}>
      <div style={{width: 58, height: 58, borderRadius: 18, display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 800,
        background: bad ? brand.bad + '2A' : brand.accent + '2A', color: bad ? '#FF6B78' : '#9C7BFF'}}>{bad ? '✕' : n}</div>
      <div style={{fontSize: 42, fontWeight: 500}}>{text}</div>
    </Card>
  );
};

const Problem: React.FC<{title: string; items: string[]}> = ({title, items}) => (
  <Content center>
    <Title text={title} />
    {items.map((it, i) => <ListItem key={i} text={it} delay={8 + i * 9} bad />)}
  </Content>
);

const Stat: React.FC<{value: number; prefix?: string; suffix?: string; label: string}> = ({value, prefix = '', suffix = '', label}) => {
  const f = useCurrentFrame();
  const T = useT();
  const v = interpolate(f, [0, 40], [0, value], {...clamp, easing: Easing.out(Easing.cubic)});
  const p = usePop(0);
  return (
    <Content center>
      <div style={{fontSize: 220, fontWeight: 800, letterSpacing: -8, color: T.dark ? T.serifColor : brand.accent,
        transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: 'left'}}>
        {prefix}{Math.round(v).toLocaleString('es-AR')}{suffix}
      </div>
      <Title text={label} size={58} delay={8} />
    </Content>
  );
};

const Ecommerce: React.FC<{title: string}> = ({title}) => {
  const f = useCurrentFrame();
  const T = useT();
  const p = usePop(6);
  const orders = Math.floor(interpolate(f, [20, 100], [0, 48], clamp));
  return (
    <Content>
      <Title text={title} size={60} />
      <Card style={{padding: 0, overflow: 'hidden', transform: `translateY(${(1 - p) * 150}px)`, opacity: p}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: 18, background: T.soft}}>
          {['#F87171', '#FBBF24', '#34D399'].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />)}
          <div style={{flex: 1, margin: '0 16px', height: 20, borderRadius: 10, background: brand.accent + '28'}} />
          <div style={{fontSize: 30, fontWeight: 800, color: T.dark ? '#fff' : brand.accent}}>🛒 {orders}</div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, padding: 22}}>
          {[0, 1, 2].map((i) => {
            const q = spring({frame: f - 14 - i * 5, fps: FPS, config: {damping: 14}});
            const bought = f > 55 + i * 12;
            return (
              <div key={i} style={{borderRadius: 20, background: T.soft, padding: 14, opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
                <div style={{height: 150, borderRadius: 14, background: `linear-gradient(135deg, ${brand.accent}, ${brand.bgC})`}} />
                <div style={{height: 14, width: '70%', borderRadius: 7, background: T.text + '25', marginTop: 14}} />
                <div style={{marginTop: 12, height: 46, borderRadius: 12, display: 'grid', placeItems: 'center', color: '#fff',
                  background: bought ? brand.good : brand.accent, fontSize: 22, fontWeight: 700}}>{bought ? '✓ Vendido' : 'Comprar'}</div>
              </div>
            );
          })}
        </div>
      </Card>
    </Content>
  );
};

const Dashboard: React.FC<{title: string}> = ({title}) => {
  const f = useCurrentFrame();
  const T = useT();
  const bars = [0.35, 0.5, 0.42, 0.68, 0.6, 0.85, 0.95];
  const p = usePop(4);
  return (
    <Content>
      <Title text={title} size={60} />
      <Card style={{opacity: p, transform: `translateY(${(1 - p) * 120}px)`}}>
        <div style={{display: 'flex', gap: 16, marginBottom: 22}}>
          {['Stock', 'Ventas', 'Pedidos'].map((k, i) => (
            <div key={k} style={{flex: 1, borderRadius: 18, background: T.soft, padding: 16}}>
              <div style={{fontSize: 24, color: T.muted}}>{k}</div>
              <div style={{fontSize: 44, fontWeight: 800}}>{Math.round(interpolate(f, [10, 60], [0, [1280, 342, 96][i]], clamp))}</div>
            </div>
          ))}
        </div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 18, height: 260}}>
          {bars.map((b, i) => {
            const h = interpolate(f, [15 + i * 4, 45 + i * 4], [0, b], {...clamp, easing: Easing.out(Easing.cubic)});
            return <div key={i} style={{flex: 1, height: `${h * 100}%`, borderRadius: 12,
              background: T.dark ? 'linear-gradient(180deg, #C7B3FF, #7B55F0)' : `linear-gradient(180deg, ${brand.accent}, ${brand.accentDark})`}} />;
          })}
        </div>
      </Card>
    </Content>
  );
};

const Automation: React.FC<{title: string; nodes: string[]}> = ({title, nodes}) => {
  const f = useCurrentFrame();
  return (
    <Content>
      <Title text={title} size={60} />
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
        {nodes.map((n, i) => {
          const start = 8 + i * 16;
          const p = spring({frame: f - start, fps: FPS, config: {damping: 13}});
          const line = interpolate(f, [start + 8, start + 16], [0, 1], clamp);
          const done = f > start + 12;
          return (
            <React.Fragment key={i}>
              <Card style={{width: 760, display: 'flex', alignItems: 'center', gap: 20, padding: 18,
                opacity: p, transform: `scale(${0.85 + 0.15 * p})`, transformOrigin: 'left',
                border: `2px solid ${done ? brand.good + '88' : 'transparent'}`}}>
                <div style={{width: 50, height: 50, borderRadius: 25, display: 'grid', placeItems: 'center', fontSize: 26, color: '#fff',
                  fontWeight: 800, background: done ? brand.good : brand.accent}}>{done ? '✓' : i + 1}</div>
                <div style={{fontSize: 38, fontWeight: 500}}>{n}</div>
              </Card>
              {i < nodes.length - 1 && (
                <div style={{marginLeft: 42, width: 6, height: 30, background: brand.accent + '33', position: 'relative'}}>
                  <div style={{position: 'absolute', top: 0, width: 6, height: `${line * 100}%`, background: '#9C7BFF'}} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </Content>
  );
};

const Steps: React.FC<{title: string; steps: string[]}> = ({title, steps}) => (
  <Content center>
    <Title text={title} />
    {steps.map((s, i) => <ListItem key={i} n={i + 1} text={s} delay={8 + i * 10} />)}
  </Content>
);

// Chat tipo WhatsApp: los mensajes llegan uno tras otro y suben los no leídos.
const Chat: React.FC<{title?: string; contact?: string; messages: {me?: boolean; text: string}[]; dur: number}> = ({title, contact = 'Cliente', messages, dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  const gap = Math.max(10, Math.min(24, (dur - 20) / Math.max(1, messages.length)));
  const shown = messages.filter((_, i) => f > 8 + i * gap);
  const unread = shown.filter((m) => !m.me).length;
  const typing = shown.length < messages.length && f > 8 + shown.length * gap - 9;
  const p = usePop(0);
  return (
    <Content>
      {title && <Title text={title} size={58} />}
      <Card style={{padding: 0, overflow: 'hidden', flex: 1, maxHeight: 720, display: 'flex', flexDirection: 'column', opacity: p,
        transform: `translateY(${(1 - p) * 120}px)`, background: T.dark ? '#1E1636' : '#EFE9E1'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 24px', background: '#1F7A5C', color: '#fff'}}>
          <div style={{width: 56, height: 56, borderRadius: 28, background: '#ffffff44', display: 'grid', placeItems: 'center', fontSize: 30}}>👤</div>
          <div style={{fontSize: 34, fontWeight: 700, flex: 1}}>{contact}</div>
          {unread > 0 && <div style={{minWidth: 50, height: 50, borderRadius: 25, background: '#25D366', display: 'grid', placeItems: 'center',
            fontSize: 28, fontWeight: 800, transform: `scale(${1 + 0.25 * Math.max(0, 1 - ((f - 8) % gap) / 6)})`}}>{unread}</div>}
        </div>
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 14, padding: 22, overflow: 'hidden'}}>
          {shown.slice(-5).map((m, i) => {
            const idx = messages.indexOf(m);
            const q = spring({frame: f - 8 - idx * gap, fps: FPS, config: {damping: 14}});
            return (
              <div key={idx} style={{alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '78%', fontSize: 34, lineHeight: 1.2,
                padding: '14px 20px', borderRadius: 22, color: '#1B1B1B', background: m.me ? '#D9FDD3' : '#FFFFFF',
                boxShadow: '0 2px 4px #0000001A', transform: `scale(${0.6 + 0.4 * q})`, opacity: q,
                transformOrigin: m.me ? 'right bottom' : 'left bottom'}}>{m.text}</div>
            );
          })}
          {typing && <div style={{alignSelf: 'flex-start', background: '#fff', borderRadius: 22, padding: '16px 22px', display: 'flex', gap: 8}}>
            {[0, 1, 2].map((d) => <div key={d} style={{width: 12, height: 12, borderRadius: 6, background: '#999',
              transform: `translateY(${Math.sin(f / 3 + d) * 4}px)`}} />)}
          </div>}
        </div>
      </Card>
    </Content>
  );
};

// Agenda semanal que se va llenando sola de turnos.
const Calendar: React.FC<{title: string; note?: string; dur: number}> = ({title, note, dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
  const order = [3, 11, 7, 0, 16, 9, 14, 5, 18, 2, 12, 8, 19, 6, 15];
  const filled = Math.floor(interpolate(f, [12, dur - 30], [0, order.length], clamp));
  const p = usePop(4);
  const toast = spring({frame: f - (dur - 28), fps: FPS, config: {damping: 13}});
  return (
    <Content>
      <Title text={title} size={60} />
      <Card style={{opacity: p, transform: `translateY(${(1 - p) * 120}px)`, padding: 24, position: 'relative'}}>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12}}>
          {days.map((d) => <div key={d} style={{textAlign: 'center', fontSize: 28, fontWeight: 700, color: T.muted}}>{d}</div>)}
          {Array.from({length: 20}).map((_, i) => {
            const k = order.indexOf(i);
            const on = k >= 0 && k < filled;
            const q = on ? spring({frame: f - 12 - k * ((dur - 42) / order.length), fps: FPS, config: {damping: 12}}) : 0;
            return (
              <div key={i} style={{height: 74, borderRadius: 14, background: T.soft, position: 'relative', overflow: 'hidden'}}>
                <div style={{position: 'absolute', inset: 0, background: brand.accent, borderRadius: 14, transform: `scale(${q})`,
                  display: 'grid', placeItems: 'center', color: '#fff', fontSize: 30, fontWeight: 800}}>✓</div>
                {!on && <div style={{position: 'absolute', left: 12, top: 12, fontSize: 20, color: T.muted}}>{9 + Math.floor(i / 5) * 2}:00</div>}
              </div>
            );
          })}
        </div>
        {note && <div style={{position: 'absolute', right: -10, bottom: -40, background: brand.good, color: '#fff', fontSize: 30, fontWeight: 700,
          padding: '16px 26px', borderRadius: 20, opacity: toast, transform: `translateY(${(1 - toast) * 40}px)`,
          boxShadow: '0 12px 30px #00000033'}}>🔔 {note}</div>}
      </Card>
    </Content>
  );
};

// Planilla: en modo caos tiembla y aparecen errores; en modo ok se llena prolija con tildes.
const Sheet: React.FC<{title: string; mode?: 'chaos' | 'ok'}> = ({title, mode = 'chaos'}) => {
  const f = useCurrentFrame();
  const T = useT();
  const p = usePop(4);
  const chaos = mode === 'chaos';
  const errs = ['#¡REF!', '???', '#N/A', 'ver Juan', '#¡VALOR!', 'ojo'];
  const cols = ['A', 'B', 'C', 'D'];
  return (
    <Content>
      <Title text={title} size={60} />
      <Card style={{padding: 0, overflow: 'hidden', opacity: p, transform: `translateY(${(1 - p) * 120}px) rotate(${chaos ? Math.sin(f / 2) * Math.min(1, f / 40) * 1.2 : 0}deg)`,
        background: '#FFFFFF', color: '#222'}}>
        <div style={{background: '#1D6F42', color: '#fff', fontSize: 28, fontWeight: 700, padding: '12px 20px'}}>
          {chaos ? 'pedidos_FINAL_v3 (2).xlsx' : 'Sistema Ítera · Pedidos'}
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '60px repeat(4, 1fr)'}}>
          <div style={{background: '#EEE'}} />
          {cols.map((c) => <div key={c} style={{background: '#EEE', textAlign: 'center', fontSize: 22, padding: 6, borderLeft: '1px solid #DDD'}}>{c}</div>)}
          {Array.from({length: 7}).map((_, r) => (
            <React.Fragment key={r}>
              <div style={{background: '#EEE', textAlign: 'center', fontSize: 22, padding: '14px 0', borderTop: '1px solid #DDD'}}>{r + 1}</div>
              {cols.map((c, ci) => {
                const n = r * 4 + ci;
                const t = 6 + n * 2.2;
                const vis = f > t;
                const isErr = chaos && (n * 7) % 5 === 0;
                const ok = !chaos && ci === 3;
                return (
                  <div key={c} style={{borderTop: '1px solid #DDD', borderLeft: '1px solid #DDD', padding: '12px 10px', fontSize: 22,
                    fontWeight: isErr || ok ? 700 : 400, color: isErr ? '#D64550' : ok ? brand.good : '#444',
                    background: isErr && Math.floor(f / 6) % 2 ? '#FDE2E4' : 'transparent', opacity: vis ? 1 : 0}}>
                    {isErr ? errs[n % errs.length] : ok ? '✓ listo' : <div style={{height: 12, marginTop: 6, width: `${50 + (n * 13) % 45}%`,
                      borderRadius: 6, background: '#0000001F'}} />}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </Card>
    </Content>
  );
};

// Buscador: se escribe la búsqueda y aparecen resultados. found=false: tu negocio no aparece.
const Search: React.FC<{query: string; title?: string; found?: boolean; business?: string}> = ({query, title, found = false, business = 'Tu negocio'}) => {
  const f = useCurrentFrame();
  const T = useT();
  const chars = Math.floor(interpolate(f, [6, 6 + query.length * 1.3], [0, query.length], clamp));
  const typedEnd = 6 + query.length * 1.3;
  const results = found ? [business, 'Competencia'] : ['Competencia', 'Competencia'];
  const tag = spring({frame: f - typedEnd - 30, fps: FPS, config: {damping: 12}});
  return (
    <Content>
      {title && <Title text={title} size={58} />}
      <Card style={{display: 'flex', alignItems: 'center', gap: 18, padding: '22px 28px', borderRadius: 999}}>
        <div style={{fontSize: 36}}>🔍</div>
        <div style={{fontSize: 38, fontWeight: 500, flex: 1}}>{query.slice(0, chars)}
          <span style={{opacity: chars < query.length ? Math.floor(f / 6) % 2 : 0}}>|</span></div>
      </Card>
      {results.map((r, i) => {
        const q = spring({frame: f - typedEnd - 4 - i * 6, fps: FPS, config: {damping: 14}});
        const me = found && i === 0;
        return (
          <Card key={i} style={{padding: 22, opacity: q, transform: `translateY(${(1 - q) * 40}px)`,
            border: me ? `3px solid ${brand.good}` : `1.5px solid ${T.cardBorder}`}}>
            <div style={{fontSize: 34, fontWeight: 700, color: me ? brand.good : (T.dark ? '#B6C8FF' : '#1A4FD6')}}>{me ? `⭐ ${r}` : r}</div>
            <div style={{height: 12, width: '80%', borderRadius: 6, background: T.text + '22', marginTop: 12}} />
          </Card>
        );
      })}
      {!found && <div style={{alignSelf: 'flex-start', background: brand.bad, color: '#fff', fontSize: 34, fontWeight: 800, padding: '12px 26px',
        borderRadius: 16, opacity: tag, transform: `scale(${0.6 + 0.4 * tag}) rotate(-3deg)`}}>{business}: no aparece</div>}
    </Content>
  );
};

// Celular que recibe notificaciones (ventas, pedidos, mensajes).
const Phone: React.FC<{title: string; notifications: string[]; dur: number}> = ({title, notifications, dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  const p = usePop(2);
  const icons = ['🛒', '✅', '💬', '📦', '💸'];
  const gap = Math.max(10, (dur - 25) / Math.max(1, notifications.length));
  return (
    <Content>
      <div style={{display: 'flex', gap: 30, alignItems: 'center', height: '100%'}}>
        <div style={{flex: 1}}><Title text={title} size={64} /></div>
        <div style={{width: 380, height: 640, borderRadius: 56, background: '#15101F', padding: 14, opacity: p,
          transform: `translateY(${(1 - p) * 200}px) rotate(${(1 - p) * 8}deg)`, boxShadow: '0 30px 60px #00000040'}}>
          <div style={{width: '100%', height: '100%', borderRadius: 44, overflow: 'hidden', position: 'relative',
            background: `linear-gradient(170deg, ${brand.accent}, ${brand.accentDark})`}}>
            <div style={{position: 'absolute', top: 14, left: '50%', width: 110, height: 30, marginLeft: -55, borderRadius: 15, background: '#000'}} />
            <div style={{position: 'absolute', top: 64, width: '100%', textAlign: 'center', color: '#fff', fontSize: 64, fontWeight: 300}}>
              {String(9 + Math.floor(f / 90)).padStart(2, '0')}:{String(41 + Math.floor(f / 30) % 19).padStart(2, '0')}
            </div>
            <div style={{position: 'absolute', top: 170, left: 12, right: 12, display: 'flex', flexDirection: 'column', gap: 10}}>
              {notifications.map((n, i) => {
                const q = spring({frame: f - 10 - i * gap, fps: FPS, config: {damping: 13}});
                if (q <= 0.01) return null;
                return (
                  <div key={i} style={{background: '#FFFFFFEE', borderRadius: 18, padding: '12px 14px', display: 'flex', gap: 10, alignItems: 'center',
                    transform: `translateY(${(1 - q) * -60}px)`, opacity: q, color: '#1B1B1B'}}>
                    <div style={{fontSize: 30}}>{icons[i % icons.length]}</div>
                    <div style={{fontSize: 22, fontWeight: 600, lineHeight: 1.15}}>{n}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Content>
  );
};

// Antes / Después en dos columnas.
const Compare: React.FC<{title?: string; before: string[]; after: string[]; beforeLabel?: string; afterLabel?: string; dur: number}> = (
  {title, before, after, beforeLabel = 'Antes', afterLabel = 'Con Ítera', dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  const half = Math.min(45, dur * 0.4);
  const col = (items: string[], label: string, good: boolean, start: number) => {
    const p = spring({frame: f - start, fps: FPS, config: {damping: 14}});
    return (
      <Card style={{flex: 1, padding: 24, opacity: p, transform: `translateY(${(1 - p) * 80}px)`,
        background: good ? (T.dark ? '#1E5C45' : '#E7F7EF') : T.card, border: `2px solid ${good ? brand.good : brand.bad + '55'}`}}>
        <div style={{fontSize: 40, fontWeight: 800, color: good ? (T.dark ? '#9FF0C8' : brand.good) : '#E0606C', marginBottom: 18}}>{label}</div>
        {items.map((it, i) => {
          const q = interpolate(f, [start + 6 + i * 6, start + 12 + i * 6], [0, 1], clamp);
          return <div key={i} style={{fontSize: 36, lineHeight: 1.2, marginBottom: 16, opacity: q, display: 'flex', gap: 10,
            color: good && !T.dark ? brand.text : T.text}}>
            <span>{good ? '✓' : '✕'}</span><span>{it}</span></div>;
        })}
      </Card>
    );
  };
  return (
    <Content>
      {title && <Title text={title} size={60} />}
      <div style={{display: 'flex', gap: 22}}>
        {col(before, beforeLabel, false, 4)}
        {col(after, afterLabel, true, half)}
      </div>
    </Content>
  );
};

// Reloj con agujas que giran rápido: tiempo que se va.
const Clock: React.FC<{title: string}> = ({title}) => {
  const f = useCurrentFrame();
  const T = useT();
  const p = usePop(2);
  const min = f * 24;
  return (
    <Content center>
      <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
        <svg viewBox="0 0 200 200" width={330} height={330} style={{transform: `scale(${0.5 + 0.5 * p})`, flexShrink: 0}}>
          <circle cx="100" cy="100" r="92" fill={T.card} stroke={T.dark ? '#B89CFF' : brand.accent} strokeWidth="8" />
          {Array.from({length: 12}).map((_, i) => (
            <line key={i} x1="100" y1="16" x2="100" y2="28" stroke={T.text} strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 30} 100 100)`} />
          ))}
          <line x1="100" y1="100" x2="100" y2="52" stroke={T.text} strokeWidth="8" strokeLinecap="round" transform={`rotate(${min / 12} 100 100)`} />
          <line x1="100" y1="100" x2="100" y2="30" stroke={brand.bad} strokeWidth="5" strokeLinecap="round" transform={`rotate(${min} 100 100)`} />
          <circle cx="100" cy="100" r="8" fill={T.text} />
        </svg>
        <Title text={title} size={64} delay={6} />
      </div>
    </Content>
  );
};

// Página que no termina de cargar y el cliente se va.
const Loading: React.FC<{title: string; end?: string; dur: number}> = ({title, end = 'El cliente se fue', dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  const p = usePop(4);
  const prog = interpolate(f, [8, dur - 30], [0, 0.42], {...clamp, easing: Easing.out(Easing.quad)});
  const gone = spring({frame: f - (dur - 34), fps: FPS, config: {damping: 11}});
  return (
    <Content>
      <Title text={title} size={60} />
      <Card style={{padding: 0, overflow: 'hidden', opacity: p, transform: `translateY(${(1 - p) * 120}px)`, position: 'relative'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: 18, background: T.soft}}>
          {['#F87171', '#FBBF24', '#34D399'].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />)}
          <div style={{flex: 1, margin: '0 16px', height: 24, borderRadius: 12, background: brand.accent + '22'}} />
        </div>
        <div style={{height: 8, background: T.soft}}><div style={{height: 8, width: `${prog * 100}%`, background: '#4C8DFF'}} /></div>
        <div style={{height: 340, display: 'grid', placeItems: 'center'}}>
          <svg width="120" height="120" viewBox="0 0 50 50" style={{transform: `rotate(${f * 12}deg)`}}>
            <circle cx="25" cy="25" r="20" fill="none" stroke={T.text + '22'} strokeWidth="5" />
            <path d="M25 5 A20 20 0 0 1 45 25" fill="none" stroke={brand.accent} strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
        <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: `#00000055`, opacity: gone}}>
          <div style={{background: brand.bad, color: '#fff', fontSize: 40, fontWeight: 800, padding: '16px 30px', borderRadius: 18,
            transform: `scale(${0.5 + 0.5 * gone}) rotate(-4deg)`}}>✕ {end}</div>
        </div>
      </Card>
    </Content>
  );
};

const Cta: React.FC<{text: string; sub?: string}> = ({text, sub}) => {
  const p = usePop(0);
  const f = useCurrentFrame();
  const T = useT();
  return (
    <Content center>
      <div style={{display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: 'left'}}>
        <Logo size={130} light={T.dark} /><span style={{fontSize: 130, fontWeight: 800, letterSpacing: -4}}>{brand.name}</span>
      </div>
      <Title text={text} size={68} delay={6} />
      {sub && <div style={{alignSelf: 'flex-start', fontSize: 40, fontWeight: 700, color: T.subFg, background: T.subBg,
        borderRadius: 999, padding: '18px 34px', opacity: interpolate(f, [15, 28], [0, 1], clamp),
        transform: `scale(${1 + Math.sin(f / 5) * 0.03 * (f > 28 ? 1 : 0)})`}}>{sub}</div>}
    </Content>
  );
};

// Subtítulos: la frase hablada en bloques de ~6 palabras.
const Subtitle: React.FC<{text?: string; dur: number}> = ({text, dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  if (!text) return null;
  const words = text.split(' ');
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 6) chunks.push(words.slice(i, i + 6).join(' '));
  const idx = Math.min(chunks.length - 1, Math.floor((f / dur) * chunks.length));
  return (
    <div style={{position: 'absolute', top: layout.subtitleTop, left: 80, width: 920, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: T.subBg, color: T.subFg, fontFamily: brand.font, fontSize: 38, fontWeight: 700,
        padding: '12px 26px', borderRadius: 18, textAlign: 'center'}}>{chunks[idx]}</div>
    </div>
  );
};


// Lluvia de avisos: un montón de notificaciones que tapan la pantalla.
const Storm: React.FC<{title?: string; items: string[]; dur: number}> = ({title, items, dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  const n = 12;
  const icons = ['💬', '🔔', '📩', '📞', '❗', '💬'];
  const gap = Math.max(3, (dur - 20) / n);
  const shown = Math.min(n, Math.floor(Math.max(0, f - 4) / gap) + 1);
  return (
    <Content>
      {title && <Title text={title} size={60} />}
      <div style={{position: 'relative', flex: 1}}>
        {Array.from({length: shown}).map((_, i) => {
          const q = spring({frame: f - 4 - i * gap, fps: FPS, config: {damping: 11, stiffness: 180}});
          const x = (i % 2) * 330 + Math.floor(i / 6) * 70 + ((i * 37) % 30);
          const y = (i % 6) * 92 + Math.floor(i / 6) * 40;
          const from = i % 2 ? 700 : -700;
          const rot = ((i * 47) % 14) - 7;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, width: 500, display: 'flex', gap: 14, alignItems: 'center',
              background: '#FFFFFF', color: '#1B1B1B', borderRadius: 24, padding: '16px 20px', boxShadow: '0 14px 30px #00000030',
              transform: `translateX(${(1 - q) * from}px) rotate(${rot * q}deg) scale(${0.9 + 0.1 * q})`,
              border: `2px solid ${T.dark ? '#ffffff00' : brand.accent + '22'}`}}>
              <div style={{fontSize: 40}}>{icons[i % icons.length]}</div>
              <div style={{fontSize: 30, fontWeight: 600}}>{items[i % items.length]}</div>
            </div>
          );
        })}
        <div style={{position: 'absolute', right: 0, top: -20, minWidth: 90, height: 90, borderRadius: 45, background: brand.bad, color: '#fff',
          display: 'grid', placeItems: 'center', fontSize: 44, fontWeight: 900, transform: `scale(${1 + 0.2 * Math.max(0, 1 - ((f - 4) % gap) / 5)})`,
          boxShadow: '0 10px 30px #D6455066'}}>{shown * 3}</div>
      </div>
    </Content>
  );
};

// Recorrido: un paquete viaja por los pasos y cada uno se enciende al llegar.
const Flow: React.FC<{title: string; steps: {icon: string; label: string}[]; dur: number}> = ({title, steps, dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  const N = steps.length;
  const travel = interpolate(f, [10, dur - 16], [0, N - 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const rowH = Math.min(150, 520 / Math.max(1, N - 1));
  return (
    <Content>
      <Title text={title} size={60} />
      <div style={{position: 'relative', height: rowH * (N - 1) + 130, marginTop: 10}}>
        <div style={{position: 'absolute', left: 62, top: 60, width: 8, height: rowH * (N - 1), background: T.text + '18', borderRadius: 4}} />
        <div style={{position: 'absolute', left: 62, top: 60, width: 8, height: rowH * travel, background: brand.good, borderRadius: 4}} />
        {steps.map((st, i) => {
          const lit = travel >= i - 0.05;
          const q = spring({frame: f - 4 - i * 4, fps: FPS, config: {damping: 14}});
          const pulse = lit ? spring({frame: f - (10 + (i / Math.max(1, N - 1)) * (dur - 26)), fps: FPS, config: {damping: 8}}) : 0;
          return (
            <div key={i} style={{position: 'absolute', left: 0, top: i * rowH, display: 'flex', alignItems: 'center', gap: 28, opacity: q}}>
              <div style={{width: 132, height: 132, borderRadius: 66, display: 'grid', placeItems: 'center', fontSize: 64,
                background: lit ? brand.good : T.card, border: `4px solid ${lit ? brand.good : T.cardBorder}`,
                boxShadow: lit ? `0 0 0 ${pulse * 18}px ${brand.good}33` : 'none', transform: `scale(${1 + 0.12 * Math.sin(pulse * Math.PI)})`}}>{st.icon}</div>
              <div style={{fontSize: 46, fontWeight: 700, opacity: lit ? 1 : 0.55}}>{st.label}{lit ? ' ✓' : ''}</div>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 26, top: travel * rowH + 26, width: 80, height: 80, display: 'grid', placeItems: 'center',
          fontSize: 54, filter: 'drop-shadow(0 6px 10px #0004)', transform: `rotate(${Math.sin(f / 4) * 10}deg)`}}>📦</div>
      </div>
    </Content>
  );
};

// Cajas de stock: se apilan, se venden y salta el aviso.
const Boxes: React.FC<{title: string; alert?: string; dur: number}> = ({title, alert = 'Quedan pocas unidades', dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  const total = 15;
  const sellStart = dur * 0.45;
  const sold = Math.floor(interpolate(f, [sellStart, dur - 22], [0, 11], clamp));
  const al = spring({frame: f - (dur - 20), fps: FPS, config: {damping: 9}});
  return (
    <Content>
      <Title text={title} size={60} />
      <div style={{position: 'relative', height: 520}}>
        {Array.from({length: total}).map((_, i) => {
          const col = i % 5, row = Math.floor(i / 5);
          const q = spring({frame: f - 4 - i * 1.6, fps: FPS, config: {damping: 12}});
          const k = total - 1 - i;
          const gone = k < sold;
          const g = gone ? spring({frame: f - sellStart - k * ((dur - 22 - sellStart) / 11), fps: FPS, config: {damping: 14}}) : 0;
          return (
            <div key={i} style={{position: 'absolute', left: 40 + col * 168, top: 360 - row * 150 - (1 - q) * 600, width: 150, height: 140,
              borderRadius: 16, background: 'linear-gradient(180deg, #D9A066, #B97A42)', border: '4px solid #8A5A2E',
              display: 'grid', placeItems: 'center', fontSize: 44, opacity: 1 - g,
              transform: `translateX(${g * 600}px) rotate(${g * 25}deg)`}}>
              <div style={{width: '100%', height: 14, background: '#8A5A2E55', position: 'absolute', top: 30}} />📦
            </div>
          );
        })}
        <div style={{position: 'absolute', right: 0, top: -10, background: T.card, borderRadius: 20, padding: '14px 22px', fontSize: 36,
          fontWeight: 800, border: `2px solid ${T.cardBorder}`}}>Stock: {total - sold}</div>
        <div style={{position: 'absolute', left: 60, top: 120, background: brand.bad, color: '#fff', fontSize: 40, fontWeight: 800,
          padding: '18px 30px', borderRadius: 20, opacity: al, transform: `scale(${0.5 + 0.5 * al}) rotate(-3deg)`,
          boxShadow: '0 12px 30px #D6455055'}}>🔔 {alert}</div>
      </div>
    </Content>
  );
};

// Deslizador antes/después: una línea barre la pantalla y deja ver la versión ordenada.
const Slider: React.FC<{title?: string; before: string; after: string; beforeIcons?: string[]; afterIcons?: string[]; dur: number}> = (
  {title, before, after, beforeIcons = ['😩', '📄', '❌', '⏰', '📞'], afterIcons = ['✅', '⚡', '📈', '😌', '🙌'], dur}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [dur * 0.35, dur * 0.7], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const panel = (txt: string, icons: string[], good: boolean) => (
    <div style={{position: 'absolute', inset: 0, borderRadius: 32, overflow: 'hidden', display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center', gap: 30,
      background: good ? 'linear-gradient(160deg, #2E9E6B, #1C6B48)' : 'linear-gradient(160deg, #3A2B2E, #1E1416)'}}>
      {icons.map((ic, i) => (
        <div key={i} style={{position: 'absolute', fontSize: 80, left: `${10 + ((i * 37) % 75)}%`, top: `${8 + ((i * 53) % 78)}%`,
          transform: good ? `translateY(${Math.sin(f / 10 + i) * 10}px)` : `rotate(${Math.sin(f / 2 + i) * 12}deg) translateX(${Math.sin(f / 1.5 + i) * 5}px)`,
          opacity: 0.85}}>{ic}</div>
      ))}
      <div style={{fontSize: 70, fontWeight: 900, color: '#fff', textAlign: 'center', padding: '0 50px', lineHeight: 1.05,
        textShadow: '0 6px 20px #0006', position: 'relative'}}>{txt}</div>
    </div>
  );
  return (
    <Content>
      {title && <Title text={title} size={60} />}
      <div style={{position: 'relative', flex: 1, minHeight: 520}}>
        {panel(before, beforeIcons, false)}
        <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - x) * 100}% 0 0)`}}>{panel(after, afterIcons, true)}</div>
        <div style={{position: 'absolute', top: -10, bottom: -10, left: `calc(${x * 100}% - 5px)`, width: 10, background: '#fff', borderRadius: 5,
          boxShadow: '0 0 20px #fff', opacity: x > 0 && x < 1 ? 1 : 0}} />
      </div>
    </Content>
  );
};

// Proyecto real: la captura del sitio dentro de un navegador o celular que se recorre solo.
const Project: React.FC<{title?: string; image: string; device?: 'web' | 'movil'; url: string; tag?: string; points?: string[]; scroll?: number; dur: number}> = (
  {title, image, device = 'web', url, tag, points = [], scroll = 30, dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  const full = useContext(FullCtx);
  const p = spring({frame: f, fps: FPS, config: {damping: 15, stiffness: 120}});
  const y = interpolate(f, [12, dur - 6], [0, scroll], {...clamp, easing: Easing.inOut(Easing.quad)});
  const chars = Math.floor(interpolate(f, [4, 4 + url.length * 0.8], [0, url.length], clamp));
  const screen: React.CSSProperties = {backgroundImage: `url(${staticFile(image)})`, backgroundSize: '100% auto',
    backgroundPosition: `50% ${y}%`, backgroundRepeat: 'no-repeat', backgroundColor: '#fff'};
  const movil = device === 'movil';
  const frame = movil ? (
    <div style={{width: full ? 470 : 300, height: full ? 940 : 560, borderRadius: 58, background: '#15101F', padding: 12, flexShrink: 0,
      boxShadow: '0 30px 60px #00000040'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 44, overflow: 'hidden', position: 'relative', ...screen}}>
        <div style={{position: 'absolute', top: 10, left: '50%', width: 100, height: 28, marginLeft: -50, borderRadius: 14, background: '#000'}} />
      </div>
    </div>
  ) : (
    <div style={{width: 920, borderRadius: 22, overflow: 'hidden', background: '#fff', boxShadow: '0 30px 60px #00000035', border: '1.5px solid #00000014'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px', background: '#F1EEF7'}}>
        {['#F87171', '#FBBF24', '#34D399'].map((c) => <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />)}
        <div style={{flex: 1, marginLeft: 12, background: '#fff', borderRadius: 10, padding: '6px 16px', fontSize: 22, color: '#555', fontFamily: brand.font}}>
          🔒 {url.slice(0, chars)}</div>
      </div>
      <div style={{height: full ? 620 : 470, ...screen}} />
    </div>
  );
  return (
    <Content>
      {title && <Title text={title} size={58} />}
      <div style={{display: 'flex', gap: 26, alignItems: movil ? 'center' : 'flex-start', flexDirection: movil ? 'row' : 'column',
        transform: `translateY(${(1 - p) * 160}px) scale(${0.92 + 0.08 * p})`, opacity: p}}>
        {frame}
        {(tag || points.length > 0) && (
          <div style={{display: 'flex', flexDirection: movil ? 'column' : 'row', flexWrap: 'wrap', gap: 14}}>
            {tag && <div style={{alignSelf: 'flex-start', background: brand.accent, color: '#fff', fontSize: 30, fontWeight: 800,
              padding: '10px 22px', borderRadius: 999}}>{tag}</div>}
            {points.map((pt, i) => {
              const q = spring({frame: f - 14 - i * 8, fps: FPS, config: {damping: 12}});
              return <div key={i} style={{alignSelf: 'flex-start', background: T.card, border: `2px solid ${T.cardBorder}`, fontSize: 30, fontWeight: 600,
                padding: '10px 20px', borderRadius: 18, opacity: q, transform: `scale(${0.7 + 0.3 * q})`}}>✓ {pt}</div>;
            })}
          </div>
        )}
      </div>
    </Content>
  );
};

// Íconos animados que saltan cuando la voz dice ciertas palabras.
const KEYWORDS: [RegExp, string][] = [
  [/^(whatsapp|mensaje|chat|respond|escrib)/, '💬'], [/^(vend|venta|cobr|plata|dinero|pago|pagar|paga$|pagos)/, '💸'], [/^(compr|carrito|tienda)/, '🛒'],
  [/^(pedido|envio|stock|producto|caja)/, '📦'], [/^(tiempo|hora|minuto|segundo|semana|tard|espera)/, '⏰'],
  [/^(google|busc|encuentr|aparec)/, '🔍'], [/^(web|pagina|online|internet)/, '💻'], [/^(celular|telefono)/, '📱'],
  [/^(turno|agenda|horario|dia)/, '📅'], [/^(cliente)/, '🙋'], [/^(planilla|excel|dato|reporte|cuenta)/, '📊'],
  [/^(perd|olvid|error|pis)/, '😩'], [/^(automat|sistema|solo$|sola$)/, '🤖'], [/^(dorm|noche)/, '🌙'],
  [/^(rapid|instante|enseguida|al instante)/, '⚡'], [/^(avis|notific|recordatorio)/, '🔔'], [/^(competencia)/, '🏃'],
  [/^(negocio|empresa|local)/, '🏪'], [/^(crec|mejor)/, '📈'], [/^(gratis|ahorr)/, '💰'],
];
const norm = (w: string) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const Stickers: React.FC<{text?: string; dur: number; full: boolean; pod?: boolean; seed: number}> = ({text, dur, full, pod, seed}) => {
  const f = useCurrentFrame();
  if (!text) return null;
  const words = text.split(' ').filter(Boolean);
  const speak = Math.max(1, dur - 12);
  const hits: {t: number; e: string}[] = [];
  const used = new Set<string>();
  words.forEach((w, i) => {
    const n = norm(w);
    const k = KEYWORDS.find(([re]) => re.test(n));
    if (k && !used.has(k[1]) && hits.length < 3) { used.add(k[1]); hits.push({t: (i / words.length) * speak, e: k[1]}); }
  });
  const spots = pod
    ? [[40, 700], [890, 660], [880, 150], [50, 160]]
    : full
    ? [[60, 1250], [830, 1220], [820, 300], [70, 330], [860, 1330]]
    : [[60, 1130], [840, 1100], [80, 1450], [860, 1420]];
  return (
    <>
      {hits.map((h, i) => {
        const q = spring({frame: f - h.t, fps: FPS, config: {damping: 9, stiffness: 220}});
        if (f < h.t) return null;
        const life = f - h.t;
        const out = interpolate(life, [45, 55], [1, 0], clamp);
        const [x, y] = spots[(i + seed) % spots.length];
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y - life * 0.6, width: 150, height: 150, borderRadius: 40,
            background: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: 92, boxShadow: '0 16px 40px #00000033',
            transform: `scale(${q * out}) rotate(${(1 - q) * -40 + Math.sin(life / 6) * 6}deg)`}}>{h.e}</div>
        );
      })}
    </>
  );
};

// Subtítulos grandes estilo Reels: grupos de 3 palabras, la palabra que se dice resaltada.
const BigCaptions: React.FC<{text?: string; dur: number}> = ({text, dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  if (!text) return null;
  const words = text.split(' ').filter(Boolean);
  const speak = Math.max(1, dur - 12);
  const wi = Math.min(words.length - 1, Math.floor((f / speak) * words.length));
  const g = Math.floor(wi / 3);
  const group = words.slice(g * 3, g * 3 + 3);
  const gStart = (g * 3 / words.length) * speak;
  const p = spring({frame: f - gStart, fps: FPS, config: {damping: 12, stiffness: 200}});
  const hi = T.id === 4 ? '#8B5CF6' : T.dark ? '#FFE9A8' : brand.accent;
  return (
    <div style={{position: 'absolute', top: 1450, left: 40, width: 1000, display: 'flex', justifyContent: 'center', flexWrap: 'wrap',
      gap: 18, fontFamily: brand.font, transform: `scale(${0.7 + 0.3 * p})`}}>
      {group.map((w, i) => {
        const on = g * 3 + i === wi;
        return <span key={i} style={{fontSize: 78, fontWeight: 900, letterSpacing: -1, textTransform: 'uppercase', lineHeight: 1.1,
          color: on ? (T.dark && T.id !== 4 ? brand.text : '#fff') : T.text, background: on ? hi : 'transparent', padding: '2px 16px', borderRadius: 14,
          textShadow: on ? 'none' : (T.dark ? '0 4px 18px #0008' : '0 3px 0 #fff'), transform: `rotate(${on ? -2 : 0}deg)`}}>{w}</span>;
      })}
    </div>
  );
};

// Podcast: la palabra que se está diciendo, grande, entre las dos mitades.
const WordCaption: React.FC<{text?: string; dur: number}> = ({text, dur}) => {
  const f = useCurrentFrame();
  if (!text) return null;
  const words = text.split(' ').filter(Boolean);
  const speak = Math.max(1, dur - 12);
  const wi = Math.min(words.length - 1, Math.floor((f / speak) * words.length));
  const start = (wi / words.length) * speak;
  const p = spring({frame: f - start, fps: FPS, config: {damping: 10, stiffness: 260}});
  const w = words[wi].replace(/[.,]$/, '');
  const hot = norm(w).length > 5;
  return (
    <div style={{position: 'absolute', top: 905, left: 0, width: 1080, textAlign: 'center', fontFamily: brand.condensed, fontSize: 84,
      textTransform: 'uppercase', color: hot ? '#C9B6FF' : '#FFFFFF', textShadow: hot ? '0 0 30px #8B5CF6' : '0 4px 20px #000',
      transform: `scale(${0.6 + 0.4 * p})`}}>{w}</div>
  );
};

const PodcastBottom: React.FC<{talk: number; close: boolean}> = ({talk, close}) => (
  <div style={{position: 'absolute', top: 960, left: 0}}>
    <div style={{position: 'absolute', top: -40, left: 0, width: 1080, height: 40, background: 'linear-gradient(transparent, #07050C)'}} />
    <PodcastSet talk={talk} close={close} />
  </div>
);
const PodAudio: React.FC<{audio: string; close: boolean}> = ({audio, close}) => {
  const f = useCurrentFrame();
  const data = useAudioData(staticFile(audio));
  let talk = 0;
  if (data) {
    const v = visualizeAudio({fps: FPS, frame: f, audioData: data, numberOfSamples: 16});
    talk = Math.min(1, (v.slice(1, 8).reduce((a, b) => a + b, 0) / 7) * 9);
  }
  return <PodcastBottom talk={talk} close={close} />;
};
const PodFake: React.FC<{speaking: boolean; close: boolean}> = ({speaking, close}) => {
  const f = useCurrentFrame();
  const talk = speaking ? (Math.sin(f * 0.9) * 0.5 + 0.5) * (Math.sin(f * 0.23) * 0.3 + 0.7) : 0;
  return <PodcastBottom talk={talk} close={close} />;
};

// Vendedor hecho con IA: las variantes solo cambian la boca u ojos, así que se superponen con fundidos suaves.
const BLINKS = [40, 150, 210, 330, 470, 520, 640, 790, 900, 1010];
const SellerImg: React.FC<{imgs: CharacterImgs; talk: number; enter: boolean}> = ({imgs, talk, enter}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = enter ? spring({frame: f, fps: FPS, config: {damping: 20, stiffness: 90}}) : 1;
  // Cambios de boca secos (sin fundido, que deja doble boca) y sostenidos por bloques de 3 cuadros.
  const wa = imgs.a && talk > 0.55 ? 1 : 0;
  const wo = (imgs.o || imgs.a) && !wa && talk > 0.2 ? 1 : 0;
  const bt = BLINKS.map((b) => f - (b % 330)).find((d) => d >= 0 && d < 4);
  const wb = imgs.blink && bt !== undefined && !wa && !wo ? 1 : 0;
  const breathe = Math.sin(f / 22) * 3;
  const push = 1 + 0.025 * (f / Math.max(1, durationInFrames));
  const layer = (src: string, op: number) => op > 0.01 &&
    <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, height: 1280, opacity: op}} />;
  return (
    <div style={{position: 'absolute', top: 1010 + (1 - p) * 500, left: 0, width: 1080, height: 910, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.5)}}>
      <div style={{position: 'relative', height: 1280, transformOrigin: '50% 30%', transform: `translateY(${breathe}px) scale(${push})`}}>
        <Img src={staticFile(imgs.base)} style={{height: 1280, display: 'block'}} />
        {imgs.o && layer(imgs.o, wo)}
        {!imgs.o && imgs.a && layer(imgs.a, wo)}
        {imgs.a && layer(imgs.a, wa)}
        {imgs.blink && layer(imgs.blink, wb)}
        {imgs.logo && <svg viewBox="0 0 48 48" style={{position: 'absolute', left: `${imgs.logo.x * 100}%`, top: `${imgs.logo.y * 100}%`,
          width: `${imgs.logo.w * 100}%`, opacity: 0.95}}>
          <g fill="none" strokeWidth="7" strokeLinejoin="round">
            <path stroke="#FFFFFF" d="M5 31V19l13-13h14L19 19v10" /><path stroke="#D9CCFF" d="M43 17v12L30 42H16l13-13V19" />
          </g>
        </svg>}
      </div>
    </div>
  );
};
// Volumen de la voz suavizado: se mide cada 3 cuadros y se interpola (como el lip-sync de animación).
const SellerAudio: React.FC<{imgs: CharacterImgs; audio: string; enter: boolean}> = ({imgs, audio, enter}) => {
  const f = useCurrentFrame();
  const data = useAudioData(staticFile(audio));
  let talk = 0;
  if (data) {
    const lvl = (fr: number) => {
      const v = visualizeAudio({fps: FPS, frame: Math.max(0, fr), audioData: data, numberOfSamples: 16});
      return Math.min(1, (v.slice(1, 8).reduce((a, b) => a + b, 0) / 7) * 9);
    };
    // Se normaliza contra el pico de la frase y se cierra la boca en los "valles" entre sílabas.
    let peak = 0.05;
    for (let k = 0; k < data.durationInSeconds * FPS; k += 4) peak = Math.max(peak, lvl(k));
    const blk = (b: number) => (lvl(b) + lvl(b + 1) + lvl(b + 2)) / 3 / peak;
    const b = Math.floor(f / 3) * 3;
    const now = blk(b), prev = blk(b - 3);
    talk = now < 0.12 || (now < prev * 0.75 && now < 0.6) ? 0 : now < 0.55 ? 0.35 : 0.8;
  }
  return <SellerImg imgs={imgs} talk={talk} enter={enter} />;
};
const SellerFake: React.FC<{imgs: CharacterImgs; speaking: boolean; enter: boolean}> = ({imgs, speaking, enter}) => {
  const f = useCurrentFrame();
  const b = Math.floor(f / 3) * 3;
  const talk = speaking ? (Math.sin(b * 0.45) * 0.5 + 0.5) * (Math.sin(b * 0.13) * 0.3 + 0.7) : 0;
  return <SellerImg imgs={imgs} talk={talk} enter={enter} />;
};

// Barra de progreso arriba (estilo historias).
const Progress: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const T = useT();
  return <div style={{position: 'absolute', top: 40, left: 80, right: 80, height: 8, borderRadius: 4, background: T.text + '22'}}>
    <div style={{height: 8, borderRadius: 4, width: `${(f / durationInFrames) * 100}%`, background: T.dark ? '#fff' : brand.accent}} />
  </div>;
};

const renderScene = (s: Scene, dur: number) => {
  switch (s.type) {
    case 'hook': return <Hook text={s.text} highlight={s.highlight} />;
    case 'bigtext': return <BigText text={s.text} />;
    case 'problem': return <Problem title={s.title} items={s.items} />;
    case 'stat': return <Stat value={s.value} prefix={s.prefix} suffix={s.suffix} label={s.label} />;
    case 'ecommerce': return <Ecommerce title={s.title} />;
    case 'dashboard': return <Dashboard title={s.title} />;
    case 'automation': return <Automation title={s.title} nodes={s.nodes} />;
    case 'steps': return <Steps title={s.title} steps={s.steps} />;
    case 'chat': return <Chat title={s.title} contact={s.contact} messages={s.messages} dur={dur} />;
    case 'calendar': return <Calendar title={s.title} note={s.note} dur={dur} />;
    case 'sheet': return <Sheet title={s.title} mode={s.mode} />;
    case 'search': return <Search query={s.query} title={s.title} found={s.found} business={s.business} />;
    case 'phone': return <Phone title={s.title} notifications={s.notifications} dur={dur} />;
    case 'compare': return <Compare title={s.title} before={s.before} after={s.after} beforeLabel={s.beforeLabel} afterLabel={s.afterLabel} dur={dur} />;
    case 'clock': return <Clock title={s.title} />;
    case 'loading': return <Loading title={s.title} end={s.end} dur={dur} />;
    case 'storm': return <Storm title={s.title} items={s.items} dur={dur} />;
    case 'flow': return <Flow title={s.title} steps={s.steps} dur={dur} />;
    case 'boxes': return <Boxes title={s.title} alert={s.alert} dur={dur} />;
    case 'slider': return <Slider title={s.title} before={s.before} after={s.after} beforeIcons={s.beforeIcons} afterIcons={s.afterIcons} dur={dur} />;
    case 'project': return <Project title={s.title} image={s.image} device={s.device} url={s.url} tag={s.tag} points={s.points} scroll={s.scroll} dur={dur} />;
    case 'cta': return <Cta text={s.text} sub={s.sub} />;
  }
};

const AudioMouth: React.FC<{audio: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const data = useAudioData(staticFile(audio));
  let talk = 0;
  if (data) {
    const v = visualizeAudio({fps: FPS, frame: f, audioData: data, numberOfSamples: 16});
    talk = Math.min(1, (v.slice(1, 8).reduce((a, b) => a + b, 0) / 7) * 9);
  }
  return <CharacterAt talk={talk} />;
};

const FakeMouth: React.FC<{speaking: boolean}> = ({speaking}) => {
  const f = useCurrentFrame();
  const talk = speaking ? (Math.sin(f * 0.9) * 0.5 + 0.5) * (Math.sin(f * 0.23) * 0.3 + 0.7) : 0;
  return <CharacterAt talk={talk} />;
};

const CharacterAt: React.FC<{talk: number}> = ({talk}) => {
  const T = useT();
  return (
    <div style={{position: 'absolute', top: layout.characterTop, left: T.charLeft}}>
      <Character talk={talk} shirt={T.shirt} shirtDark={T.shirtDark} />
    </div>
  );
};

const SceneWrap: React.FC<{children: React.ReactNode; dur: number}> = ({children, dur}) => {
  const f = useCurrentFrame();
  const T = useT();
  const inn = interpolate(f, [0, 8], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const out = interpolate(f, [dur - 7, dur], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)});
  let style: React.CSSProperties = {opacity: out};
  if (T.transition === 'slide') style = {transform: `translateX(${(1 - inn) * 300 - (1 - out) * 300}px)`, opacity: Math.min(inn, out)};
  if (T.transition === 'zoom') style = {transform: `scale(${0.9 + 0.1 * inn + (1 - out) * 0.15})`, opacity: Math.min(inn, out), transformOrigin: '50% 30%'};
  if (T.transition === 'wipe') style = {clipPath: `inset(0 ${(1 - inn) * 100}% 0 ${(1 - out) * 100}%)`};
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

const Music: React.FC<{src: string}> = ({src}) => {
  const {durationInFrames} = useVideoConfig();
  return (
    <Audio src={staticFile(src)} loop
      volume={(f) => 0.12 * interpolate(f, [0, 15, durationInFrames - 25, durationInFrames], [0, 1, 1, 0], clamp)} />
  );
};

export const Reel: React.FC<ReelProps> = ({scenes, music, look = 0, format = 'presentador', character}) => {
  const pod = format === 'podcast';
  const guia = format === 'guia';
  const full = format === 'pantalla';
  let from = 0;
  const theme = pod ? THEMES[4] : THEMES[((look % THEMES.length) + THEMES.length) % THEMES.length];
  return (
    <ThemeCtx.Provider value={theme}>
     <FullCtx.Provider value={full}>
     <PodCtx.Provider value={pod}>
      <AbsoluteFill>
        <Background />
        {(full || pod || guia) && <Progress />}
        {scenes.map((s, i) => {
          const dur = Math.round(s.seconds * FPS);
          const guide = guia && (i === 0 || i === scenes.length - 1);
          const sFull = full || (guia && !guide);
          const el = (
            <Sequence key={i} from={from} durationInFrames={dur}>
             <FullCtx.Provider value={sFull}>
              <SceneWrap dur={dur}>{renderScene(s, dur)}</SceneWrap>
              {pod && (s.audio ? <PodAudio audio={s.audio} close={i % 2 === 1} /> : <PodFake speaking={!!s.say} close={i % 2 === 1} />)}
              {s.type !== 'cta' && s.type !== 'project' && <Stickers text={s.say} dur={dur} full={sFull || pod} pod={pod} seed={i} />}
              {pod ? <WordCaption text={s.say} dur={dur} /> : sFull ? <BigCaptions text={s.say} dur={dur} /> : <Subtitle text={s.say} dur={dur} />}
              {guide && character && (s.audio ? <SellerAudio imgs={character} audio={s.audio} enter={i === 0} /> : <SellerFake imgs={character} speaking={!!s.say} enter={i === 0} />)}
              {!sFull && !pod && !(guide && character) && (s.audio ? <AudioMouth audio={s.audio} /> : <FakeMouth speaking={!!s.say} />)}
              {s.audio && <Audio src={staticFile(s.audio)} />}
             </FullCtx.Provider>
            </Sequence>
          );
          from += dur;
          return el;
        })}
        {music && <Music src={music} />}
      </AbsoluteFill>
     </PodCtx.Provider>
     </FullCtx.Provider>
    </ThemeCtx.Provider>
  );
};
