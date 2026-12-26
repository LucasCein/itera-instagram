# Memoria de cada pieza

`historial-contenidos.json` es el registro único (los tres formatos, campo `turno`). `node scripts/contenido/memoria.mjs` completa solo lo que se
puede leer del repo: id, fechas, locución, descripción, portada, revisión y estado. No inventa: lo que no sabe queda en `null`.

**Campos.** `id` · `creado` · `fecha` (prevista) · `publicado` (la real, de `published.md`) · `titulo` · `pilar` · `serie` · `seccion` · `formato` ·
`proposito` · `objetivo` · `publico` · `servicio` (tema) · `concepto` · `gancho` · `tipoGancho` · `mensaje` · `guion` (dinámico o pausado) · `locucion` (lo que se dice) · `descripcion` · `estilo` ·
`tecnica` · `direccionArtistica` · `ritmo` · `duracion` · `voz` · `personaje`/`caso` · `musica` · `recursos` · `cierre` · `cta` · `puntaje` ·
`relacion` (id de otra pieza) · `estado` · `revision` · `metricas`.

**Estados** (`node scripts/contenido/estado.mjs` muestra los próximos 14 días y qué falta):
`idea` → `aprobado` (puntaje ≥ 70 y en el plan) → `produccion` → `revision` → `corregido` → `listo` → `programado` (en `main`) → `publicado` → `evaluado`
(con métricas de 7 días). `descartado` si no llegó al nivel.

Los números de rendimiento no van acá porque el repo es público: ver `metricas.md`.

## Reglas contra la repetición

`historial-contenidos.json` registra de cada pieza: fecha, estilo audiovisual, servicio, público objetivo, objetivo de
marketing, propósito, serie, cierre, ritmo, duración, concepto creativo, gancho, mensaje principal, estructura narrativa, dirección artística, música, llamada a
la acción, referencias utilizadas y archivo final.

- No repetir dos días seguidos: serie, tipo de gancho, técnica, ritmo ni estilo de música. No repetir tres seguidos: estilo ni cierre.
- No usar el mismo estilo principal más de dos veces consecutivas.
- No repetir el mismo mensaje comercial dentro de las últimas diez publicaciones.
- No repetir ganchos ni composiciones recientes.
- No reutilizar el mismo storyboard cambiando solo el texto.
- No usar siempre el mismo tipo de música: marketinera, que pegue con el video y nunca tape la voz (ver «Música y mezcla» en el estándar).
- No promocionar constantemente el mismo servicio.

Solo se exceptúa una campaña deliberada de varias piezas relacionadas, con el motivo escrito en el campo `excepcion`.
El control automático compara campos y textos; que dos storyboards no se parezcan se juzga mirando los videos.

## Planificación

Mantener siempre una planificación móvil de 30 días en `planificacion.json`, con conceptos, estilos, servicios y
públicos distintos. Es una guía: si aparece una idea mejor, se cambia.

`CALENDARIO.md` junta los tres formatos y cuenta de qué trata cada Reel, para que publicaciones e historias lo acompañen desde otro ángulo (Lucas,
26/12/2026). Si cambia el tema o la fecha de un Reel: `node scripts/contenido/revisar-feed.mjs`, y revisar lo que lo acompañaba (`relacion`).
