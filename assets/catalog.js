'use strict';
const CatalogStudio=(()=>{
const rows=typeof CatalogRows!=='undefined'?CatalogRows:require('./catalog-data.js');
const pack=typeof PackStudio!=='undefined'?PackStudio:require('./pack-looks.js');
const tau=2*Math.PI, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
const tones={
 honey:['#160e16','#f3c57f','#995234'],amber:['#0f1226','#ffc078','#456bd8'],glacier:['#071a2b','#a7e1ff','#537eb5'],
 ion:['#0a1021','#71e8f3','#504bd5'],spectrum:['#0c1025','#88cff6','#e671a4'],rose:['#201025','#ffc2b7','#a23d81'],
 emerald:['#091c19','#9ee0ba','#1d785e'],dawn:['#211222','#ffc58c','#925fbb'],pearl:['#1a1a29','#eee5df','#a899c6'],
 ink:['#080d23','#7ca5e0','#342275'],aqua:['#041c26','#80e3d9','#247dab'],magenta:['#210c2a','#f3a0e7','#643fbc'],
 purple:['#130c26','#cfacff','#6e3cc1'],shadow:['#100e18','#edbd84','#72518d'],smoke:['#15151c','#c6bdc8','#6b607b'],
 cranberry:['#240e21','#ffafb0','#86284c']
};
const specs={
 beam:['Number of beams','Beam width','Glow','Sweep','Spread','Animated bars, slats or beams with adjustable spacing and glow.'],
 ray:['Ray count','Ray width','Haze','Sway','Fan opening','Light rays that fan out from a moving source.'],
 silk:['Fold count','Ribbon width','Sheen','Drift','Bend','Flowing curves with layered satin highlights.'],
 atmos:['Cloud count','Cloud size','Diffusion','Drift','Lift','Slow layers of mist, haze or steam.'],
 particles:['Density','Particle size','Glow','Twinkle','Drift','Particles with adjustable density, motion and shimmer.'],
 rings:['Ring count','Radius','Glow','Orbit','Tilt','Luminous outlines and curves with independent size, glow and tilt.'],
 panel:['Panel size','Light spill','Roundness','Float','Depth','Layered shapes with individually adjustable light spill and depth.'],
 liquid:['Ripple count','Wavelength','Reflection','Current','Wave height','Animated surfaces with adjustable ripple spacing and distortion.'],
 grid:['Grid density','Cell size','Edge light','Travel','Warp','Patterns with editable spacing, lighting and animated perspective.'],
 wire:['Line density','Object size','Line glow','Rotation','Tilt','A rotating shape drawn with points or illuminated wire.'],
 cross:['Cross size','Beam width','Glow','Breathe','Height','Cross-shaped light with adjustable proportions and glow.'],
 frost:['Branch count','Branch length','Frost glint','Shimmer','Spread','Branching frost or foliage that catches the light.'],
 print:['Pattern density','Mark size','Ink softness','Offset drift','Overprint','Layered ink textures with adjustable print size and offset.'],
 nativity:['Detail density','Scene scale','Light spill','Shimmer','Composition','Original drawn seasonal art with editable composition and lighting.'],
 leaf:['Flake count','Flake size','Sheen','Drift','Spin','Metallic flakes that wander, turn and catch the light.']
};
// Labels reflect the part of each design being changed, not a generic preset UI.
const motifControls={
 focus:['Bar count','Bar thickness','Edge glow','Light drift','Center gap'],
 spectrum:['Curtain folds','Color-band width','Satin shine','Curtain drift','Fold depth'],
 gold:['Shaft count','Shaft width','Warm haze','Ray sway','Fan spread'],
 mist:['Mist pockets','Light-pool size','Mist softness','Float','Vertical spread'],
 threads:['Thread count','Thread thickness','Thread shine','Thread drift','Curve depth'],
 scan:['Number of trails','Trail width','Halo','Scan speed','Spacing'],
 double:['Beams per side','Beam width','Bloom','Sweep depth','Sweep angle'],
 slats:['Slat count','Slat width','Edges','Wave travel','Slat spread'],
 pinched:['Fold count','Silk width','Fold highlights','Fabric drift','Pinch depth'],
 satin:['Satin folds','Pleat width','Satin shine','Fold drift','Drape'],
 dual:['Ribbon count','Ribbon width','Color sheen','Flow','Curve height'],
 wave:['Wave detail','Feature size','Shimmer','Wave travel','Wave height'],
 caustic:['Caustic rows','Wavelength','Reflection','Water current','Surface distortion'],
 glass:['Detail density','Glass scale','Glass highlights','Glass drift','Distortion'],
 floor:['Grid density','Spacing','Reflections','Surface travel','Perspective depth'],
 columns:['Column count','Column width','Softness','Column drift','Column lift'],
 steam:['Plume count','Plume width','Steam softness','Rising drift','Lift'],
 bank:['Fog pockets','Fog-bank depth','Fog softness','Wind drift','Bank height'],
 pool:['Wave count','Wavelength','Pool reflections','Current','Wave height'],
 plasma:['Plasma strands','Field size','Energy glow','Field movement','Turbulence'],
 torus:['Torus bands','Torus radius','Glass glow','Ring orbit','Foreshortening'],
 arch:['Arch width','Light spill','Arch roundness','Arch drift','Shadow depth'],
 ellipse:['Outline count','Ellipse radius','Outline bloom','Float','Ellipse flattening'],
 portal:['Portal rings','Portal radius','Portal glow','Portal motion','Portal tilt'],
 dots:['Point density','Globe radius','Point glow','Rotation','Tilt'],
 cube:['Face subdivisions','Cube size','Edge glow','Cube spin','Cube tilt'],
 fan:['Fan rays','Fan blade width','Fan glow','Fan sway','Fan spread'],
 'halo-ring':['Halo rings','Halo radius','Aura','Halo drift','Halo tilt'],
 eclipse:['Corona rings','Eclipse radius','Corona brightness','Orbital sway','Ring tilt'],
 event:['Accretion bands','Horizon radius','Accretion glow','Disc orbit','Ellipticity'],
 planet:['Atmosphere rings','Planet radius','Atmospheric glow','Planet drift','Horizon angle'],
 embers:['Ember density','Ember size','Ember glow','Sparkle','Wind'],
 haze:['Fog density','Fog radius','Diffusion','Wind','Lift'],
 snow:['Flake density','Flake size','Snow sparkle','Twinkle','Snow drift'],
 fir:['Fir sprigs','Needle length','Needle highlights','Branch sway','Needle spread'],
 kaleido:['Snowflake branches','Crystal size','Ice glow','Spin','Branch spread'],
 hoar:['Crystal density','Crystal length','Frost shine','Shimmer','Branch spread'],
 baubles:['Bauble count','Ornament scale','Ornament glow','Swing','Light placement'],
 star:['Starfield density','Star scale','Star halo','Star shimmer','Star height'],
 annunciation:['Engraving detail','Figure scale','Scene lighting','Sky shimmer','Figure placement'],
 shepherds:['Engraving detail','Figure scale','Star glow','Sky shimmer','Figure placement'],
 chalk:['Chalk density','Chalk fleck size','Chalk softness','Smear movement','Second-pass offset'],
 slits:['Slit count','Slit width','Ink softness','Slit drift','Slit height'],
 riso:['Print density','Dot size','Ink opacity','Registration drift','Second-pass offset'],
};
const fallLayout={label:'Arrangement',key:'layout',value:0,options:['Original','Mirror left to right']};
const layoutControl={label:'Arrangement',key:'layout',value:0,tip:'Flip or rotate the design without changing the framing or title.',options:['Original','Mirror left to right','Mirror top to bottom','Rotate half turn']};
const tips={
 bottom:['How far the glow reaches inward.','How gradually the glow fades into the backdrop.','How much the glow brightens and dims.','How far the brightest point moves along the edge.','Which edge the glow starts at.'],
 hidden:['The size of the shape hiding the light.','How far the light spills around the panel.','How rounded the panel corners are.']
};
const idFor=name=>'catalog-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
const edges=['Bottom','Top','Left','Right'];
const edgespec=['Height','Softness','Breathe','Sway','Edge','A soft wash of light fading in from a selectable edge.'];
const cats=['Media',...pack.categories,...rows.map(r=>r[0])];
const media={id:'your-video',name:'Your video',category:'Media',kind:'media',detail:'Use a video file from this device. It is not uploaded.',bg:'#12101b',accent:'#edc88e',strength:70};
const looks=[media,...rows.flatMap(([category,block])=>block.trim().split('\n').map(line=>{
 const [name,kind,motif,tone,defaultText]=line.split('|'), [bg,accent,second]=tones[tone], defaults=defaultText.split(',').map(Number);
 const spec=(kind==='edge'?edgespec:specs[kind]), labels=motif==='hidden'?['Panel','Spill','Roundness']:((kind==='edge'?null:motifControls[motif])||spec.slice(0,5));
 const detail=motif==='hidden'?'A panel with light spilling out from behind it.':motif==='bottom'?'A soft glow that fades in from the bottom or another edge.':spec[5];
 return {id:idFor(name),name,category,kind,motif,tone,bg,accent,second,defaults,detail,strength:75,
  controls:labels.map((label,i)=>({label,tip:(tips[motif]||[])[i]||('Adjust '+label.toLowerCase()+' for '+name+'.'),key:'v'+i,value:defaults[i],discrete:i===0&&!['edge','cross'].includes(kind)&&(kind!=='panel'||motif==='fins'),options:kind==='edge'&&i===4?edges:null})).concat(kind==='edge'||motif==='hidden'?[]:['snow','embers','window'].includes(motif)?[fallLayout]:[layoutControl])};
})),...pack.looks];
const byId=new Map(looks.map(o=>[o.id,o]));
const blendModes={'screen':'Screen','lighter':'Add light','soft-light':'Soft light','source-over':'Normal','multiply':'Multiply'};
const shapes={
 prism:['Facet scale','Pattern height','Facet brightness','Prism drift'],
 sky:['Starfield scale','Sky placement','Starlight','Sky drift'],
 cloth:['Fabric scale','Drape height','Fabric sheen','Fabric sway'],
 weather:['Scene scale','Scene height','Weather highlights','Weather drift'],
 worship:['Artwork scale','Artwork position','Artwork glow','Artwork drift'],
 waterfx:['Water pattern scale','Water level','Reflection brightness','Ripple drift'],
 fogfx:['Smoke volume','Fog height','Haze brightness','Smoky drift'],
 lightfx:['Beam scale','Beam height','Beam brightness','Light sway'],
 bannerfx:['Banner scale','Banner height','Banner shine','Banner drift'],
 ambient:['Pattern scale','Pattern height','Pattern brightness','Pattern drift']
};
const legacyControls=[
 {label:'Look scale',key:'v0',value:50,tip:'Change the pattern’s scale without resizing the canvas.'},
 {label:'Vertical bias',key:'v1',value:50,tip:'Move the pattern up or down.'},
 {label:'Light output',key:'v2',value:75,tip:'Adjust the amount of light generated by this look.'},
 {label:'Lateral drift',key:'v3',value:0,tip:'Let the pattern sway gently side to side.'}
];
function controlsFor(l){
 if(l.controls)return l.controls;
 const labels=shapes[l.style]||(l.category==='Stars'?shapes.sky:l.category==='Nature'?shapes.weather:l.category==='Worship'?shapes.worship:shapes.ambient);
 return legacyControls.map((c,i)=>({...c,label:labels[i]})).concat(['rain-on-glass','snowfall'].includes(l.id)?fallLayout:layoutControl,l.style==='prism'?[
   {label:'Mirror segments',key:'segments',value:0,options:['Preset default','6','8','10','12','16','20','24']}
 ]:[]);
}
const mirrorSegments=[0,6,8,10,12,16,20,24];
function arrange(ctx,w,h,layout){
 if(!layout)return;
 if(layout&1){ctx.translate(w,0);ctx.scale(-1,1);}
 if(layout&2){ctx.translate(0,h);ctx.scale(1,-1);}
}
function options(conf,t){
 const state=conf.lookSettings||{}, values={};
 for(const c of controlsFor(conf)){
  let v=state[c.key]===undefined?c.value:+state[c.key]; if(!Number.isFinite(v))v=c.value;
  if(c.options){values[c.key]=Math.round(clamp(v,0,c.options.length-1));continue;}
  if(state.auto&&!c.discrete){const amount=Number.isFinite(+state.amount)?clamp(+state.amount,0,100):30, rate=Number.isFinite(+state.rate)?clamp(Math.round(+state.rate),1,5):1;
   v+=amount*.45*Math.sin(t*rate+.47+(parseInt(c.key.slice(1),10)||0)*1.41);}
  values[c.key]=clamp(v,0,100)/100;
 }
 return values;
}
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const colors=(a,b,k)=>a.map((v,i)=>Math.round(mix(v,b[i],clamp(k))));
const spectral=[[120,136,255],[83,224,235],[147,244,193],[255,217,120],[254,147,139],[220,138,246]];
function render(ctx,w,h,t,c,a,l,U){
 if(l.kind==='pack-motion')return pack.render(ctx,w,h,t,c,a,l,U,options(l,t));
 const {glow,rgba,rand}=U, q=Math.min(w,h), m=l.motif, s=options(l,t), remaster=l.remaster!==false;
 let [d,z,b,f,k]=[s.v0,s.v1,s.v2,s.v3??0,s.v4??0];
 const accent2=hex(l.second), accentAt=j=>l.tone==='spectrum'&&!l.customSecond?colors(c,spectral[j%spectral.length],.76):colors(c,accent2,.72*(.5+.5*Math.sin(j*2.13)));
 const se=[...l.id].reduce((n,v)=>(n*31+v.charCodeAt(0))|0,7);
 const R=i=>rand(se+i*769), p=t+R(0)*tau, spin=t+R(2)*tau, A=clamp(a), n=1+Math.round(d*13);
 const cx=w*(.5+.077*f*Math.sin(p)),cy=h*(.51+.085*f*Math.cos(p)), qstroke=Math.max(.55,q*.0015);
 const sinFolds=(x,r,t,p)=>Math.sin(x*9.4+t*2+r*4)*Math.sin(x*Math.PI)*(.77+.23*Math.cos(p));
 const line=(points,color,weight=1)=>{
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();
 };
 const dot=(x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,Math.max(.45,r),0,tau);ctx.fillStyle=col;ctx.fill();};
 const g=(x,y,rx,ry,col,op)=>{if(rx>0&&ry>0)glow(ctx,x,y,rx,ry,col,clamp(op));};
 const ellipse=(x,y,rx,ry,ang,col,width,start=0,end=tau)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,ang,start,end);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();};
 const path=(points,col)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=col;ctx.fill();};
 const rect=(x,y,width,height,round)=>{ctx.beginPath();if(typeof ctx.roundRect==='function')ctx.roundRect(x,y,width,height,Math.min(round,width*.5,height*.5));else ctx.rect(x,y,width,height);};
 if(!A)return;ctx.save();arrange(ctx,w,h,s.layout);
 switch(l.kind){
 case 'edge':{
  const edge=k, sideways=edge>=2,u=sideways?h:w,v=sideways?w:h;
  ctx.save();
  if(edge===0){ctx.translate(0,h);ctx.scale(1,-1);} else if(edge===2){ctx.translate(0,h);ctx.rotate(-Math.PI/2);}else if(edge===3){ctx.translate(w,0);ctx.rotate(Math.PI/2);}
  const range=v*(.07+d*.93), wave=1-b*.24+b*.24*Math.sin(t), gr=ctx.createLinearGradient(0,0,0,range);
  gr.addColorStop(0,rgba(c,A*.57*wave));gr.addColorStop(.18+z*.26,rgba(c,A*(.35-z*.20)*wave));gr.addColorStop(.76,rgba(accent2,A*(1-z)*.14));gr.addColorStop(1,rgba(c,0));
  ctx.fillStyle=gr;ctx.fillRect(0,0,u,range);
  g(u*(.5+f*.4*Math.sin(t)),0,u*(m==='chase'?.22:.70),range*(.70+z*.6),c,A*.72*wave);
  if(m==='gradient'||m==='wide')g(u*(.34-f*.20*Math.cos(t)),range*.2,u*.8,range,accent2,A*.42*wave);
  if(m==='sides'){const back=ctx.createLinearGradient(0,v,0,v-range*.5);back.addColorStop(0,rgba(c,A*.38*wave));back.addColorStop(1,rgba(c,0));ctx.fillStyle=back;ctx.fillRect(0,v-range*.5,u,range*.5);}
  ctx.restore();break;
 }
 case 'panel':{
  let x=cx,y=cy, ww=w*(.17+d*.69),hh=h*(.16+d*.48);
  if(m==='hidden'){x=w*.5;y=h*.5+mixin(t,h*.012);f=0;k=0;}
  if(m==='pillar'){ww=w*(.09+d*.26);hh=h*.97;}
  if(m==='slab'||m==='threshold'){y+=h*.12;hh=h*(.07+d*.21);}
  if(m==='arch'){ww=w*(.16+d*.46);hh=h*.90;y=h*.60;}
  if(m==='fins'){ww=w*.15;hh=h*.73;}
  const copies=m==='glass'?4:m==='fins'?Math.max(3,n-2):1;
  for(let j=copies-1;j>=0;j--){const xx=x+(j-(copies-1)*.5)*ww*(m==='fins'?.44:.08), yy=y-j*hh*.073;
   g(xx,yy,ww*(.52+z*.8),hh*(.61+z*1.1),accentAt(j),A*(.26+z*.57)*(copies>4?.48:1));
   rect(xx-ww/2,yy-hh/2,ww,hh,q*(m==='arch'?.09+b*.32:b*.21));
   ctx.save();ctx.globalCompositeOperation='source-over';
   const gr=ctx.createLinearGradient(xx-ww/2,yy-hh/2,xx+ww/2,yy+hh/2);
   gr.addColorStop(0,rgba(c,m==='hidden'?.055:.15+A*.2));gr.addColorStop(1,rgba(hex(l.bg),m==='hidden'?.98:.55+k*.28));
   ctx.fillStyle=gr;ctx.fill();ctx.restore();
   ctx.strokeStyle=rgba(accentAt(j),A*(m==='hidden'?.18:.34+z*.23));ctx.lineWidth=qstroke*(1+z);ctx.stroke();
   if(m==='scan'){const sy=yy+hh*.46*Math.sin(p);g(xx,sy,ww*.55,hh*.06,c,A*.65);}
  }break;
 }
 case 'beam':
 case 'ray':{
  const ray=l.kind==='ray',count=m==='scan'?1+Math.round(d*4):m==='double'?2+2*Math.round(d*3):n+(m==='tinsel'?19:0);
  let angle=ray?1.52:m==='laser'?.23:m==='bands'?0:m==='streak'?-0.45:m==='slats'?.24:Math.PI/2;
  if(m==='exposure'||m==='double'||m==='prism')angle=-.38;
  for(let j=0;j<count;j++){const v=count===1?.5:j/(count-1),jitter=(R(j+3)-.5),pulse=.63+.37*Math.sin(p+j*.77);
   let xx=ray?w*(m==='fan'?.18:.51):w*(.5+(v-.5)*(.45+k*.87)), yy=ray?h*(m==='advent'?.85:m==='ice'?-.05:.1):h*(.49+jitter*.16), ang=angle+(ray?(v-.5)*(.21+k*2.38):jitter*.09);
   if(m==='bands')yy=h*(.055+v*.89);
   if(m==='focus')xx=w*(.5+(v<.5?-.30+v*.43:.09+(v-.5)*.43)*(.52+k*1.32));
   if(m==='double'){xx=w*(.5+(j%2===0?-1:1)*(.08+k*.12)+(Math.floor(j/2)-.5)*.032);ang+=(j%2)*(.43+k*.53);}
   if(m==='scan')xx=w*(.5+f*.36*Math.sin(p)+(j-(count-1)/2)*(.018+k*.096));
   xx+=f*w*(ray?.045:.105)*Math.sin(p+j*.33);ang+=f*.21*Math.sin(t+j*.47);
   if(m==='tinsel'){xx=w*(.5+(R(j+1)-.5)*(.3+k*.94));yy=h*R(j+73);ang+=jitter*.9;}
   const rx=ray?q*(.75+k*.52):m==='tinsel'?q*(.08+.28*R(j+15)):Math.max(w,h)*.80;
   ctx.save();ctx.translate(xx,yy);ctx.rotate(ang);
   const ww=q*(.007+z*(ray?.10:.16))*(.75+.5*R(j+59));
   g(ray?rx*.65:0,0,rx,ww*(1+b*1.85),accentAt(j),A*pulse*(ray?.20:.28)*(1+b*.28));
   g(ray?rx*.57:0,0,rx*.91,Math.max(q*.001,ww*(.14+(1-b)*.35)),c,A*pulse*(.16+z*.8));
   ctx.restore();
  }break;
 }
 case 'silk':{
  const v=m==='dune'?1:0, vertical=m==='spectrum'||m==='threads'||m==='emerald';
  const ny=vertical?w:h,nx=vertical?h:w;
  const calm=remaster?(['catalog-pearl-satin','catalog-velvet-night','catalog-scrim-layers','catalog-aurora-fields'].includes(l.id)?.73:.87+.11*R(81)):1;
  const fold=remaster?.77+.43*R(81):1, slope=remaster?R(92)-.5:0;
  ctx.save();if(vertical){ctx.translate(w,0);ctx.rotate(Math.PI/2);}
  for(let j=0;j<n+3;j++){
   const r=j/(n+2), y=ny*(m==='midnight'?.25+r*.65:.18+r*.68), bend=q*(.027+k*.39), slip=(m==='linear'?0:1), lineWidth=q*(.002+z*(m==='threads'?.033:v?.025:.119));
   const grad=ctx.createLinearGradient(0,0,nx,0), co=m==='dual'&&j%2?accent2:accentAt(j);
   grad.addColorStop(0,rgba(co,m==='scrim'?A*.17:0));grad.addColorStop(.19,rgba(co,A*(.25+b*.28)));grad.addColorStop(.55,rgba(co,A*(.18+b*.21)));grad.addColorStop(.83,rgba(co,A*.33));grad.addColorStop(1,rgba(co,0));
   const pts=[], divisions=remaster?54:35;for(let i=0;i<=divisions;i++){const x=i/divisions, pinch=m==='pinched'?(.16+Math.abs(x-.52)*1.7):1;
    const secondary=remaster?.23*f*bend*sinFolds(x,r,t,p):0;
    pts.push([x*nx,y+Math.sin(x*tau*(m==='wave'?1.24:.72)*fold+j*.66+f*Math.sin(p)*2*calm)*bend*pinch*(.7+.2*slip)+f*bend*.29*calm*Math.cos(p+j*.27)+slip*ny*(x-.5)*((m==='ribbon'?.45:.17)+slope*.12)+secondary]);}
   line(pts,grad,lineWidth*(.78+b*.45));
   if(!v){
    const sheen=b*clamp((b-.10)/.27),shine=ctx.createLinearGradient(0,0,nx,0);
    shine.addColorStop(0,rgba(c,0));shine.addColorStop(.37,rgba(c,A*sheen*.34));shine.addColorStop(.69,rgba(c,A*sheen*.20));shine.addColorStop(1,rgba(c,0));
    line(pts.map(([x,y])=>[x,y-lineWidth*.29]),shine,Math.max(qstroke,lineWidth*.13));
    if(remaster&&j%3===0&&sheen>.04){
     const hi=ctx.createLinearGradient(0,0,nx,0), shift=.06*Math.sin(p+j*.29), tint=colors(c,accent2,.65);
     hi.addColorStop(0,rgba(tint,0));hi.addColorStop(.22+shift,rgba(tint,A*sheen*.20));hi.addColorStop(.63+shift,rgba(c,A*sheen*.36));hi.addColorStop(1,rgba(c,0));
     line(pts.map(([x,y],i)=>[x,y+lineWidth*(.23+.22*Math.cos(i/divisions*Math.PI+r))]),hi,qstroke*.72);
    }
   }
  }ctx.restore();break;
 }
 case 'atmos':{
  const columns=m==='columns'||m==='steam', bank=m==='bank', count=n+4;
  if(m==='sky')g(cx,h*.36,w*.54,h*.71,c,A*.47);
  for(let j=0;j<count;j++){
   const r=j/(count-1), drift=Math.sin(p+j*.91), x=w*(.08+r*.84+f*drift*.16), y=h*((bank?.72:m==='sky'?(.29+Math.abs(r-.5)*.67):.25+r*.42)+k*.15*Math.cos(j)+f*.13*Math.cos(p+j*.72));
   const rx=q*(.13+z*(columns?.39:.78))*(.57+R(j+12)*.8),ry=q*(.12+z*(columns?.80:bank?.39:.58));
   ctx.save();ctx.translate(x,y);ctx.rotate(columns?.19*drift:-.35+f*.33*drift);g(0,0,rx,ry,accentAt(j),A*(.12+b*.25)*(.66+.34*Math.cos(t+j*.91)));ctx.restore();
   if(m==='mist'&&j%2===0)g(x,y,q*(.02+z*.085),q*(.02+z*.085),c,A*.35);
  }break;
 }
 case 'particles': case 'leaf':{
  const leaf=l.kind==='leaf', curtain=m==='curtain'||m==='wave'||m==='twinkle', count=10+Math.round(d*(leaf?82:155)), cols=3+Math.round(d*16), rws=Math.ceil(count/cols);
  if(m==='deep'||m==='veil'||m==='midnight'||m==='embers')g(cx,cy,w*.65,h*.57,accent2,A*.40);
  for(let j=0;j<count;j++){const v=R(j*5), xx=curtain?((j%cols)+.5)/cols:v, yy=curtain?(Math.floor(j/cols)+.5)/rws:R(j*5+1);
   const pulse=(1-f*.73)+f*.73*(.5+.5*Math.sin(t*(j%3+1)+R(j*5+2)*tau));
   const x=w*(xx+k*.05*Math.sin(p+j*.51)), y=(m==='snow'||m==='embers')?h*(U.fall(j,1+j%3,yy)*1.62-.31):h*(yy+k*(m==='wave'?.14:.047)*Math.sin(p+(j%cols)*.45+j*.035));
   const r=Math.max(.5,q*(.0009+z*(leaf?.032:.011)*(.20+R(j*5+4)**2))),co=m==='embers'&&j%2?[226,231,253]:accentAt(j),alpha=A*pulse*(.20+.64*v);
   if(j%3===0)g(x,y,r*(2+b*4),r*(2+b*4),co,alpha*b*.36*clamp((b-.10)/.30));
   if(leaf){ctx.save();ctx.translate(x,y);ctx.rotate(j+k*2.8*Math.sin(p+j));path([[-r,0],[-r*.22,-r*.53],[r,-r*.23],[r*.45,r*.60]],rgba(co,alpha*.88));ctx.restore();}
   else {dot(x,y,r,rgba(co,alpha));if(remaster&&m==='deep'&&j%17===0){
    const drift=f*q*.026*Math.sin(t+j);
    g(x+drift,y,r*7.4,r*2.8,accent2,alpha*.55);
    dot(x+drift,y,r*.91,rgba(c,alpha*.83));
   }if((m==='glitter'||m==='snow'||m==='twinkle')&&j%7===0){line([[x-r*2.5,y],[x+r*2.5,y]],rgba(co,alpha*.66),qstroke);line([[x,y-r*2.5],[x,y+r*2.5]],rgba(co,alpha*.66),qstroke);}}
  }break;
 }
 case 'rings':{
  const ringN=['eclipse','planet','ellipse','arc','halo','halo-ring','horizon'].includes(m)?Math.max(1,Math.round(d*5)):n,
   rad=q*(.13+z*.64), low=m==='horizon'||m==='planet', x=cx,y=low?h*(.94+.085*f*Math.cos(p)):cy;
  g(x,y,rad*(1.24+b*.62),rad*(1.03+b*.71),accent2,A*(m==='eclipse'?.72:.20+b*.38));
  if(['eclipse','planet','orb','torus'].includes(m)){
   ctx.save();ctx.globalCompositeOperation='source-over';
   const gg=ctx.createLinearGradient(x-rad*.58,y-rad*.66,x+rad*.80,y+rad);
   gg.addColorStop(0,rgba(c,m==='orb'?.61:m==='torus'?.26:.49));gg.addColorStop(.55,rgba(hex(l.bg),m==='orb'?.39:.97));gg.addColorStop(1,rgba(hex(l.bg),1));
   dot(x,y,rad*.73,gg);ctx.restore();
  }
  for(let j=0;j<ringN;j++){
   const v=ringN<2?.39:j/(ringN-1),rr=rad*(low?.88+v*.23:m==='orb'?.73+v*.05:.44+v*.9)+rad*f*.035*Math.sin(t+j*.46),flat=m==='ellipse'||m==='torus'?.27+k*.60:m==='horizon'?.35:m==='event'?.48+k*.39:.68+k*.31,
    tilt=(k-.47)*.52+f*.21*Math.sin(p+j*.25),start=m==='arc'?-.91+f*.48*Math.sin(t):m==='echo'?-.62+j*.03:0,end=m==='arc'?start+3.8:m==='echo'?5.49:tau,
    co=accentAt(j), op=A*(.38-(ringN>4?v*.16:0));
   ellipse(x,y,rr,rr*flat,tilt,rgba(co,op*b*.34),qstroke*(2+b*9),start,end);
   ellipse(x,y,rr,rr*flat,tilt,rgba(c,op),qstroke*(1+(1-b)*1.8),start,end);
  }break;
 }
 case 'liquid':{
  const vertical=m==='curtain', floor=m==='floor', nw=vertical?h:w,nh=vertical?w:h;
  ctx.save();if(vertical){ctx.translate(w,0);ctx.rotate(Math.PI/2);}
  const count=n+3;
  for(let j=0;j<count;j++){
   const v=j/(count-1), bb=floor?nh*(.45+v*v*.6):nh*(.08+v*.84), amt=q*(.014+k*.21)*(floor?.24+v*.84:.68), pts=[];
   for(let i=0;i<=47;i++){const u=i/47, ax=(.7+z*2.8)*(m==='glass'?1.3:1);
    const wave=Math.cos(u*tau*ax+j*.63+f*1.9*Math.sin(p))*Math.sin(u*5-j*.54+f*1.7*Math.cos(p));
    pts.push([u*nw,bb+amt*(wave+(m==='caustic'||m==='plasma'?.63: .20)*Math.sin(u*tau*ax*.4+j*.7+f*1.8*Math.cos(p+j*.21)))]);}
   const width=q*(.003+b*(m==='plasma'?.085:.042));line(pts,rgba(accentAt(j),A*(.14+b*.16)),width);
   line(pts,rgba(c,A*(m==='caustic'?.46:.29)),qstroke*(1+(1-b)*1.6));
  }ctx.restore();break;
 }
 case 'grid':{
  const count=3+n, shape=m==='wall'||m==='mosaic'||m==='checker'||m==='ramp'||m==='glass', floor=m==='floor'||m==='corridor';
  const xx=w/(count-1), yy=h/(count-1);
  if(floor){const horizon=h*((m==='corridor'?.45:.36)+(k-.5)*.22);
   for(let j=0;j<count*2;j++){const ratio=j/(count*2-1), x=(ratio-.5)*w*(1.1+z*2.1)+cx;
    line([[cx+(x-cx)*.025,horizon],[x,h]],rgba(c,A*(.18+b*.31)),qstroke*(1+b));
    if(m==='corridor')line([[cx+(x-cx)*.025,horizon],[x,0]],rgba(accent2,A*.34),qstroke);}
   for(let j=0;j<count;j++){const ratio=j/count,zx=(ratio+f*.025*Math.sin(t+j*.3))**2;
    line([[0,horizon+h*.65*zx],[w,horizon+h*.65*zx]],rgba(c,A*(.07+z*.28)),qstroke*(1+b));
    if(m==='corridor')line([[0,horizon-h*.52*zx],[w,horizon-h*.52*zx]],rgba(c,A*.21),qstroke);}
  } else if(shape){
   for(let j=0;j<count;j++)for(let i=0;i<count;i++){const x=i*xx, y=j*yy, wave=Math.sin(p+i*.49+j*.75), skip=m==='checker'&&((i+j)%2===0);if(skip)continue;
    const scale=.25+z*.73,tone=m==='ramp'?accentAt(i+j):accentAt(i+2*j);
    const check=remaster&&m==='checker', surf=check?f*Math.sin(t*2+i*.33-j*.41):0;
    ctx.save();ctx.translate(x+(j%2&&m==='wall'?xx*.5:0)+(check?xx*.21*surf:0),y+k*yy*.5*Math.sin(i*.7+f*pulsePhase(t)));ctx.rotate(m==='glass'||m==='checker'?wave*f*.22+.13*surf:0);
    ctx.fillStyle=rgba(tone,A*(.08+.22*b)*(.62+f*.38*wave));ctx.fillRect(-xx*.5,-yy*.5,xx*scale,yy*scale);
    ctx.strokeStyle=rgba(c,A*(.1+b*.25));ctx.lineWidth=qstroke;ctx.strokeRect(-xx*.5,-yy*.5,xx*scale,yy*scale);
    if(check){const xx0=-xx*.50,yy0=-yy*.50;line([[xx0,yy0+yy*scale*.86],[xx0,yy0],[xx0+xx*scale*.78,yy0]],rgba(accent2,A*(.2+surf*.16)*(.5+.5*b)),qstroke*.85);}
    ctx.restore();}
  } else {
   const lines=m==='moire'?count*2:count, warp=q*(.02+k*.19), grad=ctx.createLinearGradient(0,0,w,h);
   grad.addColorStop(0,rgba(c,A*(.22+b*.3)));grad.addColorStop(1,rgba(accent2,A*.25));
   for(let i=0;i<lines;i++){const v=i/(lines-1),p1=[],p2=[];
    for(let j=0;j<=28;j++){const u=j/28, off=warp*Math.sin(u*(1+z*2)*tau+v*7)*Math.cos(f*2*Math.sin(t)+v*5);
     p1.push([u*w,v*h+off]);p2.push([v*w+off*(m==='moire'?1.5:1),u*h]);}
    line(p1,grad,qstroke*(.58+b));if(m!=='moire'||i%2===0)line(p2,grad,qstroke*(.58+b));}
   if(m==='scan')g(w*(.5+f*.45*Math.sin(t)),h*.5,q*.13,h*.81,c,A*.49);
  }break;
 }
 case 'wire':{
  const rad=q*(.13+z*.42), a1=f*tau*Math.sin(t)*.49, a2=(k-.5)*1.7+f*.32*Math.cos(t);
  const p3=([x,y,z])=>{const u=x*Math.cos(a1)+z*Math.sin(a1),zz=-x*Math.sin(a1)+z*Math.cos(a1),v=y*Math.cos(a2)-zz*Math.sin(a2), dep=2.9+y*Math.sin(a2)+zz*Math.cos(a2);return [cx+u*rad*1.9/dep,cy+v*rad*1.9/dep];};
  const co=rgba(c,A*(.34+b*.44));g(cx,cy,rad*1.75,rad*1.60,accent2,A*b*.30);
  if(m==='cube'||m==='squares'){
   const layers=m==='cube'?1:Math.max(2,n);
   for(let j=0;j<layers;j++){const u=(1-j/(layers+.9))*1.33,
    vertices=Array.from({length:m==='cube'?8:4},(_,i)=>p3([(i&1?1:-1)*u,(i&2?1:-1)*u,m==='cube'?(i&4?u:-u):.33*Math.sin(p+j*.4)]));
    for(let i=0;i<vertices.length;i++)for(const k2 of [1,2,4])if((i^k2)>i&&(i^k2)<vertices.length)line([vertices[i],vertices[i^k2]],co,qstroke*(1+b*.8));
    if(m==='cube'){const divisions=2+Math.round(d*5); for(let i=1;i<divisions;i++){const x=-u+2*u*i/divisions;line([p3([x,u,u]),p3([x,-u,u])],rgba(c,A*.26),qstroke);}}
   }
  } else for(let j=0;j<n+3;j++){
   const th=(j/(n+2))*Math.PI, ring=[], meridian=[];
   for(let i=0;i<=32;i++){const al=i/32*tau;
    ring.push(p3([Math.sin(th)*Math.cos(al),Math.cos(th),Math.sin(th)*Math.sin(al)]));
    meridian.push(p3([Math.sin(al)*Math.cos(th),Math.cos(al),Math.sin(al)*Math.sin(th)]));}
   if(m==='dots')for(let i=0;i<32;i+=2)dot(...ring[i],qstroke*(1+b*2),co);
   else{line(ring,co,qstroke);line(meridian,rgba(accentAt(j),A*(.29+b*.34)),qstroke);}
  }break;
 }
 case 'cross':{
  const x=cx,y=h*(.50+(k-.50)*.29), hh=h*(.20+d*.62),ww=hh*(.36+z*.45), width=q*(.012+z*.100), wing=y-hh*.13, ag=A*(1-f*.29+f*.29*Math.sin(p));
  g(x,wing,ww*.92+b*q*.21,hh*.64+b*q*.21,c,ag*(.38+b*.47));
  if(m==='rays')for(let j=0;j<12;j++){const angle=j/12*tau+f*.08*Math.sin(t);ctx.save();ctx.translate(x,wing);ctx.rotate(angle);g(q*.35,0,q*.73,width*.41,accentAt(j),ag*.18);ctx.restore();}
  ctx.save();if(m==='silhouette')ctx.globalCompositeOperation='source-over';
  ctx.fillStyle=m==='silhouette'?rgba(hex(l.bg),.99):rgba(c,ag*(m==='glass'?.48:.85));
  ctx.fillRect(x-width/2,y-hh/2,width,hh);ctx.fillRect(x-ww/2,wing-width/2,ww,width);
  if(m==='glass'){ctx.strokeStyle=rgba(c,ag*.72);ctx.lineWidth=qstroke;ctx.strokeRect(x-width/2,y-hh/2,width,hh);ctx.strokeRect(x-ww/2,wing-width/2,ww,width);}
  ctx.restore();break;
 }
 case 'frost':{
  if(m==='window'){
   for(let i=0;i<90;i++){
    const px=w*(R(i)+.045*k*Math.sin(t+i)),py=h*(U.fall(i,1+i%2,R(i+283))*1.24-.12);
    dot(px,py,q*(.001+.006*z*R(i+992)),rgba(c,A*(.19+.53*b)));
   }
  }
  const leaves=m==='fir',center=m==='kaleido', win=m==='window', count=center?6+2*Math.floor(d*3):n+3;
  for(let j=0;j<count;j++){
   const xx=center?cx:w*(j+.5)/count, yy=center?cy:(win&&j%2===0?h*.93:h*.03), angle=center?j/count*tau+f*.22*Math.sin(t):((j%2?-1:1)*(.29+k*.50)+(win&&j%2===0?-Math.PI/2:Math.PI/2)+f*.24*Math.sin(p+j));
   const len=q*(.12+z*.55)*(center?1:.49+R(j+3)*.56), col=rgba(accentAt(j),A*(.39+b*.35+f*.10*Math.sin(t+j)));
   ctx.save();ctx.translate(xx,yy);ctx.rotate(angle);line([[0,0],[len,0]],col,qstroke*(leaves?1.4:1));
   const branches=4+Math.round(d*7);for(let i=0;i<branches;i++){const v=(i+1)/(branches+1),x=len*v, l2=len*(1-v)*(.26+k*.37);
     for(const s of [-1,1]){line([[x,0],[x+l2*.47,s*l2]],col,qstroke);if(!leaves)line([[x+l2*.24,s*l2*.51],[x+l2*.56,s*l2*.63]],col,qstroke*.74);}}
   g(len*.45,0,len*.51,len*.21,c,A*b*.31*clamp((b-.11)/.28));ctx.restore();
  }break;
 }
 case 'print':{
  const steps=6+Math.round(d*31), xx=w/(steps-1), yy=h/(steps-1);
  for(let j=0;j<steps;j++)for(let i=0;i<steps;i++){
   const x=i*xx+f*xx*.58*Math.sin(t+j*.16), y=m==='snow'?h*(U.fall(i,1+i%2,(j+R(i))/steps)*1.8-.4):j*yy, dist=Math.hypot((x-cx)/w,(y-cy)/h);
   const on=m==='riso'?Math.max(0,1-Math.abs(dist-.28)*5):m==='snow'?R(i*7+j*71)*.88: m==='chalk'?Math.max(0,1-Math.abs(y/h-.59+x/w*.24)*2.2):.50+.50*Math.sin(i*.42+j*.31+f*2*Math.sin(t));
   const rad=q/(steps)*(z*.66+.10)*(.22+on*.82), col=accentAt(m==='two'?i%2:i+j);
   if(m==='slits'){ctx.fillStyle=rgba(col,A*on*(.87-b*.46));ctx.fillRect(x,y,rad*(.51+b*.52),(rad+yy*.2)*(1+k));}
   else {dot(x,y,rad,rgba(col,A*on*(.82-b*.35)));dot(x+rad*k,y+rad*.44,rad*.59,rgba(accent2,A*k*on*.43*clamp((on-.31)/.28)*clamp((k-.06)/.22)));}
  }break;
 }
 case 'nativity':{
  const sc=.58+z*.83, x=cx,y=h*(.51+(k-.5)*.37), L=q*sc;
  g(x,y,L*.69,L*.63,c,A*b*.47);
  for(let i=0;i<10+n*7;i++){const xx=w*R(i*9+6),yy=h*R(i*9+7)*.74,blink=1-f*.42+f*.42*Math.sin(p+i*.43);dot(xx,yy,.6+L*.0023*R(i),rgba(c,A*.52*blink));}
  if(m==='baubles'){
   for(let j=0;j<n;j++){const xx=w*(j+1)/(n+1),yy=h*(.21+.52*R(j+31)+f*.036*Math.sin(p+j)),r=L*(.044+.051*R(j+38));
    line([[xx,0],[xx,yy]],rgba(c,A*.43),qstroke);g(xx,yy,r*1.12,r*1.12,accentAt(j),A*.7);ellipse(xx,yy,r,r,0,rgba(c,A*.77),qstroke);
    ellipse(xx,yy,r*.94,r*.39,.32,rgba(accent2,A*.79),qstroke*1.8);}
   break;
  }
  const sr=L*(m==='star'?.26:.098), sx=x+(m==='star'?0:L*.30),sy=y-(m==='star'?L*.025:L*.24);
  const star=[];for(let j=0;j<16;j++){const a2=j/16*tau-.5*Math.PI,zx=j%2?.16:j%4===0?1:.49;star.push([sx+Math.cos(a2)*sr*zx,sy+Math.sin(a2)*sr*zx]);}
  path(star,rgba(c,A*(.86+f*.13*Math.sin(t))));g(sx,sy,sr*1.8,sr*1.8,c,A*b*.57);
  if(m==='star')break;
  if(remaster&&m==='shepherds'){
   const drift=f*Math.sin(t+.43);
   g(w*(.63+.14*drift),h*.72,w*.48,h*.13,accent2,A*(.34+.09*drift));
   g(w*.22,h*(.12+.055*drift),w*.35,h*.21,accent2,A*.27);
  }
  const land=(base,amp,phase)=>Array.from({length:27},(_,i)=>[w*i/26,h*(base+amp*Math.sin(i*.41+phase)+amp*.44*Math.cos(i*.84+phase))]);
  ctx.save();ctx.globalCompositeOperation='source-over';
  for(let j=0;j<3;j++){const ls=land(.75+j*.09,.038+j*.016,j*1.37);path([...ls,[w,h],[0,h]],rgba(colors(hex(l.bg),accent2,.32-j*.09),.98));line(ls,rgba(c,A*b*.20),qstroke);}
  if(m==='gabriel'||m==='annunciation'||m==='shepherds'){
   const angel=m!=='shepherds';
   const figures=m==='gabriel'?[[x,y,1]]:[[x-L*.21,y,.91],[x+L*.21,y+L*.11,.72]];
   for(const [fx,fy,s] of figures){const u=L*s, wing=angel&&fx<=x;
    if(wing){for(let j=0;j<13;j++){const v=j/12;line([[fx-u*.028,fy],[fx-u*(.22+v*.09),fy-u*(.27-v*.41)],[fx-u*(.34-v*.21),fy+u*(v*.33-.11)]],rgba(c,A*(.48-v*.19)),qstroke);}}
    ellipse(fx,fy-u*.123,u*.065,u*.028,-.12,rgba(c,A*(angel?.72:.13)),qstroke);
    dot(fx,fy-u*.070,u*.036,rgba(c,A*.89));path([[fx-u*.020,fy-u*.04],[fx+u*.060,fy+u*.028],[fx+u*.128,fy+u*.250],[fx-u*.107,fy+u*.250]],rgba(c,A*.45));
    for(let j=0;j<10;j++){const v=j/9;line([[fx-u*.01,fy],[fx-u*.09+u*.205*v,fy+u*.244]],rgba(c,A*.56),qstroke*.74);}
    if(!angel)line([[fx+u*.13,fy+u*.25],[fx+u*.16,fy-u*.14],[fx+u*.19,fy-u*.16]],rgba(c,A*.78),qstroke*1.8);
   }
  }ctx.restore();break;
 }
 }
 ctx.restore();
}
const pulsePhase=t=>Math.sin(t)*2;
const mixin=(t,amp)=>Math.sin(t)*amp;
function renderMedia(ctx,w,h,config){
 const clip=config.clip;if(!clip?.video?.videoWidth||clip.video.readyState<2)return false;
 const v=clip.video,scale=(clip.fit==='contain'?Math.min:Math.max)(w/v.videoWidth,h/v.videoHeight),ww=v.videoWidth*scale,hh=v.videoHeight*scale;
 ctx.drawImage(v,(w-ww)/2,(h-hh)/2,ww,hh);
 if(clip.blend>0&&clip.head?.readyState>=2){
  ctx.save();ctx.globalAlpha=clip.blend;
  ctx.drawImage(clip.head,(w-ww)/2,(h-hh)/2,ww,hh);ctx.restore();
 }
 return true;
}
function clipTime(seconds,percentIn,percentOut,phase,reverse=false){
 if(!(seconds>0))return 0;
 const start=seconds*clamp(percentIn/100,0,.99), end=Math.max(start+Math.min(.04,seconds-start),seconds*clamp(percentOut/100,.01,1));
 const p=clamp(phase),t=mix(start,end,reverse?1-p:p);
 return Math.max(start,Math.min(seconds-.001,end-.001,t));
}
return {looks,categories:cats,byId,options,legacyControls,controlsFor,arrange,mirrorSegments,blendModes,render,renderMedia,clipTime};
})();
if(typeof module!=='undefined')module.exports=CatalogStudio;
