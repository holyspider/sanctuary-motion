'use strict';
const $=id=>document.getElementById(id), preview=$('preview'), viewport=$('viewport'), ctx=preview.getContext('2d',{alpha:false});
const rangeIds=Object.keys(MotionStudio.ranges);
const motionIds=['speed','movement','zoom','shiftX','shiftY','stopMotion'],colorIds=['brightness','contrast','saturation','hue'];
const overlayKeys=['countdownOn','countdownCaption','countdownStyle','countdownFont','countdownPosition','countdownColor','lowerThirdOn','lowerThirdName','lowerThirdTitle','lowerThirdStyle','lowerThirdSide','lowerThirdText','lowerThirdAccent','lowerThirdPanelColor'];
const keys=[...overlayKeys,'recommendedLength','remaster','bg','accent','second','strength','shade','size','width','height','seconds','showText','segments','titleOn','titleText','titleSub','titlePos','titleStyle','titleSize','titleColor','fps','quality','ease','trimStart','trimEnd','clipFit','clipReverse',...rangeIds];
for(const id of rangeIds){
 const data=MotionStudio.ranges[id], row=document.createElement('div'), label=document.createElement('label'), out=document.createElement('output'), slider=document.createElement('input'), help=document.createElement('small');
 row.className='controlRow';label.className='range';label.htmlFor=id;label.append(data.label);out.id=id+'Value';out.htmlFor=id;
 slider.type='range';slider.id=id;slider.min=data.min;slider.max=data.max;slider.value=data.start;slider.step=id==='speed'?5:1;
 help.className='controlTip';help.id=id+'Help';help.textContent=data.tip;slider.setAttribute('aria-describedby',help.id);
 label.append(out,slider);row.append(label,help);$(motionIds.includes(id)?'movementRanges':'colorRanges').append(row);
}
MotionStudio.palettes.forEach(([label],i)=>{const option=document.createElement('option');option.textContent=label;option.value=i;$('palette').append(option);});
$('palette').onchange=()=>{const v=$('palette').value;if(v==='')return;const p=MotionStudio.palettes[+v];$('bg').value=p[1];$('accent').value=p[2];if(p[3]&&assets[selected].second)$('second').value=p[3];refresh();};
const assets=Engine.looks, finishLooks=assets.filter(l=>!['media','cinematic'].includes(l.kind)), finishById=new Map(finishLooks.map(l=>[l.id,l])), filters=['All','Favorites',CinematicStudio.category,Weather.category,Radiance.category,WorshipStudio.category,'Studio Originals',...CatalogStudio.categories,...ExtraStudio.categories], cards=[];
const boolKey=k=>k==='recommendedLength'||k==='remaster'||k==='showText'||k==='titleOn'||k==='clipReverse'||k==='countdownOn'||k==='lowerThirdOn';
const initialFields=Object.fromEntries(keys.map(k=>[k,boolKey(k)?$(k).checked:$(k).value]));
const effectDefs=Engine.effects;
const hasExtra=e=>Array.isArray(e.controls);
const freshFx=e=>({on:false,amount:e.amount,params:hasExtra(e)?TextureStudio.settings(e):{}});
const colorOK=v=>/^#[0-9a-f]{6}$/i.test(v||'');
let filter='All',fx=Object.fromEntries(effectDefs.map(f=>[f.id,freshFx(f)]));
$('lookBadge').textContent=assets.length;
let selected=assets.findIndex(l=>l.id==='weather-window'),phase=0,countdownElapsed=0,lastTime=0,busy=false,stopSignal=false,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const lookState={}, appearanceState={};
const appearanceKeys=['bg','accent','second','strength','segments'];
function saveAppearance(){const l=assets[selected];appearanceState[l.id]=Object.fromEntries(appearanceKeys.map(k=>[k,$(k).value]));}
function restoreAppearance(l){const v=appearanceState[l.id]||{};for(const k of appearanceKeys)$(k).value=v[k]??(k==='segments'?'0':k==='second'?l.second||'#8287f4':l[k]);} let finishes=[], clipURL='', clipLoaded=false,clipFile=null,clipRef='',relinking=false;
const clipHead=document.createElement('video');clipHead.muted=true;clipHead.playsInline=true;clipHead.preload='auto';
const clipElement=document.createElement('video');clipElement.muted=true;clipElement.playsInline=true;clipElement.preload='auto';
let settings, proExport, mediaQuery=matchMedia('(prefers-reduced-motion: reduce)');
const positionKeys=['title','countdown','lowerThird'], placements={};
let moveFinish=null, activeDrag=null;
const status=text=>{$('status').textContent=text;};
const pause=(ms)=>new Promise(r=>setTimeout(r,ms));
const frame=()=>new Promise(r=>requestAnimationFrame(r));
const snapshot=()=>({...Object.fromEntries(overlayKeys.map(k=>[k,boolKey(k)?$(k).checked:$(k).value])),lowerThirdPanel:$('lowerThirdPanelColor').value,placements:{...placements},remaster:$('remaster').checked,...assets[selected],lookSettings:{...lookState[assets[selected].id]},finishes:finishes.map(f=>({...f,params:{...f.params}})),clip:assets[selected].kind==='media'&&clipLoaded?{video:clipElement,head:clipHead,fit:$('clipFit').value,reverse:$('clipReverse').checked,start:+$('trimStart').value,end:+$('trimEnd').value}:null,bg:$('bg').value,accent:$('accent').value,second:assets[selected].second?$('second').value:undefined,customSecond:!!assets[selected].second&&$('second').value!==assets[selected].second,strength:+$('strength').value,shade:+$('shade').value,seconds:+$('seconds').value,segments:+$('segments').value,titleOn:$('titleOn').checked,title:$('titleText').value,titleSub:$('titleSub').value,titlePos:$('titlePos').value,titleStyle:$('titleStyle').value,titleSize:+$('titleSize').value,titleColor:$('titleColor').value,fps:+$('fps').value,quality:$('quality').value,ease:$('ease').value,...Object.fromEntries(rangeIds.map(id=>[id,+$(id).value])),fx:Object.fromEntries(Object.entries(fx).map(([id,o])=>[id,o.on?o.amount:0])),fxParams:Object.fromEntries(Object.entries(fx).map(([id,o])=>[id,{...o.params}]))});
function getSize(){return $('size').value==='custom'?Engine.dimensions($('width').value,$('height').value):$('size').value.split(',').map(Number);}
const sizeSupported=([w,h])=>w*h<=4096*2160;
const sizeWarning='This size exceeds the supported frame area. Use no more than 4096 × 2160 total pixels.';
function backdropPhase(s){return s.countdownOn?ServiceOverlays.phase(countdownElapsed,s.seconds):phase;}
function compose(c,w,h,p,s,elapsed){MotionStudio.paint(c,w,h,p,s);ServiceOverlays.paint(c,w,h,s,elapsed);}
function paint(){syncTime();compose(ctx,preview.width,preview.height,backdropPhase(settings),settings,countdownElapsed);}
const hasLowerThird=s=>s.lowerThirdOn&&!!(s.lowerThirdName.trim()||s.lowerThirdTitle.trim());
const exportFps=s=>s.countdownOn?Math.min(30,s.fps):s.fps;
function syncOverlayControls(){
 const s=settings, timer=s.countdownOn, lower=s.lowerThirdOn, hasLower=hasLowerThird(s);
 $('countdownFields').hidden=!timer;$('countdownState').textContent=timer?'05:00':'Off';
 $('lowerThirdFields').hidden=!lower;$('lowerThirdState').textContent=hasLower?'On':lower?'Add text':'Off';
 $('lowerThirdPNG').hidden=!hasLower;proExport?.update();
 $('video').textContent=timer?'Download 5:00 countdown':'Download video';
 const note=$('countdownExportNote');note.hidden=!timer;
 if(timer){const [w,h]=ServiceOverlays.videoSize(getSize(),true);note.textContent='5:00 countdown video · '+w+' × '+h+' · '+exportFps(s)+' fps. Backdrop repeats every '+s.seconds+' s.';}
}
function workspaceData(){
 saveAppearance();
 const p={selected,selectedId:assets[selected].id,fx,lookState,appearanceState,finishes,placements,projectName:$('serviceName').value,clipRef};
 for(const k of keys)p[k]=boolKey(k)?$(k).checked:$(k).value;
 return p;
}
function persist(){try{localStorage.setItem('sunday-motion-v1',JSON.stringify(workspaceData()));}catch{}}
function refresh(save=true){
 settings=snapshot();$('remasterRow').hidden=['weather','media','cinematic'].includes(settings.kind);const [w,h]=getSize(),scale=Math.min(960/w,670/h,1),cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale));
 if(preview.width!==cw)preview.width=cw;if(preview.height!==ch)preview.height=ch;
 $('secondField').hidden=!assets[selected].second;$('current').textContent=settings.name;$('lookDetail').textContent=settings.detail;$('mirrorRow').hidden=true;$('intValue').value=settings.strength+'%';$('dimValue').value=settings.shade+'%';
 const loop=MotionStudio.phasePlan(0,settings),falling=MotionStudio.steady(settings);
 $('ease').disabled=busy||falling;
 $('loopStyleHint').textContent=loop.mode==='still'?'Still frame. Raise Speed and Movement to animate.':falling?'Steady fall throughout the loop. Increase loop duration for a slower fall.':settings.kind==='media'?'The last 12% overlaps the beginning. Playback keeps the same direction.':loop.cycles+' complete '+(loop.cycles===1?'cycle':'cycles')+' in the selected duration. No fade at the join.';
 $('formatTag').textContent=w+' × '+h+' • '+(settings.countdownOn?'05:00 countdown':settings.seconds+(loop.mode==='still'?'s still':settings.kind==='media'?'s silent loop':'s seamless loop'));$('lyrics').hidden=!$('showText').checked;
 $('titleField').hidden=!$('titleOn').checked;$('titleCount').textContent=$('titleOn').checked&&$('titleText').value.trim()?'On':'Off';
 $('effectsCount').textContent=Object.values(fx).filter(x=>x.on).length+' on';
 for(const id of rangeIds){const v=+$(id).value;$(id+'Value').value=id==='stopMotion'?(v?v+' fps':'Off'):id==='hue'?v+'°':id.startsWith('shift')?(v?v+'%':'Center'):v+'%';}
 $('secondsValue').value=settings.seconds+' s';$('titleSizeValue').value=settings.titleSize+'%';
 const match=MotionStudio.palettes.findIndex(p=>p[1]===settings.bg&&p[2]===settings.accent&&(!p[3]||!settings.second||p[3]===settings.second));$('palette').value=match<0?'':String(match);
 $('trimStartOut').value=$('trimStart').value+'%';$('trimEndOut').value=$('trimEnd').value+'%';
 $('finishesCount').textContent=finishes.length+' applied';
 $('custom').hidden=$('size').value!=='custom';$('exportSizeHint').hidden=sizeSupported([w,h]);$('exportSizeHint').textContent=sizeWarning;$('play').textContent=playing?'Pause':'Play';
 $('favorite').setAttribute('aria-pressed',String(favorites.has(settings.id)));
 $('play').dataset.playing=String(playing);
 $('total').textContent=settings.countdownOn?'05:00':settings.seconds.toFixed(1)+'s';syncOverlayControls();
 cards.forEach((el,i)=>{if(el.ariaPressed!==String(i===selected))el.ariaPressed=String(i===selected);});
 for(const button of $('swatches').children)button.ariaPressed=String(button.value===String(match));
 paint();positionHandles();syncServicePanel();if(save)persist();
}
const desk=document.querySelector('.editorDesk'), wideDesk=matchMedia('(min-width: 1100px)');
const docks={library:$('look-library'),inspector:$('studio-settings')};
let dockOpen={library:location.hash==='#look-library'||wideDesk.matches,inspector:true};
let lastDock=location.hash==='#look-library'?'library':'inspector';
const inspectorTabs=[...document.querySelectorAll('.inspectorTabs [role="tab"]')];
function syncDocks(){
 const openLibrary=dockOpen.library&&(wideDesk.matches||!dockOpen.inspector||lastDock==='library');
 const openInspector=dockOpen.inspector&&(wideDesk.matches||!dockOpen.library||lastDock==='inspector');
 desk.dataset.library=String(openLibrary);desk.dataset.inspector=String(openInspector);
 $('toggleLooks').setAttribute('aria-expanded',String(openLibrary));
 $('toggleSettings').setAttribute('aria-expanded',String(openInspector));
}
function openDock(which){dockOpen[which]=true;lastDock=which;syncDocks();}
function closeDock(which,returnFocus=false){
 const other=which==='library'?'inspector':'library';dockOpen[which]=false;
 if(!wideDesk.matches)dockOpen[other]=false;
 syncDocks();if(returnFocus)$(which==='library'?'toggleLooks':'toggleSettings').focus({preventScroll:true});
}
function toggleDock(which){
 if(desk.dataset[which]==='true')closeDock(which);else openDock(which);
}
function activateTab(which,focus=false){
 for(const b of inspectorTabs){
  const active=b.dataset.tab===which;
  b.tabIndex=active?0:-1;b.setAttribute('aria-selected',String(active));
  $(b.getAttribute('aria-controls')).hidden=!active;
  if(active&&focus)b.focus({preventScroll:true});
 }
}
for(const [i,b] of inspectorTabs.entries()){
 b.onclick=()=>activateTab(b.dataset.tab);
 b.onkeydown=e=>{
  const dest={ArrowLeft:(i+inspectorTabs.length-1)%inspectorTabs.length,ArrowRight:(i+1)%inspectorTabs.length,Home:0,End:inspectorTabs.length-1}[e.key];
  if(dest!==undefined){e.preventDefault();activateTab(inspectorTabs[dest].dataset.tab,true);}
 };
}
$('toggleLooks').onclick=()=>toggleDock('library');
$('toggleSettings').onclick=()=>toggleDock('inspector');
$('closeLooks').onclick=()=>closeDock('library',true);
$('closeSettings').onclick=()=>closeDock('inspector',true);
$('jumpExport').onclick=()=>{openDock('inspector');activateTab('output',true);};
$('jumpService').onclick=()=>{openDock('inspector');activateTab('service',true);};
$('jumpTextures').onclick=()=>{openDock('inspector');activateTab('layers',true);const panel=$('effectsPanel');panel.open=true;panel.scrollIntoView({block:'nearest'});panel.querySelector('summary').focus({preventScroll:true});};
window.addEventListener('hashchange',()=>{if(location.hash==='#look-library')openDock('library');});
wideDesk.addEventListener?.('change',syncDocks);
syncDocks();
function goToSettings(){openDock('inspector');activateTab('look',!wideDesk.matches);$('lookSettingsPanel').open=true;}
function prepareCinematicPreview(){
 const l=assets[selected];if(l.kind!=='cinematic'||CinematicStudio.loaded(l))return;
 status('Loading '+l.name+'…');
 void CinematicStudio.load(l).then(()=>{
  if(assets[selected]===l&&!busy){status(l.name+' ready.');paint();}
 }).catch(error=>{if(assets[selected]===l&&!busy)status(error.message);});
}
function choose(i){if(busy)return;saveAppearance();selected=i;$('surprise').disabled=!availableLooks().length;restoreAppearance(assets[i]);syncLoopLength();phase=0;buildLookSettings();refresh();prepareCinematicPreview();seekPreview();goToSettings();}
const thumbs=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){paintThumb(e.target);thumbs.unobserve(e.target);}},{root:$('lookScroll'),rootMargin:'200px'}):null;
function paintThumb(icon){const item=assets[+icon.dataset.look];
 if(item.kind==='cinematic'&&!CinematicStudio.loaded(item)){
  void CinematicStudio.load(item).then(()=>paintThumb(icon)).catch(()=>{icon.parentElement.title='Photo file could not be loaded: '+item.name;});
  return;
 }
 const c=icon.getContext('2d',{alpha:false});Engine.draw(c,icon.width,icon.height,.16,{...item,shade:20,remaster:$('remaster').checked});
 if(item.kind==='media'){c.fillStyle=item.accent;c.font='38px system-ui';c.textAlign='center';c.fillText('▶',icon.width/2,icon.height*.63);}}
const galleryRank=l=>l.kind==='cinematic'?-3:l.kind==='weather'?-2:l.kind==='radiance'?-1:l.kind==='media'?0:l.kind==='worship-art'?1:l.kind==='studio'?2:l.kind?3:4;
const galleryOrder=assets.map((_,i)=>i).sort((a,b)=>galleryRank(assets[a])-galleryRank(assets[b])||a-b);
for(const i of galleryOrder){
 const item=assets[i];
 const button=document.createElement('button');button.className='card';button.type='button';button.title=item.detail;
 const icon=document.createElement('canvas');icon.width=320;icon.height=180;icon.setAttribute('aria-hidden','true');icon.dataset.look=i;
 const text=document.createElement('span');text.textContent=item.name;button.append(icon,text);button.addEventListener('click',()=>choose(i));$('looks').append(button);cards[i]=button;if(thumbs)thumbs.observe(icon);else paintThumb(icon);
}
function resetField(k,value){
 const el=$(k), fallback=initialFields[k];
 if(boolKey(k)){el.checked=typeof value==='boolean'?value:fallback;return;}
 if(typeof value!=='string'&&typeof value!=='number')value=fallback;
 if(el.type==='color')el.value=colorOK(value)?value:fallback;
 else if(el.tagName==='SELECT')el.value=[...el.options].some(o=>o.value===String(value))?String(value):fallback;
 else if(el.type==='number'||el.type==='range'){
  const n=value===''?NaN:Number(value);
  const lo=Number(el.min),hi=el.max===''?1e6:Number(el.max);
  el.value=Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):fallback;
 }else el.value=String(value).slice(0,el.maxLength>0?el.maxLength:160);
}
function restoreWorkspace(old){
 const previous=assets.findIndex(l=>l.id===old.selectedId);
 const first=assets.findIndex(l=>l.id==='weather-window');
 selected=previous>=0?previous:Number.isInteger(old.selected)&&old.selected>=0&&old.selected<assets.length?old.selected:first;
 for(const key of Object.keys(appearanceState))delete appearanceState[key];
 for(const key of Object.keys(lookState))delete lookState[key];
 for(const key of positionKeys)delete placements[key];
 for(const e of effectDefs){const prior=old.fx?.[e.id];fx[e.id]=prior&&typeof prior==='object'
  ? {on:prior.on===true,amount:Math.max(0,Math.min(100,Number.isFinite(+prior.amount)?+prior.amount:e.amount)),params:hasExtra(e)?TextureStudio.settings(e,prior.params||{}):{}}
  : freshFx(e);}
 const valid=id=>typeof id==='string'&&assets.some(l=>l.id===id);
 const tidy=(p={})=>Object.fromEntries(Object.entries(p||{}).filter(([k,v])=>['v0','v1','v2','v3','v4','layout','segments','auto','amount','rate'].includes(k)&&(Number.isFinite(v)||typeof v==='boolean')).map(([k,v])=>[k,typeof v==='number'?Math.max(0,Math.min(100,v)):v]));
 for(const [id,p] of Object.entries(old.appearanceState||{}))if(valid(id)&&p&&typeof p==='object'){
  appearanceState[id]=Object.fromEntries(Object.entries(p).filter(([k,v])=>['bg','accent','second'].includes(k)?colorOK(v):appearanceKeys.includes(k)&&Number.isFinite(+v)));
 }
 restoreAppearance(assets[selected]);
 for(const k of keys)if(old[k]!==undefined||!appearanceKeys.includes(k))resetField(k,old[k]);
 saveAppearance();
 for(const [id,p] of Object.entries(old.lookState||{}))if(valid(id))lookState[id]=tidy(p);
 if(assets[selected].style==='prism'&&old.segments&&+old.segments&&lookState[assets[selected].id]?.segments===undefined){
  const pos=CatalogStudio.mirrorSegments.indexOf(+old.segments);if(pos>0)(lookState[assets[selected].id]||={}).segments=pos;
 }
 finishes=Array.isArray(old.finishes)?old.finishes.slice(0,6).filter(f=>f&&finishById.has(f.id)).map(f=>({id:f.id,mix:Number.isFinite(+f.mix)?Math.max(0,Math.min(100,+f.mix)):60,blend:Object.hasOwn(CatalogStudio.blendModes,f.blend)?f.blend:'screen',accent:colorOK(f.accent)?f.accent:finishById.get(f.id).accent,second:colorOK(f.second)?f.second:finishById.get(f.id).second,params:tidy(f.params),offset:PreviewPlacement.offset(f.offset)})):[];
 for(const key of positionKeys)if(old.placements?.[key])placements[key]=PreviewPlacement.offset(old.placements[key]);
 if(old.recommendedLength===undefined&&old.seconds!==undefined)$('recommendedLength').checked=+old.seconds===10;
 $('serviceName').value=ServiceProject.label(old.projectName);clipRef=ServiceProject.fileOnly(old.clipRef);
 if(+$('trimStart').value>=+$('trimEnd').value){$('trimStart').value=0;$('trimEnd').value=100;}
}
try{const old=JSON.parse(localStorage.getItem('sunday-motion-v1')||'null');if(old)restoreWorkspace(old);}catch{}
const searchable=s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
const visitedLooks=new Set();
function availableLooks(){
 return assets.map((_,i)=>i).filter(i=>!cards[i].hidden&&i!==selected&&assets[i].kind!=='media');
}
$('surprise').onclick=()=>{
 if(busy)return;
 const choices=availableLooks();
 if(!choices.length)return;
 visitedLooks.add(selected);
 let pool=choices.filter(i=>!visitedLooks.has(i));
 if(!pool.length){visitedLooks.clear();visitedLooks.add(selected);pool=choices;}
 choose(pool[Math.floor(Math.random()*pool.length)]);
};
function filterLooks(){
 visitedLooks.clear();
 const query=searchable($('lookSearch').value).split(' ').filter(Boolean);let count=0;
 for(let i=0;i<assets.length;i++){const row=assets[i],needle=searchable(row.name+' '+row.category+' '+row.detail);const match=(filter==='All'||row.category===filter||(filter==='Favorites'&&favorites.has(row.id)))&&query.every(q=>needle.includes(q));cards[i].hidden=!match;if(match)count++;}
 $('surprise').disabled=!availableLooks().length;
 $('lookKinds').value=filter;
 $('lookCount').textContent=count+' '+(count===1?'look':'looks')+(count!==assets.length?' of '+assets.length:'');$('noLooks').hidden=count!==0;
 $('clearLookFilters').hidden=filter==='All'&&!query.length;
 $('lookScroll').scrollTop=0;
}
function clearGallery(){filter='All';$('lookSearch').value='';filterLooks();}
for(const name of filters)$('lookKinds').append(new Option(name==='All'?'All '+assets.length+' looks':name,name));
$('lookKinds').onchange=()=>{filter=$('lookKinds').value;filterLooks();};
$('lookSearch').addEventListener('input',filterLooks);
$('clearLookFilters').onclick=clearGallery;
let favorites=new Set();const batchLimit=30;
try{favorites=new Set(JSON.parse(localStorage.getItem('sanctuary-favorites')||'[]'));}catch{}
function markFavorites(){
 cards.forEach((card,i)=>card.classList.toggle('saved',favorites.has(assets[i].id)));
 if(typeof syncFavoritesZip==='function')syncFavoritesZip();
}
markFavorites();
$('favorite').onclick=()=>{
 const id=assets[selected].id;
 if(favorites.has(id))favorites.delete(id);else favorites.add(id);
 try{localStorage.setItem('sanctuary-favorites',JSON.stringify([...favorites]));}catch{}
 markFavorites();refresh(false);
 if(filter==='Favorites')filterLooks();
};
MotionStudio.palettes.slice(0,8).forEach(([name,...colors],i)=>{
 const button=make('button','swatch');button.title=name;button.value=i;
 button.setAttribute('aria-label',name+' palette');
 const chip=make('canvas');chip.width=90;chip.height=48;
 const brush=chip.getContext('2d');
 colors.forEach((color,j)=>{brush.fillStyle=color;brush.fillRect(30*j,0,30,48);});
 button.append(chip);$('swatches').append(button);
 button.onclick=()=>{$('palette').value=i;$('palette').onchange();};
});
$('originalColors').onclick=()=>{
 const l=assets[selected];
 for(const key of ['bg','accent','second'])if(l[key])$(key).value=l[key];
 refresh();
};
function syncTime(){
 const timer=settings.countdownOn;
 $('seek').value=Math.round((timer?countdownElapsed/ServiceOverlays.duration:phase)*1000);
 const time=timer?ServiceOverlays.clock(ServiceOverlays.duration-countdownElapsed):(phase*settings.seconds).toFixed(1)+'s';
 if($('elapsed').textContent!==time){
  $('elapsed').textContent=time;$('seek').setAttribute('aria-valuetext',time);
 }
}
$('seek').oninput=()=>{
 playing=false;const p=+$('seek').value/1000;if(settings.countdownOn)countdownElapsed=p*ServiceOverlays.duration;else phase=p;seekPreview();refresh(false);
};
document.addEventListener('keydown',event=>{
 if(event.repeat||busy||event.ctrlKey||event.altKey||event.metaKey||event.target.closest('input,select,textarea,button,[contenteditable]'))return;
 if(event.code==='Space'){event.preventDefault();$('play').click();}
 if(event.key==='/'){event.preventDefault();openDock('library');$('lookSearch').focus();}
});
$('remaster').addEventListener('change',()=>{
 for(const card of cards){
  const icon=card.querySelector('canvas');
  if(thumbs)thumbs.observe(icon);else paintThumb(icon);
 }
});
const effectNodes={};
for(const group of ['Analog & digital','Paint & print','Light & optics','Classic effects']){
 const set=make('section','textureGroup');set.append(make('h3','textureHeading',group));
 for(const e of effectDefs.filter(f=>(f.group||'Classic effects')===group)){
  const row=make('div','effectRow textureRow'), label=make('label','check textureCheck'), check=make('input'), contents=make('div','textureControls');
  check.type='checkbox';check.id='fx-'+e.id;check.dataset.setting='effect';label.append(check,e.name);
  const renderControls=()=>{
   const current=fx[e.id];check.checked=current.on;contents.hidden=!check.checked;contents.replaceChildren();
   if(e.tip)contents.append(make('p','textureTip',e.tip));
   const amount=makeRange(e.name+' amount','',current.amount,x=>{current.amount=x;refresh();});
   amount.querySelector('input').id='amt-'+e.id;contents.append(amount);
   if(hasExtra(e)){
    for(const c of e.controls)contents.append(makeRange(c.label,c.tip,current.params[c.key],x=>{current.params[c.key]=x;refresh();}));
    if(e.color){
     const color=make('input'), label=make('label','colorInline',e.name+' color ');
     color.type='color';color.value=current.params.color;color.oninput=()=>{current.params.color=color.value;refresh();};label.append(color);contents.append(label);
    }
    contents.append(makeSelect(e.name+' blend',Object.entries(TextureStudio.modes),current.params.blend,v=>{current.params.blend=v;refresh();}));
    const reset=make('button','plain','Reset '+e.name);reset.type='button';reset.onclick=()=>{fx[e.id]={...freshFx(e),on:true};renderControls();contents.querySelector('button')?.focus();refresh();};contents.append(reset);
   }
   for(const el of contents.querySelectorAll('input,select,button'))el.dataset.setting='effect';
  };
  check.oninput=()=>{fx[e.id].on=check.checked;contents.hidden=!check.checked;refresh();};
  row.append(label,contents);set.append(row);effectNodes[e.id]=renderControls;renderControls();
 }
 $('effectControls').append(set);
}
function syncLoopLength(){
 if($('recommendedLength').checked)$('seconds').value=MotionStudio.recommendedSeconds(assets[selected]);
}
$('resetMotion').onclick=()=>{for(const id of motionIds)$(id).value=MotionStudio.ranges[id].start;$('recommendedLength').checked=true;syncLoopLength();$('ease').value='linear';phase=0;refresh();};
$('resetColor').onclick=()=>{for(const id of colorIds)$(id).value=MotionStudio.ranges[id].start;refresh();};
$('clearFx').onclick=()=>{for(const e of effectDefs){fx[e.id]=freshFx(e);effectNodes[e.id]();}refresh();};
filterLooks();
const anchorKeys={titlePos:'title',countdownPosition:'countdown',lowerThirdSide:'lowerThird'};
for(const k of keys){
 $(k).addEventListener('input',()=>{
  if(anchorKeys[k])delete placements[anchorKeys[k]];
  if(k==='countdownOn'&&$('countdownOn').checked){countdownElapsed=0;playing=false;lastTime=0;}
  if(k==='seconds')$('recommendedLength').checked=false;
  if(k==='recommendedLength')syncLoopLength();
  refresh();if(k==='countdownOn')seekPreview();
 });
 if(k==='width'||k==='height')$(k).addEventListener('change',()=>{const [w,h]=getSize();$('width').value=w;$('height').value=h;refresh();});
}
$('play').onclick=()=>{if(settings.countdownOn&&!playing&&countdownElapsed>=ServiceOverlays.duration)countdownElapsed=0;playing=!playing;lastTime=0;seekPreview();refresh(false);};
$('countdownReset').onclick=()=>{countdownElapsed=0;playing=false;lastTime=0;seekPreview();refresh(false);};
mediaQuery.addEventListener?.('change',e=>{if(e.matches){playing=false;refresh(false);}});
$('full').onclick=async()=>{try{if(!viewport.requestFullscreen)throw new Error();await viewport.requestFullscreen();}catch{viewport.classList.add('expanded');} };
$('exitFull').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();viewport.classList.remove('expanded');};
document.addEventListener('keydown',e=>{if(e.key==='Escape')viewport.classList.remove('expanded');});
function animate(now){
 if(playing&&!busy){
  const delta=lastTime?(now-lastTime)/1000:0;
  if(settings.countdownOn){
   countdownElapsed=Math.min(ServiceOverlays.duration,countdownElapsed+delta);
   if(countdownElapsed>=ServiceOverlays.duration){playing=false;refresh(false);}
  }else phase=(phase+Math.min(.06,delta)/settings.seconds)%1;
  seekPreview();paint();
 }
 lastTime=now;requestAnimationFrame(animate);
}
function fileName(s,[w,h],ext){return 'sanctuary-motion-'+s.id+(s.countdownOn?'-countdown-5min':hasLowerThird(s)?'-lower-third':'')+'-'+w+'x'+h+'.'+ext;}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);}
function makeCanvas([w,h]){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function progress(p){$('progress').value=Math.min(1,p);}
let buildingPack=false;
const testCancel=()=>{if(stopSignal)throw new DOMException('Export cancelled','AbortError');};
function setBusy(v){if(v)finishDrag();busy=v;positionHandles();lastTime=0;for(const k of [...keys,'seek','play','originalColors','video','still','favoritesZip','clearFx','palette','resetMotion','resetColor','localVideo','resetLookSettings','finishSearch','finishSelect','addFinish','countdownReset','lowerThirdPNG','serviceName','servicePickArt','serviceArt','serviceSave','serviceOpen','serviceOpenFile','serviceRestore','servicePack','serviceEditOverlays'])$(k).disabled=v;for(const e of document.querySelectorAll('#lookParamControls input,#lookParamControls select,#finishLayers input,#finishLayers select,#finishLayers button'))e.disabled=v||e.dataset.boundary==='true';for(const e of document.querySelectorAll('#looks button,#swatches button'))e.disabled=v;for(const e of $('effectControls').querySelectorAll('[data-setting]'))e.disabled=v;$('ease').disabled=v||MotionStudio.steady(settings);$('progress').hidden=!v;$('cancel').hidden=!v;$('serviceProgress').hidden=!v||!buildingPack;$('serviceCancel').hidden=!v||!buildingPack;proExport?.update();}
$('cancel').onclick=()=>{stopSignal=true;status('Cancelling export…');};
function pngBlob(canvas){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('This browser could not create the PNG.')),'image/png'));}
async function exportStill(destination='download'){
 if(busy)return;
 const s=snapshot(),size=getSize(),[w,h]=size;if(!sizeSupported(size)){status(sizeWarning);return;}const canvas=makeCanvas(size);
 if(s.kind==='media'&&!s.clip){status('Choose a local video file first.');return;}
 stopSignal=false;setBusy(true);progress(0);
 try{
  await CinematicStudio.load(s);testCancel();
  compose(canvas.getContext('2d',{alpha:false}),w,h,backdropPhase(s),s,countdownElapsed);
  const blob=await pngBlob(canvas);testCancel();
  const result=await ExportDestination.save(blob,fileName(s,size,'png'),destination,download);
  if(result.kind==='download')status('PNG still saved at '+w+' × '+h+'.');
  return result;
 }catch(e){status(e.name==='AbortError'?'Export cancelled.':e.message);}
 finally{setBusy(false);}
}
async function exportLowerThird(destination='download'){
 const s=snapshot();if(busy||!hasLowerThird(s))return;
 const size=getSize(),[w,h]=size;if(!sizeSupported(size)){status(sizeWarning);return;}const canvas=makeCanvas(size);
 stopSignal=false;setBusy(true);progress(0);
 try{
  ServiceOverlays.lowerThird(canvas.getContext('2d',{alpha:true}),w,h,s);
  const blob=await pngBlob(canvas);testCancel();
  const result=await ExportDestination.save(blob,'sanctuary-motion-lower-third-transparent-'+w+'x'+h+'.png',destination,download);
  if(result.kind==='download')status('Transparent lower-third PNG saved.');
  return result;
 }catch(e){status(e.name==='AbortError'?'Export cancelled.':e.message);}
 finally{setBusy(false);}
}
$('still').onclick=()=>void exportStill();
$('lowerThirdPNG').onclick=()=>void exportLowerThird();
function paintVideo(canvas,s){
 const [w,h]=[canvas.width,canvas.height], c=canvas.getContext('2d',{alpha:false});
 let staticFrame=null;
 if(s.countdownOn&&MotionStudio.phasePlan(0,s).mode==='still'){
  const base=makeCanvas([w,h]);staticFrame={base,ready:false};
 }
 return async sample=>{
  if(staticFrame){
   if(!staticFrame.ready){
    if(s.clip)await advanceClip(s,sample.phase);
    MotionStudio.paint(staticFrame.base.getContext('2d',{alpha:false}),w,h,0,s);
    staticFrame.ready=true;
   }
   c.drawImage(staticFrame.base,0,0);
   ServiceOverlays.paint(c,w,h,s,sample.elapsed);
  }else{
   if(s.clip)await advanceClip(s,sample.phase);
   compose(c,w,h,sample.phase,s,sample.elapsed);
  }
 };
}
async function mp4Config([w,h],s){
 if(!globalThis.VideoEncoder||!globalThis.VideoFrame)throw new Error('WebCodecs unavailable');
 const fps=exportFps(s), base={...MotionStudio.encoding(w,h,fps,s.quality),width:w,height:h,framerate:fps,latencyMode:'realtime',avc:{format:'avc'}};
 base.bitrate=ServiceOverlays.bitrate(base.bitrate,s.countdownOn,s.quality);
 // Prefer High, then Main profile: the same bitrate keeps more gradient detail.
 // Fall back to the original Baseline codec where the computer lacks them.
 for(const codec of MotionStudio.codecCandidates(base.codec)){
  const config={...base,codec};
  try{if((await VideoEncoder.isConfigSupported(config)).supported)return config;}catch{}
 }
 throw new Error('MP4 encoder unavailable for '+w+' × '+h+' at '+fps+' fps');
}
async function encodeMP4(canvas,s,onProgress=progress,prepared){
 const config=prepared||await mp4Config([canvas.width,canvas.height],s);
 // Convert to BT.709 video levels with anti-banding dither ourselves. If this
 // computer's encoder refuses such frames, use the browser's own conversion.
 try{return await encodeFrames(canvas,s,onProgress,config,true);}
 catch(e){if(e.name==='AbortError')throw e;console.warn('Standard-color frames unavailable; using browser conversion',e);onProgress(0);return encodeFrames(canvas,s,onProgress,config,false);}
}
async function encodeFrames(canvas,s,onProgress,config,standard){
 const [w,h]=[canvas.width,canvas.height],fps=exportFps(s),count=ServiceOverlays.sample(0,fps,s.seconds,s.countdownOn).count;
 const frames=[];let avc,space=null,encoderError;const render=paintVideo(canvas,s);
 const makeFrame=standard?VideoFrames.maker(canvas):(timestamp,duration)=>new VideoFrame(canvas,{timestamp,duration});
 const encoder=new VideoEncoder({output:(chunk,metadata)=>{const dc=metadata?.decoderConfig,d=dc?.description;if(d){avc=d instanceof ArrayBuffer?new Uint8Array(d.slice(0)):new Uint8Array(d.buffer,d.byteOffset,d.byteLength).slice();}if(dc?.colorSpace)space=dc.colorSpace;const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);frames.push({data,key:chunk.type==='key',time:chunk.timestamp});},error:e=>{encoderError=e;}});
 try{
  encoder.configure(config);
  for(let i=0;i<count;i++){
   testCancel();if(encoderError)throw encoderError;
   while(encoder.encodeQueueSize>5){await pause(12);testCancel();if(encoderError)throw encoderError;}
   await render(ServiceOverlays.sample(i,fps,s.seconds,s.countdownOn));
   const p=Math.round(i*1e6/fps),q=Math.round((i+1)*1e6/fps),videoFrame=makeFrame(p,q-p);
   try{encoder.encode(videoFrame,{keyFrame:i%(fps*2)===0});}finally{videoFrame.close();}
   if(i%6===0){onProgress(i/count);await pause(0);}
  }
  await encoder.flush();testCancel();if(encoderError)throw encoderError;
  if(frames.length!==count||frames.some((f,i)=>f.time!==Math.round(i*1e6/fps)))throw new Error('Encoder dropped or reordered frames');
  const color=VideoFrames.colr(space?.matrix?space:standard?VideoFrames.colorSpace:null);
  return {blob:new Blob(MakeMP4(w,h,frames,avc,fps,color),{type:'video/mp4'}),ext:'mp4',codec:config.codec,standard};
 }finally{if(encoder.state!=='closed')encoder.close();}
}
async function record(canvas,s,mp4Only=false){
 if(!canvas.captureStream||!globalThis.MediaRecorder)throw new Error('This browser doesn’t support video export. Use an up-to-date Chrome or Edge for video, or save a PNG.');
 const fps=exportFps(s),{codec,bitrate}=MotionStudio.encoding(canvas.width,canvas.height,fps,s.quality);
 const types=mp4Only?['video/mp4;codecs='+codec,'video/mp4;codecs=avc1']:['video/mp4;codecs='+codec,'video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
 const mime=types.find(x=>MediaRecorder.isTypeSupported(x));
 if(!mime)throw new Error(mp4Only?'H.264 MP4 is not available at these settings. Try 1080p or a PNG still.':'No compatible video encoder. Try Chrome or Edge, or save a PNG.');
 const render=paintVideo(canvas,s),first=ServiceOverlays.sample(0,fps,s.seconds,s.countdownOn),count=first.count;
 await render(first);
 const stream=canvas.captureStream(fps),chunks=[];let rec, recording;
 try{
  rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:ServiceOverlays.bitrate(bitrate,s.countdownOn,s.quality)});
  recording=new Promise((resolve,reject)=>{rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onerror=e=>reject(e.error||new Error('Video recording failed'));rec.onstop=()=>resolve();});
  recording.catch(()=>{});
  rec.start(1000);const start=performance.now();
  status('Recording '+(mime.includes('mp4')?'MP4':'WebM')+'. Keep this window visible until the '+(s.countdownOn?'5-minute countdown':'loop')+' finishes.');
  for(let i=1;i<count;i++){
   testCancel();await pause(Math.max(0,start+i*1000/fps-performance.now()));
   if(rec.state!=='recording'){await recording;throw new Error('The recorder stopped early.');}
   if(s.countdownOn)i=Math.min(count-1,Math.max(i,Math.floor((performance.now()-start)*fps/1000)));
   await render(ServiceOverlays.sample(i,fps,s.seconds,s.countdownOn));progress(i/count);
  }
  await pause(Math.max(0,start+count*1000/fps-performance.now(),s.countdownOn?1000/fps:0));testCancel();rec.stop();await recording;
  if(!chunks.length)throw new Error('The recorder did not produce a video.');
  return {blob:new Blob(chunks,{type:mime.split(';')[0]}),ext:mime.includes('mp4')?'mp4':'webm'};
 }finally{if(rec&&rec.state!=='inactive')rec.stop();stream.getTracks().forEach(t=>t.stop());}
}
async function exportVideo(destination='download'){
 if(busy)return;if(assets[selected].kind==='media'&&!clipLoaded){status('Choose a local video file first.');return;}
 const s=snapshot(),baseSize=getSize();if(!sizeSupported(baseSize)){status(sizeWarning);return;}
 const size=ServiceOverlays.videoSize(baseSize,s.countdownOn),canvas=makeCanvas(size);
 stopSignal=false;setBusy(true);progress(0);status(s.countdownOn?'Rendering five minutes of countdown video…':'Rendering your motion loop…');
 try{
  await CinematicStudio.load(s);testCancel();
  let out;try{out=await encodeMP4(canvas,s);}catch(e){if(e.name==='AbortError')throw e;progress(0);out=await record(canvas,s,destination==='propresenter');}
  testCancel();const result=await ExportDestination.save(out.blob,fileName(s,size,out.ext),destination,download);progress(1);
  if(result.kind==='download')status(s.countdownOn?out.ext.toUpperCase()+' countdown exported. Play it once, not on loop.':out.ext==='mp4'?'MP4 exported. Import it and turn on Loop in your playback software.':'WebM exported. Use it in OBS, or use an MP4-capable browser for ProPresenter.');
  return result;
 }catch(e){status(e.name==='AbortError'?'Export cancelled.':(e.message||'Export failed. Try a smaller screen size or another browser.'));}
 finally{setBusy(false);updateFinishPicker();seekPreview();paint();}
}
$('video').onclick=()=>void exportVideo();
// Render every favorite with the current output, title and finish settings,
// just as picking each one and pressing Download video would, into one ZIP.
function favoriteIndexes(){return assets.map((a,i)=>favorites.has(a.id)&&a.kind!=='media'?i:-1).filter(i=>i>=0);}
function selectQuietly(i){saveAppearance();selected=i;restoreAppearance(assets[i]);syncLoopLength();phase=0;buildLookSettings();refresh(false);}
function syncFavoritesZip(){
 const n=favoriteIndexes().length,b=$('favoritesZip');if(!b)return;
 b.hidden=!n;b.textContent='Export '+(n===1?'1 favorite':Math.min(n,batchLimit)+' favorites')+' as ZIP';
}
async function exportFavorites(){
 if(busy)return;
 const list=favoriteIndexes().slice(0,batchLimit),skipped=favoriteIndexes().length-list.length;
 if(!list.length){status('Tap the heart on a few looks first, then export them together.');return;}
 const baseSize=getSize();if(!sizeSupported(baseSize)){status(sizeWarning);return;}
 const home=selected,entries=[];
 stopSignal=false;setBusy(true);progress(0);
 try{
  const config=await mp4Config(baseSize,{...snapshot(),countdownOn:false}).catch(e=>{throw Error(e.message==='WebCodecs unavailable'?'This browser can’t render MP4 batches. Use the desktop app or current Chrome/Edge.':e.message+'. Try a smaller screen size or a lower frame rate.');});
  for(const [n,i] of list.entries()){
   testCancel();selectQuietly(i);setBusy(true);
   const s={...snapshot(),countdownOn:false};
   status('Rendering '+(n+1)+' of '+list.length+' · '+s.name+'…');
   await CinematicStudio.load(s);testCancel();
   const out=await encodeMP4(makeCanvas(baseSize),s,t=>progress((n+t)/list.length*.97),config);
   entries.push({name:String(n+1).padStart(2,'0')+'-'+fileName(s,baseSize,'mp4').replace(/^sanctuary-motion-/,''),blob:out.blob});
  }
  status('Packing '+entries.length+' loops into one ZIP…');
  const zip=await ServiceProject.zip(entries,testCancel).catch(e=>{throw e.name==='AbortError'?e:Error(/too large/.test(e.message)?'These loops are too large for one ZIP. Try fewer favorites, standard quality or a smaller size.':e.message);});
  testCancel();download(zip,'sanctuary-motion-favorites-'+baseSize.join('x')+'.zip');progress(1);
  status(entries.length+' loops exported'+(skipped?' (the first '+batchLimit+' favorites)':'')+'. Unzip, import the MP4s into ProPresenter and turn on Loop.');
 }catch(e){status(e.name==='AbortError'?'Export cancelled. No ZIP was downloaded.':(e.message||'Batch export failed. Try a smaller screen size.'));}
 finally{setBusy(false);selectQuietly(home);updateFinishPicker();seekPreview();paint();}
}
$('favoritesZip').onclick=()=>void exportFavorites();
syncFavoritesZip();
function make(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;}
function makeRange(label,tip,value,cb,min=0,max=100,suffix='%'){
 const row=make('div','controlRow'), lab=make('label','range',label), out=make('output'), input=make('input'), help=make('small','controlTip',tip);
 input.type='range';input.min=min;input.max=max;input.step=1;input.value=value;input.setAttribute('aria-label',label);
 out.value=input.value+suffix;input.oninput=()=>{out.value=input.value+suffix;cb(+input.value);};
 lab.append(out,input);row.append(lab);if(tip)row.append(help);return row;
}
function makeSelect(label,values,value,cb){
 const lab=make('label','selectLabel',label), input=make('select');
 for(const [v,text] of values)input.append(new Option(text,v));input.value=value;input.onchange=()=>cb(input.value);
 lab.append(input);return lab;
}
function buildParams(parent,look,state){
 parent.replaceChildren();
 for(const c of CatalogStudio.controlsFor(look)){
  const set=x=>{state[c.key]=x;refresh();}, val=state[c.key]??c.value;
  if(c.options)parent.append(makeSelect(c.label,c.options.map((n,i)=>[String(i),n]),String(val),v=>set(+v)));
  else parent.append(makeRange(c.label,c.tip,val,set));
 }
 const check=make('input');check.type='checkbox';check.checked=!!state.auto;
 const lab=make('label','check');lab.append(check,'Animate controls');
 const life=make('details','paramLife'), summary=make('summary','','Animation settings'), rows=make('div','advancedRanges');
 life.append(summary,rows);
 rows.append(makeRange('Auto-motion amount','How far automatic movement nudges continuous controls. Counts and choices stay fixed.',state.amount??30,x=>{state.amount=x;refresh();}),makeRange('Cycles per loop','Whole cycles keep automatic movement loopable.',state.rate??1,x=>{state.rate=x;refresh();},1,5,''));
 check.oninput=()=>{state.auto=check.checked;if(check.checked)life.open=true;refresh();};
 parent.append(lab,life);
}
function buildLookSettings(){
 const l=assets[selected], isMedia=l.kind==='media';$('activeLookTools').textContent=l.name;$('lookSettingsTitle').textContent='Design controls';$('lookSettingsHint').textContent=l.detail;
 $('mediaControls').hidden=!isMedia;$('lookParamActions').hidden=isMedia;$('lookParamControls').hidden=isMedia;
 if(!isMedia)buildParams($('lookParamControls'),l,lookState[l.id]||(lookState[l.id]={}));
}
$('resetLookSettings').onclick=()=>{delete lookState[assets[selected].id];buildLookSettings();refresh();};
function updateFinishPicker(){
 const s=$('finishSelect'), old=s.value, q=searchable($('finishSearch').value), choices=finishLooks.filter(l=>searchable(l.name).includes(q)).sort((a,b)=>a.name.localeCompare(b.name));
 s.replaceChildren(...(choices.length?choices.map(l=>new Option(l.name,l.id)):[new Option('No matching finish','')]));
 if(choices.some(l=>l.id===old))s.value=old;
 s.disabled=busy||!choices.length;$('addFinish').disabled=busy||!choices.length||finishes.length>=6;
}
function buildFinishes(focus=-1,opened=[]){
 const list=$('finishLayers');list.replaceChildren();
 finishes.forEach((f,i)=>{
  const l=finishById.get(f.id), row=make('details','finishLayer'), summary=make('summary','miniSummary',l.name), buttons=make('div','finishTools'), params=make('div','layerParams');
  row.open=i===focus||opened.includes(f);row.append(summary);
  const change=(step)=>{const opened=[...list.children].flatMap((x,j)=>x.open?[finishes[j]]:[]);const [m]=finishes.splice(i,1);if(step!==0)finishes.splice(i+step,0,m);else if(moveFinish===m)moveFinish=null;buildFinishes(step===0?-1:i+step,opened);refresh();};
  for(const [txt,step,disabled] of [['Move up',-1,i===0],['Move down',1,i===finishes.length-1],['Remove',0,false]]){
   const btn=make('button','plain',txt);btn.type='button';btn.disabled=disabled;btn.dataset.boundary=String(disabled);btn.setAttribute('aria-label',txt+' '+l.name);btn.onclick=()=>change(step);buttons.append(btn);}
  const colorLabel=make('label','colorInline','Finish color '), color=make('input');color.type='color';color.value=f.accent;color.oninput=()=>{f.accent=color.value;refresh();};colorLabel.append(color);
  const secondLabel=make('label','colorInline','Finish second color '),second=make('input');
  if(l.second){second.type='color';second.value=f.second||l.second;second.oninput=()=>{f.second=second.value;refresh();};secondLabel.append(second);}
  row.append(makeRange('Mix','How strongly this finish blends over layers beneath it.',f.mix,x=>{f.mix=x;refresh();}),makeSelect('Blend',Object.entries(CatalogStudio.blendModes),f.blend,v=>{f.blend=v;refresh();}),colorLabel,...(l.second?[secondLabel]:[]),buttons,params);
  buildParams(params,l,f.params);list.append(row);
 });
 $('finishStatus').textContent=finishes.length===6?'Six finishes applied. Remove one to add another.':'';
 updateFinishPicker();syncMoveLayerPicker();
}
$('finishSearch').oninput=updateFinishPicker;
$('addFinish').onclick=()=>{
 const l=finishById.get($('finishSelect').value);if(!l||l.kind==='media'||finishes.length>=6)return;
 const opened=[...$('finishLayers').children].flatMap((x,j)=>x.open?[finishes[j]]:[]);moveFinish={id:l.id,mix:65,blend:'screen',accent:l.accent,second:l.second,params:{},offset:{x:0,y:0}};finishes.push(moveFinish);buildFinishes(finishes.length-1,opened);refresh();
};
function clipTargets(s,p){
 const frames=MotionStudio.clipFrames(MotionStudio.phasePlan(p,s).clipPhase);
 const clip=s.clip;
 clip.blend=frames.blend;
 const at=position=>CatalogStudio.clipTime(clip.video.duration,clip.start,clip.end,position,clip.reverse);
 return [[clip.video,at(frames.primary)],[clip.head,at(frames.head)]];
}
function seekPreview(){
 const s=settings;if(busy||!s?.clip)return;
 for(const [v,t] of clipTargets(s,backdropPhase(s))){
  if(v.readyState>=1&&!v.seeking&&Math.abs(t-v.currentTime)>.014)v.currentTime=t;
 }
}
async function advanceClip(s,p){
 await Promise.all(clipTargets(s,p).map(([v,t])=>seekDecoder(v,t)));
}
async function seekDecoder(v,t){
 if(!v.seeking&&Math.abs(t-v.currentTime)<.002)return;
 await new Promise((resolve,reject)=>{
  let timeout;
  const cleanup=()=>{clearTimeout(timeout);v.removeEventListener('seeked',done);v.removeEventListener('error',fail);};
  const done=()=>{cleanup();resolve();};
  const fail=()=>{cleanup();reject(new Error('The video could not be read at that position. Try a different file.'));};
  v.addEventListener('seeked',done,{once:true});v.addEventListener('error',fail,{once:true});timeout=setTimeout(fail,3500);
  try{v.currentTime=t;}catch{fail();}
 });
}
clipHead.onseeked=clipElement.onseeked=()=>{if(!busy&&settings?.clip){if(!playing)seekPreview();paint();}};
function relinkHint(){
 $('clipName').textContent=clipRef?'Relink '+clipRef+' to use this video. Video files aren’t embedded in projects.':'No video loaded. Silent video loops forward with a short overlap at the join.';
}
function clearClip(){
 clipLoaded=false;clipFile=null;relinking=false;if(clipURL)URL.revokeObjectURL(clipURL);clipURL='';
 for(const v of [clipHead,clipElement]){v.removeAttribute('src');v.load();}
 $('localVideo').value='';relinkHint();
}
function setClip(file,keepEdits=false){
 if(!file)return;
 clipLoaded=false;if(clipURL)URL.revokeObjectURL(clipURL);
 clipFile=file;clipRef=ServiceProject.fileOnly(file.name);relinking=keepEdits;
 clipURL=URL.createObjectURL(file);$('clipName').textContent='Reading local video…';
 clipHead.src=clipURL;clipHead.load();clipElement.src=clipURL;clipElement.load();refresh();
}
clipElement.onloadeddata=()=>{
 if(!Number.isFinite(clipElement.duration)||clipElement.duration<=0){clipElement.onerror();return;}
 clipLoaded=true;$('clipName').textContent=clipRef+' · '+clipElement.duration.toFixed(1)+' s · silent';
 if(!relinking){$('seconds').value=Math.max(3,Math.min(60,Math.round(clipElement.duration*.88)));$('recommendedLength').checked=false;$('trimStart').value=0;$('trimEnd').value=100;}
 relinking=false;phase=0;refresh();seekPreview();
};
clipHead.onerror=clipElement.onerror=()=>{clipLoaded=false;$('clipName').textContent='Could not read this video. Try an MP4 or WebM your browser supports.';$('localVideo').value='';refresh();};
$('localVideo').onchange=()=>{const file=$('localVideo').files[0];if(file)setClip(file,!!clipRef&&!clipLoaded);};
for(const key of ['trimStart','trimEnd','clipFit','clipReverse'])$(key).addEventListener('input',()=>{
 if(+$('trimStart').value>=+$('trimEnd').value){
  if(key==='trimStart')$('trimEnd').value=+$('trimStart').value+1;else $('trimStart').value=+$('trimEnd').value-1;
 }
 refresh();seekPreview();
});
const handles={backdrop:$('dragBackdrop'),title:$('dragTitle'),countdown:$('dragCountdown'),lowerThird:$('dragLowerThird')};
const previewHandles=$('previewHandles');
$('dragLayer').onchange=()=>{
 moveFinish=$('dragLayer').value==='backdrop'?null:finishes[+$('dragLayer').value];syncMoveLayerPicker();
};
function syncMoveLayerPicker(){
 const picker=$('dragLayer');
 picker.replaceChildren(new Option('Move: Backdrop','backdrop'),...finishes.map((f,i)=>new Option('Move: '+finishById.get(f.id).name+(finishes.filter(g=>g.id===f.id).length>1?' ('+(i+1)+')':''),i)));
 picker.value=moveFinish?String(finishes.indexOf(moveFinish)):'backdrop';
 $('dragLayerPicker').hidden=finishes.length===0;
 const name=moveFinish?finishById.get(moveFinish.id).name:'backdrop';
 handles.backdrop.setAttribute('aria-label','Move '+name);handles.backdrop.title='Drag to move '+name;
}
function overlayBox(key,s){
 if(key==='title')return ExtraStudio.titleLayout(ctx,preview.width,preview.height,s)?.box;
 if(key==='countdown')return ServiceOverlays.timerLayout(preview.width,preview.height,s)?.box;
 return ServiceOverlays.lowerLayout(ctx,preview.width,preview.height,s)?.box;
}
function positionHandles(){
 if(!settings)return;
 const w=preview.width,h=preview.height,c=PreviewPlacement.contain(preview.clientWidth,preview.clientHeight,w,h);
 Object.assign(previewHandles.style,{left:(preview.offsetLeft+c.x)+'px',top:(preview.offsetTop+c.y)+'px',width:c.w+'px',height:c.h+'px'});
 $('dragLayer').disabled=busy;
 for(const key of Object.keys(handles)){
  const button=handles[key];button.disabled=busy;
  if(key==='backdrop')continue;
  const box=overlayBox(key,settings);button.hidden=!box;
  if(!box)continue;
  const r=PreviewPlacement.place(box,w,h,placements[key]);
  Object.assign(button.style,{left:(r.x/w*100)+'%',top:(r.y/h*100)+'%',width:(r.w/w*100)+'%',height:(r.h/h*100)+'%'});
 }
}
function readPosition(key,finish){
 if(finish)return PreviewPlacement.offset(finish.offset);
 if(key==='backdrop')return {x:settings.shiftX,y:settings.shiftY};
 return PreviewPlacement.constrain(placements[key],preview.width,preview.height,overlayBox(key,settings));
}
function movePosition(key,finish,p){
 if(finish){
  const n={x:PreviewPlacement.clean(p.x,75),y:PreviewPlacement.clean(p.y,75)};
  if(n.x===finish.offset?.x&&n.y===finish.offset?.y)return false;
  finish.offset=n;
 }else if(key==='backdrop'){
  const x=String(Math.round(PreviewPlacement.clean(p.x,45))),y=String(Math.round(PreviewPlacement.clean(p.y,45)));
  if(x===$('shiftX').value&&y===$('shiftY').value)return false;
  $('shiftX').value=x;$('shiftY').value=y;
  for(const id of ['shiftX','shiftY'])$(id+'Value').value=+$(id).value?$(id).value+'%':'Center';
 }else{
  const box=overlayBox(key,settings);if(!box)return false;
  const n=PreviewPlacement.constrain(p,preview.width,preview.height,box);
  if(n.x===(placements[key]?.x||0)&&n.y===(placements[key]?.y||0))return false;
  if(n.x||n.y)placements[key]=n;else delete placements[key];
 }
 settings=snapshot();positionHandles();if(!playing||busy)paint();return true;
}
function finishDrag(e){
 const d=activeDrag;if(!d||(e&&e.pointerId!==d.id))return;
 activeDrag=null;delete d.target.dataset.dragging;
 if(d.target.hasPointerCapture(d.id))d.target.releasePointerCapture(d.id);
 if(d.changed)persist();
}
for(const [key,target] of Object.entries(handles)){
 target.addEventListener('pointerdown',e=>{
  if(busy||activeDrag||!e.isPrimary||e.button!==0)return;
  const frame=previewHandles.getBoundingClientRect();if(!frame.width||!frame.height)return;
  e.preventDefault();
  const finish=key==='backdrop'?moveFinish:null;
  activeDrag={id:e.pointerId,target,finish,start:readPosition(key,finish),x:e.clientX,y:e.clientY,frame,scale:finish?settings.zoom/100:1,changed:false};
  target.setPointerCapture(e.pointerId);target.dataset.dragging='true';
 });
 target.addEventListener('pointermove',e=>{
  const d=activeDrag;
  if(!d||d.target!==target||e.pointerId!==d.id||busy)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.changed&&Math.hypot(dx,dy)<2)return;
  if(movePosition(key,d.finish,PreviewPlacement.drag(d.start,dx,dy,d.frame.width,d.frame.height,d.scale)))d.changed=true;
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(event,finishDrag);
 target.addEventListener('keydown',e=>{
  if(busy||e.altKey||e.ctrlKey||e.metaKey)return;
  const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!vector&&e.key!=='Home')return;
  e.preventDefault();
  const finish=key==='backdrop'?moveFinish:null,start=readPosition(key,finish),n=e.shiftKey?5:1;
  if(movePosition(key,finish,vector?{x:start.x+vector[0]*n,y:start.y+vector[1]*n}:{x:0,y:0}))persist();
 });
}
new ResizeObserver(positionHandles).observe(preview);
const projectBackupKey='sanctuary-service-previous-v1';
let backupFile=null,artBusy=false;
const serviceStatus=text=>{$('serviceStatus').textContent=text;};
function projectNow(){
 return ServiceProject.make($('serviceName').value,workspaceData(),settings?.kind==='media'?clipRef:'');
}
function readBackup(){
 try{const raw=localStorage.getItem(projectBackupKey);return raw?ServiceProject.parse(raw):null;}catch{return null;}
}
function saveBackup(){
 // Keep a one-project recovery point when switching files, including this session's video reference.
 const p=JSON.stringify(projectNow());backupFile=clipFile;
 try{localStorage.setItem(projectBackupKey,p);}catch{}
}
function syncServicePanel(){
 const s=settings;if(!s)return;
 const size=getSize(),clock=ServiceOverlays.videoSize(size,true),res=([w,h])=>w+' × '+h;
 $('serviceTimerSpec').textContent=res(clock)+' · 05:00 MP4 · play once';
 $('serviceLoopSpec').textContent=res(size)+' · '+s.seconds+' s MP4 · loop';
 $('serviceStillsSpec').textContent=res(size)+' · 2 PNGs';
 $('serviceLowerSpec').textContent=(s.lowerThirdName.trim()||s.lowerThirdTitle.trim())?res(size)+' · PNG with alpha':'Optional · add a speaker name in Layers';
 $('serviceRestore').hidden=!readBackup();
 $('serviceSwatches').replaceChildren(...[s.bg,s.accent,s.second||s.lowerThirdAccent].map(c=>{
  const chip=make('span');chip.style.backgroundColor=c;chip.title=c;return chip;
 }));
}
function openServiceProject(p,recovery=false){
 if(busy||artBusy)return;
 if(!assets.some(l=>l.id===p.studio.selectedId))throw Error('This project uses a look not included in this version.');
 const canReuse=clipLoaded&&p.mediaName&&clipRef===p.mediaName;
 const recoverVideo=recovery&&backupFile&&ServiceProject.fileOnly(backupFile.name)===p.mediaName?backupFile:null;
 saveBackup();
 finishDrag();playing=false;phase=0;countdownElapsed=0;lastTime=0;moveFinish=null;
 if(!canReuse)clearClip();
 restoreWorkspace({...p.studio,projectName:p.name,clipRef:p.mediaName});
 if(!canReuse){if(recoverVideo)setClip(recoverVideo,true);else relinkHint();}
 syncLoopLength();buildLookSettings();buildFinishes();
 for(const e of effectDefs)effectNodes[e.id]();
 refresh();prepareCinematicPreview();seekPreview();
 const needsVideo=settings.kind==='media'&&!clipLoaded&&!recoverVideo;
 serviceStatus(recovery?'Previous workspace restored.':needsVideo?'Opened '+p.name+'. Relink '+(clipRef||'the source video')+' under Design.':'Opened '+p.name+'. Everything is editable.');
}
$('serviceName').oninput=()=>persist();
$('serviceSave').onclick=()=>{
 if(busy||artBusy)return;
 const p=projectNow();download(ServiceProject.blob(p),ServiceProject.filename(p.name));
 serviceStatus('Project file ready. Open it on another computer with Sanctuary Motion.');
};
$('serviceOpen').onclick=()=>{if(!busy&&!artBusy)$('serviceOpenFile').click();};
$('serviceOpenFile').onchange=async()=>{
 const f=$('serviceOpenFile').files[0];$('serviceOpenFile').value='';
 if(!f||busy||artBusy)return;
 try {if(f.size>ServiceProject.maxProject)throw Error('Choose a project file under 2 MB.');
  openServiceProject(ServiceProject.parse(await f.text()));
 }catch(e){serviceStatus(e.message);}
};
$('serviceRestore').onclick=()=>{const p=readBackup();if(p)try{openServiceProject(p,true);}catch(e){serviceStatus(e.message);}};
$('serviceEditOverlays').onclick=()=>{openDock('inspector');activateTab('layers',true);$('titlePanel').open=true;};
$('servicePickArt').onclick=()=>{if(!busy&&!artBusy)$('serviceArt').click();};
$('serviceArt').onchange=async()=>{
 const f=$('serviceArt').files[0];$('serviceArt').value='';
 if(!f||busy||artBusy)return;
 artBusy=true;$('servicePickArt').disabled=true;
 let bitmap;
 try{
  if(f.size>20*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error('Choose a PNG, JPEG, or WebP under 20 MB.');
  bitmap=await createImageBitmap(f,{resizeWidth:112,resizeHeight:63,resizeQuality:'high'});
  const c=makeCanvas([112,63]),b=c.getContext('2d',{willReadFrequently:true});b.drawImage(bitmap,0,0,112,63);
  const colors=ServiceProject.brandColors(b.getImageData(0,0,112,63).data);if(!colors)throw Error('This image does not have enough visible color to use.');
  for(const k of ['bg','accent','second'])$(k).value=colors[k];
  $('lowerThirdAccent').value=colors.accent;refresh();
  serviceStatus(settings.kind==='media'?'Applied matching colors to the project. Your source footage is unchanged.':'Colors matched. The image wasn’t added to the project or uploaded.');
 }catch(e){serviceStatus(e.message);}
 finally{bitmap?.close();artBusy=false;$('servicePickArt').disabled=busy;}
};
function serviceMedia(s,name){
 const clear={...s,titleOn:false,countdownOn:false,lowerThirdOn:false};
 return {
  clock:{...clear,countdownOn:true},
  loop:clear,
  welcome:{...clear,titleOn:true,title:'Welcome',titleSub:name},
  message:{...clear,titleOn:true,title:s.title.trim()||name,titleSub:s.titleSub},
  speaker:(s.lowerThirdName.trim()||s.lowerThirdTitle.trim())?{...clear,lowerThirdOn:true}:null
 };
}
async function serviceStill(s,size,alpha=false){
 const canvas=makeCanvas(size),[w,h]=size,c=canvas.getContext('2d',{alpha});
 if(alpha)ServiceOverlays.lowerThird(c,w,h,s);
 else{if(s.clip)await advanceClip(s,.25);compose(c,w,h,.25,s,0);}
 return pngBlob(canvas);
}
$('serviceCancel').onclick=()=>{stopSignal=true;serviceStatus('Cancelling. No incomplete ZIP will be downloaded.');};
$('servicePack').onclick=async()=>{
 if(busy||artBusy)return;
 const name=ServiceProject.label($('serviceName').value),s=snapshot(),size=getSize(),timerSize=ServiceOverlays.videoSize(size,true);
 if(!sizeSupported(size)){serviceStatus(sizeWarning);return;}
 if(s.kind==='media'&&!s.clip){serviceStatus('Choose or relink the local video under Design before exporting.');return;}
 const p=projectNow(),set=serviceMedia(s,name);
 buildingPack=true;stopSignal=false;setBusy(true);$('serviceProgress').value=0;
 const setProgress=v=>{$('serviceProgress').value=v;progress(v);};
 const say=t=>{serviceStatus(t);status(t);};
 try{
  say('Checking MP4 support for the worship loop and countdown…');
  const configs=await Promise.all([mp4Config(size,set.loop),mp4Config(timerSize,set.clock)]).catch(e=>{
   throw Error((e.message==='WebCodecs unavailable'?'This browser can’t render this service pack. Try the desktop app or current Chrome/Edge.':e.message+'. Try a smaller screen size or a lower frame rate.'));
  });
  await CinematicStudio.load(s);testCancel();
  say('1 of 4 · Rendering the worship loop…');
  const loop=await encodeMP4(makeCanvas(size),set.loop,t=>setProgress(t*.16),configs[0]);
  say('2 of 4 · Rendering the full five-minute countdown…');
  const clock=await encodeMP4(makeCanvas(timerSize),set.clock,t=>setProgress(.16+t*.69),configs[1]);testCancel();
  say('3 of 4 · Rendering matching stills and speaker graphics…');setProgress(.86);
  const entries=[
   {name:'01-countdown-play-once.mp4',blob:clock.blob},
   {name:'02-worship-loop.mp4',blob:loop.blob},
   {name:'03-welcome.png',blob:await serviceStill(set.welcome,size)},
   {name:'04-sermon.png',blob:await serviceStill(set.message,size)}
  ];
  if(set.speaker)entries.push({name:'05-lower-third-transparent.png',blob:await serviceStill(set.speaker,size,true)});
  entries.push({name:ServiceProject.filename(name),blob:ServiceProject.blob(p)},
   {name:'start-here.txt',blob:new Blob([[name,'','01 Countdown: play once. 02 Worship: set to Loop.','03 and 04: still images.',set.speaker?'05: transparent speaker overlay.':'','Unzip before importing media into ProPresenter.','Open the .sanctuary.json file in Sanctuary Motion to edit the service.',p.mediaName?'Relink your own source video: '+p.mediaName:'',''].join('\n')],{type:'text/plain'})});
  say('4 of 4 · Packaging the service files…');setProgress(.92);
  const blob=await ServiceProject.zip(entries,testCancel);testCancel();download(blob,ServiceProject.filename(name,true));setProgress(1);
  say('Service pack ready. Unzip it, then import the MP4s and PNGs into ProPresenter.');
 }catch(e){say(e.name==='AbortError'?'Pack cancelled. No ZIP was downloaded.':(e.message||'The service pack could not be exported.'));}
 finally{buildingPack=false;setBusy(false);updateFinishPicker();seekPreview();paint();}
};
relinkHint();
restoreAppearance(assets[selected]);syncLoopLength();buildLookSettings();buildFinishes();
proExport=ExportDestination.mount({root:$('proPresenterExport'),start:kind=>({video:exportVideo,still:exportStill,lowerThird:exportLowerThird}[kind])('propresenter'),isBusy:()=>busy,lowerThirdAvailable:()=>!$('lowerThirdPNG').hidden,onStatus:status});
if($('countdownOn').checked)playing=false;refresh(false);prepareCinematicPreview();requestAnimationFrame(animate);
