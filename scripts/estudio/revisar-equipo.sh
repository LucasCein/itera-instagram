#!/usr/bin/env bash
# Dice qué programa falta para producir en esta máquina y cómo instalarlo. No instala nada.
falta=0
ver() { if eval "$2" >/dev/null 2>&1; then echo "✓ $1"; else echo "✗ $1 → $3"; falta=1; fi; }
ver "ffmpeg" "command -v ffmpeg" "apt install ffmpeg"
ver "ImageMagick" "command -v montage" "apt install imagemagick"
ver "Remotion" "test -d node_modules/remotion" "npm ci"
ver "Chrome para Remotion" 'ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell || test -x "$BROWSER"' "definir BROWSER con la ruta de chrome-headless-shell"
ver "Python: numpy, scipy, Pillow" "python3 -c 'import numpy, scipy, PIL'" "pip install numpy scipy pillow"
ver "Instrumentos para la música" "command -v fluidsynth && test -f /usr/share/sounds/sf2/FluidR3_GM.sf2" "apt install fluidsynth fluid-soundfont-gm musescore-general-soundfont-small"
ver "Fotos de Pexels" "ls public/estudio/*/*.jpg public/estudio/*.jpg 2>/dev/null | grep -q ." "bash scripts/estudio/productos.sh"
ver "Más de 5 GB libres" "test \$(df --output=avail -k /tmp | tail -1) -gt 5000000" "rm -rf /tmp/remotion-webpack-bundle-*"
exit $falta
