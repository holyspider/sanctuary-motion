'use strict';
const {app,BrowserWindow,protocol}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const adapter=require('../protocol.cjs');
const assetRoot=path.join(__dirname,'../assets');
const output=process.env.SM_CINEMATIC_VIDEO, sheetOut=process.env.SM_CINEMATIC_SHEET;
app.commandLine.appendSwitch('disable-dev-shm-usage');app.commandLine.appendSwitch('disable-gpu');
protocol.registerSchemesAsPrivileged([{scheme:'sunday-motion',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
const timer=setTimeout(()=>{console.error('Cinematic test timed out');app.exit(1)},240000);
app.whenReady().then(async()=>{
 const nativeFiles=Object.fromEntries(Object.keys(adapter.files).map(f=>[f,fs.readFileSync(path.join(assetRoot,f))]));
 protocol.handle('sunday-motion',request=>adapter.respond(request,nativeFiles));
 const win=new BrowserWindow({width:1440,height:900,show:false,webPreferences:{backgroundThrottling:false}});
 await win.loadFile(path.join(assetRoot,'index.html'));
 const browser=await win.webContents.executeJavaScript(`(async()=>{
  const l=CinematicStudio.looks[0];await CinematicStudio.load(l);
  const can=makeCanvas([640,360]);Engine.draw(can.getContext('2d'),640,360,0,l);
  const still=await pngBlob(can);
  if(still.size<10000)throw new Error('File-mode photo export is empty or tainted.');
  return {photoWidth:CinematicStudio.loaded(l).naturalWidth, pngBytes:still.size};
 })()`);
 await win.loadURL('sunday-motion://studio/');
 const result=await win.webContents.executeJavaScript(`(async()=>{
  const expect=(ok,msg)=>{if(!ok)throw new Error(msg);};
  let notes=[];
  const gallery=document.querySelector('#lookKinds');gallery.value=CinematicStudio.category;
  gallery.dispatchEvent(new Event('change',{bubbles:true}));
  const cards=[...document.querySelectorAll('#looks .card:not([hidden])')];
  const looks=CinematicStudio.looks;
  expect(cards.length===looks.length,'all native photo cards');
  const [w,h]=[448,252],canvas=makeCanvas([w,h]),c=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const cols=4,sheet=makeCanvas([cols*w,Math.ceil(looks.length/cols)*h]),sc=sheet.getContext('2d');
  const large=makeCanvas([1920,1080]),largeCtx=large.getContext('2d',{alpha:false});
  const frame=(look,t)=>{
   MotionStudio.paint(c,w,h,t,look);return c.getImageData(0,0,w,h).data;
  };
  function mad(a,b){let m=0;for(let i=0;i<a.length;i+=4)for(let q=0;q<3;q++)m+=Math.abs(a[i+q]-b[i+q]);return m/(a.length*.75);}
  function luma(a,xmin=0,xmax=1,ymin=0,ymax=1){
   const r=[];
   for(let y=Math.ceil(ymin*h);y<ymax*h;y+=3)for(let x=Math.ceil(xmin*w);x<xmax*w;x+=3){
    const i=(y*w+x)*4;r.push(.2126*a[i]+.7152*a[i+1]+.0722*a[i+2]);
   }
   r.sort((a,b)=>a-b);return r;
  }
  for(let i=0;i<looks.length;i++){
   const look=looks[i];await CinematicStudio.load(look);
   const plate=CinematicStudio.loaded(look),zero=frame(look,0),end=frame(look,1),near=frame(look,1-1e-7),q=frame(look,.37);
   expect(plate.naturalWidth>=1920&&Math.abs(plate.naturalWidth/plate.naturalHeight-16/9)<.004,look.name+' should be a large 16:9 image');
   const s=mad(zero,end), n=mad(zero,near), movement=mad(zero,q);
   expect(s===0,look.name+' exact seam');expect(n<.1,look.name+' near seam');expect(movement>.1,look.name+' phase motion');
   const deltas=look.controls.map(ctrl=>mad(
    frame({...look,lookSettings:{[ctrl.key]:0}},.28),
    frame({...look,lookSettings:{[ctrl.key]:ctrl.options?ctrl.options.length-1:100}},.28)
   ));
   expect(deltas.every(x=>x>.001),look.name+' live controls: '+JSON.stringify(deltas));
   const all=luma(q), center=luma(q,.28,.72,.38,.62), percentile=(a,q)=>a[Math.floor(a.length*q)];
   expect(percentile(all,.9)-percentile(all,.1)>6,look.name+' photo should not be rendered solid');
   expect(percentile(center,.94)<210,look.name+' has too much bright white through lyric area');
   const locked={...look,lookSettings:{v0:0}};
   const before=frame(locked,0),after=frame(locked,.37);
   const localMotion=mad(before,after);
   // Nonzero trace differences are not sufficient at phone scale. Reserve the
   // separate waterfall baseline for the independently tuned waterfall renderer.
   const localFloor=look.scene==='falls'?.002:.06;
   expect(localMotion>localFloor,look.name+' discernible motion with camera locked: '+localMotion);
   let unchanged=0,globalBrightnessSwing=0;
   for(let j=0;j<before.length;j+=4){
    const dr=after[j]-before[j],dg=after[j+1]-before[j+1],db=after[j+2]-before[j+2];
    if(Math.abs(dr)+Math.abs(dg)+Math.abs(db)<=2)unchanged++;
    globalBrightnessSwing+=.2126*dr+.7152*dg+.0722*db;
   }
   expect(Math.abs(globalBrightnessSwing/(before.length/4))<2.8,look.name+' must not flash or globally fade');
   expect(unchanged*4/before.length>.56,look.name+' local details must not change the entire screen');
   MotionStudio.paint(largeCtx,1920,1080,.22,look);
   const png=await pngBlob(large),bitmap=await createImageBitmap(png);
   expect(bitmap.width===1920&&bitmap.height===1080&&png.size>100000,look.name+' 1080p PNG');
   bitmap.close();
   notes.push({look:look.name, source:[plate.naturalWidth,plate.naturalHeight], exact:s,near:n,movement,localMotion,controls:deltas,lyricP94:percentile(center,.94),pngBytes:png.size});
   frame(look,.22);sc.drawImage(canvas,(i%cols)*w,Math.floor(i/cols)*h);
  }
  const waterfallCard=cards.find(card=>card.textContent.includes('Waterfall Amen'));
  expect(!!waterfallCard,'Waterfall Amen gallery card');waterfallCard.click();
  expect(document.querySelector('#current').textContent==='Waterfall Amen','gallery selection');
  const verify=async kind=>{
   const result=await new Promise((res,rej)=>{
    const timeout=setTimeout(()=>rej(Error('Export did not complete: '+kind+' '+$('status').textContent)),60000);
    download=(blob,name)=>{clearTimeout(timeout);res({blob,name});};
    document.getElementById(kind).click();
   });
   return result;
  };
  const set=(id,v)=>{const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));};
  set('size','1920,1080');set('seconds','3');set('fps','24');set('quality','standard');
  const original=download;
  try{
   const still=await verify('still');
   await new Promise(resolve=>setTimeout(resolve,40));
   expect(still.blob.type==='image/png'&&still.blob.size>10000,'Native cinematic PNG');
   const video=await verify('video');
   expect(video.blob.type.includes('mp4')&&video.blob.size>10000,'Native cinematic MP4');
   const vr=new FileReader();
   const base64=await new Promise((r,j)=>{vr.onerror=j;vr.onload=()=>r(vr.result.split(',')[1]);vr.readAsDataURL(video.blob);});
   return {notes,mp4Bytes:video.blob.size,pngBytes:still.blob.size,name:video.name,video:base64,sheet:sheet.toDataURL('image/png').split(',')[1]};
  }finally{download=original;}
 })()`);
 if(output)fs.writeFileSync(output,Buffer.from(result.video,'base64'));
 if(sheetOut)fs.writeFileSync(sheetOut,Buffer.from(result.sheet,'base64'));
 delete result.video;delete result.sheet;
 console.log(JSON.stringify({browser,...result}));
 clearTimeout(timer);app.exit(0);
}).catch(error=>{clearTimeout(timer);console.error(error);app.exit(1)});
