import React from 'react';
import {useCurrentFrame} from 'remotion';

// Set de "podcast" de Ítera: presentador en su escritorio con micrófono, auriculares, mate y luces de neón.
// Ocupa 1080x960 (mitad de abajo del Reel). `talk` va de 0 a 1. `close` = primer plano.
export const PodcastSet: React.FC<{talk: number; close?: boolean; neon?: string}> = ({talk, close = false, neon = '#8B5CF6'}) => {
  const f = useCurrentFrame();
  const t = Math.min(1, Math.max(0, talk));
  const blink = f % 110 > 104 ? 0.08 : 1;
  const tilt = Math.sin(f / 26) * 1.8 + t * 2.5;
  const bob = Math.sin(f / 17) * 3 - t * 5;
  const brow = -t * 7 + Math.sin(f / 37) * 1.5;
  const gest = (Math.sin(f / 19) * 0.5 + 0.5) * t;
  const look = Math.sin(f / 50) * 3;
  const skin = '#EDB48C', skinS = '#D69A72', skinL = '#F6C7A4';
  const hair = '#2B1D18', hairL = '#4A3328';
  const hood = '#5B35C9', hoodD = '#3A2290';
  const cam = close ? 'translate(540 330) scale(1.55) translate(-540 -330)' : '';

  return (
    <svg viewBox="0 0 1080 960" width={1080} height={960} style={{display: 'block'}}>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#151024" /><stop offset="1" stopColor="#07050C" />
        </linearGradient>
        <radialGradient id="face" cx="0.42" cy="0.38" r="0.7">
          <stop offset="0" stopColor={skinL} /><stop offset="0.6" stopColor={skin} /><stop offset="1" stopColor={skinS} />
        </radialGradient>
        <linearGradient id="hood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6E47DD" /><stop offset="1" stopColor={hoodD} />
        </linearGradient>
        <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1E1830" /><stop offset="1" stopColor="#0C0914" />
        </linearGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="soft"><feGaussianBlur stdDeviation="30" /></filter>
        <filter id="blur6"><feGaussianBlur stdDeviation="6" /></filter>
        <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A3328" /><stop offset="1" stopColor="#1E1411" /></linearGradient>
        <linearGradient id="beardG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2820" /><stop offset="1" stopColor="#1A110E" /></linearGradient>
        <radialGradient id="iris" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#7A5238" /><stop offset="1" stopColor="#2A1A12" /></radialGradient>
        <clipPath id="faceClip"><path d="M395 300 C395 140 685 140 685 300 L685 380 C685 480 610 545 540 545 C470 545 395 480 395 380 Z" /></clipPath>
      </defs>
      <rect width="1080" height="960" fill="url(#wall)" />
      <g transform={cam}>
        {/* paneles acústicos y tira de neón */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <polygon key={i} transform={`translate(${60 + (i % 3) * 92 + (Math.floor(i / 3) % 2) * 46} ${140 + Math.floor(i / 3) * 80})`}
            points="0,-46 40,-23 40,23 0,46 -40,23 -40,-23" fill="#1D1630" stroke={neon} strokeOpacity={0.25 + 0.1 * Math.sin(f / 20 + i)} strokeWidth="3" />
        ))}
        <rect x="660" y="90" width="360" height="10" rx="5" fill={neon} filter="url(#glow)" opacity={0.85 + 0.15 * Math.sin(f / 15)} />
        <ellipse cx="840" cy="150" rx="260" ry="60" fill={neon} opacity="0.10" filter="url(#soft)" />
        {/* cuadro con el logo */}
        <g transform="translate(840 210)">
          <rect x="-90" y="-60" width="180" height="120" rx="16" fill="#120D1F" stroke="#2C2342" strokeWidth="4" />
          <g transform="translate(-24 -24)"><g fill="none" strokeWidth="8" strokeLinejoin="round" filter="url(#glow)">
            <path stroke="#C7B3FF" d="M5 31V19l13-13h14L19 19v10" /><path stroke="#FFFFFF" d="M43 17v12L30 42H16l13-13V19" />
          </g></g>
        </g>
        {/* silla */}
        <rect x="335" y="250" width="410" height="640" rx="120" fill="#17121F" stroke="#2A2238" strokeWidth="6" />
        <rect x="355" y="270" width="370" height="40" rx="20" fill={neon} opacity="0.18" />

        {/* cuerpo */}
        <g transform={`translate(0 ${bob * 0.35})`}>
          <path d="M250 960 C250 700 330 610 540 610 C750 610 830 700 830 960 Z" fill="url(#hood)" />
          {/* capucha detrás del cuello */}
          <path d="M420 620 C440 580 640 580 660 620 C640 660 440 660 420 620 Z" fill={hoodD} />
          {/* cordones */}
          <path d="M505 650 L495 760" stroke="#F1ECFF" strokeWidth="9" strokeLinecap="round" />
          <path d="M575 650 L585 760" stroke="#F1ECFF" strokeWidth="9" strokeLinecap="round" />
          {/* logo en el buzo */}
          <g transform="translate(640 730) scale(1.3)"><g fill="none" strokeWidth="8" strokeLinejoin="round">
            <path stroke="#FFFFFF" d="M5 31V19l13-13h14L19 19v10" /><path stroke="#D9CCFF" d="M43 17v12L30 42H16l13-13V19" />
          </g></g>
          {/* brazos sobre el escritorio */}
          <path d="M300 760 C270 820 300 880 390 885 L470 885 C480 860 470 840 440 835 L380 830 C360 800 350 770 330 740 Z" fill={hoodD} />
          <g transform={`translate(${gest * -20} ${-gest * 40}) rotate(${-gest * 12} 760 860)`}>
            <path d="M780 760 C810 820 780 880 690 885 L610 885 C600 860 610 840 640 835 L700 830 C720 800 730 770 750 740 Z" fill={hoodD} />
            <ellipse cx="605" cy="872" rx="42" ry="30" fill={skin} />
          </g>
          <ellipse cx="475" cy="872" rx="42" ry="30" fill={skin} />
        </g>

        {/* cabeza */}
        <g transform={`translate(0 ${bob}) rotate(${tilt} 540 520)`}>
          <rect x="495" y="470" width="90" height="150" rx="36" fill={skinS} />
          <ellipse cx="392" cy="350" rx="30" ry="44" fill={skinS} />
          <ellipse cx="688" cy="350" rx="30" ry="44" fill={skinS} />
          <path d="M395 300 C395 140 685 140 685 300 L685 380 C685 480 610 545 540 545 C470 545 395 480 395 380 Z" fill="url(#face)" />
          <g clipPath="url(#faceClip)">
            {/* sombra del pelo en la frente y luz de borde violeta */}
            <path d="M380 215 C450 250 620 250 700 215 L700 260 C620 285 460 285 380 260 Z" fill="#8A5A40" opacity="0.35" filter="url(#blur6)" />
            <path d="M672 260 C690 330 690 420 650 480" stroke={neon} strokeWidth="14" fill="none" opacity="0.45" filter="url(#blur6)" />
            <path d="M408 270 C398 340 400 420 430 470" stroke="#000" strokeWidth="22" fill="none" opacity="0.10" filter="url(#blur6)" />
            {/* mejillas */}
            <ellipse cx="452" cy="395" rx="34" ry="20" fill="#E07A6A" opacity="0.28" filter="url(#blur6)" />
            <ellipse cx="628" cy="395" rx="34" ry="20" fill="#E07A6A" opacity="0.28" filter="url(#blur6)" />
          </g>
          {/* barba */}
          <path d="M398 375 C405 490 480 548 540 548 C600 548 675 490 682 375 C660 450 610 470 540 470 C470 470 420 450 398 375 Z" fill="url(#beardG)" />
          <path d="M470 440 C500 425 580 425 610 440 C590 432 490 432 470 440 Z" fill={hair} />
          {/* pelo con jopo */}
          <path d="M388 320 C360 170 450 92 560 96 C670 100 720 190 692 320 C682 250 655 215 610 210 C560 232 480 222 440 208 C410 235 395 275 388 320 Z" fill="url(#hairG)" />
          <path d="M470 120 C520 100 600 102 640 128" stroke="#7A5644" strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.6" />
          <path d="M500 140 C540 126 590 128 620 142" stroke="#7A5644" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.4" />
          <path d="M455 150 C500 112 600 110 640 150 C600 132 510 132 455 150 Z" fill={hairL} />
          {/* auriculares */}
          <path d="M378 330 C370 120 710 120 702 330" stroke="#1A1424" strokeWidth="26" fill="none" strokeLinecap="round" />
          <rect x="352" y="300" width="60" height="110" rx="26" fill="#1A1424" />
          <rect x="668" y="300" width="60" height="110" rx="26" fill="#1A1424" />
          <rect x="356" y="320" width="8" height="70" rx="4" fill={neon} filter="url(#glow)" />
          <rect x="716" y="320" width="8" height="70" rx="4" fill={neon} filter="url(#glow)" />
          {/* cejas */}
          <g transform={`translate(0 ${brow})`}>
            <path d="M448 282 C470 268 505 268 520 278" stroke={hair} strokeWidth="16" fill="none" strokeLinecap="round" />
            <path d="M560 278 C575 268 610 268 632 282" stroke={hair} strokeWidth="16" fill="none" strokeLinecap="round" />
          </g>
          {/* ojos */}
          <g transform={`translate(0 320) scale(1 ${blink}) translate(0 -320)`}>
            <ellipse cx="485" cy="322" rx="26" ry="24" fill="#fff" />
            <ellipse cx="595" cy="322" rx="26" ry="24" fill="#fff" />
            <circle cx={488 + look} cy="324" r="15" fill="url(#iris)" />
            <circle cx={598 + look} cy="324" r="15" fill="url(#iris)" />
            <circle cx={488 + look} cy="324" r="8" fill="#0D0A0A" />
            <circle cx={598 + look} cy="324" r="8" fill="#0D0A0A" />
            <circle cx={494 + look} cy="317" r="5" fill="#fff" />
            <circle cx={604 + look} cy="317" r="5" fill="#fff" />
            <path d="M457 316 C470 296 500 294 513 312" stroke="#3A2820" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M567 312 C580 294 610 296 623 316" stroke="#3A2820" strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>
          {/* nariz */}
          <path d="M540 335 C528 375 522 392 545 398 C556 400 562 394 560 388" stroke={skinS} strokeWidth="8" fill="none" strokeLinecap="round" />
          <ellipse cx="520" cy="300" rx="70" ry="22" fill="#fff" opacity="0.06" />
          <ellipse cx="548" cy="395" rx="22" ry="10" fill="#B9775A" opacity="0.35" filter="url(#blur6)" />
          <ellipse cx="533" cy="352" rx="6" ry="20" fill="#fff" opacity="0.25" filter="url(#blur6)" />
          {/* boca */}
          {t < 0.06 ? (
            <path d="M505 440 Q540 462 575 440" stroke="#6B2E2E" strokeWidth="9" fill="none" strokeLinecap="round" />
          ) : (
            <g>
              <ellipse cx="540" cy={442 + t * 6} rx={30 + t * 8} ry={7 + t * 24} fill="#4A1820" />
              <ellipse cx="540" cy={452 + t * 15} rx={16 + t * 4} ry={3 + t * 8} fill="#E46A78" />
              <rect x="518" y="436" width="44" height={6 + t * 3} rx="3" fill="#fff" opacity={t > 0.25 ? 0.95 : 0} />
            </g>
          )}
        </g>

        {/* brazo del micrófono */}
        <path d="M1080 600 L880 520 L745 440" stroke="#2A2238" strokeWidth="18" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="880" cy="520" r="16" fill="#3A3050" />
        <g transform="rotate(-28 712 430)">
          <rect x="660" y="395" width="110" height="70" rx="35" fill="#1C1727" stroke="#3A3050" strokeWidth="5" />
          <rect x="742" y="398" width="10" height="64" rx="5" fill={neon} filter="url(#glow)" />
        </g>

        {/* escritorio */}
        <rect x="0" y="880" width="1080" height="80" fill="url(#desk)" />
        <rect x="0" y="876" width="1080" height="6" fill={neon} filter="url(#glow)" opacity="0.9" />
        {/* mate */}
        <g transform="translate(150 812)">
          <path d="M-8 -78 L18 10" stroke="#C9C9D2" strokeWidth="9" strokeLinecap="round" />
          <path d="M-48 0 C-52 60 -30 76 0 76 C30 76 52 60 48 0 Z" fill="#7A4A2A" />
          <ellipse cx="0" cy="0" rx="48" ry="14" fill="#5E3820" />
          <ellipse cx="0" cy="-2" rx="38" ry="9" fill="#4F7A2E" />
          <rect x="-48" y="18" width="96" height="10" fill="#C9A24A" opacity="0.8" />
        </g>
        {/* mascota de Ítera */}
        <g transform={`translate(930 ${820 - Math.abs(Math.sin(f / 9)) * 10})`}>
          <rect x="-55" y="-60" width="110" height="100" rx="30" fill="#7B55F0" />
          <rect x="-40" y="-40" width="80" height="44" rx="18" fill="#130E20" />
          <rect x="-24" y={-28} width="12" height={f % 90 > 85 ? 3 : 20} rx="6" fill="#9FF0C8" />
          <rect x="12" y={-28} width="12" height={f % 90 > 85 ? 3 : 20} rx="6" fill="#9FF0C8" />
          <line x1="0" y1="-60" x2="0" y2="-82" stroke="#7B55F0" strokeWidth="6" />
          <circle cx="0" cy="-86" r="8" fill="#9FF0C8" filter="url(#glow)" />
          <rect x="-40" y="40" width="16" height="22" rx="6" fill="#5B35C9" />
          <rect x="24" y="40" width="16" height="22" rx="6" fill="#5B35C9" />
        </g>
      </g>
    </svg>
  );
};
