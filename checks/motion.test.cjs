const assert=require('node:assert/strict');
const m=require('../assets/motion.js');
const eps=1e-6, byCircle=(a,b)=>Math.abs(Math.sin(Math.PI*(a-b)));
for(const ease of ['linear','soft','hang','sway'])
 for(let speed=0;speed<=300;speed+=5)
  for(const movement of [0,5,56,99,100]){
   const opts={speed,ease,seconds:40,movement};
   const at=p=>m.phasePlan(p,opts),zero=at(0),left=at(1-eps),right=at(eps);
   assert.deepEqual(zero,at(1));
   assert.deepEqual(at(.25),at(1.25));
   assert.ok(byCircle(left.phase,zero.phase)<1e-5,JSON.stringify(opts));
   assert.ok(byCircle(left.clipPhase,zero.clipPhase)<1e-5);
   if(zero.mode==='continuous'){
    assert.ok(Math.abs((zero.cycles-left.phase)/eps-(right.phase-zero.phase)/eps)<1e-5,'matching loop velocity');
    let prev=0;
    for(let i=1;i<25;i++){const v=at(i/25).phase;assert.ok(v>prev,'one-way motion stays forward');prev=v;}
   }
   assert.ok(!('fade' in zero),'the phase plan never blends frames');
  }
assert.equal(m.phasePlan(.02,{seconds:3,stopMotion:8}).phase,0);
assert.equal(m.phasePlan(.031,{seconds:3,stopMotion:8}).phase,0);
assert.equal(m.phasePlan(.05,{seconds:3,stopMotion:8}).phase,1/24);
assert.ok(m.phasePlan(1-1e-12,{seconds:3,stopMotion:8}).phase<1,'Stop-motion never duplicates the endpoint');
assert.equal(m.phasePlan(.66,{movement:0}).phase,0);
assert.equal(m.phasePlan(.66,{speed:0}).mode,'still');
assert.equal(m.phasePlan(.5,{speed:100}).clipPhase,.5);
assert.ok(m.phasePlan(.25,{speed:105}).clipPhase<m.phasePlan(.75,{speed:105}).clipPhase);
assert.ok(Math.abs(m.clipFrames(1-1e-9).head-m.clipFrames(0).primary)<1e-8);
assert.ok(m.clipFrames(1-1e-9).blend>.99999);
assert.equal(m.clipFrames(0).blend,0);
assert.deepEqual(m.framing(1920,1080),{scale:1,x:0,y:0});
const frame=m.framing(1920,1080,{zoom:150,shiftX:10,shiftY:-20});
assert.equal(frame.x,-288);
assert.equal(frame.y,-486);
const phases=[];
global.Engine={draw:(c,w,h,p)=>phases.push(p)};
for(const movement of [55,100])for(const sample of [.70,.75,.80,.99]){
 const opts={speed:105,movement,ease:'linear'};
 m.paint({},320,180,sample,opts);
 assert.equal(phases.pop(),m.phasePlan(sample,opts).phase);
 assert.equal(phases.length,0,'exactly one pose per rendered frame');
}
delete global.Engine;
assert.deepEqual(m.encoding(1920,1080,30,'standard'),{codec:'avc1.420028',bitrate:6842880});
assert.equal(m.encoding(2560,1440,30,'high').codec,'avc1.420032');
assert.equal(m.encoding(2560,1440,60,'max').codec,'avc1.420033');
assert.ok(m.encoding(1920,1080,30,'high').bitrate>m.encoding(1920,1080,30,'standard').bitrate);
assert.ok(m.encoding(1920,1080,30,'max').bitrate>m.encoding(1920,1080,30,'high').bitrate);
console.log('Closed paths and matching seam velocity at all speed steps; forward clip overlaps, single-pose rendering, stop-motion, and framing verified.');
assert.equal(m.encoding(3840,2160,24,'high').codec,'avc1.420033');
assert.equal(m.encoding(3840,2160,30,'high').codec,'avc1.420033');
assert.equal(m.encoding(3840,2160,60,'high').codec,'avc1.420034');
