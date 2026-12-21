import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, random} from 'remotion';
import {ease as E, k, tw, wobble, jiggle} from '../personajes/anim';
import {Grain} from '../campaign/components/Backdrop';
import {Grid, K, Letters, MONO, SANS, SERIF, fit, measure, scramble} from './kit';

// «Tu negocio evolucionó. ¿Tu tecnología también?» — Reel tipográfico editorial (suizo), 1080x1920, 60 fps, 23,5 s.
// Ocho composiciones encadenadas: cada transición la provoca un elemento de la escena anterior
// (un bloque que empuja, una línea que corta, un reloj que se rebobina, una caja que se agranda...).
export const EVO_FPS = 60;
export const EVO_DURATION = Math.round(23.5 * EVO_FPS);

const X0 = 90; // margen izquierdo de la retícula
const W = 870; // ancho útil (90 → 960)
const CX = 525;

// Logo: las dos piezas del isotipo (viewBox 48).
const LOGO_A = 'M5 31V19l13-13h14L19 19v10';
const LOGO_B = 'M43 17v12L30 42H16l13-13V19';

const Abs: React.FC<{x?: number; y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = X0, y, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, ...style}}>{children}</div>
);

// Cabecera editorial fija (marca + número de composición).
const Header: React.FC<{t: number; color: string; idx: number}> = ({color, idx}) => (
  <div style={{position: 'absolute', left: X0, right: 1080 - 960, top: 262, display: 'flex', justifyContent: 'space-between',
    fontFamily: MONO, fontWeight: 700, fontSize: 22, letterSpacing: '0.12em', color}}>
    <span>ÍTERA / CONSULTORA</span>
    <span>{String(idx).padStart(2, '0')} — 08</span>
  </div>
);

export const Evoluciono: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // ---------------------------------------------------------------- 1. Tu negocio evolucionó (violeta)
  const push12 = k(t, [[1.95, 1920], [2.45, 0, E.io]]); // bloque de papel que sube y empuja todo
  const c1y = push12 - 1920;
  const evoS = fit('evolucionó.', W, SERIF, 400, -0.01, true);
  const evoScale = k(t, [[0.55, 0.06], [1.05, 1.0, E.out]]) * (1 + wobble(t, 1.05, 0.03, 2.5, 6));
  const lift = k(t, [[0.55, 0], [1.05, 1, E.out]]);
  const negS = fit('negocio', W, SANS, 900, -0.055);
  const negW = k(t, [[1.25, 900], [1.45, 250, E.io], [1.7, 900, E.back]]);

  // ---------------------------------------------------------------- 2. ¿Tu tecnología también?
  const c2y = push12; // el contenido viaja pegado al bloque
  const c2out = k(t, [[4.4, 0], [4.75, -1150, E.in]]);
  const typed = Math.floor(tw(t, 2.55, 3.2, 0, 1, E.lin) * 10.999);
  const tamS = fit('también?', W, SANS, 900, -0.055);

  // ---------------------------------------------------------------- 3. Antes / Ahora
  const ruleDraw = tw(t, 4.35, 4.62, 0, 1, E.io);
  const ruleY = k(t, [[4.5, 960], [6.1, 960], [6.35, 890, E.out], [7.5, 890], [7.75, 820, E.out], [8.65, 820], [9.05, -20, E.io]]);
  const violetDown = tw(t, 4.5, 4.85, 0, 1, E.out);
  const topWords = ['Manual', 'Desorden', 'Planillas'];
  const botWords = ['Automático', 'Control', 'Sistemas'];
  const pairAt = [4.75, 6.1, 7.5];
  const pair = t < 6.1 ? 0 : t < 7.5 ? 1 : 2;
  const scr = pair === 0 ? topWords[0] : scramble(topWords[pair - 1], topWords[pair], tw(t, pairAt[pair], pairAt[pair] + 0.45, 0, 1, E.lin), `s${pair}`, frame);

  // ---------------------------------------------------------------- 4. Tiempo perdido → recuperado
  const tiempoS = fit('TIEMPO', W, SANS, 900, -0.05);
  const circDraw = tw(t, 9.2, 9.85, 0, 1, E.io);
  const strike = tw(t, 9.95, 10.22, 0, 1, E.out);
  const rewind = tw(t, 10.35, 10.85, 0, 1, E.io); // 0..1: la aguja vuelve atrás y revela "recuperado"
  const hand = t < 10.35 ? circDraw * 360 : 360 * (1 - rewind);
  const bands = [0, 1, 2, 3].map((i) => k(t, [[11.42 + i * 0.07, 1080], [11.85 + i * 0.07, 0, E.io]]));
  const c4out = (i: number) => k(t, [[11.42 + i * 0.07, 0], [11.85 + i * 0.07, -1150, E.in]]);
  // círculo → caja
  const morph = tw(t, 11.45, 12.0, 0, 1, E.io);

  // ---------------------------------------------------------------- 5. Adaptarte / se adapta a vos
  const release = tw(t, 13.3, 13.85, 0, 1, E.back);
  const press = t < 13.3 ? tw(t, 12.3, 12.6) * (Math.sin(t * 9) * 6 + jiggle(t, 3, 2, 40)) : 0;
  const boxW = (t < 13.3 ? 400 : 400 + (860 - 400) * release) - press;
  const boxH = (t < 13.3 ? 230 : 230 + 80 * release);
  const box0 = {w: 660, h: 660, cy: 1010};
  const bw = t < 12 ? box0.w + (400 - box0.w) * morph : boxW;
  const bh = t < 12 ? box0.h + (230 - box0.h) * morph : boxH;
  const bcy = t < 12 ? box0.cy + (1040 - box0.cy) * morph : 1040;
  const brad = t < 12 ? (box0.w / 2) * (1 - morph) : 0;
  const tnS = 120;
  const tnW = measure('TU NEGOCIO', tnS, SANS, 900) - 0.05 * tnS * 10;
  const squash = t < 13.3 ? (400 - 50) / tnW : ((400 - 50) / tnW) + (((860 - 80) / tnW) - (400 - 50) / tnW) * release;
  const wordSize = 100;
  const unW = measure('Un ', wordSize, SANS, 800) - 0.04 * wordSize * 3;
  const sistMove = tw(t, 13.45, 14.0, 0, 1, E.io);
  // 5 → 6: la caja se vuelve un bloque violeta que llena la pantalla
  const fillBox = tw(t, 15.0, 15.35, 0, 1, E.in);
  const blockTop6 = k(t, [[15.35, 0], [15.75, 640, E.out]]);

  // ---------------------------------------------------------------- 6. Servicios en bloques de color
  const b2x = k(t, [[16.15, 1080], [16.45, 0, E.io]]);
  const b3y = k(t, [[16.85, 1920], [17.15, 640, E.io]]);
  const b4s = tw(t, 17.55, 17.85, 0, 1, E.io);
  const collapse = tw(t, 18.3, 18.55, 0, 1, E.in);

  // ---------------------------------------------------------------- 7-8. Isotipo y cierre
  const pin = tw(t, 18.36, 18.78, 0, 1, E.io);
  const settle = tw(t, 19.05, 19.6, 0, 1, E.io);
  const logoSize = 900 + (250 - 900) * settle;
  const logoCy = 960 + (500 - 960) * settle;
  const impact = wobble(t, 18.78, 0.04, 3, 7);

  // colores del encabezado según el fondo dominante
  const headOnViolet = (t < 2.2) || (t > 9.0 && t < 11.6) || (t > 15.3 && t < 15.6);
  const headColor = headOnViolet ? 'rgba(255,255,255,0.85)' : K.ink;
  const idx = t < 2.2 ? 1 : t < 4.6 ? 2 : t < 9.0 ? 3 : t < 11.7 ? 4 : t < 15.2 ? 5 : t < 18.4 ? 6 : t < 19.4 ? 7 : 8;

  return (
    <AbsoluteFill style={{background: K.paper, overflow: 'hidden'}}>
      {/* ============ 1 ============ */}
      {t < 2.5 && (
        <AbsoluteFill style={{background: K.violet, transform: `translateY(${c1y}px)`}}>
          <Grid color="rgba(255,255,255,0.12)" />
          <div style={{position: 'absolute', left: X0, top: 400 - 70 * lift}}>
            <Letters text="Tu" t={t} at={0.0} size={negS} color={K.white} stagger={0.05} dur={0.4} ls={-0.055} />
            <div style={{height: negS * 0.06}} />
            <Letters text="negocio" t={t} at={0.08} size={negS} color={K.white} stagger={0.035} dur={0.42} ls={-0.055}
              style={{fontWeight: negW, fontVariationSettings: `"wght" ${negW}`}} />
          </div>
          <div style={{position: 'absolute', left: X0, top: 400 - 70 * lift + negS * 2.12, transformOrigin: `${W}px 50%`,
            transform: `scale(${evoScale})`, opacity: t < 0.55 ? 0 : 1}}>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: evoS, color: K.lilac, lineHeight: 1, whiteSpace: 'nowrap', letterSpacing: '-0.01em'}}>
              evolucionó.
            </div>
          </div>
          {/* línea que subraya y marca el ritmo */}
          <div style={{position: 'absolute', left: X0, top: 1180, height: 6, width: W * tw(t, 1.05, 1.5, 0, 1, E.out), background: K.white}} />
          <Abs y={1210}>
            <Letters text="Y LA FORMA DE TRABAJAR TAMBIÉN." t={t} at={1.2} size={28} family={MONO} weight={700} color={K.white} ls={0.08} stagger={0.012} dur={0.3} />
          </Abs>
        </AbsoluteFill>
      )}

      {/* ============ 2 ============ */}
      {t > 1.9 && t < 4.8 && (
        <AbsoluteFill style={{transform: `translateY(${c2y + c2out}px)`}}>
          <AbsoluteFill style={{background: K.paper}} />
          <Grid color="rgba(20,17,28,0.07)" />
          <Abs y={330}>
            <Letters text="¿Tu" t={t} at={2.05} size={200} stagger={0.05} dur={0.45} />
          </Abs>
          <Abs y={585}>
            <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 116, color: K.gray, letterSpacing: '-0.02em', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center'}}>
              {'tecnología'.slice(0, typed)}
              <span style={{display: 'inline-block', width: 62, height: 104, marginLeft: 6, background: K.gray,
                opacity: t < 2.5 || Math.floor(t * 2.2) % 2 === 0 ? 1 : 0}} />
            </div>
          </Abs>
          <Abs y={730}>
            <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 24, color: K.gray, opacity: tw(t, 3.15, 3.35), letterSpacing: '0.04em'}}>
              // última actualización: hace años
            </div>
          </Abs>
          {/* "también?" llega en tren: cada letra empuja a la anterior y el interletrado se cierra */}
          <Abs y={880}>
            <Letters text="también?" t={t} at={3.3} size={tamS} color={K.violet} stagger={0.045} dur={0.5} from="right" e={E.snap} mask={false}
              ls={-0.055} letterStyle={(i) => ({transform: undefined, opacity: tw(t, 3.3 + i * 0.045, 3.36 + i * 0.045), marginLeft: tw(t, 3.3 + i * 0.045, 3.9 + i * 0.045, 260, 0, E.snap)})} />
          </Abs>
          <div style={{position: 'absolute', left: X0, top: 880 + tamS * 1.06, height: 6, background: K.ink, width: W * tw(t, 3.9, 4.25, 0, 1, E.out)}} />
        </AbsoluteFill>
      )}

      {/* ============ 3 ============ */}
      {t > 4.3 && t < 9.2 && (
        <>
          {/* mitad violeta: crece desde la línea */}
          <div style={{position: 'absolute', left: 0, right: 0, top: Math.max(-20, ruleY), height: (1960 - ruleY) * (t < 4.9 ? violetDown : 1), background: K.violet}} />
          <Grid color="rgba(20,17,28,0.07)" />
          <div style={{position: 'absolute', left: 0, top: ruleY - 4, height: 8, width: 1080 * ruleDraw, background: K.ink}} />
          {t > 4.7 && (
            <>
              {/* ANTES */}
              <div style={{position: 'absolute', left: X0, top: Math.min(300, ruleY - 200), fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', color: K.ink,
                opacity: tw(t, 4.7, 4.9)}}>ANTES</div>
              <div style={{position: 'absolute', left: X0, top: (300 + ruleY) / 2 - 40 + (ruleY - 960) * 0.4, fontFamily: MONO, fontWeight: 500, fontSize: 110,
                color: K.gray, whiteSpace: 'nowrap', display: 'flex'}}>
                {[...scr].map((ch, i) => {
                  const drop = tw(t, 4.75 + i * 0.05, 5.15 + i * 0.05, 0, 1, E.back);
                  const messy = pair >= 1 ? 1 : 0.35;
                  return (
                    <span key={i} style={{display: 'inline-block', opacity: drop, transform: `translateY(${(1 - drop) * -120 + (random(`y${i}${pair}`) - 0.5) * 34 * messy}px) rotate(${(random(`r${i}${pair}`) - 0.5) * 22 * messy}deg)`}}>{ch}</span>
                  );
                })}
              </div>
              {/* AHORA */}
              <div style={{position: 'absolute', left: X0, top: ruleY + 50, fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', color: K.white,
                opacity: tw(t, 4.95, 5.15)}}>AHORA</div>
              {botWords.map((w, i) => {
                const a = pairAt[i] + 0.12;
                const nxt = pairAt[i + 1] ?? 8.75;
                const s = fit(w, W, SANS, 900, -0.055, false, 190);
                const y0 = ruleY + (1480 - ruleY) / 2 - s * 0.55;
                if (t < a - 0.05 || t > nxt + 0.6) return null;
                return (
                  <Abs key={w} y={y0}>
                    <Letters text={w} t={t} at={a} size={s} color={K.white} stagger={0.025} dur={0.45} outAt={nxt + 0.02} ls={-0.055} />
                  </Abs>
                );
              })}
              <div style={{position: 'absolute', right: 120, top: Math.min(300, ruleY - 200), fontFamily: MONO, fontWeight: 700, fontSize: 24, color: K.ink, letterSpacing: '0.1em'}}>
                {`0${pair + 1} / 03`}
              </div>
            </>
          )}
        </>
      )}

      {/* ============ 4 ============ */}
      {t > 8.9 && t < 12.2 && (
        <>
          <AbsoluteFill style={{background: K.violet, opacity: t < 9.05 ? 0 : 1}} />
          <Grid color="rgba(255,255,255,0.12)" />
          <div style={{position: 'absolute', left: X0, top: 330, transform: `translateX(${c4out(0)}px)`}}>
            <Letters text="TIEMPO" t={t} at={9.0} size={tiempoS} color={K.white} stagger={0.04} dur={0.45} from="left" e={E.snap} mask={false}
              letterStyle={(i) => ({transform: undefined, opacity: tw(t, 9.0 + i * 0.04, 9.06 + i * 0.04), marginRight: tw(t, 9.0 + i * 0.04, 9.5 + i * 0.04, 120, 0, E.snap)})} />
          </div>
          {/* reloj geométrico */}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <g transform={`translate(${c4out(2)} 0)`}>
              {Array.from({length: 12}, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                const on = tw(t, 9.25 + i * 0.04, 9.4 + i * 0.04);
                return <line key={i} x1={CX + Math.sin(a) * 300} y1={1010 - Math.cos(a) * 300} x2={CX + Math.sin(a) * (i % 3 === 0 ? 268 : 284)} y2={1010 - Math.cos(a) * (i % 3 === 0 ? 268 : 284)}
                  stroke={K.white} strokeWidth={i % 3 === 0 ? 6 : 3} opacity={on} />;
              })}
            </g>
          </svg>
          {/* el círculo se dibuja y después se vuelve la caja de la escena 5 */}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <rect x={CX - bw / 2} y={bcy - bh / 2} width={bw} height={bh} rx={brad} fill="none" stroke={morph > 0.5 ? K.ink : K.white} strokeWidth={6}
              pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - circDraw}
              />
            {t < 11.5 && t > 9.2 && (
              <g transform={`rotate(${hand} ${CX} 1010)`} opacity={tw(t, 9.2, 9.35)}>
                <line x1={CX} y1={1010} x2={CX} y2={1010 - 250} stroke={K.white} strokeWidth={8} strokeLinecap="round" />
                <circle cx={CX} cy={1010} r={14} fill={K.white} />
              </g>
            )}
          </svg>
          <div style={{position: 'absolute', left: 0, width: 1050, top: 920, height: 180, display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `translateX(${c4out(1)}px)`,
            WebkitMaskImage: t > 10.35 ? `conic-gradient(from 0deg at 50% 50%, #000 ${360 * (1 - rewind)}deg, transparent ${360 * (1 - rewind)}deg)` : undefined}}>
            <div style={{position: 'relative'}}>
              {/* perdido: se borra con la aguja */}
              <div>
                <Letters text="perdido" t={t} at={9.5} size={150} family={SERIF} weight={400} italic color={K.lilac} stagger={0.03} ls={-0.01} />
                <div style={{position: 'absolute', left: -10, top: 98, height: 10, background: K.white, width: `${strike * 104}%`}} />
              </div>
            </div>
          </div>
          <div style={{position: 'absolute', left: 0, width: 1050, top: 920, height: 180, display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `translateX(${c4out(1)}px)`,
            WebkitMaskImage: `conic-gradient(from 0deg at 50% 50%, transparent ${360 * (1 - rewind)}deg, #000 ${360 * (1 - rewind)}deg)`, opacity: t > 10.35 ? 1 : 0}}>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 140, color: K.white, lineHeight: 1.2}}>recuperado.</div>
          </div>
          {/* bandas de papel que barren el violeta */}
          {bands.map((x, i) => (
            <div key={i} style={{position: 'absolute', left: x, top: i * 480, width: 1080, height: 481, background: K.paper}} />
          ))}
          {t > 11.6 && <Grid color="rgba(20,17,28,0.07)" />}
        </>
      )}

      {/* ============ 5 ============ */}
      {t > 11.95 && t < 15.6 && (
        <>
          <Grid color="rgba(20,17,28,0.07)" />
          {/* texto apilado que se reescribe */}
          {(() => {
            const fall = (i: number) => k(t, [[13.3 + i * 0.07, 0], [13.75 + i * 0.07, 520, E.in]]);
            const ys = [330, 440, 550];
            const sx = X0 + unW * sistMove;
            const sy = ys[2] + (ys[0] - ys[2]) * sistMove;
            return (
              <>
                <div style={{position: 'absolute', left: X0, top: ys[0], transform: `translateY(${fall(0)}px) rotate(${fall(0) * 0.03}deg)`, opacity: 1 - tw(t, 13.35, 13.55)}}>
                  <Letters text="Adaptarte" t={t} at={12.0} size={wordSize} weight={800} stagger={0.025} ls={-0.04} />
                </div>
                <div style={{position: 'absolute', left: X0, top: ys[1], transform: `translateY(${fall(1)}px) rotate(${-fall(1) * 0.04}deg)`, opacity: 1 - tw(t, 13.4, 13.6)}}>
                  <Letters text="a un" t={t} at={12.12} size={wordSize} weight={800} stagger={0.025} ls={-0.04} />
                </div>
                <div style={{position: 'absolute', left: sx, top: sy, display: 'flex'}}>
                  <Letters text="sistema" t={t} at={12.22} size={wordSize * 1.12} family={SERIF} weight={400} italic color={K.violet} stagger={0.025} ls={-0.01} />
                  <span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: wordSize * 1.12, color: K.violet, lineHeight: 1, opacity: tw(t, 12.4, 12.5) * (1 - tw(t, 13.3, 13.4))}}>.</span>
                </div>
                <div style={{position: 'absolute', left: X0, top: ys[0]}}>
                  <Letters text="Un" t={t} at={13.75} size={wordSize} weight={800} stagger={0.03} ls={-0.04} />
                </div>
                <div style={{position: 'absolute', left: X0, top: ys[1]}}>
                  <Letters text="que se adapta" t={t} at={13.85} size={wordSize} weight={800} stagger={0.02} ls={-0.04} />
                </div>
                <div style={{position: 'absolute', left: X0, top: ys[2], display: 'flex', alignItems: 'baseline', gap: 24}}>
                  <Letters text="a" t={t} at={14.0} size={wordSize} weight={800} ls={-0.04} />
                  <Letters text="vos." t={t} at={14.05} size={wordSize * 1.25} family={SERIF} weight={400} italic color={K.violet} stagger={0.04} ls={-0.01} />
                </div>
              </>
            );
          })()}
          {/* la caja: primero aprieta, después se adapta */}
          <div style={{position: 'absolute', left: CX - bw / 2 - 1080 * 0, top: bcy - bh / 2, width: bw, height: bh,
            border: `6px solid ${t < 13.3 ? K.ink : K.violet}`, background: fillBox > 0 ? K.violet : 'transparent', overflow: 'hidden',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: `scale(${1 + fillBox * 6})`, transformOrigin: `50% 50%`}}>
            <div style={{fontFamily: SANS, fontWeight: 900, fontSize: tnS, letterSpacing: '-0.05em', color: K.ink, whiteSpace: 'nowrap', lineHeight: 1,
              transform: `scaleX(${squash})`, opacity: (t > 12.05 ? tw(t, 12.05, 12.3) : 0) * (1 - fillBox)}}>TU NEGOCIO</div>
          </div>
          {/* marcas de esquina que muestran el ajuste */}
          {t > 13.4 && fillBox < 0.1 && [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
            <div key={i} style={{position: 'absolute', left: CX + sx * (bw / 2 + 22) - 14, top: bcy + sy * (bh / 2 + 22) - 14, width: 28, height: 28,
              borderLeft: sx < 0 ? `4px solid ${K.violet}` : undefined, borderRight: sx > 0 ? `4px solid ${K.violet}` : undefined,
              borderTop: sy < 0 ? `4px solid ${K.violet}` : undefined, borderBottom: sy > 0 ? `4px solid ${K.violet}` : undefined,
              opacity: tw(t, 13.6, 13.8)}} />
          ))}
          {t > 13.3 && t < 15.0 && (
            <div style={{position: 'absolute', left: X0, top: 1040 + 155 + 40, fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.12em', color: K.violet,
              opacity: tw(t, 13.9, 14.2)}}>
              ← AJUSTADO A TU MEDIDA →
            </div>
          )}
        </>
      )}

      {/* ============ 6 ============ */}
      {t > 15.3 && t < 18.6 && (
        <>
          <Grid color="rgba(20,17,28,0.07)" />
          <Abs y={330}>
            <Letters text="Hacemos" t={t} at={15.45} size={150} stagger={0.03} ls={-0.055} outAt={18.25} />
          </Abs>
          <div style={{position: 'absolute', right: 120, top: 585, fontFamily: MONO, fontWeight: 700, fontSize: 24, color: K.ink, letterSpacing: '0.1em'}}>
            {`SERVICIOS 0${t < 16.15 ? 1 : t < 16.85 ? 2 : t < 17.55 ? 3 : 4} / 04`}
          </div>
          {/* bloque 1: violeta (viene de la caja) */}
          <div style={{position: 'absolute', left: 0, right: 0, top: blockTop6, bottom: 0, background: K.violet, transform: `scaleY(${1 - collapse})`, transformOrigin: '50% 100%'}}>
            <Abs y={170}><Letters text="webs." t={t} at={15.6} size={fit('webs.', 700, SERIF, 400, -0.01, true)} family={SERIF} weight={400} italic color={K.white} stagger={0.04} ls={-0.01} /></Abs>
            {/* bloque 2: lila desde la derecha */}
            <div style={{position: 'absolute', inset: 0, background: K.lilac, transform: `translateX(${b2x}px)`}}>
              <Abs y={130}>
                <Letters text="tiendas" t={t} at={16.3} size={fit('tiendas', W, SANS, 900, -0.055)} color={K.deep} stagger={0.025} ls={-0.055} />
              </Abs>
              <Abs y={130 + fit('tiendas', W, SANS, 900, -0.055) * 0.95}>
                <Letters text="online." t={t} at={16.4} size={fit('tiendas', W, SANS, 900, -0.055)} color={K.deep} stagger={0.025} ls={-0.055} />
              </Abs>
            </div>
            {/* bloque 3: violeta oscuro desde abajo */}
            <div style={{position: 'absolute', left: 0, right: 0, top: b3y - 640, height: 1400, background: K.deep}}>
              <Abs y={150}><Letters text="sistemas" t={t} at={17.0} size={fit('sistemas', W, SANS, 900, -0.055)} color={K.white} stagger={0.025} ls={-0.055} /></Abs>
              <Abs y={150 + fit('sistemas', W, SANS, 900, -0.055) * 1.0}>
                <Letters text="a medida." t={t} at={17.1} size={fit('a medida.', 760, SERIF, 400, -0.01, true)} family={SERIF} weight={400} italic color={K.lilac} stagger={0.025} ls={-0.01} />
              </Abs>
            </div>
            {/* bloque 4: tinta que se abre desde el centro */}
            <div style={{position: 'absolute', inset: 0, background: K.ink, transform: `scaleX(${b4s})`}}>
              {(() => {
                const s = fit('automatizaciones.', W, SANS, 900, 0.0);
                const ls = tw(t, 17.65, 18.2, -0.09, 0.0, E.out);
                return (
                  <Abs y={300}>
                    <div style={{fontFamily: SANS, fontWeight: 900, fontSize: s, color: K.white, letterSpacing: `${ls}em`, whiteSpace: 'nowrap', lineHeight: 1,
                      opacity: tw(t, 17.65, 17.8)}}>automatizaciones.</div>
                    <div style={{marginTop: 40, fontFamily: MONO, fontWeight: 700, fontSize: 26, color: K.lilac, letterSpacing: '0.1em', opacity: tw(t, 17.9, 18.1)}}>
                      E INTEGRACIONES ENTRE TODO
                    </div>
                  </Abs>
                );
              })()}
            </div>
          </div>
        </>
      )}

      {/* ============ 7 / 8 ============ */}
      {t > 18.35 && (
        <>
          <Grid color="rgba(20,17,28,0.07)" />
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <g transform={`translate(${CX} ${logoCy}) scale(${(logoSize / 48) * (1 + impact)}) translate(-24 -24)`}>
              <g transform={`translate(${-34 * (1 - pin)} ${-34 * (1 - pin)})`}>
                <path d={LOGO_A} fill="none" stroke={K.violet} strokeWidth={8} strokeLinejoin="round" />
              </g>
              <g transform={`translate(${34 * (1 - pin)} ${34 * (1 - pin)})`}>
                <path d={LOGO_B} fill="none" stroke={K.deep} strokeWidth={8} strokeLinejoin="round" />
              </g>
            </g>
          </svg>
          {t > 19.4 && (
            <>
              <Abs y={720}>
                <Letters text="Evolucioná" t={t} at={19.45} size={fit('Evolucioná', W, SANS, 900, -0.055)} stagger={0.03} ls={-0.055} />
              </Abs>
              <Abs y={720 + fit('Evolucioná', W, SANS, 900, -0.055) * 1.02}>
                <Letters text="tu tecnología." t={t} at={19.7} size={fit('tu tecnología.', W, SERIF, 400, -0.01, true)} family={SERIF} weight={400} italic
                  color={K.violet} stagger={0.025} ls={-0.01} />
              </Abs>
              <div style={{position: 'absolute', left: X0, top: 1115, height: 5, background: K.ink, width: W * tw(t, 20.15, 20.6, 0, 1, E.out)}} />
              <Abs y={1140}>
                <Letters text="WEBS · TIENDAS ONLINE · SISTEMAS · AUTOMATIZACIÓN" t={t} at={20.3} size={23} family={MONO} weight={700} ls={0.06} stagger={0.008} dur={0.3} />
              </Abs>
              {t > 20.8 && (() => {
                const pressV = k(t, [[21.9, 0], [21.98, 1], [22.15, 0, E.out]]);
                return (
                  <div style={{position: 'absolute', left: X0, top: 1225, transformOrigin: '0 50%',
                    transform: `scale(${tw(t, 20.85, 21.3, 0.85, 1, E.back) * (1 - 0.04 * pressV)})`, opacity: tw(t, 20.85, 21.0),
                    background: K.violet, color: K.white, fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: '-0.02em',
                    padding: '28px 40px', display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap'}}>
                    Escribinos por DM
                    <svg width="38" height="38" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="square" /></svg>
                  </div>
                );
              })()}
              <Abs y={1365}>
                <Letters text="@iteraconsultora" t={t} at={21.2} size={34} weight={700} ls={-0.01} stagger={0.015} dur={0.35} />
              </Abs>
            </>
          )}
        </>
      )}

      {/* bloque de papel que empuja la composición 1 (lleva consigo el arranque de la 2) */}
      <Header t={t} color={headColor} idx={idx} />
      <Grain opacity={0.05} />
      {withAudio && <Audio src={staticFile('evoluciono/sonido.wav')} />}
    </AbsoluteFill>
  );
};
