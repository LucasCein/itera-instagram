// Historias del 27/12/2026 al 1/1/2027. La ficha de cada una (hora, tipo, objetivo) está en historias/DIA.json.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Grano, LIBRO, Marca, MONO, SANS, SERIF} from '../base';
import {Caja, Fondo, foto, Historias, Renglon} from './base';

const V = '#5B2FD3', T = '#150F26', LIMA = '#D2F03C', CREMA = '#F1E9DA';
const recorte = (n: string) => staticFile(`estudio/feed/fantasma/${n}.png`);

/* ---------- 27/12 · domingo ---------- */
const PREGUNTAS: [string, number, number, number][] = [
  ['¿Precio?', 60, 800, -4], ['¿Tenés en otro color?', 420, 770, 3], ['¿Hacen envíos?', 90, 935, 2], ['¿Precio??', 600, 925, -3],
  ['¿Hasta qué hora están?', 210, 1065, -2], ['¿Precio?', 40, 1190, 5], ['¿Aceptan tarjeta?', 440, 1195, 2], ['¿Dónde quedan?', 120, 1325, -3],
  ['¿Precio?', 660, 1330, 4], ['Hola', 60, 1450, 2], ['¿Hola?', 290, 1465, -3], ['¿Está disponible?', 560, 1462, 1],
];
const Preguntas: React.FC = () => (
  <AbsoluteFill style={{background: '#FFC93C'}}>
    <Caja x={72} y={272} w={940} style={{fontWeight: 820, fontSize: 124, lineHeight: 0.95, letterSpacing: -7, color: T}}>¿Cuál te hicieron mil veces este año?</Caja>
    {PREGUNTAS.map(([t, x, y, r], i) => (
      <div key={i} style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg)`, fontFamily: SANS, fontWeight: 600, fontSize: 48, letterSpacing: -1.2, color: T, background: t.startsWith('¿Precio') ? '#FF5A36' : '#fff', padding: '20px 32px 24px', borderRadius: '34px 34px 34px 8px', boxShadow: '0 16px 26px rgba(120,70,0,.28), 0 3px 5px rgba(120,70,0,.2)'}}>{t}</div>
    ))}
    <Grano o={0.1} />
  </AbsoluteFill>
);

/* ---------- 28/12 · lunes ---------- */
const Persiana: React.FC = () => (
  <Fondo src={foto('persiana')} pos="50% 60%" escala={1.06}>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,40,25,.35), rgba(10,40,25,0) 40%)'}} />
    <Renglon size={78} style={{left: 90, top: 300, width: 860}}>Lunes.<br />¿Qué abrís primero?</Renglon>
    <Renglon size={62} fondo={LIMA} style={{left: 90, top: 730, transform: 'rotate(-2deg)'}}>A · la persiana</Renglon>
    <Renglon size={62} fondo={LIMA} style={{left: 90, top: 860, transform: 'rotate(1deg)'}}>B · el WhatsApp</Renglon>
    <Renglon size={62} fondo={LIMA} style={{left: 90, top: 990, transform: 'rotate(-1deg)'}}>C · los ojos, apenas</Renglon>
    <Renglon size={44} fondo="#141018" color="#fff" style={{left: 90, top: 1460}}>Contestanos con una letra</Renglon>
  </Fondo>
);
const Kham: React.FC = () => (
  <AbsoluteFill style={{background: '#E8E6E1', overflow: 'hidden'}}>
    <Caja x={72} y={262} w={940} style={{fontWeight: 780, fontSize: 82, lineHeight: 1, letterSpacing: -4, color: T}}>Así se ve en tu mano<br />la tienda de KHAM.</Caja>
    <div style={{position: 'absolute', left: 370, top: 480, width: 600, height: 1240, borderRadius: 84, background: '#0B0B0D', padding: 16, boxSizing: 'border-box', transform: 'rotate(-3deg)', boxShadow: '0 60px 90px rgba(40,30,20,.35), 0 10px 20px rgba(40,30,20,.25), inset 0 0 0 3px #3a3a40'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 68, overflow: 'hidden', background: '#fff'}}><Img src={staticFile('projects/kham-movil.jpg')} style={{width: 568, marginTop: 0}} /></div>
    </div>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><path d="M210 950C170 890 210 820 340 806" fill="none" stroke="#E5432B" strokeWidth={7} strokeLinecap="round" /><path d="M310 780l34 25-32 32" fill="none" stroke="#E5432B" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg>
    <Caja x={64} y={965} w={290} style={{fontFamily: '"Gochi Hand"', fontSize: 52, lineHeight: 1, color: '#E5432B', transform: 'rotate(-5deg)'}}>desde la cuarta gorra, el precio baja solo</Caja>
  </AbsoluteFill>
);
const Fantasma: React.FC = () => (
  <AbsoluteFill style={{background: V, overflow: 'hidden'}}>
    <Img src={recorte('fantasma')} style={{position: 'absolute', left: -110, top: 740, width: 1300}} />
    <Caja x={72} y={262} w={940} style={{fontFamily: LIBRO, fontWeight: 700, fontSize: 138, lineHeight: 0.93, letterSpacing: -5, color: CREMA}}>Entró alguien<br />a <span style={{color: LIMA}}>tu negocio.</span></Caja>
    <Renglon size={52} fondo={LIMA} style={{left: 72, top: 1390, width: 800, transform: 'rotate(-2deg)'}}>Cinco pruebas en diez minutos.<br />Está en el perfil.</Renglon>
    <Grano />
  </AbsoluteFill>
);

/* ---------- 29/12 · martes ---------- */
const Mate: React.FC = () => (
  <Fondo src={foto('mate')} pos="50% 50%">
    <Renglon size={66} style={{left: 72, top: 290, width: 700}}>El primer empleado<br />en llegar.</Renglon>
    <Renglon size={50} fondo="#141018" color="#fff" style={{left: 72, top: 1430}}>Nunca pidió aumento.</Renglon>
  </Fondo>
);
const Detras: React.FC = () => (
  <AbsoluteFill style={{background: '#17131F', overflow: 'hidden', color: '#fff'}}>
    <Caja x={72} y={258} w={940} style={{fontWeight: 760, fontSize: 74, lineHeight: 1.02, letterSpacing: -3.4}}>Así nació el fantasma<br />de ayer.</Caja>
    <div style={{position: 'absolute', left: 72, top: 460, width: 936, height: 520, overflow: 'hidden', borderRadius: 14}}><Img src={foto('fantasma')} style={{width: 936}} /></div>
    <Caja x={72} y={998} style={{fontFamily: MONO, fontWeight: 500, fontSize: 32, color: '#ffffffB0'}}>1. una foto con licencia libre</Caja>
    <div style={{position: 'absolute', left: 72, top: 1070, width: 936, height: 440, overflow: 'hidden', borderRadius: 14, background: V}}>
      <Img src={recorte('fantasma')} style={{position: 'absolute', left: 250, top: 30, width: 720}} />
      <div style={{position: 'absolute', left: 40, top: 40, fontFamily: LIBRO, fontWeight: 700, fontSize: 92, lineHeight: 0.93, letterSpacing: -3, color: CREMA}}>Hoy sos<br />el <span style={{color: LIMA}}>cliente<br />fantasma</span></div>
    </div>
    <Caja x={72} y={1528} style={{fontFamily: MONO, fontWeight: 500, fontSize: 32, color: '#ffffffB0'}}>2. tijera, papel y color</Caja>
  </AbsoluteFill>
);
/* Secuencia de tres: el aviso de feriado. Un cartel pegado con cinta que pasa de la persiana al teléfono. */
const Papel: React.FC<{children: React.ReactNode; y?: number; alto: number; r?: number}> = ({children, y = 330, alto, r = -1.5}) => (
  <div style={{position: 'absolute', left: 96, top: y, width: 888, height: alto, background: '#FBF8F0', transform: `rotate(${r}deg)`, boxShadow: '0 40px 60px rgba(40,0,0,.32), 0 6px 10px rgba(40,0,0,.2)', padding: '92px 70px', boxSizing: 'border-box', color: T, fontFamily: SANS}}>
    <div style={{position: 'absolute', left: 340, top: -40, width: 210, height: 78, background: 'rgba(244,222,160,.86)', transform: 'rotate(2deg)', boxShadow: '0 3px 8px rgba(0,0,0,.16)'}} />
    {children}
  </div>
);
const Rojo: React.FC<{n: number; children: React.ReactNode}> = ({n, children}) => (
  <AbsoluteFill style={{background: '#E8412C'}}>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 30% 20%, rgba(255,190,150,.35), rgba(120,0,0,.18) 80%)'}} />
    {children}
    <div style={{position: 'absolute', left: 0, right: 0, top: 1512, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 34, color: '#fff'}}>{n} de 3</div>
    <Grano />
  </AbsoluteFill>
);
const Feriado1: React.FC = () => (
  <Rojo n={1}><Papel alto={1090}>
    <div style={{fontFamily: '"Permanent Marker"', fontSize: 176, lineHeight: 0.98, letterSpacing: -4, transform: 'rotate(-2deg)'}}>VIERNES<br />1°<br />CERRADO</div>
    <div style={{fontWeight: 700, fontSize: 68, lineHeight: 1.06, letterSpacing: -2.8, marginTop: 70}}>El cartel de la puerta ya está. ¿Y el del WhatsApp?</div>
  </Papel></Rojo>
);
const Feriado2: React.FC = () => (
  <Rojo n={2}><Papel alto={1120} r={1}>
    <div style={{fontWeight: 800, fontSize: 88, lineHeight: 0.98, letterSpacing: -4.6}}>Se pone una vez y contesta solo.</div>
    <div style={{fontWeight: 600, fontSize: 42, letterSpacing: -1.2, marginTop: 24, color: '#6A5F59'}}>En WhatsApp Business:</div>
    {['Herramientas para la empresa', 'Mensaje de ausencia: activalo', 'Horario personalizado: del jueves a la noche al sábado', 'Destinatarios: todos. Y guardar.'].map((t, i) => (
      <div key={i} style={{display: 'flex', gap: 26, marginTop: i ? 30 : 40, fontWeight: 650, fontSize: 53, lineHeight: 1.1, letterSpacing: -2}}><span style={{fontFamily: '"Permanent Marker"', color: '#E8412C', width: 40, flex: 'none'}}>{i + 1}</span>{t}</div>
    ))}
    <div style={{position: 'absolute', left: 70, bottom: 54, fontWeight: 550, fontSize: 32, color: '#6A5F59', letterSpacing: -0.8}}>Los nombres pueden variar un poco según tu versión.</div>
  </Papel></Rojo>
);
const Feriado3: React.FC = () => (
  <Rojo n={3}><Papel alto={1090}>
    <div style={{fontWeight: 800, fontSize: 88, lineHeight: 0.98, letterSpacing: -4.6}}>Copiate este texto.</div>
    <div style={{marginTop: 44, background: '#DDF6CB', borderRadius: '36px 36px 8px 36px', padding: '40px 44px 46px', fontWeight: 520, fontSize: 48, lineHeight: 1.26, letterSpacing: -1.3}}>¡Hola! Hoy estamos cerrados por el feriado. Volvemos el sábado 2 a las 9.<br /><br />Dejanos tu nombre y qué necesitás, y te contestamos apenas abramos. ¡Feliz año!</div>
    <div style={{fontWeight: 700, fontSize: 44, letterSpacing: -1.4, marginTop: 44}}>Sacale captura y cambiale el horario por el tuyo.</div>
  </Papel></Rojo>
);

/* ---------- 30/12 · miércoles ---------- */
const Mensaje: React.FC<{yo?: boolean; children: React.ReactNode}> = ({yo, children}) => (
  <div style={{alignSelf: yo ? 'flex-end' : 'flex-start', background: yo ? '#CDEFFF' : '#fff', borderRadius: 26, padding: '13px 26px 16px', fontFamily: SANS, fontWeight: 560, fontSize: 37, letterSpacing: -0.9, color: T, boxShadow: '0 4px 8px rgba(0,0,0,.09)'}}>{children}</div>
);
const MismoPedido: React.FC = () => (
  <AbsoluteFill style={{background: '#8FD3F0', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1040, bottom: 0, background: '#0E3A5C'}} />
    <Caja x={72} y={250} style={{fontWeight: 820, fontSize: 104, letterSpacing: -6, color: '#0E3A5C'}}>El mismo pedido.</Caja>
    <div style={{position: 'absolute', left: 72, right: 72, top: 405, display: 'flex', flexDirection: 'column', gap: 12}}>
      <Mensaje>Hola, ¿tenés empanadas?</Mensaje><Mensaje yo>¡Hola! Sí, ¿cuántas?</Mensaje><Mensaje>Depende, ¿de qué hay?</Mensaje><Mensaje yo>Carne, pollo, queso</Mensaje><Mensaje>2 docenas. ¿A cuánto?</Mensaje><Mensaje yo>¿Surtidas? ¿Para qué hora?</Mensaje><Mensaje>Ahora le pregunto a mi marido</Mensaje>
    </div>
    <div style={{position: 'absolute', left: 210, top: 1100, width: 660, background: '#fff', padding: '34px 44px 40px', boxSizing: 'border-box', boxShadow: '0 40px 60px rgba(0,0,0,.4)', fontFamily: MONO, fontWeight: 500, fontSize: 35, lineHeight: 1.42, letterSpacing: -1, color: T, transform: 'rotate(1.5deg)'}}>
      <div style={{fontWeight: 700, borderBottom: `3px dashed ${T}55`, paddingBottom: 12, marginBottom: 14}}>PEDIDO DE LA PÁGINA</div>
      12 empanadas de carne<br />12 empanadas de queso<br />Retira hoy, 21:00<br />A nombre de Mirta<br /><b>Pagado</b>
    </div>
    <Caja x={72} y={1525} w={936} style={{fontWeight: 600, fontSize: 38, letterSpacing: -1, color: '#fff', textAlign: 'center'}}>Conversación y pedido de ejemplo.</Caja>
  </AbsoluteFill>
);
const Interno: React.FC = () => (
  <AbsoluteFill style={{background: '#F3F6EE', overflow: 'hidden'}}>
    <Caja x={72} y={262} w={940} style={{fontWeight: 780, fontSize: 88, lineHeight: 0.99, letterSpacing: -4.4, color: '#04212E'}}>Lo que no se ve desde afuera de una obra.</Caja>
    <div style={{position: 'absolute', left: 72, top: 620, width: 1500, borderRadius: 26, overflow: 'hidden', boxShadow: '0 50px 90px rgba(4,33,46,.28), 0 0 0 2px #04212E18', height: 670}}><Img src={staticFile('projects/ceyba-interno-web.jpg')} style={{position: 'absolute', width: 2300, left: -1060, top: -440}} /></div>
    <Caja x={72} y={1366} w={920} style={{fontWeight: 600, fontSize: 45, lineHeight: 1.22, letterSpacing: -1.4, color: '#04212E'}}>Órdenes, fichas por obra y cuentas en un mismo lugar. Es el sistema interno que hicimos para Ceyba; esta es la versión de muestra, con datos ficticios.</Caja>
  </AbsoluteFill>
);
const Cuenta: React.FC = () => (
  <Fondo src={foto('cuentas')} pos="22% 50%" filtro="brightness(.62) contrast(1.05)">
    <Caja x={72} y={262} w={940} style={{fontWeight: 800, fontSize: 116, lineHeight: 0.96, letterSpacing: -6, color: '#fff'}}>Diez minutos<br />por día.</Caja>
    <Caja x={72} y={520} w={860} style={{fontWeight: 600, fontSize: 50, lineHeight: 1.2, letterSpacing: -1.6, color: '#fff'}}>Es poco. Pongamos que se te van en pasar pedidos en limpio.</Caja>
    <Caja x={72} y={1220} w={940} style={{fontFamily: '"Reenie Beanie"', fontSize: 116, lineHeight: 0.92, color: '#FFE066'}}>10 min × 26 días<br />= 4 horas y 20 al mes</Caja>
  </Fondo>
);
const Tarde: React.FC = () => (
  <AbsoluteFill style={{background: '#FFE066'}}>
    <Caja x={72} y={262} w={940} style={{fontWeight: 820, fontSize: 148, lineHeight: 0.92, letterSpacing: -9, color: T}}>Eso es una tarde entera.</Caja>
    <Caja x={72} y={870} w={900} style={{fontWeight: 600, fontSize: 56, lineHeight: 1.18, letterSpacing: -1.8, color: T}}>Pasar pedidos, copiar datos de una planilla a otra, contestar siempre lo mismo: eso lo puede hacer un programa.</Caja>
    <Caja x={72} y={1222} w={900} style={{fontWeight: 780, fontSize: 56, lineHeight: 1.18, letterSpacing: -1.8, color: V}}>Contanos cuál es tu tarea de diez minutos.</Caja>
    <Marca color={T} size={56} style={{position: 'absolute', left: 72, top: 1450}} />
    <Caja x={620} y={1454} style={{fontWeight: 700, fontSize: 46, letterSpacing: -1.6, color: T}}>387 519-7273</Caja>
    <Grano o={0.08} />
  </AbsoluteFill>
);

/* ---------- 31/12 · jueves ---------- */
const TICKET: [string, string][] = [['Mates', '1.460'], ['«Ya te paso el precio»', '812'], ['«¿Me lo guardás?»', '397'], ['Lo guardado que vinieron a buscar', '11'], ['Sábados que «cerramos temprano»', '0'], ['Birome que anda', '1']];
const Ticket: React.FC = () => (
  <AbsoluteFill style={{background: '#1F6E4F', overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 35%, rgba(255,255,255,.16), rgba(0,0,0,.28))'}} />
    <div style={{position: 'absolute', left: 130, top: 262, width: 820, height: 1230, background: '#FCFBF7', transform: 'rotate(-1.6deg)', boxSizing: 'border-box', padding: '54px 60px', fontFamily: MONO, fontWeight: 500, color: '#1b1b1b', boxShadow: '0 50px 80px rgba(0,0,0,.4)', clipPath: `polygon(0 0,100% 0,100% 98.4%,${Array.from({length: 41}, (_, i) => `${100 - i * 2.5}% ${i % 2 ? 100 : 98.4}%`).join(',')})`}}>
      <div style={{textAlign: 'center', fontWeight: 700, fontSize: 58, letterSpacing: -2}}>RESUMEN 2026</div>
      <div style={{textAlign: 'center', fontSize: 32, marginTop: 4, letterSpacing: -1}}>31/12 · caja 1 · atendió: vos</div>
      <div style={{borderTop: '4px dashed #1b1b1b55', margin: '34px 0 24px'}} />
      {TICKET.map(([a, b]) => <div key={a} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 30, fontSize: 39, lineHeight: 1.16, letterSpacing: -1.6, padding: '13px 0'}}><span style={{maxWidth: 520}}>{a}</span><b>{b}</b></div>)}
      <div style={{borderTop: '4px dashed #1b1b1b55', margin: '26px 0 28px'}} />
      <div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 54, letterSpacing: -2.6}}><span>TOTAL</span><span>otro año</span></div>
      <div style={{fontWeight: 700, fontSize: 54, letterSpacing: -2.6, textAlign: 'right'}}>con la puerta abierta</div>
      <div style={{textAlign: 'center', fontFamily: '"Gochi Hand"', fontSize: 58, color: '#2B49C9', transform: 'rotate(-2deg)', marginTop: 50}}>¿Qué le agregás al tuyo?</div>
    </div>
    <Grano />
  </AbsoluteFill>
);
const Palabra: React.FC = () => (
  <AbsoluteFill style={{background: CREMA}}>
    <Caja x={72} y={270} w={900} style={{fontWeight: 600, fontSize: 60, lineHeight: 1.1, letterSpacing: -2, color: T}}>2026 en una palabra.<br />La nuestra:</Caja>
    <div style={{position: 'absolute', left: 58, top: 700, fontFamily: SERIF, fontStyle: 'italic', fontSize: 306, letterSpacing: -13, lineHeight: 0.9, color: V}}>arrancar</div>
    <Caja x={72} y={1130} w={860} style={{fontWeight: 600, fontSize: 60, lineHeight: 1.14, letterSpacing: -2, color: T}}>¿Y la tuya?<br />Contestanos con una sola.</Caja>
    <Marca color={T} size={48} style={{position: 'absolute', left: 72, top: 1476}} />
    <Grano o={0.1} />
  </AbsoluteFill>
);
const Brindis: React.FC = () => (
  <Fondo src={foto('estrellitas')} pos="50% 50%">
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 58%, rgba(6,10,20,.88) 70%)'}} />
    <Caja x={72} y={280} w={940} style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 150, lineHeight: 0.96, letterSpacing: -4, color: '#FFF4DC'}}>Cerrá temprano hoy.</Caja>
    <Caja x={72} y={1290} w={820} style={{fontWeight: 600, fontSize: 52, lineHeight: 1.22, letterSpacing: -1.6, color: '#FFF4DC'}}>Los mensajes van a estar ahí el sábado. Los tuyos están en la mesa ahora.</Caja>
    <Marca color="#FFF4DC" uno size={46} style={{position: 'absolute', left: 72, top: 1500}} />
  </Fondo>
);

/* ---------- 1/1 · viernes ---------- */
const Primero: React.FC = () => (
  <Fondo src={foto('mates')} pos="50% 60%">
    <Renglon size={62} style={{left: 72, top: 290, width: 860}}>1° de enero.<br />Todos los sistemas</Renglon>
    <Renglon size={62} style={{left: 72, top: 460, width: 860}}>funcionando.</Renglon>
  </Fondo>
);
const UnaTarea: React.FC = () => (
  <AbsoluteFill style={{background: '#FF7A59'}}>
    <Caja x={72} y={270} w={940} style={{fontWeight: 820, fontSize: 134, lineHeight: 0.93, letterSpacing: -8, color: T}}>Si en 2027 pudieras dejar de hacer una sola cosa…</Caja>
    <Caja x={72} y={1230} w={860} style={{fontWeight: 620, fontSize: 60, lineHeight: 1.14, letterSpacing: -2, color: T}}>¿Cuál sería? Contestanos, aunque parezca una pavada.</Caja>
    <Grano o={0.1} />
  </AbsoluteFill>
);
const Algunas: React.FC = () => (
  <AbsoluteFill style={{background: '#FF7A59'}}>
    <Caja x={72} y={270} w={940} style={{fontWeight: 780, fontSize: 76, lineHeight: 1, letterSpacing: -3.6, color: T}}>Algunas que ya se pueden dejar de hacer a mano:</Caja>
    <div style={{position: 'absolute', left: 72, right: 72, top: 610}}>
      {['Pasar pedidos en limpio', 'Anotar turnos en el cuaderno', 'Avisar «mañana te esperamos»', 'Mandar la lista de precios', 'Sumar la caja del día'].map((t, i) => (
        <div key={t} style={{position: 'relative', fontWeight: 700, fontFamily: SANS, fontSize: 60, letterSpacing: -2.6, color: T, padding: '15px 0'}}>{t}
          <svg style={{position: 'absolute', left: -12, top: 20, overflow: 'visible'}} width={10} height={70}><path d={`M0 ${42 + (i % 2) * 6}C${200} ${28 + i * 3} ${400} ${54 - i * 4} ${[720, 890, 920, 800, 660][i]} ${32 + (i % 3) * 6}`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" /></svg>
        </div>
      ))}
    </div>
    <Caja x={72} y={1190} w={900} style={{fontWeight: 620, fontSize: 52, lineHeight: 1.18, letterSpacing: -1.7, color: T}}>Eso hacemos: páginas, tiendas y sistemas para que lo repetido se haga solo. Contanos la tuya.</Caja>
    <Marca color={T} uno size={52} style={{position: 'absolute', left: 72, top: 1462}} />
    <Caja x={620} y={1464} style={{fontWeight: 700, fontSize: 46, letterSpacing: -1.6, color: T}}>387 519-7273</Caja>
    <Grano o={0.1} />
  </AbsoluteFill>
);

/* ---------- Para subir a mano: tienen el lugar del sticker ---------- */
const Encuesta: React.FC = () => (
  <AbsoluteFill style={{background: '#121A3A', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 540, top: 250, width: 760, height: 760, borderRadius: '50%', background: '#F6E7B4', boxShadow: '0 0 160px rgba(246,231,180,.45)'}} />
    <div style={{position: 'absolute', left: 410, top: 180, width: 720, height: 720, borderRadius: '50%', background: '#121A3A'}} />
    <Caja x={72} y={290} w={720} style={{fontWeight: 800, fontSize: 122, lineHeight: 0.95, letterSpacing: -6.5, color: '#fff'}}>Son las 23:40. Te escribe un cliente.</Caja>
    <Caja x={72} y={870} w={860} style={{fontWeight: 600, fontSize: 56, letterSpacing: -1.8, color: '#F6E7B4'}}>¿Qué hacés?</Caja>
  </AbsoluteFill>
);
const Caja2: React.FC = () => (
  <AbsoluteFill style={{background: LIMA, overflow: 'hidden'}}>
    <Img src={recorte('caracol')} style={{position: 'absolute', left: -40, top: 1090, width: 820}} />
    <Caja x={72} y={270} w={940} style={{fontFamily: LIBRO, fontWeight: 700, fontSize: 142, lineHeight: 0.92, letterSpacing: -5, color: T}}>¿Qué te frena para tener tu página?</Caja>
    <Grano o={0.1} />
  </AbsoluteFill>
);

export const historias: Historias = {
  '2026-12-27/h3': Preguntas,
  '2026-12-28/h1': Persiana, '2026-12-28/h2': Kham, '2026-12-28/h3': Fantasma, '2026-12-28/h4': Encuesta,
  '2026-12-29/h1': Mate, '2026-12-29/h2': Detras, '2026-12-29/h3': Feriado1, '2026-12-29/h4': Feriado2, '2026-12-29/h5': Feriado3,
  '2026-12-30/h1': MismoPedido, '2026-12-30/h2': Interno, '2026-12-30/h3': Cuenta, '2026-12-30/h4': Tarde, '2026-12-30/h5': Caja2,
  '2026-12-31/h1': Ticket, '2026-12-31/h2': Palabra, '2026-12-31/h3': Brindis,
  '2027-01-01/h1': Primero, '2027-01-01/h2': UnaTarea, '2027-01-01/h3': Algunas,
};
