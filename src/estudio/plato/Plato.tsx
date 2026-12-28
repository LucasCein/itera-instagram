// «El plato que se enfría» (11/1). Los cuadros son de Blender (scripts/estudio/plato.py).
// Acá: la hora, el vapor, la pantalla del celular (pegada con las esquinas de Blender) y el cierre.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {E, ISO_A, ISO_B, SANS, SERIF, Secuencia, Vineta, tw} from '../lib';
import {matrizEsquinas} from '../lib/esquinas';
import ESQ from './esquinas.json';
import Q from './tiempos.json';

export const PLATO_DUR = Math.round(Q.dur * 24);
const CREMA = '#FFF6E6', VERDE = '#1F6B52', UW = 670, UH = 1450;

/** La hora, en números grandes; en los cortes rápidos cambia de golpe. */
const HORAS: [number, number, string, string?][] = [
  [-1, Q.timbre1, '14:10', '¿A qué hora lo come?'], [Q.saca1, Q.timbre2, '14:31', 'Ahora sí.'], [Q.saca2, Q.timbre3, '15:08', 'Ahora… sí.'],
  [Q.m1, Q.m2, '15:26'], [Q.m2, Q.m3, '15:47'], [Q.m3, Q.m4, '16:05'], [Q.m4, Q.frio, '16:22'], [Q.frio, Q.tel, '16:40', 'Fría. Y de parado.'],
];
const Hora: React.FC<{t: number}> = ({t}) => {
  const h = HORAS.find(([a, b]) => t >= a && t < b);
  if (!h) return null;
  const [a, , txt, sub] = h;
  const golpe = a < 0 ? 0 : 1 - tw(t, a, a + 0.22, 0, 1, E.out);
  const espera = a === Q.frio ? 0.95 : 0.35;
  const k = tw(t, a + espera, a + espera + 0.4, 0, 1, E.out);
  return (
    <div style={{position: 'absolute', left: 80, top: 218, color: CREMA, textShadow: '0 4px 40px rgba(20,10,2,.6)'}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 268, lineHeight: 0.92, letterSpacing: -15, fontVariantNumeric: 'tabular-nums', transform: `translateY(${golpe * 34}px)`}}>{txt}</div>
      {sub && <div style={{overflow: 'hidden', paddingBottom: 24}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: a < 0 ? 112 : 124, whiteSpace: 'nowrap', lineHeight: 1.05, letterSpacing: -2, transform: `translateY(${(1 - k) * 118}%)`}}>{sub}</div></div>}
    </div>
  );
};

/** Vapor: tres hilos que suben, ondulan y se deshacen. */
const Vapor: React.FC<{t: number; x: number; y: number; w: number; h: number; o: number}> = ({t, x, y, w, h, o}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, opacity: o, mixBlendMode: 'screen', WebkitMaskImage: 'linear-gradient(to top, transparent 0%, #000 16%, #000 42%, transparent 100%)'}}>
    <svg viewBox="0 0 100 200" preserveAspectRatio="none" width="100%" height="100%" style={{overflow: 'visible', filter: `blur(${w * 0.022}px)`}}>
      {[0, 1, 2, 3, 4].map((i) => {
        const n = 26;
        const der: string[] = [], izq: string[] = [];
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          const c = 18 + 16 * i + Math.sin(u * 5.2 - t * (1.5 + 0.17 * i) + i * 2.1) * (2 + 12 * u) + Math.sin(u * 11 - t * 2.4 + i) * 3 * u;
          const g = (1.1 + 7 * u) * (0.65 + 0.35 * Math.sin(u * 7 - t * 1.9 + i * 1.7));
          der.push(`${(c + g).toFixed(2)} ${(200 - u * 200).toFixed(1)}`);
          izq.unshift(`${(c - g).toFixed(2)} ${(200 - u * 200).toFixed(1)}`);
        }
        return <path key={i} d={`M${der.join('L')}L${izq.join('L')}Z`} fill="#FFF4E2" opacity={0.42 + 0.14 * Math.sin(i * 2.3 + t * 0.7)} />;
      })}
    </svg>
  </div>
);

const PREGUNTAS: [number, string, string][] = [
  [Q.tel + 0.95, '¿Hasta qué hora están?', 'Hoy, hasta las 20.'], [Q.tel + 1.3, '¿Abren el sábado?', 'Sí, de 9 a 14.'], [Q.tel + 1.65, '¿Cierran al mediodía?', 'No, de corrido.'],
  [Q.tel + 2.65, '¿A cuánto está la yerba?', 'Mirá la lista: Precios'], [Q.tel + 3.0, '¿Tienen lista de precios?', 'Sí, está acá: Precios'],
];
const SOLA = Q.tel + 4.15;
const Pantalla: React.FC<{t: number}> = ({t}) => {
  const h = PREGUNTAS.slice(0, 3).filter(([a]) => t > a).length, pr = PREGUNTAS.slice(3).filter(([a]) => t > a).length;
  const sola = tw(t, SOLA + 0.1, SOLA + 0.42, 0, 1, E.out);
  const listas = PREGUNTAS.filter(([a], i) => t > a && t < SOLA + i * 0.2).length;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#F6F1E7', color: '#1E2A25', fontFamily: SANS, overflow: 'hidden', borderRadius: 84}}>
      <div style={{background: VERDE, color: '#fff', padding: '30px 50px 30px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 31}}><span>14:12</span><span style={{fontWeight: 600, fontSize: 28, opacity: 0.85}}>Página de ejemplo</span></div>
        <div style={{position: 'relative', height: 268, marginTop: 26}}>
          <div style={{position: 'absolute', inset: 0, display: 'flex', gap: 22, opacity: 1 - tw(t, SOLA - 0.1, SOLA + 0.1)}}>
            {[[h, 'por el horario'], [pr, 'por los precios']].map(([n, s]) => (
              <div key={s} style={{flex: 1, opacity: n ? 1 : 0.35}}>
                <div style={{fontWeight: 800, fontSize: 200, lineHeight: 0.95, letterSpacing: -10}}>{n}</div>
                <div style={{fontWeight: 700, fontSize: 38, letterSpacing: -1.2, marginTop: 10}}>{s}</div>
              </div>
            ))}
          </div>
          <div style={{position: 'absolute', inset: 0, opacity: sola, transform: `translateY(${(1 - sola) * 40}px)`}}>
            <div style={{fontWeight: 780, fontSize: 78, lineHeight: 1.05, letterSpacing: -3.4}}>Lo contestó<br />tu página,</div>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 112, lineHeight: 0.9, letterSpacing: -2}}>sola.</div>
          </div>
        </div>
      </div>
      <div style={{padding: '26px 30px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 12px 14px', fontWeight: 700, fontSize: 34, color: '#5B6A62'}}>
          <span>Consultas de hoy</span>
          <span style={{background: listas ? '#E2553D' : VERDE, color: '#fff', borderRadius: 30, minWidth: 58, textAlign: 'center', padding: '4px 14px 7px'}}>{listas || '✓'}</span>
        </div>
        {PREGUNTAS.map(([a, p, r], i) => {
          const k = tw(t, a, a + 0.24, 0, 1, E.out);
          const s = SOLA + i * 0.2;
          const v = tw(t, s, s + 0.26, 0, 1, E.out);
          return (
            <div key={i} style={{opacity: k, transform: `translateY(${(1 - k) * 70}px)`, background: '#fff', borderRadius: 30, padding: '16px 26px 18px', marginBottom: 14, height: 174, boxSizing: 'border-box', boxShadow: '0 5px 16px rgba(40,30,10,.10)'}}>
              <div style={{fontWeight: 700, fontSize: 42, letterSpacing: -1.4}}>{p}</div>
              <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 14, opacity: v, transform: `translateX(${(1 - v) * 60}px)`}}>
                <span style={{width: 40, height: 40, borderRadius: 20, background: '#663ADA', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 25, fontWeight: 800, flex: 'none'}}>✓</span>
                <span style={{background: '#EDE6FD', color: '#382078', borderRadius: '8px 26px 26px 26px', padding: '8px 22px 11px', fontWeight: 650, fontSize: 38, letterSpacing: -1, whiteSpace: 'nowrap'}}>{r}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Titulo: React.FC<{t: number; a: number; b?: number; arriba: string; abajo: string; s1?: number; s2?: number; top?: number}> = ({t, a, b = 99, arriba, abajo, s1 = 104, s2 = 158, top = 218}) => {
  if (t < a || t >= b) return null;
  const f = (i: number) => (1 - tw(t, a + i * 0.12, a + i * 0.12 + 0.4, 0, 1, E.out)) * 118;
  return (
    <div style={{position: 'absolute', left: 80, right: 40, top, color: CREMA, textShadow: '0 4px 40px rgba(20,10,2,.6)', whiteSpace: 'nowrap'}}>
      <div style={{overflow: 'hidden', paddingBottom: 12}}><div style={{fontFamily: SANS, fontWeight: 780, fontSize: s1, lineHeight: 1.05, letterSpacing: -s1 * 0.045, transform: `translateY(${f(0)}%)`}}>{arriba}</div></div>
      <div style={{overflow: 'hidden', paddingBottom: 40, marginTop: -8}}><div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: s2, lineHeight: 1.02, letterSpacing: -2.5, transform: `translateY(${f(1)}%)`}}>{abajo}</div></div>
    </div>
  );
};

export const Plato: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/plato/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const q = (ESQ as unknown as Record<string, [number, number][]>)[String(f)];
  const velo = t < Q.timbre1 ? 0.55 : t < Q.saca1 ? 0 : t < Q.timbre2 ? 0.5 : t < Q.saca2 ? 0 : t < Q.timbre3 ? 0.5 : t < Q.m1 ? 0 : t < Q.tel ? 0.55 : t < Q.otro ? 0 : t < Q.medio ? 0.5 : t < Q.fin ? 0.5 : 0.8;
  const logo = Q.fin + 0.5;
  return (
    <AbsoluteFill style={{background: '#1A120C'}}>
      {/* Arranque: tres encuadres cortos en vez de un plano quieto (retención, 27/12). */}
      <AbsoluteFill style={t < Q.timbre1 ? {transform: `scale(${t < 0.9 ? 1.5 - 0.05 * t : t < 1.75 ? 1.24 + 0.04 * (t - 0.9) : 1})`, transformOrigin: t < 0.9 ? '62% 64%' : '30% 66%'} : undefined}>
      <Secuencia dir={dir} f={f} />
      {q && t >= Q.tel && t < Q.otro && (
        <div style={{position: 'absolute', left: 0, top: 0, width: UW, height: UH, transformOrigin: '0 0', transform: matrizEsquinas(UW, UH, q)}}><Pantalla t={t} /></div>
      )}
      {t < Q.timbre1 && <Vapor t={t} x={520} y={1240} w={620} h={760} o={0.95} />}
      </AbsoluteFill>
      {t >= Q.saca1 && t < Q.timbre2 && <Vapor t={t} x={520} y={1180} w={460} h={520} o={0.45 * tw(t, Q.saca1 + 0.5, Q.saca1 + 1.1)} />}
      {t >= Q.otro && t < Q.medio && <Vapor t={t} x={520} y={1200} w={620} h={720} o={0.9} />}
      <Vineta fuerza={0.22} color="24,12,4" />
      {velo > 0 && <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(26,16,8,${velo}) 0%, rgba(26,16,8,${velo * 0.75}) 24%, rgba(26,16,8,0) 46%)`}} />}
      <Hora t={t} />
      <Titulo t={t} a={Q.otro} b={Q.fin} arriba="14:10, otro día." abajo="Comé tranquilo." />
      {t >= logo && (
        <div style={{position: 'absolute', left: 80, top: 236, color: CREMA, opacity: tw(t, logo, logo + 0.3), textShadow: '0 4px 40px rgba(20,10,2,.5)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
            <svg viewBox="0 0 48 48" width={150} height={150} style={{overflow: 'visible'}}>
              <g fill="none" strokeWidth={8} strokeLinejoin="round">
                {[ISO_A, ISO_B].map((d, i) => <path key={i} d={d} stroke={i ? '#8B62F2' : '#CDBAFF'} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, logo + i * 0.14, logo + 0.6 + i * 0.14, 0, 1, E.io)} />)}
              </g>
            </svg>
            <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 150, letterSpacing: -7}}>Ítera</span>
          </div>
          <div style={{fontFamily: SANS, fontWeight: 720, fontSize: 63, letterSpacing: -2, marginTop: 14, lineHeight: 1.15}}>Páginas web<br />y respuestas automáticas</div>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 112, letterSpacing: -2, marginTop: 6, opacity: tw(t, logo + 0.7, logo + 1.1)}}>Escribinos.</div>
        </div>
      )}
      {withAudio && Object.entries(Q.voz).map(([id, a]) => <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/plato/${id}.wav`)} /></Sequence>)}
      {withAudio && <Audio src={staticFile('estudio/plato/sonido.wav')} volume={0.8} />}
    </AbsoluteFill>
  );
};
