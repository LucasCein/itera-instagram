import sys
from PIL import Image, ImageDraw
files = sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in files]
w, h = ims[0].size
cols = min(len(ims), 5)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w + (cols - 1) * 10, rows * h + (rows - 1) * 10), 'white')
for i, im in enumerate(ims):
    x, y = (i % cols) * (w + 10), (i // cols) * (h + 10)
    sheet.paste(im, (x, y))
    ImageDraw.Draw(sheet).text((x + 8, y + 8), files[i].split('/')[-1], fill='yellow')
sheet.save(sys.argv[1])
