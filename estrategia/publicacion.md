# Preparar y publicar

**En la cola:** `queue/DIA/` con `reel.mp4`, `reel.txt`, `portada.jpg` y `calidad.json`, en `main` al menos un día antes. `daily.mjs` publica a las
12:00; hay dos horarios de respaldo y la tarea de Claude, y `published.md` evita repetir. Nada se publica en una cuenta o plataforma que Lucas no
haya autorizado: hoy, solo Instagram (`iteraconsultora`).

**Portada** (Lucas, 26/12/2026: «ponérselas a los videos siempre»). `historias/portadas.json` + `node scripts/portada.mjs DIA`: el mejor cuadro del
video, un título de dos a cinco palabras que dé curiosidad, siempre en el mismo lugar, y letra según el mundo del video. En el perfil se recorta
arriba y abajo: lo importante va al centro. Mirarla en chico.

**Texto.** Primera línea con gancho, hasta 125 caracteres, que no repita la portada; amplía la idea; cierra según `cierre`; hasta cinco hashtags, que
cambian con el tema. Pocos emojis y nada de frases de folleto.

**Otras plataformas.** El mismo archivo sirve para TikTok y Shorts (9:16, zonas seguras de las tres, sin marcas de agua). `node
scripts/contenido/plataformas.mjs DIA` escribe `tiktok.txt` y `shorts.txt`. TikTok lo sube Lucas a mano; Shorts espera a que exista el canal
y él lo autorice.

**Si algo falla.** Portada rechazada: sale sin portada. Reel rechazado en la revisión: no sale. Corrida cortada: la de respaldo sigue desde lo que
falta. Volver a dos Reels: variable `REELS_POR_DIA=2`. Reglas anteriores: `/mnt/project-files/respaldos/` y el historial de git.

## Fechas festivas e historias (Lucas, 22/12/2026)

- Lucas quiere que se juegue con las fechas festivas: Reel, imagen e historias del día tienen que hablar de la fecha.
  La imagen festiva se hace con escenas propias (`Festiva` + `historias/festivas.json`) o en collage
  (`FestivaCollage` + `scripts/estudio/festivas_recortes.py`) y va en `queue/DIA/post.jpg`.
- Dos historias por día (`historias/DIA.json` + `node scripts/historias.mjs DIA --foto`), como imágenes (Lucas no las quiere en video).
  Se publican solas, sin stickers (Lucas, 22/12): `queue/DIA/historia1.jpg` a las 12:00 y `historia2.jpg` a las 19:00.
  Cada una se ve completa sin sticker ni hueco vacío; una puede invitar a responder por mensaje y la otra es útil, de marca o de la fecha. No repetir idea ni fondo de los días previos.
- **Imagen diaria e historias (Lucas, 22/12):** siguen la misma mezcla de «Comunidad antes que venta». De cada 7 imágenes, como
  mucho 2 venden; las demás son una frase que un comerciante compartiría, una idea para guardar, humor o un dato útil. De las dos
  historias del día, como mucho una habla de Ítera. Nunca repetir el tema del Reel del mismo día.
