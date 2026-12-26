# Historias

Pedido de Lucas del 26/12/2026 (01:27). Son para estar cerca, conversar y abrir la puerta a una consulta. Números en `config.json` → `historias`.

## Cuándo y cuánto

- De tres a seis por día, a las 9:00, 12:00 y 19:00. Mejor tres buenas que seis de relleno. En feriados, livianas.
- Mezcla de la semana: 25 % útil, 25 % interacción, 25 % proyectos y detrás de escena, 20 % venta, 5 % marca.
- No todos los días son iguales. Dos o tres veces por semana, una **secuencia** de dos a cuatro con principio y final (campo `secuencia`):
  comercial (situación → cuenta → propuesta), educativa (problema → pasos → algo para copiar) o de confianza (cómo se hizo).

| Día | Reel | Feed, 19:00 | Historias, idea de arranque |
|---|---|---|---|
| lun | transformación | carrusel educativo | pregunta corta, adelanto del carrusel |
| mar | humor | | secuencia útil, detrás de escena |
| mié | educación | proyecto | demostración, secuencia comercial |
| jue | automatización | | comparación, A o B |
| vie | emocional | publicidad conceptual | comunidad, un proyecto |
| sáb | impacto | humor, si hay | livianas |
| dom | libre | | resumen, pregunta para la semana |

Es una guía: manda `planificacion.json` (los Reels ya tienen su propio plan) y lo que esté pasando.

## Cómo son

- Alternar **diseñadas** (tipografía, collage, ticket, cartel) y **naturales** (una foto y dos renglones, una captura). Nunca tres seguidas del mismo estilo.
- 1080×1920. Arriba 250 px y abajo 340 px libres: ahí van el nombre de la cuenta y la barra para responder.
- Una sola idea, se entiende en tres segundos. El logo no hace falta en todas.
- **Nada de botones, encuestas o cajas dibujadas:** la gente los toca y no pasa nada. Las que salen solas invitan a contestar por mensaje («con una letra»).
- Detrás de escena: solo lo que pasó de verdad. Lo demás se dice: «de ejemplo», «datos ficticios».
- Venta: variar el ángulo y no ofrecer nada gratis, descuentos ni condiciones que Lucas no haya autorizado.

## Con sticker (a mano)

La API de Instagram no permite stickers, encuestas, enlaces ni música en historias. Hasta dos por semana se preparan con el lugar libre y el campo `sticker`
en su ficha (qué sticker, dónde y qué texto). `render.mjs` las deja en `/tmp/manuales/`, no en la cola: se le pasan a Lucas con la instrucción y él decide.
Las automáticas siguen siendo la base (Lucas, 22/12).

## Producción

1. Ficha en `historias/DIA.json`: `cuando`, `tipo`, `titulo`, `estilo`, `objetivo` y, si van, `secuencia`, `relacion`, `cta`, `sticker`.
   Ese archivo es la memoria de las historias; no se copian al historial general para no tapar los Reels.
2. Diseño en `src/feed/historias/semana-NN.tsx` (clave `DIA/hN`), sumado en su `index.ts`. Fotos: `scripts/feed/fotos.sh nombre=ID`.
3. `node scripts/feed/render.mjs historias DIA… --previa`, mirar `/tmp/hoja.jpg`, corregir.
4. `revisar-feed.mjs DIA` y `--aprobar`, igual que las publicaciones. Las de una secuencia salen en orden y en el mismo horario.

## Destacadas y fijadas

Portadas en `destacadas/` (`scripts/feed/destacadas.sh`): un objeto real recortado por tema, sin texto. Se cargan a mano desde el celular.

| Destacada | Qué guardar | Qué no |
|---|---|---|
| Nosotros | quiénes son Lucas y Gastón, cómo se trabaja | biografías largas |
| Proyectos | KHAM, Ceyba, Curnuta, PulsePadel: una por proyecto | capturas viejas |
| Servicios | página, tienda, sistema, automatización | precios |
| Automatización | «El mismo pedido», «Diez minutos por día» | tecnicismos |
| Clientes | esperar a tener comentarios reales y con permiso | testimonios armados |
| Contacto | WhatsApp, zona, cómo empezamos | |

Entre seis y doce historias en cada una; revisar una vez por mes. **Fijadas en el perfil**, tres que respondan qué hacen, qué hicieron y por qué seguirlos:
el Reel de KHAM, el carrusel de Ceyba y «El cliente fantasma». Cambiarlas cuando las métricas muestren otras mejores.
