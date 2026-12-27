// node render.js A|B|C|D [preview.png] -- utan andra argumentet renderas hela loopen till ../out
const {makePalette,quantize,png,Buf}=require('./lib'),fs=require('fs'),{execFileSync}=require('child_process'),path=require('path');
const k=process.argv[2],prev=process.argv[3],s=require('./scene'+k),N=24;
const pal=s.pal||makePalette([s.frame(0,N),s.frame(9,N)],s.colors,s.force);
if(prev){png(quantize(s.frame(4,N),pal),prev,s.W===240?6:5)}
else{const o=path.join(__dirname,'../out'),tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'cat-'));for(let f=0;f<N;f++)png(quantize(s.frame(f,N),pal),`${tmp}/${String(f).padStart(3,'0')}.png`);
  fs.copyFileSync(`${tmp}/004.png`,`${o}/scen-${k}-original.png`);png(quantize(s.frame(4,N),pal),`${o}/scen-${k}.png`,s.W===240?8:6);
  execFileSync('ffmpeg',['-v','error','-y','-framerate','10','-i',`${tmp}/%03d.png`,'-filter_complex',`scale=iw*${s.W===240?4:3}:ih*${s.W===240?4:3}:flags=neighbor,split[a][b];[a]palettegen=reserve_transparent=0:max_colors=128[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`,'-loop','0',`${o}/scen-${k}.gif`]);
  fs.writeFileSync(`${o}/palett-${k}.json`,JSON.stringify(pal.map(c=>typeof c==='string'?c:'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''))));fs.rmSync(tmp,{recursive:true})}
