'use strict';
const Engine=(()=>{
 const weather=typeof Weather!=='undefined'?Weather:require('./weather.js');
 const radiance=typeof Radiance!=='undefined'?Radiance:require('./radiance.js');
 const extras=typeof ExtraStudio!=='undefined'?ExtraStudio:require('./looks.js');
 const catalog=typeof CatalogStudio!=='undefined'?CatalogStudio:require('./catalog.js');
 const cinematic=typeof CinematicStudio!=='undefined'?CinematicStudio:require('./cinematic.js');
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
 ].map(p=>({...p,category:extras.oldCats[p.id]})).concat(extras.looks,catalog.looks,texture.looks,worship?worship.looks:[],radiance.looks,weather.looks,cinematic.looks);
 const effects=[...texture.effects,...extras.effects];
 const byId=new Map(looks.map(l=>[l.id,l]));
 const hex=(s)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const rgba=(c,a)=>'rgba('+c.join(',')+','+Math.max(0,Math.min(1,a))+')';
 function glow(ctx,x,y,rx,ry,c,a){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,rgba(c,a));g.addColorStop(.25,rgba(c,a*.63));g.addColorStop(.63,rgba(c,a*.16));g.addColorStop(1,rgba(c,0));
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();}
 function classicRand(i){return ((Math.imul(0x9e3779b1,(i^0x4bf0f63b))>>>0)%65521)/65521;}
 // Measured at four story frames and across a full cycle: preserve the named
 // look while choosing a useful range of light for its texture and its lyrics.
 // [light gain, atmosphere exposure, center restraint, detail lift, movement]
 const tune=Object.freeze({
  ember:[1.12,.56,0,.22,.80],ocean:[1.21,.51,0,.15,.96],gold:[1.13,.59,0,.32,.90],
  stars:[1.24,.60,0,.44,1.09],aurora:[1.12,.50,0,.26,.96],orbit:[1.31,.60,0,.42,1.03],
  'scarlet-ribbons':[1.33,.57,0,.27,1.06],'sunrise-drapes':[1.07,.48,.24,.20,.85],
  'mountain-dawn':[1.15,.52,.05,.27,1.18],'north-star':[1.14,.49,.11,.25,.90],
  'catalog-deep-field':[1.32,.55,0,.40,1.12],'catalog-shepherds-sky':[1.27,.53,0,.38,1.12],
  'catalog-checker-warp':[1.28,.57,0,.38,1.15],'catalog-midnight-gold':[1.31,.58,0,.45,1.02],
  'catalog-stardust-veil':[1.23,.49,0,.39,1.10],'catalog-twinkle-grid':[1.26,.57,0,.37,1.17],
  'catalog-pearl-satin':[1.04,.41,.34,.13,.76],'catalog-velvet-night':[1.08,.41,.23,.15,.78],
  'catalog-aurora-fields':[1.07,.42,.22,.19,.87],'catalog-scrim-layers':[1.09,.44,.22,.13,.80],
  'catalog-wide-bloom':[1.07,.37,.24,.22,.81],'catalog-star-of-wonder':[1.03,.43,.27,.24,.83],
  'catalog-cross-of-rays':[1.03,.45,.26,.24,.82],'catalog-satin-dawn':[1.12,.47,.13,.17,.91],
  'catalog-amber-blue':[1.09,.50,.13,.16,.88],'catalog-silk-wave':[1.12,.46,.15,.22,.86],
  'radiance-dusk':[1.02,.25,.35,.29,1.12],'radiance-nova':[1.06,.26,.10,.33,1.12],
  'radiance-ink':[1.02,.27,.13,.26,.86],'worship-desert-horizon':[1.17,.50,.06,.26,1.12],
  'worship-vespers':[1.21,.49,0,.26,1.10], 'worship-silver-thread':[1.18,.52,0,.23,.95],
  'pack-satellite-passage':[1.32,.49,0,.40,1.11],'pack-cerulean-diode-tunnel':[1.31,.53,0,.33,1.11],
  'pack-an-open-blue-horizon':[1.23,.50,0,.29,1.23],'pack-warm-core':[1.26,.54,0,.35,1.09],
  'pack-california-evening-bluffs':[1.24,.54,0,.31,1.17],'pack-coral-desert-dusk':[1.18,.51,.04,.28,1.16],
  'pack-marigold-spark-spill':[1.33,.53,0,.42,1.09], 'pack-neon-rain-at-the-station':[1.32,.60,0,.35,1.12],
  'pack-rotating-pulse-points':[1.33,.54,0,.37,1.11], 'pack-violet-tube-warmup':[1.31,.55,0,.40,1.08],
  'pack-broad-acrylic-curves':[1.07,.43,.31,.14,.88], 'pack-welded-light-threads':[1.09,.42,.14,.21,.88]
 });
 function lightingFor(conf){
  const k=conf.family||conf.kind||conf.style||conf.id, id=conf.id;
  if(['ember','gold','ocean','stars','orbit','aurora'].includes(id))return tune[id];
  if(tune[id])return tune[id];
  if(conf.kind==='radiance')return [1.02,.28,0,.20,.82];
  if(conf.kind==='worship-art')return [1.20,.44,0,.19,.86];
  if(['silk','ribbon','veil','cloth','bannerfx'].includes(k))return [1.13,.46,.045,.24,.83];
  if(['horizon','symbol','nativity','weather','fogfx','atmos'].includes(k))return [1.16,.43,.035,.25,.95];
  if(['prism','rings','wire','glass','grid','orbit','panel','cross'].includes(k))return [1.23,.43,0,.25,.89];
  if(['spark','particles','frost','sky'].includes(k))return [1.21,.45,0,.40,1.05];
  return [1.20,.51,0,.25,.88];
 }
 function finishLight(ctx,w,h,t,c,hue,a,conf,profile,U){
  const {rand}=U, q=Math.min(w,h), [gain,exposure,,detail,move]=profile;
  const seed=[...conf.id].reduce((n,x)=>Math.imul(31,n)+x.charCodeAt(0)|0,9), R=i=>rand(seed+i);
  const k=conf.family||conf.kind||conf.style||conf.id, layout=conf.lookSettings?.layout??conf.controls?.find(x=>x.key==='layout')?.value??0;
  const pack=conf.kind==='pack-motion', stars=conf.style==='sky'||['stars','particles','spark'].includes(k);
  const silk=['cloth','silk','veil','ribbon','bannerfx','ember','aurora'].includes(k);
  const liquid=['waterfx','ocean','liquid','current'].includes(k);
  const ray=['beam','ray','rays','gold','lightfx','nativity'].includes(k);
  const geom=['orbit','rings','glass','panel','grid','wire','signal','prism','edge'].includes(k);
  const st=R(4)*TAU, ct=t+st, p0=Math.sin(ct), p1=Math.cos(2*t+st);
  const direction=R(1)<.5?-1:1, side=.5+direction*(.26+.13*R(2));
  const mode=pack?layout:(liquid?2:ray?3:geom?1:Math.floor(R(7)*6));
  const restrain=profile[2]>=.10;
  const x=mode===4?.53+direction*.29:side, y=mode===2?.86:mode===3?.08:(.10+R(6)*.65);
  const darken=(rgb,f)=>rgb.map(v=>Math.max(0,Math.round(v-(255-v)*f)));
  const a1=darken(c,.29),a2=darken(hue,.31), cp=c.map((v,i)=>Math.round(mix(v,hue[i],.42)));
  const wx=w*(.46+.32*R(8)), hy=h*(.51+.25*R(9));
  // One key, one quieter opposing fill; no cookie-cutter two-sided color bath.
  const energy=restrain?1.04:(conf.kind==='radiance'?1.14:1.37), travel=restrain?.82:1.19;
  const px=w*(x+(.076*p0+.031*p1)*move*travel), py=h*(y+.092*move*Math.cos(ct)*travel);
  glow(ctx,px,py,wx,hy,a1,a*exposure*energy*(.96+.10*Math.sin(ct)));
  glow(ctx,w*(1-x+.067*move*Math.cos(ct)*travel),h*(1-y+.061*move*p1*travel),wx*.94,hy*1.04,a2,a*exposure*energy*.66);
  ctx.save();ctx.translate(px,py);ctx.rotate((mode===5?-.55:-.19)*direction+.08*move*p0);
  glow(ctx,0,0,wx*.72,hy*(geom?.18:.37),cp,a*exposure*energy*(.20+detail*.44));ctx.restore();
  if(stars||ray){
   const count=stars?Math.round(58+detail*180):Math.round(13+detail*74);
   for(let i=0;i<count;i++){
    const u=R(i*5+12),v=R(i*5+13),p=i*.61+ct, z=R(i*5+14), far=R(i*5+15), sx=w*(u+.023*move*Math.sin(p)*(1+far)), sy=h*(v+.024*move*Math.cos(p)*(1+far));
    const r=q*(.0006+.0022*z**4), center=Math.exp(-((u-.5)**2/.064+(v-.49)**2/.055));
    const opacity=a*(.13+.55*z)*(.65+.35*Math.sin(p))*Math.max(.24,1-center*.75);
    ctx.fillStyle=rgba(far>.64?hue:c,opacity);ctx.beginPath();ctx.arc(sx,sy,Math.max(.28,r),0,TAU);ctx.fill();
    if(i%19===0)glow(ctx,sx,sy,r*7.6,r*5.4,cp,opacity*.65);
   }
  }
  if(silk||liquid){
   // Follow the artist's underlying folds without imposing a crosshatch on every silk.
   const n=liquid?16:8;
   for(let j=0;j<n;j++){
    const u=j/n, op=a*(.03+detail*.13)*(.57+.43*R(j+148)), d=(j%2?-1:1);
    const base=liquid?.68+u*.33:(y<.5?.19+.25*u:.59+.28*u);
    ctx.beginPath();
    for(let i=0;i<=52;i++){
     const r=i/52, arch=Math.sin(Math.PI*r), wv=(liquid?.032:.050)*Math.sin(7*r+u*8+ct+direction*.35*Math.cos(ct));
     const low=(liquid?.018:.048)*Math.cos((liquid?13:11)*r-ct+u*9)+d*(silk?.09:.019)*arch;
     const v=base+(wv+low)*(.61+.39*move);
     i?ctx.lineTo(r*w,v*h):ctx.moveTo(0,v*h);
    }
    const g=ctx.createLinearGradient(0,0,w,0);
    g.addColorStop(0,rgba(cp,0));g.addColorStop(.19,rgba(j%3?c:hue,op));g.addColorStop(.63,rgba(cp,op*.59));g.addColorStop(1,rgba(hue,0));
    ctx.lineWidth=Math.max(.33,q*(.00066+.00034*R(j+81)));ctx.strokeStyle=g;ctx.stroke();
   }
  }
  return Math.min(1,a*gain);
 }
 const finishBuffers=new WeakMap();
 function finishTarget(ctx,w,h){
  if(typeof document==='undefined')return null;
  let buf=finishBuffers.get(ctx);
  if(!buf){const canvas=document.createElement('canvas');buf={canvas,ctx:canvas.getContext('2d')};finishBuffers.set(ctx,buf);}
  if(buf.canvas.width!==w)buf.canvas.width=w;if(buf.canvas.height!==h)buf.canvas.height=h;
  return buf;
 }
 function draw(ctx,w,h,phase,conf,patternOnly=false){
 const photographic=conf.kind==='cinematic';
 const enhanced=conf.remaster!==false&&conf.kind!=='media'&&conf.kind!=='weather'&&!photographic;
 const rand=enhanced?weather.random:classicRand;
 const flow=conf.flow??(phase-Math.floor(phase)), rate=conf.fallRate??1;
 const U={glow,rgba,rand,flow,fall:(i,passes,seed)=>weather.fall(flow,rate,i,passes,seed)};
 const t=(phase-Math.floor(phase))*TAU,c=hex(conf.accent),q=Math.min(w,h),b=hex(conf.bg);
 const photoSettings=photographic?catalog.options(conf,t):null;
 let a=conf.strength/100;
 if(!patternOnly){
 const bg=ctx.createLinearGradient(0,0,w*.8,h);
 bg.addColorStop(0,rgba(b.map(v=>Math.min(v*1.17+3,255)),1));bg.addColorStop(.56,conf.bg);bg.addColorStop(1,rgba(b.map(v=>v*.53|0),1));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 if(conf.kind==='media')catalog.renderMedia(ctx,w,h,conf);
 if(photographic)cinematic.drawPhoto(ctx,w,h,t,conf,photoSettings);
 }
 ctx.save();ctx.globalCompositeOperation='screen';
 const drawKind=(dst,color,level,l)=>l.kind==='weather'?weather.render(dst,w,h,t,color,level,l,U,catalog.options,catalog.arrange):l.kind==='radiance'?radiance.render(dst,w,h,t,color,level,l,U,catalog.options,catalog.arrange):l.kind==='studio'?texture.scene(dst,w,h,t,color,level,l,U,catalog.options,catalog.arrange):l.kind==='worship-art'?worship.render(dst,w,h,t,color,level,l,U,catalog.options,catalog.arrange):catalog.render(dst,w,h,t,color,level,l,U);
 const lighting=enhanced?lightingFor(conf):null;
 if(enhanced&&!patternOnly){
  const warm=c[0]>c[2], hue=conf.second?hex(conf.second):warm?[198,46,123]:[80,79,239];
  a=finishLight(ctx,w,h,t,c,hue,a,conf,lighting,U);
 }
 if(photographic)cinematic.atmosphere(ctx,w,h,t,c,a,conf,U,photoSettings);
 else if(conf.kind&&conf.kind!=='media')drawKind(ctx,c,a,conf);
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
   glow(ctx,0,0,Math.max(w*.35,q*.3),q*(.085+r*.10),cc,a*(cool?.31:.32));
   if(enhanced&&j%2===0){
    const pos=Math.sin(t+r*4), warm=cc.map((v,i)=>Math.round(mix(v,c[i],.40)));
    glow(ctx,w*.18*pos,q*.049*Math.cos(t+j*.59),w*(.19+.07*r),q*(.020+.018*r),warm,a*(.26+.14*r));
   }
   ctx.restore();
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
     if(enhanced&&j%3===1){
      const x=w*(.47+.45*Math.cos(t+j*.50)), g=ctx.createLinearGradient(x-w*.29,0,x+w*.29,0);
      const white=c.map(v=>Math.round(.66*v+.34*255));
      g.addColorStop(0,rgba(c,0));g.addColorStop(.47,rgba(white,a*(.22+k*.58)));g.addColorStop(1,rgba(c,0));
      ctx.strokeStyle=g;ctx.lineWidth=q*(.0022+k*.0040);ctx.stroke();
     }
   }
 }
 if(conf.id==='gold'){
   const sx=w*(.27+.085*Math.cos(t)),sy=h*(-.07+.04*Math.sin(t));
   glow(ctx,sx,h*.16,w*.74,h*.76,c,a*.72);
   for(let j=0;j<13;j++){
     const ang=.35+j*.064+.04*Math.sin(t+j*.49),ex=sx+h*Math.cos(ang)*1.66,ey=sy+h*Math.sin(ang)*1.66;
     ctx.save();ctx.translate((sx+ex)/2,(sy+ey)/2);ctx.rotate(ang);glow(ctx,0,0,h*.88,q*(.024+rand(j)*.045),c,a*(.12+rand(j+13)*.25));
     if(enhanced&&j%3===0){
      const sx=h*.31*Math.sin(t+j*.38),cl=c.map((v,i)=>Math.round(mix(v,[255,223,141][i],.34)));
      glow(ctx,sx,0,h*.41,q*.017,cl,a*(.24+.23*Math.cos(t+j)));
     }
     ctx.restore();
   }
   glow(ctx,w*.88,h*.90,w*.66,h*.55,c,a*.15);
 }
 if(conf.id==='stars'){
   glow(ctx,w*(.66+.09*Math.cos(t)),h*.63,w*.69,h*.52,c,a*.25);glow(ctx,w*.17,h*(.26+.08*Math.sin(t)),w*.45,h*.52,[79,75,203],a*.23);
   if(enhanced){
    const x=w*(.57+.37*Math.sin(t)),y=h*(.15+.079*Math.cos(t));
    ctx.save();ctx.translate(x,y);ctx.rotate(-.19);glow(ctx,0,0,w*.39,h*.15,[121,128,249],a*.39);ctx.restore();
   }
   for(let j=0;j<156;j++){const f=j*5, p=rand(f+3)*TAU, x=w*(rand(f)+.018*Math.sin(t+p)),y=h*(rand(f+1)+.020*Math.cos(t-p)),sz=(.00052+rand(f+2)**3*.003)*q,max=(.10+rand(f+4)*.69),tw=.71+.29*Math.cos(t+p);ctx.fillStyle=rgba(c,a*tw*max);ctx.beginPath();ctx.arc(x,y,Math.max(.5,sz),0,TAU);ctx.fill();
   if(j%11===0)glow(ctx,x,y,sz*(enhanced?11:5)+1,sz*(enhanced?8:5)+1,c,a*(enhanced?.31:.16));}
 }
 if(conf.id==='orbit'){
   const cx=w*(.53+.05*Math.sin(t)),cy=h*(.51+.06*Math.cos(t));glow(ctx,cx,cy,w*.61,h*.76,c,a*.20);
   for(let j=0;j<14;j++){
    const k=j/13,rx=q*(.17+k*.80+.04*Math.sin(t+j*.5)),ry=rx*(.27+k*.29);ctx.save();ctx.translate(cx,cy);ctx.rotate(-.41+.15*Math.sin(t+k*2.7));const g=ctx.createLinearGradient(-rx,ry*.3,rx,-ry*.4);g.addColorStop(0,rgba(c,a*.025));g.addColorStop(.25,rgba(c,a*.19));g.addColorStop(.55,rgba(c,a*.04));g.addColorStop(.85,rgba(c,a*.34));g.addColorStop(1,rgba(c,a*.10));ctx.strokeStyle=g;ctx.lineWidth=Math.max(.65,q*(.0011+k*.0013));ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,TAU);ctx.stroke();
    if(enhanced&&j%3===0){
     for(let i=0;i<8;i++){
      const ang=t+1.32+j*.52+(i-.5*7)*.091;
      const op=a*(.31+k*.34)*Math.sin(Math.PI*i/7)**2;
      ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,ang-.068,ang+.068);
      ctx.strokeStyle=rgba(c,op);ctx.lineWidth=Math.max(.72,q*(.0022+k*.0020));ctx.stroke();
     }
    }
    ctx.restore();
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
 if(lighting?.[2]>0){const dim=Math.max(0,Math.min(1,(conf.shade??28)/28));glow(ctx,w*.50,h*.49,w*.69,h*.64,b.map(v=>Math.floor(v*.30)),dim*lighting[2]);}
 for(const f of conf.finishes||[]){
   const look=byId.get(f.id);if(!look||['media','cinematic'].includes(look.kind)||f.mix<=0)continue;
   const buf=finishTarget(ctx,w,h),color=hex(f.accent||look.accent),settings={...look,flow,fallRate:rate,overlay:true,remaster:conf.remaster,accent:f.accent||look.accent,second:f.second||look.second,customSecond:!!f.second&&f.second!==look.second,lookSettings:f.params};
   const pattern=dst=>{if(look.kind)drawKind(dst,color,.84,settings);
    else draw(dst,w,h,phase,{...settings,accent:f.accent||look.accent,strength:84},true);
   };
   if(buf){buf.ctx.clearRect(0,0,w,h);buf.ctx.save();buf.ctx.globalCompositeOperation='screen';pattern(buf.ctx);buf.ctx.restore();}
   ctx.save();ctx.globalCompositeOperation=Object.hasOwn(catalog.blendModes,f.blend)?f.blend:'screen';ctx.globalAlpha=Math.max(0,Math.min(100,f.mix))/100;
   const dx=w*(f.offset?.x||0)/100,dy=h*(f.offset?.y||0)/100;
   if(buf)ctx.drawImage(buf.canvas,dx,dy);
   else{ctx.translate(dx,dy);pattern(ctx);}
   ctx.restore();
 }
 texture.overlay(ctx,w,h,t,conf,U);
 extras.overlay(ctx,w,h,t,c,conf,U);
 if(conf.shade>0){const s=conf.shade/100;glow(ctx,w*.50,h*.50,w*.73,h*.66,[0,0,0],s*.85);}
 if(photographic)cinematic.scrim(ctx,w,h,conf,U,photoSettings);
 extras.drawTitle(ctx,w,h,c,conf,{glow,rgba});
 }
 function dimensions(x,y){const n=(v,f)=>{const a=Number(v);return Number.isFinite(a)&&a>0?Math.min(2560,Math.max(320,Math.round(a/2)*2)):f;};return [n(x,1920),n(y,1080)];}
 function banner(ctx,w,h,conf){extras.drawTitle(ctx,w,h,hex(conf.accent),conf,{glow,rgba});}
 return {looks,effects,draw,dimensions,banner};
})();
if(typeof module!=='undefined')module.exports=Engine;
