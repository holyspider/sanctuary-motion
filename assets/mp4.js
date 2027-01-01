'use strict';
const MakeMP4=(()=>{
 const bytes=(...xs)=>Uint8Array.from(xs); const ascii=(s)=>bytes(...Array.from(s,c=>c.charCodeAt(0)));
 const cat=(...parts)=>{const a=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let off=0;for(const p of parts){a.set(p,off);off+=p.length;}return a;};
 const u8=(v)=>bytes(v), u16=(v)=>bytes(v>>>8,v), u32=(v)=>bytes(v>>>24,v>>>16,v>>>8,v);
 const zero=(n)=>new Uint8Array(n), box=(type,...p)=>cat(u32(8+p.reduce((n,b)=>n+b.length,0)),ascii(type),...p);
 const full=(type,flags,...p)=>box(type,u32(flags),...p);
 const matrix=cat(u32(65536),u32(0),u32(0),u32(0),u32(65536),u32(0),u32(0),u32(0),u32(0x40000000));
 // color: optional {primaries,transfer,matrix,fullRange} code points for a 'colr' box,
 // so players such as ProPresenter and QuickTime don't have to guess the colors.
 function mux(w,h,frames,config,fps=30,color=null){
  if(!frames.length||!frames[0].key||!config?.length)throw new Error('The encoder did not create a usable video track.');
  const rate=30000,step=rate/fps,dur=frames.length*step;
  const movieHeader=full('mvhd',0,zero(8),u32(rate),u32(dur),u32(65536),u16(256),zero(10),matrix,zero(24),u32(2));
  const trackHeader=full('tkhd',7,zero(8),u32(1),zero(4),u32(dur),zero(16),matrix,u32(w*65536),u32(h*65536));
  const mediaHeader=full('mdhd',0,zero(8),u32(rate),u32(dur),u16(0x55c4),u16(0));
  const handler=full('hdlr',0,zero(4),ascii('vide'),zero(12),ascii('Sanctuary Motion'),zero(1));
  const videoHeader=full('vmhd',1,zero(8));
  const dataInformation=box('dinf',full('dref',0,u32(1),full('url ',1)));
  const avcEntry=box('avc1',zero(6),u16(1),zero(16),u16(w),u16(h),u32(0x480000),u32(0x480000),u32(0),u16(1),zero(32),u16(24),u16(65535),box('avcC',config),...(color?[box('colr',ascii('nclx'),u16(color.primaries),u16(color.transfer),u16(color.matrix),u8(color.fullRange?0x80:0))]:[]));
  const keys=frames.flatMap((f,i)=>f.key?[u32(i+1)]:[]);
  const ft=box('ftyp',ascii('isom'),u32(512),ascii('isomiso2avc1mp41'));
  const mh=box('mdat');
  const moovAt=(offset)=>box('moov',movieHeader,box('trak',trackHeader,box('mdia',mediaHeader,handler,box('minf',videoHeader,dataInformation,
    box('stbl',full('stsd',0,u32(1),avcEntry),full('stts',0,u32(1),u32(frames.length),u32(step)),
    full('stsc',0,u32(1),u32(1),u32(frames.length),u32(1)),full('stsz',0,u32(0),u32(frames.length),...frames.map(f=>u32(f.data.length))),
    full('stco',0,u32(1),u32(offset)),full('stss',0,u32(keys.length),...keys))))));
  const moov=moovAt(ft.length+moovAt(0).length+8);
  const dv=new DataView(mh.buffer);dv.setUint32(0,8+frames.reduce((n,f)=>n+f.data.length,0));
  return [ft,moov,mh,...frames.map(f=>f.data)];
 }
 return mux;
})();
if(typeof module!=='undefined')module.exports=MakeMP4;