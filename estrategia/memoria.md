# Memoria de cada pieza

`historial-contenidos.json` es el registro único de los tres formatos (campo `turno`). `node scripts/contenido/memoria.mjs` completa lo que se puede leer del repo; lo que
no sabe queda en `null`. Los números de rendimiento no van acá porque el repo es público: ver `metricas.md`.

**Qué se guarda.**
- *Qué es:* `id` `fecha` `publicado` `titulo` `categoria` `objetivo` `rubro` `problema` `beneficio` `emocion` `serie` `seccion` `formato` `proposito` `publico` `servicio` `relacion`.
- *Qué cuenta:* `concepto` `gancho` `tipoGancho` `mensaje` `narrativa` `guion` `locucion` `descripcion` `cierre` `cta` `solucion`.
- *Cómo se ve y suena:* `lenguaje` `secundarios` `tecnica` `direccionArtistica` `escenario` `camara` `transicion` `ganchoVisual` `personaje` `ritmo` `duracion` `voz` `musica` `recursos` `referencias`.
- *Cómo va:* `puntaje` `apuesta` (`probado`, `variacion`, `nuevo`) `estado` `revision` `resultado` (a los 7 días: por encima, en la mediana o por debajo de su categoría).

**Estados** (`estado.mjs` muestra los próximos 14 días): `idea` → `aprobado` → `produccion` → `revision` → `listo` → `programado` (en `main`) → `publicado` → `evaluado`. `descartado` si no llegó.

## Contra la repetición

**60 días de memoria editorial** (Lucas, 27/12/2026; números en `config.json`, sección `memoria`). `problema` sale de una lista única. **Son error:** un problema que vuelve antes de
21 días, que sale más de 3 veces en 60 o que vuelve sin `distinto` (qué idea nueva aporta), y un concepto, gancho o mensaje casi igual a otro. El mismo mensaje con otro personaje, rubro, voz
o color no es original.

**Son avisos, no prohibiciones:** repetir seguido lenguaje, técnica, ritmo, formato, emoción, tipo de gancho, cierre, música o rubro. El aviso obliga a mirar los dos videos juntos y decidir. No
hay rotación mecánica: si la misma forma es la mejor y se ven distintos, queda.

## Planificación

`planificacion.json` cubre siempre 30 días y es una guía: si aparece una idea mejor, se cambia. `CALENDARIO.md` junta los tres formatos y cuenta de qué trata cada Reel. Si cambia el tema o
la fecha de un Reel: `node scripts/contenido/revisar-feed.mjs` y revisar lo que lo acompañaba (`relacion`).
