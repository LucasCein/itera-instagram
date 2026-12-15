// Biblioteca de animaciones de Loop. Una animación es una lista de acciones con tiempo (segundos):
//   [{do: 'enter', at: 0}, {do: 'wave', at: 0.7}, {do: 'tap', at: 2, to: [1.4, 0.3]}]
// buildTimeline(acciones) devuelve (t) => pose completa (con respiración y parpadeo naturales).
import {EXPR, merge, sample, idle, mix} from './poses.js';
import {HANDS} from './lib.js';

const clone = (x) => structuredClone(x);
// pose de una expresión, conservando posición/tamaño/giro de la pose anterior
const X = (prev, name, patch) => {
  const p = merge(EXPR[name] || EXPR.neutral, patch);
  if (!patch || patch.pos === undefined) p.pos = prev.pos.slice();
  if (!patch || patch.size === undefined) p.size = prev.size;
  if (!patch || patch.spinY === undefined) p.spinY = prev.spinY;
  return p;
};
const withHand = (p, i, h) => { p.hand[i] = {...p.hand[i], ...clone(h)}; return p; };
const handShape = (name) => clone(HANDS[name]);

// mano que apunta hacia (x, y) en espacio del personaje
const aim = (to, reach = 1.5) => {
  const [x, y] = to;
  const a = Math.atan2(y, x);
  const len = Math.min(reach, Math.hypot(x, y));
  return {p: [Math.cos(a) * len, Math.sin(a) * len, 0.55], r: [0, 0, (a * 180) / Math.PI - 90], ...handShape('point')};
};

export const ACTIONS = {
  // aparece de abajo con un rebote (squash & stretch)
  enter(a, prev) {
    const at = a.at, d = a.dur ?? 0.75;
    const from = a.from === 'left' ? [-4, 0] : a.from === 'right' ? [4, 0] : [0, -2.6];
    const base = X(prev, 'neutral');
    const start = merge(base, {pos: [prev.pos[0] + from[0], prev.pos[1] + from[1], 0], size: a.from ? 1 : 0.3, body: [-0.12, from[0] ? -from[0] * 3 : 0, 0]});
    const mid = merge(base, {body: [-0.1, 0, 0.1], lidU: [56, 56], brow: [[0.12, 0.05], [0.12, 0.05]], mouth: {smile: 0.8, open: 0.35, width: 1}});
    const land = merge(base, {body: [0.1, 0, -0.05]});
    return [{t: at, pose: start}, {t: at + d * 0.55, pose: mid, ease: 'out'}, {t: at + d * 0.8, pose: land}, {t: at + d, pose: base, ease: 'out'}];
  },
  exit(a, prev) {
    const at = a.at, d = a.dur ?? 0.6;
    const p = X(prev, 'happy');
    const gone = merge(p, {pos: [prev.pos[0], prev.pos[1] - 2.8, 0], size: 0.3, body: [-0.12, 0, 0]});
    return [{t: at, pose: clone(prev)}, {t: at + d * 0.35, pose: merge(p, {body: [0.1, 0, -0.05]})}, {t: at + d, pose: gone, ease: 'inOut'}];
  },
  // expresión simple: surprise, happy, confused, focus, worried, joy, thumbs, present, facepalm...
  expr(a, prev) {
    const at = a.at, d = a.dur ?? 1.4;
    const p = X(prev, a.name, a.patch);
    const keys = [{t: at, pose: clone(prev)}, {t: at + (a.in ?? 0.32), pose: p, ease: a.name === 'surprise' ? 'back' : 'inOut'}, {t: at + d, pose: p}];
    if (!a.hold) keys.push({t: at + d + 0.4, pose: X(prev, 'neutral')});
    return keys;
  },
  wave(a, prev) {
    const at = a.at, n = a.times ?? 3, i = a.hand ?? 1, sgn = i === 1 ? 1 : -1;
    const base = X(prev, 'happy', {mouth: {smile: 0.9, open: 0.35, width: 1.1}});
    const up = (z) => withHand(clone(base), i, {p: [sgn * 1.3, 0.75, 0.4], r: [0, 0, sgn * z], ...handShape('open')});
    withHand(base, 1 - i, clone(EXPR.neutral.hand[1 - i]));
    const keys = [{t: at, pose: clone(prev)}, {t: at + 0.3, pose: up(-10), ease: 'out'}];
    for (let k = 0; k < n * 2; k++) keys.push({t: at + 0.3 + (k + 1) * 0.2, pose: up(k % 2 ? -10 : -40)});
    const end = at + 0.3 + n * 0.4;
    keys.push({t: end + 0.4, pose: X(prev, 'neutral')});
    return keys;
  },
  // señala un punto (x, y en espacio del personaje: 1 = borde del cuerpo)
  point(a, prev) {
    const at = a.at, d = a.dur ?? 1.4, to = a.to ?? [1.6, 0.3];
    const p = X(prev, 'point');
    withHand(p, to[0] >= 0 ? 1 : 0, aim(to));
    p.look = [Math.max(-1, Math.min(1, to[0] / 1.6)), Math.max(-0.8, Math.min(0.8, to[1] / 1.6))];
    p.head = [p.look[0] * 18, -p.look[1] * 10, -p.look[0] * 5];
    const keys = [{t: at, pose: clone(prev)}, {t: at + 0.35, pose: p, ease: 'out'}, {t: at + d, pose: p}];
    if (!a.hold) keys.push({t: at + d + 0.4, pose: X(prev, 'neutral')});
    return keys;
  },
  // toca un botón: apunta, empuja (el toque ocurre en at + 0.55) y festeja
  tap(a, prev) {
    const at = a.at, to = a.to ?? [1.4, 0];
    const i = to[0] >= 0 ? 1 : 0;
    const aimP = X(prev, 'point', {mouth: {smile: 0.6, open: 0, width: 0.9}});
    withHand(aimP, i, aim(to, 1.35));
    aimP.look = [to[0] / 1.6, to[1] / 1.6];
    aimP.head = [to[0] * 10, -to[1] * 6, 0];
    const push = clone(aimP);
    push.hand[i].p = aim(to, 1.65).p;
    push.hand[i].p[2] = 0.75;
    push.body = [0.06, -Math.sign(to[0]) * 4, 0];
    const after = X(prev, 'happy');
    after.look = aimP.look;
    return [{t: at, pose: clone(prev)}, {t: at + 0.35, pose: aimP, ease: 'out'}, {t: at + 0.55, pose: push, ease: 'linear'},
      {t: at + 0.75, pose: aimP}, {t: at + 1.2, pose: after}, ...(a.hold ? [] : [{t: at + 1.9, pose: X(prev, 'neutral')}])];
  },
  // tipea en un teclado imaginario adelante
  type(a, prev) {
    const at = a.at, d = a.dur ?? 1.6;
    const keys = [{t: at, pose: clone(prev)}];
    const base = X(prev, 'type');
    const n = Math.floor((d - 0.3) / 0.11);
    for (let k = 0; k <= n; k++) {
      const p = clone(base);
      p.hand[k % 2].p[1] += 0.07;
      p.hand[k % 2].p[2] -= 0.05;
      p.look = [Math.sin(k * 0.7) * 0.25, -0.7];
      keys.push({t: at + 0.3 + k * 0.11, pose: p, ease: 'linear'});
    }
    if (!a.hold) keys.push({t: at + d + 0.4, pose: X(prev, 'neutral')});
    return keys;
  },
  // chasquido de dedos ("lo automatizo"): el chasquido ocurre en at + 0.55
  snap(a, prev) {
    const at = a.at;
    const ready = X(prev, 'snapUp');
    const snap = clone(ready);
    snap.hand[1] = {...snap.hand[1], ...handShape('point'), curl: [0.2, 1, 1], thumb: 0.9, r: [0, -30, -40]};
    snap.body = [0.07, 0, 0];
    snap.lidU = [20, 20];
    const after = X(prev, 'happy');
    return [{t: at, pose: clone(prev)}, {t: at + 0.4, pose: ready, ease: 'out'}, {t: at + 0.55, pose: snap, ease: 'linear'},
      {t: at + 0.75, pose: merge(snap, {body: [-0.04, 0, 0.05]})}, {t: at + 1.2, pose: after}, ...(a.hold ? [] : [{t: at + 2, pose: X(prev, 'neutral')}])];
  },
  // salto de festejo con anticipación
  celebrate(a, prev) {
    const at = a.at;
    const crouch = X(prev, 'happy', {body: [0.13, 0, -0.1]});
    const jump = X(prev, 'joy');
    jump.pos = [prev.pos[0], prev.pos[1] + (a.height ?? 0.7), 0];
    jump.body = [-0.1, 0, 0];
    const land = X(prev, 'joy', {body: [0.12, 0, -0.08]});
    const keys = [{t: at, pose: clone(prev)}, {t: at + 0.18, pose: crouch}, {t: at + 0.5, pose: jump, ease: 'out'}, {t: at + 0.82, pose: land, ease: 'inOut'},
      {t: at + 1.05, pose: X(prev, 'joy')}, {t: at + 1.6, pose: X(prev, 'joy')}];
    if (!a.hold) keys.push({t: at + 2.1, pose: X(prev, 'neutral')});
    return keys;
  },
  // desbordado de tareas: mira para todos lados, tiembla
  overwhelmed(a, prev) {
    const at = a.at, d = a.dur ?? 2;
    const base = X(prev, 'worried');
    const keys = [{t: at, pose: clone(prev)}, {t: at + 0.3, pose: base, ease: 'back'}];
    const n = Math.floor((d - 0.3) / 0.28);
    for (let k = 0; k < n; k++) {
      const p = clone(base);
      const s = k % 2 ? 1 : -1;
      p.look = [s * 0.8, 0.2 - (k % 3) * 0.15];
      p.head = [s * 10, -3, s * 3];
      p.body = [0.02, s * 1.5, 0];
      keys.push({t: at + 0.3 + (k + 1) * 0.28, pose: p});
    }
    if (!a.hold) keys.push({t: at + d + 0.4, pose: X(prev, 'neutral')});
    return keys;
  },
  // gestos de presentador mientras habla: manos abiertas, enumerar, señalar arriba ("idea")
  explain(a, prev) {
    const at = a.at, d = a.dur ?? 4;
    const G = [
      (p) => withHand(p, 1, {p: [0.95, -0.05, 0.75], r: [-35, -20, -25], ...handShape('open')}),
      (p) => { withHand(p, 0, {p: [-0.85, -0.1, 0.7], r: [-35, 20, 25], ...handShape('open')}); return withHand(p, 1, {p: [0.85, -0.1, 0.7], r: [-35, -20, -25], ...handShape('open')}); },
      (p) => withHand(p, 0, {p: [-0.9, 0.2, 0.7], r: [0, 10, 10], ...handShape('point')}),
      (p) => withHand(p, 1, {p: [0.7, -0.35, 0.85], r: [-50, -10, -10], ...handShape('pinch')}),
    ];
    const keys = [{t: at, pose: clone(prev)}];
    let t = at + 0.35, k = (a.seed ?? 0);
    while (t < at + d - 0.5) {
      const p = X(prev, k % 3 === 2 ? 'neutral' : 'present', {look: [0, 0], head: [Math.sin(k * 1.7) * 7, -2, Math.sin(k * 2.3) * 4],
        mouth: {smile: 0.5, open: 0, width: 1}, brow: [[0.05 + (k % 2) * 0.04, 0.05], [0.05, -0.02]]});
      p.hand = clone(EXPR.neutral.hand);
      G[k % G.length](p);
      keys.push({t, pose: p}, {t: t + 0.9, pose: merge(p, {head: [p.head[0] * 0.6, 1, p.head[2]]})});
      t += 1.25 + (k % 2) * 0.35;
      k++;
    }
    keys.push({t: at + d, pose: X(prev, 'neutral')});
    return keys;
  },
  facepalm(a, prev) { return ACTIONS.expr({...a, name: 'facepalm', dur: a.dur ?? 1.4, in: 0.4}, prev); },
  think(a, prev) { return ACTIONS.expr({...a, name: 'confused', dur: a.dur ?? 1.6}, prev); },
  nod(a, prev) {
    const at = a.at;
    const p = X(prev, a.name || 'happy');
    const dn = merge(p, {head: [p.head[0], 10, p.head[2]]}), up = merge(p, {head: [p.head[0], -4, p.head[2]]});
    return [{t: at, pose: clone(prev)}, {t: at + 0.18, pose: dn}, {t: at + 0.36, pose: up}, {t: at + 0.54, pose: dn}, {t: at + 0.8, pose: p}];
  },
  shake(a, prev) {
    const at = a.at;
    const p = X(prev, a.name || 'confused', {mouth: {smile: -0.3, open: 0, width: 0.8}});
    const l = merge(p, {head: [-14, 2, 0]}), r = merge(p, {head: [14, 2, 0]});
    return [{t: at, pose: clone(prev)}, {t: at + 0.18, pose: l}, {t: at + 0.4, pose: r}, {t: at + 0.6, pose: l}, {t: at + 0.85, pose: p}];
  },
  lookAt(a, prev) {
    const p = clone(prev);
    p.look = a.to;
    p.head = [a.to[0] * 16, -a.to[1] * 8, -a.to[0] * 4];
    return [{t: a.at, pose: clone(prev)}, {t: a.at + (a.dur ?? 0.35), pose: p}];
  },
  // flota hasta (x, y) de la escena, inclinándose en la dirección del movimiento
  moveTo(a, prev) {
    const at = a.at, d = a.dur ?? 0.9;
    const dir = Math.sign(a.to[0] - prev.pos[0]);
    const mid = clone(prev);
    mid.pos = [(prev.pos[0] + a.to[0]) / 2, (prev.pos[1] + a.to[1]) / 2 + 0.15, 0];
    mid.body = [prev.body[0], -dir * 10, prev.body[2]];
    mid.look = [dir * 0.8, 0];
    const end = clone(prev);
    end.pos = [a.to[0], a.to[1], 0];
    return [{t: at, pose: clone(prev)}, {t: at + d * 0.5, pose: mid}, {t: at + d, pose: end, ease: 'out'}];
  },
  // fija un tamaño/posición sin animar (útil al empezar)
  place(a, prev) {
    const p = clone(prev);
    if (a.pos) p.pos = a.pos;
    if (a.size) p.size = a.size;
    if (a.spinY !== undefined) p.spinY = a.spinY;
    return [{t: a.at, pose: p, ease: 'linear'}];
  },
};

// Parpadeos naturales: cada 2,4 a 4,6 s, a veces dobles.
export function autoBlinks(total = 60, seed = 3) {
  const out = [];
  let r = seed;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  let t = 0.6 + rnd();
  while (t < total) {
    out.push(t);
    if (rnd() < 0.2) out.push(t + 0.24);
    t += 2.4 + rnd() * 2.2;
  }
  return out;
}

export function buildTimeline(actions = [], {start = 'neutral', pos = [0, 0, 0], size = 1, blinks, seed = 3} = {}) {
  const first = merge(EXPR[start] || EXPR.neutral, {pos, size});
  let keys = [{t: 0, pose: first}];
  const sorted = [...actions].sort((a, b) => a.at - b.at);
  for (const a of sorted) {
    const fn = ACTIONS[a.do] || ((x, prev) => ACTIONS.expr({...x, name: x.do}, prev));
    const prev = sample(keys, a.at);
    // descarta claves posteriores (la nueva acción manda desde acá)
    keys = keys.filter((k) => k.t < a.at);
    if (!keys.length) keys = [{t: 0, pose: prev}];
    keys.push(...fn(a, prev));
  }
  const bl = blinks ?? autoBlinks(120, seed);
  return (t, talk = 0) => {
    const p = idle(sample(keys, t), t, {blinks: bl});
    if (talk > 0.02) {
      p.mouth.open = Math.max(p.mouth.open, talk * 0.75);
      p.mouth.width = p.mouth.width * (1 - talk * 0.18);
      p.mouth.smile = Math.max(p.mouth.smile, 0.25);
      p.head[1] += Math.sin(t * 9) * talk * 2.5;
      p.brow = p.brow.map(([y, r]) => [y + talk * 0.04, r]);
    }
    return p;
  };
}
export {mix};
