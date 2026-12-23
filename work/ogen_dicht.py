# Maakt van twee schilderijen één knipperend portret.
#
# Je geeft: het schilderij met open ogen en hetzelfde schilderij met gesloten ogen.
# Je krijgt: het schilderij met gesloten ogen, precies op het eerste gelegd en op kleur gebracht,
#            de plek van de ogen (om in PORTRET.ogen te zetten), en twee controlebeelden.
#
# Gebruik, vanuit de hoofdmap van de repository:
#   python3 work/ogen_dicht.py <open.webp> <dicht.png> <uit.webp> <map voor controlebeelden>
# Nodig: pip install opencv-python-headless
#
# Het programma stopt met een melding als de twee schilderijen te veel van elkaar verschillen.
import cv2, numpy as np, sys, os

OPEN, DICHT, UIT, CONTROLE = sys.argv[1:5]
os.makedirs(CONTROLE, exist_ok=True)

o = cv2.imread(OPEN)
H, W = o.shape[:2]
c = cv2.resize(cv2.imread(DICHT), (W, H), interpolation=cv2.INTER_LANCZOS4)

# 1. Op elkaar leggen: zoek dezelfde punten in beide schilderijen (bovenste twee derde: hoofd en schouders).
sift = cv2.SIFT_create(8000)
def punten(img):
    m = np.zeros((H, W), np.uint8); m[: int(H * 0.66)] = 255
    return sift.detectAndCompute(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), m)
ko, do = punten(o); kc, dc = punten(c)
paren = [a for a, b in cv2.BFMatcher().knnMatch(dc, do, k=2) if a.distance < 0.75 * b.distance]
src = np.float32([kc[g.queryIdx].pt for g in paren]); dst = np.float32([ko[g.trainIdx].pt for g in paren])
M, goed = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=4)
schaal = float(np.hypot(M[0, 0], M[1, 0])); draai = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
print('op elkaar leggen: %d van %d punten bruikbaar; schaal %.3f, draaiing %.2f graden, verschuiving %.1f en %.1f beeldpunten'
      % (int(goed.sum()), len(paren), schaal, draai, M[0, 2], M[1, 2]))
if int(goed.sum()) < 30 or abs(schaal - 1) > 0.05 or abs(draai) > 3:
    sys.exit('STOP: de twee schilderijen passen niet goed op elkaar. Vraag een nieuwe versie met gesloten ogen.')
w = cv2.warpAffine(c, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
of = o.astype(np.float32)

# 2. De ogen vinden: de twee plekken in de bovenste helft waar de schilderijen het meest verschillen.
def verschil(a, b):
    return cv2.GaussianBlur(np.abs(a - b).mean(axis=2), (0, 0), W / 300)
d = verschil(of, w); d[int(H * 0.55):] = 0
n, labels, stats, mid = cv2.connectedComponentsWithStats((d > 9).astype(np.uint8))
vlekken = sorted(range(1, n), key=lambda i: -stats[i, cv2.CC_STAT_AREA])[:2]
if len(vlekken) < 2:
    sys.exit('STOP: ik vind geen twee ogen die verschillen. Zijn de ogen in het tweede schilderij wel dicht?')
vlekken.sort(key=lambda i: stats[i, cv2.CC_STAT_LEFT])
ogen = []
for i in vlekken:
    x, y, bw, bh = stats[i, :4]
    ogen.append((x + bw / 2, y + bh / 2, bw / 2, bh / 2))

# 3. Kleur gelijktrekken op de huid rond de ogen (zonder de ogen zelf).
xs = [e[0] for e in ogen]; ys = [e[1] for e in ogen]; r = max(e[2] for e in ogen)
m = np.zeros((H, W), bool)
m[int(min(ys) - 4 * r):int(max(ys) + 5 * r), int(min(xs) - 4 * r):int(max(xs) + 4 * r)] = True
yy, xx = np.ogrid[:H, :W]
for cx, cy, rx, ry in ogen:
    m &= ~(((xx - cx) / (rx * 1.6)) ** 2 + ((yy - cy) / (ry * 1.8)) ** 2 < 1)
for k in range(3):
    a = of[..., k][m]; b = w[..., k][m]
    g = a.std() / b.std()
    w[..., k] = np.clip(w[..., k] * g + a.mean() - g * b.mean(), 0, 255)
rest = float(np.abs(of - w).mean(axis=2)[m].mean())
print('kleur: gemiddeld verschil op de huid rond de ogen na gelijktrekken %.1f (op een schaal van 255)' % rest)
if rest > 9:
    sys.exit('STOP: ook buiten de ogen verschillen de schilderijen te veel. Vraag een nieuwe versie met gesloten ogen.')

# 4. Wegschrijven en de plek van de ogen melden.
cv2.imwrite(UIT, w.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
print('geschreven:', UIT)
print('\nZet dit in PORTRET.ogen (web/portrait.js):')
for cx, cy, rx, ry in ogen:
    # het menggebied in portrait.js is 1,7 keer rx en 4,0 keer ry; het moet de hele verschilvlek ruim dekken
    print('      { cx: %.4f, cy: %.4f, rx: %.4f, ry: %.4f },' % (cx / W, cy / H, rx * 1.5 / 1.7 / W, ry * 1.5 / 4.0 / H))
print('En als lichtplek (PORTRET.licht), iets boven en opzij van het midden tussen de ogen: { x: %.2f, y: %.2f }'
      % ((xs[0] + xs[1]) / 2 / W - 0.05, (ys[0] + ys[1]) / 2 / H - 0.02))

# 5. Controlebeelden: open, dicht en gemengd naast elkaar; en een kaart van de verschillen.
x0, x1 = int(max(0, min(xs) - 5 * r)), int(min(W, max(xs) + 5 * r)); y0, y1 = int(max(0, min(ys) - 4 * r)), int(min(H, max(ys) + 6 * r))
a = o[y0:y1, x0:x1]; b = w.astype(np.uint8)[y0:y1, x0:x1]
cv2.imwrite(CONTROLE + '/naast_elkaar.png', np.hstack([a, b, cv2.addWeighted(a, 0.5, b, 0.5, 0)]))
kaart = np.clip(verschil(of, w)[y0:y1, x0:x1] * 6, 0, 255).astype(np.uint8)
cv2.imwrite(CONTROLE + '/verschil.png', cv2.applyColorMap(kaart, cv2.COLORMAP_INFERNO))
