// «Los zapatos» (6/1, noche de Reyes). Las cartitas están escritas en los papeles de la escena (scripts/estudio/zapatos.py).
// Acá: la pregunta del principio, la pantalla del celular (pegada con las esquinas de Blender), el sábado y el cierre.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {E, ISO_A, ISO_B, SANS, SERIF, Secuencia, Vineta, tw} from '../lib';
import {matrizEsquinas} from '../lib/esquinas';
import ESQ from './esquinas.json';
import Q from './tiempos.json';

export const ZAPATOS_DUR = Math.round(Q.dur * 24);
const LUZ = '#FFF3DC', AMBAR = '#FFCB85';

const Linea: React.FC<{t: number; a: number; b: number; texto: string; size: number; top: number; serif?: boolean; color?: string; sombra?: string}> = ({t, a, b, texto, size, top, serif, color = LUZ, sombra = '0 3px 34px rgba(4,6,20,.7)'}) => {
  if (t < a || t >= b || (a < 0 && t >= Q.obra)) return null;
  const k = a <= 0 ? 1 : tw(t, a, a + 0.45, 0, 1, E.out);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', overflow: 'hidden', paddingBottom: size * 0.22}}>
      <div style={{transform: `translateY(${(1 - k) * 115}%)`, opacity: tw(t, b - 0.22, b, 1, 0), fontFamily: serif ? SERIF : SANS, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : 780, fontSize: size, lineHeight: 1.05,
        letterSpacing: serif ? -1 : -size * 0.045, color, whiteSpace: 'nowrap', textShadow: sombra}}>{texto}</div>
    </div>
  );
};
const Velo: React.FC<{k: number; rgb?: string; hasta?: number; fuerza?: number}> = ({k, rgb = '8,9,26', hasta = 46, fuerza = 0.82}) => k <= 0 ? null : (
  <AbsoluteFill style={{background: `linear-gradient(to bottom, rgba(${rgb},${fuerza * k}) 0%, rgba(${rgb},${fuerza * 0.8 * k}) ${hasta * 0.55}%, rgba(${rgb},0) ${hasta}%)`}} />
);

const UW = 670, UH = 1450;
const PEDIDOS: [string, string, string][] = [['Julián', '1 lasaña familiar', 'jueves'], ['Estudio Sosa', '8 viandas', 'mañana 12:30'], ['Marta', '2 tartas de verdura', 'viernes']];
const Fila: React.FC<{q: string; que: string; cuando: string; nuevo?: number; hecho?: number}> = ({q, que, cuando, nuevo, hecho = 1}) => (
  <div style={{position: 'relative', background: nuevo === undefined ? '#FFFFFF' : '#FFF6DF', borderRadius: 30, padding: '26px 30px', marginBottom: 20, boxShadow: '0 6px 18px rgba(56,32,120,.08)', border: nuevo === undefined ? '2px solid #EFE9F7' : '3px solid #FFCB57'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
      <span style={{fontWeight: 750, fontSize: 42, letterSpacing: -1.2}}>{q}</span><span style={{fontWeight: 600, fontSize: 30, color: '#7A7090'}}>{cuando}</span>
    </div>
    <div style={{fontWeight: 550, fontSize: 38, letterSpacing: -0.8, marginTop: 6}}>{que}</div>
    {nuevo !== undefined && (
      <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 18, fontWeight: 750, fontSize: 36, color: '#1D7A4A', opacity: hecho, transform: `scale(${0.8 + 0.2 * hecho})`, transformOrigin: '0 50%'}}>
        <svg width={46} height={46} viewBox="0 0 24 24"><circle cx={12} cy={12} r={11} fill="#1D9A5A" /><path d="M6.5 12.5l3.8 3.8L17.5 8.6" fill="none" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - hecho} /></svg>
        Anotado y confirmado
      </div>
    )}
  </div>
);
/** El sistema toma el pedido solo, le contesta al cliente y no molesta más. Datos de ejemplo. */
const Pantalla: React.FC<{t: number}> = ({t}) => {
  const k = tw(t, Q.pedido, Q.pedido + 0.4, 0, 1, E.out);
  const h = tw(t, Q.anotado, Q.anotado + 0.35, 0, 1, E.out);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#F4F0FC', color: '#2A1B3D', fontFamily: SANS, borderRadius: 84, overflow: 'hidden', padding: '30px 34px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', padding: '4px 26px 0', fontWeight: 700, fontSize: 32}}><span>21:14</span><span style={{fontSize: 27, color: '#7A7090', fontWeight: 600}}>Sistema de ejemplo</span></div>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '40px 8px 28px'}}>
        <span style={{fontWeight: 780, fontSize: 76, letterSpacing: -3.4}}>Pedidos</span>
        <span style={{background: '#663ADA', color: '#fff', borderRadius: 40, padding: '10px 24px', fontWeight: 750, fontSize: 36}}>{k > 0.5 ? 4 : 3}</span>
      </div>
      <div style={{height: k * 262, opacity: k, transform: `translateY(${(1 - k) * -60}px)`}}><Fila q="Carla" que="24 empanadas" cuando="viernes" nuevo={k} hecho={h} /></div>
      {PEDIDOS.map((p) => <Fila key={p[0]} q={p[0]} que={p[1]} cuando={p[2]} />)}
      <div style={{textAlign: 'center', fontWeight: 600, fontSize: 33, color: '#5A4C78', marginTop: 34}}>El resumen, mañana a las 8.</div>
    </div>
  );
};

/** Arranque (30/12): tres cartitas a cortes rápidos y recién después la fila entera. [desde, segundo de la toma, velocidad] */
const CORTES = [[0, 10.35, 1.3], [1.05, 4.9, 1.3], [1.95, 7.7, 1.3], [2.85, 2.85, 1]];
const toma = (f: number) => {
  const t = f / 24; if (t >= Q.obra) return f;
  const [a, x, v] = [...CORTES].reverse().find(([d]) => t >= d - 1e-6)!;
  return Math.round((x + (t - a) * v) * 24);
};
export const Zapatos: React.FC<{withAudio?: boolean; fondo?: number; dir?: string}> = ({withAudio = true, fondo, dir = 'estudio/zapatos/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const q = (ESQ as unknown as Record<string, [number, number][]>)[String(f)];
  const prende = tw(t, Q.pedido - 0.05, Q.pedido + 0.07) * (1 - tw(t, Q.apaga, Q.apaga + 0.35));
  const dia = tw(t, Q.sabado, Q.sabado + 0.01);
  return (
    <AbsoluteFill style={{background: '#0B0D1E'}}>
      <AbsoluteFill style={t >= 2.85 && t < Q.obra ? {transform: `translateY(-560px) scale(1.12)`} : undefined}><Secuencia dir={dir} f={toma(f)} /></AbsoluteFill>
      {q && t < Q.sabado && t >= Q.pedido - 0.05 && (
        <div style={{position: 'absolute', left: 0, top: 0, width: UW, height: UH, transformOrigin: '0 0', transform: matrizEsquinas(UW, UH, q), background: '#040407', borderRadius: 84}}><div style={{opacity: prende}}><Pantalla t={t} /></div></div>
      )}
      <Vineta fuerza={dia ? 0.12 : 0.3} color={dia ? '90,60,20' : '6,8,24'} />
      {/* la pregunta */}
      <div style={{position: 'absolute', inset: 0, opacity: t < Q.obra ? 1 : 0, background: 'linear-gradient(to top, rgb(8,9,26) 16%, rgba(8,9,26,.86) 34%, rgba(8,9,26,0) 54%)'}} />
      <Linea t={t} a={-1} b={Q.obra + 0.2} texto="¿Y si en Reyes" size={112} top={1080} />
      <Linea t={t} a={-1} b={Q.obra + 0.2} texto="los zapatos los ponen" size={92} top={1206} />
      <Linea t={t} a={-1} b={Q.obra + 0.2} texto="los grandes?" size={184} top={1300} serif color={AMBAR} />
      {/* la solución */}
      <Velo k={t < Q.sabado ? tw(t, Q.tel, Q.tel + 0.3) : 0} hasta={50} fuerza={0.94} />
      <Linea t={t} a={Q.tel + 0.4} b={Q.pedido - 0.25} texto="La siesta" size={150} top={250} />
      <Linea t={t} a={Q.tel + 0.75} b={Q.pedido - 0.25} texto="no la podemos traer." size={118} top={410} serif color={AMBAR} />
      <Linea t={t} a={Q.pedido - 0.1} b={Q.sabado} texto="Que los pedidos" size={118} top={250} />
      <Linea t={t} a={Q.pedido + 0.25} b={Q.sabado} texto="se anoten solos, sí." size={134} top={378} serif color={AMBAR} />
      {/* sábado */}
      <Velo k={t >= Q.sabado ? 1 : 0} rgb="255,244,222" hasta={62} fuerza={0.95} />
      <Linea t={t} a={Q.sabado + 0.25} b={99} texto="Sábado, 10:40." size={140} top={248} color="#2A1B3D" sombra="none" />
      <Linea t={t} a={Q.sabado + 1.25} b={99} texto="Nadie salió corriendo." size={112} top={404} serif color="#5A2FD0" sombra="none" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 604, textAlign: 'center', color: '#2A1B3D', opacity: tw(t, Q.logo, Q.logo + 0.4)}}>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20}}>
          <svg viewBox="0 0 48 48" width={122} height={122} style={{overflow: 'visible'}}>
            <g fill="none" strokeWidth={8} strokeLinejoin="round">
              {[ISO_A, ISO_B].map((d, i) => <path key={i} d={d} stroke={i ? '#382078' : '#663ADA'} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, Q.logo + i * 0.15, Q.logo + 0.7 + i * 0.15, 0, 1, E.io)} />)}
            </g>
          </svg>
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 118, letterSpacing: -5}}>Ítera</span>
        </div>
        <div style={{marginTop: 10, fontFamily: SANS, fontWeight: 700, fontSize: 62, letterSpacing: -1}}>Sistemas a medida. Escribinos.</div>
      </div>
      {withAudio && Object.entries(Q.voz).map(([id, a]) => <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/zapatos/${id}.wav`)} /></Sequence>)}
      {withAudio && <Audio src={staticFile('estudio/zapatos/sonido.wav')} volume={0.8} />}
    </AbsoluteFill>
  );
};
