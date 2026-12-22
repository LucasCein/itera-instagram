// Prueba de integración: los 3 recursos del pedido "prueba-nano-banana" (estudio-ia) animados en capas.
// 6 s a 60 fps. Sirve de ejemplo para las producciones diarias.
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Plano, Revelar, Recorte, HazDeLuz} from './Capas';
import {LogoMark} from '../campaign/components/Logo';
import {C, F} from '../campaign/theme';

export const PRUEBA_IA_DURACION = 360;
const R = 'ia/prueba-nano-banana';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Aviso: React.FC<{texto: string; sub: string; entra: number; y: number}> = ({texto, sub, entra, y}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - entra, fps, config: {damping: 16, stiffness: 140}});
  return (
    <div style={{position: 'absolute', left: 540, top: y, transform: `translate(-50%, ${(1 - s) * 40}px) scale(${0.9 + s * 0.1})`, opacity: s,
      width: 720, padding: '26px 30px', borderRadius: 34, background: 'rgba(255,255,255,0.82)', backdropFilter: 'blur(18px)',
      boxShadow: '0 30px 60px rgba(30,15,70,0.25)', display: 'flex', gap: 22, alignItems: 'center', fontFamily: F.sans, zIndex: 5}}>
      <div style={{width: 74, height: 74, borderRadius: 22, background: C.violet, display: 'grid', placeItems: 'center'}}>
        <LogoMark size={44} light />
      </div>
      <div>
        <div style={{fontSize: 34, fontWeight: 700, color: C.ink}}>{texto}</div>
        <div style={{fontSize: 28, color: '#5b5373'}}>{sub}</div>
      </div>
    </div>
  );
};

export const PruebaEstudioIA: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cierre = 250;
  const titulo = spring({frame: f - cierre - 20, fps, config: {damping: 18}});
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {/* 1. La persiana se abre: el local aparece por una rendija, con cámara que avanza */}
      <Revelar tipo="rendija" desde={0} dur={50}>
        <Plano src={`${R}/fondo-local.jpg`} camara={{z0: 1.25, z1: 1.05, dy: -60, dur: 300}} />
        <HazDeLuz desde={20} dur={120} />
        {/* viñeta para separar planos */}
        <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 40%, transparent 50%, rgba(11,8,23,0.55))'}} />
      </Revelar>
      {/* 2. Producto recortado: el celular sube con giro 3D y la bolsa cae con rebote */}
      <Recorte src={`${R}/celular.png`} x={560} y={900} ancho={640} entra={45} giro={26} brillo={95} z={2} />
      <Recorte src={`${R}/bolsa.png`} x={800} y={1250} ancho={380} entra={110} desde="arriba" giro={12} brillo={150} z={3} />
      <Aviso texto="Nuevo pedido · $48.900" sub="Pagado con tarjeta · 23:14" entra={140} y={360} />
      {/* 3. Iris a lavanda con el logo real de Ítera (nunca dibujado por la IA) */}
      <Revelar tipo="iris" desde={cierre} dur={40} cx={78} cy={66} z={10}>
        <AbsoluteFill style={{background: C.lav, alignItems: 'center', justifyContent: 'center', gap: 40}}>
          <div style={{transform: `scale(${interpolate(f, [cierre, cierre + 60], [0.6, 1], {...clamp, easing: Easing.out(Easing.cubic)})})`}}>
            <LogoMark size={220} draw={interpolate(f, [cierre + 10, cierre + 60], [0, 1], clamp)} />
          </div>
          <div style={{fontFamily: F.sans, fontSize: 76, fontWeight: 700, color: C.ink, textAlign: 'center', lineHeight: 1.05,
            opacity: titulo, transform: `translateY(${(1 - titulo) * 30}px)`}}>
            Tu local cierra.<br /><span style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 400, color: C.violet}}>Tu tienda, no.</span>
          </div>
        </AbsoluteFill>
      </Revelar>
    </AbsoluteFill>
  );
};
