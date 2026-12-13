'use strict';
// Procedural landscapes and precipitation. All travel periods are whole loops.
const Weather=(()=>{
 const category='Weather', {sin,cos,PI}=Math, tau=PI*2;
 const rows=[
  ['window','Rainy Window','#061427','#b7eaff','#ff924d','City lights refracted through rain on glass',['Droplets','Bead size','Street lights','Trails','Lens blur']],
  ['pines','Winter Pines','#0b2032','#f3fbff','#92bcdc','Snow falling through a misty evergreen forest',['Snowfall','Flake size','Sky light','Wind','Mist']],
  ['fog','Valley Fog','#162038','#f7d4a5','#959aca','Banks of dawn fog between mountain ridges',['Fog banks','Cloud scale','Sunlight','Drift','Mist']],
  ['pond','Rain on the Lake','#06141c','#80deff','#6290ae','Raindrops spreading into rings across a mountain lake',['Ripples','Ring size','Reflections','Rain','Mist']],
  ['sun','Sunlit Clouds','#2c2549','#ffba65','#f48283','Sunlit cloud banks above layered hills',['Clouds','Cloud scale','Sunlight','Wind','Haze']],
  ['squall','Mountain Storm','#081827','#cedfff','#728da7','Wind-driven rain and dark clouds along a ridge',['Rainfall','Streak length','Sky light','Wind','Fog']]
 ];
 const looks=rows.map(([design,name,bg,accent,second,detail,labels])=>({
  id:'weather-'+design,kind:'weather',design,name,category,bg,accent,second,detail,strength:92,
  controls:[...labels.map((label,i)=>({key:'v'+i,label,value:[63,55,73,48,55][i],tip:'',discrete:i===0})),
   {key:'layout',label:'Orientation',value:0,options:['Original','Mirror horizontally']}]
 }));
 function random(i){
  let n=Math.imul(i^0x43d9ad31,0x7feb352d);
  n=Math.imul(n^(n>>>16),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
 }
 // Distribute fractional speeds across the population, never across time.
 // Each particle travels an integer number of spans with a constant derivative.
 function fall(flow,rate,i,passes,seed){
  const count=Math.max(1,Math.floor(rate*passes+random(i+46177)));
  const u=seed+flow*count;
  return u-Math.floor(u);
 }
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const blend=(a,b,v)=>a.map((x,i)=>Math.round(x+(b[i]-x)*v));
 function render(ctx,w,h,t,c,a,l,U,options,arrange){
  const {rgba,glow}=U,R=random,q=Math.min(w,h),bg=rgb(l.bg),b=rgb(l.second);
  const {v0:d,v1:z,v2:e,v3:f,v4:k,layout}=options(l,t),p=t/tau;
  const type=l.design, snowy=type==='pines', storm=type==='squall', pond=type==='pond';
  const white=[247,252,255], light=a*(.16+.84*e);
  const skyCalm=type==='sun'?.77:storm?.77:type==='fog'?.86:snowy?.90:.97;
  const azimuth=[.15,.77,.31,.62,.45,.21][looks.findIndex(look=>look.design===type)]||.5;
  const fill=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();};
  const haze=(y,strength)=>glow(ctx,.5*w,y*h,1.1*w,.34*h,c,strength);
  ctx.save();arrange(ctx,w,h,layout);
  if(type==='window'){
   glow(ctx,w*(.25+.09*f*cos(t)),h*(.28+.04*f*sin(2*t)),.76*w,.78*h,c,.53*light);
   glow(ctx,w*(.86+.034*f*sin(t)),h*(.64+.09*f*cos(t)),w*.49,h*.55,b,.76*light);
   // A distant street. Soft lights change size with the focal plane.
   for(let i=0;i<86;i++){
    const u=R(i),x=w*(u+.009*cos(t+i)),y=h*(.61+(R(i+300)-.5)*(.18+Math.abs(.5-u)*1.23));
    const r=q*(.009+(.016+.102*k)*R(i+200)**2)*(1+.12*f*sin(t+i*.98)),color=R(i+100)>.48?b:c;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    const intensity=light*(.18+.62*R(i+400))*(.9+.1*cos(t+i));
    g.addColorStop(0,rgba(color,intensity));g.addColorStop(.68-.35*k,rgba(color,intensity*.92));g.addColorStop(1,rgba(color,0));
    fill(x,y,r,g);
    if(i%4===0)glow(ctx,x,h*.85,r*.86,h*.28,color,intensity*.5);
   }
  }else{
   const sky=ctx.createLinearGradient(0,0,0,h);
   sky.addColorStop(0,rgba(b,light*.38));sky.addColorStop(.44,rgba(c,light*skyCalm));sky.addColorStop(1,rgba(b,light*.15));
   ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   if(type==='fog'||type==='sun'){
    const x=w*(.73+.058*f*sin(t)),y=h*(.24+.037*sin(t+azimuth));
    glow(ctx,x,y,w*.37,h*.43,c,light*skyCalm);
    const disk=ctx.createRadialGradient(x,y,q*.012,x,y,q*(.055+.009*f*cos(t)));
    disk.addColorStop(0,rgba(white,light*.92));disk.addColorStop(.65,rgba(blend(white,c,.22),light*.85));
    disk.addColorStop(1,rgba(c,0));fill(x,y,q*(.055+.009*f*cos(t)),disk);
   }
   if(type==='sun'||storm){
    for(let i=0;i<(storm?52:25+Math.round(87*d));i++){
     const layer=R(i+367), phase=t+azimuth*6+i*.16;
     const x=w*(R(i)*1.35-.18+(.13+.21*layer)*f*(.78*cos(phase)+.22*cos(2*t+i*.23))), y=h*(.035+.31*R(i+489)+(.024+.059*layer)*f*sin(phase));
     const r=q*(.06+R(i+972)*.28)*(storm?1:.5+z), center=Math.exp(-((x/w-.5)**2/.11+(y/h-.49)**2/.13));
     const tone=light*(.76-.36*center);
     glow(ctx,x,y+r*.18,r*1.89,r*.49,b,tone*(.23+.20*layer));
     glow(ctx,x+r*.32,y-r*.02,r*1.36,r*.33,storm?b:c,tone*(.20+.18*layer));
     if(i%4===0){
      const shine=(.58+.30*cos(phase+.9))*(.72+.28*layer), rim=storm?blend(b,c,.43):blend(c,white,.35);
      glow(ctx,x+r*.27,y-r*.25,r*1.29,r*.13,rim,tone*shine*(storm?.37:.61));
     }
    }
   }
   if(!l.overlay){
    ctx.globalCompositeOperation='source-over';
    for(let j=0;j<5;j++){
     const ridge=u=>{
      let y=(pond?.26:.34)+j*(pond?.062:.128)+.084*sin(u*5+2*j)+.04*cos(u*13+j);
      for(let r=1;r<=6;r++)y+=.033*sin(u*17*(2**r)+j*r*17)/(1.82**r);
      return y;
     };
     const color=blend(bg,b,.57-j*.13);
     ctx.fillStyle=rgba(color,a);ctx.beginPath();ctx.moveTo(0,h);
     for(let i=0;i<=560;i++)ctx.lineTo(i*w/560,h*ridge(i/560));
     ctx.lineTo(w,h);ctx.fill();
     if(snowy||type==='fog'){
      // Silhouettes with broken, irregular branch tiers at different distances.
      for(let i=0;i<94;i++){
       const u=R(i+341*j),x=u*w,y=h*ridge(u)+q*.022;
       const height=q*(.035+.013*j*j)*(.38+R(780+i+j*100));
       ctx.beginPath();ctx.moveTo(x,y-height);
       for(const side of [1,-1]){
        for(let m=1;m<=14;m++){
         const n=(side===1?m:15-m)/14;
         ctx.lineTo(x+side*height*n*(.095+.11*R(m+31*i+side)),y-height*(1-n));
         ctx.lineTo(x+side*height*n*.048,y-height*(1.06-n));
        }
        if(side===1)ctx.lineTo(x,y);
       }
       ctx.fill();
      }
     }
     ctx.globalCompositeOperation='screen';
     haze((pond?.34:.46)+j*(pond?.06:.12),light*k*.7);
     ctx.globalCompositeOperation='source-over';
    }
    ctx.globalCompositeOperation='screen';
   }
   if(snowy||type==='fog'||storm){
    for(let i=0;i<(type==='fog'?6+Math.round(38*d):12);i++){
     const r=type==='fog'?.2+z:.52;
     const layer=R(i+268),u=R(i),v=R(i+71);
     const x=w*(u+(type==='fog'?.29+.23*layer:.17)*f*sin(t+i)+.07*f*cos(2*t+i*.77));
     const y=h*(.4+.52*v+(.025+.065*layer)*f*sin(t-i));
     glow(ctx,x,y,w*r,h*r*.24,c,light*(.025+.26*k));
     if(type==='fog'&&i%3===0){
      const hush=1-.68*Math.exp(-((x/w-.50)**2/.10+(y/h-.50)**2/.062));
      glow(ctx,x+w*.063,y-h*.034,w*r*.68,h*r*.107,blend(c,b,.21),light*(.11+.44*k)*hush);
      glow(ctx,x-w*.096,y+h*.023,w*r*.49,h*r*.095,b,light*(.045+.23*k)*hush);
     }
    }
   }
   if(pond){
    // Wind stirs the rain haze behind the near shoreline, above the lyric area.
    for(let i=0;i<9;i++){
     const u=R(i+591),v=R(i+5911),x=w*(u+.22*f*sin(t+i*.56));
     const y=h*(.18+.26*v+.037*cos(2*t+i));
     glow(ctx,x,y,w*(.14+.21*u),h*(.028+.049*v),i%2===0?b:c,light*(.15+.18*v)*k);
    }
    if(!l.overlay){
     ctx.globalCompositeOperation='source-over';
     const water=ctx.createLinearGradient(0,.56*h,0,h);
     water.addColorStop(0,rgba(blend(bg,b,.48),a));water.addColorStop(1,rgba(bg,a));
     ctx.fillStyle=water;ctx.fillRect(0,h*.56,w,h*.44);ctx.globalCompositeOperation='screen';
    }
    // Pools and tapered fragments move at different apparent depths; use
    // irregular reflection ribbons instead of uniformly glowing wire lines.
    const current=ctx.createLinearGradient(0,.63*h,w,.87*h);
    current.addColorStop(0,rgba(b,0));current.addColorStop(.24,rgba(b,light*.31));
    current.addColorStop(.59,rgba(c,light*.49));current.addColorStop(1,rgba(c,0));
    for(let j=0;j<19;j++){
     const u=j/18, depth=.27+u*.73, base=.59+.40*u*u;
     ctx.beginPath();
     for(let i=0;i<=48;i++){
      const x=i/48, ripple=(.014+.063*f)*depth*(.68*sin(x*13+j*.45+t)+.32*cos(x*26-2*t+j*.37));
      i?ctx.lineTo(x*w,(base+ripple)*h):ctx.moveTo(0,(base+ripple)*h);
     }
     ctx.lineWidth=Math.max(.49,q*(.0009+.0018*u));ctx.strokeStyle=current;ctx.stroke();
     if(j%3===1){
      const x=w*(.50+f*.53*sin(t+j*.69)), grad=ctx.createLinearGradient(x-w*.25,0,x+w*.25,0);
      grad.addColorStop(0,rgba(c,0));grad.addColorStop(.43,rgba(blend(c,white,.4),light*.79));grad.addColorStop(.60,rgba(c,light*.76));grad.addColorStop(1,rgba(b,0));
      ctx.strokeStyle=grad;ctx.lineWidth=q*(.0018+.0037*u);ctx.stroke();
     }
    }
    // Two pools of reflected light drift at different speeds and depths.
    const wind=t+.58;
    for(let i=0;i<7;i++){
     const u=i/6, x=w*(.12+.77*u+(.083+.21*u)*f*sin(wind+i*.71)), y=h*(.63+.35*u+.055*f*cos(2*t+i*.84));
     const color=blend(b,c,.38+.35*u);
     glow(ctx,x,y,w*(.12+.21*u),h*(.019+.038*u),color,light*(.28+.43*u));
     glow(ctx,x+w*.018,y-h*.015,w*(.05+.113*u),h*(.009+.014*u),blend(color,white,.29),light*(.19+.34*u));
    }
    glow(ctx,w*(.17+.16*f*sin(t)),h*(.74+.10*f*cos(t)),w*.33,h*.094,b,.32*light);
    glow(ctx,w*(.73+.23*f*cos(t+.8)),h*(.88+.05*f*sin(2*t)),w*.31,h*.083,c,.28*light);
    for(let i=0;i<164;i++){
     const d=R(i+600)**2, x=w*(R(i)+.046*f*sin(t+i)),y=h*(.58+.41*d+f*.010*sin(2*t+i*.37));
     ctx.fillStyle=rgba(i%3?c:b,light*(.13+.10*sin(t+i))*R(i+1400));
     ctx.fillRect(x,y,w*(.009+.085*R(i+1300))*d,q*.0018);
    }
    for(let i=0;i<12+Math.round(d*86);i++){
     const u=U.fall(i,4,R(i)),x=w*R(i+98),v=R(i+207),y=h*(.58+.42*v);
     for(let j=0;j<3;j++){
      const r=q*(.027+.18*z)*(.4+v)*Math.max(0,u-j*.099);
      ctx.strokeStyle=rgba(c,light*(1-u)**2*.98);
      ctx.lineWidth=q*(.0017+.0008*v);ctx.beginPath();ctx.ellipse(x,y,r,r*(.12+.23*v),0,0,tau);ctx.stroke();
     }
    }
   }
  }
  if(type==='window')drops(ctx,w,h,p,c,b,a,d,z,f,U);
  if(snowy)flakes(ctx,w,h,t,c,a,d,z,f,U);
  if(storm||pond){
   ctx.beginPath();
   for(let i=0;i<Math.round(960*(pond?f:d));i++){
    const y=U.fall(i,5+i%4,R(i+987))*1.42-.21;
    const wind=pond?.042+.12*f:f*.5,x=w*(R(i)*1.6-.6+y*wind),length=q*(.01+R(i+109)*.11*(pond?.36:z));
    ctx.moveTo(x,y*h);ctx.lineTo(x+length*wind*w/h,y*h+length);
   }
   ctx.lineWidth=q*.0011;ctx.strokeStyle=rgba(c,a*.34);ctx.stroke();
   if(pond&&f>.02){
    ctx.beginPath();
    for(let i=0;i<46;i++){
     const v=R(i+1025), y=U.fall(i,5+i%3,v)*1.58-.29, u=R(i+5348);
     const x=w*(u<.5?u*.52:.74+(u-.5)*.60)+q*y*.11, l=q*(.025+.079*R(i+9582));
     ctx.moveTo(x,y*h);ctx.lineTo(x+l*.24,y*h+l);
    }
    ctx.lineWidth=q*.0021;ctx.strokeStyle=rgba(c,a*f*.52);ctx.stroke();
   }
  }
  ctx.restore();
 }
 function drops(ctx,w,h,p,c,b,a,d,z,f,{rgba,fall,size=1,bias=0}){
  const q=Math.min(w,h),R=random;
  ctx.save();ctx.globalCompositeOperation='source-over';
  for(let i=0;i<100+Math.round(760*d);i++){
   const moving=i%15===0, near=i%47===0, descends=moving||near;
   const u=fall(i,1+i%2,R(i+3221)+bias);
   const v=descends?-.5+u*1.81:R(i+6221);
   const x=w*R(i+7000)+q*(descends?.004*sin(26*v+i)+.006*cos(11*v):0),y=h*v;
   const r=size*q*(.00094+(.004+.013*z)*(near?1.40:moving?.83:R(i+127)**5))*(1+.08*sin(tau*p+i));
   const color=R(i+36)>.6?b:c;
   if(r<q*.0024){
    ctx.fillStyle=rgba([0,8,19],a*.66);ctx.fillRect(x,y,r*1.6,r*2);
    ctx.fillStyle=rgba(c,a*.78);ctx.fillRect(x,y+r,r*1.1,r*.76);continue;
   }
   if(descends){
    const trail=ctx.createLinearGradient(0,y-h*.26*f,0,y);
    trail.addColorStop(0,rgba(color,0));trail.addColorStop(1,rgba(color,a*(near?.48:.28)));
    ctx.strokeStyle=trail;ctx.lineWidth=r*.81;ctx.beginPath();
    for(let j=0;j<24;j++){const s=v-j*.011*f;ctx.lineTo(w*R(i+7000)+q*(.004*sin(26*s+i)+.006*cos(11*s)),s*h);}
    ctx.stroke();
   }
   ctx.save();ctx.translate(x,y);ctx.rotate(.3*(R(i)-.5));ctx.scale(r,r*(descends?1.72:1.05+.42*R(i+73)));
   const g=ctx.createLinearGradient(0,-1,.24,1);
   g.addColorStop(0,rgba(c,.69*a));g.addColorStop(.16,rgba([0,8,19],.88*a));
   g.addColorStop(.53,rgba([1,12,25],.57*a));g.addColorStop(.84,rgba(color,.88*a));g.addColorStop(1,rgba([4,18,32],a));
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-1);ctx.bezierCurveTo(.87,-1,1.45,.86,.12,1);
   ctx.bezierCurveTo(-1.35,1.12,-1.02,-.91,0,-1);ctx.fill();
   ctx.beginPath();ctx.ellipse(-.27,-.55,.24,.105,-.51,0,tau);
   ctx.fillStyle=rgba([255,255,255],.96*a);ctx.fill();ctx.restore();
  }
  ctx.restore();
 }
 function flakes(ctx,w,h,t,c,a,d,z,f,{rgba,glow,fall,size=1,bias=0}){
  for(let i=0;i<60+Math.round(850*d);i++){
   const u=random(i),v=fall(i,1+Math.floor(3*u),random(i+3102)+bias);
   const x=w*(1.5*random(i+1891)-.25+f*(.25*(v-.5)+.05*cos(t+i)+.024*sin(t*3+i)));
   const y=h*(v*1.26-.13),r=size*Math.min(w,h)*(.00068+(.002+.008*z)*u**5);
   const opacity=a*(.32+.67*u)*(.86+.14*sin(i+t*2));
   if(u>.89){
    const large=i%6===0, restrained=1-.63*Math.exp(-((x/w-.50)**2/.081+(y/h-.50)**2/.057));
    glow(ctx,x,y,r*(large?4.8:2.6),r*(large?3.8:2.6),c,opacity*(large?restrained:.9));
    if(large){ctx.beginPath();ctx.arc(x,y,r*.71,0,tau);ctx.fillStyle=rgba(c,opacity*.59*restrained);ctx.fill();}
   }
   else{ctx.fillStyle=rgba(c,opacity);ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();}
  }
 }
 return {category,looks,random,fall,render,drops,flakes};
})();
if(typeof module!=='undefined')module.exports=Weather;
