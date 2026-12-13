'use strict';
// Original photographic plates. Every pose is sampled from a shared circular
// phase, so image movement and local atmosphere join without a cut or fade.
const CinematicStudio=(()=>{
 const TAU=2*Math.PI, clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
 const category='Cinematic / Realistic';
 const definitions=[
  ['cedar-morning','Cedar Morning','Sunlit cedar forest with thin morning haze between the trunks.','#17251e','#f9d7a1','#9fb89e','woods',.48,.52,8,64],
  ['stillwater-valley','Stillwater Valley','Quiet mountain water and slowly crossing ribbons of dawn mist.','#172631','#d1e2e2','#a2beca','lake',.51,.54,7,60],
  ['desert-mercy','Desert Mercy','High desert photographed at first light with flecks of warm drifting dust.','#251a24','#e9b284','#af8d9e','desert',.51,.53,8,63],
  ['midnight-tide','Midnight Tide','A dark coast, with moonlight playing along the water below.','#121c2b','#c9e0ff','#7d9db6','coast',.49,.55,6,65],
  ['winter-chapel','Winter Chapel','A snowbound chapel with gentle moving snow and softly lit windows.','#1a231f','#e5eef7','#e0b68b','snow',.50,.56,5,63],
  ['window-of-light','Window of Light','Soft daylight and suspended motes in a quiet stone sanctuary.','#211b25','#f1d9b2','#b4a0aa','chapel',.48,.51,6,62],
  ['waterfall-amen','Waterfall Amen','Two ribbons of falling water hit the pool and send spray across the gorge.','#122326','#d4e9e8','#a4cccc','falls',.51,.55,0,84],
  ['desert-night','Desert Night','Deep desert silhouettes below a slowly glinting wedge of night sky.','#121626','#dbe1ff','#7e9cc6','celestial',.53,.51,6,65],
  ['ember-candles','Ember Candles','A small amber flame flickers beside an old stone ledge.','#201813','#ffcc82','#da9465','candles',.51,.50,4,76],
  ['gilded-pigment','Gilded Pigment','Soft gold reflections move along the raised edge of deep textured pigment.','#21182b','#edca98','#b6a1d0','metallic',.48,.50,6,68],
  ['meadow-benediction','Meadow Benediction','Warm light grazes grasses and field flowers while pollen drifts past the edges.','#16241e','#f4d99e','#b6c79c','meadow',.51,.56,5,74],
  ['violet-silk','Violet Silk','Grazing highlights move over folds of dark violet cloth.','#21162c','#d9bdf7','#a495d2','silk',.49,.52,4,71]
 ];
 const file=id=>'cinematic/'+id+'.jpg';
 const paths=definitions.map(([key])=>file(key));
 const sizeLabels={snow:'Flake scale',coast:'Reflection width',falls:'Flow width',celestial:'Glint radius',candles:'Wick halo size',metallic:'Specular width',meadow:'Wind detail size',silk:'Sheen width'};
 const detailLabels={coast:'Reflection detail',falls:'Flow detail',celestial:'Star detail',candles:'Wick detail',metallic:'Glint detail',meadow:'Pollen detail',silk:'Fold detail'};
 const durations={woods:14,lake:14,desert:16,coast:12,snow:13,chapel:14,falls:10,celestial:17,candles:12,metallic:10,meadow:14,silk:12};
 const looks=definitions.map(([key,name,detail,bg,accent,second,scene,x,y,drift,amount])=>({
  id:'cinematic-'+key,key,name,detail,bg,accent,second,category,scene,anchor:[x,y],kind:'cinematic',strength:64,loopSeconds:durations[scene],
  controls:[
   {key:'v0',label:'Camera drift',value:drift,tip:'Adjust the subtle, circular camera movement. No fade or bounce at the join.'},
   {key:'v1',label:sizeLabels[scene]||'Atmosphere width',value:45,tip:'Set the scale of the moving details without resizing the photo.'},
   {key:'v2',label:scene==='falls'?'Water & spray intensity':'Scene movement',value:amount,tip:scene==='falls'?'Make the falling water and impact spray stronger without moving the rocks.':'Set local motion independently of Camera drift. Lower it for quiet prayer or raise it for a brightly lit stage.'},
   {key:'v3',label:detailLabels[scene]||'Atmosphere detail',value:scene==='falls'?41:50,discrete:true,tip:'Change the amount of visible movement detail.'},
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
 // Normalized zones register to the photographed object, not to viewport pixels.
 // Each pass warps only its scene detail. The unwarped photograph remains underneath.
 const deformation={
  coast:[
   [.206,.843,.135,.075,.004,.025,.41,2],
   [.37,.807,.198,.082,.014,.018,1.22,2],
   [.72,.782,.209,.081,.012,.015,1.83,2],
   [.791,.859,.123,.060,.015,.019,2.16,2]
  ],
  lake:[
   [.27,.73,.24,.077,.007,.010,.3,2],
   [.74,.78,.23,.100,.009,.014,.95,2],
   [.39,.911,.27,.073,.012,.015,1.7,2]
  ],
  candles:[[.846,.538,.038,.078,.010,.0066,.85,4]],
  meadow:[
   [.078,.529,.062,.360,.015,.010,.84,1],
   [.916,.521,.070,.352,.018,.013,2.12,1]
  ],
  silk:[
   [.142,.142,.127,.120,.022,.016,.40,1],
   [.869,.761,.116,.191,.024,.019,1.81,1],
   [.734,.901,.171,.089,.021,.012,1.39,1]
  ]
 };
 function warpDetails(ctx,image,dx,dy,dw,dh,t,l,p){
  const zones=deformation[l.scene];
  if(!zones||typeof document==='undefined'||p.v2<=0)return;
  let patches=patchBuffers.get(ctx);
  if(!patches){patches=[];patchBuffers.set(ctx,patches);}
  const sw=image.naturalWidth,sh=image.naturalHeight,sway=(.50+.50*p.v1)*Math.min(1.28,p.v2*1.55);
  for(let i=0;i<zones.length;i++){
   const [x,y,rx,ry,ax,ay,ph,harmonic]=zones[i];
   let patch=patches[i];
   if(!patch){const canvas=document.createElement('canvas');patch={canvas,ctx:canvas.getContext('2d')};patches[i]=patch;}
   const layer=patch.ctx, destWidth=dw*rx*2,destHeight=dh*ry*2;
   const pw=Math.ceil(clamp(destWidth,24,704)),phgt=Math.ceil(clamp(destHeight,24,920));
   if(patch.canvas.width!==pw)patch.canvas.width=pw;
   if(patch.canvas.height!==phgt)patch.canvas.height=phgt;
   layer.clearRect(0,0,pw,phgt);
   layer.globalCompositeOperation='source-over';
   const theta=t*harmonic+ph;
   const u=clamp(x-rx+ax*sway*(.76*Math.sin(theta)+.24*Math.sin(theta+t+ph)),0,1-2*rx);
   const v=clamp(y-ry+ay*sway*(.82*Math.cos(theta+ph)+.18*Math.cos(theta+2*t)),0,1-2*ry);
   layer.drawImage(image,sw*u,sh*v,sw*rx*2,sh*ry*2,0,0,pw,phgt);
   layer.save();layer.translate(pw*.5,phgt*.5);layer.scale(pw*.5,phgt*.5);
   layer.globalCompositeOperation='destination-in';
   if(patch.w!==pw||patch.h!==phgt){
    const mask=layer.createRadialGradient(0,0,0,0,0,1);
    mask.addColorStop(0,'rgba(0,0,0,1)');mask.addColorStop(.49,'rgba(0,0,0,.98)');mask.addColorStop(1,'rgba(0,0,0,0)');
    patch.mask=mask;patch.w=pw;patch.h=phgt;
   }
   layer.fillStyle=patch.mask;layer.fillRect(-1,-1,2,2);layer.restore();
   ctx.globalAlpha=l.scene==='candles'?Math.min(1,p.v2*1.43):Math.min(.94,p.v2*1.29);
   ctx.drawImage(patch.canvas,dx+dw*(x-rx),dy+dh*(y-ry),destWidth,destHeight);
  }
  ctx.globalAlpha=1;
 }

 // Sample the actual waterfall plate and limit moving water to its two light
 // channels. The shape is fixed to the source; only water texture is advected.
 const waterfallMasks=new WeakMap();
 const waterfallBox=[.744,.075,.229,.804], waterGrid=[128,332], smooth=(a,b,v)=>{const z=clamp((v-a)/(b-a));return z*z*(3-2*z);};
 function waterBanks(y){
  return [.870-.093*y+.025*y*y,.926-.104*y+.024*y*y];
 }
 function waterTexture(image){
  let saved=waterfallMasks.get(image);
  if(saved)return saved;
  const [ox,oy,ow,oh]=waterfallBox,[w,h]=waterGrid,canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),owidth=image.naturalWidth,oheight=image.naturalHeight;
  ctx.drawImage(image,ox*owidth,oy*oheight,ow*owidth,oh*oheight,0,0,w,h);
  const input=ctx.getImageData(0,0,w,h).data, pix=ctx.createImageData(w,h), positions=new Float32Array(w*h);
  const H=512, N=128, textureA=new Float32Array(H*N),textureB=new Float32Array(H*N);
  const hash=(x,y,s)=>{
   let n=Math.imul(x+11,1597334677)^Math.imul(y+71,3812015801)^s;
   n=Math.imul(n^(n>>>15),2246822519);return ((n^(n>>>13))>>>0)/4294967296;
  };
  const noise=(u,v,a,b,s)=>{
   let x=Math.floor(u*a),y=Math.floor(v*b),fx=smooth(0,1,u*a-x),fy=smooth(0,1,v*b-y);
   const y0=y%b,y1=(y+1)%b;
   let r=hash(x,y0,s)*(1-fx)+hash(x+1,y0,s)*fx;
   let q=hash(x,y1,s)*(1-fx)+hash(x+1,y1,s)*fx;
   return r*(1-fy)+q*fy;
  };
  for(let j=0;j<H;j++)for(let i=0;i<N;i++){
   const u=i/N,v=j/H,k=j*N+i,a=noise(u,v,39,15,133),b=noise(u,v,11,31,1199),c=noise(u,v,79,43,753),d=noise(u,v,5,11,9831);
   textureA[k]=(a-.5)*.84+(b-.5)*.59+(d-.5)*.46;
   textureB[k]=(noise(u,v,32,18,1789)-.5)*.84+(c-.5)*.32+(noise(u,v,10,22,2127)-.5)*.46;
  }
  for(let j=0;j<h;j++){
   const y=oy+(j+.5)*oh/h,[b0,b1]=waterBanks(y);
   for(let i=0;i<w;i++){
    const x=ox+(i+.5)*ow/w,k=j*w+i,n=k*4,a=input[n]*.213+input[n+1]*.715+input[n+2]*.072;
    const width=.021+.021*clamp((y-.62)*5),d=Math.min(Math.abs(x-b0),Math.abs(x-b1));
    positions[k]=(1-smooth(width*.32,width*1.38,d))*smooth(62,154,a)*smooth(.09,.151,y)*(1-smooth(.800,.869,y));
   }
  }
  saved={ctx,canvas,pix,textureA,textureB,positions,N,H};waterfallMasks.set(image,saved);
  return saved;
 }
 function waterfallWater(ctx,image,pose,t,p){
  if(typeof document==='undefined'||p.v2<=0)return;
  const [left,top,dw,dh]=pose,[ox,oy,ow,oh]=waterfallBox,[w,h]=waterGrid;
  const {ctx:layer,canvas,pix,textureA,textureB,positions,N,H}=waterTexture(image);
  const phase=t/TAU,frame=pix.data, strength=p.v2*(.60+.4*p.v3);
  const cyc=(v,n)=>((v%n)+n)%n;
  for(let y=0;y<h;y++){
   // Noise cells become closer toward the bottom so the same texture appears
   // to accelerate down the rock rather than vertically scrolling the photo.
   const v=y/h, gravity=1.27*v-.35*v*v,
    ay=cyc((gravity-phase*3)*H,H),by=cyc((gravity*.89-phase*5+.17)*H,H),
    a0=Math.floor(ay),b0=Math.floor(by),af=ay-a0,bf=by-b0,a1=(a0+1)%H,b1=(b0+1)%H;
   for(let x=0;x<w;x++){
    const k=y*w+x,j=k*4,m=positions[k];if(m<.003){frame[j+3]=0;continue;}
    const xx=Math.floor(cyc(x+4*Math.sin(v*11+x*.16),N));
    const a=textureA[a0*N+xx]*(1-af)+textureA[a1*N+xx]*af,b=textureB[b0*N+xx]*(1-bf)+textureB[b1*N+xx]*bf;
    const crest=textureA[a0*N+Math.floor(xx*.37)]*.40;
    const d=a*1.05+b*.85+crest, high=d>0, amount=Math.abs(d)*(high?1.57:1.47);
    frame[j]=high?243:33;frame[j+1]=high?250:54;frame[j+2]=high?251:62;
    frame[j+3]=Math.round(255*clamp(m*strength*amount));
   }
  }
  layer.putImageData(pix,0,0);
  ctx.drawImage(canvas,left+ox*dw,top+oy*dh,ow*dw,oh*dh);
 }
 function drawPhoto(ctx,w,h,t,l,p){
  const image=loaded(l);
  if(!image)return;
  ctx.save();
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='medium';
  const pose=crop(w,h,image.naturalWidth,image.naturalHeight,t,l,p);
  ctx.drawImage(image,...pose);
  if(l.scene==='falls')waterfallWater(ctx,image,pose,t,p);
  else warpDetails(ctx,image,...pose,t,l,p);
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
  const wrap=x=>x-Math.floor(x),edge=x=>Math.min(1,Math.sin(Math.PI*x)**2*1.64);
  const widthLimit=(y,h0)=>Math.max(.05,y*h0);
  const shine=(x,y,rx,ry,col,a)=>U.glow(ctx,...xy(x,y),widthLimit(rx,iw),widthLimit(ry,ih),col,a);
  function detailBand(x,y,rx,ry,rotation,col,brightness){
   ctx.save();ctx.translate(...xy(x,y));ctx.rotate(rotation);
   U.glow(ctx,0,0,widthLimit(rx,iw),widthLimit(ry,ih),col,brightness);ctx.restore();
  }
  switch(l.scene){
  case 'falls': {
   const raw=t/TAU, fine=21+Math.round(p.v3*22);
   // Fast white threads, split across both actual channels in the plate.
   for(let i=0;i<fine;i++){
    const {age,mask}=waterfallPose(raw*(3+i%3),R(139+i));
    const v=.113+.704*age*age*.44+.704*age*.56,[near,far]=waterBanks(v),u=(i%3===0?near:far)+(R(197+i)-.5)*.027*size;
    const r=.00052+.00122*R(271+i), length=.012+.029*R(310+i)+.013*age;
    shine(u,v,r*size,length*size,i%5===0?hue:c,opacity*mask*(.26+.42*R(401+i)));
   }
   // Several offset plumes roll up and fan sideways from the same impact spot.
   // Individual droplets recycle off the visible plume, not the whole clip.
   const plumes=9+Math.round(p.v3*12);
   for(let i=0;i<plumes;i++){
    const {age,mask}=waterfallPose(raw*(2+i%2),R(490+i));
    const side=R(730+i)<.28?1:-1,
     u=.821+(R(599+i)-.5)*.061+side*age*(.068+.117*R(540+i)),
     v=.829-age*(.043+.085*R(609+i))+.037*age*age;
    shine(u,v,(.024+.064*age)*size,(.015+.041*age)*size,i%4===0?c:hue,opacity*mask*(.38+.24*R(653+i)));
   }
   for(let i=0;i<9;i++){
    const {age,mask}=waterfallPose(raw*(3+i%3),R(835+i)),
     u=.826-age*(.049+.111*R(894+i)),v=.825+.058*age+.020*R(964+i),
     r=(.012+.043*age)*size;
    detailBand(u,v,r,.0034+.0082*age,-.088+.234*(R(1024+i)-.5),i%3?c:hue,opacity*mask*(.36+.30*R(1071+i)));
   }
   const drops=13+Math.round(p.v3*26);
   for(let i=0;i<drops;i++){
    const {age,mask}=waterfallPose(raw*(6+i%4),R(1100+i)),
     vx=(R(1280+i)-.57)*.114,vy=.045+.057*R(1340+i);
    const u=.827+(R(1180+i)-.5)*.059+vx*age,v=.819-vy*age+.061*age*age;
    const r=.00085+.00195*R(1460+i);
    shine(u,v,r*size,r*2.15*size,i%4?hue:c,opacity*mask*(.42+.31*R(1510+i)));
   }
   // Broken ripple highlights sweep across the disturbed water, below lyrics.
   for(let i=0;i<12+Math.round(p.v3*12);i++){
    const {age,mask}=waterfallPose(raw*(2+i%3),R(1950+i)),u=.825-age*(.113+.245*R(2100+i)),
     v=.844+.077*R(2210+i)+age*.043;
    shine(u,v,(.009+.029*age)*size,(.0011+.0018*R(2340+i))*size,i%5===0?c:hue,opacity*mask*(.17+.29*R(2490+i)));
   }
   break;
  }
  case 'woods':
  case 'lake':
  case 'desert': {
   // Each bank advects in a single direction through a feathered scenic band.
   // Staggered overlapping lobes keep the bank present while its texture travels.
   const desert=l.scene==='desert',lake=l.scene==='lake';
   const n=7+Math.round(p.v3*11);
   const minX=desert?.34:-.24, reach=desert?.89:1.48;
   const bands=desert?[.710,.813]:lake?[.522,.589]:[.399,.565,.707];
   for(let i=0;i<n;i++){
    const k=i%bands.length,i0=R(i+833),i1=R(i+931), a=wrap(t/TAU+(i+.3*i0)/n);
    const u=minX+reach*(desert?1-a:a), v=bands[k]+(i1-.5)*.085+.011*Math.sin(a*TAU+i1*6);
    const mask=edge(a), strength=opacity*mask*(desert?.20:.32)*(.55+.45*i0);
    const rx=(.103+.156*i0)*size,ry=(.021+.036*i1)*size*(desert?.78:1);
    shine(u,v,rx,ry,i%3?hue:c,strength);
    shine(u+(desert?.052:-.065)*size,v+.017,rx*.73,ry*1.27,hue,strength*.53);
   }
   if(lake){
    for(let i=0;i<7+Math.round(p.v3*7);i++){
     const a=wrap(t/TAU+R(i+72)), x=.12+.77*R(i+51)+.090*Math.sin(a*TAU), y=.661+.28*a;
     detailBand(x,y,(.035+.085*R(i+29))*size,.0041*size,0,i%3?hue:c,opacity*edge(a)*(.11+.18*R(i+30)));
    }
   }
   if(desert){
    for(let i=0;i<detail;i++){
     const a=wrap(t/TAU+R(i+240)),x=.42+.65*(1-a),y=.64+.22*R(i+689)+.027*Math.sin(a*TAU+i);
     const r=.0024+.006*R(i+775)**2;
     shine(x,y,r*size,r*.78*size,i%3?hue:c,opacity*edge(a)*(.32+.35*R(i+888)));
    }
   }
   break;
  }
  case 'coast': {
   // Small reflective wakes progress toward the viewer and expand as they approach.
   const lanes=9+Math.round(p.v3*17);
   for(let i=0;i<lanes;i++){
    const a=wrap((t/TAU)*(i%7===0?2:1)+R(i+560)), seed=R(i+22), z=R(i+938);
    const x=.06+.88*seed+(.052+.13*z)*(a-.5), y=.529+.51*a;
    const len=(.030+.16*a)*size*(.38+.62*z), r=(.0025+.0085*a)*size;
    const brightness=opacity*edge(a)*(.24+.58*z)*(Math.abs(x-.50)<.17?.61:1);
    const direction=(seed-.50)*.24;
    detailBand(x,y,len,r,direction,i%4===0?hue:c,brightness);
    detailBand(x-len*.32,y+.008,len*.69,r*.53,direction,i%4===0?c:hue,brightness*.48);
   }
   break;
  }
  case 'snow': {
   // Depth layers favor the sides; flakes wrap outside the photo.
   const n=24+Math.round(p.v3*60);
   for(let i=0;i<n;i++){
    const far=i%3===0, z=R(i+560), a=wrap(t/TAU*(far?1:1+(i%5===2?1:0))+R(i+648));
    const u=.035+.93*R(i+10), x=u+.022*Math.sin(a*TAU+R(i+32)*TAU)+(a-.5)*(.031+.029*z);
    const y=-.085+1.17*a,r=(far?.0029+.0023*z:.0045+.0079*z*z)*size;
    const zoned=1-.83*Math.exp(-(((x-.50)/.28)**2+((y-.49)/.24)**2));
    const power=zoned*opacity*(far?.46:.65+.47*z);
    shine(x,y,r,r*1.45,i%4===0?hue:c,power*.79);
    const [dx,dy]=xy(x,y);ctx.beginPath();ctx.arc(dx,dy,Math.max(.28,r*ih*(far?.43:.57)),0,TAU);
    ctx.fillStyle=color(c,power);ctx.fill();
   }
   break;
  }
  case 'chapel': {
   // The window's projected light stays in the left third as shafts travel on the wall.
   const n=3+Math.round(p.v3*5);
   for(let i=0;i<n;i++){
    const th=ang(440+i), tilt=.77+.11*Math.sin(th), x=.194+.046*Math.sin(th+.65)+i*.028;
    const y=.363+.045*Math.cos(th)+i*.022;
    detailBand(x,y,(.143+.044*R(i+54))*size,(.014+.026*R(i+92))*size,tilt,i%3?hue:c,opacity*(.16+.14*Math.sin(th+.7)));
    detailBand(x+.019,y+.024,.159*size,.007*size,tilt,c,opacity*(.075+.07*Math.cos(th)));
   }
   for(let i=0;i<detail;i++){
    const a=wrap(t/TAU+R(i+721)), u=.119+.355*R(i+816)+.025*Math.sin(TAU*a+i), v=.749-.45*a;
    const r=(.0023+.0046*R(i+91)**2)*size;
    shine(u,v,r,r,i%4?hue:c,opacity*edge(a)*(.34+.55*R(i+609)));
   }
   break;
  }
  case 'celestial': {
   const n=5+Math.round(p.v3*20);
   for(let i=0;i<n;i++){
    const x=.626+R(209+i)*.34,y=.039+R(274+i)*.34,theta=ang(i+62), r=(.0027+.0022*R(392+i))*size;
    const soft=(.5+.5*Math.sin(theta*3))**3;
    shine(x+.0065*Math.cos(theta),y+.0034*Math.sin(theta),r,r*1.3,i%4===0?hue:c,opacity*(.37+.54*soft));
   }
   // The photographed Milky Way on the right gets a soft crossing cloud layer.
   // Keep its total brightness low; this is a scenic trail, not a flash.
   for(let i=0;i<4+Math.round(p.v3*4);i++){
    const d=wrap(t/TAU+R(i+704)), x=.951-.188*d, y=.048+.46*d+.016*Math.sin(d*TAU+i*.49);
    detailBand(x,y,.041*size,.113*size,.31,hue,opacity*edge(d)*(.071+.11*R(i+217)));
   }
   // Thin slowly moving celestial streak, localized far right; no bright flash.
   const a=wrap(t/TAU+.64), x=.97-.271*a,y=.043+.304*a;
   const length=(.033+.053*p.v1)*size;
   detailBand(x+length*.34,y-length*.37,length,.0045*size,-.60,hue,opacity*edge(a)*.73);
   shine(x,y,.0055*size,.010*size,c,opacity*edge(a)*.87);
   break;
  }
  case 'candles': {
   const x=.846,y=.529,th=t+.31,sway=.0072*Math.sin(3*t+th)+.0015*Math.sin(7*t+th);
   const fire=.56+.23*Math.sin(5*t+th)+.13*Math.cos(7*t-th)+.08*Math.sin(11*t+.42);
   shine(x+sway,y-.015,.017*size,.032*size,c,opacity*fire*.98);
   shine(x+sway,y+.016,.075*size,.122*size,hue,opacity*fire*.68);
   shine(x+.043,y+.014,.114*size,.181*size,hue,opacity*fire*.56);
   const n=3+Math.round(p.v3*6);
   for(let i=0;i<n;i++){
    const u=.765+.17*R(921+i), v=.539+.19*R(940+i), shade=(.3+.7*R(i+991))*fire;
    shine(u,v,.031*size,.055*size,i%4?hue:c,opacity*shade*.21);
   }
   break;
  }
  case 'metallic': {
   // Reflection bands follow the photographed relief along opposite diagonal edges.
   const bands=[[[.009,.711],[.283,.967]],[[.621,.013],[.982,.209]],[[.032,.764],[.249,.989]],[[.728,.025],[.968,.316]]];
   const n=6+Math.round(p.v3*13);
   for(let i=0;i<n;i++){
    const [a,b]=bands[i%bands.length],v=wrap(t/TAU+R(i+12)), side=i%2?1-v:v;
    const x=a[0]+(b[0]-a[0])*side+.023*(R(i+99)-.5),y=a[1]+(b[1]-a[1])*side+.032*(R(i+377)-.5);
    const value=opacity*edge(v)*(.30+.51*R(i+732));
    detailBand(x,y,(.037+.067*R(i+67))*size,.0138*size,.50,i%4===0?hue:c,value);
    detailBand(x-.017,y-.009,(.018+.038*R(i+51))*size,.005*size,.47,c,value*.63);
   }
   break;
  }
  case 'meadow': {
   // Wind sways the actual foreground via warpDetails; pollen is secondary.
   for(let i=0;i<detail;i++){
    const th=ang(122+i), side=i%2?.840:.12, x=side+(R(i+234)-.5)*.14+.059*Math.sin(th);
    const y=.37+.55*R(i+301)+.029*Math.cos(th+.37),r=(.0022+.0038*R(i+321))*size;
    shine(x,y,r,r*1.3,i%4?hue:c,opacity*(.22+.27*Math.sin(th)**2));
   }
   break;
  }
  case 'silk': {
   const folds=[[.149,.139,-.47],[.063,.797,.63],[.849,.786,-.48],[.930,.587,-.93]];
   const n=4+Math.round(p.v3*8);
   for(let i=0;i<n;i++){
    const [u,v,tilt]=folds[i%folds.length],th=ang(803+i), x=u+.133*Math.cos(th), y=v+.088*Math.sin(th);
    const l=(.104+.088*R(i+256))*size, r=(.014+.019*R(i+589))*size;
    const value=opacity*(.14+.26*Math.cos(th)**2);
    detailBand(x,y,l,r,tilt,i%4===0?hue:c,value);
    detailBand(x+.009,y+.009,l*.81,r*.34,tilt+.04,c,value*.55);
   }
   break;
  }
  }
 }
 function atmosphere(ctx,w,h,t,c,level,l,U,p){
  const seed=seedFor(l.key),R=i=>U.rand(seed+7919*i);
  const opacity=(.28+.72*level)*p.v2, hue=rgb(l.second||l.accent);
  if(opacity<=0)return;
  ctx.save();
  ctx.globalCompositeOperation='screen';
  localAtmosphere(ctx,w,h,t,c,hue,opacity,l,U,p,R);
  ctx.restore();
 }
 function scrim(ctx,w,h,l,U,p){
  if(p.v4>0)U.glow(ctx,w*.50,h*.48,w*.72,h*.66,[0,0,0],p.v4*.56);
 }
 return {category,looks,paths,load,loaded,crop,waterfallPose,drawPhoto,atmosphere,scrim};
})();
if(typeof module!=='undefined')module.exports=CinematicStudio;
