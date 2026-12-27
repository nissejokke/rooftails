// node strip.js K : animerad pose-remsa 340x76 -> 1360x304
const {Buf,png,quantize}=require('./lib'),{cat}=require('./cat'),st=require('./styles'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const k=process.argv[2],o=path.join(__dirname,'../out'),N=24,pal=JSON.parse(fs.readFileSync(`${o}/palett-${k}.json`));
const BG={A:['#3a2269','#241a52'],B:['#7d8a72','#5a4a4c'],C:['#57917b','#11292e'],D:['#a5d5f0','#2f8cbe']}[k];
const all=['sit','walk','run','jump','sleep','stretch','stand'];const poses=k==='B'?['sit','walk','jump','sleep']:all;const step=k==='B'?84:48.5,x0=k==='B'?42:25;
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'strip-'));
const own=[...new Set([...pal,...BG,...['fur','white','stripe'].flatMap(q=>st[k][q]||[]),st[k].outline,st[k].eye,st[k].nose,st[k].rim].filter(Boolean))];
for(let f=0;f<N;f++){const b=new Buf(340,76);b.rect(0,0,340,76,BG[0]);b.rect(0,62,340,14,BG[1]);
  poses.forEach((p,i)=>{const t=p==='walk'?(f%12)/12:p==='run'?(f%8)/8:f/N;const c=cat(p,t,st[k]);const y=p==='jump'?(k==='B'?62:58)-Math.round(Math.sin(f/N*Math.PI*2)*(k==='B'?1:2)):62;b.blit(c,Math.round(x0+i*step)-c.ox,y-c.oy)});
  png(quantize(b,own),`${tmp}/${String(f).padStart(3,'0')}.png`)}
execFileSync('ffmpeg',['-v','error','-y','-framerate','12','-i',`${tmp}/%03d.png`,'-filter_complex','scale=iw*4:ih*4:flags=neighbor,split[a][b];[a]palettegen=reserve_transparent=0:max_colors=128[p];[b][p]paletteuse=dither=none:diff_mode=rectangle','-loop','0',`${o}/poser-${k}.gif`]);
if(process.argv[3])fs.copyFileSync(`${tmp}/005.png`,process.argv[3]);fs.rmSync(tmp,{recursive:true});
