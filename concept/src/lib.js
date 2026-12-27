// Litet pixelmotor-bibliotek: buffert, former, dithering, ljus, palettkvantisering, PNG
const zlib = require('zlib'), fs = require('fs');
const hex = h => [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const C = c => typeof c==='string'?hex(c):c;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const mix=(a,b,t)=>{a=C(a);b=C(b);return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const bayer=(x,y)=>(B4[(y&3)*4+(x&3)]+.5)/16;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(x,y,s=0){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function noise(x,y,s=0){const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g);
  return lerp(lerp(hash(X,Y,s),hash(X+1,Y,s),u),lerp(hash(X,Y+1,s),hash(X+1,Y+1,s),u),v)}
const fbm=(x,y,s=0,o=4)=>{let a=.5,r=0,n=0;for(let i=0;i<o;i++){r+=a*noise(x,y,s+i);n+=a;x*=2;y*=2;a*=.5}return r/n};
class Buf{
  constructor(w,h){this.w=w;this.h=h;this.d=new Float32Array(w*h*3);this.a=new Uint8Array(w*h)}
  in(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h}
  px(x,y,c,t=1){x=Math.round(x);y=Math.round(y);if(!this.in(x,y))return;c=C(c);const i=(y*this.w+x)*3,d=this.d;
    if(t>=1){d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}else{d[i]+=(c[0]-d[i])*t;d[i+1]+=(c[1]-d[i+1])*t;d[i+2]+=(c[2]-d[i+2])*t}this.a[i/3]=1}
  get(x,y){x=clamp(x,0,this.w-1)|0;y=clamp(y,0,this.h-1)|0;const i=(y*this.w+x)*3;return[this.d[i],this.d[i+1],this.d[i+2]]}
  rect(x,y,w,h,c,t){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.px(x+i,y+j,c,t)}
  frame(x,y,w,h,c){this.rect(x,y,w,1,c);this.rect(x,y+h-1,w,1,c);this.rect(x,y,1,h,c);this.rect(x+w-1,y,1,h,c)}
  line(x0,y0,x1,y1,c,t){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
    for(;;){this.px(x0,y0,c,t);if(x0===x1&&y0===y1)break;const f=2*e;if(f>=dy){e+=dy;x0+=sx}if(f<=dx){e+=dx;y0+=sy}}}
  poly(p,c,t){let y0=1e9,y1=-1e9;for(const q of p){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
    for(let y=Math.floor(y0);y<=y1;y++){const xs=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]<=y+.5)!==(b[1]<=y+.5))xs.push(a[0]+(y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1]))}
      xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.round(xs[i]);x<Math.round(xs[i+1]);x++)typeof c==='function'?this.px(x,y,c(x,y),t):this.px(x,y,c,t)}}
  ell(cx,cy,rx,ry,c,t){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const u=(x-cx)/rx,v=(y-cy)/ry;if(u*u+v*v<=1)this.px(x,y,typeof c==='function'?c(x,y,u,v):c,t)}}
  // additivt ljussken i steg (banding + dither = pixelkänsla)
  glow(cx,cy,r,c,amt,steps=4,dither=1,sq=1){c=C(c);for(let y=Math.floor(cy-r/sq);y<=cy+r/sq;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const d=Math.hypot(x-cx,(y-cy)*sq)/r;if(d>=1||!this.in(x,y))continue;
      let v=(1-d)*steps+(bayer(x,y)-.5)*dither;v=Math.max(0,Math.round(v))/steps*amt;const i=(y*this.w+x)*3;for(let k=0;k<3;k++)this.d[i+k]=Math.min(255,this.d[i+k]+(c[k])*v*(1-this.d[i+k]/320))}}
  blit(s,x,y,flip,fn){for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const k=j*s.w+i;if(!s.a[k])continue;const q=[s.d[k*3],s.d[k*3+1],s.d[k*3+2]];this.px(x+(flip?s.w-1-i:i),y+j,fn?fn(q,i,j):q)}}
  clone(){const b=new Buf(this.w,this.h);b.d.set(this.d);b.a.set(this.a);return b}
}
const ramp=(cols,t,x,y,dith=1)=>{const n=cols.length-1;const v=clamp(t)*n+(bayer(x,y)-.5)*dith;return C(cols[clamp(Math.round(v),0,n)])};
// Oklab
const L=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
function lab(c){const r=L(c[0]),g=L(c[1]),b=L(c[2]);const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return[.2104542553*l+.793617785*m-.0040720468*s,(1.9779984951*l-2.428592205*m+.4505937099*s)*1.4,(.0259040371*l+.7827717662*m-.808675766*s)*1.4]}
function nearest(pal,plab,c,cache){const k=(c[0]&255)<<16|(c[1]&255)<<8|(c[2]&255);let r=cache.get(k);if(r!==undefined)return r;const q=lab(c);let b=1e9,bi=0;for(let i=0;i<plab.length;i++){const p=plab[i],d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<b){b=d;bi=i}}cache.set(k,bi);return bi}
function makePalette(bufs,n,force=[]){ // k-means i Oklab, med låsta accentfärger
  const cnt=new Map();for(const b of bufs)for(let i=0;i<b.w*b.h;i++){if(!b.a[i])continue;const k=(b.d[i*3]&252)<<16|(b.d[i*3+1]&252)<<8|(b.d[i*3+2]&252);cnt.set(k,(cnt.get(k)||0)+1)}
  const pts=[...cnt].map(([k,v])=>{const c=[k>>16&255,k>>8&255,k&255];return{c,l:lab(c),w:Math.pow(v,.6)}});
  const fl=force.map(c=>lab(C(c)));let cs=fl.slice();if(!cs.length){cs.push(pts[0].l)}
  const D=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;const dist=pts.map(p=>Math.min(...cs.map(c=>D(p.l,c))));
  while(cs.length<n){let m=-1,mi=0;pts.forEach((p,i)=>{const s=dist[i]*Math.pow(p.w,.7);if(s>m){m=s;mi=i}});cs.push(pts[mi].l);pts.forEach((p,i)=>dist[i]=Math.min(dist[i],D(p.l,pts[mi].l)))}
  let rgb=cs.map(()=>[0,0,0]);
  for(let it=0;it<14;it++){const s=cs.map(()=>[0,0,0,0,0,0,0]);for(const p of pts){let b=1e9,bi=0;cs.forEach((c,i)=>{const d=D(p.l,c);if(d<b){b=d;bi=i}});const q=s[bi];for(let k=0;k<3;k++){q[k]+=p.l[k]*p.w;q[k+3]+=p.c[k]*p.w}q[6]+=p.w}
    cs=cs.map((c,i)=>i<fl.length||!s[i][6]?c:[s[i][0]/s[i][6],s[i][1]/s[i][6],s[i][2]/s[i][6]]);rgb=s.map((q,i)=>i<fl.length?C(force[i]):q[6]?[q[3]/q[6],q[4]/q[6],q[5]/q[6]].map(Math.round):[0,0,0])}
  return rgb}
function quantize(b,pal){const pl=pal.map(p=>lab(C(p))),cache=b._c||(pal._c||(pal._c=new Map()));const o=b.clone();for(let i=0;i<b.w*b.h;i++){if(!b.a[i])continue;const c=C(pal[nearest(pal,pl,[b.d[i*3]|0,b.d[i*3+1]|0,b.d[i*3+2]|0],cache)]);o.d[i*3]=c[0];o.d[i*3+1]=c[1];o.d[i*3+2]=c[2]}return o}
const crcT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^c>>>8;return~c>>>0};
function png(b,file,s=1){const W=b.w*s,H=b.h*s,raw=Buffer.alloc((W*4+1)*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y/s|0)*b.w+(x/s|0),o=y*(W*4+1)+1+x*4;raw[o]=b.d[i*3];raw[o+1]=b.d[i*3+1];raw[o+2]=b.d[i*3+2];raw[o+3]=b.a[i]?255:0}
  const ch=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
  const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=6;fs.writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw,{level:9})),ch('IEND',Buffer.alloc(0))]))}
module.exports={hex,C,clamp,lerp,mix,bayer,rng,hash,noise,fbm,Buf,ramp,lab,makePalette,quantize,png};
