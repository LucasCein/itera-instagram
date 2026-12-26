// Personajes y decorados de «Qué pasa cuando tocás Pagar»: un cuento ilustrado de noche. La compra es un ticket con patas.
// Usa el sistema de volumen de «Mesa cuatro» (Vol, Miembro, codo), con otra luz, otra paleta y otro mundo.
import React from 'react';
import {Miembro, Vol, circ, codo, rect} from '../mesa/dibujo';

export const K = {
  noche: '#0D2036', noche2: '#17405A', noche3: '#2C6E7E', tierra: '#0A182B', luz: '#FFC873', luzL: '#FFF0C2', coral: '#F2674B', coralS: '#8E2A35', menta: '#8FDDB8', mentaS: '#2C7F75',
  crema: '#FFF6E1', cremaS: '#C9B08F', tinta: '#152238', mostaza: '#F5B83D', mostazaS: '#A8622A', rosa: '#F6A6A0', piel: '#C98560', pielS: '#7A3F3C', no: '#D8433B', si: '#1F9D73',
};
type P = [number, number];
const osc = (t: number, v: number, a: number) => Math.sin(t * v) * a;

/** La compra: ticket con cara, bufanda y valija que alumbra. Origen: el piso. */
export const Compra: React.FC<{fase?: number; dir?: 1 | -1; corre?: number; salto?: number; aplasta?: number; sello?: 'si' | 'no' | null; animo?: number; t: number; parpadea?: boolean; brazoAlto?: number; valija?: boolean; mira?: P}> = ({
  fase = 0, dir = 1, corre = 1, salto = 0, aplasta = 0, sello = null, animo = 1, t, parpadea, brazoAlto = 0, valija = true, mira = [1, 0],
}) => {
  const bob = -Math.abs(Math.sin(fase)) * 26 * corre - salto;
  const H: P = [0, -138 + bob];
  const pierna = (f: number, atras: boolean) => {
    const x = corre ? 118 * Math.cos(f) * corre : atras ? 34 : -34;
    const alza = corre * Math.max(0, -Math.sin(f)) * (Math.cos(f) < 0 ? 104 : 62);
    const pie: P = [x + (salto > 40 ? (atras ? -52 : 46) : 0), Math.min(-14 - alza, -14 - salto * 1.08)];
    const cad: P = [atras ? 24 : -24, H[1]];
    const g = Math.max(-12, Math.min(70, alza * 0.6)) + (salto > 40 ? 24 : 0);
    return (
      <g key={String(atras)}>
        <Miembro p={[cad, codo(cad, pie, 66 + 12 * corre, 1), pie]} w={27} c={atras ? '#22395A' : '#35557F'} s={K.tinta} l={atras ? undefined : '#86AEDB'} />
        <g transform={`translate(${pie[0]} ${pie[1]}) rotate(${g})`}><Vol d="M-26 -30 Q-32 12 -24 16 L52 16 Q60 -4 38 -10 Q20 -16 16 -32Z" c={atras ? '#A9423C' : K.coral} s={K.coralS} l={atras ? undefined : '#FFB596'} dx={-6} dy={-6} b={4} /></g>
      </g>
    );
  };
  const vaiven = Math.sin(fase * 2) * 7 * corre;
  const manoV: P = [104 + 14 * corre * Math.cos(fase), -20 + 10 * Math.sin(fase * 2)];
  const manoB: P = brazoAlto ? [-96 + 20 * brazoAlto, -120 - 150 * brazoAlto + osc(t, 14, 7)] : [-92 - 30 * corre * Math.cos(fase), -14 - 22 * corre];
  const ojo = parpadea ? 0.12 : 1;
  const triste = animo < 0;
  return (
    <g transform={`scale(${dir} 1)`}>
      <ellipse cx={6} cy={4} rx={118 - salto * 0.2} ry={15} fill="#030A16" opacity={0.55} style={{filter: 'blur(8px)'}} />
      <circle cx={100} cy={-130 + bob} r={250} fill={K.luz} opacity={(valija ? 0.17 : 0.07) + osc(t, 9, 0.012)} style={{filter: 'blur(44px)'}} />
      <g transform={`translate(0 0) scale(${1 + aplasta * 0.42} ${1 - aplasta * 0.62})`}>
        {pierna(fase + Math.PI, true)}
        <g transform={`translate(${H[0]} ${H[1]}) rotate(${corre * 9 + vaiven * 0.4 + (triste ? 5 : 0)})`}>
          <Miembro p={[[-70, -96], codo([-70, -96], manoB, 68, brazoAlto ? -1 : 1), manoB]} w={22} c={K.cremaS} s="#7D6250" /><circle cx={manoB[0]} cy={manoB[1]} r={16} fill={K.cremaS} />
          {/* bufanda al viento */}
          {[0, 1].map((i) => <path key={i} d={`M-60 -206 C${-120 - 30 * corre} ${-210 + osc(t + i, 15, 16)} ${-140 - 50 * corre} ${-170 + osc(t + i * 2, 13, 26) + i * 26} ${-150 - 80 * corre} ${(triste ? -90 : -196) + osc(t + i, 12, 32) + i * 30}`} stroke={i ? K.coral : K.coralS} strokeWidth={i ? 30 : 36} fill="none" strokeLinecap="round" />)}
          {/* cuerpo: papel que se curva */}
          <Vol d={`M-84 8 l14 14 l14 -14 l14 14 l14 -14 l14 14 l14 -14 l14 14 l14 -14 l14 14 l14 -14 l14 12 C96 -90 ${92 + vaiven} -220 ${98 + vaiven * 2} -330 C60 -352 -30 -350 ${-86 + vaiven * 2} -334 C${-92 + vaiven} -220 -78 -100 -84 8Z`} c={K.crema} s="#D9A874" l="#FFFFFF" dx={12} dy={-10} b={9}>
            {!sello && [-150, -118, -86].map((y, i) => <g key={y} opacity={0.75}><path d={`M-58 ${y} h${[74, 58, 84][i]}`} stroke="#7A8AA0" strokeWidth={9} strokeLinecap="round" /><path d={`M44 ${y} h20`} stroke={K.coral} strokeWidth={9} strokeLinecap="round" /></g>)}
            <path d="M-64 -48 H72" stroke="#7A8AA0" strokeWidth={4} strokeDasharray="9 9" />
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M${-54 + i * 14} -34 v26`} stroke={K.tinta} strokeWidth={[4, 8, 3, 6, 9, 3, 7, 4, 8][i]} />)}
          </Vol>
          <path d={`M${-90 + vaiven} -206 Q0 -176 ${98 + vaiven} -208`} stroke={K.coralS} strokeWidth={42} fill="none" strokeLinecap="round" /><path d={`M${-90 + vaiven} -212 Q0 -182 ${98 + vaiven} -214`} stroke={K.coral} strokeWidth={32} fill="none" strokeLinecap="round" />
          {/* cara */}
          <g transform={`translate(${12 + vaiven * 1.6} -272)`}>
            <ellipse cx={-46} cy={28} rx={17} ry={11} fill={K.rosa} opacity={0.8} style={{filter: 'blur(3px)'}} /><ellipse cx={64} cy={28} rx={15} ry={11} fill={K.rosa} opacity={0.8} style={{filter: 'blur(3px)'}} />
            {[-26, 42].map((x) => <g key={x} transform={`translate(${x} 0) scale(1 ${ojo})`}><ellipse rx={15} ry={20} fill={K.tinta} /><circle cx={4 + mira[0] * 3} cy={-7 + mira[1] * 4} r={6} fill="#FFF" /></g>)}
            <path d={triste ? 'M-46 -34 L-14 -44 M62 -34 L32 -44' : corre > 0.5 ? 'M-46 -42 L-12 -32 M62 -42 L30 -32' : 'M-44 -36 Q-28 -48 -12 -38 M60 -36 Q44 -48 28 -38'} stroke={K.tinta} strokeWidth={7} fill="none" strokeLinecap="round" />
            {triste ? <path d="M-6 40 Q9 26 24 40" stroke={K.tinta} strokeWidth={7} fill="none" strokeLinecap="round" /> : <path d="M-8 24 Q9 28 26 24 Q22 50 9 50 Q-4 50 -8 24Z" fill="#8E2A35" stroke={K.tinta} strokeWidth={5} strokeLinejoin="round" />}
          </g>
          {sello && <g transform={`translate(2 -112) scale(${dir} 1) rotate(-11)`}><circle r={60} fill="none" stroke={sello === 'si' ? K.si : K.no} strokeWidth={9} /><circle r={48} fill="none" stroke={sello === 'si' ? K.si : K.no} strokeWidth={3} /><text y={23} textAnchor="middle" fontFamily="Anton" fontSize={64} fill={sello === 'si' ? K.si : K.no}>{sello === 'si' ? 'SÍ' : 'NO'}</text></g>}
          {/* valija que alumbra */}
          <Miembro p={[[72, -100], codo([72, -100], manoV, 62, -1), manoV]} w={24} c={K.crema} s={K.cremaS} l="#FFFFFF" />
          {valija && <g transform={`translate(${manoV[0]} ${manoV[1]}) rotate(${osc(fase, 2, 9) * corre})`}>
            <path d="M-20 14 Q-20 -10 0 -10 Q20 -10 20 14" fill="none" stroke={K.mostazaS} strokeWidth={9} />
            <Vol d={rect(-58, 10, 116, 82, 12)} c={K.mostaza} s={K.mostazaS} l="#FFF0B8" dx={-9} dy={-8} b={5}><path d="M-34 0 V100 M34 0 V100" stroke={K.mostazaS} strokeWidth={9} /><rect x={-17} y={34} width={34} height={26} rx={4} fill={K.luzL} /></Vol>
          </g>}
          <circle cx={manoV[0]} cy={manoV[1]} r={17} fill={K.crema} />
        </g>
        {pierna(fase, false)}
      </g>
    </g>
  );
};

/** Pulgar gigante que entra desde abajo a la derecha. */
export const Pulgar: React.FC = () => (
  <g>
    <Vol d="M-62 60 C-84 -30 -50 -104 10 -108 C74 -110 108 -56 118 20 C140 170 220 330 420 560 L120 760 C40 520 -30 260 -62 60Z" c={K.piel} s={K.pielS} l="#FFD3A6" dx={-20} dy={-16} b={14}>
      <path d="M-34 -8 C-40 -74 -8 -96 18 -92 C56 -88 74 -50 78 -4 C54 -26 0 -28 -34 -8Z" fill="#FFD9BC" /><path d="M-22 -28 C-18 -66 6 -78 20 -76" stroke="#FFF" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
      <path d="M26 128 Q70 112 112 118 M34 154 Q76 140 122 146" stroke={K.pielS} strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
    </Vol>
  </g>
);

const Rueda: React.FC<{t: number; r?: number; c?: string; w?: number}> = ({t, r = 34, c = '#FFF', w = 9}) => <g><circle r={r} fill="none" stroke={c} strokeWidth={w} opacity={0.28} /><circle r={r} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${r * 1.7} 999`} transform={`rotate(${t * 420})`} /></g>;
export {Rueda};

/** Teléfono parado como un edificio. boton: 0 suelto, 1 apretado; abre: escotilla del botón. Origen: centro de la base. */
export const Telefono: React.FC<{t: number; boton: number; abre: number; estado: 'listo' | 'girando' | 'ok'}> = ({t, boton, abre, estado}) => (
  <g>
    <ellipse cx={0} cy={6} rx={390} ry={30} fill="#030A16" opacity={0.6} style={{filter: 'blur(14px)'}} />
    <circle cx={0} cy={-560} r={640} fill="#9DE3E0" opacity={0.13} style={{filter: 'blur(70px)'}} />
    <Vol d={rect(-318, -1130, 636, 1130, 78)} c="#36587A" s="#0A1426" l="#9CC7E6" dx={-20} dy={-10} />
    <rect x={-288} y={-1100} width={576} height={1070} rx={52} fill="#FFF9EC" />
    <rect x={-70} y={-1078} width={140} height={34} rx={17} fill={K.tinta} />
    <g fontFamily="'DM Sans', sans-serif" fill={K.tinta}>
      <text x={-240} y={-965} fontSize={50} fontWeight={700}>Tu compra</text>
      <rect x={-244} y={-925} width={488} height={330} rx={30} fill="#BFE6E2" />
      <g transform="translate(0 -752) scale(1.55)"><Remera c="#3E7FC1" s="#1E4272" /></g>
      <text x={-240} y={-525} fontSize={40} fontWeight={600}>Remera azul</text><text x={240} y={-525} fontSize={40} fontWeight={700} textAnchor="end">$ 18.400</text>
      <text x={-240} y={-472} fontSize={29} opacity={0.65}>Talle M · 1 unidad</text>
      <path d="M-240 -436 H240" stroke="#DCCFB8" strokeWidth={4} />
      <text x={-240} y={-382} fontSize={33} fontWeight={600}>Tarjeta •••• 4417</text>
    </g>
    {/* botón: hueco cálido y tapa que se levanta como escotilla */}
    <rect x={-250} y={-316} width={500} height={150} rx={42} fill="#5B1D2A" />
    <g opacity={abre}><rect x={-244} y={-310} width={488} height={138} rx={38} fill={K.luz} /><rect x={-230} y={-296} width={460} height={110} rx={30} fill="#FFF6D8" style={{filter: 'blur(10px)'}} /></g>
    <g transform={`translate(0 ${-316}) scale(1 ${1 - abre * 1.62}) translate(0 ${boton * 16})`}>
      <Vol d={rect(-250, -14, 500, 150, 42)} c={estado === 'ok' ? '#2BAE82' : K.coral} s={estado === 'ok' ? '#12624F' : K.coralS} l="#FFD0B4" dx={-6} dy={-14} b={6} />
      {abre < 0.4 && (estado === 'girando' ? <g transform="translate(0 60)"><Rueda t={t} /></g>
        : <text y={81} textAnchor="middle" fontFamily="'DM Sans', sans-serif" fontWeight={700} fontSize={62} fill="#FFF">{estado === 'ok' ? '¡Listo!' : 'Pagar'}</text>)}
    </g>
  </g>
);

export const Remera: React.FC<{c: string; s: string}> = ({c, s}) => <Vol d="M-34 -78 Q0 -56 34 -78 L88 -50 L70 -6 L50 -16 V74 H-50 V-16 L-70 -6 L-88 -50Z" c={c} s={s} l="#BFE2FF" dx={-9} dy={-8} b={5}><path d="M-34 -80 Q0 -50 34 -80" stroke={s} strokeWidth={9} fill="none" /><path d="M-26 20 Q0 34 20 70 M30 -10 Q24 30 34 60" stroke={s} strokeWidth={5} fill="none" opacity={0.5} /></Vol>;

const Farol: React.FC<{t: number; x: number; y: number; k?: number}> = ({t, x, y, k = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${osc(t + x, 1.7, 4)}) scale(${k})`}>
    <circle cy={56} r={150} fill={K.luz} opacity={0.32} style={{filter: 'blur(30px)'}} /><path d="M0 -10 V20" stroke={K.tinta} strokeWidth={7} />
    <Vol d="M-14 18 H14 L34 44 L26 96 H-26 L-34 44Z" c={K.luzL} s={K.mostaza} l="#FFF" dx={-6} b={6} /><path d="M-18 16 H18 L36 44 H-36Z" fill={K.tinta} /><path d="M-28 94 H28" stroke={K.tinta} strokeWidth={9} strokeLinecap="round" />
  </g>
);

/** Puesto 1: garita con la guarda, lupa y barrera. */
export const Garita: React.FC<{t: number; lupa: number; barrera: number}> = ({t, lupa, barrera}) => {
  const m: P = [-150 - 150 * lupa, -372 + 70 * lupa + osc(t, 3, 5)];
  return (
    <g>
      <ellipse cx={30} cy={6} rx={330} ry={26} fill="#030A16" opacity={0.6} style={{filter: 'blur(12px)'}} />
      <Vol d={rect(-150, -640, 330, 640, 14)} c="#3E8F8C" s="#123E4C" l="#B4F0DC" dx={-22} dy={-8} b={12}>{[-250, -190, -130, -70].map((y) => <path key={y} d={`M-160 ${y} H190`} stroke="#1D5A62" strokeWidth={7} />)}</Vol>
      <rect x={-112} y={-560} width={254} height={266} rx={18} fill="#FFD48A" /><rect x={-112} y={-560} width={254} height={266} rx={18} fill={K.coral} opacity={0.25} />
      {/* guarda */}
      <g transform={`translate(8 -300) rotate(${-7 * lupa + osc(t, 2.2, 1.2)})`}>
        <Vol d="M-96 40 C-104 -50 -60 -78 0 -80 C62 -78 104 -50 98 40Z" c="#2B4C7E" s={K.tinta} l="#8DB4E4" /><path d="M0 -76 V40" stroke={K.mostaza} strokeWidth={8} strokeDasharray="3 24" strokeLinecap="round" />
        <Vol d="M-62 -128 C-66 -196 58 -200 62 -128 C64 -84 36 -58 0 -58 C-38 -58 -60 -84 -62 -128Z" c={K.piel} s={K.pielS} l="#FFD3A6" dx={-8} />
        <Vol d="M-66 -140 C-84 -100 -92 -70 -70 -58 C-52 -66 -58 -100 -50 -136Z" c="#E9E4DA" s="#8E93A0" /><Vol d="M66 -140 C84 -100 92 -70 70 -58 C52 -66 58 -100 50 -136Z" c="#E9E4DA" s="#8E93A0" />
        <Vol d="M-76 -158 C-70 -226 70 -226 76 -158 Q0 -182 -76 -158Z" c={K.coral} s={K.coralS} l="#FFC2A2" /><path d="M-90 -154 Q-20 -186 66 -158" stroke={K.tinta} strokeWidth={15} fill="none" strokeLinecap="round" /><circle cy={-192} r={13} fill={K.mostaza} />
        {[-28, 24].map((x) => <g key={x}><circle cx={x} cy={-122} r={23} fill="#FFFDF2" stroke={K.tinta} strokeWidth={6} /><circle cx={x - 8 * lupa} cy={-118 + 5 * lupa} r={8.5} fill={K.tinta} /></g>)}
        <path d="M-14 -84 Q-2 -92 12 -84" stroke={K.pielS} strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
      <Vol d={rect(-176, -312, 384, 40, 8)} c={K.mostaza} s={K.mostazaS} l="#FFF0B8" dy={-10} />
      {/* brazo con lupa */}
      <Miembro p={[[-60, -330], codo([-60, -330], m, 150, 1), m]} w={44} c="#3B629A" s={K.tinta} l="#9CC0EC" /><circle cx={m[0]} cy={m[1]} r={24} fill={K.piel} />
      <g transform={`translate(${m[0] - 8} ${m[1] - 4}) rotate(${-26})`}><path d="M0 0 V-46" stroke={K.mostazaS} strokeWidth={16} strokeLinecap="round" /><circle cy={-104} r={58} fill="#CFF6F2" opacity={0.42} /><circle cy={-104} r={58} fill="none" stroke={K.mostaza} strokeWidth={13} /><path d="M-34 -124 Q-22 -148 4 -146" stroke="#FFF" strokeWidth={9} fill="none" strokeLinecap="round" /></g>
      {/* techo y cartel */}
      <Vol d="M-220 -626 L-160 -760 H190 L250 -626Z" c={K.coral} s={K.coralS} l="#FFC2A2" dx={-14} dy={-14}>{[-120, -40, 40, 120, 200].map((x) => <path key={x} d={`M${x} -770 L${x * 1.2} -620`} stroke={K.coralS} strokeWidth={7} opacity={0.6} />)}</Vol>
      <g transform="translate(15 -812)"><path d="M-90 30 V80 M90 30 V80" stroke={K.tinta} strokeWidth={10} /><Vol d={rect(-150, -58, 300, 100, 14)} c={K.crema} s={K.cremaS} l="#FFF" dy={-8} /><text y={20} textAnchor="middle" fontFamily="Anton" fontSize={64} letterSpacing={2} fill={K.tinta}>PUERTA 1</text></g>
      <Farol t={t} x={-200} y={-622} />
      {/* barrera */}
      <g transform="translate(262 0)"><Vol d={rect(-32, -240, 64, 240, 10)} c="#4C6A8C" s={K.tinta} l="#B0D0EE" /><g transform={`translate(0 -204) rotate(${-78 * barrera})`}><Vol d={rect(-30, -20, 440, 40, 18)} c={K.crema} s={K.cremaS} l="#FFF" dy={-7} b={4}>{[20, 120, 220, 320].map((x) => <path key={x} d={`M${x} 24 L${x + 26} -24 H${x + 72} L${x + 46} 24Z`} fill={K.coral} />)}</Vol></g><circle cy={-204} r={22} fill={K.mostaza} /></g>
    </g>
  );
};

/** Puerta 2: el banco. Las ventanas son ojos; el brazo de la izquierda sella. sello 0 arriba, 1 abajo. */
export const Banco: React.FC<{t: number; sello: number; mira: P; piensa: number; no?: boolean; parpadeo?: number}> = ({t, sello, mira, piensa, no, parpadeo = 1}) => (
  <g>
    <ellipse cx={60} cy={8} rx={560} ry={30} fill="#030A16" opacity={0.6} style={{filter: 'blur(12px)'}} />
    <Vol d={rect(-240, -720, 660, 720, 6)} c="#D9CDBB" s="#5B5B74" l="#FFF7E2" dx={-30} dy={-10} b={16} />
    <Vol d="M-290 -716 L90 -950 L470 -716Z" c="#EFE3CC" s="#77708A" l="#FFFDF0" dx={-20} dy={-16} />
    <text x={90} y={-748} textAnchor="middle" fontFamily="Anton" fontSize={88} letterSpacing={10} fill={K.tinta}>BANCO</text>
    {/* ojos */}
    {[-60, 240].map((x) => <g key={x} transform={`translate(${x} -560)`}>
      <circle r={92} fill="#4B4A66" /><circle r={80} fill="#FFE3A6" /><circle r={80} fill="#FFF8DE" style={{filter: 'blur(12px)'}} />
      <g transform={`translate(${mira[0] * 34} ${mira[1] * 34})`}><circle r={38} fill={K.tinta} /><circle cx={-12} cy={-13} r={12} fill="#FFF" /></g>
      <path d="M-92 -96 H92 V0 Q0 -20 -92 0Z" fill="#B9AB9A" transform={`translate(0 ${-92 + 100 * (1 - parpadeo) + piensa * 40})`} clipPath="url(#ojoB)" />
    </g>)}
    <path d={`M-150 ${-672 - piensa * 8} L20 ${-676 + piensa * 26} M330 ${-672 - piensa * 26} L160 ${-676 - piensa * 4}`} stroke="#5B5B74" strokeWidth={24} strokeLinecap="round" />
    {/* columnas y puerta con forma de boca */}
    {[-190, -80, 260, 370].map((x) => <g key={x}><Vol d={rect(x - 38, -420, 76, 380, 6)} c="#F4EAD6" s="#77708A" l="#FFF" dx={-14} b={8}>{[-14, 6, 24].map((q) => <path key={q} d={`M${x + q} -410 V-50`} stroke="#A79DA6" strokeWidth={5} />)}</Vol><Vol d={rect(x - 52, -444, 104, 34, 6)} c="#F4EAD6" s="#77708A" dy={-8} /></g>)}
    <path d={`M0 -40 V-300 Q90 ${-400 + piensa * 40} 180 -300 V-40Z`} fill={K.tinta} /><path d={`M18 -40 V-290 Q90 ${-376 + piensa * 40} 162 -290 V-40Z`} fill={no ? '#4A5B78' : K.luz} opacity={no ? 0.7 : 0.9} />
    <Vol d="M-300 -44 H480 V0 H-300Z" c="#D9CDBB" s="#5B5B74" l="#FFF7E2" dy={-12} />
    {/* brazo que sella */}
    <Vol d="M-250 -900 H-520 Q-560 -900 -560 -860 V-820 H-500 V-846 H-250Z" c="#4C6A8C" s={K.tinta} l="#B0D0EE" dy={-10} />
    <g transform={`translate(-530 ${-830 + 0 * t})`}>
      <path d={`M0 -10 V${90 + sello * 405}`} stroke={K.tinta} strokeWidth={34} /><path d={`M-6 -10 V${90 + sello * 405}`} stroke="#7E9DBF" strokeWidth={14} />
      <g transform={`translate(0 ${sello * 405})`}><Vol d="M-40 70 H40 L56 150 H112 V206 H-112 V150 H-56Z" c={K.mostaza} s={K.mostazaS} l="#FFF0B8" dx={-12} dy={-10} /><rect x={-104} y={204} width={208} height={26} rx={6} fill={no ? K.no : K.si} /></g>
    </g>
    <Farol t={t} x={500} y={-690} />
  </g>
);

/** El negocio: toldo, percheros con stock y libro de pedidos. escribe 0..1; vuela 0..1 (la remera que sale). */
export const Negocio: React.FC<{t: number; escribe: number; vuela: number; stock: number; giro: number; apagado?: boolean}> = ({t, escribe, vuela, stock, giro, apagado}) => (
  <g>
    <ellipse cx={0} cy={8} rx={600} ry={30} fill="#030A16" opacity={0.6} style={{filter: 'blur(12px)'}} />
    <Vol d={rect(-510, -980, 1020, 980, 12)} c="#B4574D" s="#3E1C38" l="#FFB79A" dx={-24} />
    <rect x={-460} y={-830} width={920} height={810} fill={apagado ? '#355069' : '#FFCF85'} /><g style={{filter: 'blur(40px)'}} opacity={apagado ? 0.25 : 0.7}><circle cy={-700} r={300} fill="#FFF3C6" /></g>
    {/* perchero */}
    <path d="M-420 -700 H420" stroke="#5A3340" strokeWidth={14} strokeLinecap="round" />
    {[0, 1, 2, 3, 4].map((i) => {
      const sale = i === 4 ? vuela : 0;
      return <g key={i} transform={`translate(${-330 + i * 165 + sale * 60} ${-590 - Math.sin(sale * Math.PI) * 120 + sale * 420}) rotate(${osc(t + i, 2, 2) + sale * 40}) scale(${1 - sale * 0.75})`} opacity={sale > 0.96 ? 0 : 1}><path d="M0 -84 V-106 Q0 -122 12 -118" stroke={K.tinta} strokeWidth={6} fill="none" opacity={sale ? 0 : 1} /><Remera c="#3E7FC1" s="#1E4272" /></g>;
    })}
    {/* mostrador y libro */}
    <Vol d={rect(-490, -270, 980, 270, 10)} c="#8E4B52" s="#3A1830" l="#E9969A" dx={-24}>{[-360, -120, 120, 360].map((x) => <path key={x} d={rect(x - 100, -205, 200, 170, 8)} fill="none" stroke="#5B2740" strokeWidth={9} />)}</Vol>
    <Vol d={rect(-520, -306, 1040, 48, 12)} c={K.mostaza} s={K.mostazaS} l="#FFF0B8" dy={-12} />
    {/* cartel de stock que gira */}
    <g transform="translate(70 -128) scale(1.12)"><Vol d={rect(-125, -66, 250, 148, 16)} c="#33475F" s={K.tinta} l="#9CC0E0" dy={-8} /><text x={-42} y={26} textAnchor="middle" fontFamily="'DM Sans', sans-serif" fontWeight={700} fontSize={36} fill={K.crema}>Quedan</text><g transform={`translate(72 8) scale(1 ${Math.abs(Math.cos(giro * Math.PI))})`}><rect x={-36} y={-52} width={72} height={104} rx={10} fill={K.crema} /><text y={33} textAnchor="middle" fontFamily="Anton" fontSize={88} fill={giro > 0.5 ? K.coral : K.tinta}>{giro > 0.5 ? stock - 1 : stock}</text></g></g>
    <g transform="translate(-170 -300)">
      <Vol d="M-250 0 L-222 -252 Q-110 -282 0 -244 Q110 -282 222 -252 L250 0 Q120 -30 0 8 Q-120 -30 -250 0Z" c="#FFFBEE" s="#CDB48E" l="#FFF" dx={-8} dy={-8}><path d="M0 -250 V10" stroke="#CDB48E" strokeWidth={8} /></Vol>
      <g fontFamily="Caveat" fontWeight={700} fill="#1F3E86"><text x={-196} y={-190} fontSize={43} fill={K.coralS}>Pedidos</text>
        <g clipPath="url(#esc)" transform="translate(-196 0)"><text y={-136} fontSize={48}>N.º 1024</text><text y={-88} fontSize={40}>Remera azul, M</text><text y={-42} fontSize={48} fill={K.si}>Pagado ✓</text></g></g>
      <clipPath id="esc"><rect x={-6} y={-182} width={Math.min(1, escribe * 3) * 230} height={54} /><rect x={-6} y={-128} width={Math.max(0, Math.min(1, escribe * 3 - 1)) * 250} height={50} /><rect x={-6} y={-80} width={Math.max(0, Math.min(1, escribe * 3 - 2)) * 230} height={56} /></clipPath>
      {escribe > 0 && escribe < 1 && (() => { const f = Math.min(2, Math.floor(escribe * 3)), q = escribe * 3 - f; return <g transform={`translate(${-190 + q * 200} ${[-140, -92, -46][f] + osc(t, 40, 6)}) rotate(28)`}><Vol d="M0 0 L-13 -34 V-190 H13 V-34Z" c={K.coral} s={K.coralS} l="#FFC2A2" dx={-5} b={3} /><path d="M0 0 L-5 -13 H5Z" fill={K.tinta} /></g>; })()}
    </g>
    {/* toldo */}
    <g transform="translate(0 -1010)">{Array.from({length: 9}, (_, i) => <Vol key={i} d={`M${-540 + i * 120} 0 h120 v150 q-60 64 -120 0Z`} c={i % 2 ? K.crema : K.coral} s={i % 2 ? K.cremaS : K.coralS} l={i % 2 ? '#FFF' : '#FFC2A2'} dx={-10} dy={-12} />)}<Vol d={rect(-560, -26, 1120, 44, 10)} c="#8E4B52" s="#3A1830" dy={-8} /></g>
    <g transform="translate(0 -1120)"><Vol d={rect(-250, -76, 500, 140, 18)} c={K.crema} s={K.cremaS} l="#FFF" dy={-10} /><text y={26} textAnchor="middle" fontFamily="Anton" fontSize={82} letterSpacing={4} fill={K.tinta}>TU NEGOCIO</text></g>
    <Farol t={t} x={-470} y={-835} k={1.1} /><Farol t={t} x={470} y={-835} k={1.1} />
  </g>
);

export const Defs: React.FC = () => <defs><clipPath id="ojoB"><circle r={80} /></clipPath></defs>;
export {circ};
