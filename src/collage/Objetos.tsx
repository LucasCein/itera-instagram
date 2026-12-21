import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import '../brand';

loadFont({family: 'Permanent Marker', url: staticFile('fonts/permanentmarker.woff2'), weight: '400'});
loadFont({family: 'Caveat', url: staticFile('fonts/caveat.woff2'), weight: '500 700'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-700.woff2'), weight: '700'});

// Objetos dibujados con volumen (luces y sombras) para después pasarlos por semitono / fotocopia
// (scripts/collage/prep.py). Se renderizan uno por uno con fondo transparente: composición "ObjetoCollage".

const SKIN = ['#F1C7A6', '#D9A07C', '#B87857'];

const Defs: React.FC = () => (
  <defs>
    <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor={SKIN[0]} />
      <stop offset="0.6" stopColor={SKIN[1]} />
      <stop offset="1" stopColor={SKIN[2]} />
    </linearGradient>
    <linearGradient id="skinV" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={SKIN[2]} />
      <stop offset="0.35" stopColor={SKIN[0]} />
      <stop offset="0.75" stopColor={SKIN[1]} />
      <stop offset="1" stopColor={SKIN[2]} />
    </linearGradient>
    <linearGradient id="card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#E2B47A" />
      <stop offset="1" stopColor="#A87440" />
    </linearGradient>
    <linearGradient id="cardSide" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#9C6A38" />
      <stop offset="1" stopColor="#7A5028" />
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#F2F2F2" />
      <stop offset="0.5" stopColor="#9A9A9A" />
      <stop offset="1" stopColor="#3E3E3E" />
    </linearGradient>
    <linearGradient id="paperG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="1" stopColor="#D8D4CC" />
    </linearGradient>
    <radialGradient id="glow" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.6" />
      <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
    </radialGradient>
  </defs>
);

// Dedo: cápsula con sombra lateral y uña.
const Finger: React.FC<{x: number; y: number; len: number; w: number; rot: number; nail?: boolean}> = ({x, y, len, w, rot, nail = true}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={-len} width={w} height={len + w * 0.6} rx={w / 2} fill="url(#skinV)" />
    {[0.33, 0.62].map((u) => <path key={u} d={`M${-w * 0.3} ${-len * u} q ${w * 0.3} ${w * 0.12} ${w * 0.6} 0`} stroke={SKIN[2]} strokeWidth={3} fill="none" opacity={0.7} />)}
    {nail && <rect x={-w * 0.3} y={-len + w * 0.12} width={w * 0.6} height={w * 0.72} rx={w * 0.28} fill="#F6DCCB" stroke={SKIN[2]} strokeWidth={2} />}
  </g>
);

const ManoAbierta: React.FC = () => (
  <g transform="translate(500 560)">
    {/* muñeca */}
    <path d="M-120 200 C -130 330, -110 420, -100 460 L 110 460 C 120 400, 130 320, 120 200 Z" fill="url(#skinV)" />
    <Finger x={-150} y={-70} len={250} w={84} rot={-14} />
    <Finger x={-55} y={-110} len={320} w={90} rot={-4} />
    <Finger x={45} y={-110} len={300} w={88} rot={5} />
    <Finger x={135} y={-70} len={240} w={80} rot={14} />
    {/* palma */}
    <path d="M-200 -90 C -210 60, -180 200, -110 240 C -40 280, 60 280, 120 240 C 190 190, 210 60, 200 -90 C 120 -130, -120 -130, -200 -90 Z" fill="url(#skin)" />
    <path d="M-140 40 C -60 90, 40 80, 150 10" stroke={SKIN[2]} strokeWidth={5} fill="none" opacity={0.6} />
    <path d="M-150 -20 C -40 10, 60 -10, 170 -60" stroke={SKIN[2]} strokeWidth={4} fill="none" opacity={0.5} />
    <path d="M-40 230 C -60 150, -70 60, -30 -40" stroke={SKIN[2]} strokeWidth={4} fill="none" opacity={0.5} />
    {/* pulgar */}
    <g transform="translate(-170 110) rotate(-42)">
      <rect x={-48} y={-250} width={96} height={290} rx={48} fill="url(#skinV)" />
      <rect x={-30} y={-236} width={60} height={70} rx={26} fill="#F6DCCB" stroke={SKIN[2]} strokeWidth={2} />
    </g>
  </g>
);

const ManoSenala: React.FC = () => (
  <g transform="translate(560 560) rotate(-20)">
    <path d="M140 60 C 260 40, 400 60, 470 80 L 470 260 C 380 270, 260 280, 150 250 Z" fill="url(#skinV)" />
    {/* puño */}
    <path d="M-60 -40 C -90 40, -80 200, 20 260 C 100 300, 190 270, 200 180 C 220 80, 200 -20, 150 -60 C 80 -100, -20 -90, -60 -40 Z" fill="url(#skin)" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${-20 + i * 8} ${70 + i * 62})`}>
        <rect x={-70} y={-34} width={210} height={70} rx={34} fill="url(#skinV)" stroke={SKIN[2]} strokeWidth={3} />
      </g>
    ))}
    {/* índice */}
    <g transform="translate(-30 -10) rotate(-90)">
      <rect x={-40} y={-400} width={82} height={430} rx={41} fill="url(#skinV)" />
      <path d="M-20 -150 q 20 8 40 0 M-20 -270 q 20 8 40 0" stroke={SKIN[2]} strokeWidth={3} fill="none" />
      <rect x={-26} y={-388} width={52} height={64} rx={22} fill="#F6DCCB" stroke={SKIN[2]} strokeWidth={2} />
    </g>
    {/* pulgar */}
    <path d="M20 -50 C 0 -100, 60 -130, 120 -110 C 170 -90, 160 -40, 120 -30 Z" fill="url(#skinV)" stroke={SKIN[2]} strokeWidth={3} />
    {/* puño de camisa */}
    <rect x={430} y={40} width={90} height={250} rx={14} fill="#F4F4F4" stroke="#999" strokeWidth={4} />
  </g>
);

const Celular: React.FC = () => (
  <g transform="translate(500 520)">
    <path d="M-110 300 C -140 420, -120 500, -100 520 L 160 520 C 180 460, 190 380, 170 300 Z" fill="url(#skinV)" />
    <rect x={-210} y={-400} width={400} height={760} rx={56} fill="#1C1C1C" />
    <rect x={-190} y={-370} width={360} height={700} rx={36} fill="#F2F2F2" />
    <rect x={-190} y={-370} width={360} height={90} rx={36} fill="#2FA35A" />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        <rect x={i % 2 ? -10 : -170} y={-250 + i * 110} width={170} height={80} rx={26} fill={i % 2 ? '#CFF3C8' : '#FFFFFF'} stroke="#BBB" strokeWidth={3} />
        <rect x={(i % 2 ? -10 : -170) + 20} y={-226 + i * 110} width={120} height={12} rx={6} fill="#888" />
        <rect x={(i % 2 ? -10 : -170) + 20} y={-204 + i * 110} width={80} height={12} rx={6} fill="#AAA" />
      </g>
    ))}
    <rect x={-210} y={-400} width={400} height={760} rx={56} fill="url(#glow)" />
    {/* dedos que agarran */}
    <Finger x={-215} y={60} len={120} w={74} rot={-90} nail={false} />
    <Finger x={-215} y={140} len={130} w={74} rot={-90} nail={false} />
    <Finger x={-215} y={220} len={120} w={72} rot={-90} nail={false} />
    <g transform="translate(200 140) rotate(-35)">
      <rect x={-46} y={-230} width={92} height={300} rx={46} fill="url(#skinV)" />
      <rect x={-28} y={-218} width={56} height={66} rx={24} fill="#F6DCCB" stroke={SKIN[2]} strokeWidth={2} />
    </g>
  </g>
);

const Etiqueta: React.FC = () => (
  <g transform="translate(500 520) rotate(-12)">
    <path d="M-260 -150 L 220 -150 L 340 0 L 220 150 L -260 150 Z" fill="url(#paperG)" stroke="#888" strokeWidth={5} />
    <circle cx={240} cy={0} r={28} fill="#FFF" stroke="#666" strokeWidth={6} />
    <path d="M268 0 C 360 -40, 420 -160, 380 -300" stroke="#8A5A2A" strokeWidth={8} fill="none" />
    <text x={-30} y={50} textAnchor="middle" fontFamily="Anton" fontSize={170} fill="#111">$1.200</text>
    <rect x={-260} y={-150} width={480} height={300} fill="url(#glow)" />
  </g>
);

const Cuaderno: React.FC = () => (
  <g transform="translate(500 500) rotate(6)">
    <rect x={-300} y={-400} width={600} height={800} rx={12} fill="#2A2A2A" transform="translate(16 16)" opacity={0.35} />
    <rect x={-300} y={-400} width={600} height={800} rx={12} fill="url(#paperG)" stroke="#999" strokeWidth={4} />
    {Array.from({length: 20}, (_, i) => <line key={i} x1={-260} x2={280} y1={-320 + i * 36} y2={-320 + i * 36} stroke="#8FB4D9" strokeWidth={3} />)}
    <line x1={-200} x2={-200} y1={-400} y2={400} stroke="#E07A7A" strokeWidth={4} />
    {Array.from({length: 11}, (_, i) => <ellipse key={i} cx={-300} cy={-360 + i * 72} rx={26} ry={12} fill="none" stroke="#555" strokeWidth={8} />)}
    {['Ventas lunes', '3 alfajores  $2.400', '1 gaseosa  $1.800', 'yerba x2  $6.200', 'fiado Marta $3.000', 'TOTAL ???'].map((s, i) => (
      <text key={i} x={-180} y={-286 + i * 72} fontFamily="Caveat" fontSize={56} fill="#1D2B6B" transform={`rotate(${(i % 3) - 1} -180 ${-286 + i * 72})`}>{s}</text>
    ))}
    <rect x={-300} y={-400} width={600} height={800} fill="url(#glow)" />
  </g>
);

const Box: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 -60 L 0 -120 L 150 -60 L 0 0 Z" fill="#E8C08A" />
    <path d="M-150 -60 L 0 0 L 0 190 L -150 130 Z" fill="url(#card)" />
    <path d="M150 -60 L 0 0 L 0 190 L 150 130 Z" fill="url(#cardSide)" />
    <path d="M-75 -90 L 75 -30 L 75 -10 L -75 -70 Z" fill="#C9A06A" opacity={0.8} />
    <path d="M-120 40 L -40 72" stroke="#5A3A1A" strokeWidth={6} />
    <text x={-95} y={100} fontFamily="Permanent Marker" fontSize={40} fill="#3A2410" transform="skewY(22) translate(0 40)">FRÁGIL</text>
  </g>
);

const Cajas: React.FC = () => (
  <g>
    <Box x={340} y={720} s={1.1} />
    <Box x={660} y={720} s={1.1} />
    <Box x={500} y={480} s={1.05} />
    <Box x={500} y={230} s={0.9} />
  </g>
);

const Ticket: React.FC = () => (
  <g transform="translate(500 500) rotate(-4)">
    <path d={`M-180 -440 L 180 -440 L 180 430 ${Array.from({length: 12}, (_, i) => `L ${180 - (i + 0.5) * 30} ${i % 2 ? 430 : 450} `).join('')} L -180 430 Z`} fill="url(#paperG)" stroke="#AAA" strokeWidth={3} />
    <text x={0} y={-370} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={700} fontSize={42} fill="#222">ALMACÉN</text>
    {['YERBA 1KG      4.300', 'AZUCAR         1.250', 'FIDEOS x3      2.900', 'GALLETITAS     1.100', 'ACEITE         3.600', 'LECHE x2       2.400', '--------------------', 'TOTAL         15.550'].map((s, i) => (
      <text key={i} x={-150} y={-280 + i * 62} fontFamily="IBM Plex Mono" fontWeight={500} fontSize={30} fill="#333" xmlSpace="preserve">{s}</text>
    ))}
    {Array.from({length: 26}, (_, i) => <rect key={i} x={-150 + i * 11} y={260} width={i % 3 ? 4 : 8} height={110} fill="#222" />)}
  </g>
);

const Registradora: React.FC = () => (
  <g transform="translate(500 560)">
    <path d="M-330 120 L 330 120 L 300 330 L -300 330 Z" fill="url(#metal)" />
    <path d="M-300 -60 L 300 -60 L 330 120 L -330 120 Z" fill="#B9B4AA" />
    {Array.from({length: 4}, (_, r) => Array.from({length: 6}, (_, c) => (
      <g key={`${r}${c}`} transform={`translate(${-230 + c * 92 + r * 4} ${-20 + r * 36})`}>
        <ellipse cx={0} cy={6} rx={30} ry={14} fill="#444" />
        <ellipse cx={0} cy={0} rx={30} ry={14} fill="#EEE" stroke="#333" strokeWidth={3} />
      </g>
    )))}
    <rect x={-200} y={-330} width={400} height={270} rx={20} fill="url(#metal)" />
    <rect x={-150} y={-290} width={300} height={110} fill="#1A1A1A" />
    <text x={0} y={-212} textAnchor="middle" fontFamily="IBM Plex Mono" fontWeight={700} fontSize={64} fill="#EEE">$ 0.00</text>
    <rect x={-220} y={200} width={440} height={70} rx={8} fill="#777" />
    <circle cx={0} cy={235} r={14} fill="#DDD" />
    <path d="M330 40 L 420 -60" stroke="#444" strokeWidth={22} strokeLinecap="round" />
    <circle cx={428} cy={-68} r={34} fill="#222" />
  </g>
);

const Sello: React.FC = () => (
  <g transform="translate(500 470)">
    <ellipse cx={0} cy={-300} rx={120} ry={100} fill="#3B2A1A" />
    <ellipse cx={-30} cy={-330} rx={40} ry={26} fill="#FFF" opacity={0.3} />
    <rect x={-50} y={-240} width={100} height={200} fill="#5A3E22" />
    <rect x={-200} y={-50} width={400} height={110} rx={10} fill="#6E4C2A" />
    <rect x={-210} y={60} width={420} height={50} fill="#1A1A1A" />
    <ellipse cx={-40} cy={-200} rx={14} ry={60} fill="#FFF" opacity={0.15} />
  </g>
);

const Reloj: React.FC = () => (
  <g transform="translate(500 500)">
    <circle r={390} fill="url(#metal)" />
    <circle r={350} fill="url(#paperG)" />
    {Array.from({length: 12}, (_, i) => <rect key={i} x={-8} y={-330} width={16} height={i % 3 ? 30 : 60} fill="#111" transform={`rotate(${i * 30})`} />)}
    <rect x={-12} y={-220} width={24} height={240} rx={10} fill="#111" transform="rotate(-60)" />
    <rect x={-8} y={-300} width={16} height={320} rx={6} fill="#111" transform="rotate(20)" />
    <circle r={22} fill="#C0392B" />
    <circle r={350} fill="url(#glow)" />
  </g>
);

const Calendario: React.FC = () => (
  <g transform="translate(500 520) rotate(5)">
    <rect x={-300} y={-380} width={600} height={720} rx={14} fill="url(#paperG)" stroke="#999" strokeWidth={4} />
    <rect x={-300} y={-380} width={600} height={170} rx={14} fill="#B33A2E" />
    <text x={0} y={-260} textAnchor="middle" fontFamily="Anton" fontSize={96} fill="#FFF">LUNES</text>
    <text x={0} y={240} textAnchor="middle" fontFamily="Anton" fontSize={420} fill="#111">21</text>
    {[-200, 0, 200].map((x) => <rect key={x} x={x - 14} y={-410} width={28} height={70} rx={10} fill="#333" />)}
  </g>
);

const MAP: Record<string, React.FC> = {
  mano: ManoAbierta, senala: ManoSenala, celular: Celular, etiqueta: Etiqueta, cuaderno: Cuaderno,
  cajas: Cajas, ticket: Ticket, registradora: Registradora, sello: Sello, reloj: Reloj, calendario: Calendario,
};
export const OBJETOS = Object.keys(MAP);

export const ObjetoCollage: React.FC<{name: string}> = ({name}) => {
  const O = MAP[name] ?? ManoAbierta;
  return (
    <AbsoluteFill style={{backgroundColor: 'transparent'}}>
      <svg width={1000} height={1000} viewBox="0 0 1000 1000">
        <Defs />
        <O />
      </svg>
    </AbsoluteFill>
  );
};
