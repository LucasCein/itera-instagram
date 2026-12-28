# Historias

Para estar cerca, conversar, mostrar lo que hacemos y abrir la puerta a una consulta. Comparten con las publicaciones la mezcla, la idea, los proyectos, los
lenguajes visuales y la revisión: están en `publicaciones.md` y no se repiten acá. Los números, en `config.json` → `historias`.

## Cuándo y cuánto

- **Tres o cuatro por día**, a las 9:00, 12:00 y 19:00. Dos si hay poco para contar; cinco o seis, solo con una secuencia que lo valga. Si una no tiene función, no va.
- Cada día, al menos una que invite a responder (`participa`) o a consultar, y al menos una **natural**: una captura con dos renglones, una grabación de pantalla, una decisión de diseño.
- **Tres o cuatro días por semana, una secuencia comercial** (`secuencia`): un problema, cómo se resuelve, la demostración y la invitación, en el orden que mejor
  cuente. Cada una le habla a un rubro distinto y arranca por algo que le pasa a esa persona, no por el servicio.
- Acompañan al Reel o a la publicación del día desde otro lado: el Reel cuenta la compra abandonada, la historia pregunta dónde abandonan los suyos.

## Cómo son

- 1080×1920. Libres 250 px arriba y 340 abajo. Una idea, que se entienda en tres segundos.
- **Nada de botones, encuestas o cajas dibujadas:** la gente los toca y no pasa nada. Se invita a contestar por mensaje («con una letra»).
- Nada inventado: ni actividades, ni conversaciones, ni «recién terminamos». Lo de muestra dice «de ejemplo».
- Las invitaciones cambian: «¿Te pasa algo parecido?», «¿Qué mejorarías de tu página?», «Contanos cómo tomás hoy los pedidos», «Escribinos y vemos qué se adapta a tu negocio».

## En video

De 8 a 15 segundos (Instagram acepta de 3 a 60), música baja, se entiende sin sonido. Van en `VIDEOS` de la tanda, con `"video": true` en la ficha. Dos caminos:

- **Grabación de un proyecto real:** recorrido en `scripts/feed/recorridos/`, sin cargar datos de nadie ni terminar compras, y `node scripts/feed/grabar.mjs <nombre> 390 620`.
- **Interfaz animada** de ejemplo, hecha en Remotion: cada movimiento explica algo.

## Con sticker (a mano)

La API no permite stickers, encuestas ni enlaces. Hasta dos por semana, si la función nativa suma de verdad, se preparan con el lugar libre y el campo `sticker` (cuál, dónde y qué
texto). `render.mjs` las deja en `/tmp/manuales/` y se le pasan a Lucas. La semana tiene que funcionar sin ellas.

## Producción

1. Ficha en `historias/DIA.json` (es también su memoria). Se planifican 14 días y se producen por semana; lo que tiene ficha y no archivo figura como «idea».
2. Diseño en `src/feed/historias/semana-NN.tsx` (clave `DIA/hN`), sumado en su `index.ts`.
3. `node scripts/feed/render.mjs historias DIA… --previa`, mirar, corregir, y aprobar igual que las publicaciones.

## Destacadas y fijadas

Las lleva el hilo del perfil; se cargan a mano desde el celular. Portadas en `destacadas/`: un objeto real por tema, sin texto. Van Nosotros, Proyectos, Servicios, Automatización y Contacto;
«Clientes» espera a tener comentarios reales y con permiso. Fijadas: tres que respondan qué hacen, qué hicieron y por qué seguirlos.
