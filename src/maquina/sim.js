// Física de la bolita (el "pedido") que recorre la máquina.
// Se calcula una sola vez, de forma determinista, a 60 fps. Lo usan el video (Maquina.tsx)
// y el diseño sonoro (scripts/maquina/sound.py lee los eventos con scripts/maquina/events.mjs).

export const FPS = 60;
export const R = 26; // radio de la bolita
const G = 2700; // gravedad en px/s² (escala "maqueta de mesa")
const SUB = 20; // subpasos por cuadro

// Rampas y topes. Coordenadas del mundo: 1080 de ancho, y crece hacia abajo.
export const RAMPS = {
  r1: [[600, 1210], [985, 1300]],
  stop1: [[1050, 1180], [1050, 1520]],
  r2: [[1040, 1500], [380, 1650]],
  stop2: [[150, 1720], [150, 1900]],
  r3: [[150, 1840], [700, 1960]],
  domino1: [[792, 1876], [792, 2000]],
  r4: [[905, 2230], [310, 2365]],
  stop3: [[110, 2420], [110, 2640]],
  r5: [[110, 2620], [740, 2755]],
  bell: [[805, 2700], [805, 2790]],
};
export const DOMINO_SHELF = {x0: 780, x1: 1060, y: 2000};
export const FUNNEL = {x: 540, top: 3010, bottom: 3290, rTop: 250, rBottom: 40};
export const MATE = {x: 540, y: 3640}; // boca del mate
export const FLAP_X = 470; // palanca en la rampa 4 que dispara el sello

export const T = {
  pop: 1.45, // la notificación se vuelve bolita
};

const seg = (k) => RAMPS[k];

function simulate() {
  const frames = []; // {x, y, a, s}
  const events = {};
  const mark = (name, t) => {
    if (events[name] === undefined) events[name] = t;
  };
  const dt = 1 / FPS / SUB;
  let t = 0;
  // Antes del salto: la bolita no existe (la notificación está en el teléfono).
  while (t < T.pop - 1e-9) {
    frames.push(null);
    t += 1 / FPS;
  }
  let x = 540, y = 640, vx = 230, vy = -980, a = 0;
  let mode = 'phys';
  let spinStart = 0, spinFrom = null;
  let removed = new Set();
  let lastTouch = -1;
  const live = Object.keys(RAMPS);
  let f = frames.length;
  while (f < 60 * 30) {
    for (let s = 0; s < SUB; s++) {
      const tt = (f * SUB + s) * dt;
      if (mode === 'phys') {
        vy += G * dt;
        x += vx * dt;
        y += vy * dt;
        let touching = false;
        for (const k of live) {
          if (removed.has(k)) continue;
          const [[ax, ay], [bx, by]] = seg(k);
          const ex = bx - ax, ey = by - ay;
          const L2 = ex * ex + ey * ey;
          let u = ((x - ax) * ex + (y - ay) * ey) / L2;
          u = Math.max(0, Math.min(1, u));
          const cx = ax + ex * u, cy = ay + ey * u;
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d < R && d > 1e-6) {
            const nx = dx / d, ny = dy / d;
            x = cx + nx * R;
            y = cy + ny * R;
            const vn = vx * nx + vy * ny;
            if (vn < 0) {
              const bounce = k.startsWith('stop') || k === 'domino1' || k === 'bell' ? 0.35 : 0.12;
              if (-vn > 120) mark(`hit_${k}`, tt);
              vx -= (1 + bounce) * vn * nx;
              vy -= (1 + bounce) * vn * ny;
            }
            mark(`touch_${k}`, tt);
            if (!k.startsWith('stop') && k !== 'domino1' && k !== 'bell') {
              touching = true;
              // rodar: 5/7 de la gravedad a lo largo de la rampa
              const tx = ex / Math.sqrt(L2), ty = ey / Math.sqrt(L2);
              const gAlong = G * ty;
              vx -= (2 / 7) * gAlong * tx * dt;
              vy -= (2 / 7) * gAlong * ty * dt;
              vx *= 1 - 0.15 * dt;
              vy *= 1 - 0.15 * dt;
            }
          }
        }
        if (touching) lastTouch = tt;
        if (touching) a += (vx / R) * dt;
        else a += (vx / R) * dt * 0.6;
        if (events.touch_r4 !== undefined && x < FLAP_X) mark('flap', tt);
        if (events.touch_domino1 !== undefined) removed.add('domino1');
        if (events.touch_bell !== undefined && tt - events.touch_bell > 0.05) removed.add('bell');
        // Entrada al embudo
        if (y > FUNNEL.top - R && events.touch_bell !== undefined) {
          mode = 'spin';
          spinStart = tt;
          spinFrom = {x, y, vx, vy};
          mark('funnel', tt);
        }
      } else if (mode === 'spin') {
        // Espiral cónica: baja girando cada vez más rápido (conservación del momento angular).
        const D = 2.2;
        const p = (tt - spinStart) / D;
        if (p >= 1) {
          mode = 'drop';
          x = FUNNEL.x;
          y = FUNNEL.bottom + 10;
          vx = 0;
          vy = 420;
          mark('funnel_out', tt);
        } else {
          const q = p * p * (3 - 2 * p) * 0.35 + p * 0.65;
          const rad = FUNNEL.rTop * (1 - q) + (FUNNEL.rBottom - 10) * q;
          const ang0 = Math.atan2(0, spinFrom.x - FUNNEL.x);
          const turns = 3.25;
          const ang = ang0 + Math.PI * 2 * turns * (p + p * p) / 2 * (spinFrom.x > FUNNEL.x ? 1 : -1);
          const yTop = FUNNEL.top + 20, yBot = FUNNEL.bottom - 20;
          x = FUNNEL.x + Math.cos(ang) * rad;
          // la elipse de la boca se ve "desde arriba" un poco: profundidad en y
          y = yTop + (yBot - yTop) * q + Math.sin(ang) * rad * 0.16;
          a += (rad * 14) / R * dt * (1 + 2 * p);
          // blend con la posición de entrada para que no salte
          const k = Math.min(1, (tt - spinStart) / 0.12);
          if (k < 1) {
            x = spinFrom.x + (x - spinFrom.x) * k;
            y = spinFrom.y + (y - spinFrom.y) * k;
          }
        }
      } else if (mode === 'drop') {
        vy += G * dt;
        y += vy * dt;
        if (y >= MATE.y - 4) {
          mode = 'in';
          mark('plop', tt);
          y = MATE.y - 4;
        }
      } else if (mode === 'in') {
        y += (MATE.y + 40 - y) * 0.004;
      }
    }
    frames.push({x, y, a, mode, c: mode === 'phys' && f / FPS - lastTouch < 0.03});
    f++;
    if (events.plop !== undefined && f / FPS > events.plop + 0.6) break;
  }
  return {frames, events};
}

export const SIM = simulate();
export const EV = SIM.events;
export const ballAt = (frame) => SIM.frames[Math.max(0, Math.min(SIM.frames.length - 1, Math.floor(frame)))];

// Línea de tiempo del cierre (segundos), anclada al "plop" de la bolita en el mate.
const PLOP = EV.plop;
export const TL = {
  pull: PLOP + 0.7,
  pullDur: 1.9,
  sunrise: PLOP + 1.1,
  sunDur: 1.8,
  wake: PLOP + 2.65,
  dive: PLOP + 3.35,
  diveDur: 1.0,
  end: PLOP + 4.7, // = fin de la zambullida + 0.35
};
export const DURATION = Math.round((TL.end + 5.4) * FPS);
