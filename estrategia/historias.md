# Historias

Pedidos de Lucas del 26/12/2026 (01:27 y 08:11) y **la optimización del 27/12 (23:49), que manda donde difieran**. Son para estar cerca, conversar, mostrar lo que hacemos y abrir la
puerta a una consulta. Pueden vender más que el feed. Mezcla común con las publicaciones: `publicaciones.md`. Números en `config.json` → `historias`.

## Cuándo y cuánto

- **Tres o cuatro por día**, a las 9:00, 12:00 y 19:00. Dos o tres si hay poco para contar. Cinco o seis solo con una secuencia, una demostración o un lanzamiento.
  Sin relleno: si una no tiene función (conversar, demostrar, dar confianza o conseguir una consulta), no va.
- Todos los días hay al menos una que invita a responder (`participa`) o a consultar (`venta`).
- **Tres o cuatro días por semana, una secuencia comercial** (campo `secuencia`): problema → solución posible → demostración concreta → invitación. No siempre en
  ese orden: también puede empezar por la demostración, por una pregunta o por el error. Los otros días, una sola historia comercial directa.
- **Cada secuencia comercial le habla a un rubro distinto** (restaurantes, consultorios, cabañas…) y arranca por curiosidad o por algo que le pasa a esa persona, no por el servicio.
  Rotar también encuesta o pregunta, detrás de escena, curiosidad, consejo, comparación, demostración, opinión y pregunta frecuente.

| Día | Reel | Feed, 19:00 | Historias, idea de arranque |
|---|---|---|---|
| lun | según el plan | necesidades o atracción | pregunta corta · función de un proyecto · **secuencia comercial** |
| mar | | | grabación de pantalla · humor con el tema del Reel · A o B |
| mié | | autoridad | cómo se resolvió algo · **secuencia comercial** |
| jue | | | comparación manual y automática · pregunta · consulta directa |
| vie | | venta o atracción | **secuencia comercial** con demostración · elegir entre dos diseños |
| sáb | | atracción, si hay | dos o tres, livianas |
| dom | | | un proyecto de cerca · pregunta para la semana |

Es una guía: manda `planificacion.json` y lo que esté pasando.

## Cómo son

- Alternar **diseñadas** (tipografía, collage, ticket, cartel) y **naturales**: grabación de pantalla de un proyecto real, una captura con dos renglones, un antes y después,
  una decisión de diseño, una pregunta corta. Al menos una natural por día. Nunca tres seguidas del mismo estilo.
- 1080×1920. Arriba 250 px y abajo 340 px libres: ahí van el nombre de la cuenta y la barra para responder. Una sola idea, se entiende en tres segundos.
- **Nada de botones, encuestas o cajas dibujadas:** la gente los toca y no pasa nada. Las que salen solas invitan a contestar por mensaje («con una letra»).
- Nada inventado: ni actividades, ni conversaciones, ni «recién terminamos». Los chats y pedidos de muestra dicen «de ejemplo». Ninguna depende de que Lucas o Gastón aparezcan.
- Con un Reel: no se repite, se sigue. El Reel cuenta la compra abandonada; la historia pregunta dónde abandonan ellos y muestra cómo lo resuelve una tienda real.

**Invitaciones que sirven** (variarlas): «¿Te pasa algo parecido en tu negocio?», «¿Querés saber cómo podrías resolverlo?», «Contanos cómo gestionás hoy tus pedidos», «¿Qué
mejorarías de tu página?», «Escribinos y vemos qué solución se adapta a tu negocio», «¿Te gustaría implementar algo así?». Nunca descuentos, diagnósticos gratis, garantías ni
condiciones que Lucas no haya autorizado.

## En video

Instagram acepta historias en video (MP4 H.264, de 3 a 60 segundos) y salen solas igual que las imágenes. Se usan para grabaciones de pantalla:

1. Recorrido en `scripts/feed/recorridos/<nombre>.mjs`: se navega la página pública como un visitante. Sin cargar datos de nadie ni terminar compras.
2. `node scripts/feed/grabar.mjs <nombre> 390 620` y mirar los cuadros.
3. Componente en `VIDEOS` de la tanda, con renglones que aparecen, y `"video": true` en la ficha. Entre 8 y 15 segundos, música baja; se entiende sin sonido.

## Con sticker (a mano)

La API de Instagram no permite stickers, encuestas, enlaces ni música de la app. Hasta dos por semana, cuando la función nativa suma de verdad (encuesta, caja de preguntas,
votación), se preparan con el lugar libre y el campo `sticker` en su ficha (qué sticker, dónde y qué texto). `render.mjs` las deja en `/tmp/manuales/`, no en la cola: se le
pasan a Lucas con la instrucción y él decide. Las automáticas siguen siendo la base (Lucas, 22/12) y la semana tiene que funcionar sin las manuales.

## Producción

1. Ficha en `historias/DIA.json`: `cuando`, `categoria`, `problema`, `rubro`, `titulo`, `estilo`, `objetivo`, `concepto` y, si van, `secuencia`, `participa`, `relacion`, `cta`, `video`, `sticker`, `espera`.
   `problema` y `rubro` salen de `config.json` → `memoria`. Se planifican 14 días y se producen por semana: lo que tiene ficha y no archivo figura como «idea» en el calendario.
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
