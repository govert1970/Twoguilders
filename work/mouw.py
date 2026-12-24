# Haalt het puntje van de mouw weg dat overbleef toen de opgestoken hand van de linker heer verdween.
# De mantel loopt nu in een vloeiende lijn van de borst naar de elleboog. Past work/tex/man1.webp aan
# en zet die laag in web/assets.js; alle andere lagen blijven byte voor byte gelijk.
# Eenmalig gedraaid op de oorspronkelijke man1.webp. Draaien met: python3 work/mouw.py
import base64, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
hier = os.path.dirname(os.path.abspath(__file__))
tex, assets = os.path.join(hier, 'tex/man1.webp'), os.path.join(hier, '../web/assets.js')
im = Image.open(tex).convert('RGBA'); a = np.asarray(im).astype(float); W, H = im.size
# de nieuwe rand, van borst naar elleboog, in pixels van de laag
rand = [(144.0,125), (145.2,133), (147.5,143), (151.0,155), (156.0,170), (162.0,186), (168.5,202), (173.5,215), (176.0,224)]
y = np.array([p[1] for p in rand]); x = np.array([p[0] for p in rand])
Y = np.arange(125, 224.01, .25); X = np.interp(Y, y, x); X = np.convolve(np.pad(X, 12, 'edge'), np.ones(25)/25, 'valid')
K = 8; m = Image.new('L', (W*K, H*K), 0)
ImageDraw.Draw(m).polygon([(130*K,125*K)] + [(u*K, v*K) for u, v in zip(X, Y)] + [(130*K,224*K)], fill=255)
m = np.asarray(m.resize((W, H), Image.BOX).filter(ImageFilter.GaussianBlur(.6))).astype(float)/255
yy, xx = np.mgrid[0:H, 0:W]
zone = (yy >= 126) & (yy < 222) & (xx >= 134)
# de inkeping boven de punt vullen met stof van 24 pixels lager, zacht overlopend
stof = np.roll(a, -24, axis=0)
gat = np.asarray(Image.fromarray(((a[..., 3] < 250)*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)/255
gat = np.where(zone & (yy < 170), gat, 0)[..., None]
uit = a.copy(); uit[..., :3] = a[..., :3]*(1-gat) + stof[..., :3]*gat
uit[..., 3] = np.where(zone, np.where(yy < 170, m*255, np.minimum(a[..., 3], m*255)), a[..., 3])
Image.fromarray(uit.round().clip(0, 255).astype('uint8'), 'RGBA').save(tex, quality=95, method=6, exact=True)
s = open(assets).read()
n, k = re.subn(r'(\nman1:")[^"]*', lambda q: q[1] + 'data:image/webp;base64,' + base64.b64encode(open(tex, 'rb').read()).decode(), s)
assert k == 1; open(assets, 'w').write(n)
