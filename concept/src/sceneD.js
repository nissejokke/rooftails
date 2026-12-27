const {Buf,ramp,rng,noise,fbm,hash,clamp,mix,C,bayer,lerp}=require('./lib'),{cat}=require('./cat'),st=require('./styles'),{blob,spr,digits,FISH}=require('./util');
const W=320,H=180,HZ=96;let bg;const CL=['#8fb8e0','#b4d3ee','#d8e9f5','#f4f9f8','#ffffff'];
function pine(b,x,y,h,rp,s){const q=rng(s);b.rect(x,y-h*.3,h>24?2:1,h*.3,'#7a4a3c');const n=Math.max(4,h/4.2|0);for(let i=0;i<n;i++){const u=i/(n-1),yy=y-h+u*h*.84,w=1+u*h*.27;for(let j=0;j<h/n*1.35;j++){const ww=w*(.45+.55*j/(h/n*1.35));for(let k=-ww;k<=ww;k++){const e=Math.abs(k)>ww-1.2&&q()<.45;if(e)continue;const v=(-k/w)*.9+(j<1.5?-.8:0)+(q()-.5)*.8;b.px(x+k,yy+j,rp[v>.62?3:v>.1?2:v>-.5?1:0])}}}}
function cabin(b,x,y,w,h,s=1){const R=['#8a2a2c','#b43a32','#cf4f3c'];b.rect(x,y-h,w,h,R[1]);for(let i=0;i<w;i+=3)b.rect(x+i,y-h,1,h,R[0]);b.rect(x,y-h,1,h,'#f7f3e6');b.rect(x+w-1,y-h,1,h,'#c8d2dc');
  const rh=h*.62;b.poly([[x-2,y-h],[x+4,y-h-rh],[x+w-4,y-h-rh],[x+w+2,y-h]],(X,Y)=>C(['#4b4f63','#5d6278','#767b90'][(Y%3===0)?0:(X*7+Y*3)%11<3?2:1]));b.rect(x+4,y-h-rh,w-8,1,'#a9aec0');b.rect(x-2,y-h,w+4,1,'#f7f3e6');b.rect(x-1,y-h+1,w+2,1,'#6e1f26');
  b.rect(x+w*.68|0,y-h-rh-4,4,7,'#c7695a');b.rect(x+w*.68|0,y-h-rh-5,4,1,'#e8e2d8');
  const win=(X,Y)=>{b.rect(X,Y,7,7,'#f7f3e6');b.rect(X+1,Y+1,5,5,'#4f83a8');b.rect(X+1,Y+1,2,2,'#a9d8ea');b.rect(X+3,Y+1,1,5,'#f7f3e6');b.rect(X+1,Y+3,5,1,'#f7f3e6')};win(x+4,y-h+4);if(w>32)win(x+w-11,y-h+4);const d=w>32?x+(w/2-3|0):x+w-10;b.rect(d,y-11,7,11,'#f7f3e6');b.rect(d+1,y-10,5,10,'#3f6f7a');b.px(d+5,y-5,'#ffcf3f')}
function build(){const b=new Buf(W,H),R=rng(8);
  for(let y=0;y<HZ;y++)for(let x=0;x<W;x++)b.px(x,y,ramp(['#2f7fd0','#3f93dc','#58a8e6','#7bbdec','#a5d5f0','#d3ebf0'],Math.pow(y/HZ,1.15),x,y,.8));
  // cumulus
  const cloud=(cx,base,s,seed)=>{const q=rng(seed);const pf=[];for(let i=0;i<30;i++){const u=-1+2*(i+.5)/30+(q()-.5)*.12,k=q()**1.3;pf.push([cx+u*46*s,base-(1-u*u)*k*36*s-1,(4.5+(1-u*u)*(9-k*3)*(.6+q()*.6))*s])}pf.sort((a,b)=>a[1]-b[1]);for(const[x,y,r]of pf)blob(b,x,y,r,r*.92,CL,{l:[-.55,-.8,.28],rough:.07,sc:.22,tex:.3,floor:base,seed:seed+(x|0)});for(let x=cx-48*s|0;x<cx+48*s;x++)for(let y=base-4;y<=base;y++){if(b.get(x,y)[0]>140&&b.get(x,y)[0]>=C(CL[0])[0]&&hash(x>>2,y,seed)<.55+(y-base)*-.02&&y>=base-2)b.px(x,y,CL[1])}};
  cloud(70,66,1.15,5);cloud(262,52,1.0,9);cloud(170,84,.55,14);cloud(12,86,.5,17);
  for(let i=0;i<3;i++){const y=14+i*7,x=140+i*26;for(let k=0;k<34;k++)if(hash(k>>1,i,3)<.75)b.px(x+k,y+Math.sin(k/9)*1.4,'#a5d5f0')}
  // hav
  const SEA=['#1f5f9a','#2674ae','#2f8cbe','#45a6cc','#6cc0d6','#a4dbe2'];for(let y=HZ;y<H;y++)for(let x=0;x<W;x++){const u=(y-HZ)/(H-HZ);const v=.62-u*.5+(noise(x/19+y*.37,y*.95,6)-.5)*.34;b.px(x,y,ramp(SEA,v,x,y,.35))}b.rect(0,HZ,W,1,'#a4dbe2');
  // fjärran öar
  const isl=(x0,x1,h,c,s,yb)=>{for(let x=x0;x<x1;x++){const u=(x-x0)/(x1-x0);const e=h*Math.sin(u*Math.PI)**.6*(.65+noise(x/9,s,s)*.6)+(hash(x,1,s)<.4?2:0)+((x+s)%5===0?2:0);for(let y=0;y<e;y++)b.px(x,yb-y,c[y>e-2?2:y<2?0:1])}};
  isl(0,64,9,['#7fb0c4','#6fa3bd','#86b6c8'],3,HZ);isl(126,198,7,['#8abace','#7db0c8','#92c0d0'],8,HZ);isl(52,120,11,['#5a93a8','#4a8398','#66a0a8'],5,HZ+1);
  // huvudö till höger
  const G=['#28594e','#3a7a55','#5a9c56','#8dc05e'],RK=['#7c7488','#a39aa0','#c9bcb2','#e8dccb'];
  for(let x=176;x<W;x++){const u=clamp((x-176)/50),e=HZ+9-Math.sin(u*Math.PI/2)*15-(noise(x/14,3,3)-.5)*5;for(let y=e|0;y<HZ+13+Math.sin(x/6)*1.2;y++){const rock=y>HZ+2+noise(x/7,1,2)*7;const v=rock?1.6+(noise(x/5,y/2.5,7)-.5)*4-(y-HZ-4)*.09:1.7+(noise(x/3,y/2,9)-.5)*2.6-(y-e)*.05+(y<e+2?1:0);b.px(x,y,(rock?RK:G)[clamp(Math.round(v),0,3)])}}
  [[206,92,27,3],[214,90,34,4],[222,90,29,5],[300,88,38,6],[310,88,44,7],[318,90,36,8],[291,88,30,9],[234,88,25,12]].forEach(a=>pine(b,a[0],a[1],a[2],['#1f4a48','#2c6650','#42855a','#7ab062'],a[3]));
  blob(b,284,74,11,12,G,{seed:3,sc:.5});b.rect(283,82,2,8,'#e8e4da');b.px(283,84,'#3a3a44');
  cabin(b,240,95,38,15);cabin(b,190,101,25,12);blob(b,238,94,5,4,G,{seed:6,sc:.6});blob(b,281,94,6,5,G,{seed:7,sc:.6});
  // flaggstång
  b.rect(230,55,1,38,'#f7f3e6');b.px(230,54,'#ffcf3f');
  // båthus-brygga reflektion
  for(let y=HZ+13;y<HZ+30;y++)for(let x=178;x<W;x++){const my=2*(HZ+13)-y-2,off=Math.round(Math.sin(y*1.9)*2);if((y+((x/7)|0))%4!==0){const c=b.get(x+off,my);b.px(x,y,mix(c,'#2674ae',.5+(y-HZ-13)*.022))}}
  // eka
  const bx=112,by=128;b.poly([[bx,by-6],[bx+44,by-7],[bx+37,by+3],[bx+7,by+3]],'#f7f3e6');b.poly([[bx+2,by-3],[bx+42,by-4],[bx+37,by+3],[bx+7,by+3]],'#d8dde2');b.poly([[bx+4,by],[bx+40,by-1],[bx+37,by+3],[bx+7,by+3]],'#cf4f3c');b.line(bx,by-6,bx+44,by-7,'#a8653f');b.rect(bx+5,by-8,34,2,'#7a4a3c');b.rect(bx+13,by-8,4,2,'#d9a26a');b.rect(bx+27,by-8,4,2,'#d9a26a');b.line(bx+17,by-11,bx+50,by-3,'#d9a26a');for(let i=0;i<40;i++)if(i%5)b.px(bx+3+i,by+5+(i%3?0:1),'#1f5f9a');for(let i=0;i<30;i++)if(i%4)b.px(bx+8+i,by+7,'#a03c3c',.5);
  // brygga
  const DY=151,D=['#5c4650','#87685e','#b08c72','#d2b08c','#efd6ae'];
  for(const x of[92,150,208,266]){b.rect(x,DY+4,7,26,D[1]);b.rect(x,DY+4,2,26,D[3]);b.rect(x+5,DY+4,2,26,D[0]);for(let k=0;k<5;k++)b.rect(x-2+k%2,DY+21+k*2,11,1,k%2?'#a4dbe2':'#1f5f9a')}
  for(let y=DY-7;y<DY+5;y++)for(let x=60;x<W;x++){const persp=(x-(y-DY)*.55+400);const n=persp/9|0,m=persp%9;let v=2.7+(hash(n,2,2)-.5)*1.5+(noise(x/2,y/1.5,3)-.5)*1.1;if(m<1)v=.4;if(y===DY-7)v=4;if(y>=DY+1){v-=1.6;if(y===DY+1)v=3.2}if(y===DY+4)v=0;b.px(x,y,D[clamp(Math.round(v),0,4)])}
  for(let x=60;x<W;x++)for(let k=0;k<3;k++)if(hash(x>>2,k,5)<.75)b.px(x,DY+5+k,'#1b4f86');
  // pollare + rep
  const post=(x,y,h)=>{b.rect(x,y-h,8,h,D[2]);b.rect(x,y-h,2,h,D[4]);b.rect(x+6,y-h,2,h,D[0]);b.rect(x-1,y-h-2,10,3,D[4]);b.rect(x-1,y-h,10,1,D[1]);b.rect(x,y-6,8,2,'#f7f3e6');b.rect(x,y-4,8,1,'#c0a890')};post(270,DY-3,22);
  // hink med fisk
  b.poly([[232,DY-15],[247,DY-15],[245,DY-3],[234,DY-3]],'#8fa3b8');b.rect(234,DY-14,2,11,'#d8e4ec');b.rect(243,DY-14,2,11,'#5f7690');b.rect(231,DY-16,17,2,'#c6d6e2');b.poly([[235,DY-15],[238,DY-24],[241,DY-21],[241,DY-15]],'#6fa8c0');b.poly([[236,DY-24],[241,DY-27],[241,DY-22]],'#4f86a4');b.poly([[241,DY-15],[244,DY-21],[246,DY-15]],'#9cc8d4');b.poly([[242,DY-21],[247,DY-24],[246,DY-19]],'#6fa8c0');
  // granitklippa till vänster
  for(let x=0;x<92;x++){const e=122+(x/92)**2.2*46+(noise(x/11,1,5)-.5)*7;for(let y=e|0;y<H;y++){let v=2.9-(y-e)*.05+(fbm(x/9,y/6,4)-.5)*3.6-(x/92)*.7;if(y<e+1.5)v=3;const cr=Math.abs(noise(x/16+4,y/20+x/40,12)-.5)<.018;if(cr)v=0;b.px(x,y,['#6f6a82','#988f9c','#c4b6b0','#ead9c6'][clamp(Math.round(v),0,3)]);}}
  for(let i=0;i<40;i++){const x=R()*86|0,e=128+(x/92)**2.2*46+R()*24;const w=2+R()*4;for(let k=0;k<w;k++)b.px(x+k,e,['#e0a93f','#b8b85a','#8f9a70'][i%3])}
  for(let i=0;i<150;i++){const x=R()*70|0,e=124+(x/92)**2.2*46+(noise(x/11,1,5)-.5)*7+(i%3?0:R()*16),h=3+R()*9,bend=(R()-.4)*3;for(let k=0;k<h;k++)b.px(x+bend*(k/h)**2,e-k+2,G[k>h*.6?3:k>h*.25?2:1])}
  for(let i=0;i<30;i++){const x=2+R()*66|0,e=118+(x/92)**2.2*46-R()*7|0,k=i%4;if(k===0){b.px(x,e,'#ffcf3f');b.px(x-1,e,'#ffffff');b.px(x+1,e,'#ffffff');b.px(x,e-1,'#ffffff');b.px(x,e+1,'#ffffff')}else if(k===1){for(let j=0;j<7;j++){b.px(x,e-j,j<2?'#8a5fc0':j<5?'#b07ad8':'#dcb0ec');if(j<5&&j%2===0){b.px(x-1,e-j,'#8a5fc0');b.px(x+1,e-j,'#b07ad8')}}}else if(k===2){b.rect(x,e,2,2,'#f2607a');b.px(x,e,'#ffa9b0')}else{b.px(x,e,'#4f7fe0');b.px(x+1,e,'#86aef4')}}
  return b}
function frame(f,N){bg=bg||build();const b=bg.clone(),t=f/N,TAU=Math.PI*2,DY=151;
  // solglitter
  for(let i=0;i<70;i++){const y=HZ+3+(hash(i,1,7)**1.5)*76|0,x=hash(i,2,7)*W|0;const g=b.get(x,y);if(g[2]<130||g[0]>120||g[2]-g[0]<60)continue;const s=Math.sin(t*TAU+hash(i,3,7)*TAU);if(s>.1){const w=1+(y-HZ)/16*(s>.7?1:.6)|0;for(let k=-w;k<=w;k++)b.px(x+k,y,s>.7&&Math.abs(k)<w?'#ffffff':'#a4dbe2')}}
  // flagga
  for(let i=0;i<17;i++){const o=Math.round(Math.sin(i/3.2-t*TAU*2)*1.1*Math.min(1,i/4)),sh=Math.cos(i/3.2-t*TAU*2);for(let j=0;j<10;j++){const y=(i>=5&&i<=6)||(j>=4&&j<=5);b.px(231+i,56+j+o,y?(sh>.2?'#ffcf3f':'#e8a93a'):(sh>.2?'#2f6fc0':'#24579e'))}}
  // mås på pollaren
  const gy=DY-30,nod=Math.sin(t*TAU*2)>.7?1:0;b.rect(273,gy+3,1,3,'#f08a3a');b.rect(276,gy+3,1,3,'#f08a3a');b.poly([[266,gy-1],[272,gy-6],[279,gy-6],[280,gy],[276,gy+3],[271,gy+3]],'#ffffff');b.poly([[280,gy-4],[277,gy+1],[284,gy+1],[288,gy-1]],'#8fa3b8');b.poly([[272,gy-5],[284,gy-3],[285,gy],[275,gy+1]],'#a9b8c8');b.rect(284,gy-1,4,1,'#2c3658');b.rect(270,gy-10+nod,5,6,'#ffffff');b.rect(271,gy-11+nod,3,1,'#ffffff');b.px(271,gy-8+nod,'#1d2440');b.rect(267,gy-7+nod,3,1,'#ffb03a');b.px(267,gy-6+nod,'#f0603a');b.rect(270,gy-5+nod,3,1,'#d8e4ec');
  // katt
  const c=cat('stand',t,st.D),cx=184,cy=DY-2;for(let i=-13;i<16;i++){b.px(cx+i,cy,'#7a5c5c');if(i>-10&&i<13)b.px(cx+i+2,cy+1,'#7a5c5c')}b.blit(c,cx-c.ox,cy-c.oy);
  // fjärilar
  for(const[i,x0,y0,c1]of[[0,214,113,'#ffcf3f'],[1,74,118,'#ffffff']]){const x=x0+Math.sin(t*TAU+i*2)*9,y=y0+Math.cos(t*TAU*2+i)*4,o=(f+i)%4<2;b.px(x,y,'#1d2440');b.px(x,Math.round(y)+1,'#1d2440');if(o){b.rect(x-2,y-1,2,2,c1);b.rect(Math.round(x)+1,y-1,2,2,c1);b.px(x-1,Math.round(y)+1,c1);b.px(Math.round(x)+1,Math.round(y)+1,c1)}else{b.px(x-1,y-1,c1);b.px(Math.round(x)+1,y-1,c1);b.px(x-1,y,c1);b.px(Math.round(x)+1,y,c1)}}
  // hud
  b.rect(8,8,41,13,'#f7f3e6');b.rect(7,9,43,11,'#f7f3e6');b.rect(8,20,41,1,'#8fb8e0');spr(b,FISH,{o:'#2674ae',a:'#7bbdec',b:'#45a6cc',e:'#1d2440'},12,11);digits(b,'x24',27,12,'#2c3658');
  return b}
module.exports={W,H,frame,colors:56,force:['#ffcf3f','#ffffff','#1d2440','#2f6fc0','#cf4f3c']};
