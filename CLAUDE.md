# CLAUDE.md — Ítera Consultora · producción audiovisual

## Regla obligatoria antes de producir cualquier video

Antes de escribir un guion, un storyboard, una escena o una línea de código de **cualquier** video, Reel,
anuncio o pieza animada de Ítera (incluidos los de la rotación diaria y los de la tarea semanal):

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

- Publicación automática de Instagram: ver `README.md` (GitHub Actions, `queue/`, `daily.mjs`).
- Producción de estudio: `scripts/estudio/` (Blender por Python) + `src/estudio/` (Remotion). Render con
  `scripts/estudio/render.mjs` (`AUDIO=1` incluye sonido).
- Las fotos de Pexels no se commitean (repo público): `scripts/estudio/productos.sh` las descarga.
