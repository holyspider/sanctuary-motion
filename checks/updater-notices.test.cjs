'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {findUpdate,createNotices,newer}=require('../updater-notices.cjs');
const {createUpdateController}=require('../updater-controller.cjs');
const run={id:99,head_branch:'main',event:'push',conclusion:'success',head_repository:{full_name:'holyspider/sanctuary-motion'},display_title:'Sanctuary Motion 1.4.1'};
const feed=(release,build=run,expired=false)=>async path=>{
 if(path==='/releases/latest')return release;
 if(path.includes('/workflows/'))return {workflow_runs:[build]};
 return {artifacts:[{name:'Mac-Intel',size_in_bytes:120000000,expired}]};
};
test('only newer numeric version tags are eligible',async()=>{
 assert.equal(newer('1.10.0','1.9.9'),true);
 for(const v of ['1.3.0','1.2.9','1.4.0-beta','1.4.1/../../other','01.4.1'])assert.equal(newer(v,'1.3.0'),false);
 for(const release of [{tag_name:'v2.1.0',draft:true},{tag_name:'v1.4.0',prerelease:true},{tag_name:'https://invalid.test'}]){
  assert.equal(await findUpdate('1.3.0','win32','x64',feed(release)),null);
 }
 const found=await findUpdate('1.3.0','win32','x64',feed({tag_name:'v1.4.0',html_url:'https://invalid.test'}));
 assert.equal(found.url,'https://github.com/holyspider/sanctuary-motion/releases/tag/v1.4.0');
});
test('only successful main builds with matching, unexpired artifacts are offered',async()=>{
 const check=get=>findUpdate('1.3.0','darwin','x64',get);
 assert.equal((await check(feed(null))).url,'https://github.com/holyspider/sanctuary-motion/actions/runs/99');
 assert.equal(await check(feed(null,run,true)),null);
 assert.equal(await findUpdate('1.3.0','darwin','arm64',feed(null)),null);
 for(const overrides of [{head_branch:'dev'},{conclusion:'failure'},{event:'pull_request'},{head_repository:null},{id:'other'}]){
  assert.equal(await check(feed(null,{...run,...overrides})),null);
 }
 await assert.rejects(check(async()=>{throw Error('offline')}));
});
test('defer background prompts, deduplicate, allow manual checks',async()=>{
 let ready=false;
 const tasks=[],seen=[];
 const notice=createNotices({canShow:()=>ready,prompt:async x=>seen.push(x.version),schedule:f=>tasks.push(f)});
 await notice({version:'1.4.0'});assert.equal(seen.length,0);
 ready=true;tasks.shift()();await new Promise(r=>setImmediate(r));
 await notice({version:'1.4.0'});assert.equal(seen.length,1);
 await notice({version:'1.4.0',manual:true});assert.equal(seen.length,2);
});
test('verified signed updates also generate a prompt without downloading',async()=>{
 const backend=new EventEmitter(),seen=[];
 backend.checkForUpdates=async()=>({isUpdateAvailable:true,updateInfo:{version:'1.4.0',tag:'v1.4.0',
  files:[{url:'Sanctuary-Motion-1.4.0-Windows-Setup.exe',size:120000000,sha512:Buffer.alloc(64,1).toString('base64')}]}});
 const ctl=createUpdateController({backend,platform:'win32',onAvailable:(v,manual)=>seen.push([v,manual])});
 await ctl.check(false);
 assert.deepEqual(seen,[['1.4.0',false]]);
 assert.equal(ctl.getState().state,'available');assert.equal(backend.autoDownload,false);
});
