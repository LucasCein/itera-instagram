import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F, ease, tw, SceneProps, Stage, Title, Card, Icon, clean, pop, titleLines} from '../kit';
import {T} from '../timing.js';
import {Keycap} from '../../campaign/components/Keycap';
import {Kinetic} from '../../campaign/components/Kinetic';
import {Logo3D} from '../../campaign/components/Logo';
import {Cursor} from '../../campaign/components/Cursor';
import {Odometer} from '../../campaign/components/Odometer';
import {hit} from '../../campaign/theme';
import {Host} from '../Host';

// ---------- GANCHO ----------
const HookVisual: React.FC<{v: string; t: any; d: number; mode: 'noche' | 'dia'}> = ({v, t, d}) => {
  const f = useCurrentFrame();
  if (v === 'keys') {
    const presses: number[] = t.presses;
    const n = presses.filter((p) => f >= p).length;
    const press = Math.max(0, ...presses.map((p) => hit(f, p, 3, 9)));
    const glow = Math.max(0, ...presses.map((p) => hit(f, p, 2, 16)));
    const label = n === 0 ? 'C' : (n - 1) % 2 === 0 ? 'C' : 'V';
    return (
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', perspective: 1400}}>
        <div style={{display: 'flex', gap: 34, transform: `rotateX(34deg) rotateZ(-7deg) translateY(${press * 4}px)`, transformStyle: 'preserve-3d'}}>
          <Keycap label="ctrl" size={240} w={1.42} press={0.55 + press * 0.25} glow={glow * 0.6} small />
          <Keycap label={label} size={240} press={press} glow={glow} />
        </div>
      </div>
    );
  }
  if (v === 'notifs') {
    const msgs = ['¿Precio?', '¿Tienen envío?', '¿Horarios?', '¿Sigue disponible?', '¿Precio?', '¿Me pasás info?'];
    return (
      <div style={{position: 'absolute', left: 90, right: 90, top: 860, height: 620, perspective: 1400}}>
        {t.items.map((at: number, i: number) => {
          const p = pop(f, at, 18);
          if (f < at) return null;
          const k = t.items.filter((x: number) => f >= x).length - 1 - i; // 0 = más nuevo
          return (
            <div key={i} style={{position: 'absolute', left: 0, right: 0, top: k * 104, transform: `scale(${(1 - k * 0.05) * p}) translateZ(${-k * 40}px)`,
              opacity: Math.max(0, 1 - k * 0.2), transformOrigin: '50% 0%'}}>
              <Card mode="noche" style={{display: 'flex', alignItems: 'center', gap: 20, padding: '22px 26px', borderRadius: 30}}>
                <Icon name="chat" bg="rgba(142,107,255,0.25)" color={C.lilac} box={62} />
                <div style={{flex: 1}}>
                  <div style={{fontSize: 24, color: 'rgba(255,255,255,0.55)', fontWeight: 600}}>Cliente {i + 1} · ahora</div>
                  <div style={{fontSize: 40, fontWeight: 700}}>{msgs[i % msgs.length]}</div>
                </div>
              </Card>
            </div>
          );
        })}
        <div style={{position: 'absolute', right: -20, top: -60, transform: `scale(${pop(f, t.items[0], 14)})`, width: 92, height: 92, borderRadius: 46,
          background: C.red, color: '#fff', fontFamily: F.sans, fontWeight: 800, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 12px 40px rgba(255,77,94,0.55)'}}>{t.items.filter((x: number) => f >= x).length * 4 + 3}</div>
      </div>
    );
  }
  // visuales "orbe": un objeto central animado que representa el tema
  const roll = tw(f, 14, Math.max(50, d * 0.5), 0, 1, ease.inOut);
  const glowA = 0.5 + Math.sin(f / 18) * 0.15;
  const center = (children: React.ReactNode) => (
    <div style={{position: 'absolute', left: 0, right: 0, top: 900, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1300}}>
      <div style={{position: 'absolute', width: 620, height: 620, borderRadius: '50%', background: `radial-gradient(circle, rgba(142,107,255,${glowA}) 0%, transparent 65%)`}} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', width: 420 + i * 140, height: 420 + i * 140, borderRadius: '50%', border: `2px solid rgba(201,184,255,${0.28 - i * 0.07})`,
          transform: `rotateX(64deg) rotateZ(${f * (0.4 + i * 0.15)}deg)`}}>
          <div style={{position: 'absolute', left: '50%', top: -6, width: 12, height: 12, borderRadius: 6, background: C.lilac, boxShadow: `0 0 16px ${C.glow}`}} />
        </div>
      ))}
      <div style={{transform: `rotateY(${interpolate(f, [0, d], [-18, 14])}deg) rotateX(10deg) scale(${tw(f, 0, 30, 0.7, 1, ease.out)})`, opacity: tw(f, 0, 20)}}>{children}</div>
    </div>
  );
  if (v === 'stock') return center(
    <Card mode="noche" style={{width: 520, padding: '34px 40px'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}><Icon name="box" bg="rgba(142,107,255,0.25)" color={C.lilac} />
        <div style={{fontSize: 30, fontWeight: 700}}>Stock real</div></div>
      <div style={{fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', marginTop: 10, display: 'flex', alignItems: 'center', gap: 10}}>
        <span style={{opacity: 0.9}}>¿</span><Odometer value={100 + ((f * 3.7) % 899)} /><span style={{opacity: 0.9}}>?</span>
      </div>
    </Card>,
  );
  if (v === 'search') return center(
    <Card mode="dia" style={{width: 700, padding: '30px 34px', display: 'flex', alignItems: 'center', gap: 20, borderRadius: 60}}>
      <Icon name="search" box={64} />
      <div style={{fontSize: 40, fontWeight: 600, color: C.text}}>{'cerca de mí'.slice(0, Math.floor(roll * 12))}<span style={{opacity: Math.floor(f / 15) % 2}}>|</span></div>
    </Card>,
  );
  if (v === 'calendar') return center(
    <Card mode="noche" style={{width: 560, padding: 30}}>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12}}>
        {Array.from({length: 15}, (_, i) => {
          const on = roll * 15 > i;
          return <div key={i} style={{height: 70, borderRadius: 14, background: on ? (i % 4 === 1 ? 'rgba(255,77,94,0.6)' : 'rgba(142,107,255,0.55)') : 'rgba(255,255,255,0.06)',
            transform: `scale(${on ? 1 : 0.9})`}} />;
        })}
      </div>
    </Card>,
  );
  if (v === 'browser') return center(
    <Card mode="noche" style={{width: 640, height: 400}}>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 10, padding: '0 24px', borderBottom: '1px solid rgba(255,255,255,0.08)'}}>
        {[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.2)'}} />)}
        <div style={{flex: 1, marginLeft: 14, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.08)'}} />
      </div>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: 340}}>
        <svg width={120} height={120} viewBox="0 0 50 50" style={{transform: `rotate(${f * 8}deg)`}}>
          <circle cx="25" cy="25" r="20" fill="none" stroke="rgba(201,184,255,0.2)" strokeWidth="5" />
          <circle cx="25" cy="25" r="20" fill="none" stroke={C.lilac} strokeWidth="5" strokeDasharray="30 100" strokeLinecap="round" />
        </svg>
      </div>
    </Card>,
  );
  if (v === 'clock') return center(
    <div style={{width: 420, height: 420, borderRadius: '50%', background: 'linear-gradient(160deg, rgba(44,35,72,0.95), rgba(20,15,36,0.95))',
      border: '2px solid rgba(255,255,255,0.12)', position: 'relative', boxShadow: '0 40px 90px rgba(0,0,0,0.5)'}}>
      {Array.from({length: 12}, (_, i) => <div key={i} style={{position: 'absolute', left: 207, top: 20, width: 6, height: 26, borderRadius: 3, background: 'rgba(255,255,255,0.35)',
        transformOrigin: '3px 190px', transform: `rotate(${i * 30}deg)`}} />)}
      <div style={{position: 'absolute', left: 204, top: 90, width: 12, height: 130, borderRadius: 6, background: '#fff', transformOrigin: '6px 120px', transform: `rotate(${f * 6}deg)`}} />
      <div style={{position: 'absolute', left: 206, top: 60, width: 8, height: 160, borderRadius: 4, background: C.lilac, transformOrigin: '4px 150px', transform: `rotate(${f * 40}deg)`}} />
    </div>,
  );
  return center(<div style={{transform: `scale(1.2)`}}><Logo3D size={260} rx={12} ry={interpolate(f, [0, d], [-30, 20])} depth={18} /></div>);
};

export const Hook: React.FC<SceneProps> = ({s, d, mode, presenter, talk, cast}) => {
  const f = useCurrentFrame();
  const t = T.hook(d, s);
  return (
    <Stage mode={mode} d={d} glow={t.presses ? Math.max(0, ...t.presses.map((p: number) => hit(f, p, 2, 16))) : 0}>
      {!presenter && <HookVisual v={t.v} t={t} d={d} mode={mode} />}
      <Title text={s.text || s.title} highlight={s.highlight} mode={mode} start={4} top={presenter ? 270 : 330} />
      {presenter && <Host d={d} talk={talk ?? 0} mode={mode} cast={cast} kind="hook" />}
    </Stage>
  );
};

// ---------- FRASE GRANDE ----------
export const BigText: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const raw = s.text || s.title || '';
  const big = raw.replace('|', '').length <= 18;
  const {lines} = titleLines(raw, undefined, big ? 9 : 12);
  const sweep = tw(f, 20, 70, -0.3, 1.3, ease.soft);
  return (
    <Stage mode={mode} d={d}>
      <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: 200}}>
        <div style={{position: 'relative', transform: `scale(${interpolate(f, [0, d], [1, 1.06])})`}}>
          <Kinetic start={4} stagger={4} dur={30} size={big ? 150 : 116} align="center" lines={lines} weight={800}
            color={mode === 'noche' ? C.white : C.text} accent={mode === 'noche' ? C.lilac : C.violet} />
          <div style={{position: 'absolute', inset: -40, pointerEvents: 'none', mixBlendMode: mode === 'noche' ? 'overlay' : 'soft-light',
            background: `linear-gradient(100deg, transparent ${sweep * 100 - 15}%, rgba(255,255,255,0.8) ${sweep * 100}%, transparent ${sweep * 100 + 15}%)`}} />
        </div>
      </AbsoluteFill>
    </Stage>
  );
};

// ---------- CIERRE ----------
export const CTA: React.FC<SceneProps> = ({s, d, mode, presenter, talk, cast}) => {
  const f = useCurrentFrame();
  const t = T.cta(d);
  const ry = interpolate(f, [0, 60, d], [95, -14, -24], {easing: ease.out, extrapolateRight: 'clamp'});
  const logoIn = tw(f, 0, 50);
  const click = hit(f, t.click, 3, 12);
  const ripple = f >= t.click ? tw(f, t.click, t.click + 30) : -1;
  const cx = interpolate(f, [t.click - 36, t.click - 2], [980, 650], {easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cy = interpolate(f, [t.click - 36, t.click - 2], [1620, presenter ? 640 : 1250], {easing: ease.out, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // `"sub": false` termina solo con el logo y la frase: sin botón, sin cursor (contenido de comunidad).
  const soloLogo = (s as {sub?: unknown}).sub === false;
  const sub = clean(s.sub || 'Escribinos por DM');
  const top = presenter ? 250 : 0;
  const {lines} = titleLines(s.text || s.title || 'Hablemos.');
  return (
    <Stage mode={mode} d={d} glow={soloLogo ? 0 : hit(f, t.click, 2, 40)}>
      {!presenter && (
        <>
          <AbsoluteFill style={{perspective: 1200}}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{position: 'absolute', left: 540 - (260 + i * 110), top: 540 - (260 + i * 110), width: (260 + i * 110) * 2, height: (260 + i * 110) * 2,
                borderRadius: '50%', border: `3px solid rgba(201,184,255,${0.34 - i * 0.07})`,
                transform: `rotateX(62deg) rotateZ(${f * (0.3 + i * 0.12)}deg) scale(${tw(f, 4 + i * 6, 50 + i * 6, 0.4, 1)})`, opacity: tw(f, 4 + i * 6, 40 + i * 6)}}>
                <div style={{position: 'absolute', left: '50%', top: -6, width: 12, height: 12, borderRadius: 6, background: C.lilac, boxShadow: `0 0 16px ${C.glow}`}} />
              </div>
            ))}
          </AbsoluteFill>
          <div style={{position: 'absolute', left: 0, right: 0, top: 395, display: 'flex', justifyContent: 'center', perspective: 1100, opacity: logoIn}}>
            <div style={{transform: `translateY(${Math.sin(f / 30) * 8}px) scale(${0.6 + logoIn * 0.4})`, filter: 'drop-shadow(0 40px 50px rgba(0,0,0,0.5))'}}>
              <Logo3D size={280} rx={14 + Math.sin(f / 40) * 3} ry={ry} depth={20} shine={tw(f, 50, 90, 0, 1, ease.soft)} />
            </div>
          </div>
        </>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, top: presenter ? 270 : 790}}>
        <Kinetic start={20} stagger={4} size={lines.join(' ').length > 26 ? 84 : 100} align="center" weight={780} lines={lines}
          color={mode === 'noche' ? C.white : C.text} accent={mode === 'noche' ? C.lilac : C.violet} />
      </div>
      {!soloLogo && <div style={{position: 'absolute', left: 0, right: 0, top: presenter ? 560 : 1150 - (lines.length < 2 ? 100 : 0) + (lines.length > 2 ? 90 : 0), display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${pop(f, t.button, 24) * (1 - click * 0.06)})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '30px 50px', borderRadius: 80, background: 'linear-gradient(180deg,#FFFFFF,#EFE9FF)',
            color: C.deep, fontFamily: F.sans, fontWeight: 780, fontSize: sub.length > 20 ? 40 : 46, letterSpacing: '-0.02em', whiteSpace: 'nowrap',
            boxShadow: `0 20px 60px rgba(102,58,218,${0.45 + hit(f, t.click, 2, 40) * 0.4}), inset 0 -4px 0 rgba(56,32,120,0.12)`}}>
            {sub}
            <svg width={44} height={44} viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke={C.violet} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      </div>}
      {!presenter && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1350 - (lines.length < 2 ? 100 : 0) + (lines.length > 2 ? 90 : 0), textAlign: 'center', fontFamily: F.sans, fontSize: 32,
          color: 'rgba(255,255,255,0.62)', fontWeight: 500, opacity: tw(f, t.button + 20, t.button + 40)}}>
          @iteraconsultora · <span style={{color: 'rgba(255,255,255,0.85)'}}>Salta, Argentina</span>
        </div>
      )}
      {presenter && <Host d={d} talk={talk ?? 0} mode={mode} cast={cast} kind="cta" clickAt={t.click} />}
      {!soloLogo && f >= t.click - 36 && cast !== 'loop' && cast !== 'duo' && <div style={{opacity: 1 - tw(f, t.click + 30, t.click + 50)}}><Cursor x={cx} y={cy} click={click} ripple={ripple} size={70} /></div>}
    </Stage>
  );
};
