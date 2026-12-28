// «Ahora te lo paso» (8/1) — Diccionario de mostrador. Una página impresa filmada de muy cerca: la cámara se mueve en unidades de
// página, una lapicera roja corrige y una fe de erratas da la definición buena. Concepto: CONCEPTO.md.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../../brand';
import {E, ISO_A, ISO_B, SANS, tw} from '../lib';
import Q from './tiempos.json';

loadFont({family: 'EB Garamond', url: staticFile('fonts/ebgaramond-400-normal.woff2'), weight: '400'});
loadFont({family: 'EB Garamond', url: staticFile('fonts/ebgaramond-400-italic.woff2'), weight: '400', style: 'italic'});
loadFont({family: 'EB Garamond', url: staticFile('fonts/ebgaramond-700-normal.woff2'), weight: '700'});
loadFont({family: 'Reenie', url: staticFile('fonts/reeniebeanie.woff2'), weight: '400'});
export const DICCIONARIO_DUR = Math.round(Q.dur * 24);

const D = 'estudio/diccionario';
const LIBRO = '"EB Garamond", Georgia, serif', ROJO = '#CE1F2B', TINTA = '#1E1715', AMARILLO = '#FFD21F';
const W = 2640, H = 3400, X1 = 610, X2 = 1600, CW = 900;

// ---------------------------------------------------------------- las otras entradas (para el que pausa)
type Entrada = [string, string, string];
const ANTES: Entrada[] = [
  ['abierto, ta.', 'adj.', 'Dicho de un local: que tiene la luz prendida, la puerta abierta y un cartel que lo dice, y aun así le preguntan.'],
  ['abono.', 'm.', 'Lo que se iba a pagar el cinco.'],
  ['abrir.', 'tr.', 'Hacer que empiece a sonar el teléfono.'],
  ['¿a cuánto me lo dejás?', 'expr.', 'Saludo.'],
  ['a cuenta.', 'loc. adv.', 'Fórmula con la que se lleva todo y se deja algo.'],
  ['acá nomás.', 'loc. adv.', 'Distancia de entre dos y treinta cuadras.'],
  ['acomodar.', 'tr.', 'Mover la mercadería de lugar hasta que el cliente la pida donde estaba antes.'],
  ['agenda.', 'f.', 'Cuaderno que en marzo ya es para anotar otra cosa.'],
  ['agosto.', 'm.', 'Mes que dura noventa días.'],
  ['ahí te aviso.', 'expr.', 'No.'],
  ['ahí voy.', 'expr.', 'Dicho de quien todavía no salió.'],
];
const DESPUES: Entrada[] = [
  ['ahora vengo.', 'expr.', 'Despedida.'],
  ['alambre.', 'm.', 'Material principal del arreglo provisorio que cumple once años.'],
  ['alias.', 'm.', 'Palabra que nunca es la que uno anotó.'],
  ['¿algo más chico no tenés?', 'expr.', 'Pregunta que se hace frente a un billete grande a las nueve de la mañana.'],
  ['anotámelo.', 'expr.', 'Contrato verbal sin vencimiento.'],
  ['aproximado, da.', 'adj.', 'Dicho de un precio: más.'],
];
const COL2: Entrada[] = [
  ['¿atendés?', 'expr.', 'Pregunta que hace quien ya está adentro.'],
  ['ayer.', 'adv.', 'Cuándo lo necesitaban.'],
  ['balance.', 'm.', 'Noche de diciembre con pizza fría.'],
  ['bancame un toque.', 'expr.', 'Véase ahora te lo paso.'],
  ['barato, ta.', 'adj.', 'Lo que siempre tiene el de la otra cuadra.'],
  ['bolsita.', 'f.', 'Lo único que se llevan sin preguntar el precio.'],
  ['buen día.', 'expr.', 'Se dice hasta las cuatro de la tarde.'],
  ['caja.', 'f.', 'Lugar donde siempre falta o sobra, nunca da.'],
  ['cambio.', 'm.', 'Lo que no hay.'],
  ['cartel.', 'm.', 'Texto grande, a la altura de los ojos, que nadie leyó.'],
  ['cerrado, da.', 'adj.', 'Invitación a golpear el vidrio.'],
  ['cinco minutos.', 'loc.', 'Véase marzo.'],
  ['cliente.', 'com.', 'Persona que llega cuando estás por comer. Se la quiere igual.'],
  ['compu.', 'f.', 'Lo que se colgó.'],
  ['contador, ra.', 'm. y f.', 'Única persona a la que se le contesta en el momento.'],
  ['cuaderno.', 'm.', 'Sistema de gestión con mancha de mate.'],
  ['¿cuánto falta?', 'expr.', 'Véase cinco minutos.'],
  ['descuento.', 'm.', 'Derecho adquirido por ser amigo de tu primo.'],
  ['domingo.', 'm.', 'Día de descanso en el que se hacen los pedidos.'],
  ['efectivo.', 'm.', 'Pregunta seguida de «¿y me hacés precio?».'],
  ['encargue.', 'm.', 'Lo que se pidió, se consiguió y nunca se vino a buscar.'],
  ['enero.', 'm.', 'Cartel escrito a mano que dice «vuelvo el 18».'],
];
const Bloque: React.FC<{x: number; y?: number; abajo?: number; es: Entrada[]; size?: number}> = ({x, y, abajo, es, size = 46}) => (
  <div style={{position: 'absolute', left: x, width: CW, top: y, bottom: abajo, fontFamily: LIBRO, fontSize: size, lineHeight: 1.22, textAlign: 'justify', color: TINTA}}>
    {es.map(([p, c, d]) => <div key={p} style={{paddingLeft: 40, textIndent: -40, marginBottom: 15}}><b>{p}</b> <i>{c}</i> {d}</div>)}
  </div>
);

// ---------------------------------------------------------------- lapicera roja
const trazo = (d: string, k: number, w = 9) => <path d={d} fill="none" stroke={ROJO} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - k} opacity={k > 0 ? 0.92 : 0} />;
/** Palabra escrita a mano: aparece de izquierda a derecha; la mano (foto) va detrás del trazo. */
const AMano: React.FC<{t: number; a: number; b: number; x: number; y: number; w: number; texto: string; size: number; rot?: number}> = ({t, a, b, x, y, w, texto, size, rot = -4}) => t < a ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%', fontFamily: 'Reenie', fontSize: size, lineHeight: 1, color: ROJO, whiteSpace: 'nowrap', mixBlendMode: 'multiply', clipPath: `inset(-20% ${100 - 108 * tw(t, a, b, 0, 1, E.io)}% -30% -5%)`}}>{texto}</div>
);
const Mano: React.FC<{t: number; pts: [number, number, number][]; sale: number}> = ({t, pts, sale}) => {
  if (t < pts[0][0] - 0.25 || t > sale + 0.3) return null;
  let i = 0;
  while (i < pts.length - 2 && t >= pts[i + 1][0]) i++;
  const [ta, xa, ya] = pts[i], [tb, xb, yb] = pts[i + 1];
  const k = tw(t, ta, tb, 0, 1, E.io);
  const v = Math.sin(t * 46) * 5 * (k > 0 && k < 1 ? 1 : 0);
  const fuera = tw(t, pts[0][0] - 0.25, pts[0][0], 1, 0, E.out) + tw(t, sale, sale + 0.28, 0, 1, E.in);
  return <Img src={staticFile(`${D}/mano.png`)} style={{position: 'absolute', width: 700, left: xa + (xb - xa) * k - 16 + fuera * 560, top: ya + (yb - ya) * k - 358 + v + fuera * 300, filter: 'drop-shadow(16px 30px 22px rgba(40,20,8,.45))'}} />;
};

/** Palabras que aparecen cuando se dicen. */
const Dicho: React.FC<{t: number; s: string; a: number[]}> = ({t, s, a}) => <>{s.split(' ').map((p, i) => <span key={i} style={{opacity: t >= a[i] ? 1 : 0}}>{p}{i < a.length - 1 ? ' ' : ''}</span>)}</>;

// ---------------------------------------------------------------- véase también: la entrada que resuelve el problema
/** Una tira pegada al pie con la única acepción que funciona; el «link» se toca y el pago entra. */
const Link: React.FC<{t: number}> = ({t}) => {
  if (t < Q.ver) return null;
  const cae = tw(t, Q.ver, Q.ver + 0.18, 0, 1, E.in), toca = tw(t, Q.sea + 0.12, Q.sea + 0.24) * (1 - tw(t, Q.sea + 0.3, Q.sea + 0.5)), pago = tw(t, Q.sea + 0.3, Q.sea + 0.6, 0, 1, E.back);
  const ve = (a: number) => ({opacity: t >= a ? 1 : 0});
  return (
    <div style={{position: 'absolute', left: X1 - 40, top: 2282, width: 1000, height: 650, background: '#FFFDF6', transform: `rotate(${-0.9 - 8 * (1 - cae)}deg) scale(${1 + 0.35 * (1 - cae)})`, boxShadow: `${4 + 60 * (1 - cae)}px ${12 + 160 * (1 - cae)}px ${22 + 90 * (1 - cae)}px rgba(50,28,6,.4)`, fontFamily: LIBRO, color: TINTA}}>
      <div style={{position: 'absolute', inset: 0, background: `url(${staticFile(`${D}/papel.jpg`)})`, backgroundSize: '700px', mixBlendMode: 'multiply', opacity: 0.5}} />
      <div style={{position: 'absolute', left: 50, top: 26, fontSize: 34, letterSpacing: 6, fontWeight: 700, color: '#663ADA'}}>VÉASE TAMBIÉN</div>
      <div style={{position: 'absolute', left: 44, top: 104, fontSize: 132, lineHeight: 1, fontWeight: 700, letterSpacing: -4, whiteSpace: 'nowrap', ...ve(Q.link)}}><span style={{display: 'inline-block', background: 'linear-gradient(#D9C8FF, #CDB6FF)', borderRadius: '14px 26px 18px 10px', padding: '0 16px 2px', color: '#382078'}}>link de pago.</span></div>
      <div style={{position: 'absolute', left: 60, top: 256, fontSize: 64, lineHeight: 1.16, letterSpacing: -0.8, whiteSpace: 'nowrap'}}><span style={ve(26.95)}><i>m.</i> Única forma conocida</span><br /><span style={ve(28.05)}>de que «ahora»</span> <b style={{color: ROJO, ...ve(Q.sea + 0.7)}}>sea ahora.</b></div>
      <div style={{position: 'absolute', left: 60, top: 446, width: 880, height: 158, borderRadius: 34, background: pago > 0.5 ? '#16915F' : '#663ADA', transform: `scale(${(1 - toca * 0.05) * tw(t, 26.0, 26.3, 0, 1, E.back)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, fontFamily: SANS, fontWeight: 750, fontSize: 78, letterSpacing: -2.5, color: '#fff', boxShadow: '0 14px 26px rgba(50,28,90,.3)'}}>
        {pago > 0 && <svg width={82} height={82} viewBox="0 0 24 24" style={{transform: `scale(${pago})`}}><circle cx={12} cy={12} r={12} fill="#fff" /><path d="M6.5 12.5 L10.5 16.5 L17.5 8.5" fill="none" stroke="#16915F" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>}{pago > 0 ? 'Pagado · 0:09' : 'Pagar $ 48.000'}</div>
    </div>
  );
};

// ---------------------------------------------------------------- la página
const Pagina: React.FC<{t: number}> = ({t}) => {
  const tacha = tw(t, Q.no - 0.4, Q.no - 0.22, 0, 1, E.io), tacha2 = tw(t, Q.no - 0.2, Q.no - 0.04, 0, 1, E.io);
  const cae = tw(t, Q.tira - 0.16, Q.tira, 0, 1, E.in);
  const golpe = t > Q.tira ? Math.exp(-(t - Q.tira) * 13) * Math.sin((t - Q.tira) * 50) : 0;
  const resalta = tw(t, -0.35, 0.55, 0, 1, E.io), resalta2 = tw(t, Q.comp + 0.05, Q.comp + 0.75, 0, 1, E.io);
  const fibron = (x: number, y: number, w: number, h: number, k: number) => <div style={{position: 'absolute', left: x, top: y, width: w * k, height: h, background: `linear-gradient(to bottom, ${AMARILLO} 0%, #FFE04A 45%, ${AMARILLO} 100%)`, opacity: 0.88, borderRadius: '14px 26px 18px 10px', transform: 'rotate(-0.7deg)', mixBlendMode: 'multiply'}} />;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, background: '#FFFAEC', boxShadow: '0 60px 140px rgba(60,35,0,.45)', filter: 'brightness(1.13) contrast(1.05)'}}>
      {/* lo impreso del otro lado, que se trasluce */}
      <div style={{position: 'absolute', inset: 0, transform: 'scaleX(-1)', opacity: 0.055, filter: 'blur(1.6px)'}}><Bloque x={X1} y={250} es={COL2} /><Bloque x={X2} y={270} es={[...ANTES, ...DESPUES, ...COL2.slice(0, 6)]} /></div>
      {fibron(X1 - 14, 1412, 640, 88, resalta)}
      {fibron(X1 + 168, 2166, 590, 84, resalta2)}
      <div style={{position: 'absolute', inset: 0, maskImage: `url(${staticFile(`${D}/tinta.png`)})`, maskSize: '900px 900px', WebkitMaskImage: `url(${staticFile(`${D}/tinta.png`)})`, WebkitMaskSize: '900px 900px'}}>
        <div style={{position: 'absolute', left: X1, right: 140, top: 120, display: 'flex', justifyContent: 'space-between', fontFamily: LIBRO, fontSize: 50, color: TINTA, borderBottom: `4px solid ${TINTA}`, paddingBottom: 14}}><b>abierto</b><span style={{letterSpacing: 6}}>19</span><b>enero</b></div>
        <Bloque x={X1} abajo={H - 1395} es={ANTES} />
        <div style={{position: 'absolute', left: X1 + CW + 44, top: 250, bottom: 130, width: 2.5, background: TINTA, opacity: 0.55}} />
        <Bloque x={X2} y={250} es={COL2} />
        <div style={{position: 'absolute', left: X1, top: 0, width: CW, fontFamily: LIBRO, color: TINTA}}>
          <div style={{position: 'absolute', top: 1400, fontWeight: 700, fontSize: 88, lineHeight: 1.1, letterSpacing: -1.5, whiteSpace: 'nowrap'}}>ahora te lo paso.</div>
          <div style={{position: 'absolute', top: 1505, fontSize: 44, whiteSpace: 'nowrap'}}><i>loc. adv.</i> (De <i>ahora</i>, «algún día».)</div>
          <div style={{position: 'absolute', top: 1566, fontSize: 60, whiteSpace: 'nowrap', letterSpacing: -0.5}}><b>1.</b> En este momento; <b>ya mismo.</b></div>
          <div style={{position: 'absolute', top: 1662, fontSize: 50, lineHeight: 1.26, whiteSpace: 'nowrap'}}><b>2.</b> Enseguida. <b>3.</b> En un rato, sin falta.<br /><b>4.</b> Apenas cuelgue con vos.<br /><b>5.</b> Cuando me paguen a mí.<br /><b>6.</b> ¿No te llegó?</div>
          <div style={{position: 'absolute', top: 1984, opacity: t > Q.ej - 0.05 ? 1 : 0, fontSize: 58, lineHeight: 1.2, whiteSpace: 'nowrap'}}><i>Ej.:</i> —¿Y la transferencia?<br />—<i>Ahora te lo paso.</i> <span style={{fontSize: 46}}>(14/3/2019)</span></div>
          <div style={{position: 'absolute', top: 2160, opacity: t > Q.ant - 0.05 ? 1 : 0, fontSize: 66, whiteSpace: 'nowrap', letterSpacing: -0.8}}><i>Ant.:</i> <b>comprobante adjunto.</b></div>
        </div>
        <Bloque x={X1} y={2292} es={DESPUES} />
      </div>
      {/* correcciones */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'multiply'}}>
        {trazo(`M${X1 + 44} 1616 C${X1 + 250} 1596 ${X1 + 520} 1622 ${X1 + 800} 1598`, tacha, 11)}{trazo(`M${X1 + 790} 1628 C${X1 + 560} 1600 ${X1 + 300} 1634 ${X1 + 60} 1602`, tacha2, 9)}
        {trazo('M66 1628 C200 1602 380 1616 552 1566', tw(t, Q.tampoco, Q.tampoco + 0.17, 0, 1, E.io))}
        {trazo('M72 1776 C200 1754 350 1760 512 1714', tw(t, Q.lunes - 0.2, Q.lunes - 0.05, 0, 1, E.io))}
        {trazo('M66 2152 C180 2128 360 2130 548 2092 M96 2176 C220 2152 380 2150 520 2122', tw(t, Q.que + 0.72, Q.que + 1.05, 0, 1, E.io), 8)}
        {trazo(`M${X1 + 545} 2050 C${X1 + 620} 2028 ${X1 + 690} 2046 ${X1 + 684} 2092 C${X1 + 676} 2136 ${X1 + 508} 2140 ${X1 + 500} 2094 C${X1 + 496} 2054 ${X1 + 590} 2030 ${X1 + 655} 2044`, tw(t, Q.anio + 0.68, Q.anio + 1.15, 0, 1, E.io), 8)}
      </svg>
      <AMano t={t} a={Q.min + 0.35} b={Q.min + 1.6} x={64} y={1560} w={560} texto="en 5 minutos" size={122} rot={-5} />
      <AMano t={t} a={Q.tarde + 0.1} b={Q.tarde + 0.8} x={76} y={1706} w={560} texto="a la tarde" size={128} rot={-5} />
      <AMano t={t} a={Q.lunes + 0.05} b={Q.lunes + 0.72} x={72} y={1850} w={560} texto="el lunes" size={138} rot={-4} />
      <AMano t={t} a={Q.que + 0.06} b={Q.que + 0.7} x={56} y={1996} w={600} texto="¿qué lunes?" size={142} rot={-4} />
      {/* fe de erratas: una tira pegada encima */}
      {t >= Q.tira - 0.16 && (
        <div style={{position: 'absolute', left: X1 - 36, top: 1570 - 420 * (1 - cae), width: 985, height: 402, transform: `rotate(${1.1 + 9 * (1 - cae) + golpe * 1.2}deg) scale(${1 + 0.35 * (1 - cae)})`, background: '#FFFDF6', boxShadow: `${4 + 60 * (1 - cae)}px ${10 + 160 * (1 - cae)}px ${18 + 90 * (1 - cae)}px rgba(50,28,6,${0.42 - 0.2 * (1 - cae)}), inset 0 0 0 1.5px rgba(120,90,40,.18)`, clipPath: 'polygon(-20% -80%, 120% -80%, 120% 130%, -20% 130%)', fontFamily: LIBRO, color: TINTA}}>
          <div style={{position: 'absolute', inset: 0, background: `url(${staticFile(`${D}/papel.jpg`)})`, backgroundSize: '700px', mixBlendMode: 'multiply', opacity: 0.5}} />
          <div style={{position: 'absolute', left: 48, top: 18, fontSize: 32, letterSpacing: 7, fontWeight: 700, color: ROJO}}>FE DE ERRATAS</div>
          <div style={{position: 'absolute', left: 48, top: 62, fontSize: 90, lineHeight: 1.12, letterSpacing: -1.6, whiteSpace: 'nowrap'}}><Dicho t={t} s="Unidad de tiempo" a={[11.72, 12.2, 12.38]} /><br /><Dicho t={t} s="que va de cinco minutos" a={[13.12, 13.3, 13.55, 13.75, 14.15]} />
            {/* la espera: puntos suspensivos que no terminan nunca */}
            <br /><span style={{letterSpacing: 5}}>{t < Q.marzo ? '.'.repeat(Math.max(0, Math.min(26, Math.floor((t - 14.72) * 21)))) : ''}</span></div>
          {t >= Q.marzo && <div style={{position: 'absolute', left: 40, top: 214, fontFamily: LIBRO, fontWeight: 700, fontSize: 196, lineHeight: 1, letterSpacing: -7, color: ROJO, whiteSpace: 'nowrap', mixBlendMode: 'multiply', transformOrigin: '30% 60%', transform: `rotate(-3.5deg) scale(${1 + 0.9 * (1 - tw(t, Q.marzo, Q.marzo + 0.1, 0, 1, E.in))})`}}>a marzo.</div>}
        </div>
      )}
      <Link t={t} />
      <Mano t={t} sale={Q.tampoco + 0.2} pts={[[Q.min + 0.3, 80, 1660], [Q.min + 1.6, 545, 1615], [Q.tampoco - 0.08, 72, 1628], [Q.tampoco + 0.17, 552, 1568]]} />
      <Mano t={t} sale={Q.lunes - 0.02} pts={[[Q.tarde + 0.08, 90, 1810], [Q.tarde + 0.8, 455, 1775], [Q.lunes - 0.24, 76, 1776], [Q.lunes - 0.04, 512, 1716]]} />
      {/* papel, lomo y luz */}
      <div style={{position: 'absolute', inset: 0, background: `url(${staticFile(`${D}/papel.jpg`)})`, backgroundSize: '1536px', mixBlendMode: 'multiply'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(70,38,8,.62) 0px, rgba(90,52,14,.26) 120px, rgba(110,70,24,0) 420px, rgba(255,255,255,.0) 1700px, rgba(80,46,10,.16) 2640px)', mixBlendMode: 'multiply'}} />
    </div>
  );
};

const Golpe: React.FC<{t: number; a: number; b: number; texto: string; size: number; top: number; fondo: string; tinta: string; rot?: number; dy?: number}> = ({t, a, b, texto, size, top, fondo, tinta, rot = -3, dy = 0}) => t < a || t >= b ? null : (
  <AbsoluteFill style={{background: fondo}}>
    <AbsoluteFill style={{background: `url(${staticFile(`${D}/papel.jpg`)})`, backgroundSize: '1400px', mixBlendMode: 'multiply'}} />
    <AbsoluteFill style={{maskImage: `url(${staticFile(`${D}/tinta.png`)})`, maskSize: '1500px', WebkitMaskImage: `url(${staticFile(`${D}/tinta.png`)})`, WebkitMaskSize: '1500px'}}>
      <div style={{position: 'absolute', left: -200, right: -200, top, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: LIBRO, fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.05, color: tinta, fontVariantNumeric: 'lining-nums', transform: `translateY(${dy}px) rotate(${rot}deg) scale(${1.16 - 0.16 * tw(t, a, a + 0.12, 0, 1, E.out) + 0.03 * (t - a)})`}}>{texto}</div>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(112deg, rgba(40,20,20,.42) 0%, rgba(40,20,20,.24) 17%, rgba(40,20,20,0) 25%, rgba(40,20,20,0) 72%, rgba(40,20,20,.34) 100%)', mixBlendMode: 'multiply'}} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- cámara: [segundo, desde(x, y, escala, giro, inclinación), hasta]
type C = [number, number, number, number, number];
const PLANOS: [number, C, C][] = [
  [0, [925, 1500, 1.44, -2.5, 14], [932, 1505, 1.54, -1, 11]],
  [Q.loc, [835, 1530, 2.35, 3, 18], [870, 1530, 2.45, 3, 16]],
  [Q.sig, [1010, 1570, 1.24, -1, 8], [1010, 1574, 1.28, -1, 8]],
  [Q.ya, [1250, 1604, 2.35, -4, 20], [1270, 1604, 2.7, -4, 20]],
  [Q.no - 0.5, [1010, 1620, 1.22, 2, 8], [1010, 1620, 1.17, 2, 8]],
  [Q.min, [330, 1610, 1.78, 3, 14], [345, 1610, 1.88, 2, 12]],
  [Q.tarde - 0.04, [320, 1765, 1.95, -5, 16], [320, 1765, 2.05, -5, 16]],
  [Q.lunes, [330, 1880, 1.72, 4, 12], [330, 1890, 1.76, 4, 12]],
  [Q.que, [340, 1960, 1.5, -3, 12], [335, 2030, 1.78, -3, 12]],
  [Q.tira - 0.22, [1062, 1740, 0.98, -2, 6], [1062, 1748, 1.06, -1, 6]],
  [13.05, [1010, 1722, 1.18, 2, 8], [1010, 1735, 1.24, 1, 8]],
  [14.68, [835, 1830, 1.75, -3, 14], [1080, 1838, 1.9, -1, 12]],
  [Q.marzo, [1045, 1840, 1.13, 3, 10], [1045, 1840, 1.19, 2, 10]],
  [Q.ej, [1010, 2030, 1.2, -2, 10], [1000, 2040, 1.26, -2, 10]],
  [Q.anio, [1130, 2078, 1.75, 4, 14], [1140, 2078, 1.95, 4, 14]],
  [Q.ant, [800, 2200, 1.75, -3, 14], [800, 2200, 1.8, -3, 14]],
  [Q.comp, [995, 2205, 1.3, 1, 10], [995, 2208, 1.36, 0, 8]],
  [Q.ver - 0.12, [1062, 2560, 1.0, -2, 8], [1062, 2566, 1.05, -1, 7]],
  [Q.link - 0.05, [1000, 2450, 1.42, 3, 14], [1010, 2455, 1.5, 2, 12]],
  [26.85, [1062, 2590, 1.05, 1, 8], [1062, 2596, 1.1, 0, 7]],
  [Q.sea - 0.05, [1062, 2720, 1.18, -3, 10], [1062, 2690, 1.12, -1, 7]],
];

export const Diccionario: React.FC<{withAudio?: boolean; fondo?: number}> = ({withAudio = true, fondo}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (fondo ?? frame) / fps;
  let i = 0;
  while (i < PLANOS.length - 1 && t >= PLANOS[i + 1][0]) i++;
  const b = i < PLANOS.length - 1 ? PLANOS[i + 1][0] : Q.fin;
  const k = tw(t, PLANOS[i][0], b, 0, 1, E.out);
  const z = tw(t, Q.fin, Q.fin + 0.75, 0, 1, E.io);
  const c = PLANOS[i][1].map((v, j) => v + (PLANOS[i][2][j] - v) * k).map((v, j) => v + ([W / 2, H / 2 + 40, 0.395, -5, 0][j] - v) * z);
  const tiem = [Q.no, Q.tira, Q.marzo, Q.ver + 0.16].reduce((s, a) => t >= a ? s + Math.exp(-(t - a) * 11) * Math.sin((t - a) * 62) * 15 : s, 0);
  const cerca = Math.min(1, Math.max(0, (c[2] - 0.9) / 0.8)) * (1 - z);
  const pulso = (s: string) => (random(s + Math.floor(t * 8)) - 0.5) * 1.6;
  const logo = (a: number, d = 0.35) => tw(t, Q.logo + a, Q.logo + a + d, 0, 1, E.out);
  return (
    <AbsoluteFill style={{background: AMARILLO, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `url(${staticFile(`${D}/papel.jpg`)})`, backgroundSize: '900px', mixBlendMode: 'multiply', opacity: 0.75}} />
      <AbsoluteFill style={{perspective: 1700, perspectiveOrigin: '50% 50%'}}>
        <div style={{position: 'absolute', left: 540 + pulso('x') * (1 - z), top: 960 - 190 * z + tiem + pulso('y') * (1 - z), width: 0, height: 0, transformStyle: 'preserve-3d', transform: `rotateX(${c[4]}deg) rotateZ(${c[3]}deg) scale(${c[2]}) translate(${-c[0]}px, ${-c[1]}px)`}}>
          <Pagina t={t} />
        </div>
      </AbsoluteFill>
      {/* foco corto arriba y abajo */}
      {cerca > 0.02 && ([['to top', 0, 34], ['to bottom', 66, 100]] as const).map(([dir]) => (
        <AbsoluteFill key={dir} style={{backdropFilter: `blur(${9 * cerca}px)`, maskImage: `linear-gradient(${dir}, transparent 66%, #000 98%)`, WebkitMaskImage: `linear-gradient(${dir}, transparent 66%, #000 98%)`}} />
      ))}
      {/* sol de ventana, con la sombra de los parantes */}
      <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: 1 - 0.7 * z, background: `linear-gradient(${112 + t * 0.35}deg, rgba(58,34,44,.86) 0%, rgba(58,34,44,.66) 14%, rgba(58,34,44,0) 23%, rgba(58,34,44,0) 45%, rgba(58,34,44,.42) 49%, rgba(58,34,44,.42) 52%, rgba(58,34,44,0) 56%, rgba(58,34,44,0) 74%, rgba(58,34,44,.62) 92%, rgba(58,34,44,.78) 100%)`}} />
      <AbsoluteFill style={{mixBlendMode: 'soft-light', background: 'radial-gradient(70% 45% at 62% 40%, rgba(255,232,170,.75), rgba(255,232,170,0) 100%)'}} />
      {/* tres golpes a pantalla completa */}
      <Golpe t={t} a={Q.no + 0.04} b={Q.min} texto="No." size={680} top={560} fondo={AMARILLO} tinta={TINTA} dy={tiem * 1.4} />
      <Golpe t={t} a={Q.marzo + 0.5} b={Q.ej} texto="marzo." size={385} top={690} fondo="#D3202C" tinta="#FFF3D6" rot={-6} />
      <Golpe t={t} a={Q.anio + 0.02} b={Q.anio + 0.62} texto="2019" size={500} top={620} fondo="#1B1614" tinta={AMARILLO} rot={3} />
      {/* cierre */}
      {t >= Q.logo && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1478, textAlign: 'center', color: '#24163E'}}>
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: logo(0)}}>
            <svg viewBox="0 0 48 48" width={104} height={104} style={{overflow: 'visible'}}><g fill="none" strokeWidth={8} strokeLinejoin="round">{[ISO_A, ISO_B].map((d, j) => <path key={j} d={d} stroke={j ? '#382078' : '#663ADA'} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tw(t, Q.logo + j * 0.12, Q.logo + 0.6 + j * 0.12, 0, 1, E.io)} />)}</g></svg>
            <span style={{fontFamily: SANS, fontWeight: 720, fontSize: 100, letterSpacing: -4}}>Ítera</span>
          </div>
          <div style={{fontFamily: LIBRO, fontStyle: 'italic', fontSize: 62, marginTop: 8, opacity: logo(0.3)}}>Cobros con link, a medida</div>
        </div>
      )}
      {withAudio && Object.entries(Q.voz).map(([id, a]) => <Sequence key={id} from={Math.round(a * fps)}><Audio src={staticFile(`locucion/diccionario${id === 'd7' ? '2' : ''}/${id}.wav`)} /></Sequence>)}
      {withAudio && <Audio src={staticFile(`${D}/sonido.wav`)} volume={0.8} />}
    </AbsoluteFill>
  );
};
