'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const V=require('../assets/video-frames.js');
const mux=require('../assets/mp4.js');
const solid=(w,h,[r,g,b])=>{const a=new Uint8Array(w*h*4);for(let i=0;i<w*h;i++)a.set([r,g,b,255],i*4);return a;};
const planes=(out,w,h)=>{const {cw,ch}=V.planes(w,h);return {y:out.subarray(0,w*h),u:out.subarray(w*h,w*h+cw*ch),v:out.subarray(w*h+cw*ch)};};
test('BT.709 video levels for black, white and primaries',()=>{
 const cases=[[[0,0,0],16,128,128],[[255,255,255],235,128,128],[[255,0,0],63,102,240],[[0,255,0],173,42,26],[[0,0,255],32,240,118]];
 for(const [rgb,Y,U,Vv] of cases){
  const {y,u,v}=planes(V.toI420(solid(8,8,rgb),8,8,null,false),8,8);
  assert.ok(y.every(n=>Math.abs(n-Y)<=1),rgb+' Y '+y[0]);
  assert.ok(u.every(n=>Math.abs(n-U)<=1),rgb+' U '+u[0]);
  assert.ok(v.every(n=>Math.abs(n-Vv)<=1),rgb+' V '+v[0]);
 }
});
test('odd sizes fill every chroma sample',()=>{
 const out=V.toI420(solid(7,5,[40,80,120]),7,5,null,true);
 assert.equal(out.length,7*5+2*4*3);
 assert.ok(out.every(n=>n>=16&&n<=240));
});
test('dither keeps the average level and breaks up a flat band',()=>{
 // A level between two code values: without dither every pixel rounds the same way.
 const rgb=[30,30,30],plain=planes(V.toI420(solid(16,16,rgb),16,16,null,false),16,16).y;
 const dithered=planes(V.toI420(solid(16,16,rgb),16,16,null,true),16,16).y;
 const exact=16+30*219/255, mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
 assert.equal(new Set(plain).size,1);
 assert.ok(new Set(dithered).size>1,'dither mixes neighbouring code values');
 assert.ok(Math.abs(mean(dithered)-exact)<Math.abs(mean(plain)-exact)+1e-9);
 assert.ok(Math.abs(mean(dithered)-exact)<.05);
});
test('a dark gradient keeps its in-between steps after dither',()=>{
 // 1920 px ramp from 10 to 26: 17 sRGB steps. Averaged over 4 × 4 blocks,
 // dither recovers the fractional video levels that plain rounding flattens.
 const w=1920,h=4,a=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=Math.round(10+16*x/(w-1));a.set([v,v,v,255],(y*w+x)*4);}
 const err=d=>{const Y=planes(V.toI420(a,w,h,null,d),w,h).y;let e=0,n=0;
  for(let x=0;x<w;x+=4){let s=0;for(let y=0;y<4;y++)for(let i=0;i<4;i++)s+=Y[y*w+x+i];
   let t=0;for(let i=0;i<4;i++)t+=16+a[(x+i)*4]*219/255;e+=Math.abs(s/16-t/4);n++;}
  return e/n;};
 assert.ok(err(true)<err(false)*.5,'dither error '+err(true)+' vs '+err(false));
});
test('colr box carries the color tags',()=>{
 assert.deepEqual(V.colr(V.colorSpace),{primaries:1,transfer:1,matrix:1,fullRange:false});
 assert.deepEqual(V.colr({primaries:'bt709',transfer:'iec61966-2-1',matrix:'bt709',fullRange:true}),{primaries:1,transfer:13,matrix:1,fullRange:true});
 assert.equal(V.colr({primaries:'unknown',transfer:'bt709',matrix:'bt709'}),null);
 const frames=[{data:new Uint8Array([0,0,0,1,0x65]),key:true}];
 const file=Buffer.concat(mux(16,16,frames,new Uint8Array([1,0x64,0,0x28,0xff]),30,V.colr(V.colorSpace)).map(b=>Buffer.from(b)));
 const at=file.indexOf('colrnclx');
 assert.ok(at>0,'colr box written');
 assert.deepEqual([...file.subarray(at+8,at+15)],[0,1,0,1,0,1,0]);
 const plain=Buffer.concat(mux(16,16,frames,new Uint8Array([1,0x64,0,0x28,0xff]),30).map(b=>Buffer.from(b)));
 assert.equal(plain.indexOf('colr'),-1,'no guessed tags when none are known');
});
test('codec candidates keep the level and try High, Main, then Baseline',()=>{
 const m=require('../assets/motion.js');
 const {codec}=m.encoding(1920,1080,30,'high');
 assert.deepEqual(m.codecCandidates(codec),['avc1.6400'+codec.slice(-2),'avc1.4d00'+codec.slice(-2),codec]);
});
