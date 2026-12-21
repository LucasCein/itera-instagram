// Exporta la física y los tiempos de "La máquina" para el diseño sonoro: node scripts/maquina/events.mjs > out/maquina/events.json
import {SIM, EV, TL, FPS, DURATION, T} from '../../src/maquina/sim.js';
const frames = SIM.frames.map((b) => (b ? [Math.round(b.x), Math.round(b.y), b.mode, b.c ? 1 : 0] : null));
console.log(JSON.stringify({fps: FPS, duration: DURATION / FPS, pop: T.pop, ev: EV, tl: TL, frames}));
