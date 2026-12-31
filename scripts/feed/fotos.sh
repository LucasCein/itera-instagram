#!/usr/bin/env bash
# Baja fotos de Pexels (licencia libre, no se commitean) a public/estudio/feed/fotos/. bash scripts/feed/fotos.sh nombre=ID …
# Sin argumentos baja las que usan las historias ya hechas.
set -e
cd "$(dirname "$0")/../.."
D=public/estudio/feed/fotos; mkdir -p $D
[ $# -gt 0 ] || set -- persiana=29602606 mate=25436250 mates=8279913 estrellitas=19124082 cuentas=5466814 fantasma=18951425 concreto=20818872 perro=17881152 helados=8093182 helado=1294943 arena=9839044 milanesa=6419731 \
  caja=17726647 reloj=5799379 pasto=36346063 herramientas=37792975 sillon=6812480 peli1=5083571 peli2=5083575 peli3=5083581 galeria=9956964 cuarto=34944270 hamaca=10807599 llave=5485767
for p in "$@"; do
  i=${p#*=}; [ -s "$D/${p%%=*}.jpg" ] || curl -sf "https://images.pexels.com/photos/$i/pexels-photo-$i.jpeg?auto=compress&cs=tinysrgb&w=1900" -o "$D/${p%%=*}.jpg"
done
# Recortes del carrusel del chicle y de la historia de la carta (no se commitean):
#   UNA_PIEZA=1 python3 scripts/feed/recortar.py public/estudio/feed/codigo caja=32488811 · SIN_PAPEL=1 python3 scripts/feed/recortar.py public/estudio/feed/codigo milanesa=6419731
# Almacén Piggly Wiggly, Memphis, 1917. Dominio público (Library of Congress, LCCN 2006679267), vía Wikimedia Commons.
# Si Wikimedia frena la descarga (pasó el 31/12), la misma foto está en la Library of Congress.
[ -s "$D/almacen.jpg" ] || curl -sf --max-time 40 -A "contenido-research/1.0 (generic client)" "https://upload.wikimedia.org/wikipedia/commons/5/53/Shelves_in_a_Piggly_Wiggly_self-service_grocery_store_in_or_near_Memphis%2C_Tennessee_LCCN2006679267.jpg" -o "$D/almacen.jpg" ||
  { curl -sf --max-time 60 https://tile.loc.gov/storage-services/master/pnp/cph/3b00000/3b09000/3b09900/3b09937u.tif -o /tmp/almacen.tif && convert /tmp/almacen.tif -colorspace Gray -quality 94 "$D/almacen.jpg"; }
