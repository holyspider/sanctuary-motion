'use strict';
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {approvedRequest,trustedFeed,verifyMacHost,verifyWindowsInstaller} = require('./updater-security.cjs');
async function getBackend({app,session}) {
 const packaged = require('./package.json').sanctuaryUpdate;
 if (!app.isPackaged || !packaged || !['win32','darwin'].includes(process.platform)) return null;
 try {
  const yaml = require('js-yaml');
  const config = yaml.load(readFileSync(path.join(process.resourcesPath,'app-update.yml'),'utf8'),{schema:yaml.JSON_SCHEMA});
  if (!trustedFeed(packaged,config,process.platform)) return null;
  if (process.platform === 'darwin' && !await verifyMacHost(process.execPath)) return null;
  if (process.platform === 'win32' && await verifyWindowsInstaller(packaged.publisherName,process.execPath) !== null) return null;
  const updates = require('electron-updater');
  const updateSessionName = require('electron-updater/out/electronHttpExecutor.js').NET_SESSION_NAME;
  const updateSession = session.fromPartition(updateSessionName,{cache:false});
  // The pinned updater uses this separate network session; the editor keeps its locked-down default session.
  updateSession.webRequest.onBeforeRequest({urls:['<all_urls>']},(details,cb)=>cb({cancel:!approvedRequest(details.url,packaged)}));
  const updater = updates.autoUpdater;
  if (process.platform === 'win32') {
   updater.verifyUpdateCodeSignature = (_names,file) => verifyWindowsInstaller(packaged.publisherName,file);
   const download = updater.downloadUpdate.bind(updater);
   updater.downloadUpdate = async (...args) => {
    const files = await download(...args);
    // Reverify cached as well as freshly downloaded installers before enabling installation.
    if (files.length !== 1 || await verifyWindowsInstaller(packaged.publisherName,files[0]) !== null) throw new Error('Update signature verification failed.');
    return files;
   };
  }
  return updater;
 } catch { return null; }
}
module.exports = {getBackend};
