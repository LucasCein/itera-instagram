// Historias del 4 al 10/1/2027. La ficha de cada una está en historias/DIA.json.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Grano, LIBRO, Marca, SANS} from '../base';
import {Caja, foto, Historias, HistoriasVideo, Renglon} from './base';

const mover = (f: number, xs: number[], ys: number[], easing = Easing.inOut(Easing.cubic)) => interpolate(f, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

/* ---------- 5/1 · la carta: una sola interfaz que se transforma (h1 el PDF, h2 la página, h3 la invitación) ---------- */
const BORDO = '#6A1022', MASA = '#FFF4E1', DORADO = '#F2A93B', NEGRO = '#22110D';
// Tres columnas de una carta de ejemplo. [texto, precio]; sin precio = título de sección.
const COLUMNAS: [string, string?][][] = [
  [['Entradas'], ['Empanada de carne', '2.400'], ['Empanada de verdura', '2.400'], ['Provoleta', '9.800'], ['Rabas', '15.200'], ['Tortilla de papas', '11.500'], ['Matambre arrollado', '10.900'], ['Bebidas'], ['Agua sin gas', '2.900'], ['Agua con gas', '2.900'], ['Gaseosa', '3.400'], ['Pomelo exprimido', '4.600'], ['Limonada', '4.900'], ['Cerveza tirada', '5.200'], ['Vermú con soda', '5.800'], ['Vino de la casa', '7.900'], ['Copa de tinto', '4.500'], ['Café'], ['Café', '2.300'], ['Cortado', '2.500'], ['Café con leche', '3.200'], ['Té', '2.200']],
  [['Pastas'], ['Tallarines', '12.300'], ['Ravioles de ricota', '13.900'], ['Ñoquis de papa', '12.300'], ['Canelones', '14.200'], ['Lasaña', '15.100'], ['Salsas'], ['Fileto', '1.900'], ['Bolognesa', '2.800'], ['Crema', '2.300'], ['Pesto', '2.600'], ['Minutas'], ['Revuelto gramajo', '12.900'], ['Suprema', '14.800'], ['Milanesa de la casa', '16.500'], ['Bife con papas', '19.700'], ['Pollo al limón', '14.400'], ['Merluza a la romana', '15.600'], ['Guarnición'], ['Papas fritas', '6.200'], ['Puré', '5.400'], ['Ensalada mixta', '6.100']],
  [['Parrilla'], ['Asado de tira', '21.500'], ['Vacío', '22.800'], ['Entraña', '24.300'], ['Chorizo', '4.700'], ['Morcilla', '4.300'], ['Mollejas', '18.900'], ['Postres'], ['Flan mixto', '6.400'], ['Budín de pan', '5.900'], ['Panqueque', '7.200'], ['Queso y dulce', '6.300'], ['Helado', '5.800'], ['Ensalada de frutas', '5.600'], ['Tiramisú', '7.900'], ['Vinos'], ['Malbec joven', '16.800'], ['Malbec reserva', '28.400'], ['Cabernet franc', '24.900'], ['Torrontés', '17.300'], ['Espumante', '26.700'], ['Sidra', '9.900']],
];
const FILA = 48, Y0 = 330, X0 = 62, PASO = 330, LETRA = 21;
const Hoja: React.FC<{sin?: string}> = ({sin}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1500, background: '#FBF5E6', color: NEGRO, fontFamily: LIBRO, fontWeight: 700}}>
    <div style={{position: 'absolute', inset: 26, border: `3px double ${BORDO}`}} />
    <div style={{position: 'absolute', top: 74, width: 1080, textAlign: 'center', fontSize: 84, letterSpacing: -2, color: BORDO}}>Bodegón La Esquina</div>
    <div style={{position: 'absolute', top: 188, width: 1080, textAlign: 'center', fontSize: 28}}>Carta de ejemplo</div>
    {COLUMNAS.map((c, i) => c.map(([t, p], j) => t === sin ? null : (
      <div key={t + j} style={{position: 'absolute', left: X0 + i * PASO, top: Y0 + j * FILA, width: 296, display: 'flex', alignItems: 'baseline', fontSize: p ? LETRA : 31, color: p ? NEGRO : BORDO, whiteSpace: 'nowrap'}}>
        <span>{t}</span>{p && <><span style={{flex: 1, borderBottom: '2px dotted rgba(34,17,13,.45)', margin: '0 6px'}} /><span>{p}</span></>}
      </div>
    )))}
  </div>
);
/** La hoja vista por la pantalla: `fx, fy` es el punto de la hoja que queda en el centro. */
const Visor: React.FC<{s: number; fx: number; fy: number; sin?: string}> = ({s, fx, fy, sin}) => (
  <div style={{position: 'absolute', left: 540 - fx * s, top: 960 - fy * s, transform: `scale(${s})`, transformOrigin: '0 0'}}>
    <div style={{position: 'absolute', width: 1080, height: 1500, boxShadow: '0 20px 60px rgba(0,0,0,.5)'}} /><Hoja sin={sin} />
  </div>
);
const Aparece: React.FC<{desde: number; hasta?: number; children: React.ReactNode}> = ({desde, hasta = 9999, children}) => {
  const f = useCurrentFrame();
  if (f < desde || f >= hasta) return null;
  const e = mover(f - desde, [0, 8], [0, 1], Easing.out(Easing.back(1.7)));
  return <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, e * 1.5), transform: `translateY(${(1 - e) * 30}px)`}}>{children}</div>;
};
const Musica: React.FC<{base: string; total: number}> = ({base, total}) => <Audio src={staticFile(`music/${base}.mp3`)} volume={(f) => 0.45 * interpolate(f, [0, 8, total - 24, total], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />;

const MILA = {fx: 540, fy: Y0 + 14 * FILA + 14, s: 3}; // donde termina h1 y empieza h2
const BuscarEnPdf: React.FC = () => {
  const f = useCurrentFrame();
  const t = [26, 52, 78, 106, 126, 152, 172, 200];
  const s = mover(f, t, [1, 2.8, 2.8, 2.9, 2.9, 2.8, 2.8, MILA.s]);
  const fx = mover(f, t, [540, 215, 215, 868, 868, 868, 868, MILA.fx]);
  const fy = mover(f, t, [750, 850, 850, 790, 790, 1180, 1180, MILA.fy]);
  const largo = 2100, trazo = mover(f, [206, 224], [largo, 0], Easing.out(Easing.quad));
  return (
    <AbsoluteFill style={{background: '#4A4648', overflow: 'hidden'}}>
      <Visor s={s} fx={fx} fy={fy} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}} fill="none" stroke="#E2321F" strokeWidth={13} strokeLinecap="round">
        <path d="M70 968C60 870 330 868 560 874C820 880 1022 890 1018 962C1012 1040 760 1046 520 1042C260 1038 60 1034 74 940" strokeDasharray={largo} strokeDashoffset={trazo} opacity={f < 206 ? 0 : 1} />
      </svg>
      <Aparece desde={0} hasta={60}><Renglon size={78} fondo={BORDO} color={MASA} style={{left: 66, top: 268}}>¿Cuánto sale<br />la milanesa?</Renglon></Aparece>
      <Aparece desde={62} hasta={108}><Renglon size={64} fondo="#fff" style={{left: 66, top: 290}}>Estas son las bebidas…</Renglon></Aparece>
      <Aparece desde={112} hasta={172}><Renglon size={64} fondo="#fff" style={{left: 66, top: 290}}>…y estos, los postres</Renglon></Aparece>
      <Aparece desde={210}><Renglon size={78} fondo={DORADO} color={NEGRO} style={{left: 66, top: 268, transform: 'rotate(-2deg)'}}>¡Acá estaba!</Renglon></Aparece>
      <Aparece desde={240}><Renglon size={58} fondo={BORDO} color={MASA} style={{left: 66, top: 1340}}>Así se lee una carta en PDF<br />desde el celular</Renglon></Aparece>
      <Musica base="base-curioso" total={312} />
    </AbsoluteFill>
  );
};
const HechaPagina: React.FC = () => {
  const f = useCurrentFrame();
  const cae = mover(f, [16, 52], [0, 1], Easing.in(Easing.cubic));
  const k = mover(f, [40, 78], [0, 1]);
  const plato = mover(f, [50, 92], [0, 1], Easing.out(Easing.cubic));
  const de = (a: number, b: number) => a + (b - a) * k;
  const izq = 540 - (MILA.fx - X0 - PASO) * MILA.s, y = 960 - (MILA.fy - Y0 - 14 * FILA) * MILA.s, chica = LETRA * MILA.s;
  const cambio = mover(f, [196, 222], [0, 1], Easing.inOut(Easing.quad));
  const precio = Math.round((16500 + 1400 * cambio) / 100) * 100;
  return (
    <AbsoluteFill style={{background: BORDO, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1130, overflow: 'hidden', clipPath: `circle(${plato * 118}% at 50% 86%)`}}>
        <Img src={foto('milanesa')} style={{position: 'absolute', width: 1330, left: -125, top: -400, transform: `scale(${1.22 - 0.16 * mover(f, [50, 300], [0, 1], Easing.out(Easing.quad))}) rotate(${(1 - plato) * 14}deg)`}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(40,5,10,.55), transparent 30%, transparent 78%, rgba(106,16,34,.9))'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1090, bottom: 0, background: BORDO, opacity: k}} />
      <div style={{position: 'absolute', inset: 0, visibility: cae < 1 ? 'visible' : 'hidden', transform: `translateY(${cae * 4600}px) rotate(${cae * 9}deg)`}}>
        <Visor s={MILA.s} fx={MILA.fx} fy={MILA.fy} sin="Milanesa de la casa" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: y - 14, height: chica * 1.55, background: '#FBF5E6', opacity: Math.max(0, 1 - k * 7), boxShadow: '0 14px 30px rgba(0,0,0,.35)'}} />
      <div style={{position: 'absolute', left: de(izq, 66), top: de(y, 1118), fontFamily: LIBRO, fontWeight: 700, fontSize: de(chica, 112), letterSpacing: de(0, -4), lineHeight: 1.15, whiteSpace: 'nowrap', color: k > 0.1 ? MASA : NEGRO}}>Milanesa de la casa</div>
      <div style={{position: 'absolute', left: de(izq + 218 * MILA.s, 66), top: de(y, 1252), fontFamily: k > 0.1 ? SANS : LIBRO, fontWeight: 700, fontSize: de(chica, 92), letterSpacing: de(0, -4), lineHeight: 1.15, whiteSpace: 'nowrap', color: k > 0.1 ? DORADO : NEGRO}}>{k > 0.1 ? '$ ' : ''}{precio.toLocaleString('es-AR')}</div>
      <Aparece desde={92}><Caja x={66} y={1392} w={940} style={{fontWeight: 600, fontSize: 45, lineHeight: 1.3, letterSpacing: -1.2, color: MASA}}>Para dos, con papas o ensalada.<br />También sin sal.</Caja></Aparece>
      <Aparece desde={100} hasta={184}><Renglon size={66} fondo={MASA} color={BORDO} style={{left: 66, top: 268}}>La misma carta,<br />hecha página</Renglon></Aparece>
      <Aparece desde={190}><Renglon size={66} fondo={DORADO} color={NEGRO} style={{left: 66, top: 268}}>¿Cambió un precio?<br />Se corrige una sola vez</Renglon></Aparece>
      <Aparece desde={128}><Caja x={66} y={1534} style={{fontWeight: 600, fontSize: 30, color: MASA, opacity: 0.75}}>Diseño de ejemplo</Caja></Aparece>
      <Musica base="base-curioso" total={300} />
    </AbsoluteFill>
  );
};
const TuCarta: React.FC = () => (
  <AbsoluteFill style={{background: DORADO, overflow: 'hidden'}}>
    <Img src={staticFile('estudio/feed/codigo/milanesa.png')} style={{position: 'absolute', width: 1190, left: 0, top: 1010, filter: 'drop-shadow(0 30px 40px rgba(110,50,0,.45))'}} />
    <Caja x={66} y={262} w={960} style={{fontFamily: LIBRO, fontWeight: 700, fontSize: 142, lineHeight: 0.94, letterSpacing: -6, color: BORDO}}>¿Tu carta también hay que agrandarla?</Caja>
    <Caja x={66} y={700} w={930} style={{fontWeight: 650, fontSize: 50, lineHeight: 1.2, letterSpacing: -1.6, color: NEGRO}}>Si tenés un restaurante, contanos por acá cómo la mostrás hoy y vemos cómo podría ser.</Caja>
    <Marca color={NEGRO} uno size={48} style={{position: 'absolute', left: 66, top: 916}} />
    <Grano o={0.1} />
  </AbsoluteFill>
);

/* ---------- 10/1 · la cabaña: una maqueta que sale del celular (scripts/feed/cabana.py) ---------- */
const Domingo: React.FC = () => (
  <AbsoluteFill style={{background: '#050B1E'}}>
    <Img src={staticFile('estudio/feed/cabana.png')} style={{position: 'absolute', inset: 0, width: 1080}} />
    <Caja x={66} y={252} style={{fontFamily: LIBRO, fontWeight: 700, fontSize: 132, letterSpacing: -5, color: '#FFE9C2', whiteSpace: 'nowrap'}}>Domingo, 22:40</Caja>
    <Caja x={70} y={420} w={1000} style={{fontWeight: 600, fontSize: 42, lineHeight: 1.18, letterSpacing: -1.5, color: '#DCE4FF'}}>Alguien está eligiendo dónde dormir en febrero.</Caja>
    <Grano o={0.08} />
  </AbsoluteFill>
);

export const historias: Historias = {'2027-01-05/h3': TuCarta, '2027-01-10/h1': Domingo};
export const videos: HistoriasVideo = {'2027-01-05/h1': {cuadros: 312, C: BuscarEnPdf}, '2027-01-05/h2': {cuadros: 300, C: HechaPagina}};
