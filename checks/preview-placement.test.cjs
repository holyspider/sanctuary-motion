'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const placement=require('../assets/placement.js');
const overlays=require('../assets/overlays.js');
const motion=require('../assets/motion.js');
const engine=require('../assets/engine.js');

test('pointer travel is relative to the visible image, not letterbox or camera zoom',()=>{
 const stage=placement.contain(800,600,960,540);
 assert.deepEqual(stage,{x:0,y:75,w:800,h:450});
 const start={x:10,y:-4};
 assert.deepEqual(placement.drag(start,80,45,stage.w,stage.h),{x:20,y:6});
 assert.deepEqual(placement.drag(start,80,45,stage.w,stage.h,2),{x:15,y:1});
 assert.deepEqual(placement.contain(1000,562.5,1080,1920),{x:341.796875,y:0,w:316.40625,h:562.5});
});
test('overlay offsets stop at each image edge and scale across export sizes',()=>{
 const box={x:100,y:140,w:300,h:140}, offset={x:30,y:12.5};
 assert.deepEqual(placement.place(box,800,400,offset),{x:340,y:190,w:300,h:140});
 assert.deepEqual(placement.place({x:200,y:280,w:600,h:280},1600,800,offset),{x:680,y:380,w:600,h:280});
 assert.deepEqual(placement.place(box,800,400,{x:-100,y:100}),{x:0,y:260,w:300,h:140});
 assert.deepEqual(placement.offset({x:NaN,y:'10'}),{x:0,y:0});
});
test('countdown fonts differ but fall back to the original font and keep exact duration',()=>{
 const fallback=overlays.timerFont('classic',48);
 for(const id of ['movie','constructor','__proto__',undefined])assert.equal(overlays.timerFont(id,48),fallback);
 const fonts=['classic','modern','editorial','bold','typewriter','condensed'].map(id=>overlays.timerFont(id,48));
 assert.equal(new Set(fonts).size,6);
 assert.ok(fonts.every(s=>s.includes('48px')));
 assert.equal(overlays.sample(0,24,14,true).count,7200);
});
test('cinematic and cross defaults vary, with safe defaults for older looks',()=>{
 assert.equal(motion.recommendedSeconds({}),10);
 assert.equal(motion.recommendedSeconds({loopSeconds:90}),60);
 assert.equal(motion.recommendedSeconds({loopSeconds:1}),3);
 const byId=id=>engine.looks.find(l=>l.id===id);
 assert.equal(motion.recommendedSeconds(byId('cinematic-desert-night')),17);
 assert.equal(motion.recommendedSeconds(byId('catalog-cross-of-rays')),7);
 assert.equal(motion.recommendedSeconds(byId('catalog-silhouette-cross')),12);
});
