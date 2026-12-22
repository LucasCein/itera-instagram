#!/usr/bin/env bash
# Fotos de producto de Pexels (licencia Pexels: uso comercial gratis, sin atribución obligatoria).
# No se commitean (el repo es público y la licencia no permite redistribuirlas tal cual): se bajan acá.
set -e
D=public/estudio/productos
mkdir -p "$D"
get() { curl -sL -m 60 -o "$D/$1.jpg" "https://images.pexels.com/photos/$2/pexels-photo-$2.jpeg?auto=compress&cs=tinysrgb&w=1800"; }
get zapatilla 6705219      # White Sneaker Shoes in Close-Up Photography
get remera 34156905        # Flat Lay of Mint Green T-Shirt
get campera 16428589       # Denim Jacket with Pockets
get bolso 9869067          # Plain Tote Bag
get anteojos 29538705      # Stylish Sunglasses Collection on Beige Background
get gorra 38655380         # Close-Up of a Textured Baseball Cap in Monochrome
get buzos 9594669          # Minimalist Fashion Sweatshirts on Hangers
get local 5490970          # Interior of stylish boutique with colorful clothes
get local2 5418897         # Clothes Hanging on a Boutique
# «Hecha a mano» (imprenta → web de la panadería demo «Brasa»)
get pan-hero 33735154      # Artisan Sourdough Bread Freshly Baked
get pan-semillas 6605337   # Delicious loaves of sourdough bread on table
get pan-hogaza 36370202    # Rustic Artisan Sourdough Bread Loaf
get pan-miga 33988128      # Close-up of Rustic Sourdough Bread Slice
get patio 40524233          # Tranquil Garden Scene with Sunlit Trees (ventana del taller)
python3 scripts/estudio/semitono.py "$D" pan-hero pan-semillas pan-hogaza pan-miga
echo ok
