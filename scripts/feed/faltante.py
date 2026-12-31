"""Historia del 6/1/2027: saca una pinza del tablero de herramientas (foto de Pexels 37792975, no se commitea) y deja su silueta pintada, como en los talleres.
  pip install opencv-python-headless numpy · python3 scripts/feed/faltante.py → public/estudio/feed/faltante.jpg"""
import os
import cv2
import numpy as np

im = cv2.imread('public/estudio/feed/fotos/herramientas.jpg')
# contorno de la pinza y de la pinza negra de al lado, que no se toca (tres veces el tamaño de la foto, desde 1460, 510)
PINZA = [(288, 80), (330, 115), (365, 170), (376, 225), (374, 268), (376, 365), (424, 365), (434, 415), (505, 422), (500, 440), (458, 478), (455, 540), (492, 680), (520, 820), (530, 960),
         (518, 1090), (500, 1215), (470, 1248), (430, 1254), (385, 1236), (377, 1205), (398, 1090), (404, 950), (385, 800), (345, 640), (312, 510), (292, 510), (262, 680), (218, 860), (212, 980),
         (232, 1170), (218, 1215), (175, 1230), (125, 1210), (106, 1150), (90, 980), (92, 850), (118, 700), (146, 580), (154, 475), (98, 428), (96, 410), (165, 402), (172, 348), (215, 340), (222, 280), (206, 262), (206, 180), (240, 118)]
NEGRA = [(600, 380), (548, 545), (566, 730), (537, 900), (537, 1140), (548, 1300), (700, 1300), (700, 0), (590, 0), (590, 380)]


def zona(pts):
    z = np.zeros(im.shape[:2], 'uint8')
    cv2.fillPoly(z, [np.array([(1460 + x / 3, 510 + y / 3) for x, y in pts]).round().astype('int32')], 255)
    return z


todo = zona(PINZA)
borrar = cv2.dilate(todo, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (29, 29)))
borrar[zona(NEGRA) > 0] = 0
# color de la pared: promedio de lo que rodea, sin contar herramientas ni lo que se borra
gris = cv2.cvtColor(cv2.GaussianBlur(im, (0, 0), 3), cv2.COLOR_BGR2GRAY)
w = ((borrar == 0) & (gris > 135)).astype('float32')
w = cv2.erode(w, np.ones((9, 9), 'uint8'))
liso = cv2.GaussianBlur(im.astype('float32') * w[..., None], (0, 0), 38) / (cv2.GaussianBlur(w, (0, 0), 38)[..., None] + 1e-4)
# la textura, tomada de un pedazo limpio de la misma pared
tx = im[590:706, 1408:1478].astype('float32')
tx -= cv2.GaussianBlur(tx, (0, 0), 14)
tx = np.concatenate([tx, tx[:, ::-1]], 1)
tx = np.concatenate([tx, tx[::-1]], 0)
rep = np.tile(tx, (im.shape[0] // tx.shape[0] + 1, im.shape[1] // tx.shape[1] + 1, 1))[:im.shape[0], :im.shape[1]]
a = cv2.GaussianBlur(borrar, (0, 0), 3)[..., None] / 255
out = im * (1 - a) + np.clip(liso + rep, 0, 255) * a
# silueta pintada a pincel
K = 3
g = cv2.resize(todo, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)
g = (cv2.GaussianBlur(g, (0, 0), 12) > 118).astype('uint8') * 255
borde = cv2.dilate(g, np.ones((25, 25), 'uint8')) - cv2.erode(g, np.ones((3, 3), 'uint8'))
rng = np.random.default_rng(4)
gr = cv2.resize(rng.random((im.shape[0], im.shape[1])).astype('float32'), None, fx=K, fy=K)
borde = cv2.GaussianBlur(borde, (0, 0), 1.6) / 255 * (0.8 + 0.2 * (gr > 0.25))
big = cv2.resize(np.clip(out, 0, 255).astype('uint8'), None, fx=1.516, fy=1.516, interpolation=cv2.INTER_CUBIC).astype('float32')
b = cv2.resize(borde.astype('float32'), (big.shape[1], big.shape[0]), interpolation=cv2.INTER_AREA)[..., None]
big = big * (1 - b * .94) + np.array([28, 46, 224], 'float32') * b * .94
os.makedirs('public/estudio/feed', exist_ok=True)
cv2.imwrite('public/estudio/feed/faltante.jpg', np.clip(big, 0, 255).astype('uint8')[:1920, -1080:], [cv2.IMWRITE_JPEG_QUALITY, 94])
