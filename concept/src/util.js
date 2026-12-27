const {C,clamp,noise,hash,bayer,lerp}=require('./lib');
// organisk klump: moln, buskar, trädkronor
function blob(b,cx,cy,rx,ry,rp,o={}){const l=o.l||[-.5,-.8,.35],r=o.rough||.18,sc=o.sc||.35,sd=o.seed||1,n=rp.length;for(let y=Math.floor(cy-ry*1.3);y<=cy+ry*1.3;y++){if(o.floor!==undefined&&y>o.floor)break;for(let x=Math.floor(cx-rx*1.3);x<=cx+rx*1.3;x++){const u=(x-cx)/rx,v=(y-cy)/ry,N=noise(x*sc+sd*7,y*sc+sd*3,sd);const d=u*u+v*v+(N-.5)*r*4;if(d>1)continue;const nz=Math.sqrt(Math.max(0,1-clamp(u*u+v*v)));let s=(u*l[0]+v*l[1]+nz*l[2])/Math.hypot(...l)+(N-.5)*(o.tex===undefined?.8:o.tex);b.px(x,y,C(rp[clamp(Math.floor((s*.5+.5)*n),0,n-1)]))}}}
const spr=(b,rows,map,x,y,flip)=>rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.'&&map[c])b.px(x+(flip?r.length-1-i:i),y+j,map[c])}));
const D3={0:'757557',1:'262227',2:'717477',3:'717177',4:'557111',5:'747177',6:'747577',7:'711122',8:'757577',9:'757177',x:'005250'};
const digits=(b,s,x,y,c,sh)=>{for(const ch of s){const r=D3[ch];if(r)for(let j=0;j<5;j++){const v=+(ch==='x'?r[j+1]||0:({0:'75557',1:'26227',2:'71747',3:'71717',4:'55711',5:'74717',6:'74757',7:'71122',8:'75757',9:'75717'})[ch][j]);for(let i=0;i<3;i++)if(v>>(2-i)&1){if(sh)b.px(x+i+1,y+j+1,sh);b.px(x+i,y+j,c)}}x+=4}};
const HEART=['.oo.oo.','oaaoaao','oahaaao','oaaaaao','.oaaao.','..oao..','...o...'];
const FISH=['...oooo...o','.ooaaaaooao','oaeaaabaaao','oaaaabbaaao','.oobbbbooao','...oooo...o'];
module.exports={blob,spr,digits,HEART,FISH};
