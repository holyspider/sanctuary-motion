'use strict';
// End-to-end check of the real Electron window, custom scheme, and native export.
const { app } = require('electron');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dest = process.env.SM_TEST_EXPORT_DIR;
assert.ok(dest && path.isAbsolute(dest), 'SM_TEST_EXPORT_DIR must be an absolute directory');
fs.mkdirSync(dest,{recursive:true});
// This harness may run in a container that denies Unix domain sockets.
// The shipping app still acquires its real single-instance lock.
if (process.env.SM_TEST_NO_UNIX_LOCK === '1') app.requestSingleInstanceLock = () => true;
const expectedCount = Number(process.env.SM_EXPECT_LOOKS);
assert.ok(expectedCount >= 172, 'Set SM_EXPECT_LOOKS to the catalog size');
let finished = false;
function finish(error) {
  if (finished) return;
  finished=true;
  clearTimeout(timer);
  if(error) console.error(error);
  app.exit(error ? 1 : 0);
}
const timer = setTimeout(()=>finish(new Error('Native render/export timed out')),120_000);
app.once('browser-window-created',(_event, win) => {
  const contents=win.webContents;
  const pageErrors=[];
  contents.on('render-process-gone',(_e, details)=>finish(new Error(JSON.stringify(details))));
  contents.on('console-message',(_e, details)=>{if(details?.level==='error' && !details.message.includes('Content Security Policy'))pageErrors.push(details.message);});
  contents.once('did-finish-load',async()=>{
    try {
      const state=await contents.executeJavaScript(`(()=>{
        const q=s=>document.querySelector(s);
        return {cards:document.querySelectorAll('#looks .card').length, current:q('#current').textContent,
          secure:isSecureContext, isolated:typeof require==='undefined'&&typeof process==='undefined',
          app:location.protocol==='sunday-motion:', encoder:typeof VideoEncoder==='function'};
      })()`);
      assert.equal(state.cards,expectedCount,JSON.stringify(state));
      assert.ok(state.secure && state.isolated && state.app && state.encoder,JSON.stringify(state));
      assert.equal(pageErrors.length,0,JSON.stringify(pageErrors));
      console.log('Native renderer:',JSON.stringify(state));
      contents.session.on('will-download',(_e,item,owner)=>{
        try {
          assert.match(item.getFilename(),/^(?:sunday|sanctuary)-motion-[\w-]+\.(?:mp4|webm)$/i);
          const savePath=path.join(dest,'desktop-loop'+path.extname(item.getFilename()));
          item.setSavePath(savePath);
          item.once('done',(_e, state)=>{
            if(state!=='completed') return finish(new Error('Native download '+state+' ('+item.getFilename()+', '+item.getReceivedBytes()+' bytes)'));
            console.log('Native video:',path.basename(savePath),fs.statSync(savePath).size);
            finish();
          });
        } catch(error) { finish(error); }
      });
      const started=await contents.executeJavaScript(`(()=>{
        const q=s=>document.querySelector(s);
        const desired=${JSON.stringify(process.env.SM_TEST_LOOK||'')};
        const chosen=[...document.querySelectorAll('#looks .card')].find(el=>desired && (el.textContent.trim().includes(desired) || el.title.includes(desired)));
        if(desired&&!chosen)throw new Error('New look not found: '+desired);
        if(chosen) chosen.click();
        const send=(selector,value)=>{const t=q(selector); t.value=value;t.dispatchEvent(new Event('input',{bubbles:true}));};
        send('#size',${JSON.stringify(process.env.SM_TEST_SIZE||'1280,720')});
        send('#fps','24');
        send('#seconds','3');
        const now=q('#current').textContent;
        if(desired&&!now.includes(desired))throw new Error('Wrong look: '+now);
        q('#jumpExport').click();
        q('#video').click();
        return {look:now,format:q('#formatTag').textContent};
      })()`,true);
      console.log('Started export:',JSON.stringify(started));
    } catch(error) {
      finish(error);
    }
  });
});
require('../main.cjs');
