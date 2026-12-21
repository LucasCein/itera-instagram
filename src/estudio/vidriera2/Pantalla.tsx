import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../brand';

// Pantalla del teléfono de «Tu vidriera no cierra» (v2): una tienda online de demostración («Vereda»,
// marca ficticia) con fotos reales de producto. Se renderiza como secuencia PNG y Blender la usa como
// textura emisiva de la pantalla. El tiempo t es el mismo que el del Reel final (24 fps).
export const PANTALLA_W = 720;
export const PANTALLA_H = 1560;

const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const C = {
  bg: '#F6F3EE',
  card: '#FFFFFF',
  ink: '#16121C',
  soft: '#8A8392',
  line: '#E7E1D9',
  violet: '#663ADA',
  deep: '#382078',
  ok: '#1F9D63',
};
const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  io: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = E.out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const img = (n: string) => staticFile(`estudio/productos/${n}.jpg`);

export const PRODUCTOS = [
  {id: 'zapatilla', name: 'Zapatilla Urbana', price: '$89.900', pos: '50% 60%'},
  {id: 'campera', name: 'Campera de Jean', price: '$74.500', pos: '50% 45%'},
  {id: 'remera', name: 'Remera Algodón', price: '$21.900', pos: '50% 50%'},
  {id: 'anteojos', name: 'Anteojos Carey', price: '$38.000', pos: '62% 50%'},
  {id: 'bolso', name: 'Tote Bag Crudo', price: '$18.700', pos: '50% 50%'},
  {id: 'gorra', name: 'Gorra Texturada', price: '$24.300', pos: '45% 50%'},
];

// Hora del teléfono: pasa la noche.
export const horaEn = (t: number) => {
  const marks: [number, string][] = [[0, '20:58'], [3, '21:04'], [6.2, '23:18'], [9.55, '01:12'], [10.05, '03:40'], [10.55, '06:55'], [11.2, '08:00']];
  let h = marks[0][1];
  for (const [a, s] of marks) if (t >= a) h = s;
  return h;
};

const StatusBar: React.FC<{t: number; dark?: boolean}> = ({t, dark}) => (
  <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 92, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 56px 0', fontFamily: SANS, fontWeight: 700, fontSize: 30, color: dark ? '#fff' : C.ink, zIndex: 50}}>
    <span style={{fontVariantNumeric: 'tabular-nums'}}>{horaEn(t)}</span>
    <span style={{display: 'flex', gap: 10, alignItems: 'center'}}>
      <svg width="34" height="22" viewBox="0 0 34 22">{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 9} y={16 - i * 5} width={6} height={6 + i * 5} rx={1.5} fill="currentColor" />)}</svg>
      <svg width="50" height="24" viewBox="0 0 50 24"><rect x="1" y="1" width="42" height="22" rx="6" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" /><rect x="4" y="4" width="30" height="16" rx="3.5" fill="currentColor" /><rect x="45" y="8" width="3" height="8" rx="1.5" fill="currentColor" opacity="0.5" /></svg>
    </span>
  </div>
);

const Header: React.FC<{badge: number; bump: number}> = ({badge, bump}) => (
  <div style={{position: 'absolute', top: 92, left: 0, right: 0, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 44px'}}>
    <svg width="40" height="40" viewBox="0 0 40 40"><g stroke={C.ink} strokeWidth="3.5" strokeLinecap="round"><line x1="6" y1="12" x2="34" y2="12" /><line x1="6" y1="22" x2="34" y2="22" /><line x1="6" y1="32" x2="24" y2="32" /></g></svg>
    <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: 10, color: C.ink, marginLeft: 20}}>VEREDA</div>
    <div style={{position: 'relative', transform: `scale(${1 + bump * 0.25})`}}>
      <svg width="44" height="44" viewBox="0 0 44 44"><path d="M8 14h28l-3 22H11z" fill="none" stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" /><path d="M15 14a7 7 0 0 1 14 0" fill="none" stroke={C.ink} strokeWidth="3.5" /></svg>
      {badge > 0 && (
        <div style={{position: 'absolute', top: -6, right: -8, width: 26, height: 26, borderRadius: 13, background: C.violet, color: '#fff', fontFamily: SANS,
          fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{badge}</div>
      )}
    </div>
  </div>
);

const Home: React.FC<{t: number; scroll: number; pressed: number}> = ({t, scroll, pressed}) => (
  <div style={{position: 'absolute', top: 188, left: 0, right: 0, transform: `translateY(${-scroll}px)`}}>
    {/* buscador */}
    <div style={{margin: '8px 44px 0', height: 76, borderRadius: 38, background: C.card, border: `2px solid ${C.line}`, display: 'flex', alignItems: 'center',
      padding: '0 30px', gap: 16, fontFamily: SANS, fontSize: 27, color: C.soft}}>
      <svg width="28" height="28" viewBox="0 0 28 28"><circle cx="12" cy="12" r="9" fill="none" stroke={C.soft} strokeWidth="3" /><line x1="19" y1="19" x2="26" y2="26" stroke={C.soft} strokeWidth="3" strokeLinecap="round" /></svg>
      Buscar remeras, zapatillas…
    </div>
    {/* banner con foto real */}
    <div style={{margin: '28px 44px 0', height: 470, borderRadius: 34, overflow: 'hidden', position: 'relative'}}>
      <Img src={img('buzos')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 38%', transform: `scale(${1.06 + t * 0.004})`}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(18,12,30,0.72), rgba(18,12,30,0) 60%)'}} />
      <div style={{position: 'absolute', left: 36, bottom: 34, color: '#fff', fontFamily: SANS}}>
        <div style={{fontSize: 22, letterSpacing: 4, fontWeight: 600, opacity: 0.85}}>NUEVA COLECCIÓN</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 74, lineHeight: 1, marginTop: 6}}>Otoño en capas</div>
      </div>
      <div style={{position: 'absolute', right: 30, bottom: 36, background: '#fff', color: C.ink, borderRadius: 30, padding: '14px 26px', fontFamily: SANS, fontWeight: 700, fontSize: 22}}>Ver todo</div>
    </div>
    {/* categorías */}
    <div style={{display: 'flex', gap: 14, margin: '28px 0 0 44px', fontFamily: SANS, fontSize: 24, fontWeight: 600, whiteSpace: 'nowrap'}}>
      {['Todo', 'Zapatillas', 'Camperas', 'Remeras', 'Accesorios'].map((c, i) => (
        <div key={c} style={{padding: '14px 26px', borderRadius: 30, background: i === 0 ? C.ink : C.card, color: i === 0 ? '#fff' : C.ink, border: i === 0 ? 'none' : `2px solid ${C.line}`}}>{c}</div>
      ))}
    </div>
    {/* grilla de productos */}
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, margin: '30px 44px 0'}}>
      {PRODUCTOS.map((p, i) => (
        <div key={p.id} style={{background: C.card, borderRadius: 28, overflow: 'hidden', transform: `scale(${i === 0 ? 1 - pressed * 0.04 : 1})`,
          boxShadow: '0 6px 20px rgba(40,20,80,0.06)'}}>
          <div style={{height: 300, overflow: 'hidden', background: '#EEE9E2'}}>
            <Img src={img(p.id)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos}} />
          </div>
          <div style={{padding: '18px 22px 22px', fontFamily: SANS}}>
            <div style={{fontSize: 25, fontWeight: 600, color: C.ink}}>{p.name}</div>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8}}>
              <span style={{fontSize: 27, fontWeight: 800, color: C.ink}}>{p.price}</span>
              <span style={{width: 44, height: 44, borderRadius: 22, background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, color: C.ink}}>+</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const Producto: React.FC<{t: number}> = ({t}) => {
  const p = PRODUCTOS[0];
  const talle = t > 6.95;
  const add = tw(t, 7.15, 7.3, 0, 1) * (1 - tw(t, 7.3, 7.45, 0, 1));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 900, overflow: 'hidden', background: '#EEE9E2'}}>
        <Img src={img(p.id)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 58%', transform: `scale(${1.15 - tw(t, 6.2, 7.6) * 0.1})`}} />
      </div>
      <div style={{position: 'absolute', top: 120, left: 44, width: 72, height: 72, borderRadius: 36, background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width="30" height="30" viewBox="0 0 30 30"><path d="M19 5 9 15l10 10" fill="none" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div style={{position: 'absolute', top: 860, left: 0, right: 0, bottom: 0, background: C.bg, borderRadius: '44px 44px 0 0', padding: '48px 44px', fontFamily: SANS}}>
        <div style={{fontSize: 22, letterSpacing: 3, color: C.soft, fontWeight: 600}}>ZAPATILLAS</div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 10}}>
          <div style={{fontSize: 46, fontWeight: 800, color: C.ink, letterSpacing: -1}}>{p.name}</div>
          <div style={{fontSize: 40, fontWeight: 800, color: C.ink}}>{p.price}</div>
        </div>
        <div style={{fontSize: 25, color: C.soft, marginTop: 12, lineHeight: 1.4}}>Cuero blanco, suela de goma. Envío gratis a todo el país.</div>
        <div style={{fontSize: 22, letterSpacing: 3, color: C.soft, fontWeight: 600, marginTop: 34}}>TALLE</div>
        <div style={{display: 'flex', gap: 14, marginTop: 16}}>
          {['39', '40', '41', '42', '43'].map((s) => {
            const on = talle && s === '41';
            return (
              <div key={s} style={{width: 98, height: 80, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700,
                background: on ? C.ink : C.card, color: on ? '#fff' : C.ink, border: on ? 'none' : `2px solid ${C.line}`,
                transform: `scale(${on ? 1 + 0.08 * (1 - tw(t, 6.95, 7.15)) : 1})`}}>{s}</div>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 44, right: 44, bottom: 64, height: 110, borderRadius: 55, background: C.violet, color: '#fff', fontSize: 32, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - add * 0.05})`, boxShadow: '0 18px 40px rgba(102,58,218,0.35)'}}>
          Agregar al carrito
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Carrito: React.FC<{t: number}> = ({t}) => {
  const y = tw(t, 7.4, 7.85, 1000, 0, E.out);
  const pay = tw(t, 8.15, 8.27, 0, 1) * (1 - tw(t, 8.27, 8.4, 0, 1));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(14,10,24,${0.45 * tw(t, 7.4, 7.8)})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 860, background: C.bg, borderRadius: '48px 48px 0 0', transform: `translateY(${y}px)`,
        padding: '30px 44px', fontFamily: SANS}}>
        <div style={{width: 90, height: 8, borderRadius: 4, background: C.line, margin: '0 auto 30px'}} />
        <div style={{fontSize: 44, fontWeight: 800, color: C.ink}}>Tu carrito</div>
        <div style={{display: 'flex', gap: 24, marginTop: 30, alignItems: 'center', background: C.card, borderRadius: 28, padding: 18}}>
          <div style={{width: 150, height: 150, borderRadius: 20, overflow: 'hidden'}}><Img src={img('zapatilla')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>
          <div style={{flex: 1}}>
            <div style={{fontSize: 29, fontWeight: 700, color: C.ink}}>Zapatilla Urbana</div>
            <div style={{fontSize: 23, color: C.soft, marginTop: 6}}>Talle 41 · Blanco</div>
            <div style={{fontSize: 30, fontWeight: 800, color: C.ink, marginTop: 12}}>$89.900</div>
          </div>
        </div>
        {[['Subtotal', '$89.900'], ['Envío', 'Gratis']].map(([a, b]) => (
          <div key={a} style={{display: 'flex', justifyContent: 'space-between', fontSize: 27, color: C.soft, marginTop: 30}}><span>{a}</span><span>{b}</span></div>
        ))}
        <div style={{height: 2, background: C.line, marginTop: 26}} />
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 36, fontWeight: 800, color: C.ink, marginTop: 24}}><span>Total</span><span>$89.900</span></div>
        <div style={{position: 'absolute', left: 44, right: 44, bottom: 64, height: 110, borderRadius: 55, background: C.ink, color: '#fff', fontSize: 32, fontWeight: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - pay * 0.05})`}}>
          Pagar ahora
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Confirmado: React.FC<{t: number}> = ({t}) => {
  const c = tw(t, 8.5, 9.0, 0, 1, E.io);
  const s = tw(t, 8.45, 8.85, 0.6, 1, E.back);
  return (
    <AbsoluteFill style={{background: C.bg, alignItems: 'center', justifyContent: 'center', fontFamily: SANS, opacity: tw(t, 8.4, 8.55)}}>
      <svg width="260" height="260" viewBox="0 0 260 260" style={{transform: `scale(${s})`}}>
        <circle cx="130" cy="130" r="120" fill={C.violet} opacity={0.12} />
        <circle cx="130" cy="130" r="92" fill={C.violet} />
        <path d="M88 132l28 28 56-58" fill="none" stroke="#fff" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - c} />
      </svg>
      <div style={{fontSize: 52, fontWeight: 800, color: C.ink, marginTop: 40, opacity: tw(t, 8.7, 8.95)}}>¡Compra confirmada!</div>
      <div style={{fontSize: 28, color: C.soft, marginTop: 14, opacity: tw(t, 8.8, 9.05)}}>Pedido #2048 · Llega el miércoles</div>
    </AbsoluteFill>
  );
};

const NOTIS = [
  {at: 9.55, n: 2049, what: 'Campera de Jean', amount: '$74.500'},
  {at: 10.05, n: 2050, what: 'Remera Algodón x2', amount: '$43.800'},
  {at: 10.55, n: 2051, what: 'Anteojos Carey', amount: '$38.000'},
];
const Notis: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', top: 100, left: 24, right: 24, zIndex: 60}}>
    {NOTIS.map((n, i) => {
      if (t < n.at) return null;
      const y = tw(t, n.at, n.at + 0.35, -220, 0, E.out);
      const later = NOTIS.filter((m) => t >= m.at && m.at > n.at).length;
      const fade = tw(t, 11.1, 11.5, 1, 0);
      return (
        <div key={n.n} style={{position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${y + later * 26}px) scale(${1 - later * 0.05})`,
          opacity: fade * (1 - later * 0.25), zIndex: 10 - later, background: 'rgba(250,248,255,0.94)', borderRadius: 34, padding: '24px 26px', display: 'flex', gap: 20,
          alignItems: 'center', boxShadow: '0 20px 50px rgba(20,10,40,0.28)', fontFamily: SANS}}>
          <div style={{width: 74, height: 74, borderRadius: 18, background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 30}}>V</div>
          <div style={{flex: 1}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 22, color: C.soft, fontWeight: 600}}><span>VEREDA · TIENDA DEMO</span><span>ahora</span></div>
            <div style={{fontSize: 28, fontWeight: 800, color: C.ink, marginTop: 4}}>Nuevo pedido #{n.n} · {n.amount}</div>
            <div style={{fontSize: 24, color: C.soft, marginTop: 2}}>{n.what} · pagado</div>
          </div>
        </div>
      );
    })}
  </div>
);

export const Pantalla: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const scroll = tw(t, 3.7, 5.9, 0, 300, E.io) - tw(t, 9.3, 9.6, 0, 300, E.io);
  const pressed = tw(t, 5.95, 6.08) * (1 - tw(t, 6.08, 6.2));
  // transición de tarjeta a producto (la foto se agranda)
  const toProduct = tw(t, 6.12, 6.5, 0, 1, E.io);
  const inProduct = t >= 6.12 && t < 8.45;
  const badge = t > 7.3 && t < 8.45 ? 1 : 0;
  const bump = tw(t, 7.3, 7.45) * (1 - tw(t, 7.45, 7.7));
  const homeVisible = t < 6.6 || t >= 9.3;
  const confirmed = t >= 8.4 && t < 9.4;
  const wake = tw(t, 2.95, 3.25);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{background: C.bg, opacity: wake}}>
        {homeVisible && (
          <AbsoluteFill style={{opacity: t >= 9.3 ? tw(t, 9.3, 9.5) : 1}}>
            <Home t={t} scroll={t < 9.3 ? scroll : 0} pressed={pressed} />
            <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 188, background: C.bg}} />
            <Header badge={t >= 9.3 ? 0 : badge} bump={bump} />
          </AbsoluteFill>
        )}
        {inProduct && (
          <AbsoluteFill style={{clipPath: `inset(${interpolate(toProduct, [0, 1], [584, 0])}px ${interpolate(toProduct, [0, 1], [371, 0])}px ${interpolate(toProduct, [0, 1], [566, 0])}px ${interpolate(toProduct, [0, 1], [44, 0])}px round ${interpolate(toProduct, [0, 1], [28, 0])}px)`}}>
            <Producto t={t} />
            {t > 7.35 && <Carrito t={t} />}
          </AbsoluteFill>
        )}
        {confirmed && <Confirmado t={t} />}
        <Notis t={t} />
        <StatusBar t={t} dark={inProduct && t < 7.4} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
