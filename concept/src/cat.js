// Kattrigg: rundade kroppsdelar med djup -> ljussätts i fasta nyanssteg -> ansikte ritas pixel för pixel
const {Buf,C,clamp,lerp,noise,mix}=require('./lib');
const TAU=Math.PI*2;
function ik(ax,ay,bx,by,l1,l2,dir){let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);const m=l1+l2-.01;if(d>m){d=m}const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),b=Math.atan2(dy,dx);return[ax+Math.cos(b+a*dir)*l1,ay+Math.sin(b+a*dir)*l1]}
// st: {fur,white,stripe,dark ramps (mörk->ljus), outline, light:[x,y,z], rim, eye, pattern, chub, head}
function cat(pose,t,st){
  const S=st.scale||1,W=Math.ceil(64*S),H=Math.ceil(48*S),ox=Math.round(30*S),oy=Math.round(43*S);
  const P=[];const ch=st.chub||0,hs=st.head||1;
  const cap=(x0,y0,r0,x1,y1,r1,z,o={})=>P.push({x0,y0,r0,x1,y1,r1,z,...o});
  let hd={x:13,y:-19},bob=0,look=st.look||0,eyes='open',tail,flat=0;
  const paw=(x,y,z,o)=>cap(x-.4,y-1.6,1.7,x+1.5,y-1.5,1.55,z,{part:'paw',...o});
  if(pose==='walk'||pose==='run'){
    const run=pose==='run';const ph=t;bob=Math.round(Math.sin(ph*TAU*2)*.6);const by=-11.5+bob;
    const leg=(hx,hy,off,z,far,front)=>{let p=(ph+off)%1;const st0=run?.45:.6,amp=run?7:4.6;let px,py;if(p<st0){px=lerp(amp,-amp,p/st0);py=0}else{const u=(p-st0)/(1-st0);px=lerp(-amp,amp,u*u*(3-2*u));py=-Math.sin(u*Math.PI)*(run?4.4:3)}
      px+=hx+(front?1:-1);const ay=py-2.2;const k=ik(hx,hy,px,ay,front?4.6:5.2,front?4.8:5,front?1:-1);const o={far,part:'leg'};
      cap(hx,hy,front?3:3.9+ch*.3,k[0],k[1],2.1,z,o);cap(k[0],k[1],2.1,px,ay,1.6,z,o);paw(px,py,z+.3,{far})};
    leg(7.5,by+1.5,.5,-3.6,1,1);leg(-7.5,by+1.5,.75,-3.6,1,0);
    cap(-7,by,5+ch,0,by+.6,4.8+ch,0,{part:'body',u0:0,u1:.45});cap(0,by+.6,4.8+ch,7.5,by-.3,4.7+ch*.7,0,{part:'body',u0:.45,u1:1});
    cap(7.5,by-1,4.2,11,by-5,3.8,.5,{part:'neck'});
    leg(7,by+1.5,0,2.6,0,1);leg(-7.5,by+1,.25,2.6,0,0);
    hd={x:13+look,y:-20+Math.round(Math.sin(ph*TAU*2+.9)*.6)};
    const w=Math.sin(ph*TAU);tail=[[-11,by-1],[-16,by-1+w*.5],[-18.5,by-7],[-17+w*1.6,by-13]];
  }else if(pose==='sit'){
    const br=Math.sin(t*TAU)*.35;
    cap(5.5,-9,2.4,7.6,-1.8,1.7,-1.8,{far:1,part:'leg'});paw(7.6,0,-1.6,{far:1});
    cap(-3.5,-6.2,6.2+ch,-1,-8,5.6+ch,0,{part:'body',u0:0,u1:.4});cap(-1,-8,5.6+ch+br*.4,4,-13,4.2+ch*.6,0,{part:'body',u0:.4,u1:1});
    cap(-3.6,-5,4.8+ch*.6,-1,-3.6,3.4,2.4,{part:'thigh'});paw(1.4,0,4.2,{});
    cap(4.5,-10,2.6,5,-2,1.8,3,{part:'leg'});paw(5,0,3.2,{});
    cap(4,-13,4.2,5,-16,3.8,.6,{part:'neck'});
    hd={x:6+look,y:-22+Math.round(br)};
    const w=Math.sin(t*TAU);
    tail=st.tail==='hang'?[[-8,-2.5],[-13,-1],[-14.5,4],[-13.5+w*2.2,9.5]]:st.tail==='up'?[[-8,-3],[-14,-1.5],[-16.5,-7],[-13.5+w*1.8,-12]]:[[-8,-2.4],[-14,-1],[-17,-2.5],[-18.5,-6-w*1.4]];
    if(t>.86&&t<.93)eyes='shut';
  }else if(pose==='stand'){
    const by=-11.5,L=(hx,px,z,far,front)=>{const k=ik(hx,by+1.5,px,-2.2,front?4.6:5.2,front?4.8:5,front?1:-1);const o={far,part:'leg'};cap(hx,by+1.5,front?3:3.9+ch*.3,k[0],k[1],2.1,z,o);cap(k[0],k[1],2.1,px,-2.2,1.6,z,o);paw(px,0,z+.3,{far})};
    L(8,10,-3.6,1,1);L(-6,-5,-3.6,1,0);cap(-7,by,5+ch,0,by+.6,4.8+ch,0,{part:'body',u0:0,u1:.45});cap(0,by+.6,4.8+ch,7.5,by-.3,4.7+ch*.7,0,{part:'body',u0:.45,u1:1});cap(7.5,by-1,4.2,11,by-6,3.8,.5,{part:'neck'});L(7,7,2.6,0,1);L(-7.5,-9,2.6,0,0);
    hd={x:12.5+look,y:-21};const w=Math.sin(t*TAU);tail=[[-11,by-1],[-16,by-1],[-17,by-9],[-13.5+w*2.4,by-15]];if(t>.6&&t<.68)eyes='shut';
  }else if(pose==='jump'){
    const L=(hx,hy,kx,ky,px,py,z,far)=>{cap(hx,hy,3.2,kx,ky,2.1,z,{far,part:'leg'});cap(kx,ky,2.1,px,py,1.6,z,{far,part:'leg'});cap(px,py,1.8,px+1.4,py+.3,1.6,z,{far,part:'paw'})};
    L(8,-16,12,-15,16,-12.5,-3.4,1);L(-7,-10,-11,-6.5,-15,-2.5,-3.4,1);
    cap(-7,-11.5,4.8+ch,0,-14.5,4.6+ch,0,{part:'body',u0:0,u1:.45});cap(0,-14.5,4.6+ch,7.5,-18.5,4.4+ch*.6,0,{part:'body',u0:.45,u1:1});
    cap(7.5,-19,4,10,-22,3.7,.5,{part:'neck'});
    L(7.5,-16.5,12.5,-17.5,17.5,-16.5,2.6,0);L(-7,-10,-12,-8,-17,-5.5,2.6,0);
    hd={x:12,y:-26};tail=[[-10,-12],[-15,-15],[-18,-15],[-23,-20]];
  }else if(pose==='fall'){
    const L=(hx,hy,kx,ky,px,py,z,far)=>{cap(hx,hy,3.2,kx,ky,2.1,z,{far,part:'leg'});cap(kx,ky,2.1,px,py,1.6,z,{far,part:'leg'});cap(px,py,1.8,px+1.2,py+.6,1.6,z,{far,part:'paw'})};
    L(8,-11,12,-8,13.5,-3.5,-3.4,1);L(-7,-14,-11,-12,-14.5,-8.5,-3.4,1);
    cap(-7,-15.5,4.8+ch,0,-14.8,4.6+ch,0,{part:'body',u0:0,u1:.45});cap(0,-14.8,4.6+ch,7.5,-13.5,4.4+ch*.6,0,{part:'body',u0:.45,u1:1});
    cap(7.5,-14,4,11,-17,3.7,.5,{part:'neck'});
    L(7,-10.5,9.5,-6,11,-1.5,2.6,0);L(-7,-13,-10,-9,-14,-6,2.6,0);
    hd={x:13,y:-20};const w=Math.sin(t*TAU);tail=[[-10,-17],[-14,-21],[-14,-27],[-18+w*1.5,-31]];
  }else if(pose==='climb'){ // lodrät mot en vägg vid x=6
    const w=Math.sin(t*TAU),L=(hx,hy,px,py,z,far,back)=>{const k=ik(hx,hy,px-2.6,py+.6,back?4.8:4.6,4.8,back?1:1),o={far,part:'leg'};cap(hx,hy,back?3.7:2.8,k[0],k[1],2.1,z,o);cap(k[0],k[1],2.1,px-2.6,py+.6,1.6,z,o);cap(px-2,py+.4,1.7,px-1,py-1.4,1.6,z+.3,{far,part:'paw'})};
    L(-4,-20,6,-26+w*3,-3.4,1,0);L(-5,-8,6,-9-w*2.4,-3.4,1,1);
    cap(-6.5,-8,5+ch,-6,-14,4.7+ch,0,{part:'body',u0:0,u1:.45});cap(-6,-14,4.7+ch,-5,-22,4.4+ch*.6,0,{part:'body',u0:.45,u1:1});cap(-5,-22,4,-5.5,-26,3.7,.5,{part:'neck'});
    L(-3.5,-20,6,-22-w*3,4.6,0,0);L(-5.5,-7,6,-4+w*2.4,3.6,0,1);
    hd={x:-6,y:-31+Math.round(w*.5)};tail=[[-9,-5],[-14,-2],[-19,-4],[-19+w*1.5,-11]];
  }else if(pose==='duck'){ // tryckt mot marken, rumpan vickar
    const w=Math.sin(t*TAU*2);
    cap(9,-3.4,2.4,14,-1.8,1.7,-2,{far:1,part:'leg'});paw(-4,0,-3,{far:1});
    cap(-7+w*.8,-8.6,5+ch,0,-6.4,4.6+ch,0,{part:'body',u0:0,u1:.45});cap(0,-6.4,4.6+ch,7,-5.4,4.2+ch*.5,0,{part:'body',u0:.45,u1:1});
    cap(-7+w*.8,-6,4.4+ch*.5,-4.5,-3.2,2.8,2.6,{part:'thigh'});paw(-3,0,3,{});cap(7,-4,2.5,11,-1.8,1.8,3,{part:'leg'});paw(11.5,0,3.2,{});
    hd={x:12,y:-9};tail=[[-11+w*.8,-8],[-16,-6],[-19,-8],[-21+w*2.4,-13]];
  }else if(pose==='crawl'){ // smyger lågt: magen mot marken, skulderbladen upp i tur och ordning, öronen bakåt
    const w=Math.sin(t*TAU),leg=(hx,hy,off,z,far,front)=>{let p=(t+off)%1,px,py=0;if(p<.62)px=lerp(5,-5,p/.62);else{const u=(p-.62)/.38;px=lerp(-5,5,u*u*(3-2*u));py=-Math.sin(u*Math.PI)*1.8}
      px+=hx+(front?2:0);const lift=front?Math.sin((t+off)*TAU)*.9:0,k=ik(hx,hy-lift,px,py-1.9,front?4.4:4.8,front?4.6:4.8,front?1:-1),o={far,part:'leg'};cap(hx,hy-lift,front?2.9:3.7+ch*.3,k[0],Math.min(k[1],-2.6),2,z,o);cap(k[0],Math.min(k[1],-2.6),2,px,py-1.9,1.5,z,o);paw(px,py,z+.3,{far})};
    leg(7,-5.6,.5,-3.6,1,1);leg(-7,-5,.75,-3.6,1,0);
    cap(-7,-6.4-w*.4,4.3+ch*.6,0,-5.6,3.9+ch*.6,0,{part:'body',u0:0,u1:.45});cap(0,-5.6,3.9+ch*.6,7,-6.2+w*.4,3.9+ch*.4,0,{part:'body',u0:.45,u1:1});cap(7,-6.4,3.6,11,-7,3.3,.5,{part:'neck'});
    leg(6.5,-5.6,0,2.6,0,1);leg(-7,-4.8,.25,2.6,0,0);
    hd={x:14,y:-8};flat=1;tail=[[-11,-6.4],[-16,-3.6],[-20,-2.4],[-24,-3.6-w*1.6]];
  }else if(pose==='slide'){ // glid på magen: framtassarna före, bakbenen efter
    const w=Math.sin(t*TAU);cap(8,-3.8,2.4,17,-1.9,1.6,-2,{far:1,part:'leg'});paw(18,0,-2,{far:1});cap(-8,-4,3.2,-14,-2.2,1.7,-3,{far:1,part:'leg'});
    cap(-7,-5.6,4.4+ch*.6,0,-5.2,4.1+ch*.6,0,{part:'body',u0:0,u1:.45});cap(0,-5.2,4.1+ch*.6,7,-5.4,3.9+ch*.4,0,{part:'body',u0:.45,u1:1});cap(7,-5.8,3.6,10,-7,3.4,.5,{part:'neck'});
    cap(-7,-4.6,3.6+ch*.3,-12,-2.4,1.8,2.6,{part:'leg'});paw(-15,0,2.8,{});cap(7,-3.8,2.5,14,-1.9,1.7,3,{part:'leg'});paw(15.5,0,3.2,{});
    hd={x:12,y:-8};flat=1;tail=[[-11,-6.4],[-16,-8],[-20,-9],[-25,-8+w*1.4]];
  }else if(pose==='lowpaw'){ // tasslag liggande: kroppen kvar mot marken, bara tassen far ut. t 0-1 är ett helt slag
    const u=t<.2?t/.2*-.5:t<.45?(t-.2)/.25*1.5-.5:1-(t-.45)/.55;
    cap(8,-4,2.4,12,-1.9,1.6,-3,{far:1,part:'leg'});paw(12.5,0,-3,{far:1});paw(-4,0,-3,{far:1});
    cap(-7,-6.4,4.3+ch*.6,0,-5.6,3.9+ch*.6,0,{part:'body',u0:0,u1:.45});cap(0,-5.6,3.9+ch*.6,7,-6.2,3.9+ch*.4,0,{part:'body',u0:.45,u1:1});cap(7,-6.4,3.6,11,-7,3.3,.5,{part:'neck'});
    cap(-7,-5,3.9+ch*.3,-4.5,-3,2.7,2.6,{part:'thigh'});paw(-3,0,3,{});
    const px=13+Math.max(0,u)*11+Math.min(0,u)*6,py=-3.2-Math.max(0,Math.sin(clamp(u*.5+.5)*Math.PI))*2.2;cap(7,-5,2.8,(7+px)/2,(py-5)/2+.6,2.3,4,{part:'leg'});cap((7+px)/2,(py-5)/2+.6,2.3,px,py,1.8,4,{part:'leg'});cap(px,py,2.2,px+1.8,py+.3,2,6,{part:'paw'});
    hd={x:14,y:-8};flat=1;tail=[[-11,-6.4],[-16,-3.6],[-20,-3],[-24,-5-u*3]];
  }else if(pose==='paw'){ // t 0-1 är ett helt slag
    const by=-11.5,u=t<.2?t/.2*-.5:t<.45?(t-.2)/.25*1.5-.5:1-(t-.45)/.55,L=(hx,px,z,far,front)=>{const k=ik(hx,by+1.5,px,-2.2,front?4.6:5.2,front?4.8:5,front?1:-1);const o={far,part:'leg'};cap(hx,by+1.5,front?3:3.9+ch*.3,k[0],k[1],2.1,z,o);cap(k[0],k[1],2.1,px,-2.2,1.6,z,o);paw(px,0,z+.3,{far})};
    L(8,9,-3.6,1,1);L(-6,-4,-3.6,1,0);cap(-7,by,5+ch,0,by,4.8+ch,0,{part:'body',u0:0,u1:.45});cap(0,by,4.8+ch,7.5,by-1.4,4.7+ch*.7,0,{part:'body',u0:.45,u1:1});cap(7.5,by-2,4.2,10.5,by-7,3.8,.5,{part:'neck'});L(-7.5,-9,2.6,0,0);
    const px=12+Math.max(0,u)*11+Math.min(0,u)*4,py=-9-Math.sin(clamp(u*.5+.5)*Math.PI)*4;cap(8,by,3,(8+px)/2,(by+py)/2+1,2.3,4,{part:'leg'});cap((8+px)/2,(by+py)/2+1,2.3,px,py,1.8,4,{part:'leg'});cap(px,py,2.2,px+1.8,py+.3,2,6,{part:'paw'});
    hd={x:11+Math.round(Math.max(0,u)*1.5),y:-22};tail=[[-11,by-1],[-16,by],[-20,by-3],[-22,by-9-u*3]];
  }else if(pose==='rush'){ // galopp: samlad och utsträckt
    const e=Math.cos(t*TAU),up=-Math.max(0,Math.sin(t*TAU*2))*1.6,by=-11+up,L=(hx,px,py,z,far,front)=>{const k=ik(hx,by+1.5,px,py,front?4.9:5.4,front?5.2:5.4,front?1:-1);const o={far,part:'leg'};cap(hx,by+1.5,front?3:3.8,k[0],k[1],2.1,z,o);cap(k[0],k[1],2.1,px,py,1.6,z,o);cap(px,py+.4,1.7,px+1.6,py+.6,1.5,z+.3,{far,part:'paw'})};
    const fx=8+e*8,bx=-6-e*8,fy=-2.2-Math.max(0,e)*4,hy=-2.2-Math.max(0,e)*3;
    L(8,fx-2.5,fy+.6,-3.6,1,1);L(-7,bx+2.5,hy+.4,-3.6,1,0);
    cap(-8-e,by+.5,4.7+ch,0,by-1+e*1.4,4.5+ch,0,{part:'body',u0:0,u1:.45});cap(0,by-1+e*1.4,4.5+ch,8+e,by-.5,4.5+ch*.7,0,{part:'body',u0:.45,u1:1});cap(8+e,by-1,4,12+e,by-4,3.7,.5,{part:'neck'});
    L(8,fx,fy,2.6,0,1);L(-8,bx,hy,2.6,0,0);
    hd={x:14+Math.round(e),y:-18+Math.round(up)};tail=[[-12-e,by-1],[-17-e,by-3],[-20,by-2-e],[-26,by-4+e*2]];
  }else if(pose==='sleep'){
    const br=Math.sin(t*TAU)*.5;
    cap(-5,-6.5,6.6+ch,3,-6.2,6+ch,0,{part:'body',u0:0,u1:1,dy:br});cap(-5,-7-br*.6,6.4+ch,2,-6.6-br*.5,5.8+ch,.2,{part:'body',u0:0,u1:1});
    cap(-6,-4.6,4.6+ch*.5,-3.5,-3.4,3.2,3,{part:'thigh'});
    cap(7,-2.4,2,12,-1.6,1.7,3,{part:'paw'});
    hd={x:9,y:-7.5};eyes='sleep';tail=[[-11,-3.5],[-15,-1.5],[-9,-.8],[0,-1.4]];tail.front=1;
  }else if(pose==='stretch'){
    const u=Math.sin(t*TAU)*.5;
    cap(10,-3,2.4,16,-1.8,1.7,-2,{far:1,part:'leg'});cap(-8,-9,3.6,-10,-5,2.1,-3,{far:1,part:'leg'});cap(-10,-5,2.1,-8,-2,1.6,-3,{far:1,part:'leg'});paw(-8,0,-3,{far:1});
    cap(-7,-12.5,5+ch,0,-9.5,4.6+ch,0,{part:'body',u0:0,u1:.45});cap(0,-9.5,4.6+ch,7,-5.6,4+ch*.5,0,{part:'body',u0:.45,u1:1});
    cap(8,-4,2.6,14,-1.8,1.8,3,{part:'leg'});paw(14,0,3,{});cap(-7.5,-11,4,-10,-5.5,2.2,2.6,{part:'leg'});cap(-10,-5.5,2.2,-8,-2,1.7,2.6,{part:'leg'});paw(-8,0,2.8,{});
    hd={x:12,y:-11};eyes='sleep';tail=[[-10,-15],[-13,-20],[-14+u*2,-24],[-10+u*3,-28]];
  }
  // svans som kedja
  {const[a,b,c,d]=tail,n=12,r=st.tailR||1.75;let p=null;for(let i=0;i<=n;i++){const u=i/n,v=1-u;const q=[v*v*v*a[0]+3*v*v*u*b[0]+3*v*u*u*c[0]+u*u*u*d[0],v*v*v*a[1]+3*v*v*u*b[1]+3*v*u*u*c[1]+u*u*u*d[1]];if(p)cap(p[0],p[1],r,q[0],q[1],r*(i===n?.85:1),tail.front?5:-2.5,{part:'tail',tu:u,far:0});p=q}}
  const out=new Buf(W,H),Z=new Float32Array(W*H).fill(-99),M=new Array(W*H),SH=new Float32Array(W*H).fill(-1);
  const l=st.light||[-.45,-.75,.5],ln=Math.hypot(...l);
  const shade=(nx,ny,nz)=>(nx*l[0]+ny*l[1]+nz*l[2])/ln;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=(x+.5-ox)/S,Y=(y+.5-oy)/S;let best=-99,sw=0,sn=[0,0,0],bp=null,bt=0;
    for(const p of P){const dx=p.x1-p.x0,dy=p.y1-p.y0,q=dx*dx+dy*dy;let u=q?clamp(((X-p.x0)*dx+(Y-p.y0)*dy)/q):0;const r=lerp(p.r0,p.r1,u),ex=X-(p.x0+dx*u),ey=Y-(p.y0+dy*u),d2=ex*ex+ey*ey;if(d2>r*r)continue;
      const h=Math.sqrt(r*r-d2),z=p.z+h,w=Math.exp(z*1.1);sw+=w;sn[0]+=ex/r*w;sn[1]+=ey/r*w;sn[2]+=h/r*w;if(z>best){best=z;bp=p;bt=u}}
    if(!bp)continue;const i=y*W+x;Z[i]=best;const n=sn.map(v=>v/sw),m=Math.hypot(...n)||1;SH[i]=shade(n[0]/m,n[1]/m,n[2]/m);M[i]={part:bp.part,far:bp.far,u:bp.u0!==undefined?lerp(bp.u0,bp.u1,bt):0,tu:bp.tu,X,Y,n}}
  // material
  const levels=(rp,s)=>{const n=rp.length;return C(rp[clamp(Math.floor((s*.5+.5)*n*1.02),0,n-1)])};
  for(let i=0;i<W*H;i++){const m=M[i];if(!m)continue;const x=i%W,y=i/W|0;let s=SH[i];
    let occ=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H)continue;const z=Z[Y*W+X];if(z-Z[i]>1.6)occ=1}
    if(occ)s-=.5;if(m.far)s-=.55;
    let rp=st.fur;const pt=st.pattern;
    if(pt==='tabby'){
      if(m.part==='body'&&m.n[1]<.25){const k=(m.u*5.2+m.Y*.05)%1;if(k<.32&&m.n[1]<.18-(k*.4))rp=st.stripe}
      if(m.part==='tail'&&((m.tu*5+.2)%1)<.36)rp=st.stripe;
      if((m.part==='leg'||m.part==='thigh')&&((m.Y*.24+20)%1)<.27&&m.n[0]<.25)rp=st.stripe;
      if(m.part==='body'&&m.n[1]>.62)rp=st.white;if(m.part==='paw')rp=st.white;if(m.part==='neck'&&m.n[0]>.1)rp=st.white;if(m.part==='tail'&&m.tu>.86)rp=st.white;
    }else if(pt==='calico'){
      const v=noise(m.X*.15+9.2,m.Y*.17+3.1,5),v2=noise(m.X*.16+31,m.Y*.18+7,9);rp=st.white;
      if((m.part==='body'||m.part==='thigh')&&m.n[1]<.45){if(v>.55)rp=st.fur;else if(v2>.6)rp=st.stripe}if(m.part==='tail')rp=m.tu>.5?st.stripe:st.fur;
    }else if(pt==='tuxedo'){
      if(m.part==='paw')rp=st.white;if(m.part==='neck'&&m.n[0]>-.1)rp=st.white;if(m.part==='body'&&(m.n[1]>.6||(pose==='sit'&&m.u>.6&&m.n[0]>.2)))rp=st.white;if(m.part==='tail'&&m.tu>.84)rp=st.white;
    }
    const c=levels(rp,s);out.px(x,y,c)}
  head(out,ox+Math.round(hd.x*S),oy+Math.round(hd.y*S),flat?{...st,earsBack:1}:st,eyes,S*hs,shade,levels);
  finish(out,st);
  out.ox=ox;out.oy=oy;return out}
function head(o,cx,cy,st,eyes,S,shade,levels){
  const rx=7.3*S,ry=5.9*S,F=st.fur,W=st.white;const pt=st.pattern;
  // öron
  const ear=(bx,tipx,far)=>{const w=3.1*S,h=5.9*S,by=cy-ry*.62;const A=[cx+bx*S-w,by+2.4],B=[cx+tipx*S,by-h],D=[cx+bx*S+w,by+1];
    const f=pt==='calico'?(far?st.stripe:F):F;
    o.poly([A,B,D],(x,y)=>C(f[clamp((x<cx+tipx*S?f.length-2:f.length-3)-(far?1:0),0,f.length-1)]));
    if(st.inner)o.poly([[A[0]+1.5*S,A[1]],[B[0]+.2,B[1]+2.4*S],[D[0]-1.4*S,D[1]]],st.inner)};
  if(S<1.4){ // handritade öron i liten skala
    const E=st.earsBack?['','','','.##..','##i##','.#ii#']:['#....','##...','###..','#i##.','#ii##','#i###'],eb=st.earsBack?1:0;
    for(const far of[0,1])E.forEach((r,j)=>[...r].forEach((q,i)=>{if(q==='.')return;if(eb)i-=eb;const f=pt==='calico'&&far?st.stripe:F,n=f.length;
      const c=q==='i'&&st.inner?st.inner:f[clamp((i===0?n-2:n-3)-(far?1:0),0,n-1)];o.px(cx+(far?6-i:-7+i),cy-9+j,c)}))
  }else{ear(-3.7,-5,0);ear(3.9,5.2,1)}
  for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){let u=(x+.5-cx)/rx,v=(y+.5-cy)/ry;const pw=Math.abs(u)**2.1+Math.abs(v)**(v<0?1.9:2.15);if(pw>1)continue;const nz=Math.sqrt(Math.max(0,1-u*u*.8-v*v*.8));let s=shade(u*.8,v*.8,nz);
    const X=(x+.5-cx)/S,Y=(y+.5-cy)/S;let rp=F;
    if(pt==='tabby'){const muz=((X-1.2)/4)**2+((Y-3.4)/2.9)**2<1;if(muz||Y>4.6)rp=W;else if(Y<-2.3&&((Math.abs(X-1.2)<.6)||(Math.abs(Math.abs(X-1.2)-2.5)<.55&&Y<-2.9)))rp=st.stripe;else if(X<-4.4&&(Math.abs(Y-.6)<.5||Math.abs(Y-2.6)<.5))rp=st.stripe}
    if(pt==='calico'){rp=W;if(((X+5.2)/4.9)**2+((Y+3.2)/5)**2<1)rp=F;if(((X-6.4)/4.3)**2+((Y+3.4)/4.6)**2<1)rp=st.stripe}
    if(pt==='tuxedo'){if(((X-1.2)/3.6)**2+((Y-3.6)/3)**2<1||(Math.abs(X-1.2)<.6+(Y+4)*.14&&Y>-4))rp=W}
    o.px(x,y,levels(rp,s))}
  if(st.flat){ // silhuett: bara ögon
    const e=C(st.eye);if(eyes!=='shut'&&eyes!=='sleep'){for(const dx of[-1,4]){o.px(cx+dx*S,cy,e);o.px(cx+dx*S+1,cy,e);o.px(cx+dx*S+(dx<0?0:1),cy-1,e)}}return}
  const D=C(st.line||st.outline),R=Math.round,ex=[R(cx-2.1*S),R(cx+3.4*S)],ey=R(cy-.4*S),ew=Math.max(2,R(2*S)),eh=Math.max(3,R(2.9*S));
  for(const e of ex){if(eyes==='open'){const ir=C(st.eye);o.rect(e,ey-R(eh/2)+1,ew,eh,D);
        if(S>=1.4){o.rect(e+(e===ex[0]?0:0),ey-R(eh/2)+2,ew,eh-1,ir);o.rect(e+1,ey-R(eh/2)+1,ew-1,eh-1,D);o.px(e+1,ey-R(eh/2)+1,st.shine||'#ffffff');o.px(e+ew-1,ey-R(eh/2)+eh-1,ir)}else{o.px(e,ey-R(eh/2)+1,st.shine||'#ffffff');o.px(e+ew-1,ey-R(eh/2)+eh,ir)}
      }else{const w=ew+1;for(let k=0;k<w;k++)o.px(e+k-(e===ex[0]?1:0),ey+1+((eyes==='sleep')?(k===0||k===w-1?0:1):1)-(eyes==='sleep'?0:0),D)}}
  const nx=R(cx+1.1*S),ny=R(cy+2.1*S);o.rect(nx,ny,S>=1.4?3:2,1,st.nose);if(S>=1.4){o.px(nx+1,ny+1,st.nose);o.px(nx+1,ny+2,D,.7);o.px(nx,ny+3,D,.7);o.px(nx+2,ny+3,D,.7);o.px(nx-1,ny+2,D,.5);o.px(nx+3,ny+2,D,.5)}else{o.px(nx-1,ny+2,D,.55);o.px(nx+2,ny+2,D,.55);o.px(nx,ny+1,D,.45);o.px(nx+1,ny+1,D,.45)}
  if(st.blush){for(const q of[-4.4,6]){o.px(cx+q*S,cy+2.4*S,st.blush,.8);o.px(cx+q*S+1,cy+2.4*S,st.blush,.8)}}
  o.whisk=[cx,cy]}
function finish(o,st){const{w:W,h:H}=o,a=o.a.slice();const A=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&a[y*W+x];
  if(st.rim){const[rx,ry]=st.rimDir||[1,0];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(A(x,y)&&(!A(x+rx,y)||(ry&&!A(x,y+ry))))o.px(x,y,st.rim,st.rimT||1)}
  if(st.outline&&!st.noOutline)for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!A(x,y)&&(A(x+1,y)||A(x-1,y)||A(x,y+1)||A(x,y-1)))o.px(x,y,st.outline)}
module.exports={cat};
