#!/usr/bin/env bash
# Portadas de las historias destacadas: recorta los objetos y deja destacadas/NOMBRE.jpg (1080×1920, el dibujo entra en el círculo del perfil).
# bash scripts/feed/destacadas.sh [python con onnxruntime]
set -e
cd "$(dirname "$0")/../.."
O=public/estudio/feed/destacadas; mkdir -p $O
[ -s $O/telefono.png ] || "${1:-python3}" scripts/feed/recortar.py $O mate=25436250:0.1,0.24,1,0.84 llave=30413496:0.02,0.1,1,1 robot=4013157 timbre=7821339:0.2,0.6,0.75,0.9 telefono=32038913:0.36,0.52,0.96,0.94
# La marca de la llave se tapa con el metal claro de al lado.
"${1:-python3}" - $O/llave.png <<'P'
import sys
from PIL import Image, ImageFilter
im = Image.open(sys.argv[1]).convert('RGBA'); k = im.size[0] / 450
c = lambda x, y: (int((90 + x * 80 / 900) * k), int(y * 120 / 1350 * k))
(x0, y0), (x1, y1) = c(205, 190), c(385, 775)
(a0, _), (a1, _) = c(400, 0), c(555, 0)
tapa = im.crop((a0, y0, a1, y1)).resize((x1 - x0, y1 - y0))
m = Image.new('L', im.size, 0); m.paste(255, (x0 + 5, y0 + 5, x1 - 5, y1 - 5)); m = m.filter(ImageFilter.GaussianBlur(4))
capa = im.copy(); capa.paste(tapa, (x0, y0)); im.paste(capa, (0, 0), m); im.save(sys.argv[1])
P
node scripts/feed/render.mjs destacadas destacadas
