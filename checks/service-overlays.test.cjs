'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const overlays=require('../assets/overlays.js');

test('a five-minute countdown restarts only the backdrop, then shows zero on the final frame',()=>{
 for(const fps of [24,30]){
  const a=overlays.sample(0,fps,7,true), b=overlays.sample(fps*7,fps,7,true);
  const end=overlays.sample(a.count-1,fps,7,true);
  assert.equal(a.count,300*fps);
  assert.equal(a.phase,b.phase);
  assert.equal(overlays.clock(300-a.elapsed),'05:00');
  assert.equal(overlays.clock(300-b.elapsed),'04:53');
  assert.equal(overlays.clock(300-overlays.sample(a.count-2,fps,7,true).elapsed),'00:01');
  assert.equal(overlays.clock(300-end.elapsed),'00:00');
  assert.notEqual(end.phase,overlays.phase(300,7),'do not jump to a duplicated backdrop frame');
 }
 assert.equal(overlays.clock(-1),'00:00');
 assert.equal(overlays.clock(501),'05:00');
});

test('countdown export limits long renders but leaves normal backdrop exports intact',()=>{
 assert.deepEqual(overlays.videoSize([3840,2160],true),[1920,1080]);
 assert.deepEqual(overlays.videoSize([2160,3840],true),[1080,1920]);
 assert.deepEqual(overlays.videoSize([2560,1080],true),[1920,810]);
 assert.deepEqual(overlays.videoSize([1280,720],true),[1280,720]);
 assert.deepEqual(overlays.videoSize([3840,2160],false),[3840,2160]);
 assert.deepEqual(overlays.sample(71,24,3,false),{elapsed:71/24,phase:71/72,count:72});
 assert.equal(overlays.bitrate(24000000,true,'high'),4200000);
 assert.equal(overlays.bitrate(24000000,false,'high'),24000000);
});
