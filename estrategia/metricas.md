# Métricas y aprendizaje

**Cómo se juntan.** `scripts/metricas.mjs` corre con la publicación diaria y guarda una foto de cada pieza a las 24 h, 72 h y 7 días, y una de la
cuenta por día. Usa el permiso que ya tenemos y no cuesta nada. Si falla, la publicación sigue igual. El repo es público: los números se guardan
cifrados en `metricas/` y solo se abren con la clave que está en los archivos del proyecto (`/mnt/project-files/metricas/clave-privada.pem`).

**Cómo se leen.** `node scripts/metricas-leer.mjs` arma la tabla en `/mnt/project-files/metricas/` y la cruza con categoría, objetivo, rubro, emoción, serie, formato, técnica,
ritmo, duración y tipo de gancho del historial.

**Publicaciones e historias.** Después, `node scripts/metricas-feed.mjs` escribe `resumen-feed.md`: guardados y envíos por tipo y estilo, abandonos por historia
y cuánta gente llega al final de cada secuencia. Las historias solo se pueden medir mientras están vivas (24 h).

| Se mira | Cuenta | Para |
|---|---|---|
| Envíos | compartidos ÷ alcance | atracción |
| Guardados | guardados ÷ alcance | necesidades |
| Retención | tiempo promedio ÷ duración, y cuántos se van antes de los 3 s | todos |
| Conversación | comentarios ÷ alcance | atracción |
| Seguidores y visitas al perfil | del día, de toda la cuenta | autoridad |
| Consultas y ventas | las cuenta Lucas | autoridad, venta |

**Límites.** Instagram no entrega por Reel el alcance en no seguidores, la curva de retención ni los seguidores ganados: el primero y el último se
miran por día y para toda la cuenta. Las consultas no se pueden contar solas. Lo que falta se escribe «sin dato»; no se estima.

**Qué deja leer hoy la conexión** (27/12/2026, Lucas renovó la clave): vistas, alcance, tiempo promedio, cuántos pasan antes de los 3 segundos, guardados,
envíos, comentarios y visitas al perfil, para Reels, publicaciones e historias.

**Cómo se decide.** A las 24 h se mira si algo está roto, a las 72 h cómo arrancó, a los 7 días se evalúa contra el objetivo de su categoría. Se comparan
medianas y hacen falta al menos cinco videos de un grupo para sacar una conclusión. Lo que tuvo publicidad se analiza aparte. Los domingos: qué
repetir con otra idea, qué cambiar, qué probar. Los cambios de `config.json` se anotan acá abajo con fecha y motivo.

**Revisión semanal (domingos).** En este orden: consultas y clientes que cuente Lucas, visitas al perfil y a la web, seguidores nuevos, y recién después
retención, envíos y alcance. Sale con cuatro cosas: qué se repite con otra idea, qué se cambia, qué se prueba (cerca del 20 %) y qué falta en la
mezcla. Se completa `resultado` en el historial. Con pocas vistas se anotan señales, no conclusiones; lo que no se sabe va «sin dato».

## Decisiones tomadas con datos

- 26/12/2026: publicaciones a las 19:00 e historias en tres horarios, por criterio; se revisa con datos a fin de enero.
- 26/12/2026: porcentajes iniciales pedidos por Lucas. Todavía no hay datos propios suficientes.
- 27/12/2026, primer análisis semanal (capturas que pasó Lucas, todo orgánico): los Reels de estudio juntan bastante más vistas que los de plantilla y que las
  imágenes; se confirma dejar un solo Reel por día. «Qué pasa cuando tocás Pagar» arrancó muy por encima del resto. Es un solo caso: no se concluye, se prueba
  otro «qué pasa detrás de algo que todos hacemos» con idea y dibujo distintos («Adentro del QR», 17/1). Si también anda, pasa a ser sección fija.
- 27/12/2026, primeros números completos (30 Reels, 70 seguidores; con tan pocas vistas son señales, no conclusiones): los de estudio pierden entre el
  50 % y el 62 % antes de los 3 segundos y los de plantilla, sobre todo entre el 60 % y el 90 %. Casi nadie guarda ni envía. Lucas: «Pongamos enfoque en la retención
  siempre. Y conseguir eso.» → nace `visualizaciones.md`, piso de 16 en gancho y retención, y siete arranques rehechos (29/12, 31/12, 2/1, 3/1, 11/1, 15/1 y 16/1).
  Sigue un Reel por día.
- 27/12/2026, 23:49: Lucas cambia la mezcla a 35 % atracción, 25 % necesidades, 25 % autoridad y 15 % venta, y pide memoria de 60 días y nuevo puntaje. Los puntajes viejos
  se pasaron a la escala nueva por regla de tres.
- 27/12/2026, publicaciones e historias: las imágenes sueltas alcanzaron entre 8 y 20 cuentas; la bienvenida a Curnuta, que mencionaba al cliente, 172 y 28 visitas al perfil.
  Es un caso, no una regla. Se le propone a Lucas mencionar o invitar como colaborador a cada cliente cuando la pieza muestra su proyecto; no se hace sin su OK.
  Las historias alcanzan entre 5 y 13: todavía no se puede comparar por tipo.
- 28/12/2026: la mezcla de publicaciones e historias pasa a 35/25/25/15 por pedido de Lucas, no por datos.
