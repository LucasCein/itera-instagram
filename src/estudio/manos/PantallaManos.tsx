import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../brand';

// Pantalla del teléfono de «Manos ocupadas»: avisos de mensajes que se apilan, la respuesta automática
// que agenda el turno y la agenda que se llena. Peluquería ficticia «Mía Estudio», datos de demostración.
// Se renderiza como secuencia PNG (textura de Blender). t = tiempo del Reel final (24 fps).
export const PM_W = 720;
export const PM_H = 1560;
export const PM_FPS = 24;
export const PM_DUR = 432;

// Momentos clave (segundos) compartidos con scripts/estudio/manos.py y el montaje.
export const T = {chat: 6.2, agenda: 10.6, fin: 13.6};

const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const C = {ink: '#16121C', soft: '#8A8392', line: '#ECE7F6', violet: '#663ADA', deep: '#382078', lav: '#F4F0FC', ok: '#1F9D63'};
const E = {out: Easing.bezier(0.16, 1, 0.3, 1), back: Easing.bezier(0.34, 1.56, 0.64, 1), io: Easing.bezier(0.65, 0, 0.35, 1)};
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = E.out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// Avisos que entran (cada uno con un zumbido del teléfono en el 3D)
export const BUZZ = [0.35, 1.25, 2.05, 2.75, 3.6, 4.35, 5.05, 5.7];
const AVISOS = [
  ['Caro', '¡Hola! ¿Tenés turno para mañana?'],
  ['Lu Medina', '¿Cuánto sale el balayage? 🙏'],
  ['Sofi', '¿Puedo pasar hoy a las 18?'],
  ['+54 9 11 5832-1904', 'Hola, quería un turno para corte'],
  ['Marce', '¿Atienden los sábados?'],
  ['Juli R.', 'Te escribí ayer y no me respondiste 😅'],
  ['Caro', '¿Hola? ¿Tenés algo mañana?'],
  ['Pau', 'Necesito color y corte, ¿cuándo puedo?'],
];

const Status: React.FC<{hora: string; dark?: boolean}> = ({hora, dark}) => (
  <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 92, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 56px 0', fontFamily: SANS, fontWeight: 700, fontSize: 30, color: dark ? '#fff' : C.ink, zIndex: 50}}>
    <span>{hora}</span>
    <span style={{display: 'flex', gap: 10, alignItems: 'center'}}>
      <svg width="34" height="22" viewBox="0 0 34 22">{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 9} y={16 - i * 5} width={6} height={6 + i * 5} rx={1.5} fill="currentColor" />)}</svg>
      <svg width="50" height="24" viewBox="0 0 50 24"><rect x="1" y="1" width="42" height="22" rx="6" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.5" /><rect x="4" y="4" width="26" height="16" rx="3.5" fill="currentColor" /></svg>
    </span>
  </div>
);

const Icono: React.FC<{size?: number}> = ({size = 64}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.26, background: 'linear-gradient(160deg,#8A62F2,#4B2AA6)', display: 'grid', placeItems: 'center', flex: 'none'}}>
    <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24"><path d="M4 5h16v10H9l-5 4z" fill="#fff" /></svg>
  </div>
);

// 1 · Pantalla bloqueada con los avisos apilándose
const Bloqueo: React.FC<{t: number}> = ({t}) => {
  const n = BUZZ.filter((b) => t >= b).length;
  return (
    <AbsoluteFill style={{isolation: 'isolate', background: 'radial-gradient(120% 70% at 30% 10%, #6B4BD8 0%, #2B1A63 55%, #120B2C 100%)'}}>
      <Status hora="10:42" dark />
      <div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', color: '#fff', fontFamily: SANS}}>
        <div style={{fontSize: 30, opacity: 0.8}}>martes 22 de diciembre</div>
        <div style={{fontSize: 168, fontWeight: 600, letterSpacing: -4, lineHeight: 1.05}}>10:42</div>
      </div>
      <div style={{position: 'absolute', top: 470, left: 34, right: 34, display: 'flex', flexDirection: 'column-reverse', gap: 14}}>
        {AVISOS.slice(0, n).map(([quien, txt], i) => {
          const a = BUZZ[i];
          const s = tw(t, a, a + 0.45, 0, 1, E.back);
          return (
            <div key={i} style={{transform: `translateY(${(1 - s) * -60}px) scale(${0.92 + s * 0.08})`, opacity: tw(t, a, a + 0.2),
              background: 'rgba(255,255,255,0.86)', borderRadius: 34, padding: '22px 26px', display: 'flex', gap: 20, alignItems: 'center', fontFamily: SANS}}>
              <Icono />
              <div style={{flex: 1, minWidth: 0}}>
                <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 27, fontWeight: 700, color: C.ink}}>
                  <span>{quien}</span><span style={{fontWeight: 400, color: C.soft, fontSize: 23}}>ahora</span>
                </div>
                <div style={{fontSize: 27, color: '#3b3546', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{txt}</div>
              </div>
            </div>
          );
        }).slice(-5)}
      </div>
      <div style={{position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', color: '#fff', fontFamily: SANS, fontSize: 28, opacity: n > 2 ? 0.9 : 0}}>
        {n} mensajes sin leer
      </div>
    </AbsoluteFill>
  );
};

// 2 · Chat: la respuesta automática agenda el turno
const Burbuja: React.FC<{t: number; a: number; yo?: boolean; children: React.ReactNode; auto?: boolean}> = ({t, a, yo, children, auto}) => {
  if (t < a) return null;
  const s = tw(t, a, a + 0.4, 0, 1, E.back);
  return (
    <div style={{alignSelf: yo ? 'flex-end' : 'flex-start', maxWidth: '80%', transform: `scale(${0.85 + s * 0.15})`, transformOrigin: yo ? 'right bottom' : 'left bottom', opacity: s}}>
      {auto && <div style={{fontSize: 21, fontWeight: 700, color: C.violet, margin: '0 0 6px 8px', letterSpacing: 0.3}}>⚡ Respuesta automática · Ítera</div>}
      <div style={{background: yo ? C.violet : '#fff', color: yo ? '#fff' : C.ink, borderRadius: 30, padding: '20px 26px', fontSize: 30, lineHeight: 1.3,
        borderBottomRightRadius: yo ? 8 : 30, borderBottomLeftRadius: yo ? 30 : 8, boxShadow: '0 4px 14px rgba(40,20,90,0.08)'}}>{children}</div>
    </div>
  );
};
const Escribiendo: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => (t < a || t >= b ? null : (
  <div style={{alignSelf: 'flex-end', background: C.violet, borderRadius: 30, padding: '22px 28px', display: 'flex', gap: 10}}>
    {[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#fff', opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 6 - i))}} />)}
  </div>
));

const Chat: React.FC<{t: number}> = ({t}) => {
  const c = T.chat;
  return (
    <AbsoluteFill style={{isolation: 'isolate', background: '#EFEAF8', fontFamily: SANS}}>
      <Status hora="10:43" />
      <div style={{position: 'absolute', top: 92, left: 0, right: 0, height: 120, background: '#fff', display: 'flex', alignItems: 'center', gap: 20, padding: '0 34px', borderBottom: `1px solid ${C.line}`}}>
        <div style={{width: 74, height: 74, borderRadius: 37, background: 'linear-gradient(135deg,#F3C9B8,#C98E7A)', display: 'grid', placeItems: 'center', fontSize: 32, fontWeight: 700, color: '#fff'}}>C</div>
        <div><div style={{fontSize: 32, fontWeight: 700, color: C.ink}}>Caro</div><div style={{fontSize: 23, color: C.ok}}>en línea</div></div>
      </div>
      <div style={{position: 'absolute', top: 240, left: 30, right: 30, bottom: 60, display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'flex-end'}}>
        <Burbuja t={t} a={c - 1}>¡Hola! ¿Tenés turno para mañana?</Burbuja>
        <Escribiendo t={t} a={c + 0.3} b={c + 1.0} />
        <Burbuja t={t} a={c + 1.0} yo auto>¡Hola Caro! Mañana tengo <b>10:30</b> o <b>16:00</b> ✂️ ¿Cuál te queda mejor?</Burbuja>
        <Burbuja t={t} a={c + 2.0}>¡16 perfecto!</Burbuja>
        <Escribiendo t={t} a={c + 2.4} b={c + 2.9} />
        <Burbuja t={t} a={c + 2.9} yo auto>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700}}><span style={{width: 34, height: 34, borderRadius: 17, background: '#fff', color: C.violet, display: 'grid', placeItems: 'center', fontSize: 22}}>✓</span>Turno confirmado</div>
          <div style={{fontSize: 27, opacity: 0.9, marginTop: 6}}>Miércoles 23 · 16:00 · Corte y brushing<br />Te recuerdo el día anterior 💜</div>
        </Burbuja>
      </div>
    </AbsoluteFill>
  );
};

// 3 · Agenda que se llena
const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const SLOTS = [[0, 0, 2], [1, 1, 1], [2, 4, 2], [0, 3, 1], [3, 0, 2], [4, 2, 1], [5, 0, 2], [1, 3, 2], [2, 0, 1], [3, 4, 1], [4, 4, 2], [5, 3, 2],
  [0, 5, 2], [2, 2, 1], [1, 6, 1], [3, 6, 2], [4, 6, 1], [5, 6, 1]];
const NOMBRES = ['Caro', 'Lu', 'Sofi', 'Marce', 'Juli', 'Pau', 'Ana', 'Vicky', 'Flor', 'Meli', 'Agus', 'Ceci', 'Bel', 'Romi', 'Majo', 'Lara', 'Nati', 'Eli'];
const Agenda: React.FC<{t: number}> = ({t}) => {
  const a = T.agenda;
  const n = Math.floor(tw(t, a + 0.3, a + 2.6, 0, SLOTS.length, E.io));
  const rowH = 128;
  return (
    <AbsoluteFill style={{isolation: 'isolate', background: '#fff', fontFamily: SANS}}>
      <Status hora="18:30" />
      <div style={{position: 'absolute', top: 110, left: 40, right: 40}}>
        <div style={{fontSize: 24, color: C.soft, letterSpacing: 1}}>MÍA ESTUDIO · AGENDA</div>
        <div style={{fontSize: 56, fontWeight: 700, color: C.ink, lineHeight: 1.1}}>Semana <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, color: C.violet}}>completa</span></div>
        <div style={{marginTop: 14, display: 'inline-flex', gap: 10, alignItems: 'center', background: C.lav, color: C.deep, borderRadius: 99, padding: '10px 20px', fontSize: 25, fontWeight: 700}}>
          ✓ {n} turnos confirmados por WhatsApp
        </div>
      </div>
      <div style={{position: 'absolute', top: 380, left: 30, right: 30, display: 'grid', gridTemplateColumns: '70px repeat(6, 1fr)', columnGap: 8}}>
        <div />
        {DIAS.map((d) => <div key={d} style={{textAlign: 'center', fontSize: 23, fontWeight: 700, color: C.soft}}>{d}</div>)}
      </div>
      <div style={{position: 'absolute', top: 430, left: 30, right: 30, height: rowH * 8}}>
        {Array.from({length: 8}, (_, r) => (
          <div key={r} style={{position: 'absolute', top: r * rowH, left: 0, right: 0, borderTop: `1px solid ${C.line}`, fontSize: 21, color: C.soft, paddingTop: 4}}>{`${9 + r * 1.5 | 0}:${r % 2 ? '30' : '00'}`}</div>
        ))}
        {SLOTS.slice(0, n).map(([d, r, h], i) => {
          const s = tw(t, a + 0.3 + (i * 2.3) / SLOTS.length, a + 0.3 + (i * 2.3) / SLOTS.length + 0.35, 0, 1, E.back);
          const colW = (660 - 70 - 8 * 5) / 6;
          return (
            <div key={i} style={{position: 'absolute', left: 70 + d * (colW + 8), top: r * rowH + 6, width: colW, height: h * rowH - 12, borderRadius: 16,
              background: i % 3 === 0 ? C.violet : i % 3 === 1 ? '#8E6BFF' : '#C9B8FF', color: i % 3 === 2 ? C.deep : '#fff', padding: '10px 10px',
              fontSize: 21, fontWeight: 700, transform: `scale(${s})`, transformOrigin: 'top left'}}>{NOMBRES[i]}</div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const PantallaManos: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const chat = tw(t, T.chat - 0.25, T.chat + 0.1, 0, 1, E.io);
  const ag = tw(t, T.agenda - 0.2, T.agenda + 0.15, 0, 1, E.io);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Bloqueo t={t} />
      {chat > 0 && <AbsoluteFill style={{transform: `translateY(${(1 - chat) * 100}%)`}}><Chat t={t} /></AbsoluteFill>}
      {ag > 0 && <AbsoluteFill style={{opacity: ag, transform: `scale(${1.06 - ag * 0.06})`}}><Agenda t={t} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
