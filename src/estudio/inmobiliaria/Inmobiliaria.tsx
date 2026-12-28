// «Esta inmobiliaria no existe»: un plano que se dibuja solo, lámina por lámina, y termina en un lote vacío.
// Voz y música se mezclan afuera (scripts/estudio/musica_reels.py). Concepto en CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {E, ISO_A, ISO_B, MONO, Rise, SANS, titular, tw} from '../lib';
import {Figura, Llave, PerroSentado} from './gente';
import {Ambiente, Caja, Cota, L, Lapiz, ParedD, ParedI, Planta, Q, entra, iso, poli} from './iso';

export const INMO_DUR = 704;
export const T = {puerta: 3.8, casas: 8.8, visita: 14.05, dueno: 18.3, llave: 21.75, lote: 25.6};
// láminas sobre la mesa: dos columnas por tres filas; la sexta queda vacía
const LAM: [number, number][] = [[-850, 0], [850, 0], [-850, 1680], [850, 1680], [-850, 3360], [850, 3360]];
const TXT = {fontFamily: SANS, fontWeight: 800} as const;
const R = (x: number, y: number, w: number, h: number, r = 8) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y}Z`;
const escribe = (s: string, p: number) => s.slice(0, Math.round(s.length * Math.min(1, Math.max(0, p))));

const Local: React.FC<{t: number}> = ({t}) => {
  const p = (a: number, d = 0.6) => entra(t + 0.75, a, d), u = T.puerta;
  const borra = entra(t, u + 0.05, 0.6), puerta = entra(t, u + 0.75, 0.6), abre = entra(t, u + 4.4, 0.5);
  const campos: [string, string, number][] = [['Barrio', 'Centro', u + 2.7], ['Ambientes', '3', u + 3.4], ['Hasta', '$ 500.000', u + 4.0]];
  return (
    <g transform="translate(-130 -40)">
      <L p={p(-0.5)} w={3} dash="16 14" d={poli([-0.8, -0.8, 0], [8, -0.8, 0], [8, 6.6, 0], [-0.8, 6.6, 0])} />
      <Caja x={0} y={0} w={7} d={5} h={4.3} p={p(-0.55, 0.95)} f="#F6D9B4" g={6} />
      <L p={p(0.1, 0.8)} w={6} f="#C95B3C" d={poli([-0.25, 5.3, 4.2], [7.25, 5.3, 4.2], [7.25, 2.5, 6.1], [-0.25, 2.5, 6.1])} />
      <L p={p(0.35, 0.7)} w={6} f="#D9AE82" d={poli([7, 5, 4.3], [7, 0, 4.3], [7, 2.5, 5.95])} />
      {[1, 2, 3, 4].map((i) => <L key={i} p={p(0.6 + i * 0.07, 0.5)} w={2.4} d={`M${iso(-0.25, 5.3 - i * 0.56, 4.2 + i * 0.38).join(' ')}L${iso(7.25, 5.3 - i * 0.56, 4.2 + i * 0.38).join(' ')}`} />)}
      {Array.from({length: 11}, (_, i) => <L key={i} p={p(0.8 + i * 0.03, 0.4)} w={2} d={`M${iso(0.4 + i * 0.64, 5.3, 4.2).join(' ')}L${iso(0.4 + i * 0.64, 2.5, 6.1).join(' ')}`} />)}
      <Caja x={5.2} y={3} z={4.9} w={0.8} d={0.7} h={1.5} p={p(0.9)} f="#E8A27C" />
      <ParedI x={7} y={5} z={4.3}>
        {[70, 290].map((x) => <g key={x}><L p={p(0.8)} w={5} f={Q.cielo} d={R(x, 110, 140, 170, 4)} /><L p={p(1.1)} w={3} d={`M${x + 70} 110 V280 M${x} 195 H${x + 140}`} /><L p={p(1.2)} w={4} f="#7B4A30" d={R(x - 10, 280, 160, 26, 4)} /></g>)}
      </ParedI>
      <ParedD x={0} y={5} z={4.3}>
        <L p={p(0.5)} w={5} f={Q.tinta} d={R(40, 26, 620, 74, 6)} />
        <text x={350} y={81} textAnchor="middle" {...TXT} fontSize={56} letterSpacing={3} fill={Q.crema} opacity={p(1.1, 0.4)}>INMOBILIARIA</text>
        {/* la cartelera con avisos pegados: la goma se la lleva */}
        {borra < 1 && <g opacity={1 - borra} transform={`translate(${borra * 60} ${borra * borra * 120}) rotate(${borra * 7} 500 250)`}>
          <L p={p(0.9)} w={5} f={Q.cielo} d={R(340, 134, 316, 226, 4)} />
          {Array.from({length: 8}, (_, i) => <g key={i} transform={`translate(${358 + (i % 4) * 73} ${148 + Math.floor(i / 4) * 104}) rotate(${[-3, 2, -1, 4, 3, -4, 2, -2][i]})`}><L p={p(1.2 + i * 0.05, 0.4)} w={3} f={['#FFF3DC', '#FFE39A', '#FFF3DC', '#FFC7B2'][i % 4]} d="M0 0 H62 V90 H0Z" /><g opacity={p(1.6)} fill="none" stroke={Q.tinta} strokeWidth={3}><path d="M12 44 V26 L31 12 L50 26 V44Z M10 58 H52 M10 68 H44 M10 78 H50" /></g></g>)}
        </g>}
        {borra > 0.4 && <g><L p={entra(t, u + 0.5, 0.6)} w={5} f={Q.cielo} d={R(372, 134, 284, 226, 4)} /><L p={entra(t, u + 0.8, 0.5)} w={3} d="M514 134 V360" /><path d="M400 330 L470 160 M430 340 L500 170" stroke="#fff" strokeWidth={9} opacity={0.4 * entra(t, u + 1, 0.4)} /></g>}
        {/* puerta común, y después la puerta que pregunta */}
        <L p={p(0.8)} w={5} f="#8A5636" d="M120 430 V140 H270 V430Z" />
        {puerta > 0 && <g>
          <path d={R(38, 122, 310, 308, 14)} fill="#4B2BA8" opacity={puerta} />
          <L p={puerta} w={8} c="#fff" f={abre > 0.5 ? '#7A4FF0' : '#663ADA'} d={R(38, 122, 310, 308, 14)} />
          {campos.map(([s, v, a], i) => {const e = tw(t, u + 1.2 + i * 0.12, u + 1.6 + i * 0.12, 0, 1, E.back), on = t > a - 0.05;
            return e > 0 && <g key={s} transform={`translate(${56 + (1 - e) * -40} ${140 + i * 72})`} opacity={Math.min(1, e)}><path d={R(0, 0, 274, 62, 12)} fill={on ? '#fff' : '#E9E0FF'} stroke={on ? Q.amarillo : 'none'} strokeWidth={6} /><text x={16} y={on ? 22 : 42} {...TXT} fontWeight={600} fontSize={on ? 18 : 30} fill="#6A58A0">{s}</text>{on && <text x={16} y={53} {...TXT} fontSize={35} letterSpacing={-1} fill={Q.tinta}>{escribe(v, (t - a) / 0.28)}</text>}</g>;})}
          <g transform={`translate(193 390) scale(${tw(t, u + 1.7, u + 2.05, 0, 1, E.back) * (1 - 0.1 * Math.sin(Math.PI * abre))})`}><path d={R(-137, -28, 274, 56, 28)} fill={Q.amarillo} /><text x={12} y={11} textAnchor="middle" {...TXT} fontSize={32} fill={Q.tinta}>Entrar</text><g stroke={Q.tinta} strokeWidth={6} fill="none" strokeLinecap="round"><circle cx={-70} cy={-3} r={11} /><path d="M-62 6 l9 9" /></g></g>
        </g>}
      </ParedD>
      <Caja x={0.2} y={5} w={3.5} d={0.8} h={0.14} p={p(1.1)} f="#E7DCC8" />
      <Planta x={6.3} y={5.4} p={p(1.2)} t={t} />
      <Cota a={[0, 6.5, 0]} b={[7, 6.5, 0]} t="7,00" p={p(1)} /><Cota a={[7.9, 5, 0]} b={[7.9, 0, 0]} t="5,00" p={p(1.2)} />
      {t > u + 1.6 && <Figura q={0} x={tw(t, u + 1.2, u + 2.7, 330, -120, E.io)} y={tw(t, u + 1.2, u + 2.7, 960, 810, E.io)} k={1.12} dir={-1} paso={t * 9} quieta={t > u + 2.6} mano={t > u + 2.6 ? [58, -196 + Math.sin(t * 16) * 6] : undefined} />}
    </g>
  );
};
const Casita: React.FC<{x: number; y: number; k: number; p: number; f: string; te: string}> = ({x, y, k, p, f, te}) => (
  <g>
    <Caja x={x} y={y} w={2 * k} d={1.6 * k} h={1.2 * k} p={p} f={f} />
    <L p={tw(p, 0.2, 1)} w={4.5} f={te} d={poli([x - 0.1, y + 1.7 * k, 1.16 * k], [x + 2.1 * k, y + 1.7 * k, 1.16 * k], [x + 2.1 * k, y + 0.8 * k, 1.95 * k], [x - 0.1, y + 0.8 * k, 1.95 * k])} />
    <L p={tw(p, 0.2, 1)} w={4.5} f="#D9C2A0" d={poli([x + 2 * k, y + 1.6 * k, 1.2 * k], [x + 2 * k, y, 1.2 * k], [x + 2 * k, y + 0.8 * k, 1.88 * k])} />
    <ParedD x={x} y={y + 1.6 * k} z={1.2 * k}><g transform={`scale(${k})`}><L p={tw(p, 0.4, 1)} w={3.5} f="#7B4A30" d="M22 120 V44 H66 V120Z" /><L p={tw(p, 0.4, 1)} w={3.5} f={Q.cielo} d="M92 40 H170 V88 H92Z M131 40 V88" /></g></ParedD>
    <ParedI x={x + 2 * k} y={y + 1.6 * k} z={1.2 * k}><g transform={`scale(${k})`}><L p={tw(p, 0.4, 1)} w={3.5} f={Q.cielo} d="M48 38 H112 V86 H48Z M80 38 V86" /></g></ParedI>
  </g>
);
const Casas: React.FC<{t: number}> = ({t}) => {
  const u = T.casas, p = (a: number, d = 0.6) => entra(t, u + a, d);
  const filas: [string, string, number][] = [['Precio', '$ 480.000', 1.64], ['Expensas', '$ 62.000', 2.16], ['¿Perro?', 'Sí, vení', 2.85]];
  const tacha = p(4.45, 0.3);
  return (
    <g>
      <Ambiente x={0} y={0} h={3.9} p={p(-0.45, 0.8)} f="#2C5FA8" f2="#8FB6E8" />
      <ParedD x={0} y={0} z={3.9}>
        <L p={p(0.1)} w={6} f={Q.crema} d={R(150, 14, 420, 300, 10)} />
        <path d="M330 14 q30 -34 60 0" stroke={Q.linea} strokeWidth={5} fill="none" opacity={p(0.3)} />
        {filas.map(([a, b, s], i) => {const e = tw(t, u + s, u + s + 0.3, 0, 1, E.back); return <g key={a} transform={`translate(172 ${28 + i * 95})`}><text y={62} {...TXT} fontWeight={600} fontSize={34} fill="#5C6E8C" opacity={p(0.5)}>{a}</text>{e > 0 && <text x={376} y={66} textAnchor="end" {...TXT} fontSize={47} letterSpacing={-2} fill={i === 2 ? '#1E8A62' : Q.tinta} transform={`translate(${(1 - e) * 60} 0)`} opacity={Math.min(1, e * 1.5)}>{b}</text>}{i < 2 && <path d="M0 88 H376" stroke="#C9B99A" strokeWidth={3} opacity={p(0.5)} />}</g>;})}
      </ParedD>
      <ParedI x={0} y={6} z={3.9}>
        <g transform={`translate(${tacha * 6} ${p(4.75, 0.45) * 330}) rotate(${-5 + p(4.75, 0.45) * 26} 250 170)`} opacity={1 - p(4.95, 0.25)}>
          <L p={p(3.6, 0.4)} w={5} f="#FFC7B2" d={R(56, 110, 420, 130, 6)} /><text x={266} y={196} textAnchor="middle" {...TXT} fontSize={66} letterSpacing={-1} fill="#8E2F1B" opacity={p(3.8, 0.2)}>consultar</text>
          {tacha > 0 && <path d={`M40 220 L${40 + 450 * tacha} ${220 - 96 * tacha}`} stroke={Q.coral} strokeWidth={18} strokeLinecap="round" />}
        </g>
      </ParedI>
      <Planta x={0.4} y={0.3} p={p(0.7)} t={t} k={0.9} />
      <Casita x={0.5} y={3.6} k={0.72} p={p(0.45, 0.7)} f="#F0A98C" te="#7A3FA8" />
      <Casita x={2} y={1.9} k={1.35} p={p(0.15, 0.8)} f={Q.crema} te={Q.coral} />
      <Casita x={4.75} y={1.5} k={0.5} p={p(0.6, 0.7)} f={Q.menta} te="#2B4C86" />
      {t > u + 2.7 && <g transform={`translate(0 ${-Math.abs(Math.sin((t - u - 2.7) * 7)) * 40 * (1 - p(2.7, 0.9))})`}><PerroSentado x={95} y={760} k={1.25 * tw(t, u + 2.7, u + 3.05, 0, 1, E.back)} t={t} /></g>}
      <Cota a={[0, 6.6, 0]} b={[6, 6.6, 0]} t="6,00" p={p(0.4)} />
    </g>
  );
};
const Visita: React.FC<{t: number}> = ({t}) => {
  const u = T.visita, p = (a: number, d = 0.6) => entra(t, u + a, d), dias = ['LU', 'MA', 'MI', 'JU', 'VI'], elige = tw(t, u + 1.5, u + 1.85, 0, 1, E.back), va = p(2.35, 0.65), llega = tw(t, u + 3.0, u + 3.35, 0, 1, E.back);
  const vib = t > u + 3 ? Math.sin(t * 70) * 5 * (1 - p(3, 0.8)) : 0;
  return (
    <g>
      <Ambiente x={0} y={0} h={3.9} p={p(-0.45, 0.8)} f="#5B3FB8" f2="#B7A2F2" />
      <ParedD x={0} y={0} z={3.9}>
        <L p={p(0)} w={6} f={Q.crema} d={R(40, 24, 540, 324, 10)} />
        <path d={R(40, 24, 540, 66, 10)} fill={Q.coral} opacity={p(0.25, 0.3)} />
        {dias.map((d, i) => <text key={d} x={136 + i * 96} y={74} textAnchor="middle" {...TXT} fontSize={42} fill={i === 1 && elige > 0 ? Q.amarillo : '#fff'} opacity={p(0.3 + i * 0.05, 0.2)}>{d}</text>)}
        {['17', '18', '19'].map((h, j) => <g key={h}><text x={64} y={142 + j * 86} textAnchor="middle" {...TXT} fontWeight={600} fontSize={27} fill="#5C6E8C" opacity={p(0.5)}>{h}</text>{dias.map((d, i) => {const ocup = [2, 5, 9, 13].includes(j * 5 + i); return <path key={d} d={R(92 + i * 96, 98 + j * 84, 88, 74, 8)} fill={ocup ? '#D8CBB0' : '#fff'} stroke="#B9A98A" strokeWidth={3} opacity={p(0.45 + (i + j) * 0.05, 0.25)} />;})}</g>)}
        {elige > 0 && <g transform={`translate(232 219) scale(${elige})`}><path d={R(-52, -45, 104, 90, 12)} fill={Q.amarillo} stroke={Q.tinta} strokeWidth={6} /><path d="M-24 0 L-6 18 L26 -18" stroke={Q.tinta} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
      </ParedD>
      <ParedI x={0} y={6} z={3.9}>
        <L p={p(0.4)} w={6} f={Q.crema} d="M300 60 a95 95 0 1 1 -.1 0Z" />
        <g transform="translate(300 155)" opacity={p(0.7, 0.2)} stroke={Q.tinta} strokeLinecap="round">{Array.from({length: 12}, (_, i) => <path key={i} d="M0 -80 V-68" strokeWidth={6} transform={`rotate(${i * 30})`} />)}<path d="M0 0 V-42" strokeWidth={12} transform={`rotate(${tw(t, u + 0.9, u + 1.9, 60, 180, E.io)})`} /><path d="M0 0 V-64" strokeWidth={7} transform={`rotate(${tw(t, u + 0.9, u + 1.9, -720, 0, E.io)})`} /></g>
      </ParedI>
      {/* el escritorio del vendedor */}
      <Caja x={1.1} y={3.5} w={4.3} d={2} h={1.15} p={p(0.2, 0.7)} f="#E8A768" g={5} />
      <ParedD x={1.1} y={5.5} z={1.15}><L p={p(0.6)} w={3.5} d="M20 22 H200 V96 H20Z M230 22 H410 V96 H230Z M95 58 h30 M305 58 h30" /></ParedD>
      <Planta x={1.2} y={3.55} p={p(0.6)} t={t} k={0.6} />
      <g transform={`translate(${vib} 0)`}><Caja x={2} y={4.75} z={1.15} w={1.95} d={0.16} h={2.05} p={p(0.5, 0.7)} f="#1A2140" g={5} />
        <ParedD x={2} y={4.91} z={3.2}><path d={R(10, 10, 175, 185, 10)} fill={llega > 0 ? '#663ADA' : '#31406E'} opacity={p(1, 0.2)} />
          {llega > 0 && <g transform={`translate(97 104) scale(${llega})`}><path d={R(-82, -76, 164, 150, 14)} fill="#fff" /><text y={-38} textAnchor="middle" {...TXT} fontSize={26} fill="#663ADA">Nueva visita</text><text y={6} textAnchor="middle" {...TXT} fontSize={39} letterSpacing={-1} fill={Q.tinta}>Martes</text><text y={52} textAnchor="middle" {...TXT} fontSize={44} letterSpacing={-1} fill={Q.tinta}>18 h</text></g>}
        </ParedD></g>
      {va > 0 && va < 1 && (() => {const a = iso(2.32, 0, 1.75), b = iso(3, 4.9, 2.4), q = (k: number) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(Math.PI * k) * 210]; return <g>{Array.from({length: 9}, (_, i) => {const [x, y] = q(Math.max(0, va - i * 0.035)); return <circle key={i} cx={x} cy={y} r={27 - i * 2.6} fill={Q.amarillo} opacity={1 - i * 0.1} />;})}</g>;})()}
      <Cota a={[0, 6.6, 0]} b={[6, 6.6, 0]} t="6,00" p={p(0.4)} />
    </g>
  );
};
const Dueno: React.FC<{t: number}> = ({t}) => {
  const u = T.dueno, p = (a: number, d = 0.6) => entra(t, u + a, d), n = Math.round(tw(t, u + 0.35, u + 2.1, 0, 128, E.io)), alto = [34, 52, 44, 78, 66, 104, 138];
  return (
    <g>
      <Ambiente x={0} y={0} h={3.9} p={p(-0.45, 0.7)} f="#1E8A7A" f2="#A4E3D2" />
      <ParedD x={0} y={0} z={3.9}>
        <L p={p(0)} w={6} f={Q.crema} d={R(40, 24, 530, 330, 10)} />
        <text x={66} y={150} {...TXT} fontSize={138} letterSpacing={-6} fill="#663ADA" opacity={p(0.2, 0.2)}>{n}</text>
        <text x={68} y={200} {...TXT} fontWeight={700} fontSize={35} fill={Q.tinta} opacity={p(0.3, 0.2)}>miraron tu casa</text>
        {alto.map((h, i) => {const e = tw(t, u + 0.4 + i * 0.2, u + 0.8 + i * 0.2, 0, 1, E.back); return <path key={i} d={R(330 + i * 32, 334 - h * 1.7 * e, 25, Math.max(12, h * 1.7 * e), 5)} fill={i === 6 ? Q.coral : '#7FCDB8'} />;})}
        <path d="M66 334 H546" stroke={Q.tinta} strokeWidth={4} opacity={p(0.3)} />
        <g opacity={p(1.9, 0.25)}><path d={R(66, 226, 226, 80, 14)} fill={Q.amarillo} /><text x={179} y={278} textAnchor="middle" {...TXT} fontSize={35} fill={Q.tinta}>4 visitas</text></g>
      </ParedD>
      <ParedI x={0} y={6} z={3.9}><L p={p(0.2)} w={6} f={Q.cielo} d={R(130, 60, 300, 210, 6)} /><L p={p(0.5)} w={4} d="M280 60 V270 M130 165 H430" /><L p={p(0.4)} w={5} f={Q.coral} d="M96 44 H190 Q176 170 110 292 H96Z M464 44 H370 Q384 170 450 292 H464Z" /></ParedI>
      <Casita x={2.3} y={2.2} k={1.15} p={p(0, 0.7)} f={Q.crema} te={Q.coral} />
      {[0, 1, 2, 3, 4].map((i) => {const a = u + 0.1 + i * 0.42, k = tw(t, a, a + 2.6, 0, 1, (v) => v), [x, y] = iso(0.4 + k * 6.6, 5.1 + (i % 2) * 0.55); return k > 0 && k < 1 && <Figura key={i} q={i} x={x} y={y} k={0.92} paso={t * 9 + i} o={Math.min(1, k * 9, (1 - k) * 9)} />;})}
      <Cota a={[0, 6.6, 0]} b={[6, 6.6, 0]} t="6,00" p={p(0.4)} />
    </g>
  );
};
const Entrega: React.FC<{t: number}> = ({t}) => {
  const u = T.llave, p = (a: number, d = 0.6) => entra(t, u + a, d), da = p(1.9, 0.6), abre = p(2.7, 0.5);
  return (
    <g>
      <Ambiente x={0} y={0} h={3.9} p={p(-0.45, 0.7)} f="#D9714E" f2="#F7C9A6" />
      <ParedD x={0} y={0} z={3.9}>
        <path d="M200 390 V70 H400 V390Z" fill={Q.amarillo} opacity={p(0.2)} /><path d="M200 390 V290 Q300 250 400 300 V390Z" fill="#8FD6A8" opacity={p(0.3)} /><circle cx={345} cy={140} r={30} fill="#fff" opacity={p(0.3)} />
        <L p={p(0)} w={7} d="M190 390 V60 H410 V390" />
        <g transform={`translate(200 0) skewY(${-abre * 24}) scale(${1 - abre * 0.62} 1)`}><L p={p(0.1)} w={6} f="#663ADA" d="M0 390 V70 H200 V390Z" /><L p={p(0.4)} w={4} f="#7B52E8" d="M28 100 H172 V210 H28Z M28 236 H172 V356 H28Z" /><circle cx={178} cy={232} r={9} fill={Q.amarillo} stroke={Q.linea} strokeWidth={3} opacity={p(0.5)} /></g>
        <L p={p(0.4)} w={5} f={Q.crema} d={R(446, 140, 110, 80, 6)} /><text x={501} y={198} textAnchor="middle" {...TXT} fontSize={52} fill={Q.tinta} opacity={p(0.6)}>27</text>
      </ParedD>
      <ParedI x={0} y={6} z={3.9}><L p={p(0.2)} w={6} f={Q.crema} d={R(170, 80, 240, 190, 4)} /><L p={p(0.5)} w={4} d="M190 240 L250 160 L296 214 L330 180 L392 240 M340 128 a16 16 0 1 0 .1 0" c="#663ADA" /></ParedI>
      <Planta x={0.25} y={4.7} p={p(0.4)} t={t} k={1.1} />
      <L p={p(0.1)} w={5} f="#8C67F2" fo={0.9} d={poli([1.2, 1.6, 0], [5, 1.6, 0], [5, 5.4, 0], [1.2, 5.4, 0])} />
      <g opacity={p(-0.1, 0.35)}>
        <Figura q={2} x={-190} y={575} k={2.05} quieta mano={[44 + da * 22, -168 - da * 6]} />
        <Figura q={1} x={196} y={575} k={2.05} dir={-1} quieta mano={[40 + da * 24, -158 - da * 6]} />
        <Llave x={-190 + 2.05 * (44 + da * 22) + 10} y={575 - 2.05 * (168 + da * 6) + 8} k={1.15} g={Math.sin(t * 5) * 9 * (1 - da * 0.5)} />
      </g>
      {da > 0.9 && Array.from({length: 9}, (_, i) => {const k = entra(t, u + 2.5, 0.5), a = (i / 9) * 6.28; return k < 1 && <path key={i} d={`M${-40 + Math.cos(a) * (90 + k * 90)} ${265 + Math.sin(a) * (90 + k * 90)} l${Math.cos(a) * 46 * (1 - k)} ${Math.sin(a) * 46 * (1 - k)}`} stroke={Q.amarillo} strokeWidth={9} strokeLinecap="round" />;})}
      <Cota a={[0, 6.6, 0]} b={[6, 6.6, 0]} t="6,00" p={p(0.4)} />
    </g>
  );
};
const Lote: React.FC<{t: number}> = ({t}) => {
  const u = T.lote, p = (a: number, d = 0.6) => entra(t, u + a, d);
  return <g><L p={p(0.1, 0.4)} w={9} c={Q.amarillo} dash="34 26" d={poli([0, 0, 0], [6, 0, 0], [6, 6, 0], [0, 6, 0])} />{[[0, 0], [6, 0], [6, 6], [0, 6]].map(([x, y]) => <L key={`${x}${y}`} p={p(0.4)} w={8} c={Q.amarillo} dash="24 20" d={`M${iso(x, y, 0).join(' ')}L${iso(x, y, 3).join(' ')}`} />)}
    <g transform={`translate(0 560) scale(${tw(t, u + 0.5, u + 0.9, 0, 1, E.back)})`}><text textAnchor="middle" {...TXT} fontSize={760} fill={Q.amarillo}>?</text></g></g>;
};
type Cam = [number, number, number, number];
const camara = (t: number): Cam => {
  // El arranque corta a los detalles mientras se dibujan: quieto, la casa se terminaba y no pasaba nada más.
  const d = ([[0.8, -340, 70, 1.3], [1.65, 330, 330, 1.25]] as const).filter((q) => t >= q[0]).pop();
  if (d && t < 2.4) return [0, LAM[0][0] + d[1] + (t - d[0]) * 40, d[2], d[3] * (1 + (t - d[0]) * 0.07)];
  const c = (l: number, k: number, dx = 0, dy = 180): Cam => [0, LAM[l][0] + dx, LAM[l][1] + dy, k];
  const m: Cam[] = [c(0, 0.6, 0, 60), c(0, 1.12, -330, 210), c(1, 0.665), c(2, 0.665), c(3, 0.665), c(4, 0.7), [0, 0, 1723, 0.24]];
  const cor = [-9, T.puerta + 0.5, T.casas - 0.4, T.visita - 0.4, T.dueno - 0.4, T.llave - 0.4, T.lote - 0.1], dur = [0.1, 0.8, 0.65, 0.65, 0.65, 0.65, 1.1];
  let r = m[0];
  for (let i = 1; i < m.length; i++) {const e = tw(t, cor[i], cor[i] + dur[i], 0, 1, E.io); r = r.map((v, j) => v + (m[i][j] - v) * e) as Cam;}
  let i = 0; while (i < cor.length - 1 && t >= cor[i + 1]) i++;
  const deriva = i < 6 ? 1 + Math.min(4, Math.max(0, t - Math.max(0, cor[i]))) * 0.012 : 1, cerca = tw(t, T.llave + 1.7, T.llave + 2.7, 0, 1, E.io) * (1 - tw(t, T.lote - 0.1, T.lote + 0.5, 0, 1, E.io));
  return [0, r[1] - cerca * 20, r[2] + cerca * 70, r[3] * deriva * (1 + cerca * 0.42)];
};
const LAPIZ: [number, number, number][] = [[0, 620, 760], [0.5, 900, 1010], [1, 300, 820], [1.6, 700, 1230], [2.4, 860, 900], [3.6, 1500, 2300], [T.casas - 0.3, 1500, 2300], [T.casas + 0.1, 700, 900], [T.casas + 0.7, 350, 1200], [T.casas + 1.3, 1500, 2300],
  [T.casas + 4.2, 1400, 1700], [T.casas + 4.45, 150, 900], [T.casas + 4.75, 500, 610], [T.casas + 5.1, 1500, 2300], [T.visita + 0.2, 640, 820], [T.visita + 0.8, 1500, 2300], [T.dueno, 700, 800], [T.dueno + 0.6, 1500, 2300], [T.lote + 0.2, 1500, 2300], [T.lote + 0.8, 830, 1230]];

export const Inmobiliaria: React.FC = () => {
  const t = useCurrentFrame() / 24, [, cx, cy, k] = camara(t);
  let i = 0; while (i < LAPIZ.length - 2 && t >= LAPIZ[i + 1][0]) i++;
  const [a, b] = [LAPIZ[i], LAPIZ[i + 1]], e = tw(t, a[0], b[0], 0, 1, E.io), traza = Math.sin(t * 31) * 9;
  const lam = [Local, Casas, Visita, Dueno, Entrega, Lote], ini = [-9, T.casas - 0.7, T.visita - 0.7, T.dueno - 0.7, T.llave - 0.7, T.lote - 0.1];
  const tit: [number, number, string[], string[]][] = [
    [-1, 2.1, ['Esta', 'inmobiliaria'], ['no', 'existe']], [2.1, T.puerta + 0.9, ['La', 'estamos'], ['dibujando', 'ahora']], [T.puerta + 0.9, T.casas, ['La', 'puerta', 'es'], ['un', 'buscador']],
    [T.casas, T.casas + 3.75, ['Cada', 'casa'], ['dice', 'todo']], [T.casas + 3.75, T.visita, ['Nada', 'de'], ['«consultar»']], [T.visita, T.visita + 2.95, ['La', 'visita'], ['la', 'elegís', 'vos']], [T.visita + 2.95, T.dueno, ['Y', 'al', 'vendedor'], ['ya', 'le', 'llegó']],
    [T.dueno, T.llave, ['El', 'dueño', 've'], ['cuántos', 'miraron']], [T.llave, T.lote, ['Lo', 'único', 'igual:'], ['una', 'persona']], [T.lote, 99, ['¿Qué', 'negocio'], ['dibujamos', 'ahora?']]];
  return (
    <AbsoluteFill style={{background: '#11468A'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <defs><pattern id="plano" width={1200} height={1200} patternUnits="userSpaceOnUse"><image href={staticFile('estudio/inmobiliaria/plano.jpg')} width={1200} height={1200} /></pattern></defs>
        <g transform={`translate(540 ${1030 - 20 * tw(t, T.lote, T.lote + 1)}) scale(${k}) translate(${-cx} ${-cy})`}>
          <rect x={-6000} y={-6000} width={12000} height={16000} fill="url(#plano)" />
          {lam.map((C, j) => t > ini[j] && (Math.abs(LAM[j][0] - cx) * k < 1250 && Math.abs(LAM[j][1] + 180 - cy) * k < 1650) && <g key={j} transform={`translate(${LAM[j].join(' ')})`}><C t={t} /></g>)}
        </g>
        <Lapiz x={a[1] + (b[1] - a[1]) * e + traza} y={a[2] + (b[2] - a[2]) * e + traza * 0.6} k={0.86} />
      </svg>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,36,80,.92) 0%, rgba(8,36,80,.82) 21%, rgba(8,36,80,0) 28%)'}} />
      <div style={{position: 'absolute', left: 74, top: 150, right: 74, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 27, letterSpacing: 1, color: '#BBD6FF'}}><span>PLANO · INMOBILIARIA DE EJEMPLO</span><span>{`${Math.min(6, 1 + ini.slice(1).filter((s) => t > s + 0.3).length)}/6`}</span></div>
      {tit.map(([p, q, l1, l2], j) => t >= p && t < q && <div key={j} style={{position: 'absolute', left: 72, top: 208, width: 950}}>
        <Rise t={j ? t : t + 2} a={j ? p : -1} words={l1} style={titular(108)} stagger={0.04} /><Rise t={j ? t : t + 2} a={j ? p + 0.1 : -1} words={l2} style={titular(j === 1 || j === 9 ? 110 : j === 7 ? 118 : 128, Q.amarillo)} stagger={0.04} /></div>)}
      {t > T.lote + 0.9 && <div style={{position: 'absolute', left: 300, width: 480, top: 1622, height: 110, background: '#fff', borderRadius: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, transform: `translateY(${tw(t, T.lote + 0.9, T.lote + 1.3, 90, 0, E.back)}px)`, opacity: tw(t, T.lote + 0.9, T.lote + 1.1)}}>
        <svg width={70} height={70} viewBox="0 0 48 48"><path d={ISO_A} fill="none" stroke="#663ADA" strokeWidth={6} /><path d={ISO_B} fill="none" stroke="#663ADA" strokeWidth={6} /></svg><span style={{fontFamily: SANS, fontWeight: 700, fontSize: 68, letterSpacing: -3, color: '#1B1238'}}>Ítera</span></div>}
    </AbsoluteFill>
  );
};
