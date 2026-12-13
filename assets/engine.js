'use strict';
const Engine=(()=>{
 const weather=typeof Weather!=='undefined'?Weather:require('./weather.js');
 const radiance=typeof Radiance!=='undefined'?Radiance:require('./radiance.js');
 const extras=typeof ExtraStudio!=='undefined'?ExtraStudio:require('./looks.js');
 const catalog=typeof CatalogStudio!=='undefined'?CatalogStudio:require('./catalog.js');
 const texture=typeof TextureStudio!=='undefined'?TextureStudio:require('./texture.js');
 const worship=typeof WorshipStudio!=='undefined'?WorshipStudio:(typeof require==='function'?require('./worship.js'):null);
 const TAU=Math.PI*2, mix=(a,b,t)=>a+(b-a)*t;
 const looks=[
 {id:'ember',name:'Ember Veil',bg:'#170c18',accent:'#e7a47c',detail:'Warm, soft ribbons',strength:58},
 {id:'ocean',name:'Still Waters',bg:'#051722',accent:'#46bfc8',detail:'Quiet, layered waves',strength:54},
 {id:'gold',name:'Morning Light',bg:'#1b1119',accent:'#ffcc79',detail:'Warm light through haze',strength:60},
 {id:'stars',name:'Quiet Heaven',bg:'#090b22',accent:'#bab8ff',detail:'Slow-drifting star field',strength:63},
 {id:'aurora',name:'Open Skies',bg:'#0a1128',accent:'#7c91f4',detail:'Broad, luminous color bands',strength:60},
 {id:'orbit',name:'Sanctuary Rings',bg:'#100b21',accent:'#d397fa',detail:'Faint rings and violet light',strength:50}
 ].map(p=>({...p,category:extras.oldCats[p.id]})).concat(extras.looks,catalog.looks,texture.looks,worship?worship.looks:[],radiance.looks,weather.looks);
 const effects=[...texture.effects,...extras.effects];
 const byId=new Map(looks.map(l=>[l.id,l]));
 const hex=(s)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const rgba=(c,a)=>'rgba('+c.join(',')+','+Math.max(0,Math.min(1,a))+')';
 function glow(ctx,x,y,rx,ry,c,a){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,rgba(c,a));g.addColorStop(.25,rgba(c,a*.63));g.addColorStop(.63,rgba(c,a*.16));g.addColorStop(1,rgba(c,0));
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();}
 function classicRand(i){return ((Math.imul(0x9e3779b1,(i^0x4bf0f63b))>>>0)%65521)/65521;}
 const finishBuffers=new WeakMap();
 function finishTarget(ctx,w,h){
  if(typeof document==='undefined')return null;
  let buf=finishBuffers.get(ctx);
  if(!buf){const canvas=document.createElement('canvas');buf={canvas,ctx:canvas.getContext('2d')};finishBuffers.set(ctx,buf);}
  if(buf.canvas.width!==w)buf.canvas.width=w;if(buf.canvas.height!==h)buf.canvas.height=h;
  return buf;
 }
 function draw(ctx,w,h,phase,conf,patternOnly=false){
 const enhanced=conf.remaster!==false&&conf.kind!=='media'&&conf.kind!=='weather';
 const rand=enhanced?weather.random:classicRand;
 const flow=conf.flow??(phase-Math.floor(phase)), rate=conf.fallRate??1;
 const U={glow,rgba,rand,flow,fall:(i,passes,seed)=>weather.fall(flow,rate,i,passes,seed)};
 const t=(phase-Math.floor(phase))*TAU,c=hex(conf.accent),q=Math.min(w,h),b=hex(conf.bg);
 let a=conf.strength/100;
 if(!patternOnly){
 const bg=ctx.createLinearGradient(0,0,w*.8,h);
 bg.addColorStop(0,rgba(b.map(v=>Math.min(v*1.17+3,255)),1));bg.addColorStop(.56,conf.bg);bg.addColorStop(1,rgba(b.map(v=>v*.53|0),1));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 if(conf.kind==='media')catalog.renderMedia(ctx,w,h,conf);
 }
 ctx.save();ctx.globalCompositeOperation='screen';
 const drawKind=(dst,color,level,l)=>l.kind==='weather'?weather.render(dst,w,h,t,color,level,l,U,catalog.options,catalog.arrange):l.kind==='radiance'?radiance.render(dst,w,h,t,color,level,l,U,catalog.options,catalog.arrange):l.kind==='studio'?texture.scene(dst,w,h,t,color,level,l,U,catalog.options,catalog.arrange):l.kind==='worship-art'?worship.render(dst,w,h,t,color,level,l,U,catalog.options,catalog.arrange):catalog.render(dst,w,h,t,color,level,l,U);
 if(enhanced&&!patternOnly){
  // Keep the center dim for type. Move the key light independently of the fill.
  const seed=[...conf.id].reduce((n,x)=>Math.imul(31,n)+x.charCodeAt(0)|0,9);
  const R=i=>rand(seed+i), warm=c[0]>c[2];
  const hue=conf.second?hex(conf.second):warm?[198,46,123]:[80,79,239];
  const rich=color=>color.map(x=>Math.max(0,Math.round(x-(255-x)*.53)));
  const x=R(1)<.5?.09:.91, y=.14+R(2)*.72;
  const exposure=conf.kind==='radiance'?.28:conf.kind==='worship-art'?.46:.76;
  glow(ctx,w*(x+.09*Math.sin(t)),h*(y+.1*Math.cos(t)),w*.67,h*.82,rich(c),a*exposure);
  glow(ctx,w*(1-x-.09*Math.cos(t)),h*(1-y+.11*Math.sin(t)),w*.7,h*.93,rich(hue),a*exposure);
  if(conf.kind!=='radiance')a=Math.min(1,a*1.29);
  if(['stars','gold','aurora'].includes(conf.id)||['sky','lightfx'].includes(conf.style)||['ray','beam','particles','cross','nativity'].includes(conf.kind)){
   const stars=conf.style==='sky'||conf.id==='stars';
   for(let i=0;i<(stars?470:78);i++){
    const u=R(i*5+6),v=R(i*5+7),phase=i+t,sz=q*(.00046+.0023*R(i*5+8)**4);
    const px=w*(u+.016*Math.sin(phase)),py=h*(v+.032*Math.cos(phase));
    const opacity=a*(.2+.18*Math.sin(phase))*(stars?1.9:1);
    ctx.fillStyle=rgba(c,opacity);ctx.beginPath();ctx.arc(px,py,sz,0,TAU);ctx.fill();
    if(i%17===0){glow(ctx,px,py,sz*9,sz*9,c,opacity);glow(ctx,px,py,sz*15,sz,c,opacity);}
   }
  }
  if(['ocean','ember','aurora'].includes(conf.id)||['cloth','waterfx'].includes(conf.style)||['liquid','silk'].includes(conf.kind)){
   const sea=conf.id==='ocean'||conf.style==='waterfx'||conf.kind==='liquid';
   for(let j=0;j<45;j++){
    const u=j/45;
    ctx.beginPath();
    for(let i=0;i<=70;i++){
     const r=i/70;
     const y=sea?.62+u*.38+.043*Math.sin(t+u*8+r*11)+.027*Math.cos(20*r-t+u*16):
      .49+.28*Math.cos(4*r+t+u)+.19*Math.sin(6*r-t+u*3);
     ctx.lineTo(w*r,y*h);
    }
    ctx.lineWidth=q*(.0006+.002*R(j));ctx.strokeStyle=rgba(j%3?c:hue,a*(.05+.14*R(j+138)));ctx.stroke();
   }
  }
 }
 if(conf.kind&&conf.kind!=='media')drawKind(ctx,c,a,conf);
 const legacy=!conf.kind;
 if(legacy&&conf.lookSettings){
   const falling=conf.id==='rain-on-glass'||conf.id==='snowfall';
   const {v0,v1,v2,v3,layout,segments}=catalog.options(falling?{...conf,lookSettings:{...conf.lookSettings,auto:false}}:conf,t), rawScale=.55+.90*v0;
   // Eliminate subpixel matrix changes at a floating-point identity.
   const scale=Math.abs(rawScale-1)<1e-5?1:rawScale;
   if(falling){
    // Keep the recycle boundary outside the viewport even at small scene scales.
    U.size=scale;U.bias=(v1-.5)*.65;
    ctx.translate(w*.17*v3*Math.sin(t),0);
   }else{
    ctx.translate((1-scale)*w/2+w*.17*v3*Math.sin(t),(1-scale)*h/2+(v1-.5)*h*.65);
    ctx.scale(scale,scale);
   }
   catalog.arrange(ctx,w,h,falling?layout&1:layout);a=Math.min(1,a*v2/.75);
   if(segments)conf={...conf,segments:catalog.mirrorSegments[segments]};
 }
 if(conf.id==='ember'||conf.id==='aurora'){
  const cool=conf.id==='aurora', n=cool?9:11;
  for(let j=0;j<n;j++){
   const r=j/(n-1),dx=(.45+(r-.5)*.78+.12*Math.sin(t+r*5))*w,dy=(.54+(r-.5)*(cool?.82:.68)+.115*Math.cos(t-r*7))*h;
   const cc=cool?c.map((v,i)=>Math.round(mix(v,[62,221,149][i],r*.68))):c.map((v,i)=>Math.round(mix(v,[169,47,110][i],r*.48)));
   ctx.save();ctx.translate(dx,dy);ctx.rotate((r-.5)*.75+Math.sin(t+r*4)*.15+(cool?-.23:.43));
   glow(ctx,0,0,Math.max(w*.35,q*.3),q*(.085+r*.10),cc,a*(cool?.31:.32));ctx.restore();
  }
  glow(ctx,w*.15,h*.83,w*.61,h*.63,c,a*.22);
 }
 if(conf.id==='ocean'){
   glow(ctx,w*.66,h*.78,w*.72,h*.49,c,a*.38);
   for(let j=0;j<13;j++){
     const y=(.43+j*.051)*h, k=j/12, amp=(.05+(.08*k))*h;
     const lg=ctx.createLinearGradient(0,y-amp*2,0,y+amp*2);
     lg.addColorStop(0,rgba(c,0));lg.addColorStop(.42,rgba(c,a*(.04+k*.095)));lg.addColorStop(.52,rgba(c,a*(.08+k*.27)));lg.addColorStop(.72,rgba(c,0));lg.addColorStop(1,rgba(c,0));
     ctx.beginPath();for(let s=0;s<=42;s++){const f=s/42;const z=y+amp*(Math.sin(f*TAU*1.05+t+j*.42)*.62+Math.sin(f*TAU*.44-t+j*.35)*.38);s?ctx.lineTo(w*f,z):ctx.moveTo(w*f,z);}
     ctx.lineWidth=q*(.035+k*.07);ctx.strokeStyle=lg;ctx.stroke();
   }
 }
 if(conf.id==='gold'){
   const sx=w*(.27+.085*Math.cos(t)),sy=h*(-.07+.04*Math.sin(t));
   glow(ctx,sx,h*.16,w*.74,h*.76,c,a*.72);
   for(let j=0;j<13;j++){
     const ang=.35+j*.064+.04*Math.sin(t+j*.49),ex=sx+h*Math.cos(ang)*1.66,ey=sy+h*Math.sin(ang)*1.66;
     ctx.save();ctx.translate((sx+ex)/2,(sy+ey)/2);ctx.rotate(ang);glow(ctx,0,0,h*.88,q*(.024+rand(j)*.045),c,a*(.12+rand(j+13)*.25));ctx.restore();
   }
   glow(ctx,w*.88,h*.90,w*.66,h*.55,c,a*.15);
 }
 if(conf.id==='stars'){
   glow(ctx,w*(.66+.09*Math.cos(t)),h*.63,w*.69,h*.52,c,a*.25);glow(ctx,w*.17,h*(.26+.08*Math.sin(t)),w*.45,h*.52,[79,75,203],a*.23);
   for(let j=0;j<156;j++){const f=j*5, p=rand(f+3)*TAU, x=w*(rand(f)+.018*Math.sin(t+p)),y=h*(rand(f+1)+.020*Math.cos(t-p)),sz=(.00052+rand(f+2)**3*.003)*q,max=(.10+rand(f+4)*.69),tw=.71+.29*Math.cos(t+p);ctx.fillStyle=rgba(c,a*tw*max);ctx.beginPath();ctx.arc(x,y,Math.max(.5,sz),0,TAU);ctx.fill();
   if(j%11===0)glow(ctx,x,y,sz*5+1,sz*5+1,c,a*.16);}
 }
 if(conf.id==='orbit'){
   const cx=w*(.53+.05*Math.sin(t)),cy=h*(.51+.06*Math.cos(t));glow(ctx,cx,cy,w*.61,h*.76,c,a*.20);
   for(let j=0;j<14;j++){
    const k=j/13,rx=q*(.17+k*.80+.04*Math.sin(t+j*.5)),ry=rx*(.27+k*.29);ctx.save();ctx.translate(cx,cy);ctx.rotate(-.41+.15*Math.sin(t+k*2.7));const g=ctx.createLinearGradient(-rx,ry*.3,rx,-ry*.4);g.addColorStop(0,rgba(c,a*.025));g.addColorStop(.25,rgba(c,a*.19));g.addColorStop(.55,rgba(c,a*.04));g.addColorStop(.85,rgba(c,a*.34));g.addColorStop(1,rgba(c,a*.10));ctx.strokeStyle=g;ctx.lineWidth=Math.max(.65,q*(.0011+k*.0013));ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,TAU);ctx.stroke();ctx.restore();
   }
 }
 if(enhanced&&conf.id==='rain-on-glass'){
  weather.drops(ctx,w,h,t/TAU,c,[255,181,105],a,.36,.44,.72,U);
 }else if(enhanced&&conf.id==='snowfall'){
  weather.flakes(ctx,w,h,t,c,a,.56,.48,.54,U);
 }else if(conf.style)extras.render(ctx,w,h,t,c,a,conf,U);
 if(legacy&&!conf.style&&conf.id!=='stars')for(let j=0;j<36;j++){const f=j*6, p=rand(f+3)*TAU, x=w*(rand(f)+.024*Math.sin(t+p)),y=h*(rand(f+1)+.023*Math.cos(t+p)),sz=(q*.00075+q*.002*rand(f+2)**3);ctx.fillStyle=rgba(c,a*(.05+rand(f+4)*.22)*(.72+.28*Math.cos(t+p)));ctx.beginPath();ctx.arc(x,y,Math.max(.45,sz),0,TAU);ctx.fill();}
 ctx.restore();
 if(patternOnly)return;
 for(const f of conf.finishes||[]){
   const look=byId.get(f.id);if(!look||look.kind==='media'||f.mix<=0)continue;
   const buf=finishTarget(ctx,w,h),color=hex(f.accent||look.accent),settings={...look,flow,fallRate:rate,overlay:true,remaster:conf.remaster,accent:f.accent||look.accent,second:f.second||look.second,customSecond:!!f.second&&f.second!==look.second,lookSettings:f.params};
   const pattern=dst=>{if(look.kind)drawKind(dst,color,.84,settings);
    else draw(dst,w,h,phase,{...settings,accent:f.accent||look.accent,strength:84},true);
   };
   if(buf){buf.ctx.clearRect(0,0,w,h);buf.ctx.save();buf.ctx.globalCompositeOperation='screen';pattern(buf.ctx);buf.ctx.restore();}
   ctx.save();ctx.globalCompositeOperation=Object.hasOwn(catalog.blendModes,f.blend)?f.blend:'screen';ctx.globalAlpha=Math.max(0,Math.min(100,f.mix))/100;
   if(buf)ctx.drawImage(buf.canvas,0,0);else pattern(ctx);
   ctx.restore();
 }
 texture.overlay(ctx,w,h,t,conf,U);
 extras.overlay(ctx,w,h,t,c,conf,U);
 if(conf.shade>0){const s=conf.shade/100;glow(ctx,w*.50,h*.50,w*.73,h*.66,[0,0,0],s*.85);}
 extras.drawTitle(ctx,w,h,c,conf,{glow,rgba});
 }
 function dimensions(x,y){const n=(v,f)=>{const a=Number(v);return Number.isFinite(a)&&a>0?Math.min(2560,Math.max(320,Math.round(a/2)*2)):f;};return [n(x,1920),n(y,1080)];}
 function banner(ctx,w,h,conf){extras.drawTitle(ctx,w,h,hex(conf.accent),conf,{glow,rgba});}
 return {looks,effects,draw,dimensions,banner};
})();
if(typeof module!=='undefined')module.exports=Engine;
