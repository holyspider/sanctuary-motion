'use strict';
// Original photographic plates. Every pose is sampled from a shared circular
// phase, so image movement and local atmosphere join without a cut or fade.
const CinematicStudio=(()=>{
 const TAU=2*Math.PI, clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
 const category='Cinematic / Realistic';
 const definitions=[
  ['cedar-morning','Cedar Morning','Sunlit cedar forest with thin morning haze between the trunks.','#17251e','#f9d7a1','#9fb89e','woods',.48,.52,44,34],
  ['stillwater-valley','Stillwater Valley','Quiet mountain water and slowly crossing ribbons of dawn mist.','#172631','#d1e2e2','#a2beca','lake',.51,.54,38,32],
  ['desert-mercy','Desert Mercy','High desert photographed at first light with flecks of warm drifting dust.','#251a24','#e9b284','#af8d9e','desert',.51,.53,38,28],
  ['midnight-tide','Midnight Tide','A dark coast, with moonlight playing along the water below.','#121c2b','#c9e0ff','#7d9db6','coast',.49,.55,40,32],
  ['winter-chapel','Winter Chapel','A snowbound chapel with gentle moving snow and softly lit windows.','#1a231f','#e5eef7','#e0b68b','snow',.50,.56,29,31],
  ['window-of-light','Window of Light','Soft daylight and suspended motes in a quiet stone sanctuary.','#211b25','#f1d9b2','#b4a0aa','chapel',.48,.51,34,35],
  ['waterfall-amen','Waterfall Amen','Soft water flowing down a shadowed gorge with a low veil of spray.','#122326','#d4e9e8','#a4cccc','falls',.51,.55,16,49],
  ['desert-night','Desert Night','Deep desert silhouettes below a slowly glinting wedge of night sky.','#121626','#dbe1ff','#7e9cc6','celestial',.53,.51,17,40],
  ['ember-candles','Ember Candles','A small amber flame flickers beside an old stone ledge.','#201813','#ffcc82','#da9465','candles',.51,.50,13,47],
  ['gilded-pigment','Gilded Pigment','Soft gold reflections move along the raised edge of deep textured pigment.','#21182b','#edca98','#b6a1d0','metallic',.48,.50,18,44],
  ['meadow-benediction','Meadow Benediction','Warm light grazes grasses and field flowers while pollen drifts past the edges.','#16241e','#f4d99e','#b6c79c','meadow',.51,.56,16,46],
  ['violet-silk','Violet Silk','Grazing highlights move over folds of dark violet cloth.','#21162c','#d9bdf7','#a495d2','silk',.49,.52,17,43]
 ];
 const file=id=>'cinematic/'+id+'.jpg';
 const paths=definitions.map(([key])=>file(key));
 const sizeLabels={snow:'Flake scale',coast:'Reflection width',falls:'Flow width',celestial:'Glint radius',candles:'Wick halo size',metallic:'Specular width',meadow:'Wind detail size',silk:'Sheen width'};
 const detailLabels={coast:'Reflection detail',falls:'Flow detail',celestial:'Star detail',candles:'Wick detail',metallic:'Glint detail',meadow:'Pollen detail',silk:'Fold detail'};
 const looks=definitions.map(([key,name,detail,bg,accent,second,scene,x,y,drift,amount])=>({
  id:'cinematic-'+key,key,name,detail,bg,accent,second,category,scene,anchor:[x,y],kind:'cinematic',strength:64,
  controls:[
   {key:'v0',label:'Camera drift',value:drift,tip:'Adjust the subtle, circular camera movement. No fade or bounce at the join.'},
   {key:'v1',label:sizeLabels[scene]||'Atmosphere width',value:45,tip:'Set the scale of the moving details without resizing the photo.'},
   {key:'v2',label:'Atmosphere light',value:amount,tip:'Adjust the strength of the extra light, fog, snow or reflections.'},
   {key:'v3',label:detailLabels[scene]||'Atmosphere detail',value:41,discrete:true,tip:'Change how many subtle details are visible.'},
   {key:'v4',label:'Lyric contrast',value:37,tip:'Darken the middle gradually for more readable lyrics.'},
   {key:'layout',label:'Photo framing',value:0,options:['Original','Bias left','Bias right','Bias up','Bias down'],tip:'Pan the crop rather than stretching the photo.'}
  ]
 }));
 const keys=new Set(definitions.map(l=>l[0])), photos=new Map();
 function load(look){
  if(look?.kind!=='cinematic')return Promise.resolve(null);
  if(!keys.has(look.key))return Promise.reject(Error('Unknown cinematic background.'));
  const cached=photos.get(look.key);
  if(cached)return cached.promise;
  if(typeof Image!=='function')return Promise.reject(Error('Cinematic backgrounds require a browser or the desktop app.'));
  const entry={image:null,promise:null};
  const image=new Image();
  image.decoding='async';
  entry.promise=new Promise((resolve,reject)=>{
   image.onload=()=>{if(!image.naturalWidth||!image.naturalHeight){
    photos.delete(look.key);reject(Error('This cinematic photo is invalid.'));return;
   }entry.image=image;resolve(image);};
   image.onerror=()=>{photos.delete(look.key);reject(Error('Could not load '+look.name+'. Reopen the app or check the cinematic folder.'));};
   image.src=file(look.key);
  });
  photos.set(look.key,entry);
  return entry.promise;
 }
 const loaded=l=>photos.get(l.key)?.image||null;
 function crop(w,h,iw,ih,t,look,p){
  // Cover at every aspect ratio, and protect the edges even at maximum drift.
  const base=Math.max(w/iw,h/ih),scale=base*(1.06+.054*p.v0),dw=iw*scale,dh=ih*scale;
  const [bx,by]=look.anchor, posX=[0,-.20,.20,0,0][p.layout]||0,posY=[0,0,0,-.20,.20][p.layout]||0;
  const phi=look.key.length*.71, mx=.22*p.v0*Math.sin(t+phi),my=.19*p.v0*Math.cos(t+phi);
  return [(w-dw)*clamp(bx+posX+mx),(h-dh)*clamp(by+posY+my),dw,dh];
 }
 const rgb=code=>[1,3,5].map(i=>parseInt(code.slice(i,i+2),16));
 const seedFor=key=>[...key].reduce((s,c)=>Math.imul(31,s)+c.charCodeAt(0)|0,41);
 const color=(c,a)=>'rgba('+c.join(',')+','+clamp(a)+')';
 const patchBuffers=new WeakMap();
 function foliage(ctx,image,dx,dy,dw,dh,t,p){
  if(typeof document==='undefined'||p.v2<=0)return;
  let patches=patchBuffers.get(ctx);
  if(!patches){patches=[];patchBuffers.set(ctx,patches);}
  const sw=image.naturalWidth,sh=image.naturalHeight;
  const zones=[[.064,.53,.058,.301,.85],[.923,.53,.070,.337,2.10]];
  for(let i=0;i<zones.length;i++){
   const [x,y,rx,ry,ph]=zones[i];
   let patch=patches[i];
   if(!patch){const canvas=document.createElement('canvas');patch={canvas,ctx:canvas.getContext('2d')};patches[i]=patch;}
   const layer=patch.ctx;
   const destWidth=dw*rx*2,destHeight=dh*ry*2;
   const pw=Math.ceil(clamp(destWidth,24,576)),phgt=Math.ceil(clamp(destHeight,24,960));
   if(patch.canvas.width!==pw)patch.canvas.width=pw;
   if(patch.canvas.height!==phgt)patch.canvas.height=phgt;
   layer.clearRect(0,0,pw,phgt);
   layer.globalCompositeOperation='source-over';
   const sway=.48+.52*p.v1;
   const u=x-rx+.0058*sway*Math.sin(t+ph)+.0021*sway*Math.sin(2*t+ph*.91);
   const v=y-ry+.0025*sway*Math.cos(t+ph);
   layer.drawImage(image,sw*u,sh*v,sw*rx*2,sh*ry*2,0,0,pw,phgt);
   layer.save();layer.translate(pw*.5,phgt*.5);layer.scale(pw*.5,phgt*.5);
   layer.globalCompositeOperation='destination-in';
   const mask=layer.createRadialGradient(0,0,0,0,0,1);
   mask.addColorStop(0,'rgba(0,0,0,1)');mask.addColorStop(.62,'rgba(0,0,0,.94)');mask.addColorStop(1,'rgba(0,0,0,0)');
   layer.fillStyle=mask;layer.fillRect(-1,-1,2,2);layer.restore();
   ctx.globalAlpha=.24+.64*p.v2;
   ctx.drawImage(patch.canvas,dx+dw*(x-rx),dy+dh*(y-ry),destWidth,destHeight);
  }
  ctx.globalAlpha=1;
 }
 function drawPhoto(ctx,w,h,t,l,p){
  const image=loaded(l);
  if(!image)return;
  ctx.save();
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='medium';
  const pose=crop(w,h,image.naturalWidth,image.naturalHeight,t,l,p);
  ctx.drawImage(image,...pose);
  if(l.scene==='meadow')foliage(ctx,image,...pose,t,p);
  // Retain the actual photographic exposure. Only a subtle palette tint.
  ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.19;
  ctx.fillStyle=l.bg;ctx.fillRect(0,0,w,h);
  ctx.restore();
 }
 function waterfallPose(phase,offset){
  const path=phase+offset, age=path-Math.floor(path);
  return {age,mask:Math.sin(Math.PI*age)**2};
 }
 // Placement stays locked to the source photo, including on vertical and ultrawide crops.
 // The set pieces move independently of the subtle whole-frame camera orbit.
 function localAtmosphere(ctx,w,h,t,c,hue,opacity,l,U,p,R){
  const image=loaded(l),[left,top,iw,ih]=image?crop(w,h,image.naturalWidth,image.naturalHeight,t,l,p):[0,0,w,h];
  const size=.58+p.v1*.88,detail=3+Math.round(p.v3*19);
  const xy=(u,v)=>[left+u*iw,top+v*ih], ang=i=>t+TAU*R(i);
  const widthLimit=(y,h0)=>Math.max(.05,y*h0);
  const shine=(x,y,rx,ry,col,a)=>U.glow(ctx,...xy(x,y),widthLimit(rx,iw),widthLimit(ry,ih),col,a);
  function detailBand(x,y,rx,ry,rotation,col,brightness){
   ctx.save();ctx.translate(...xy(x,y));ctx.rotate(rotation);
   U.glow(ctx,0,0,widthLimit(rx,iw),widthLimit(ry,ih),col,brightness);ctx.restore();
  }
  switch(l.scene){
  case 'falls': {
   // Sub-frame wraps land at transparent regions of the falls, never a reset on screen.
   const streamX=.926,start=.085,fall=.79,streamWidth=.047;
   for(let i=0;i<detail;i++){
    const {age,mask}=waterfallPose(t/TAU,R(139+i));
    const x=streamX+(R(197+i)-.5)*streamWidth*size-.080*age, y=start+fall*age;
    const fine=.0023+.0046*R(271+i), length=.022+.047*R(310+i);
    shine(x,y,fine*size,length*size,i%4===0?hue:c,opacity*mask*(.18+.29*R(401+i)));
   }
   for(let i=0;i<3+Math.round(p.v3*4);i++){
    const theta=ang(495+i), v=.840+Math.sin(theta)*.035, u=streamX-.085+Math.cos(theta)*.075;
    shine(u,v,.15*size,.040*size,hue,opacity*(.13+.055*Math.cos(theta)));
   }
   break;
  }
  case 'celestial': {
   for(let i=0;i<detail;i++){
    const x=.61+R(209+i)*.34, y=.055+R(274+i)*.30, theta=ang(i+62), r=.0018+.0022*R(392+i);
    const soft=(.5+.5*Math.sin(theta*2))**3;
    shine(x+.012*Math.cos(theta),y+.003*Math.sin(theta),r*size,r*1.4*size,i%4===0?hue:c,opacity*(.11+.51*soft));
   }
   const glint=.57+.22*Math.cos(t)+.17*Math.sin(t*3-.6);
   shine(.83+.021*Math.cos(t),.185+.009*Math.sin(t),.032*size,.041*size,c,opacity*.34*glint);
   break;
  }
  case 'candles': {
   // One real wick in the plate, one independent flicker. Its light falls off
   // over the neighboring ledge; the quiet dark fabric of the image stays put.
   const x=.849,y=.530, phase=.31+t, sway=.0045*Math.sin(3*t+phase)+.0015*Math.sin(7*t+phase);
   const flicker=.57+.18*Math.sin(5*t+phase)+.14*Math.cos(7*t-phase)+.09*Math.sin(11*t+.42);
   shine(x+sway,y,.014*size,.037*size,c,opacity*flicker*.95);
   shine(x+sway,y+.021,.044*size,.068*size,hue,opacity*flicker*.37);
   const count=2+Math.round(p.v3*12);
   for(let i=0;i<count;i++){
    const u=.78+.18*R(921+i), v=.56+.17*R(940+i);
    const a=opacity*flicker*(.04+.045*R(i+991));
    shine(u,v,.016*size,.035*size,i%4?hue:c,a);
   }
   break;
  }
  case 'metallic': {
   // Offset fine, colored highlights over the gold edges rather than filling the frame.
   const line=[[[.018,.705],[.26,.951]],[[.64,.042],[.96,.249]],[[.058,.733],[.31,.976]],[[.77,.012],[.98,.205]]];
   for(let i=0;i<detail;i++){
    const [a,b]=line[i%line.length],ph=ang(i+28),progress=(.5+.5*Math.sin(ph));
    const x=a[0]+(b[0]-a[0])*progress+.022*(R(i+99)-.5);
    const y=a[1]+(b[1]-a[1])*progress+.027*(R(i+377)-.5);
    const strength=opacity*(.047+.20*(.5+.5*Math.cos(ph))**3);
    detailBand(x,y,(.017+.043*R(i+67))*size,.0064*size,.44, i%4===0?hue:c,strength);
   }
   break;
  }
  case 'meadow': {
   for(let i=0;i<detail;i++){
    const th=ang(122+i), edge=i%2?.866:.10, u=edge+(R(234+i)-.5)*.15+.033*Math.sin(th);
    const v=.36+.55*R(i+301)+.031*Math.cos(th+.37);
    if(i%3===0){
     detailBand(u,v,.051*size,.0097*size,-.37+.24*Math.cos(th),hue,opacity*(.16+.08*Math.sin(th)));
    }else{
     const r=.0036+.0036*R(i+467);
     shine(u+.011*Math.sin(th*2),v-.019*Math.cos(th*2),r*size,r*1.49*size,c,opacity*(.24+.26*Math.sin(th)**2));
    }
   }
   break;
  }
  case 'silk': {
   const folds=[[.14,.175,-.51],[.065,.785,.67],[.854,.802,-.47],[.916,.575,-.92]];
   const n=4+Math.round(p.v3*8);
   for(let i=0;i<n;i++){
    const [u,v,tilt]=folds[i%folds.length],ph=ang(803+i),x=u+.092*Math.cos(ph),y=v+.044*Math.sin(ph);
    detailBand(x,y,(.089+.075*R(i+256))*size,(.013+.011*R(i+589))*size,tilt,i%4===0?hue:c,opacity*(.089+.11*Math.cos(ph)**2));
   }
   break;
  }
  }
 }
 function atmosphere(ctx,w,h,t,c,level,l,U,p){
  const seed=seedFor(l.key),R=i=>U.rand(seed+7919*i);
  const q=Math.min(w,h), size=.66+.86*p.v1, n=3+Math.round(p.v3*18);
  const opacity=(.28+.72*level)*p.v2;
  const hue=rgb(l.second||l.accent), type=l.scene;
  const G=(x,y,rx,ry,col,o)=>U.glow(ctx,x,y,Math.max(.1,rx),Math.max(.1,ry),col,o);
  const wave=i=>t+TAU*R(i), frac=x=>x-Math.floor(x);
  if(opacity<=0)return;
  ctx.save();
  ctx.globalCompositeOperation='screen';
  localAtmosphere(ctx,w,h,t,c,hue,opacity,l,U,p,R);
  if(type==='lake'||type==='woods'||type==='desert'){
   const base=type==='lake'?.54:type==='woods'?.63:.74;
   const m=2+Math.round(p.v3*5);
   for(let i=0;i<m;i++){
    const p0=wave(i+16), x=w*(type==='desert'?.58+.36*R(i+38)+.09*Math.sin(p0):.02+.96*R(i+38)+.19*Math.sin(p0)),
     y=h*(base+(.11+.034*i)*Math.cos(p0)-.064*R(i+57));
    const rx=w*size*(.21+.20*R(i+277)),ry=q*size*(.016+.036*R(i+295));
    G(x,y,rx,ry,i%3?hue:c,opacity*(.115+.064*Math.cos(p0)));
   }
   if(type==='woods'){
    ctx.save();ctx.translate(w*.27,h*.13);ctx.rotate(.70+.07*Math.sin(t));
    G(w*.25,0,w*size*.51,q*size*.069,c,opacity*.14);ctx.restore();
   }
  }
  if(type==='coast'||type==='lake'){
   const base=type==='coast'?.63:.62,m=3+Math.round(p.v3*9);
   for(let i=0;i<m;i++){
    const z=i/(m-1),phi=wave(i+233), u=R(i+121);
    const x=w*((type==='coast'?(i%2?.65+.22*u:.12+.22*u):.29+.40*u)+(.043+.081*z)*Math.sin(phi));
    const y=h*(base+z*.27+.019*z*Math.sin(phi+.5));
    G(x,y,w*size*(.055+.17*z),q*size*(.0025+.007*z),i%3?c:hue,opacity*(.11+.075*Math.cos(phi)));
   }
  }
  if(type==='chapel'){
   const x=w*(.085+.041*Math.sin(t)), y=h*.37;
   ctx.save();ctx.translate(x,y);ctx.rotate(.61+.037*Math.cos(t));
   G(w*.18,0,w*size*.34,q*size*.079,c,opacity*.20);
   G(w*.21,q*.024,w*size*.41,q*size*.029,hue,opacity*.106);ctx.restore();
  }
  if(type==='snow'||type==='woods'||type==='desert'||type==='chapel'){
   const snow=type==='snow';
   for(let i=0;i<n*(snow?3:1);i++){
    const phi=wave(i+83), s=R(483+i), u=R(522+i);
    // Snow is recycled outside the image where it cannot be seen.
    const age=frac(t/TAU+R(i+982));
    const x=snow?w*(R(i+231)+.10*Math.sin(phi)):w*((type==='chapel'?.19:0)+(type==='chapel'?.64:1)*u+.055*Math.sin(phi));
    const y=snow?h*(-.07+1.14*age):h*((type==='desert'?.50:.17)+(type==='desert'?.39:.70)*s+.062*Math.cos(phi));
    const d=q*size*(.001+.0033*s*s)*(type==='chapel'?1.47:1),
     a=opacity*(.14+.36*s)*(snow?1:.66+.34*Math.cos(phi))*(type==='chapel'?1.25:1);
    const safe=1-.72*Math.exp(-(((x/w-.5)/.31)**2+((y/h-.50)/.25)**2));
    G(x,y,d*2.8,d*2.6,i%3?c:hue,a*safe);
    if(snow&&i%3===0){ctx.beginPath();ctx.arc(x,y,Math.max(.25,d*.44),0,TAU);ctx.fillStyle=color(c,a*safe);ctx.fill();}
   }
  }
  ctx.restore();
 }
 function scrim(ctx,w,h,l,U,p){
  if(p.v4>0)U.glow(ctx,w*.50,h*.48,w*.72,h*.66,[0,0,0],p.v4*.56);
 }
 return {category,looks,paths,load,loaded,crop,waterfallPose,drawPhoto,atmosphere,scrim};
})();
if(typeof module!=='undefined')module.exports=CinematicStudio;
