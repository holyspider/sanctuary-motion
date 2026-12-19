'use strict';
// Real renderer, landscape phone viewing size. Sample four overlapping 2 s windows,
// with sample frames exactly on a 24 or 30 fps timeline (not evenly spaced phases).
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path');
const out=process.env.SM_PACK_AUDIT;
const fpsOnly=process.env.SM_PACK_FPS===undefined?0:Number(process.env.SM_PACK_FPS);
if(![0,24,30].includes(fpsOnly))throw Error('SM_PACK_FPS must be 24 or 30');
const studio=process.env.SM_PACK_APP||path.join(__dirname,'../assets/index.html');
if(!out)throw Error('Set SM_PACK_AUDIT to an output JSON file');
app.commandLine.appendSwitch('disable-gpu');
const timer=setTimeout(()=>app.exit(1),300000);
app.whenReady().then(async()=>{
 const win=new BrowserWindow({width:1440,height:920,show:false,webPreferences:{backgroundThrottling:false}});
 await win.loadFile(studio);
 const n=await win.webContents.executeJavaScript("Engine.looks.filter(l=>l.kind==='pack-motion').length");
 const result=[];
 for(let i=0;i<n;i+=8)result.push(...await win.webContents.executeJavaScript(`(()=>{
 const w=240,h=135,c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});
 const paint=(look,t)=>{MotionStudio.paint(ctx,w,h,t,look);return ctx.getImageData(0,0,w,h).data;};
 const diff=(a,b)=>{let sum=0,moved=0,n=0;for(let y=1;y<h;y+=2)for(let x=1;x<w;x+=2){const j=(y*w+x)*4;
 const d=Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2]);
 sum+=d;if(d>15)moved++;n++;}return [sum/(3*n),moved/n];};
 const metrics=a=>{
 const center=[],lum=[],signature=Array(8*6*3).fill(0),counts=Array(8*6).fill(0);
 let vivid=0;for(let y=1;y<h;y+=2)for(let x=1;x<w;x+=2){const j=(y*w+x)*4,r=a[j],g=a[j+1],b=a[j+2];
 const l=.2126*r+.7152*g+.0722*b;lum.push(l);if(x>w*.28&&x<w*.72&&y>h*.34&&y<h*.66)center.push(l);
 if(Math.max(r,g,b)-Math.min(r,g,b)>35)vivid++;
 const k=Math.floor(y/h*6)*8+Math.floor(x/w*8);signature[3*k]+=r;signature[3*k+1]+=g;signature[3*k+2]+=b;counts[k]++;
 };
 const p=(a,f)=>a.sort((a,b)=>a-b)[Math.min(a.length-1,Math.floor(a.length*f))];
 return {center95:p(center,.95),outer99:p(lum,.99),vivid:vivid/lum.length,signature:signature.map((v,j)=>Math.round(v/counts[Math.floor(j/3)]))};
 };
 return Engine.looks.filter(l=>l.kind==='pack-motion').slice(${i},${i+8}).map((l,j)=>{
 const fps=${fpsOnly}||((${i}+j)%2?24:30), seconds=10, total=seconds*fps, s={...l,fps,seconds,shade:28,speed:100,movement:100,remaster:true};
 const a=paint(s,0), first=metrics(a), motion=[],sampled=[];
 for(const start of [0,fps*2,Math.round(fps*4.5),fps*7]){
  const f=paint(s,start/total), end=paint(s,(start+fps*2)/total), mid=paint(s,(start+fps)/total);
  const dd=diff(f,end), d1=diff(f,mid), d2=diff(mid,end);
  motion.push({change:dd[0],area:dd[1],movement:(d1[0]+d2[0])/2});
  sampled.push(diff(mid,paint(s,(start+fps+1)/total))[0]);
 }
 const bridge=diff(paint(s,(total-1)/total),a), exact=diff(paint(s,1),a), before=diff(paint(s,(total-2)/total),paint(s,(total-1)/total)), after=diff(a,paint(s,1/total));
 return {id:l.id,name:l.name,family:l.family,fps,...first,motion,sampled,bridge,exact,before,after};
 });
 })()`));
 fs.writeFileSync(out,JSON.stringify(result,null,2));
 const maximum=(key)=>Math.max(...result.map(r=>key(r)));
 const spike=maximum(r=>r.bridge[0]-Math.max(r.before[0],r.after[0]));
 const exact=maximum(r=>r.exact[0]);
 console.log('Audited',result.length,'Pack Studio looks; exact seam MAE:',exact,'maximum extra RGB-code change at the frame-accurate seam:',spike);
 if(result.length!==243||exact!==0||!Number.isFinite(spike)||spike>.50)throw Error('Pack Studio visibility/sharp seam audit failed');
 clearTimeout(timer);app.exit(0);
}).catch(e=>{console.error(e);clearTimeout(timer);app.exit(1);});
