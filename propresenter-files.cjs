'use strict';
const fs = require('node:fs');
const fsp = fs.promises;
const {randomUUID} = require('node:crypto');
const path = require('node:path');
const maxSize = 4 * 1024 ** 3 - 1;
const pngMagic = Buffer.from('89504e470d0a1a0a', 'hex');
const ticketName = /^sanctuary-motion-propresenter-[a-f\d-]{36}\.(?:mp4|png)$/i;

function exportFilename(name) {
 return typeof name === 'string' && /^(?:sunday|sanctuary)-motion-[a-z\d-]{1,120}\.(?:png|mp4)$/i.test(name) ? name : null;
}
function trustedFrame(event, contents) {
 if (!contents || contents.isDestroyed() || event.sender !== contents) return false;
 const frame=event.senderFrame;
 if (!frame || frame.parent !== null) return false;
 return frame.url === 'sunday-motion://studio/';
}
function studioBlob(url) {
 return typeof url === 'string' && /^blob:(?:sunday-motion:\/\/studio|null)\/[a-f\d-]{36}$/i.test(url);
}
async function identifyFolder(dir) {
 if (typeof dir !== 'string' || !path.isAbsolute(dir)) throw new Error('Choose a ProPresenter media folder first.');
 const folder = await fsp.realpath(dir);
 const parts = folder.toLowerCase().split(/[\\/]/);
 const product = parts.findIndex((p,i)=>p==='propresenter' && parts[i-1]==='renewedvision');
 if (product >= 0 && parts[product+1] === 'workspaces') {
  throw new Error('Choose a separate media folder, not a ProPresenter-managed workspace.');
 }
 const st=await fsp.stat(folder,{bigint:true});
 if (!st.isDirectory()) throw new Error('The selected ProPresenter media folder is not available.');
 return {folder, device:String(st.dev), inode:String(st.ino)};
}
async function verifyFolder(expected) {
 const actual = await identifyFolder(expected?.folder);
 if (actual.folder !== expected.folder || actual.device !== expected.device || actual.inode !== expected.inode) {
  throw new Error('The ProPresenter media folder changed. Choose it again.');
 }
 return actual.folder;
}
async function bytesAt(handle,count,offset) {
 const b = Buffer.alloc(count);
 if ((await handle.read(b,0,count,offset)).bytesRead !== count) throw new Error('The media export is incomplete.');
 return b;
}
// Validate the container, not merely the extension or renderer MIME type.
async function verifyMedia(file, ext) {
 const st=await fsp.lstat(file);
 if (!st.isFile() || st.size<32 || st.size>maxSize) throw new Error('The exported file is empty, invalid, or too large.');
 const handle=await fsp.open(file,'r');
 try {
  if (ext === '.png') {
   const header=await bytesAt(handle,33,0), end=await bytesAt(handle,12,st.size-12);
   if (!header.subarray(0,8).equals(pngMagic) || header.readUInt32BE(8)!==13 || header.toString('ascii',12,16)!=='IHDR' ||
       !header.readUInt32BE(16) || !header.readUInt32BE(20) || !end.equals(Buffer.from('0000000049454e44ae426082','hex'))) {
    throw new Error('The export is not a complete PNG.');
   }
   return;
  }
  if (ext !== '.mp4') throw new Error('ProPresenter exports must be MP4 or PNG.');
  let at=0, ftyp=false, mdat=false, moov=false;
  for (let boxes=0;at<st.size;boxes++) {
   if (boxes>=100000 || st.size-at<8) throw new Error('The MP4 container is incomplete.');
   const h=await bytesAt(handle,8,at), type=h.toString('ascii',4,8);
   let n=h.readUInt32BE(), header=8;
   if (n===1) {n=Number((await bytesAt(handle,8,at+8)).readBigUInt64BE());header=16;}
   if (n===0) n=st.size-at;
   if (!Number.isSafeInteger(n) || n<header || n>st.size-at) throw new Error('The MP4 container is incomplete.');
   if (boxes===0) {
    ftyp=type==='ftyp'&&n>=header+8;
    if (!ftyp) throw new Error('The file is not an MP4 export.');
   }
   if (type==='moov' && n>header) moov=true;
   if (type==='mdat' && n>header) mdat=true;
   at+=n;
  }
  if (!ftyp || !mdat || !moov) throw new Error('The file is not a complete MP4 export.');
 } finally {await handle.close();}
}
async function publishMedia(staged, choice, filename) {
 if (!exportFilename(filename)) throw new Error('Choose a valid MP4 or PNG export.');
 const folder=await verifyFolder(choice), ext=path.extname(filename).toLowerCase();
 await verifyMedia(staged,ext);
 const stem=path.basename(filename,path.extname(filename));
 for(let i=1;i<=100;i++) {
  const finalName = stem+(i===1?'':'-'+i)+ext;
  const file = path.join(await verifyFolder(choice),finalName);
  try {
   try {await fsp.link(staged,file);}
   catch(error) {
    // External drives and some network folders do not support hard links.
    if (!['EPERM','EXDEV','EACCES','ENOTSUP','EOPNOTSUPP','ENOSYS'].includes(error.code)) throw error;
    await fsp.copyFile(staged,file,fs.constants.COPYFILE_EXCL);
   }
   return {file,filename:finalName,folder};
  }catch(error){if(error.code!=='EEXIST') throw error;}
 }
 throw new Error('Too many matching exports. Rename or move old copies before exporting again.');
}
function fail(error, fallback='Could not save the ProPresenter export. Choose the media folder again or try another folder.') {
 return {ok:false,error: error?.code ? fallback : error?.message || fallback};
}
function attachProPresenter({ipcMain,dialog,shell,userData,owner}) {
 const file=path.join(userData,'propresenter-folder.json');
 let configured,lastPublished,choosing=false,pending;
 const ready=(async()=>{
  try {
   configured = JSON.parse(await fsp.readFile(file,'utf8'));
   await verifyFolder(configured);
  } catch {configured=undefined;}
 })();
 function handle(action,fn) {
  ipcMain.handle('propresenter:'+action,async (event,...args)=>{
   const win=owner();
   if (!trustedFrame(event,win?.webContents)) return fail(new Error('ProPresenter export is only available in Sanctuary Motion.'));
   try {await ready;return await fn(win,...args);}
   catch(error) {return fail(error);}
  });
 }
 const status=async()=>{
  if (!configured) return {configured:false};
  try {
   const folder=await verifyFolder(configured);
   return {configured:true,folderName:path.basename(folder)||path.parse(folder).root};
  } catch {return {configured:false};}
 };
 function settle(t,result) {
  if(t.result)return;
  t.result=result;
  clearTimeout(t.timeout);
  t.resolve(result);
  t.timeout=setTimeout(()=>{if(pending===t)pending=undefined;},60_000);
  t.timeout.unref();
 }
 handle('status',status);
 handle('choose-folder',async win=>{
  if(choosing || (pending && !pending.result)) return fail(new Error('Finish the current ProPresenter export or folder selection first.'));
  choosing=true;
  try{
   const selection=await dialog.showOpenDialog(win,{
    title:'Choose a media folder for ProPresenter',
    buttonLabel:'Use This Folder',
    message:'Use a separate media folder you own. Import the exported files from that folder into ProPresenter.',
    properties:['openDirectory','createDirectory']
   });
   if(selection.canceled||!selection.filePaths[0])return {...await status(),cancelled:true};
   const choice=await identifyFolder(selection.filePaths[0]);
   await fsp.access(choice.folder,fs.constants.W_OK);
   await fsp.mkdir(userData,{recursive:true});
   const temporary=path.join(userData,'propresenter-'+randomUUID()+'.tmp');
   try {
    await fsp.writeFile(temporary,JSON.stringify(choice)+'\n',{flag:'wx',mode:0o600});await fsp.rename(temporary,file);
   } finally {await fsp.rm(temporary,{force:true}).catch(()=>{});}
   configured=choice;lastPublished=undefined;
   return await status();
  }finally{choosing=false;}
 });
 handle('prepare',async (win,name)=>{
  const filename=exportFilename(name);
  if (!filename) throw new Error('ProPresenter exports must be MP4 or PNG.');
  if(choosing || (pending && !pending.result)) throw new Error('Finish the current ProPresenter export or folder selection first.');
  const choice=configured, folder=await verifyFolder(choice);
  // Recheck after awaiting the filesystem operation to avoid concurrent tickets.
  if(choosing || configured!==choice || (pending && !pending.result)) throw new Error('Finish the current ProPresenter export or folder selection first.');
  const dir=await fsp.mkdtemp(path.join(folder,'.sanctuary-motion-'));
  if(choosing || configured!==choice || (pending && !pending.result)) {
   await fsp.rmdir(dir).catch(()=>{});throw new Error('Finish the current ProPresenter export or folder selection first.');
  }
  const downloadName='sanctuary-motion-propresenter-'+randomUUID()+path.extname(filename).toLowerCase();
  const t={downloadName,filename,choice,owner:win.webContents,dir,staged:path.join(dir,'staging.bin')};
  t.promise=new Promise(resolve=>{t.resolve=resolve;});
  pending=t;
  t.timeout=setTimeout(()=>{
   void cleanup(t);
   settle(t,fail(new Error('The media export did not start. Try again.')));
  },15_000);
  t.timeout.unref();
  return {ok:true,downloadName};
 });
 handle('finish',async(win,token)=>{
  const t=pending;
  if (!t || t.downloadName!==token || t.owner!==win.webContents) throw new Error('That ProPresenter export is no longer active.');
  return t.promise;
 });
 handle('reveal',async()=>{
  if (!lastPublished || !configured) throw new Error('Send a file to the ProPresenter folder first.');
  const folder=await verifyFolder(configured);
  if (path.dirname(lastPublished)!==folder || !(await fsp.lstat(lastPublished)).isFile()) throw new Error('The exported file is no longer in the ProPresenter folder.');
  shell.showItemInFolder(lastPublished);
  return {ok:true};
 });
 async function cleanup(t) {
  // Never recursively remove anything outside this request's private staging directory.
  await fsp.rm(t.staged,{force:true}).catch(()=>{});
  await fsp.rmdir(t.dir).catch(()=>{});
 }
 return (event,item,contents)=>{
  const t=pending;
  const filename=item.getFilename();
  if (!ticketName.test(filename)) return false;
  if (!t || filename!==t.downloadName) {event.preventDefault();return true;}
  if (t.owner!==contents || contents.getURL()!=='sunday-motion://studio/' || !studioBlob(item.getURL()) || t.started || t.result) {
   event.preventDefault();
   return true;
  }
  const total=item.getTotalBytes();
  if ((total>0 && total<32) || total>maxSize) {
   event.preventDefault();void cleanup(t);
   settle(t,fail(new Error('The exported file is empty or too large.')));
   return true;
  }
  t.started=true;clearTimeout(t.timeout);
  t.timeout=setTimeout(()=>item.cancel(),15*60_000);t.timeout.unref();
  item.setSavePath(t.staged);
  item.on('updated',()=>{if(item.getReceivedBytes()>maxSize)item.cancel();});
  item.once('done',(_event,state)=>{
   void (async()=>{
    try {
     if (state!=='completed') throw new Error('The ProPresenter export was cancelled or did not finish.');
     const out=await publishMedia(t.staged,t.choice,t.filename);
     lastPublished=out.file;
     settle(t,{ok:true,filename:out.filename});
    } catch(error){settle(t,fail(error));}
    finally{await cleanup(t);}
   })();
  });
  return true;
 };
}
module.exports={attachProPresenter,exportFilename,identifyFolder,publishMedia,studioBlob,trustedFrame,verifyFolder,verifyMedia};
