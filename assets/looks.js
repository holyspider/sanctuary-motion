'use strict';
const ExtraStudio=(()=>{
const categories=['Kaleidoscopes','Stars','Banners','Nature','Worship','Abstract'];
const make=(id,name,category,bg,accent,detail,style,variant,strength=63)=>({id,name,category,bg,accent,detail,style,variant,strength});
const looks=[
make('prism-cathedral','Prism Cathedral','Kaleidoscopes','#120c24','#b9a6ff','Eight mirrored facets of colored light','prism',0,69),
make('mosaic-light','Mosaic Light','Kaleidoscopes','#172027','#f8bd71','Golden geometric inlays','prism',1,75),
make('crystal-bloom','Crystal Bloom','Kaleidoscopes','#08141e','#86e9ec','Layered petals in ice-blue light','prism',2,70),
make('midnight-mandala','Midnight Mandala','Kaleidoscopes','#0e0a18','#ed91bc','Slow floral geometry on a dark field','prism',3,70),
make('liquid-kaleido','Liquid Kaleido','Kaleidoscopes','#07101c','#79a5fa','Flowing, reflected waves of color','prism',4,75),
make('milky-way','Milky Way','Stars','#060817','#a7bbff','A dense galactic dust band','sky',0,76),
make('north-star','North Star','Stars','#0d1226','#eddbb4','A single guiding star and gentle glints','sky',1,70),
make('starlit-drift','Starlit Drift','Stars','#08151f','#89e9e6','A cool field of drifting stars and bokeh','sky',2,72),
make('cosmic-dust','Cosmic Dust','Stars','#130c1d','#f29eb8','Rosy nebula clouds and fine stars','sky',3,71),
make('silk-procession','Silk Procession','Banners','#16101c','#eeb8aa','Rose silk draped across the upper edge','cloth',0,75),
make('gold-standard','Gold Standard','Banners','#18130e','#efc06d','Two vertical standards frame an open center','cloth',1,73),
make('scarlet-ribbons','Scarlet Ribbons','Banners','#1d0816','#ed6585','Flowing scarlet ribbons crossing low on the screen','cloth',2,79),
make('processional-blue','Processional Blue','Banners','#0b1632','#96cafa','Blue pennants swaying across the top','cloth',3,79),
make('sunrise-drapes','Sunrise Drapes','Banners','#24101c','#ffb983','A broad illuminated silk curtain','cloth',4,75),
make('rain-on-glass','Rain on Glass','Nature','#07151e','#8dcced','Streaks and droplets on rain-covered glass','weather',0,64),
make('ocean-horizon','Ocean Horizon','Nature','#071a27','#80e2cd','Water reflections below a clear horizon','weather',1,69),
make('mountain-dawn','Mountain Dawn','Nature','#201125','#ffc08d','Layered ridges under a soft sunrise','weather',2,71),
make('snowfall','Snowfall','Nature','#101d2b','#e4f1ff','Soft snow drifting through twilight','weather',3,80),
make('stained-glass','Stained Glass','Worship','#10091b','#ffce92','Cathedral glass with a warm moving glow','worship',0,76),
{...make('cross-of-light','Cross of Light','Worship','#101423','#fbdeb0','A single luminous cross with a sculpted edge and soft light behind it','worship',1,78),loopSeconds:8},
make('candlelight','Candlelight','Worship','#1a0d15','#ffd08b','Warm candlelight and a quiet open center','worship',2,76),
make('holographic-refraction','Holographic Refraction','Abstract','#160a25','#df9cf6','Iridescent diagonal panels and reflections','ambient',0,73),
make('halo','Halo · Classic','Abstract','#0b1429','#8ff6e3','An eclipsed ring with turquoise edge light','ambient',1,73),
make('vapor-grid','Vapor Grid','Abstract','#100c21','#bd97ff','A moving wire grid and midnight horizon','ambient',2,73),
make('ripple-lights','Ripple Lights','Nature','#0b1724','#71e4ee','Concentric water rings catch moving light','waterfx',0,76),
make('rain-on-water','Rain on Water','Nature','#061825','#99d9ed','Overlapping raindrop rings drift over water','waterfx',1,76),
make('liquid-mercury','Liquid Mercury','Abstract','#100c22','#c4bbff','Metallic caustics flow in slow curls','waterfx',2,76),
make('incense-haze','Incense Haze','Worship','#1c1120','#f0b58f','A warm column of drifting incense','fogfx',0,76),
make('midnight-smoke','Midnight Smoke','Abstract','#0d0a1c','#ae96fc','Thick violet smoke rolls along the floor','fogfx',1,76),
make('cloud-break','Cloud Break','Nature','#102238','#b3d6ff','Silver fog parts around a luminous opening','fogfx',2,76),
make('stage-beams','Stage Beams','Worship','#130e24','#d8afff','Fan-shaped light beams sweep the stage','lightfx',0,76),
make('light-curtain','Light Curtain','Abstract','#100c23','#8fd2ff','Parallel shafts of light fade into haze','lightfx',1,76),
make('gold-glints','Gold Glints','Worship','#1f110e','#fadb8f','Soft golden glints sparkle at the edges','lightfx',2,76),
make('velvet-sides','Velvet Sides','Banners','#1e0816','#dd839d','Folded velvet curtains frame both sides','bannerfx',0,76),
make('gold-trim','Gold Trim','Banners','#231624','#f7cc83','A moving ceremonial frame with gold trim','bannerfx',1,76),
make('satin-stripes','Satin Stripes','Banners','#0e1426','#9ac1fb','Layered blue silk ribbons drift across the room','bannerfx',2,76)
];
const oldCats={ember:'Abstract',ocean:'Nature',gold:'Worship',stars:'Stars',aurora:'Nature',orbit:'Abstract'};
const effects=[
 {id:'bloom',name:'Soft bloom',amount:45},{id:'bokeh',name:'Lens bokeh',amount:42},{id:'rays',name:'Light rays',amount:42},
 {id:'dust',name:'Floating dust',amount:50},{id:'vignette',name:'Edge vignette',amount:45},
 {id:'ripple',name:'Ripple rings',amount:45},{id:'haze',name:'Smoke & haze',amount:45},
 {id:'sweep',name:'Sweeping lights',amount:48},{id:'silk',name:'Silk edges',amount:42}
];
const TAU=Math.PI*2, PI=Math.PI, clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
function path(ctx,coords){ctx.beginPath();coords.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
const polar=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
const palette=(c,j)=>c.map((v,i)=>Math.floor(v*.55+[[95,52,248],[124,222,191],[252,110,160],[255,188,94],[92,120,244]][(j+20)%5][i]*.45));
// Author one closed Latin cross outline, then light the material on that surface.
// The bevel follows the perimeter (including the re-entrant corners); a clipped
// moving reflection crosses the junction continuously, without overlapping bars.
function crossArt(ctx,w,h,t,U,o){
 const {glow,rgba,rand}=U, {x,y,height:H,width:W,thickness:T,c,alt,base,mode}=o;
 const {sin,cos,PI}=Math, a=o.level, b=o.glow, f=o.travel, q=Math.min(w,h);
 const glass=mode==='glass', night=mode==='silhouette', candle=mode==='vespers',
  gold=mode==='rays', illuminated=mode==='light', edge=candle?.3:1;
 const color=(l,r,k)=>l.map((v,i)=>Math.round(v+(r[i]-v)*k));
 const tint=color(c,[255,248,233],glass?.6:.48), deep=color(base,alt,glass?.33:.18);
 const shoulder=-H*(glass?.165:candle?.145:.16), S=T/2, B=W/2, D=H/2;
 const points=(inset=0)=>[
  [-S+inset,-D+inset],[S-inset,-D+inset],[S-inset,shoulder-S+inset],[B-inset,shoulder-S+inset],
  [B-inset,shoulder+S-inset],[S-inset,shoulder+S-inset],[S-inset,D-inset],[-S+inset,D-inset],
  [-S+inset,shoulder+S-inset],[-B+inset,shoulder+S-inset],[-B+inset,shoulder-S+inset],[-S+inset,shoulder-S+inset]];
 function shape(inset=0){
  const p=points(inset), corner=T*(night?.052:glass?.105:.073)*(inset?.72:1);
  ctx.beginPath();
  for(let i=0;i<p.length;i++){
   const v=p[i], prev=p[(i+p.length-1)%p.length], next=p[(i+1)%p.length];
   const toward=u=>{const d=Math.hypot(u[0]-v[0],u[1]-v[1]);return [v[0]+(u[0]-v[0])*corner/d,v[1]+(u[1]-v[1])*corner/d];};
   const start=toward(prev), end=toward(next);
   if(i)ctx.lineTo(...start);else ctx.moveTo(...start);
   ctx.quadraticCurveTo(v[0],v[1],end[0],end[1]);
  }
  ctx.closePath();
 }
 const paint=(left,top,right,bottom,stops)=>{
  const g=ctx.createLinearGradient(left,top,right,bottom);
  stops.forEach(([at,k,opacity])=>g.addColorStop(at,rgba(k,opacity)));return g;
 };
 ctx.save();ctx.translate(x,y);
 // Distinct atmospheres live behind a stationary object, never painting lines over it.
 glow(ctx,H*.19*f*sin(t+.47),shoulder+H*.068*f*cos(t),H*(candle?.88:1.09),H*.81,alt,a*b*(night?.73:.40));
 glow(ctx,-H*.25*f*cos(t+.93),shoulder+H*.10,H*(night?1.01:.76),H*(night?.65:.49),c,a*b*(night?.98:.52));
 if(gold||illuminated){
  for(let j=0;j<(gold?12:7);j++){
   const p=-1.0+j*(gold?.291:.43)+f*.21*sin(t+j*.47);
   ctx.save();ctx.translate(-B*.10,shoulder);ctx.rotate(p);
   glow(ctx,H*(.22+.11*rand(j+189)),0,H*(.60+.28*rand(j+9)),T*(.28+.35*rand(j+39)),j%3?c:alt,a*b*(.16+.19*rand(j+321)));
   ctx.restore();
  }
 }
 if(night){
  // Broken dusk haze crosses behind the wood, not through its opaque face.
  for(let j=0;j<6;j++){
   const spread=rand(j+360), yp=H*(.24+.15*j)+H*.065*f*sin(t+j*.72);
   glow(ctx,H*(.30*spread+.34*f*cos(t+j)),yp,H*(.42+.31*spread),H*(.035+.04*spread),j%2?alt:c,a*b*(.19+.19*spread));
  }
 }
 if(glass){
  // Split caustic lobes move to either side of the carved glass.
  for(const side of [-1,1]){
   ctx.save();ctx.translate(side*B*.80,shoulder+H*.23*f*sin(t+side));ctx.rotate(side*.49);
   glow(ctx,0,0,H*.47,H*.083,side<0?c:alt,a*b*.43);ctx.restore();
  }
 }
 const I=T*(glass?.193:gold?.144:night?.12:candle?.14:.11), slant=f*sin(t+.61);
 ctx.globalCompositeOperation='source-over';
 if(!o.overlay){ctx.save();ctx.translate(T*.22,T*.23);shape();ctx.fillStyle=rgba(color(base,[0,0,0],.62),a*(night?.61:.35));ctx.fill();ctx.restore();}
 shape();
 ctx.fillStyle=night?paint(-B,-D,B,D,[[0,color(deep,c,.31),a*.98],[.42,color(base,c,.14),a*.98],[1,color(base,[0,0,0],.52),a*.98]])
  :paint(-B,-D,B,D,[[0,tint,a*.94],[.24,c,a*.88],[.62,color(deep,c,.42),a*.94],[1,alt,a*.86]]);
 ctx.fill();
 shape(I);
 ctx.fillStyle=night?paint(-B,-D,B,D,[[0,color(base,c,.12),a],[.47,color(base,[0,0,0],.17),a],[1,color(base,[0,0,0],.67),a]])
  :glass?paint(-B,-D,B,D,[[0,color(deep,c,.55),a*.92],[.32,color(deep,alt,.59),a*.86],[.62,color(deep,c,.48),a*.88],[1,color(c,alt,.51),a*.90]])
  :paint(-B,-D,B,D,[[0,tint,a*.96],[.35,color(c,tint,.56),a*.96],[.68,color(deep,c,candle?.55:.70),a*.95],[1,color(deep,c,candle?.35:.49),a*.93]]);
 ctx.fill();
 // Subtle incident-side light. No interior strokes tracing either bar.
 ctx.save();shape(I);ctx.clip();
 const sweep=H*(.08+.45*slant), sweeps=glass?3:1;
 ctx.globalCompositeOperation='screen';
 for(let j=0;j<sweeps;j++){
  const off=T*j*.62, wy=H*(glass?.105:.23), clean=j===0?tint:j===1?c:alt;
  ctx.fillStyle=paint(-B,sweep-off-wy,B,sweep+off+wy,[[0,clean,0],[glass?.43:.24,clean,0],[.50,clean,a*b*(night?.067:glass?.60:j?.35:.40)],[glass?.61:.76,clean,0],[1,clean,0]]);
  ctx.fillRect(-B,-D,W,H);
 }
 if(gold||night||candle){
  // Material texture is deterministic, clipped, and deliberately finer than
  // the body: aged gold stippling, a wood face, or fine worn bronze.
  for(let j=0;j<(night?23:105);j++){
   const px=W*(rand(j*31+21)-.5),py=H*(rand(j*31+143)-.5), v=rand(j*31+67);
   const pigment=rgba(j%2?c:alt,a*(night?.09:.12)*(v*.65+.35));
   if(night){ctx.beginPath();ctx.moveTo(px,-D);ctx.bezierCurveTo(px-T*.16,-D*.28,px+T*.22,D*.43,px,D);ctx.strokeStyle=pigment;ctx.lineWidth=T*.024;ctx.stroke();}
   else{const r=T*(.010+.038*v);ctx.fillStyle=pigment;ctx.fillRect(px,py,r,r);}
  }
 }
 ctx.restore();
 shape();
 ctx.lineJoin='round';ctx.lineWidth=Math.max(q*.0009,T*(glass?.063:.032));
 ctx.strokeStyle=paint(-B,-D,B,D,[[0,tint,a*edge*(night?.69:.83)],[.38,c,a*(night?.26:.39)],[.68,color(deep,alt,.38),a*(night?.44:.49)],[1,alt,a*(night?.40:.66)]]);
 ctx.stroke();
 ctx.restore();
}
function render(ctx,w,h,t,c,a,scene,U){
 const {glow,rgba,rand}=U,q=Math.min(w,h), v=scene.variant, diag=Math.hypot(w,h), newer=scene.remaster!==false;
 function radial(x,y,rx,ry,cc=c,alpha=.4){glow(ctx,x,y,rx,ry,cc,alpha*a);}
 function streak(x,y,len,thick,angle,cc=c,alpha=.4){ctx.save();ctx.translate(x,y);ctx.rotate(angle);radial(0,0,len,thick,cc,alpha);ctx.restore();}
 function ribbon(x0,x1,y,width,amp,phase,color,opacity,down=0){
  const pts=[],low=[],n=46;
  const center=(y+y+down)/2,grad=ctx.createLinearGradient(x0,center-width*1.7,x0,center+width*1.7);
  grad.addColorStop(0,rgba(color,opacity*.12*a));grad.addColorStop(.34,rgba(color,opacity*.28*a));grad.addColorStop(.46,rgba(color,opacity*.78*a));grad.addColorStop(.51,rgba(color,opacity*a));grad.addColorStop(.63,rgba(color,opacity*.41*a));grad.addColorStop(1,rgba(color,0));
  for(let j=0;j<=n;j++){const f=j/n,x=x0+(x1-x0)*f,yy=y+(f-.5)*down+amp*(Math.sin(f*TAU+phase)+.34*Math.sin(f*TAU*2-phase)), ww=width*(.72+.24*Math.cos(f*TAU+phase));pts.push([x,yy-ww]);low.unshift([x,yy+ww]);}
  path(ctx,[...pts,...low]);ctx.fillStyle=grad;ctx.fill();
  ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=rgba(color,opacity*a*.46);ctx.lineWidth=Math.max(1,q*.002);ctx.stroke();
 }
 if(scene.style==='waterfx')water(ctx,w,h,t,c,a,v,U,newer);
 if(scene.style==='fogfx')fog(ctx,w,h,t,c,a,v,U,newer);
 if(scene.style==='lightfx')lights(ctx,w,h,t,c,a,v,U,newer);
 if(scene.style==='bannerfx')silk(ctx,w,h,t,c,a,v,U,newer);
 if(scene.style==='prism'){
  const sides=[6,8,10,12,16,20,24].includes(scene.segments)?scene.segments:[8,10,12,16,8][v], step=TAU/sides, radius=diag*.62;
  const cx=w*.5,cy=h*.5;
  radial(cx,cy,w*.68,h*.69,palette(c,v),.31);
  ctx.save();ctx.translate(cx,cy);ctx.rotate((v===1?.08:-.17)+(newer?.21:.13)*Math.sin(t)+(newer?.052*Math.sin(2*t+v):0));
  for(let k=0;k<sides;k++){
   ctx.save();ctx.rotate(step*k);if(k%2)ctx.scale(1,-1);
   path(ctx,[[0,0],polar(radius,-step/2),polar(radius,step/2)]);ctx.clip();
   for(let j=0;j<6;j++){
    const u=j/5, r=radius*(.125+u*.79+(newer?.048:.030)*Math.sin(t+j*.71)), l=radius*(.06+u*.043);
    const aa=step*(.17+.22*Math.cos(t+j*.9)), cc=palette(c,j+v), bright=(.12+(j%3)*.07)*a;
    if(v===4){
      streak(r,l*.24,l*2.1,l*.45,aa+Math.PI/2+(j%2?.66:-.34),cc,.68);
      continue;
    }
    if(v===2||v===3){
      ctx.save();ctx.translate(r,0);ctx.rotate(aa+Math.PI/2);
      ctx.beginPath();ctx.ellipse(0,0,l*(v===2?1.15:2.2),l*(v===2?.49:.74),0,0,TAU);ctx.ellipse(0,0,l*(v===2?.75:1.52),l*.31,0,0,TAU,true);
      ctx.fillStyle=rgba(cc,bright*.8);ctx.fill('evenodd');ctx.strokeStyle=rgba(c,bright*.94);ctx.lineWidth=Math.max(1,q*.002);ctx.stroke();ctx.restore();
    }else{
      const grad=ctx.createLinearGradient(r-l*1.7,-l,r+l*1.2,l);grad.addColorStop(0,rgba(cc,bright*.15));grad.addColorStop(.56,rgba(cc,bright*1.78));grad.addColorStop(1,rgba(c,bright*.43));
      path(ctx,[[r-l*1.9,0],polar(r,aa+step*.34),[r+l*1.3,0],polar(r,-aa-step*.34)]);ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle=rgba(c,bright*.6);ctx.lineWidth=Math.max(.65,q*.0013);ctx.stroke();
    }
   }
      if(newer&&k%2===0){
    const shaft=step*(.25*Math.sin(t*2+v*.77));
    streak(radius*.48,0,radius*.37,q*.027,shaft,palette(c,k+v),.35);
   }
   ctx.restore();
  }
  ctx.restore();
  radial(cx,cy,q*.28,q*.28,c,newer?.39:.53);
 }
 if(scene.style==='sky'){
  const count=[236,113,166,188][v];
  for(let j=0;j<10;j++){
   const k=j/9, x=(.12+k*.76+(newer?.077:.025)*Math.cos(t+j))*w, y=(v===0?.86-k*.64:v===3?.55+(rand(j+20)-.5)*.58:.21+k*.56)*h;
   streak(x,y,w*(v===0?.29:.35),q*(v===0?.11:.22),v===0?-.48:.45,palette(c,j+v),v===1?.065:v===3?.29:newer?.24:.18);
  }
  for(let j=0;j<count;j++){
   const p=rand(j*7+9)*TAU, z=rand(j*7+5), speed=newer?.021+.040*z*z:.011;
   const x=w*(rand(j*7)+speed*Math.sin(t+p)), y=h*(rand(j*7+1)+(newer?speed*.65:.014)*Math.cos(t+p));
   const sz=Math.max(.44,q*(.00065+.0043*rand(j*7+2)**4)), tw=.66+.34*Math.sin(t*2+p), cc=j%7===0?palette(c,j):c;
   ctx.fillStyle=rgba(cc,a*tw*(.14+.76*rand(j*7+4)));ctx.beginPath();ctx.arc(x,y,sz,0,TAU);ctx.fill();
   if(j%14===0)radial(x,y,sz*(newer?11:7),sz*(newer?9:7),cc,newer?.39:.22);
   if(v===2&&j%16===0)radial(x,y,sz*19+q*.021,sz*19+q*.021,c,.21);
  }
  if(v===1){const x=w*.68,y=h*.28, r=q*(.065+(newer?.015:.007)*Math.sin(t));
    if(newer){
     const x2=w*(.25+.183*Math.sin(t+.3)), y2=h*(.18+.16*Math.cos(t+.62));
     streak(x2,y2,w*.36,h*.12,-.24,palette(c,0),.46);
     streak(w*(.84+.11*Math.cos(t)),h*.77,w*.27,h*.09,-.39,palette(c,4),.39);
     ctx.save();ctx.translate(x,y);ctx.rotate(.19*Math.sin(t));
     streak(0,0,r*3.25,r*.24,0,palette(c,3),.53);
     streak(0,0,r*2.75,r*.16,PI*.5,c,.31);ctx.restore();
    }
    radial(x,y,r*2,r*2,c,.92);streak(x,y,r*2,r*.12,0,c,.87);streak(x,y,r*2.5,r*.12,PI/2,c,.86);
    path(ctx,[[x-r,y],[x-r*.075,y-r*.07],[x,y-r*1.25],[x+r*.075,y-r*.07],[x+r,y],[x+r*.075,y+r*.07],[x,y+r*1.25],[x-r*.075,y+r*.07]]);
    ctx.fillStyle=rgba(c,.78*a);ctx.fill();
  }
 }
 if(scene.style==='cloth'){
   const c2=palette(c,v+2);radial(w*.50,h*.5,w*.72,h*.77,c,.14);
   if(v===0||v===2||v===4){
     const ys=[.19,0,.68,0,.26], bands=v===4?14:8;
     for(let j=0;j<bands;j++){
      const k=j/(bands-1);
      ribbon(-w*.15,w*1.14,h*(ys[v]+k*(v===4?.26:.185)),h*(v===4?.17:.07)*(1-k*.51),
       h*(v===2?.12:.055)*(1+k*.5)*(newer?1.43:1),t+j*.47,j%3?c:c2,.13+k*.24,(v===0?.19:v===2?-.41:.06)*h);
     }
   }
   if(v===1||v===3){
    const n=v===1?2:6;
    for(let i=0;i<n;i++){
     const x=v===1?(i===0?.21:.79)*w:(.085+i*.166)*w,y=v===1?-h*.015:(.005+(1-Math.abs(i-2.5)/2.5)*.06)*h;
     const width=Math.min(w*(v===1?.112:.074),h*.23),height=h*(v===1?(i===0?.89:.70):.25+rand(i+3)*.15);
     const swing=newer&&v===1?(Math.sin(t+.41+i*.38)+.23*Math.sin(2*t+i*.37)):Math.sin(t+i*.63);
     const drift=width*(newer&&v===1?.73:newer?.48:.24)*swing, color=i%2?c:c2;
     const lg=ctx.createLinearGradient(x-width,y,x+width,y+height*.3);
     lg.addColorStop(0,rgba(color,0));lg.addColorStop(.36,rgba(color,.37*a));lg.addColorStop(.59,rgba(color,.67*a));lg.addColorStop(1,rgba(color,.13*a));
     ctx.beginPath();ctx.moveTo(x-width,y);ctx.lineTo(x+width,y);ctx.bezierCurveTo(x+width*.94+drift,y+height*.52,x+width*.94-drift,y+height*.73,x+width*.90+drift,y+height*.90);
     ctx.lineTo(x+drift,y+height*(v===1?1.03:1.32));ctx.lineTo(x-width*.9+drift,y+height*.90);
     ctx.bezierCurveTo(x-width*.94-drift,y+height*.73,x-width*.94+drift,y+height*.52,x-width,y);ctx.closePath();ctx.fillStyle=lg;ctx.fill();ctx.strokeStyle=rgba(c,a*.37);ctx.lineWidth=Math.max(1,q*.003);ctx.stroke();
     if(newer&&v===1){
      // The same hung fabric outline masks highlight and woven shadow layers.
      ctx.save();ctx.clip();
      for(let f=0;f<6;f++){
       const u=f/5, X=x+width*(u-.5)*1.05, bright=.46+.32*Math.cos(t+f*.78+i*.38);
       ctx.beginPath();ctx.moveTo(X,y);
       ctx.bezierCurveTo(X+drift*.87,y+height*.34,X-drift*.75,y+height*.62,X+drift,y+height*.98);
       ctx.globalCompositeOperation='source-over';ctx.strokeStyle=rgba([32,12,10],a*(.27+.10*u));ctx.lineWidth=width*(.039+.036*u);ctx.stroke();
       ctx.globalCompositeOperation='screen';ctx.strokeStyle=rgba(f%2?c:color,a*bright*.76);ctx.lineWidth=width*(.013+.016*u);ctx.stroke();
      }
      ctx.restore();
      for(let f=0;f<5;f++){
       const u=f/4, yy=y+height*(.90+.129*(1-Math.abs(.5-u)*2)), X=x+(u-.50)*width*1.71+drift;
       streak(X,yy+q*.020,q*.031,width*.037,PI*.5+drift/width*.40,c,.62);
      }
     }
     if(v===1)streak(x+drift*.4,y+height*.5,height*.47,width*.22,PI/2,c,.45);
     if(newer){
      const gleam=.52+.27*Math.sin(t+i*.94);
      streak(x+width*.47+drift*.41,y+height*gleam,height*.29,width*.14,PI/2,c,.53);
     }
    }
   }
 }
 if(scene.style==='weather'){
  if(v===0||v===3){
    const rain=v===0;radial(w*.37,h*.32,w*.60,h*.67,palette(c,v+1),.29);
    for(let j=0;j<(rain?99:112);j++){
     const f=j*7,sp=1+(j%2),p=rand(f+3)*TAU,x=w*(rand(f)+(rain?.034:.022)*Math.sin(t+p)),
       y=h*(U.fall(j,sp,rand(f+1)+(U.bias||0))*1.34-.17),sz=(U.size||1)*q*(.0009+(rain?.001:.006)*rand(f+2)**2);
     if(rain){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-q*.015,y+q*(.019+rand(f+2)*.075));ctx.strokeStyle=rgba(c,a*(.04+rand(f+4)*.24));ctx.lineWidth=Math.max(.55,sz);ctx.stroke();}
     else{ctx.fillStyle=rgba(c,a*(.16+rand(f+4)*.62));ctx.beginPath();ctx.arc(x,y,Math.max(.48,sz),0,TAU);ctx.fill();if(j%7===0)radial(x,y,sz*4,sz*4,c,.23);}
    }
  }
  if(v===1){
   const horiz=h*.43;radial(w*.53,horiz,w*.73,h*.36,c,.55);radial(w*.55,h*.82,w*.65,h*.42,c,.24);
   for(let j=0;j<34;j++){
     const k=j/33,y=horiz+h*.58*k*k, dx=w*(.13+.19*k)*Math.sin(t+j*.3);
     streak(w*.50+dx,y,w*(.15+k*.51),q*(.002+k*.014),.003*Math.sin(t+j),c,.11+k*.28);
     if(newer&&j%4===1){
      const run=w*(.50+(.19+k*.32)*Math.cos(t-j*.30));
      streak(run,y+h*.039*Math.sin(t+j),w*(.068+k*.29),q*(.004+k*.009),.012*Math.cos(t+j),palette(c,1),.34+k*.19);
     }
   }
  }
  if(v===2){
   const premium=scene.remaster!==false;
   const cx=w*(premium?.69+.042*Math.cos(t):.46),cy=h*.39+(Math.sin(t)*(premium?.029:.014)*h);
   radial(cx,cy,w*.66,h*.50,c,premium?.72:.84);
   if(premium)for(let j=0;j<11;j++){
    const u=rand(j+350),v=rand(j+61),x=w*(u+.185*Math.cos(t+j*.39));
    streak(x,h*(.28+.32*v+.027*Math.sin(t+j)),w*(.11+.19*v),h*(.021+.032*u),-.14,palette(c,j),.18+.31*v);
   }radial(cx,cy,q*.16,q*.16,c,.94);
   if(premium){const rose=palette(c,2);radial(w*(.57+.077*Math.sin(t)),h*.59,w*.56,h*.17,rose,.44);
    streak(w*.29,h*(.49+.034*Math.cos(2*t)),w*.39,h*.046,-.14,rose,.35);}
   ctx.globalCompositeOperation='source-over';
   for(let j=0;j<5;j++){
    ctx.beginPath();
    for(let i=0;i<=65;i++){const x=w*i/65,k=i/65;const y=h*(.48+j*.084+(.057+j*.003)*Math.sin(k*TAU*1.85+j*.97)+.025*Math.sin(k*TAU*4.27+j)+.011*Math.sin(k*TAU*.65+t)*(.3+j*.12));i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
    ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle=rgba(c.map((z,i)=>Math.round(z*(.22-j*.036)+[14,8,17][i])),.61+j*.084);ctx.fill();
   }
   ctx.globalCompositeOperation='screen';
  }
 }
 if(scene.style==='worship'){
  if(v===0){
   const r=q*.57,cx=w*.50,cy=h*.55;
   ctx.save();ctx.translate(cx,cy);ctx.rotate((newer?.119:.04)*Math.sin(t));
   for(let j=0;j<9;j++)for(let k=0;k<3;k++){
    const theta=j*TAU/9,t2=theta+TAU/9, r0=(.12+k*.29)*r,r1=(.37+k*.29)*r;
    const cc=palette(c,j+k), a2=(.17+.20*(.5+.5*Math.sin(t+j*.44+k*.8)))*a;
    path(ctx,[polar(r0,theta+.026),polar(r1,theta+.021),polar(r1*1.06,(theta+t2)/2),polar(r1,t2-.021),polar(r0,t2-.026)]);
    ctx.fillStyle=rgba(cc,a2);ctx.fill();ctx.lineWidth=Math.max(1,q*.004);ctx.strokeStyle=rgba(cc,a2*.46);ctx.stroke();
    if(newer){
     const shine=Math.max(0,Math.cos(theta+.30+2*t))**3;
     streak(...polar(r1*.86,theta+.25),q*.073,q*.026,theta-.48,cc,.64*shine);
    }
   }
   ctx.restore();radial(cx,cy,w*.71,h*.57,c,.31);
  }
  if(v===1)crossArt(ctx,w,h,t,U,{mode:'light',x:w*.53,y:h*.49,height:q*.494,width:q*.281,thickness:q*.064,
   c,alt:palette(c,3),base:[1,3,5].map(n=>parseInt(scene.bg.slice(n,n+2),16)),level:a,glow:.76,travel:.57});
  if(v===2){
   for(let j=0;j<7;j++){const f=j/6,x=(.11+f*.78)*w, y=h*(.78+rand(j*3)*.17), p=.76+.24*Math.sin(t*2+j*1.57);
    radial(x,y,q*(.064+rand(j)*.17),q*.22,c,.73*p);
    const flicker=q*(newer?.015:.008)*Math.sin(t*3+j);
    if(newer){
     streak(x+flicker,h*(.86+.10*Math.sin(t+j*.83)),q*.10,q*.016,-.58,palette(c,3),.41*p);
     const r=(j%2?.7:1)*q*.0043;radial(x+flicker,y-q*.013,r*6,r*8,c,.62*p);
    }
    path(ctx,[[x-q*.009,y],[x+flicker,y-q*.034],[x+q*.008,y],[x,y+q*.012]]);ctx.fillStyle=rgba(c,.69*p*a);ctx.fill();
    streak(x,y+q*.064,q*.12,q*.010,PI/2,c,.25);
   }
  }
 }
 if(scene.style==='ambient'){
  if(v===0){
   for(let j=0;j<11;j++){
    const k=j/10,x=w*(k+(newer?.118:.055)*Math.sin(t+j*.26)),y=h*(.82-k*.68);
    streak(x,y,diag*.65,q*(.02+k*.05),-.54+.045*Math.sin(t),palette(c,j),.36);
   }
  }
  if(v===1){
   const x=w*.53+w*.035*Math.sin(t),y=h*.49+h*(newer?.046:.027)*Math.cos(t),r=q*.29;
   const gr=ctx.createRadialGradient(x,y,r*.42,x,y,r*1.62);
   gr.addColorStop(0,rgba(c,0));gr.addColorStop(.39,rgba(c,.04*a));gr.addColorStop(.48,rgba(c,.64*a));gr.addColorStop(.56,rgba(palette(c,1),.24*a));gr.addColorStop(.73,rgba(c,.06*a));gr.addColorStop(1,rgba(c,0));
   ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
   const Q=step=>r*(1+step*.037);
   for(let j=0;j<7;j++){ctx.beginPath();ctx.arc(x,y,Q(j),t+j*.44,t+j*.44+PI*(.73+j*.048));ctx.lineWidth=Math.max(.65,q*((newer?.0020:.0014)+j*.00023));ctx.strokeStyle=rgba(c,a*(.36-j*.039));ctx.stroke();}
  }
  if(v===2){
   const hy=h*.51,x0=w*(.5+.046*Math.sin(t));
   radial(x0,hy,w*.67,h*.39,c,.44);
   for(let j=-12;j<=12;j++){ctx.beginPath();ctx.moveTo(x0+j*w*.019,hy);ctx.lineTo(x0+j*w*.132,h*1.05);ctx.lineWidth=Math.max(.58,q*.0017);ctx.strokeStyle=rgba(c,a*.18);ctx.stroke();}
   for(let j=0;j<16;j++){
    const k=(j+(newer?4:1)*t/TAU)%16/16,y=hy+h*.64*k*k*k;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.lineWidth=Math.max(.6,q*.002*k);ctx.strokeStyle=rgba(c,a*.35*k*(1-k*.5)*(newer?Math.min(1,(1-k)*12):1));ctx.stroke();
   }
  }
 }
}

function water(ctx,w,h,t,c,a,v,U,newer=false){
 const {glow,rgba,rand}=U,q=Math.min(w,h),n=v===1?9:1;
 if(v===2){
  for(let j=0;j<23;j++){
   const k=j/22, y=h*(.14+k*.71),grad=ctx.createLinearGradient(0,y,w,y);
   grad.addColorStop(0,rgba(c,0));grad.addColorStop(.31,rgba(palette(c,j),a*(.13+.11*k)));grad.addColorStop(.64,rgba(c,a*(.08+.22*k)));grad.addColorStop(1,rgba(c,0));
   ctx.lineWidth=Math.max(.8,q*(.0016+k*.007));ctx.strokeStyle=grad;ctx.beginPath();
   for(let i=0;i<= (newer?67:42);i++){
    const f=i/(newer?67:42), x=w*f, wave=Math.sin(t+f*11+3*k)+.37*Math.cos(t*2+f*6+j*.34);
    const yy=y+q*(.025+.064*k)*(wave+(newer?.26*Math.sin(4*f+3*k-t):0));
    i?ctx.lineTo(x,yy):ctx.moveTo(x,yy);
   }ctx.stroke();
   if(newer&&j%3===1){
    const px=w*(.48+(.27+.14*k)*Math.cos(t+3*k)), width=w*(.16+.06*k);
    const steel=ctx.createLinearGradient(px-width,0,px+width,0);
    steel.addColorStop(0,rgba(c,0));steel.addColorStop(.42,rgba(palette(c,j),a*.68));
    steel.addColorStop(.54,rgba(c,a*.82));steel.addColorStop(1,rgba(c,0));
    ctx.strokeStyle=steel;ctx.lineWidth=Math.max(.72,q*(.0019+k*.004));ctx.stroke();
   }
  }
  return;
 }
 for(let j=0;j<n;j++){
  const x=w*(v===1?.12+rand(j*7)*.76:.49+.10*Math.sin(t)),y=h*(v===1?.28+rand(j*7+3)*.64:.57+.06*Math.cos(t)),cs=palette(c,j+1);
  for(let k=0;k<(v===1?3:13);k++){
   const r=(k/(v===1?3:13)+t/TAU+(v===1?rand(j*7+1):0))%1, sz=q*(v===1?.28:.82)*(r+.014), wave=Math.sin(PI*r)**2;
   const g=ctx.createLinearGradient(x-sz,y-sz*.5,x+sz,y+sz*.5);
   g.addColorStop(0,rgba(cs,a*.046*wave));g.addColorStop(.44,rgba(c,a*.58*wave));g.addColorStop(.64,rgba(c,a*.18*wave));g.addColorStop(1,rgba(cs,a*.29*wave));
   ctx.beginPath();ctx.ellipse(x,y,sz,sz*(v===1?.44:.54),-.08+.05*Math.sin(t+k),0,TAU);ctx.strokeStyle=g;ctx.lineWidth=Math.max(.6,q*(v===1?.003:.004)*wave);ctx.stroke();
  }
  if(v===0)glow(ctx,x,y,w*.52,h*.46,c,a*.30);
  if(newer){
   const phase=t+j*.72, xx=x+q*.21*Math.cos(phase),yy=y+q*.071*Math.sin(phase);
   glow(ctx,xx,yy,q*(v===1?.17:.41),q*(v===1?.045:.074),cs,a*(v===1?.16:.35));
  }
 }
}
function fog(ctx,w,h,t,c,a,v,U,newer=false){
 const {glow,rand}=U,q=Math.min(w,h),n=v===0?14:15;
 for(let j=0;j<n;j++){
  const k=j/(n-1), p=j*.78, x=v===0?w*(.52+.16*Math.sin(p)+(newer?.14:.073)*Math.sin(t+p)):(.03+k*.94+(newer?.17:.085)*Math.sin(t+p))*w;
  const y=(v===0?.86-k*.72+.065*Math.sin(t+p): v===1?.78+.14*Math.cos(t+p)-k*.17:.37+.27*Math.cos(k*TAU)+.08*Math.sin(t+p))*h;
  ctx.save();ctx.translate(x,y);ctx.rotate(v===0?-1.16+.24*Math.sin(t+p):.16*Math.sin(t+p));
  glow(ctx,0,0,v===0?q*(.19+k*.18):Math.max(w*.23,q*.24),q*(v===0?.052+k*.105:.092+k*.13),palette(c,v+j),a*(.13+.16*rand(j+13)));
  if(newer&&j%2===0){
   const deep=rand(j*7+89), lift=.05+.10*deep, exposure=.45+.23*Math.sin(t+j*.82);
   glow(ctx,q*.065,q*lift,v===0?q*.22:w*.26,q*(.045+.028*deep),palette(c,j+2),a*exposure);
  }
  ctx.restore();
 }
}
function lights(ctx,w,h,t,c,a,v,U,newer=false){
 const {glow,rand}=U,q=Math.min(w,h),n=[9,12,34][v];
 for(let j=0;j<n;j++){
   const k=j/(n-1), x=v===0?w*(k+(newer?.098:.06)*Math.sin(t+j*.2)):v===1?w*(.05+.90*k+(newer?.072:.018)*Math.cos(t+j)):w*(.08+.86*rand(j*7)+(newer?.088*Math.sin(t+j):0)),y=v===2?h*(.08+.84*rand(j*7+1)+(newer?.075*Math.cos(t+j):0)):h*(.26+.08*Math.cos(t+k*3));
   const p=(v===0?1.09+j*.095:v===1?1.59:.41)+.13*Math.sin(t+j*.52), cs=palette(c,j+v), b=v===2?(.12+.48*rand(j*7+3))*(.63+.37*Math.sin(t*2+j)): .15+k*.18;
   ctx.save();ctx.translate(x,y);ctx.rotate(p);
   glow(ctx,0,0,v===2?q*(.018+.036*rand(j*7+5)):h*.88,v===2?q*.009:q*(.025+.033*k),cs,a*b);
   if(v===2)glow(ctx,0,0,q*.008,q*.027,c,a*b*.58);
   if(newer&&v!==2&&j%2===0)glow(ctx,h*.26*Math.sin(t+j*.81),0,h*.23,q*.039,c,a*b*.85);
   ctx.restore();
   if(v===0&&j%2===0)glow(ctx,x,y,q*.105,q*.105,c,a*.24);
 }
}
function silk(ctx,w,h,t,c,a,v,U,newer=false){
 const {glow,rgba}=U,q=Math.min(w,h);
 if(v===0){for(let side of [-1,1])for(let j=0;j<9;j++){
   const k=j/8, x=w*(side<0?.033+k*.134:.967-k*.134)+side*w*(newer?.049:.02)*Math.sin(t+j*.52);
   ctx.save();ctx.translate(x,h*.53);ctx.rotate(side*(.05+.06*Math.cos(t+j)));
   glow(ctx,0,0,q*(.026+k*.01),h*(.69-k*.12),palette(c,j),a*(.32-k*.16));
   if(newer&&j%2===0)glow(ctx,0,h*.36*Math.sin(t+j*.59),q*(.028+k*.01),h*.33,c,a*(.60-k*.19));
   ctx.restore();
  }
 }else{
  for(let j=0;j<8;j++){
   const k=j/7,x0=v===1?w*.05:-w*.22,x1=v===1?w*.95:w*1.17, yy=h*(v===1?(j%2?.095:.90)+(k-.5)*.035:.21+k*.15);
   const grad=ctx.createLinearGradient(x0,0,x1,0);
   grad.addColorStop(0,rgba(c,a*.025));grad.addColorStop(.18,rgba(c,a*(.35+k*.19)));grad.addColorStop(.58,rgba(palette(c,j),a*.33));grad.addColorStop(1,rgba(c,a*.03));
   ctx.beginPath();ctx.moveTo(x0,yy);ctx.bezierCurveTo(w*.20,yy+q*(v===1?(newer?.143:.061):newer?.31:.26)*Math.sin(t+j*.4),w*.63,yy-q*(v===1?(newer?.125:.067):newer?.37:.30)*Math.cos(t+j*.37),x1,yy+q*(v===1?0:.24));ctx.lineWidth=Math.max(.9,q*(v===1?.003+k*.003:.016+k*.054));ctx.strokeStyle=grad;ctx.stroke();
   if(newer&&v===1&&j%3===1){
    const x=w*(.50+.40*Math.cos(t+j*.45)), width=w*(.19+.082*Math.sin(t+j*.39));
    const gleam=ctx.createLinearGradient(x-width,0,x+width,0);
    gleam.addColorStop(0,rgba(c,0));gleam.addColorStop(.42,rgba(palette(c,j),a*.50));gleam.addColorStop(.57,rgba(c,a*.71));gleam.addColorStop(1,rgba(c,0));
    ctx.lineWidth=q*.026;ctx.strokeStyle=gleam;ctx.stroke();
    glow(ctx,x,yy,q*.32,q*.068,palette(c,3),a*.33);
   }
  }
 }
}
function overlay(ctx,w,h,t,c,conf,U){
 const {glow,rgba,rand}=U, q=Math.min(w,h), e=conf.fx||{}, a=id=>clamp(+e[id]||0,0,100)/100;
 ctx.save(); ctx.globalCompositeOperation='screen';
 if(a('ripple')>0)water(ctx,w,h,t,c,a('ripple')*.64,0,U);
 if(a('haze')>0)fog(ctx,w,h,t,c,a('haze')*.73,1,U);
 if(a('sweep')>0)lights(ctx,w,h,t,c,a('sweep')*.70,0,U);
 if(a('silk')>0)silk(ctx,w,h,t,c,a('silk')*.74,0,U);
 if(a('bloom')>0){const s=a('bloom');glow(ctx,w*(.61+.10*Math.sin(t)),h*(.35+.08*Math.cos(t)),w*.66,h*.59,c,s*.55);glow(ctx,w*.17,h*.78,w*.41,h*.50,palette(c,3),s*.28);}
 if(a('rays')>0){const s=a('rays');for(let j=0;j<10;j++){
   ctx.save();ctx.translate(w*(.41+.06*Math.cos(t))+q*.021*j,h*.16);ctx.rotate(1+j*.15+Math.sin(t+j*.62)*.061);
   glow(ctx,q*.32,0,q*.79,q*(.025+.026*rand(j*2)),c,s*(.18+.21*rand(j)));ctx.restore();
 }}
 if(a('bokeh')>0){const s=a('bokeh');for(let j=0;j<29;j++){
   const f=j*7,p=rand(f+3)*TAU,x=w*(rand(f)+.045*Math.sin(t+p)),y=h*(rand(f+1)+.048*Math.cos(t+p)),r=q*(.011+.060*rand(f+2)**2);
   glow(ctx,x,y,r,r,palette(c,j),s*(.23+.22*Math.sin(t+p)));
 }}
 if(a('dust')>0){const s=a('dust');for(let j=0;j<102;j++){
  const f=j*7,p=rand(f+3)*TAU,x=w*(rand(f)+.035*Math.sin(t+p)),y=h*(rand(f+1)+.035*Math.cos(t+p));
  ctx.fillStyle=rgba(c,s*(.10+.64*rand(f+4))*(.66+.34*Math.cos(t+p)));ctx.beginPath();ctx.arc(x,y,Math.max(.55,q*(.00058+.0039*rand(f+2)**3)),0,TAU);ctx.fill();
 }}
 ctx.restore();
 if(a('vignette')>0){const s=a('vignette');
  ctx.save();ctx.translate(w/2,h/2);ctx.scale(w*.66,h*.72);
  const vg=ctx.createRadialGradient(0,0,.34,0,0,1.06);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(.42,'rgba(0,0,0,0)');vg.addColorStop(1,rgba([0,0,0],s*.96));ctx.fillStyle=vg;ctx.fillRect(-2,-2,4,4);ctx.restore();
 }
}
function titleLayout(ctx,w,h,conf){
 const title=String(conf.title||'').trim().slice(0,54), sub=String(conf.titleSub||'').trim().slice(0,62);
 if(!conf.titleOn||!title)return null;
 const q=Math.min(w,h),cx=w*.5,cy0=h*({top:.20,center:.50,bottom:.80}[conf.titlePos]||.80);
 const size=q*.055*clamp((conf.titleSize||100)/100,.60,1.60),p=q*.040,max=w*.79;
 ctx.save();ctx.font='700 '+size+'px system-ui, sans-serif';const tw=ctx.measureText(title).width;
 ctx.font='520 '+(size*.56)+'px system-ui, sans-serif';const sw=ctx.measureText(sub).width;ctx.restore();
 const width=Math.min(w*.95,Math.min(max,Math.max(tw,sw))+p*3.3);
 const band=Math.max(q*.085,size*(sub?2.22:1.55));
 return {title,sub,q,size,p,max,box:{x:cx-width/2,y:cy0-band/2,w:width,h:band}};
}
function titleBounds(ctx,w,h,conf){
 const layout=titleLayout(ctx,w,h,conf);
 return layout&&placedTitle(layout,w,h,conf);
}
function placedTitle(layout,w,h,conf){
 if(!conf.placements?.title)return layout.box;
 const placement=typeof PreviewPlacement==='undefined'?require('./placement.js'):PreviewPlacement;
 return placement.place(layout.box,w,h,conf.placements.title);
}
function drawTitle(ctx,w,h,c,conf,U){
 const layout=titleLayout(ctx,w,h,conf);if(!layout)return;
 const {rgba}=U,{title,sub,q,size,p,max}=layout;
 const {x,y,w:width,h:band}=placedTitle(layout,w,h,conf),cx=x+width/2,cy=y+band/2,tip=q*.037;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 if(conf.titleStyle==='card'){
   ctx.fillStyle='rgba(11,9,17,.89)';ctx.fillRect(x,cy-band/2,width,band);
   ctx.fillStyle=rgba(c,.86);ctx.fillRect(x,cy+band/2-q*.005,width,q*.005);
 }else if(conf.titleStyle!=='plain'){
   const g=ctx.createLinearGradient(x,cy,x+width,cy);g.addColorStop(0,rgba(c,.21));g.addColorStop(.22,'rgba(11,9,17,.91)');g.addColorStop(.78,'rgba(11,9,17,.91)');g.addColorStop(1,rgba(c,.21));
   path(ctx,[[x,cy-band/2],[x+width,cy-band/2],[x+width-tip,cy],[x+width,cy+band/2],[x,cy+band/2],[x+tip,cy]]);
   ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=rgba(c,.76);ctx.lineWidth=Math.max(.8,q*.002);ctx.stroke();
 }else{ctx.shadowColor='#080711';ctx.shadowBlur=Math.max(2,q*.016);}
 ctx.fillStyle=conf.titleColor||'#ffffff';ctx.font='700 '+size+'px system-ui, sans-serif';ctx.fillText(title,cx,cy+(sub?-size*.30:size*.03),Math.min(max,width-p));
 if(sub){ctx.font='520 '+(size*.56)+'px system-ui, sans-serif';ctx.globalAlpha=.89;ctx.fillText(sub,cx,cy+size*.43,Math.min(max,width-p));}
 ctx.restore();
}
return {categories,looks,oldCats,effects,crossArt,render,overlay,drawTitle,titleBounds,titleLayout};
})();
if(typeof module!=='undefined')module.exports=ExtraStudio;