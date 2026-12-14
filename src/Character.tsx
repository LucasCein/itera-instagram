import React from 'react';
import {useCurrentFrame} from 'remotion';
import {brand} from './brand';

// Presentador animado de Itera. `talk` va de 0 (boca cerrada) a 1 (boca bien abierta).
export const Character: React.FC<{talk: number; width?: number; shirt?: string; shirtDark?: string}> = ({talk, width = 620, shirt: shirtColor, shirtDark: shirtDarkColor}) => {
  const f = useCurrentFrame();
  const t = Math.min(1, Math.max(0, talk));

  // parpadeo cada ~3.3 s
  const blinkPhase = f % 100;
  const blink = blinkPhase > 94 ? 0.1 : 1;
  // movimiento de cabeza: respiración + asentir al hablar
  const tilt = Math.sin(f / 22) * 2.2 + t * 3;
  const bob = Math.sin(f / 15) * 4 - t * 6;
  const brow = -t * 8 + Math.sin(f / 40) * 2;
  // gesto de mano: sube y baja cada ~4 s mientras habla
  const gesture = (Math.sin(f / 20) * 0.5 + 0.5) * (0.4 + t * 0.6);

  const skin = '#E9B994';
  const skinShade = '#D49C76';
  const hair = '#2A1D1A';
  const shirt = shirtColor || brand.accent;
  const shirtDark = shirtDarkColor || brand.accentDark;

  return (
    <svg viewBox="0 0 600 760" width={width} style={{overflow: 'visible'}}>
      {/* sombra */}
      <ellipse cx="300" cy="745" rx="230" ry="18" fill={brand.text} opacity="0.08" />

      {/* cuerpo */}
      <g transform={`translate(0 ${bob * 0.4})`}>
        <path d="M70 760 C70 600 140 540 300 540 C460 540 530 600 530 760 Z" fill={shirt} />
        <path d="M230 545 L300 620 L370 545 Z" fill={shirtDark} />
        <path d="M255 540 L300 600 L345 540" fill={skin} />
        {/* logo Itera en el pecho */}
        <g transform="translate(395 625) scale(1.5)">
          <g fill="none" strokeWidth="8" strokeLinejoin="round">
            <path stroke="#ffffff" d="M5 31V19l13-13h14L19 19v10" />
            <path stroke="#D9CCFF" d="M43 17v12L30 42H16l13-13V19" />
          </g>
        </g>
        {/* brazo con gesto */}
        <g transform={`rotate(${-gesture * 35} 130 640)`}>
          <path d="M130 610 C90 650 80 700 95 760 L150 760 C145 715 150 680 170 650 Z" fill={shirtDark} />
        </g>
        <g transform={`translate(${-gesture * 30} ${-gesture * 150})`}>
          <circle cx="110" cy="740" r="34" fill={skin} />
        </g>
      </g>

      {/* cabeza */}
      <g transform={`translate(0 ${bob}) rotate(${tilt} 300 470)`}>
        {/* cuello */}
        <rect x="262" y="440" width="76" height="110" rx="30" fill={skinShade} />
        {/* orejas */}
        <ellipse cx="168" cy="330" rx="26" ry="38" fill={skinShade} />
        <ellipse cx="432" cy="330" rx="26" ry="38" fill={skinShade} />
        {/* cara */}
        <path d="M175 270 C175 150 425 150 425 270 L425 360 C425 450 360 500 300 500 C240 500 175 450 175 360 Z" fill={skin} />
        {/* barba corta */}
        {/* barba: sigue el borde de la cara, desde las patillas hasta el mentón, con bigote */}
        <path d="M174 290 L174 360 C174 454 244 504 300 504 C356 504 426 454 426 360 L426 290 L411 290 C410 360 396 405 362 425 C345 434 335 452 300 456 C265 452 255 434 238 425 C204 405 190 360 189 290 Z" fill={hair} opacity="0.9" />
        <path d="M258 388 C276 376 324 376 342 388 C332 394 314 392 300 388 C286 392 268 394 258 388 Z" fill={hair} opacity="0.9" />
        {/* pelo */}
        {/* pelo corto pegado a la cabeza, con jopo y patillas que se unen a la barba */}
        <path d="M172 292 C160 190 222 118 300 114 C382 118 442 188 428 292 L410 292 C408 250 398 226 378 214 C338 230 262 230 222 214 C202 226 192 250 190 292 Z" fill={hair} />
        <path d="M232 136 C258 102 342 98 370 126 C340 116 268 118 232 136 Z" fill={hair} />
        <path d="M250 130 C280 114 325 112 355 124" stroke="#4A3328" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.7" />
        {/* cejas */}
        <g transform={`translate(0 ${brow})`}>
          <rect x="215" y="255" width="58" height="13" rx="6" fill={hair} />
          <rect x="327" y="255" width="58" height="13" rx="6" fill={hair} />
        </g>
        {/* ojos */}
        <g transform={`translate(0 300) scale(1 ${blink}) translate(0 -300)`}>
          <ellipse cx="245" cy="300" rx="22" ry="20" fill="#fff" />
          <ellipse cx="355" cy="300" rx="22" ry="20" fill="#fff" />
          <circle cx="248" cy="302" r="11" fill={brand.text} />
          <circle cx="358" cy="302" r="11" fill={brand.text} />
          <circle cx="252" cy="297" r="4" fill="#fff" />
          <circle cx="362" cy="297" r="4" fill="#fff" />
        </g>
        {/* nariz */}
        <path d="M300 315 C290 350 285 365 305 370" stroke={skinShade} strokeWidth="7" fill="none" strokeLinecap="round" />
        {/* boca */}
        {t < 0.06 ? (
          <path d="M262 405 Q300 430 338 405" stroke="#6B2E2E" strokeWidth="8" fill="none" strokeLinecap="round" />
        ) : (
          <g>
            <ellipse cx="300" cy={405 + t * 8} rx={30 + t * 8} ry={6 + t * 26} fill="#5A1F25" />
            <ellipse cx="300" cy={414 + t * 18} rx={16 + t * 4} ry={3 + t * 9} fill="#E46A78" />
            <rect x={278} y={399} width={44} height={6 + t * 3} rx="3" fill="#fff" opacity={t > 0.25 ? 0.95 : 0} />
          </g>
        )}
      </g>
    </svg>
  );
};
