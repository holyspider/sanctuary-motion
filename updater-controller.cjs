'use strict';
const {validateUpdate} = require('./updater-security.cjs');

function createUpdateController({backend, platform, onAvailable,  notify = () => {}, confirm = async () => false, onChanged = () => {}, schedule = setTimeout}) {
 let state = backend ? 'idle' : 'disabled';
 let version = '';
 let pendingInstall = false;
 let manual = false;
 const message = Object.freeze({
  disabled: 'This build does not have a signed update channel. Install an updater-enabled release to use this feature.',
  idle: 'No new updates are available.',
  failed: 'The update could not be verified or reached. Sanctuary Motion will keep running as usual.'
 });
 function move(next) { state = next; onChanged(getState()); }
 function getState() {
  return Object.freeze({state, version, checkEnabled:!['checking','downloading','ready','installing'].includes(state), downloadEnabled:state === 'available', installEnabled:state === 'ready'});
 }
 function fail() {
  if (state !== 'failed') {
   pendingInstall = false;
   move('failed');
   if (manual) notify('Update unavailable',message.failed);
  }
 }
 if (backend) {
  backend.autoDownload = false;
  backend.autoInstallOnAppQuit = false;
  backend.autoRunAppAfterInstall = true;
  backend.allowPrerelease = false;
  backend.allowDowngrade = false;
  backend.disableWebInstaller = true;
  backend.disableDifferentialDownload = true;
  backend.on('error', fail);
 }
 async function check(interactive = true) {
  if (!backend) { if (interactive) notify('Updates are off',message.disabled); return; }
  if (!getState().checkEnabled) return;
  manual = interactive;
  move('checking');
  try {
   const result = await backend.checkForUpdates();
   if (state !== 'checking') return;
   if (result?.isUpdateAvailable) {
    if (!validateUpdate(result.updateInfo,platform)) { fail(); return; }
    version = result.updateInfo.version;
    move('available');
    if (onAvailable) void onAvailable(version,interactive);
    else if (interactive) notify(`Version ${version} is available`, 'Choose Download Update in the Updates menu when you’re ready.');
   } else {
    version = '';
    move('idle');
    if (interactive) notify('You’re up to date',message.idle);
   }
  } catch { fail(); }
  finally { manual = false; }
 }
 async function download() {
  if (!backend || !getState().downloadEnabled) return;
  // Do not auto-install or show a modal if an export/service has started since the user initiated download.
  move('downloading');
  try {
   await backend.downloadUpdate();
   if (state === 'downloading') move('ready');
  } catch { fail(); }
 }
 async function install() {
  if (!backend || !getState().installEnabled || pendingInstall) return;
  pendingInstall = true;
  try {
   const proceed = await confirm(`Install Sanctuary Motion ${version}?`, 'The app will close and restart. Finish any active export or projection before continuing.');
   if (!proceed || state !== 'ready') return;
   manual = true;
   move('installing');
   backend.quitAndInstall(false, true);
  } catch { fail(); }
  finally { pendingInstall = false; }
 }
 function startChecks() {
  if (!backend) return;
  const loop = async () => {
   if (['idle','failed'].includes(state)) await check(false);
   schedule(loop,6 * 60 * 60 * 1000)?.unref?.();
  };
  schedule(loop,5 * 60 * 1000)?.unref?.();
 }
 return Object.freeze({getState,check,download,install,startChecks});
}
module.exports = {createUpdateController};
