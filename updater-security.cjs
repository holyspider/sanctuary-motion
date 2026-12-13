'use strict';
const path = require('node:path');
const {execFile} = require('node:child_process');
const {promisify} = require('node:util');
const exec = promisify(execFile);
const TEAM_ID = '897GMELW8R';
const APP_ID = 'org.sundaymotion.desktop';
const RELEASE_CDN = new Set(['release-assets.githubusercontent.com','objects.githubusercontent.com','github-releases.githubusercontent.com','github-production-release-asset-2e65be.s3.amazonaws.com']);
const safeVersions = /^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/;
const sha512 = /^[A-Za-z0-9+/]{86}==$/;
const assetName = /^[A-Za-z0-9][A-Za-z0-9._ -]{0,159}$/;
function parseRepository(repo) {
 const match = typeof repo === 'string' && /^([A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?)\/([A-Za-z0-9][A-Za-z0-9_.-]{0,99})$/.exec(repo);
 return match && !match[2].endsWith('.') ? {owner:match[1],repo:match[2]} : null;
}
function publisherValid(name) {
 return typeof name === 'string' && name.length <= 512 && /^CN=[^,\r\n]+,.+/i.test(name) && !/[\u0000-\u001f\u007f]/.test(name);
}
function approvedRequest(href, config) {
 if (!config) return false;
 let url;
 try { url = new URL(href); } catch { return false; }
 if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash) return false;
 const route = `/${config.owner.toLowerCase()}/${config.repo.toLowerCase()}/releases`;
 if (url.hostname === 'github.com') {
  const p = url.pathname.toLowerCase();
  return p === route + '.atom' || p === route + '/latest' || p.startsWith(route + '/download/');
 }
 return RELEASE_CDN.has(url.hostname);
}
function trustedFeed(packageConfig, config, platform) {
 if (!packageConfig || !config || config.provider !== 'github' ||
     config.owner !== packageConfig.owner || config.repo !== packageConfig.repo ||
     !parseRepository(`${config.owner}/${config.repo}`) ||
     config.private || config.token || config.host || config.protocol || config.channel) return false;
 if (platform === 'win32') {
  const names = Array.isArray(config.publisherName) ? config.publisherName : [config.publisherName];
  return names.length === 1 && publisherValid(packageConfig.publisherName) && names[0] === packageConfig.publisherName;
 }
 return platform === 'darwin' && packageConfig.team === TEAM_ID;
}
function validateUpdate(info, platform) {
 if (!info || !safeVersions.test(info.version) ||
     ![info.version, 'v' + info.version].includes(info.tag) ||
     info.packages != null || !Array.isArray(info.files) || info.files.length < 1 || info.files.length > 2) return false;
 const suffixes = platform === 'win32' ? ['.exe'] : ['.zip', '.dmg'];
 if (!info.files.every(file => {
   if (!file || typeof file.url !== 'string' || !assetName.test(file.url) || file.url.includes('..') ||
       !sha512.test(file.sha512) || !Number.isSafeInteger(file.size) || file.size <= 0 || file.size > 1_000_000_000) return false;
   return suffixes.some(x => file.url.toLowerCase().endsWith(x));
 })) return false;
 return info.files.filter(file => file.url.toLowerCase().endsWith(suffixes[0])).length === 1;
}
async function verifyWindowsInstaller(expected, file, run = exec) {
 // Use a fixed PowerShell program and a path supplied as an environment value, not interpolated into code.
 if (!publisherValid(expected) || typeof file !== 'string' || !path.win32.isAbsolute(file)) return 'The release signer or package path is invalid.';
 const systemRoot = process.env.SystemRoot || 'C:\\Windows';
 const program = "$ErrorActionPreference='Stop'; $s=Get-AuthenticodeSignature -LiteralPath $env:SANCTUARY_UPDATE_FILE; if($null -eq $s.SignerCertificate){exit 23}; [Console]::OutputEncoding=[System.Text.Encoding]::UTF8; ConvertTo-Json -Compress @{ Valid=($s.Status -eq 'Valid'); Publisher=$s.SignerCertificate.Subject }";
 try {
  const result = await run(path.win32.join(systemRoot, 'System32','WindowsPowerShell','v1.0','powershell.exe'), ['-NoLogo','-NoProfile','-NonInteractive','-Command',program], {
   timeout: 25000, maxBuffer: 16384, windowsHide: true, env: {...process.env, SANCTUARY_UPDATE_FILE:file}
  });
  const cert = JSON.parse(result.stdout);
  return cert.Valid === true && cert.Publisher === expected ? null : 'The update is not signed by the release publisher.';
 } catch { return 'Windows could not verify the release signature.'; }
}
async function verifyMacHost(executable, run = exec) {
 const app = path.posix.resolve(executable, '../../..');
 try {
  const requirement = `anchor apple generic and certificate leaf[subject.OU] = "${TEAM_ID}" and identifier "${APP_ID}" and certificate leaf[field.1.2.840.113635.100.6.1.13] exists`;
  await run('/usr/bin/codesign', ['--verify','--strict','-R',requirement,app], {timeout:20000,maxBuffer:16384});
  return true;
 } catch { return false; }
}
module.exports = {APP_ID, TEAM_ID, approvedRequest, parseRepository, publisherValid, trustedFeed, validateUpdate, verifyWindowsInstaller, verifyMacHost};
