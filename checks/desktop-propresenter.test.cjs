'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const os=require('node:os'), path=require('node:path'), fs=require('node:fs/promises');
const {EventEmitter}=require('node:events');
const {attachProPresenter,exportFilename,identifyFolder,publishMedia,studioBlob,trustedFrame,verifyFolder,verifyMedia}=require('../propresenter-files.cjs');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2IoAAAAASUVORK5CYII=','base64');
const box=(type,data)=>{
 const b=Buffer.alloc(8);b.writeUInt32BE(8+data.length);b.write(type,4);
 return Buffer.concat([b,data]);
};
const mp4=Buffer.concat([box('ftyp',Buffer.from('isom0000')),box('moov',Buffer.from('01')),box('mdat',Buffer.from('01'))]);
async function fixture(t) {
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'sm-propresenter-'));
 t.after(()=>fs.rm(root,{recursive:true,force:true}));
 const folder=path.join(root,'Media');
 await fs.mkdir(folder);
 return {root,folder,choice:await identifyFolder(folder)};
}
test('only expected names, top-level studio frame, and locally generated blob URLs are accepted',()=>{
 const ok='sanctuary-motion-ripple-1920x1080.mp4', root='sunday-motion://studio/';
 assert.equal(exportFilename(ok),ok);
 assert.equal(exportFilename('sanctuary-motion-transparent.png'),'sanctuary-motion-transparent.png');
 for(const name of ['../sanctuary-motion-a.png','C:\\sanctuary-motion-a.png','sanctuary-motion-a.webm','sanctuary-motion-a.exe','sanctuary-motion-a.mp4.exe','\\\\other\\data','/tmp/sanctuary-motion-a.png',null]){
  assert.equal(exportFilename(name),null);
 }
 const sender={isDestroyed:()=>false};
 assert.ok(trustedFrame({sender,senderFrame:{parent:null,url:root}},sender));
 assert.ok(!trustedFrame({sender,senderFrame:{parent:{},url:root}},sender));
 assert.ok(!trustedFrame({sender,senderFrame:{parent:null,url:root+'other'}},sender));
 assert.ok(!trustedFrame({sender,senderFrame:{parent:null,url:'https://example.com/'}},sender));
 assert.ok(!trustedFrame({sender:{},senderFrame:{parent:null,url:root}},sender));
 const id='f05556c3-9644-4a95-9d16-f71c32a68018';
 assert.ok(studioBlob('blob:sunday-motion://studio/'+id));
 assert.ok(studioBlob('blob:null/'+id));
 assert.ok(!studioBlob('blob:https://example.com/'+id));
 assert.ok(!studioBlob('https://example.com/'+id));
});
test('validates exhausted/truncated files and publishes fresh PNG and MP4 without overwriting',async t=>{
 const {root,folder,choice}=await fixture(t), stage=path.join(root,'stage.bin');
 const file='sanctuary-motion-test.png';
 await fs.writeFile(stage,png);
 await verifyMedia(stage,'.png');
 await assert.rejects(verifyMedia(stage,'.mp4'),/MP4/);
 await fs.writeFile(path.join(folder,file),'leave unchanged');
 const result=await publishMedia(stage,choice,file);
 assert.equal(result.filename,'sanctuary-motion-test-2.png');
 assert.deepEqual(await fs.readFile(result.file),png);
 assert.equal(await fs.readFile(path.join(folder,file),'utf8'),'leave unchanged');
 await fs.unlink(stage);
 await fs.writeFile(stage,mp4);
 await verifyMedia(stage,'.mp4');
 const out=await publishMedia(stage,choice,'sanctuary-motion-test.mp4');
 assert.deepEqual(await fs.readFile(out.file),mp4);
 await fs.unlink(stage);
 await fs.writeFile(stage,mp4.subarray(0,mp4.length-1));
 await assert.rejects(publishMedia(stage,choice,'sanctuary-motion-bad.mp4'),/incomplete/);
 await fs.writeFile(stage,png.subarray(0,png.length-1));
 await assert.rejects(verifyMedia(stage,'.png'),/complete PNG/);
 await assert.rejects(fs.access(path.join(folder,'sanctuary-motion-bad.mp4')));
});
test('does not use a replaced folder or select an application-managed workspace',async t=>{
 const {root,folder,choice}=await fixture(t);
 await fs.rename(folder,path.join(root,'Original'));
 await fs.mkdir(folder);
 await assert.rejects(verifyFolder(choice),/changed/);
 const managed=path.join(root,'RenewedVision','ProPresenter','Workspaces','default','Media Assets');
 await fs.mkdir(managed,{recursive:true});
 await assert.rejects(identifyFolder(managed),/managed workspace/);
});
test('menu setup persists; trusted blob ticket saves exactly once, verifies, and can reveal',async t=>{
 const {root,folder}=await fixture(t);
 const userData=path.join(root,'settings'), handles=new Map(), revealed=[];
 const url='sunday-motion://studio/', contents={getURL:()=>url,isDestroyed:()=>false};
 const win={webContents:contents}, event={sender:contents,senderFrame:{parent:null,url}};
 const ipcMain={handle:(name,fn)=>handles.set(name,fn)};
 const dialog={showOpenDialog:async()=>({canceled:false,filePaths:[folder]})};
 const inputs={ipcMain,dialog,userData,shell:{showItemInFolder:file=>revealed.push(file)},owner:()=>win};
 const intercept=attachProPresenter(inputs);
 const call=(name,...args)=>handles.get('propresenter:'+name)(event,...args);
 assert.deepEqual(await call('status'),{configured:false});
 assert.deepEqual(await call('choose-folder'),{configured:true,folderName:'Media'});
 const filename='sanctuary-motion-captured.png';
 assert.equal((await call('prepare','sanctuary-motion-bad.webm')).ok,false);
 const {downloadName}=await call('prepare',filename);
 assert.match(downloadName,/^sanctuary-motion-propresenter-[\da-f-]{36}\.png$/);
 assert.equal((await call('prepare',filename)).ok,false,'only one export ticket can be active');
 let cancelled=0,staged;
 const download=new EventEmitter();
 Object.assign(download,{getFilename:()=>downloadName,getURL:()=>('blob:'+url+'f05556c3-9644-4a95-9d16-f71c32a68018'),
  getTotalBytes:()=>png.length,setSavePath:file=>{staged=file;}});
 const incoming={preventDefault:()=>cancelled++};
 assert.ok(intercept(incoming,download,{}));
 assert.equal(cancelled,1);
 assert.equal(staged,undefined,'other webContents cannot download');
 assert.ok(intercept(incoming,download,contents));
 const waiting=call('finish',downloadName);
 await fs.writeFile(staged,png);
 download.emit('done',{},'completed');
 const result=await waiting;
 assert.deepEqual(result,{ok:true,filename});
 assert.ok(intercept(incoming,download,contents));
 assert.equal(cancelled,2,'replaying a completed ticket is denied');
 assert.deepEqual(await fs.readFile(path.join(folder,filename)),png);
 assert.deepEqual(await call('reveal'),{ok:true});
 // macOS temporary folders can be exposed through /var and /private/var.
 assert.deepEqual(revealed,[await fs.realpath(path.join(folder,filename))]);
 attachProPresenter(inputs);
 assert.deepEqual(await call('status'),{configured:true,folderName:'Media'});
});
