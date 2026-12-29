// «El sistema de Nico» (25/1), primer episodio de «La cuadra»: una soga, dos baldes y un timbre. Títeres de papel a 12 cuadros. Concepto: CONCEPTO.md.
// Un solo decorado de 2300 × 1920 (el kiosco cortado al medio) y una cámara que sigue la soga.
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, tw} from '../lib';
import {Alfajor, Balde, Beba, Cliente, Ganchito, Globo, K, Nico as NicoTitere, Perro, Polea, Rec, caja, oval} from './dibujo';
import Q from './tiempos.json';

loadFont({family: 'DM Sans', url: staticFile('fonts/dmsans.woff2'), weight: '100 1000'});
loadFont({family: 'Bowlby One', url: staticFile('fonts/bowlbyone.woff2')});
export const NICO_DUR = Math.round(Q.dur * 24);
const LETRA = '"Bowlby One", sans-serif';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k, lin = (q: number) => q;
const MOSTRADOR = 1240, PISO = 1724;
type P = [number, number];

/** Cámara: [llega, duración, x, y, zoom]. */
const VIAJE: number[][] = [
  [0, 0, 400, 800, 1.62], [0.95, 0.55, 640, 1010, 1.06], [2.2, 1.2, 660, 1000, 1.0],
  [Q.tira + 0.35, 0.6, 1660, 960, 1.12], [Q.timbre + 0.1, 0.55, 1320, 720, 1.2], [Q.baja + 0.25, 0.6, 800, 860, 1.12], [Q.sube + 0.3, 0.6, 640, 800, 1.12],
  [Q.aja + 0.2, 0.45, 930, 960, 1.42], [Q.falla + 0.25, 0.45, 620, 960, 1.2], [Q.dos + 0.45, 0.6, 1560, 960, 1.05], [Q.lio + 0.15, 0.4, 1790, 930, 0.98], [Q.lio + 1.15, 0.35, 700, 930, 0.92],
  [Q.bueno + 0.2, 0.5, 600, 985, 1.08], [Q.atiende + 0.35, 0.6, 1210, 970, 1.02], [Q.como + 0.25, 0.5, 640, 940, 1.02], [Q.mirando + 0.3, 0.5, 930, 960, 1.4], [Q.cierre + 0.5, 0.8, 660, 980, 0.94],
];
const camara = (t: number) => { let c = VIAJE[0].slice(2); for (const [fin, d, ...q] of VIAJE) if (d && t > fin - d) { const k = tw(t, fin - d, fin, 0, 1, E.io); c = c.map((v, i) => lerp(v, q[i], k)); } return c; };
/** Boca que se abre con la voz: [desde, hasta] por personaje. */
const habla = (t: number, tr: number[][]) => (tr.some(([a, b]) => t > a && t < b) ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13) * Math.cos(t * 7.3)) : 0);

const Fondo: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M-600 -400H2900V2400H-600z" fill="#D9A56C" />{Array.from({length: 48}, (_, i) => <path key={i} d={`M${-600 + i * 74} -400V1724`} stroke="#B98350" strokeWidth={6} opacity={0.38} />)}
    <path d={`M-600 ${PISO - 40}H2900V2400H-600z`} fill="#8D5B3B" />{Array.from({length: 22}, (_, i) => <path key={i} d={`M${-600 + i * 170} ${PISO - 40}l-90 700`} stroke="#6E432B" strokeWidth={7} />)}
    {/* ventana a la vereda: la cuadra de cartón, de tarde */}
    <Rec c={K.crema} d={caja(1180, 560, 470, 560)} s={10} /><path d="M1212 592h406v496h-406z" fill={K.cielo} /><Rec c="#E58A5C" d={caja(1212, 800, 150, 288, 1)} s={4} /><Rec c="#7FB08A" d={caja(1356, 740, 130, 348, 1)} s={4} /><Rec c="#D8697A" d={caja(1480, 830, 138, 258, 1)} s={4} /><circle cx={1300} cy={680} r={42} fill="#FFE7A6" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${1234 + i * 66} ${850 + (i % 3) * 40}h26v34h-26z`} fill="#FFF3CF" />)}<path d="M1408 592v496M1212 830h406" stroke={K.crema} strokeWidth={15} />
    <text x={1415} y={1070} textAnchor="middle" fontFamily={LETRA} fontSize={64} fill={K.rojo} stroke={K.crema} strokeWidth={12} paintOrder="stroke">KIOSCO</text>
    {/* puerta */}
    <Rec c={K.verdeS} d={caja(1890, 520, 420, PISO - 560)} s={10} /><path d="M1940 580h320v700h-320z" fill={K.cielo} /><Rec c="#E9B15C" d={caja(1940, 900, 320, 380, 1)} s={0} /><path d="M1940 1010h320" stroke="#C98A3C" strokeWidth={9} /><Rec c={K.mosta} d={oval(1930, 1360, 19, 19, 12, 'pic')} s={4} />
    {/* estantes con golosinas */}
    {[640, 830, 1020].map((y, f) => (
      <g key={y}>
        {Array.from({length: 11}, (_, i) => { const q = random(`g${f}${i}`), x = 60 + i * 98, c = [K.rojo, K.mosta, K.verde, K.rosa, K.violeta, K.celeste, K.crema][Math.floor(random(`c${f}${i}`) * 7)];
          return x > 1090 ? null : q < 0.3 ? <g key={i}><Rec c={K.crema} d={`M${x} ${y - 96}h70l6 20v76h-82v-76z`} s={5} />{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={x + 14 + (k % 3) * 21} cy={y - 20 - Math.floor(k / 3) * 25} r={12} fill={[K.rojo, K.mosta, K.verde][k % 3]} />)}<Rec c={c} d={caja(x - 4, y - 116, 78, 24, 1)} s={3} /></g>
            : q < 0.65 ? <g key={i}><Rec c={c} d={caja(x, y - 120, 72, 120, 3)} s={6} /><Rec c={K.crema} d={caja(x + 12, y - 88, 48, 40, 2)} s={0} filo={0} /><path d={`M${x + 18} ${y - 26}h36`} stroke={K.crema} strokeWidth={7} /></g>
            : <g key={i}>{[0, 1, 2].map((k) => <Rec key={k} c={k % 2 ? K.crema : c} d={caja(x, y - 32 - k * 32, 76, 30, 2)} s={4} />)}</g>; })}
        <Rec c={K.kraftS} d={caja(20, y, 1100, 26, 2)} s={9} />
      </g>
    ))}
    <path d="M1180 560L700 1240H1180L1650 1120V560z" fill="#FFE2A0" opacity={0.13 + 0.01 * Math.sin(t)} />
  </g>
);
const Mostrador: React.FC = () => (
  <g><Rec c={K.verde} d={caja(560, MOSTRADOR + 30, 760, PISO - MOSTRADOR + 10, 3)} s={14} />{[0, 1, 2].map((i) => <g key={i}><Rec c={K.verdeS} d={caja(592 + i * 240, MOSTRADOR + 84, 214, 300, 3)} s={0} />{[0, 1, 2, 3, 4, 5].map((k) => <Rec key={k} c={[K.rojo, K.mosta, K.rosa, K.crema, K.celeste, K.violeta][(i * 2 + k) % 6]} d={caja(606 + i * 240 + (k % 3) * 64, MOSTRADOR + 116 + Math.floor(k / 3) * 128, 54, 84, 2)} s={4} />)}</g>)}
    <Rec c={K.kraft} d={caja(530, MOSTRADOR, 820, 46, 2)} s={12} /></g>
);
const Soga: React.FC<{d: string}> = ({d}) => <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke="#2A1A12" strokeWidth={15} opacity={0.22} transform="translate(7 9)" /><path d={d} stroke="#E8D2A2" strokeWidth={13} /><path d={d} stroke="#A67F45" strokeWidth={13} strokeDasharray="5 13" opacity={0.7} /></g>;

export const Nico: React.FC = () => {
  const f = useCurrentFrame(), t = Math.floor(f / 2) / 12, [cx, cy, z] = camara(f / 24);              // muñecos en dos, cámara en uno
  const caos = t > Q.lio && t < Q.bueno, tras = t > Q.bueno, fin = t > Q.cierre;
  // 1.ª pasada: tira, suena, baja el alfajor, sube la plata.
  const tira = tw(t, Q.tira + 0.3, Q.tira + 0.8, 0, 1, E.io) * tw(t, Q.sube + 0.9, Q.sube + 1.3, 1, 0, E.io), suena = (t > Q.timbre && t < Q.timbre + 0.7) || caos, din = suena ? Math.sin(t * 70) * 15 : 0;
  const baja = tw(t, Q.baja, Q.baja + 0.6, 0, 1, E.back) * tw(t, Q.falla + 0.3, Q.falla + 0.8, 1, 0, E.io), sube = tw(t, Q.sube, Q.sube + 0.6, 0, 1, E.back) * tw(t, Q.falla + 0.3, Q.falla + 0.8, 1, 0, E.io);
  // apertura: mientras Nico anuncia, los baldes ya suben y bajan.
  const demo = t < 2.1 ? (1 - Math.cos((t / 1.05) * Math.PI * 2)) / 2 : 0;
  // el lío: los baldes suben y bajan a contramano, se cruzan y se traban.
  const u = t - Q.lio, loco = caos ? Math.min(1, u * 1.4) : 0, sac = Math.sin(u * 8.5) * loco;
  const AX = 700 + (caos ? Math.sin(u * 6.2) * 170 * loco : tras ? -30 : 0), AY = lerp(520, 960, baja) + demo * 330 + (caos ? 210 + sac * 230 : tras ? 130 : 0), BX = 420 + (caos ? Math.sin(u * 6.2 + 2.4) * 210 * loco : tras ? 130 : 0), BY = lerp(960, 520, sube) - demo * 330 + (caos ? -170 - sac * 230 : tras ? -330 : 0);
  const ra = caos ? Math.sin(u * 7) * 34 : tras ? 21 : 0, rb = caos ? Math.cos(u * 6) * 40 : tras ? -30 : 0, giro = demo * 260 + tira * 300 + u * (caos ? 700 : 0) + baja * 200;
  // Nico: presenta, después la soga le engancha el pie y termina colgado.
  const cuelga = tw(t, Q.lio + 1.1, Q.lio + 1.75, 0, 1, E.back), pend = Math.sin((t - Q.lio) * 2.7) * (t < Q.bueno + 1 ? 13 : 6) * cuelga, muestra = t > Q.tira - 0.4 && t < Q.aja;
  const hn = habla(t, [[0.05, 2.1], [Q.tira, Q.sube + 0.9], [Q.falla, Q.falla + 0.9], [Q.bueno + 0.15, Q.bueno + 1.35], [Q.como, Q.como + 0.7]]), hb = habla(t, [[Q.aja, Q.aja + 0.5], [Q.atiende + 0.2, Q.como - 0.5], [Q.mirando, Q.mirando + 1.9]]);
  const sac2 = Math.sin(t * 9) * 12, NX = 258;
  // clientes
  const ac1 = tw(t, Q.atiende, Q.atiende + 0.45, 0, 1, lin), ac2 = tw(t, Q.atiende + 1.25, Q.atiende + 1.8, 0, 1, lin);
  const e1 = tw(t, Q.tira - 0.9, Q.tira + 0.15, 0, 1, lin), va1 = tw(t, Q.atiende + 1.15, Q.atiende + 2.5, 0, 1, lin), c1x = lerp(2700, 1752, e1) - 262 * ac1 + va1 * 1500, manija = 900 + tira * 130 + (caos ? Math.abs(sac) * 120 : 0);
  const e2 = tw(t, Q.dos - 0.2, Q.dos + 0.75, 0, 1, lin), va2 = tw(t, Q.atiende + 2.75, Q.atiende + 4.0, 0, 1, lin), c2x = lerp(2900, 2010, e2) - 440 * ac2 + va2 * 1400, m2 = 930 + (caos ? Math.abs(Math.cos(u * 8.5)) * 130 * loco : 0);
  const da = (a: number) => tw(t, a, a + 0.3, 0, 1, E.io) * tw(t, a + 0.75, a + 1.05, 1, 0, E.io), d1 = da(Q.atiende + 0.5), d2 = da(Q.atiende + 1.85), escribe = Math.sin(t * 15) * 10;
  const tomo1 = t > Q.atiende + 0.85, tomo2 = t > Q.atiende + 2.2, golpe = caos && Math.abs(sac) > 0.93 ? 1 : 0;
  const gl = (a: number, b: number) => (t < a || t > b ? 0 : tw(t, a, a + 0.2, 0.3, 1, E.back));
  return (
    <AbsoluteFill style={{background: '#C99A63'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${540 + golpe * 9} ${960 - golpe * 11}) scale(${z}) translate(${-cx} ${-cy})`}>
          <g transform={`translate(${(cx - 900) * 0.06} 0)`}><Fondo t={t} /></g>
          {/* viga, poleas y sogas */}
          <Rec c={K.kraftS} d={caja(-200, 250, 2300, 54, 3)} s={12} />
          <Soga d={`M1600 ${manija}V372Q1600 336 1564 336H1240Q1160 ${336 + (caos ? 40 + sac * 34 : 0)} 1080 336H736Q700 336 700 372L${AX} ${AY}`} />
          <Soga d={`M${t > Q.dos + 0.4 && !tras ? `1850 ${m2}V372Q1850 316 1800 316H460` : `1850 ${tras ? 780 : 900}V372Q1850 316 1800 316H460`}Q420 316 420 372L${BX} ${BY}`} />
          {[[1600, 380], [1850, 360], [700, 380], [420, 360]].map(([x, y], i) => <Polea key={i} x={x} y={y} g={giro * (i % 2 ? -1 : 1)} />)}
          {[[1600, manija], [1850, tras ? 780 : t > Q.dos + 0.4 ? m2 : 900]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><Rec c={i ? K.celeste : K.rojo} d={caja(-58, -4, 116, 34, 2)} s={5} /></g>)}
          <g transform="translate(1180 336)"><Rec c={K.kraftS} d={caja(-14, -60, 28, 96, 2)} s={4} /><g transform={`rotate(${din})`}><Rec c={K.mosta} d="M-66 120Q-60 30 0 26Q60 30 66 120L84 142L-84 142Z" /><Rec c={K.noche} d={oval(0, 152, 18, 18, 10, 'bad')} s={2} /></g>
            {suena ? <g stroke={K.rojo} strokeWidth={12} strokeLinecap="round"><path d="M-118 60l-44 -26M-122 116h-52M118 60l44 -26M122 116h52" /></g> : null}</g>
          <Rec c={K.crema} d={caja(325, 196, 470, 118, 4)} s={9} /><text x={560} y={246} textAnchor="middle" fontFamily={LETRA} fontSize={42} fill={K.rojo}>SISTEMA</text><text x={560} y={296} textAnchor="middle" fontFamily={LETRA} fontSize={42} fill={K.noche}>AUTOMÁTICO</text>
          {/* Beba no levanta la vista del cuaderno */}
          <g transform={`translate(930 ${MOSTRADOR + 6})`}>
            <Beba giro={t > Q.mirando ? 0 : 3 + Math.sin(t * 1.7) * 1.2} mira={t > Q.mirando - 0.1 && t < Q.cierre + 0.6 ? [-0.9, -0.5] : [-0.1, 0.95]} ceja={t > Q.mirando ? 14 : 0} abre={hb} lapiz={d1 + d2 < 0.1}
              mi={[lerp(-150, -196, Math.max(d1, d2)), lerp(-42, -52, d1)]} md={[lerp(lerp(74 + escribe, 322, d1), 356, d2), lerp(lerp(-56 + escribe * 0.4, -148, d1), -160, d2)]} />
            {d1 > 0.3 && !tomo1 ? <Alfajor x={lerp(110, 392, d1)} y={-164} r={-8} /> : null}{d2 > 0.3 && !tomo2 ? <Alfajor x={lerp(110, 426, d2)} y={-178} r={6} /> : null}
          </g>
          {/* baldes */}
          <Balde x={BX} y={BY} r={rb} c={K.celeste} txt="PLATA">{[-34, 0, 32].map((x, i) => <circle key={i} cx={x} cy={84 - (i % 2) * 14} r={26} fill={K.mosta} stroke="#C98A1D" strokeWidth={5} />)}</Balde>
          <Balde x={AX} y={AY} r={ra} c={K.rojo} txt="ALFAJOR">{tras && t > Q.cierre ? null : <><Alfajor x={-26} y={76} r={-16} /><Alfajor x={30} y={70} r={14} /></>}</Balde>
          <Mostrador />
          <g transform={`translate(816 ${MOSTRADOR - 4})`}><Rec c={K.crema} d="M-120 0L-96 -40L2 -30L104 -42L124 0Z" s={5} /><path d="M-82 -26l70 6M-88 -13l76 5M18 -20l68 -8M20 -8l76 -5" stroke={K.celeste} strokeWidth={5} /></g>
          <g transform={`translate(1190 ${MOSTRADOR - 2}) scale(0.74)`}><Perro t={t} ojo={caos && u > 0.4} /></g>
          {/* llueven alfajores */}
          {t > Q.lio + 0.35 ? Array.from({length: 22}, (_, i) => { const a = Q.lio + 0.35 + random(`ll${i}`) * 2, w = t - a; if (w < 0) return null; const suelo = PISO - 10 + random(`ly${i}`) * 90, y0 = 560 + random(`l0${i}`) * 160, y = y0 - 330 * w + 1250 * w * w, q = y > suelo; return <Alfajor key={i} x={360 + random(`lx${i}`) * 1200 + (random(`lv${i}`) - 0.5) * 300 * Math.min(w, 1.1)} y={Math.min(y, suelo)} r={(q ? 1 : w) * 360 * (random(`lr${i}`) - 0.5)} s={0.9} />; }) : null}
          {/* clientes */}
          <g transform={`translate(${c1x} ${PISO}) scale(${va1 > 0 ? -1 : 1} 1)`}><Cliente ropa={K.crema} pelo="#43302A" piel={K.piel} gorra paso={(e1 < 1 && e1 > 0) || (ac1 > 0 && ac1 < 1) || (va1 > 0 && va1 < 1) ? t * 11 : 0} abre={caos ? 0.8 : 0} susto={caos} mira={caos ? [0, -0.9] : tomo1 ? [0, 0.5] : [-0.8, -0.3]}
            mano={va1 > 0 ? [-150, -560] : tomo1 ? [-170, -590] : t > Q.atiende ? [-236, -462] : e1 < 1 ? [-70, -420] : [-152, manija - PISO + 34]} />{tomo1 ? <Alfajor x={-206} y={-612} s={0.9} /> : null}</g>
          {e2 > 0 ? <g transform={`translate(${c2x} ${PISO + 12}) scale(${va2 > 0 ? -1 : 1} 1)`}><Cliente alto={0.93} ropa={K.violeta} pelo="#A3432A" piel={K.piel3} paso={e2 < 1 || (ac2 > 0 && ac2 < 1) || (va2 > 0 && va2 < 1) ? t * 11 : 0} abre={caos ? 0.7 : 0} susto={caos} mira={caos ? [0, -0.9] : [-0.8, 0]}
            mano={va2 > 0 ? [-150, -560] : tomo2 ? [-170, -590] : t > Q.atiende ? [-302, -500] : e2 < 1 ? [-70, -420] : [-172, (m2 - PISO + 34) / 0.93]} />{tomo2 ? <Alfajor x={-206} y={-600} s={0.9} /> : null}</g> : null}
          {/* Nico */}
          {cuelga < 0.02 ? (
            <g transform={`translate(${NX} ${PISO + 20 + (hn > 0 ? Math.sin(t * 12) * 5 : 0)})`}><NicoTitere t={t} abre={hn} giro={Math.sin(t * 5) * 4} mira={t < Q.tira - 0.4 ? [0.9, 0.1] : muestra ? [0.9, -0.8] : caos ? [0, -1] : [0.7, 0]} susto={caos} inclina={Math.sin(t * 4) * 1.6 + (caos ? -6 : 0)}
              mi={caos ? [-210, -900 + sac2] : t < Q.tira - 0.4 ? [-226, -800 + sac2] : [-170, -470]} md={caos ? [214, -930 - sac2] : t < Q.tira - 0.4 ? [258, -790 - sac2] : muestra ? [250, -850 + sac2] : t > Q.falla ? [226, -600 + sac2] : [150, -480]} /></g>
          ) : (
            <g transform={`translate(${lerp(NX, 330, cuelga)} 330) rotate(${pend})`}><Soga d={`M0 0V${lerp(900, 110, cuelga)}`} /><g transform={`translate(38 ${lerp(1200, 78, cuelga)}) rotate(${lerp(90, 180, cuelga)})`}><NicoTitere t={t} colgado piernas={[34 + Math.sin(t * 4) * 8, 0]} abre={hn} susto={t < Q.bueno} mira={t > Q.atiende ? [-0.9, 0] : [0, 0.4]} giro={Math.sin(t * 3) * 5}
              mi={[-150 - sac2, -1010 + sac2]} md={[160 + sac2, -1000 - sac2]} /></g></g>
          )}
        </g>
        {/* globos: se leen sin sonido */}
        <Globo x={560} y={445} k={t < 2.1 ? tw(t, -0.25, 0.05, 0.6, 1, E.back) : 0} txt={'¡Tía! Te automaticé\nel kiosco'} size={82} pico={[-300, 140]} />
        <Globo x={540} y={330} k={gl(Q.tira + 0.1, Q.timbre - 0.15)} txt="Tirás de la soga…" size={82} pico={null} />
        <Globo x={540} y={1480} k={gl(Q.timbre - 0.02, Q.baja - 0.1)} txt="suena el timbre…" size={82} pico={null} />
        <Globo x={540} y={1480} k={gl(Q.baja, Q.sube - 0.05)} txt="baja el alfajor…" size={82} pico={null} />
        <Globo x={540} y={1480} k={gl(Q.sube, Q.aja - 0.1)} txt="¡y sube la plata!" size={82} pico={null} />
        <Globo x={300} y={420} k={gl(Q.aja, Q.falla - 0.1)} txt="Ajá." size={110} pico={[90, 150]} />
        <Globo x={600} y={330} k={gl(Q.falla, Q.dos - 0.1)} txt="No falla nunca." size={92} pico={[-240, 150]} />
        <Globo x={620} y={1640} k={gl(Q.bueno + 0.1, Q.atiende - 0.1)} txt={'Con un cliente,\nno falla.'} size={88} pico={[-260, -120]} />
        <Globo x={470} y={300} k={gl(Q.atiende + 0.2, Q.como - 0.6)} txt={'Uno para vos. Otro para vos.\nY saludos a tu mamá.'} size={60} pico={[-130, 150]} />
        <Globo x={600} y={1560} k={gl(Q.como, Q.mirando - 0.1)} txt="¿Cómo hacés?" size={92} pico={[-250, -120]} />
        <Globo x={540} y={330} k={gl(Q.mirando, Q.cierre - 0.1)} txt="Miro, nene. Miro." size={96} pico={[-120, 150]} />
        {fin ? <g>
          <g transform={`translate(540 ${lerp(-300, 330, tw(t, Q.cierre + 0.1, Q.cierre + 0.5, 0, 1, E.back))}) rotate(-1.5)`}><Rec c={K.rojo} d={caja(-480, -150, 960, 300, 6)} s={14} /><text textAnchor="middle" y={-36} fontFamily={LETRA} fontSize={74} fill={K.crema}>PRIMERO, MIRAR.</text><text textAnchor="middle" y={72} fontFamily={LETRA} fontSize={62} fill={K.mosta}>DESPUÉS, AUTOMATIZAR.</text></g>
          <g transform={`translate(540 ${lerp(2100, 1560, tw(t, Q.cierre + 0.7, Q.cierre + 1.1, 0, 1, E.back))})`}><Rec c={K.crema} d={caja(-230, -70, 460, 190, 5)} s={12} /><text y={92} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={34} fill={K.rojo}>La cuadra · capítulo 1</text><svg x={-190} y={-54} width={92} height={92} viewBox="0 0 48 48" style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round"><path d={ISO_A} stroke="#663ADA" /><path d={ISO_B} stroke="#382078" /></g></svg><text x={-72} y={22} fontFamily={SANS} fontWeight={700} fontSize={92} letterSpacing={-3} fill="#140E26">Ítera</text></g>
        </g> : null}
      </svg>
      <Img src={staticFile('estudio/nico/fibra.jpg')} style={{position: 'absolute', width: 1080, height: 1920, objectFit: 'cover', mixBlendMode: 'multiply', opacity: 0.42, transform: `translate(${(Math.floor(f / 4) % 2) * 3}px, 0) scale(1.02)`}} />
      <AbsoluteFill style={{background: 'linear-gradient(115deg, rgba(255,214,140,0.22), rgba(255,190,120,0) 45%, rgba(48,20,40,0.26))'}} />
    </AbsoluteFill>
  );
};
