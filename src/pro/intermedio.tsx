import React, {createContext, useContext, useState} from 'react';
import {createPortal} from 'react-dom';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Phone as PhoneCSS, Laptop as LaptopCSS} from '../campaign/components/Devices';
import SETS from '../../public/sets/sets.json';

// NIVEL INTERMEDIO (segundo Reel diario, 19:00).
// Mismos guiones JSON y escenas que ReelPro, pero:
//  - el fondo es un set fotorrealista renderizado una sola vez en Blender (scripts/estudio/sets_diarios.py → public/sets/),
//  - los teléfonos y laptops son los del set, y la interfaz de cada escena se proyecta en perspectiva sobre su pantalla
//    (matrix3d calculada con las 4 esquinas que guarda sets.json),
//  - empuje lento de cámara, velos para el texto, reflejo de pantalla y grano.
// Es más liviano que el estándar completo (no renderiza 3D por video) y bastante mejor que los mockups CSS.

type Quad = [number, number][];
type SetInfo = {tipo: string; w: number; h: number; quad?: Quad; aspecto?: number};
const sets = SETS as unknown as Record<string, SetInfo>;

export type Kind = 'telefono' | 'laptop' | 'fondo';
type Ctx = {on: boolean; kind: Kind; set: string; node: HTMLDivElement | null; registrar: (n: HTMLDivElement | null) => void; papel?: boolean};
const IntermedioCtx = createContext<Ctx>({on: false, kind: 'fondo', set: '', node: null, registrar: () => undefined});

// Qué tipo de set usa cada escena.
const KIND: Record<string, Kind> = {chat: 'telefono', phone: 'telefono', search: 'telefono', ecommerce: 'telefono', dashboard: 'laptop'};
export const kindOf = (s: any): Kind => (s.type === 'project' ? (s.device === 'movil' || /movil/.test(s.image || '') ? 'telefono' : 'laptop') : KIND[s.type] || 'fondo');

const pick = (kind: Kind, mode: string, index: number) => {
  const m = mode === 'noche' ? 'noche' : 'dia';
  if (kind === 'laptop') return `laptop-oficina-${m}`;
  if (kind === 'telefono') return `telefono-${index % 2 ? 'escritorio' : 'podio'}-${m}`;
  return `fondo-${index % 2 ? 'estudio' : 'escritorio'}-${m}`;
};

// Homografía rectángulo W×H → cuadrilátero (TL, TR, BR, BL) como matrix3d de CSS.
export const matrixFor = (W: number, H: number, q: Quad) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const h = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0;
  const d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  const m = [a / W, d / W, 0, g / W, b / H, e / H, 0, h / H, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((v) => +v.toFixed(9)).join(',')})`;
};

// Envuelve cada escena: decide el set y prepara el nodo donde se proyecta la pantalla.
// estilo 'editorial' (estrategia de diversidad, Lucas 22/12): las escenas sin equipo van sobre papel y grilla tipográfica
// en lugar del set fotorrealista; las que muestran un teléfono o una laptop siguen usando el set.
export const EscenaIntermedia: React.FC<{s: any; mode: string; index: number; estilo?: string; children: React.ReactNode}> = ({s, mode, index, estilo, children}) => {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const kind = kindOf(s);
  const set = s.set && sets[s.set] ? s.set : pick(kind, mode, index);
  return (
    // el nodo de proyección lo crea SetFondo dentro del Stage (misma capa y mismo empuje que la foto del set)
    <IntermedioCtx.Provider value={{on: true, kind, set, node, registrar: setNode, papel: estilo === 'editorial' && kind === 'fondo'}}>{children}</IntermedioCtx.Provider>
  );
};

export const useIntermedio = () => useContext(IntermedioCtx);

// Fondo del Stage en nivel intermedio: foto del set + empuje de cámara + pantalla proyectada + velos.
export const SetFondo: React.FC<{d: number; mode: string; z: number}> = ({d, mode, z}) => {
  const f = useCurrentFrame();
  const {set, kind, registrar, papel} = useIntermedio();
  const info = sets[set];
  const noche = mode === 'noche';
  if (papel) return <Papel d={d} noche={noche} />;
  // el set se mueve un poco más que el texto: parallax
  const push = interpolate(f, [0, d], [1.0, 1.06]);
  const drift = interpolate(f, [0, d], [-10, 10]);
  return (
    <>
      <AbsoluteFill style={{transform: `scale(${push * z}) translateX(${drift}px)`, transformOrigin: '50% 60%'}}>
        <Img src={staticFile(`sets/${set}.jpg`)} style={{width: 1080, height: 1920}} />
        {info?.quad && kind !== 'fondo' && <div ref={registrar} style={{position: 'absolute', inset: 0}} />}
      </AbsoluteFill>
      {/* velo superior para el título y suavizado del borde inferior */}
      <AbsoluteFill style={{pointerEvents: 'none', background: noche
        ? 'linear-gradient(180deg, rgba(14,9,30,0.78) 0%, rgba(14,9,30,0.35) 28%, rgba(14,9,30,0) 42%, rgba(14,9,30,0) 80%, rgba(14,9,30,0.45) 100%)'
        : 'linear-gradient(180deg, rgba(246,242,252,0.82) 0%, rgba(246,242,252,0.4) 28%, rgba(246,242,252,0) 42%, rgba(246,242,252,0) 82%, rgba(246,242,252,0.35) 100%)'}} />
      {kind === 'fondo' && <AbsoluteFill style={{background: noche ? 'rgba(14,9,30,0.30)' : 'rgba(246,242,252,0.25)', backdropFilter: 'blur(6px)'}} />}
    </>
  );
};

// Pantalla proyectada sobre el dispositivo del set.
const Proyectada: React.FC<{W: number; H: number; radius: number; bg: string; children: React.ReactNode; notch?: boolean}> = ({W, H, radius, bg, children, notch}) => {
  const {set, node} = useIntermedio();
  const info = sets[set];
  if (!node || !info?.quad) return null;
  const sx = 1080 / info.w, sy = 1920 / info.h;
  const q = info.quad.map(([x, y]) => [x * sx, y * sy]) as Quad;
  return createPortal(
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: matrixFor(W, H, q),
      borderRadius: radius, overflow: 'hidden', background: bg}}>
      {children}
      {notch && <div style={{position: 'absolute', top: W * 0.032, left: '50%', width: W * 0.3, height: W * 0.088, marginLeft: -W * 0.15, borderRadius: W, background: '#000'}} />}
      {/* vidrio: reflejo diagonal y caída de luz hacia los bordes */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'linear-gradient(118deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.06) 30%, rgba(255,255,255,0) 46%, rgba(255,255,255,0) 100%)'}} />
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', boxShadow: `inset 0 0 ${W * 0.08}px rgba(0,0,0,0.22)`}} />
    </div>,
    node,
  );
};

// Reemplazos de Phone/Laptop: en nivel intermedio proyectan sobre el set; si no, el mockup CSS de siempre.
export const Phone: React.FC<{w?: number; children?: React.ReactNode; screenBg?: string; glare?: number}> = (p) => {
  const {on, kind, set} = useIntermedio();
  if (!on) return <PhoneCSS {...p} />;
  if (kind !== 'telefono') return null;
  const w = p.w ?? 420;
  const W = w * 0.93;
  const H = W * (sets[set]?.aspecto ?? 2.16);
  return <Proyectada W={W} H={H} radius={W * 0.124} bg={p.screenBg ?? '#fff'} notch>{p.children}</Proyectada>;
};

export const Laptop: React.FC<{w?: number; children?: React.ReactNode; glare?: number}> = (p) => {
  const {on, kind, set} = useIntermedio();
  if (!on) return <LaptopCSS {...p} />;
  if (kind !== 'laptop') return null;
  const w = p.w ?? 940;
  const W = w * 0.88;
  const H = W * (sets[set]?.aspecto ?? 0.625);
  return <Proyectada W={W} H={H} radius={6} bg="#fff">{p.children}</Proyectada>;
};

// Fondo editorial: papel con grilla de columnas y una regla que se dibuja; nada de dispositivos ni degradés violetas.
const Papel: React.FC<{d: number; noche: boolean}> = ({d, noche}) => {
  const f = useCurrentFrame();
  const tinta = noche ? 'rgba(243,239,230,' : 'rgba(23,18,43,';
  const regla = interpolate(f, [0, Math.min(40, d)], [0, 1], {extrapolateRight: 'clamp'});
  const deriva = interpolate(f, [0, d], [0, -24]);
  return (
    <AbsoluteFill style={{background: noche ? '#16112A' : '#F3EFE6'}}>
      <AbsoluteFill style={{transform: `translateX(${deriva}px)`}}>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', top: 0, bottom: 0, left: 90 + i * 225, width: 1.5, background: tinta + '0.09)'}} />)}
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 90, top: 210, height: 4, width: 900 * regla, background: tinta + '0.9)'}} />
      <div style={{position: 'absolute', left: 90, right: 90, bottom: 150, height: 2, background: tinta + '0.25)'}} />
    </AbsoluteFill>
  );
};
