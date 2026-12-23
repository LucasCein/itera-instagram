import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../brand';
import {CierreItera, E, SERIF, SANS, Secuencia, Velo, Vineta, tw} from '../lib';

// «Hecha a mano» — desarrollo web a medida. Capa de edición sobre el taller de Blender (scripts/estudio/imprenta.py).
// Reedición del 22/12 (pedido de Lucas: ganchos y ritmo pensados para redes): arranca con el rodillo en movimiento y una
// pregunta, sigue la voz corte a corte, frena un instante («Suena antiguo, ¿no?») y remata con el chiste de las plantillas.
// Los cuadros son los mismos del render original: TOMAS dice qué tramo se usa, a qué velocidad y con qué encuadre.
// Cuadros: public/estudio/imprenta/frames · style frames con `fondo` + dir. Voz: locucion/imprenta2 (h1–h5).

export const IMP_FPS = 24;
export const IMP_DUR = 444; // 18,5 s
const VOZ: [string, number][] = [['h1', 0.1], ['h2', 2.05], ['h3', 5.75], ['h4', 8.6], ['h5', 13.65]];
const CIERRE = 16.5;
const CREMA = '#FBF3E4';
const TINTA = '#6A45E0';

/** Toma: entra en `a` (s), desde el cuadro `de` hasta `hasta`, a `v` veces la velocidad; encuadre de z0 a z1 sobre (x %, y %). */
type Toma = {a: number; de: number; hasta: number; v: number; z0: number; z1: number; x: number; y: number; luz: number};
const T = (a: number, de: number, hasta: number, v: number, z0: number, z1: number, x: number, y: number, luz = 1.12): Toma => ({a, de, hasta, v, z0, z1, x, y, luz});
const PLANTILLAS = 13.6;
const TOMAS: Toma[] = [
  T(0, 153, 186, 1.35, 1.32, 1.12, 62, 55),       // rodillo
  T(1.0, 190, 222, 1.4, 1.0, 1.12, 45, 60),       // prensa
  T(1.95, 92, 150, 1.55, 1.45, 1.12, 25, 48, 0.98),  // componedor, letra por letra
  T(3.5, 156, 187, 1.1, 1.75, 1.5, 66, 52),       // tinta, muy cerca
  T(4.62, 187, 221, 1.3, 1.3, 1.08, 90, 60),      // prensa
  T(5.72, 24, 88, 1, 1.0, 1.06, 50, 50),          // caja de tipos: el freno
  T(7.35, 231, 262, 1.15, 1.0, 1.08, 50, 40, 1.04),  // el pliego se levanta
  T(8.6, 279, 312, 1, 1.42, 1.3, 58, 42, 1.08),   // la web, de cerca
  T(9.95, 304, 345, 1, 1.0, 1.06, 55, 50, 1.08),
  T(11.8, 118, 146, 1.2, 1.5, 1.6, 30, 48, 0.98), // tres golpes: tipos, papel, pantalla
  T(12.42, 258, 278, 1, 1.35, 1.45, 45, 45, 1.02),
  T(13.02, 320, 345, 1, 1.45, 1.55, 58, 42, 1.08),
  T(PLANTILLAS, 345, 345, 0, 1, 1, 50, 50),       // (tapada por las plantillas)
  T(15.5, 346, 479, 1.25, 1.12, 1.0, 40, 55),     // el taller
];

type P = {withAudio?: boolean; fondo?: number; dir?: string};

/** Palabras que se imprimen de a una: bajan como la platina, asientan con un leve rebote y quedan con «ganancia» de tinta. */
const Impreso: React.FC<{t: number; a: number; b: number; lineas: [string, 'sans' | 'serif'][]; size?: number; top?: number}> = ({t, a, b, lineas, size = 112, top = 250}) => {
  if (t < a - 0.05 || t > b + 0.4) return null;
  let n = 0;
  const salida = tw(t, b, b + 0.3, 0, 1, E.in);
  return (
    <div style={{position: 'absolute', left: 84, right: 84, top, opacity: 1 - salida, transform: `translateY(${-30 * salida}px)`}}>
      {lineas.map(([texto, tipo], li) => (
        <div key={li} style={{display: 'flex', flexWrap: 'wrap', columnGap: size * 0.24}}>
          {texto.split(' ').map((w, i) => {
            const s = a + (n++) * 0.09;
            const k = tw(t, s, s + 0.22, 0, 1, E.out);
            const sello = tw(t, s, s + 0.12, 1.16, 1, E.in) + tw(t, s + 0.12, s + 0.3, 0, 0.0, E.out);
            const base: React.CSSProperties = tipo === 'serif'
              ? {fontFamily: SERIF, fontStyle: 'italic', fontSize: size * 1.12, lineHeight: 1.04, color: '#D9C8FF'}
              : {fontFamily: SANS, fontWeight: 750, fontSize: size, letterSpacing: -size * 0.04, lineHeight: 1.02, color: CREMA};
            return (
              <span key={i} style={{...base, display: 'inline-block', opacity: k, transform: `scale(${sello})`, transformOrigin: '50% 60%',
                filter: `blur(${(1 - k) * 6}px)`, textShadow: `0 ${3 + (1 - k) * 18}px ${16 + (1 - k) * 30}px rgba(20,10,30,${0.45})`}}>{w}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Pasada de tinta: un rodillo violeta cruza el cuadro en el corte (en vez de destello). */
const PasadaTinta: React.FC<{t: number; a: number; dur?: number}> = ({t, a, dur = 0.42}) => {
  const k = (t - (a - dur / 2)) / dur;
  if (k <= 0 || k >= 1) return null;
  const x = E.io(k) * 2400 - 1200;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: -200, bottom: -200, left: x - 300, width: 900, transform: 'skewX(-8deg)',
        background: `linear-gradient(90deg, rgba(74,37,196,0) 0%, ${TINTA} 18%, #4A25C4 50%, ${TINTA} 82%, rgba(74,37,196,0) 100%)`}} />
    </AbsoluteFill>
  );
};

/** Una web de plantilla cualquiera. Repetida doce veces se vuelve el chiste: nadie sabe de quién es. */
const Generica: React.FC = () => (
  <div style={{width: 640, height: 830, background: '#fff', fontFamily: 'Arial, sans-serif', color: '#444', overflow: 'hidden'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 26px', fontSize: 20}}>
      <b style={{border: '2px dashed #9aa', padding: '6px 10px', color: '#889'}}>TU LOGO AQUÍ</b><span>Inicio&nbsp;&nbsp; Nosotros&nbsp;&nbsp; Contacto</span>
    </div>
    <div style={{position: 'relative', height: 400}}>
      <Img src={staticFile('estudio/productos/local2.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(0.55) brightness(0.6)'}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', textAlign: 'center'}}>
        <div style={{fontSize: 54, fontWeight: 700, lineHeight: 1.1}}>Bienvenidos a<br />nuestra web</div>
        <div style={{marginTop: 24, background: '#2F80ED', padding: '14px 30px', borderRadius: 6, fontSize: 24}}>Leer más</div>
      </div>
    </div>
    <div style={{display: 'flex', gap: 18, padding: 26}}>
      {['Calidad', 'Confianza', 'Experiencia'].map((x) => (
        <div key={x} style={{flex: 1, textAlign: 'center', fontSize: 23}}>
          <div style={{width: 74, height: 74, borderRadius: 50, background: '#2F80ED', color: '#fff', margin: '14px auto', fontSize: 42, lineHeight: '74px'}}>✓</div>
          <b>{x}</b><div style={{fontSize: 17, marginTop: 10, color: '#888', lineHeight: 1.4}}>Texto de ejemplo. Reemplazá este texto.</div>
        </div>
      ))}
    </div>
  </div>
);

/** Las plantillas caen selladas de a una, en la cadencia de una prensa, hasta llenar el cuadro. */
const Plantillas: React.FC<{t: number}> = ({t}) => {
  const u = t - PLANTILLAS;
  if (u < 0 || t >= 15.5) return null;
  const n = Math.min(12, 1 + Math.floor(u / 0.075));
  const z = tw(t, PLANTILLAS, PLANTILLAS + 1.0, 1.55, 1, E.out);
  return (
    <AbsoluteFill style={{background: '#D9D6D0'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 62%'}}>
        {Array.from({length: n}, (_, i) => {
          const orden = [4, 7, 3, 8, 5, 6, 1, 10, 0, 2, 9, 11][i];
          const k = tw(u, i * 0.075, i * 0.075 + 0.1, 0, 1, E.out);
          return (
            <div key={i} style={{position: 'absolute', left: 14 + (orden % 3) * 352, top: 24 + Math.floor(orden / 3) * 474, width: 346, height: 449, overflow: 'hidden',
              transform: `scale(${1.25 - 0.25 * k})`, opacity: k, boxShadow: '0 14px 26px rgba(30,20,20,0.28)'}}>
              <div style={{transform: 'scale(0.541)', transformOrigin: '0 0'}}><Generica /></div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Imprenta: React.FC<P> = ({withAudio = true, fondo, dir = 'estudio/imprenta/frames'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = fondo ?? frame;
  const t = f / fps;
  const cierre = tw(t, CIERRE, CIERRE + 0.5, 0, 1, E.io);
  const i = TOMAS.reduce((m, x, j) => (t >= x.a - 0.001 ? j : m), 0);
  const c = TOMAS[i];
  const dur = (TOMAS[i + 1]?.a ?? IMP_DUR / fps) - c.a;
  const src = Math.min(c.hasta, Math.round(c.de + (t - c.a) * fps * c.v));
  const z = c.z0 + (c.z1 - c.z0) * E.out(Math.min(1, (t - c.a) / dur));
  const claro = i === 2 || i === 9; // el componedor está sobre papel claro
  return (
    <AbsoluteFill style={{background: '#120C08'}}>
      <AbsoluteFill style={{filter: `brightness(${c.luz}) contrast(1.03)`, transform: `scale(${z})`, transformOrigin: `${c.x}% ${c.y}%`}}><Secuencia dir={dir} f={src} /></AbsoluteFill>
      <Velo lado="arriba" fuerza={claro ? 0.86 : 0.66} alto={claro ? 40 : 36} color="24,12,6" />
      <Vineta fuerza={0.22} color="24,12,6" />
      <Plantillas t={t} />

      <Impreso t={t} a={0.02} b={1.72} lineas={[['¿Y si tu web', 'sans'], ['se hiciera así?', 'serif']]} size={142} top={210} />
      <Impreso t={t} a={2.02} b={3.3} lineas={[['Letra', 'sans'], ['por letra.', 'serif']]} size={150} top={210} />
      <Impreso t={t} a={3.6} b={4.42} lineas={[['Con tinta.', 'sans']]} size={170} top={230} />
      <Impreso t={t} a={4.7} b={5.5} lineas={[['En una', 'sans'], ['prensa.', 'serif']]} size={150} top={210} />
      <Impreso t={t} a={5.8} b={7.1} lineas={[['Suena antiguo, ¿no?', 'serif']]} size={104} top={250} />
      <Impreso t={t} a={7.42} b={8.38} lineas={[['Mirá', 'sans']]} size={190} top={170} />
      <Impreso t={t} a={9.36} b={11.55} lineas={[['No se parece', 'sans'], ['a ninguna otra.', 'serif']]} size={116} top={150} />
      <Impreso t={t} a={11.86} b={13.4} lineas={[['A medida.', 'sans']]} size={168} top={210} />
      {t >= PLANTILLAS + 0.55 && t < 15.5 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 860, display: 'flex', justifyContent: 'center', transform: `rotate(-3deg) scale(${tw(t, PLANTILLAS + 0.55, PLANTILLAS + 0.72, 1.3, 1, E.out)})`}}>
          <div style={{background: '#120C08', color: CREMA, fontFamily: SANS, fontWeight: 800, fontSize: 112, letterSpacing: -5, padding: '22px 46px 30px', textAlign: 'center', lineHeight: 1}}>Las plantillas<br />se notan.</div>
        </div>
      )}
      <Impreso t={t} a={15.55} b={99} lineas={[['Lo hecho a mano,', 'sans'], ['también.', 'serif']]} size={108} top={220} />

      <PasadaTinta t={t} a={3.5} dur={0.34} />
      {cierre > 0 && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(to top, rgba(244,240,252,${0.97 * cierre}) 0%, rgba(244,240,252,${0.9 * cierre}) 30%, rgba(244,240,252,0) 52%)`}} />
          <CierreItera t={t} a={CIERRE + 0.05} servicio="Desarrollo web a medida" top={1390} />
        </>
      )}
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay',
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 8}'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")`}} />
      {withAudio && <Audio src={staticFile('estudio/imprenta/sonido.wav')} volume={0.8} />}
      {withAudio && VOZ.map(([id, a]) => (
        <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/imprenta2/${id}.wav`)} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
