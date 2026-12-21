#!/usr/bin/env bash
# Control de calidad: hoja comparativa de un video nuevo contra la referencia oficial.
#   bash scripts/estudio/comparar.sh out/estudio/mi-video.mp4 [out/qc/mi-video.jpg]
# Fila de arriba: itera-vidriera-v2.mp4 (piso mínimo). Fila de abajo: el video nuevo. 10 cuadros equiespaciados.
# Mirarla ENTERA antes de entregar: si alguna columna del video nuevo se ve más plana, más vacía, menos iluminada
# o menos terminada que la de arriba, ese plano se rediseña.
set -euo pipefail
NUEVO="$1"
SALIDA="${2:-out/qc/$(basename "${NUEVO%.*}")-vs-referencia.jpg}"
REF="$(dirname "$0")/../../estandares/referencia/itera-vidriera-v2.mp4"
mkdir -p "$(dirname "$SALIDA")"
TMP="$(mktemp -d)"
for V in REF NUEVO; do
  F="${!V}"
  D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F")
  ffmpeg -loglevel error -y -i "$F" -vf "fps=10/$D,scale=216:384:force_original_aspect_ratio=decrease,pad=216:384:(ow-iw)/2:(oh-ih)/2,tile=10x1" -frames:v 1 "$TMP/$V.png"
done
ffmpeg -loglevel error -y -i "$TMP/REF.png" -i "$TMP/NUEVO.png" -filter_complex "[0][1]vstack=inputs=2" "$SALIDA"
rm -rf "$TMP"
echo "$SALIDA"
