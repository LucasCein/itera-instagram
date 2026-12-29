// «Las cinco preguntas que deberías hacernos» (21/1): Ítera se sienta en la silla del interrogado. Concepto: CONCEPTO.md.
// La foto es lo que te muestran; la sombra, lo que hay que preguntar; el violeta, Ítera. Fotos: scripts/estudio/preguntas_recortes.py.
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, Grano, ISO_A, ISO_B, SANS, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'Big Shoulders', url: staticFile('fonts/bigshoulders-900.woff2'), weight: '900'});
loadFont({family: 'DM Sans', url: staticFile('fonts/dmsans.woff2'), weight: '100 1000'});
export const PREGUNTAS_DUR = Math.round(Q.dur * 24);
const TIT = '"Big Shoulders", sans-serif';
const K = {crudo: '#EDE4D0', negro: '#0B0A0D', violeta: '#663ADA', hondo: '#382078'};
const MED = {silla: [645, 1300], llave: [652, 1300], valija: [1005, 1000], regadera: [1317, 1000], lupa: [766, 1500], zapa: [807, 1400]} as const;
type Cosa = keyof typeof MED;
type P = [number, number];
const lin = (x: number) => x;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Péndulo que se va frenando. */
const pend = (t: number, amp: number, w = 3.4, fr = 0.5) => amp * Math.cos(t * w) * Math.exp(-t * fr);

/** Un objeto y su sombra real: cada punto se proyecta desde la lámpara. `capa` decide cuál de los dos se dibuja. */
const Objeto: React.FC<{n: Cosa; x: number; y: number; h: number; rot?: number; o?: P; capa: 'foto' | 'sombra'; luz?: P; m?: number; brillo?: number; children?: React.ReactNode}> = ({n, x, y, h, rot = 0, o = [0.5, 0.5], capa, luz = [540, 400], m = 1.5, brillo = 1, children}) => {
  const w = (MED[n][0] * h) / MED[n][1];
  const cuerpo = (
    <div style={{position: 'absolute', left: x - w * o[0], top: y - h * o[1], width: w, height: h, transformOrigin: `${o[0] * 100}% ${o[1] * 100}%`, transform: `rotate(${rot}deg)`}}>
      <Img src={staticFile(`estudio/preguntas/${n}.png`)} style={{width: w, height: h, display: 'block'}} />
      {children}
    </div>
  );
  return capa === 'foto' ? <div style={{position: 'absolute', inset: 0, filter: `brightness(${brillo})`}}>{cuerpo}</div>
    : <div style={{position: 'absolute', inset: 0, transformOrigin: `${luz[0]}px ${luz[1]}px`, transform: `scale(${m})`, filter: 'brightness(0)'}}>{cuerpo}</div>;
};

/** Ítera, la acusada: el isotipo real, en violeta. */
const Iso: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
  <svg viewBox="0 0 48 48" width={s} height={s} style={{position: 'absolute', left: x - s / 2, top: y - s, overflow: 'visible', transformOrigin: '50% 85%', transform: `rotate(${rot}deg)`}}>
    <g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#7C50F0" /><path d={ISO_B} stroke="#4A2BA0" /></g>
  </svg>
);

/** Letra enorme que es sombra sobre la pared y hueco de luz cuando cruza otra sombra. */
const Letra: React.FC<{x?: number; y: number; size: number; children: React.ReactNode; al?: 'center' | 'left'; lh?: number; k?: number; esp?: number; est?: React.CSSProperties}> = ({x = 540, y, size, children, al = 'center', lh = 0.84, k = 1, esp = -0.01, est}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: al === 'center' ? 'translateX(-50%)' : undefined, fontFamily: TIT, fontWeight: 900, fontSize: size, lineHeight: lh, letterSpacing: `${esp}em`, whiteSpace: 'pre', textAlign: al, color: K.crudo, mixBlendMode: 'difference', opacity: k, ...est}}>{children}</div>
);

/** Pared cruda, sombras y letras en un mismo plano de mezcla; objetos encima; la oscuridad deja solo el charco de luz. */
const Escena: React.FC<{luz: P; r: number; sombras: React.ReactNode; letras?: React.ReactNode; children?: React.ReactNode; zoom?: number; centro?: P; brillo?: number}> = ({luz, r, sombras, letras, children, zoom = 1, centro = [540, 960], brillo = 1}) => (
  <AbsoluteFill style={{background: K.negro, transformOrigin: `${centro[0]}px ${centro[1]}px`, transform: `scale(${zoom})`}}>
    <AbsoluteFill style={{isolation: 'isolate', background: K.crudo, overflow: 'hidden'}}>{sombras}{letras}</AbsoluteFill>
    {children}
    <AbsoluteFill style={{background: `radial-gradient(circle at ${luz[0]}px ${luz[1]}px, rgba(255,240,205,${0.16 * brillo}) 0, rgba(11,10,13,0.0) ${r * 0.5}px, rgba(11,10,13,0.18) ${r * 0.94}px, rgba(11,10,13,0.94) ${r}px, ${K.negro} ${r * 1.14}px)`}} />
    {brillo < 1 ? <AbsoluteFill style={{background: K.negro, opacity: 1 - brillo}} /> : null}
  </AbsoluteFill>
);

/** Lámpara de chapa que cuelga de un cable. */
const Lampara: React.FC<{ang: number; largo: number; x?: number; s?: number}> = ({ang, largo, x = 540, s = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    <g transform={`translate(${x} -300) rotate(${ang}) translate(0 ${largo}) scale(${s})`}>
      <defs><linearGradient id="chapa" x1="0" x2="1"><stop offset="0" stopColor="#050506" /><stop offset="0.3" stopColor="#3A373D" /><stop offset="0.42" stopColor="#8D8893" /><stop offset="0.5" stopColor="#2B292F" /><stop offset="1" stopColor="#050506" /></linearGradient>
        <radialGradient id="foco"><stop offset="0" stopColor="#FFF6DC" /><stop offset="0.25" stopColor="#FFE9B0" stopOpacity="0.75" /><stop offset="1" stopColor="#FFE2A0" stopOpacity="0" /></radialGradient></defs>
      <path d="M0 -2400V-120" stroke="#050506" strokeWidth={9 / s} />
      <rect x={-26} y={-128} width={52} height={70} rx={10} fill="url(#chapa)" />
      <path d="M-46 -62H46C70 -10 150 20 176 74H-176C-150 20 -70 -10 -46 -62Z" fill="url(#chapa)" stroke="#050506" strokeWidth={4} />
      <ellipse cx={0} cy={74} rx={176} ry={26} fill="#FFF3CF" /><ellipse cx={0} cy={96} rx={330} ry={210} fill="url(#foco)" />
    </g>
  </svg>
);

const Num: React.FC<{t: number; a: number; n: number}> = ({t, a, n}) => (
  <div style={{position: 'absolute', left: 64, top: 232, width: 108, height: 108, borderRadius: 60, background: K.violeta, color: '#fff', fontFamily: TIT, fontWeight: 900, fontSize: 84, lineHeight: '104px', textAlign: 'center', transform: `scale(${tw(t, a + 0.05, a + 0.3, 0, 1, E.back)})`}}>{n}</div>
);

const Silla: React.FC<{t: number}> = ({t}) => {
  // Arranca con la lámpara ya en el aire: la sombra barre la pared desde el primer cuadro.
  const s = Q.sienta, a = pend(t + 0.2, 20, 3.6, 0.5), acerca = tw(t, s - 0.1, s + 1.1, 0, 1, E.io);
  const luz: P = [540 - a * 30, lerp(520, 640, acerca)], rot = tw(t, s + 0.1, s + 0.5, 0, 1) * Math.sin(Math.min(t - s, 2) * 9) * 3 * Math.exp(-Math.max(0, t - s) * 1.6);
  const px = 540, piso = 1650, h = 900, dos = t > s + 0.15;
  const quien = (capa: 'foto' | 'sombra') => (
    <Objeto n="silla" x={px} y={piso} h={h} o={[0.5, 1]} capa={capa} luz={luz} m={1.42}><Iso x={223} y={398} s={330} rot={rot} /></Objeto>
  );
  return (
    <Escena luz={[luz[0], 960]} r={lerp(1010, 860, acerca)} zoom={lerp(1.02 + tw(t, 1.86, 2.02, 0, 0.035, E.out), 1.16, acerca)} centro={[540, 1000]} sombras={quien('sombra')}
      letras={dos ? <Letra y={372} size={tw(t, s + 0.15, s + 0.4, 520, 330)}>{'5'}<span style={{fontSize: 158}}>{' PREGUNTAS'}</span></Letra>
        : <Letra y={330} size={200}>{'DESCONFIÁ\nDE NOSOTROS'}</Letra>}>
      {quien('foto')}
      <Lampara ang={a} largo={lerp(460, 520, acerca)} />
    </Escena>
  );
};

const Llave: React.FC<{t: number}> = ({t}) => {
  const a = Q.codigo, g = Q.gira, luz: P = [lerp(120, 420, tw(t, a, a + 3.6, 0, 1, E.io)), 380];
  const rot = -14 + tw(t, a, a + 0.5, -40, 0) + tw(t, g, g + 0.3, 0, 90, E.back) + tw(t, g + 0.75, g + 1.0, 0, 14, E.io);
  const d = {n: 'llave' as const, x: 560, y: 1180, h: 760, rot, o: [0.5, 0.3] as P, luz, m: 1.55};
  return (
    <Escena luz={[520, 900]} r={1030} zoom={tw(t, a, g + 1.7, 1, 1.07, lin)} sombras={<Objeto {...d} capa="sombra" />}
      letras={<><Letra y={350} size={150}>¿DE QUIÉN ES</Letra><Letra y={478} size={236}>EL CÓDIGO?</Letra>
        {t > g ? <Letra y={1500} size={128} k={tw(t, g + 0.1, g + 0.3)} lh={0.92}>{'SON LAS LLAVES\nDE TU SISTEMA'}</Letra> : null}</>}>
      <Objeto {...d} capa="foto" /><Num t={t} a={a} n={1} />
    </Escena>
  );
};

const Valija: React.FC<{t: number}> = ({t}) => {
  // La valija se va dando pasos y su sombra queda: adentro está la pregunta.
  const a = Q.voy, p = Q.parte, k = Math.max(0, t - p - 0.55), paso = Math.abs(Math.sin(k * 8.5));
  const ent = tw(t, a, a + 0.32, -520, 0), cae = t > a + 0.3 && t < a + 0.5 ? Math.sin((t - a - 0.3) * 15) * 12 : 0;
  const x = 540 + k * k * 260 + k * 190, y = 1590 + ent - paso * 62, rot = Math.sin(k * 8.5) * 9 * Math.min(1, k * 5), luz: P = [400, 1250];
  const base = {n: 'valija' as const, h: 640, o: [0.5, 1] as P, luz, m: 1.62};
  return (
    <Escena luz={[540, 930]} r={1010} zoom={1.02} sombras={<Objeto {...base} x={540} y={1590 + ent} capa="sombra" />}
      letras={<><Letra y={372} size={140}>SI MAÑANA ME VOY</Letra><Letra x={600} y={985} size={262} k={tw(t, p + 0.5, p + 0.6)} lh={0.86}>{'¿QUÉ ME\nLLEVO?'}</Letra></>}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${cae}px)`}}><Objeto {...base} x={x} y={y} rot={rot} capa="foto" /></div><Num t={t} a={a} n={2} />
    </Escena>
  );
};

const Regadera: React.FC<{t: number}> = ({t}) => {
  // Riega las letras y crecen de a una.
  const a = Q.mantiene, r = Q.riega, luz: P = [240, 260], k = tw(t, r, r + 0.4, 0, 1, E.io), x = lerp(330, 560, tw(t, r + 0.2, r + 2.1, 0, 1, E.io));
  const d = {n: 'regadera' as const, x: x + tw(t, a, a + 0.4, -700, 0), y: 880, h: 520, rot: k * 34, luz, m: 1.3};
  const pico: P = [d.x + 265 * Math.cos(0.36) , d.y + 210], pal = 'MANTIENE?';
  return (
    <Escena luz={[540, 900]} r={1030} sombras={<><Objeto {...d} capa="sombra" />
      {t > r + 0.3 ? Array.from({length: 46}, (_, i) => {
        const nace = r + 0.3 + i * 0.045, v = t - nace;
        if (v < 0 || v > 0.62) return null;
        const gx = pico[0] + (random(`g${i}`) - 0.3) * 120 + v * 170, gy = pico[1] + v * 260 + v * v * 1500;
        return <div key={i} style={{position: 'absolute', left: gx, top: gy, width: 11, height: 44, borderRadius: 9, background: '#000', transform: `rotate(${-14 + v * 12}deg)`}} />;
      }) : null}</>}
      letras={<><Letra y={330} size={176} al="left" x={210}>¿QUIÉN LO</Letra>
        <Letra y={1345} size={236} esp={0}>{pal.split('').map((c, i) => {
          const b = r + 0.55 + i * 0.17, s = tw(t, b, b + 0.55, 0.1, 1, E.back);
          return <span key={i} style={{display: 'inline-block', transformOrigin: '50% 84%', transform: `scaleY(${s * (i % 2 ? 1.22 : 1)}) rotate(${(1 - s) * 7}deg)`}}>{c}</span>;
        })}</Letra><div style={{position: 'absolute', left: 0, right: 0, top: 1545, height: 14, background: '#000'}} /></>}>
      <Objeto {...d} capa="foto" /><Num t={t} a={a} n={3} />
    </Escena>
  );
};

const CHICA = ['no incluye los cambios', 'no incluye el dominio', 'no incluye cargar los productos', 'no incluye el soporte', 'no incluye la capacitación', 'no incluye el correo', 'no incluye las actualizaciones', 'no incluye los datos viejos'];
const Papel: React.FC = () => (
  <div style={{position: 'absolute', left: 60, top: 716, width: 960, fontFamily: SANS, fontWeight: 600, fontSize: 21, lineHeight: '34px', color: K.negro, textAlign: 'justify'}}>
    {Array.from({length: 100}, (_, i) => CHICA[(i * 5 + Math.floor(i / 8) * 3) % 8]).join(' · ')}
  </div>
);
const FRASES = ['no incluye\nlos cambios', 'no incluye\nel dominio', 'no incluye\nel soporte', 'no incluye\nel correo', 'no incluye\nla carga', 'apareció en\nla factura'];
const Lupa: React.FC<{t: number}> = ({t}) => {
  const a = Q.incluye, f = Q.factura, k = tw(t, a + 0.25, f + 1.6, 0, 1, E.io);
  const cx = lerp(300, 640, k) + Math.sin(k * 9) * 120 + tw(t, a, a + 0.4, 900, 0), cy = lerp(960, 1220, k) + Math.sin(k * 6) * 70, R = 268;
  const d = {n: 'lupa' as const, x: cx, y: cy, h: (R * 2 * 1500) / 766 / 0.885, rot: -28, o: [0.5, 0.249] as P, luz: [200, 300] as P, m: 1.12};
  return (
    <Escena luz={[540, 960]} r={1060} sombras={<><Papel /><Objeto {...d} capa="sombra" /></>}
      letras={<Letra y={330} size={196} al="center" x={590} lh={0.86}>{'¿QUÉ NO\nINCLUYE?'}</Letra>}>
      <div style={{position: 'absolute', left: cx - R, top: cy - R, width: R * 2, height: R * 2, borderRadius: '50%', overflow: 'hidden', background: '#FBF6EA'}}>
        {[-1, 0, 1].map((j) => {
          const u = t > f - 0.1 ? FRASES.length - 1 : Math.min(FRASES.length - 2, Math.floor((t - a) / 0.42)), i = u + j;
          if (i < 0 || i >= FRASES.length || (j === 1 && u === FRASES.length - 1)) return null;
          const giro = t > f - 0.1 ? tw(t, f - 0.1, f + 0.15) : u === FRASES.length - 2 && t - a > (u + 1) * 0.42 ? 1 : tw((t - a) % 0.42, 0, 0.16);
          return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: R - 88 + (j + 1 - giro) * 330, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 76, lineHeight: '88px', letterSpacing: -2.5, color: K.negro, whiteSpace: 'pre'}}>{FRASES[i]}</div>;
        })}
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: 'inset 0 0 70px rgba(20,12,40,0.45)', background: 'linear-gradient(130deg, rgba(255,255,255,0.55) 8%, rgba(255,255,255,0) 32%)'}} />
      </div>
      <Objeto {...d} capa="foto" brillo={1.05} /><Num t={t} a={a} n={4} />
    </Escena>
  );
};

const Zapa: React.FC<{t: number}> = ({t}) => {
  // Se prueba como un zapato: pisa y aplasta el «antes».
  const a = Q.pruebo, p = Q.pisa, baja = tw(t, p - 0.16, p, 0, 1, E.in), sube = tw(t, p + 0.42, p + 0.7, 0, 1, E.io), baja2 = tw(t, p + 0.9, p + 1.02, 0, 1, E.in);
  const aire = 1 - baja + sube - baja2, y = 1395 - aire * 420, rot = 58 - aire * 40, aplasta = t < p ? 1 : 1 - 0.42 * (1 - sube * 0.75) - baja2 * 0.0 - (t > p + 1.02 ? 0.32 : 0);
  const luz: P = [780, 250], d = {n: 'zapa' as const, x: 540 + tw(t, a, a + 0.4, 700, 0), y, h: 800, rot, luz, m: 1.28};
  const tie = [p, p + 1.02].reduce((s, c) => s + (t > c && t < c + 0.25 ? Math.sin((t - c) * 70) * 14 * (1 - (t - c) / 0.25) : 0), 0);
  return (
    <Escena luz={[540, 930]} r={1040} sombras={<Objeto {...d} capa="sombra" />}
      letras={<><Letra y={350 + tie} size={184} x={590} lh={0.86}>{'¿CÓMO LO\nPRUEBO'}</Letra>
        <Letra y={1470} size={348} est={{transformOrigin: '50% 88%', transform: `translateX(-50%) scale(${1 + (1 - aplasta) * 0.24}, ${aplasta})`}}>ANTES?</Letra></>}>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${tie}px)`}}><Objeto {...d} capa="foto" /></div><Num t={t} a={a} n={5} />
    </Escena>
  );
};

const LISTA = ['¿De quién es el código?', 'Si me voy, ¿qué me llevo?', '¿Quién lo mantiene?', '¿Qué no incluye?', '¿Cómo lo pruebo antes?'];
const Cierre: React.FC<{t: number}> = ({t}) => {
  // La lámpara vuelve a la silla; después la pared queda como hoja para guardar.
  const v = Q.vuelve, l = Q.lista, a = pend(t - v, 9, 3.2, 0.7), baja = tw(t, l - 0.35, l + 0.35, 0, 1, E.io), luz: P = [540 - a * 30, 560];
  const quien = (capa: 'foto' | 'sombra') => <Objeto n="silla" x={lerp(540, 540, baja)} y={lerp(1650, 1770, baja)} h={lerp(900, 430, baja)} o={[0.5, 1]} capa={capa} luz={luz} m={lerp(1.42, 1.1, baja)}><Iso x={(645 * lerp(900, 430, baja)) / 1300 / 2} y={lerp(398, 190, baja)} s={lerp(330, 158, baja)} /></Objeto>;
  return (
    <Escena luz={[540 - a * 20, 960]} r={lerp(940, 1300, baja)} zoom={1.02} centro={[540, 1100]} sombras={quien('sombra')}
      letras={baja < 0.4 ? <Letra y={345} size={212} k={1 - tw(t, l - 0.35, l - 0.1)}>{'SIN MIRAR\nAL COSTADO'}</Letra> : null}>
      {quien('foto')}
      {t > l - 0.1 ? (
        <div style={{position: 'absolute', left: 84, right: 60, top: 300}}>
          <div style={{fontFamily: TIT, fontWeight: 900, fontSize: 132, lineHeight: 0.88, color: K.negro, opacity: tw(t, l, l + 0.25)}}>{'PARA TU PRÓXIMA REUNIÓN'}</div>
          {LISTA.map((s, i) => (
            <div key={s} style={{display: 'flex', alignItems: 'center', gap: 26, marginTop: i ? 24 : 46, opacity: tw(t, l + 0.25 + i * 0.13, l + 0.4 + i * 0.13), transform: `translateX(${tw(t, l + 0.25 + i * 0.13, l + 0.6 + i * 0.13, -50, 0)}px)`}}>
              <div style={{flex: 'none', width: 74, height: 74, borderRadius: 40, background: K.violeta, color: '#fff', fontFamily: TIT, fontWeight: 900, fontSize: 58, lineHeight: '71px', textAlign: 'center'}}>{i + 1}</div>
              <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 66, letterSpacing: -2, color: K.negro}}>{s}</div>
            </div>
          ))}
        </div>
      ) : null}
      {baja < 1 ? <div style={{position: 'absolute', inset: 0, transform: `translateY(${-baja * 700}px)`}}><Lampara ang={a} largo={460} /></div> : null}
      {t > l + 1 ? <div style={{position: 'absolute', left: 690, top: 1600, fontFamily: SANS, fontWeight: 700, fontSize: 76, letterSpacing: -3, color: K.negro, opacity: tw(t, l + 1, l + 1.3)}}>Ítera</div> : null}
    </Escena>
  );
};

export const Preguntas: React.FC = () => {
  const t = useCurrentFrame() / 24;
  const cortes = [Q.codigo, Q.voy, Q.mantiene, Q.incluye, Q.pruebo, Q.vuelve];
  const Plano = [Silla, Llave, Valija, Regadera, Lupa, Zapa, Cierre][cortes.filter((c) => t >= c).length];
  // Cada pregunta entra con el chasquido de la lámpara: dos cuadros a oscuras y uno pasado de luz.
  const c = cortes.reduce((s, x) => (t >= x - 0.05 && t < x + 0.2 ? x : s), -9), d = t - c;
  return (
    <AbsoluteFill style={{background: K.negro}}>
      <Plano t={t} />
      {c > 0 ? <AbsoluteFill style={{background: d < 0.035 ? K.negro : '#FFF1CC', opacity: d < 0.035 ? 1 : Math.max(0, 0.75 - (d - 0.035) * 6)}} /> : null}
      <Grano opacidad={0.1} />
    </AbsoluteFill>
  );
};
