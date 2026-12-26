#!/usr/bin/env bash
# Baja fotos de Pexels (licencia libre, no se commitean) a public/estudio/feed/fotos/. bash scripts/feed/fotos.sh nombre=ID …
# Sin argumentos baja las que usan las historias ya hechas.
set -e
cd "$(dirname "$0")/../.."
D=public/estudio/feed/fotos; mkdir -p $D
[ $# -gt 0 ] || set -- persiana=29602606 mate=25436250 mates=8279913 estrellitas=19124082 cuentas=5466814 fantasma=18951425 concreto=20818872 perro=17881152 helados=8093182 helado=1294943
for p in "$@"; do
  i=${p#*=}; [ -s "$D/${p%%=*}.jpg" ] || curl -sf "https://images.pexels.com/photos/$i/pexels-photo-$i.jpeg?auto=compress&cs=tinysrgb&w=1900" -o "$D/${p%%=*}.jpg"
done
