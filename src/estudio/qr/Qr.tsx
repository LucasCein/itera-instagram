// «Adentro del QR» (17/1): el celular está por escanear y un módulo sale a frenarlo. De cerca, el QR es un barrio. Concepto: CONCEPTO.md.
// El mundo es un QR de verdad (matriz.json): 29 × 29 casas de 100 unidades. La cámara entra, recorre y vuelve a salir sin cortes hasta el sobre.
import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, tw} from '../lib';
import {Bici, C, CASA, Casa, N, PLANO, Plaza, Rotulo, SelloMango, T, TITULO, Vecino, esPlaza, golpe, hay} from './dibujo';
import Q from './tiempos.json';

loadFont({family: 'Bowlby One', url: staticFile('fonts/bowlbyone.woff2')});
loadFont({family: 'DM Sans', url: staticFile('fonts/dmsans.woff2'), weight: '100 1000'});
export const QR_DUR = Math.round(Q.dur * 24);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const PISO = N * C;

/** Cámara del barrio: [llega, duración, x, y, zoom, giro]. */
const VIAJE: number[][] = [
  [0, 0, 1450, 1590, 0.22, 0],
  [1.9, 1.7, 1450, 1560, 0.235, 0],
  [Q.barrio + 0.55, 0.85, 2180, 2590, 1.75, 0],
  [Q.plazas + 0.15, 2.0, 1020, 2570, 1.62, 0],
  [Q.plazas + 0.95, 0.75, 1450, 1450, 0.262, -118],
  [Q.gira + 0.75, 0.75, 1450, 1450, 0.31, 0],
  [Q.cafe + 0.2, 0.7, 2350, 1960, 1.12, 0],
  [Q.cartero - 0.2, 2.2, 2350, 1935, 1.2, 0],
  [Q.cartero + 0.5, 0.7, 1450, 2640, 1.95, 0],
  [Q.sobre + 0.2, 1.4, 1450, 2660, 2.2, 0],
];
const camara = (t: number) => {
  let c = VIAJE[0].slice(2);
  for (const [fin, d, ...q] of VIAJE) if (d && t > fin - d) {
    const k = tw(t, fin - d, fin, 0, 1, d > 1.2 ? E.out : E.io);
    c = c.map((v, i) => (i === 2 ? Math.exp(lerp(Math.log(v), Math.log(q[i]), k)) : lerp(v, q[i], k)));
  }
  return {x: c[0], y: c[1], z: c[2], r: c[3]};
};

// — Mancha de café: qué casas se pierden y en qué orden las reponen —
const MANCHA = {x: 2350, y: 1960, r: 330};
const PERDIDAS: [number, number][] = [];
for (let f = 15; f < 24; f++) for (let c = 19; c < 28; c++) if (hay(c, f) && Math.hypot(c * C + 50 - MANCHA.x, f * C + 50 - MANCHA.y) < 285) PERDIDAS.push([c, f]);
const PASO = (Q.cartero - 0.55 - Q.cuadrilla - 0.35) / PERDIDAS.length;
const vuelve = (i: number) => Q.cuadrilla + 0.35 + i * PASO;
const blob = (r: number, s: string) => {
  const p = Array.from({length: 18}, (_, i) => { const a = (i / 18) * Math.PI * 2, q = r * (0.84 + random(`${s}${i}`) * 0.34); return [Math.cos(a) * q, Math.sin(a) * q]; });
  return p.map((a, i) => { const b = p[(i + 1) % 18], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return `${i ? 'Q' + a[0] + ' ' + a[1] + ' ' : 'M'}${m[0]} ${m[1]}`; }).join('') + `Q${p[0][0]} ${p[0][1]} ${(p[0][0] + p[1][0]) / 2} ${(p[0][1] + p[1][1]) / 2}Z`;
};
const BLOB = blob(330, 'cafe');

const Barrio: React.FC<{t: number}> = ({t}) => {
  const k = camara(t), det = Math.min(1, Math.max(0, (k.z - 0.42) / 0.4));
  const mx = 540 / k.z + 180, my = 960 / k.z + 180, cafe = tw(t, Q.cafe, Q.cafe + 0.16, 0, 1, E.in);
  const casas: React.ReactNode[] = [];
  if (det > 0) for (let f = 0; f < N; f++) for (let c = 0; c < N; c++) {
    if (!hay(c, f) || esPlaza(c, f) || (c === CASA[0] && f === CASA[1])) continue;
    if (Math.abs(c * C + 50 - k.x) > mx || Math.abs(f * C + 50 - k.y) > my) continue;
    const i = PERDIDAS.findIndex(([a, b]) => a === c && b === f);
    let s = 1;
    if (i >= 0 && t > Q.cafe + 0.12) {
      if (t < vuelve(i)) { casas.push(<path key={`${c}-${f}`} d={`M${c * C + 8} ${f * C + 8}h84v84h-84z`} fill="none" stroke={T.vio} strokeWidth={5} strokeDasharray="13 11" opacity={0.75} />); continue; }
      s = tw(t, vuelve(i), vuelve(i) + 0.14, 1.28, 1);
    }
    casas.push(<g key={`${c}-${f}`} transform={s === 1 ? undefined : `translate(${c * C + 50} ${f * C + 100}) scale(${s} ${2 - s}) translate(${-c * C - 50} ${-f * C - 100})`}><Casa c={c} f={f} det={det} t={t} /></g>);
  }
  // El cartero: en bici por la vereda, después a pie frente a su casa.
  const bx = k.x + lerp(150, -120, tw(t, Q.barrio, Q.plazas, 0, 1, (q) => q)), enBici = t > 1.7 && t < Q.plazas + 1.1 && det > 0;
  const pasea = t > Q.cartero - 0.7, ax = lerp(1780, 1465, tw(t, Q.cartero - 0.4, Q.cartero + 0.75, 0, 1, (q) => q)), anda = t < Q.cartero + 0.75 ? 1 : 0;
  const da = tw(t, Q.cartero + 1.15, Q.cartero + 1.4, 0, 1, E.back), saca = tw(t, Q.cartero + 1.55, Q.cartero + 1.85, 0, 1, E.back);
  const orden = [Q.plazas + 0.75, Q.plazas + 1.0, Q.plazas + 1.25];
  const aviso = (i: number) => Math.min(1, tw(t, orden[i], orden[i] + 0.3, 0, 1) * tw(t, Q.cafe - 0.5, Q.cafe - 0.2, 1, 0));
  const actual = Math.min(PERDIDAS.length - 1, Math.max(0, Math.floor((t - vuelve(0)) / PASO + 0.5))), ph = (((t - vuelve(0)) / PASO + 0.5) % 1 + 1) % 1;
  const [sc, sf] = PERDIDAS[actual], sel = tw(t, Q.cuadrilla - 0.1, Q.cuadrilla + 0.3) * tw(t, Q.cartero - 0.6, Q.cartero - 0.35, 1, 0);
  return (
    <g transform={`translate(540 960) rotate(${k.r}) scale(${k.z}) translate(${-k.x} ${-k.y})`}>
      <path d={`M-330 -330H3230V3560H-330z`} fill={T.negro} opacity={0.35} transform="translate(60 70)" />
      <path d={`M-330 -330H3230V3560H-330z`} fill={T.papel} />
      <path d={`M-330 3240H3230V3560H-330z`} fill={T.nar} /><text x={1450} y={3462} textAnchor="middle" fontFamily={TITULO} fontSize={196} fill={T.papel}>MIRÁ LA CARTA</text>
      <g opacity={det}>
        <path d={`M-330 ${PISO + 4}H3230v26H-330z`} fill={T.nar} /><path d={`M-330 ${PISO + 30}H3230v210H-330z`} fill={T.vio} />
        {Array.from({length: 26}, (_, i) => <path key={i} d={`M${-300 + i * 140} ${PISO + 132}h74`} stroke={T.papel} strokeWidth={11} />)}
      </g>
      {det < 1 ? <path d={PLANO} fill={T.vio} opacity={1} /> : null}
      <path d={`M${CASA[0] * C - 2} ${CASA[1] * C - 2}h104v104h-104z`} fill={T.papel} />
      {casas}
      {[[0, 0], [N - 7, 0], [0, N - 7]].map(([c, f], i) => <Plaza key={i} c={c} f={f} det={det} t={t} aviso={aviso(i)} />)}
      <g transform={`translate(${CASA[0] * C} ${CASA[1] * C})`} opacity={det}>
        <path d="M4 100V4H96V100" fill="none" stroke={T.vio} strokeWidth={8} /><path d="M22 100V34q28 -26 56 0V100z" fill={T.ama} stroke={T.vio} strokeWidth={5} />
        {[0, 1, 2].map((i) => <path key={i} d={`M30 ${52 + i * 16}h40`} stroke={T.vio} strokeWidth={4} />)}
      </g>
      {cafe > 0 ? (
        <g style={{mixBlendMode: 'multiply'}} opacity={0.88}>
          <g transform={`translate(${MANCHA.x} ${MANCHA.y}) scale(${cafe * tw(t, Q.cafe + 0.16, Q.cafe + 1.2, 0.96, 1.05)})`}><path d={BLOB} fill="#B9814F" /><path d={BLOB} fill="none" stroke={T.cafe} strokeWidth={17} opacity={0.75} />
            {[[380, -250, 44], [-405, 210, 36], [330, 330, 27], [-300, -385, 30], [455, 60, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#A56C3C" />)}</g>
        </g>
      ) : null}
      {t > Q.cuadrilla - 0.5 && t < Q.cartero + 0.4 ? (
        <g>
          {[[2040, 2300, 0], [2690, 2200, 1], [2030, 1760, 2]].map(([x, y, i]) => {
            const e = tw(t, Q.cuadrilla - 0.35 + i * 0.12, Q.cuadrilla + 0.05 + i * 0.12, 0, 1, E.back), j = Math.sin(t * 9 + i * 2);
            return <Vecino key={i} x={x + (i === 1 ? 240 : -200) * (1 - e)} y={y} s={1.25 * Math.min(1, e + 0.01)} dir={i === 1 ? -1 : 1} color={T.vio} gorra="casco" mira={[0.8, i === 2 ? 0.8 : -0.5]} boca={i === 1 ? 'o' : 'risa'} bd={i === 0 ? [44, -34 - j * 12] : [40, -10 + j * 14]} bi={i === 2 ? [-26, -46 - j * 8] : [-24, 26]} sq={Math.max(0, j) * 0.07} />;
          })}
          {sel > 0 ? <SelloMango x={sc * C + 50} y={sf * C + 100} alto={8 + (1 - Math.abs(Math.sin(ph * Math.PI))) * 74 + (1 - sel) * 500} s={1.05} /> : null}
        </g>
      ) : null}
      {enBici ? <><Bici x={bx} y={PISO + 8} giro={-bx / 29} /><Vecino x={bx - 4} y={PISO - 66 + Math.sin(t * 16) * 2} s={0.98} dir={-1} gorra="cartero" bolso sentado fase={t * 14} bd={[14, 34]} bi={[56, 34]} mira={[0.7, 0]} /></> : null}
      {pasea ? (
        <g>
          <Vecino x={ax} y={PISO + 10} s={1.28} dir={anda ? -1 : 1} gorra="cartero" bolso fase={t * 13} camina={anda} mira={anda ? [0.8, 0] : saca > 0.3 ? [0.9, -0.8] : [0, 0.9 * (1 - da)]} boca={anda ? 'risa' : saca > 0.3 ? 'o' : 'recta'}
            bi={saca > 0.05 ? [-30, 30] : [-30 - 14 * da, 30 - 46 * da]} bd={[lerp(30 + 14 * da, 40, saca), lerp(30 - 46 * da, -58, saca)]} />
        </g>
      ) : null}
    </g>
  );
};

/** Celular visto por quien lo tiene en la mano. Origen: centro de la pantalla. */
const Celu: React.FC<{children: React.ReactNode; mano?: boolean; id: string; w?: number; h?: number}> = ({children, mano, id, w = 520, h = 940}) => (
  <g>
    {mano ? <g><path d={`M${w / 2 + 330} ${h / 2 + 560}L${w / 2 - 210} ${h / 2 + 560}Q${w / 2 - 250} ${h / 2 + 60} ${w / 2 - 330} ${h / 2 - 170}L${w / 2 + 60} ${-h / 2 + 420}Q${w / 2 + 330} ${h / 2 - 260} ${w / 2 + 330} ${h / 2 + 560}z`} fill={T.ama} stroke={T.negro} strokeWidth={11} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-w / 2 + 40} ${-60 + i * 104}h-62q-46 0 -46 43q0 43 46 43h62z`} fill={T.ama} stroke={T.negro} strokeWidth={11} />)}</g> : null}
    <rect x={-w / 2 + 10} y={-h / 2 + 12} width={w} height={h} rx={62} fill={T.nar} /><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={62} fill={T.negro} stroke={T.papel} strokeWidth={7} />
    <clipPath id={id}><rect x={-w / 2 + 24} y={-h / 2 + 24} width={w - 48} height={h - 48} rx={42} /></clipPath>
    <g clipPath={`url(#${id})`}>{children}</g>
    <rect x={-58} y={-h / 2 + 40} width={116} height={26} rx={13} fill={T.negro} />
    {mano ? <g><path d={`M${w / 2 + 210} ${h / 2 - 40}Q${w / 2 + 60} ${-20} ${w / 2 - 46} ${-96}Q${w / 2 - 128} ${-128} ${w / 2 - 130} ${-54}Q${w / 2 - 110} ${40} ${w / 2 - 14} ${190}L${w / 2 + 40} ${h / 2 + 20}z`} fill={T.ama} stroke={T.negro} strokeWidth={11} strokeLinejoin="round" /><path d={`M${w / 2 - 112} ${-84}q30 -26 58 6`} stroke={T.negro} strokeWidth={7} fill="none" strokeLinecap="round" /></g> : null}
  </g>
);
const Esquinas: React.FC<{s: number; c: string}> = ({s, c}) => <path d={[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => `M${-a * s} ${-b * (s - 60)}V${-b * s}H${-a * (s - 60)}`).join('')} stroke={c} strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
const QrChico: React.FC<{x: number; y: number; lado: number; casa?: boolean; fondo?: boolean}> = ({x, y, lado, casa, fondo = true}) => (
  <g transform={`translate(${x} ${y}) scale(${lado / PISO}) translate(${-PISO / 2} ${-PISO / 2})`}>
    {fondo ? <path d="M-330 -330H3230V3230H-330z" fill={T.papel} /> : null}<path d={PLANO} fill={T.vio} />
    <path d={`M${CASA[0] * C} ${CASA[1] * C}h100v100h-100z`} fill={casa ? T.nar : T.papel} />
  </g>
);

const Gancho: React.FC<{t: number}> = ({t}) => {
  if (t > 2.3) return null;
  const sube = tw(t, 0, 0.42, 150, 0, E.out), fuera = tw(t, 1.62, 2.05, 0, 1500, E.in), pop = tw(t, -0.12, 0.42, 0, 1, E.out);
  const choque = t > 0.42 && t < 0.72 ? Math.sin((t - 0.42) * 62) * 9 * (1 - (t - 0.42) / 0.3) : 0;
  const vy = lerp(1290, 1144, pop) - Math.sin(pop * Math.PI) * 170, vx = lerp(540, 520, pop), vuelta = tw(t, 1.35, 1.7, 0, 1, E.in);
  return (
    <g>
      <g transform={`translate(${650 + choque} ${1620 + sube + fuera}) rotate(-7)`}>
        <Celu mano id="celA" w={560} h={1000}>
          <rect x={-300} y={-520} width={600} height={1040} fill={T.fondo} /><QrChico x={-8 + sube * 0.3} y={-170 + sube * 0.4} lado={330} />
          <g transform="translate(-8 -170)"><Esquinas s={208 + Math.sin(t * 9) * 7} c={T.ama} /></g>
        </Celu>
      </g>
      <g opacity={1 - vuelta}><Vecino x={vx} y={vy + fuera * 0.2} s={2.3} rot={lerp(-16, 0, pop)} gorra="cartero" bolso boca="o" mira={[0, 0.1]} sq={t > 0.4 && t < 0.62 ? Math.sin(((t - 0.4) / 0.22) * Math.PI) * 0.16 : 0}
        bi={[-42, -44 + Math.sin(t * 17) * 6]} bd={[42, -46 - Math.sin(t * 17) * 6]} /></g>
      <Rotulo t={t + 0.2} a={0} b={1.9} y={300} txt="NO LO ESCANEES" size={88} f={T.nar} />
      <Rotulo t={t} a={0.34} b={1.95} y={456} txt="TODAVÍA" size={122} rot={2} />
    </g>
  );
};

/** Sobre que se abre y muestra lo único que guarda un QR. */
const Sobre: React.FC<{t: number}> = ({t}) => {
  const a = Q.sobre - 0.12;
  if (t < a || t > Q.tuya + 0.5) return null;
  const k = tw(t, a, a + 0.45, 0.12, 1, E.out), abre = tw(t, Q.sobre + 0.35, Q.sobre + 0.65, 0, 1, E.io), sale = tw(t, Q.sobre + 0.55, Q.sobre + 0.95, 0, 1, E.back), cae = tw(t, Q.tuya - 0.15, Q.tuya + 0.3, 0, 1700, E.in);
  return (
    <g>
      <g transform={`translate(${lerp(610, 540, k)} ${lerp(820, 1110, k) + cae}) scale(${k}) rotate(${lerp(-24, -3, k)})`}>
        <path d="M-430 -270H430V310H-430z" fill={T.nar} transform="translate(14 16)" /><path d="M-430 -270H430V310H-430z" fill={T.vio} />
        <path d={`M-430 -270L0 ${lerp(70, -560, abre)}L430 -270z`} fill={abre > 0.5 ? T.vio : '#5A3CC9'} stroke={T.papel} strokeWidth={8} strokeLinejoin="round" />
        <g transform={`translate(0 ${lerp(20, -300, sale)})`}><path d="M-385 -210H385V240H-385z" fill={T.papel} stroke={T.negro} strokeWidth={7} />
          <text textAnchor="middle" y={-118} fontFamily={TITULO} fontSize={44} fill={T.negro}>UNA DIRECCIÓN:</text></g>
        <path d="M-430 -270L0 60L430 -270V310H-430z" fill={T.vio} stroke={T.papel} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-430 310L-70 6M430 310L70 6" stroke={T.papel} strokeWidth={8} />
      </g>
      <Vecino x={lerp(1300, 830, tw(t, Q.sobre + 0.35, Q.sobre + 0.8))} y={1640 + cae} s={2.1} gorra="cartero" bolso dir={-1} camina={t < Q.sobre + 0.7 ? 1 : 0} fase={t * 14} mira={[0.5, -0.9]} boca={t < Q.sobre + 1 ? 'o' : 'risa'} bd={[46, -40 + Math.sin(t * 10) * 6]} bi={[-30, 26]} />
    </g>
  );
};
const PLATOS: [string, string[]][] = [['Milanesa napolitana', ['12.900', '13.500', '13.900', '14.200']], ['Ñoquis con tuco', ['9.800', '10.400', '10.700', '11.000']], ['Flan mixto', ['4.200', '4.500', '4.600', '4.800']]];

/** La carta en el celular: el precio cambia a sellazos y el cartelito de la mesa no se toca. */
const Carta: React.FC<{t: number}> = ({t}) => {
  const a = Q.tuya, sale = tw(t, Q.ahora - 0.35, Q.ahora + 0.15, 0, 1, E.in);
  if (t < Q.sobre + 0.5 || t > Q.ahora + 0.2) return null;
  const k = tw(t, a, a + 0.55, 0, 1, E.io), menu = tw(t, a + 0.3, a + 0.7), W = 640, H = 1080;
  const tablero = tw(t, Q.sobre + 0.55, Q.sobre + 0.95, 0, 1, E.back), ux = lerp(540, 610, k), uy = lerp(lerp(1130, 818, tablero), 300, k), uw = lerp(650, 548, k);
  const meses = [Q.mismo + 0.75, Q.mismo + 1.4];
  const cambio = (i: number) => a + 1.15 + i * 0.42, qk = tw(t, Q.mismo - 0.35, Q.mismo + 0.1, 0, 1, E.back);
  return (
    <g transform={`translate(${sale * 1300} 0)`}>
      <g transform={`translate(610 ${790 + (1 - k) * 1700}) rotate(${(1 - k) * 9})`}><Celu id="celB" w={W} h={H}>
        <rect x={-W / 2} y={-H / 2} width={W} height={H} fill={T.papel} /></Celu></g>
      <g opacity={menu}>
        <text x={340} y={474} fontFamily={TITULO} fontSize={60} fill={T.vio}>LA CARTA</text><path d="M340 512H880" stroke={T.nar} strokeWidth={9} />
        {PLATOS.map(([n, precios], i) => {
          const y = 580 + i * 190, c = cambio(i), nuevo = t >= c, vez = meses.filter((m) => t >= m + i * 0.07).length, ult = vez ? meses[vez - 1] + i * 0.07 : c;
          return (
            <g key={n}><text x={340} y={y} fontFamily={SANS} fontWeight={800} fontSize={42} fill={T.negro}>{n}</text>
              <text x={340} y={y + 76} fontFamily={TITULO} fontSize={64} fill={T.vio} opacity={nuevo ? 0 : 1}>$ {precios[0]}</text>
              {nuevo ? <g transform={`translate(486 ${y + 66}) rotate(-2) scale(${golpe(t, ult)})`}><path d="M-158 -40H158V38H-158z" fill={T.nar} /><text textAnchor="middle" y={21} fontFamily={TITULO} fontSize={58} fill={T.papel}>$ {precios[1 + vez]}</text></g> : null}
              {t > c - 0.24 && t < c + 0.3 ? <SelloMango x={486 + tw(t, c + 0.04, c + 0.3, 0, 900, E.in)} y={y + 106} alto={t < c ? tw(t, c - 0.24, c, 330, 0, E.in) : tw(t, c + 0.04, c + 0.3, 0, 150)} s={2.3} /> : null}</g>
          );
        })}
      </g>
      {(['ENERO', 'FEBRERO', 'MARZO'] as const).map((m, i) => <Rotulo key={m} t={t} a={i ? meses[i - 1] : a + 1.1} b={i < 2 ? meses[i] - 0.1 : 99} x={840} y={480} txt={m} size={50} f={T.negro} rot={7} />)}
      {sale < 1 && t > Q.sobre + 0.6 ? <g transform={`translate(${ux} ${uy}) rotate(${lerp(-3, 0, k)})`} opacity={tw(t, Q.sobre + 0.68, Q.sobre + 0.8)}><rect x={-uw / 2} y={-44} width={uw} height={88} rx={44} fill={T.ama} stroke={T.negro} strokeWidth={7} />
        <text textAnchor="middle" y={15} fontFamily={SANS} fontWeight={800} fontSize={lerp(46, 40, k)} fill={T.negro}>www.tu-negocio/carta</text></g> : null}
      <g transform={`translate(${lerp(-300, 262, tw(t, a + 0.25, a + 0.7, 0, 1, E.back))} ${lerp(1330, 1300, qk)}) scale(${lerp(0.8, 1.12, qk)}) rotate(${-4 * (1 - qk)})`}>
        <path d="M-196 -196H196V262H-196z" fill={T.negro} transform="translate(12 14)" /><path d="M-196 -196H196V262H-196z" fill={T.papel} stroke={T.negro} strokeWidth={6} /><QrChico x={0} y={-10} lado={320} fondo={false} />
        <path d="M-196 188H196V262H-196z" fill={T.nar} /><text textAnchor="middle" y={240} fontFamily={TITULO} fontSize={36} fill={T.papel}>MIRÁ LA CARTA</text></g>
      {t < Q.ahora - 0.25 ? <Vecino x={lerp(1300, 700, tw(t, a + 0.75, a + 1.2, 0, 1, E.out))} y={1590} s={2.0} gorra="cartero" bolso camina={t < a + 1.2 ? 1 : 0} fase={t * 14} dir={-1} mira={t < Q.mismo ? [-0.5, -0.9] : [0.9, -0.1]} boca={t < Q.mismo ? 'o' : 'risa'} bd={t > Q.mismo ? [52, -20] : [30, 30]} bi={[-30, 26]} sq={Math.max(0, Math.sin(t * 7)) * 0.04} /> : null}
    </g>
  );
};

const Final: React.FC<{t: number}> = ({t}) => {
  const a = Q.ahora;
  if (t < a - 0.3) return null;
  const e = tw(t, a - 0.25, a + 0.35, 0, 1, E.out), salta = tw(t, a + 0.35, a + 0.85, 0, 1, E.io), en = salta >= 1, lado = 640, u = lado / PISO;
  const hx = 540 + (CASA[0] * C + 50 - PISO / 2) * u, hy = 860 + (CASA[1] * C + 100 - PISO / 2) * u, foco = tw(t, a + 0.95, a + 1.25, 0, 1, E.back);
  return (
    <g>
      <g transform={`translate(0 ${(1 - e) * -1500})`}>
        <path d="M140 460H940V1290H140z" fill={T.negro} opacity={0.35} transform="translate(16 18)" /><path d="M140 460H940V1290H140z" fill={T.papel} /><QrChico x={540} y={860} lado={lado} fondo={false} casa={en} />
        {en ? <circle cx={hx} cy={hy - 11} r={12 + ((t * 0.9) % 1) * 46} fill="none" stroke={T.nar} strokeWidth={6} opacity={1 - ((t * 0.9) % 1)} /> : null}
      </g>
      {!en ? <Vecino x={lerp(860, hx, salta)} y={lerp(1330, hy, salta) - Math.sin(salta * Math.PI) * 300} s={lerp(2, 0.22, salta)} rot={-360 * salta} gorra="cartero" bolso bi={[-42, -40]} bd={[42, -40]} /> : null}
      {foco > 0 ? <g transform="translate(540 860)" opacity={Math.min(1, foco)}><Esquinas s={lerp(470, 372, foco) + Math.sin(t * 5) * 6} c={t > a + 1.3 ? T.nar : T.ama} /></g> : null}
      <Rotulo t={t} a={a + 0.02} y={300} txt="AHORA SÍ" size={134} f={T.nar} />
      <Rotulo t={t} a={a + 1.2} y={1340} txt="ESTE FUNCIONA: PROBALO" size={50} rot={-1.5} />
      <g transform={`translate(540 ${1500 + (1 - tw(t, a + 1.4, a + 1.8)) * 40})`} opacity={tw(t, a + 1.4, a + 1.7)}>
        <svg x={-196} y={-62} width={118} height={118} viewBox="0 0 48 48" style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round">
          <path d={ISO_A} stroke="#C9B3FF" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, a + 1.4, a + 1.95, 0, 1, E.io)} /><path d={ISO_B} stroke={T.papel} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, a + 1.5, a + 2.1, 0, 1, E.io)} /></g></svg>
        <text x={-52} y={38} fontFamily={SANS} fontWeight={700} fontSize={112} letterSpacing={-4} fill={T.papel}>Ítera</text>
      </g>
    </g>
  );
};

export const Qr: React.FC = () => {
  const f = useCurrentFrame(), t = f / 24, k = camara(t), enBarrio = t < Q.sobre + 0.4;
  const amarillo = tw(t, Q.sobre - 0.02, Q.sobre + 0.4, 0, 1, E.io), violeta = tw(t, Q.ahora - 0.35, Q.ahora + 0.1, 0, 1, E.io);
  const p = 1024 * Math.max(0.55, Math.min(1.1, k.z)), paso = Math.floor(f / 3);
  return (
    <AbsoluteFill style={{background: T.fondo}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {enBarrio ? <Barrio t={t} /> : null}
        {amarillo > 0 && violeta < 1 ? <circle cx={610} cy={820} r={amarillo * 1500} fill={T.ama} /> : null}
        {violeta > 0 ? <path d={`M0 0H1080V${violeta * 1920}H0z`} fill={T.fondo} /> : null}
        <Gancho t={t} />
        <Rotulo t={t} a={Q.barrio + 0.45} b={Q.plazas - 0.1} y={330} txt="ES UN BARRIO" size={104} f={T.nar} />
        <Rotulo t={t} a={Q.gira + 0.7} b={Q.cafe - 0.1} y={300} txt="ESTO ES ARRIBA" size={92} f={T.nar} rot={-2} />
        <Rotulo t={t} a={Q.cafe + 0.15} b={Q.cuadrilla - 0.05} y={330} txt="¿CAYÓ CAFÉ?" size={104} />
        <Rotulo t={t} a={Q.cuadrilla + 0.3} b={Q.cartero - 0.35} y={330} txt="AGUANTA MANCHAS" size={80} f={T.nar} />
        <Rotulo t={t} a={Q.cartero + 0.25} b={Q.cartero + 1.1} y={330} txt="¿Y TU CARTA?" size={104} />
        <Rotulo t={t} a={Q.cartero + 1.15} b={Q.sobre - 0.05} y={330} txt="ACÁ NO ESTÁ" size={104} f={T.nar} rot={2} />
        {(['NI PLATOS', 'NI PRECIOS', 'NI FOTOS'] as const).map((x, i) => <Rotulo key={x} t={t} a={Q.sobre + 0.95 + i * 0.3} b={Q.tuya - 0.1} x={[330, 640, 420][i]} y={240 + i * 122} txt={x} size={72} rot={[-3, 2, -1.5][i]} />)}
        <Sobre t={t} /><Carta t={t} />
        <Rotulo t={t} a={Q.mismo + 0.1} b={Q.ahora - 0.35} x={330} y={1588} txt="EL MISMO QR" size={70} f={T.vio} rot={-3} />
        <Final t={t} />
      </svg>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('estudio/qr/motas.png')})`, backgroundSize: `${p}px`, backgroundPosition: enBarrio && t > 2 ? `${-k.x * k.z}px ${-k.y * k.z}px` : `${(paso % 2) * 311}px ${(paso % 3) * 173}px`, opacity: 0.5}} />
      <Img src={staticFile('estudio/qr/grano.jpg')} style={{position: 'absolute', width: 1080, height: 1920, objectFit: 'cover', mixBlendMode: 'overlay', opacity: 0.55}} />
    </AbsoluteFill>
  );
};
export const QrConSonido: React.FC = () => <><Qr /><Audio src={staticFile('estudio/qr/sonido.wav')} /></>;
