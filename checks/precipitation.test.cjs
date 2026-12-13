'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const motion=require('../assets/motion.js');
const weather=require('../assets/weather.js');
const engine=global.Engine=require('../assets/engine.js');

test('particle speeds are constant across the join under saved curves and reduced travel',()=>{
 for(const id of ['weather-window','weather-pines','weather-pond','weather-squall','snowfall','rain-on-glass','catalog-snow-glint']){
  for(const [speed,movement,ease] of [[100,100,'linear'],[20,33,'sway'],[165,52,'hang'],[255,88,'soft']]){
   const opts={id,speed,movement,ease};
   const points=Array.from({length:362},(_,i)=>motion.phasePlan((i-1)/360,opts));
   for(let i=0;i<45;i++){
    const positions=points.map(p=>weather.fall(p.flow,p.rate,i,1+i%8,weather.random(i)));
    const step=(positions[1]-positions[0]+1)%1;
    assert.ok(step>0&&step<.1);
    for(let frame=2;frame<positions.length;frame++){
     const dy=(positions[frame]-positions[frame-1]+1)%1;
     assert.ok(Math.abs(dy-step)<1e-10,id+' changed speed or reversed');
    }
   }
  }
 }
 assert.ok(motion.steady({id:'ocean',finishes:[{id:'weather-window',mix:55}]}));
});
test('actual rain streaks, glass beads and snow centers wrap only outside the visible canvas',()=>{
 for(const id of ['weather-squall','weather-window','weather-pines','snowfall','rain-on-glass']){
  const look=engine.looks.find(l=>l.id===id);
  const opts={...look,movement:48,speed:60,ease:'sway',lookSettings:{layout:2}};
  const track=[];let trail=false;
  const noop=()=>{};
  const ctx=new Proxy({},{
   get(_,key){
    if(key==='createLinearGradient'||key==='createRadialGradient')return ()=>({addColorStop:noop});
    if(key==='moveTo'&&id==='weather-squall')return (x,y)=>{if(x!==0)track.push(y);};
    if(key==='arc'&&['weather-pines','snowfall'].includes(id))return (x,y)=>track.push(y);
    if(key==='translate'&&['weather-window','rain-on-glass'].includes(id))return (x,y)=>{if(trail)track.push(y);trail=false;};
    if(key==='stroke')return ()=>{trail=true;};
    return noop;
   }
  });
  function frame(i){
   track.length=0;motion.paint(ctx,640,360,i/90,opts);
   // Moving drops are interleaved with static beads and light transforms.
   return track.slice();
  }
  let prev=frame(-1),moving=0,wraps=0;
  for(let n=0;n<=90;n++){
   const next=frame(n);
   assert.equal(prev.length,next.length,id);
   for(let j=0;j<next.length;j++){
    const dy=next[j]-prev[j];
    if(dy<-180){assert.ok(prev[j]>360&&next[j]<0,id);wraps++;}
    if(dy>4)moving++;
    assert.ok(dy>=-1e-7||dy<-180,id);
   }
   prev=next;
  }
  assert.ok(wraps>0&&moving>0,id);
 }
});
