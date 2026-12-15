import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F, ease, hit, tw} from '../theme';
import {Kinetic} from '../components/Kinetic';
import {Check, Phone} from '../components/Devices';
import {Odometer} from '../components/Odometer';
import {DotGrid, Grain, Lights} from '../components/Backdrop';

// ESCENA 4 · SOLUCIÓN (10.5-17 s), modo día.
// El mismo pedido, ahora sin manos: stock, factura y respuesta al cliente en cadena.
export const SolutionBackdrop: React.FC<{offset?: number}> = ({offset = 0}) => (
  <AbsoluteFill>
    <Lights base={`linear-gradient(170deg, ${C.lav} 0%, ${C.lav2} 60%, ${C.lav3} 100%)`} lights={[
      {x: 900, y: 500, r: 600, color: 'rgba(142,107,255,0.28)'},
      {x: 150, y: 1500, r: 700, color: 'rgba(102,58,218,0.18)'},
      {x: 540, y: 1000, r: 500, color: 'rgba(255,255,255,0.7)'},
    ]} />
    <DotGrid offset={offset} />
  </AbsoluteFill>
);

const PH = {x: 80, y: 600, w: 420};
const ST = {x: 560, y: 620, w: 420, h: 250};
const FA = {x: 560, y: 905, w: 420, h: 380};
const EN = {x: 560, y: 1305, w: 420, h: 150};

// cámara por cuadros clave: [cuadro, escala, x, y]
const CAM: [number, number, number, number][] = [
  [0, 1.0, 0, 30], [40, 1.06, 30, 20], [86, 1.06, 30, 20], [118, 1.1, -110, 90], [176, 1.1, -110, 90],
  [208, 1.1, -110, -60], [252, 1.1, -110, -60], [282, 1.06, 30, -10], [318, 1.06, 30, -10], [352, 0.94, 0, -10], [390, 0.94, 0, -10],
];
const cam = (f: number, i: 1 | 2 | 3) => {
  const xs = CAM.map((k) => k[0]);
  return interpolate(f, xs, CAM.map((k) => k[i]), {easing: ease.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
};

const Card: React.FC<{x: number; y: number; w: number; h: number; at: number; active: number; children: React.ReactNode; z?: number}> = ({
  x, y, w, h, at, active, children, z = 40,
}) => {
  const f = useCurrentFrame();
  const p = tw(f, at, at + 34, 0, 1, ease.out);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 34,
      transform: `translateZ(${z}px) translateY(${(1 - p) * 120}px) rotateX(${(1 - p) * -25}deg)`, opacity: p,
      background: 'linear-gradient(160deg, #FFFFFF, #FBF9FF)', fontFamily: F.sans, color: C.text, overflow: 'hidden',
      boxShadow: `0 40px 80px rgba(56,32,120,0.16), 0 8px 20px rgba(56,32,120,0.08), 0 0 0 ${2 + active * 3}px rgba(102,58,218,${0.08 + active * 0.5}), 0 0 ${active * 60}px rgba(102,58,218,${active * 0.35})`}}>
      {children}
    </div>
  );
};

const Icon: React.FC<{d: string; bg?: string}> = ({d, bg = C.lav2}) => (
  <div style={{width: 58, height: 58, borderRadius: 18, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <svg viewBox="0 0 24 24" width={30} height={30}><path d={d} fill="none" stroke={C.violet} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);
const BOX = 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5 12 12l9-4.5M12 12v9';
const DOC = 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6';
const TRUCK = 'M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-.01M17 19a2 2 0 1 0 0-.01';

// línea de datos con punto de luz que viaja
const Flow: React.FC<{d: string; at: number; dur?: number; len?: number}> = ({d, at, dur = 28}) => {
  const f = useCurrentFrame();
  const p = tw(f, at, at + dur, 0, 1, ease.inOut);
  const fade = 1 - tw(f, at + dur + 30, at + dur + 60);
  if (f < at) return null;
  return (
    <g opacity={fade}>
      <path d={d} fill="none" stroke="rgba(102,58,218,0.25)" strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round" />
      <path d={d} fill="none" stroke={C.violet} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <path d={d} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="0.04 1" strokeDashoffset={0.04 - p}
        style={{filter: 'drop-shadow(0 0 10px #8E6BFF) drop-shadow(0 0 20px #8E6BFF)'}} opacity={p < 1 ? 1 : 0} />
    </g>
  );
};

export const Solution: React.FC = () => {
  const f = useCurrentFrame();
  const s = cam(f, 1);
  const cx = cam(f, 2);
  const cy = cam(f, 3);
  const exit = tw(f, 366, 390, 0, 1, ease.in);
  const rise = tw(f, 0, 30, 0, 1, ease.out);

  const stockVal = interpolate(f, [112, 146], [148, 136], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.inOut});
  const reserved = tw(f, 140, 152, 0, 1, ease.back);
  const lines = [tw(f, 206, 222), tw(f, 214, 230), tw(f, 222, 238)];
  const stamp = tw(f, 232, 244, 0, 1, ease.back);
  const stampHit = hit(f, 232, 2, 20);
  const inBubble = tw(f, 30, 44, 0, 1, ease.back);
  const outBubble = tw(f, 292, 306, 0, 1, ease.back);
  const ticks = tw(f, 306, 322);
  const envio = f >= 330;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <SolutionBackdrop offset={-f * 0.6} />
      <AbsoluteFill style={{transform: `translateY(${-exit * 380}px) scale(${1 - exit * 0.12})`, opacity: 1 - exit}}>
        <AbsoluteFill style={{perspective: 2000}}>
          <AbsoluteFill style={{transformStyle: 'preserve-3d',
            transform: `translate(${cx}px, ${cy + (1 - rise) * 200}px) scale(${s}) rotateX(${4 + (1 - rise) * 10}deg) rotateY(${interpolate(f, [0, 390], [-5, 5])}deg)`}}>

            {/* celular */}
            <div style={{position: 'absolute', left: PH.x, top: PH.y, transform: 'rotateY(12deg) rotateZ(-1.5deg)', transformStyle: 'preserve-3d'}}>
              <Phone w={PH.w} screenBg="#F1ECFA">
                <div style={{fontFamily: F.sans, color: C.text, height: '100%', display: 'flex', flexDirection: 'column'}}>
                  <div style={{height: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 34px', fontSize: 18, fontWeight: 700}}>
                    <span>9:41</span><span style={{opacity: 0.7}}>●●● ▮</span>
                  </div>
                  <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '22px 22px 16px', background: '#fff', borderBottom: '1px solid #E6DEF8'}}>
                    <div style={{width: 52, height: 52, borderRadius: 26, background: 'linear-gradient(135deg,#9F86E8,#5C3BC4)', color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 22}}>DS</div>
                    <div>
                      <div style={{fontWeight: 750, fontSize: 23}}>Distribuidora Sur</div>
                      <div style={{fontSize: 17, color: C.muted}}>en línea</div>
                    </div>
                  </div>
                  <div style={{flex: 1, padding: '28px 18px', display: 'flex', flexDirection: 'column', gap: 18}}>
                    <div style={{alignSelf: 'center', fontSize: 15, color: C.muted, background: '#fff', borderRadius: 10, padding: '5px 12px'}}>HOY</div>
                    <div style={{alignSelf: 'flex-start', maxWidth: 300, background: '#fff', borderRadius: '6px 22px 22px 22px', padding: '16px 18px',
                      fontSize: 22, lineHeight: 1.32, transform: `scale(${inBubble})`, transformOrigin: '0 0', boxShadow: '0 4px 12px rgba(56,32,120,0.07)'}}>
                      Hola, ¿me mandás <b>12 cajas de Roble</b> para el jueves?
                      <div style={{fontSize: 14, color: C.muted, textAlign: 'right', marginTop: 4}}>09:41</div>
                    </div>
                    <div style={{alignSelf: 'flex-end', maxWidth: 310, background: C.violet, color: '#fff', borderRadius: '22px 6px 22px 22px', padding: '16px 18px',
                      fontSize: 22, lineHeight: 1.32, transform: `scale(${outBubble})`, transformOrigin: '100% 0', boxShadow: '0 10px 24px rgba(102,58,218,0.35)'}}>
                      ¡Listo! Pedido <b>#1043</b> confirmado. Llega el jueves.
                      <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4, fontSize: 14, opacity: 0.85, marginTop: 4}}>
                        09:41
                        <span style={{display: 'inline-flex', marginLeft: 4}}><Check size={18} color="#fff" draw={ticks} stroke={3} /><span style={{marginLeft: -10}}><Check size={18} color="#fff" draw={tw(f, 312, 326)} stroke={3} /></span></span>
                      </div>
                    </div>
                    {f >= 296 && (
                      <div style={{alignSelf: 'flex-end', fontSize: 14, fontWeight: 650, color: C.violet, opacity: tw(f, 300, 312),
                        background: '#fff', padding: '6px 12px', borderRadius: 20}}>⚡ Respuesta automática</div>
                    )}
                  </div>
                  <div style={{margin: '0 14px 26px', height: 56, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 22px',
                    fontSize: 18, color: '#A79DBB'}}>Mensaje</div>
                </div>
              </Phone>
            </div>

            {/* stock */}
            <Card {...ST} at={58} active={tw(f, 100, 112) * (1 - tw(f, 170, 190))}>
              <div style={{padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 14}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                  <Icon d={BOX} />
                  <div>
                    <div style={{fontSize: 20, color: C.muted, fontWeight: 600}}>Stock</div>
                    <div style={{fontSize: 26, fontWeight: 750}}>Caja Roble</div>
                  </div>
                </div>
                <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
                  <Odometer value={stockVal} style={{fontSize: 72, fontWeight: 800, letterSpacing: '-0.04em'}} />
                  <div style={{marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 30,
                    background: 'rgba(34,196,131,0.12)', color: '#138A5B', fontWeight: 700, fontSize: 21, transform: `scale(${reserved})`, transformOrigin: '100% 50%'}}>
                    <Check size={22} draw={reserved} color="#138A5B" /> 12 reservadas
                  </div>
                </div>
                <div style={{height: 10, borderRadius: 5, background: C.lav2, overflow: 'hidden'}}>
                  <div style={{height: '100%', width: `${(stockVal / 200) * 100}%`, background: `linear-gradient(90deg, ${C.violet}, ${C.glow})`, borderRadius: 5}} />
                </div>
              </div>
            </Card>

            {/* factura */}
            <Card {...FA} at={150} active={tw(f, 196, 206) * (1 - tw(f, 262, 282))}>
              <div style={{padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 16, position: 'relative', height: '100%', boxSizing: 'border-box'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                  <Icon d={DOC} />
                  <div>
                    <div style={{fontSize: 20, color: C.muted, fontWeight: 600}}>Factura</div>
                    <div style={{fontSize: 26, fontWeight: 750}}>N° 0004-1043</div>
                  </div>
                </div>
                {[['Cliente', 'Distribuidora Sur'], ['Detalle', '12 × Caja Roble'], ['Total', '$ 186.000']].map(([k, v], i) => (
                  <div key={k} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 23, height: 34}}>
                    <span style={{color: C.muted}}>{k}</span>
                    <span style={{position: 'relative', fontWeight: i === 2 ? 800 : 650, fontSize: i === 2 ? 27 : 23}}>
                      <span style={{opacity: lines[i]}}>{v}</span>
                      <span style={{position: 'absolute', right: 0, top: 8, height: 18, borderRadius: 9, background: C.lav2,
                        width: `${(1 - lines[i]) * 100}%`, opacity: f < 150 ? 0 : 1}} />
                    </span>
                  </div>
                ))}
                <div style={{position: 'absolute', right: 30, bottom: 24, padding: '8px 18px', borderRadius: 12, border: `4px solid ${C.green}`,
                  color: '#138A5B', fontWeight: 850, fontSize: 26, letterSpacing: '0.06em', opacity: stamp,
                  transform: `rotate(-9deg) scale(${2 - stamp})`, boxShadow: `0 0 ${stampHit * 40}px rgba(34,196,131,${stampHit})`}}>EMITIDA</div>
              </div>
            </Card>

            {/* envío */}
            {envio && (
              <Card {...EN} at={330} active={0}>
                <div style={{padding: '0 30px', height: '100%', display: 'flex', alignItems: 'center', gap: 16}}>
                  <Icon d={TRUCK} />
                  <div style={{flex: 1}}>
                    <div style={{fontSize: 20, color: C.muted, fontWeight: 600}}>Envío programado</div>
                    <div style={{fontSize: 26, fontWeight: 750}}>Jueves · Ruta Sur</div>
                  </div>
                  <Check size={36} draw={tw(f, 350, 366)} />
                </div>
              </Card>
            )}

            {/* conexiones */}
            <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', transform: 'translateZ(60px)'}}>
              <Flow d="M 410 880 C 520 880, 500 745, 560 745" at={62} dur={34} />
              <Flow d="M 770 870 C 770 885, 770 890, 770 905" at={170} dur={20} />
              <Flow d="M 560 1180 C 470 1180, 520 1080, 440 1075" at={262} dur={30} />
            </svg>
          </AbsoluteFill>
        </AbsoluteFill>

        {/* textos */}
        <div style={{position: 'absolute', left: 90, top: 290}}>
          <Kinetic start={14} exitAt={76} size={92} color={C.text} accent={C.violet} lines={['Entra el pedido.']} />
        </div>
        <div style={{position: 'absolute', left: 90, top: 290}}>
          <Kinetic start={96} exitAt={160} size={92} color={C.text} accent={C.violet} lines={['Se reserva', 'el stock.']} />
        </div>
        <div style={{position: 'absolute', left: 90, top: 290}}>
          <Kinetic start={182} exitAt={248} size={92} color={C.text} accent={C.violet} lines={['Se emite', 'la factura.']} />
        </div>
        <div style={{position: 'absolute', left: 90, top: 290}}>
          <Kinetic start={268} exitAt={314} size={92} color={C.text} accent={C.violet} lines={['Y tu cliente', '*ya tiene respuesta.*']} />
        </div>
        <div style={{position: 'absolute', left: 90, top: 290}}>
          <Kinetic start={340} size={104} color={C.text} accent={C.violet} lines={['Sin que nadie', '*copie nada.*']} />
        </div>
      </AbsoluteFill>
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
