'use strict';
// Sanctuary Motion original artwork. Every moving coordinate is periodic.
const WorshipStudio=(()=>{
const category='Worship Collection', TAU=2*Math.PI;
const make=(id,name,bg,accent,second,detail,labels,vals)=>({id:'worship-'+id,name,category,bg,accent,second,detail,kind:'worship-art',design:id,strength:83,controls:[...labels.map((label,i)=>({key:'v'+i,label,value:vals[i],tip:'Set the '+label.toLowerCase()+' for this background.',discrete:i===0})),{key:'layout',label:'Arrangement',value:0,options:['Original','Mirror left to right','Mirror top to bottom','Rotate half turn']}]});
const looks=[
make('rose-window','Rose Window','#0c0921','#f4a2cb','#66d7ff','An original rose-window border with a dark center for lyrics.',['Petal count','Window scale','Glass glow','Window movement','Gold leading'],[48,60,78,31,57]),
make('silk-canopy','Silk Canopy','#100b24','#d282ff','#ffb179','Specular satin folds hang from the edges like a stage canopy.',['Fold count','Drape depth','Silk sheen','Drape sway','Silk thickness'],[56,52,80,38,48]),
make('ink-bloom','Living Pigment','#0d172a','#52e9be','#7d77ff','Hand-drawn pigment pools bloom out from the corners.',['Wash layers','Bloom radius','Pigment saturation','Tide movement','Wet-edge detail'],[51,57,82,37,68]),
make('gold-foil','Goldleaf Relief','#1d1023','#ffd992','#d467ac','Fine gold leaf catches the light along sculpted ridges.',['Foil density','Foil scale','Metal shine','Light travel','Relief depth'],[57,43,85,51,60]),
make('slate-ripple','Tidal Slate','#071520','#64e1ff','#3267e0','Wide caustic ripples reflect over a deep-water edge.',['Ripple density','Ripple spacing','Reflection shine','Current motion','Wave bend'],[62,56,85,39,66]),
make('blue-arches','Lantern Arches','#091429','#62c5ff','#b38fff','Soft-lit vaulted arches frame a clear stage.',['Arch count','Vault height','Light intensity','Vault sway','Stroke thickness'],[46,61,82,29,62]),
make('desert-horizon','After the Rain','#181123','#ffa874','#e658aa','Layered desert ridges catch the last sunlight.',['Ridge count','Horizon height','Sunset shine','Atmosphere drift','Ridge texture'],[52,56,82,35,58]),
{...make('vespers','Vespers Cross','#180e1c','#ffca7b','#ea7288','A burnished bronze cross at the edge, lit through warm evening haze.',['Ray density','Cross scale','Radiance','Haze movement','Cross position'],[53,49,84,27,77]),loopSeconds:11},
make('color-faith','Color Benediction','#111027','#ff767e','#6f91ff','Refracted bands of saturated light trace a loose diagonal.',['Band count','Band width','Color intensity','Light motion','Prism angle'],[54,56,81,35,49]),
make('silver-thread','Silver Threads','#081624','#cdefff','#63bfff','Hairline silver threads sweep around a dark central field.',['Thread count','Thread spread','Thread shine','Thread movement','Thread bend'],[57,53,83,45,66]),
make('quiet-psalm','Quiet Psalm','#0b1025','#d0d3ff','#c05eff','A soft star trail slips along one edge of a midnight sky.',['Star count','Star scale','Starlight','Sky movement','Trail angle'],[49,44,77,31,67]),
make('etched-reeds','Etched Reeds','#0b1721','#9ae7be','#ffcf8d','Fine botanical etching bends along the lower corners.',['Stem count','Stem height','Etching brightness','Stem sway','Leaf spread'],[52,53,76,39,63]),
];
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((x,i)=>Math.round(x+(b[i]-x)*t));
function render(ctx,w,h,t,c,a,l,U,options,arrange){
 const {rgba,glow,rand}=U, {v0:n,v1:z,v2:b,v3:m,v4:k,layout}=options(l,t);
 const alt=rgb(l.second), q=Math.min(w,h), light=a*b, white=mix(c,[255,245,214],.65);
 const newer=l.remaster!==false, S=Math.sin(t),C=Math.cos(t),
  f=m*(newer?1.29*S+.30*Math.sin(2*t+.48):S),g=m*(newer?1.24*C+.25*Math.cos(2*t-.37):C), count=(lo,hi)=>lo+Math.round((hi-lo)*n);
 const color=(j,f=.76)=>mix(c,alt,f*(.5+.5*Math.sin(j*1.61)));
 const line=(fn,cc,op,width)=>{ctx.beginPath();fn(ctx);ctx.lineWidth=Math.max(.42,width);ctx.strokeStyle=rgba(cc,op*light);ctx.stroke();};
 const halo=(x,y,r,ry,cc,op)=>glow(ctx,x,y,Math.max(1,r),Math.max(1,ry),cc,op*light);
 const shape=(points,cc,op,fill,edge=.2)=>{
  ctx.beginPath();
  for(let j=0;j<points.length;j++)j?ctx.lineTo(...points[j]):ctx.moveTo(...points[j]);
  ctx.closePath(); ctx.fillStyle=fill||rgba(cc,op*light);ctx.fill();
  if(edge){ctx.strokeStyle=rgba(cc,edge*light);ctx.lineWidth=Math.max(.55,q*.00075);ctx.stroke();}
 };
 const orbit=(x,y,rx,ry,ang,cc,o)=>{ctx.save();ctx.translate(x,y);ctx.rotate(ang);halo(0,0,rx,ry,cc,o);ctx.restore();};
 const fading=(x,y,X,Y,cc,op)=>{
  const gradient=ctx.createLinearGradient(x,y,X,Y);
  gradient.addColorStop(0,rgba(cc,0));gradient.addColorStop(.22,rgba(cc,op*light*.2));
  gradient.addColorStop(.47,rgba(cc,op*light));gradient.addColorStop(.6,rgba(cc,op*light*.5));
  gradient.addColorStop(1,rgba(cc,0));return gradient;
 };
 const pi=Math.PI, point=(x,y,r,theta)=>[x+r*Math.cos(theta),y+r*Math.sin(theta)];
 ctx.save();arrange(ctx,w,h,layout);ctx.lineCap='round';ctx.lineJoin='round';
 switch(l.design){
 case 'rose-window':{
  const len=q*(.44+.5*z), ro=(newer?.24:.095)*f;
  for(const side of [0,1]){
   const X=w*(side?1.02:-.02),Y=h*(side?.88:.12)+.03*h*g;
   halo(X,Y,len*1.07,len*1.1,alt,.33);
   const petals=count(7,21);
   for(let j=0;j<petals;j++){
    const p=TAU*j/petals+ro, step=TAU/petals, cc=color(j+side);
    for(let ring=0;ring<3;ring++){
     const r=len*(.31+ring*.29), grad=fading(X-len,Y+len,X+len,Y-len,cc,.92);
     const pts=[point(X,Y,r*.57,p),point(X,Y,r*.92,p-step*.44),point(X,Y,r*1.18,p),point(X,Y,r*.92,p+step*.44)];
     shape(pts,mix(white,cc,.85-.65*k),.5,grad,.16+.56*k);
     if(newer){
      const glaz=Math.max(0,Math.cos(p-(side?-1.7:.83)-2*t-ring*.35))**3;
      line(v=>{v.moveTo(...pts[1]);v.lineTo(...pts[2]);v.lineTo(...pts[3]);},mix(cc,white,.34),glaz*(.11+.67*m),q*(.0016+.0032*k));
     }
    }
   }
   for(const x of [.32,.61,.90])line(v=>v.arc(X,Y,x*len,0,TAU),mix(white,c,.75-.6*k),.25+k*.27,q*.0014);
  }break;
 }
 case 'silk-canopy':{
  const N=count(4,16), thick=q*(.045+k*.15);
  for(let j=N-1;j>=0;j--){
   const s=j/(N-1), side=j%2, y=h*(side?.99:.015)+(side?-1:1)*h*(.05+s*z*.26), cc=color(j), amp=h*(.063+z*.19);
   const pts=[], returnPts=[];
   for(let i=0;i<=72;i++){
    const u=i/72, wave=.57*Math.sin(u*TAU*.79+j*.43+f*.8)+.27*Math.cos(u*TAU*1.79+j*.62-g*(newer?1.85:1))+.19*Math.sin(u*TAU*3+j*.3);
    const sy=y+amp*wave, wid=thick*(.19+s*.42)*(.74+.24*Math.cos(pi*u+s*4));
    pts.push([u*w,sy-wid]);returnPts.unshift([u*w,sy+wid]);
   }
   shape(pts.concat(returnPts),cc,.32,fading(0,y,w,y+amp,cc,.59),.04);
   for(let edge=1;edge<=2;edge++){
    ctx.beginPath();pts.forEach(([x,v],i)=>i?ctx.lineTo(x,v+thick*.091*edge):ctx.moveTo(x,v+thick*.091*edge));
    const lit=newer?w*(.46+f*.68*Math.cos(j*.29)):w*.5;ctx.strokeStyle=fading(lit-w*.5,y,lit+w*.5,y+amp,mix(cc,white,.32),(newer?.53:.30)/edge);ctx.lineWidth=thick*(edge===1?.035:.019);ctx.stroke();
   }
  }break;
 }
 case 'ink-bloom':{
  const N=count(4,13);
  for(const side of [0,1])for(let j=N;j>=0;j--){
   const X=w*(side?.88:.12)+q*.24*f*(side?-1:1),Y=h*(side?.91:.1)+q*.24*g, R=q*(.28+.66*z)*(.25+.74*j/N),cc=color(j+side*2);
   const pts=[];for(let i=0;i<112;i++){const phi=i*TAU/112;
    const rr=R*(1+.14*Math.sin(phi*3+j*.62+f*1.6)+.105*Math.cos(phi*7-j*.43+g)+k*.067*Math.sin(phi*13+j*.31+f));
    pts.push([X+rr*Math.cos(phi),Y+rr*Math.sin(phi)*.7]);}
   const grad=ctx.createRadialGradient(X,Y,0,X,Y,R*1.26);
   grad.addColorStop(0,rgba(alt,light*.025));grad.addColorStop(.45,rgba(cc,light*.05));grad.addColorStop(.74,rgba(cc,light*.33));grad.addColorStop(.96,rgba(cc,light*.155));grad.addColorStop(1,rgba(cc,0));
   shape(pts,cc,.3,grad,k*.27);
   if(newer&&j%2===0){
    const air=(side?2.6:-.4)+.82*f;
    ctx.beginPath();
    pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    ctx.strokeStyle=fading(X+R*Math.cos(air+1.4),Y+R*Math.sin(air+1.4),X+R*Math.cos(air-1.4),Y+R*Math.sin(air-1.4),mix(cc,white,.45),.36+k*.44);
    ctx.lineWidth=q*.0025;ctx.stroke();
   }
  }break;
 }
 case 'gold-foil':{
  const N=count(120,800);
  for(let j=0;j<9;j++){const v=j/9;orbit(w*(.05+v*.95),h*(.86-v*.70),q*(.41+z*.34),q*(.033+.02*v),-.55,color(j),.15+k*.13);}
  if(newer){
   const x=w*(.50+.47*f),y=h*(.56+.34*g);
   orbit(x,y,q*.34,q*.083,-.55,c,.56);
   orbit(w-x*.85,h-y*.7,q*.49,q*.040,-.56,alt,.40);
  }
  for(let j=0;j<N;j++){
   const u=rand(j*13+21), r=rand(j*13+32), s=rand(j*13+40);
   const X=w*u+q*.032*f*Math.cos(j),Y=h*(.98-u*.88+k*.35*(r-.5))+q*.041*g*Math.sin(j);
   const edgeX=Math.max(0,1-Math.min(X/w,1-X/w)/.27),edgeY=Math.max(0,1-Math.min(Y/h,1-Y/h)/.33), hush=.1+.9*Math.max(edgeX,edgeY);
   const R=q*(.0005+(s**3)*(.004+z*.011)), L=.41+.36*Math.sin(t+(u+r)*TAU)+(newer?.30*Math.max(0,1-Math.abs(u-.5-f*.55)*6):0), cc=color(j,.50);
   shape([[X-R,Y-R*.21],[X,Y-R],[X+R*.82,Y+R*.37],[X-R*.31,Y+R*.68]],cc,(.22+L*.61)*hush,null,s>.82?.40*hush:0);
  }break;
 }
 case 'slate-ripple':{
  const N=count(13,47), bend=.035+k*.17;
  halo(w*.5,h*1.11,w*.84,h*.58,c,.92);halo(w*.87,h*.86,w*.55,h*.46,alt,.51);
  for(let j=0;j<N;j++){
   const u=j/N, y=h*(.65-z*.21+(u**1.42)*(.41+z*.21)), cc=color(j), amp=h*bend*(.2+u*.8);
   const trace=v=>{for(let i=0;i<=52;i++){const x=i/52;const Y=y+amp*(.47*Math.sin(x*TAU*2.1+j*.41+(newer?3.25:2)*f)+.40*Math.sin(x*TAU*1.03-j*.15+g)+.13*Math.cos(x*TAU*3.2+j*.73+f));i?v.lineTo(x*w,Y):v.moveTo(0,Y);}};
   line(trace,cc,.066+u*.15,q*(.009+.014*u));
   ctx.beginPath();trace(ctx);const drift=newer?w*(.52+.65*f*Math.sin(j*.30)):w*.5;ctx.strokeStyle=fading(drift-w*.51,y,drift+w*.51,y-h*.17,mix(cc,white,.24),.68+u*.33);ctx.lineWidth=Math.max(.6,q*(.0011+u*.0015));ctx.stroke();
  }break;
 }
 case 'blue-arches':{
  const N=count(4,13), X=w*.5+q*.10*f, apex=h*(.17-z*.2);
  halo(X,h*.08,w*.66,h*.41,alt,.57);
  for(let side=0;side<2;side++)for(let j=0;j<N;j++){
   const sign=side?1:-1,v=j/N, width=w*(.23+v*.71), low=h*(.68+v*.69), top=apex-h*v*.32;
   const arch=p=>{p.moveTo(X,h*1.14);p.moveTo(X+sign*width,low);p.lineTo(X+sign*width,low*.58);p.bezierCurveTo(X+sign*width, low*.32, X+sign*width*.61, top+h*.04, X,top);};
   const cc=color(j+side,1);line(arch,cc,.085+v*.17,q*(.029+k*.039));
   ctx.beginPath();arch(ctx);ctx.strokeStyle=fading(X+sign*width,low,X+sign*width*(newer?(.17+.64*Math.abs(f)):0),top+(newer?h*g*.38:0),cc,.87);
   if(newer&&(j%2===0||j===N-1)){const v2=.25+.14*Math.sin(t+j*.6);
    halo(X+sign*width*.94,low*v2+top*(1-v2),q*.13,q*.066,mix(cc,white,.22),.48);
   }ctx.lineWidth=q*(.0015+k*.004);ctx.stroke();
  }break;
 }
 case 'desert-horizon':{
  const N=count(5,13), horizon=h*(.73-.23*z), X=w*(.76+(newer?.112:.045)*f);
  halo(X,horizon-h*.16,w*.53,h*.51,alt,.68);halo(X,horizon-h*.21,q*.43,q*.36,c,.89);
  ctx.beginPath();ctx.arc(X,horizon-h*.15,q*(.045+.044*z),0,TAU);ctx.fillStyle=rgba(mix(c,white,.37),light*.53);ctx.fill();
  if(newer)for(let i=0;i<7;i++){const u=rand(i+410),v=rand(i+202);
   const x=w*(u+.22*f*Math.sin(i*.56)+.056*Math.cos(t+i)), y=horizon-h*(.16+.28*v)+h*.045*g;
   orbit(x,y,w*(.13+.32*u),h*(.018+.047*v),-.12, color(i),.14+.28*u);
  }
  for(let j=0;j<N;j++){
   const u=j/N,y=horizon+(u**1.1)*h*.54,cc=color(j);
   const pts=[];for(let i=0;i<=77;i++){const x=i/77, ps=x*TAU; const Y=y+q*(.032+u*.11)*(.66*Math.sin(ps*(.54+u*.79)+.42*j+f*.48)+.31*Math.sin(ps*1.91-.71*j+g*.34)+k*.14*Math.cos(ps*7+j));
    pts.push([x*w,Y]);}
   const grad=ctx.createLinearGradient(0,y-q*.1,0,y+q*.2);grad.addColorStop(0,rgba(cc,light*(.24+.09*u)));grad.addColorStop(1,rgba(alt,0));
   shape(pts.concat([[w,h*1.4],[0,h*1.4]]),cc,.2,grad,0);
   ctx.beginPath();pts.forEach(([x,Y],i)=>i?ctx.lineTo(x,Y):ctx.moveTo(x,Y));
   ctx.lineWidth=Math.max(.7,q*.0016);ctx.strokeStyle=fading(0,y,w,y,cc,.39);ctx.stroke();
  }break;
 }
 case 'vespers':{
  const X=w*(.48+.48*k),Y=h*(.415+.017*f), L=q*(.18+.37*z);
  halo(X,Y,L*2.25,L*1.72,c,.40);halo(X,Y,L*.87,L*.67,alt,.39);
  for(let i=0;i<count(8,29);i++){
   const angle=-2.3+rand(i+25)*4.44+g*.285, d=L*(.72+rand(i+15)*.7);
   orbit(X+d*Math.cos(angle),Y+d*Math.sin(angle),d*1.08,q*(.004+rand(i)*.024),angle,color(i),.12+rand(i+293)*.32);
  }
  const shape=(typeof ExtraStudio!=='undefined'?ExtraStudio:require('./looks.js')).crossArt;
  shape(ctx,w,h,t,U,{mode:'vespers',x:X,y:Y+L*.18,height:L*1.44,width:L*.79,thickness:L*.148,
   c,alt,base:rgb(l.bg),level:a,glow:b,travel:m,overlay:l.overlay});
  break;
 }
 case 'color-faith':{
  const N=count(7,25);
  ctx.save();ctx.translate(w*.51,h*.52);ctx.rotate(-.44-.38*k+f*.16);
  for(let j=0;j<N;j++){
   const u=j/N, r=q*(.014+z*.065)*(j%3?.87:1.55), X=(u-.5)*Math.hypot(w,h)*1.1+q*.11*g*Math.sin(j*3);
   if(Math.abs(u-.5)<.18)continue;
   const H=Math.hypot(w,h)*.78,cc=color(j,1), s=q*(.083+.42*z);
   const points=[[X-r,-H],[X+r,-H],[X+r+s,H],[X-r+s,H]];
   shape(points,cc,.3,fading(X-r,-H,X+r+s,H,cc,.94),.24);
   if(newer){
    const y=H*(.46*Math.sin(t+j*.39)), x=X+s*(y/H+1)/2;
    orbit(x,y,r*1.5,H*.20,.05,mix(cc,white,.33),.56);
   }
   line(v=>{v.moveTo(X+r,-H);v.lineTo(X+r+s,H);},mix(white,cc,.72),.54,q*.0016);
  }
  ctx.restore();break;
 }
 case 'silver-thread':{
  const N=count(13,63);
  for(let j=0;j<N;j++){
   const u=j/N, side=j%2, cc=color(j), A=h*(.057+k*.2), center=h*(side?.91:.09);
   const trace=p=>{for(let i=0;i<=60;i++){
    const x=i/60, E=h*Math.pow(Math.abs(x-.5)*2,2)*(.14+.48*z)*u*(side?-1:1);
    const Y=center+E+A*(.53*Math.sin(x*TAU*1.21+j*.124+f*.84)+.25*Math.cos(x*TAU*2.41-j*.26+g))*(u*.74+.18);
    i?p.lineTo(x*w,Y):p.moveTo(0,Y);}};
   if(j%7===0)line(trace,cc,.12,q*.008);
   ctx.beginPath();trace(ctx);const x=newer?w*(.49+.56*g*Math.cos(j*.37)):w*.5;ctx.strokeStyle=fading(x-w*.55,center+h*.1,x+w*.55,center,cc,.35+(j%4)*.09);ctx.lineWidth=Math.max(.58,q*(.0008+(j%5)*.00024));ctx.stroke();
  }break;
 }
 case 'quiet-psalm':{
  const N=count(58,352), theta=pi*(k-.5)*.55;
  orbit(w*.63,h*.085,w*.89,q*.21,theta,alt,.53);halo(w*.86,h*.32,w*.40,h*.35,c,.17);
  if(newer){
   const x=w*(.50+.51*f),y=h*(.125+.18*g);
   orbit(x,y,w*.33,q*.15,theta,mix(c,alt,.34),.61);
   orbit(w*(.49-.6*f),h*.11,w*.20,q*.067,theta,alt,.37);
  }
  for(let j=0;j<N;j++){
   const u=rand(j*17+43),s=rand(j*17+49),r=rand(j*17+55);
   const X=w*u+q*(newer ? .18 : .056)*f*Math.sin(j),Y=h*(.16+(s-.4)**3*1.6+(u-.5)*Math.sin(theta)*.68)+q*.045*g*Math.cos(j);
   const R=q*(.00062+r**4*(.0024+.005*z)), cc=color(j,.76), bright=.63+.29*Math.sin(t+s*TAU+j*.83);
   ctx.beginPath();ctx.arc(X,Y,Math.max(.48,R),0,TAU);ctx.fillStyle=rgba(cc,light*(.24+bright*.73));ctx.fill();
   if(r>.93){halo(X,Y,R*7.2,R*7.2,cc,.36*bright);line(p=>{p.moveTo(X-R*2.8,Y);p.lineTo(X+R*2.8,Y);p.moveTo(X,Y-R*2.8);p.lineTo(X,Y+R*2.8);},white,.52*bright,q*.0006);}
  }break;
 }
 case 'etched-reeds':{
  const N=count(10,32);
  for(let side=0;side<2;side++)for(let j=0;j<N;j++){
   const p=j/N, sign=side?1:-1, X=w*(side?.91:.09)+q*.16*(rand(j+11)-.5),Y=h*1.11, cc=color(j+side);
   const H=h*(.27+.63*z)*(.48+.52*rand(j+211)),bend=q*(.18+p*.43)*sign+q*(newer?.34:.13)*f*(newer?.72+.28*Math.cos(j+side):Math.sin(j+side)), tip=Y-H;
   line(v=>{v.moveTo(X,Y);v.quadraticCurveTo(X-bend*.11,Y-H*.46,X+bend,tip);},cc,.39+p*.29,q*(.00084+.0015*(1-p)));
   for(let i=1;i<=5;i++){
    const u=i/6, xx=X+bend*(1.22*u*u-.22*u), yy=Y-H*u, d=side?1:-1;
    const spread=q*(.035+.10*k)*(1-u)*(i%2?d:-d), dy=q*(.021+.046*k)*(1-u);
    ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+spread*.28,yy-dy,xx+spread,yy-dy*1.35);
    ctx.quadraticCurveTo(xx+spread*.66,yy-dy*.24,xx,yy);ctx.fillStyle=rgba(cc,light*(.25+p*.19));ctx.fill();ctx.lineWidth=Math.max(.43,q*.00064);ctx.strokeStyle=rgba(cc,light*.38);ctx.stroke();
   }
  }break;
 }
 }
 ctx.restore();
}
return {category,looks,render};
})();
if(typeof module!=='undefined')module.exports=WorshipStudio;
