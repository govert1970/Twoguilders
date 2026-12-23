# Legt het schilderij met gesloten ogen precies op het schilderij met open ogen en trekt de kleur gelijk.
# Gebruik: python3 work/ogen_dicht.py <schilderij met gesloten ogen> <werkmap voor controlebeelden>
# Schrijft web/assets/portret_pinto_ogen_dicht.webp. Nodig: pip install opencv-python-headless
# Draaien vanuit de hoofdmap van de repository.
import cv2, numpy as np, sys, os
SRC, S = sys.argv[1], sys.argv[2]
os.makedirs(S + '/dicht', exist_ok=True)
o=cv2.imread('web/assets/portret_pinto.webp')            # open, 1200x1600
c=cv2.imread(SRC)
c=cv2.resize(c,(1200,1600),interpolation=cv2.INTER_LANCZOS4)
sift=cv2.SIFT_create(6000)
def feats(img,roi):
    m=np.zeros(img.shape[:2],np.uint8); x0,y0,x1,y1=roi; m[y0:y1,x0:x1]=255
    return sift.detectAndCompute(cv2.cvtColor(img,cv2.COLOR_BGR2GRAY),m)
roi=(300,180,800,760)   # gezicht: voorhoofd, wenkbrauwen, neus, baard
ko,do=feats(o,roi); kc,dc=feats(c,(250,130,850,820))
m=cv2.BFMatcher().knnMatch(dc,do,k=2)
good=[a for a,b in m if a.distance<0.75*b.distance]
src=np.float32([kc[g.queryIdx].pt for g in good]); dst=np.float32([ko[g.trainIdx].pt for g in good])
M,inl=cv2.estimateAffinePartial2D(src,dst,method=cv2.RANSAC,ransacReprojThreshold=4)
print('punten',len(good),'bruikbaar',int(inl.sum())); print(M)
sc=np.hypot(M[0,0],M[1,0]); print('schaal %.3f draai %.2f graden verschuiving %.1f, %.1f'%(sc,np.degrees(np.arctan2(M[1,0],M[0,0])),M[0,2],M[1,2]))
w=cv2.warpAffine(c,M,(1200,1600),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
cv2.imwrite(S+'/dicht/gericht.png',w)
# controle: gezicht naast elkaar en over elkaar
x0,y0,x1,y1=330,250,760,620
a=o[y0:y1,x0:x1]; b=w[y0:y1,x0:x1]; mix=cv2.addWeighted(a,0.5,b,0.5,0)
cv2.imwrite(S+'/dicht/controle.png',np.hstack([a,b,mix]))

# ---- kleur gelijktrekken en wegschrijven ----
o=cv2.imread('web/assets/portret_pinto.webp').astype(np.float32)
w=cv2.imread(S+'/dicht/gericht.png').astype(np.float32)
# kleur gelijktrekken op de huid rond de ogen (zonder de ogen zelf)
m=np.zeros(o.shape[:2],bool); m[300:520,380:740]=True
eyes=[(481,400,60,30),(600,378,62,32)]
for cx,cy,rx,ry in eyes:
    yy,xx=np.ogrid[:1600,:1200]; m &= ~(((xx-cx)/rx)**2+((yy-cy)/ry)**2<1)
for ch in range(3):
    a=o[...,ch][m]; b=w[...,ch][m]
    g=a.std()/b.std(); off=a.mean()-g*b.mean(); print('kanaal',ch,'versterking %.3f verschuiving %.1f'%(g,off))
    w[...,ch]=np.clip(w[...,ch]*g+off,0,255)
d=np.abs(o-w).mean(axis=2); d=cv2.GaussianBlur(d,(0,0),4)
ys,xs=np.where((d>14)&m.__or__(True))
face=d[250:560,380:760]; ys,xs=np.where(face>14); print('verschil groter dan 14: x %d..%d  y %d..%d'%(xs.min()+380,xs.max()+380,ys.min()+250,ys.max()+250))
vis=np.clip(d[250:620,330:760]*6,0,255).astype(np.uint8)
cv2.imwrite(S+'/dicht/verschil.png',cv2.applyColorMap(vis,cv2.COLORMAP_INFERNO))
cv2.imwrite('web/assets/portret_pinto_ogen_dicht.webp',w.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
print('rest van het gezicht, gemiddeld verschil na kleur: %.1f'%np.abs(o-w).mean(axis=2)[m].mean())
