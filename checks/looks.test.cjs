const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const e=require('../assets/engine.js'),extra=require('../assets/looks.js');
const pack=require('../assets/pack-looks.js');
const panelCount=198+pack.looks.length+require('../assets/cinematic.js').looks.length;
assert.equal(e.looks.length,panelCount);
assert.equal(new Set(e.looks.map(l=>l.id)).size,panelCount);
assert.equal(e.looks[0].id,'ember');
assert.equal(extra.categories.length,6);
assert.deepEqual(e.dimensions(1919,0),[1920,1080]);
assert.deepEqual(e.dimensions(40,4800),[320,4096]);
assert.deepEqual(e.dimensions(3072,768),[3072,768]);
function draw(look,phase,w=1280,h=720){
 const calls=[];let depth=0;
 const fmt=v=>typeof v==='number'?+v.toFixed(10):v;
 const record=method=>(...args)=>{if(method==='save')depth++;if(method==='restore')assert.ok(depth-->0,'restore underflow');for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),method);calls.push([method,...args.map(fmt)]);};
 const context=new Proxy({}, {get:(target,key)=>key.startsWith('create')?(...a)=>{record(key)(...a);return {addColorStop:record('stop')};}:key==='measureText'?s=>({width:s.length*12}):record(key),
 set:(target,k,value)=>{calls.push([k,typeof value==='object'?'gradient':fmt(value)]);return true;}});
 e.draw(context,w,h,phase,{shade:35,...look});assert.equal(depth,0,'imbalanced canvas state: '+look.id);return calls;
}
const seen=new Set();
for(const look of e.looks){
 const first=draw(look,0);
 assert.deepEqual(first,draw(look,1),look.id+' seam');
 if(look.kind!=='media')assert.notDeepEqual(first,draw(look,.251),look.id+' motion');
 seen.add(createHash('sha256').update(JSON.stringify(first)).digest('hex'));
 for(const sz of [[1080,1920],[2560,1080]])assert.ok(draw(look,.987,...sz).length>0);
}
assert.equal(seen.size,panelCount,'render signatures differ');
for(const f of e.effects)assert.notDeepEqual(draw(e.looks[0],.18),draw({...e.looks[0],fx:{[f.id]:65}},.18),f.id);
assert.ok(draw({...e.looks[0],titleOn:true,title:'Sunday Worship'},.18).some(v=>v[0]==='fillText'&&v[1]==='Sunday Worship'));
assert.notDeepEqual(draw(e.looks[6],.35),draw({...e.looks[6],segments:20},.35),'mirror setting changes output');
const c=require('../assets/catalog.js');
assert.equal(c.looks.length,124+231);
assert.equal(c.looks.filter(l=>l.kind!=='media').length,123+231);
const defaults=id=>Object.fromEntries(c.byId.get(id).controls.map(x=>[x.label,x.value]));
assert.deepEqual(defaults('catalog-bottom-glow'),{Height:35,Softness:60,Breathe:30,Sway:20,Edge:0});
assert.deepEqual(defaults('catalog-hidden-light'),{Panel:70,Spill:40,Roundness:20});
assert.equal(pack.looks.length,231,'one original look per public reference pack');
assert.equal(new Set(pack.looks.map(l=>l.name)).size,231,'all original names distinct');
assert.equal(new Set(pack.looks.map(l=>l.family)).size,18,'structural design families');
assert.equal(pack.categories.length,5,'searchable Pack Studio categories');
assert.equal(new Set(pack.looks.map(l=>l.category)).size,5,'each category represented');
assert.equal(new Set(pack.looks.map(l=>l.seed)).size,231,'all compositions have unique seeds');
for(const l of [...c.looks,...require('../assets/radiance.js').looks,...require('../assets/weather.js').looks].filter(l=>l.kind!=='media')){
 for(const control of l.controls){
  const calls=v=>draw({...l,lookSettings:{[control.key]:v}},.37,320,180);
  assert.notDeepEqual(calls(0),calls(control.options?control.options.length-1:100),l.name+' responds to '+control.label);
 }
 const params={auto:true,amount:100,rate:3};
 assert.deepEqual(draw({...l,lookSettings:params},0),draw({...l,lookSettings:params},1),l.id+' auto motion loop');
 for(const blend of ['screen','multiply']){
  assert.notDeepEqual(draw(e.looks[0],.23),draw({...e.looks[0],finishes:[{id:l.id,mix:65,blend}]},.23),l.id+' finish changes output');
 }
}
for(const l of e.looks.filter(l=>!l.kind)){
 for(const control of c.controlsFor(l)){
  const calls=v=>draw({...l,lookSettings:{[control.key]:v}},.33,320,180);
  assert.notDeepEqual(calls(0),calls(control.options?control.options.length-1:100),l.name+' responds to '+control.label);
 }
 assert.notDeepEqual(draw(e.looks[0],.23),draw({...e.looks[0],finishes:[{id:l.id,mix:65,blend:'screen',params:{v0:37}}]},.23),l.id+' is a stackable finish');
}
assert.equal(c.clipTime(10,20,80,0),2);
assert.equal(c.clipTime(10,20,80,.5),5);
assert.ok(Math.abs(c.clipTime(10,20,80,0,true)-8)<.01);
assert.equal(c.clipTime(10,20,80,1,true),2);
for(const l of e.looks.filter(l=>l.kind==='studio')){
 for(const control of l.controls){
  const calls=v=>draw({...l,lookSettings:{[control.key]:v}},.31,640,360);
  assert.notDeepEqual(calls(0),calls(control.options?control.options.length-1:100),l.name+' responds to '+control.label);
 }
 assert.notDeepEqual(draw(e.looks[0],.27),draw({...e.looks[0],finishes:[{id:l.id,mix:68,blend:'soft-light'}]},.27),l.id+' can be layered');
}
const tx=require('../assets/texture.js');
for(const effect of tx.effects){
 assert.deepEqual(draw({...e.looks[0],fx:{[effect.id]:95}},0),draw({...e.looks[0],fx:{[effect.id]:95}},1),effect.id+' texture seam');
 for(const control of effect.controls){
  const calls=v=>draw({...e.looks[0],fx:{[effect.id]:82},fxParams:{[effect.id]:{[control.key]:v}}},.31,640,360);
  assert.notDeepEqual(calls(0),calls(control.key==='angle'?75:100),effect.id+' responds to '+control.key);
 }
 assert.equal(tx.settings(effect,{blend:'unknown'}).blend,'auto');
}
console.log(panelCount+' options; visual controls, loop seams and stackable finishes; title, mirror counts, framing and local video trim.');
