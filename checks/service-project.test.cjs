'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {mkdtemp,writeFile,rm}=require('node:fs/promises');
const os=require('node:os'),path=require('node:path');
const project=require('../assets/service-project.js'),protocol=require('../protocol.cjs');

test('editable projects keep the intended settings and never keep source paths',async()=>{
 const state={selectedId:'catalog-glass-cross',lowerThirdName:'Eddie',width:'3072',placements:{countdown:{x:12,y:4}},finishes:[{id:'catalog-glass-cross',mix:30}]};
 const a=project.parse(await project.blob(project.make('Week 1',state,'C:\\Original\\media.mp4')).text());
 assert.equal(a.name,'Week 1');assert.equal(a.mediaName,'media.mp4');assert.equal(a.studio.width,'3072');
 assert.equal(a.studio.placements.countdown.x,12);assert.equal(a.studio.finishes[0].id,'catalog-glass-cross');
 assert.equal(project.filename('Sermón / Week 1'),'sanctuary-service-sermon-week-1.sanctuary.json');
 assert.equal(project.filename('✨',true),'sanctuary-service-sunday-service.zip');
 assert.equal(protocol.safeDownloadName(project.filename('Sermón / Week 1')),'sanctuary-service-sermon-week-1.sanctuary.json');
 assert.equal(protocol.safeDownloadName(project.filename('B',true)),'sanctuary-service-b.zip');
 assert.equal(protocol.safeDownloadName('sanctuary-service-a.zip.exe'),null);
 assert.equal(protocol.safeDownloadName('sanctuary-service-../../logo.zip'),null);
});
test('unrecognized or oversized projects fail safely, and prototype keys are removed',()=>{
 assert.throws(()=>project.parse('{}'),/editable/);
 assert.throws(()=>project.parse('x'.repeat(project.maxProject+1)),/2 MB/);
 assert.throws(()=>project.parse('{"format":"sanctuary-motion-project","version":2,"studio":{}}'),/different version/);
 const a=project.parse('{"format":"sanctuary-motion-project","version":1,"studio":{"selectedId":"ember","__proto__":{"bad":1},"constructor":{"bad":2},"placements":{"prototype":{"bad":3},"title":{"x":2}}}}');
 assert.equal(Object.getPrototypeOf(a.studio),null);
 assert.equal(a.studio.__proto__,undefined);assert.equal(a.studio.constructor,undefined);
 assert.equal(a.studio.placements.prototype,undefined);assert.equal(a.studio.placements.title.x,2);
});
test('art match uses an accent from the artwork and a dark usable backdrop',()=>{
 const colors=project.brandColors(new Uint8ClampedArray([255,255,255,255,211,66,33,255,209,65,35,255,22,137,198,255]));
 assert.ok(Object.values(colors).every(c=>/^#[0-9a-f]{6}$/.test(c)));
 assert.ok(parseInt(colors.accent.slice(1,3),16)>parseInt(colors.accent.slice(3,5),16));
 assert.notEqual(colors.accent,colors.second);
 assert.equal(project.brandColors(Uint8ClampedArray.from([255,0,0,0])),null);
});
test('pack writes deterministic ZIP records and CRCs, and rejects or cancels incomplete files',async()=>{
 const good=new Blob(['123456789']),pack=await project.zip([{name:'01-test.txt',blob:good}]);
 const b=Buffer.from(await pack.arrayBuffer());assert.equal(b.readUInt32LE(),0x04034b50);
 assert.equal(b.readUInt32LE(14),0xcbf43926);assert.equal(b.readUInt32LE(b.length-22),0x06054b50);
 assert.equal(b.readUInt16LE(b.length-12),1);
 await assert.rejects(project.zip([{name:'../bad',blob:good}]),/unique, safe/);
 await assert.rejects(project.zip([{name:'a.txt',blob:good},{name:'A.txt',blob:good}]),/unique, safe/);
 await assert.rejects(project.zip([{name:'a.txt',blob:new Blob([])}]),/not rendered/);
 await assert.rejects(project.zip([{name:'a.txt',blob:good}],()=>{throw new Error('stop');}),/stop/);
});
