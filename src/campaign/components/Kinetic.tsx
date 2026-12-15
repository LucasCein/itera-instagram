import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F, ease, tw} from '../theme';

// Tipografía cinética: cada palabra sube desde una máscara.
// En el texto, lo que va entre *asteriscos* sale en serif itálica (acento de la marca).
export type KineticProps = {
  lines: string[];
  start?: number; // cuadro de entrada
  exitAt?: number; // cuadro de salida (opcional)
  stagger?: number; // cuadros entre palabras
  dur?: number; // duración de la entrada de cada palabra
  size?: number;
  color?: string;
  accent?: string;
  align?: 'left' | 'center' | 'right';
  weight?: number;
  lineHeight?: number;
  tracking?: string;
  style?: React.CSSProperties;
  exitDir?: 1 | -1; // -1 sale hacia arriba, 1 hacia abajo
};

type Tok = {w: string; em: boolean};
const tokenize = (line: string): Tok[] => {
  const out: Tok[] = [];
  let em = false;
  for (const raw of line.split(' ')) {
    if (!raw) continue;
    let w = raw;
    let open: boolean = em;
    if (w.startsWith('*')) {
      open = true;
      w = w.slice(1);
    }
    let close = false;
    if (w.endsWith('*')) {
      close = true;
      w = w.slice(0, -1);
    }
    out.push({w, em: open});
    em = open && !close;
  }
  return out;
};

export const Kinetic: React.FC<KineticProps> = ({
  lines, start = 0, exitAt, stagger = 3, dur = 26, size = 96, color = C.white, accent = C.lilac,
  align = 'left', weight = 760, lineHeight = 1.02, tracking = '-0.035em', style, exitDir = -1,
}) => {
  const f = useCurrentFrame();
  let idx = 0;
  return (
    <div style={{fontFamily: F.sans, fontSize: size, fontWeight: weight, color, lineHeight, letterSpacing: tracking,
      textAlign: align, ...style}}>
      {lines.map((line, li) => (
        <div key={li} style={{display: 'block', whiteSpace: 'nowrap'}}>
          {tokenize(line).map((t, wi, arr) => {
            const i = idx++;
            const s = start + i * stagger;
            const p = tw(f, s, s + dur, 0, 1, ease.out);
            let y = (1 - p) * 110;
            let rot = (1 - p) * 7;
            let op = Math.min(1, p * 4);
            if (exitAt !== undefined) {
              const e = tw(f, exitAt + i * 1.5, exitAt + i * 1.5 + 16, 0, 1, ease.in);
              y += e * 150 * exitDir;
              rot += e * 4;
              op *= 1 - e;
            }
            return (
              <span key={wi} style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top',
                padding: '0.04em 0.06em 0.16em', margin: '-0.04em -0.06em -0.16em'}}>
                <span style={{display: 'inline-block', transform: `translateY(${y}%) rotate(${rot}deg)`, opacity: op,
                  transformOrigin: '0% 100%',
                  ...(t.em ? {fontFamily: F.serif, fontStyle: 'italic', fontWeight: 400, color: accent,
                    fontSize: '1.12em', letterSpacing: '-0.01em'} : {})}}>
                  {t.w}
                </span>
                {wi < arr.length - 1 ? <span>&nbsp;</span> : null}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
