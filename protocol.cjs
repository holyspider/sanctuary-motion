'use strict';
const files=Object.freeze({
 'index.html':'text/html; charset=utf-8','studio.css':'text/css; charset=utf-8','workspace.css':'text/css; charset=utf-8',
 'looks.js':'text/javascript; charset=utf-8','catalog-data.js':'text/javascript; charset=utf-8',
 'pack-data.js':'text/javascript; charset=utf-8','pack-looks.js':'text/javascript; charset=utf-8',
 'service-project.js':'text/javascript; charset=utf-8','placement.js':'text/javascript; charset=utf-8','overlays.js':'text/javascript; charset=utf-8','export-destination.js':'text/javascript; charset=utf-8',
 'catalog.js':'text/javascript; charset=utf-8','engine.js':'text/javascript; charset=utf-8','cinematic.js':'text/javascript; charset=utf-8',
 'mp4.js':'text/javascript; charset=utf-8','video-frames.js':'text/javascript; charset=utf-8','motion.js':'text/javascript; charset=utf-8','texture.js':'text/javascript; charset=utf-8','weather.js':'text/javascript; charset=utf-8','radiance.js':'text/javascript; charset=utf-8','worship.js':'text/javascript; charset=utf-8','studio.js':'text/javascript; charset=utf-8',
 'cinematic/cedar-morning.jpg':'image/jpeg','cinematic/stillwater-valley.jpg':'image/jpeg',
 'cinematic/desert-mercy.jpg':'image/jpeg','cinematic/midnight-tide.jpg':'image/jpeg',
 'cinematic/winter-chapel.jpg':'image/jpeg','cinematic/window-of-light.jpg':'image/jpeg',
 'cinematic/waterfall-amen.jpg':'image/jpeg','cinematic/desert-night.jpg':'image/jpeg',
 'cinematic/ember-candles.jpg':'image/jpeg','cinematic/gilded-pigment.jpg':'image/jpeg',
 'cinematic/meadow-benediction.jpg':'image/jpeg','cinematic/violet-silk.jpg':'image/jpeg'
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
 return typeof name==='string'&&(/^(?:sunday|sanctuary)-motion-[a-z\d-]{1,120}\.(mp4|webm|png|zip)$/i.test(name)||/^sanctuary-service-[a-z\d-]{1,55}\.(zip|sanctuary\.json)$/i.test(name))?name:null;
}
module.exports={files,assetFrom,respond,safeDownloadName};
