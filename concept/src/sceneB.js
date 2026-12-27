const {Buf,ramp,rng,noise,fbm,hash,clamp,mix,C,bayer,lerp}=require('./lib'),{cat}=require('./cat'),st=require('./styles'),{blob,spr}=require('./util');
const W=320,H=180,WX=30,WY=16,WW=104,WH=76;const LX=236,LY=52;let bg,out;
function city(){const b=new Buf(WW,WH);for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)b.px(x,y,ramp(['#141a3a','#1d2850','#2b3b6c','#41588a','#5f78a4'],y/WH*.95+fbm(x/30,y/12,4)*.25-.12,x,y,.9));
  const r=rng(12);const L=(base,c,c2,s,wn)=>{const q=rng(s);let x=-4;while(x<WW){const w=10+q()*13|0,h=12+q()*28|0;b.rect(x,base-h,w,99,c);if(q()<.55)b.poly([[x-1,base-h],[x+w/2,base-h-w*.4],[x+w+1,base-h]],c);b.rect(x,base-h,1,99,c2);for(let j=base-h+4;j<WH;j+=6)for(let i=x+2;i<x+w-2;i+=4)if(q()<wn)b.rect(i,j,2,3,q()<.7?'#ffcf74':'#ff9f5a');x+=w+1}};
  L(58,'#34487a','#4a6294',3,.12);L(76,'#1b2347','#2b3b6c',8,.33);return b}
function build(){const b=new Buf(W,H),R=rng(3),FL=134;
  // vägg + tapet
  for(let y=0;y<FL;y++)for(let x=0;x<W;x++){let c=C('#7f9a86');const u=x%16,v=y%16;const m=(Math.abs(u-8)+Math.abs(v-8));if(m===5||m===4&&u===8)c=C('#90aa90');if((u===0||u===1)&&(v===0||v===1))c=C('#c8b58a');b.px(x,y,c)}
  for(let y=100;y<FL;y++)for(let x=0;x<W;x++){let c='#c9ad8e';const u=x%20;if(y===100)c='#ead3ad';else if(y===101)c='#dcc19c';else if(y===102)c='#8d6f64';else if(y>129)c=y===130?'#ead3ad':'#b8987e';else if(u===0||u===19)c='#a68871';else if(u===1)c='#dcc19c';b.px(x,y,c)}
  // golv
  for(let y=FL;y<H;y++){const row=[0,4,9,15,22,30,39,49].filter(v=>y-FL>=v).length-1,e=[0,4,9,15,22,30,39].includes(y-FL);for(let x=0;x<W;x++){const o=hash(row,1,5)*70,seg=((x+o)/74)|0;let v=1.8+(hash(seg,row,8)-.5)*1.7+(fbm(x/22,y*1.4,row+4,3)-.5)*2.6;if(e)v=-.2;if(((x+o)%74)<1)v=0;b.px(x,y,['#6d4336','#96603f','#b67a4a','#cc9259','#dba769'][clamp(Math.round(v),0,4)])}}
  // fönster
  const f=['#6b4634','#8f6245','#b98559','#d9a874'];b.rect(WX-6,WY-6,WW+12,WH+12,f[1]);b.rect(WX-6,WY-6,WW+12,2,f[3]);b.rect(WX-6,WY-6,2,WH+12,f[2]);b.rect(WX+WW+4,WY-6,2,WH+12,f[0]);b.rect(WX-2,WY-2,WW+4,WH+4,f[0]);
  b.rect(WX-11,WY+WH+4,WW+22,3,f[3]);b.rect(WX-11,WY+WH+7,WW+22,3,f[1]);b.rect(WX-9,WY+WH+10,WW+18,1,'#5c4a4c');
  // element
  for(let i=0;i<9;i++){const x=52+i*7;b.rect(x,106,6,22,'#d9d3c8');b.rect(x,106,1,22,'#f2ece0');b.rect(x+5,106,1,22,'#9a92a0');b.rect(x+1,105,4,1,'#f2ece0')}b.rect(50,109,66,2,'#c2bab8');b.rect(50,123,66,2,'#c2bab8');b.rect(52,128,2,5,'#9a92a0');b.rect(111,128,2,5,'#9a92a0');
  // tavla
  b.rect(150,28,30,36,'#8f6245');b.frame(150,28,30,36,'#d9a874');b.rect(153,31,24,30,'#f0dfc0');b.rect(153,48,24,13,'#5f9aa0');b.ell(168,41,5,5,'#e8745a');b.poly([[153,53],[160,45],[168,53]],'#3f6f78');b.poly([[163,54],[171,48],[177,54]],'#4f8488');b.rect(153,54,24,1,'#a9d0c8');
  b.rect(155,72,20,22,'#6b4634');b.rect(157,74,16,18,'#e6cfae');b.ell(165,82,4,4,'#4a3c58');b.px(162,77,'#4a3c58');b.px(162,78,'#4a3c58');b.px(168,77,'#4a3c58');b.px(168,78,'#4a3c58');b.rect(161,86,9,6,'#4a3c58');b.px(163,82,'#ffcf74');b.px(167,82,'#ffcf74');
  // bokhylla
  const sx=188,sw=40;b.rect(sx,18,sw,116,'#7a4d3a');b.rect(sx,18,sw,2,'#c08a5c');b.rect(sx,18,2,116,'#a87050');b.rect(sx+sw-2,18,2,116,'#5a3830');const bc=['#c8553d','#e9a03f','#3f7f8c','#6a5a96','#ddcaa0','#4f8a5b','#b8476a','#2f4f78'];
  for(let s=0;s<5;s++){const y=21+s*22,h=19;b.rect(sx+3,y,sw-6,h,'#4a2f30');b.rect(sx+3,y,sw-6,2,'#33202a');let x=sx+4;while(x<sx+sw-6){if(s===1&&x>sx+20){blob(b,sx+29,y+8,6,5,['#2f5d4a','#4a8658','#7cb068'],{sc:.7});b.rect(sx+26,y+12,7,7,'#c8653f');b.rect(sx+26,y+12,7,1,'#e8905a');break}if(s===3&&x>sx+17){b.rect(sx+20,y+11,13,8,'#d9a874');b.rect(sx+20,y+11,13,1,'#f2cd94');b.rect(sx+25,y+13,3,2,'#6b4634');break}
      const w=2+(R()*3|0),bh=11+(R()*6|0),c=C(bc[R()*bc.length|0]);b.rect(x,y+h-bh,w,bh,c);b.rect(x,y+h-bh,1,bh,mix(c,'#ffffff',.25));b.rect(x+w-1,y+h-bh,1,bh,mix(c,'#201828',.4));if(w>2)b.rect(x,y+h-bh+3,w,1,mix(c,'#ffe9b0',.6));x+=w+(R()<.12?2:0)}b.rect(sx+2,y+h,sw-4,3,'#a87050');b.rect(sx+2,y+h,sw-4,1,'#c98f60');b.rect(sx+2,y+h+2,sw-4,1,'#5a3830')}
  // golvlampa
  b.rect(LX-1,62,2,76,'#4a3a40');b.rect(LX-1,62,1,76,'#a8804c');b.ell(LX,139,9,2.6,'#4a3a40');b.ell(LX,138,9,2,'#8a6a48');
  // fåtölj
  const A=['#5c2f45','#8a3f4e','#b5544f','#d4705a','#ea9670'];const cx=278;
  b.rect(258,143,4,6,'#4a2f30');b.rect(300,143,4,6,'#4a2f30');
  const cush=(x,y,rx,ry,p)=>{for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++){const u=i/rx,v=j/ry;if(Math.abs(u)**p+Math.abs(v)**p>1)continue;const s=-u*.45-v*.55+(1-u*u*.6-v*v*.6)*.35+.02;b.px(x+i,y+j,A[clamp(Math.floor((s*.5+.5)*5),0,4)])}};
  cush(281,104,25,28,4.5);for(const[x,y]of[[270,94],[281,94],[292,94],[276,104],[287,104]]){b.px(x,y,A[0]);b.px(x+1,y,A[1]);b.px(x-1,y-1,A[4])}cush(281,130,24,15,5);cush(281,121,20,6,3);b.rect(263,127,37,1,A[0]);cush(259,124,8,21,3);cush(303,124,8,21,3);
  // filt + kudde
  for(let j=0;j<30;j++)for(let i=0;i<17;i++){const k=((i>>2)+(j>>2))&1;const xx=295+i+(j>8?1:0);b.px(xx,103+j,j===0?'#fff0dc':k?'#ecd3a8':(i>>2)%2?'#5f9aa0':'#3f7f8c')}for(let i=0;i<17;i+=2)b.rect(296+i,133,1,3,'#ecd3a8');
  b.poly([[264,104],[280,100],[284,115],[268,119]],'#e9b04f');b.line(264,104,280,100,'#ffd98a');b.line(268,118,284,115,'#b8763f');b.line(264,104,268,118,'#d0903f');b.px(274,109,'#b8763f');
  // matta
  for(let y=142;y<178;y++)for(let x=0;x<W;x++){const u=(x-150)/118,v=(y-160)/17,d=Math.sqrt(u*u+v*v);if(d>1)continue;let c='#3f6f86';if(d>.95)c=(x&1)?'#f0dfc0':'#c9a888';else if(d>.86)c='#c8553d';else if(d>.82)c='#f0dfc0';else if(d>.6)c=((Math.atan2(v,u)*14/Math.PI+100)%2)<1?'#4a86a0':'#3f6f86';else if(d>.55)c='#e9a03f';else c=((x>>1)+(y>>1))%5===0?'#5a4a86':'#4d4278';b.px(x,y,c)}
  // växt
  b.poly([[8,128],[28,128],[25,148],[11,148]],'#c8653f');b.rect(7,126,22,4,'#e8905a');b.rect(7,130,22,1,'#8a3f38');b.poly([[10,131],[13,131],[14,148],[11,148]],'#e07a4c');
  const leaf=(x0,y0,x1,y1,w,c)=>{const n=26,dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy);for(let i=0;i<=n;i++){const t=i/n,cx=x0+dx*t,cy=y0+dy*t-Math.sin(t*Math.PI)*l*.18,q=Math.sin(Math.pow(t,.8)*Math.PI)*w;for(let k=-q;k<=q;k+=.5)b.px(cx-dy/l*k,cy+dx/l*k,Math.abs(k)<.4?c[2]:k<0?c[1]:c[0])}};
  const G=[['#357a66','#5fae7c','#b4e29a'],['#3f8f6c','#74c488','#d0f2a8'],['#2c6a60','#4a967a','#8cc896']];[[18,126,-4,96,5,2],[18,126,40,100,5,2],[18,126,2,78,6,0],[18,126,34,82,6,0],[18,126,17,70,6,1],[18,126,-2,112,5,1],[18,126,42,116,5,1]].forEach(a=>{b.line(a[0],a[1],(a[0]+a[2])/2,(a[1]+a[3])/2-4,'#357055');leaf(a[0]+(a[2]-a[0])*.3,a[1]+(a[3]-a[1])*.3,a[2],a[3],a[4],G[a[5]])});
  // garn
  // ljuskarta
  const o=b.clone();for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*3;const dl=Math.hypot(x-LX,(y-LY-6)*1.05);let w=clamp(1-dl/215)**1.5*1.25;if(y<LY-2&&Math.abs(x-LX)>(LY+6-y)*1.0+8)w*=.72;let k=clamp(1-Math.hypot((x-WX-WW/2)/110,(y-110)/70))*.5;
      const st=8;w=Math.max(0,Math.round(w*st+(bayer(x,y)-.5)*.42))/st;k=Math.max(0,Math.round(k*st+(bayer(x+2,y)-.5)*.42))/st;
      const g=[.36+w*.90+k*.14,.33+w*.68+k*.28,.50+w*.34+k*.5];for(let q=0;q<3;q++)o.d[i+q]=Math.min(255,o.d[i+q]*g[q])}
  // lampskärm (lyser)
  for(let y=0;y<20;y++){const w=8+y*.42;for(let x=-w|0;x<=w;x++){const u=x/w;b.px;o.px(LX+x,LY-10+y,y===0||y===19?'#c9793f':ramp(['#fff6cf','#ffe39a','#ffc766','#f0a04c'],Math.abs(u+.1)*.95+(y<4?.2:0),x+40,y,1))}}o.glow(LX,LY,64,[96,62,22],.75,4);o.glow(LX,LY+14,26,[70,52,26],.7,3);
  o.albedo=b;return o}
const CUR=['#4a2440','#743048','#a5443f','#cc6340','#eb8f4c'];
function frame(f,N){bg=bg||build();out=out||city();const b=bg.clone(),t=f/N,TAU=Math.PI*2;
  const g=out.clone();for(let i=0;i<46;i++){const x=hash(i,1,2)*WW|0,sp=2+(i%2),y=((hash(i,2,2)+t*sp)%1)*(WH+10)-6|0;for(let k=0;k<5;k++)g.px(x-(k>>1),y+k,'#8fa8cc',.55)}
  for(let i=0;i<34;i++){const x=hash(i,5,9)*WW|0,y0=hash(i,6,9)*WH|0,mv=i%5===0;const y=mv?(y0+t*WH|0)%WH:y0;g.px(x,y,'#c4d6ea');g.px(x,y+1,'#6f8ab4');if(mv)for(let k=1;k<7;k++)g.px(x,y-k,'#6f8ab4',.5)}
  b.blit(g,WX,WY);const fr=['#5a3d3a','#8a6048','#c08a5c'];b.rect(WX+WW/2-2,WY,4,WH,fr[1]);b.rect(WX+WW/2-2,WY,1,WH,fr[0]);b.rect(WX+WW/2+1,WY,1,WH,fr[2]);b.rect(WX,WY+30,WW,3,fr[1]);b.rect(WX,WY+30,WW,1,fr[0]);b.rect(WX,WY+32,WW,1,fr[2]);
  // gardiner
  b.rect(WX-16,WY-10,WW+32,2,'#a87850');b.rect(WX-18,WY-11,3,4,'#ffc766');b.rect(WX+WW+15,WY-11,3,4,'#ffc766');
  for(const s of[0,1])for(let y=0;y<88;y++){const w=y<56?20-Math.sin(y/56*Math.PI/2)*8:12+(y-56)*.12;for(let i=0;i<w;i++){const fold=Math.sin(i*1.25+(y>56?.6:0)+y*.012);const x=s?WX+WW+11-i:WX-12+i;let v=1.4+fold*1.3+(s?1.1:0);if(y>54&&y<58)v=4;b.px(x,WY-8+y,CUR[clamp(Math.round(v),0,4)])}}
  // saker på fönsterbrädan
  b.rect(60,86,9,8,'#7d6a8e');b.rect(60,86,9,1,'#b9a0b4');blob(b,64,81,6,6,['#1d3f44','#2f6454','#5a9468'],{sc:.7,seed:4});b.rect(104,87,7,7,'#c06848');b.rect(103,86,9,2,'#e08a5c');b.rect(106,76,3,10,'#4a8658');b.rect(103,79,3,2,'#4a8658');b.rect(103,77,1,3,'#6aa468');b.rect(109,81,3,2,'#357055');b.rect(111,78,1,4,'#4a8658');b.px(107,75,'#ff9fa0');
  // bord + mugg
  b.rect(243,132,1,1,'#000000',0);
  // garnnystan
  const gx=206,gy=163;b.ell(gx,gy+6,8,2,'#2b2348',.7);for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++)if(i*i+j*j<=50){const s=i*.5-j*.6+2;const str=Math.sin((i*.8+j*1.1)*1.3)>.55||(i>0&&Math.sin((i*1.2-j*.8)*1.3)>.7);b.px(gx+i,gy+j,['#7a2f58','#b8476a','#e06a7c','#ff9f94'][clamp(Math.round(1.2+s*.28-(str?1:0)),0,3)])}
  for(let i=0;i<46;i++)b.px(gx-6-i*.75,gy+7+Math.sin(i*.28)*2.4,i%6<1?'#b8476a':'#e06a7c');
  // katt
  const cx=150,cy=165;b.ell(cx-2,cy,27,4,'#231d3a',.6);const c=cat('sit',t,{...st.B,look:1});b.blit(c,cx-c.ox,cy-c.oy,false,(q)=>[q[0]*.99,q[1]*.93,q[2]*.86]);
  // pratbubbla
  if(t>.12&&t<.8){const x=182,y=106;b.rect(x+1,y,18,13,'#fff6e2');b.rect(x,y+1,20,11,'#fff6e2');b.rect(x+2,y+13,3,1,'#fff6e2');b.rect(x+1,y+14,2,1,'#fff6e2');b.rect(x+1,y+12,18,1,'#e0c0a0');spr(b,['.aa.aa.','aaaaaaa','aaaaaaa','.aaaaa.','..aaa..','...a...'],{a:'#e8586a'},x+7,y+4)}
  // damm i ljuset
  for(let i=0;i<14;i++){const x=LX-60+hash(i,3,3)*90,y=66+((hash(i,4,3)-t*(i%2+1)*.5+2)%1)*70;b.px(x+Math.sin(t*TAU+i)*2,y,'#ffe39a',.6)}
  return b}
module.exports={W,H,frame,colors:56,force:['#58b7a4','#fff6e2','#e8586a','#3a2236','#e0707c']};
