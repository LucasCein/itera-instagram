#!/usr/bin/env bash
# Recortes de «Cliente fantasma» (fotos Pexels, no se commitean). bash scripts/feed/fantasma.sh
set -e
cd "$(dirname "$0")/../.."
D=public/estudio/feed/fantasma
python3 scripts/feed/recortar.py $D fantasma=18951425 mano=8217475 crono=5563395:0,0.22,0.42,0.68 caracol=605618:0.35,0.25,0.75,0.7 chango=6214452:0.42,0.15,1,0.95
# Sin la marca del cronómetro
python3 - $D/crono.png <<'P'
import sys
from PIL import Image, ImageFilter
im = Image.open(sys.argv[1]); w, h = im.size
r = lambda a, b, c, d: (int(a * w), int(b * h), int(c * w), int(d * h))
b = r(.30, .715, .545, .80)
p = im.crop(r(.525, .655, .65, .705)).resize((b[2] - b[0], b[3] - b[1]), Image.LANCZOS)
m = Image.new('L', p.size); m.paste(255, (12, 10, p.width - 12, p.height - 10)); m = m.filter(ImageFilter.GaussianBlur(6))
im.paste(p, b[:2], m); im.save(sys.argv[1])
P
