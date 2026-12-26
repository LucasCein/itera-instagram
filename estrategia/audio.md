# Voz, música y sonido

**Narración (campo `voz`).** `off`: voz en off argentina, lo habitual. `dialogo`: hablan los personajes. `sin-voz`: imagen, música y efectos, cada
tanto y si se entiende igual. También una narración de cine o un relato en primera persona. La voz cambia con el video: velocidad, distancia y
humor se piden en `locucion/<x>.json`. No siempre el mismo tono de locutor.

**Origen.** Voz Gemini (gratis, 10 por día), música compuesta acá, efectos sintetizados. Nada de temas ni memes ajenos.

**Efectos.** Cada uno responde a algo que se ve. No repetir en dos videos seguidos el mismo golpe, whoosh o campanita.

## Música y mezcla (Lucas, 25/12/2026: «bien marketinera, que pegue con los videos, que no haga tanto quilombo»)

Lucas pidió música del estilo de la que se usa para marketing en TikTok, siempre de fondo: «nunca tiene que ser más fuerte que la
voz». Reemplaza a la música sin ritmo del 22/12.

- Se compone acá con `itera3d/musica.py` (10 estilos: beat, funk, lofi, tech, curioso, acustico, latino, emotivo, jazz, fanfarria).
  No se usan temas de TikTok ni ajenos: su biblioteca comercial solo sirve dentro de TikTok. Se puede sumar un estilo nuevo.
- El estilo se elige por la emoción del video y no se repite dos días seguidos ni en los dos turnos del mismo día. La música sube
  cuando llega la solución o el giro y se calla justo antes del remate (`partes` y `frenos`, anotados en `scripts/estudio/musica_reels.py`).
- Mezcla con `scripts/estudio/mezclar.py`: la música baja sola antes de cada frase. La voz queda **al menos 18 dB** por encima en la
  zona de las palabras; el programa lo mide y baja la música si hace falta. No pasar `loudnorm` a la mezcla.
- Sin zumbidos, aire ni ruido de ambiente constante. Los efectos acompañan una acción concreta y van bajos.
- 19:00: `scripts/pro/sound.mjs` usa las bases `public/music/base-*.mp3` (se rehacen con `scripts/estudio/bases.py`); el JSON puede
  elegir una con `"base"`. Instrumentos: `apt install fluidsynth fluid-soundfont-gm musescore-general-soundfont-small`.
