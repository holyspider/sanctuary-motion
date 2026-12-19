'use strict';
/** Original procedural scenery: stable recipes, periodic motion, no bundled media. */
const PackStudio = (() => {
 const recipes= typeof PackRecipes!=='undefined' ? PackRecipes : require('./pack-data.js');
 const TAU=2*Math.PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
 const mix=(a,b,t)=>a+(b-a)*t;
 const palettes={
  neptune:['#090d27','#64dbfe','#4b57f6'],confetti:['#17102a','#fba645','#dd60ed'],
  ultraviolet:['#150e27','#c3a7ff','#9b41de'],fireworks:['#210f24','#ff93a6','#ffb235'],
  bethlehem:['#1b1123','#ffd994','#99a1e8'],moonrise:['#090d23','#d9dbff','#385cd3'],
  orchid:['#260f2b','#ec9afc','#7364ef'],ember:['#200a17','#ffad62','#ef4461'],
  scarletorbit:['#1c0b17','#ff4d64','#ffbc73'],
  mint:['#071c20','#8bfbe2','#39ad8b'],lagoon:['#061922','#68e9dc','#3e91de'],
  dawnlagoon:['#0b1827','#69e2d1','#ffc481'],mistshore:['#142032','#a8daed','#6dc0bb'],
  fern:['#0e2118','#a4e2a5','#20a995'],sunset:['#250e24','#ffb470','#e04c9a'],
  gem:['#120f29','#69e5fb','#77df9f'],sunrise:['#211020','#ffdc9b','#fb806b'],
  frost:['#0d1b31','#d6f4ff','#76b4e9'],ochre:['#271c22','#f4ba75','#a97387'],
  harvest:['#28181e','#ffcc7e','#da6247'],denim:['#101624','#a5c5ff','#4d6aaa'],
  pine:['#12201f','#c8e8aa','#6fae95'],signal:['#0e1d20','#d2ff76','#65e1d9'],
  pearl:['#1b1928','#eadef7','#b7a4dd'],retro:['#23172d','#ffc177','#67e4dc'],
  nightcity:['#120c2a','#ff81c7','#6f8cff'],gold:['#281c23','#ffe2a0','#d28f54'],
  twilight:['#1b1132','#ae9fff','#e36faa'],rose:['#29162a','#ffc5d9','#c573e9'],
  flag:['#111b32','#eab9bc','#8baeff']
 };
 const families={
  ridge:['Sanctuary','Ranges','Elevation','Haze','Drift','Roughness','Layered mountain silhouettes under a drifting sunrise.'],
  vault:['Sanctuary','Arches','Span','Radiance','Breathing','Taper','Luminous nested cathedral arches frame the lyrics.'],
  contour:['Sanctuary','Lines','Amplitude','Ink','Flow','Frequency','Fine topographic waves trace the edges of the screen.'],
  bokeh:['Light','Lens orbs','Focus size','Light bloom','Lens drift','Iris detail','Soft orbs hover at different depths with concentric iris rings.'],
  bloom:['Light','Light pools','Spill radius','Glow level','Wander','Halation','Color washes breathe around the edges of the canvas.'],
  rays:['Light','Light shafts','Shaft width','Shaft intensity','Sweep','Fan spread','Shafts of colored light sweep through a deep wash.'],
  veil:['Light','Silk layers','Fold width','Sheen','Silk sway','Fold curvature','Translucent color layers turn like soft silk.'],
  current:['Nature','Water bands','Wave scale','Reflection','Current','Surface depth','Reflected wave contours drift across a dark water surface.'],
  horizon:['Nature','Landscape layers','Relief scale','Horizon light','Atmosphere drift','Terrain texture','Layered silhouettes shape a quiet, receding horizon.'],
  garden:['Nature','Sprig count','Leaf scale','Leaf glint','Wind sway','Branch detail','Branching silhouettes and curved leaves sway in the light.'],
  weather:['Nature','Weather detail','Mist scale','Mist light','Air drift','Particle detail','Atmospheric clouds and fine droplets move through layered mist.'],
  pigment:['Pigment','Pigment pools','Brush scale','Pigment glow','Paint flow','Edge variation','Organic stains spread in pooled color and luminous brush layers.'],
  paper:['Pigment','Overprint marks','Print scale','Ink level','Registration drift','Paper grain','Broken-edged paper blocks overlap across a textured print.'],
  ribbon:['Pigment','Ribbon count','Ribbon width','Ribbon sheen','Fabric sway','Ribbon curl','Broad looping banners trace animated fabric curves.'],
  glass:['Geometry','Facet count','Facet scale','Glass edge light','Refraction','Shard detail','Sculpted facets catch contrasting lines of refracted light.'],
  grid:['Geometry','Pattern count','Tile scale','Edge light','Pattern drift','Spacing','Rectangular cells and rails animate in a geometric field.'],
  signal:['Geometry','Pulse count','Signal scale','Signal glow','Pulse drift','Trail length','Digital traces and points pulse against a quiet dark field.'],
  orbit:['Geometry','Orbit count','Orbit radius','Arc light','Orbital sway','Orbit eccentricity','Elliptical light tracks bend around a shifting center.'],
  spark:['Seasonal','Spark density','Spark scale','Spark intensity','Spark drift','Sparkle','Small particles and flecks of glass catch moving light.'],
  motif:['Seasonal','Motif count','Motif scale','Motif light','Motif sway','Ornament detail','Originally drawn ornaments and leaf-like geometry drift at the margins.'],
  symbol:['Seasonal','Scene detail','Scene scale','Scene light','Scene drift','Engraved details','An original landscape with starlight and graphic accents leaves space for the message.']
 };
 // Personality holds the energy floor, not the duration: wall-clock pacing
 // still follows the studio's Speed, Movement and Loop Duration controls.
 const quietNames=/quiet|soft|stillwater|prayer|hush|candlelit|bethlehem|low winter/i;
 const livelyNames=/ticker|diode|neon|confetti|pulse|spark shower|fanfare|warp gate|frequency|firework/i;
 const energyByFamily={bokeh:1.06,bloom:1.36,rays:1.14,veil:.86,current:1.17,horizon:1.3,garden:1.22,weather:1.24,
  pigment:1.11,paper:.93,ribbon:.83,glass:1.04,grid:1.06,signal:1.27,orbit:1.28,spark:1.19,motif:1.02,symbol:1.04};
 const layouts=['Perimeter','Side framing','Lower field','Upper canopy','Asymmetric','Diagonal'];
 const hash=s=>{let z=2166136261;for(const c of s)z=Math.imul(z^c.charCodeAt(0),16777619);return z>>>0;};
 const rnd=(seed,n)=>{let x=Math.imul((n+1)^seed,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
 const categories=['Sanctuary','Light','Nature','Pigment','Geometry','Seasonal'].map(x=>'Pack Studio · '+x);
 const looks=recipes.map(([name,family,palette,layout],order)=>{
  if(!Object.hasOwn(families,family)||!Object.hasOwn(palettes,palette)||!/^([0-5])$/.test(layout))throw new Error('Invalid Pack Studio recipe at '+order);
  const id='pack-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  const seed=hash(id), r=i=>rnd(seed,i), [group,...guide]=families[family];
  const [bg,accent,second]=palettes[palette];
  const defaults=[33+r(10)*45,37+r(11)*27,47+r(12)*21,30+r(13)*29,24+r(14)*54].map(Math.round);
  return {id,name,category:'Pack Studio · '+group,kind:'pack-motion',family,
   bg,accent,second,seed,shape:Math.floor(r(15)*4),strength:Math.round(59+r(16)*15),
   detail:guide[5]+' Original '+group.toLowerCase()+' collection look.',
   controls:guide.slice(0,5).map((label,i)=>({label,key:'v'+i,value:defaults[i],discrete:i===0,
    tip:'Adjust '+label.toLowerCase()+' while keeping the motion loop seamless.'})).concat(
    {label:'Composition',key:'layout',value:+layout,options:layouts,tip:'Choose where the artwork sits around the canvas.'})};
 });
 const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 function render(ctx,w,h,t,c,level,l,U,s){
  const {glow,rgba}=U, a=clamp(level), d=s.v0,z=s.v1,b=s.v2,f=s.v3,k=s.v4;
  const upgraded=l.remaster!==false;
  const quiet=quietNames.test(l.name), energy=(energyByFamily[l.family]||1)*(quiet?.78:livelyNames.test(l.name)?1.10:1);
  const wind=f*energy, flowAlpha=clamp(wind*2.05);
  if(a<=0)return;
  const A=a*(.14+.88*b), q=Math.min(w,h), n=Math.round(3+d*13), scale=.62+z*.78, layout=s.layout,
   R=j=>rnd(l.seed,j), shape=l.shape, c2=hex(l.second||l.accent), c3=c.map((v,i)=>Math.round(mix(v,c2[i],.5)));
  const sw=j=>j%3===0?c2:j%3===1?c:c3;
  const g=(x,y,rx,ry,col,op)=>glow(ctx,x,y,Math.max(.01,rx),Math.max(.01,ry),col,op);
  const phase=i=>t+TAU*R(i);
  const bias=R(81), winding=TAU*R(83), turn=R(84)<.5?-1:1, speed=R(85)>.73?2:1;
  const close=i=>.52+.93*R(i*19+601);
  const pulse=i=>upgraded?Math.sin(phase(i)+.21*Math.sin(2*t+winding))*f:0;

  if (['ridge','vault','contour'].includes(l.family)) {
   ctx.save();
   const cx=[.5,.5,.68,.32,.26,.74][layout]*w;
   const cy=[.5,.58,.72,.28,.46,.62][layout]*h;
   const drift=wind*Math.sin(t+winding);
   g(cx,cy,q*scale*.65,q*.52,c,A*.52);
   if(l.family==='vault'){
    for(let i=0;i<n;i++){
     const u=i/n, wave=Math.sin(phase(1)+u*4);
     const span=w*(.18+.42*u)*scale*(1+.06*wave*wind);
     const top=h*(.31-.46*u+.026*drift), foot=top+h*(.15+k*.45);
     ctx.beginPath();
     ctx.moveTo(cx-span,h);
     ctx.lineTo(cx-span,foot);
     ctx.bezierCurveTo(cx-span,top,cx-span*k,top,cx,top-h*.12*k);
     ctx.bezierCurveTo(cx+span*k,top,cx+span,top,cx+span,foot);
     ctx.lineTo(cx+span,h);
     for(const width of [12,2]){
      ctx.lineWidth=q*width/900;
      ctx.strokeStyle=rgba(sw(i),A*(width===2?.59:.09)*(1+.38*wave*wind));
      ctx.stroke();
     }
    }
   }else{
    const hills=l.family==='ridge', count=hills?Math.ceil(n/2):n*3;
    for(let i=0;i<count;i++){
     const u=i/count, offset=hills?R(i)*TAU:u*2;
     ctx.beginPath();
     for(let j=0;j<=128;j++){
      const x=j/128, angle=x*(5+R(37)*4)+offset+wind*.35*Math.sin(t+u*3);
      const roll=Math.sin(angle)+.38*Math.sin(angle*2.6+winding)+k*.16*Math.sin(angle*7+drift);
      const y=hills?h*(.61+.42*u-.13*z+.079*scale*roll-.12*Math.abs(x-cx/w)):
       cy+h*(.37*(u-.5)+.11*scale*roll+.065*Math.sin(x*13+u*5+t)*wind);
      if(j)ctx.lineTo(x*w,y);else ctx.moveTo(0,y);
     }
     ctx.lineWidth=q*(hills?1.6:1)/720;
     ctx.strokeStyle=rgba(sw(i),A*(hills?.39:.54));
     ctx.stroke();
     if(hills){
      ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();
      ctx.fillStyle=rgba(hex(l.bg),a*.87);ctx.fill();
      ctx.fillStyle=rgba(c3,A*.54*(1-u));ctx.fill();
     }
    }
   }
   ctx.restore();
   return;
  }
  function place(i,drift=f){
   const u=R(i*9+1), v=R(i*9+2), r=R(i*9+3);let x=u,y=v;
   if(layout===0){if(r<.5)x=u<.5?u*.60:.70+(u-.5)*.60;else y=v<.5?v*.60:.70+(v-.5)*.60;}
   else if(layout===1)x=r<.5?u*.32:.68+u*.32;
   else if(layout===2)y=.58+v*.46;
   else if(layout===3)y=v*.42;
   else if(layout===4){x=(R(450)<.5?.10:.48)+u*.41;y=.08+v*.85;}
   else y=.20+.64*x+(v-.5)*.43;
   if(!upgraded)return [w*(x+.094*drift*Math.sin(phase(i*9+4))),h*(y+.102*drift*Math.cos(phase(i*9+5)))];
   const p=phase(i*9+4), d0=close(i)*drift*energy, bank=Math.sin(t+winding), taper=Math.cos(p+winding*.4);
   // A common wind direction plus independent parallax, not random wobbling.
   const along=turn*d0*((.097+.107*bias)*Math.sin(p)+.066*bank), cross=d0*(.087*taper+.028*Math.cos(2*t+winding));
   if(layout===5)return [w*(x+along),h*(y+along*.62+cross*.58)];
   if(layout===1)return [w*(x+along*.62),h*(y+cross+along*.56)];
   return [w*(x+along+cross*.18),h*(y+cross)];
  }
  const point=(x,y,r,col,op)=>{
   ctx.fillStyle=rgba(col,op);ctx.beginPath();ctx.arc(x,y,Math.max(.35,r),0,TAU);ctx.fill();
  };
  const ellipse=(x,y,rx,ry,tilt,from,to,col,op,width)=>{
   ctx.strokeStyle=rgba(col,op);ctx.lineWidth=Math.max(.4,width);
   ctx.beginPath();ctx.ellipse(x,y,Math.max(.35,rx),Math.max(.35,ry),tilt,from,to);ctx.stroke();
  };
  const polygon=(points,col,op,outline=0)=>{
   ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
   ctx.fillStyle=rgba(col,op);ctx.fill();
   if(outline){ctx.lineWidth=Math.max(.6,outline);ctx.strokeStyle=rgba(col,op*1.35);ctx.stroke();}
  };
  const line=(points,col,op,width)=>{
   ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
   ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=rgba(col,op);ctx.lineWidth=Math.max(.4,width);ctx.stroke();
  };
  const diminish=(x,y)=>1-(upgraded?.79:.72)*Math.exp(-(((x/w-.5)/.31)**2+((y/h-.5)/.28)**2));
  const frac=x=>x-Math.floor(x);
 // Each transit wraps beyond the frame by more than the largest mark/blur.
 // Moving layers travel continuously without fades or reversals; the
 // Drift control governs their contribution as well as the parallax.
 const fly=(i,mode)=>{
  const u=R(i*13+151),v=R(i*13+152),d0=R(i*13+153), offset=R(i*13+154);
  const cycles=mode==='rain'?(1+(i%3!==0?1:0)):mode==='snow'?(1+(i%5===0?1:0)):1;
  const p=frac(t/TAU*cycles+offset), sway=Math.sin(t+(i%29)*1.37);
  if(mode==='rain'||mode==='snow'){
   const sy=-.18+1.36*p, x=layout===1?(i%2?.72:.06)+u*.22:u;
   return [w*(x+(mode==='rain'?.039:.061)*d0*sway),h*sy];
  }
  const step=wind*close(i), x0=(turn>0?p:1-p);
  if(layout===2)return [w*(-.19+1.38*x0),h*(.64+v*.29+.056*step*sway)];
  if(layout===3)return [w*(-.19+1.38*x0),h*(.045+v*.29+.055*step*sway)];
  if(layout===1)return [w*((i%2?.74:.03)+u*.23+.035*step*sway),h*(-.17+1.34*p)];
  if(layout===5)return [w*(-.30+1.60*x0),h*(.25+.49*x0+(v-.5)*.25+.065*step*sway)];
  return [w*(-.19+1.38*x0),h*((layout===4?.49:.12)+v*(layout===4?.30:.76)+.07*step*sway)];
 };
  ctx.save();
  switch(l.family){
  case 'bokeh':
   if(upgraded&&l.id==='pack-low-winter-lanterns'){
    // Soft out-of-focus lights pass near the sides; their silhouettes remain
    // large enough to read on a phone without a bright central lyric wash.
    for(let j=0;j<3;j++){
     const wave=t+j*.68, side=j===1?1:-1, dx=flowAlpha*(.081+.021*j)*Math.sin(wave);
     const x=w*(.50+side*(.29+dx)),y=h*((j===2?.72:.52)+.19*flowAlpha*Math.sin(wave+.18));
     const rr=q*(.079+.013*j)*scale, op=A*(.59-.10*j)*diminish(x,y), light=sw(j+1);
     g(x,y,rr*2.24,rr*2.03,light,op*.79);
     ellipse(x,y,rr,rr*.81,side*.27,0,TAU,light,op*.41,q*.0015);
     g(x+side*rr*.24,y-rr*.24,rr*.57,rr*.44,sw(j+2),op*.52);
    }
   }
   for(let i=0;i<n*2;i++){
    const [x,y]=place(i), col=sw(i), aperture=pulse(i+211),r=q*scale*(.008+(.118+.077*k)*R(i+211)**2)*(1+(upgraded?.38:.23)*aperture);
    const alpha=A*diminish(x,y)*(.15+.61*R(i+310))*(.9+.1*f*Math.cos(phase(i+145)));
    g(x,y,r*(1.2+.9*k),r*(1.2+.9*k),col,alpha*.72);
    if(upgraded&&i%4===1){
     // Larger, softer iris ghosts pass behind the sharp rings.
     const [gx,gy]=fly(i+731,'spark'), rr=Math.min(q*.09,r*(.85+.75*k));
     g(gx,gy,rr*1.9,rr*1.42,col,alpha*.43*flowAlpha*diminish(gx,gy));
    }
    if(i%3!==shape%3||k>.65)ellipse(x,y,r,r*(.73+.22*R(86+i)),R(67+i),0,TAU,col,alpha*(.20+.39*k),q*(.0012+.003*k));
    if(shape%2&&i%3===0)point(x-r*.23,y-r*.18,r*.25,col,alpha*.3);
    if(upgraded&&i%3===0){
     const tint=sw(i+1), tilt=R(i+180)*TAU, start=tilt+.52*aperture;
     ellipse(x,y,r*(.89+.14*k),r*.91,tilt,start,start+TAU*(.26+.20*bias),tint,alpha*(.39+.28*k),q*.0018);
     g(x-r*.35,y-r*.31,r*.58,r*.41,tint,alpha*.42);
    }
   }
   break;
  case 'bloom':
   for(let i=0;i<n;i++){
    const [x,y]=place(i), col=sw(i), opacity=A*(.22+.4*R(i+28))*diminish(x,y);
    const rr=q*scale*(.16+.54*R(i+78));
    g(x,y,rr*(1.0+1.4*k),rr*(.75+.35*R(i+87)),col,opacity);
    if((i+shape)%3===0){
     g(x+rr*.17,y-rr*.15,rr*.33,rr*.42,sw(i+1),opacity*(.28+.26*k));
     if(upgraded){
      const wave=t+TAU*R(i+587), spread=rr*(.91+.22*Math.sin(wave)*wind);
      ctx.save();ctx.translate(x+rr*(.10+.62*wind*Math.sin(wave)),y+rr*(.18+.51*wind*Math.cos(wave)));
      ctx.rotate((.19+.61*bias)*turn+.29*wind*Math.sin(wave));
      g(0,0,spread*1.38,rr*(.14+.17*k),sw(i+1),opacity*.86);
      g(rr*.31,rr*.08,rr*.38,rr*.28,col,opacity*.56);ctx.restore();
     }
    }
   }
   break;
  case 'rays':
   for(let i=0;i<n+2;i++){
    const [x,y]=place(i), col=sw(i), p=phase(i+105);
    const angle=R(121)*TAU+(R(i+122)-.5)*(.24+2.44*k)+(upgraded?wind*.49:f*.20)*Math.sin(p);
    const length=q*(.69+R(i+87)*1.25), width=q*scale*(.006+R(i+46)*.077);
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);g(length*.27,0,length,width,col,A*diminish(x,y)*(.17+.37*R(i+84)));
    if((i+shape)%3===0)line([[0,0],[length*.61,0]],col,A*.26,width*.11);
    if(upgraded&&i%4===shape){
     const lead=length*(.37+.32*wind*Math.sin(p+.65));
     g(lead,0,length*.43,width*.27,sw(i+1),A*.38*diminish(x,y));
    }
    ctx.restore();
   }
   break;
  case 'current':
  case 'ribbon':
  case 'veil': {
   const water=l.family==='current', silk=l.family==='ribbon';
   const base=layout===2?.73:layout===3?.29:layout===4?.58:.50;
   for(let row=0;row<n+(water?11:2);row++){
    const far=row/(n+(water?10:1)), p=phase(73+row), spread=(water?.44:.67)*scale, y=h*(base+(far-.5)*spread);
    const col=sw(row), opacity=A*(water?.14+.19*far:.24+.29*R(row+78));
    const points=[];
    for(let j=0;j<=35;j++){
     const u=j/35;
     const slope=layout===5?.38*(u-.5):layout===1?.17*Math.cos(u*TAU):0;
     const amp=upgraded?(.84+.29*bias):1, swing=upgraded?.39*f*Math.sin(2*t+u*4+winding)*far:0;
     const widthWave=upgraded?.88+.28*(1-Math.abs(2*u-1)):1;
     const adv=upgraded?wind*(water?2.42:silk?1.46:1.22)*Math.sin(t+winding-row*.15+u*3.2):0;
     const wave=(.043+.13*k)*scale*amp*widthWave*Math.sin((3.6+shape*2.0)*u+row*.49+f*Math.sin(p)+swing+adv)+
      (.019+.065*k)*Math.sin((13.8+shape*1.2)*u-row*.24+f*1.7*Math.cos(p)+swing*1.7-adv*.80);
     points.push([(-.18+1.36*u)*w,y+h*(wave+slope)]);
    }
    const width=q*scale*(water?.001+.006*far:silk?.050+.065*k:.077+.088*k);
    line(points,col,opacity,width);
    if(upgraded&&water&&row%4===shape) {
     const wave=t+winding+row*.32, j=Math.round(17+10*Math.cos(wave));
     const [x,y0]=points[j], rr=q*(.05+.09*k);
     g(x,y0,rr*1.45,rr*.28,col,opacity*(.95+.30*flowAlpha)*diminish(x,y0));
     if(j>1&&j<34)line(points.slice(j-2,j+3),sw(row+1),opacity*.80,q*.0027);
    }
    if(!water||row%3===0)line(points.map(([x,y])=>[x,y-width*.19]),sw(row+1),opacity*.51,width*.15);
    if(upgraded&&row%3===shape%3){
     const tilt=water?-.14:(.095-.18*bias), shift=width*(water?.20:.32);
     const hi=points.map(([x,y],i)=>[x,y-shift+i/35*shift*tilt]);
     const shade=ctx.createLinearGradient(0,y,w,y+h*.09), spec=opacity*(.63+.14*pulse(row+129));
     const lit=.46+.29*flowAlpha*Math.sin(t+row*.31+winding), spread=water?.15:.22;
     shade.addColorStop(0,rgba(c,0));shade.addColorStop(Math.max(.01,lit-spread),rgba(c,0));
     shade.addColorStop(lit,rgba(water?c2:c,spec));shade.addColorStop(Math.min(.99,lit+spread),rgba(c2,0));shade.addColorStop(1,rgba(c2,0));
     ctx.beginPath();hi.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=shade;ctx.lineWidth=Math.max(.4,q*(water?.0014:.0026));ctx.stroke();
    }
   }
   break;}
  case 'horizon':
  case 'symbol': {
   const symbolic=l.family==='symbol', p=phase(38);
   const anchor=[.50,R(30)<.5?.22:.78,.50,.48,R(30)<.5?.32:.68,.58][layout];
   const base=[.56,.58,.67,.39,.54,.60][layout], X=anchor+(R(20)-.5)*(.34+.23*k);
   const Y=base-.20+f*.024*Math.sin(p), rx=q*scale*(.15+.22*k);
   g(w*X,h*Y,rx*2.8,rx*1.8,c,A*.68);
   g(w*X,h*Y,rx*.48,rx*.48,c2,A*.64);
   if(upgraded){
    const hazeX=w*(X+(.45+.30*bias)*wind*Math.sin(t+winding)), hazeY=h*(base+.10*pulse(299)), edge=rx*(.38+.12*pulse(288));
    g(hazeX,hazeY,rx*3.7,edge,c2,A*.62);g(w*(1-X+.29*wind*Math.sin(t+winding+.82)),h*(base-.05),rx*3.05,edge*.56,c,A*.46);
    for(let j=0;j<5;j++){
     const u=frac(turn*t/TAU+R(838+j)), x=w*(-.37+u*1.74), y=h*(base-.15+.31*R(742+j));
     const width=w*(.11+.17*R(690+j)), loft=h*(.024+.028*R(761+j));
     g(x,y,width,loft,sw(j+1),A*(.38+.37*k)*flowAlpha*diminish(x,y));
     const y0=y+loft*1.38, rim=loft*(.16+.19*bias);
     g(x-width*.16,y0,width*.70,rim,sw(j+2),A*(.34+.30*k)*flowAlpha*diminish(x,y0));
    }
   }
   const contours=3+Math.round(d*7);
   for(let j=0;j<contours;j++){
    const ridge=[], y=h*(base+j*.035-(contours-1)*.017+(upgraded?.019*pulse(j+144)*j/contours:0)), slide=f*Math.sin(phase(41+j))*(upgraded?.47+bias*.24:.19);
    for(let i=0;i<=36;i++){const u=i/36;
     const small=(shape+3)*u*3.45+j*1.6, broad=(shape+2.7)*u*1.32+j*.47;
     ridge.push([w*u,y+h*(layout===5?.24*(u-.5):0)+q*scale*(.035+.057*k)*(Math.sin(broad+slide)+(.21+.41*k)*Math.sin(small+slide*.55))]);
    }
    const wash=ctx.createLinearGradient(0,y-q*.08,0,y+q*.27);
    wash.addColorStop(0,rgba(sw(j),A*(.24+.05*j)));wash.addColorStop(1,rgba(sw(j),0));
    ctx.beginPath();ridge.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle=wash;ctx.fill();
    line(ridge,sw(j),A*(.16+.024*j),q*.002);
   }
   if(upgraded&&!symbolic){
    // A distinct moving reflection pins the eye at the water/land junction.
    // Keep its brightness confined below the lyrics, away from the sky.
    const shore=/lagoon|shoreline|wetlands/i.test(l.name), sun=/dawn|sunrise|open blue/i.test(l.name);
    if(shore||sun){
     const off=layout===4?.18:0, center=.47+off+.36*Math.sin(t+winding),
      rr=w*(shore?.17:.22), fy=h*(base+.135+.034*Math.sin(t+winding+.8));
     const light=sun?c2:c3, op=A*(shore?.56:.40)*flowAlpha;
     g(w*center,fy,rr,q*.039,light,op);
     for(let j=0;j<4;j++){
      const shift=rr*.27*Math.sin(t+winding+j*.45)+rr*(R(1306+j)-.5)*.64,
            left=w*center+shift-rr*(.31+.36*R(1772+j)), right=w*center+shift+rr*(.27+.36*R(1731+j)),
            yy=fy+(j-1.5)*q*.009;
      ctx.beginPath();ctx.moveTo(left,yy);ctx.quadraticCurveTo(w*center+shift,yy+q*.004,right,yy-q*.002);
      const gl=ctx.createLinearGradient(left,yy,right,yy);gl.addColorStop(0,rgba(light,0));
      gl.addColorStop(.52,rgba(light,op*(.46+.15*R(638+j))));gl.addColorStop(1,rgba(light,0));
      ctx.strokeStyle=gl;ctx.lineWidth=Math.max(.45,q*(.0011+.0014*R(619+j)));ctx.stroke();
     }
    }
   }
   if(upgraded&&symbolic){
    // Side luminaires establish recognizable movement without blinking the
    // star or erasing the stable silhouette at the loop's end.
    for(let j=0;j<9;j++){
     const x=w*((j%2?.69:.06)+.25*R(999+j)), p=frac(t/TAU+R(1001+j));
     const y=h*(-.14+1.28*p), rr=q*(.003+.006*R(1084+j));
     const op=A*flowAlpha*(.29+.35*R(708+j))*diminish(x,y);
     g(x,y,rr*6.8,rr*4.4,sw(j),op*.42);point(x,y,rr,sw(j),op);
    }
   }
   if(symbolic){
    const spokes=shape%2===0?4:8, rr=q*scale*(.025+.062*k)*(1+.075*f*Math.sin(p));
    if(upgraded) {
     const spin=R(792)*TAU+turn*t, r1=rr*(1.52+.20*wind*Math.sin(p));
     ellipse(w*X,h*Y,r1,r1*.92,0,spin,spin+TAU*.31,c2,A*.47*flowAlpha,q*.00165);
     ellipse(w*X,h*Y,r1,r1*.92,0,spin+TAU*.50,spin+TAU*.66,c,A*.34*flowAlpha,q*.0014);
    }
    g(w*X,h*Y,rr*3.1,rr*2.2,c,A*.75);
    for(let j=0;j<spokes;j++){
     const angle=j/spokes*TAU+shape*.24, x=w*X,y=h*Y;
     polygon([[x,y],[x+rr*.21*Math.cos(angle+.45),y+rr*.21*Math.sin(angle+.45)],[x+rr*Math.cos(angle),y+rr*Math.sin(angle)],[x+rr*.21*Math.cos(angle-.45),y+rr*.21*Math.sin(angle-.45)]],sw(j),A*.76);
    }
    if(layout===2&&shape<2){
     const x=w*(.19+.52*R(184)),y=h*.69,w1=q*.19*scale,h1=q*.11*scale;
     polygon([[x-w1,y],[x-w1,y-h1],[x,y-h1*2],[x+w1,y-h1],[x+w1,y],[x+w1*.63,y],[x+w1*.63,y-h1*.86],[x,y-h1*1.55],[x-w1*.63,y-h1*.86],[x-w1*.63,y]],c2,A*.56,q*.001);
    }
   }
   break;}
  case 'garden':
  case 'motif':
   for(let i=0;i<n;i++){
    const [x,y]=place(i), p=phase(i+45), depth=upgraded?.83+.46*close(i):1, length=q*scale*(.065+.29*R(115+i))*depth;
    const col=sw(i), op=A*diminish(x,y)*(.35+.55*R(i+39)), twist=(R(149+i)-.5)*1.4+(upgraded?wind*.76:f*.42)*Math.sin(p)+(upgraded?.16*pulse(i+577):0);
    ctx.save();ctx.translate(x,y);ctx.rotate(twist);
    if(l.family==='garden'){
     const buds=3+Math.round(k*8), stemWidth=q*scale*.003;
     const breeze=upgraded?wind*(.22+.23*bias)*Math.sin(t+winding+i*.49):0;
     line([[0,0],[length*(.10+breeze*.33),-length*.58],[length*breeze,-length]],col,op,stemWidth);
     if(upgraded&&i%3===1)g(length*.12,-length*.61,length*.33,length*.52,sw(i+1),op*.32);
     for(let j=0;j<buds;j++){
      const u=(j+1)/(buds+1), lx=Math.sin(u*Math.PI)*length*(.035+.14*k), ly=-u*length, dir=j%2?1:-1;
      const wing=upgraded?1+.48*pulse(i*11+j+37):1;
      const lean=length*breeze*u*u;
      ctx.beginPath();ctx.moveTo(lx*.16+lean,ly);
      ctx.quadraticCurveTo(lx*1.9*dir*wing+lean,ly+length*.035,lx*dir*wing+lean,ly-length*.24);
      ctx.quadraticCurveTo(lx*.67*dir+lean,ly-length*.14,lx*.16+lean,ly);
      ctx.fillStyle=rgba(sw(i+j),op*(.49+.28*u));ctx.fill();
      if((j+shape)%3===0)g(lx*dir*wing+lean,ly-length*.20,length*.18,length*.15,sw(i+j),op*.54);
      if(upgraded&&j%2===0)line([[lx*.16+lean,ly],[lx*.64*dir*wing+lean,ly-length*.14]],sw(i+j+1),op*.39,stemWidth*.56);
     }
    }else{
     const r=length*(.43+.35*k), corners=shape===1?4:shape===2?6:shape===3?3:8;
     const points=Array.from({length:corners*2},(_,j)=>{const ang=j/(corners*2)*TAU+R(190+i), rr=r*(j%2?(shape===3?.75:.29+k*.34):1);return [rr*Math.cos(ang),rr*Math.sin(ang)];});
     polygon(points,col,op*.45,q*.0025);ellipse(0,0,r*1.06,r*1.06,0,0,TAU,sw(i+1),op*.27,q*.002);
     g(0,0,r*.89,r*.89,col,op*.46);
    }
    ctx.restore();
   }
   break;
  case 'pigment':
  case 'paper': {
   const ink=l.family==='pigment';
   for(let i=0;i<n+2;i++){
    const [x,y]=place(i), rr=q*scale*(.085+.27*R(64+i)), p=phase(36+i);
    const col=sw(i), op=A*diminish(x,y)*(.18+.42*R(i+53)), denom=ink?22:8+shape*2;
    const outline=(offset)=>Array.from({length:denom},(_,j)=>{
     const angle=j/denom*TAU+(R(i+150)-.5)*(ink?.6:1.7)+(upgraded?wind*.22:f*.085)*Math.sin(p);
     const radius=rr*(.38+R(200+i*denom+j)*(.36+.72*k))*(1+(upgraded?wind*.17:f*.065)*Math.cos(p+j*.35));
     return [x+offset+Math.cos(angle)*radius*(1.05+R(i+26)*.7),y-offset*.34+Math.sin(angle)*radius];
    });
    if(ink&&upgraded){
     // A wet contour is smooth; paper retains its cut, angular silhouette.
     const points=outline(0), wet=ctx.createRadialGradient(x,y,0,x,y,rr*1.94);
     wet.addColorStop(0,rgba(sw(i+1),op*.31));wet.addColorStop(.41,rgba(col,op*.34));
     wet.addColorStop(.76,rgba(col,op*.84));wet.addColorStop(1,rgba(sw(i+1),0));
     ctx.beginPath();
     const midpoint=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5];ctx.moveTo(...midpoint(points.at(-1),points[0]));
     points.forEach((u,i)=>ctx.quadraticCurveTo(...u,...midpoint(u,points[(i+1)%points.length])));ctx.closePath();
     ctx.fillStyle=wet;ctx.fill();ctx.lineWidth=Math.max(.31,q*.00085);ctx.strokeStyle=rgba(col,op*(.32+.41*k));ctx.stroke();
    }else polygon(outline(0),col,op,ink?0:q*.0009);
    if(ink){g(x,y,rr,rr*.72,col,op*.5);
     if(!upgraded)polygon(outline(rr*.16*(1+k)),sw(i+1),op*.51);
     else g(x+rr*(.21+.47*pulse(i+467)),y-rr*(.18+.25*pulse(i+601)),rr*.71,rr*.38,sw(i+1),op*.65);
    }else line([[x-rr*.65,y-rr*.14],[x+rr*.76,y+rr*.33]],sw(i+1),op*.76,q*(.004+.008*k));
   }
   for(let i=0;i<n*(ink?6:11);i++){
    const [x,y]=place(i+180), r=q*scale*(.0008+.008*R(i+400)**3)*(1+k);
    point(x,y,r,sw(i),A*diminish(x,y)*(.10+.18*R(i+458)));
   }
   break;}
  case 'glass':
  case 'grid': {
   const glass=l.family==='glass';
   for(let i=0;i<n*2;i++){
    const [x,y]=place(i), rr=q*scale*(.030+.132*R(i+63)), p=phase(71+i);
    const op=A*diminish(x,y)*(.22+.42*R(i+85)), col=sw(i), tilt=(R(i+45)-.5)*(glass?1.6:.20)+(upgraded?wind*(glass?.76:.44):f*.22)*Math.sin(p)+shape*.055;
    ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
    if(glass){
     const verts=3+(i+shape)%4;
     const points=Array.from({length:verts},(_,j)=>{const angle=j/verts*TAU, r=rr*(.67+.65*R(280+i*verts+j));return [r*Math.cos(angle),r*Math.sin(angle)*(.48+.83*k)];});
     polygon(points,col,op*.58,q*scale*.0024);line([[0,0],points[0],points[1]],sw(i+1),op*.92,q*.0023);
     if((i+shape)%3===0)g(rr*.13,-rr*.10,rr*.84,rr*.53,sw(i+1),op*.48);
     if(upgraded){
      const f0=.52+.46*pulse(i+562), p0=points[1],p1=points[2], tilt=1+shape*.06;
      line([[p0[0]*f0,p0[1]*f0],[p1[0]*tilt,p1[1]*tilt]],sw(i+2),op*.86,q*.0016);
     }
    }else{
     const wide=rr*(1.03+1.91*k)*(.71+.45*R(i+60)), tall=rr*(i%3&&shape%2?.51:1.3);
     ctx.fillStyle=rgba(col,op*.38);ctx.fillRect(-wide/2,-tall/2,wide,tall);
     ctx.strokeStyle=rgba(col,op*.65);ctx.lineWidth=Math.max(.5,q*.0021);ctx.strokeRect(-wide/2,-tall/2,wide,tall);
     line([[-wide/2,-tall/2],[wide/2,-tall/2],[wide/2,tall/2]],sw(i+1),op*.9,q*.003);
     if(upgraded&&i%3!==0){
      const axis=wide*.40*flowAlpha*Math.sin(t+R(i+368)*TAU);
      line([[axis,-tall*.46],[axis,tall*.46]],sw(i+2),op*.79,q*.0020);
     }
    }
    ctx.restore();
   }
   break;}
  case 'signal':
   if(upgraded&&flowAlpha>0){
    // Scanners travel offscreen between quiet geometric carrier lines.
    for(let j=0;j<4;j++){
     const [x,y]=fly(j+194,'signal'), long=q*(.10+.09*k), pin=q*(.0017+.001*close(j)), col=sw(j+1);
     const vertical=layout===1, dx=vertical?0:long,dy=vertical?long:0, op=A*(livelyNames.test(l.name)?.91:.74)*flowAlpha*diminish(x,y);
     line([[x-dx*.65,y-dy*.65],[x+dx*.32,y+dy*.32]],col,op,pin);
     g(x,y,vertical?long*.22:long*.62,vertical?long*.62:long*.22,col,op*.66);
     if(/ticker|specks/i.test(l.name)){
      for(let k0=0;k0<3;k0++){
       const tx=x-dx*(.055+.17*k0),ty=y-dy*(.055+.17*k0), rr=pin*(1.65-.24*k0);
       point(tx,ty,rr,sw(j+k0+2),op*(.88-.17*k0));
      }
      g(x,y,vertical?long*.37:long*.60,vertical?long*.60:long*.37,sw(j+2),op*.48);
     }
    }
   }
   for(let i=0;i<n*4;i++){
    // Snap only the static base. Snapping animated positions would cause visible jumps.
    const [xx,yy]=place(i,0), p=phase(87+i), col=sw(i);
    const x=w*Math.round(xx/w*(12+shape*6))/(12+shape*6)+f*q*(upgraded?.067:.041)*Math.sin(p);
    const y=h*Math.round(yy/h*(8+shape*3))/(8+shape*3)+f*q*(upgraded?.060:.042)*Math.cos(p);
    const op=A*diminish(x,y)*(.19+.52*R(i+432)), len=q*scale*(.012+.10*k)*(.43+R(i+97));
    const ang=shape%2===0?0:Math.PI/2, dx=len*Math.cos(ang),dy=len*Math.sin(ang);
    line([[x,y],[x+dx,y+dy]],col,op,q*scale*(.0018+.0044*k));
    if(upgraded&&i%3!==0){
     const t0=.49+.46*Math.sin(p+speed*t), parity=i%2?1:-1;
     const x0=x+dx*t0,y0=y+dy*t0;
     line([[x0,y0],[x0+dy*.32*parity+dx*.16,y0-dx*.32*parity+dy*.16]],sw(i+1),op*.76,q*scale*.00165);
     if(i%5===0){g(x0,y0,len*.28,len*.28,sw(i+1),op*.65);point(x0,y0,q*.0029,sw(i+1),op*.95);}
    }
    if(i%3===0)g(x,y,len*.44,len*.44,sw(i+1),op*.66);
    point(x,y,q*scale*.0038,col,op*.87);
   }
   break;
  case 'orbit':
   if(upgraded&&l.id==='pack-red-orbit-flare'){
    // Broad, visible transit around one orbit rather than a small wobble.
    // Keep the rotating core toward the third line, leaving room for lyrics.
    const x=w*.739,y=h*.515,rx=q*scale*.33,ry=q*scale*(.21+.16*k);
    const tilt=-.48+.15*wind*Math.sin(t+winding),ca=Math.cos(tilt),sa=Math.sin(tilt);
    const orbit=(r,angle)=>[x+r*(rx*Math.cos(angle)*ca-ry*Math.sin(angle)*sa),
     y+r*(rx*Math.cos(angle)*sa+ry*Math.sin(angle)*ca)];
    const angle=turn*t+winding+.38*wind*Math.sin(t), pulseA=A*(.69+.28*flowAlpha);
    g(x,y,rx*1.80,ry*1.28,c,pulseA*.45);
    for(let j=0;j<3;j++){
     const lane=1+j*.19, lead=angle+(j-1)*.22, accent=j===1?c2:c;
     const [sx,sy]=orbit(lane,lead), rr=q*(j===0?.047:j===1?.028:.015);
     const op=pulseA*diminish(sx,sy)*(1-j*.16);
     ellipse(x,y,rx*lane,ry*lane,tilt,0,TAU,accent,A*(.32-j*.055),q*.0017);
     const tail=lead-turn*(.72+j*.09), a0=Math.min(lead,tail), a1=Math.max(lead,tail);
     ellipse(x,y,rx*lane,ry*lane,tilt,a0,a1,accent,op*.61,q*(.0028-j*.00048));
     g(sx,sy,rr*3.9,rr*3.1,c,op*.79);g(sx,sy,rr*1.75,rr*1.45,accent,op*.88);
     point(sx,sy,rr*.31,c2,op*.89);
    }
   }else if(upgraded&&/flare|disc|satellite/i.test(l.name)&&flowAlpha>0){
    // A full continuous transit on one coherent elliptical lane makes a
    // distant body recognizable, rather than relying on shimmering dust.
    const xx=w*(layout===3?.44:.65),yy=h*(layout===3?.29:.54), rx=q*scale*.42,ry=q*scale*(.18+.17*k);
    const beta=turn*t+winding, angle=.24*(layout===5?-1:1), ca=Math.cos(angle),sa=Math.sin(angle);
    const offX=rx*Math.cos(beta),offY=ry*Math.sin(beta), px=xx+offX*ca-offY*sa,py=yy+offX*sa+offY*ca;
    const alpha=A*.79*flowAlpha*diminish(px,py), rr=q*(.016+.019*k);
    ellipse(xx,yy,rx,ry,angle,beta-.42,beta+.46,c2,alpha*.68,q*.0033);
    g(px,py,rr*4.9,rr*3.6,c,alpha*.76);g(px,py,rr*2.9,rr*2.2,c2,alpha*.76);
    if(/disc/i.test(l.name))ellipse(px,py,rr,rr*.78,angle,.32,TAU-.24,c,alpha*.82,q*.002);
    else point(px,py,rr*.39,c3,alpha*.77);
   }
   for(let i=0;i<n;i++){
    const [x,y]=place(i%3), p=phase(93+i), col=sw(i), amp=A*diminish(x,y)*(.25+.51*R(i+318));
    const radius=q*scale*(.09+.44*(i+1)/n), rx=radius*(1.04+.43*k),ry=radius*(.30+.75*k), angle=(R(i+41)-.5)*1.9+f*.36*Math.sin(p);
    const start=R(i+89)*TAU+f*.58*Math.cos(p)+(upgraded?.25*pulse(i+333):0);
    const arcStart=upgraded&&flowAlpha>0&&i%3!==0?start+turn*t:start;
    ellipse(x,y,rx,ry,angle,arcStart,arcStart+TAU*(.58+.12*k+.08*shape),col,amp,q*(.0017+.004*k));
    if(i%3!==0){
     const beta=arcStart+TAU*(.18+R(i+81)*.38)+f*.73*Math.sin(p);
     const X=rx*Math.cos(beta),Y=ry*Math.sin(beta), px=x+X*Math.cos(angle)-Y*Math.sin(angle),py=y+X*Math.sin(angle)+Y*Math.cos(angle);
     g(px,py,q*(upgraded?.081:.062)*scale,q*(upgraded?.081:.062)*scale,col,amp*(upgraded?.92:.84));point(px,py,q*(upgraded?.0058:.0038)*scale,sw(i+1),amp*(upgraded?.91:.85));
     if(upgraded&&i%3===1){
      const comet=q*scale*(.014+.007*k), bright=sw(i+2);
      g(px,py,comet*4.8,comet*2.9,bright,amp*.41);
      ellipse(x,y,rx*1.013,ry*1.013,angle,beta-.39,beta+.11,bright,amp*.51,q*.0031);
     }
     if(upgraded)ellipse(x,y,rx*1.015,ry*1.015,angle,beta-.17,beta+.11,sw(i+2),amp*.70,q*.00145);
    }
   }
   break;
  case 'weather':
  case 'spark': {
   const mist=l.family==='weather', mode=!mist?(/shower|dustfall/i.test(l.name)?'snow':'spark'):/rain/i.test(l.name)?'rain':/snow|glacial/i.test(l.name)?'snow':'mist';
   if(upgraded&&l.id==='pack-opal-spark-shower'){
    // A few readable lit strands descend with the flecks. They recycle past
    // both edges instead of flashing or turning around at the loop boundary.
    for(let j=0;j<13;j++){
     const side=j%2, lane=.05+.24*R(1890+j)+(side?.66:0), p=frac(t/TAU+R(1920+j));
     const x=w*(lane+.021*flowAlpha*Math.sin(t+j*.68)),y=h*(-.22+1.44*p);
     const rr=q*(.004+.008*R(1950+j))*scale, len=q*(.036+.040*R(1980+j));
     const col=sw(j), op=A*(.42+.38*R(2010+j))*flowAlpha*diminish(x,y);
     const gradient=ctx.createLinearGradient(x,y-len,x,y);
     gradient.addColorStop(0,rgba(col,0));gradient.addColorStop(1,rgba(col,op*.81));
     ctx.beginPath();ctx.moveTo(x-rr*.69,y-len);ctx.lineTo(x,y);ctx.strokeStyle=gradient;ctx.lineWidth=rr*.43;ctx.stroke();
     g(x,y,rr*4.8,rr*3.6,sw(j+1),op*.75);point(x,y,rr*.47,col,op);
    }
   }
   if(mist)for(let i=0;i<n;i++){
    const [x,y]=place(i), rr=q*scale*(.075+.28*R(i+177));
    g(x,y,rr*(1.77+.88*k),rr*.49,sw(i),A*diminish(x,y)*.23);
    if(upgraded&&i%2===0){
     const wave=pulse(i+376), lean=Math.cos(t+winding+R(i+479));
     g(x+rr*(.39+.88*wave),y-rr*(.31+.45*wind*lean),rr*1.8,rr*.45,sw(i+1),A*diminish(x,y)*(.31+.10*wave));
    }
   }
   for(let i=0;i<n*(mist?5:10);i++){
    const travel=upgraded&&wind>0&&(mode==='rain'||mode==='snow'||(!mist&&i%3!==0));
    const [x,y]=travel?fly(i+38,mode):place(i+38), p=phase(i+296), col=sw(i);
    const r=q*scale*(.0007+(.005+.010*k)*R(i+239)**3)*(upgraded?1.18+.24*pulse(i+111):1);
    const special=upgraded&&(i+shape)%(mode==='rain'?8:13)===0, focal=special?r+q*(mist?.0047:.0061):r;
    const op=A*diminish(x,y)*(.18+.63*R(i+84))*(1-.38*f*(.5+.5*Math.sin(p)));
    if(travel&&mode==='rain')line([[x,y],[x+focal*.70,y+focal*(4.9+6*k)]],col,op*(special?1.38:1),focal*.92);
    else if(mist&&shape%2===0&&mode!=='snow')line([[x,y],[x+r*.8,y+r*(1.8+3*k)]],col,op,r*.6);
    else if(!mist&&shape%2===0&&i%4===0)polygon([[x-r,y],[x,y-r*1.5],[x+r,y],[x,y+r*1.5]],col,op);
    else point(x,y,focal,col,op);
    if(i%19===0||special){
     g(x,y,focal*5.1,focal*5.1,sw(i+1),op*.83);
     if(upgraded&&!mist){
      const flicker=.36+.33*pulse(i+790), lens=r*(2.7+1.7*bias);
      line([[x-lens,y],[x+lens,y]],sw(i+1),op*flicker,q*.0011);
      line([[x,y-lens*.63],[x,y+lens*.63]],sw(i+1),op*flicker,q*.00079);
     }
    }
   }
   break;}
  }
  // The center mask only eases the enhanced high-energy fabric families.
  // This is spatial lighting, never a temporal fade. A stackable finish
  // must stay transparent rather than adding the preset's background tint.
  if(upgraded&&!l.overlay&&(l.family==='veil'||l.family==='ribbon')){
   ctx.save();ctx.globalCompositeOperation='source-over';ctx.translate(w*.50,h*.49);ctx.scale(w*.34,h*.31);
   const neutral=hex(l.bg), wash=ctx.createRadialGradient(0,0,.05,0,0,1);
   wash.addColorStop(0,rgba(neutral,.30));wash.addColorStop(.50,rgba(neutral,.23));wash.addColorStop(1,rgba(neutral,0));
   ctx.fillStyle=wash;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  ctx.restore();
 }
 return {looks,categories,render};
})();
if(typeof module!=='undefined')module.exports=PackStudio;
