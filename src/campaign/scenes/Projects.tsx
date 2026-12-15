import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F, ease, tw} from '../theme';
import {Kinetic} from '../components/Kinetic';
import {Laptop, Phone} from '../components/Devices';
import {DotGrid, Grain, Lights} from '../components/Backdrop';

// ESCENA 5 · PRUEBA (17-21.5 s): proyectos reales del portfolio de iteraconsultora.com.ar.
export type ProjectShot = {name: string; tag: string; web: string; webH: number; mob: string; mobH: number};
export const PROJECTS: ProjectShot[] = [
  {name: 'Curnuta', tag: 'Tienda online', web: 'projects/curnuta-web.jpg', webH: 3973, mob: 'projects/curnuta-movil.jpg', mobH: 9978},
  {name: 'KHAM', tag: 'Tienda online', web: 'projects/kham-web.jpg', webH: 7348, mob: 'projects/kham-movil.jpg', mobH: 21224},
  {name: 'Ceyba', tag: 'Web institucional', web: 'projects/ceyba-web.jpg', webH: 9600, mob: 'projects/ceyba-movil.jpg', mobH: 23000},
  {name: 'Ceyba Interno', tag: 'Sistema de gestión', web: 'projects/ceyba-interno-web.jpg', webH: 1060, mob: 'projects/ceyba-interno-movil.jpg', mobH: 3134},
];
const WEB_W = 1280;
const MOB_W = {curnuta: 780, kham: 780, ceyba: 876, 'ceyba-interno': 780} as Record<string, number>;
const START = 22;
const EACH = 56;

const Shots: React.FC<{kind: 'web' | 'mob'; screenW: number; screenH: number; px: number}> = ({kind, screenW, screenH, px}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {PROJECTS.map((p, i) => {
        const s = START + i * EACH - 8;
        const reveal = i === 0 ? 1 : tw(f, s, s + 14, 0, 1, ease.inOut);
        const srcW = kind === 'web' ? WEB_W : MOB_W[p.mob.split('/')[1].replace('-movil.jpg', '')];
        const h = ((kind === 'web' ? p.webH : p.mobH) / srcW) * screenW;
        const maxTravel = Math.max(0, Math.min(h - screenH, px));
        const y = interpolate(f, [s + 6, s + EACH + 20], [0, maxTravel], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.soft});
        return (
          <AbsoluteFill key={i} style={{clipPath: `inset(${(1 - reveal) * 100}% 0 0 0)`, background: '#fff'}}>
            <Img src={staticFile(kind === 'web' ? p.web : p.mob)} style={{width: screenW, display: 'block', transform: `translateY(${-y}px)`}} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

export const Projects: React.FC = () => {
  const f = useCurrentFrame();
  const enter = tw(f, 0, 30, 0, 1, ease.out);
  const ry = interpolate(f, [0, 270], [-16, 10]);
  const sheet = tw(f, 238, 270, 0, 1, ease.inOut);
  const lw = 960;
  const sw = lw * 0.88;
  const pw = 270;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Lights base={`linear-gradient(170deg, ${C.lav} 0%, ${C.lav2} 70%, ${C.lav3} 100%)`} lights={[
        {x: 540, y: 1000, r: 700, color: 'rgba(142,107,255,0.25)'},
        {x: 100, y: 400, r: 500, color: 'rgba(255,255,255,0.8)'},
      ]} />
      <DotGrid offset={-f * 0.6 - 234} />

      <AbsoluteFill style={{perspective: 2200, perspectiveOrigin: '50% 50%'}}>
        <AbsoluteFill style={{transformStyle: 'preserve-3d',
          transform: `translateY(${(1 - enter) * 500}px) rotateX(${8 + (1 - enter) * 14}deg) rotateY(${ry}deg) scale(${interpolate(f, [0, 270], [0.98, 1.04])})`}}>
          <div style={{position: 'absolute', left: (1080 - lw) / 2, top: 640, transform: 'translateZ(-40px)'}}>
            <Laptop w={lw}>
              <Shots kind="web" screenW={sw} screenH={sw * 0.625} px={900} />
            </Laptop>
          </div>
          <div style={{position: 'absolute', left: 700, top: 905, transform: 'translateZ(140px) rotateY(-8deg)'}}>
            <Phone w={pw} screenBg="#fff">
              <Shots kind="mob" screenW={pw - pw * 0.07} screenH={pw * 2.05 - pw * 0.07} px={700} />
            </Phone>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* nombre del proyecto */}
      {PROJECTS.map((p, i) => {
        const s = START + i * EACH;
        return (
          <div key={p.name} style={{position: 'absolute', left: 90, top: 1340}}>
            <Kinetic start={s} exitAt={i < 3 ? s + EACH - 14 : undefined} stagger={2} dur={20} size={64} color={C.text} weight={800} lines={[p.name]} />
            <div style={{marginTop: 14, overflow: 'hidden'}}>
              <div style={{display: 'inline-block', padding: '8px 20px', borderRadius: 30, border: `2px solid ${C.violet}33`, color: C.violet,
                fontFamily: F.sans, fontWeight: 650, fontSize: 28, background: '#fff8',
                transform: `translateY(${(1 - tw(f, s + 4, s + 22)) * 110 + (i < 3 ? tw(f, s + EACH - 14, s + EACH - 2, 0, 1, ease.in) * -110 : 0)}%)`}}>
                {p.tag}
              </div>
            </div>
          </div>
        );
      })}

      <div style={{position: 'absolute', left: 90, top: 290}}>
        <Kinetic start={6} size={92} color={C.text} accent={C.violet} lines={['Lo hacemos para', '*negocios reales.*']} />
      </div>

      {/* salida: sube una lámina oscura */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 2100, background: C.ink, borderRadius: '90px 90px 0 0',
        transform: `translateY(${(1 - sheet) * 2000}px)`, boxShadow: '0 -40px 80px rgba(20,10,50,0.35)'}} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
