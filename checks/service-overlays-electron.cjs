'use strict';
// Native renderer smoke test; set SM_COUNTDOWN_VIDEO to write a complete 5-minute MP4.
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
app.commandLine.appendSwitch('disable-dev-shm-usage');
app.commandLine.appendSwitch('disable-gpu');
const output=process.env.SM_COUNTDOWN_VIDEO;
const timeLimit=setTimeout(()=>{console.error('Service graphics test timed out');app.exit(1);},240000);
app.whenReady().then(async()=>{
 const win=new BrowserWindow({width:1440,height:920,show:false,webPreferences:{backgroundThrottling:false}});
 const errors=[];
 win.webContents.on('console-message',d=>{if(d.level==='error')errors.push(d.message);});
 await win.loadFile(path.join(__dirname,'../assets/index.html'));
 const result=await win.webContents.executeJavaScript(`(async()=>{
  const evidence={};
  const expect=(condition,message)=>{if(!condition)throw new Error(message);};
  const set=(id,value)=>{
   const el=document.getElementById(id);
   if(el.type==='checkbox')el.checked=value;else el.value=value;
   el.dispatchEvent(new Event('input',{bubbles:true}));
  };
  expect(typeof ServiceOverlays==='object','Service overlays did not load');
  const nativeRecorder=globalThis.VideoEncoder;
  evidence.webCodecs=!!nativeRecorder;
  evidence.initialCount=$('countdownOn').checked;
  set('countdownOn',true);
  expect($('elapsed').textContent==='05:00','countdown starts at 05:00');
  expect($('play').textContent==='Play','countdown waits for Play');
  set('seek','500');expect($('elapsed').textContent==='02:30','scrub uses 5-minute timer');
  set('seek','1000');expect($('elapsed').textContent==='00:00','end shows 00:00');
  $('countdownReset').click();expect($('elapsed').textContent==='05:00','reset returns to 05:00');
  set('size','3840,2160');set('fps','60');
  expect($('countdownExportNote').textContent.includes('1920 × 1080 · 30 fps'),'large countdown exports are capped');
  set('lowerThirdOn',true);
  expect($('lowerThirdPNG').hidden,'no empty overlay export');
  set('lowerThirdName','Alex Morgan');set('lowerThirdTitle','Worship leader');
  expect(!$('lowerThirdPNG').hidden,'transparent overlay export available');
  const lowerResults=[];
  for(const side of ['left','center','right']){
   set('lowerThirdSide',side);
   const layer=makeCanvas([640,360]),c=layer.getContext('2d',{alpha:true,willReadFrequently:true});
   ServiceOverlays.lowerThird(c,640,360,snapshot());
   const p=(x,y)=>c.getImageData(x,y,1,1).data[3];
   const x=side==='left'?52:side==='center'?320:590;
   expect(p(4,4)===0,'canvas must retain transparency');
   expect(p(x,298)>30,'expected lower third on '+side);
   lowerResults.push({side,outside:p(4,4),inside:p(x,298)});
  }
  evidence.lowerThirds=lowerResults;
  // Capture what the default Download button would save, then decode the actual PNG.
  set('size','1280,720');
  const originalDownload=download;
  try{
   const {blob,name}=await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(new Error('Transparent PNG did not download')),5000);
    download=(blob,name)=>{clearTimeout(timeout);resolve({blob,name});};
    $('lowerThirdPNG').click();
   });
   expect(blob.type==='image/png'&&name.endsWith('transparent-1280x720.png'),'wrong lower-third export');
   const png=await createImageBitmap(blob),out=makeCanvas([1280,720]),outCtx=out.getContext('2d',{alpha:true});
   outCtx.drawImage(png,0,0);png.close();
   expect(outCtx.getImageData(4,4,1,1).data[3]===0,'downloaded PNG lost transparency');
   expect(outCtx.getImageData(1190,615,1,1).data[3]>30,'downloaded PNG lost the lower third');
   evidence.transparentDownload=blob.size;
  }finally{download=originalDownload;}

  set('countdownStyle','card');set('countdownOn',false);
  expect(!$('countdownExportNote').textContent.includes('3840 × 2160')&&$('countdownExportNote').hidden,'non-countdown no cap note');
  set('lowerThirdOn',false);set('seconds','3');set('fps','24');set('size','custom');set('width','320');set('height','320');
  set('countdownOn',true);set('speed','0');set('quality','standard');
  if(!${JSON.stringify(!!output)})return evidence;
  const size=getSize(),s=snapshot(),canvas=makeCanvas(size);
  // Render the real app's complete 5-minute export using the packaged MP4 encoder.
  stopSignal=true;
  let aborted=false;
  try{await encodeMP4(canvas,s);}catch(e){aborted=e.name==='AbortError';}
  expect(aborted,'long video export did not respect cancellation');
  stopSignal=false;
  const result=await encodeMP4(canvas,s);
  expect(result.ext==='mp4'&&result.blob.size>1000,'video output was not a valid MP4 Blob');
  return {...evidence,bytes:result.blob.size,data:[...new Uint8Array(await result.blob.arrayBuffer())]};
 })()`);
 if(output)fs.writeFileSync(output,Buffer.from(result.data));
 delete result.data;
 console.log(JSON.stringify(result));
 if(errors.length)throw Error(errors.join('\n'));
 clearTimeout(timeLimit);app.exit(0);
}).catch(e=>{console.error(e);clearTimeout(timeLimit);app.exit(1);});
