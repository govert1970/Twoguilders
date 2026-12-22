import sys; sys.path.insert(0,'work')
import numpy as np, subprocess, json, os
from PIL import Image, ImageDraw, ImageFilter
from shapes import *
os.makedirs('tex',exist_ok=True)
W,H=2000,1333; full=Image.open('src.png').convert('RGB'); src=np.asarray(full.resize((W,H),Image.LANCZOS)).astype(np.float32)
yy,xx=np.mgrid[0:H,0:W]
def poly(ps,s=1,box=(0,0,W,H)):
    x0,y0,x1,y1=box; im=Image.new('L',(int((x1-x0)*s*2),int((y1-y0)*s*2))); ImageDraw.Draw(im).polygon([((x-x0)*s*2,(y-y0)*s*2) for x,y in ps],fill=255)
    return np.asarray(im.resize((int((x1-x0)*s),int((y1-y0)*s)),Image.BOX)).astype(np.float32)/255
def gb(a,r):
    if a.ndim==3: return np.stack([gb(a[...,i],r) for i in range(a.shape[2])],-1)
    k=np.exp(-.5*(np.arange(-int(3*r+1),int(3*r+1)+1)/r)**2);k/=k.sum();n=len(k)//2
    for ax in (0,1):
        p=np.pad(a,[(n,n) if i==ax else (0,0) for i in (0,1)],mode='edge'); a=sum(k[i]*(p[i:i+a.shape[0]] if ax==0 else p[:,i:i+a.shape[1]]) for i in range(len(k)))
    return a
def dil(m,r): return np.asarray(Image.fromarray((m>.02).astype(np.uint8)*255).filter(ImageFilter.MaxFilter(2*r+1)))>0
line=lambda P:np.interp(np.arange(W),*np.array(P,float).T)
def inpaint(img,hole,lab,box):
    x0,y0,x1,y1=box; i=img[y0:y1,x0:x1]; h=hole[y0:y1,x0:x1]; l=lab[y0:y1,x0:x1]; t=f'work/i{x0}_{y0}'
    np.dstack([i,h.astype(np.float32),l.astype(np.float32)]).astype(np.float32).tofile(t)
    subprocess.check_call(['work/inpaint',t,str(x1-x0),str(y1-y0),t+'o']); o=np.fromfile(t+'o',np.float32).reshape(y1-y0,x1-x0,3); os.remove(t);os.remove(t+'o'); out=img.copy(); out[y0:y1,x0:x1]=o; return out
base=line(BASE); lab=np.where(yy>base[None],1,2)
hole=np.zeros((H,W),bool)
for p in [WOMAN,*SHOES,CART_FULL,LEG,LEGA,MAN1,HAND,MAN2]: hole|=dil(poly(p),4)
hole|=poly([(1205,1160),(1365,1160),(1450,1152),(1570,1165),(1560,1192),(1375,1200),(1355,1290),(1210,1290)])>.3       # her shadow + reflection
hole|=poly([(478,984),(690,984),(690,1010),(655,1018),(650,1062),(490,1056),(478,1010)])>.3                              # cart shadow + reflection
plate=inpaint(src,hole,lab,(380,780,1700,1333))
# the wall behind the maid is plain plaster: continue the clean plaster found to its right
tile=src[843:903,1398:1508]; tile=np.vstack([tile,tile[::-1],tile])[:135]; tile=tile[:,:104]
q=poly([(1240,892),(1306,890),(1343,896),(1343,1012),(1322,1018),(1240,1004)])*hole; q=gb(q,1.6)*gb(hole.astype(np.float32),.8); q=np.clip(q*1.5-.15,0,1)[888:1023,1240:1344,None]
sh=np.linspace(.97,.74,135)[:,None,None]*np.linspace(.86,1,104)[None,:,None]
plate[888:1023,1240:1344]=plate[888:1023,1240:1344]*(1-q)+tile*sh*q
P=1.92; pw,ph=full.size
big=np.asarray(full.resize((pw,ph),Image.LANCZOS)).astype(np.float32); up=np.asarray(Image.fromarray(plate.clip(0,255).astype(np.uint8)).resize((pw,ph),Image.LANCZOS)).astype(np.float32)
m=np.asarray(Image.fromarray((dil(hole,1)*255).astype(np.uint8)).resize((pw,ph),Image.BILINEAR)).astype(np.float32)/255
grain=np.random.default_rng(1).normal(0,3,(ph,pw,1)); big=big*(1-m[...,None])+(up+grain)*m[...,None]
Image.fromarray(big.clip(0,255).astype(np.uint8)).save('tex/plate.jpg',quality=88)
full.save('page/orig.jpg',quality=88)
# sky
s0=poly(SKY); b=src[...,2]; soft=np.clip((b-112)/38,0,1); soft=soft*soft*(3-2*soft); band=dil(s0,3)&dil(1-s0,3)
tree=poly(TREE)>.5; sky=np.where(band,np.where(s0>.5,soft,soft*.5),s0); sky=np.where(tree&(s0>.3),np.minimum(sky,soft),sky)
sky=np.where(dil(poly(CHAIN),2),1,sky)
hs=dil(1-sky,3)&(yy<735); small=lambda a:a[::2,::2]
# far-off sky under the roofs only needs plausible cloud
hs|=dil(poly(CHAIN),4)
t=inpaint(src,hs,np.where(yy<735,3,9),(0,0,W,740)); R=lambda a,sz:np.asarray(Image.fromarray(a.clip(0,255).astype(np.uint8)).resize(sz,Image.BICUBIC)).astype(np.float32)
sz=(pw,1411); hm=R(gb(hs[:735].astype(np.float32),1.2)*255,sz)[...,None]/255; hm=np.clip(hm*1.6,0,1)
Image.fromarray((np.asarray(full)[:1411]*(1-hm)+R(t[:735],sz)*hm).clip(0,255).astype(np.uint8)).save('tex/sky.jpg',quality=86)
wall=np.clip(yy-line(WALL)[None]+.5,0,1); wall[:,726:]=0
ground=np.clip((yy-base[None])/3,0,1)*(1-wall)
tr=gb(poly(TREE),5)*np.clip((800-yy)/120,0,1); water=gb(poly(WATER[0]),1)
lum=src.mean(-1); win=np.zeros((H,W),np.float32)
for q,g in WIN: win=np.maximum(win,poly(q)*g)
win*=np.clip((118-lum)/45,0,1); win[(xx>1690)&(xx<1757)&(yy>750)&(yy<985)]*=.6
child=gb(poly([(1701,884),(1702,870),(1709,862),(1719,860),(1728,866),(1731,880),(1730,892),(1742,902),(1750,918),(1757,930),(1754,938),(1742,932),(1743,950),(1747,982),(1698,982),(1700,950),(1703,930),(1696,925),(1696,912),(1702,900),(1708,893)]),1.2)
door=poly(WIN[8][0]); win=win*(1-door)+door*.32*np.clip((150-lum)/60,.55,1)*(1-child)
trunk=gb(poly(TRUNK),.8)
sv=lambda n,*c:Image.fromarray((np.dstack(c)*255).clip(0,255).astype(np.uint8)).save(n)
sv('tex/m0.png',sky,ground,tr); sv('tex/m1.png',water,np.maximum(wall,trunk),win)
# ---------- cut-outs
S=1.92; meta={}
def cut(n,ps,minus=[],pad=6,scale=S,img=None):
    xs=[p[0] for q in ps for p in q]; ys=[p[1] for q in ps for p in q]; bx=(int(min(xs))-pad,int(min(ys))-pad,int(max(xs))+pad,int(max(ys))+pad)
    sz=(int((bx[2]-bx[0])*scale),int((bx[3]-bx[1])*scale))
    c=np.asarray((full.crop(tuple(int(v*S) for v in bx)) if img is None else Image.fromarray(img.clip(0,255).astype(np.uint8)).crop(bx)).resize(sz,Image.LANCZOS)).astype(np.float32)
    m=np.zeros(c.shape[:2],np.float32)
    for q in ps: m=np.maximum(m,poly(q,scale,bx))
    for q in minus: m=np.minimum(m,1-poly(q,scale,bx))
    r=scale*2.2; inn=np.clip((gb(m,r*.7)-.72)/.28,0,1); out=np.clip((.28-gb(m,r*.7))/.28,0,1); nf,nb=gb(inn,r),gb(out,r)
    Fm=gb(c*inn[...,None],r)/(nf[...,None]+1e-4); Bm=gb(c*out[...,None],r)/(nb[...,None]+1e-4); d=Fm-Bm; dd=(d*d).sum(-1)
    al=np.clip((((c-Bm)*d).sum(-1)/(dd+60)-.2)/.6,0,1); cf=np.clip(dd/3000,0,1)*np.clip(nf*8,0,1)*.6; mb=gb(m,scale*.55)
    a=np.where((mb>.03)&(mb<.97),mb*(1-cf)+al*cf,mb); a=np.clip((a-.25)/.55,0,1)*(mb>.04)
    k=(np.clip((.85-gb(m,scale*.5))/.5,0,1)*np.clip(nf*8,0,1))[...,None]; c=c*(1-k)+Fm*k
    Image.fromarray(np.dstack([c,a*255]).clip(0,255).astype(np.uint8)).save(f'tex/{n}.webp',quality=90,method=4,exact=True); meta[n]=bx
# her dress without the bucket
bh=dil(poly(BUCKET),3); l2=np.where(poly(WOMAN)>.9,1,2); l2=np.where((l2==1)&((b<src[...,0]-4)|(lum>150)),3,l2); l2=np.where(bh,1,l2)
dress=inpaint(src,bh,l2,(1180,980,1370,1160)); d2=src.copy(); d2[bh]=dress[bh]
hand=poly([(1246,1000),(1272,1000),(1271,1036),(1262,1039),(1248,1034)])>.5; d2[hand]=src[hand]
cut('dress',[WOMAN],img=d2); cut('bucket',[BUCKET]); 
sh=src.copy(); 
for y in range(1100,1153): sh[y,1300:1345]=src[1153+(y%3),1300:1345]*.85
cut('shoe',[[(1316,1108),(1335,1108),(1337,1152),(1341,1157),(1352,1168),(1363,1173),(1363,1180),(1350,1183),(1332,1179),(1316,1176),(1315,1160)]],img=sh)

# cart without its painted wheels: board where the old wheel stood
bw=dil(poly([(483,968),(482,952),(486,943),(493,939),(500,940),(507,947),(511,958),(511,968)]),2)
lc=np.where(poly([(470,932),(523,931),(523,960),(484,960)])>.9,1,2); lc=np.where(bw,1,lc); cb=inpaint(src,bw,lc,(440,900,600,1010)); c2=np.asarray(full).astype(np.float32).copy()
big_cb=np.asarray(Image.fromarray(cb.clip(0,255).astype(np.uint8)).resize(full.size,Image.BICUBIC)).astype(np.float32); bm=np.asarray(Image.fromarray((gb(bw.astype(np.float32),1)*255).astype(np.uint8)).resize(full.size,Image.BILINEAR)).astype(np.float32)[...,None]/255
keep=full; full=Image.fromarray((c2*(1-bm)+big_cb*bm).clip(0,255).astype(np.uint8)); cut('cart',[CART]); full=keep
exec(open('work/wheel.py').read())
cut('leg',[LEG]); cut('man1',[MAN1],[HAND]); cut('hand',[HAND]); cut('man2',[MAN2]); cut('chain',[CHAIN],pad=4)
json.dump(meta,open('tex/meta.json','w'))
