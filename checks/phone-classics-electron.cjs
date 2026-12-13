'use strict';
// Inspect temporal coherence at actual 24fps and a phone-class 640×360 display.
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const out=process.env.SM_PHONE_OUT||'/tmp/sm-phone-classics';
const target=process.env.SM_PHONE_APP||path.join(__dirname,'../assets/index.html');
app.whenReady().then(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const win=new BrowserWindow({width:1280,height:800,show:false,webPreferences:{backgroundThrottling:false}});
 await win.loadFile(target);
 const all=await win.webContents.executeJavaScript(`(()=>{
 if(document.querySelector('#play').textContent.trim()==='Pause')document.querySelector('#play').click();
 return Engine.looks.filter(l=>!['media','photo','cinematic','pack-motion'].includes(l.kind)).map(({id,kind})=>({id,kind}));
 })()`);
 const ids=(process.env.SM_PHONE_IDS||'').split(',').filter(Boolean), groups=(process.env.SM_PHONE_GROUPS||'').split(',').filter(Boolean);
 const roster=all.filter(l=>!ids.length&&!groups.length||ids.includes(l.id)||groups.includes(l.kind)).map(l=>l.id);
 if(!roster.length)throw Error('No matching looks');
 const rows=[];
 for(let i=0;i<roster.length;i+=5){
  const part=await win.webContents.executeJavaScript(`(()=>{
   const W=640,H=360,S=96,T=54,n=240;
   const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
   const small=document.createElement('canvas');small.width=S;small.height=T;
   const ctx=canvas.getContext('2d',{alpha:false}), read=small.getContext('2d',{alpha:false,willReadFrequently:true});
   const sheet=document.createElement('canvas');sheet.width=894;sheet.height=110*${Math.min(5,roster.length-i)};
   const panel=sheet.getContext('2d');
   const results=${JSON.stringify(roster.slice(i,i+5))}.map((id,j)=>{
    const look=Engine.looks.find(l=>l.id===id);
    const opts={...look,seconds:10,shade:28,speed:100,movement:100,remaster:true,lookSettings:Object.fromEntries((look.controls||[]).map(x=>[x.key,x.value]))};
    const pix=phase=>{MotionStudio.paint(ctx,W,H,phase,opts);read.drawImage(canvas,0,0,S,T);return read.getImageData(0,0,S,T).data;};
    const diff=(a,b)=>{
     let sum=0,visible=0,center=0;
     for(let i=0;i<a.length;i+=4){
      const d=(Math.abs(a[i]-b[i])+.85*Math.abs(a[i+1]-b[i+1])+.60*Math.abs(a[i+2]-b[i+2]))/2.45;
      sum+=d;if(d>8)visible++;const x=(i/4)%S,y=i/4/S|0;if(x>S*.28&&x<S*.72&&y>T*.35&&y<T*.65)center+=d;
     }
     return [sum/(S*T),visible/(S*T),center/(S*T*.44*.30)];
    };
    const frames=[],steps=[],twos=[],opens=[],ends=[];
    let cy=0;
    for(let f=0;f<n;f++){
     const p=pix(f/n);frames.push(p);
     if([0,12,24,48,72,120].includes(f)){
      panel.drawImage(canvas,1+[0,12,24,48,72,120].indexOf(f)*149,j*110,147,83);
     }
    }
    for(let f=0;f<n;f++){
     steps.push(diff(frames[f],frames[(f+1)%n]));
     if(f%12===0)twos.push(diff(frames[f],frames[(f+48)%n]));
     if(f<25&&f%8===0)opens.push(diff(frames[f],frames[f+48]));
    }
    const median=(arr,key)=>arr.map(a=>a[key]).sort((a,b)=>a-b)[Math.floor(arr.length*.5)];
    const peak=(arr,key)=>Math.max(...arr.map(a=>a[key]));
    const motion2=median(twos,0),opening=median(opens,0),active=median(twos,1),center=median(twos,2),step=median(steps,0),worst=peak(steps,0),stepSeam=steps[n-1][0],exact=diff(frames[0],pix(1))[0];
    panel.fillStyle='#171927';panel.fillRect(0,j*110+83,894,27);panel.fillStyle='#f4f3ff';panel.font='13px sans-serif';panel.fillText(look.name+'  •  '+look.category+'  •  first 2s '+opening.toFixed(2)+'  •  visible '+Math.round(active*100)+'%  •  center '+center.toFixed(1),6,j*110+102);
    return {id,name:look.name,category:look.category,kind:look.kind||look.style||'classic',family:look.family||look.design||look.style||'',opening,motion2,active,center,step,worst,stepSeam,exact};
   });
   return {results,png:sheet.toDataURL('image/png')};
  })()`,true);
  rows.push(...part.results);
  fs.writeFileSync(path.join(out,'sheet-'+(i/5+1)+'.png'),Buffer.from(part.png.split(',')[1],'base64'));
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));
  console.log(rows.length+'/'+roster.length);
 }
 if(rows.some(l=>l.exact))throw new Error('Exact seam mismatch');
 app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});
