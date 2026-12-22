import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';

// «Mirás. Entendés. Decidís.» — publicidad editorial y tipografía cinética (referencias: Studio Dumbar, BUCK).
// Los números son los protagonistas: preguntas sin respuesta, planillas que se multiplican y un tablero que
// se arma con esos mismos números. Todo es tipografía y gráfica en código (sin imágenes). Datos de demostración.
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});

export const DEC_FPS = 60;
export const DEC_DUR = 60 * 20;

// Tiempos (s). Se ajustan a la locución (public/locucion/decidis).
export const TL = {
  q1: 0.1, q2: 1.6, q3: 3.62, // d1: tres preguntas
  hojas: 5.0, tarde: 8.0, // d2
  itera: 9.25, tablero: 10.2, vivo: 13.2, // d3
  miras: 14.65, entendes: 15.6, decidis: 16.62, // d4
  fin: 17.6,
};
const VOZ: [string, number][] = [['d1', 0.1], ['d2', 5.1], ['d3', 9.3], ['d4', 14.7]];

const SANS = '"DM Sans", Arial, sans-serif';
const SERIF = '"Instrument Serif", Georgia, serif';
const MONO = '"IBM Plex Mono", monospace';
const C = {paper: '#EFEBE3', paper2: '#E5DFD3', ink: '#140E26', violet: '#663ADA', deep: '#382078', lilac: '#C9B8FF', alert: '#FF5A36', ok: '#1F9D63', line: '#D8D0C2'};
const E = {out: Easing.bezier(0.16, 1, 0.3, 1), in: Easing.bezier(0.7, 0, 0.84, 0), io: Easing.bezier(0.65, 0, 0.35, 1), back: Easing.bezier(0.34, 1.5, 0.64, 1), snap: Easing.bezier(0.85, 0, 0.15, 1)};
const tw = (t: number, a: number, b: number, from = 0, to = 1, e = E.out) =>
  interpolate(t, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const GRANO = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="256" height="256" filter="url(#n)"/></svg>')}`;

// Palabra que entra golpeando: sube desde una máscara con un leve sobre-escalado y peso que se asienta.
const Golpe: React.FC<{t: number; a: number; b?: number; children: string; size: number; color?: string; serif?: boolean; w0?: number; w1?: number}> = ({
  t, a, b = 99, children, size, color = C.ink, serif, w0 = 900, w1 = 700,
}) => {
  const k = tw(t, a, a + 0.45, 0, 1, E.out);
  const out = tw(t, b, b + 0.3, 0, 1, E.in);
  return (
    <span style={{display: 'inline-block', overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em', verticalAlign: 'bottom', marginRight: size * 0.2}}>
      <span style={{display: 'inline-block', fontFamily: serif ? SERIF : SANS, fontStyle: serif ? 'italic' : 'normal', fontSize: size, color, lineHeight: 0.98,
        letterSpacing: serif ? -1 : -size * 0.045, fontWeight: serif ? 400 : Math.round(w0 + (w1 - w0) * k),
        transform: `translateY(${(1 - k) * 110 - out * 115}%) scale(${1 + (1 - k) * 0.12})`, transformOrigin: 'left bottom'}}>{children}</span>
    </span>
  );
};

// Columna de odómetro: gira sin parar o se asienta en un dígito.
const Digito: React.FC<{t: number; speed: number; settle?: number; to?: number; size: number; seed: number; color?: string}> = ({t, speed, settle, to = 0, size, seed, color = C.ink}) => {
  const spin = t * speed + random(seed) * 10;
  let pos = Math.floor(spin) % 10;
  let blur = 0;
  if (settle !== undefined && t > settle) {
    const k = tw(t, settle, settle + 0.5, 0, 1, E.back);
    pos = to + (1 - k) * 10;
    blur *= 1 - k;
  }
  return (
    <span style={{display: 'inline-block', height: size * 1.0, overflow: 'hidden', verticalAlign: 'bottom'}}>
      <span style={{display: 'flex', flexDirection: 'column', transform: `translateY(${-pos * size}px)`, filter: `blur(${blur * 0.6}px)`}}>
        {Array.from({length: 21}, (_, i) => <span key={i} style={{height: size, lineHeight: `${size}px`, fontSize: size, fontWeight: 800, color, fontFamily: SANS, fontVariantNumeric: 'tabular-nums'}}>{i % 10}</span>)}
      </span>
    </span>
  );
};

// Fila de cifras que giran (respuesta que no llega)
const Cifra: React.FC<{t: number; a: number; patron: string; size: number; color?: string; settleAt?: number; valor?: string}> = ({t, a, patron, size, color = C.ink, settleAt, valor}) => {
  const k = tw(t, a, a + 0.4);
  let d = 0;
  const nd = patron.split('').filter((c) => c === '#').length;
  if (valor && settleAt !== undefined && t > settleAt + nd * 0.05 + 0.55) {
    let j = 0;
    const digs = valor.replace(/\D/g, '');
    const txt = patron.split('').map((c) => (c === '#' ? digs[j++] ?? '0' : c)).join('');
    return <div style={{fontFamily: SANS, fontWeight: 800, fontSize: size, color, lineHeight: `${size}px`, height: size, letterSpacing: -size * 0.03}}>{txt}</div>;
  }
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', opacity: k, transform: `translateY(${(1 - k) * 40}px)`, fontFamily: SANS, fontWeight: 800, fontSize: size, color, fontVariantNumeric: 'tabular-nums', height: size, lineHeight: `${size}px`}}>
      {patron.split('').map((ch, i) => {
        if (ch !== '#') return <span key={i} style={{lineHeight: `${size}px`, margin: ch === '$' ? `0 ${size * 0.06}px 0 0` : `0 -${size * 0.04}px`}}>{ch}</span>;
        d++;
        const to = valor ? Number(valor.replace(/\D/g, '')[d - 1] ?? 0) : 0;
        return <Digito key={i} t={t} speed={14 + random(`v${i}`) * 10} settle={settleAt === undefined ? undefined : settleAt + d * 0.05} to={to} size={size} seed={i * 7 + a} color={color} />;
      })}
    </div>
  );
};

// Planilla (hoja de cálculo) con celdas que parpadean
const Planilla: React.FC<{t: number; seed: number; titulo: string; w: number; filas?: number}> = ({t, seed, titulo, w, filas = 11}) => {
  const cols = 4;
  return (
    <div style={{width: w, background: '#fff', borderRadius: 6, boxShadow: '0 30px 60px rgba(20,14,38,0.22)', fontFamily: MONO, overflow: 'hidden', border: `1px solid ${C.line}`}}>
      <div style={{background: '#E9F3EC', padding: '10px 16px', fontSize: 22, color: '#245C3A', borderBottom: `1px solid ${C.line}`}}>{titulo}</div>
      {Array.from({length: filas}, (_, r) => (
        <div key={r} style={{display: 'grid', gridTemplateColumns: `60px repeat(${cols}, 1fr)`, borderBottom: `1px solid #EEE9E0`}}>
          <div style={{fontSize: 18, color: '#9A938A', padding: '8px 10px', background: '#F7F5F0'}}>{r + 1}</div>
          {Array.from({length: cols}, (_, c) => {
            const v = Math.floor(random(`${seed}-${r}-${c}`) * 98000) + 1000;
            const flick = random(`${seed}-${r}-${c}-${Math.floor(t * 12)}`) > 0.93;
            return <div key={c} style={{fontSize: 20, padding: '8px 10px', color: flick ? C.alert : '#3B3546', borderLeft: '1px solid #EEE9E0', background: flick ? '#FFF1EC' : 'transparent', textAlign: 'right'}}>{c === 0 ? `#${(r + seed * 13) % 900 + 100}` : v.toLocaleString('es-AR')}</div>;
          })}
        </div>
      ))}
    </div>
  );
};

// Tarjeta del tablero
const Tile: React.FC<{t: number; a: number; x: number; y: number; w: number; h: number; bg: string; children: React.ReactNode}> = ({t, a, x, y, w, h, bg, children}) => {
  const k = tw(t, a, a + 0.55, 0, 1, E.snap);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 34, background: bg, overflow: 'hidden', padding: 34, boxSizing: 'border-box',
      clipPath: `inset(${(1 - k) * 50}% ${(1 - k) * 50}% ${(1 - k) * 50}% ${(1 - k) * 50}% round 34px)`}}>{children}</div>
  );
};

const Linea: React.FC<{t: number; a: number; w: number; h: number; color: string}> = ({t, a, w, h, color}) => {
  const pts = Array.from({length: 30}, (_, i) => {
    const y = 0.55 - i * 0.012 + Math.sin(i * 0.9) * 0.08 + random(`l${i}`) * 0.1 - (t > TL.vivo ? Math.min(0.15, (t - TL.vivo) * 0.05) * (i === 29 ? 1 : 0) : 0);
    return [(i / 29) * w, y * h];
  });
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const k = tw(t, a, a + 1.2, 0, 1, E.io);
  return (
    <svg width={w} height={h} style={{overflow: 'visible'}}>
      <path d={`${d} L${w} ${h} L0 ${h}Z`} fill={color} opacity={0.12 * k} />
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
      {k > 0.98 && <circle cx={pts[29][0]} cy={pts[29][1]} r={12 + 6 * Math.abs(Math.sin(t * 5))} fill={color} />}
    </svg>
  );
};

const LA = 'M5 31V19l13-13h14L19 19v10';
const LB = 'M43 17v12L30 42H16l13-13V19';

export const Decidis: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const L = 84;
  // cortina de color que barre entre bloques (editorial)
  const barrido = (a: number, color: string, dir = 1) => {
    const k = tw(t, a - 0.22, a + 0.22, 0, 1, E.snap);
    if (k <= 0 || k >= 1) return null;
    const p = k < 0.5 ? k * 2 : (k - 0.5) * 2;
    return <AbsoluteFill style={{background: color, zIndex: 40, clipPath: k < 0.5 ? (dir > 0 ? `inset(0 ${100 - p * 100}% 0 0)` : `inset(${100 - p * 100}% 0 0 0)`) : (dir > 0 ? `inset(0 0 0 ${p * 100}%)` : `inset(0 0 ${p * 100}% 0)`)}} />;
  };
  const vivo = t > TL.vivo;
  const tick = (base: number, rate: number) => Math.round(base + (vivo ? Math.floor((t - TL.vivo) * rate) * 1700 : 0));
  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      {/* ---------- A · tres preguntas sin respuesta ---------- */}
      {t < TL.hojas && (
        <AbsoluteFill>
          {t < TL.q2 && (
            <AbsoluteFill style={{background: C.paper}}>
              <div style={{position: 'absolute', left: L, top: 340, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: C.deep}}>PREGUNTA 01</div>
              <div style={{position: 'absolute', left: L, right: L, top: 420}}>
                <div><Golpe t={t} a={TL.q1} size={150}>¿Cuánto</Golpe></div>
                <div><Golpe t={t} a={TL.q1 + 0.12} size={150}>vendiste</Golpe></div>
                <div><Golpe t={t} a={TL.q1 + 0.24} size={190} serif color={C.violet}>ayer?</Golpe></div>
              </div>
              <div style={{position: 'absolute', left: L, top: 1120}}><Cifra t={t} a={TL.q1 + 0.4} patron="$#.###.###" size={170} /></div>
            </AbsoluteFill>
          )}
          {t >= TL.q2 && t < TL.q3 && (
            <AbsoluteFill style={{background: C.ink}}>
              <div style={{position: 'absolute', left: L, top: 340, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: C.lilac}}>PREGUNTA 02</div>
              <div style={{position: 'absolute', left: L, right: L, top: 420}}>
                <div><Golpe t={t} a={TL.q2} size={140} color="#fff">¿Qué</Golpe> <Golpe t={t} a={TL.q2 + 0.1} size={140} color="#fff">producto</Golpe></div>
                <div><Golpe t={t} a={TL.q2 + 0.2} size={140} color="#fff">se</Golpe> <Golpe t={t} a={TL.q2 + 0.28} size={140} color="#fff">está</Golpe> <Golpe t={t} a={TL.q2 + 0.36} size={140} color="#fff">por</Golpe></div>
                <div><Golpe t={t} a={TL.q2 + 0.44} size={190} serif color={C.alert}>agotar?</Golpe></div>
              </div>
              {['Remera algodón · M', 'Jean recto · 42', 'Buzo frisa · L'].map((p, i) => {
                const k = tw(t, TL.q2 + 0.5 + i * 0.15, TL.q2 + 0.9 + i * 0.15);
                const nivel = 1 - tw(t, TL.q2 + 0.6, TL.q3, 0, 0.9 - i * 0.2, E.io);
                return (
                  <div key={p} style={{position: 'absolute', left: L, right: L, top: 1140 + i * 120, opacity: k, transform: `translateX(${(1 - k) * -60}px)`}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 30, color: '#fff'}}><span>{p}</span><span style={{color: nivel < 0.3 ? C.alert : C.lilac}}>{Math.round(nivel * 40)} u.</span></div>
                    <div style={{height: 14, background: 'rgba(255,255,255,0.12)', borderRadius: 7, marginTop: 12}}><div style={{height: 14, borderRadius: 7, width: `${nivel * 100}%`, background: nivel < 0.3 ? C.alert : C.lilac}} /></div>
                  </div>
                );
              })}
            </AbsoluteFill>
          )}
          {t >= TL.q3 && (
            <AbsoluteFill style={{background: C.violet}}>
              <div style={{position: 'absolute', left: L, top: 340, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: '#fff'}}>PREGUNTA 03</div>
              <div style={{position: 'absolute', left: L, right: L, top: 420}}>
                <div><Golpe t={t} a={TL.q3} size={150} color="#fff">¿Quién</Golpe> <Golpe t={t} a={TL.q3 + 0.1} size={150} color="#fff">te</Golpe></div>
                <div><Golpe t={t} a={TL.q3 + 0.2} size={150} color="#fff">debe</Golpe></div>
                <div><Golpe t={t} a={TL.q3 + 0.3} size={200} serif color={C.lilac}>plata?</Golpe></div>
              </div>
              {['Distribuidora Sur', 'Martina G.', 'Almacén Don Raúl', 'Estudio Ríos'].map((n, i) => (
                <div key={n} style={{position: 'absolute', left: L, right: L, top: 1140 + i * 96, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
                  borderBottom: '2px solid rgba(255,255,255,0.25)', paddingBottom: 14, fontFamily: SANS, fontSize: 38, color: '#fff', opacity: tw(t, TL.q3 + 0.5 + i * 0.1, TL.q3 + 0.8 + i * 0.1)}}>
                  <span>{n}</span><Cifra t={t} a={TL.q3 + 0.5 + i * 0.1} patron="$###.###" size={46} color="#fff" />
                </div>
              ))}
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      )}
      {barrido(TL.q2, C.violet)}
      {barrido(TL.q3, C.ink)}
      {barrido(TL.hojas, C.paper2, -1)}

      {/* ---------- B · tres planillas: ya es tarde ---------- */}
      {t >= TL.hojas && t < TL.tablero + 0.3 && (
        <AbsoluteFill style={{background: C.paper2}}>
          <div style={{position: 'absolute', left: L, top: 250, fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: C.deep, opacity: 1 - tw(t, TL.itera - 0.3, TL.itera)}}>
            {`${Math.min(3, 1 + Math.floor((t - TL.hojas) / 0.6))} PLANILLAS ABIERTAS`}
          </div>
          {[0, 1, 2].map((i) => {
            const a = TL.hojas + 0.1 + i * 0.55;
            const k = tw(t, a, a + 0.6, 0, 1, E.back);
            // al llegar Ítera, las planillas se van hacia abajo, una tras otra
            const cae = tw(t, TL.itera + i * 0.08, TL.itera + 0.7 + i * 0.08, 0, 1, E.in);
            const x = [70, 150, 230][i];
            const y = [520, 680, 840][i];
            const rot = [-4, 3, -2][i];
            return (
              <div key={i} style={{position: 'absolute', left: x, top: y + (1 - k) * 1300 + cae * 1500, transform: `rotate(${rot + cae * (i - 1) * 25}deg)`, opacity: k}}>
                <Planilla t={t} seed={i + 1} titulo={['ventas_dic_FINAL.xlsx', 'stock (copia) (2).xlsx', 'cobros-clientes.xlsx'][i]} w={780} />
              </div>
            );
          })}
          {t > TL.tarde - 0.1 && t < TL.itera + 0.4 && (
            <AbsoluteFill style={{background: `rgba(20,14,38,${0.55 * tw(t, TL.tarde - 0.1, TL.tarde + 0.3)})`}}>
              <div style={{position: 'absolute', left: L, right: L, top: 780, textAlign: 'center'}}>
                <Golpe t={t} a={TL.tarde} b={TL.itera - 0.2} size={250} serif color="#fff">ya es tarde.</Golpe>
              </div>
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      )}

      {/* ---------- C · los números se ordenan solos ---------- */}
      {t >= TL.itera && t < TL.miras + 0.3 && (
        <AbsoluteFill style={{background: C.paper, opacity: tw(t, TL.itera, TL.itera + 0.25), transform: `scale(${1 + tw(t, TL.tablero, TL.miras, 0, 0.035, E.io)})`}}>
          {/* en vivo: entran ventas nuevas */}
          {[['Venta online · Remera algodón', '+$21.900'], ['Pago recibido · Estudio Ríos', '+$48.000'], ['Venta en local · Jean recto', '+$54.300']].map(([txt, m], i) => {
            const a0 = TL.vivo + 0.15 + i * 0.45;
            const k = tw(t, a0, a0 + 0.45, 0, 1, E.back);
            return t > a0 && (
              <div key={txt} style={{position: 'absolute', left: L, right: L, top: 1510 + i * 0 - i * 0, transform: `translateY(${(1 - k) * 60 + i * 0}px)`, opacity: tw(t, a0, a0 + 0.2) * (i === 2 || t < a0 + 0.45 + 0.45 ? 1 : 0),
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fff', borderRadius: 26, padding: '22px 30px', boxShadow: '0 14px 30px rgba(20,14,38,0.10)', fontFamily: SANS, fontSize: 30, color: C.ink, zIndex: 3 + i}}>
                <span style={{display: 'flex', alignItems: 'center', gap: 14}}><span style={{width: 14, height: 14, borderRadius: 7, background: C.ok}} />{txt}</span>
                <b style={{color: C.ok}}>{m}</b>
              </div>
            );
          })}
          <div style={{position: 'absolute', left: L, right: L, top: 230}}>
            <div style={{fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: C.deep, display: 'flex', alignItems: 'center', gap: 14}}>
              <span style={{width: 18, height: 18, borderRadius: 9, background: vivo ? C.ok : C.line, boxShadow: vivo ? `0 0 0 ${8 * Math.abs(Math.sin(t * 4))}px rgba(31,157,99,0.25)` : 'none'}} />
              {vivo ? 'EN TIEMPO REAL' : 'ÍTERA · TABLERO'}
            </div>
            <div style={{marginTop: 18}}><Golpe t={t} a={TL.itera + 0.1} size={112}>Tus números,</Golpe></div>
            <div><Golpe t={t} a={TL.itera + 0.35} size={150} serif color={C.violet}>en orden.</Golpe></div>
          </div>
          <Tile t={t} a={TL.tablero} x={L} y={720} w={912} h={360} bg={C.ink}>
            <div style={{fontFamily: MONO, fontSize: 24, letterSpacing: 2, color: C.lilac}}>VENTAS DE AYER</div>
            <div style={{marginTop: 10}}><Cifra t={t} a={TL.tablero + 0.1} patron="$#.###.###" size={128} color="#fff" settleAt={TL.tablero + 0.5} valor={String(tick(1284300, 2))} /></div>
            <div style={{position: 'absolute', right: 40, bottom: 40}}><Linea t={t} a={TL.tablero + 0.5} w={380} h={100} color={C.lilac} /></div>
            <div style={{position: 'absolute', left: 34, bottom: 34, fontFamily: SANS, fontWeight: 700, fontSize: 25, color: '#5FD39B', background: 'rgba(31,157,99,0.18)', padding: '6px 16px', borderRadius: 30, opacity: tw(t, TL.tablero + 1.1, TL.tablero + 1.4)}}>▲ 12 % vs. semana pasada</div>
          </Tile>
          <Tile t={t} a={TL.tablero + 0.35} x={L} y={1104} w={444} h={380} bg="#fff">
            <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 2, color: C.alert}}>POR AGOTARSE</div>
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 120, color: C.ink, letterSpacing: -6, lineHeight: 1.05}}>3</div>
            {['Remera algodón M · 4 u.', 'Jean recto 42 · 6 u.', 'Buzo frisa L · 7 u.'].map((p, i) => (
              <div key={p} style={{fontFamily: SANS, fontSize: 25, color: '#4A4356', marginTop: 6, opacity: tw(t, TL.tablero + 0.7 + i * 0.12, TL.tablero + 1 + i * 0.12)}}>{p}</div>
            ))}
          </Tile>
          <Tile t={t} a={TL.tablero + 0.55} x={L + 468} y={1104} w={444} h={380} bg={C.violet}>
            <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 2, color: '#fff'}}>POR COBRAR</div>
            <div style={{marginTop: 8}}><Cifra t={t} a={TL.tablero + 0.6} patron="$###.###" size={86} color="#fff" settleAt={TL.tablero + 0.9} valor="312000" /></div>
            <div style={{fontFamily: SANS, fontSize: 26, color: '#E9E1FF', marginTop: 10}}>5 clientes · 2 vencidos</div>
            <div style={{display: 'flex', gap: 8, marginTop: 22}}>{[0.9, 0.6, 0.45, 0.3, 0.2].map((v, i) => <div key={i} style={{flex: 1, height: 70 * v * tw(t, TL.tablero + 0.9 + i * 0.07, TL.tablero + 1.3 + i * 0.07, 0, 1, E.back), alignSelf: 'flex-end', background: i < 2 ? C.alert : '#fff', borderRadius: 6}} />)}</div>
          </Tile>
        </AbsoluteFill>
      )}
      {barrido(TL.miras, C.ink)}

      {/* ---------- D · Mirás. Entendés. Decidís. ---------- */}
      {t >= TL.miras && t < TL.fin + 0.4 && (
        <AbsoluteFill style={{background: t < TL.entendes ? C.ink : t < TL.decidis ? C.violet : C.paper}}>
          <div style={{position: 'absolute', left: L, right: L, top: 700}}>
            {t < TL.entendes && <Golpe t={t} a={TL.miras + 0.05} size={230} color="#fff">Mirás.</Golpe>}
            {t >= TL.entendes && t < TL.decidis && <Golpe t={t} a={TL.entendes} size={196} color="#fff">Entendés.</Golpe>}
            {t >= TL.decidis && <Golpe t={t} a={TL.decidis} size={250} serif color={C.violet}>Decidís.</Golpe>}
          </div>
          {/* micro-ilustración de cada verbo */}
          {t < TL.entendes && (
            <svg width="300" height="160" viewBox="0 0 300 160" style={{position: 'absolute', left: L, top: 1060}}>
              <path d="M10 80 Q150 -20 290 80 Q150 180 10 80Z" fill="none" stroke={C.lilac} strokeWidth="8" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, TL.miras, TL.miras + 0.5, 0, 1, E.io)} />
              <circle cx={150 + Math.sin(t * 6) * 20} cy="80" r={34 * tw(t, TL.miras + 0.3, TL.miras + 0.6, 0, 1, E.back)} fill={C.lilac} />
            </svg>
          )}
          {t >= TL.entendes && t < TL.decidis && (
            <div style={{position: 'absolute', left: L, top: 1060}}><Linea t={t} a={TL.entendes} w={640} h={200} color="#fff" /></div>
          )}
          {t >= TL.decidis && (
            <div style={{position: 'absolute', left: L, top: 1060, padding: '30px 50px', borderRadius: 60, fontFamily: SANS, fontWeight: 700, fontSize: 44,
              background: t > TL.decidis + 0.55 ? C.ok : C.ink, color: '#fff', transform: `scale(${t > TL.decidis + 0.45 && t < TL.decidis + 0.6 ? 0.94 : tw(t, TL.decidis + 0.1, TL.decidis + 0.4, 0.8, 1, E.back)})`,
              opacity: tw(t, TL.decidis + 0.1, TL.decidis + 0.3)}}>{t > TL.decidis + 0.55 ? '✓ Pedido de reposición enviado' : 'Reponer stock'}</div>
          )}
        </AbsoluteFill>
      )}
      {barrido(TL.entendes, C.violet)}
      {barrido(TL.decidis, C.paper)}
      {barrido(TL.fin, C.violet, -1)}

      {/* ---------- cierre ---------- */}
      {t >= TL.fin && (
        <AbsoluteFill style={{background: C.paper}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <svg viewBox="0 0 48 48" width={170} height={170} style={{overflow: 'visible'}}>
              <g fill="none" strokeWidth={8} strokeLinejoin="round">
                <path d={LA} stroke={C.violet} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, TL.fin + 0.15, TL.fin + 0.75, 0, 1, E.io)} />
                <path d={LB} stroke={C.deep} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, TL.fin + 0.3, TL.fin + 0.9, 0, 1, E.io)} />
              </g>
            </svg>
            <div style={{marginTop: 30}}><Golpe t={t} a={TL.fin + 0.4} size={150}>Ítera</Golpe></div>
            <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 42, color: C.ink, marginTop: 24, opacity: tw(t, TL.fin + 0.8, TL.fin + 1.1)}}>Tableros e informes automáticos</div>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: C.violet, marginTop: 6, opacity: tw(t, TL.fin + 1.0, TL.fin + 1.3)}}>para decidir con datos.</div>
            <div style={{marginTop: 60, padding: '24px 48px', borderRadius: 60, background: C.violet, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 38,
              boxShadow: '0 18px 40px rgba(102,58,218,0.3)', opacity: tw(t, TL.fin + 1.3, TL.fin + 1.6), transform: `scale(${tw(t, TL.fin + 1.3, TL.fin + 1.8, 0.85, 1, E.back)})`}}>
              Escribinos por DM · @iteraconsultora
            </div>
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'multiply', backgroundImage: `url("${GRANO}")`, backgroundSize: '256px 256px', backgroundPosition: `${(f * 37) % 256}px ${(f * 91) % 256}px`, zIndex: 60}} />
      {withAudio && <Audio src={staticFile('estudio/decidis/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/decidis/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
