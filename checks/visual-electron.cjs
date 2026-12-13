// Linux smoke/visual QA: electron --headless --ozone-platform=headless checks/visual-electron.cjs
'use strict';
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'), path=require('node:path');
app.commandLine.appendSwitch('disable-dev-shm-usage');
app.commandLine.appendSwitch('disable-gpu');
const exportPath=process.env.SM_VISUAL_EXPORT;
const sheetPath=process.env.SM_VISUAL_SHEET;
const reportPath=process.env.SM_VISUAL_JSON;
const timeout=setTimeout(()=>{console.error('Visual QA timeout');app.exit(1)},180000);
app.whenReady().then(async()=>{
 const win=new BrowserWindow({width:1440,height:920,show:false,webPreferences:{backgroundThrottling:false}});
 await win.loadFile(path.join(__dirname,'../assets/index.html'));
 const r=await win.webContents.executeJavaScript(`(()=>{
 const [w,h]=[448,252], scene=Object.assign(document.createElement('canvas'),{width:w,height:h}),
 sheet=Object.assign(document.createElement('canvas'),{width:4*320,height:3*212}),
 ctx=scene.getContext('2d',{alpha:false,willReadFrequently:true}), tiles=sheet.getContext('2d');
 const looks=WorshipStudio.looks, results=[];
 function pixels(l,t){MotionStudio.paint(ctx,w,h,t,l);return ctx.getImageData(0,0,w,h).data;}
 function MAD(a,b){let d=0;for(let i=0;i<a.length;i+=4)d+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);return d/(w*h*3);}
 function maxLuma(a,xmin,xmax,ymin,ymax){const v=[];for(let y=Math.round(ymin*h);y<Math.round(ymax*h);y+=2)for(let x=Math.round(w*xmin);x<Math.round(w*xmax);x+=2){let i=(y*w+x)*4;v.push(.2126*a[i]+.7152*a[i+1]+.0722*a[i+2]);}return v.sort((a,b)=>a-b)[Math.floor(v.length*.97)];}
 let i=0;
 for(const l of looks){
  const o={...l,shade:24,seconds:4}, zero=pixels(o,0), exact=MAD(zero,pixels(o,1)), near=MAD(zero,pixels(o,1-1e-7)), movement=MAD(zero,pixels(o,.36));
  const controls=l.controls.map(c=>MAD(pixels({...o,lookSettings:{[c.key]:0}},.426),pixels({...o,lookSettings:{[c.key]:c.options?c.options.length-1:100}},.426)));
  const palette=MAD(pixels(o,.37),pixels({...o,second:'#f47723'},.37));
  const finish=MAD(pixels(Engine.looks[0],.37),pixels({...Engine.looks[0],finishes:[{id:l.id,mix:80}]},.37));
  const proof=pixels(o,.28);const center=maxLuma(proof,.27,.73,.37,.64), highlight=maxLuma(proof,0,1,0,1);
  const ok=exact===0&&near<.05&&movement>.05&&controls.every(x=>x>.02)&&palette>.03&&finish>.03;
  results.push({name:l.name,exact,near,movement,controls,palette,finish,center,highlight,ok});
  const left=i%4*320,top=Math.floor(i/4)*212;i++;
  tiles.drawImage(scene,left,top,320,180);tiles.fillStyle='#171721';tiles.fillRect(left,top+180,320,32);
  tiles.font='16px sans-serif';tiles.fillStyle='#e4e3f4';tiles.fillText(l.name,left+12,top+202);
 }
 const menu=document.querySelector('#lookKinds');
 menu.value=WorshipStudio.category;menu.dispatchEvent(new Event('change',{bubbles:true}));
 const cards=document.querySelectorAll('#looks .card:not([hidden])');
 if(cards.length!==12)throw Error('Worship category missing cards: '+cards.length);
 cards[0].click();
 const selectors={visible:cards.length,current:document.querySelector('#current').textContent,detail:document.querySelector('#lookDetail').textContent,controls:document.querySelector('#lookSettingsTitle').textContent};
 return {results,selectors,total:Engine.looks.length,extraCount:CinematicStudio.looks.length+PackStudio.looks.length,sheet:sheet.toDataURL('image/png')};
 })()`);
 if(sheetPath)fs.writeFileSync(sheetPath,Buffer.from(r.sheet.split(',')[1],'base64'));
 delete r.sheet;if(reportPath)fs.writeFileSync(reportPath,JSON.stringify(r,null,2));
 console.log(JSON.stringify(r));
 if(r.total!==198+r.extraCount||r.results.some(l=>!l.ok))throw Error('Visual checks failed');
 if(exportPath){
 const v=await win.webContents.executeJavaScript(`(async()=>{
  const set=(id,v)=>{const x=document.getElementById(id);x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));};
  const choice=document.getElementById('size');if(![...choice.options].some(x=>x.value==='3840,2160'))throw Error('4K output choice missing');
  set('size','3840,2160');set('fps','24');set('seconds','3');
  const params=snapshot(), dims=getSize(), canvas=makeCanvas(dims);
  if(dims[0]!==3840||dims[1]!==2160)throw Error('4K output resolution not applied');
  let out;try{out=await encodeMP4(canvas,params);}catch(e){console.error('MP4 fallback',e);out=await record(canvas,params);}
  const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(out.blob);});
  return {data,ext:out.ext,dims,fps:params.fps,duration:params.seconds};
 })()`);
 fs.writeFileSync(exportPath+'.'+v.ext,Buffer.from(v.data,'base64'));delete v.data;console.log('4K export',JSON.stringify(v));
 }
 if(process.env.SM_VISUAL_SWEEP){
  for(const html of ['browser-loop-qa.html','texture-pixels.html']){
   await win.loadFile(path.join(__dirname,html));
   const outcome=JSON.parse(await win.webContents.executeJavaScript("document.getElementById('result').textContent"));
   if((outcome.failures||outcome.failed).length)throw Error(html+" failures: "+JSON.stringify(outcome.failures||outcome.failed));
   delete outcome.results;console.log(html,JSON.stringify(outcome));
  }
 }
 clearTimeout(timeout);app.exit(0);
}).catch(error=>{clearTimeout(timeout);console.error(error);app.exit(1)});
