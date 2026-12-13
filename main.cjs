'use strict';
const { app, BrowserWindow, Menu, protocol, session, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const media = require('./protocol.cjs');
const {getBackend} = require('./updater-electron.cjs');
const {createUpdateController} = require('./updater-controller.cjs');
const scheme = 'sunday-motion';
const root = 'sunday-motion://studio/';
app.setName('Sanctuary Motion');
app.setAppUserModelId('SundayMotion.Desktop');
app.setPath('userData', path.join(app.getPath('appData'), 'Sunday Motion'));
protocol.registerSchemesAsPrivileged([{scheme,privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
app.enableSandbox();
let studioWindow;
function configureSession() {
 const ses=session.defaultSession;
 const assets=Object.fromEntries(Object.entries(media.files).map(([name])=>[name,fs.readFileSync(path.join(__dirname,'assets',name))]));
 ses.protocol.handle(scheme, req=>media.respond(req,assets));
 ses.setPermissionRequestHandler((_contents,_permission,cb)=>cb(false));
 ses.setPermissionCheckHandler(()=>false);
 // No editor network access. The signed updater uses a dedicated main-process session.
 ses.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','file://*/*','ws://*/*','wss://*/*']},(_details,callback)=>callback({cancel:true}));
 ses.on('will-download',(event,item,contents)=>{
  if(contents!==studioWindow?.webContents||!item.getURL().startsWith('blob:')){event.preventDefault();return;}
  const filename=media.safeDownloadName(item.getFilename());
  if(!filename){event.preventDefault();return;}
  const ext=path.extname(filename).slice(1).toLowerCase();
  item.setSaveDialogOptions({title:'Save Sanctuary Motion export',
   defaultPath:path.join(app.getPath('downloads'),filename),
   filters:[{name:ext.toUpperCase()+' file',extensions:[ext]}],properties:['showOverwriteConfirmation','createDirectory']
  });
 });

}
function configureUpdates(backend) {
 const talk = options => studioWindow && !studioWindow.isDestroyed() ? dialog.showMessageBox(studioWindow,options) : dialog.showMessageBox(options);
 const updateController = createUpdateController({
  backend, platform:process.platform,
  notify:(message,detail) => void talk({type:'info',message,detail,buttons:['OK'],noLink:true}).catch(()=>{}),
  confirm:(message,detail) => talk({type:'warning',message,detail,buttons:['Not Now','Install & Restart'],defaultId:0,cancelId:0,noLink:true}).then(x=>x.response===1),
  onChanged: renderMenu
 });
 function renderMenu() {
  const update = updateController.getState();
  const label = {disabled:'Updates Not Configured',idle:'No Update Started',checking:'Checking for Updates…',
    available:`Version ${update.version} Available`,downloading:'Downloading Update…',
    ready:`Version ${update.version} Ready`,installing:'Preparing to Restart…',failed:'Update Unavailable'}[update.state];
  const modes = process.platform==='darwin' ? [{role:'appMenu'},{role:'editMenu'},{label:'View',submenu:[{role:'togglefullscreen'}]},{role:'windowMenu'}]
                                          : [{label:'View',submenu:[{role:'togglefullscreen'}]}];
  Menu.setApplicationMenu(Menu.buildFromTemplate([...modes,{label:'Updates',submenu:[
   {label,enabled:false},{type:'separator'},
   {label:'Check for Updates…',enabled:update.checkEnabled,click:()=>void updateController.check()},
   {label:'Download Update',enabled:update.downloadEnabled,click:()=>void updateController.download()},
   {label:'Install & Restart…',enabled:update.installEnabled,click:()=>void updateController.install()}
  ]}]));
 }
 renderMenu();
 updateController.startChecks();
}
function openStudio() {
 if(studioWindow){studioWindow.show();studioWindow.focus();return;}
 studioWindow=new BrowserWindow({
  width:1440,height:920,minWidth:560,minHeight:460,backgroundColor:'#171318',show:false,
  title:'Sanctuary Motion',...(process.platform==='darwin'?{}:{icon:path.join(__dirname,'SundayMotion.ico')}),
  webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,webviewTag:false,devTools:false}
 });
 const contents=studioWindow.webContents;
 contents.setWindowOpenHandler(()=>({action:'deny'}));
 contents.on('will-navigate',e=>e.preventDefault());
 contents.on('will-redirect',e=>e.preventDefault());
 contents.on('will-attach-webview',e=>e.preventDefault());
 studioWindow.once('ready-to-show',()=>studioWindow?.show());
 studioWindow.on('closed',()=>{studioWindow=null;});
 studioWindow.loadURL(root).catch(error=>{console.error(error);app.exit(1);});
}
if(!app.requestSingleInstanceLock()){app.quit();}
else{
 app.on('second-instance',()=>{if(studioWindow?.isMinimized())studioWindow.restore();studioWindow?.focus();});
 app.whenReady().then(async()=>{configureSession();openStudio();configureUpdates(await getBackend({app,session}));}).catch(error=>{console.error(error);app.exit(1);});
 app.on('activate',()=>{if(app.isReady())openStudio();});
 app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
}
