'use strict';
const ServiceOverlays=(()=>{
 const placement=typeof PreviewPlacement==='undefined'?require('./placement.js'):PreviewPlacement;
 const duration=300;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number.isFinite(n)?n:a));
 const phase=(elapsed,seconds)=>((elapsed%seconds)+seconds)%seconds/seconds;
 function clock(seconds){
  const time=Math.ceil(clamp(seconds,0,duration));
  return String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
 }
 function sample(i,fps,loopSeconds,timer){
  const count=Math.round((timer?duration:loopSeconds)*fps);
  const elapsed=clamp(i,0,count-1)/fps;
  return {elapsed:timer&&i>=count-1?duration:elapsed,phase:timer?phase(elapsed,loopSeconds):elapsed/loopSeconds,count};
 }
 function videoSize([w,h],timer){
  if(!timer)return [w,h];
  const scale=Math.min(1,1920/Math.max(w,h),1080/Math.min(w,h));
  return [Math.max(2,Math.floor(w*scale/2)*2),Math.max(2,Math.floor(h*scale/2)*2)];
 }
 function bitrate(base,timer,quality){
  return timer?Math.min(base,({standard:3000000,high:4200000,max:5500000})[quality]??4200000):base;
 }
 function text(ctx,string,x,y,width){ctx.fillText(string,x,y,width);}
 function box(ctx,x,y,w,h,r,color){
  ctx.fillStyle=color;ctx.beginPath();
  ctx.roundRect(x,y,w,h,Math.min(w/2,h/2,r));
  ctx.fill();
 }
 function alpha(hex,opacity){
  return /^#[\da-f]{6}$/i.test(hex)?hex+Math.round(opacity*255).toString(16).padStart(2,'0'):'#101120';
 }
 const timerFonts={
  classic:'700 {size}px ui-monospace, Consolas, Menlo, monospace',
  modern:'750 {size}px system-ui, sans-serif',
  editorial:'700 {size}px Georgia, "Times New Roman", serif',
  bold:'900 {size}px "Arial Black", Impact, sans-serif',
  typewriter:'700 {size}px "Courier New", monospace',
  condensed:'700 {size}px Impact, "Arial Narrow", sans-serif'
 };
 function timerFont(id,size){
  return (Object.hasOwn(timerFonts,id)?timerFonts[id]:timerFonts.classic).replace('{size}',size);
 }
 function timerLayout(w,h,s){
  if(!s.countdownOn)return null;
  const q=Math.min(w,h), cx=w*.5, cy=h*(s.countdownPosition==='top'?.26:.48);
  const caption=(s.countdownCaption||'').trim(),dial=s.countdownStyle==='dial',card=s.countdownStyle==='card';
  const hw=q*(dial?.25:.355),top=q*(dial?.25:.154),bottom=q*(dial?.25:.196);
  return {q,caption,dial,card,top,box:{x:cx-hw,y:cy-top,w:hw*2,h:top+bottom}};
 }
 function placed(box,w,h,s,key){
  const offset=s.placements?.[key];
  return offset?placement.place(box,w,h,offset):box;
 }
 function countdown(ctx,w,h,s,elapsed){
  const layout=timerLayout(w,h,s);if(!layout)return;
  const {q,caption,dial,card,top}=layout,c=placed(layout.box,w,h,s,'countdown');
  const x=c.x+c.w/2, y=c.y+top;
  const n=clamp(elapsed,0,duration), accent=s.countdownColor, digits=clock(duration-n);
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
  if(dial){
   ctx.lineWidth=q*.005;ctx.lineCap='round';
   for(const [angle,c] of [[Math.PI*2,'#ffffff43'],[Math.PI*2*(1-n/duration),accent]]){
    if(angle<=0)continue;
    ctx.strokeStyle=c;ctx.beginPath();ctx.arc(x,y,q*.247,-Math.PI/2,-Math.PI/2+angle);ctx.stroke();
   }
  }else if(card){
   box(ctx,x-q*.355,y-q*.154,q*.71,q*.35,q*.028,'#0a0c1ee8');
   box(ctx,x-q*.29,y+q*.148,q*.58,q*.005,q*.003,'#ffffff3d');
   if(n<duration)box(ctx,x-q*.29,y+q*.148,q*.58*(1-n/duration),q*.005,q*.003,accent);
  }else{
   const glow=ctx.createRadialGradient(x,y,q*.14,x,y,q*.49);
   glow.addColorStop(0,'#02030d85');glow.addColorStop(1,'#02030d00');
   ctx.fillStyle=glow;ctx.fillRect(x-q*.49,y-q*.49,q*.98,q*.98);
  }
  ctx.shadowColor='#010212';ctx.shadowBlur=q*.018;ctx.shadowOffsetY=q*.006;
  ctx.font=timerFont(s.countdownFont,q*(dial?.113:.157));
  ctx.fillStyle=accent;text(ctx,digits,x,y-(caption?q*.023:0),q*(dial?.413:.68));
  if(caption){
   ctx.font='600 '+q*.029+'px system-ui, sans-serif';ctx.fillStyle='#f2f0ff';
   text(ctx,caption,x,y+q*(dial?.078:.095),q*(dial?.366:.52));
  }
  ctx.restore();
 }
 function lowerLayout(ctx,w,h,s){
  if(!s.lowerThirdOn)return null;
  const name=(s.lowerThirdName||'').trim(), title=(s.lowerThirdTitle||'').trim();
  if(!name&&!title)return null;
  const q=Math.min(w,h), margin=q*.078;
  const titleSize=q*(name&&title?.031:.051), nameSize=q*.061;
  const nameFont='750 '+nameSize+'px system-ui, sans-serif', titleFont='550 '+titleSize+'px system-ui, sans-serif';
  ctx.save();ctx.font=nameFont;const nameWidth=name?ctx.measureText(name).width:0;
  ctx.font=titleFont;const titleWidth=title?ctx.measureText(title).width:0;ctx.restore();
  const pad=q*.036, barH=q*(name&&title?.171:.119);
  const barW=Math.min(w-margin*2,Math.max(q*.42,Math.max(nameWidth,titleWidth)+pad*2.7));
  const x=s.lowerThirdSide==='right'?w-margin-barW:s.lowerThirdSide==='center'?(w-barW)/2:margin;
  return {name,title,q,nameFont,titleFont,pad,box:{x,y:h-margin-barH,w:barW,h:barH}};
 }
 function lowerThird(ctx,w,h,s){
  const layout=lowerLayout(ctx,w,h,s);if(!layout)return;
  const {name,title,q,nameFont,titleFont,pad}=layout;
  const {x,y,w:barW,h:barH}=placed(layout.box,w,h,s,'lowerThird');
  const {lowerThirdAccent:accent,lowerThirdText:ink,lowerThirdPanel:panel}=s;
  const ribbon=s.lowerThirdStyle==='ribbon', rule=s.lowerThirdStyle==='rule';
  ctx.save();ctx.textBaseline='middle';ctx.textAlign='left';
  if(rule){
   box(ctx,x,y,barW,barH,q*.012,alpha(panel,.59));
   box(ctx,x,y+barH-q*.005,barW,q*.005,q*.002,accent);
  }else if(ribbon){
   const gradient=ctx.createLinearGradient(x,y,x+barW,y);
   gradient.addColorStop(0,alpha(panel,.98));gradient.addColorStop(1,alpha(panel,.70));
   box(ctx,x,y,barW,barH,q*.016,gradient);
   box(ctx,x+pad,y+barH-q*.014,barW-pad*2,q*.005,q*.002,accent);
  }else{
   box(ctx,x,y,barW,barH,q*.011,alpha(panel,.95));
   box(ctx,x,y,q*.011,barH,q*.005,accent);
  }
  ctx.shadowColor='#000000c9';ctx.shadowOffsetY=q*.002;ctx.shadowBlur=q*.007;
  ctx.fillStyle=ink;
  if(name){
   ctx.font=nameFont;text(ctx,name,x+pad,y+barH*(title?.36:.51),barW-pad*2);
  }
  if(title){
   ctx.font=titleFont;ctx.fillStyle=alpha(ink,.86);
   text(ctx,title,x+pad,y+barH*(name?.69:.51),barW-pad*2);
  }
  ctx.restore();
 }
 function paint(ctx,w,h,s,elapsed){
  if(s.countdownOn)countdown(ctx,w,h,s,elapsed);
  if(s.lowerThirdOn)lowerThird(ctx,w,h,s);
 }
 return {duration,phase,clock,sample,videoSize,bitrate,paint,lowerThird,timerFont,timerLayout,lowerLayout};
})();
if(typeof module!=='undefined')module.exports=ServiceOverlays;
