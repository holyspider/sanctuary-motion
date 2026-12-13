// Catalog-wide renderer audit. Screenshot batches are optional and stay outside the application.
'use strict';
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'), path=require('node:path');
const out=process.env.SM_CATALOG_AUDIT||'/tmp/sm-catalog-audit';
const sheet=process.env.SM_CATALOG_SHEETS==='1';
const studio=process.env.SM_CATALOG_APP||path.join(__dirname,'../assets/index.html');
app.commandLine.appendSwitch('disable-dev-shm-usage');app.commandLine.appendSwitch('disable-gpu');
const timer=setTimeout(()=>{console.error('Audit timed out');app.exit(1)},300000);
app.whenReady().then(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const win=new BrowserWindow({width:1440,height:920,show:false,webPreferences:{backgroundThrottling:false}});
 await win.loadFile(studio);
 const boot=await win.webContents.executeJavaScript(`(()=>{
   const el=document.querySelector('#play');if(el.textContent.trim()==='Pause')el.click();
   return {total:Engine.looks.length,looks:Engine.looks.filter(l=>!['media','photo','cinematic'].includes(l.kind)),
    count:document.querySelectorAll('#looks .card').length,first:document.querySelector('#current').textContent};
 })()`);
 if(boot.count!==boot.total)throw Error('Gallery size mismatch: '+boot.count+' vs '+boot.looks.length);
 const batch=24, rows=[];
 for(let start=0;start<boot.looks.length;start+=batch){
  const result=await win.webContents.executeJavaScript(`(()=>{
   const w=256,h=144, count=12, thumbs=${sheet};
   const phases=[0,.25,.5,.75];
   const items=Engine.looks.filter(l=>!['media','photo','cinematic'].includes(l.kind)).slice(${start},${start+batch});
   const work=document.createElement('canvas'), strip=document.createElement('canvas');
   work.width=w;work.height=h;strip.width=1248;strip.height=Math.ceil(items.length/3)*122;
   const canvas=work.getContext('2d',{alpha:false,willReadFrequently:true}), labels=strip.getContext('2d');
   const pixels=(opts,time)=>{MotionStudio.paint(canvas,w,h,time,opts);return canvas.getImageData(0,0,w,h).data;};
   const diff=(a,b)=>{let total=0,max=0,changed=0;for(let i=0;i<a.length;i+=4){
    const x=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);total+=x;
    if(x>max)max=x;if(x>20)changed++;}return [total/(w*h*3),changed/(w*h),max];};
   function stats(rgba){
    const all=Array(256).fill(0),center=all.slice(), sig=Array(72).fill(0), histN=Array(72).fill(0);
    let mean=0,bright=0,clipped=0,chrom=0,n=0,c=0;
    for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
     const k=4*(y*w+x),[r,g,b]=[rgba[k],rgba[k+1],rgba[k+2]];
     const l=Math.round(.2126*r+.7152*g+.0722*b);all[l]++;n++;mean+=l;
     chrom+=Math.max(r,g,b)-Math.min(r,g,b);if(l>=180)bright++;if(r>=252||g>=252||b>=252)clipped++;
     if(x>w*.27&&x<w*.73&&y>h*.36&&y<h*.66){center[l]++;c++;}
     const block=Math.floor(y/h*6)*12+Math.floor(x/w*12);sig[block]+=l;histN[block]++;
    }
    const percentile=(freq,n,p)=>{let x=0;for(let i=0;i<256;i++){x+=freq[i];if(x>=n*p)return i;}return 255;};
    return {mean:mean/n,p90:percentile(all,n,.9),p99:percentile(all,n,.99),middle95:percentile(center,c,.95),bright:bright/n,clipped:clipped/n,chroma:chrom/n,signature:sig.map((k,i)=>Math.round(k/histN[i]))};
   }
   const records=items.map((o,j)=>{
    const opts={...o,seconds:10,shade:28,speed:100,movement:100,remaster:true};
    const frames=[];
    for(let i=0;i<count;i++)frames.push(pixels(opts,i/count));
    const metrics=frames.map(stats), ends=[pixels(opts,1),pixels(opts,1-1e-7),pixels(opts,1e-7)];
    const seam=ends.map(f=>diff(frames[0],f));
    const changes=frames.map((a,i)=>diff(a,frames[(i+1)%count])[0]).sort((a,b)=>a-b);
    const step={min:changes[0],max:changes.at(-1),median:(changes[5]+changes[6])/2};
    let fingerprint=2166136261;
    for(const v of frames[3])fingerprint=Math.imul(fingerprint^v,16777619);

    const movement=Math.max(...frames.map(f=>diff(frames[0],f)[0]));
    const avg=k=>metrics.reduce((n,m)=>n+m[k],0)/count;
    if(thumbs){
     const X=j%3*416,Y=Math.floor(j/3)*122;
     labels.fillStyle='#161827';labels.fillRect(X,Y,414,120);
     phases.forEach((p,i)=>{
      pixels(opts,p); labels.drawImage(work,X+4+i*103,Y+4,99,56);
     });
     labels.fillStyle='#f4f1ff';labels.font='15px sans-serif';labels.fillText(o.name,X+5,Y+81,400);
     labels.fillStyle='#a6b0c9';labels.font='11px sans-serif';
     labels.fillText(o.category+'   •   motion '+movement.toFixed(2)+'   •   center '+Math.round(avg('middle95')),X+5,Y+101,400);
    }
    return {id:o.id,name:o.name,family:o.family||o.design||o.motif||o.style||o.kind||o.id,kind:o.kind||'classic',category:o.category,movement,step,mean:avg('mean'),p90:avg('p90'),p99:avg('p99'),middle95:avg('middle95'),maxCenter:Math.max(...metrics.map(m=>m.middle95)),bright:avg('bright'),clipped:avg('clipped'),chroma:avg('chroma'),signature:metrics[3].signature,fingerprint:String(fingerprint>>>0),seam};
   });
   return {records,png:thumbs?strip.toDataURL('image/png'):null};
  })()`);
  rows.push(...result.records);
  if(result.png)fs.writeFileSync(path.join(out,'sheet-'+String(1+start/batch).padStart(2,'0')+'.png'),Buffer.from(result.png.split(',')[1],'base64'));
 }
 const summary={count:rows.length,seamExact:Math.max(...rows.map(l=>l.seam[0][0])),seamNear:Math.max(...rows.map(l=>Math.max(l.seam[1][0],l.seam[2][0]))),leastAnimated:rows.slice().sort((a,b)=>a.movement-b.movement).slice(0,12).map(({name,movement})=>[name,movement]),brightCenters:rows.filter(l=>l.maxCenter>=160).map(({name,maxCenter})=>[name,maxCenter])};
 fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify({summary,rows},null,2));
 console.log(JSON.stringify(summary));
 if(summary.seamExact!==0||summary.seamNear>.15)throw Error('A bright seam exceeded the tolerance');
 clearTimeout(timer);app.exit(0);
}).catch(error=>{clearTimeout(timer);console.error(error);app.exit(1)});
