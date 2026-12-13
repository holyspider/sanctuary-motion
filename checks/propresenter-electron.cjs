'use strict';
// Desktop end-to-end smoke. Uses a temporary user profile and a stub for the
// folder picker only; rendering, sandbox, IPC and native downloads are real.
const {app,dialog}=require('electron');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sanctuary-pro-test-'));
const media=path.join(tmp,'ProPresenter Media');fs.mkdirSync(media);
app.setPath('appData',tmp);
app.requestSingleInstanceLock=()=>true;
let picks=0;
dialog.showOpenDialog=async()=>{picks++;return {canceled:false,filePaths:[media]};};
function checkClose(error){
 clearTimeout(timeout);
 if(error)console.error(error);
 app.exit(error?1:0);
}
const timeout=setTimeout(()=>checkClose(Error('ProPresenter desktop smoke timed out')),45_000);
app.once('browser-window-created',(_event,win)=>{
 win.webContents.once('did-finish-load',async()=>{
  try{
   const result=await win.webContents.executeJavaScript(`(async()=>{
    const pause=ms=>new Promise(r=>setTimeout(r,ms));
    const set=(id,value)=>{const el=document.getElementById(id);if(el.type==='checkbox')el.checked=value;else el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));};
    const click=async kind=>{
     const box=document.querySelector('#proPresenterExport');
     const choice=box.querySelector('select'),button=[...box.querySelectorAll('button')].find(x=>x.textContent==='Add to ProPresenter');
     choice.value=kind;
     if(button.disabled)throw Error('ProPresenter export disabled unexpectedly');
     button.click();
     for(let i=0;i<400;i++){if(!button.disabled){const text=document.querySelector('#status').textContent;if(/^Saved .* to the ProPresenter folder/.test(text))return text;throw Error(text);}await pause(50);}
     throw Error('ProPresenter export took too long for '+kind);
    };
    $('jumpExport').click();
    set('size','custom');set('width','320');set('height','320');set('fps','24');set('seconds','3');
    const still=await click('still');
    const duplicate=await click('still');
    set('lowerThirdOn',true);set('lowerThirdName','Name for test');
    const lower=await click('lowerThird');
    set('lowerThirdOn',false);
    const video=await click('video');
    return {still,duplicate,lower,video,isolated:typeof require==='undefined'&&typeof process==='undefined'};
   })()`);
   assert.equal(picks,1,'only the first export must choose a folder');
   assert.equal(result.isolated,true);
   const files=fs.readdirSync(media).sort();
   assert.equal(files.length,4);
   assert.ok(files.some(n=>n.endsWith('-2.png')));
   assert.ok(files.some(n=>n.includes('lower-third-transparent')));
   const video=files.find(n=>n.endsWith('.mp4'));
   assert.ok(video);
   assert.equal(fs.readFileSync(path.join(media,video)).toString('ascii',4,8),'ftyp');
   console.log('ProPresenter desktop smoke:',JSON.stringify({picks,files}));
   checkClose();
  }catch(error){checkClose(error);}
 });
});
require('../main.cjs');
