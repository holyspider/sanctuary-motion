'use strict';
const files=Object.freeze({
 'index.html':'text/html; charset=utf-8','studio.css':'text/css; charset=utf-8','workspace.css':'text/css; charset=utf-8',
 'looks.js':'text/javascript; charset=utf-8','catalog-data.js':'text/javascript; charset=utf-8',
 'pack-data.js':'text/javascript; charset=utf-8','pack-looks.js':'text/javascript; charset=utf-8',
 'overlays.js':'text/javascript; charset=utf-8','export-destination.js':'text/javascript; charset=utf-8',
 'catalog.js':'text/javascript; charset=utf-8','engine.js':'text/javascript; charset=utf-8',
 'mp4.js':'text/javascript; charset=utf-8','motion.js':'text/javascript; charset=utf-8','texture.js':'text/javascript; charset=utf-8','weather.js':'text/javascript; charset=utf-8','radiance.js':'text/javascript; charset=utf-8','worship.js':'text/javascript; charset=utf-8','studio.js':'text/javascript; charset=utf-8'
});
const policy="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src blob:; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
function assetFrom(url,method){
 if(method!=='GET'&&method!=='HEAD')return null;
 let u;try{u=new URL(url);}catch{return null;}
 if(u.protocol!=='sunday-motion:'||u.hostname!=='studio'||u.username||u.password||u.port)return null;
 const name=u.pathname==='/'?'index.html':u.pathname.slice(1);
 return Object.hasOwn(files,name)?name:null;
}
function respond(req,assets){
 const name=assetFrom(req.url,req.method);
 if(!name)return new Response('Not found',{status:404,headers:{'Content-Type':'text/plain'}});
 return new Response(req.method==='HEAD'?null:assets[name],{headers:{
  'Content-Type':files[name],'Content-Security-Policy':policy,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'
 }});
}
function safeDownloadName(name){
 return typeof name==='string'&&/^(?:sunday|sanctuary)-motion-[a-z\d-]{1,120}\.(mp4|webm|png)$/i.test(name)?name:null;
}
module.exports={files,assetFrom,respond,safeDownloadName};
