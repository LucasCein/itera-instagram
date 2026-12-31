// Historias del 4 al 10/1/2027, segunda parte (la primera está en semana-01.tsx). La ficha de cada una está en historias/DIA.json.
// Material: scripts/feed/fotos.sh · faltante.py · puerta.py --cerca · grabar.mjs kham-busca, ceyba-falta y curnuta-foto (390 620).
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Grano, LIBRO, Marca, MONO, SANS, SERIF} from '../base';
import {Caja, Fondo, foto, Historias, HistoriasVideo, Renglon} from './base';
import {Aparece, Musica, Pantalla} from './semana-53';

const mover = (f: number, xs: number[], ys: number[], easing = Easing.inOut(Easing.cubic)) => interpolate(f, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});
const MANO = '"Caveat"', FIBRON = '"Permanent Marker"';

/* ---------- 4/1 ---------- */
const PrimeraVenta: React.FC = () => (
  <Fondo src={foto('caja')} pos="50% 60%" filtro="contrast(1.04)">
    <Renglon size={74} style={{left: 72, top: 268}}>¿Cuál fue tu primera<br />venta del año?</Renglon>
    <Renglon size={50} fondo="#C5331F" color="#fff" style={{left: 72, top: 1440}}>Si todavía no llegó, ¿cuál<br />te gustaría que fuera?</Renglon>
  </Fondo>
);
const UnaGorra: React.FC = () => (
  <AbsoluteFill style={{background: '#F2B51D'}}>
    <Pantalla nombre="kham-busca" cuadros={300} x={130} y={300} w={820} />
    {([[0, 62, '1414 gorras.', 'Tienda de KHAM, hecha por Ítera'], [63, 125, 'De mi talle, 235.', ''], [126, 182, 'Rojas, 37.', ''], [183, 227, 'De Chicago, una.', '']] as const).map(([a, b, t, s]) => (
      <Aparece key={t} desde={a} hasta={b}>
        <Renglon size={104} fondo="#141018" color="#fff" style={{left: 60, top: 1336, whiteSpace: 'nowrap'}}>{t}</Renglon>
        {s && <Renglon size={44} style={{left: 60, top: 1506}}>{s}</Renglon>}
      </Aparece>
    ))}
    <Aparece desde={232}><Renglon size={62} fondo="#C5131F" color="#fff" style={{left: 556, top: 1010, transform: 'rotate(-2deg)', whiteSpace: 'nowrap'}}>La encontró<br />sin preguntarle<br />a nadie</Renglon></Aparece>
    <Musica base="base-funk" total={318} />
  </AbsoluteFill>
);
const LUPA = {x: 640, y: 1010, r: 262, k: 2.1};
const Almacen: React.FC = () => {
  const [ax, ay, aw] = [60, 660, 960], ah = (aw * 1245) / 1536;
  return (
    <AbsoluteFill style={{background: '#7A1F1A', overflow: 'hidden'}}>
      <Caja x={72} y={262} w={960} style={{fontFamily: LIBRO, fontWeight: 700, fontSize: 124, lineHeight: 0.95, letterSpacing: -5, color: '#FBE9C6'}}>¿Qué tiene de raro este almacén?</Caja>
      <div style={{position: 'absolute', left: ax - 24, top: ay - 24, width: aw + 48, height: ah + 48, background: '#F3E7CC', transform: 'rotate(-1.6deg)', boxShadow: '0 40px 70px rgba(30,0,0,.5)'}}>
        <Img src={foto('almacen')} style={{position: 'absolute', left: 24, top: 24, width: aw, filter: 'sepia(.35) contrast(1.08)'}} />
      </div>
      <div style={{position: 'absolute', left: LUPA.x + 172, top: LUPA.y + 226, width: 62, height: 330, borderRadius: 31, background: 'linear-gradient(90deg, #2a1410, #6b3a26 45%, #1d0d09)', transform: 'rotate(-40deg)', transformOrigin: '50% 0', boxShadow: '0 30px 40px rgba(20,0,0,.45)'}} />
      <div style={{position: 'absolute', left: LUPA.x - LUPA.r, top: LUPA.y - LUPA.r, width: LUPA.r * 2, height: LUPA.r * 2, borderRadius: '50%', overflow: 'hidden', background: '#111', boxShadow: '0 0 0 20px #C9A45A, 0 0 0 25px #6d5220, 0 34px 60px rgba(20,0,0,.6)'}}>
        <Img src={foto('almacen')} style={{position: 'absolute', width: aw * LUPA.k, left: LUPA.r - (LUPA.x - ax) * LUPA.k, top: LUPA.r - (LUPA.y - ay) * LUPA.k, filter: 'sepia(.35) contrast(1.12)'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: 'inset 0 0 60px rgba(0,0,0,.55)', background: 'linear-gradient(150deg, rgba(255,255,255,.28), transparent 34%)'}} />
      </div>
      <Caja x={72} y={1492} w={700} style={{fontWeight: 650, fontSize: 44, lineHeight: 1.18, letterSpacing: -1.4, color: '#FBE9C6'}}>Memphis, 1917. Contestanos: la respuesta está en el perfil.</Caja>
      <Grano o={0.14} />
    </AbsoluteFill>
  );
};

/* ---------- 5/1 ---------- */
const TresMinutos: React.FC = () => {
  const cx = 540, cy = 1010, k = 1, r = 282, de = 198.5, a = de + 18; // la aguja de la foto está en el minuto 33: se pintan los tres que siguen
  const p = (g: number, rr: number) => `${cx + rr * Math.sin((g * Math.PI) / 180)} ${cy - rr * Math.cos((g * Math.PI) / 180)}`;
  return (
    <AbsoluteFill style={{background: '#E9D8C8', overflow: 'hidden'}}>
      <Img src={foto('reloj')} style={{position: 'absolute', width: 1900 * k, left: cx - 910 * k, top: cy - 1189 * k}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply'}}><path d={`M${p(de, 26)} L${p(de, r)} A${r} ${r} 0 0 1 ${p(a, r)} L${p(a, 26)} Z`} fill="#FF4B1F" /></svg>
      <Caja x={72} y={262} w={980} style={{fontWeight: 820, fontSize: 126, lineHeight: 0.93, letterSpacing: -7, color: '#33211B'}}>Tres minutos<br />más por día.</Caja>
      <Caja x={72} y={1392} w={940} style={{fontWeight: 650, fontSize: 56, lineHeight: 1.16, letterSpacing: -2, color: '#33211B'}}>Al año son 18 horas.<br />¿En qué las gastarías?</Caja>
    </AbsoluteFill>
  );
};

/* ---------- 6/1 ---------- */
const PEDIDOS = ['que el proveedor llegue el martes', 'vacaciones en enero', 'que nadie pida el último precio'];
const CartaReyes: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Img src={foto('pasto')} style={{position: 'absolute', width: 1300, left: -110, top: -20, filter: 'brightness(.86)'}} />
    <div style={{position: 'absolute', left: 90, top: 270, width: 900, height: 1160, background: '#FFFDF4', transform: 'rotate(-2.4deg)', boxShadow: '0 6px 10px rgba(0,20,0,.45), 0 50px 70px rgba(0,20,0,.5)',
      backgroundImage: 'linear-gradient(90deg, transparent 96px, #E98A8A 96px, #E98A8A 99px, transparent 99px), repeating-linear-gradient(transparent 0 85px, #A9C6E6 85px 88px)', backgroundPosition: '0 0, 0 26px', fontFamily: MANO, fontWeight: 700, color: '#1C2A78'}}>
      <div style={{position: 'absolute', left: 128, top: 36, fontSize: 96, lineHeight: '88px'}}>Queridos Reyes:</div>
      <div style={{position: 'absolute', left: 128, top: 212, width: 740, fontSize: 66, lineHeight: '88px'}}>este año abrí hasta los feriados. Quiero:</div>
      {PEDIDOS.map((t, i) => (
        <div key={t} style={{position: 'absolute', left: 128, top: 388 + i * 88, width: 730, fontSize: 66, lineHeight: '88px', opacity: 0.62}}>
          <span style={{textDecoration: 'line-through', textDecorationColor: '#C9251B', textDecorationThickness: 7}}>{t}</span>
        </div>
      ))}
      <div style={{position: 'absolute', left: 128, top: 740, width: 760, fontSize: 92, lineHeight: '88px', letterSpacing: -1}}>que no se corte la luz un sábado.</div>
      <svg width={860} height={270} style={{position: 'absolute', left: 60, top: 712}} fill="none" stroke="#C9251B" strokeWidth={8} strokeLinecap="round"><path d="M60 120C40 20 330 6 560 14C760 20 830 60 812 124C792 206 540 220 330 214C160 210 44 190 58 96" /></svg>
      <div style={{position: 'absolute', left: 128, top: 1004, fontSize: 66, lineHeight: '88px'}}>Con eso estoy.</div>
    </div>
    <Renglon size={56} fondo="#C9251B" color="#fff" style={{left: 300, top: 1450}}>¿Y vos qué les pedirías?</Renglon>
  </AbsoluteFill>
);
const UnoEnRojo: React.FC = () => {
  const f = useCurrentFrame();
  const foco = mover(f, [52, 66, 100, 108], [0, 1, 1, 0]);
  return (
    <AbsoluteFill style={{background: '#0B3A3A'}}>
      <Pantalla nombre="ceyba-falta" cuadros={230} x={130} y={300} w={820} zoom={[150, 176, 1.3, '0% 32%']} />
      <div style={{position: 'absolute', left: 130, top: 300, width: 820, height: 1303, borderRadius: 48, overflow: 'hidden', opacity: foco}}>
        <div style={{position: 'absolute', left: 26, right: 26, top: 428, height: 186, borderRadius: 34, boxShadow: '0 0 0 2000px rgba(2,20,24,.66), 0 0 0 8px #FF4B2B'}} />
      </div>
      <Aparece desde={0} hasta={48}><Renglon size={60} fondo="#FFE04A" style={{left: 72, top: 1412}}>Así avisa el sistema<br />que hicimos para Ceyba</Renglon></Aparece>
      <Aparece desde={54} hasta={104}><Renglon size={104} fondo="#D3301A" color="#fff" style={{left: 72, top: 1010}}>Un 1 en rojo.</Renglon></Aparece>
      <Aparece desde={110} hasta={150}><Renglon size={76} fondo="#fff" style={{left: 72, top: 1330}}>¿Qué falta?</Renglon></Aparece>
      <Aparece desde={172}><Renglon size={72} fondo="#D3301A" color="#fff" style={{left: 72, top: 1130}}>Malla de hierro: hay 0.<br />Tendría que haber 18.</Renglon></Aparece>
      <Aparece desde={206}><Renglon size={52} fondo="#FFE04A" style={{left: 72, top: 1364}}>Se ve antes de que falte en la obra</Renglon></Aparece>
      <Aparece desde={206}><Renglon size={36} fondo="#041B1E" color="#fff" style={{left: 72, top: 1476}}>Demo con datos de ejemplo</Renglon></Aparece>
      <Musica base="base-curioso" total={300} />
    </AbsoluteFill>
  );
};
const Faltante: React.FC = () => (
  <Fondo src={staticFile('estudio/feed/faltante.jpg')}>
    <Renglon size={76} fondo="#E02E1C" color="#fff" style={{left: 72, top: 268}}>¿Qué es lo que falta<br />siempre que lo buscás?</Renglon>
    <Renglon size={48} style={{left: 72, top: 1452}}>Contanos por acá. En el perfil,<br />el día que faltó hierro.</Renglon>
  </Fondo>
);

/* ---------- 7/1 · el sillón vacío ---------- */
const Sillon: React.FC = () => (
  <Fondo src={foto('sillon')} pos="0% 50%" filtro="brightness(.86) contrast(1.16) saturate(.7)">
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,26,58,.88), rgba(14,50,96,.42) 24%, rgba(14,50,96,.38) 66%, rgba(4,14,34,.72))', mixBlendMode: 'multiply'}} />
    <div style={{position: 'absolute', left: -80, top: 330, width: 1200, height: 900, mixBlendMode: 'soft-light', background: 'radial-gradient(closest-side, rgba(255,190,100,1), transparent)'}} />
    <Caja x={72} y={262} w={960} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 132, lineHeight: 0.96, letterSpacing: -4, color: '#FFF3DF', whiteSpace: 'nowrap'}}>El turno era 14:30.</Caja>
  </Fondo>
);
const TINTA = '#0D2438', CIELO = '#D5E4EA', AZUL = '#1D5BD6', AMBAR = '#FFB52E';
const FILAS: [string, string][] = [['13:30', 'Marta'], ['14:00', 'Rubén'], ['14:30', 'Julián'], ['15:00', 'Sofía'], ['15:30', 'Omar']];
const Globo: React.FC<{y: number; mio?: boolean; desde: number; hasta: number; children: React.ReactNode}> = ({y, mio, desde, hasta, children}) => {
  const f = useCurrentFrame();
  if (f < desde || f > hasta + 8) return null;
  const e = mover(f, [desde, desde + 9], [0, 1], Easing.out(Easing.back(1.5))), s = mover(f, [hasta, hasta + 8], [1, 0]);
  return (
    <div style={{position: 'absolute', top: y, [mio ? 'left' : 'right']: 72, maxWidth: 800, transformOrigin: mio ? '0 100%' : '100% 100%', transform: `scale(${0.7 + 0.3 * e})`, opacity: Math.min(1, e * 1.6) * s, background: mio ? AZUL : '#fff', color: mio ? '#fff' : TINTA, fontFamily: SANS, fontWeight: 650, fontSize: 56, lineHeight: 1.18, letterSpacing: -1.8, padding: '26px 38px 30px', borderRadius: mio ? '46px 46px 46px 10px' : '46px 46px 10px 46px', boxShadow: '0 24px 44px rgba(13,36,56,.28)'}}>{children}</div>
  );
};
const Aviso: React.FC = () => {
  const f = useCurrentFrame();
  const sale = mover(f, [112, 134], [0, 1], Easing.in(Easing.cubic)), entra = mover(f, [218, 238], [0, 1], Easing.out(Easing.back(1.3)));
  const libre = f >= 122 && entra < 0.05;
  return (
    <AbsoluteFill style={{background: CIELO, overflow: 'hidden'}}>
      <Caja x={72} y={258} style={{fontWeight: 820, fontSize: 104, letterSpacing: -6, lineHeight: 1, color: TINTA, whiteSpace: 'nowrap'}}>{f < 146 ? 'Un día antes' : f < 236 ? 'Se liberó un turno' : 'Sillón ocupado'}</Caja>
      <div style={{position: 'absolute', left: 72, top: 408, width: 936}}>
        {FILAS.map(([h, n], i) => {
          const es = i === 2;
          return (
            <div key={h} style={{position: 'relative', height: 134, borderTop: `4px solid ${TINTA}`, display: 'flex', alignItems: 'center', fontFamily: SANS, letterSpacing: -3, color: TINTA}}>
              <span style={{width: 236, fontWeight: 500, fontSize: 64}}>{h}</span>
              {!es && <span style={{fontWeight: 760, fontSize: 80}}>{n}</span>}
              {es && <>
                {libre && <div style={{position: 'absolute', left: 226, right: 0, top: 14, bottom: 14, borderRadius: 22, border: `6px dashed ${AZUL}`, display: 'flex', alignItems: 'center', paddingLeft: 28, fontWeight: 760, fontSize: 60, color: AZUL, opacity: 0.55 + 0.45 * Math.cos((f - 122) / 7) ** 2}}>libre</div>}
                {sale < 1 && <div style={{position: 'absolute', left: 226, right: 0, top: 10, bottom: 10, borderRadius: 22, background: AMBAR, display: 'flex', alignItems: 'center', paddingLeft: 28, fontWeight: 760, fontSize: 80, transform: `translate(${sale * 900}px, ${sale * 260}px) rotate(${sale * 24}deg)`}}>Julián</div>}
                {f >= 218 && <div style={{position: 'absolute', left: 226, right: 0, top: 10, bottom: 10, borderRadius: 22, background: AZUL, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 36px 0 28px', fontWeight: 760, fontSize: 80, transform: `translateX(${(1 - entra) * -900}px)`}}>Paula<svg width={64} height={64} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round"><path d="M4 13l5 5L20 6" /></svg></div>}
              </>}
            </div>
          );
        })}
        <div style={{borderTop: `4px solid ${TINTA}`}} />
      </div>
      <Globo y={1130} mio desde={18} hasta={138}>Hola, Julián. ¿Venís mañana a las 14:30?</Globo>
      <Globo y={1330} desde={66} hasta={138}>Uh, no llego. ¡Perdón!</Globo>
      <Globo y={1130} mio desde={150} hasta={252}>Paula, se liberó mañana a las 14:30. ¿La querés?</Globo>
      <Globo y={1330} desde={194} hasta={252}>¡Sí, es mía!</Globo>
      <Aparece desde={262}><Caja x={72} y={1150} w={936} style={{fontWeight: 680, fontSize: 66, lineHeight: 1.12, letterSpacing: -2.6, color: TINTA}}>El sistema preguntó, avisó y anotó. Vos estabas atendiendo.</Caja></Aparece>
      <Caja x={72} y={1522} style={{fontWeight: 600, fontSize: 32, color: TINTA, opacity: 0.7}}>Simulación, con nombres de ejemplo</Caja>
      <Musica base="base-lofi" total={345} />
    </AbsoluteFill>
  );
};
const Papelito: React.FC = () => (
  <AbsoluteFill style={{background: AZUL, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 130, top: -60, width: 820, height: 1290, transform: 'rotate(3deg)', filter: 'drop-shadow(0 50px 50px rgba(3,18,70,.5))'}}>
      <div style={{position: 'absolute', inset: 0, background: '#FFD0C4', clipPath: `polygon(0 0, 100% 0, 100% 97.6%, ${Array.from({length: 33}, (_, i) => `${100 - (i + 0.5) * 3.03}% ${i % 2 ? 97.6 : 100}%`).join(', ')}, 0 97.6%)`}} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 340, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: -1, color: TINTA}}>SU TURNO</div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 400, borderTop: `5px dashed ${TINTA}`}} />
      <div style={{position: 'absolute', left: 50, right: 30, top: 440, fontFamily: SANS, fontWeight: 850, fontSize: 126, lineHeight: 0.92, letterSpacing: -10, color: TINTA}}>¿Trabajás<br />con turnos?</div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 716, borderTop: `5px dashed ${TINTA}`}} />
      <div style={{position: 'absolute', left: 54, right: 40, top: 762, fontFamily: MONO, fontWeight: 700, fontSize: 52, lineHeight: 1.44, letterSpacing: -2, color: TINTA}}>consultorio<br />peluquería<br />taller<br />clases</div>
    </div>
    <Caja x={72} y={1290} w={936} style={{fontWeight: 680, fontSize: 62, lineHeight: 1.12, letterSpacing: -2.4, color: '#fff'}}>Contanos cómo avisás hoy y vemos qué podría hacerse solo.</Caja>
    <Marca color="#fff" uno size={46} style={{position: 'absolute', left: 72, top: 1530}} />
    <Grano o={0.1} />
  </AbsoluteFill>
);
const Tarjetas: React.FC = () => (
  <AbsoluteFill style={{background: '#4B1030', overflow: 'hidden'}}>
    <Caja x={72} y={262} w={960} style={{fontWeight: 820, fontSize: 122, lineHeight: 0.93, letterSpacing: -7, color: '#FFE3D3'}}>Dos contadores.<br />¿A cuál le<br />escribís?</Caja>
    <div style={{position: 'absolute', left: 64, top: 680, width: 800, height: 372, background: '#fff', transform: 'rotate(-4deg)', boxShadow: '0 4px 6px rgba(20,0,10,.5), 0 40px 60px rgba(20,0,10,.5)', color: '#222'}}>
      <div style={{position: 'absolute', left: 48, top: 44, fontFamily: SANS, fontWeight: 700, fontSize: 58, letterSpacing: -2}}>Estudio Tal y Cual</div>
      <div style={{position: 'absolute', left: 48, top: 122, fontFamily: SANS, fontWeight: 500, fontSize: 34, color: '#777'}}>Contadores</div>
      <div style={{position: 'absolute', left: 48, bottom: 48, fontFamily: SANS, fontWeight: 600, fontSize: 45, letterSpacing: -1.4}}>talycual_ok77@correo-gratis</div>
    </div>
    <div style={{position: 'absolute', left: 210, top: 1080, width: 800, height: 372, background: '#F4C04E', transform: 'rotate(3deg)', boxShadow: '0 4px 6px rgba(20,0,10,.5), 0 40px 60px rgba(20,0,10,.5)', color: '#2B0A1C'}}>
      <div style={{position: 'absolute', left: 48, top: 36, fontFamily: LIBRO, fontWeight: 700, fontSize: 76, letterSpacing: -3}}>Tal y Cual</div>
      <div style={{position: 'absolute', left: 50, top: 130, fontFamily: SANS, fontWeight: 600, fontSize: 34}}>Contadores</div>
      <div style={{position: 'absolute', left: 50, bottom: 48, fontFamily: SANS, fontWeight: 700, fontSize: 50, letterSpacing: -1.8}}>hola@estudiotalycual.com.ar</div>
    </div>
    <div style={{position: 'absolute', left: 890, top: 800, fontFamily: FIBRON, fontSize: 130, color: '#FFE3D3'}}>A</div>
    <div style={{position: 'absolute', left: 74, top: 1190, fontFamily: FIBRON, fontSize: 130, color: '#FFE3D3'}}>B</div>
    <Caja x={72} y={1512} style={{fontWeight: 600, fontSize: 38, color: '#FFE3D3'}}>Tarjetas de ejemplo. Contestanos con la letra.</Caja>
    <Grano o={0.12} />
  </AbsoluteFill>
);

/* ---------- 8/1 ---------- */
const Ratito: React.FC = () => (
  <Fondo src={foto('hamaca')} pos="40% 60%">
    <Renglon size={78} style={{left: 72, top: 268}}>«En un ratito te lo paso.»<br />¿Cuánto es un ratito?</Renglon>
    {['A · diez minutos', 'B · después de la siesta', 'C · andá buscando otro'].map((t, i) => <Renglon key={t} size={60} fondo="#1E4D33" color="#fff" style={{left: 72, top: 1130 + i * 116}}>{t}</Renglon>)}
    <Renglon size={42} fondo="#141018" color="#fff" style={{left: 72, top: 1494}}>Contestanos con una letra</Renglon>
  </Fondo>
);
const TresPalabras: React.FC = () => (
  <AbsoluteFill style={{background: '#062433', overflow: 'hidden'}}>
    <Img src={staticFile('projects/ceyba-movil.jpg')} style={{position: 'absolute', width: 1213, left: 0, top: -300}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1130, bottom: 0, background: 'linear-gradient(180deg, transparent, #062433 14%)'}} />
    <Renglon size={60} style={{left: 60, top: 300}}>No dice «Bienvenidos<br />a nuestra página».</Renglon>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}} fill="none" stroke="#FFE04A" strokeWidth={11} strokeLinecap="round"><path d="M890 420C985 440 1000 500 952 566" /><path d="M940 494L948 572L1020 540" /></svg>
    <Renglon size={60} fondo="#A6E05A" color="#062433" style={{left: 60, top: 1290}}>Dice qué hace. En tres<br />palabras y una foto de obra.</Renglon>
    <Renglon size={48} fondo="#141018" color="#fff" style={{left: 60, top: 1478}}>¿Qué es lo primero que dice la tuya?</Renglon>
  </AbsoluteFill>
);
const Picaporte: React.FC = () => (
  <Fondo src={staticFile('estudio/feed/puerta-cerca.png')}>
    <Caja x={72} y={470} w={620} style={{fontWeight: 820, fontSize: 150, lineHeight: 0.92, letterSpacing: -9, color: '#FFF1DC', textShadow: '0 6px 40px rgba(30,8,0,.55)'}}>Buscá el picaporte.</Caja>
    <Caja x={72} y={1440} w={560} style={{fontWeight: 650, fontSize: 48, lineHeight: 1.18, letterSpacing: -1.6, color: '#FFF1DC'}}>Si no lo encontrás, está en nuestro perfil.</Caja>
    <Grano o={0.08} />
  </Fondo>
);

/* ---------- 9/1 ---------- */
const TOMAS: [string, string, string, number, string][] = [
  ['peli1', '50% 26%', 'Estamos mirando.', 1, '(Ya leímos la carta dos veces)'],
  ['peli2', '50% 17%', '¿Vos qué me recomendás?', 1, '(No entendí la carta)'],
  ['peli3', '50% 9%', 'Pedimos algo chiquito para compartir.', 1, '(Después vienen los postres)'],
];
const Subtitulos: React.FC = () => (
  <AbsoluteFill style={{background: '#0A0908', overflow: 'hidden'}}>
    <Caja x={72} y={250} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 88, letterSpacing: -2, color: '#FFF3DF', whiteSpace: 'nowrap'}}>La mesa, subtitulada</Caja>
    {TOMAS.map(([n, pos, t, , s], i) => (
      <div key={n} style={{position: 'absolute', left: 0, top: 372 + i * 382, width: 1080, height: 372, overflow: 'hidden'}}>
        <Img src={foto(n)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: 'contrast(1.06) saturate(.92)'}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 45%, rgba(0,0,0,.82))'}} />
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', fontFamily: SANS, letterSpacing: -1.2, lineHeight: 1.16, textShadow: '0 3px 8px #000'}}>
          <div style={{fontWeight: 650, fontSize: 48, color: '#fff'}}>{t}</div>
          <div style={{fontWeight: 700, fontStyle: 'italic', fontSize: 48, color: '#FFD93B'}}>{s}</div>
        </div>
      </div>
    ))}
    <Caja x={0} y={1524} w={1080} style={{textAlign: 'center', fontWeight: 650, fontSize: 44, letterSpacing: -1.2, color: '#FFF3DF'}}>¿Qué frase le falta? Mandanos la tuya.</Caja>
  </AbsoluteFill>
);
const PerroTapa: React.FC = () => (
  <AbsoluteFill style={{background: '#A9D0F0'}}>
    <Pantalla nombre="curnuta-foto" cuadros={246} x={130} y={300} w={820} zoom={[176, 204, 1.22, '50% 22%']} />
    <Aparece desde={0} hasta={42}><Renglon size={66} fondo="#4A1226" color="#fff" style={{left: 72, top: 1180}}>¿Y si en la tapa<br />va tu perro?</Renglon></Aparece>
    <Aparece desde={48} hasta={90}><Renglon size={66} fondo="#fff" color="#4A1226" style={{left: 72, top: 1230}}>Elegís la foto…</Renglon></Aparece>
    <Aparece desde={94} hasta={132}><Renglon size={66} fondo="#fff" color="#4A1226" style={{left: 72, top: 1230}}>…la acomodás…</Renglon></Aparece>
    <Aparece desde={172}><Renglon size={78} fondo="#4A1226" color="#fff" style={{left: 72, top: 1150}}>…y ya es un cuaderno.</Renglon></Aparece>
    <Aparece desde={212}><Renglon size={48} fondo="#fff" color="#4A1226" style={{left: 72, top: 1300}}>La tienda de Curnuta, hecha por Ítera.<br />¿A quién pondrías vos?</Renglon></Aparece>
    <Musica base="base-lofi" total={312} />
  </AbsoluteFill>
);

/* ---------- 10/1 · la cabaña (sigue de «Domingo, 22:40») ---------- */
const NOCHE = '#0B1530', HUESO = '#F6EBD8', PINO = '#26332C', TEJA = '#C4502B';
const Miro: React.FC = () => (
  <AbsoluteFill style={{background: NOCHE, overflow: 'hidden'}}>
    <Caja x={66} y={252} w={980} style={{fontFamily: LIBRO, fontWeight: 700, fontSize: 104, lineHeight: 0.95, letterSpacing: -4, color: '#FFE9C2'}}>Miró tres cosas<br />y reservó.</Caja>
    <div style={{position: 'absolute', left: 110, top: 500, width: 860, height: 1520, borderRadius: 74, background: '#05070d', padding: 15, boxSizing: 'border-box', boxShadow: '0 0 0 3px #3a4256, 0 0 130px rgba(255,205,130,.24)'}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 60, overflow: 'hidden', background: HUESO, color: PINO, fontFamily: SANS}}>
        <Img src={foto('galeria')} style={{position: 'absolute', width: 830, height: 470, objectFit: 'cover', objectPosition: '70% 60%'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 470, background: 'linear-gradient(180deg, transparent 50%, rgba(10,20,20,.72))'}} />
        <div style={{position: 'absolute', left: 40, top: 360, fontFamily: LIBRO, fontWeight: 700, fontSize: 82, letterSpacing: -3, color: HUESO}}>Cabaña del lago</div>
        <div style={{position: 'absolute', left: 40, right: 40, top: 500, fontWeight: 720, fontSize: 40, letterSpacing: -1.2}}>¿Está libre?</div>
        <div style={{position: 'absolute', left: 40, right: 40, top: 562, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, textAlign: 'center'}}>
          {['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'].map((d) => <span key={d} style={{fontWeight: 600, fontSize: 28, opacity: 0.6}}>{d}</span>)}
          {[1, 2, 3, 4, 5, 6, 7].map((d) => <span key={d} style={{height: 86, borderRadius: 18, display: 'grid', placeItems: 'center', fontWeight: 760, fontSize: 44, background: d > 4 ? TEJA : 'transparent', color: d > 4 ? '#fff' : PINO, opacity: d < 4 ? 0.34 : 1, textDecoration: d < 4 ? 'line-through' : 'none'}}>{d}</span>)}
        </div>
        <div style={{position: 'absolute', left: 40, right: 40, top: 736, fontWeight: 720, fontSize: 40, letterSpacing: -1.2}}>¿Cómo es?</div>
        <Img src={foto('cuarto')} style={{position: 'absolute', left: 40, top: 796, width: 366, height: 210, objectFit: 'cover', borderRadius: 20}} />
        <Img src={foto('hamaca')} style={{position: 'absolute', left: 424, top: 796, width: 366, height: 210, objectFit: 'cover', objectPosition: '50% 78%', borderRadius: 20}} />
        <div style={{position: 'absolute', left: 40, right: 40, top: 1036, fontWeight: 720, fontSize: 40, letterSpacing: -1.2}}>¿Llego con mi auto? <span style={{color: TEJA}}>Sí, hasta la puerta.</span></div>
        <div style={{position: 'absolute', left: 40, right: 40, top: 1110, paddingTop: 26, borderTop: `4px solid ${PINO}`, fontFamily: LIBRO, fontWeight: 700, fontSize: 66, letterSpacing: -2.4}}>Del 5 al 7, reservada.</div>
      </div>
    </div>
    <Renglon size={34} fondo="#FFE9C2" color={NOCHE} style={{left: 160, top: 536}}>Página de ejemplo</Renglon>
    <Grano o={0.08} />
  </AbsoluteFill>
);
const Llave: React.FC = () => (
  <Fondo src={foto('llave')} pos="30% 50%" filtro="brightness(1.3) contrast(1.12)">
    <AbsoluteFill style={{background: 'linear-gradient(115deg, #FFC98F, #F7DDB8 45%, #E9A877)', mixBlendMode: 'multiply'}} />
    <Caja x={72} y={258} style={{fontFamily: LIBRO, fontWeight: 700, fontSize: 134, letterSpacing: -6, color: PINO, whiteSpace: 'nowrap'}}>¿Alquilás cabañas?</Caja>
    <Caja x={74} y={446} w={900} style={{fontWeight: 680, fontSize: 50, lineHeight: 1.16, letterSpacing: -1.8, color: PINO}}>Escribinos por acá y vemos cómo<br />sería tu página de reservas.</Caja>
    <div style={{position: 'absolute', left: 214, top: 1262, width: 330, height: 300, transform: 'rotate(5deg)', transformOrigin: '50% 0', background: TEJA, borderRadius: '34px 34px 22px 22px', boxShadow: '26px 34px 44px rgba(80,30,5,.42), inset 0 3px 0 rgba(255,255,255,.28)', color: '#FFF1DC', textAlign: 'center', fontFamily: SANS}}>
      <div style={{position: 'absolute', left: 143, top: 22, width: 44, height: 44, borderRadius: 22, background: '#B99B78', boxShadow: 'inset 0 5px 8px rgba(60,20,0,.6)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 88, fontFamily: LIBRO, fontWeight: 700, fontSize: 88, letterSpacing: -3, lineHeight: 1}}>5 al 7</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 190, fontWeight: 650, fontSize: 38, lineHeight: 1.1, letterSpacing: -1}}>reservado<br />desde la página</div>
    </div>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}} fill="none" stroke="#8d7b69" strokeWidth={9} strokeLinecap="round"><path d="M318 1288C330 1306 366 1316 396 1306" /></svg>
    <Marca color={PINO} uno size={46} style={{position: 'absolute', left: 800, top: 1500}} />
  </Fondo>
);

export const historias: Historias = {
  '2027-01-04/h1': PrimeraVenta, '2027-01-04/h3': Almacen, '2027-01-05/h4': TresMinutos, '2027-01-06/h1': CartaReyes, '2027-01-06/h3': Faltante,
  '2027-01-07/h1': Sillon, '2027-01-07/h3': Papelito, '2027-01-07/h4': Tarjetas, '2027-01-08/h1': Ratito, '2027-01-08/h2': TresPalabras, '2027-01-08/h3': Picaporte,
  '2027-01-09/h1': Subtitulos, '2027-01-10/h2': Miro, '2027-01-10/h3': Llave,
};
export const videos: HistoriasVideo = {
  '2027-01-04/h2': {cuadros: 318, C: UnaGorra}, '2027-01-06/h2': {cuadros: 300, C: UnoEnRojo}, '2027-01-07/h2': {cuadros: 345, C: Aviso}, '2027-01-09/h2': {cuadros: 312, C: PerroTapa},
};
