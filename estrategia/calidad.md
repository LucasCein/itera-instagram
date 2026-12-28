# Control de calidad

Nada se publica sin las dos primeras partes. El resultado queda en `queue/DIA/calidad.json` y viaja con el video.

1. **Automática:** `python3 scripts/calidad.py DIA`. Mide formato, duración, cuadros negros, imagen congelada, volumen, picos, silencios, texto y portada, y arma en `out/qc/`
   la hoja con los botones de Instagram, TikTok y Shorts encima y la de ritmo (`scripts/estudio/ritmo.py VIDEO`).
2. **Mirando y escuchando:** el video terminado entero, sin sonido y con sonido, y las hojas a tamaño completo. Después `--aprobar "qué se miró y qué se corrigió"`
   o `--rechazar "por qué"`. Un error automático se corrige y se vuelve a renderizar.

3. **Rechequeo:** los domingos se vuelven a ver y escuchar enteros los Reels de los siete días siguientes, con ojos frescos y con lo que diga `aprendizajes.md`. Lo que no
   convence se corrige o se cambia antes de su fecha (Lucas, 28/12/2026: «siempre … le hagamos un rechequeo de calidad»).

`daily.mjs` no publica un Reel rechazado; si falta la revisión, avisa.

## Las preguntas

**De fondo** (dos «no» mandan la idea de vuelta al banco):
1. ¿Alguien frenaría en los primeros dos segundos? 2. ¿Hay un motivo para llegar al final? 3. ¿Está al nivel de `itera-vidriera-v2.mp4` o mejor? 4. ¿La idea es nueva en
60 días, no solo el rubro o el personaje? 5. ¿Lo publicaríamos si fuera el único video que alguien va a ver de Ítera?

**De ejecución** (un «no» se corrige):
6. ¿Se entiende sin sonido? 7. ¿Le interesa a un dueño de negocio? 8. ¿Se lo mandaría a alguien, y a quién? 9. ¿Dónde se aburriría? 10. ¿La voz suena natural y nunca la tapa
la música? 11. ¿Los textos se leen en el celular, sin errores y lejos de los botones? 12. ¿Todo es cierto o está marcado como ejemplo? 13. ¿Caras, manos, objetos y pantallas
se mantienen iguales entre planos, sin cortes ni atravesamientos? 14. ¿El cierre es el que pide su objetivo y se entiende qué hacemos? 15. ¿Se confunde con otro video reciente?

Un video pausado que sostiene el interés no se acelera. **No se entrega:** texto animado sin historia, diapositivas, fotos quietas con zoom, exceso de tarjetas e íconos
flotantes, publicidad corporativa ni nada con cara de «hecho con IA».
