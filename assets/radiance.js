'use strict';
const Radiance = (() => {
 const category='Radiance', tau=2*Math.PI, {sin,cos}=Math;
 const designs=[
  ['silk','Prism Tide','#10072e','#00cdff','#ff239c','Flowing ribbons of cyan and rose light',['Threads','Wave height','Glow','Drift','Fan width']],
  ['ink','Ink Splash','#19072b','#ff305f','#ffb414','Wet ink splotches with scattered droplets',['Ink pools','Spread','Pigment','Flow','Splatter']],
  ['bokeh','City Bokeh','#080f32','#00ead3','#a134ff','Soft lens lights in shifting focus',['Lights','Lens size','Exposure','Float','Softness']],
  ['dusk','Coral Summit','#220934','#ff4162','#ffb337','Layered mountain silhouettes at sunset',['Ridges','Sun size','Sunlight','Parallax','Elevation']],
  ['glass','Glass Choir','#081438','#4f6bff','#34ffb1','Overlapping panes of iridescent glass',['Panes','Tilt','Reflection','Sway','Bevel']],
  ['petals','Wild Blossom','#25072a','#ff258c','#ffaf79','Rose petals drifting through golden haze',['Petals','Petal size','Light','Breeze','Curl']],
  ['nova','Solar Crown','#270919','#ff4a0b','#ffd73c','A corona of pulsing golden rays',['Rays','Orbit','Radiance','Pulse','Ray length']],
  ['mist','Polar Veil','#070e36','#00fc97','#6840ff','Northern lights in a field of stars',['Stars','Curtain height','Intensity','Sway','Fold depth']]
 ];
 const looks=designs.map(([design,name,bg,accent,second,detail,labels])=>({
  id:'radiance-'+design,design,name,bg,accent,second,detail,category,kind:'radiance',strength:88,
  controls:[...labels.map((label,i)=>({label,key:'v'+i,value:[58,58,76,48,61][i],discrete:i===0,tip:''})),
   {label:'Arrangement',key:'layout',value:0,options:['Original','Flip horizontally','Flip vertically','Rotate half turn']}]
 }));
 function render(ctx,w,h,t,c,a,l,{rgba,glow,rand},options,arrange){
  const {v0:d,v1:z,v2:e,v3:f,v4:k,layout}=options(l,t);
  const q=Math.min(w,h), b=[1,3,5].map(i=>parseInt(l.second.slice(i,i+2),16));
  const mix=u=>c.map((v,i)=>Math.round(v+(b[i]-v)*u));
  const R=i=>rand(Math.imul(i+713,i+7919)), light=a*(.24+e), drift=f*sin(t);
  function disc(x,y,r,fill){
   ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  ctx.save();arrange(ctx,w,h,layout);
  glow(ctx,.08*w,h*(.27+.18*drift),w*.75,h*.89,c,light*.66);
  glow(ctx,.94*w,h*(.73-.18*drift),w*.72,h*.98,b,light*.72);
  switch(l.design){
   case 'silk':{
    const n=24+Math.round(d*100);
    for(let j=0;j<3;j++){
     const g=ctx.createLinearGradient(0,0,w,h*.22);
     g.addColorStop(0,rgba(c,1));g.addColorStop(.51,rgba(mix(.55),1));g.addColorStop(1,rgba(b,1));
     ctx.strokeStyle=g;
     for(let i=0;i<n;i++){
      const u=i/n-.5, p=j*2.1+f*1.2*sin(t+j);
      ctx.beginPath();
      for(let m=0;m<=100;m++){
       const x=m/100, y=.5+(.13+.29*z)*sin(x*4.6+p+.8*u)+u*(.18+k*.62)*cos(x*5-j+.5*drift)+.09*cos(x*8+p+u+f*cos(t));
       ctx.lineTo(w*x,h*y);
      }
      ctx.lineWidth=q*(.002+.009*(1-i%6/6));ctx.globalAlpha=light*.067;ctx.stroke();
      if(i%6===0){ctx.globalAlpha=light*.52;ctx.lineWidth=q*.0012;ctx.stroke();}
     }
    }
    ctx.globalAlpha=1;break;
   }
   case 'ink':
    for(let j=0;j<3+Math.round(7*d);j++){
     const p=t+j*2.4, x=w*((j%2?.9:.1)+.19*(R(j)-.5)+.08*f*cos(p)), y=h*(R(j+54)+.12*f*sin(p));
     const r=q*(.08+.38*z)*(.4+R(j+10)), color=mix(j%2*.76+.22*R(j+7));
     for(let m=0;m<9;m++){
      ctx.beginPath();
      for(let i=0;i<256;i++){
       const u=i*tau/256;
       const radius=r*(1-m*.052)*(.86+.18*cos(3*u+j)+.11*sin(7*u+f*cos(p)+m*.13)+.066*sin(17*u+j+f*sin(p))+.042*sin(39*u+m*.2)+k*.1*R(i+j*300));
       ctx.lineTo(x+radius*cos(u),y+radius*sin(u));
      }
      ctx.closePath();ctx.fillStyle=rgba(color,light*.17);ctx.fill();
      ctx.strokeStyle=rgba(color,light*.4);ctx.lineWidth=q*.0015;ctx.stroke();
     }
     for(let i=0;i<90;i++){
      const u=R(i+300*j)*tau, dist=r*(.8+R(i+176)*2*k);
      disc(x+dist*cos(u),y+dist*sin(u),q*(.0009+.022*k*R(i+111)**4),rgba(color,light*.78));
     }
    }break;
   case 'bokeh':
   case 'petals':
    for(let i=0;i<20+Math.round(d*120);i++){
     const p=t+R(i+94)*tau, u=R(i*13), color=mix(u);
     const x=w*(1.2*u-.1+.14*f*sin(p)),y=h*(R(i+356)+.16*f*cos(p));
     const r=q*(.004+.22*z*R(i+9)**3), alpha=light*(.13+.35*R(i+32))*(.74+.26*cos(p));
     if(l.design==='bokeh'){
      const g=ctx.createRadialGradient(x,y,0,x,y,r), edge=.97-k*.79*R(i+299);
      g.addColorStop(0,rgba(color,alpha));g.addColorStop(edge,rgba(color,alpha*1.26));
      g.addColorStop(1,rgba(color,0));disc(x,y,r,g);
     }else{
      ctx.save();ctx.translate(x,y);ctx.rotate(i+f*sin(p)*2);
      ctx.scale(.45,.08+.25*Math.abs(cos(p)));
      const g=ctx.createLinearGradient(-r,0,r,0);g.addColorStop(0,rgba(color,alpha*3));g.addColorStop(1,rgba(b,alpha*.3));
      ctx.beginPath();ctx.moveTo(-r,0);ctx.bezierCurveTo(-r,-r,r,-r*k*3,r,0);ctx.bezierCurveTo(0,r,0,r,-r,0);ctx.fillStyle=g;ctx.fill();ctx.restore();
     }
    }break;
   case 'dusk':{
    const x=w*(.68+.1*drift),y=h*(.43+.09*f*cos(t));
    glow(ctx,x,y,w*.86,h*.87,b,light);disc(x,y,q*(.04+z*.24),rgba(b,light));
    const n=3+Math.round(8*d);
    ctx.globalCompositeOperation='source-over';
    for(let i=0;i<n;i++){
     const v=i/n;ctx.beginPath();ctx.moveTo(0,h);
     for(let j=0;j<=200;j++){
      const u=j/200,s=u*10+3*i+drift*(.3+v);
      ctx.lineTo(u*w,h*(.54+.46*v+k*(.16*sin(s)+.07*cos(2.4*s)+.03*sin(7*s)+.01*sin(31*s))));
     }
     ctx.lineTo(w,h);ctx.fillStyle=rgba(c.map((m,j)=>Math.round(m*(1-v)**2+[23,6,40][j]*v)),light);ctx.fill();
    }break;
   }
   case 'glass':{
    const n=5+Math.round(22*d), size=w*1.8/n;
    ctx.translate(w/2,h/2);ctx.rotate((z-.5)*1.7+.28*drift);
    for(let i=0;i<n;i++){
     const x=(i-n/2)*size,y=h*.36*sin(i+drift),color=mix(.5+.5*cos(i*.4+drift));
     const g=ctx.createLinearGradient(x,0,x+size,0);
     g.addColorStop(0,rgba(color,light*.75));g.addColorStop(.06+.86*k,rgba(color,.04*light));g.addColorStop(1,rgba(color,.4*light));
     ctx.fillStyle=g;ctx.fillRect(x,i%2?y:y-h*3,size,h*3);
    }break;
   }
   case 'nova':{
    ctx.translate(w*.5,h*.5);
    const n=75+Math.round(310*d);
    for(let i=0;i<n;i++){
     ctx.rotate(tau/n);
     const r=q*(.13+.22*z+.04*f*sin(i*4*tau/n+t)),len=q*(.01+.42*k*R(i)**2)*(.8+.2*sin(t+i));
     ctx.fillStyle=rgba(mix(R(i+40)),light*.73);ctx.fillRect(r,0,len,q*(.001+.005*R(i+55)));
     if(i%6===0)glow(ctx,r,0,q*.16,q*.07,c,light*.35);
    }break;
   }
   case 'mist':
    for(let i=0;i<320;i++){
     const x=i/320,y=h*(.33+.16*sin(6*x+drift)+k*.1*cos(18*x+2*f*cos(t)));
     glow(ctx,x*w,y,w*.043,h*(.08+.51*z)*(.62+.35*sin(17*x+drift)),mix(.5+.5*cos(x*7)),light*.095);
    }break;
  }
  if(['silk','mist','nova','dusk'].includes(l.design)){
   for(let i=0;i<(l.design==='mist'?40+600*d:145);i++){
    const x=w*(R(i)+.03*f*cos(t+i)),y=h*(R(i+879)+.04*f*sin(t+i));
    disc(x,y,q*(.0006+.002*R(i+545)**4),rgba([255,250,255],light*(.46+.35*sin(t+i))));
   }
  }
  ctx.restore();
 }
 return {category,looks,render};
})();
if(typeof module!=='undefined')module.exports=Radiance;
