'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const cinematic=require('../assets/cinematic.js'),proto=require('../protocol.cjs');
const local='sunday-motion://studio/';
test('twelve original photo scenes have unique safe, packaged image assets',()=>{
 const count=cinematic.looks.length;
 assert.equal(count,12,'the complete two original collections');
 assert.equal(new Set(cinematic.looks.map(l=>l.id)).size,count);
 assert.equal(cinematic.paths.length,count);
 const hashes=cinematic.paths.map(imagePath=>{
  assert.equal(proto.assetFrom(local+imagePath,'GET'),imagePath);
  assert.equal(proto.files[imagePath],'image/jpeg');
  const bytes=fs.readFileSync(path.join(__dirname,'../assets',imagePath));
  assert.ok(bytes.length>10_000&&bytes.length<1_000_000,imagePath+' size');
  assert.equal(bytes.readUInt16BE(0),0xffd8,'JPEG start marker');
  assert.equal(bytes.readUInt16BE(bytes.length-2),0xffd9,'JPEG end marker');
  return crypto.createHash('sha256').update(bytes).digest('hex');
 });
 assert.equal(new Set(hashes).size,count,'all photos are distinct');
 for(const bad of ['cinematic/404.jpg','cinematic/%2e%2e/secret.jpg','cinematic/x%2fy.jpg','private/cinematic/winter-chapel.jpg']){
  assert.equal(proto.assetFrom(local+bad,'GET'),null,bad);
 }
});
test('photo crop always covers the canvas and the camera crosses the loop boundary continuously',()=>{
 const T=2*Math.PI;
 for(const look of cinematic.looks)for(const [w,h] of [[3840,2160],[1920,1080],[1080,1920],[2560,1080],[640,640]])for(let layout=0;layout<=4;layout++){
  const p={layout,v0:1};
  const first=cinematic.crop(w,h,1920,1080,0,look,p),last=cinematic.crop(w,h,1920,1080,T,look,p);
  first.forEach((n,i)=>assert.ok(Math.abs(n-last[i])<1e-9));
  assert.notDeepEqual(first,cinematic.crop(w,h,1920,1080,.25*T,look,p));
  for(let j=0;j<16;j++){
   const [x,y,dw,dh]=cinematic.crop(w,h,1920,1080,j*T/16,look,p);
   assert.ok(x<=0&&y<=0&&x+dw>=w&&y+dh>=h,'photo must cover '+w+'x'+h);
  }
 }
});

test('waterfall highlights travel down and recycle while locally invisible',()=>{
 for(const offset of [.12,.37,.78]){
  const eps=1e-5, wrap=1-offset;
  assert.ok(cinematic.waterfallPose(wrap-2*eps,offset).age<cinematic.waterfallPose(wrap-eps,offset).age);
  assert.ok(cinematic.waterfallPose(wrap+eps,offset).age<cinematic.waterfallPose(wrap+2*eps,offset).age);
  assert.ok(cinematic.waterfallPose(wrap-eps,offset).mask<1e-8);
  assert.ok(cinematic.waterfallPose(wrap+eps,offset).mask<1e-8);
  assert.ok(cinematic.waterfallPose(wrap-.5,offset).mask>.999999);
 }
});
