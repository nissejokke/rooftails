const {Buf,ramp,rng,noise,fbm,hash,clamp,C,bayer,lerp}=require('./lib'),{cat}=require('./cat'),st=require('./styles'),{spr}=require('./util');
const W=240,H=135,T=['#04090d','#0a171c','#11292e','#1b4344','#2f6660','#57917b','#93bf94','#d9efc0'];const MX=142,MY=44;let bg;
const idx=(b,x,y)=>{const g=b.get(x,y);let k=0,m=1e9;T.forEach((c,i)=>{c=C(c);const d=Math.abs(c[1]-g[1]);if(d<m){m=d;k=i}});return k};
function build(){const b=new Buf(W,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-MX)*.8,(y-MY-8)*1.05)/118;const v=(1-d)*5.6+.6+(fbm(x/34,y/10,3)-.5)*1.7+(bayer(x,y)-.5)*.8;b.px(x,y,T[clamp(Math.round(v),2,6)])}
  b.ell(MX,MY,19,19,T[6]);b.ell(MX,MY,17,17,T[7]);for(const[x,y,r]of[[-6,-5,3],[5,3,4],[-3,8,2],[8,-7,2]])b.ell(MX+x,MY+y,r,r*.8,'#c3dfae');
  const tree=(x,w,c,s,hi)=>{const q=rng(s);const ln=(q()-.5)*14;for(let y=-2;y<H;y++){const u=y/H,cx=x+ln*(1-u)*(1-u)+Math.sin(y/19+s)*w*.13,hw=w/2*(1+Math.max(0,u-.62)**2*9);for(let i=-hw;i<=hw;i++){let k=c;if(hi!==undefined){const side=(x<MX)?i/hw:-i/hw;if(side>.62&&noise(x+i,y/3.2,s)>.32)k=hi;else if(noise((x+i)*.7,y/7,s+4)>.7)k=c+1}b.px(cx+i,y,T[k])}}
    for(let n=0;n<4;n++){let bx=x+ln*.6,by=12+q()*46,a=(q()<.5?-1:1),ang=-.5-q()*.5,l=16+q()*22,th=w*.22;for(let i=0;i<l;i++){bx+=a*Math.cos(ang);by+=Math.sin(ang);ang+=(q()-.5)*.38;const r=Math.max(.5,th*(1-i/l));for(let j=-r;j<=r;j++)b.px(bx,by+j,T[c]);if(i>l*.4&&q()<.2){let tx=bx,ty=by;for(let k=0;k<7;k++){tx+=a*.7;ty+=(q()-.75)*1.5;b.px(tx,ty,T[c])}}}}};
  const canopy=(yb,c,s,am)=>{for(let y=0;y<yb+am;y++)for(let x=0;x<W;x++){const edge=yb+(fbm(x/26,s,s,3)-.5)*am*2+Math.abs(x-MX)/W*am*1.7-am*.35;const n=noise(x*.55,y*.6,s+3);if(y<edge-3||(y<edge+4&&n>.45+(y-edge)*.07))b.px(x,y,T[c])}};
  const ground=(yb,c,s,am)=>{for(let x=0;x<W;x++){const e=yb+(fbm(x/30,2,s,3)-.5)*am-(hash(x,1,s)<.35?hash(x,2,s)*4:0);for(let y=e|0;y<H;y++)b.px(x,y,T[c])}};
  [[20,5],[52,4],[78,6],[112,3.5],[172,4],[196,6],[224,4]].forEach(([x,w],i)=>tree(x,w,4,i+3));ground(98,4,5,9);canopy(12,4,7,12);
  const shaft=(o)=>{for(let y=20;y<104;y++)for(let x=0;x<W;x++){for(const[a,w]of[[-.85,5],[-.42,7],[.02,6],[.5,8],[.98,5]]){const cx=MX+a*(y-MY);const ww=w*(y-10)/70;if(Math.hypot(x-MX,y-MY)>20&&y>MY+8&&Math.abs(x-cx)<ww&&bayer(x,y)<o*(1-(y-MY)/80)){const k=idx(b,x,y);b.px(x,y,T[Math.min(6,k+1)])}}}};
  shaft(.85);[[36,9],[92,7],[186,9],[214,8]].forEach(([x,w],i)=>tree(x,w,3,i+13));ground(104,3,9,10);canopy(18,3,17,15);shaft(.5);
  [[4,17],[66,11],[232,18]].forEach(([x,w],i)=>tree(x,w,1,i+33,3));canopy(18,1,27,18);ground(112,2,19,7);
  // damm
  const PY=117;for(let y=PY;y<H;y++)for(let x=96;x<W;x++){const edge=100+Math.sin(y*.3)*2-(y-PY)*1.1;if(x<edge)continue;const d=Math.abs(x-MX);const wob=Math.sin(y*1.7)*3;let k=2+(d+wob<20-(y-PY)*.4?3:d+wob<38?1.5:0)+(noise(x/9,y*.9,4)-.5)*2;b.px(x,y,T[clamp(Math.round(k),1,6)])}
  // stock (mossig)
  const log=(x)=>104+Math.sin(x/28)*1.6-(x-60)*.022;for(let x=58;x<206;x++){const y=log(x),r=6.3-(x-58)*.008;for(let j=-r;j<=r;j++){let v=j<-r+1?5:j<-r+2.2?3:j<0?1.6:.6;v+=(noise(x/6,j*1.2,6)-.5)*1.7*(j>-r+1?1:0);const lit=1-clamp(Math.abs(x-MX)/72);if(j<-r+2.2)v=v*(.5+lit*.62)+lit*.4;b.px(x,y+j,T[clamp(Math.round(v),0,6)])}if(hash(x,3,3)<.4){const h=1+hash(x,4,3)*3;for(let k=0;k<h;k++)b.px(x,y-r-k,T[clamp(Math.round(1.2+(1-clamp(Math.abs(x-MX)/72))*3.4),1,5)])}if(hash(x,7,3)<.22){const h=2+hash(x,8,3)*6;for(let k=0;k<h;k++)b.px(x,y+r+k,T[k&1?1:2])}}
  b.ell(59,105,4,7,T[2]);b.ell(59,105,2.6,5,T[1]);b.ell(59,105,1.2,2.6,T[3]);b.line(190,98,199,88,T[1]);b.line(191,98,200,88,T[1]);b.line(196,92,204,91,T[1]);
  // svampar på stocken
  const sh=(x,y,s)=>{b.rect(x,y-2*s,s,2*s,'#d9a860');b.ell(x+.3,y-2*s-1,2*s,1.1*s+.4,'#ff7a2e');b.rect(x-s,y-2*s-1-(s>1?1:0),s+1,1,'#ffc23d')};sh(82,98,2);sh(89,98,1);sh(77,99,1);
  // förgrund
  for(let x=0;x<W;x++){const e=(x<96?118:128)+(fbm(x/22,1,44,3)-.5)*8-(x<96?(96-x)*.06:0)+(x>200?-(x-200)*.22:0);for(let y=e|0;y<H;y++)b.px(x,y,T[y<e+1.2&&hash(x,2,6)<.5?2:0])}
  const fern=(x,y,l,n,c,s)=>{const q=rng(s);for(let k=0;k<n;k++){let a=-Math.PI*(.12+.76*k/(n-1)),px=x,py=y;const dir=Math.cos(a)>0?1:-1;for(let i=0;i<l;i++){px+=Math.cos(a);py+=Math.sin(a);a+=dir*.055;b.px(px,py,T[c]);const w=(1-i/l)*4.4;if(i>2&&i%2===0)for(let j=1;j<w;j++){b.px(px+Math.cos(a+1.9)*j,py+Math.sin(a+1.9)*j,T[c]);b.px(px+Math.cos(a-1.9)*j,py+Math.sin(a-1.9)*j,T[k%2?c:Math.min(c+1,3)])}}}};
  fern(24,122,24,6,1,2);fern(3,124,26,6,0,4);fern(48,123,17,5,1,6);fern(218,126,24,6,0,8);fern(238,124,24,5,1,9);fern(196,133,13,5,0,3);
  return b}
function frame(f,N){bg=bg||build();const b=bg.clone(),t=f/N,TAU=Math.PI*2;
  for(let i=0;i<16;i++){const y=118+hash(i,1,1)*8|0,x=MX+(hash(i,2,1)-.5)*56+Math.sin(t*TAU+i)*3,w=3+hash(i,3,1)*8;if(Math.sin(t*TAU+i*1.7)>-.3)for(let k=0;k<w;k++)b.px(x+k,y,T[Math.abs(x-MX)<17?7:4])}
  const c=cat('stand',t,{...st.C,rim:T[6]});b.blit(c,138-c.ox,98-c.oy);
  // ögonens glöd
  for(let i=0;i<13;i++){const p=hash(i,9,4)*TAU,x=16+hash(i,5,4)*208+Math.sin(t*TAU+p)*6,y=36+hash(i,6,4)*78+Math.cos(t*TAU+p*2)*4;const on=Math.sin(t*TAU*(1+i%2)+p*3);if(on>-.35){if(on>.1)for(let yy=-4;yy<=4;yy++)for(let xx=-4;xx<=4;xx++){const d=Math.hypot(xx,yy);if(d<4.3&&bayer(Math.round(x)+xx&3,Math.round(y)+yy&3)>d/4+.05)b.px(Math.round(x)+xx,Math.round(y)+yy,'#8a4a22')}b.px(x,y,'#ffc23d');if(on>.4){b.px(Math.round(x)+1,y,'#ffc23d');b.px(x,Math.round(y)+1,'#ffc23d');b.px(Math.round(x)+1,Math.round(y)+1,'#ff7a2e')}}}
  return b}
module.exports={W,H,frame,pal:[...T,'#c3dfae','#ffc23d','#ff7a2e','#8a4a22','#d9a860']};
