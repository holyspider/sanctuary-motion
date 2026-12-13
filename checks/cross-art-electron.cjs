'use strict';
// Render all five real studio selectors at phone size and gallery size.
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const out=process.env.SM_CROSS_OUT||'/tmp/sm-cross-art.png';
const input=process.env.SM_CROSS_APP||path.join(__dirname,'../assets/index.html');
const old=process.env.SM_CROSS_BASELINE==='1';
app.whenReady().then(async()=>{
 const win=new BrowserWindow({width:1280,height:800,show:false,webPreferences:{backgroundThrottling:false}});
 await win.loadFile(input);
 const report=await win.webContents.executeJavaScript(`(()=>{
 const names=['catalog-glass-cross','catalog-cross-of-rays','catalog-silhouette-cross','cross-of-light','worship-vespers'];
 const listed=Engine.looks.filter(l=>/\\bcross\\b/i.test(l.name)).map(l=>l.id);
 const W=640,H=360, w=166,h=93;
 const full=Object.assign(document.createElement('canvas'),{width:W,height:H}), ctx=full.getContext('2d',{alpha:false,willReadFrequently:true});
 const thumb=Object.assign(document.createElement('canvas'),{width:320,height:180}), mini=thumb.getContext('2d',{alpha:false});
 const out=Object.assign(document.createElement('canvas'),{width:1112,height:910}), panel=out.getContext('2d');
 document.querySelector('#play').textContent.trim()==='Pause'&&document.querySelector('#play').click();
 if(names.length!==listed.length||!names.every(name=>listed.includes(name)))throw Error('Cross roster changed: '+listed);
 function paint(c,canvas,o,phase){MotionStudio.paint(c,canvas.width,canvas.height,phase,o);return c.getImageData(0,0,canvas.width,canvas.height).data;}
 function diff(a,b){
   let sum=0,n=0;for(let i=0;i<a.length;i+=4){const d=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3;sum+=d;if(d>5)n++;}
   return [sum/(a.length/4),n/(a.length/4)];
 }
 function channel(a,x,y){const p=(Math.round(y)*W+Math.round(x))*4;return .213*a[p]+.715*a[p+1]+.072*a[p+2];}
 const results=names.map((id,j)=>{
  const i=Engine.looks.findIndex(l=>l.id===id);cards[i].click();
  const o=snapshot(), seconds=o.loopSeconds??[8,7,12,8,11][j];o.seconds=seconds;
  if(o.id!==id)throw Error('Failed to select '+id);
  const before=paint(ctx,full,o,0), match=diff(before,paint(ctx,full,o,1)), near=diff(before,paint(ctx,full,o,1-1e-7));
  const visible=diff(before,paint(ctx,full,o,Math.min(.5,2/seconds)));
  const lead=diff(before,paint(ctx,full,o,1/(30*seconds))), join=diff(before,paint(ctx,full,o,1-1/(30*seconds)));
  const motionOff={...o,movement:0}, still=diff(paint(ctx,full,motionOff,0),paint(ctx,full,motionOff,.7));
  const tuned={...o,lookSettings:{auto:true,amount:62,rate:3}}, eased={...tuned,ease:'soft'}, tunedSeam=diff(paint(ctx,full,eased,0),paint(ctx,full,eased,1-1e-7));
  let layer={...Engine.looks[0],remaster:true,finishes:[{id,mix:80,blend:'screen'}]};
  const layerChange=diff(paint(ctx,full,{...layer,finishes:[]},.2),paint(ctx,full,layer,.2));
  let deltas={};
  for(const c of CatalogStudio.controlsFor(o)){
   const a={...o,lookSettings:{[c.key]:0}}, b={...o,lookSettings:{[c.key]:c.options?c.options.length-1:100}};
   deltas[c.label]=diff(paint(ctx,full,a,.26),paint(ctx,full,b,.26))[0];
  }
  const reference=paint(ctx,full,o,.25), recolored=diff(reference,paint(ctx,full,{...o,accent:'#ff4477',second:o.second?'#4cc6fa':undefined,customSecond:true},.25));
  const coords=[
   {x:.50,y:.515,H:.612,W:.37,T:.087},
   {x:.50,y:.529,H:.552,W:.35,T:.077},
   {x:.50,y:.521,H:.54,W:.35,T:.081},
   {x:.53,y:.49,H:.494,W:.281,T:.064},
   {x:.8496,y:.4801,H:.519,W:.285,T:.053}
  ][j];
  const mid=coords.y*H-.16*coords.H*H, left=coords.x*W-coords.W*H*.31, right=coords.x*W+coords.W*H*.31, center=coords.x*W;
  const arm=([left,center,right]).map(x=>channel(reference,x,mid)), gap=([left,right]).map(x=>channel(reference,x,mid+coords.T*H*.91));
  const stem=[channel(reference,center,mid-coords.H*H*.18),channel(reference,center,mid+coords.H*H*.41)];
  const y=j*182;
  panel.fillStyle='#161623';panel.fillRect(0,y,1112,182);
  MotionStudio.paint(mini,320,180,.22,o);
  panel.drawImage(thumb,0,y,w,h);
  for(const [n,p] of [0,.19,.36,.57,.79].entries()){
   MotionStudio.paint(ctx,W,H,p,o);
   panel.drawImage(full,w+7+n*187,y,184,104);
  }
  panel.fillStyle='#f1eafa';panel.font='bold 20px sans-serif';panel.fillText(o.name+'   ·   '+seconds+' s   ·   gallery and five phases',7,y+131);
  panel.fillStyle='#b7c0d9';panel.font='13px sans-serif';panel.fillText('Opening motion area '+Math.round(visible[1]*100)+'% · center of arm '+Math.round(arm[1])+' luma · endpoint '+match[0].toFixed(4),7,y+156);
  return {id,name:o.name,seconds,match,near,visible,lead,join,still,tunedSeam,layerChange,deltas,recolored,structure:{arm,gap,stem}};
 });
 return {results,preview:out.toDataURL('image/png')};
 })()`);
 fs.mkdirSync(path.dirname(out),{recursive:true}); fs.writeFileSync(out,Buffer.from(report.preview.split(',')[1],'base64'));
 delete report.preview;fs.writeFileSync(out+'.json',JSON.stringify(report,null,2)); console.log(JSON.stringify(report,null,2));
 for(const r of report.results){
  if(r.match[0]!==0||r.near[0]>.06||r.still[0]!==0||r.tunedSeam[0]>.06||r.layerChange[0]<.1||r.recolored[0]<.9||Object.values(r.deltas).some(x=>x<.01))throw Error('Cross render/control/seam regression: '+r.name);
  if(!old){
   const {arm,gap,stem}=r.structure;
   const sign=r.id==='catalog-silhouette-cross'?-1:1;
   if(arm.some(a=>sign*(a-(gap[0]+gap[1])/2)<10)||stem.some(a=>sign*(a-(gap[0]+gap[1])/2)<10))throw Error('Cross silhouette lacks contrast: '+r.name);
  }
 }
 const exports=(process.env.SM_CROSS_EXPORTS||'').split(',').filter(Boolean);
 for(const id of exports){
  const video=await win.webContents.executeJavaScript(`(async()=>{
   const i=Engine.looks.findIndex(l=>l.id===${JSON.stringify(id)});if(i<0)throw Error('Missing export look');
   cards[i].click();const s=snapshot();s.seconds=s.loopSeconds??s.seconds;s.fps=30;
   const [w,h]=[1920,1080],art=makeCanvas([w,h]);const result=await encodeMP4(art,s);
   return {length:result.blob.size,data:await new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(result.blob);
   })};
  })()`,true);
  fs.writeFileSync(path.join(path.dirname(out),id+'.mp4'),Buffer.from(video.data,'base64'));
  console.log('Exported '+id+': '+video.length+' bytes');
 }
 app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});
