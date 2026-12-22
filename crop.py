import sys
from PIL import Image, ImageDraw
im=Image.open('/home/user/guilders/src.png').convert('RGB')
x0,y0,x1,y1=map(int,sys.argv[1:5]); s=float(sys.argv[5]); g=int(sys.argv[7])
k=im.width/2000; c=im.crop(tuple(int(v*k) for v in (x0,y0,x1,y1))).resize((int((x1-x0)*s),int((y1-y0)*s)),3); d=ImageDraw.Draw(c)
for x in range(-(-x0//g)*g,x1,g):
    d.line([((x-x0)*s,0),((x-x0)*s,c.height)],fill=(255,255,0) if x%(5*g)==0 else (110,110,70))
    if x%(2*g)==0: d.text(((x-x0)*s+2,1),str(x),fill=(0,255,255))
for y in range(-(-y0//g)*g,y1,g):
    d.line([(0,(y-y0)*s),(c.width,(y-y0)*s)],fill=(255,255,0) if y%(5*g)==0 else (110,110,70))
    if y%(2*g)==0: d.text((1,(y-y0)*s+1),str(y),fill=(0,255,255))
c.save(sys.argv[6])
