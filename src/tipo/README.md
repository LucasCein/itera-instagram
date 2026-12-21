# "Tu negocio cambió. ¿Tu tecnología también?" — Reel tipográfico

24,5 s, 1080×1920, 60 fps. Composición `Tipografico`. Estética editorial / suiza: la tipografía es la protagonista
y las palabras en pantalla son las mismas que dice la voz.

| Escena | Frase | Recurso |
|---|---|---|
| 1 | Tu negocio cambió. | NEGOCIO cambia de peso (fuente variable) y se desarma; la O se vuelve un círculo violeta que tapa todo |
| 2 | Vendés / Cobrás / Respondés a las 23:00 | Cámara que baja por un afiche; reloj que avanza; zambullida en los dos puntos de 23:00 |
| 3 | Pero tus herramientas siguen igual. | Todo se queda quieto: grilla rígida de "igual" que aparece a saltos; la música se corta |
| 4 | ¿Tu tecnología también cambió? | Signo de pregunta gigante, "logía" en contorno que se rellena |
| 5 | Páginas web / Sistemas a medida / Automatización | Tres bloques de color entran como transición; "web" con escala sorpresa, SISTEMAS en grilla, cinta continua |
| 6 | Tecnología a la medida de cómo trabajás hoy. | Cinta métrica que estira "medida"; el punto de "hoy." crece y abre el cierre |
| 7 | Ítera. Escribinos. | Isotipo dibujado, servicios y botón |

```bash
# 1) voces: editar locucion/tipografico.json y pushear a la rama de trabajo (el workflow "Locuciones" las genera)
node scripts/tipo/plan.mjs          # tiempos de cada frase → src/tipo/plan.json (todo el video se acomoda solo)
python3 scripts/tipo/sound.py       # música + efectos + voz → public/tipo/sonido.wav
node scripts/tipo/frames.mjs 2 7.5  # fotogramas sueltos en out/tipo
node scripts/tipo/render.mjs        # out/tipo/itera-tu-negocio-cambio.mp4
```
