// «La luz de la ventana» (9/1) — Lo resolvés hoy. La misma taza en dos fotos y los tres pasos que las separan, armados a la vista
// con fotos recortadas. Concepto: CONCEPTO.md. Recortes: scripts/estudio/luz_recortes.py.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, SERIF, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});
export const LUZ_DUR = Math.round(Q.dur * 24);
const D = 'estudio/luz';
const url = (f: string) => staticFile(`${D}/${f}`);
const tiembla = (t: number, s: string, amp: number) => (random(`${s}${Math.floor(t * 6)}`) - 0.5) * 2 * amp;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const resorte = (t: number, a: number, d = 0.42) => {const x = Math.max(0, Math.min(1, (t - a) / d)); return 1 + 2.5 * (x - 1) ** 3 + 1.5 * (x - 1) ** 2;};
const BUENA = {flash: 0, vent: 1, cart: 1};
const MALA = {flash: 1, vent: 0, cart: 0};

const TAZA = {w: 800, h: 553, x: 172, y: 905}; // apoyada en y ≈ 1450
const MASK = {WebkitMaskImage: `url(${url('taza.png')})`, WebkitMaskSize: '100% 100%', maskImage: `url(${url('taza.png')})`, maskSize: '100% 100%'} as React.CSSProperties;

/** La mesa con la taza. flash, vent y cart van de 0 a 1: son los tres cambios que hace el video. */
const Escena: React.FC<{flash: number; vent: number; cart: number; t?: number; panel?: boolean; llena?: boolean}> = ({flash, vent, cart, t = 0, panel = true, llena}) => {
  const apag = (1 - flash) * (1 - vent); // sin flash y sin ventana: opaca y gris
  const px = Math.sin(t * 0.9) * 5;
  const sube = cart;
  return (
    <AbsoluteFill style={{background: '#1d1712', overflow: 'hidden'}}>
      <Img src={url('lio.jpg')} style={{position: 'absolute', left: -330 + px * 0.4, top: -60, width: 1650, height: 1500, objectFit: 'cover',
        filter: `brightness(${0.62 + 0.42 * vent + 0.22 * flash}) saturate(${0.75 + 0.3 * flash + 0.25 * vent}) sepia(${0.45 * flash}) contrast(${1 + 0.25 * flash})`}} />
      {/* mesa en perspectiva */}
      <Img src={url('tabla.jpg')} style={{position: 'absolute', left: -420, top: 1150, width: 1920, height: 900, filter: `brightness(${0.62 + 0.45 * vent + 0.35 * flash}) saturate(1.1) sepia(${0.35 * flash})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1130, height: 60, background: 'linear-gradient(rgba(10,6,2,0), rgba(10,6,2,.55) 45%, rgba(10,6,2,0))'}} />
      {/* cartulina: pared, curva y piso en una sola hoja */}
      {sube > 0 && (
        <div style={{position: 'absolute', left: llena ? -260 : 96, top: llena ? 260 : 470, width: llena ? 1600 : 1090, height: llena ? 1700 : 1260, transform: `translateY(${(1 - sube) * 1500}px) rotate(${(1 - sube) * 7}deg)`, transformOrigin: '50% 100%', filter: 'drop-shadow(-16px 22px 22px rgba(20,12,6,.5))'}}>
          <div style={{position: 'absolute', inset: 0, overflow: 'hidden', clipPath: 'polygon(9% 0%, 100% 0.6%, 100% 100%, 0% 99%, 3% 88%, 6% 76%, 8.2% 64%, 9% 52%)', background: '#FBF8F2'}}>
            <Img src={url('papel.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', mixBlendMode: 'multiply', filter: 'contrast(1.5) brightness(1.02)'}} />
            {/* la curva se cuenta con luz: pared, media sombra y piso claro */}
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(196,182,168,.30) 0%, rgba(255,252,246,0) 26%, rgba(150,130,116,.50) 55%, rgba(200,184,168,.25) 63%, rgba(255,250,240,.5) 74%, rgba(235,224,210,.2) 100%)'}} />
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(100deg, rgba(255,246,226,.65) 0%, rgba(255,246,226,0) 45%, rgba(120,104,110,.34) 100%)'}} />
            {/* los vidrios de la ventana, dibujados por la luz */}
            <div style={{position: 'absolute', left: llena ? 560 : 120, top: llena ? 330 : 30, width: 860, height: 640, transform: 'skewY(9deg) skewX(-14deg)', filter: 'blur(9px)', mixBlendMode: 'soft-light', opacity: vent * 0.95}}>
              {[0, 1, 2].map((i) => [0, 1].map((j) => <div key={`${i}${j}`} style={{position: 'absolute', left: i * 270, top: j * 320, width: 236, height: 286, background: '#FFF3D2'}} />))}
            </div>
          </div>
        </div>
      )}
      {/* ventana: entra de costado */}
      {panel && vent > 0 && (
        <div style={{position: 'absolute', left: -190 - (1 - vent) * 800, top: 300, width: 640, height: 1240, perspective: 1300}}>
          <div style={{position: 'absolute', inset: 0, transform: 'rotateY(44deg)', transformOrigin: '30% 50%', filter: 'drop-shadow(26px 20px 30px rgba(20,10,4,.45))'}}>
            <Img src={url('ventana.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', border: '18px solid #FBF8F1', filter: 'brightness(1.08)'}} />
          </div>
        </div>
      )}
      {/* sombra dura del flash, pegada contra el fondo */}
      <div style={{position: 'absolute', left: TAZA.x + 62, top: TAZA.y + 34, width: TAZA.w, height: TAZA.h, ...MASK, background: '#050302', opacity: 0.8 * flash, filter: 'blur(3px)'}} />
      {/* sombra larga y suave de la ventana */}
      <div style={{position: 'absolute', left: TAZA.x + 230, top: TAZA.y + 400, width: TAZA.w * 1.05, height: 160, opacity: vent * 0.8, filter: 'blur(26px)', transform: 'skewX(-38deg)', background: 'linear-gradient(90deg, rgba(60,40,30,.95), rgba(60,40,30,.55) 55%, rgba(60,40,30,0))', borderRadius: 80}} />
      <div style={{position: 'absolute', left: TAZA.x + 34, top: TAZA.y + TAZA.h - 66, width: 540, height: 66, borderRadius: '50%', background: 'rgba(25,14,8,.85)', filter: 'blur(9px)', opacity: 0.7 + 0.25 * (1 - vent)}} />
      {/* la taza */}
      <div style={{position: 'absolute', left: TAZA.x, top: TAZA.y, width: TAZA.w, height: TAZA.h}}>
        <Img src={url('taza.png')} style={{width: '100%', height: '100%', filter: `brightness(${1 - 0.3 * apag + 0.12 * flash}) saturate(${1 - 0.45 * apag + 0.25 * vent}) contrast(${1 + 0.35 * flash + 0.06 * vent}) sepia(${0.4 * flash})`}} />
        <div style={{position: 'absolute', inset: 0, ...MASK}}>
          <div style={{position: 'absolute', inset: 0, opacity: flash, background: 'radial-gradient(34% 40% at 36% 40%, rgba(255,255,245,1) 0%, rgba(255,255,240,.88) 35%, rgba(255,250,220,0) 100%)'}} />
          <div style={{position: 'absolute', inset: 0, opacity: vent, mixBlendMode: 'multiply', background: 'linear-gradient(96deg, rgba(255,255,255,0) 0%, rgba(255,250,244,0) 26%, rgba(150,118,108,.62) 62%, rgba(104,82,88,.86) 78%, rgba(150,120,110,.55) 100%)'}} />
          <div style={{position: 'absolute', inset: 0, opacity: vent * 0.4, mixBlendMode: 'soft-light', background: 'linear-gradient(96deg, #FFF6DE 0%, rgba(255,240,210,.8) 24%, rgba(255,240,210,0) 52%)'}} />
          <div style={{position: 'absolute', inset: 0, opacity: cart * 0.6, mixBlendMode: 'screen', background: 'linear-gradient(to top, rgba(255,244,228,.35), rgba(255,244,228,0) 34%)'}} />
        </div>
      </div>
      <AbsoluteFill style={{opacity: vent * 0.85, mixBlendMode: 'soft-light', background: 'linear-gradient(104deg, #FFE9BE 0%, rgba(255,226,170,.55) 34%, rgba(90,70,90,.35) 100%)'}} />
      {vent > 0 && [0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: -260, top: 360 + i * 250, width: 1500, height: 120, transform: `rotate(${17 + i * 2}deg)`, transformOrigin: '0 50%', filter: 'blur(26px)', mixBlendMode: 'screen', opacity: vent * (0.20 - 0.04 * i) * (cart > 0.5 ? 0.6 : 1), background: 'linear-gradient(90deg, #FFE7B8, rgba(255,231,184,0) 85%)'}} />
      ))}
      <AbsoluteFill style={{opacity: flash, background: 'radial-gradient(48% 34% at 44% 60%, rgba(255,240,190,.32) 0%, rgba(255,230,160,0) 60%), radial-gradient(75% 55% at 46% 60%, rgba(0,0,0,0) 45%, rgba(8,4,0,.82) 100%)'}} />
      <AbsoluteFill style={{opacity: apag, background: 'rgba(40,42,50,.2)'}} />
    </AbsoluteFill>
  );
};

/** Tira de papel cortada a tijera. */
const Tira: React.FC<{t: number; a: number; x: number; y: number; size: number; rot?: number; seed: string; fondo?: string; color?: string; n?: number; tachable?: number; children: React.ReactNode}> = ({t, a, x, y, size, rot = 0, seed, fondo = '#FFFDF7', color = '#1B1226', n, children}) => {
  if (t < a) return null;
  const k = resorte(t, a, 0.3);
  const r = (i: number) => random(seed + i) * 2.2;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateX(${(1 - k) * -520}px) rotate(${rot + tiembla(t, seed, 0.25)}deg)`, transformOrigin: '0 50%', filter: 'drop-shadow(0 3px 2px rgba(20,10,4,.35)) drop-shadow(5px 14px 14px rgba(20,10,4,.35))'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: size * 0.3, background: fondo, padding: `${size * 0.16}px ${size * 0.42}px ${size * 0.2}px ${size * 0.34}px`, whiteSpace: 'nowrap', fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: -size * 0.045, color,
        clipPath: `polygon(${r(1) * 0.4}% ${r(2) * 3}%, 48% ${r(3)}%, ${100 - r(4) * 0.4}% ${r(5) * 3}%, ${100 - r(6) * 0.5}% ${100 - r(7) * 2}%, 52% ${100 - r(8)}%, ${r(9) * 0.5}% ${100 - r(10) * 3}%)`}}>
        {n !== undefined && <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: size * 1.25, lineHeight: 0.8, color: '#663ADA', letterSpacing: 0}}>{n}</span>}
        <span>{children}</span>
      </div>
    </div>
  );
};

/** Trazo de marcador que se dibuja. */
const Marcador: React.FC<{d: string; k: number; color: string; w?: number}> = ({d, k, color, w = 17}) => k <= 0 ? null : (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 3px 2px rgba(20,8,0,.3))'}}>
    <path d={d} pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - k} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Rayo: React.FC<{color: string; s: number}> = ({color, s}) => <svg viewBox="0 0 40 56" width={s * 0.72} height={s}><path d="M23 2 L5 32 L18 32 L14 54 L35 21 L22 21 Z" fill={color} /></svg>;

/** Visor de la cámara: esquinas, ícono de flash y botón de disparo. */
const Visor: React.FC<{t: number; o: number}> = ({t, o}) => {
  const prendido = t < Q.flash;
  const dedo = tw(t, Q.flash - 0.28, Q.flash, 0, 1, E.out) - tw(t, Q.flash + 0.05, Q.flash + 0.35, 0, 1, E.in);
  const L = 70;
  const esq = (x: number, y: number, sx: number, sy: number) => <path key={`${x}${y}`} d={`M${x + sx * L} ${y} L${x} ${y} L${x} ${y + sy * L}`} />;
  return (
    <AbsoluteFill style={{opacity: o}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.5))'}}>
        <g fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round">{esq(70, 640, 1, 1)}{esq(1010, 640, -1, 1)}{esq(70, 1560, 1, -1)}{esq(1010, 1560, -1, -1)}</g>
      </svg>
      <div style={{position: 'absolute', left: 860, top: 670, width: 116, height: 116, borderRadius: 60, transform: `scale(${1 - 0.14 * dedo})`, background: prendido ? '#FFD43B' : 'rgba(20,16,24,.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: prendido ? '0 0 50px rgba(255,212,59,.75)' : '0 4px 12px rgba(0,0,0,.4)'}}>
        <Rayo color={prendido ? '#1B1226' : '#fff'} s={66} />
        {!prendido && <div style={{position: 'absolute', width: 96 * tw(t, Q.flash, Q.flash + 0.14, 0, 1, E.out), height: 9, borderRadius: 5, background: '#FF5A4A', transform: 'rotate(45deg)'}} />}
      </div>
    </AbsoluteFill>
  );
};

const Copia: React.FC<{x: number; y: number; w: number; rot: number; k?: number; e: typeof BUENA}> = ({x, y, w, rot, e}) => {
  const s = (w - 44) / 1080;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 1150 * s + 110, background: '#FDFBF6', transform: `rotate(${rot}deg)`, boxShadow: '0 4px 5px rgba(20,8,2,.35), 14px 30px 44px rgba(20,8,2,.5)', borderRadius: 4}}>
      <div style={{position: 'absolute', left: 22, top: 22, width: 1080 * s, height: 1150 * s, overflow: 'hidden', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.15)'}}>
        <div style={{position: 'absolute', left: 0, top: -560 * s, width: 1080, height: 1920, transform: `scale(${s})`, transformOrigin: '0 0'}}><Escena {...e} panel={false} llena /></div>
      </div>
    </div>
  );
};

export const Luz: React.FC<{withAudio?: boolean}> = ({withAudio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const u = f / fps;
  const t = Math.floor(u * 12 + 0.001) / 12; // el papel se mueve a 12 cuadros por segundo; la luz y la cámara, a 24
  const flash = t < Q.flash ? 1 : 0;
  const vent = tw(u, Q.ventana, Q.ventana + 0.62, 0, 1, E.io);
  const cart = resorte(t, Q.cartulina, 0.6);
  const est = {flash, vent, cart: t < Q.cartulina ? 0 : cart};
  const abre = tw(u, Q.entra, Q.entra + 0.42, 0, 1, E.io);
  const z = lerp(1.0, 1.045, Math.min(1, Math.max(0, (u - Q.entra) / 5)));
  const claro = tw(u, Q.click, Q.click + 0.05, 0, 1, E.out) - tw(u, Q.click + 0.08, Q.click + 0.4, 0, 1, E.out);
  const mitad = 960;
  const baja = 1;
  const fin = u >= Q.click + 0.06;
  const cae = resorte(t, Q.click + 0.1, 0.45);
  return (
    <AbsoluteFill style={{background: '#1B1226'}}>
      {!fin && (
        <>
          {/* foto mala: ocupa la mitad de arriba y después toda la pantalla */}
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: lerp(mitad, 1920, abre), overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${lerp(-610, 0, abre)}px) scale(${lerp(1.01, 1, abre) * z})`, transformOrigin: '50% 62%'}}><Escena {...(u < Q.entra ? MALA : est)} t={u} /></div>
          </div>
          {/* foto buena */}
          {abre < 1 && (
            <div style={{position: 'absolute', left: 0, top: lerp(mitad, 1980, abre) + (1 - baja) * 990, width: 1080, height: 980, overflow: 'hidden', boxShadow: '0 -14px 30px rgba(20,8,2,.55)', borderTop: '16px solid #FFFDF7'}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(-660px) scale(${1.01 + 0.03 * u})`, transformOrigin: '50% 62%'}}><Escena {...BUENA} t={u} panel={false} llena /></div>
            </div>
          )}
          <div style={{opacity: 1 - abre}}>
            {t < Q.mismo && <Tira t={t} a={-1} x={70} y={195} size={104} rot={-2} seed="a">La misma taza.</Tira>}
            <Tira t={t} a={Q.mismo} x={70} y={195} size={104} rot={1} seed="b">El mismo celular.</Tira>
            <Tira t={t} a={Q.cual} x={96} y={885} size={116} rot={-2} seed="c" fondo="#663ADA" color="#fff">¿Cuál comprás?</Tira>
          </div>
          <Marcador d="M985 760 C 990 960 985 1130 930 1290 C 890 1400 800 1500 640 1590 M640 1590 L712 1520 M640 1590 L742 1602" k={tw(t, Q.curva, Q.curva + 0.3, 0, 1, E.io)} color="#663ADA" w={18} />
          {u > Q.entra && <Visor t={t} o={abre} />}
          {u > Q.entra + 0.1 && (
            <>
              <Tira t={t} a={2.85} x={70} y={225} size={74} rot={-1.5} seed="p1" n={1}>Sin flash</Tira>
              <Tira t={t} a={Q.ventana + 0.1} x={70} y={348} size={74} rot={0.8} seed="p2" n={2}>Al lado de una ventana</Tira>
              <Tira t={t} a={Q.cartulina + 0.1} x={70} y={472} size={70} rot={-0.8} seed="p3" n={3}>Cartulina blanca, curvada</Tira>
            </>
          )}
        </>
      )}
      {fin && (
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <Img src={url('mesa.jpg')} style={{position: 'absolute', left: -300, top: -100, width: 1900, height: 2200, objectFit: 'cover', filter: 'brightness(1.05) saturate(1.15)'}} />
          <AbsoluteFill style={{background: 'linear-gradient(115deg, rgba(255,226,170,.42) 0%, rgba(255,226,170,0) 45%, rgba(30,14,20,.5) 100%)', mixBlendMode: 'normal'}} />
          <div style={{transform: `translateX(${(1 - resorte(t, Q.click + 0.35, 0.4)) * -700}px)`}}>
            <Copia x={36} y={800} w={440} rot={-7} e={MALA} />
            <Marcador d="M90 850 C 180 980 300 1120 420 1250 M420 840 C 320 980 200 1110 100 1240" k={tw(t, Q.click + 0.8, Q.click + 1.15, 0, 1, E.io)} color="#E2402F" w={20} />
          </div>
          <div style={{transform: `translateY(${(1 - cae) * -60}px) scale(${lerp(1.7, 1, cae)}) rotate(${(1 - cae) * -5}deg)`, transformOrigin: '65% 58%'}}><Copia x={430} y={740} w={612} rot={3 + 0.3 * Math.sin(u)} e={BUENA} /></div>
          <Tira t={t} a={-1} x={70} y={225} size={74} rot={-1.5} seed="p1" n={1}>Sin flash</Tira>
          <Tira t={t} a={-1} x={70} y={348} size={74} rot={0.8} seed="p2" n={2}>Al lado de una ventana</Tira>
          <Tira t={t} a={-1} x={70} y={472} size={70} rot={-0.8} seed="p3" n={3}>Cartulina blanca, curvada</Tira>
          <Tira t={t} a={Q.lista + 0.45} x={70} y={1506} size={61} rot={-1.2} seed="g" fondo="#663ADA" color="#fff">
            <span style={{display: 'inline-flex', alignItems: 'center', gap: 22}}>
              <svg viewBox="0 0 24 30" width={40} height={50}><path d="M3 2 H21 V28 L12 20.5 L3 28 Z" fill={t > Q.lista + 0.95 ? '#fff' : 'none'} stroke="#fff" strokeWidth={2.6} strokeLinejoin="round" /></svg>Guardalo para tu próxima foto
            </span>
          </Tira>
          {t > Q.mensaje && (
            <div style={{position: 'absolute', right: 66, top: 1268, transform: `scale(${resorte(t, Q.mensaje, 0.35)}) rotate(${-2 + tiembla(t, 'm', 0.3)}deg)`, transformOrigin: '90% 100%', filter: 'drop-shadow(5px 14px 14px rgba(20,10,4,.45))'}}>
              <div style={{background: '#DDF6D2', borderRadius: '34px 34px 6px 34px', padding: '22px 34px 26px', fontFamily: SANS, fontWeight: 600, fontSize: 50, letterSpacing: -1.6, color: '#1B1226'}}>Hola, ¿la tenés en azul?</div>
            </div>
          )}
          {t > Q.lista + 1.3 && (
            <div style={{position: 'absolute', left: 74, top: 1372, display: 'flex', alignItems: 'center', gap: 14, background: '#FFFDF7', padding: '12px 26px 14px 20px', borderRadius: 4, transform: 'rotate(1.5deg)', boxShadow: '5px 12px 16px rgba(20,10,4,.4)'}}>
              <svg viewBox="0 0 48 48" width={66} height={66}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#663ADA" /><path d={ISO_B} stroke="#382078" /></g></svg>
              <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 64, letterSpacing: -2.4, color: '#1B1226'}}>Ítera</span>
            </div>
          )}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: '#fff', opacity: claro}} />
      {f >= 2 && u < 0.2 && <AbsoluteFill style={{background: '#FFF9E8', opacity: 0.85 * (1 - (u - 2 / fps) / 0.12)}} />}
      {withAudio && <Audio src={staticFile(`${D}/fx.wav`)} />}
      {withAudio && <Audio src={staticFile(`${D}/musica.wav`)} volume={0.5} />}
      {withAudio && Object.entries(Q.voz).map(([k, a]) => <Sequence key={k} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/luz/${k}.wav`)} /></Sequence>)}
    </AbsoluteFill>
  );
};
