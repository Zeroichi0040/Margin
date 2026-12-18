const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const launch=require('./tests/browser.cjs');
(async()=>{
 const browser=await launch();
 try{
  const ctx=await browser.newContext({offline:true,viewport:{width:360,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const p=await ctx.newPage();
  const errors=[],requests=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await p.addInitScript(()=>{
    window.calls=[];
    window.MarginAndroid={copy:t=>calls.push(['copy',t]),draftDot:(address,t)=>calls.push(['email',t,address]),openChat:()=>calls.push(['open']),exportData:t=>calls.push(['export',t]),importData:()=>calls.push(['import'])};
  });
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||'app.html')).href);
  await p.locator('#email-dot').tap();
  assert.equal(await p.evaluate(()=>calls.length),0);
  await p.fill('#dot-address','guide+test@example.invalid');
  await p.tap('#dot-save');
  await p.reload();
  await p.locator('#sample').tap();
  await p.locator('[data-page=notebook]').tap();
  await p.locator('#notes').fill('ONLY MY EYES');
  await p.locator('[data-page=canon]').tap();
  await p.locator('#suspect').fill('Possibly affects animals');
  await p.locator('[data-page=scene]').tap();
  await p.locator('#action').fill('Mend the guard');
  await p.locator('#copy-packet').tap();
  await p.locator('#email-dot').tap();
  await p.locator('#open-chat').tap();
  let calls=await p.evaluate(()=>window.calls);
  assert.deepEqual(calls.map(x=>x[0]),['copy','email','open']);
  assert.equal(calls[1][2],'guide+test@example.invalid');
  for(const [,text] of calls.slice(0,2)){
    assert.match(text,/Possibly affects animals/);
    assert.match(text,/Mend the guard/);
    assert.doesNotMatch(text,/ONLY MY EYES/);
  }
  await p.locator('#reply').fill('The guard winces. <script>alert(1)</script>');
  await p.locator('#add-turn').tap();
  assert.match(await p.locator('#tape').innerText(),/The guard winces/);
  assert.equal(await p.locator('#tape script').count(),0);
  await p.locator('[data-page=save]').tap();
  await p.locator('#checkpoint').tap();
  await p.locator('#export').tap();
  calls=await p.evaluate(()=>window.calls);
  const backup=calls.find(x=>x[0]==='export')[1];
  assert.doesNotMatch(backup,/example.invalid/);
  assert.match(backup,/ONLY MY EYES/);
  await p.locator('[data-fork]').tap();
  await p.locator('[data-page=notebook]').tap();
  assert.equal(await p.locator('#notes').inputValue(),'');
  await p.locator('[data-page=save]').tap();
  await p.locator('#native-import').tap();
  assert.equal(await p.evaluate(()=>window.calls.at(-1)[0]),'import');
  await p.evaluate(data=>window.MarginImport(data),backup);
  await p.locator('#campaign').selectOption({label:'The roadside healer'}).catch(()=>{});
  await p.reload();
  assert.ok((await p.locator('#campaign option').count())>=5);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  assert.deepEqual(requests,[]);
  console.log('PASS: mobile 360px touch, notebook privacy, explicit bridge handoffs, safe rendering, checkpoints/backup/import, reload, no HTTP/errors.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
