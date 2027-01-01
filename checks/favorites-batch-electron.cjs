'use strict';
// Renders three favorites (one photographic) into one ZIP with the real app;
// set SM_BATCH_ZIP to keep the ZIP. Checks the selection returns afterwards.
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path');
app.commandLine.appendSwitch('disable-dev-shm-usage');
app.commandLine.appendSwitch('disable-gpu');
const output=process.env.SM_BATCH_ZIP;
const timeLimit=setTimeout(()=>{console.error('Favorites batch test timed out');app.exit(1);},240000);
app.whenReady().then(async()=>{
 const win=new BrowserWindow({width:1440,height:920,show:false,webPreferences:{backgroundThrottling:false}});
 const errors=[];
 win.webContents.on('console-message',d=>{if(d.level==='error')errors.push(d.message);});
 await win.loadFile(path.join(__dirname,'../assets/index.html'));
 const result=await win.webContents.executeJavaScript(`(async()=>{
  const expect=(c,m)=>{if(!c)throw new Error(m);};
  const set=(id,v)=>{const el=$(id);if(el.type==='checkbox')el.checked=v;else el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));};
  localStorage.removeItem('sanctuary-favorites');favorites.clear();markFavorites();
  expect($('favoritesZip').hidden,'batch button hidden without favorites');
  const ids=['ocean','catalog-deep-field','cinematic-waterfall-amen'].map(id=>assets.findIndex(a=>a.id===id||a.id.endsWith(id.replace('cinematic-',''))&&a.kind==='cinematic'));
  expect(ids.every(i=>i>=0),'test looks found '+ids);
  for(const i of ids){choose(i);$('favorite').click();}
  const home=assets.findIndex(a=>a.id==='gold');choose(home);
  expect(!$('favoritesZip').hidden&&$('favoritesZip').textContent.includes('3 favorites'),'button shows the count: '+$('favoritesZip').textContent);
  $('resetMotion').click();set('quality','high');
  set('size','custom');set('width','480');set('height','320');set('fps','24');set('recommendedLength',false);set('seconds','3');
  const homeBg=$('bg').value;
  let saved=null;const original=download;download=(blob,name)=>{saved={blob,name};};
  try{
   // Cancel straight away: nothing is downloaded.
   const running=exportFavorites();stopSignal=true;await running;
   expect(!saved&&/cancelled/i.test($('status').textContent),'cancel leaves no ZIP: '+$('status').textContent);
   await exportFavorites();
  }finally{download=original;}
  expect(saved&&saved.name==='sanctuary-motion-favorites-480x320.zip','zip name '+(saved&&saved.name));
  expect(assets[selected].id==='gold'&&$('bg').value===homeBg,'selection and colors restored');
  expect(!busy,'studio is not left busy');
  return {name:saved.name,status:$('status').textContent,data:[...new Uint8Array(await saved.blob.arrayBuffer())]};
 })()`);
 const zip=Buffer.from(result.data);delete result.data;
 // Read the central directory: three MP4 entries in order.
 const names=[];for(let i=zip.lastIndexOf(Buffer.from([0x50,0x4b,1,2]));i>=0&&i<zip.length;){
  names.length=0;let p=zip.indexOf(Buffer.from([0x50,0x4b,1,2]));
  while(p>=0){const n=zip.readUInt16LE(p+28);names.push(zip.subarray(p+46,p+46+n).toString());p=zip.indexOf(Buffer.from([0x50,0x4b,1,2]),p+46+n);}
  break;
 }
 if(names.length!==3||!names.every((n,i)=>n.startsWith('0'+(i+1)+'-')&&n.endsWith('-480x320.mp4')))throw Error('ZIP entries: '+names.join(', '));
 if(output)fs.writeFileSync(output,zip);
 console.log(JSON.stringify({...result,entries:names,bytes:zip.length}));
 if(errors.length)throw Error(errors.join('\n'));
 clearTimeout(timeLimit);app.exit(0);
}).catch(e=>{console.error(e);clearTimeout(timeLimit);app.exit(1);});
