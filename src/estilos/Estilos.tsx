import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {brand} from '../brand';
import {LogoMark} from '../campaign/components/Logo';

// Cuadros de muestra de direcciones de arte para los próximos Reels de autor.
// Cada uno es el fotograma clave de un concepto distinto, con su propio estilo de subtítulos (los Reels van hablados).
loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});
loadFont({family: 'Caveat', url: staticFile('fonts/caveat.woff2'), weight: '500 700'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});

const anton = brand.condensed;
const serif = brand.serif;
const sans = brand.font;
const mono = '"IBM Plex Mono", monospace';
const hand = '"Caveat", cursive';
const marker = '"Permanent Marker", cursive';

const Halftone: React.FC<{id: string; color: string; size?: number; r?: number}> = ({id, color, size = 14, r = 3.2}) => (
  <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <circle cx={size / 2} cy={size / 2} r={r} fill={color} />
  </pattern>
);

// 1. HORAS — tapa de diario brutalista
const Diario: React.FC = () => {
  const paper = '#EFEBE1', ink = '#111111', red = '#E8341C';
  return (
    <AbsoluteFill style={{background: paper, color: ink, overflow: 'hidden'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs><Halftone id="ht" color={ink} /><Halftone id="htr" color={red} size={12} r={3.6} /></defs>
        <rect x={0} y={1180} width={1080} height={420} fill="url(#htr)" opacity={0.9} />
      </svg>
      <div style={{position: 'absolute', top: 70, left: 60, right: 60, borderBottom: `6px solid ${ink}`, paddingBottom: 14,
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
        <div style={{fontFamily: serif, fontStyle: 'italic', fontSize: 92, lineHeight: 0.9}}>El Comerciante</div>
        <div style={{fontFamily: mono, fontSize: 22, textAlign: 'right', lineHeight: 1.3}}>EDICIÓN EXTRA<br />LUNES 21·12</div>
      </div>
      <div style={{position: 'absolute', top: 210, left: 60, right: 60, height: 6, background: ink}} />
      <div style={{position: 'absolute', top: 230, left: 40, fontFamily: anton, fontSize: 1020, lineHeight: 0.8, letterSpacing: -40, color: ink}}>11</div>
      <div style={{position: 'absolute', top: 1050, left: 60, background: red, color: paper, fontFamily: anton, fontSize: 150, lineHeight: 1,
        padding: '6px 26px', transform: 'rotate(-3deg)'}}>HORAS</div>
      <div style={{position: 'absolute', top: 1060, left: 520, width: 500, fontFamily: mono, fontSize: 30, lineHeight: 1.35}}>
        por semana se van en pasar pedidos del WhatsApp a la planilla.
      </div>
      {/* subtítulo: barra de titular */}
      <div style={{position: 'absolute', top: 1290, left: 60, right: 60, background: ink, color: paper, padding: '22px 30px',
        fontFamily: anton, fontSize: 84, lineHeight: 1.02, textTransform: 'uppercase'}}>
        Eso perdés <span style={{color: red}}>por semana</span>
      </div>
      <div style={{position: 'absolute', top: 1460, left: 60, right: 60, display: 'flex', gap: 24, fontFamily: mono, fontSize: 22}}>
        <span>▲ TIEMPO PERDIDO</span><span>▲ 572 HS / AÑO</span><span>▲ 24 DÍAS</span>
      </div>
    </AbsoluteFill>
  );
};

// 2. LA LIBRETA — dibujado a mano en un cuaderno
const Libreta: React.FC = () => {
  const blue = '#2340A8', redp = '#D23A2E';
  return (
    <AbsoluteFill style={{background: '#FBF8F0', overflow: 'hidden'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M44 0H0V44" fill="none" stroke="#B9CBE3" strokeWidth="1.6" />
          </pattern>
          <filter id="wob"><feTurbulence baseFrequency="0.03" numOctaves="2" seed="3" /><feDisplacementMap in="SourceGraphic" scale="5" /></filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#grid)" />
        <line x1={120} y1={0} x2={120} y2={1920} stroke="#E79A9A" strokeWidth={3} />
        {/* espiral */}
        {Array.from({length: 22}, (_, i) => <ellipse key={i} cx={40} cy={60 + i * 86} rx={22} ry={10} fill="none" stroke="#777" strokeWidth={5} />)}
        <g filter="url(#wob)" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* comerciante dibujada */}
          <circle cx={560} cy={560} r={110} stroke={blue} strokeWidth={7} />
          <path d="M455 520 C 470 410, 650 400, 668 520 C 640 470, 560 455, 470 520" stroke={blue} strokeWidth={7} />
          <path d="M520 560 q 8 -10 16 0 M590 560 q 8 -10 16 0" stroke={blue} strokeWidth={6} />
          <path d="M520 610 q 40 34 80 0" stroke={blue} strokeWidth={6} />
          <path d="M470 680 C 430 760, 420 900, 430 1010 L 700 1010 C 705 900, 690 760, 650 680" stroke={blue} strokeWidth={7} />
          <path d="M470 760 C 420 820, 380 860, 360 840" stroke={blue} strokeWidth={7} />
          {/* libreta en la mano */}
          <path d="M250 760 l 150 -40 l 30 170 l -150 40 Z" stroke={blue} strokeWidth={7} />
          <path d="M280 790 l 90 -24 M286 825 l 90 -24 M292 860 l 60 -16" stroke={blue} strokeWidth={4} />
          {/* tachones y notas */}
          <path d="M700 330 c 40 -20 90 -10 120 10 M690 360 c 60 -10 120 0 150 20" stroke={redp} strokeWidth={6} />
          <path d="M760 760 c 30 -50 90 -40 100 0 c 10 40 -60 70 -100 0" stroke={redp} strokeWidth={6} />
        </g>
        <rect x={150} y={1120} width={520} height={56} fill="#FFE76A" opacity={0.75} transform="rotate(-1.5 400 1150)" />
      </svg>
      <div style={{position: 'absolute', top: 300, left: 690, width: 330, fontFamily: hand, fontSize: 52, color: blue, lineHeight: 1, transform: 'rotate(4deg)'}}>
        Pedido Marta<br />3 docenas<br /><span style={{color: redp}}>¿pagó?</span>
      </div>
      <div style={{position: 'absolute', top: 1095, left: 160, right: 90, fontFamily: hand, fontWeight: 700, fontSize: 92, color: '#1B1B2A', lineHeight: 1.0}}>
        "Esta es mi libreta."
      </div>
      {/* subtítulo escrito a mano */}
      <div style={{position: 'absolute', top: 1250, left: 160, right: 90, fontFamily: hand, fontWeight: 600, fontSize: 64, color: blue, lineHeight: 1.05}}>
        Acá anoto todo: pedidos, señas,<br />quién me debe plata...
      </div>
      <div style={{position: 'absolute', top: 1420, left: 640, fontFamily: hand, fontWeight: 700, fontSize: 60, color: redp, transform: 'rotate(-6deg)'}}>¡¿y esto?!</div>
    </AbsoluteFill>
  );
};

// 3. COLLAGE — técnicas mixtas, recortes, cinta y stickers
const Collage: React.FC = () => {
  const bg = '#F3C6C9', mustard = '#F2B632', blueC = '#2F4BDB', ink = '#151515';
  const Piece: React.FC<{x: number; y: number; w: number; h: number; rot: number; bg: string; children?: React.ReactNode}> = ({x, y, w, h, rot, bg: b, children}) => (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: b, transform: `rotate(${rot}deg)`,
      boxShadow: '6px 10px 0 rgba(0,0,0,0.18)', clipPath: 'polygon(1% 3%, 99% 0%, 100% 96%, 3% 100%)', overflow: 'hidden'}}>{children}</div>
  );
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs><Halftone id="hc" color={blueC} size={16} r={4.5} /></defs>
        <circle cx={820} cy={420} r={330} fill="url(#hc)" opacity={0.55} />
      </svg>
      <Piece x={90} y={260} w={600} h={300} rot={-4} bg={mustard}>
        <div style={{fontFamily: anton, fontSize: 170, color: ink, lineHeight: 0.95, padding: '14px 26px'}}>CORTÁ</div>
      </Piece>
      <Piece x={280} y={500} w={700} h={260} rot={3} bg={ink}>
        <div style={{fontFamily: serif, fontStyle: 'italic', fontSize: 150, color: '#FFF', padding: '6px 30px'}}>con el caos.</div>
      </Piece>
      {/* "foto" recortada: un celular lleno de notificaciones en halftone */}
      <Piece x={120} y={820} w={430} h={560} rot={-6} bg="#FFFFFF">
        <svg width={430} height={560}>
          <defs><Halftone id="hp" color={ink} size={9} r={2.4} /></defs>
          <rect x={95} y={40} width={240} height={470} rx={34} fill="url(#hp)" />
          {Array.from({length: 6}, (_, i) => <rect key={i} x={70 + (i % 2) * 30} y={80 + i * 66} width={250} height={50} rx={14} fill={i % 2 ? '#FFFFFF' : mustard} stroke={ink} strokeWidth={4} />)}
        </svg>
      </Piece>
      <Piece x={600} y={900} w={360} h={360} rot={8} bg={blueC}>
        <div style={{fontFamily: marker, fontSize: 64, color: '#FFF', padding: 30, lineHeight: 1.05}}>47 mensajes sin leer</div>
      </Piece>
      {/* cinta */}
      <div style={{position: 'absolute', left: 230, top: 800, width: 160, height: 46, background: 'rgba(255,255,240,0.75)', transform: 'rotate(-20deg)'}} />
      <div style={{position: 'absolute', left: 760, top: 880, width: 150, height: 44, background: 'rgba(255,255,240,0.75)', transform: 'rotate(25deg)'}} />
      {/* sticker */}
      <div style={{position: 'absolute', left: 760, top: 1220, width: 230, height: 230, borderRadius: '50%', background: '#E8341C', color: '#FFF',
        display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: anton, fontSize: 52, lineHeight: 1,
        transform: 'rotate(-12deg)', boxShadow: '0 0 0 10px #FFF, 8px 14px 0 10px rgba(0,0,0,0.15)'}}>¡ORDEN<br />YA!</div>
      {/* subtítulo: letras recortadas tipo nota de rescate */}
      <div style={{position: 'absolute', top: 1450, left: 90, right: 90, display: 'flex', flexWrap: 'wrap', gap: 10}}>
        {'Tu WhatsApp no es un sistema.'.split(' ').map((w, i) => (
          <span key={i} style={{background: [ink, '#FFF', mustard, blueC][i % 4], color: [ '#FFF', ink, ink, '#FFF'][i % 4],
            fontFamily: [anton, serif, sans, anton][i % 4], fontStyle: i % 4 === 1 ? 'italic' : 'normal', fontWeight: 800,
            fontSize: 62, padding: '4px 16px', transform: `rotate(${(i % 3 - 1) * 3}deg)`}}>{w}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 4. RETROFUTURO — afiche de la era espacial
const Retro: React.FC = () => {
  const cream = '#F4E7CF', orange = '#E8692C', teal = '#1F6E6B', brown = '#3B2518', mustard = '#F0B33E';
  return (
    <AbsoluteFill style={{background: cream, overflow: 'hidden'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* sol a rayas */}
        <defs><clipPath id="sun"><circle cx={540} cy={840} r={330} /></clipPath></defs>
        <g clipPath="url(#sun)">
          <rect x={0} y={380} width={1080} height={760} fill={orange} />
          {Array.from({length: 8}, (_, i) => <rect key={i} x={0} y={820 + i * 40} width={1080} height={8 + i * 3} fill={cream} />)}
        </g>
        {/* edificio/negocio del futuro */}
        <path d="M300 1140 L 340 930 L 740 930 L 780 1140 Z" fill={teal} />
        <ellipse cx={540} cy={930} rx={210} ry={36} fill={mustard} />
        <path d="M460 930 C 470 820, 610 820, 620 930" fill={brown} />
        <circle cx={540} cy={870} r={26} fill={cream} />
        {[380, 480, 600, 700].map((x) => <rect key={x} x={x - 26} y={990} width={52} height={90} rx={26} fill={cream} opacity={0.9} />)}
        {/* órbitas */}
        <ellipse cx={540} cy={900} rx={470} ry={90} fill="none" stroke={brown} strokeWidth={5} transform="rotate(-12 540 900)" />
        <circle cx={130} cy={980} r={22} fill={mustard} stroke={brown} strokeWidth={5} />
        {/* piso de líneas en perspectiva */}
        <rect x={0} y={1140} width={1080} height={780} fill={brown} />
        {Array.from({length: 13}, (_, i) => <line key={i} x1={540} y1={1140} x2={-900 + i * 240} y2={1920} stroke={orange} strokeWidth={3} opacity={0.6} />)}
        {Array.from({length: 7}, (_, i) => <line key={`h${i}`} x1={0} y1={1160 + i * i * 18} x2={1080} y2={1160 + i * i * 18} stroke={orange} strokeWidth={3} opacity={0.6} />)}
      </svg>
      <div style={{position: 'absolute', top: 180, left: 0, right: 0, textAlign: 'center', fontFamily: sans, fontWeight: 900, fontSize: 40, letterSpacing: 18, color: brown}}>
        IMAGINÁ EL AÑO 2030
      </div>
      <div style={{position: 'absolute', top: 240, left: 0, right: 0, textAlign: 'center', fontFamily: serif, fontStyle: 'italic', fontSize: 120, color: brown, lineHeight: 0.95}}>
        El negocio<br />que se atiende solo
      </div>
      {/* subtítulo en cartel retro */}
      <div style={{position: 'absolute', top: 1250, left: 110, right: 110, background: cream, border: `6px solid ${brown}`, borderRadius: 30,
        padding: '26px 34px', textAlign: 'center', boxShadow: `10px 12px 0 ${mustard}`}}>
        <div style={{fontFamily: sans, fontWeight: 800, fontSize: 58, color: brown, lineHeight: 1.08}}>
          Spoiler: <span style={{color: orange}}>no hace falta esperar</span> hasta 2030.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 5. ISOMÉTRICO — el local en miniatura con su línea de producción
const Iso: React.FC = () => {
  const bg = '#DDEFE6', top = '#FFFFFF', left = '#C9D8F0', right = '#9DB4E0', ink = '#24304A';
  const box = (x: number, y: number, s: number, c: [string, string, string]) => (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0 L${s} ${-s / 2} L${2 * s} 0 L${s} ${s / 2} Z`} fill={c[0]} />
      <path d={`M0 0 L${s} ${s / 2} L${s} ${s * 1.5} L0 ${s} Z`} fill={c[1]} />
      <path d={`M${2 * s} 0 L${s} ${s / 2} L${s} ${s * 1.5} L${2 * s} ${s} Z`} fill={c[2]} />
    </g>
  );
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        {/* plataforma */}
        <path d="M60 1000 L 540 760 L 1020 1000 L 540 1240 Z" fill="#FFFFFF" />
        <path d="M60 1000 L 540 1240 L 540 1290 L 60 1050 Z" fill={left} />
        <path d="M1020 1000 L 540 1240 L 540 1290 L 1020 1050 Z" fill={right} />
        {/* cinta transportadora */}
        <path d="M170 1000 L 610 780 L 680 815 L 240 1035 Z" fill={ink} />
        {Array.from({length: 10}, (_, i) => <line key={i} x1={190 + i * 44} y1={1012 - i * 22} x2={258 + i * 44} y2={1046 - i * 22} stroke="#56627F" strokeWidth={3} />)}
        {box(260, 940, 46, ['#FFD27A', '#F2A93B', '#D98B22'])}
        {box(400, 870, 46, ['#FFD27A', '#F2A93B', '#D98B22'])}
        {box(540, 800, 46, ['#B9A2F6', brand.accent, brand.accentDark])}
        {/* máquina */}
        {box(620, 860, 110, [top, left, right])}
        {/* edificio */}
        {box(700, 1010, 120, ['#FFC9C2', '#F28B7E', '#D86A5C'])}
        <path d="M700 1010 L 820 950 L 940 1010 L 820 1070 Z" fill="#FFE1DC" />
        {/* personita */}
        <circle cx={330} cy={1110} r={20} fill={ink} />
        <rect x={314} y={1130} width={32} height={60} rx={14} fill={brand.accent} />
        {/* globos de estado */}
        {[[260, 860, 'Pedido'], [480, 720, 'Stock -1'], [760, 760, 'Factura ✓']].map(([x, y, t], i) => (
          <g key={i}>
            <rect x={Number(x) - 90} y={Number(y) - 40} width={180} height={64} rx={32} fill="#FFFFFF" stroke={ink} strokeWidth={4} />
            <text x={Number(x)} y={Number(y) + 3} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={28} fill={ink}>{t as string}</text>
          </g>
        ))}
      </svg>
      <div style={{position: 'absolute', top: 260, left: 90, right: 90, fontFamily: sans, fontWeight: 800, fontSize: 86, lineHeight: 1.02, color: ink, letterSpacing: -2}}>
        Así se ve tu negocio <span style={{fontFamily: serif, fontStyle: 'italic', fontWeight: 400, color: brand.accent}}>por dentro</span>
      </div>
      {/* subtítulo: chip limpio con palabra activa */}
      <div style={{position: 'absolute', top: 1380, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: ink, color: '#FFF', borderRadius: 24, padding: '20px 34px', fontFamily: sans, fontWeight: 700, fontSize: 52}}>
          cada pedido pasa por <span style={{background: '#FFD27A', color: ink, borderRadius: 10, padding: '0 10px'}}>12 manos</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 6. SUIZO — grilla tipográfica, bloques de color planos
const Suizo: React.FC = () => {
  const blueK = '#1D2BE0', white = '#F7F6F2', ink = '#0E0E0E', yellow = '#FFD400';
  return (
    <AbsoluteFill style={{background: white, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 980, background: blueK}} />
      <div style={{position: 'absolute', left: 540, top: 980, width: 540, height: 540, background: yellow}} />
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={810} cy={1250} r={200} fill={ink} />
        <line x1={0} y1={980} x2={1080} y2={980} stroke={ink} strokeWidth={4} />
        <line x1={540} y1={980} x2={540} y2={1920} stroke={ink} strokeWidth={4} />
      </svg>
      <div style={{position: 'absolute', top: 210, left: 70, fontFamily: sans, fontWeight: 900, fontSize: 330, lineHeight: 0.8, color: white, letterSpacing: -18}}>
        1<br />clic.
      </div>
      <div style={{position: 'absolute', top: 290, left: 600, width: 400, fontFamily: mono, fontSize: 26, color: white, lineHeight: 1.4}}>
        01 — Pedido<br />02 — Stock<br />03 — Factura<br />04 — Envío<br />05 — Aviso
      </div>
      <div style={{position: 'absolute', top: 1030, left: 70, width: 420, fontFamily: sans, fontWeight: 800, fontSize: 64, lineHeight: 1.0, color: ink, letterSpacing: -2}}>
        Todo lo que hoy te lleva una tarde.
      </div>
      {/* subtítulo: palabra por palabra, grande, alineado a la grilla */}
      <div style={{position: 'absolute', top: 1340, left: 70, width: 440, fontFamily: sans, fontWeight: 900, fontSize: 92, lineHeight: 0.95, color: ink, letterSpacing: -3}}>
        <span style={{opacity: 0.25}}>en </span>un<br /><span style={{color: blueK}}>segundo.</span>
      </div>
      <div style={{position: 'absolute', top: 1560, left: 70, fontFamily: mono, fontSize: 24, color: ink}}>ÍTERA / AUTOMATIZACIÓN</div>
    </AbsoluteFill>
  );
};

const LABELS: Record<string, string> = {
  diario: '1 · Diario brutalista',
  libreta: '2 · Dibujado en la libreta',
  collage: '3 · Collage de recortes',
  retro: '4 · Afiche retrofuturista',
  iso: '5 · Miniatura isométrica',
  suizo: '6 · Grilla suiza',
};

export const EstiloMuestra: React.FC<{estilo: string; label?: boolean}> = ({estilo, label = true}) => {
  const C = {diario: Diario, libreta: Libreta, collage: Collage, retro: Retro, iso: Iso, suizo: Suizo}[estilo] ?? Diario;
  return (
    <AbsoluteFill>
      <C />
      {label && (
        <div style={{position: 'absolute', bottom: 60, left: 60, background: 'rgba(0,0,0,0.78)', color: '#fff', fontFamily: sans, fontWeight: 700,
          fontSize: 38, padding: '14px 26px', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 16}}>
          <LogoMark size={40} colorA="#B9A2F6" colorB="#FFFFFF" />{LABELS[estilo]}
        </div>
      )}
    </AbsoluteFill>
  );
};
