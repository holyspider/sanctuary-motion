'use strict';
const PreviewPlacement=(()=>{
 const clean=(value,limit=100)=>typeof value==='number'&&Number.isFinite(value)
  ? Math.round(Math.min(limit,Math.max(-limit,value))*10)/10 : 0;
 const offset=value=>({x:clean(value?.x),y:clean(value?.y)});
 const rect=(x,y,w,h)=>({x,y,w,h});
 const bound=(value,min,max)=>Math.min(Math.max(value,min),Math.max(min,max));
 // All saved positions are percentages of the actual art, not the viewport or letterbox.
 function constrain(p,w,h,box){
  const n=offset(p);
  if(!box)return n;
  const feasible=(v,a,b)=>bound(v,Math.ceil(a*10-1e-7)/10,Math.floor(b*10+1e-7)/10);
  return {x:clean(feasible(n.x,-box.x/w*100,(w-box.x-box.w)/w*100)),
   y:clean(feasible(n.y,-box.y/h*100,(h-box.y-box.h)/h*100))};
 }
 function place(box,w,h,p){
  const n=constrain(p,w,h,box);
  return rect(box.x+n.x*w/100,box.y+n.y*h/100,box.w,box.h);
 }
 function contain(w,h,artW,artH){
  const scale=Math.min(w/artW,h/artH), cw=artW*scale,ch=artH*scale;
  return rect((w-cw)/2,(h-ch)/2,cw,ch);
 }
 function drag(start,dx,dy,w,h,scale=1){return {x:start.x+dx/w*100/scale,y:start.y+dy/h*100/scale};}
 return {clean,offset,rect,constrain,place,contain,drag};
})();
if(typeof module!=='undefined')module.exports=PreviewPlacement;
