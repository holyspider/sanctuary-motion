'use strict';
const assert = require('node:assert/strict');
const {EventEmitter} = require('node:events');
const {test} = require('node:test');
const {createUpdateController} = require('../updater-controller.cjs');
const {APP_ID,TEAM_ID,approvedRequest,parseRepository,publisherValid,trustedFeed,validateUpdate,verifyWindowsInstaller,verifyMacHost} = require('../updater-security.cjs');

const owner = {owner:'example-owner',repo:'example-releases'};
const publisher = 'CN=Example Press,O=Example Press,L=Here,S=There,C=US';
const checksum = Buffer.alloc(64,1).toString('base64');
const good = {version:'1.1.1',tag:'v1.1.1',files:[{url:'Sanctuary-Motion-1.1.1-Windows-Setup.exe',size:120_000_000,sha512:checksum}]};
class Fake extends EventEmitter {
 checks = 0;
 downloads = 0;
 installs = [];
 info = good;
 error = false;
 async checkForUpdates() {this.checks++; if (this.error) throw Error('no route'); return {isUpdateAvailable:Boolean(this.info),updateInfo:this.info};}
 async downloadUpdate() {this.downloads++;}
 quitAndInstall(...args) {this.installs.push(args);}
}

test('private channels, other hosts, and unverifiable publishers cannot be configured',()=>{
 assert.deepEqual(parseRepository('Example-Owner/releases.test'), {owner:'Example-Owner',repo:'releases.test'});
 for(const repo of ['https://github.com/user/repo','owner/repo/extra','owner/..','owner/repo?token=secret','owner/repo#hash','-owner/repo','owner/repo.']) assert.equal(parseRepository(repo),null,repo);
 const pkg = {...owner,publisherName:publisher};
 const config = {...owner,provider:'github',publisherName:[publisher]};
 assert.equal(trustedFeed(pkg,config,'win32'),true);
 for(const override of [{provider:'generic'},{owner:'other'},{repo:'other'},{private:true},{host:'example.com'},{token:'token'},{protocol:'http'},{channel:'beta'},{publisherName:undefined},{publisherName:[publisher,'other']}]) assert.equal(trustedFeed(pkg,{...config,...override},'win32'),false);
 assert.equal(publisherValid('Example Press'),false);
 assert.equal(trustedFeed({...owner,team:TEAM_ID},config,'darwin'),true);
 assert.equal(trustedFeed({...owner,team:'OTHER'},config,'darwin'),false);
});

test('updater requests stay on HTTPS, the selected repo’s releases, or GitHub asset CDN',()=>{
 for(const u of ['https://github.com/example-owner/example-releases/releases.atom','https://github.com/example-owner/example-releases/releases/latest','https://github.com/example-owner/example-releases/releases/download/v1.1.1/latest.yml','https://release-assets.githubusercontent.com/github-production-release-asset/file?token=redirect']) assert.equal(approvedRequest(u,owner),true,u);
 for(const u of ['http://github.com/example-owner/example-releases/releases/latest','https://github.com/other/example-releases/releases/latest','https://github.com/example-owner/example-releases/releases-attacker','https://github.com/example-owner/example-releases/releases/download/../x','https://github.com:444/example-owner/example-releases/releases/latest','https://user@github.com/example-owner/example-releases/releases/latest','https://github.com.attacker.test/example-owner/example-releases/releases.atom','https://example.com/test.exe','http://localhost:80/']) assert.equal(approvedRequest(u,owner),false,u);
});

test('feed requires stable matching tags, simple filenames and valid SHA-512; no web installer',()=>{
 assert.equal(validateUpdate(good,'win32'),true);
 const mac = {...good,files:[{...good.files[0],url:'Sanctuary-Motion-1.1.1-mac-arm64.zip'},{...good.files[0],url:'Sanctuary-Motion-1.1.1-mac-arm64.dmg'}]};
 assert.equal(validateUpdate(mac,'darwin'),true);
 for(const url of ['https://other.test/file.exe','../file.exe','dir/file.exe','a%2f.exe','a?.exe','a.exe.batch','x.exe;test','a..x.exe','a.zip']) assert.equal(validateUpdate({...good,files:[{...good.files[0],url}]},'win32'),false,url);
 for(const override of [{tag:'v9.0.0'},{tag:undefined},{version:'1.1.1-beta'},{files:[]},{files:[{...good.files[0],size:0}]},{files:[{...good.files[0],sha512:'tampered'}]},{packages:{}}]) assert.equal(validateUpdate({...good,...override},'win32'),false);
});

test('background checks are quiet and never download or install; explicit actions required',async()=>{
 const backend = new Fake(), tasks = [], messages = [];
 let proceed = false;
 const control = createUpdateController({backend,platform:'win32',confirm:async()=>proceed,
  notify:(...x)=>messages.push(x),schedule:(fn,delay)=>tasks.push({fn,delay})});
 control.startChecks();
 assert.equal(tasks[0].delay,300_000);
 await tasks[0].fn();
 assert.equal(control.getState().state,'available');
 assert.deepEqual(messages,[]);
 assert.equal(backend.downloads,0);
 assert.equal(backend.autoDownload,false);
 assert.equal(backend.autoInstallOnAppQuit,false);
 assert.equal(backend.allowDowngrade,false);
 assert.equal(backend.allowPrerelease,false);
 assert.deepEqual(backend.installs,[]);
 await control.download();
 assert.equal(backend.downloads,1);
 assert.equal(control.getState().state,'ready');
 await control.install();
 assert.deepEqual(backend.installs,[]);
 proceed = true;
 await control.install();
 assert.deepEqual(backend.installs,[[false,true]]);
});

test('invalid, offline or unconfigured update channels never enable a download',async()=>{
 const backend = new Fake(), messages = [];
 const control = createUpdateController({backend,platform:'win32',notify:(...x)=>messages.push(x)});
 backend.info = {...good,tag:'different'};
 await control.check();
 assert.equal(control.getState().state,'failed');
 await control.download();
 assert.equal(backend.downloads,0);
 backend.error = true;
 await control.check();
 assert.equal(messages.length,2);
 assert.equal(control.getState().installEnabled,false);
 const disabled = createUpdateController({backend:null,platform:'darwin',notify:(...x)=>messages.push(x)});
 await disabled.check();
 assert.equal(disabled.getState().state,'disabled');
 assert.equal(messages.at(-1)[0],'Updates are off');
});

test('Windows signature verification fails closed and uses an isolated literal path',async()=>{
 const f = "C:\\users\\O'Reilly\\test.exe";
 const valid = async(shell,args,options) => {
  assert.match(shell,/WindowsPowerShell\\v1\.0\\powershell\.exe$/);
  assert.equal(options.env.SANCTUARY_UPDATE_FILE,f);
  assert.equal(args.join(':').includes(f),false);
  return {stdout:JSON.stringify({Valid:true,Publisher:publisher})};
 };
 assert.equal(await verifyWindowsInstaller(publisher,f,valid),null);
 assert.match(await verifyWindowsInstaller(publisher,f,async()=>({stdout:'{"Valid":true,"Publisher":"Other"}'})),/not signed/);
 assert.match(await verifyWindowsInstaller(publisher,f,async()=>{throw Error('exec failed');}),/could not verify/);
 assert.match(await verifyWindowsInstaller(publisher,'relative.exe',valid),/invalid/);
});

test('macOS verification pins the actual shipped bundle ID and original Developer ID team',async()=>{
 assert.equal(APP_ID,'org.sundaymotion.desktop');
 assert.equal(await verifyMacHost('/Applications/Sanctuary Motion.app/Contents/MacOS/Sanctuary Motion',async(bin,argv)=>{
  assert.equal(bin,'/usr/bin/codesign');
  assert.match(argv[3],new RegExp(TEAM_ID));
  assert.match(argv[3],/org\.sundaymotion\.desktop/);
  assert.equal(argv.at(-1),'/Applications/Sanctuary Motion.app');
 }),true);
 assert.equal(await verifyMacHost('/tmp/app',async()=>{throw Error('unsigned');}),false);
});
