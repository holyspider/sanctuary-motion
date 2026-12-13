'use strict';
// Preview builds can announce a download, but never execute a remote installer.
const repo = 'holyspider/sanctuary-motion';
const site = 'https://github.com/' + repo;
const api = 'https://api.github.com/repos/' + repo;
const versionPattern = /^(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})$/;
function newer(candidate, current) {
 if (!versionPattern.test(candidate) || !versionPattern.test(current)) return false;
 const a = candidate.split('.').map(Number), b = current.split('.').map(Number);
 for (let i=0; i<3; i++) if (a[i] !== b[i]) return a[i] > b[i];
 return false;
}
async function read(path) {
 const res = await fetch(api + path, {
  headers:{Accept:'application/vnd.github+json','User-Agent':'Sanctuary-Motion-Desktop'},
  redirect:'error', signal:AbortSignal.timeout(10000)
 });
 if (res.status === 404 && path === '/releases/latest') return null;
 if (!res.ok) throw Error('GitHub unavailable');
 return res.json();
}
async function findUpdate(current, platform, arch, get=read) {
 const target = platform==='win32' ? 'installer-Windows' : arch==='arm64' ? 'Mac-Apple-Silicon' : 'Mac-Intel';
 const results = await Promise.allSettled([
  get('/releases/latest'),
  get('/actions/workflows/desktop-preview.yml/runs?branch=main&status=success&per_page=10')
 ]);
 const [release,runs] = results.map(r=>r.value);
 let best = null;
 if (release && !release.draft && !release.prerelease && typeof release.tag_name==='string') {
  const version = release.tag_name.replace(/^v/,'');
  if (newer(version,current)) best={version,url:site+'/releases/tag/'+release.tag_name,preview:false};
 }
 if (results.every(r=>r.status==='rejected')) throw Error('Cannot check GitHub');
 for (const run of runs?.workflow_runs||[]) {
  if (!Number.isSafeInteger(run.id) || run.id<=0 || run.head_branch!=='main' ||
      run.conclusion!=='success' || !['push','workflow_dispatch'].includes(run.event) ||
      run.head_repository?.full_name!==repo) continue;
  const version = /^Sanctuary Motion ([0-9.]+)$/.exec(run.display_title)?.[1];
  if (!newer(version,best?.version||current)) continue;
  try {
   const {artifacts} = await get('/actions/runs/'+run.id+'/artifacts');
   if (artifacts.some(a=>a.name===target && a.expired===false && a.size_in_bytes>0)) {
    best={version,url:site+'/actions/runs/'+run.id,preview:true};
   }
  } catch { if (!best) throw Error('Cannot verify downloads'); }
 }
 if (!best && results[0].status==='rejected') throw Error('Cannot check releases');
 return best;
}

// Keep a pending notice while the window is projecting, exporting or in the background.
function createNotices({canShow, prompt, schedule=setTimeout}) {
 let pending=null, scheduled=false, showing=false;
 const seen=new Set();
 async function flush(){
  if (!pending || showing) return;
  showing=true;
  try {
   if (!pending.manual && !await canShow()) return;
   const item=pending;
   pending=null;
   seen.add(item.version);
   await prompt(item);
  } catch { /* A window may have closed between checking focus and showing a dialog. */ }
  finally {
   showing=false;
   if (pending && !scheduled) {
    scheduled=true;
    schedule(()=>{scheduled=false;void flush();},15000)?.unref?.();
   }
  }
 }
 return (item)=>{
  if (!item.manual && seen.has(item.version)) return;
  pending=item;
  return flush();
 };
}
module.exports={findUpdate,createNotices,newer};

