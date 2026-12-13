'use strict';
// Use the studio selector and the same WebCodecs H.264 export as the Download button.
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const out=process.env.SM_VIDEO_OUT||'/tmp/sm-classic-video';
const target=process.env.SM_PHONE_APP||path.join(__dirname,'../assets/index.html');
const choices=(process.env.SM_VIDEO_IDS||'weather-pond,weather-fog,gold-standard,worship-quiet-psalm').split(',');
app.whenReady().then(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const win=new BrowserWindow({width:1280,height:800,show:false,webPreferences:{backgroundThrottling:false}});
 await win.loadFile(target);
 await win.webContents.executeJavaScript("if(document.querySelector('#play').textContent.trim()==='Pause')document.querySelector('#play').click()");
 for(const id of choices){
  const result=await win.webContents.executeJavaScript(`(async()=>{
   const key=${JSON.stringify(id)},j=Engine.looks.findIndex(l=>l.id===key);
   const c=cards[j];if(!c)throw Error('Unknown test look: '+key);
   c.click();
   const s=snapshot();if(s.id!==key||s.fps!==30||s.seconds!==10)throw Error('Expected default 30fps 10s export');
   const [w,h]=[1920,1080],canvas=makeCanvas([w,h]);
   const {blob}=await encodeMP4(canvas,s);
   const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(blob);});
   return {file:fileName(s,[w,h],'mp4'),data,shade:s.shade};
  })()`,true);
  console.log(result.file,'shade',result.shade);
  fs.writeFileSync(path.join(out,id+'.mp4'),Buffer.from(result.data,'base64'));
 }
 app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});
