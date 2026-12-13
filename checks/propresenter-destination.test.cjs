'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {save}=require('../assets/export-destination.js');
const blob=(mime)=>new Blob(['test'],{type:mime});
test('regular user downloads stay independent of the desktop bridge',async()=>{
 let downloaded;
 assert.deepEqual(await save(blob('video/webm'),'test.webm','download',(_b,n)=>{downloaded=n;}),{kind:'download'});
 assert.equal(downloaded,'test.webm');
});
test('ProPresenter destination completes only after a verified save',async()=>{
 const events=[];
 const api={
  prepare:async(name)=>{events.push(['prepare',name]);return {ok:true,downloadName:'sanctuary-motion-pending.mp4'};},
  finish:async(name)=>{events.push(['finish',name]);return {ok:true,filename:'sanctuary-motion-countdown.mp4'};}
 };
 const result=await save(blob('video/mp4'),'sanctuary-motion-countdown.mp4','propresenter',(_b,n)=>events.push(['download',n]),api);
 assert.deepEqual(result,{kind:'propresenter',filename:'sanctuary-motion-countdown.mp4'});
 assert.deepEqual(events,[['prepare','sanctuary-motion-countdown.mp4'],['download','sanctuary-motion-pending.mp4'],['finish','sanctuary-motion-pending.mp4']]);
});
test('unsupported exports never silently drop into the wrong folder',async()=>{
 let called=false;const api={prepare:async()=>{called=true;throw Error('unexpected');}};
 for(const [type,name] of [['video/webm','bad.webm'],['video/webm','bad.mp4'],['text/plain','bad.png']])
  await assert.rejects(save(blob(type),name,'propresenter',()=>assert.fail(),api),/H\.264 MP4 or PNG/);
 assert.equal(called,false);
});
test('desktop failures are surfaced and browser does not fake an import',async()=>{
 const api={prepare:async()=>({ok:false,error:'Choose a folder.'})};
 await assert.rejects(save(blob('image/png'),'test.png','propresenter',()=>assert.fail(),api),/Choose a folder/);
 await assert.rejects(save(blob('image/png'),'test.png','propresenter',()=>assert.fail(),null),/requires the Windows or Mac desktop app/);
});
