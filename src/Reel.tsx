import React from 'react';
import {
  AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {brand, layout} from './brand';
import {Character} from './Character';

type Base = {seconds: number; say?: string; audio?: string};
export type Scene = Base & (
  | {type: 'hook'; text: string; highlight?: string}
  | {type: 'problem'; title: string; items: string[]}
  | {type: 'stat'; value: number; prefix?: string; suffix?: string; label: string}
  | {type: 'ecommerce'; title: string}
  | {type: 'dashboard'; title: string}
  | {type: 'automation'; title: string; nodes: string[]}
  | {type: 'steps'; title: string; steps: string[]}
  | {type: 'cta'; text: string; sub?: string}
);

export type ReelProps = {scenes: Scene[]; music?: string};

const FPS = 30;
export const reelDuration = (p: ReelProps) =>
  Math.max(1, Math.round(p.scenes.reduce((a, s) => a + s.seconds, 0) * FPS));

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const usePop = (delay = 0) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping: 14, stiffness: 160}});
};

const Logo: React.FC<{size: number}> = ({size}) => (
  <svg viewBox="0 0 48 48" width={size} height={size}>
    <g fill="none" strokeWidth="8" strokeLinejoin="round">
      <path stroke={brand.accent} d="M5 31V19l13-13h14L19 19v10" />
      <path stroke={brand.accentDark} d="M43 17v12L30 42H16l13-13V19" />
    </g>
  </svg>
);

const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${brand.bgA} 10%, ${brand.bgB} 55%, ${brand.bgC})`}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: 540 - 380 - i * 120, top: 1450 - 380 - i * 120,
          width: 760 + i * 240, height: 760 + i * 240, borderRadius: '50%',
          border: `2px solid ${brand.accent}${['22', '18', '10'][i]}`,
          transform: `scale(${1 + Math.sin(f / 30 + i) * 0.02})`}} />
      ))}
      <div style={{position: 'absolute', top: 90, left: 80, display: 'flex', alignItems: 'center', gap: 16,
        fontFamily: brand.font, fontWeight: 800, fontSize: 44, color: brand.text}}>
        <Logo size={56} />{brand.name}
      </div>
    </AbsoluteFill>
  );
};

const Content: React.FC<{children: React.ReactNode; center?: boolean}> = ({children, center}) => (
  <div style={{position: 'absolute', top: layout.contentTop, left: layout.contentLeft, width: layout.contentWidth,
    height: layout.contentHeight, display: 'flex', flexDirection: 'column',
    justifyContent: center ? 'center' : 'flex-start', gap: 26, fontFamily: brand.font, color: brand.text}}>
    {children}
  </div>
);

// Título: lo que va después de "|" sale en serif itálica violeta, como en la web.
const Title: React.FC<{text: string; size?: number; delay?: number}> = ({text, size = 72, delay = 0}) => {
  const p = usePop(delay);
  const [main, accent] = text.split('|');
  return (
    <div style={{fontSize: size, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1.5,
      transform: `translateY(${(1 - p) * 40}px)`, opacity: p}}>
      {main}
      {accent && <span style={{fontFamily: brand.serif, fontStyle: 'italic', fontWeight: 400, color: brand.accent2,
        fontSize: size * 1.12}}>{accent}</span>}
    </div>
  );
};

const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{background: brand.card, borderRadius: 28, padding: 30,
    boxShadow: `0 20px 50px ${brand.accentDark}22`, border: `1.5px solid ${brand.accent}18`, ...style}}>{children}</div>
);

const Hook: React.FC<{text: string; highlight?: string}> = ({text, highlight}) => {
  const f = useCurrentFrame();
  const hl = (highlight || '').toLowerCase().split(' ');
  return (
    <Content center>
      <div style={{fontSize: 96, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2.5}}>
        {text.split(' ').map((w, i) => {
          const p = spring({frame: f - i * 3, fps: FPS, config: {damping: 12}});
          const isHl = hl.includes(w.toLowerCase().replace(/[.,!?¿¡]/g, ''));
          return <span key={i} style={{display: 'inline-block', marginRight: 22, opacity: p,
            transform: `translateY(${(1 - p) * 60}px)`,
            ...(isHl ? {fontFamily: brand.serif, fontStyle: 'italic', fontWeight: 400, color: brand.accent2, fontSize: 112} : {})}}>{w}</span>;
        })}
      </div>
    </Content>
  );
};

const ListItem: React.FC<{text: string; delay: number; bad?: boolean; n?: number}> = ({text, delay, bad, n}) => {
  const p = usePop(delay);
  return (
    <Card style={{display: 'flex', alignItems: 'center', gap: 24, padding: 24, opacity: p,
      transform: `translateX(${(1 - p) * -100}px)`}}>
      <div style={{width: 58, height: 58, borderRadius: 18, display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 800,
        background: bad ? brand.bad + '1F' : brand.accent + '1F', color: bad ? brand.bad : brand.accent}}>{bad ? '✕' : n}</div>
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
  const v = interpolate(f, [0, 40], [0, value], {...clamp, easing: Easing.out(Easing.cubic)});
  const p = usePop(0);
  return (
    <Content center>
      <div style={{fontSize: 220, fontWeight: 800, letterSpacing: -8, color: brand.accent, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: 'left'}}>
        {prefix}{Math.round(v).toLocaleString('es-AR')}{suffix}
      </div>
      <Title text={label} size={58} delay={8} />
    </Content>
  );
};

const Ecommerce: React.FC<{title: string}> = ({title}) => {
  const f = useCurrentFrame();
  const p = usePop(6);
  const orders = Math.floor(interpolate(f, [20, 100], [0, 48], clamp));
  return (
    <Content>
      <Title text={title} size={60} />
      <Card style={{padding: 0, overflow: 'hidden', transform: `translateY(${(1 - p) * 150}px)`, opacity: p}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: 18, background: brand.bgA}}>
          {['#F87171', '#FBBF24', '#34D399'].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />)}
          <div style={{flex: 1, margin: '0 16px', height: 20, borderRadius: 10, background: brand.accent + '18'}} />
          <div style={{fontSize: 30, fontWeight: 800, color: brand.accent}}>🛒 {orders}</div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, padding: 22}}>
          {[0, 1, 2].map((i) => {
            const q = spring({frame: f - 14 - i * 5, fps: FPS, config: {damping: 14}});
            const bought = f > 55 + i * 12;
            return (
              <div key={i} style={{borderRadius: 20, background: brand.bgA, padding: 14, opacity: q, transform: `scale(${0.8 + 0.2 * q})`}}>
                <div style={{height: 150, borderRadius: 14, background: `linear-gradient(135deg, ${brand.accent}, ${brand.bgC})`}} />
                <div style={{height: 14, width: '70%', borderRadius: 7, background: brand.text + '25', marginTop: 14}} />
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
  const bars = [0.35, 0.5, 0.42, 0.68, 0.6, 0.85, 0.95];
  const p = usePop(4);
  return (
    <Content>
      <Title text={title} size={60} />
      <Card style={{opacity: p, transform: `translateY(${(1 - p) * 120}px)`}}>
        <div style={{display: 'flex', gap: 16, marginBottom: 22}}>
          {['Stock', 'Ventas', 'Pedidos'].map((k, i) => (
            <div key={k} style={{flex: 1, borderRadius: 18, background: brand.bgA, padding: 16}}>
              <div style={{fontSize: 24, color: brand.muted}}>{k}</div>
              <div style={{fontSize: 44, fontWeight: 800}}>{Math.round(interpolate(f, [10, 60], [0, [1280, 342, 96][i]], clamp))}</div>
            </div>
          ))}
        </div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 18, height: 260}}>
          {bars.map((b, i) => {
            const h = interpolate(f, [15 + i * 4, 45 + i * 4], [0, b], {...clamp, easing: Easing.out(Easing.cubic)});
            return <div key={i} style={{flex: 1, height: `${h * 100}%`, borderRadius: 12,
              background: `linear-gradient(180deg, ${brand.accent}, ${brand.accentDark})`}} />;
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
                border: `2px solid ${done ? brand.good + '88' : brand.accent + '18'}`}}>
                <div style={{width: 50, height: 50, borderRadius: 25, display: 'grid', placeItems: 'center', fontSize: 26, color: '#fff',
                  fontWeight: 800, background: done ? brand.good : brand.accent}}>{done ? '✓' : i + 1}</div>
                <div style={{fontSize: 38, fontWeight: 500}}>{n}</div>
              </Card>
              {i < nodes.length - 1 && (
                <div style={{marginLeft: 42, width: 6, height: 30, background: brand.accent + '22', position: 'relative'}}>
                  <div style={{position: 'absolute', top: 0, width: 6, height: `${line * 100}%`, background: brand.accent}} />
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

const Cta: React.FC<{text: string; sub?: string}> = ({text, sub}) => {
  const p = usePop(0);
  const f = useCurrentFrame();
  return (
    <Content center>
      <div style={{display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: 'left'}}>
        <Logo size={130} /><span style={{fontSize: 130, fontWeight: 800, letterSpacing: -4}}>{brand.name}</span>
      </div>
      <Title text={text} size={68} delay={6} />
      {sub && <div style={{alignSelf: 'flex-start', fontSize: 40, fontWeight: 700, color: '#fff', background: brand.text,
        borderRadius: 999, padding: '18px 34px', opacity: interpolate(f, [15, 28], [0, 1], clamp)}}>{sub}</div>}
    </Content>
  );
};

// Subtítulos: la frase hablada en bloques de ~6 palabras.
const Subtitle: React.FC<{text?: string; dur: number}> = ({text, dur}) => {
  const f = useCurrentFrame();
  if (!text) return null;
  const words = text.split(' ');
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 6) chunks.push(words.slice(i, i + 6).join(' '));
  const idx = Math.min(chunks.length - 1, Math.floor((f / dur) * chunks.length));
  return (
    <div style={{position: 'absolute', top: layout.subtitleTop, left: 80, width: 920, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: brand.text, color: '#fff', fontFamily: brand.font, fontSize: 38, fontWeight: 700,
        padding: '12px 26px', borderRadius: 18, textAlign: 'center'}}>{chunks[idx]}</div>
    </div>
  );
};

const renderScene = (s: Scene) => {
  switch (s.type) {
    case 'hook': return <Hook text={s.text} highlight={s.highlight} />;
    case 'problem': return <Problem title={s.title} items={s.items} />;
    case 'stat': return <Stat value={s.value} prefix={s.prefix} suffix={s.suffix} label={s.label} />;
    case 'ecommerce': return <Ecommerce title={s.title} />;
    case 'dashboard': return <Dashboard title={s.title} />;
    case 'automation': return <Automation title={s.title} nodes={s.nodes} />;
    case 'steps': return <Steps title={s.title} steps={s.steps} />;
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

const CharacterAt: React.FC<{talk: number}> = ({talk}) => (
  <div style={{position: 'absolute', top: layout.characterTop, left: 230}}>
    <Character talk={talk} />
  </div>
);

const SceneWrap: React.FC<{children: React.ReactNode; dur: number}> = ({children, dur}) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  return <AbsoluteFill style={{opacity: out}}>{children}</AbsoluteFill>;
};

const Music: React.FC<{src: string}> = ({src}) => {
  const {durationInFrames} = useVideoConfig();
  return (
    <Audio src={staticFile(src)} loop
      volume={(f) => 0.12 * interpolate(f, [0, 15, durationInFrames - 25, durationInFrames], [0, 1, 1, 0], clamp)} />
  );
};

export const Reel: React.FC<ReelProps> = ({scenes, music}) => {
  let from = 0;
  return (
    <AbsoluteFill>
      <Background />
      {scenes.map((s, i) => {
        const dur = Math.round(s.seconds * FPS);
        const el = (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <SceneWrap dur={dur}>{renderScene(s)}</SceneWrap>
            <Subtitle text={s.say} dur={dur} />
            {s.audio ? <AudioMouth audio={s.audio} /> : <FakeMouth speaking={!!s.say} />}
            {s.audio && <Audio src={staticFile(s.audio)} />}
          </Sequence>
        );
        from += dur;
        return el;
      })}
      {music && <Music src={music} />}
    </AbsoluteFill>
  );
};
