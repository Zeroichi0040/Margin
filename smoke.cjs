const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const modules=process.env.BROWSER_DEPS||path.resolve('../crown-qa-tools/node_modules');
const {chromium}=require(modules+'/playwright-core');
(async()=>{
 const pack=(await import(pathToFileURL(modules+'/@sparticuz/chromium/build/index.js').href)).default;
 const browser=await chromium.launch({executablePath:await pack.executablePath(),args:pack.args,headless:true});
 try{
  const ctx=await browser.newContext({offline:true,viewport:{width:360,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const p=await ctx.newPage();
  const errors=[],requests=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await p.addInitScript(()=>{
    window.calls=[];
    window.MarginAndroid={copy:t=>calls.push(['copy',t]),emailDot:t=>calls.push(['email',t]),openChat:()=>calls.push(['open']),exportData:t=>calls.push(['export',t]),importData:()=>calls.push(['import'])};
  });
  await p.goto(pathToFileURL(path.resolve(process.argv[2]||'dist/Margin.html')).href);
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
