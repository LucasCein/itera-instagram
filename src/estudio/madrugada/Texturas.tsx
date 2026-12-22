import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import '../../brand';
import {tw, E} from '../lib';
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
loadFont({family: 'Caveat', url: staticFile('fonts/caveat.woff2'), weight: '400 700'});
loadFont({family: 'IBM Plex Mono', url: staticFile('fonts/plexmono-500.woff2'), weight: '500'});

// Texturas de «03:12 · Madrugada» (depósito real en Blender). Todas con datos de DEMOSTRACIÓN.
// Se renderizan a PNG (scripts/estudio/madrugada_tex.mjs) y Blender las aplica como pantalla o papel impreso.

const SANS = '"DM Sans", Arial, sans-serif';
const MONO = '"IBM Plex Mono", monospace';
const INK = '#1C1530';
const VIO = '#663ADA';
const OK = '#2E9E62';


const BARRAS: React.FC<{titulo: string; vals: number[]; etiquetas: string[]; alto?: number}> = ({titulo, vals, etiquetas, alto = 260}) => {
  const max = Math.max(...vals);
  return (
    <div style={{background: '#fff', borderRadius: 22, padding: '26px 30px', boxShadow: '0 6px 20px rgba(28,21,48,0.06)', marginTop: 30}}>
      <div style={{display: 'flex', justifyContent: 'space-between'}}>
        <div style={{fontWeight: 800, fontSize: 28}}>{titulo}</div>
        <div style={{fontFamily: MONO, fontSize: 20, opacity: 0.5}}>HOY</div>
      </div>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, height: alto, marginTop: 18}}>
        {vals.map((v, i) => (
          <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
            <div style={{width: '100%', height: (v / max) * (alto - 40), borderRadius: 10, background: i === vals.length - 1 ? VIO : '#D9CEF5'}} />
            <div style={{fontFamily: MONO, fontSize: 16, opacity: 0.55}}>{etiquetas[i]}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- pantalla de la notebook (1600×1000) ----------
// t = segundos de la historia (0 = 03:12:00). modo: qué vista muestra el sistema.
export const MadPantalla: React.FC<{t?: number; modo?: 'pedidos' | 'chat' | 'resumen'}> = ({t: t0, modo = 'pedidos'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = t0 ?? frame / fps;
  const notif = tw(t, 2.0, 2.5, 0, 1, E.back);
  const pasos = [
    ['Factura B 0004-2048 emitida', 3.6],
    ['Stock: Yerba 1 kg  340 → 328', 4.7],
    ['Cliente avisado por WhatsApp', 6.1],
    ['Rótulo de envío impreso', 7.7],
  ] as const;
  const hora = modo === 'resumen' ? '09:00' : '03:12';
  return (
    <AbsoluteFill style={{background: '#F6F3FB', fontFamily: SANS, color: INK, display: 'flex', flexDirection: 'row'}}>
      {/* barra lateral */}
      <div style={{width: 300, background: '#1E1636', color: '#fff', padding: '44px 34px', display: 'flex', flexDirection: 'column', gap: 18}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 30}}>
          <div style={{width: 46, height: 46, borderRadius: 12, background: '#C8F169', display: 'flex', alignItems: 'center', justifyContent: 'center', color: INK, fontWeight: 800, fontSize: 26}}>S</div>
          <div style={{fontWeight: 800, fontSize: 26, lineHeight: 1.1}}>Distribuidora<br />Sur</div>
        </div>
        {['Pedidos', 'Facturas', 'Stock', 'Clientes', 'Envíos', 'Reportes'].map((s, i) => (
          <div key={s} style={{padding: '14px 18px', borderRadius: 12, fontSize: 24, fontWeight: 600, background: (modo === 'chat' ? i === 3 : i === 0) ? 'rgba(255,255,255,0.12)' : 'transparent', opacity: 0.9}}>{s}</div>
        ))}
        <div style={{marginTop: 'auto', fontFamily: MONO, fontSize: 18, opacity: 0.5}}>DEMO · datos ficticios</div>
      </div>
      <div style={{flex: 1, padding: '44px 50px', position: 'relative'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{fontWeight: 800, fontSize: 44, letterSpacing: -1.5}}>{modo === 'chat' ? 'Marta · Almacén El Sol' : modo === 'resumen' ? 'Buen día. Esto pasó mientras dormías' : 'Pedidos de hoy'}</div>
          <div style={{fontFamily: MONO, fontSize: 26, opacity: 0.6}}>{hora}</div>
        </div>
        {modo === 'pedidos' && (
          <div style={{display: 'flex', gap: 30, marginTop: 34}}>
            <div style={{flex: 1.1, background: '#fff', borderRadius: 22, padding: 28, boxShadow: '0 6px 20px rgba(28,21,48,0.06)'}}>
              {[['#2048', 'Almacén El Sol', '$ 186.400', true], ['#2047', 'Kiosco Avenida', '$ 54.300', false], ['#2046', 'Super Las Lomas', '$ 412.900', false], ['#2045', 'Dietética Brote', '$ 98.700', false], ['#2044', 'Maxi Don Luis', '$ 233.100', false]].map(([n, c, p, nuevo], i) => (
                <div key={String(n)} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 10px', borderBottom: i < 4 ? '2px solid #F0ECF6' : 'none',
                  background: nuevo ? `rgba(102,58,218,${0.08 * notif})` : 'transparent', borderRadius: 12, opacity: nuevo ? Math.max(0.15, notif) : 1}}>
                  <div style={{fontFamily: MONO, fontSize: 24, width: 90, color: nuevo ? VIO : INK}}>{n}</div>
                  <div style={{flex: 1, fontSize: 26, fontWeight: 600}}>{c}</div>
                  <div style={{fontSize: 26, fontWeight: 800}}>{p}</div>
                </div>
              ))}
            </div>
            <div style={{flex: 1, background: '#fff', borderRadius: 22, padding: 30, boxShadow: '0 6px 20px rgba(28,21,48,0.06)'}}>
              <div style={{fontFamily: MONO, fontSize: 20, opacity: 0.55, letterSpacing: 2}}>PEDIDO #2048 · AUTOMÁTICO</div>
              <div style={{fontWeight: 800, fontSize: 34, marginTop: 8}}>12 cajas · Yerba 1 kg</div>
              <div style={{marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16}}>
                {pasos.map(([s, a], i) => {
                  const k = tw(t, a, a + 0.5, 0, 1, E.back);
                  return (
                    <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, opacity: 0.35 + 0.65 * Math.min(1, k)}}>
                      <div style={{width: 40, height: 40, borderRadius: 20, background: k > 0.02 ? OK : '#E7E1F0', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                        <svg width={22} height={22} viewBox="0 0 30 30"><path d="M5 15.5l6.5 6.5L25 8.5" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, k)} /></svg>
                      </div>
                      <div style={{fontSize: 25, fontWeight: 600}}>{s}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        {modo === 'pedidos' && <BARRAS titulo="Pedidos por hora · automáticos" vals={[3, 5, 2, 4, 6, 3, 2, 1, 2, 1, 1, 2, 3, 2, 4, 1]} etiquetas={['18', '19', '20', '21', '22', '23', '00', '', '01', '', '02', '', '03', '', '', '03:12']} alto={300} />}
        {modo === 'chat' && (
          <div style={{marginTop: 30, height: 760, borderRadius: 22, background: '#EFE9DF', padding: 34, display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'flex-end'}}>
            <div style={{alignSelf: 'flex-start', maxWidth: 640, background: '#fff', borderRadius: '24px 24px 24px 6px', padding: '18px 24px', fontSize: 26}}>Hola! Les hago el pedido de siempre, 12 cajas 🙏<div style={{fontFamily: MONO, fontSize: 16, opacity: 0.5, marginTop: 6}}>03:11</div></div>
            <div style={{alignSelf: 'flex-end', maxWidth: 700, background: '#DCF5C8', borderRadius: '24px 24px 6px 24px', padding: '18px 24px', fontSize: 26,
              transform: `scale(${tw(t, 6.1, 6.5, 0.6, 1, E.back)})`, opacity: tw(t, 6.05, 6.3), transformOrigin: 'right bottom'}}>
              ¡Hola Marta! Tu pedido #2048 está confirmado. Factura adjunta y sale hoy a la mañana.
              <div style={{fontFamily: MONO, fontSize: 16, opacity: 0.6, marginTop: 6, textAlign: 'right'}}>03:12 <span style={{color: '#3D8BFF'}}>✓✓</span></div>
            </div>
          </div>
        )}
        {modo === 'resumen' && (
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, marginTop: 34}}>
            {[['14', 'pedidos facturados'], ['168', 'cajas descontadas del stock'], ['14', 'clientes avisados'], ['14', 'envíos listos para salir']].map(([n, s]) => (
              <div key={s} style={{background: '#fff', borderRadius: 22, padding: '34px 36px', boxShadow: '0 6px 20px rgba(28,21,48,0.06)'}}>
                <div style={{fontWeight: 800, fontSize: 96, letterSpacing: -4, color: VIO, lineHeight: 1}}>{n}</div>
                <div style={{fontSize: 28, fontWeight: 600, marginTop: 10}}>{s}</div>
              </div>
            ))}
          </div>
        )}
        {modo === 'resumen' && <BARRAS titulo="Pedidos procesados solos esta noche" vals={[1, 2, 1, 3, 2, 1, 1, 2, 1]} etiquetas={['00', '01', '02', '03', '04', '05', '06', '07', '08']} alto={250} />}
        {modo === 'pedidos' && notif > 0 && (
          <div style={{position: 'absolute', right: 40, top: 110, width: 520, background: INK, color: '#fff', borderRadius: 22, padding: '22px 26px', display: 'flex', gap: 18, alignItems: 'center',
            transform: `translateY(${(1 - notif) * -40}px)`, opacity: Math.min(1, notif) * (1 - tw(t, 3.4, 3.8)), boxShadow: '0 16px 40px rgba(0,0,0,0.25)'}}>
            <div style={{width: 56, height: 56, borderRadius: 16, background: '#C8F169'}} />
            <div>
              <div style={{fontWeight: 800, fontSize: 28}}>Nuevo pedido #2048</div>
              <div style={{fontSize: 22, opacity: 0.7}}>Almacén El Sol · $ 186.400 · pagado</div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- factura impresa (A4, 1240×1754) ----------
export const MadFactura: React.FC = () => (
  <AbsoluteFill style={{background: '#FBFAF7', fontFamily: SANS, color: '#111', padding: 90}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
      <div>
        <div style={{fontWeight: 800, fontSize: 52, letterSpacing: -1}}>Distribuidora Sur</div>
        <div style={{fontSize: 24, opacity: 0.6, marginTop: 6}}>Av. del Trabajo 1450 · CUIT 30-00000000-0 (demo)</div>
      </div>
      <div style={{border: '4px solid #111', padding: '10px 26px', fontWeight: 800, fontSize: 80}}>B</div>
    </div>
    <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 50, fontSize: 28}}>
      <div><b>Factura N.º</b> 0004-00002048</div>
      <div><b>Fecha</b> 21/12/2026 03:12</div>
    </div>
    <div style={{marginTop: 20, fontSize: 28}}><b>Cliente</b> Almacén El Sol</div>
    <div style={{marginTop: 50, borderTop: '3px solid #111', borderBottom: '3px solid #111', padding: '16px 0', display: 'flex', fontWeight: 800, fontSize: 26}}>
      <div style={{flex: 3}}>Descripción</div><div style={{flex: 1, textAlign: 'right'}}>Cant.</div><div style={{flex: 1.4, textAlign: 'right'}}>Importe</div>
    </div>
    {[['Yerba mate 1 kg · caja x10', '12', '$ 156.000'], ['Flete zona norte', '1', '$ 18.400'], ['Bolsas kraft x100', '2', '$ 12.000']].map(([d, c, p]) => (
      <div key={d} style={{display: 'flex', fontSize: 27, padding: '18px 0', borderBottom: '1px solid #DDD'}}>
        <div style={{flex: 3}}>{d}</div><div style={{flex: 1, textAlign: 'right'}}>{c}</div><div style={{flex: 1.4, textAlign: 'right'}}>{p}</div>
      </div>
    ))}
    <div style={{marginTop: 40, display: 'flex', justifyContent: 'flex-end', fontSize: 44, fontWeight: 800}}>Total $ 186.400</div>
    <div style={{marginTop: 60, display: 'flex', gap: 40, alignItems: 'center'}}>
      <div style={{width: 220, height: 220, background: 'repeating-conic-gradient(#111 0 25%, #fff 0 50%) 0 0/36px 36px'}} />
      <div style={{fontFamily: MONO, fontSize: 22, opacity: 0.7, lineHeight: 1.6}}>CAE 7425 1931 0040 56<br />Vto. CAE 31/12/2026<br />Comprobante de demostración</div>
    </div>
  </AbsoluteFill>
);

// ---------- etiqueta electrónica de estante (e-ink, 600×300) ----------
export const MadEtiqueta: React.FC<{n?: number}> = ({n = 340}) => (
  <AbsoluteFill style={{background: '#E9E6DC', fontFamily: SANS, color: '#141414', padding: '26px 34px'}}>
    <div style={{fontSize: 30, fontWeight: 700}}>Yerba mate 1 kg · caja x10</div>
    <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 10}}>
      <div style={{fontWeight: 800, fontSize: 150, letterSpacing: -6, lineHeight: 1}}>{n}</div>
      <div style={{fontFamily: MONO, fontSize: 26, textAlign: 'right'}}>cajas<br />SKU 0712</div>
    </div>
  </AbsoluteFill>
);

// ---------- rótulo de envío (800×500) ----------
export const MadRotulo: React.FC = () => (
  <AbsoluteFill style={{background: '#FFFFFF', fontFamily: SANS, color: '#111', padding: '34px 40px'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 26}}><span>ENVÍO #2048</span><span>1 / 1</span></div>
    <div style={{fontWeight: 800, fontSize: 64, marginTop: 14, letterSpacing: -2}}>Almacén El Sol</div>
    <div style={{fontSize: 30, marginTop: 4}}>Belgrano 812 · Zona norte</div>
    <div style={{marginTop: 24, height: 130, background: 'repeating-linear-gradient(90deg, #111 0 4px, transparent 4px 8px, #111 8px 10px, transparent 10px 17px, #111 17px 23px, transparent 23px 26px)'}} />
    <div style={{fontFamily: MONO, fontSize: 22, marginTop: 10}}>DS 0004 2048 7731 · demo</div>
  </AbsoluteFill>
);

// ---------- esfera del reloj de pared (1000×1000) ----------
export const MadReloj: React.FC = () => (
  <AbsoluteFill style={{background: '#F3EFE6'}}>
    <svg width={1000} height={1000} viewBox="-500 -500 1000 1000">
      {Array.from({length: 60}, (_, i) => {
        const a = (i / 60) * Math.PI * 2;
        const big = i % 5 === 0;
        const r1 = big ? 400 : 425;
        return <line key={i} x1={Math.sin(a) * r1} y1={-Math.cos(a) * r1} x2={Math.sin(a) * 455} y2={-Math.cos(a) * 455} stroke="#1A1A1A" strokeWidth={big ? 16 : 5} />;
      })}
      {Array.from({length: 12}, (_, i) => {
        const a = ((i + 1) / 12) * Math.PI * 2;
        return <text key={i} x={Math.sin(a) * 330} y={-Math.cos(a) * 330 + 30} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={84} fill="#1A1A1A">{i + 1}</text>;
      })}
      <text x={0} y={170} textAnchor="middle" fontFamily={MONO} fontSize={30} fill="#666">SUR · QUARTZ</text>
    </svg>
  </AbsoluteFill>
);

// ---------- pizarra blanca con anotaciones a mano (1400×900) ----------
export const MadPizarra: React.FC = () => (
  <AbsoluteFill style={{background: '#F4F5F2', fontFamily: '"Caveat", cursive', color: '#1F3A8A', padding: '50px 70px'}}>
    <div style={{fontSize: 92, fontWeight: 700}}>Semana 51</div>
    <div style={{fontSize: 64, marginTop: 10, lineHeight: 1.25}}>
      — Reponer yerba 1 kg (lunes)<br />
      — Ruta norte: jueves 8 hs<br />
      <span style={{color: '#B3261E'}}>— ¡Cierre de mes el 30!</span><br />
      — Llamar a El Sol x lista nueva
    </div>
    <div style={{position: 'absolute', right: 80, top: 80, width: 300, height: 220, border: '6px solid #1F3A8A', borderRadius: 20, transform: 'rotate(4deg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, textAlign: 'center', lineHeight: 1}}>meta:<br />120 ped.</div>
  </AbsoluteFill>
);

// ---------- reloj LED de pared (800×300): hh:mm ----------
export const MadLed: React.FC<{hm?: string}> = ({hm = '03:12'}) => (
  <AbsoluteFill style={{background: '#050506', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 230, color: '#FF5A4E', letterSpacing: 6, textShadow: '0 0 18px rgba(255,90,78,0.8)'}}>{hm}</div>
  </AbsoluteFill>
);

// Secuencia de la pantalla para Blender: elige la vista según el momento de la historia (24 fps, 456 cuadros).
export const MadPantallaSeq: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 24;
  const modo = t < 6.0 ? 'pedidos' : t < 7.6 ? 'chat' : t < 13.4 ? 'pedidos' : 'resumen';
  return <MadPantalla t={t} modo={modo} />;
};
