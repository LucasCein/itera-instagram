// «Tres minutos menos»: la espera en una parada de Londres contada como un afiche litográfico que se mueve. Datos: ver CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {E, ISO_A, ISO_B, SANS, tw} from '../lib';
import {Bus, F, K, O, P, Perro, Persona, Puntos, R} from './dibujo';

export const PARADA_DUR = 734;
// Comienzo de cada tramo (la voz arranca un pelo después).
export const T = {doce: 5.0, cartel: 8.15, giro: 14.35, frase: 20.25, aca: 24.0, nuestro: 27.75};
const PISO = 1655;

// ------------------------------------------------------------------ la calle
const Casas: React.FC<{x: number; tono?: number; noche?: number; t: number}> = ({x, noche = 0, t}) => {
  const cs = ['#B9694A', '#D8B98C', '#8F5A48', '#C98B5E', '#A9684E', '#D3A878'];
  return (
    <g transform={`translate(${x} 0)`}>
      {Array.from({length: 9}, (_, i) => {
        const X = i * 262 - 300, h = 760 + ((i * 137) % 5) * 34, y = PISO - 60 - h;
        return (
          <g key={i}>
            <F d={R(X + 34, y - 118, 64, 130)} c="#7B4636" b={[X + 34, y - 118, 64, 130]} s={[180, .8]} />{[0, 1].map((k) => <path key={k} d={R(X + 38 + k * 30, y - 146, 22, 32, 4)} fill="#D08B5A" />)}
            <F d={`M${X} ${y + 8} L${X + 131} ${y - 96} L${X + 262} ${y + 8}Z`} c="#4B4F63" b={[X, y - 96, 262, 104]} s={[20, .7]} />
            <F d={R(X, y, 262, h + 20)} c={cs[i % 6]} b={[X, y, 262, h]} s={[180, .75, .8]} l={[90, .22]}>
              {Array.from({length: 24}, (_, k) => <path key={k} d={`M${X} ${y + 20 + k * 36} H${X + 262}`} stroke="#5A2F28" strokeWidth={2} opacity={.18} />)}
            </F>
            <path d={R(X - 6, y - 4, 274, 20)} fill="#EAD7B2" />
            {[0, 1, 2].map((f) => [0, 1].map((c) => {
              const wx = X + 42 + c * 104, wy = y + 66 + f * 210, on = ((i * 5 + f * 3 + c) % 4) < 1 + noche * 2;
              return <g key={f + '_' + c}><path d={R(wx - 9, wy - 14, 92, 152)} fill="#EAD7B2" /><F d={R(wx, wy, 74, 130)} c={on ? '#F5C869' : '#54708A'} b={[wx, wy, 74, 130]} s={[40, .6]} /><path d={`M${wx + 37} ${wy} V${wy + 130} M${wx} ${wy + 65} H${wx + 74}`} stroke="#EAD7B2" strokeWidth={7} /><path d={R(wx - 14, wy + 132, 102, 13)} fill="#D9C196" /></g>;
            }))}
          </g>
        );
      })}
      <g opacity={.5}>{[0, 1, 2].map((i) => {const k = (t * .12 + i / 3) % 1; return <circle key={i} cx={260 + k * 90} cy={610 - k * 190} r={18 + k * 46} fill={K.crema} opacity={(1 - k) * .8} />;})}</g>
    </g>
  );
};
const Vereda: React.FC = () => (
  <g>
    <F d={`M-40 ${PISO - 62} H1120 V${PISO + 34} H-40Z`} c="#B7B3A2" b={[-40, PISO - 62, 1160, 96]} s={[90, .5]}>{Array.from({length: 9}, (_, i) => <path key={i} d={`M${i * 150 - 60} ${PISO - 62} l-46 100`} stroke="#6F7178" strokeWidth={4} opacity={.6} />)}</F>
    <F d={`M-40 ${PISO + 34} H1120 V${PISO + 66} H-40Z`} c="#DED5BD" b={[-40, PISO + 34, 1160, 32]} s={[90, .6]} />
    <F d={`M-40 ${PISO + 66} H1120 V1960 H-40Z`} c="#45506A" b={[-40, PISO + 66, 1160, 340]} s={[-90, .7]} l={[90, .22, .5]}><path d={`M-40 ${PISO + 190} H1120`} stroke={K.crema} strokeWidth={13} strokeDasharray="150 90" opacity={.75} /></F>
  </g>
);
const Lluvia: React.FC<{t: number; o?: number}> = ({t, o = 1}) => (
  <g opacity={o}>{Array.from({length: 70}, (_, i) => {const x = (i * 197) % 1240, y = ((i * 331) % 1900 + t * 1500 * (.8 + (i % 5) * .09)) % 1960; return <path key={i} d={`M${x} ${y} l-14 58`} stroke={K.crema} strokeWidth={3.4} opacity={.34} strokeLinecap="round" />;})}
    {Array.from({length: 12}, (_, i) => {const k = (t * 1.6 + i * .37) % 1; return <ellipse key={'c' + i} cx={(i * 263) % 1080} cy={PISO + 90 + ((i * 71) % 220)} rx={8 + k * 34} ry={2 + k * 8} fill="none" stroke={K.crema} strokeWidth={3} opacity={(1 - k) * .5} />;})}</g>
);
/** El poste. `cartel` 0..1: el tablero de luces baja y se prende. */
const Poste: React.FC<{x: number; cartel?: number; paso?: number; lineas?: string[]; hasta?: number; cola?: React.ReactNode}> = ({x, cartel = 0, paso = 12.6, lineas = [], hasta = 0}) => (
  <g transform={`translate(${x} ${PISO})`}>
    <ellipse cx={6} cy={4} rx={60} ry={9} fill={K.negro} opacity={.4} />
    <F d={R(-11, -1100, 22, 1100, 8)} c={K.verde} b={[-11, -1100, 22, 1100]} s={[180, .8]} />
    <F d={R(-80, -800, 160, 104, 16)} c={K.rojo} b={[-80, -800, 160, 104]} s={[180, .6]} /><path d={R(-68, -788, 136, 80, 9)} fill="none" stroke={K.crema} strokeWidth={6} />
    <text x={0} y={-731} textAnchor="middle" fontFamily="DM Sans" fontWeight={800} fontSize={46} fill={K.crema} letterSpacing={3}>BUS</text>
    {cartel > 0 && <g transform={`translate(0 ${-262 - (1 - cartel) * 620})`}>
      
      <F d={R(-24, -830, 690, 256, 22)} c="#20242F" b={[-24, -830, 690, 256]} l={[90, .35, .5]} /><path d={R(-2, -808, 646, 212, 10)} fill="#120D0A" />
      <g transform="translate(32 -778)"><Puntos lineas={lineas} cols={Math.floor(590 / paso)} paso={paso} hasta={hasta} /></g>
      <path d={R(-2, -808, 646, 212, 10)} fill="url(#brilloLed)" />
    </g>}
  </g>
);

// ------------------------------------------------------------------ rótulo impreso: franja crema de arriba
const Rotulo: React.FC<{t: number; a: number; b: number; l1: string; l2: string; s1?: number; s2?: number; c2?: string}> = ({t, a, b, l1, l2, s1 = 58, s2 = 118, c2 = K.rojo}) => {
  if (t < a || t >= b) return null;
  const sale = tw(t, b - .16, b, 0, 1, E.in);
  const e = (d: number): React.CSSProperties => ({transform: `translateY(${tw(t, a + d, a + d + .34, 110, 0) - sale * 110}%)`, whiteSpace: 'nowrap'});
  return (
    <div style={{position: 'absolute', left: 84, top: 186, width: 912, textAlign: 'center', fontFamily: SANS, fontWeight: 800}}>
      <div style={{overflow: 'hidden', height: s1 * 1.24}}><div style={{...e(0), fontSize: s1, letterSpacing: s1 * .03, color: K.noche, lineHeight: 1.2}}>{l1}</div></div>
      <div style={{overflow: 'hidden', height: s2 * 1.12, marginTop: 2}}><div style={{...e(.09), fontSize: s2, letterSpacing: -s2 * .035, color: c2, lineHeight: 1.08}}>{l2}</div></div>
    </div>
  );
};
const Marco: React.FC<{alto?: number}> = ({alto = 466}) => (
  <svg width={1080} height={1920} style={{position: 'absolute'}}>
    <path fillRule="evenodd" d={`M0 0H1080V1920H0Z M38 ${alto + 24} Q38 ${alto} 62 ${alto} H1018 Q1042 ${alto} 1042 ${alto + 24} V1858 Q1042 1882 1018 1882 H62 Q38 1882 38 1858Z`} fill={K.crema} />
    <path d={`M38 ${alto + 24} Q38 ${alto} 62 ${alto} H1018 Q1042 ${alto} 1042 ${alto + 24} V1858 Q1042 1882 1018 1882 H62 Q38 1882 38 1858Z`} fill="none" stroke={K.noche} strokeWidth={7} />
  </svg>
);
const Iso: React.FC<{x: number; y: number; k: number; a?: string; b?: string}> = ({x, y, k, a = '#663ADA', b = '#382078'}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke={a} /><path d={ISO_B} stroke={b} /></g>
);
/** Reloj de calle: la cuña roja marca la espera que la gente decía sentir. */
const Reloj: React.FC<{min: number; a: number}> = ({min, a}) => {
  const g = (min / 60) * 360 * 5, r = 84, q = (g * Math.PI) / 180; // la escala va por cinco para que la cuña se lea
  return (
    <g transform={`translate(912 690) scale(${a})`}>
      <path d="M0 0 H150" stroke={K.negro} strokeWidth={16} /><F d={O(0, 0, 112)} c={K.verde} b={[-112, -112, 224, 224]} s={[180, .8]} /><F d={O(0, 0, 95)} c="#FFF3D8" b={[-95, -95, 190, 190]} s={[180, .3]} />
      <path d={`M0 0 V${-r} A${r} ${r} 0 ${g > 180 ? 1 : 0} 1 ${r * Math.sin(q)} ${-r * Math.cos(q)}Z`} fill={min < 9.5 && min > 8 ? K.mostaza : K.rojo} />
      {Array.from({length: 12}, (_, i) => <path key={i} d="M0 -90 V-76" stroke={K.noche} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
      <path d="M0 14 V-82" stroke={K.noche} strokeWidth={10} strokeLinecap="round" transform={`rotate(${g})`} /><circle r={12} fill={K.noche} />
    </g>
  );
};

const FILA: [number, 0 | 1 | 2 | 3][] = [[330, 0], [545, 1], [735, 2], [905, 3]];
const Fila: React.FC<{t: number; a: (i: number) => object; perro?: number; dx?: number}> = ({t, a, perro = 0, dx = 0}) => (
  <g>{FILA.map(([x, q], i) => <g key={q} transform={`translate(${x + dx} ${PISO})`}><Persona q={q} t={t} a={a(i)} /></g>)}<g transform={`translate(${610 + dx} ${PISO + 24})`}><Perro t={t} sienta={perro} /></g></g>
);

export const Parada: React.FC = () => {
  const f = useCurrentFrame(), t = f / 24;
  const mano = (k: number, amp: number) => [Math.sin(Math.floor(t * 8) * 91.7 + k) * amp, Math.cos(Math.floor(t * 8) * 57.3 + k) * amp] as P; // temblor de imprenta, a 8 por segundo
  const [jx, jy] = mano(0, .9);
  // El colectivo pasa por delante en el gancho y tapa los cambios de escena.
  const pasa = (a: number, dur: number, desde = -1700, hasta = 1200) => (t > a && t < a + dur ? desde + ((t - a) / dur) * (hasta - desde) : null);
  const x1 = t < 1.25 ? -560 + t * 1500 + t * t * 120 : null;
  const x2 = pasa(T.giro + 3.1, 2.3, -1650, 1250);
  const luz = tw(t, T.cartel + .75, T.cartel + 1.15);
  const N = 12 - tw(t, T.cartel + 3.4, T.cartel + 4.2, 0, 3.3, E.io) - .1;
  let escena: React.ReactNode;
  if (t < T.giro) {
    const espera = tw(t, T.doce + .2, T.doce + 2.5, 0, 1, E.io);
    const cartel = tw(t, T.cartel + .1, T.cartel + .62, 0, 1, E.back);
    const deNoche = espera * (1 - luz * .5);
    const zoom = tw(t, 0, 4.9, 1.0, 1.07, E.io) + tw(t, T.doce, T.doce + .5, 0, .05) ;
    // Planos cortos mientras esperan: [desde, x, y, escala]. Sin ellos la fila quedaba cinco segundos igual.
    const PL: [number, number, number, number][] = [[0, 540, 1300, 1], [1.6, 345, 1010, 1.8], [2.55, 745, 960, 1.75], [3.45, 640, 1455, 1.7], [4.3, 540, 1300, 1], [T.cartel + 4.55, 640, 960, 1.55]];
    const pl = PL.filter((q) => t >= q[0]).pop()!, corto = pl[3] > 1, zk = corto ? pl[3] * (1 + (t - pl[0]) * .045) : zoom;
    escena = (
      <g transform={corto ? `translate(540 1130) scale(${zk}) translate(${-pl[1]} ${-pl[2]})` : `translate(540 1300) scale(${zoom}) translate(-540 -1300)`}>
        <F d="M-60 0 H1140 V1960 H-60Z" c={t > T.doce ? '#8FA6AE' : K.cielo} b={[-60, 300, 1200, 1300]} s={[90, .35 + deNoche * .5]} l={[-90, .5, .6]} />
        {t < T.doce && <Casas x={-20 - t * 10} t={t} />}
        {t >= T.doce && <>
          <g opacity={.34}><Casas x={-70} noche={1} t={t} /></g>
          <path d="M-60 300 H1140 V1600 H-60Z" fill={K.azul} opacity={.3 + deNoche * .28} />
          <Reloj min={t < T.cartel + 3.4 ? tw(t, T.doce + .25, T.doce + 2.3, 0, 11.9, E.io) : N} a={tw(t, T.doce, T.doce + .3, 0, 1, E.back)} />
        </>}
        <Vereda />
        {t >= T.cartel && <ellipse cx={560} cy={PISO + 10} rx={620} ry={120} fill={K.ambar} opacity={luz * .3} />}
        <Poste x={142} cartel={t > T.cartel ? cartel : 0} lineas={['29   4 MIN', '7    9 MIN']} hasta={(t - T.cartel - .7) * 90} />
        <Fila t={t} perro={espera * (1 - luz)} a={(i) => ({
          pie: t > 1 && t < T.cartel + .8 && i !== 1 ? 1 : 0, gira: Math.sin(t * 1.6 + i * 2.1) * (1 - luz) + luz * (i === 3 ? 2 : 1.5), tela: espera * (1 - luz) * (1 + Math.sin(t * 5)),
          barba: espera * (1 - tw(t, T.cartel + 1 + i * .12, T.cartel + 1.35 + i * .12)), luz: luz * .9, feliz: tw(t, T.cartel + 1.2 + i * .1, T.cartel + 1.5 + i * .1)})} />
        <Lluvia t={t} o={1 - luz * .8} />
        {x1 !== null && <g transform={`translate(${x1} ${PISO + 200 + Math.sin(t * 30) * 4}) scale(1.12)`}><Bus rueda={t * 520} t={t} /></g>}
      </g>
    );
  } else if (t < T.frase) {
    // Los colectivos, peor que antes: uno humea y los demás hacen cola; la gente, contenta.
    const k = t - T.giro;
    escena = (
      <g transform={k > 1.35 && k < 2.6 ? `translate(540 1230) scale(${1.75 + k * .05}) translate(-790 ${-1560 + Math.sin(t * 40) * 2})` : `translate(540 1300) scale(${1.03 + k * .008}) translate(-540 -1300)`}>
        <F d="M-60 0 H1140 V1960 H-60Z" c="#E8B765" b={[-60, 300, 1200, 1300]} s={[-90, .3]} l={[90, .5, .6]} />
        <circle cx={800} cy={760} r={150} fill="#F6D58C" />
        <g transform="translate(0 -40)" opacity={.92}><Casas x={-150 - k * 7} t={t} /></g>
        {t < T.giro + 3.35 && <g><Vereda />
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-1950 + i * 980 + Math.min(k, 1.1) * 60} ${PISO + 88 + Math.abs(Math.sin(k * 12 + i)) * (i === 2 ? 5 : 2)}) rotate(${i === 2 ? 1.6 : 0}) scale(.62)`}><Bus rueda={Math.min(k, 1.1) * 60} t={t + i} roto={i === 2} linea={['7', '14', '29'][i]} /></g>)}</g>}
        {t >= T.giro + 3.35 && <g><Vereda /><Poste x={142} cartel={1} lineas={['29   2 MIN', '7    7 MIN']} hasta={99} />
          <Fila t={t} a={(i) => ({feliz: 1, gira: Math.sin(t * 5 + i) * .5, luz: .8})} />
          </g>}
        {x2 !== null && <g transform={`translate(${x2} ${PISO + 200}) scale(1.12)`}><Bus rueda={t * 500} t={t} roto /></g>}
      </g>
    );
  } else if (t < T.aca) {
    // Primer plano: la cara a oscuras hasta que se prende el cartel.
    const on = tw(t, T.frase + 1.25, T.frase + 1.4);
    escena = (
      <g>
        <path d="M0 0H1080V1920H0Z" fill={K.noche} />
        <F d="M0 460 H1080 V1900 H0Z" c={on > .5 ? '#3A3F66' : K.noche} b={[0, 460, 1080, 1440]} l={[180, on * .5, .9]} s={[0, .5]} />
        <g transform={`translate(${640 + (t - T.frase) * 8} 2870) scale(2.35)`}><Persona q={1} t={t} a={{luz: on * 1.3, feliz: tw(t, T.frase + 1.7, T.frase + 1.95), gira: on * .6}} /></g>
        <path d="M0 460 H1080 V1900 H0Z" fill={K.noche} opacity={.62 * (1 - on)} />
        <g opacity={.25 + on * .75}><path d={R(-40, 500, 640, 330, 26)} fill="#20242F" /><path d={R(-20, 522, 598, 286, 14)} fill="#120D0A" /><g transform="translate(110 572)"><Puntos lineas={['4 MIN']} cols={25} paso={19} hasta={on > .1 ? 99 : -1} /></g></g>
        <Lluvia t={t} o={.6} />
      </g>
    );
  } else {
    // Acá: el cliente en su parada, que es la puerta de su casa.
    const k = t - T.aca, n = t - T.nuestro;
    const c2 = tw(n, .05, .55, 0, 1, E.back);
    escena = (
      <g transform={`translate(540 1300) scale(${1.02 + k * .006}) translate(-540 -1300)`}>
        <F d="M-60 0 H1140 V1960 H-60Z" c="#D98F62" b={[-60, 300, 1200, 1300]} s={[180, .55]} l={[0, .5, .6]}>{Array.from({length: 34}, (_, i) => <path key={i} d={`M-60 ${470 + i * 36} H1140`} stroke="#8A4B34" strokeWidth={3} opacity={.32} />)}</F>
        {/* la puerta */}
        <g transform={`translate(0 ${PISO - 1560})`}><path d={R(610, 720, 370, 800, 14)} fill={K.crema} /><F d={R(640, 752, 310, 768, 8)} c={K.verde} b={[640, 752, 310, 768]} s={[180, .8]} l={[0, .4, .5]}>{[[668, 790, 116, 300], [806, 790, 116, 300], [668, 1130, 116, 320], [806, 1130, 116, 320]].map(([x, y, w, h]) => <path key={x + '_' + y} d={R(x, y, w, h, 8)} fill="none" stroke="#1B4038" strokeWidth={8} />)}</F>
        <circle cx={668} cy={1112} r={15} fill={K.mostaza} /><path d={R(760, 660, 70, 48, 8)} fill={K.noche} /><text x={795} y={697} textAnchor="middle" fontFamily="DM Sans" fontWeight={800} fontSize={36} fill={K.crema}>214</text>
        <F d={R(560, 1506, 470, 54, 8)} c="#DCCFB0" b={[560, 1506, 470, 54]} s={[90, .6]} /></g>
        <Vereda />
        <g transform={`translate(0 ${PISO - 1560})`}>        <F d="M20 1240 Q40 1140 84 1160 Q120 1090 160 1170 Q210 1150 214 1250 L196 1360 H38Z" c={K.verdeL} b={[20, 1090, 194, 270]} s={[180, .8]} /><F d="M34 1350 H200 L180 1560 H54Z" c="#B65A36" b={[34, 1350, 166, 210]} s={[180, .8]} /></g>
        {n < 0 && <g transform={`translate(560 ${PISO})`}><Persona q={2} t={t} a={{pie: 1, gira: Math.sin(t * 2.4) * 1.3, tela: 1}} /></g>}
        {n >= 0 && <g transform={`translate(560 ${PISO})`}><Persona q={2} t={t} a={{gira: 1.6, luz: 1, feliz: tw(n, .7, .95)}} /></g>}
        {n < 0 && [['¿Y mi pedido?', 60, 690, .25], ['¿Ya salió?', 96, 840, .95], ['¿Hoy llega?', 48, 980, 1.55]].map(([s, x, y, d]) => {const e = tw(k, d as number, (d as number) + .3, 0, 1, E.back); return e > 0 && <g key={s as string} transform={`translate(${x} ${y}) scale(${e})`}><path d={`${R(0, 0, (s as string).length * 30 + 70, 112, 34)} M${(s as string).length * 30 - 30} 108 l64 46 l-14 -56Z`} fill={K.crema} stroke={K.noche} strokeWidth={6} /><text x={36} y={75} fontFamily="DM Sans" fontWeight={800} fontSize={54} fill={K.noche} letterSpacing={-1}>{s}</text></g>;})}
        {n >= 0 && <Poste x={270} cartel={c2} paso={10.3} lineas={['EN CAMINO', 'LLEGA 17:40']} hasta={(n - .45) * 80} />}
        {n >= 0 && <ellipse cx={560} cy={PISO + 10} rx={560} ry={90} fill={K.ambar} opacity={tw(n, .5, .9) * .28} />}
      </g>
    );
  }
  return (
    <AbsoluteFill style={{background: K.crema}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', transform: `translate(${jx}px,${jy}px)`}}>
        <defs><linearGradient id="brilloLed" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFF" stopOpacity={.16} /><stop offset=".4" stopColor="#FFF" stopOpacity={0} /></linearGradient></defs>
        {escena}
      </svg>
      <Marco />
      <Rotulo t={t} a={-1} b={T.doce} l1="EL MISMO COLECTIVO" l2="Menos espera" />
      <Rotulo t={t} a={T.doce} b={T.cartel} l1="ANTES DECÍAN QUE ESPERABAN" l2="12 minutos" s1={52} />
      <Rotulo t={t} a={T.cartel} b={T.cartel + 3.4} l1="PUSIERON UN CARTEL" l2="«Faltan 4»" />
      <Rotulo t={t} a={T.cartel + 3.4} b={T.giro} l1="Y PASARON A DECIR" l2="Menos de 9" />
      <Rotulo t={t} a={T.giro} b={T.giro + 3.25} l1="Y LOS COLECTIVOS" l2="Andaban peor" />
      <Rotulo t={t} a={T.giro + 3.25} b={T.frase} l1="EL 64 % DIJO" l2="«Mejoraron»" c2={K.verde} />
      <Rotulo t={t} a={T.frase} b={T.frase + 1.3} l1="NO ODIAMOS" l2="Esperar." />
      <Rotulo t={t} a={T.frase + 1.3} b={T.aca} l1="ODIAMOS" l2="No saber." />
      <Rotulo t={t} a={T.aca} b={T.nuestro} l1="TU CLIENTE TAMBIÉN ESTÁ" l2="En una parada" s1={54} />
      {t >= T.nuestro && <svg width={1080} height={466} style={{position: 'absolute', top: 0}}><g opacity={tw(t, T.nuestro + .1, T.nuestro + .4)} transform={`translate(0 ${tw(t, T.nuestro + .1, T.nuestro + .5, 30, 0)})`}><Iso x={318} y={196} k={2.5} /><text x={462} y={296} fontFamily="DM Sans" fontWeight={700} fontSize={112} letterSpacing={-4} fill={K.noche}>Ítera</text>
        <text x={540} y={370} textAnchor="middle" fontFamily="DM Sans" fontWeight={700} fontSize={41} fill={K.noche}>Seguimiento de pedidos a medida</text><text x={540} y={426} textAnchor="middle" fontFamily="DM Sans" fontWeight={800} fontSize={41} fill="#663ADA">Escribinos por DM</text></g></svg>}
      {t > T.doce && t < T.frase && <div style={{position: 'absolute', left: 0, width: 1080, textAlign: 'center', top: 420, fontFamily: SANS, fontWeight: 600, fontSize: 25, color: K.azul}}>Londres, carteles «Countdown» · TRB, TCRP Synthesis 48 (2003)</div>}
      <Img src={staticFile('estudio/parada/papel.png')} style={{position: 'absolute', width: 1080, height: 1920, mixBlendMode: 'soft-light', opacity: .75}} />
    </AbsoluteFill>
  );
};
