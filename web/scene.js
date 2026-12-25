// Living painting. All positions are in "painting units": the picture is 2000 x 1333.
{
const W=2000,H=1333,HORIZON=795,$=i=>document.getElementById(i),cv=$('cv');
// Maker page (maker.html) has sliders and buttons; the game page (index.html) shows only the scene.
const MAKER=!!$('dials');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},TAU=Math.PI*2,{sin,cos,abs,hypot}=Math;
// ---- settings: these numbers are what a game would drive
const DIALS=[['wind','Wind'],['cloud','Clouds'],['smoke','Chimney smoke'],['water','Water'],['dusk','Evening sun']];
// the top of each slider: beyond this the movement stops looking natural
const LIM={wind:.58,cloud:.52,smoke:1,water:1,dusk:1};
const PRESETS={Morning:{wind:.35,cloud:.35,smoke:.5,water:.4,dusk:0},'Windy noon':{wind:.58,cloud:.52,smoke:.6,water:.8,dusk:.08},'Late sun':{wind:.25,cloud:.3,smoke:.5,water:.35,dusk:.55},'Evening light':{wind:.2,cloud:.25,smoke:.6,water:.3,dusk:1}};
const set={...PRESETS['Windy noon']},now={...set};
const GL=`#version 300 es
precision highp float;
`;
const COMMON=`uniform float t,wind,cloud,smoke,water,dusk,ct,wt;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.17;}
vec3 grade(vec3 c,vec2 p,float sky){
 float n=vn(vec2(p.x*.0017-ct*.045,p.y*.0042+3.7))*.7+vn(vec2(p.x*.004-ct*.1,p.y*.008))*.3;
 float sh=smoothstep(.42,.66,n)*(.12+.24*cloud)*(1.-sky)*(1.-dusk);c*=mix(vec3(1.03),vec3(.55,.60,.72),sh);
 float g=sin(3.14159*min(1.,dusk*1.05));c=mix(c,c*vec3(1.16,.94,.70)+vec3(.05,.015,0.)*sky*(p.y/700.),g*.75);
 c*=1.-.22*dusk*(1.-.5*sky);float d=smoothstep(.5,1.,dusk);float l=dot(c,vec3(.3,.59,.11));vec3 nt=mix(vec3(l),c,.62)*vec3(.24,.32,.52)+sky*vec3(.10,.05,.03)*smoothstep(150.,700.,p.y);return mix(c,nt,d);}
`;
const VS=GL+`uniform vec4 view;in vec2 P;in vec2 T;out vec2 uv,pos;void main(){uv=T;pos=P;gl_Position=vec4((P.x-view.x)*view.z/1000.,(view.y-P.y)*view.z/666.5,0,1);}`;
const PLATE=GL+COMMON+`in vec2 uv,pos;out vec4 o;uniform sampler2D plate,sky,m0,m1;uniform float front;
float bulk(vec2 q){vec3 c=textureLod(sky,q,6.).rgb;float b=mix(.58,.86,min(1.,q.y*1.5));return smoothstep(b+.03,b+.28,c.r/c.b);}
// Clouds flow like smoke: every part has its own speed and direction, bodies swell outward, edges melt away and form again.
vec2 flow(vec2 q){float e=.02;vec2 n=q*vec2(5.5,2.6)+vec2(ct*.006,-ct*.004);
 float a=fbm(n),dx=fbm(n+vec2(e*5.5,0.))-a,dy=fbm(n+vec2(0.,e*2.6))-a;vec2 curl=vec2(dy,-dx*.8)/e;
 vec2 swell=vec2(bulk(q+vec2(.02,0.))-bulk(q-vec2(.02,0.)),bulk(q+vec2(0.,.05))-bulk(q-vec2(0.,.05)));
 return vec2(-.0011,.0)*(1.5-q.y)+curl*vec2(.0008,.0010)+swell*vec2(.0014,.0034);}
vec3 clouds(vec2 q){float on=smoothstep(0.,16.,ct);vec2 v=flow(q);float u=ct/26.+(vn(q*vec2(7.,3.5))-.5)*.5*on;
 float f0=fract(u),f1=fract(u+.5),w=abs(f0-.5)*2.;w=w*w*(3.-2.*w);
 vec2 fine=(vec2(fbm(q*vec2(16.,7.)+vec2(ct*.05,-ct*.03)),fbm(q*vec2(16.,7.)+vec2(9.-ct*.04,ct*.05)))-.5)*vec2(.010,.016)*on;
 vec3 s=mix(texture(sky,q+v*(f0-.5)*26.+fine).rgb,texture(sky,q+v*(f1-.5)*26.+fine).rgb,w);
 float lo=mix(.58,.86,min(1.,q.y*1.5));float m=smoothstep(lo+.03,lo+.28,s.r/s.b);vec3 blue=mix(vec3(.40,.56,.73),vec3(.64,.70,.77),clamp(q.y,0.,1.));
 float n=fbm(q*vec2(13.,6.)-v*ct*3.+vec2(ct*.045,-ct*.06))*.75+vn(q*vec2(48.,21.)+vec2(ct*.12,-ct*.1))*.25;
 float melt=smoothstep(.50,.30,n)*(1.-m*.72)*smoothstep(.02,.3,m)*on;
 float grow=smoothstep(.55,.78,n)*smoothstep(.15,.6,bulk(q))*(1.-m)*on;
 s=mix(s,blue,melt*.8);return mix(s,mix(blue,vec3(.90,.88,.85),.75),grow*.6);}
float plume(vec2 p,vec2 b,float s,float k){float up=(b.y-p.y)/s,along=(p.x-b.x)/s;if(up<-3.||up>300.)return 0.;
 // in wind the plume lies over and breaks into puffs instead of stretching
 float bend=wind*.85*up*(.5+up*.007)+.1*up;float lie=1.+wind*1.1;float w=(4.5+up*.2)*lie;float dx=along-bend-(vn(vec2(up*.03-t*.34,k))-.5)*(6.+up*.5);if(abs(dx)>w*2.6)return 0.;
 vec2 q=vec2(along*.055+k*9.-t*(.15+wind*.75),up*.055/lie-t*.42);float n=fbm(q)+.45*vn(q*3.1);
 return exp(-dx*dx/(w*w))*smoothstep(-2.,6.,up)*smoothstep(290./lie,20.,up)*smoothstep(.42,.98,n);}
float man(vec2 p,vec4 q){return smoothstep(q.z*1.7,q.z*.8,abs(p.x-q.x))*smoothstep(q.y,q.y-q.w,p.y)*step(q.y-q.w-12.,p.y);}
void main(){vec2 p=pos;vec4 a=texture(m0,uv),b=texture(m1,uv);vec2 d=vec2(0);
 if(a.b>.01){float reach=smoothstep(760.,330.,p.y)*(.35+.65*min(1.,abs(p.x-110.)/200.));float gust=.35+.9*vn(vec2(wt*.35-p.x*.0012,1.));
  d+=a.b*reach*wind*gust*vec2(sin(wt*1.25+p.y*.004)*7.+3.,sin(wt*1.05+p.x*.009)*3.5);
  d+=a.b*reach*(.25+wind)*vec2(vn(p*.035+vec2(wt*1.9,0.))-.5,vn(p*.035+vec2(5.,wt*2.1))-.5)*vec2(5.,6.);}
 if(b.r>.01){float k=.5+smoothstep(1190.,1333.,p.y);d+=b.r*water*k*vec2(sin(p.y*.22/k-t*1.5+vn(p*.02+t*.25)*6.)*5.,(vn(vec2(p.x*.018,p.y*.09)+t*.55)-.5)*12.);}
 // tiny life for the people who stay part of the painting
 d.x+=man(p,vec4(327.,900.,24.,80.))*sin(t*.9)*1.3+man(p,vec4(168.,912.,13.,60.))*sin(t*1.1)*1.+man(p,vec4(190.,910.,9.,60.))*sin(t*.8+2.)*1.+man(p,vec4(423.,858.,10.,42.))*sin(t*.7)*.8+man(p,vec4(532.,857.,10.,42.))*sin(t*1.+1.)*.8;
 float ch=smoothstep(1695.,1706.,p.x)*smoothstep(1752.,1738.,p.x)*step(845.,p.y)*smoothstep(985.,870.,p.y);d+=ch*vec2(sin(t*.55)*2.6+sin(t*1.7)*.6,sin(t*1.1)*.9);
 vec2 q=(p+d)/vec2(2000,1333);vec3 c=texture(plate,q).rgb;float sm=texture(m0,q).r;
 if(front<.5&&sm>.01){c=mix(c,clouds(vec2(p.x/2000.,p.y/735.)),sm);}
 if(b.r>.01){c+=b.r*water*.22*pow(vn(vec2(p.x*.035,p.y*.2)+vec2(t*.5,-t*.8)),4.)*vec3(.8,.95,1.1);}
 if(a.g>.01){float l=dot(c,vec3(.33));c+=a.g*smoothstep(.42,.75,l)*(vn(vec2(p.x*.05,p.y*.25)+t*vec2(.3,.7))-.5)*.16;}
 c=grade(c,p,sm);
 if(front<.5&&smoke>0.){float s=plume(p,vec2(1571.,68.),1.05,1.)+plume(p,vec2(725.,381.),.8,2.)+plume(p,vec2(1030.,331.),.72,5.)*.8+plume(p,vec2(345.,567.),.5,3.)+plume(p,vec2(459.,636.),.36,4.);
  vec3 sc=mix(vec3(.80,.80,.82),vec3(.93,.90,.86),vn(p*.03));sc=grade(sc,p,1.);c=mix(c,sc,clamp(s*smoke*1.5,0.,.75));}
 float al=1.;if(front>.5)al=b.g;o=vec4(c*al,al);}`;
const SPR=GL+COMMON+`in vec2 uv,pos;out vec4 o;uniform sampler2D tex;uniform float alpha,tone,refl,foot,minY;void main(){vec2 q=uv;if(refl>.5)q.x+=(vn(vec2(pos.x*.03,pos.y*.25)+t)-.5)*.05;vec4 c=texture(tex,q);if(pos.y<minY)discard;float a=c.a*alpha;if(refl>.5)a*=smoothstep(130.,0.,pos.y-foot)*smoothstep(.25,.75,vn(vec2(pos.x*.045,pos.y*.22)));o=vec4(grade(c.rgb*tone,pos,0.)*a,a);}`;
const FLAT=GL+COMMON+`in vec2 uv,pos;out vec4 o;uniform vec4 col;uniform float solid;uniform sampler2D m0;void main(){float a=col.a*(solid>.5?smoothstep(.45,.85,texture(m0,pos/vec2(2000,1333)).r):pow(max(0.,1.-length(uv)),1.1));o=vec4(grade(col.rgb,pos,0.)*a,a);}`;
// ---- start
async function start(){
 const gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'});if(!gl)throw Error('This browser cannot run WebGL 2.');
 const prog=(v,f)=>{const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'P');gl.bindAttribLocation(p,1,'T');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
 const plate=prog(VS,PLATE),spr=prog(VS,SPR),flat=prog(VS,FLAT),TX={};
 await Promise.all(Object.entries(ASSETS.img).map(async([n,src])=>{const im=new Image();im.src=src;await im.decode();const x=gl.createTexture();TX[n]=x;gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const w=n==='sky'?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w)}));
 const vb=gl.createBuffer(),grids={};gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,2,gl.FLOAT,false,16,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,16,8);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const draw=(v,nx,ny)=>{gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);const k=nx+'_'+ny;if(!grids[k]){const a=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=j*(nx+1)+i;a.push(q,q+1,q+nx+1,q+1,q+nx+2,q+nx+1)}const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(a),gl.STATIC_DRAW);grids[k]={b,n:a.length}}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,grids[k].b);gl.drawElements(gl.TRIANGLES,grids[k].n,gl.UNSIGNED_SHORT,0)};
 let G={};const use=(p,o)=>{gl.useProgram(p.p);let n=0;for(const[k,v]of Object.entries({...G,...o})){const l=p.u[k];if(l==null)continue;if(v instanceof WebGLTexture){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,v);gl.uniform1i(l,n++)}else if(v.length)gl.uniform4fv(l,v);else gl.uniform1f(l,v)}};
 const FULL=new Float32Array([0,0,0,0,W,0,1,0,0,H,0,1,W,H,1,1]);
 // sprite: a cut-out whose points pass through fn (local, painting units), then place()
 const sprite=(n,nx,ny,fn,o={})=>{const[x0,y0,x1,y1]=ASSETS.box[n],v=new Float32Array((nx+1)*(ny+1)*4);let k=0;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const[a,b]=fn(mix(x0,x1,i/nx),mix(y0,y1,j/ny));v[k++]=a;v[k++]=b;v[k++]=i/nx;v[k++]=j/ny}use(spr,{tex:TX[n],alpha:1,tone:1,refl:0,foot:0,minY:-1e4,...o});draw(v,nx,ny)};
 const blob=(x,y,rx,ry,a)=>{use(flat,{col:[.10,.06,.04,a],solid:0});draw(new Float32Array([x-rx,y-ry,-1,-1,x+rx,y-ry,1,-1,x-rx,y+ry,-1,1,x+rx,y+ry,1,1]),1,1)};
 const rot=(x,y,px,py,a)=>{const c=cos(a),s=sin(a);x-=px;y-=py;return[px+x*c-y*s,py+x*s+y*c]};
 // ---- routes: feet follow the street, size follows from distance to the horizon
 const route=(pts,ref)=>{const L=[];let d=0,[px,py]=pts[0];for(let i=1;i<pts.length;i++){const[x,y]=pts[i],n=40;for(let j=0;j<n;j++){const X=mix(pts[i-1][0],x,j/n),Y=mix(pts[i-1][1],y,j/n),s=(Y-HORIZON)/(ref[1]-HORIZON);d+=hypot(X-px,(Y-py))/s;L.push([d,X,Y,s]);px=X;py=Y}}
  return{len:d,at(q){let a=0,b=L.length-1;while(b-a>1){const m=(a+b)>>1;L[m][0]<=q?a=m:b=m}const f=clamp((q-L[a][0])/(L[b][0]-L[a][0]||1));return[1,2,3].map(i=>mix(L[a][i],L[b][i],f))},find(x){let b=0;for(const r of L)if(abs(r[1]-x)<abs(L[b][1]-x))b=L.indexOf(r);return L[b][0]}}};
 const MAID=[1285,1180],maidR=route([[-70,911],[200,955],[400,1056],[520,1128],[700,1165],[1000,1178],[1285,1180],[1700,1181],[2230,1183]],MAID);
 const CART=[560,998],cartR=route([[2400,1164],[1000,1037],[560,998],[300,964],[-160,905]],CART);
 let maidD=maidR.find(1285),cartD=cartR.find(560);
 const place=(X,Y,s,r)=>(x,y)=>[X+(x-r[0])*s,Y+(y-r[1])*s],flip=(p,Y)=>(x,y)=>{const q=p(x,y);return[q[0],2*Y-q[1]+2]};
 function maid(D,T){const[X,Y,s]=maidR.at(D);if(X>W+190||X<-60)return;const P=place(X,Y,s,MAID),ph=D/153,bob=-2.4*cos(2*TAU*ph+.6);
  blob(X+128*s,Y-9*s,190*s,17*s,.62);blob(X,Y-6*s,85*s,13*s,.5);
  const foot=(p,lane,tone,refl)=>{p=((p%1)+1)%1;let x,y=0,a=0;if(p<.6){const u=p/.6;x=mix(44,-48,u);const h=ss(.62,1,u);a=.62*h}else{const u=(p-.6)/.4;x=mix(-48,44,u*u*(3-2*u));y=-9*sin(Math.PI*u);a=mix(.62,-.16,ss(0,.8,u))*(1-ss(.85,1,u))}
   {const g=maidR.at(clamp(D+x,0,maidR.len));x=(g[0]-X)/s;y+=(g[1]-Y)/s}
   const f=(a0,b0)=>{let q=a>0?rot(a0,b0,1354,1179,a):rot(a0,b0,1320,1178,a);return P(q[0]-1325+1285+x,q[1]+y+lane)};sprite('shoe',4,8,refl?flip(f,Y):f,{tone,refl,alpha:refl?.3:1,foot:Y})};
  const dress=(x,y)=>{const w=Math.pow(clamp((y-965)/185),1.5),back=clamp((1290-x)/80,-.6,1);const h=1-ss(880,915,y);let q=[x+w*(5.5*sin(TAU*ph+.4)+now.wind*(3+4*vnoise(T*.9+y*.004))*(.4+abs(back))+back*2.5*sin(2*TAU*ph)),y+bob*(1-w*.75)+w*back*1.6*sin(2*TAU*ph+1)];if(h>0){const r=rot(q[0],q[1],1290,900,h*.018*sin(2*TAU*ph+.2));q=r}q[0]+=(1150-y)*.012*sin(TAU*ph);return q};
  const sw=.055*sin(TAU*ph+.9),hx=dress(1261,1028),buck=(x,y)=>{const r=rot(x,y,1261,1030,sw);return[r[0]+hx[0]-1261,r[1]+hx[1]-1028]},D2=(x,y)=>P(...dress(x,y)),B=(x,y)=>P(...buck(x,y));
  foot(ph,0,.95,1);sprite('dress',8,16,flip(D2,Y),{refl:1,alpha:.3,foot:Y});
  foot(ph+.5,-11,.72,0);foot(ph,0,1,0);sprite('dress',14,34,D2);sprite('bucket',2,2,B)}
 const vnoise=x=>{const i=Math.floor(x),f=x-i,h=n=>{const s=sin(n*127.1)*43758.5;return s-Math.floor(s)};return mix(h(i),h(i+1),f*f*(3-2*f))};
 // ---- the carter's legs: feet are planted on the stones, the knee is solved from hip and ankle
 const BJ=[[615,907],[625,952],[638,986],[622,998]],L1=hypot(10,45),L2=hypot(13,34);
 const bone=(a,b,c,d)=>{const r=Math.atan2(d[1]-c[1],d[0]-c[0])-Math.atan2(b[1]-a[1],b[0]-a[0]);return(x,y)=>{const q=rot(x,y,a[0],a[1],r);return[q[0]+c[0]-a[0],q[1]+c[1]-a[1]]}};
 const seg=(x,y,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v));return hypot(x-a[0]-u*t,y-a[1]-v*t)};
 function leg(P,p,hip,tone,Y,refl,D,X0,s){p=((p%1)+1)%1;let x,y=986,r=0;if(p<.62){const u=p/.62;x=mix(-15,31,u);const h=ss(.6,1,u);y-=9*h;r=-.5*h}else{const u=(p-.62)/.38,e=u*u*(3-2*u);x=mix(31,-15,e);y-=9*(1-u)+7*sin(Math.PI*u);r=mix(-.5,.14,ss(0,.7,u))*(1-ss(.85,1,u))}
  {const g=cartR.at(clamp(D-x,0,cartR.len));x=(g[0]-X0)/s;y+=(g[1]-Y)/s}
  const A=[615+x,y],dx=A[0]-hip[0],dy=A[1]-hip[1],d=Math.min(hypot(dx,dy),L1+L2-.2),k=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),th=Math.atan2(dy,dx)+k,K=[hip[0]+cos(th)*L1,hip[1]+sin(th)*L1],F=rot(622,998,638,986,r),T2=[A[0]+F[0]-638,A[1]+F[1]-986];
  const X=[bone(BJ[0],BJ[1],hip,K),bone(BJ[1],BJ[2],K,A),bone(BJ[2],BJ[3],A,T2)];
  const f=(x,y)=>{const w=[0,1,2].map(i=>1/Math.pow(seg(x,y,BJ[i],BJ[i+1])+.8,4)),s=w[0]+w[1]+w[2];let o=[0,0];X.forEach((b,i)=>{const q=b(x,y);o[0]+=q[0]*w[i]/s;o[1]+=q[1]*w[i]/s});return P(o[0],o[1])};sprite('leg',8,22,refl?flip(f,Y):f,{tone,refl,alpha:refl?.3:1,foot:Y})}
 function cart(D,T){const[X,Y,s]=cartR.at(D);if(X>W+150*s||X<-130)return;const P=place(X,Y,s,CART),ph=D/74.2,bump=.9*(vnoise(D*.11)-.5);
  blob(X+30*s,Y-8*s,150*s,11*s,.6);blob(X-36*s,Y-3*s,40*s,6*s,.6);blob(X+66*s,Y-1*s,52*s,7*s,.55);
  const push=sin(2*TAU*ph+.5),body=(x,y)=>{const m=ss(572,592,x)*(1-ss(905,935,y)*0),up=ss(925,835,y);const load=(x<560&&y<925)?ss(925,880,y):0;return P(x-m*up*(1.2+1.1*push)+load*.5*sin(D*.21),y+bump*(1-ss(960,990,y))+m*(.9*push))};
  // one big wheel seen from the side, its partner just showing behind; it rolls exactly as far as the cart moves
  const R=30.5,spin=-D/R,wheel=(n,ox,oy,k,o,turn=true)=>{const q=(x,y)=>{const c=cos(turn?spin:0),z=sin(turn?spin:0);return P(521+ox+(x*c-y*z)*R*.95*k,998-R+oy+bump*.3+(x*z+y*c)*R*k)};sprite(n,1,1,o.refl?flip(q,Y):q,{foot:Y,...o})};
  const hy=.9*push;leg(P,ph+.5,[608,909+hy],.95,Y,1,D,X,s);wheel('wheel',0,0,1,{refl:1,alpha:.34});sprite('cart',8,8,flip(body,Y),{refl:1,alpha:.34,foot:Y});
  wheel('wheel',11,-6,.95,{tone:.42});
  leg(P,ph+.5,[608,909+hy],.66,Y,0,D,X,s);leg(P,ph,[615,907+hy],1,Y,0,D,X,s);sprite('cart',22,22,body);
  wheel('wrim',3,-1,1,{});wheel('wheel',0,0,1,{});wheel('wshade',0,0,1,{},false)}
 function gentlemen(T){const turn=sin(T*.42)+.4*sin(T*.19+1),A=ss(-.25,.35,turn),B=1-A,w=now.wind;
  const nod1=A*(.035*sin(T*3.1)+.03*sin(T*1.7))+B*.05*Math.max(0,sin(T*1.3))**3,nod2=B*(.035*sin(T*2.9+1)+.03*sin(T*1.5))-A*.06*Math.max(0,sin(T*1.1+2))**3;
  const body=(nx,ny,nod,lean,side)=>(x,y)=>{const h=ss(ny+8,ny-8,y),c=ss(830,900,y)*(1-ss(905,925,y)),b=ss(905,800,y);let q=rot(x,y,nx,ny,nod*h);q=rot(q[0],q[1],nx,945,lean);q[0]+=c*w*(1.5+3.2*vnoise(T*1.1+x*.02+side))+b*.3*sin(T*1.6+side);q[1]-=b*.6*sin(T*1.5+side*2);return q};
  const b2=body(1040,782,nod2,.006*sin(T*.6+2)-B*.012,3),b1=body(957,784,nod1,.006*sin(T*.7)+A*.014,0);
  sprite('man2',10,20,b2);sprite('man1',10,24,b1);
  /* De opgestoken hand van de linker heer wordt niet meer getekend: hij had te weinig vingers en trok de aandacht. */}
 function birds(T){const c=(T+8)%38;if(c>16)return;for(let i=0;i<7;i++){const r=vnoise(i*7.3),q=vnoise(i*3.9+50),x=-60+(c-r*2.2)*(150+q*22),y=235+q*90-ss(250,1000,x)*(165+q*50)+sin(T*1.2+i)*8,s=6+q*3,gl=ss(-.2,.5,sin(T*.9+i*1.7)),f=sin(T*(11+q*3)+i*2)*gl+.25;for(const e of[-1,1]){use(flat,{col:[.16,.16,.19,.85],solid:1,m0:TX.m0});draw(new Float32Array([x,y,0,0,x+e*s*.55,y-f*s*.75,0,0,x,y+1.8,0,0,x+e*s*1.25,y-f*s*.45,0,0]),1,1)}}}
 // ---- clock
 const cam={x:W/2,y:H/2,z:1};
 // In the game the painting always moves, also when the phone asks for reduced motion: the slow motion is the game itself.
 // The maker page still follows that setting.
 let last=0,T=0,CT=0,WT=0,run=!MAKER||!matchMedia('(prefers-reduced-motion:reduce)').matches,NF=0,folk=true,pace=false,acc=0,wMaid=0,wCart=0,vis=true;
 function step(dt){for(const k in set)now[k]+=(set[k]-now[k])*Math.min(1,dt*1.6);T+=dt;CT+=dt*now.cloud*2.6;WT+=dt*(.55+now.wind*1.5);
  if(maidD<maidR.len)maidD+=dt*121*(1+.05*sin(T*.7));else if((wMaid+=dt)>9){wMaid=0;maidD=0}
  if(cartD<cartR.len)cartD+=dt*42*(1+.06*sin(2*TAU*cartD/74.2));else if((wCart+=dt)>14){wCart=0;cartD=0}}
 function render(){G={view:[cam.x,cam.y,cam.z,0],t:T,ct:CT,wt:WT,...now,dusk:now.dusk*.5,water:now.water*1.5,wind:now.wind};gl.viewport(0,0,cv.width,cv.height);const tx={plate:TX.plate,sky:TX.sky,m0:TX.m0,m1:TX.m1};
  use(plate,{...tx,front:0});draw(FULL,1,1);birds(T);
  {const a=.06*(.3+now.wind)*sin(T*1.7)+.05*now.wind*sin(WT*.8);sprite('chain',1,6,(x,y)=>rot(x,y,1088.5,199,a*(1+.25*(y-199)/50)))}
  gentlemen(T);
  if(folk){const m=[[maidR.at(maidD)[1],()=>maid(maidD,T)],[cartR.at(cartD)[1],()=>cart(cartD,T)]].sort((a,b)=>a[0]-b[0]);for(const q of m)q[1]();use(plate,{...tx,front:1});draw(FULL,1,1)}}
 const size=()=>{const r=cv.getBoundingClientRect(),w=Math.round(Math.min(MAKER?2560:1800,Math.max(600,Math.min(r.width,r.height*1.5)*Math.min(devicePixelRatio||1,2))));if(cv.width!==w){cv.width=w;cv.height=Math.round(w/1.5);render()}};
 const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.05,(n-last)/1000);last=n;if(!run||!vis)return;if(pace){acc+=dt;if(acc<.1)return;step(acc);acc=0}else step(dt);render();NF++};
 // ---- controls
 const KEY='two-guilders-scene';if(MAKER)try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in set)if(typeof o[k]==='number')set[k]=now[k]=clamp(o[k],0,LIM[k])}catch(e){}
 const sync=()=>{if(!MAKER)return;try{localStorage.setItem(KEY,JSON.stringify(set))}catch(e){}for(const[k]of DIALS)$(k).value=set[k]/LIM[k]*100;for(const b of $('presets').children)b.setAttribute('aria-pressed',Object.entries(PRESETS[b.textContent]).every(([k,v])=>abs(v-set[k])<.006))};
 const still=()=>{if(!run){Object.assign(now,set);render()}};
 if(MAKER){for(const[k]of DIALS)$(k).addEventListener('input',e=>{set[k]=e.target.value/100*LIM[k];sync();still()});
 for(const b of $('presets').children)b.onclick=()=>{Object.assign(set,PRESETS[b.textContent]);sync();still()};
 const hold=$('hold'),show=v=>()=>{if(v&&!$('orig').getAttribute('src'))$('orig').src='orig.jpg';$('orig').classList.toggle('on',v)};hold.onpointerdown=show(true);for(const e of['pointerup','pointerleave','pointercancel','blur'])hold.addEventListener(e,show(false));hold.onkeydown=e=>{if(e.key===' '||e.key==='Enter')show(true)()};hold.onkeyup=show(false);hold.oncontextmenu=e=>e.preventDefault();
 $('folk').onclick=e=>{folk=!folk;e.target.setAttribute('aria-pressed',folk);still()};$('pace').onclick=e=>{pace=!pace;e.target.setAttribute('aria-pressed',pace)};
 const pl=()=>{$('play').textContent=run?'Pause':'Play'};$('play').onclick=()=>{run=!run;pl()};pl();
 if($('stage').requestFullscreen)$('full').onclick=()=>$('stage').requestFullscreen().catch(()=>{});else $('full').hidden=true;}
 // ---- zoom: the camera moves and the visible part is drawn again at full sharpness
 const MAX=4,box=()=>{const r=cv.getBoundingClientRect(),w=Math.min(r.width,r.height*1.5);return{x:r.left+(r.width-w)/2,y:r.top+(r.height-w/1.5)/2,w}};
 /* In het spel telt alleen wat op het scherm te zien is: op een staande telefoon mag de camera dus opzij, en op een liggende omhoog en omlaag. */const clampCam=()=>{cam.z=clamp(cam.z,1,MAX);const a=W/2/cam.z*(MAKER?1:Math.min(1,innerWidth/innerHeight/1.5)),b=H/2/cam.z*(MAKER?1:Math.min(1,innerHeight/innerWidth*1.5));cam.x=clamp(cam.x,a,W-a);cam.y=clamp(cam.y,b,H-b);cv.style.touchAction=cam.z>1.001?'none':'pan-y';cv.style.cursor=cam.z>1.001?'grab':'';if(MAKER){$('zin').disabled=cam.z>=MAX-.001;$('zout').disabled=cam.z<=1.001;
  const o=$('orig'),b0=box();o.style.transformOrigin='50% 50%';o.style.transform=`scale(${cam.z}) translate(${(W/2-cam.x)/W*b0.w}px,${(H/2-cam.y)/H*b0.w/1.5}px)`}if(!run||pace)render()};
 const zoom=(k,px,py)=>{const b=box(),u=(px-b.x)/b.w-.5,v=(py-b.y)/(b.w/1.5)-.5,wx=cam.x+u*W/cam.z,wy=cam.y+v*H/cam.z;cam.z=clamp(cam.z*k,1,MAX);cam.x=wx-u*W/cam.z;cam.y=wy-v*H/cam.z;clampCam()};
 if(MAKER){const mid=k=>{const b=box();zoom(k,b.x+b.w/2,b.y+b.w/3)};$('zin').onclick=()=>mid(1.5);$('zout').onclick=()=>mid(1/1.5);
 cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&!document.fullscreenElement)return;e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-60,60)*.008),e.clientX,e.clientY)},{passive:false});
 cv.addEventListener('dblclick',e=>zoom(cam.z>MAX/1.5?1/MAX:2,e.clientX,e.clientY));
 const fingers=new Map();cv.addEventListener('pointerdown',e=>{fingers.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{const o=fingers.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];if(fingers.size===2){const q=[...fingers].find(f=>f[0]!==e.pointerId)[1];zoom(hypot(n[0]-q[0],n[1]-q[1])/Math.max(20,hypot(o[0]-q[0],o[1]-q[1])),(n[0]+q[0])/2,(n[1]+q[1])/2)}else if(cam.z>1){const b=box();cam.x-=(n[0]-o[0])*W/b.w/cam.z;cam.y-=(n[1]-o[1])*W/b.w/cam.z;clampCam()}fingers.set(e.pointerId,n)});
 for(const e of['pointerup','pointercancel'])cv.addEventListener(e,x=>fingers.delete(x.pointerId))}clampCam();
 const ro=new ResizeObserver(size);ro.observe(cv);const io=new IntersectionObserver(e=>vis=e[0].isIntersecting);io.observe(cv);
 sync();size();render();$('wait')&&$('wait').remove();requestAnimationFrame(loop);
 window.scene={cam,clampCam,step,render,set,now,stat(){return{frames:NF,run,vis,pace,maid:maidR.at(maidD)[0]}},pause(v){run=!v},seek(s,dt=1/30){for(let i=0;i<s/dt;i++)step(dt);render()},hold(){run=false},size(w){ro.disconnect();cv.width=w;cv.height=Math.round(w/1.5)},cv,who:(m,c)=>{if(m!=null){maidD=maidR.find(m);wMaid=m>=2200?-1e9:0/* 2200: ze blijft weg tot het spel haar roept */}if(c!=null)cartD=cartR.find(c)}};
}
if(MAKER){$('dials').innerHTML=DIALS.map(([k,n])=>`<label for="${k}">${n}<input type="range" id="${k}" min="0" max="100"></label>`).join('');
$('presets').innerHTML=Object.keys(PRESETS).map(n=>`<button>${n}</button>`).join('')}
window.ready=start().catch(e=>{if($('wait'))$('wait').textContent='The scene could not start: '+e.message;$('orig').src='orig.jpg';$('orig').classList.add('on');console.error(e)});
}
