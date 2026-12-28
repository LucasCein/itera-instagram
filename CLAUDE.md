# CLAUDE.md — Ítera Consultora · producción audiovisual

## Regla obligatoria antes de producir cualquier video

Antes de escribir un guion, un storyboard, una escena o una línea de código de **cualquier** video, Reel,
anuncio o pieza animada de Ítera (también los de prueba):

1. Leé completo [`estandares/ESTANDAR_AUDIOVISUAL.md`](estandares/ESTANDAR_AUDIOVISUAL.md).
2. Mirá el video de referencia [`estandares/referencia/itera-vidriera-v2.mp4`](estandares/referencia/itera-vidriera-v2.mp4)
   y sus cuadros clave en `estandares/referencia/cuadros/` (abrí las imágenes; no alcanza con leer su descripción).
3. Revisá `historial-videos.md` para no repetir concepto, universo visual ni estilo principal.

Ese video es el **piso mínimo** de calidad que pidió Lucas (21/12/2026), no el techo. Reglas que no se negocian:

- No se entrega como definitivo un video que se vea peor que la referencia. Antes de entregar, corré
  `bash scripts/estudio/comparar.sh <video.mp4>` y mirá la hoja completa.
- Proceso obligatorio: concepto → storyboard → 4 a 6 style frames a 1080×1920 → inspección visual y comparación
  con la referencia → rediseño de lo que esté por debajo → recursos definitivos → animatic → render → QC.
- Nada de productos, personas u objetos representados con formas geométricas, siluetas o placeholders:
  fotos reales con licencia, imágenes de Nano Banana revisadas (flujo de `estudio-ia/`) o modelos 3D detallados.
- Reutilizá la infraestructura (`scripts/estudio/itera3d/`, `src/estudio/lib/`), nunca el diseño completo de un
  video anterior. Variedad obligatoria de concepto, universo visual y estilo.
- Calidad antes que cantidad: tres videos extraordinarios por semana valen más que siete básicos. No priorizar
  frecuencia, velocidad ni ahorro de tokens por encima del resultado.

## Datos del repo

- Publicación automática de Instagram: ver `README.md` (GitHub Actions, `queue/`, `daily.mjs`). Un Reel por día, a las 12:00.
- Producción de estudio: `scripts/estudio/` (Blender por Python) + `src/estudio/` (Remotion). Render con
  `scripts/estudio/render.mjs` (`AUDIO=1` incluye sonido).
- Las fotos de Pexels no se commitean (repo público): `scripts/estudio/productos.sh` las descarga.

## Sistema de contenido

Las reglas de contenido viven en [`estrategia/`](estrategia/README.md), un tema por archivo, y los números en `estrategia/config.json`. **Leé el
`README.md` de esa carpeta antes de idear o producir**, y después los archivos que toque tu paso. Un pedido nuevo de Lucas se anota en el archivo de
su tema (con fecha y sus palabras), no acá.

### Lo que nunca se saltea

1. **Crecer y vender** (Lucas, 27/12/2026): somos una consultora tecnológica que usa contenido excepcional para conseguir seguidores y clientes. Le hablamos a dueños
   de negocio, no a programadores. Mezcla: 35 % atracción, 25 % necesidades, 25 % autoridad, 15 % venta directa.
2. **Calidad antes que cantidad.** Un Reel por día; si no llega al nivel de la referencia, ese día no sale.
3. **Originalidad.** Memoria de 60 días: el mismo mensaje con otro rubro o personaje no es una idea nueva. Se revisan las últimas 20 piezas, se comparan tres ideas con puntaje sobre 100 y se produce solo con 70 o más. No se repiten
   seguidos serie, gancho, técnica, ritmo, música ni cierre.
4. **Verdad.** Nada de clientes, testimonios, cifras ni anécdotas inventadas. Las demostraciones dicen «de ejemplo» o «simulación».
5. **La voz manda.** La música nunca la tapa (18 dB medidos con `mezclar.py`).
6. **Nada sale sin revisar.** `scripts/calidad.py DIA`, ver y escuchar el video entero, las trece preguntas y `--aprobar`.
7. **Portada siempre**, y texto propio para cada pieza.
8. **Memoria.** Cada pieza queda en `historial-contenidos.json` y en `historial-videos.md`; `node scripts/contenido/revisar.mjs` termina sin errores.
9. **Sin gastos, servicios, permisos ni cuentas nuevas** sin autorización de Lucas. Lo que ya funciona no se toca sin motivo.
10. **Vistas y retención primero** (Lucas, 27/12/2026): cada Reel pasa el control de `estrategia/visualizaciones.md` antes de producirse y antes de subirse.
11. Lucas no aprueba cada concepto: hay autonomía creativa dentro de estas reglas. Por ahora él y Gastón no aparecen a cámara.

> «No somos una fábrica de videos repetitivos. Somos una marca tecnológica que necesita campañas publicitarias
> originales, memorables y profesionales.» — Lucas
