# a side-on cart wheel painted in the colours of the original one
N=768; g=(np.mgrid[0:N,0:N]+.5)/N*2.1-1.05; wy,wx=g; rr=np.hypot(wx,wy); th=np.arctan2(wy,wx); rs=np.random.default_rng(4)
def nz(u,v,seed):   # smooth noise on a (u,v) grid
    G=np.random.default_rng(seed).random((257,257)); u=u%256; v=v%256; a=u.astype(int); b=v.astype(int); f=u-a; h=v-b; f=f*f*(3-2*f); h=h*h*(3-2*h)
    return (G[a,b]*(1-f)+G[a+1,b]*f)*(1-h)+(G[a,b+1]*(1-f)+G[a+1,b+1]*f)*h
E=lambda d,w=.012: np.clip(.5-d/w,0,1)
LI,MI,DK=[np.array(c,float) for c in ((186,143,90),(128,92,52),(46,32,20))]
wob=(nz(th*5+40,rr*0+3,1)-.5)*.018
rim=E(rr-.985-wob)*E(.795+wob*.7-rr); col=np.zeros((N,N,3)); al=np.zeros((N,N))
def lay(m,c):
    global col,al
    col=col*(1-m[...,None])+c*m[...,None]; al=al+(1-al)*m
sp=np.zeros((N,N)); 
for i in range(10):
    a=i*np.pi/5+.13+(rs.random()-.5)*.03; u=wx*np.cos(a)+wy*np.sin(a); v=-wx*np.sin(a)+wy*np.cos(a); wd=.062-.022*np.clip((u-.15)/.7,0,1)
    m=E(np.abs(v)-wd-(nz(u*9+i*7,v*0+1,2)-.5)*.012)*E(.1-u)*E(u-.83); t=np.clip(.5-v/wd*.45+(nz(u*7+i*9,v*60+20,3)-.5)*.7,0,1)[...,None]; b=(.8+.35*rs.random()); c=(DK*1.3*(1-t)+LI*t)*b*(1-.35*np.exp(-((u-.8)/.07)**2)[...,None]); lay(m,c)
t=np.clip(.35+(nz(th*22+80,rr*70,5)-.5)*.9+.45*np.exp(-((rr-.84)/.04)**2)-.5*np.exp(-((rr-.80)/.012)**2),0,1)[...,None]; c=MI*.72*(1-t)+LI*t*.97
j=np.abs(((th/(2*np.pi)*5+.21)%1)-.5)*2*np.pi/5*rr; c=c*(1-.6*np.exp(-(j/.012)**2)[...,None])
iron=np.clip((rr-.925-wob)/.015,0,1)[...,None]; c=c*(1-iron)+(np.array([62,50,42])*(.75+.6*nz(th*30+90,rr*20,6))[...,None])*iron; lay(rim,c)
hub=E(rr-.205); t=np.clip(.55-(rr-.1)*2.2+(nz(wx*14+30,wy*14+30,7)-.5)*.8,0,1)[...,None]; c=DK*(1-t)+LI*.92*t; c=c*(1-.7*np.exp(-((rr-.15)/.014)**2)[...,None]); c=np.where((rr<.065)[...,None],DK*.8,c); lay(hub,c)
col=gb(col,2.2); al2=gb(al,2.0)
sv8=lambda n,c,a:(Image.fromarray(np.dstack([c,a*255]).clip(0,255).astype(np.uint8)).resize((384,384),Image.LANCZOS).save(f'tex/{n}.webp',quality=92,method=4,exact=True),meta.__setitem__(n,(-1.05,-1.05,1.05,1.05)))
sv8('wheel',col/np.maximum(gb((al>.02).astype(float),2.2),.05)[...,None],al2); sv8('wrim',np.zeros_like(col)+DK*1.15,gb(rim,2.0))
# light stays put while the wheel turns: brighter up left, darker down right
sh=np.clip((wx*.55+wy*.85)*.5+.12,0,.55)*E(rr-1.0,.05); sv8('wshade',np.zeros_like(col)+np.array([22,14,9]),sh)
