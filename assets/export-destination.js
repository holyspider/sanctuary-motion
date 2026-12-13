'use strict';
const ExportDestination=(()=>{
 const bridge=()=>typeof window==='object'?window.sanctuaryProPresenter:undefined;
 const supported=new Map([['.png','image/png'],['.mp4','video/mp4']]);

 async function save(blob,name,destination,download,api=bridge()){
  if(destination==='download'){
   if(typeof download!=='function')throw Error('Download is unavailable.');
   await download(blob,name);
   return {kind:'download'};
  }
  if(destination!=='propresenter'||!api)throw Error('ProPresenter folder export requires the Windows or Mac desktop app.');
  const ext=/\.[a-z0-9]+$/i.exec(name)?.[0].toLowerCase();
  const mime=typeof blob?.type==='string'?blob.type.split(';')[0]:'';
  if(!supported.has(ext)||supported.get(ext)!==mime)throw Error('ProPresenter folder export needs an H.264 MP4 or PNG. Try 1080p MP4 or export a PNG still.');
  if(!blob.size)throw Error('No media was rendered. Nothing was added to the folder.');
  const prepared=await api.prepare(name);
  if(!prepared?.ok||typeof prepared.downloadName!=='string')throw Error(prepared?.error||'The ProPresenter folder is unavailable. Choose it again and retry.');
  await download(blob,prepared.downloadName);
  const saved=await api.finish(prepared.downloadName);
  if(!saved?.ok||typeof saved.filename!=='string')throw Error(saved?.error||'The export did not reach the ProPresenter folder.');
  return {kind:'propresenter',filename:saved.filename};
 }

 function mount({root,start,isBusy,lowerThirdAvailable,onStatus},api=bridge()){
  if(!root)return null;
  root.replaceChildren();
  const mk=(tag,label,cls)=>{const e=document.createElement(tag);e.textContent=label;if(cls)e.className=cls;return e;};
  const headline=mk('h3','ProPresenter');
  const help=mk('p',api?'Save straight to a folder you choose. Add the saved file from the ProPresenter Media Bin.':'Desktop app only. In a browser, download the MP4 or PNG and drag it into ProPresenter.','status deskNote');
  root.append(headline,help);
  if(!api)return null;
  const label=mk('label','What to add','selectLabel'), kind=mk('select','');
  const third=new Option('Transparent lower-third PNG','lowerThird');
  kind.append(new Option('Video / countdown MP4','video'),new Option('PNG still','still'),third);
  label.append(kind);
  const actions=mk('div','','actions'), add=mk('button','Add to ProPresenter','secondary'), change=mk('button','Choose folder','plain');
  const reveal=mk('button','Show last file','plain'), info=mk('p','No folder selected.','status deskNote');
  for(const b of [add,change,reveal])b.type='button';
  actions.append(add,change,reveal);root.append(label,actions,info);reveal.disabled=true;
  let selectedFolder=false, folderName='', pending=false, canReveal=false;
  function update(){
   third.disabled=!lowerThirdAvailable();
   if(third.disabled&&kind.value==='lowerThird')kind.value='video';
   add.disabled=change.disabled=kind.disabled=pending||isBusy();
   reveal.disabled=pending||isBusy()||!canReveal;
   change.textContent=selectedFolder?'Change folder':'Choose folder';
   info.textContent=selectedFolder?'Folder: '+folderName:'No folder selected.';
  }
  function load(state){selectedFolder=Boolean(state?.configured);folderName=state?.folderName||'Selected media folder';update();}
  const failure=e=>onStatus(e?.message||'The ProPresenter folder is unavailable.');
  const refresh=async()=>{try{const state=await api.status();if(state?.ok===false)throw Error(state.error);load(state);}catch(e){failure(e);}};
  async function choose(){
   const state=await api.chooseFolder();
   if(state?.ok===false)throw Error(state.error);
   if(!state?.cancelled){canReveal=false;load(state);}
   return selectedFolder&&!state?.cancelled;
  }
  change.onclick=async()=>{
   if(pending||isBusy())return;pending=true;update();
   try{await choose();}catch(e){failure(e);}finally{pending=false;update();}
  };
  add.onclick=async()=>{
   if(pending||isBusy())return;pending=true;update();
   try{
    if(!selectedFolder&&!await choose())return;
    const result=await start(kind.value);
    if(result?.kind==='propresenter'){canReveal=true;onStatus('Saved '+result.filename+' to the ProPresenter folder. Add it from the Media Bin.');}
   }catch(e){failure(e);}finally{pending=false;update();}
  };
  reveal.onclick=async()=>{try{const r=await api.reveal();if(r?.ok===false)failure(Error(r.error));}catch(e){failure(e);}};
  update();void refresh();
  return {update};
 }
 return {save,mount};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ExportDestination;
