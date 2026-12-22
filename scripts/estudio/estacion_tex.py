"""Atlas de letras para el cartel de paletas de «A horario» → out/estacion/tex/atlas.png (python3)."""
import os
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

CHARS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ 0123456789:¿?ÁÍ·'
COLORES = {'crema': '#F6EFDD', 'ambar': '#FFB02E', 'lila': '#B79BFF'}
COLS, CW, CH = 12, 240, 352
FILAS = -(-len(CHARS) // COLS)


def main():
    out = 'out/estacion/tex'
    os.makedirs(out, exist_ok=True)
    fuente = ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf', 306)
    img = Image.new('RGB', (COLS * CW, FILAS * 3 * CH), '#17151B')
    d = ImageDraw.Draw(img)
    rng = random.Random(5)
    for c, color in enumerate(COLORES.values()):
        for i, ch in enumerate(CHARS):
            x, y = (i % COLS) * CW, (c * FILAS + i // COLS) * CH
            if ch == ' ':
                continue
            capa = Image.new('L', (CW * 2, CH), 0)
            ImageDraw.Draw(capa).text((CW, CH / 2 + 109), ch, font=fuente, fill=255, anchor='ms')
            caja = capa.getbbox()
            if caja[2] - caja[0] > CW - 34:      # letras anchas (M, W): se condensan como en los carteles reales
                g = capa.crop((caja[0], 0, caja[2], CH)).resize((CW - 34, CH), Image.LANCZOS)
                capa = Image.new('L', (CW * 2, CH), 0)
                capa.paste(g, (CW - g.width // 2, 0))
            capa = capa.crop((CW // 2, 0, CW // 2 + CW, CH))
            img.paste(Image.new('RGB', (CW, CH), color), (x, y), capa)
    # desgaste leve: polvo y rayitas horizontales del roce
    for _ in range(2600):
        x, y = rng.randrange(img.width), rng.randrange(img.height)
        d.line((x, y, x + rng.randrange(4, 26), y), fill=(46, 43, 52) if rng.random() < 0.5 else (24, 22, 28), width=1)
    img.filter(ImageFilter.GaussianBlur(0.4)).save(f'{out}/atlas.png')


if __name__ == '__main__':
    main()
