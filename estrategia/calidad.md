# Control de calidad

Nada se publica sin las dos partes. El resultado queda en `queue/DIA/calidad.json` y viaja con el video.

1. **Automática:** `python3 scripts/calidad.py DIA`. Mide formato, duración, cuadros negros, imagen congelada, volumen, picos, silencios, texto de la
   publicación y portada. También arma dos hojas en `out/qc/`: `DIA-seguro.jpg` (el video con los botones de Instagram, TikTok y Shorts encima)
   y la de ritmo.
2. **Mirando y escuchando:** el video entero, primero sin sonido y después con sonido, y las hojas a tamaño completo. Después:
   `python3 scripts/calidad.py DIA --aprobar "qué se miró y qué se corrigió"` o `--rechazar "por qué"`.

`daily.mjs` no publica un Reel rechazado. Si falta la revisión, avisa. Un error automático se corrige y se vuelve a renderizar; no se aprueba por encima.

## Las trece preguntas antes de aprobar

1. ¿Alguien frenaría en los primeros dos segundos? 2. ¿Se entiende sin sonido? 3. ¿Le interesa a un dueño de negocio, no solo a un programador?
4. ¿Hay un motivo para llegar al final? 5. ¿Se lo mandaría a alguien, y a quién? 6. ¿Está al nivel de `itera-vidriera-v2.mp4` o mejor?
7. ¿La idea es nueva en 60 días, no solo el rubro o el personaje? 8. ¿La voz suena natural y nunca la tapa la música? 9. ¿Los textos se leen en
el celular y nada queda debajo de los botones? 10. ¿Todo lo que afirma es cierto o está marcado como ejemplo? 11. ¿El cierre es el que pide su
objetivo? 12. ¿Lo publicaríamos si fuera el único video que alguien va a ver de Ítera? 13. ¿Se entiende que somos una consultora tecnológica y acerca
a alguien a seguirnos o a consultarnos?

Un «no» se corrige. Dos «no» de fondo (1, 4, 6, 7 o 12) mandan la idea de vuelta al banco.

**Control antes de entregar:** `python3 scripts/estudio/ritmo.py VIDEO` y mirar la hoja entera, primero sin sonido.

1. ¿El comienzo da curiosidad? 2. ¿Dónde se aburriría alguien? 3. ¿Qué se puede acortar? 4. ¿Las animaciones acompañan la
historia? 5. ¿Se sostiene sin sonido? 6. ¿Hay suficientes cambios visuales *para el ritmo elegido*? 7. ¿El cierre se recuerda?

Se corrige todo tramo que haga caer el interés sin motivo. Un video pausado que sostiene el interés no se acelera, y la calidad
visual de la referencia no se cambia por velocidad.

**No se entrega:** texto animado sin historia, diapositivas, escenas largas sin cambios, fondos genéricos, exceso de tarjetas,
íconos y rectángulos flotantes, guion previsible, publicidad corporativa ni nada con cara de «hecho con IA».
