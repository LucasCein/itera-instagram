# «Tu negocio evolucionó. ¿Tu tecnología también?» — Reel tipográfico editorial (suizo)

23,5 s, 1080×1920, 60 fps. Composición `Evoluciono`. Sin fotos ni interfaces: solo tipografía, retícula,
bloques de color y formas geométricas de la marca (papel, tinta y violetas de Ítera; DM Sans, Instrument Serif, IBM Plex Mono).

| # | Composición | Recurso |
|---|---|---|
| 1 | Tu negocio *evolucionó.* | "evolucionó." crece desde un punto y empuja el bloque; "negocio" cambia de peso |
| 2 | ¿Tu tecnología también? | Un bloque de papel sube y empuja todo; "tecnología" se tipea en monoespaciada gris (vieja); "también?" llega en tren |
| 3 | Antes / Ahora | Una línea corta la pantalla; Manual→Desorden→Planillas (letras que se mezclan) vs. Automático/Control/Sistemas; lo violeta (Ahora) va ganando espacio hasta llenar todo |
| 4 | TIEMPO perdido → recuperado | Reloj geométrico; se tacha "perdido" y la aguja rebobina revelando "recuperado." |
| 5 | Adaptarte a un sistema → Un sistema que se adapta a vos | La caja aprieta "TU NEGOCIO"; después se agranda a su medida; las palabras se reacomodan |
| 6 | Hacemos webs / tiendas online / sistemas a medida / automatizaciones | Cuatro bloques de color, cada uno entra distinto |
| 7 | Isotipo | Las dos piezas del logo se encastran con golpe |
| 8 | Evolucioná tu tecnología. | Servicios, botón "Escribinos por DM", @iteraconsultora |

```bash
python3 scripts/evoluciono/sound.py           # música y efectos sintetizados → public/evoluciono/sonido.wav
node scripts/evoluciono/frames.mjs 2 9.5      # fotogramas sueltos → out/evoluciono
node scripts/evoluciono/render.mjs            # out/evoluciono/itera-evoluciono.mp4 (~2 min)
```
