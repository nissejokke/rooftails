const {Buf,ramp,rng,noise,fbm,hash,clamp,mix,C,bayer,lerp}=require('./lib'),{cat}=require('./cat'),st=require('./styles'),{blob,spr,digits,HEART,FISH}=require('./util');
const W=320,H=180,SX=196,SY=92;
const SKY=['#17113a','#241a52','#3a2269','#5b2c7c','#853a88','#b24a8a','#dc6485','#f5877c','#ffae7d','#ffd094','#ffe6b4'];
let bg;
function build(){const b=new Buf(W,H),R=rng(7);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-SX)*.62,y-SY)/150;const t=clamp(y/128)*.72+clamp(1-d)**2*.42;b.px(x,y,ramp(SKY,t,x,y,.9))}
  for(let i=0;i<70;i++){const x=R()*W|0,y=(R()**1.6)*70|0;b.px(x,y,R()<.3?'#ffe6b4':'#853a88')}
  // sol
  b.ell(SX,SY,37,37,'#ffd094');b.ell(SX,SY,34,34,'#ffe6b4');b.ell(SX,SY,30,30,'#fff3d2');
  // moln, strimmor med ljus undersida
  for(let y=14;y<112;y++)for(let x=0;x<W;x++){const v=fbm(x/46+3,y/6.2,11,4),k=.58-.05*Math.sin(y/17);const v2=fbm(x/46+3,(y+2)/6.2,11,4);if(v>k){const near=clamp(1-Math.hypot((x-SX)*.6,y-SY)/120);const under=v2<k;const i=clamp(Math.round(y/128*6.3+near*2.2+(under?2:-.6)),1,10);b.px(x,y,SKY[i])}}
  // stadslager
  const lay=(base,col,hi,win,seed,minw,maxw,minh,maxh)=>{const r=rng(seed);let x=-6;while(x<W){const w=minw+r()*(maxw-minw)|0;let h=minh+r()*(maxh-minh)|0;if(Math.abs(x+w/2-SX)<34)h=Math.min(h,base-113);const y=base-h,k=r();b.rect(x,y,w,H-y,col);
      if(k<.4)b.poly([[x-1,y],[x+w/2,y-w*.45],[x+w+1,y]],col);else if(k<.7){b.poly([[x-1,y],[x+3,y-7],[x+w-3,y-7],[x+w+1,y]],col)}else b.rect(x+2,y-2,w-4,2,col);
      if(r()<.7&&Math.abs(x+w/2-SX)>=34){const cx=x+3+r()*(w-7)|0;b.rect(cx,y-10,3,10,col);b.rect(cx-1,y-11,5,1,col)}
      if(hi)b.rect(x+w-1,y,1,40,hi);
      if(win)for(let j=y+4;j<base+14;j+=7)for(let i=x+3;i<x+w-3;i+=5)if(r()<.42){b.rect(i,j,2,3,win[r()*win.length|0])}
      x+=w+(r()<.25?2:0)}};
  const spire=(x,base,h,w,c,hi)=>{b.rect(x-w,base-h*.42,w*2,h,c);b.poly([[x-w-1,base-h*.42],[x-1.5,base-h*.62],[x+1.5,base-h*.62],[x+w+1,base-h*.42]],c);b.rect(x-2,base-h*.7,4,h*.1,c);b.poly([[x-2.5,base-h*.7],[x,base-h],[x+2.5,base-h*.7]],c);b.line(x,base-h-4,x,base-h,c);b.px(x-1,base-h-2,c);b.px(x+1,base-h-2,c);if(hi)b.rect(x+w-1,base-h*.42,1,h*.4,hi)};
  spire(92,118,64,5,'#c5588a');spire(262,118,52,4,'#d8688a');lay(116,'#c5588a','#e07a88',null,3,14,30,6,22);
  spire(128,124,58,6,'#91408a','#c5588a');lay(124,'#91408a','#b24a8a',['#ffb37d','#c5588a'],21,14,28,10,28);
  lay(134,'#552a78','#7a3785',['#ffd98a','#ffb35c','#853a88'],34,18,34,8,30);
  // tak, förgrund
  const RY=131,T=['#1f1233','#341a3f','#552545','#7d3447','#a94a48','#d46a4c','#f59a62'];
  for(let y=RY;y<H;y++)for(let x=0;x<W;x++){const row=((y-RY)/9)|0,ry=(y-RY)%9,cx=(x+(row&1?4:0))%8;const near=clamp(1-Math.hypot((x-SX)/150,(y-RY)/52));let v=1.5+near*2.1+(cx===1||cx===2?.95:cx===0?.35:cx>=6?-1.1:cx===5?-.4:0)+(ry<=1?-1.5:ry===2?-.6:0)+(ry===8?.8:0)-(y-RY)/42;
      if(ry===8&&(cx===7||cx===0))v-=1.8;v+=(hash((x+(row&1?4:0))/8|0,row,4)-.5)*.95;b.px(x,y,T[clamp(Math.round(v),0,5)])}
  for(let x=-2;x<W;x+=11){for(let i=0;i<11;i++){const near=clamp(1-Math.abs(x+i-SX)/170);const e=i===0?-1.6:i===10?-.5:0;for(let j=0;j<6;j++){const top=(i===0||i===10)?1:0;if(j<top)continue;let v=2+near*2.6-(j*.55)+e+(j===top?1.4:0);if(j===5)v=0;b.px(x+i,RY-4+j,T[clamp(Math.round(v),0,6)])}}}
  // skorsten
  const br=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const row=j/4|0,o=(i+(row&1?4:0))%8;let v=2+(i>w-4?2.2:i>w-8?.8:i<3?-1:0)+(hash((i+(row&1?4:0))/8|0,row,x)-.5)*1.5;if(j%4===3||o===7)v-=1.2;b.px(x+i,y+j,T[clamp(Math.round(v),0,6)])}};
  br(44,86,30,54);b.rect(41,82,36,5,T[2]);b.rect(41,82,36,1,T[4]);b.rect(72,82,5,4,T[5]);b.rect(76,82,1,4,T[6]);b.rect(41,86,36,1,T[0]);
  for(const x of[48,61]){b.rect(x,70,9,12,T[2]);b.rect(x+6,70,2,12,T[4]);b.rect(x+8,70,1,12,T[5]);b.rect(x-1,69,11,3,T[3]);b.rect(x+8,69,2,3,T[6]);b.rect(x,69,8,1,T[1]);b.rect(x,79,9,1,T[1])}
  for(let i=0;i<34;i++)b.px(42+i,136+(i%5===0?1:0),T[0]);
  // antenn
  b.line(20,92,20,128,'#1f1233');b.line(10,97,31,97,'#1f1233');b.line(13,102,28,102,'#1f1233');for(const x of[10,14,18,23,27,31])b.line(x,94,x,99,'#1f1233');b.line(20,104,34,128,'#341a3f');
  // takkupa
  const dx=246,dy=97;b.poly([[dx-6,dy+4],[dx+27,dy-20],[dx+60,dy+4]],(x,y)=>C(T[clamp(2+((x+y)%5===0?-1:0)+(x<dx+27?1:0),0,5)]));
  b.line(dx-7,dy+4,dx+27,dy-21,T[6]);b.line(dx-7,dy+5,dx+27,dy-20,T[4]);b.line(dx+27,dy-21,dx+61,dy+4,T[2]);b.line(dx+27,dy-20,dx+61,dy+5,T[0]);
  b.rect(dx,dy+4,54,44,'#6b3358');b.rect(dx,dy+4,2,44,'#c46a62');b.rect(dx+2,dy+4,1,44,'#8f4660');b.rect(dx+48,dy+4,6,44,'#46234c');b.rect(dx,dy+4,54,2,T[0]);for(let j=dy+10;j<dy+48;j+=5)b.rect(dx+3,j,45,1,'#5a2a50');
  b.rect(dx+10,dy+9,34,28,'#2a1536');b.rect(dx+12,dy+11,30,24,'#ffc766');for(let y=0;y<24;y++)for(let x=0;x<30;x++){const d=Math.hypot(x-12,(y-9)*1.1)/22;b.px(dx+12+x,dy+11+y,ramp(['#fff0b8','#ffd97a','#ffb450','#e5843f'],d,x,y,1))}
  b.poly([[dx+12,dy+11],[dx+19,dy+11],[dx+15,dy+24],[dx+12,dy+33]],'#d0603f');b.poly([[dx+42,dy+11],[dx+35,dy+11],[dx+39,dy+24],[dx+42,dy+33]],'#a84440');b.line(dx+17,dy+11,dx+14,dy+24,'#f08a4c');
  b.rect(dx+26,dy+11,2,24,'#4a2342');b.rect(dx+12,dy+20,30,2,'#4a2342');
  b.rect(dx+7,dy+36,40,2,'#c46a62');b.rect(dx+7,dy+38,40,5,'#7d3447');b.rect(dx+7,dy+43,40,1,T[0]);
  const r2=rng(5);for(let i=0;i<13;i++)blob(b,dx+9+i*3,dy+34-(i%3),3.2,3,['#1e2a3c','#2f5048','#56804f','#93b45a'],{seed:i+1,sc:.8});for(let i=0;i<16;i++){const x=dx+8+r2()*38|0,y=dy+30+r2()*6|0,c=['#ff7f8f','#ffd0a8','#f05a78'][i%3];b.px(x,y,c);b.px(x+1,y,c);b.px(x,y-1,'#ffe6d0')}
  b.glow(dx+27,dy+24,58,[90,48,16],.8,4,1,1.1);
  // ljusslinga
  b.lamps=[];const p=(u)=>[lerp(77,240,u),lerp(84,99,u)+Math.sin(u*Math.PI)*20];for(let i=0;i<=163;i++){const[x,y]=p(i/163);b.px(x,y,'#341a3f')}
  for(let i=1;i<11;i++){const[x,y]=p(i/11);b.lamps.push([Math.round(x),Math.round(y)+1])}
  return b}
function frame(f,N,hud=true){bg=bg||build();const b=bg.clone();b.lamps=bg.lamps;const t=f/N,TAU=Math.PI*2;
  // rök
  for(let i=0;i<9;i++){const u=((i+t*3)%9)/9,x=53+u*u*34+Math.sin(u*8)*2,y=66-u*50,r=2.5+u*5;for(let yy=-r|0;yy<=r;yy++)for(let xx=-r|0;xx<=r;xx++){const n=xx*xx+yy*yy;if(n<=r*r&&(u<.5||bayer(x+xx|0,y+yy|0)>(u-.5)*2.1))b.px(x+xx,y+yy,xx-yy>r*.55?'#f0a088':'#91508f',.75)}}
  // fåglar
  const fl=(x,y,p)=>{const u=Math.floor(p)%4;const c='#341a3f';b.px(x,y,c);if(u===0||u===2){b.px(x-1,y,c);b.px(x+1,y,c);b.px(x-2,y-1,c);b.px(x+2,y-1,c)}else if(u===1){b.px(x-1,y-1,c);b.px(x+1,y-1,c);b.px(x-2,y-2,c);b.px(x+2,y-2,c)}else{b.px(x-1,y+1,c);b.px(x+1,y+1,c);b.px(x-2,y+1,c);b.px(x+2,y+1,c)}};
  [[118,44,0],[128,39,1],[139,45,2],[108,50,3],[150,42,1]].forEach(([x,y,o])=>fl(x+Math.round(Math.sin(t*TAU+o)*2),y,f/2+o));
  b.lamps.forEach(([x,y],i)=>{const on=Math.sin(t*TAU*2+i*2.1)>-.75;b.px(x,y,'#7a3785');b.px(x,y+1,on?'#fff3c0':'#ffb35c');b.px(x-1,y+1,on?'#ffc766':'#c06a50');b.px(x+1,y+1,on?'#ffc766':'#c06a50');b.px(x,y+2,'#ffb35c');if(on)b.glow(x,y+1,9,[120,62,22],.7,3)});
  const c=cat('sit',t,{...st.A,tail:'hang'});
  for(let i=-15;i<10;i++)b.px(SX+i+1,127,'#341a3f');b.blit(c,SX-c.ox,128-c.oy);
  if(hud){for(let i=0;i<3;i++)spr(b,HEART,{o:'#17113a',a:i<2?'#ff5a72':'#5b2c7c',h:i<2?'#ffd0c8':'#853a88'},8+i*9,8);spr(b,FISH,{o:'#17113a',a:'#8fd0d8',b:'#4a8fb0',e:'#17113a'},8,19);digits(b,'x12',21,20,'#fff3d2','#17113a')}
  return b}
module.exports={W,H,frame,colors:40,force:['#ff5a72','#7fd06a','#fff3d2','#24102e','#8fd0d8']};
