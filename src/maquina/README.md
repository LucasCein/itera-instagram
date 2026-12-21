# "La máquina": Reel publicitario de Ítera

21 s, 1080×1920, 60 fps, H.264 + AAC. Composición `LaMaquina` (`src/Root.tsx`).

**Idea:** son las 3:12 AM y entra un pedido. La notificación se convierte en una bolita violeta (el pedido)
que recorre una máquina casera de Rube Goldberg, hecha con objetos de todos los días: lo anota, descuenta
stock (dominó), hace la factura (sello), le avisa al cliente (timbre + avión de papel) y lo cobra (embudo +
caja registradora). Termina adentro del mate de alguien que duerme. La cámara se aleja, amanece, entra por la
ventana y cierra con "Tu negocio puede trabajar mientras dormís."

**Dirección de arte:** ilustración plana de taller casero, cinta de papel con marcador, paleta cálida
(crema, terracota, mostaza, verde petróleo). El violeta de la marca aparece solo en el pedido, para que el ojo
lo siga. Plano secuencia vertical: la cámara baja siguiendo la bolita, sin cortes.

| Archivo | Qué hace |
|---|---|
| `sim.js` | Física real de la bolita (gravedad, rampas, rebotes, rodado) y línea de tiempo. Todo se sincroniza con estos eventos. |
| `parts.tsx` | Cada estación: rampas-objeto, dominó, cartel de stock, sello, timbre, avión, embudo, caja, mate, personaje, ventana. |
| `Maquina.tsx` | Cámara (resorte + alejamiento + zambullida por la ventana), gancho del teléfono, textos y cierre. |
| `style.ts` | Paleta, fuentes (Permanent Marker, licencia Apache 2.0, en `public/fonts`) y curvas. |
| `scripts/maquina/sound.py` | Música y efectos 100 % sintetizados a partir de los eventos de la física (sin licencias de terceros). |

Para mover una rampa, cambiá `RAMPS` en `sim.js`: la física, la cámara, las etiquetas y el sonido se recalculan solos
(revisá con fotogramas que nada quede tapado).

```bash
npm ci
node scripts/maquina/events.mjs > out/maquina/events.json
python3 scripts/maquina/sound.py out/maquina/events.json public/maquina/sonido.wav   # necesita numpy
node scripts/maquina/frames.mjs 1.2 6.5 14.9      # fotogramas sueltos en out/maquina (SAFE=1 muestra la zona segura)
node scripts/maquina/render.mjs                   # out/maquina/itera-la-maquina.mp4 (~2 min con 4 núcleos)
```
Sin acceso a remotion.media, anteponé `BROWSER=/ruta/a/chrome-headless-shell`.
