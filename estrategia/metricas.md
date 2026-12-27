# Métricas y aprendizaje

**Cómo se juntan.** `scripts/metricas.mjs` corre con la publicación diaria y guarda una foto de cada pieza a las 24 h, 72 h y 7 días, y una de la
cuenta por día. Usa el permiso que ya tenemos y no cuesta nada. Si falla, la publicación sigue igual. El repo es público: los números se guardan
cifrados en `metricas/` y solo se abren con la clave que está en los archivos del proyecto (`/mnt/project-files/metricas/clave-privada.pem`).

**Cómo se leen.** `node scripts/metricas-leer.mjs` arma la tabla en `/mnt/project-files/metricas/` y la cruza con pilar, serie, formato, técnica,
ritmo, duración y tipo de gancho del historial.

**Publicaciones e historias.** Después, `node scripts/metricas-feed.mjs` escribe `resumen-feed.md`: guardados y envíos por tipo y estilo, abandonos por historia
y cuánta gente llega al final de cada secuencia. Las historias solo se pueden medir mientras están vivas (24 h).

| Se mira | Cuenta | Para |
|---|---|---|
| Envíos | compartidos ÷ alcance | entretenimiento, emocional |
| Guardados | guardados ÷ alcance | educación |
| Retención | tiempo promedio ÷ duración, y cuántos se van antes de los 3 s | todos |
| Conversación | comentarios ÷ alcance | emocional, comunidad |
| Seguidores y visitas al perfil | del día, de toda la cuenta | demostración |
| Consultas y ventas | las cuenta Lucas | demostración, venta |

**Límites.** Instagram no entrega por Reel el alcance en no seguidores, la curva de retención ni los seguidores ganados: el primero y el último se
miran por día y para toda la cuenta. Las consultas no se pueden contar solas. Lo que falta se escribe «sin dato»; no se estima.

**Qué deja leer hoy la conexión** (comprobado el 26/12/2026): «me gusta», comentarios, seguidores y cantidad de publicaciones. Alcance, vistas, retención,
guardados, envíos y visitas al perfil contestan «sin permiso» (falta `instagram_manage_insights`). Hasta que Lucas lo habilite, esas columnas dicen «sin
dato» y las conclusiones de retención y envíos se toman del ranking manual. Cuando esté, no hay que tocar nada: se empieza a llenar solo.

**Cómo se decide.** A las 24 h se mira si algo está roto, a las 72 h cómo arrancó, a los 7 días se evalúa contra el objetivo de su pilar. Se comparan
medianas y hacen falta al menos cinco videos de un grupo para sacar una conclusión. Lo que tuvo publicidad se analiza aparte. Los domingos: qué
repetir con otra idea, qué cambiar, qué probar. Los cambios de `config.json` se anotan acá abajo con fecha y motivo.

## Decisiones tomadas con datos

- 26/12/2026: publicaciones a las 19:00 e historias en tres horarios, por criterio; se revisa con datos a fin de enero.
- 26/12/2026: porcentajes iniciales pedidos por Lucas. Todavía no hay datos propios suficientes.
- 27/12/2026, primer análisis semanal (capturas que pasó Lucas, todo orgánico): los Reels de estudio juntan bastante más vistas que los de plantilla y que las
  imágenes; se confirma dejar un solo Reel por día. «Qué pasa cuando tocás Pagar» arrancó muy por encima del resto. Es un solo caso: no se concluye, se prueba
  otro «qué pasa detrás de algo que todos hacemos» con idea y dibujo distintos («Adentro del QR», 17/1). Si también anda, pasa a ser sección fija.
