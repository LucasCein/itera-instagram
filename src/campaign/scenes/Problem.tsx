import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F, ease, hit, jitter, tw} from '../theme';
import {Glass} from '../components/Glass';
import {Kinetic} from '../components/Kinetic';
import {Grain, Lights, Vignette} from '../components/Backdrop';

// ESCENA 2 · PROBLEMA (3-8 s)
// Un mismo pedido viaja a mano por tres pantallas y en el camino cambia un número.
const W1 = {x: 60, y: 560, w: 700, h: 380, z: -40};
const W2 = {x: 300, y: 870, w: 720, h: 390, z: 40};
const W3 = {x: 80, y: 1185, w: 640, h: 330, z: 130};

const enter = (f: number, at: number) => {
  const p = tw(f, at, at + 30, 0, 1, ease.out);
  return {opacity: p, transform: `translateZ(${(1 - p) * -500}px) rotateX(${(1 - p) * 18}deg)`};
};

const typed = (text: string, f: number, at: number, every = 4) => text.slice(0, Math.max(0, Math.floor((f - at) / every) + 1) * (f >= at ? 1 : 0));

const Caret: React.FC<{f: number; color?: string}> = ({f, color = C.lilac}) => (
  <span style={{display: 'inline-block', width: 3, height: '1em', marginLeft: 3, verticalAlign: '-0.12em', background: color,
    opacity: Math.floor(f / 15) % 2 ? 0 : 1}} />
);

export const Problem: React.FC = () => {
  const f = useCurrentFrame();

  // cámara: paneo lento en 3D
  const ry = interpolate(f, [0, 300], [9, -7]);
  const rx = interpolate(f, [0, 300], [7, 3]);
  const dolly = interpolate(f, [0, 300], [0, 90]);

  // error
  const err = tw(f, 222, 232, 0, 1, ease.back);
  const errHit = hit(f, 222, 2, 26);
  const shake = errHit * 14;

  // salida tipo "glitch": la imagen se cierra en una línea de luz violeta
  const g = f >= 268 && f < 284 ? 1 : 0;
  const collapse = tw(f, 282, 298, 1, 0.004, ease.in);
  const lineIn = tw(f, 278, 290, 0, 1, ease.out);

  // trayectorias del pedido copiado
  const chipA = tw(f, 80, 112, 0, 1, ease.inOut);
  const chipB = tw(f, 160, 190, 0, 1, ease.inOut);
  const from1 = {x: W1.x + 290, y: W1.y + 205, z: W1.z};
  const to2 = {x: W2.x + 470, y: W2.y + 76 + 58 * 3 + 29, z: W2.z};
  const to3 = {x: W3.x + 470, y: W3.y + 76 + 150, z: W3.z};
  let chip: null | {x: number; y: number; z: number; s: number; o: number} = null;
  if (f >= 74 && f < 118) {
    const lift = Math.sin(chipA * Math.PI) * 120;
    chip = {x: from1.x + (to2.x - from1.x) * chipA, y: from1.y + (to2.y - from1.y) * chipA - lift, z: from1.z + (to2.z - from1.z) * chipA + lift,
      s: tw(f, 74, 82, 0.6, 1, ease.back) * (1 - tw(f, 110, 118, 0, 0.6)), o: tw(f, 74, 80) * (1 - tw(f, 110, 118))};
  } else if (f >= 154 && f < 196) {
    const lift = Math.sin(chipB * Math.PI) * 120;
    chip = {x: to2.x + (to3.x - to2.x) * chipB, y: to2.y + (to3.y - to2.y) * chipB - lift, z: to2.z + (to3.z - to2.z) * chipB + lift,
      s: tw(f, 154, 162, 0.6, 1, ease.back) * (1 - tw(f, 188, 196, 0, 0.6)), o: tw(f, 154, 160) * (1 - tw(f, 188, 196))};
  }

  const sel = tw(f, 58, 72, 0, 1, ease.soft);
  const bubble = tw(f, 30, 44, 0, 1, ease.back);
  const typingDots = f >= 14 && f < 32;

  const rows = [
    ['Almacén Güemes', 'Caja Pino', '8'],
    ['Kiosco Centro', 'Caja Cedro', '30'],
  ];
  const newCli = typed('Distribuidora Sur', f, 112, 1);
  const newQty = typed('12', f, 132, 5);
  const invQty = typed('21', f, 198, 5);

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.ink}}>
      <AbsoluteFill style={{transform: `scaleX(${collapse}) scaleY(${1 + (1 - collapse) * 0.02})`, filter: g ? 'hue-rotate(40deg) saturate(1.6)' : undefined,
        opacity: f >= 296 ? 0 : 1}}>
        <Lights base={C.ink} lights={[
          {x: 300, y: 700, r: 650, color: 'rgba(56,32,120,0.55)'},
          {x: 900, y: 1300, r: 560, color: 'rgba(102,58,218,0.25)'},
          {x: 540, y: 1100, r: 700, color: `rgba(255,77,94,${0.32 * err})`, drift: 10},
        ]} />
        {/* piso de grilla en perspectiva */}
        <div style={{position: 'absolute', left: -600, right: -600, top: 1000, height: 1400, perspective: 900, opacity: 0.35}}>
          <div style={{width: '100%', height: '100%', transform: 'rotateX(72deg)', transformOrigin: '50% 0%',
            backgroundImage: 'linear-gradient(rgba(201,184,255,0.25) 2px, transparent 2px), linear-gradient(90deg, rgba(201,184,255,0.25) 2px, transparent 2px)',
            backgroundSize: '120px 120px', backgroundPosition: `0px ${f * 2}px`,
            WebkitMaskImage: 'linear-gradient(180deg, #000, transparent 70%)'}} />
        </div>

        {/* escenario 3D */}
        <AbsoluteFill style={{perspective: 1900, perspectiveOrigin: '50% 45%'}}>
          <AbsoluteFill style={{transformStyle: 'preserve-3d',
            transform: `translateZ(${dolly}px) rotateX(${rx}deg) rotateY(${ry}deg) translate(${jitter(f, 'sx', shake)}px, ${jitter(f, 'sy', shake * 0.6)}px)`}}>

            {/* 1 · Chat */}
            <div style={{position: 'absolute', left: W1.x, top: W1.y, transformStyle: 'preserve-3d', transform: `translateZ(${W1.z}px)`}}>
              <div style={enter(f, 0)}>
                <Glass w={W1.w} h={W1.h} title="Mensajes" icon={<div style={{width: 34, height: 34, borderRadius: 17, background: 'linear-gradient(135deg,#7d6aa8,#3c2f63)'}} />}>
                  <div style={{padding: '30px 30px', display: 'flex', flexDirection: 'column', gap: 18}}>
                    <div style={{fontSize: 22, color: 'rgba(255,255,255,0.45)', fontWeight: 600}}>Distribuidora Sur · 09:41</div>
                    {typingDots && (
                      <div style={{alignSelf: 'flex-start', padding: '20px 26px', borderRadius: '8px 28px 28px 28px', background: 'rgba(255,255,255,0.09)', display: 'flex', gap: 10}}>
                        {[0, 1, 2].map((i) => <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.6)',
                          transform: `translateY(${Math.sin((f - i * 5) / 4) * 4}px)`}} />)}
                      </div>
                    )}
                    {f >= 30 && (
                      <div style={{alignSelf: 'flex-start', maxWidth: 600, padding: '22px 28px', borderRadius: '8px 30px 30px 30px',
                        background: 'rgba(255,255,255,0.10)', fontSize: 38, lineHeight: 1.3, fontWeight: 500,
                        transform: `scale(${bubble})`, transformOrigin: '0% 0%'}}>
                        Hola, ¿me mandás{' '}
                        <span style={{position: 'relative', whiteSpace: 'nowrap'}}>
                          <span style={{position: 'absolute', left: -4, right: `${(1 - sel) * 100}%`, top: -2, bottom: -2, borderRadius: 6, background: C.select}} />
                          <span style={{position: 'relative'}}>12 cajas de Roble</span>
                        </span>{' '}
                        para el jueves?
                      </div>
                    )}
                  </div>
                </Glass>
              </div>
            </div>

            {/* 2 · Planilla */}
            <div style={{position: 'absolute', left: W2.x, top: W2.y, transformStyle: 'preserve-3d', transform: `translateZ(${W2.z}px)`}}>
              <div style={enter(f, 52)}>
                <Glass w={W2.w} h={W2.h} title="pedidos_final_v3.xlsx">
                  <div style={{fontSize: 29, fontWeight: 500}}>
                    {[['Cliente', 'Producto', 'Cant.'], ...rows, [newCli, newCli.length > 14 ? 'Caja Roble' : '', newQty]].map((r, i) => (
                      <div key={i} style={{display: 'grid', gridTemplateColumns: '1.45fr 1fr 0.45fr', height: 58, alignItems: 'center',
                        borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0 26px',
                        color: i === 0 ? 'rgba(255,255,255,0.45)' : i === 3 ? C.white : 'rgba(255,255,255,0.72)',
                        fontWeight: i === 0 ? 650 : 500, background: i === 3 && f >= 108 ? 'rgba(142,107,255,0.14)' : undefined}}>
                        {r.map((c, j) => (
                          <div key={j} style={{whiteSpace: 'nowrap', overflow: 'hidden'}}>
                            {c}
                            {i === 3 && f >= 108 && f < 150 && ((j === 0 && newCli.length < 17) || (j === 2 && newCli.length >= 17)) ? <Caret f={f} /> : null}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </Glass>
              </div>
            </div>

            {/* 3 · Factura */}
            <div style={{position: 'absolute', left: W3.x, top: W3.y, transformStyle: 'preserve-3d', transform: `translateZ(${W3.z}px)`}}>
              <div style={enter(f, 132)}>
                <Glass w={W3.w} h={W3.h} title="Facturación">
                  <div style={{padding: '20px 32px', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 30}}>
                    {[['Cliente', 'Distribuidora Sur'], ['Producto', 'Caja Roble']].map(([k, v]) => (
                      <div key={k} style={{display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.8)'}}>
                        <span style={{color: 'rgba(255,255,255,0.45)'}}>{k}</span><span style={{fontWeight: 600}}>{v}</span>
                      </div>
                    ))}
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6}}>
                      <span style={{color: 'rgba(255,255,255,0.45)'}}>Cantidad</span>
                      <div style={{minWidth: 150, height: 74, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                        padding: '0 22px', fontSize: 44, fontWeight: 750, fontVariantNumeric: 'tabular-nums',
                        border: `2px solid ${err > 0 ? C.red : 'rgba(255,255,255,0.18)'}`,
                        background: err > 0 ? `rgba(255,77,94,${0.18 + errHit * 0.3})` : 'rgba(255,255,255,0.05)',
                        color: err > 0 ? '#FF8A95' : C.white,
                        transform: `translateX(${jitter(f, 'q', errHit * 10)}px)`}}>
                        {invQty}{f >= 192 && f < 222 ? <Caret f={f} /> : null}
                      </div>
                    </div>
                  </div>
                </Glass>
                {/* etiqueta de error */}
                <div style={{position: 'absolute', right: -30, top: 296, transform: `translateZ(60px) scale(${err})`, transformOrigin: '100% 50%',
                  padding: '14px 24px', borderRadius: 40, background: C.red, color: C.white, fontFamily: F.sans, fontWeight: 750,
                  fontSize: 30, boxShadow: '0 20px 50px rgba(255,77,94,0.5)', whiteSpace: 'nowrap'}}>
                  Pidió 12, no 21
                </div>
              </div>
            </div>

            {/* el pedido copiado viajando */}
            {chip && (
              <div style={{position: 'absolute', left: chip.x, top: chip.y, transform: `translateZ(${chip.z + 40}px) translate(-50%, -50%) scale(${chip.s})`,
                opacity: chip.o, padding: '16px 26px', borderRadius: 40, background: C.white, color: C.ink, fontFamily: F.sans,
                fontWeight: 700, fontSize: 30, whiteSpace: 'nowrap', boxShadow: '0 24px 60px rgba(0,0,0,0.5), 0 0 0 6px rgba(80,140,255,0.35)'}}>
                12 cajas de Roble
              </div>
            )}
          </AbsoluteFill>
        </AbsoluteFill>

        {/* textos */}
        <div style={{position: 'absolute', left: 90, top: 290}}>
          <Kinetic start={4} exitAt={46} size={92} lines={['Entra un pedido.']} />
        </div>
        <div style={{position: 'absolute', left: 90, top: 290}}>
          <Kinetic start={66} exitAt={130} size={92} lines={['Lo copiás', 'a la planilla.']} />
        </div>
        <div style={{position: 'absolute', left: 90, top: 290}}>
          <Kinetic start={152} exitAt={206} size={92} lines={['Después,', 'a la factura.']} />
        </div>
        <div style={{position: 'absolute', left: 90, top: 290}}>
          <Kinetic start={226} stagger={3} size={92} lines={['Y en algún paso,', '*se cuela un error.*']} accent="#FF8A95" />
        </div>
        <Vignette strength={0.6} />
      </AbsoluteFill>
      {/* línea de luz donde se cierra la imagen */}
      <div style={{position: 'absolute', left: 540 - 3, top: 0, width: 6, height: 1920, opacity: lineIn,
        background: C.lilac, boxShadow: `0 0 40px 10px ${C.glow}, 0 0 120px 30px rgba(102,58,218,0.6)`,
        transform: `scaleY(${lineIn})`}} />
      <Grain />
    </AbsoluteFill>
  );
};
