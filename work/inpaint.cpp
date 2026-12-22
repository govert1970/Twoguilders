// multi-scale patch inpainting. usage: inpaint in.raw W H out.raw ; in: per px float r,g,b,hole,label
#include <bits/stdc++.h>
using namespace std; typedef vector<float> V; const int R=3;
struct L{int w,h; V c; vector<uint8_t> m,l;};
static uint32_t s=1234567; inline uint32_t rn(){s^=s<<13;s^=s>>17;s^=s<<5;return s;}
L down(const L&a){L b;b.w=a.w/2;b.h=a.h/2;b.c.assign(b.w*b.h*3,0);b.m.assign(b.w*b.h,0);b.l.assign(b.w*b.h,0);
 for(int y=0;y<b.h;y++)for(int x=0;x<b.w;x++){float n=0;float c[3]={0,0,0};int hole=0;
  for(int j=0;j<2;j++)for(int i=0;i<2;i++){int q=(2*y+j)*a.w+2*x+i;if(a.m[q])hole++;else{n++;for(int k=0;k<3;k++)c[k]+=a.c[q*3+k];}}
  int o=y*b.w+x;b.m[o]=hole>0;b.l[o]=a.l[(2*y)*a.w+2*x];if(n)for(int k=0;k<3;k++)b.c[o*3+k]=c[k]/n;}return b;}
int main(int c,char**v){int W=atoi(v[2]),H=atoi(v[3]);V in(W*H*5);FILE*f=fopen(v[1],"rb");fread(in.data(),4,in.size(),f);fclose(f);
 vector<L> P(1);P[0].w=W;P[0].h=H;P[0].c.resize(W*H*3);P[0].m.resize(W*H);P[0].l.resize(W*H);
 for(int i=0;i<W*H;i++){for(int k=0;k<3;k++)P[0].c[i*3+k]=in[i*5+k];P[0].m[i]=in[i*5+3]>.5;P[0].l[i]=(int)in[i*5+4];}
 int N=5;for(int i=1;i<N;i++)P.push_back(down(P[i-1]));
 vector<int> nx,ny;V prev;int pw=0,ph=0;
 for(int lv=N-1;lv>=0;lv--){L&I=P[lv];int w=I.w,h=I.h;V cur=I.c;
  // valid source: whole patch outside hole
  vector<uint8_t> ok(w*h,0),need(w*h,0);
  for(int y=R;y<h-R;y++)for(int x=R;x<w-R;x++){bool g=true,n=false;for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++)if(I.m[(y+j)*w+x+i]){g=false;n=true;}ok[y*w+x]=g;need[y*w+x]=n;}
  if(lv==N-1){ // onion fill
   vector<uint8_t> m=I.m;bool any=true;while(any){any=false;vector<uint8_t> m2=m;for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(m[y*w+x]){float a[3]={0,0,0},n=0;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=w||Y>=h||m[Y*w+X])continue;n++;for(int k=0;k<3;k++)a[k]+=cur[(Y*w+X)*3+k];}
     if(n){for(int k=0;k<3;k++)cur[(y*w+x)*3+k]=a[k]/n;m2[y*w+x]=0;any=true;}}m=m2;}
  } else for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(I.m[y*w+x]){int q=min(y/2,ph-1)*pw+min(x/2,pw-1);for(int k=0;k<3;k++)cur[(y*w+x)*3+k]=prev[q*3+k];}
  int maxdy=max(3,45>>lv), maxdx=max(12,420>>lv);
  auto valid=[&](int x,int y,int sx,int sy){return sx>=R&&sy>=R&&sx<w-R&&sy<h-R&&ok[sy*w+sx]&&I.l[sy*w+sx]==I.l[y*w+x]&&abs(sy-y)<=maxdy*(I.l[y*w+x]==1?1:2)&&abs(sx-x)<=maxdx;};
  auto dist=[&](int x,int y,int sx,int sy,float best){float d=0;for(int j=-R;j<=R;j++){for(int i=-R;i<=R;i++){int a=((y+j)*w+x+i),b=((sy+j)*w+sx+i);float wt=I.m[a]?1.f:2.5f;for(int k=0;k<3;k++){float t=cur[a*3+k]-cur[b*3+k];d+=wt*t*t;}}if(d>best)return d;}return d+ .02f*(abs(sx-x)+3*abs(sy-y));};
  vector<int> mx(w*h,-1),my(w*h,-1);V D(w*h,1e30f);
  for(int y=R;y<h-R;y++)for(int x=R;x<w-R;x++)if(need[y*w+x]){int q=y*w+x;
    if(!nx.empty()){int p=min(y/2,ph-1)*pw+min(x/2,pw-1);if(nx[p]>=0){int sx=nx[p]*2+(x&1),sy=ny[p]*2+(y&1);if(valid(x,y,sx,sy)){mx[q]=sx;my[q]=sy;}}}
    for(int t=0;t<400&&mx[q]<0;t++){int sx=x+(int)(rn()%(2*maxdx+1))-maxdx,sy=y+(int)(rn()%(4*maxdy+1))-2*maxdy;if(valid(x,y,sx,sy)){mx[q]=sx;my[q]=sy;}}}
  int EM=lv==0?5:(lv==1?8:14);
  for(int e=0;e<EM;e++){
   for(int y=R;y<h-R;y++)for(int x=R;x<w-R;x++){int q=y*w+x;if(mx[q]>=0)D[q]=dist(x,y,mx[q],my[q],1e30f);}
   for(int it=0;it<4;it++){bool rv=it&1;int d=rv?1:-1;
    for(int yy=R;yy<h-R;yy++)for(int xx=R;xx<w-R;xx++){int x=rv?w-1-xx:xx,y=rv?h-1-yy:yy;int q=y*w+x;if(!need[q])continue;
     auto tr=[&](int sx,int sy){if(!valid(x,y,sx,sy))return;float dd=dist(x,y,sx,sy,D[q]);if(dd<D[q]){D[q]=dd;mx[q]=sx;my[q]=sy;}};
     if(x+d>=0&&x+d<w&&mx[q+d]>=0)tr(mx[q+d]-d,my[q+d]);if(y+d>=0&&y+d<h&&mx[q+d*w]>=0)tr(mx[q+d*w],my[q+d*w]-d);
     if(mx[q]>=0)for(int r=maxdx;r>=1;r/=2){int ry=max(1,min(r,2*maxdy));tr(mx[q]+(int)(rn()%(2*r+1))-r,my[q]+(int)(rn()%(2*ry+1))-ry);}}}
   V a(w*h*3,0),n(w*h,0);
   bool last=e>=EM-1&&lv==0;
   for(int y=R;y<h-R;y++)for(int x=R;x<w-R;x++){int q=y*w+x;if(mx[q]<0)continue;float wt=exp(-D[q]/(49*3*180.f))+1e-6f;for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){int t=(y+j)*w+x+i;if(!I.m[t])continue;float ww=wt*exp(-(i*i+j*j)/(last?.5f:4.f));int b=(my[q]+j)*w+mx[q]+i;n[t]+=ww;for(int k=0;k<3;k++)a[t*3+k]+=ww*cur[b*3+k];}}
   for(int t=0;t<w*h;t++)if(I.m[t]&&n[t]>0)for(int k=0;k<3;k++)cur[t*3+k]=a[t*3+k]/n[t];
  }
  prev=cur;nx=mx;ny=my;pw=w;ph=h;}
 f=fopen(v[4],"wb");fwrite(prev.data(),4,prev.size(),f);fclose(f);}
