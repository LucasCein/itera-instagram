# Personajes 3D de Ítera: Loop y el presentador

Dos personajes 3D hechos con Three.js (gratis, render local) que comparten el mismo rig y la misma biblioteca de animaciones.
Se construyen una sola vez y se reutilizan en todos los videos, siempre con la misma apariencia.

- **Loop** (`rig/loop.js`): la mascota. Criatura de vinilo violeta, ojos grandes, manos flotantes y el isotipo de Ítera como mechón.
- **Presentador** (`rig/host.js`): versión 3D del presentador original (`src/Character.tsx`): pelo con jopo, barba corta, camisa violeta con escote en V e isotipo en el pecho.

## Usarlos en un video

```tsx
import {Loop3D} from '../loop/Loop3D';

<Loop3D who="loop" width={1080} height={1200} talk={talk}
  actions={[{do: 'enter', at: 0}, {do: 'wave', at: 0.8}, {do: 'tap', at: 2.5, to: [1.4, 0.3]}]} />
```

- `who`: `'loop'` o `'host'`.
- `actions`: lista de acciones con su momento en segundos (`at`). Cada acción vuelve sola a la pose neutral salvo que tenga `hold: true`.
- `talk`: 0..1 con el volumen de la voz (sincronía labial + cabeceo + cejas).
- `cam`: `[x, y, z, mirarX, mirarY, mirarZ, fov]`. El canvas es transparente: va sobre cualquier fondo.
- Encima de eso siempre hay respiración, balanceo y parpadeos naturales.

## Acciones (`rig/anim.js`)

| Acción | Qué hace | Parámetros |
|---|---|---|
| `enter` / `exit` | Entra con rebote / se va | `from: 'bottom'|'left'|'right'` |
| `wave` | Saluda | `times`, `hand` (0 izq., 1 der.) |
| `point` | Señala un punto | `to: [x, y]` (1 = borde del cuerpo), `dur`, `hold` |
| `tap` | Toca un botón (el toque cae en `at + 0.55`) | `to: [x, y]` |
| `type` | Tipea en un teclado | `dur` |
| `snap` | Chasquido "lo automatizo" (en `at + 0.55`) | |
| `celebrate` | Salto de festejo | `height` |
| `overwhelmed` | Desbordado de tareas | `dur` |
| `facepalm`, `think`, `nod`, `shake` | Reacciones | |
| `explain` | Gestos de manos mientras habla | `dur` |
| `lookAt` | Mira un punto | `to: [x, y]` |
| `moveTo` / `place` | Se desplaza / se ubica | `to`, `pos`, `size`, `spinY` |
| `expr` | Cualquier expresión | `name`: neutral, happy, surprise, confused, focus, point, present, worried, joy, thumbs, type, facepalm |

Las expresiones están en `rig/poses.js` y son independientes del personaje: ojos (mirada, pupila, párpados, inclinación),
cejas, boca (sonrisa, apertura, ancho, asimetría), cabeza, cuerpo (squash & stretch) y manos (posición, rotación, dedos).

## En los Reels diarios

`scripts/daily.mjs` rota el formato del Reel premium: `loop`, `pantalla`, `presentador`, `duo`, `pantalla`, `loop`.
- `presentador`: el presentador 3D abre y cierra hablando.
- `loop`: Loop abre (saluda y habla), cierra tocando el botón y se asoma en 2 escenas del medio reaccionando.
- `duo`: el presentador habla y Loop lo acompaña; Loop se asoma en 1 escena del medio.
- `pantalla`: sin personajes.

El render necesita WebGL: `--gl=swangle` (ya está en daily.mjs). Vista de prueba: composición `LoopPreview`.
