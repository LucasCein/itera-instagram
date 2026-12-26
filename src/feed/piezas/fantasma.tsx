// «Hoy sos el cliente fantasma de tu propio negocio» · carrusel educativo · collage con foto recortada, violeta y lima, letra de libro.
// Recortes: SIN_PAPEL vacío; python3 scripts/feed/recortar.py public/estudio/feed/fantasma fantasma=18951425 mano=8217475
//   crono=5563395:0,0.22,0.42,0.68 caracol=605618:0.35,0.25,0.75,0.7 chango=6214452:0.42,0.15,1,0.95
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Grano, LIBRO, Lamina, M, Marca, MONO, SANS} from '../base';

const V = '#5B2FD6', L = '#D8F34E', C = '#F6F0E4', N = '#17112B';

const F: React.FC<{i: string; x: number; y: number; w: number; r?: number; flip?: boolean}> = ({i, x, y, w, r = 0, flip}) => (
  <Img src={staticFile(`estudio/feed/fantasma/${i}.png`)} style={{position: 'absolute', left: x, top: y, width: w, transform: `rotate(${r}deg) scaleX(${flip ? -1 : 1})`,
    filter: 'drop-shadow(0 3px 2px rgba(10,5,30,.35)) drop-shadow(10px 22px 18px rgba(10,5,30,.32))'}} />
);
const T: React.FC<{size: number; color: string; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color, children, style}) => (
  <div style={{fontFamily: LIBRO, fontWeight: 700, fontSize: size, lineHeight: 0.88, letterSpacing: -size * 0.042, color, ...style}}>{children}</div>
);
const P: React.FC<{color: string; children: React.ReactNode; style?: React.CSSProperties; size?: number}> = ({color, children, style, size = 43}) => (
  <div style={{fontFamily: SANS, fontWeight: 560, fontSize: size, lineHeight: 1.24, letterSpacing: -size * 0.02, color, ...style}}>{children}</div>
);
const Hoja: React.FC<{fondo: string; tinta: string; n?: number; children: React.ReactNode}> = ({fondo, tinta, n, children}) => (
  <AbsoluteFill style={{background: fondo, overflow: 'hidden'}}>
    {children}
    {n && (
      <div style={{position: 'absolute', left: M, right: M, top: 66, display: 'flex', alignItems: 'center', gap: 13, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: tinta}}>
        <span style={{marginRight: 8}}>Prueba {n}</span>
        {[1, 2, 3, 4, 5].map((k) => <span key={k} style={{width: 20, height: 20, borderRadius: 10, border: `3.5px solid ${tinta}`, background: k <= n ? tinta : 'transparent'}} />)}
      </div>
    )}
    <Grano o={0.16} />
  </AbsoluteFill>
);

const Tapa: Lamina = () => (
  <Hoja fondo={V} tinta={C}>
    <Marca color={C} uno style={{position: 'absolute', left: M, top: 62}} />
    <div style={{position: 'absolute', right: M, top: 66, fontFamily: MONO, fontWeight: 700, fontSize: 30, color: L}}>10 minutos</div>
    <T size={188} color={C} style={{position: 'absolute', left: M - 10, top: 140}}>Hoy sos el<br /><span style={{color: L}}>cliente<br />fantasma</span></T>
    <F i="fantasma" x={236} y={706} w={880} r={2} />
    <div style={{position: 'absolute', left: M, bottom: 74, width: 330, background: L, color: N, padding: '26px 30px 30px', transform: 'rotate(-4deg)', boxShadow: '10px 18px 24px rgba(10,5,30,.35)'}}>
      <P color={N} size={46} style={{fontWeight: 680, lineHeight: 1.08}}>de tu propio negocio</P>
    </div>
  </Hoja>
);

const Pantalla: React.FC = () => (
  <div style={{position: 'absolute', left: '26%', top: '4.6%', width: '69%', height: '90.5%', background: '#fff', borderRadius: 44, overflow: 'hidden', fontFamily: SANS, color: N}}>
    <div style={{margin: '74px 24px 0', border: '3px solid #DCD6E8', borderRadius: 40, padding: '15px 24px', fontWeight: 600, fontSize: 27, letterSpacing: -0.7, whiteSpace: 'nowrap'}}>tu rubro + tu ciudad</div>
    {['El de la otra cuadra', 'Uno que cerró', 'Una guía vieja'].map((t, i) => (
      <div key={t} style={{margin: '26px 26px 0'}}>
        <div style={{fontWeight: 700, fontSize: 29, letterSpacing: -0.9, color: V}}>{t}</div>
        <div style={{height: 11, width: '92%', background: '#E9E5F1', borderRadius: 6, marginTop: 11}} />
        <div style={{height: 11, width: `${70 - i * 12}%`, background: '#E9E5F1', borderRadius: 6, marginTop: 9}} />
      </div>
    ))}
    <div style={{margin: '30px 26px 0', background: L, borderRadius: 18, padding: '18px 20px', fontWeight: 750, fontSize: 33, letterSpacing: -1}}>¿Y vos?</div>
  </div>
);

const Uno: Lamina = () => (
  <Hoja fondo={L} tinta={N} n={1}>
    <F i="fantasma" x={-560} y={890} w={850} r={14} />
    <T size={212} color={N} style={{position: 'absolute', left: M - 8, top: 142}}>Buscate.</T>
    <P color={N} style={{position: 'absolute', left: M, top: 386, width: 430}}>Desde un celular que no sea el tuyo: el tuyo ya te conoce y te muestra primero.</P>
    <P color={N} style={{position: 'absolute', left: M, top: 700, width: 420, fontWeight: 750}}>¿Aparecés? ¿El teléfono y el horario son los de hoy?</P>
    <div style={{position: 'absolute', left: 484, top: 372, width: 590, transform: 'rotate(4deg)'}}>
      <div style={{position: 'relative', filter: 'drop-shadow(10px 24px 20px rgba(10,5,30,.35))'}}>
        <Pantalla />
        <Img src={staticFile('estudio/feed/fantasma/mano.png')} style={{width: '100%', display: 'block', position: 'relative'}} />
      </div>
    </div>
  </Hoja>
);

const Dos: Lamina = () => (
  <Hoja fondo={C} tinta={N} n={2}>
    <F i="crono" x={352} y={560} w={690} r={7} />
    <T size={176} color={V} style={{position: 'absolute', left: M - 8, top: 146}}>Cinco<br />segundos.</T>
    <P color={N} style={{position: 'absolute', left: M, top: 500, width: 560}}>Abrí tu página o tu perfil, contá hasta cinco y cerralo.</P>
    <div style={{position: 'absolute', left: M, bottom: 88, width: 420, background: N, padding: '30px 34px 36px', transform: 'rotate(-3deg)', boxShadow: '10px 18px 24px rgba(10,5,30,.35)'}}>
      <P color={C} style={{fontWeight: 650}}>¿Quedó claro qué vendés, dónde estás y cómo te compran?</P>
    </div>
  </Hoja>
);

const Tres: Lamina = () => (
  <Hoja fondo={V} tinta={C} n={3}>
    <T size={188} color={C} style={{position: 'absolute', left: M - 8, top: 146}}>Preguntate<br />un <span style={{color: L}}>precio.</span></T>
    <P color={C} style={{position: 'absolute', left: M, top: 520, width: 900}}>Escribile a tu negocio desde otro número, un martes a las nueve de la noche.<br />Y esperá.</P>
    <div style={{position: 'absolute', right: M, top: 716, background: '#fff', borderRadius: '34px 34px 8px 34px', padding: '26px 34px 20px', fontFamily: SANS, color: N, boxShadow: '8px 18px 24px rgba(10,5,30,.3)'}}>
      <div style={{fontWeight: 600, fontSize: 44, letterSpacing: -1.2}}>Hola, ¿cuánto sale?</div>
      <div style={{textAlign: 'right', fontWeight: 550, fontSize: 27, color: '#7C7590', marginTop: 4}}>21:04</div>
    </div>
    <F i="caracol" x={-34} y={850} w={760} r={-3} flip />
    <div style={{position: 'absolute', right: M, bottom: 88, width: 330}}><P color={L} style={{fontWeight: 720}}>¿Cuánto tardó? ¿Vos hubieras esperado?</P></div>
  </Hoja>
);

const Cuatro: Lamina = () => (
  <Hoja fondo={L} tinta={N} n={4}>
    <T size={196} color={N} style={{position: 'absolute', left: M - 8, top: 142}}>Comprate<br />algo.</T>
    <P color={N} style={{position: 'absolute', left: M, top: 530, width: 520}}>Hasta el último paso. Con cada cosa que te pidan, hacé un palito en un papel.</P>
    <F i="chango" x={470} y={560} w={590} r={-6} />
    <div style={{position: 'absolute', left: M, bottom: 78, width: 900}}>
      <svg width={300} height={130} viewBox="0 0 300 130" style={{display: 'block', marginBottom: 18}}><g stroke={V} strokeWidth={13} strokeLinecap="round" fill="none"><path d="M18 14L12 112M58 10l-3 104M98 16l-8 96M136 8l-2 106M-2 88C50 72 110 44 162 26" /><path d="M208 12l-5 100M246 16l-4 94" /></g></svg>
      <P color={N} style={{fontWeight: 750}}>Cada palito es un lugar<br />donde alguien puede irse.</P>
    </div>
  </Hoja>
);

const Cinco: Lamina = () => (
  <Hoja fondo={N} tinta={C} n={5}>
    <T size={176} color={C} style={{position: 'absolute', left: M - 8, top: 146}}>Dale el celu<br />a tu <span style={{color: L}}>vieja.</span></T>
    <P color={C} style={{position: 'absolute', left: M, top: 498, width: 800}}>O a tu viejo, o a un vecino. Pedile que compre algo y no digas una palabra.</P>
    <F i="fantasma" x={330} y={676} w={840} r={-5} flip />
    <div style={{position: 'absolute', left: M, bottom: 88, width: 400, background: L, padding: '28px 32px 34px', transform: 'rotate(-3deg)', boxShadow: '10px 18px 24px rgba(0,0,0,.4)'}}>
      <P color={N} style={{fontWeight: 720}}>Donde frena ella, frena un cliente.</P>
    </div>
  </Hoja>
);

const Informe: Lamina = () => (
  <Hoja fondo={V} tinta={C}>
    <F i="fantasma" x={560} y={-40} w={520} r={8} />
    <div style={{position: 'absolute', left: 62, right: 62, top: 236, bottom: 70, background: C, transform: 'rotate(-1.2deg)', boxShadow: '12px 26px 40px rgba(10,5,30,.45)', padding: '54px 56px', boxSizing: 'border-box'}}>
      <T size={108} color={N}>Informe<br />del fantasma</T>
      <div style={{marginTop: 40, borderTop: `5px solid ${N}`}}>
        {['Me encuentran, con datos de hoy', 'Se entiende en cinco segundos', 'Contesto antes de que se vayan', 'Se compra en pocos pasos', 'Lo puede hacer cualquiera'].map((t) => (
          <div key={t} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2.5px solid #17112B33', padding: '21px 0', fontFamily: SANS, fontWeight: 620, fontSize: 40, letterSpacing: -1.1, color: N}}>
            {t}
            <span style={{display: 'flex', gap: 12, fontFamily: MONO, fontWeight: 700, fontSize: 28}}>{['sí', 'no'].map((q) => <span key={q} style={{border: `3.5px solid ${N}`, borderRadius: 40, padding: '5px 16px 8px'}}>{q}</span>)}</span>
          </div>
        ))}
      </div>
      <P color={V} style={{fontWeight: 740, marginTop: 34, width: 640}} size={42}>Empezá por el primer «no». Guardalo y hacelo hoy.</P>
      <Marca color={N} style={{position: 'absolute', right: 56, bottom: 48}} />
    </div>
  </Hoja>
);

export const laminas: Lamina[] = [Tapa, Uno, Dos, Tres, Cuatro, Cinco, Informe];
