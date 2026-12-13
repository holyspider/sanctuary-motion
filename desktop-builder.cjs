'use strict';
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const {APP_ID,TEAM_ID,parseRepository,publisherValid} = require('./updater-security.cjs');
const production = process.env.SANCTUARY_RELEASE === '1';
const feed = parseRepository(process.env.SANCTUARY_RELEASE_REPO ?? 'holyspider/sanctuary-motion');
const publisherName = process.env.SANCTUARY_WINDOWS_PUBLISHER;
if (production) {
 if (!feed) throw new Error('Set SANCTUARY_RELEASE_REPO to the public GitHub owner/repo.');
 if (!['win32','darwin'].includes(process.platform)) throw new Error('Make signed releases on native Windows or macOS.');
 if (process.platform === 'darwin' &&
     !(process.env.CSC_NAME?.startsWith('Developer ID Application: ') && process.env.CSC_NAME.endsWith(`(${TEAM_ID})`))) {
  throw new Error('Set CSC_NAME to the Developer ID Application identity for the original Apple team.');
 }
 if (process.platform === 'win32' && !publisherValid(publisherName)) throw new Error('Set SANCTUARY_WINDOWS_PUBLISHER to the full Authenticode certificate subject (Distinguished Name).');
}
module.exports = {
 appId: APP_ID,
 productName: 'Sanctuary Motion',
 asar: true,
 npmRebuild: false,
 forceCodeSigning: production,
 directories: {output: production ? 'release' : 'test-build'},
 files: ['main.cjs','protocol.cjs','updater*.cjs','propresenter*.cjs','assets/**/*','SundayMotion.ico','SundayMotion.svg','LICENSE.txt','package.json'],
 extraMetadata: {
  sanctuaryUpdate: production ? {...feed, ...(process.platform === 'win32' ? {publisherName} : {team: TEAM_ID})} : null
 },
 publish: production ? [{provider:'github',...feed,private:false,releaseType:'release'}] : null,
 mac: {
  icon:'SundayMotion.icns', minimumSystemVersion: '13.0', category:'public.app-category.graphics-design',
  hardenedRuntime: true, notarize: production,
  identity: production ? process.env.CSC_NAME : null,
  target: [{target:'dmg',arch:['arm64']},{target:'zip',arch:['arm64']}],
  artifactName:'Sanctuary-Motion-${version}-mac-${arch}.${ext}'
 },
 win: {
  icon:'SundayMotion.ico', target:[{target:'nsis',arch:['x64']}],
  signAndEditExecutable: production, verifyUpdateCodeSignature: production,
  ...(publisherName && production ? {signtoolOptions:{publisherName:[publisherName]}} : {}),
  artifactName:'Sanctuary-Motion-${version}-Windows-Setup.${ext}'
 },
 nsis: {oneClick:false,perMachine:false,allowToChangeInstallationDirectory:false,deleteAppDataOnUninstall:false,shortcutName:'Sanctuary Motion'},
 afterSign: async context => {
  if (!production || context.electronPlatformName !== 'darwin') return;
  const app = path.join(context.appOutDir, 'Sanctuary Motion.app');
  const requirement = `anchor apple generic and certificate leaf[subject.OU] = "${TEAM_ID}" and identifier "${APP_ID}" and certificate leaf[field.1.2.840.113635.100.6.1.13] exists`;
  execFileSync('/usr/bin/codesign',['--verify','--deep','--strict','-R',requirement,app],{stdio:'inherit'});
  execFileSync('/usr/bin/xcrun',['stapler','validate',app],{stdio:'inherit'});
 }
};
