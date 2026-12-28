"""Fibra de papel para «La cuadra». python3 scripts/estudio/nico_tex.py → public/estudio/nico/fibra.jpg"""
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

r = np.random.default_rng(25)
W, H = 1080, 1920
a = Image.fromarray(np.clip(226 + r.normal(0, 20, (H, W)), 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))
g = Image.fromarray(np.clip(128 + r.normal(0, 60, (H // 12, W // 12)), 0, 255).astype('uint8')).resize((W, H), Image.BICUBIC)
d = ImageDraw.Draw(a)
for _ in range(1500):                                      # hebras
    x, y, l, t = r.uniform(0, W), r.uniform(0, H), r.uniform(8, 34), r.uniform(0, 3.14)
    d.line((x, y, x + l * np.cos(t), y + l * np.sin(t)), fill=int(r.choice((196, 206, 246))), width=1)
o = np.asarray(a).astype(np.float32) + (np.asarray(g).astype(np.float32) - 128) * .16 + 14
os.makedirs('public/estudio/nico', exist_ok=True)
Image.fromarray(np.clip(o, 0, 255).astype('uint8')).convert('RGB').save('public/estudio/nico/fibra.jpg', quality=88)
