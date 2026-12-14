'use strict';
// Portable, local-only project metadata and streaming ZIP (store) for already-compressed media.
const ServiceProject=(()=>{
 const format='sanctuary-motion-project',version=1,maxProject=2*1024*1024,maxPack=640*1024*1024;
 const encoder=new TextEncoder();
 const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const label=(s,fallback='Sunday Service')=>typeof s==='string'?(s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,72)||fallback):fallback;
 const fileOnly=v=>typeof v==='string'?label(v.split(/[\\/]/).at(-1),'').slice(0,180):'';
 const slug=s=>label(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55).replace(/-$/,'')||'sunday-service';
 const filename=(name,pack=false)=>'sanctuary-service-'+slug(name)+(pack?'.zip':'.sanctuary.json');
 // Treat a project as data, with bounded nesting/size and no inherited keys.
 function clean(v,depth=0){
  if(depth>10)throw Error('This project has too many nested settings.');
  if(v===null||typeof v==='boolean')return v;
  if(typeof v==='string')return v.slice(0,500);
  if(typeof v==='number')return Number.isFinite(v)&&Math.abs(v)<=1e6?v:0;
  if(Array.isArray(v)){if(v.length>512)throw Error('This project has too many items.');return v.map(x=>clean(x,depth+1));}
  if(!plain(v))return null;
  const keys=Object.keys(v);if(keys.length>512)throw Error('This project has too many settings.');
  const o=Object.create(null);
  for(const k of keys)if(!['__proto__','constructor','prototype'].includes(k)&&k.length<100)o[k]=clean(v[k],depth+1);
  return o;
 }
 function make(name,state,mediaName=''){
  return {format,version,name:label(name),mediaName:fileOnly(mediaName),studio:state};
 }
 function parse(raw){
  if(typeof raw!=='string'||raw.length>maxProject)throw Error('Sanctuary Motion projects must be under 2 MB.');
  let v;try{v=JSON.parse(raw);}catch{throw Error('This does not look like a Sanctuary Motion project.');}
  if(!plain(v)||v.format!==format||!plain(v.studio))throw Error('Choose an editable Sanctuary Motion project file.');
  if(v.version!==version)throw Error('This project needs a different version of Sanctuary Motion.');
  if(typeof v.studio.selectedId!=='string'||!/^[a-z0-9][a-z0-9-]{0,95}$/.test(v.studio.selectedId))throw Error('The project has no valid backdrop.');
  return make(v.name,clean(v.studio),v.mediaName);
 }
 const blob=p=>new Blob([JSON.stringify(p,null,2)+'\n'],{type:'application/json'});
 const rgba=(data,i)=>[data[i],data[i+1],data[i+2]];
 function brandColors(data){
  // Weighted swatches ignore neutral text and near-transparent photographer marks.
  const bins=new Map(),all=[0,0,0];let weight=0;
  for(let i=0;i+3<data.length;i+=4){
   const a=data[i+3]/255;if(a<.6)continue;
   const rgb=rgba(data,i),hi=Math.max(...rgb),lo=Math.min(...rgb);if(hi<16||lo>243)continue;
   const chroma=hi-lo;for(let j=0;j<3;j++)all[j]+=rgb[j]*a;weight+=a;
   if(chroma<22)continue;
   const k=(rgb[0]>>5)*64+(rgb[1]>>5)*8+(rgb[2]>>5),w=a*(.35+chroma/200)*(hi<70?.5:1);
   const b=bins.get(k)||{w:0,c:[0,0,0]};b.w+=w;for(let j=0;j<3;j++)b.c[j]+=rgb[j]*w;bins.set(k,b);
  }
  if(!weight)return null;
  const def=all.map(v=>v/weight), ranked=[...bins.values()].sort((a,b)=>b.w-a.w).map(b=>b.c.map(c=>c/b.w));
  const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  const main=ranked[0]||def, rival=ranked[0]&&ranked.find(x=>dist(main,x)>85)||main.map((v,i)=>v*.64+[55,23,63][i]);
  const bright=c=>{const gain=Math.min(2.2,215/Math.max(1,...c));return c.map(v=>v*gain*.80+42);};
  const hex=c=>'#'+c.map(v=>Math.round(Math.min(255,Math.max(0,v))).toString(16).padStart(2,'0')).join('');
  return {bg:hex(main.map(v=>v*.16+10)),accent:hex(bright(main)),second:hex(bright(rival))};
 }
 const table=new Uint32Array(256);
 for(let n=0;n<256;n++){let v=n;for(let j=0;j<8;j++)v=v&1?(0xedb88320^(v>>>1)):(v>>>1);table[n]=v;}
 async function crc32(blob,check){
  const reader=blob.stream().getReader();
  let c=0xffffffff;
  try{while(true){check();const {done,value}=await reader.read();if(done)break;for(const v of value)c=table[(c^v)&255]^(c>>>8);}}
  finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
  return (c^0xffffffff)>>>0;
 }
 function header(n){
  const data=new Uint8Array(n),d=new DataView(data.buffer);
  return {data,u16:(offset,val)=>d.setUint16(offset,val,true),u32:(offset,val)=>d.setUint32(offset,val,true)};
 }
 async function zip(entries,check=()=>{}){
  if(!Array.isArray(entries)||!entries.length||entries.length>32)throw Error('No service files to package.');
  const names=new Set(),data=[],index=[];let offset=0,indexSize=0;
  for(const e of entries){
   if(!/^[0-9a-z][a-z0-9_.-]{1,95}$/i.test(e.name)||e.name.includes('..')||names.has(e.name.toLowerCase()))
    throw Error('Service files need unique, safe names.');
   names.add(e.name.toLowerCase());
   if(!(e.blob instanceof Blob)||!e.blob.size)throw Error('A service file was not rendered.');
   if(offset+e.blob.size>maxPack)throw Error('The service pack is too large. Try standard quality or smaller dimensions.');
   check();const name=encoder.encode(e.name),crc=await crc32(e.blob,check);
   const a=header(30),b=header(46);
   a.u32(0,0x04034b50);a.u16(4,20);a.u16(6,0x800);a.u16(12,33);a.u32(14,crc);a.u32(18,e.blob.size);a.u32(22,e.blob.size);a.u16(26,name.length);
   b.u32(0,0x02014b50);b.u16(4,20);b.u16(6,20);b.u16(8,0x800);b.u16(14,33);b.u32(16,crc);b.u32(20,e.blob.size);b.u32(24,e.blob.size);b.u16(28,name.length);b.u32(42,offset);
   data.push(a.data,name,e.blob); index.push(b.data,name);
   offset+=a.data.length+name.length+e.blob.size;indexSize+=b.data.length+name.length;
  }
  check();const end=header(22);end.u32(0,0x06054b50);end.u16(8,entries.length);end.u16(10,entries.length);end.u32(12,indexSize);end.u32(16,offset);
  return new Blob([...data,...index,end.data],{type:'application/zip'});
 }
 return {maxProject,label,fileOnly,filename,make,parse,blob,brandColors,zip};
})();
if(typeof module!=='undefined')module.exports=ServiceProject;
