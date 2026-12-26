// «Un cuaderno, cuatro decisiones» · proyecto real · la tienda de Curnuta contada en sus propias hojas: cada lámina es una hoja del cuaderno.
// Tapas, vista previa y opciones salen de la página pública: scripts/feed/curnuta.mjs.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Grano, Lamina, Marca, MONO, SANS} from '../base';

for (const [family, archivo] of [['Schoolbell', 'schoolbell'], ['Caveat', 'caveat']] as const) loadFont({family, url: staticFile(`fonts/${archivo}.woff2`)});
const cur = (n: string) => staticFile(`estudio/feed/curnuta/${n}`);
const BORDO = '#4A1226', TINTA = '#23408F', ROJO = '#D1263B', PAPEL = '#FFFDF7';

type Papel = 'rayada' | 'cuadriculada' | 'punteada' | 'lisa';
const trama: Record<Papel, React.CSSProperties> = {
  rayada: {backgroundImage: 'linear-gradient(#b9c9e6 0 3px, transparent 3px)', backgroundSize: '100% 74px', backgroundPosition: '0 52px'},
  cuadriculada: {backgroundImage: 'linear-gradient(#c3d2ea 0 2.5px, transparent 2.5px), linear-gradient(90deg, #c3d2ea 0 2.5px, transparent 2.5px)', backgroundSize: '49.33px 49.33px', backgroundPosition: '0 52px'},
  punteada: {backgroundImage: 'radial-gradient(circle, #8ea4cc 3.4px, transparent 3.8px)', backgroundSize: '49.33px 49.33px', backgroundPosition: '0 28px'},
  lisa: {},
};
/** Discos del cuaderno: siguen en la misma altura de una lámina a la otra. */
const Discos: React.FC = () => (
  <>{Array.from({length: 7}, (_, i) => (
    <div key={i} style={{position: 'absolute', left: -46, top: 58 + i * 192, width: 134, height: 82}}>
      <div style={{position: 'absolute', left: 84, top: 27, width: 62, height: 28, borderRadius: 14, background: '#d9d0c6', boxShadow: 'inset 0 4px 6px rgba(50,20,20,.45)'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(ellipse at 42% 26%, #a5677b 0, #6b2740 34%, #43101f 74%, #2c0814 100%)', boxShadow: '7px 12px 16px rgba(50,10,25,.45), inset 0 -6px 10px rgba(0,0,0,.35)'}} />
      <div style={{position: 'absolute', left: 30, top: 14, width: 60, height: 13, borderRadius: '50%', background: 'rgba(255,225,232,.42)', filter: 'blur(4px)'}} />
    </div>
  ))}</>
);
const Hoja: React.FC<{papel?: Papel; children: React.ReactNode; discos?: boolean}> = ({papel = 'lisa', children, discos = true}) => (
  <AbsoluteFill style={{background: PAPEL, overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, ...trama[papel]}} />
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(90,50,40,.2), rgba(90,50,40,0) 11%)'}} />
    {children}
    {discos ? <Discos /> : null}
    <Grano o={0.07} />
  </AbsoluteFill>
);
const Mano: React.FC<{x: number; y: number; w?: number; size?: number; color?: string; giro?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, size = 82, color = TINTA, giro = 0, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, fontFamily: 'Schoolbell', fontSize: size, lineHeight: `${size > 100 ? size * 0.98 : 74}px`, color, transform: `rotate(${giro}deg)`, transformOrigin: '0 0', ...style}}>{children}</div>
);
const Numero: React.FC<{n: number}> = ({n}) => (
  <div style={{position: 'absolute', right: 60, top: 50, width: 128, height: 128}}>
    <svg width={128} height={128} viewBox="0 0 128 128" style={{position: 'absolute', overflow: 'visible'}}><path d="M70 8C24 2 4 40 8 70s34 54 66 48 52-36 46-66S92 6 54 12" fill="none" stroke={ROJO} strokeWidth={6} strokeLinecap="round" /></svg>
    <div style={{position: 'absolute', inset: 0, textAlign: 'center', fontFamily: 'Schoolbell', fontSize: 88, lineHeight: '132px', color: ROJO}}>{n}</div>
  </div>
);
const Cinta: React.FC<{x: number; y: number; w?: number; giro?: number}> = ({x, y, w = 150, giro = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: 44, background: 'rgba(255,214,226,.82)', transform: `rotate(${giro}deg)`, boxShadow: '0 2px 5px rgba(80,30,40,.2)', backgroundImage: 'repeating-linear-gradient(90deg, rgba(200,80,110,.28) 0 11px, transparent 11px 22px)'}} />
);

const Tapa: Lamina = () => (
  <AbsoluteFill style={{background: '#9b0b25', overflow: 'hidden'}}>
    <Img src={cur('diseno-0.webp')} style={{position: 'absolute', left: 0, top: -60, width: 1080}} />
    <div style={{position: 'absolute', left: 176, top: 196, width: 780, height: 580, background: PAPEL, borderRadius: 34, boxShadow: '0 3px 4px rgba(60,0,15,.4), 0 26px 44px rgba(60,0,15,.42)', transform: 'rotate(-2deg)', outline: `5px solid ${TINTA}`, outlineOffset: -24}}>
      <Mano x={66} y={64} size={124} style={{whiteSpace: 'nowrap', lineHeight: '132px'}}>Un cuaderno,<br />4 decisiones</Mano>
      {([['Alumna', 'Curnuta', 386], ['Materia', 'tienda online', 470]] as const).map(([k, v, y]) => (
        <div key={k} style={{position: 'absolute', left: 66, right: 66, top: y, height: 62, borderBottom: `3px dotted ${TINTA}`, fontFamily: SANS, fontWeight: 600, fontSize: 32, color: TINTA, lineHeight: '66px'}}>{k}<span style={{fontFamily: 'Schoolbell', fontWeight: 400, fontSize: 56, marginLeft: 22, color: '#1a2035'}}>{v}</span></div>
      ))}
    </div>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(40,0,10,.38), rgba(40,0,10,0) 10%)'}} />
    <Discos />
    <Grano o={0.1} />
  </AbsoluteFill>
);
const Hojas: Lamina = () => (
  <Hoja>
    {([['rayada', 0, 0], ['cuadriculada', 1, 0], ['punteada', 0, 1], ['lisa', 1, 1]] as const).map(([p, i, j]) => (
      <div key={p} style={{position: 'absolute', left: i * 540, top: 430 + j * 460, width: 540, height: 460, background: j === i ? '#fffdf7' : '#fdf6ee', ...trama[p], backgroundPosition: '0 0', borderTop: `4px dashed ${ROJO}66`, borderLeft: i ? `4px dashed ${ROJO}66` : undefined, boxSizing: 'border-box'}}>
        <Mano x={i ? 60 : 136} y={j ? 84 : 150} size={i || j ? 80 : 88} giro={-4 + i * 5 + j * 2}>{p}</Mano>
      </div>
    ))}
    <div style={{position: 'absolute', left: 330, top: 1124, width: 690, height: 182, overflow: 'hidden', transform: 'rotate(-2deg)', borderRadius: 18, boxShadow: '0 3px 4px rgba(40,30,60,.25), 0 18px 30px rgba(90,30,60,.3)'}}><Img src={cur('panel-hojas.png')} style={{position: 'absolute', width: 1946, left: -1017, top: -441}} /></div>
    <Cinta x={600} y={1102} giro={-4} />
    <Mano x={140} y={62} w={730} size={128}>¿Qué hoja querés?</Mano>
    <Mano x={140} y={330} size={60} color="#3b3340">Tocás una y ya la ves abierta.</Mano>
    <Numero n={1} />
  </Hoja>
);
const Combinada: Lamina = () => (
  <Hoja papel="lisa">
    <div style={{position: 'absolute', inset: 0, background: '#F7D3DF'}} />
    {(['lisa', 'punteada', 'cuadriculada', 'rayada'] as Papel[]).map((p, k) => (
      <div key={p} style={{position: 'absolute', left: -20, top: 500 + 0 * k, width: 1010 - k * 218, height: 900, background: PAPEL, ...trama[p], borderRadius: '0 26px 0 0', boxShadow: '10px 0 26px rgba(90,20,45,.32), 2px 0 3px rgba(90,20,45,.25)'}}>
        <div style={{position: 'absolute', right: 26, top: 60, writingMode: 'vertical-rl', fontFamily: 'Schoolbell', fontSize: 74, color: TINTA, whiteSpace: 'nowrap'}}>20 {p === 'lisa' ? 'lisas' : p + 's'}</div>
      </div>
    ))}
    <Mano x={140} y={62} w={760} size={128} color={BORDO}>¿Y si las querés todas?</Mano>
    <Mano x={140} y={340} w={860} size={60} color={BORDO} style={{lineHeight: '66px'}}>También está: ochenta hojas, veinte de cada una.</Mano>
    <Numero n={2} />
  </Hoja>
);
const Tapas: Lamina = () => (
  <Hoja papel="cuadriculada">
    {([[1, 118, 446, -5], [9, 386, 410, 3], [5, 668, 452, -2], [6, 892, 420, 6], [3, 150, 850, 4], [8, 420, 806, -4], [10, 690, 846, 3], [7, 916, 812, -5]] as const).map(([i, x, y, r]) => (
      <Img key={i} src={cur(`diseno-${i}.webp`)} style={{position: 'absolute', left: x, top: y, width: 268, borderRadius: 12, border: '9px solid #fff', transform: `rotate(${r}deg)`, boxShadow: '0 2px 3px rgba(40,30,60,.3), 0 14px 22px rgba(40,30,60,.28)'}} />
    ))}
    <Mano x={140} y={62} w={760} size={128}>¿Cuál va en la tapa?</Mano>
    <Mano x={140} y={1240} size={60} color="#3b3340" style={{background: PAPEL, padding: '0 18px', whiteSpace: 'nowrap'}}>La elegís y ya está puesta.</Mano>
    <Numero n={3} />
  </Hoja>
);
const Foto: Lamina = () => (
  <Hoja papel="punteada">
    <Mano x={140} y={62} w={760} size={128}>¿Y si la tapa es él?</Mano>
    <div style={{position: 'absolute', left: 130, top: 452, width: 330, padding: '16px 16px 62px', background: '#fff', transform: 'rotate(-6deg)', boxShadow: '0 3px 4px rgba(40,30,60,.3), 0 18px 28px rgba(40,30,60,.28)'}}><Img src={staticFile('estudio/feed/fotos/perro.jpg')} style={{width: 330, height: 380, objectFit: 'cover', objectPosition: '50% 30%', display: 'block'}} /></div>
    <Cinta x={230} y={420} giro={-10} />
    <svg width={1080} height={1350} style={{position: 'absolute', inset: 0}}><path d="M300 960C300 1080 380 1130 500 1080" fill="none" stroke={ROJO} strokeWidth={8} strokeLinecap="round" /><path d="M462 1052l42 26-28 40" fill="none" stroke={ROJO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
    <div style={{position: 'absolute', left: 516, top: 420, width: 520, height: 672, overflow: 'hidden', borderRadius: 30, boxShadow: '0 3px 4px rgba(40,30,60,.25), 0 26px 44px rgba(90,30,60,.3)', transform: 'rotate(2deg)'}}><Img src={cur('perro.png')} style={{position: 'absolute', width: 800, left: -138, top: -108}} /></div>
    <Mano x={140} y={1172} w={900} size={60} color="#3b3340" style={{background: PAPEL}}>Subís la foto y lo ves armado antes de comprar.</Mano>
    <Numero n={4} />
  </Hoja>
);
const Tarea: Lamina = () => (
  <Hoja papel="rayada">
    <div style={{position: 'absolute', left: 176, top: 0, width: 4, height: 1350, background: '#e79aa9'}} />
    <Mano x={214} y={46} size={92} color={ROJO} style={{textDecoration: 'underline', textDecorationThickness: 5, textUnderlineOffset: 14}}>Tarea para el lunes</Mano>
    <Mano x={214} y={196} w={800} size={72}>Anotá las preguntas que te hicieron esta semana.</Mano>
    <Mano x={214} y={418} w={800} size={72}>Marcá las que se repiten.</Mano>
    <Mano x={214} y={566} w={790} size={72}>Esas las puede contestar tu página, como hace la de Curnuta con sus cuadernos.</Mano>
    <Mano x={566} y={884} size={150} color={ROJO} giro={-9}>¡10!</Mano>
    <svg width={330} height={180} style={{position: 'absolute', left: 520, top: 868, overflow: 'visible'}}><path d="M160 4C60-6-6 40 6 100s120 80 210 58 110-80 70-122S150-8 80 24" fill="none" stroke={ROJO} strokeWidth={6} strokeLinecap="round" /></svg>
    <Marca color={BORDO} uno size={50} style={{position: 'absolute', left: 214, top: 1170}} />
    <div style={{position: 'absolute', right: 66, top: 1184, fontFamily: MONO, fontWeight: 500, fontSize: 28, color: BORDO}}>www.curnuta.com</div>
  </Hoja>
);
export const laminas: Lamina[] = [Tapa, Hojas, Combinada, Tapas, Foto, Tarea];
