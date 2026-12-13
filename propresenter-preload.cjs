'use strict';
const {contextBridge,ipcRenderer}=require('electron');
const call=(name,...args)=>ipcRenderer.invoke('propresenter:'+name,...args);
contextBridge.exposeInMainWorld('sanctuaryProPresenter',{
 status:()=>call('status'),
 chooseFolder:()=>call('choose-folder'),
 prepare:filename=>call('prepare',filename),
 finish:downloadName=>call('finish',downloadName),
 reveal:()=>call('reveal')
});
