// Phone-size motion and clean-join check. Run through Electron's actual studio.
// electron --headless --ozone-platform=headless checks/waterfall-motion-electron.cjs
'use strict';
const {app,BrowserWindow}=require('electron');
const path=require('node:path');
app.commandLine.appendSwitch('disable-dev-shm-usage');app.commandLine.appendSwitch('disable-gpu');
const timer=setTimeout(()=>{console.error('Waterfall review timed out');app.exit(1)},90000);
app.whenReady().then(async()=>{
 const w=new BrowserWindow({show:false,width:1280,height:800,webPreferences:{backgroundThrottling:false}});
 await w.loadFile(path.join(__dirname,'../assets/index.html'));
 const report=await w.webContents.executeJavaScript(`(async()=>{
  const look=CinematicStudio.looks.find(l=>l.key==='waterfall-amen');
  await CinematicStudio.load(look);
  const width=640,height=360,canvas=makeCanvas([width,height]),ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const phaseFrame=t=>{MotionStudio.paint(ctx,width,height,t,look);return ctx.getImageData(0,0,width,height).data;};
  const rect=(x0,x1,y0,y1)=>[Math.floor(x0*width),Math.floor(x1*width),Math.floor(y0*height),Math.floor(y1*height)];
  const waterfall=rect(.79,.935,.11,.82),spray=rect(.64,.96,.73,.91),lyrics=rect(.26,.70,.31,.67);
  function diff(a,b,[x0,x1,y0,y1]){
   let total=0,n=0,visible=0;
   for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){
    let j=(y*width+x)*4,r=Math.abs(a[j]-b[j]),g=Math.abs(a[j+1]-b[j+1]),b1=Math.abs(a[j+2]-b[j+2]);
    total+=r+g+b1;n++;if(Math.max(r,g,b1)>6)visible++;
   }
   return {mean:total/(3*n),visible:visible/n};
  }
  const first=phaseFrame(0),end=phaseFrame(1),near=phaseFrame(1-1e-7),all=rect(0,1,0,1);
  const motion=[];
  for(let i=2;i<=12;i+=2){
   const a=phaseFrame(i/60), b=phaseFrame(i/60+.05);
   motion.push([diff(a,b,waterfall),diff(a,b,spray),diff(a,b,lyrics)]);
  }
  const avg=(i,k)=>motion.reduce((s,m)=>s+m[i][k],0)/motion.length;
  return {exact:diff(first,end,all).mean, near:diff(first,near,all).mean,
   water:avg(0,'mean'),spray:avg(1,'mean'),lyrics:avg(2,'mean'),waterVisible:avg(0,'visible'),sprayVisible:avg(1,'visible')};
 })()`);
 console.log(JSON.stringify(report));
 if(report.exact!==0||report.near>.06||report.water<6||report.spray<4||
    report.waterVisible<.24||report.sprayVisible<.21||report.lyrics>.50)throw Error('Waterfall fails phone-size motion or join check');
 clearTimeout(timer);app.exit(0);
}).catch(e=>{clearTimeout(timer);console.error(e);app.exit(1)});
