import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F, ease, tw, SceneProps, Stage, Title, Card, Icon, clean, pop, rise, iconFor, titleLines} from '../kit';
import {T} from '../timing.js';
import {Check} from '../../campaign/components/Devices';
import {Phone, Laptop, useIntermedio} from '../intermedio';
import {Odometer} from '../../campaign/components/Odometer';
import {Cursor} from '../../campaign/components/Cursor';
import {hit, jitter} from '../../campaign/theme';

// Escenario 3D con giro lento para los dispositivos.
const Orbit: React.FC<{d: number; children: React.ReactNode; from?: number; to?: number; tilt?: number}> = ({d, children, from = -10, to = 8, tilt = 6}) => {
  const f = useCurrentFrame();
  const enter = tw(f, 0, 32, 0, 1, ease.out);
  const nivel = useIntermedio();
  if (nivel.on && nivel.kind !== 'fondo') {
    // El dispositivo ya está en el set: lo que flota (tarjetas, cursores) entra sin girar.
    return <AbsoluteFill style={{transform: `translateY(${(1 - enter) * 120}px)`, opacity: Math.min(1, enter * 1.6)}}>{children}</AbsoluteFill>;
  }
  return (
    <AbsoluteFill style={{perspective: 2000}}>
      <AbsoluteFill style={{transformStyle: 'preserve-3d',
        transform: `translateY(${(1 - enter) * 380}px) rotateX(${tilt + (1 - enter) * 14}deg) rotateY(${interpolate(f, [0, d], [from, to])}deg)`}}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const StatusBar: React.FC<{dark?: boolean; time?: string}> = ({dark, time}) => (
  <div style={{height: 48, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 34px', fontSize: 18, fontWeight: 700,
    fontFamily: F.sans, color: dark ? '#fff' : C.text}}>
    <span>{time || '9:41'}</span><span style={{opacity: 0.7}}>●●● ▮</span>
  </div>
);

// Captura que baja de 0 (arriba) a 1 (abajo de todo) sin pasarse del final de la página.
const Shot: React.FC<{src: string; y: number}> = ({src, y}) => (
  <AbsoluteFill style={{backgroundImage: `url(${staticFile(src)})`, backgroundSize: '100% auto', backgroundRepeat: 'no-repeat', backgroundPosition: `50% ${Math.min(1, y) * 100}%`}}>
    <Img src={staticFile(src)} style={{width: 1, height: 1, opacity: 0, position: 'absolute'}} />
  </AbsoluteFill>
);

// ---------- PROYECTO REAL ----------
export const Project: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const nivel = useIntermedio();
  const t = T.project(d, s);
  const img = s.image as string;
  const isMob = s.device === 'movil' || /movil/.test(img);
  const webImg = img.replace('-movil', '-web');
  const mobImg = img.replace('-web', '-movil');
  const title = s.title || s.tag || (isMob ? 'Y en el |celular' : 'Proyecto |real');
  const tl = titleLines(title);
  const below = 290 + tl.lines.length * tl.size * 1.04 + 36;
  const shift = Math.max(0, below - 600);
  const scroll = (s.scroll ?? 20) / 100;
  const desde = (s.scrollFrom ?? 0) / 100; // la captura puede arrancar más abajo
  const pos = desde + tw(f, 20, d - 10, 0, 1, ease.soft) * (scroll - desde);
  const lw = 960, sw = lw * 0.88, pw = isMob ? 380 : 270;
  return (
    <Stage mode={mode} d={d}>
      <Orbit d={d} from={isMob ? 10 : -14} to={isMob ? -8 : 10}>
        {!isMob && (
          <div style={{position: 'absolute', left: (1080 - lw) / 2, top: 700 + shift, transform: 'translateZ(-40px)'}}>
            <Laptop w={lw}>
              <div style={{width: sw, height: sw * 0.625, position: 'relative'}}><Shot src={webImg} y={pos} /></div>
            </Laptop>
          </div>
        )}
        <div style={{position: 'absolute', left: isMob ? 120 : 700, top: isMob ? 640 + shift : 960 + shift, transform: `translateZ(${isMob ? 40 : 140}px) rotateY(${isMob ? 10 : -8}deg)`}}>
          <Phone w={pw} screenBg="#fff">
            <Shot src={mobImg} y={pos} />
          </Phone>
        </div>
        {isMob && (
          <div style={{position: 'absolute', left: 560, top: 700, display: 'flex', flexDirection: 'column', gap: 22, transform: 'translateZ(120px)'}}>
            {(s.points || []).map((p: string, i: number) => (
              <div key={i} style={{transform: `scale(${pop(f, t.points[i], 18)})`, transformOrigin: '0 50%'}}>
                <Card mode="dia" style={{display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px', maxWidth: 400}}>
                  <Icon name="check" box={48} size={26} />
                  <div style={{fontSize: 30, fontWeight: 700, lineHeight: 1.15}}>{clean(p)}</div>
                </Card>
              </div>
            ))}
          </div>
        )}
      </Orbit>
      <Title text={title} mode={mode} />
      {/* ficha del proyecto */}
      <div style={{position: 'absolute', left: 90, top: isMob ? 1430 : 1340 + shift, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', maxWidth: 560, ...rise(f, 14, 40)}}>
        <div style={{padding: '10px 20px', borderRadius: 30, background: '#fff', color: C.violet, fontFamily: F.sans, fontWeight: 700, fontSize: 28,
          boxShadow: '0 10px 30px rgba(56,32,120,0.12)'}}>{clean(s.url || '')}</div>
        {s.tag && s.title && <div style={{padding: '10px 20px', borderRadius: 30, border: `2px solid ${C.violet}33`, color: C.violet, fontFamily: F.sans, fontWeight: 650, fontSize: 26}}>{clean(s.tag)}</div>}
      </div>
      {!isMob && (s.points || []).length > 0 && (
        <div style={{position: 'absolute', left: 90, top: nivel.on ? 1420 + shift : Math.max(560, below), display: 'flex', gap: 14, flexWrap: 'wrap', maxWidth: 900}}>
          {(s.points || []).map((p: string, i: number) => (
            <div key={i} style={{transform: `scale(${pop(f, t.points[i], 18)})`, display: 'flex', alignItems: 'center', gap: 10, padding: '12px 22px', borderRadius: 30,
              background: C.violet, color: '#fff', fontFamily: F.sans, fontWeight: 650, fontSize: 28, boxShadow: '0 14px 34px rgba(102,58,218,0.35)'}}>
              <Check size={26} color="#fff" draw={tw(f, t.points[i] + 6, t.points[i] + 20)} /> {clean(p)}
            </div>
          ))}
        </div>
      )}
    </Stage>
  );
};

// ---------- CHAT ----------
export const Chat: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.chat(d, s);
  const msgs = (s.messages || []) as {me?: boolean; text: string}[];
  return (
    <Stage mode={mode} d={d}>
      <Orbit d={d} from={-12} to={8}>
        <div style={{position: 'absolute', left: 300, top: 600, transform: 'rotateY(8deg)'}}>
          <Phone w={480} screenBg="#F1ECFA">
            <div style={{fontFamily: F.sans, color: C.text, height: '100%', display: 'flex', flexDirection: 'column'}}>
              <StatusBar time={s.time} />
              <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '20px 24px 16px', background: '#fff', borderBottom: '1px solid #E6DEF8'}}>
                <div style={{width: 56, height: 56, borderRadius: 28, background: 'linear-gradient(135deg,#9F86E8,#5C3BC4)', color: '#fff', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 24}}>{clean(s.contact || 'Cliente').slice(0, 1)}</div>
                <div><div style={{fontWeight: 750, fontSize: 26}}>{clean(s.contact || 'Cliente')}</div><div style={{fontSize: 18, color: C.muted}}>en línea</div></div>
              </div>
              <div style={{flex: 1, padding: '26px 20px', display: 'flex', flexDirection: 'column', gap: 16}}>
                {msgs.map((m, i) => {
                  const p = pop(f, t.msgs[i], 16);
                  if (f < t.msgs[i]) return null;
                  return (
                    <div key={i} style={{alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: 360, padding: '18px 22px', fontSize: 29, lineHeight: 1.3,
                      borderRadius: m.me ? '24px 6px 24px 24px' : '6px 24px 24px 24px', background: m.me ? C.violet : '#fff', color: m.me ? '#fff' : C.text,
                      transform: `scale(${p})`, transformOrigin: m.me ? '100% 0' : '0 0', boxShadow: m.me ? '0 10px 24px rgba(102,58,218,0.3)' : '0 4px 12px rgba(56,32,120,0.07)'}}>
                      {clean(m.text)}
                      {m.me && <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: 2}}><Check size={18} color="#fff" draw={tw(f, t.msgs[i] + 10, t.msgs[i] + 22)} /></div>}
                    </div>
                  );
                })}
                {s.badge !== false && msgs.some((m) => m.me) && f > t.msgs[1] && (
                  <div style={{alignSelf: 'flex-end', fontSize: 16, fontWeight: 650, color: C.violet, background: '#fff', padding: '6px 12px', borderRadius: 20,
                    opacity: tw(f, (t.msgs[1] ?? 0) + 10, (t.msgs[1] ?? 0) + 22)}}>{typeof s.badge === 'string' ? s.badge : '⚡ Respuesta automática'}</div>
                )}
              </div>
            </div>
          </Phone>
        </div>
      </Orbit>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- AVISOS EN EL CELULAR ----------
export const PhoneNotifs: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.phone(d, s);
  const items = (s.notifications || []) as string[];
  return (
    <Stage mode={mode} d={d}>
      <Orbit d={d} from={8} to={-8}>
        <div style={{position: 'absolute', left: 290, top: 600}}>
          <Phone w={500} screenBg="#1B1236">
            <AbsoluteFill style={{background: 'radial-gradient(circle at 30% 20%, #7B55E8 0%, #3A2380 45%, #140C2C 100%)'}} />
            <div style={{position: 'relative', fontFamily: F.sans, color: '#fff'}}>
              <StatusBar dark time={s.time} />
              <div style={{textAlign: 'center', marginTop: 50, fontSize: 30, fontWeight: 500, opacity: 0.8}}>{s.date || 'martes 15 de diciembre'}</div>
              <div style={{textAlign: 'center', fontSize: 150, fontWeight: 300, letterSpacing: '-0.04em', lineHeight: 1}}>{s.time || '9:41'}</div>
              <div style={{padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: 14}}>
                {items.map((n, i) => {
                  const p = tw(f, t.items[i], t.items[i] + 22, 0, 1, ease.back);
                  if (f < t.items[i]) return null;
                  return (
                    <div key={i} style={{display: 'flex', gap: 16, alignItems: 'center', padding: '18px 20px', borderRadius: 28, background: 'rgba(255,255,255,0.82)', color: C.text,
                      transform: `translateY(${(1 - p) * -60}px) scale(${0.9 + p * 0.1})`, opacity: Math.min(1, p * 2), boxShadow: '0 10px 30px rgba(0,0,0,0.25)'}}>
                      <div style={{width: 58, height: 58, borderRadius: 16, background: `linear-gradient(135deg, ${C.violet}, ${C.deep})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                        <svg viewBox="0 0 48 48" width={34} height={34}><g fill="none" strokeWidth="8" strokeLinejoin="round"><path stroke="#C9B8FF" d="M5 31V19l13-13h14L19 19v10" /><path stroke="#fff" d="M43 17v12L30 42H16l13-13V19" /></g></svg>
                      </div>
                      <div style={{flex: 1}}>
                        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 18, color: C.muted, fontWeight: 600}}><span>TU NEGOCIO</span><span>ahora</span></div>
                        <div style={{fontSize: 26, fontWeight: 700}}>{clean(n)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Phone>
        </div>
      </Orbit>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- BÚSQUEDA EN GOOGLE ----------
export const Search: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.search(d, s);
  const q = clean(s.query || '');
  const typed = q.slice(0, Math.max(0, Math.floor((f - 16) / 2)));
  const found = s.found !== false;
  const biz = clean(s.business || 'Tu negocio');
  const others = ['Competencia 1', 'Competencia 2', 'Competencia 3'];
  const rows = found ? [biz, ...others.slice(0, 2)] : others;
  const hl = tw(f, t.highlight, t.highlight + 16, 0, 1, ease.back);
  return (
    <Stage mode={mode} d={d} red={found ? 0 : 0}>
      <Orbit d={d} from={-8} to={8}>
        <div style={{position: 'absolute', left: 290, top: 600}}>
          <Phone w={500} screenBg="#fff">
            <div style={{fontFamily: F.sans, color: C.text}}>
              <StatusBar />
              <div style={{padding: '30px 24px 0', textAlign: 'center', fontSize: 50, fontWeight: 700, letterSpacing: '-0.02em'}}>
                {['#4285F4', '#EA4335', '#FBBC05', '#4285F4', '#34A853', '#EA4335'].map((c, i) => <span key={i} style={{color: c}}>{'Google'[i]}</span>)}
              </div>
              <div style={{margin: '22px 20px', padding: '18px 22px', borderRadius: 40, border: '1.5px solid #E3DFEA', boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
                display: 'flex', alignItems: 'center', gap: 12, fontSize: 26}}>
                <svg viewBox="0 0 24 24" width={28} height={28}><path d={'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21'} fill="none" stroke="#888" strokeWidth={2} /></svg>
                <span>{typed}</span><span style={{width: 2, height: 30, background: C.violet, opacity: f < t.typeEnd + 10 ? Math.floor(f / 12) % 2 : 0}} />
              </div>
              <div style={{padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 14}}>
                {rows.map((r, i) => {
                  const isBiz = found && i === 0;
                  const p = tw(f, t.results + i * 6, t.results + i * 6 + 20, 0, 1, ease.out);
                  return (
                    <div key={i} style={{padding: '18px 20px', borderRadius: 20, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${isBiz ? 1 + hl * 0.05 : 1})`,
                      background: isBiz ? `rgba(102,58,218,${0.06 + hl * 0.06})` : '#FAFAFC',
                      boxShadow: isBiz ? `0 0 0 ${hl * 3}px ${C.violet}, 0 16px 40px rgba(102,58,218,${hl * 0.3})` : 'none'}}>
                      <div style={{fontSize: 17, color: '#3c8a4c'}}>www.{r.toLowerCase().replace(/\s/g, '')}.com.ar</div>
                      <div style={{fontSize: 26, fontWeight: 700, color: '#1a0dab'}}>{r}</div>
                      <div style={{fontSize: 18, color: '#E8A400'}}>★★★★★ <span style={{color: C.muted}}>Abierto ahora</span></div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Phone>
        </div>
      </Orbit>
      {!found && (
        <div style={{position: 'absolute', left: 120, top: 1330, transform: `scale(${hl}) rotate(-4deg)`, padding: '16px 28px', borderRadius: 40, background: C.red,
          color: '#fff', fontFamily: F.sans, fontWeight: 750, fontSize: 32, boxShadow: '0 20px 50px rgba(255,77,94,0.5)'}}>{biz}: no aparece</div>
      )}
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- TIENDA ONLINE ----------
export const Ecommerce: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.ecommerce(d);
  const tap = hit(f, t.tap, 3, 10), payTap = hit(f, t.pay, 3, 10);
  const ok = pop(f, t.ok, 20);
  const stage = f < t.pay - 10 ? 0 : 1;
  const cx = f < t.tap ? interpolate(f, [t.tap - 30, t.tap - 2], [900, 560], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.out}) : interpolate(f, [t.pay - 30, t.pay - 2], [560, 540], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.out});
  const cy = f < t.tap ? interpolate(f, [t.tap - 30, t.tap - 2], [1600, 1300], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.out}) : interpolate(f, [t.pay - 30, t.pay - 2], [1300, 1310], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.out});
  return (
    <Stage mode={mode} d={d}>
      <Orbit d={d} from={-10} to={6}>
        <div style={{position: 'absolute', left: 290, top: 600}}>
          <Phone w={500} screenBg="#fff">
            <div style={{fontFamily: F.sans, color: C.text, height: '100%', position: 'relative'}}>
              <StatusBar />
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 26px', fontWeight: 800, fontSize: 28}}>
                <span>tu<span style={{color: C.violet}}>tienda</span></span>
                <div style={{position: 'relative'}}><Icon name="bag" box={52} size={28} />
                  <div style={{position: 'absolute', right: -6, top: -6, width: 26, height: 26, borderRadius: 13, background: C.red, color: '#fff', fontSize: 16, fontWeight: 800,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, t.cart, 14)})`}}>1</div></div>
              </div>
              {stage === 0 ? (
                <div style={{padding: '6px 24px'}}>
                  <div style={{height: 380, borderRadius: 28, background: 'linear-gradient(135deg,#EDE6FB,#C9B8FF)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <div style={{width: 200, height: 200, borderRadius: 30, background: 'linear-gradient(135deg,#8A62F2,#382078)', transform: `rotate(${-8 + Math.sin(f / 30) * 4}deg)`,
                      boxShadow: '0 30px 60px rgba(56,32,120,0.4)'}} />
                  </div>
                  <div style={{fontSize: 32, fontWeight: 750, marginTop: 22}}>Producto estrella</div>
                  <div style={{fontSize: 28, color: C.violet, fontWeight: 700, marginTop: 4}}>$ 24.900</div>
                  <div style={{marginTop: 28, height: 84, borderRadius: 42, background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 30, fontWeight: 750, transform: `scale(${1 - tap * 0.06})`, boxShadow: '0 14px 30px rgba(102,58,218,0.35)'}}>Agregar al carrito</div>
                </div>
              ) : (
                <div style={{padding: '6px 24px', opacity: tw(f, t.pay - 10, t.pay)}}>
                  <div style={{fontSize: 34, fontWeight: 800, margin: '20px 0'}}>Pago</div>
                  {['Producto estrella  $ 24.900', 'Envío  Gratis', 'Total  $ 24.900'].map((r, i) => (
                    <div key={i} style={{display: 'flex', justifyContent: 'space-between', padding: '16px 0', borderBottom: '1px solid #EEE', fontSize: 26, fontWeight: i === 2 ? 800 : 500}}>
                      <span>{r.split('  ')[0]}</span><span>{r.split('  ')[1]}</span></div>
                  ))}
                  <div style={{marginTop: 40, height: 84, borderRadius: 42, background: C.text, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 30, fontWeight: 750, transform: `scale(${1 - payTap * 0.06})`}}>Pagar</div>
                </div>
              )}
              {f >= t.ok && (
                <AbsoluteFill style={{background: `rgba(255,255,255,${0.9 * Math.min(1, ok)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20}}>
                  <div style={{width: 160, height: 160, borderRadius: 80, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${ok})`,
                    boxShadow: '0 20px 50px rgba(34,196,131,0.45)'}}><Check size={96} color="#fff" draw={tw(f, t.ok + 8, t.ok + 26)} stroke={3} /></div>
                  <div style={{fontSize: 38, fontWeight: 800, opacity: ok}}>¡Pago aprobado!</div>
                </AbsoluteFill>
              )}
            </div>
          </Phone>
        </div>
      </Orbit>
      {f > t.tap - 32 && f < t.ok + 10 && <Cursor x={cx} y={cy} click={Math.max(tap, payTap)} ripple={f >= t.tap && f < t.tap + 24 ? tw(f, t.tap, t.tap + 24) : f >= t.pay ? tw(f, t.pay, t.pay + 24) : -1} />}
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- WEB QUE NO CARGA ----------
export const Loading: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.loading(d);
  const prog = Math.min(tw(f, 10, t.stall, 0, 0.62, ease.out) + tw(f, t.stall, t.fail, 0, 0.06), 0.68);
  const fail = pop(f, t.fail, 18);
  const shake = hit(f, t.fail, 2, 20) * 12;
  return (
    <Stage mode={mode} d={d} red={tw(f, t.fail, t.fail + 10)}>
      <Orbit d={d} from={-10} to={6}>
        <div style={{position: 'absolute', left: 80, top: 680, transform: `translateX(${jitter(f, 'l', shake)}px)`}}>
          <Card mode="noche" style={{width: 920, height: 640}}>
            <div style={{height: 76, display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px', borderBottom: '1px solid rgba(255,255,255,0.08)'}}>
              {[0, 1, 2].map((i) => <div key={i} style={{width: 15, height: 15, borderRadius: 8, background: 'rgba(255,255,255,0.2)'}} />)}
              <div style={{flex: 1, marginLeft: 16, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.07)', fontSize: 22, color: 'rgba(255,255,255,0.5)',
                display: 'flex', alignItems: 'center', padding: '0 20px'}}>www.tunegocio.com.ar</div>
            </div>
            <div style={{height: 5, width: `${prog * 100}%`, background: `linear-gradient(90deg, ${C.violet}, ${C.lilac})`, boxShadow: `0 0 20px ${C.glow}`}} />
            <div style={{padding: 40, display: 'flex', flexDirection: 'column', gap: 22}}>
              {[0.7, 0.9, 0.5, 0.8].map((w, i) => (
                <div key={i} style={{height: i === 0 ? 70 : 30, width: `${w * 100}%`, borderRadius: 14,
                  background: `linear-gradient(90deg, rgba(255,255,255,0.05) ${((f * 2 + i * 30) % 200) - 60}%, rgba(255,255,255,0.14) ${((f * 2 + i * 30) % 200) - 30}%, rgba(255,255,255,0.05) ${(f * 2 + i * 30) % 200}%)`}} />
              ))}
              <div style={{display: 'flex', justifyContent: 'center', marginTop: 20}}>
                <svg width={110} height={110} viewBox="0 0 50 50" style={{transform: `rotate(${f * 7}deg)`}}>
                  <circle cx="25" cy="25" r="20" fill="none" stroke="rgba(201,184,255,0.18)" strokeWidth="5" />
                  <circle cx="25" cy="25" r="20" fill="none" stroke={C.lilac} strokeWidth="5" strokeDasharray="30 100" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </Card>
        </div>
      </Orbit>
      {s.end && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1360, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${fail}) rotate(-3deg)`, padding: '20px 36px', borderRadius: 46, background: C.red, color: '#fff', fontFamily: F.sans, fontWeight: 800,
            fontSize: 42, boxShadow: '0 24px 60px rgba(255,77,94,0.55)'}}>{clean(s.end)}</div>
        </div>
      )}
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- AGENDA ----------
export const Calendar: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.calendar(d);
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
  const slots = [[0, 0], [1, 1], [3, 0], [2, 2], [4, 1], [0, 3], [3, 2], [1, 3]];
  const names = ['Sofía', 'Martín', 'Lucía', 'Diego', 'Ana', 'Pablo', 'Carla', 'Juan'];
  return (
    <Stage mode={mode} d={d}>
      <Orbit d={d} from={-8} to={8} tilt={10}>
        <div style={{position: 'absolute', left: 80, top: 660}}>
          <Card mode="dia" style={{width: 920, padding: 30}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20}}>
              <div style={{fontSize: 34, fontWeight: 800}}>Turnos · esta semana</div>
              <div style={{padding: '8px 18px', borderRadius: 30, background: C.lav2, color: C.violet, fontWeight: 700, fontSize: 24}}>
                {slots.filter((_, i) => f >= t.slots[i]).length} reservados</div>
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '80px repeat(5, 1fr)', gap: 10}}>
              <div />
              {days.map((x) => <div key={x} style={{textAlign: 'center', fontSize: 24, fontWeight: 700, color: C.muted}}>{x}</div>)}
              {[9, 11, 15, 17].map((h, r) => (
                <React.Fragment key={h}>
                  <div style={{fontSize: 22, color: C.muted, display: 'flex', alignItems: 'center'}}>{h}:00</div>
                  {days.map((_, c) => {
                    const i = slots.findIndex(([cc, rr]) => cc === c && rr === r);
                    const on = i >= 0 ? pop(f, t.slots[i], 16) : 0;
                    return (
                      <div key={c} style={{height: 96, borderRadius: 16, background: '#F6F3FD', position: 'relative', overflow: 'hidden'}}>
                        {i >= 0 && <div style={{position: 'absolute', inset: 4, borderRadius: 13, background: i % 3 === 0 ? C.violet : i % 3 === 1 ? '#8E6BFF' : C.deep,
                          transform: `scale(${on})`, color: '#fff', fontSize: 20, fontWeight: 700, padding: '10px 12px'}}>{names[i]}</div>}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </Card>
        </div>
      </Orbit>
      {s.note && (
        <div style={{position: 'absolute', left: 140, right: 140, top: 1330, transform: `translateY(${(1 - tw(f, t.note, t.note + 22, 0, 1, ease.back)) * 60}px)`, opacity: tw(f, t.note, t.note + 12)}}>
          <Card mode="dia" style={{display: 'flex', alignItems: 'center', gap: 18, padding: '20px 26px', borderRadius: 30}}>
            <Icon name="bell" />
            <div style={{fontSize: 30, fontWeight: 700}}>{clean(s.note)}</div>
            <div style={{marginLeft: 'auto'}}><Check size={34} draw={tw(f, t.note + 10, t.note + 24)} /></div>
          </Card>
        </div>
      )}
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};

// ---------- PANEL / DASHBOARD ----------
export const Dashboard: React.FC<SceneProps> = ({s, d, mode}) => {
  const f = useCurrentFrame();
  const t = T.dashboard(d);
  const k = tw(f, t.kpi, t.kpi + 60, 0, 1, ease.inOut);
  const bars = [0.45, 0.62, 0.5, 0.78, 0.66, 0.9, 0.82];
  const lw = 980, sw = lw * 0.88;
  return (
    <Stage mode={mode} d={d}>
      <Orbit d={d} from={-12} to={8}>
        <div style={{position: 'absolute', left: (1080 - lw) / 2, top: 720}}>
          <Laptop w={lw}>
            <div style={{width: sw, height: sw * 0.625, background: '#F7F5FD', fontFamily: F.sans, color: C.text, display: 'flex'}}>
              <div style={{width: 150, background: C.ink, padding: 20, display: 'flex', flexDirection: 'column', gap: 18}}>
                <svg viewBox="0 0 48 48" width={44} height={44}><g fill="none" strokeWidth="8" strokeLinejoin="round"><path stroke="#C9B8FF" d="M5 31V19l13-13h14L19 19v10" /><path stroke="#fff" d="M43 17v12L30 42H16l13-13V19" /></g></svg>
                {['chart', 'box', 'user', 'doc'].map((n, i) => <div key={n} style={{opacity: i === 0 ? 1 : 0.5}}><Icon name={n} bg={i === 0 ? 'rgba(142,107,255,0.3)' : 'transparent'} color="#fff" box={46} size={24} /></div>)}
              </div>
              <div style={{flex: 1, padding: 22, display: 'flex', flexDirection: 'column', gap: 16}}>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14}}>
                  {[['Ventas hoy', 148, '$ k'], ['Pedidos', 36, ''], ['Stock bajo', 4, '']].map(([l, v, u], i) => (
                    <div key={i} style={{background: '#fff', borderRadius: 16, padding: '14px 16px', boxShadow: '0 4px 14px rgba(56,32,120,0.06)', ...rise(f, 10 + i * 6, 30)}}>
                      <div style={{fontSize: 15, color: C.muted, fontWeight: 600}}>{l}</div>
                      <div style={{fontSize: 34, fontWeight: 800, display: 'flex', alignItems: 'baseline', gap: 4, color: i === 2 ? C.red : C.text}}>
                        <Odometer value={Math.round((v as number) * k)} digits={3} />{u && <span style={{fontSize: 18, color: C.muted}}>{u}</span>}</div>
                    </div>
                  ))}
                </div>
                <div style={{flex: 1, background: '#fff', borderRadius: 16, padding: 18, display: 'flex', alignItems: 'flex-end', gap: 14, boxShadow: '0 4px 14px rgba(56,32,120,0.06)'}}>
                  {bars.map((b, i) => (
                    <div key={i} style={{flex: 1, height: `${b * 100 * tw(f, t.chart + i * 5, t.chart + i * 5 + 30, 0, 1, ease.out)}%`, borderRadius: 8,
                      background: i === bars.length - 2 ? `linear-gradient(180deg, ${C.glow}, ${C.violet})` : C.lav3}} />
                  ))}
                </div>
              </div>
            </div>
          </Laptop>
        </div>
      </Orbit>
      <div style={{position: 'absolute', left: 560, top: 1310, transform: `scale(${pop(f, t.alert, 18)})`, transformOrigin: '0 50%'}}>
        <Card mode="dia" style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 22px', borderRadius: 26}}>
          <Icon name="bolt" box={48} size={26} /><div style={{fontSize: 26, fontWeight: 700}}>Actualizado al instante</div>
        </Card>
      </div>
      <Title text={s.title} mode={mode} />
    </Stage>
  );
};
