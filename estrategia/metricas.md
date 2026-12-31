# Métricas y aprendizaje

**Cómo se juntan.** `scripts/metricas.mjs` corre con la publicación diaria y guarda una foto de cada pieza a las 24 h, 72 h y 7 días, y una de la
cuenta por día. Usa el permiso que ya tenemos y no cuesta nada. Si falla, la publicación sigue igual. El repo es público: los números se guardan
cifrados en `metricas/` y solo se abren con la clave que está en los archivos del proyecto (`/mnt/project-files/metricas/clave-privada.pem`).

**Cómo se leen.** `node scripts/metricas-leer.mjs` arma la tabla en `/mnt/project-files/metricas/` y la cruza con categoría, objetivo, rubro, emoción, serie, formato, lenguaje,
técnica, ritmo y tipo de gancho del historial.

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

**TikTok** (Lucas, 28/12/2026: «Toma en cuenta también los datos de acá»). Los domingos se miran las vistas de cada video en `tiktok.com/@itera.consultora` desde el Chrome de Lucas
(el sitio no permite lectores automáticos, así que no se baja con scripts) y se agrega una columna a `/mnt/project-files/metricas/tiktok.md`. Se compara cada video contra la mediana de su
propia red: lo que anda en las dos pesa más que lo que anda en una. Si el Chrome no está conectado, «sin dato».

**Límites.** Instagram no entrega por Reel el alcance en no seguidores, la curva de retención ni los seguidores ganados: el primero y el último se
miran por día y para toda la cuenta. Las consultas no se pueden contar solas. Lo que falta se escribe «sin dato»; no se estima.

**Qué deja leer hoy la conexión** (27/12/2026, Lucas renovó la clave): vistas, alcance, tiempo promedio, cuántos pasan antes de los 3 segundos, guardados,
envíos, comentarios y visitas al perfil, para Reels, publicaciones e historias.

**Cómo se decide.** A las 24 h se mira si algo está roto, a las 72 h cómo arrancó, a los 7 días se evalúa contra el objetivo de su categoría: un video de alcance no se
juzga por consultas ni uno de venta por vistas. Se comparan medianas. Lo que tuvo publicidad se analiza aparte.

**Revisión semanal (solo los domingos, después de que salió el video del día; Lucas, 30/12/2026).** Primero consultas y clientes que cuente Lucas, visitas al perfil y seguidores; después retención, envíos y alcance. Sale con cuatro cosas: qué se
repite con otra idea, qué se cambia, qué se prueba y qué falta en la mezcla. Se completa `resultado` en el historial, se actualizan las apuestas de `aprendizajes.md` y **se aplica en el plan esa misma semana**, sin esperar un pedido
(Lucas, 28/12/2026: «vayas puliendo el Instagram»). Lo que sirva a publicaciones, historias y perfil se avisa a sus hilos.

**Se produce de a una semana** (Lucas, 31/12/2026: «no adelantes tantísimo los reels para poder seguir viendo métricas… adelantá una semana»). Cada domingo, después de la revisión, se hacen los Reels del martes siguiente al lunes de la otra semana:
el lunes ya queda hecho de antes, por si algo se demora. Lo planificado más lejos queda como idea, sin producir. Los que ya estaban hechos (hasta el 25/1, el 28/1 y el 10/2) no se tiran: se revisan igual y se cambian si hace falta.
La primera producción nueva es el domingo 24/1, para el 26/1 al 1/2.

**Los que ya están cargados también se revisan** (el chequeo es siempre; el reemplazo, solo si hace falta. Lucas, 28/12/2026: «si ves que tienes que reemplazar videos, reemplazalos según lo que venimos viendo que viene funcionando»). Cada domingo se miran los
Reels de la semana siguiente en detalle, y el resto de los cargados por arriba, contra lo aprendido y se decide, sin pedirle permiso: conservar, cambiar de fecha, rehacer el arranque o reemplazar.
- Se reemplaza el que repite algo que ya falló en varias piezas o quedó claramente por debajo de lo que funciona. Un solo video flojo no alcanza: ahí se mejora el arranque.
- El reemplazo es una idea nueva del tipo que funciona, no una copia, y pasa el mismo control de calidad. El original se guarda en `queue-backlog/` y sale de la cola recién cuando el nuevo está aprobado.
- Hasta tres por semana, para no bajar la calidad, y nunca queda sin cubrir la semana siguiente. A Lucas se le cuenta cuál salió, cuál entró y por qué, con el video. Lo ya publicado no se toca.

## Cuándo se mueven los porcentajes

Vale para la mezcla editorial, los lenguajes y la parte de experimentos, en Reels, publicaciones e historias.

1. Hacen falta **al menos cinco piezas del grupo con siete días** y que la diferencia aparezca **dos semanas seguidas**. Con menos, es una señal: se prueba otra pieza parecida.
2. Se compara contra el objetivo de esa categoría, no contra las vistas en general, y se descarta otra explicación (horario, fecha especial, publicidad, mención de un cliente).
3. Se mueve de a poco: hasta 5 puntos por mes y por grupo. Nada baja a cero sin haberlo hecho bien por lo menos cinco veces.
4. Siempre queda cerca de un 20 % para probar.
5. Se cambia el número en `config.json` y se anota abajo con fecha, datos y motivo.

## Decisiones tomadas con datos

- 31/12/2026, publicaciones e historias. Todavía ninguna pieza con ficha cumplió siete días: la mezcla no se mueve y «resultado» queda para el próximo jueves. Tres ajustes:
  (1) las únicas historias que recibieron respuesta mostraban trabajo real por dentro (cómo se hizo una pieza y el sistema de Ceyba): al menos tres por semana, de proyecto o de proceso;
  (2) quien empieza una secuencia casi siempre llega al final, así que la invitación comercial va última y no en la primera; (3) etiquetar a Ozzi no repitió el alcance de la bienvenida a Curnuta: se
  sigue mencionando al cliente, pero no se cuenta con eso para llegar a más gente. El feed lo ve sobre todo quien entra al perfil: cada publicación se piensa para esa persona.
- 30/12/2026: los dos Reels que más retuvieron al arrancar («Pagar», «La cuarta gorra») muestran un objeto que hace algo desde el primer cuadro; «Bruno» abrió con un retrato y perdió a la mayoría. Se adelantó «Adentro del QR»
  del 17/1 al 3/1, para probar antes la familia de «Pagar»; «Página dos» pasó al 17/1 y su arranque se rehace; se rehízo el de «Los zapatos» (6/1). Pocas piezas todavía: la mezcla no se mueve.
- 28/12/2026, primera lectura de TikTok: ahí rinden más los que muestran trabajo repetido (planillas, Excel, turnos, un pedido que se arma solo de madrugada) y menos los que hablan de
  páginas web. «Pagar», «Hecha a mano» y «No puedo atender» andan bien en las dos redes. Es una señal: se prueba como apuesta A8, sin mover la mezcla todavía.
- 26/12/2026: publicaciones a las 19:00 e historias en tres horarios, por criterio; se revisa con datos a fin de enero.
- 26/12/2026: porcentajes iniciales pedidos por Lucas. Todavía no hay datos propios suficientes.
- 27/12/2026, primer análisis semanal (capturas que pasó Lucas, todo orgánico): los Reels de estudio juntan bastante más vistas que los de plantilla y que las
  imágenes; se confirma dejar un solo Reel por día. «Qué pasa cuando tocás Pagar» arrancó muy por encima del resto. Es un solo caso: no se concluye, se prueba
  otro «qué pasa detrás de algo que todos hacemos» con idea y dibujo distintos («Adentro del QR», 3/1). Si también anda, pasa a ser sección fija.
- 27/12/2026, primeros números completos (30 Reels, 70 seguidores; con tan pocas vistas son señales, no conclusiones): los de estudio pierden entre el
  50 % y el 62 % antes de los 3 segundos y los de plantilla, sobre todo entre el 60 % y el 90 %. Casi nadie guarda ni envía. Lucas: «Pongamos enfoque en la retención
  siempre. Y conseguir eso.» → nace `guion.md`, piso de 16 en gancho y retención, y siete arranques rehechos (29/12, 31/12, 2/1, 3/1, 11/1, 15/1 y 16/1).
  Sigue un Reel por día.
- 27/12/2026, 23:49: Lucas cambia la mezcla a 35 % atracción, 25 % necesidades, 25 % autoridad y 15 % venta, y pide memoria de 60 días y nuevo puntaje. Los puntajes viejos
  se pasaron a la escala nueva por regla de tres.
- 27/12/2026, publicaciones e historias: las imágenes sueltas alcanzaron entre 8 y 20 cuentas; la bienvenida a Curnuta, que mencionaba al cliente, 172 y 28 visitas al perfil.
  Es un caso, no una regla. Se le propone a Lucas mencionar o invitar como colaborador a cada cliente cuando la pieza muestra su proyecto; no se hace sin su OK.
  Las historias alcanzan entre 5 y 13: todavía no se puede comparar por tipo.
- 28/12/2026: la mezcla de publicaciones e historias pasa a 35/25/25/15 por pedido de Lucas, no por datos.
- 28/12/2026: Lucas pasa los porcentajes a referencia inicial y define la partida de los seis lenguajes (25/25/15/15/10/10), por criterio y no por datos.
- 28/12/2026, chequeo de los siete Reels del 28/12 al 3/1 (Lucas: «no necesariamente lo tenés que reemplazar»): retienen mejor el comienzo los que muestran a alguien en una situación concreta o una
  acción en marcha, y peor los que presentan una web terminada. Es una señal, no una conclusión. Se conservan seis y al del 1/1 se le agregó un aviso legible desde el primer cuadro.
