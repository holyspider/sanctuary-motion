'use strict';
// Turns a rendered canvas into a standard video frame before H.264 encoding.
// Browsers otherwise pick their own RGB-to-YUV conversion, which often tags
// the file as full-range sRGB. ProPresenter, projectors and stream encoders
// expect BT.709 video levels, so we convert here and say so in the file.
// A small fixed dither keeps the slow dark gradients of the backdrops from
// breaking into visible bands once they are reduced to 8-bit video.
const VideoFrames=(()=>{
 const KR=.2126,KB=.0722,KG=1-KR-KB;
 const colorSpace=Object.freeze({primaries:'bt709',transfer:'bt709',matrix:'bt709',fullRange:false});
 // 4 × 4 ordered dither, centred on zero, in 8-bit code values. It stays the
 // same from frame to frame, so it adds no shimmer and costs little bitrate.
 const bayer=Float32Array.from([0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],v=>(v+.5)/16-.5);
 function planes(w,h){const cw=(w+1)>>1,ch=(h+1)>>1;return {cw,ch,size:w*h+2*cw*ch};}
 // rgba: Uint8ClampedArray/Uint8Array of w*h*4 sRGB-encoded pixels.
 function toI420(rgba,w,h,out,dither=true){
  const {cw,ch,size}=planes(w,h);
  if(!out||out.length!==size)out=new Uint8Array(size);
  const u0=w*h,v0=u0+cw*ch, ys=219/255, cs=224/255, yr=KR*ys, yg=KG*ys, yb=KB*ys;
  const cb=cs/(2*(1-KB)), cr=cs/(2*(1-KR)), d=dither?bayer:new Float32Array(16);
  // Rounding by |0 on a positive value: every sum below is kept above zero.
  for(let y=0;y<h;y++){
   const row=y*w, drow=(y&3)<<2;
   for(let x=0,i=row<<2;x<w;x++,i+=4){
    out[row+x]=16.5+yr*rgba[i]+yg*rgba[i+1]+yb*rgba[i+2]+d[drow|(x&3)];
   }
  }
  for(let cy=0;cy<ch;cy++){
   const a=cy*2*w, b=Math.min(h-1,cy*2+1)*w, drow=(cy&3)<<2, o0=cy*cw;
   for(let cx=0;cx<cw;cx++){
    const x0=cx*2, x1=x0+1<w?x0+1:x0;
    const p=(a+x0)<<2,q=(a+x1)<<2,r2=(b+x0)<<2,s2=(b+x1)<<2;
    const r=(rgba[p]+rgba[q]+rgba[r2]+rgba[s2])*.25, g=(rgba[p+1]+rgba[q+1]+rgba[r2+1]+rgba[s2+1])*.25, bl=(rgba[p+2]+rgba[q+2]+rgba[r2+2]+rgba[s2+2])*.25;
    const luma=KR*r+KG*g+KB*bl, dv=d[drow|((cx+2)&3)];
    out[u0+o0+cx]=128.5+cb*(bl-luma)+dv;
    out[v0+o0+cx]=128.5+cr*(r-luma)-dv;
   }
  }
  return out;
 }
 // Returns a function that makes a VideoFrame from the canvas. It reuses one
 // buffer for the whole export.
 function maker(canvas){
  const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d');let buffer=null;
  return (timestamp,duration)=>{
   const rgba=ctx.getImageData(0,0,w,h).data;
   buffer=toI420(rgba,w,h,buffer);
   return new VideoFrame(buffer,{format:'I420',codedWidth:w,codedHeight:h,timestamp,duration,colorSpace});
  };
 }
 // ISO/IEC 23091-2 code points for the MP4 'colr' box.
 const codes={primaries:{bt709:1,bt470bg:5,smpte170m:6,bt2020:9,smpte432:12},
  transfer:{bt709:1,smpte170m:6,linear:8,iec61966:13,'iec61966-2-1':13,srgb:13,pq:16,hlg:18},
  matrix:{rgb:0,bt709:1,bt470bg:5,smpte170m:6,bt2020ncl:9}};
 function colr(space){
  if(!space)return null;
  const p=codes.primaries[space.primaries],t=codes.transfer[space.transfer],m=codes.matrix[space.matrix];
  if(p===undefined||t===undefined||m===undefined)return null;
  return {primaries:p,transfer:t,matrix:m,fullRange:!!space.fullRange};
 }
 return {colorSpace,toI420,maker,colr,planes};
})();
if(typeof module!=='undefined')module.exports=VideoFrames;
