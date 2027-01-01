'use strict';
const MotionStudio=(()=>{
const tau=2*Math.PI, frac=x=>x-Math.floor(x);
const clamp=(n,l,h,d)=>Number.isFinite(+n)?Math.max(l,Math.min(h,+n)):d;
const precipitation=new Set(['weather-window','weather-pines','weather-pond','weather-squall',
 'rain-on-glass','rain-on-water','snowfall','catalog-embers-snow','catalog-gold-leaf-snow',
 'catalog-snow-glint','catalog-window-snow','catalog-halftone-snow']);
function steady(opts){
 return precipitation.has(opts.id)||opts.finishes?.some(f=>f.mix>0&&precipitation.has(f.id))||false;
}
const ranges={
 speed:{start:100,max:300,min:0,label:'Speed',tip:'Faster speeds fit more complete passes into the loop. Lengthen the loop for a slower fall.'},
 movement:{start:100,max:100,min:0,label:'Movement',tip:'Reduce the rate of travel. Each falling particle completes at least one pass per loop. Set to 0% for a still.'},
 zoom:{start:100,max:240,min:65,label:'Scale',tip:'Zoom the backdrop in or out. The title stays in place.'},
 shiftX:{start:0,max:45,min:-45,label:'Horizontal shift',tip:'Move the backdrop left or right. Scale up if you want to hide the edges.'},
 shiftY:{start:0,max:45,min:-45,label:'Vertical shift',tip:'Move the backdrop up or down. Scale up if you want to hide the edges.'},
 stopMotion:{start:0,max:24,min:0,label:'Stop-motion',tip:'Holds each pose for a beat. Try 8–12 frames per second, or 0 for smooth motion.'},
 brightness:{start:100,max:150,min:45,label:'Brightness',tip:'Lighten or darken the backdrop without changing your title.'},
 contrast:{start:100,max:175,min:60,label:'Contrast',tip:'Control the separation between light and dark.'},
 saturation:{start:100,max:180,min:0,label:'Saturation',tip:'Reduce for monochrome or raise for richer color.'},
 hue:{start:0,max:180,min:-180,label:'Hue rotate',tip:'Shift the colors across the whole backdrop.'}
};
const palettes=[
 ['Electric','#10072e','#00cdff','#ff239c'],['Sunset','#330e30','#ff366c','#ffbd42'],
 ['Lagoon','#002338','#04f4bc','#139fff'],['Orchid','#180934','#9c57ff','#ff72bb'],
 ['Ember','#270913','#ff4116','#ffd76e'],['Mint','#072124','#59ed9e','#edffad'],
 ['Glacier','#061241','#437bff','#bafaff'],['Blush','#2e101e','#fd8286','#ffe4bc'],
 ['Candlelight','#180f14','#fbc582'],['Deep sea','#071923','#7ae1ed'],['Lavender','#130d28','#ddadff'],['Winter','#091725','#d5edff'],
 ['Rose','#200d20','#fda6b2'],['Forest','#0c1c17','#8dd6ae'],['Royal blue','#0b102b','#81a6ff'],['Sunset','#210d16','#ff946d'],
 ['Tropical prism','#061829','#47e4ed','#c35dff'],['Flame & fuchsia','#210c24','#ff9a55','#fa55c5'],['Electric jade','#061825','#67ffd3','#7967ff'],
 ['Violet gold','#140d29','#c384ff','#ffc363'],['Lagoon coral','#061d2a','#69e6e9','#ff8267'],['Cobalt rose','#0c1230','#737cff','#ff5f9f'],
 ['Gilded plum','#190e20','#ffd37c','#cb6bff'],['Copper cyan','#171429','#fa9868','#63ddff']
];
function phasePlan(phase,opts={}){
 let p=frac(phase);
 const stop=clamp(opts.stopMotion,0,24,0);
 if(stop>0){
  const holds=Math.max(1,Math.round(stop*clamp(opts.seconds,3,60,10)));
  // Never sample the duplicated endpoint, even during the last quantized hold.
  const step=Math.min(holds-1,Math.floor(p*holds+1e-9));
  p=step/holds;
 }
 const speed=clamp(opts.speed,0,300,100)/100,movement=clamp(opts.movement,0,100,100)/100;
 const rate=speed*movement;
 if(!rate)return {phase:0,clipPhase:0,mode:'still',cycles:0,flow:0,rate:0};
 const cycles=Math.max(1,Math.round(rate));
 // Rain and snow use elapsed loop time, independent of the art's easing.
 const flow=p, uniform=steady(opts);
 if(!uniform){
  if(opts.ease==='soft')p-=.78*Math.sin(tau*p)/tau;
  else if(opts.ease==='hang')p-=.97*Math.sin(tau*p)/tau;
 }
 const cycle=cycles*p+(uniform?0:(rate-cycles)*Math.sin(tau*p)/tau);
 return {phase:cycle,clipPhase:frac(cycle),mode:'continuous',cycles,flow,rate};
}
// Overlap a short piece of the head with the tail of non-looping local video.
// Both decoders advance in the same direction. The next pass starts after the overlap.
function clipFrames(phase){
 const p=frac(phase), overlap=.12, primary=overlap+(1-overlap)*p;
 const head=Math.max(0,primary-(1-overlap)), x=head/overlap;
 return {primary,head,blend:x*x*(3-2*x)};
}
function encoding(w,h,fps,mode='high'){
 const perPixel={standard:3.3,high:6.2,max:10.2};
 const bitrate=Math.min(48000000,Math.max(3000000,Math.round(w*h*(perPixel[mode]??perPixel.high)*Math.sqrt(fps/30))));
 const blocks=Math.ceil(w/16)*Math.ceil(h/16), rate=blocks*fps;
 const level=[[8192,245760,20000000,'28'],[8704,522240,50000000,'2a'],[22080,589824,135000000,'32'],[36864,983040,240000000,'33'],[36864,2073600,240000000,'34']].find(([f,r,b])=>blocks<=f&&rate<=r&&bitrate<=b)?.[3]||'34';
 return {codec:'avc1.4200'+level,bitrate};
}
// The encoding level stays the same; only the profile changes.
function codecCandidates(codec){
 const level=String(codec).slice(-2);
 return [...new Set(['avc1.6400'+level,'avc1.4d00'+level,codec])];
}
function recommendedSeconds(look){return Math.round(clamp(look?.loopSeconds,3,60,10));}
function framing(w,h,opts={}){
 const scale=clamp(opts.zoom,65,240,100)/100;
 return {scale,x:(1-scale)*w/2+w*clamp(opts.shiftX,-45,45,0)/100,y:(1-scale)*h/2+h*clamp(opts.shiftY,-45,45,0)/100};
}
const contexts=new WeakMap();
function createBuffer(){
 const canvas=document.createElement('canvas');
 return {canvas,ctx:canvas.getContext('2d',{alpha:false})};
}
function getBuffer(memo,key,w,h){const b=memo[key]||(memo[key]=createBuffer());if(b.canvas.width!==w)b.canvas.width=w;if(b.canvas.height!==h)b.canvas.height=h;return b;}
function paint(ctx,w,h,phase,opts){
 const p=phasePlan(phase,opts),cam=framing(w,h,opts);
 const extra=(opts.brightness??100)!==100||(opts.contrast??100)!==100||(opts.saturation??100)!==100||(opts.hue??0)!==0;
 const offscreen=extra||cam.scale!==1||cam.x!==0||cam.y!==0;
 const f=contexts.get(ctx)||{}; if(!contexts.has(ctx))contexts.set(ctx,f);
 if(f.last!==opts||f.w!==w||f.h!==h){f.last=opts;f.w=w;f.h=h;f.withoutTitle={...opts,titleOn:false};}
 const o=f.withoutTitle, main=offscreen?getBuffer(f,'main',w,h).ctx:ctx;
 // Each frame samples one pose; no crossfades, ghost images or seam mattes.
 o.flow=p.flow;o.fallRate=p.rate;
 Engine.draw(main,w,h,p.phase,o);
 if(offscreen){
   ctx.fillStyle=opts.bg;ctx.fillRect(0,0,w,h);
   ctx.save();
   if(extra&&'filter' in ctx)ctx.filter='brightness('+clamp(opts.brightness,45,150,100)+'%) contrast('+clamp(opts.contrast,60,175,100)+'%) saturate('+clamp(opts.saturation,0,180,100)+'%) hue-rotate('+clamp(opts.hue,-180,180,0)+'deg)';
   ctx.drawImage(f.main.canvas,cam.x,cam.y,w*cam.scale,h*cam.scale);ctx.restore();
 }
 if(opts.titleOn)Engine.banner(ctx,w,h,opts);
}
return {ranges,palettes,phasePlan,steady,clipFrames,framing,recommendedSeconds,encoding,codecCandidates,paint};
})();
if(typeof module!=='undefined')module.exports=MotionStudio;