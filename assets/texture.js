'use strict';
// Organic and analog textures, generated here from paths and seeded noise.
const TextureStudio=(()=>{
const TAU=Math.PI*2, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), frac=v=>v-Math.floor(v);
const mix=(a,b,t)=>a+(b-a)*t, blend=(a,b,t)=>a.map((v,i)=>Math.round(mix(v,b[i],t)));
const hex=(s,f)=>/^#[0-9a-f]{6}$/i.test(String(s))?[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)):f;
function rand(n){n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296;}
const rgba=(c,a)=>'rgba('+c.join(',')+','+clamp(a)+')';
const neutral=[250,251,255];
const param=(key,label,value,tip)=>({key,label,value,tip});
const effects=[
 {id:'grain',name:'Film grain',group:'Analog & digital',amount:23,blend:'soft-light',tip:'Fine, neutral texture across the frame. Not floating particles.',controls:[
  param('scale','Grain size',20,'Keep it fine for film stock; raise it for coarse emulsion.'),
  param('contrast','Grain contrast',45,'Make the grain more or less distinct without changing dust or haze.'),
  param('rate','Grain movement',35,'Hold the texture at 0 or cycle it gently while the shot moves.')]},
 {id:'crt',name:'Old TV white noise',group:'Analog & digital',amount:28,blend:'source-over',tip:'Neutral snow, dark scanlines, and a slow tracking band. Starts subtle, not full-screen flashes.',controls:[
  param('scale','Snow size',24,'Control the size of the flecks.'),
  param('contrast','Scanline depth',55,'Make the horizontal scanlines more pronounced.'),
  param('rate','Snow movement',62,'Set the pace of the snow and the tracking band.'),
  param('tracking','Tracking drift',38,'Add a rolling interference band. Zero removes it.')]},
 {id:'matrix',name:'Matrix lines',group:'Analog & digital',amount:62,blend:'screen',color:'#65ffbe',tip:'Original falling digital marks and luminous vertical rails.',controls:[
  param('density','Column density',44,'Add more columns across the frame.'),
  param('width','Mark size',30,'Thin short marks or more substantial strokes.'),
  param('trail','Trail length',62,'Length of each falling light trail.'),
  param('rate','Travel per loop',39,'Choose how many times the marks travel. Zero holds the field.')]},
 {id:'paint',name:'Pigment wash',group:'Paint & print',amount:54,blend:'screen',color:'#ff6993',tip:'Translucent pigment pushes out in irregular, layered blooms.',controls:[
  param('scale','Bloom size',58,'Expand the soft pigment edges.'),
  param('detail','Pigment detail',64,'Shape how much texture appears along each edge.'),
  param('rate','Flow travel',36,'Set how far the pigment drifts during the loop.'),
  param('angle','Flow direction',60,'Rotate the direction of the pigment field.')]},
 {id:'brush',name:'Dry brush',group:'Paint & print',amount:51,blend:'soft-light',color:'#ffd38c',tip:'Brush ribbons with fine bristles and uneven ink coverage.',controls:[
  param('scale','Stroke width',62,'Widen the painted ribbons.'),
  param('detail','Bristle density',58,'Control the fine streaks and gaps.'),
  param('rate','Stroke drift',30,'Let the painted strokes move farther.'),
  param('angle','Stroke angle',66,'Angle the paint across the canvas.')]},
 {id:'paper',name:'Paper fibers',group:'Paint & print',amount:42,blend:'soft-light',color:'#ffe1b2',tip:'A fine, almost still network of long and short fibers.',controls:[
  param('density','Fiber count',53,'Make the paper more lightly or heavily textured.'),
  param('scale','Fiber length',48,'Adjust the length of the visible fibers.'),
  param('contrast','Fiber strength',51,'Lighten or darken the visible surface grain.')]},
 {id:'glass',name:'Split glass',group:'Light & optics',amount:53,blend:'screen',color:'#77d4ff',tip:'Original angled refractions with distinct cool and warm edges.',controls:[
  param('density','Glass facets',46,'Increase the number of refracted light edges.'),
  param('scale','Facet width',51,'Make the lit edges tighter or broader.'),
  param('spread','Color separation',63,'Widen the gap between the two colored edges.'),
  param('rate','Refraction drift',39,'Increase how far the glass drifts.')]},
 {id:'leak',name:'Light leak',group:'Light & optics',amount:47,blend:'screen',color:'#ff9175',tip:'Soft lens flare and color bleed that move along the edge.',controls:[
  param('scale','Bleed width',55,'Change how far the light reaches into the frame.'),
  param('spread','Color split',50,'Spread the warm and cool portions of the leak.'),
  param('rate','Edge travel',45,'Set the distance the leak travels.'),
  param('angle','Edge position',62,'Choose where the leak sits around the screen.')]},
 {id:'foil',name:'Foil flecks',group:'Light & optics',amount:43,blend:'screen',color:'#ffd690',tip:'Small sculpted flakes, each catching light at a different angle.',controls:[
  param('density','Fleck count',52,'Add or remove flakes from the field.'),
  param('scale','Fleck size',32,'Make flakes smaller or larger.'),
  param('spread','Specular shine',58,'Increase the bright edge on each fleck.'),
  param('rate','Floating travel',39,'Increase the distance of the drift.')]},
 {id:'marble',name:'Marbled ink',group:'Paint & print',amount:42,blend:'screen',color:'#b58aff',tip:'Interleaved, hand-drawn lines flowing through a liquid surface.',controls:[
  param('density','Vein density',55,'Control the number of painted veins.'),
  param('scale','Vein width',36,'Let the main veins be faint and thin or more substantial.'),
  param('spread','Turbulence',55,'Add curl and separation to the paint.'),
  param('rate','Ink current',38,'Let the veins move farther as the loop runs.')]},
];
const modes={auto:'Artwork default','source-over':'Normal',screen:'Screen','soft-light':'Soft light',multiply:'Multiply',overlay:'Overlay',lighter:'Add light'};
function settings(e,raw={}){
 const out={};
 for(const c of e.controls){const v=raw[c.key];out[c.key]=Number.isFinite(+v)&&v!=null?clamp(+v,0,100):c.value;}
 return {...out,blend:Object.hasOwn(modes,raw.blend)?raw.blend:'auto',color:e.color?(/^#[a-f0-9]{6}$/i.test(raw.color||'')?raw.color:e.color):undefined};
}
const byEffect=new Map(effects.map(e=>[e.id,e]));
const family=(_id,_n,_bg,_a,_b,_detail,parts,vals)=>(
 {id:'original-'+_id,name:_n,category:'Studio Originals',kind:'studio',design:_id,bg:_bg,accent:_a,second:_b,strength:78,detail:_detail,
 controls:parts.map((label,i)=>({key:'v'+i,label,value:vals[i],tip:'Adjust '+label.toLowerCase()+' for this look.'})).concat({key:'layout',label:'Arrangement',options:['Original','Mirror left to right','Mirror top to bottom','Rotate half turn'],value:0})});
const looks=[
 family('paint','Crimson Pigment','#180c26','#ff538b','#f5ae51','Rose and amber pigment blooms with a light brushed edge.',['Bloom size','Bristle detail','Pigment density','Flow travel','Flow direction'],[64,73,80,34,60]),
 family('matrix','Signal Garden','#061421','#59ffe0','#5c5cff','Teal falling lines threaded with indigo sparks.',['Line density','Mark size','Glow trail','Line travel','Accent balance'],[48,32,60,27,50]),
 family('crt','Analog Dusk','#0c102d','#c260ff','#ff925a','Warm lens color behind controlled CRT snow and scanlines.',['Snow size','Scanline depth','Snow amount','Rolling motion','Tracking band'],[29,46,29,43,30]),
 family('glass','Prism Chapel','#0a1129','#75e6ff','#e191ff','Luminous split-glass panes with a cool and violet spectrum.',['Facet density','Facet size','Light strength','Glass drift','Color split'],[50,52,80,46,62]),
 family('marble','Pearl Current','#0b1522','#78eddb','#e098f3','Thin marbled veins over deep teal with softly colored accents.',['Vein density','Vein width','Line strength','Ink travel','Turbulence'],[58,35,80,35,57]),
 family('foil','Gilded Air','#1b101a','#ffd477','#fb7a72','Soft amber light with independently glinting flecks.',['Fleck density','Fleck size','Light strength','Floating travel','Foil sheen'],[51,35,75,36,65]),
];
const tiles=new Map(), patterns=new WeakMap(), SIDE=288, COUNT=6;
function tile(kind,k){
 const key=kind+':'+k;if(tiles.has(key))return tiles.get(key);
 if(typeof document==='undefined'&&typeof OffscreenCanvas==='undefined')return null;
 const canvas=typeof document!=='undefined'?document.createElement('canvas'):new OffscreenCanvas(SIDE,SIDE);
 canvas.width=canvas.height=SIDE;
 const target=canvas.getContext('2d'), im=target.createImageData(SIDE,SIDE), data=im.data, snow=kind==='snow';
 for(let i=0,j=0;i<SIDE*SIDE;i++,j+=4){
  const x=rand(i+982451*k+(snow?591558:61441))*2-1, sample=snow?x*.81+.19*(rand(i*3+74159*k)*2-1):(x*.64+(rand(i*7+19261*k)*2-1)*.36);
  const color=sample>0?255:0;
  data[j]=data[j+1]=data[j+2]=color;data[j+3]=Math.round(Math.pow(Math.abs(sample),snow?.80:1.05)*255);
 }
 target.putImageData(im,0,0);tiles.set(key,canvas);return canvas;
}
function noise(ctx,w,h,t,a,v,kind){
 const snow=kind==='snow', q=Math.min(w,h), size=Math.max(.55,q/1080*(snow?1.0+3.8*v.scale:.72+2.85*v.scale));
 const cycles=v.rate===0?0:1+Math.floor(v.rate*(snow?5:4));
 const position=frac(t/TAU*cycles)*COUNT, k=Math.floor(position), d=position-k, b=d*d*(3-2*d);
 const strength=a*(snow?.36:.17+.33*v.contrast);
 ctx.save();ctx.imageSmoothingEnabled=snow?false:v.scale<.23;
 const layers=[[k,1-b],[(k+1)%COUNT,b]];
 for(const [idx,gain] of layers){
  const dx=(idx*41)%SIDE,dy=(idx*83)%SIDE;
  if(gain<=0)continue;
  const image=tile(kind,idx);
  ctx.save();
  if(image&&typeof ctx.createPattern==='function'){
   let memo=patterns.get(ctx);if(!memo){memo=new Map();patterns.set(ctx,memo);}
   if(!memo.has(image))memo.set(image,ctx.createPattern(image,'repeat'));
   ctx.globalAlpha=strength*Math.sqrt(gain);ctx.translate(-dx,-dy);ctx.scale(size,snow?size*.76:size);
   ctx.fillStyle=memo.get(image);ctx.fillRect(0,0,(w+dx)/size,(h+dy)/(snow?size*.76:size));
  }else{
   for(let j=0;j<100;j++){const i=j+idx*203,c=rand(i+4)>.5?neutral:[0,0,0];ctx.fillStyle=rgba(c,strength*gain*rand(i+20));ctx.fillRect(rand(i+10)*w,rand(i+11)*h,size,size);}
  }
  ctx.restore();
 }
 ctx.restore();
}
function analog(ctx,w,h,t,a,v){
 noise(ctx,w,h,t,a,v,'snow');
 const q=Math.min(h,w), gap=Math.max(2,Math.round(q*(.0035+.006*v.scale)));
 ctx.fillStyle=rgba([0,0,0],a*v.contrast*.30);
 if(v.contrast>0)for(let y=0;y<h;y+=gap)ctx.fillRect(0,y,w,Math.max(1,gap*.33));
 if(!v.tracking)return;
 const d=(.54+.48*Math.sin(t*(v.rate?1:0)+.6))*h, amp=h*(.018+.064*v.tracking);
 const band=ctx.createLinearGradient(0,d-amp,0,d+amp);
 band.addColorStop(0,rgba(neutral,0));band.addColorStop(.42,rgba(neutral,a*v.tracking*.14));band.addColorStop(.57,rgba([0,0,0],a*v.tracking*.16));band.addColorStop(1,rgba(neutral,0));
 ctx.fillStyle=band;ctx.fillRect(0,d-amp,w,amp*2);
}
function matrix(ctx,w,h,t,a,v,c,c2){
 const q=Math.min(w,h), n=6+Math.round(v.density*37), speed=v.rate===0?0:1+Math.round(v.rate*3), width=q*(.0008+v.width*.0050);
 const len=.095+v.trail*.48, period=1.85, start=-.56, travel=frac(t/TAU*speed);
 ctx.lineCap='round';
 for(let j=0;j<n;j++){
  const k=j*41, shift=rand(k+307), x=w*((j+.28+rand(k+303)*.51)/n);
  const color=blend(c,c2,rand(k+65)*.85), pulse=.74+.26*Math.sin(t+shift*TAU);
  ctx.strokeStyle=rgba(color,a*.14*pulse);ctx.lineWidth=Math.max(.45,width*.39);
  ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();
  for(const copy of [-1,0,1]){
   const u=frac(shift+travel*(1+(j%4===0?1:0)))+copy, y=(start+u*period)*h, end=y-len*h;
   if(y<0||end>h)continue;
   const g=ctx.createLinearGradient(x,end,x,y);
   g.addColorStop(0,rgba(color,0));g.addColorStop(.65,rgba(color,a*.13));g.addColorStop(1,rgba(color,a*.66*pulse));
   ctx.strokeStyle=g;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,end);ctx.lineTo(x,y);ctx.stroke();
   const count=5+Math.round(v.trail*10);
   for(let j2=0;j2<count;j2++){
    const j3=k+j2*911,d=(j2+.35)/(count+.5), at=y-d*len*h;
    if(at<0||at>h)continue;
    const long=(2+Math.round(rand(j3+101)*4))*width, op=a*(1-d)*(.20+rand(j3+11)*.57), offset=(rand(j3+33)-.5)*width*4;
    ctx.strokeStyle=rgba(blend(color,neutral,j2===0?.67:.16),op);ctx.lineWidth=Math.max(.58,width*.79);
    ctx.beginPath();ctx.moveTo(x+offset,at);ctx.lineTo(x+offset,at+long);
    if(j2%3===0)ctx.lineTo(x+offset+width*2.2,at+long);ctx.stroke();
   }
  }
 }
}
function pigment(ctx,w,h,t,a,v,c,c2,dry){
 const q=Math.min(w,h), rotation=(v.angle-.5)*Math.PI*.94;
 ctx.save();ctx.translate(w*.5,h*.5);ctx.rotate(rotation);
 if(!dry){
  for(let i=0;i<8;i++){
   const p=i*7, orbit=(i%3+1), x=w*((rand(p+5)-.5)*1.08+(.025+.11*v.rate)*Math.sin(t*orbit+i)),
    y=h*((rand(p+18)-.5)*.93+(.015+.08*v.rate)*Math.cos(t+i*.93)), radius=q*(.10+v.scale*.33)*(.74+rand(p+21)*.57), color=blend(c,c2,i/8);
   for(let ring=0;ring<10;ring++){
    const k=ring/9, rr=radius*(.44+.70*k), ax=.77+rv(i,77)*.52, softness=1-k*.56;
    ctx.beginPath();
    for(let j=0;j<=93;j++){
     const z=TAU*j/93, grain=(Math.sin(z*(7+i%4)+p+t)*.045+Math.sin(z*15-p-t)*.026+Math.sin(z*23+t+p)*.019)*v.detail;
     const r=rr*(1+Math.sin(z*3+p+.35*Math.sin(t))*.16+Math.sin(z*5-p+t)*.09+grain);
     const px=x+Math.cos(z)*r*ax,py=y+Math.sin(z)*r*.72;j?ctx.lineTo(px,py):ctx.moveTo(px,py);
    }
    ctx.closePath();ctx.fillStyle=rgba(color,a*softness*(.039+k*.010));ctx.fill();
    if(ring===5||ring===7){ctx.strokeStyle=rgba(blend(color,neutral,.35),a*v.detail*.115);ctx.lineWidth=Math.max(.35,q*.0015);ctx.stroke();}
   }
  }
 }else{
  const n=26+Math.round(89*v.detail);
  for(let i=0;i<n;i++){
   const j=i*37, lane=i%5,s=lane/5, brush=q*(.11+.36*v.scale), dy=(rand(j+78)-.5)*brush;
   const x=w*((rand(j+15)-.5)*.67+.14*v.rate*Math.sin(t+lane)),
      y=h*((s-.42)*1.24+.08*v.rate*Math.cos(t+lane))+dy, len=q*(.43+v.scale*.96)*(.53+.47*rand(j+24));
   const g=ctx.createLinearGradient(x-len,y,x+len,y), c0=blend(c,c2,s);
   g.addColorStop(0,rgba(c0,0));g.addColorStop(.15,rgba(c0,a*(.15+.30*rand(j+29))));g.addColorStop(.79,rgba(c0,a*(.07+.27*rand(j+25))));g.addColorStop(1,rgba(c0,0));
   ctx.beginPath();ctx.moveTo(x-len,y+q*.06);
   ctx.bezierCurveTo(x-len*.45,y-q*(.08+.17*v.scale),x+len*.28,y+q*(.13+.11*v.scale),x+len,y+q*.03*Math.sin(t+lane));
   ctx.strokeStyle=g;ctx.lineWidth=Math.max(.43,q*(.00048+(1-v.detail)*.0032)*(.25+rand(j+73)*1.42));ctx.stroke();
  }
 }
 ctx.restore();
}
const rv=(i,j)=>rand(i*1979+j*19937);
function fibers(ctx,w,h,t,a,v,c){
 const q=Math.min(w,h), count=70+Math.round(v.density*450);
 for(let i=0;i<count;i++){
  const x=rv(i,1)*w,y=rv(i,2)*h, z=rv(i,3)*TAU+Math.sin(t+i)*.027,
   len=(.003+rv(i,4)**1.65*(.009+v.scale*.061))*q, sign=rv(i,5)>.48;
  ctx.lineWidth=Math.max(.64,q*(.00085+rv(i,6)*.00185));ctx.strokeStyle=rgba(sign?c:[8,7,13],a*v.contrast*(.25+.43*rv(i,7)));
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+Math.cos(z)*len*.6,y+Math.sin(z)*len*.6+len*.24,x+Math.cos(z)*len,y+Math.sin(z)*len);ctx.stroke();
 }
}
function glass(ctx,w,h,t,a,v,c,c2){
 const q=Math.min(w,h),n=3+Math.round(v.density*12), line=(x,dy,thickness)=>{
   ctx.beginPath();ctx.moveTo(x-w*.37,0);ctx.bezierCurveTo(x+w*.14,dy*h,x-w*.20,h*(.82-dy),x+w*.34,h);ctx.lineWidth=Math.max(.44,thickness);ctx.stroke();
 };
 for(let i=0;i<n;i++){
  const k=i/n, x=w*(k-.11+.16*v.rate*Math.sin(t+i*.48)),
   shear=.24+.09*Math.sin(t+i*.37), base=q*(.009+.073*v.scale), offset=q*(.002+.040*v.spread), col=blend(c,c2,k);
  const g=ctx.createLinearGradient(0,0,w*.83,h*.91);
  g.addColorStop(0,rgba(col,0));g.addColorStop(.27,rgba(col,a*.27));g.addColorStop(.62,rgba(col,a*.08));g.addColorStop(1,rgba(col,a*.41));
  ctx.strokeStyle=g;line(x,shear,base);
  ctx.strokeStyle=rgba(blend(c,neutral,.35),a*.48*(.49+.30*Math.sin(t+i)));line(x+offset,shear,base*.110);
  ctx.strokeStyle=rgba(c2,a*v.spread*.43);line(x-offset,shear,base*.13);
 }
}
function lightLeak(ctx,w,h,t,a,v,c,c2,U){
 const angle=(v.angle-.5)*TAU+v.rate*.72*Math.sin(t), cx=w*(.5+.47*Math.cos(angle)),cy=h*(.5+.46*Math.sin(angle)), q=Math.min(w,h);
 U.glow(ctx,cx,cy,q*(.29+v.scale*.84),q*(.14+v.scale*.46),c,a*.70);
 U.glow(ctx,w*.5+(cx-w*.5)*(.85+v.spread*.42),h*.5+(cy-h*.5)*(.84+v.spread*.28),q*(.22+v.scale*.32),q*(.21+v.scale*.43),c2,a*.45);
 U.glow(ctx,cx,cy,q*(.12+v.scale*.15),q*(.031+v.scale*.10),blend(c,neutral,.42),a*.36);
}
function foil(ctx,w,h,t,a,v,c,c2){
 const q=Math.min(w,h),n=9+Math.round(v.density*93);
 for(let i=0;i<n;i++){
  const x=w*(rv(i,1)+(rv(i,11)<.5?-1:1)*v.rate*.095*Math.sin(t+rv(i,21)*TAU)),
   y=h*(rv(i,2)+v.rate*.12*Math.cos(t+rv(i,23)*TAU)),
   size=q*(.0009+v.scale*.012)*(.47+rv(i,5)**2*1.71), spin=rv(i,3)*TAU+t,
   shine=(.45+.55*Math.cos(spin)**2)*(.57+.43*v.spread), color=blend(c,c2,rv(i,6)*.67);
  ctx.save();ctx.translate(x,y);ctx.rotate(spin);ctx.scale(.18+.82*Math.abs(Math.cos(spin)),1);
  ctx.beginPath();ctx.moveTo(-size,-size*.22);ctx.lineTo(-size*.31,-size*.84);ctx.lineTo(size,-size*.27);ctx.lineTo(size*.74,size*.63);ctx.lineTo(-size*.45,size*.43);ctx.closePath();
  ctx.fillStyle=rgba(color,a*shine*.67);ctx.fill();
  ctx.lineWidth=Math.max(.42,size*.14);ctx.strokeStyle=rgba(blend(color,neutral,.61),a*v.spread*shine*.84);ctx.stroke();ctx.restore();
 }
}
function marble(ctx,w,h,t,a,v,c,c2){
 const q=Math.min(w,h),n=9+Math.round(v.density*36);
 for(let i=0;i<n;i++){
  const k=i/n,y=h*(k*1.48-.29), col=blend(c,c2,.5+.5*Math.sin(i*.56));
  ctx.beginPath();
  for(let j=0;j<=66;j++){
   const x=j/66,p=x*TAU,warp=(Math.sin(p*.92+i*.26+v.rate*.95*Math.cos(t))*.105+Math.sin(p*1.9-i*.24+v.rate*.62*Math.sin(t))*.062+Math.sin(p*3.4+i*.17+.44*Math.sin(t))*.023)*v.spread;
   const px=w*x,py=y+h*(warp+v.rate*.041*Math.sin(t+k*8)+.043*Math.sin(p*.50));
   j?ctx.lineTo(px,py):ctx.moveTo(px,py);
  }
  ctx.strokeStyle=rgba(col,a*(.11+(Math.sin(k*31)**2)*.27));ctx.lineWidth=q*(.00085+.017*v.scale)*(.30+.83*rv(i,31));ctx.stroke();
  if(i%4===0){ctx.strokeStyle=rgba(blend(col,neutral,.56),a*.27);ctx.lineWidth=Math.max(.50,ctx.lineWidth*.15);ctx.stroke();}
 }
}
function render(ctx,w,h,t,a,id,raw,c,c2,U,forceBlend){
 const e=byEffect.get(id);if(!e||!(a>0))return;
 const s=settings(e,raw),v=Object.fromEntries(e.controls.map(({key})=>[key,s[key]/100]));
 const col=hex(s.color,c), secondary=c2||blend(col,[107,95,248],.7);
 ctx.save();ctx.globalCompositeOperation=forceBlend||(s.blend==='auto'?e.blend:s.blend);
 if(id==='grain')noise(ctx,w,h,t,a,v,'grain');
 if(id==='crt')analog(ctx,w,h,t,a,v);
 if(id==='matrix')matrix(ctx,w,h,t,a,v,col,secondary);
 if(id==='paint'||id==='brush')pigment(ctx,w,h,t,a,v,col,secondary,id==='brush');
 if(id==='paper')fibers(ctx,w,h,t,a,v,col);
 if(id==='glass')glass(ctx,w,h,t,a,v,col,secondary);
 if(id==='leak')lightLeak(ctx,w,h,t,a,v,col,secondary,U);
 if(id==='foil')foil(ctx,w,h,t,a,v,col,secondary);
 if(id==='marble')marble(ctx,w,h,t,a,v,col,secondary);
 ctx.restore();
}
function scene(ctx,w,h,t,c,a,l,U,options,arrange){
 const q=Math.min(w,h), s=options(l,t),{v0,v1,v2,v3,v4,layout}=s, c2=hex(l.second,c);
 const live=a*v2, col=blend(c,c2,l.design==='matrix'?v4*.70:.33);
 const newer=l.remaster!==false;
 const wave=v3*(newer?.81*Math.sin(t)+.24*Math.sin(2*t+.91):.63*Math.sin(t)), warm=.82+.18*Math.sin(t+1.29);
 const push=scale=>newer?Math.min(1,v3*scale):v3;
 ctx.save();arrange(ctx,w,h,layout);
 U.glow(ctx,w*(.20+wave*.15),h*(.64+wave*.20),w*.62,h*.75,c,live*.33*warm);
 U.glow(ctx,w*(.82+wave*.13),h*(.36-wave*.18),w*.55,h*.63,c2,live*.36);
 const controls={
  paint:{scale:v0,detail:v1,rate:push(1.50),angle:v4},
  matrix:{density:v0,width:v1,trail:v2,rate:v3},
  crt:{scale:v0,contrast:v1,rate:v3,tracking:v4},
  glass:{density:v0,scale:v1,spread:v4,rate:push(1.43)},
  marble:{density:v0,scale:v1,spread:v4,rate:push(1.75)},
  foil:{density:v0,scale:v1,spread:v4,rate:push(1.53)}
 }[l.design];
 const scaled=Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v*100]));
 render(ctx,w,h,t,live*(l.design==='crt'?.94:1.15),l.design,{...scaled,color:l.accent},c,c2,U);
 if(l.design==='paint')render(ctx,w,h,t,live*.42,'brush',{...scaled,color:l.second},c2,c,U,'screen');
 if(l.design==='glass')U.glow(ctx,w*.14,h*.12,q*.51,q*.28,col,live*.24);
 if(l.design==='matrix')U.glow(ctx,w*(.49+wave*.06),h*.87,w*.65,h*.52,col,live*.20);
 if(l.design==='foil')U.glow(ctx,w*.21,h*.86,q*.52,q*.44,c,live*.29);
 if(newer&&l.design==='crt'){
  // Color from the glass, not uniform brightness oscillation on the full frame.
  const y=h*(.52+.40*Math.sin(t+.61)*v4), x=w*(.73-.33*wave);
  U.glow(ctx,x,y,w*.52,q*.15,col,live*.23*v4);
  U.glow(ctx,w-x*.75,h*.78,q*.51,q*.11,c2,live*.37*v4);
 }
 if(newer&&l.design==='foil'){
  const x=w*(.50+.61*wave), y=h*(.83+.18*v3*Math.cos(t+.18));
  U.glow(ctx,x,y,q*.27,q*.074,col,live*.54*v4);
 }
 if(newer&&l.design==='glass'){
  const x=w*(.78+.32*wave), y=h*(.41+.50*v3*Math.cos(t+.62));
  U.glow(ctx,x,y,q*.24,q*.40,col,live*.40*v4);
 }
 if(newer&&l.design==='paint'){
  const x=w*(.18+.26*wave), y=h*(.77+.38*v3*Math.cos(t+.71));
  U.glow(ctx,x,y,q*.35,q*.23,c2,live*.41);
 }
 ctx.restore();
}
function overlay(ctx,w,h,t,conf,U){
 const base=hex(conf.accent,neutral), two=hex(conf.second,blend(base,[111,98,236],.73));
 for(const e of effects){
  const value=clamp(+conf.fx?.[e.id]||0,0,100)/100;
  if(value>0)render(ctx,w,h,t,value,e.id,conf.fxParams?.[e.id],base,two,U);
 }
}
return {effects,looks,modes,settings,scene,overlay};
})();
if(typeof module!=='undefined')module.exports=TextureStudio;
