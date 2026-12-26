#!/usr/bin/env bash
# Recortes de la web de Ceyba (captura pública de public/projects). bash scripts/feed/ceyba.sh
set -e
cd "$(dirname "$0")/../.."
D=public/estudio/feed/ceyba; P=public/projects/ceyba-movil.jpg; mkdir -p $D
c() { convert $P -crop "$2" +repage "$D/$1.png"; }
c inicio 780x1688+0+0; c publica 706x1080+37+3968; c privada 706x1080+37+5080; c minera 706x1080+37+6190; c foto 716x534+32+7507; c form 780x1290+0+21530
