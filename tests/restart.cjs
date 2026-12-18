// Use a temporary disk profile and a stable file URL, never an existing browser profile.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const dir = fs.mkdtempSync(path.join(os.tmpdir(),'margin-restart-'));
const app = path.join(dir,'app.html');
const url = pathToFileURL(app).href;
const profile = path.join(dir,'profile');
async function session(run) {
  const ctx = await chromium.launchPersistentContext(profile,{
    executablePath:process.env.MARGIN_CHROMIUM || undefined, offline:true, headless:true
  });
  try {
    const page = await ctx.newPage();
    page.setDefaultTimeout(5000);
    await page.goto(url);
    await run(page);
  } finally { await ctx.close(); }
}

(async()=>{
  try {
    assert.ok(process.argv[2],'Pass the 1.1 app.html as the first argument.');
    fs.copyFileSync(process.argv[2],app);
    let original;
    await session(async p=>{
      await p.click('#sample');
      await p.fill('#action','Old draft');
      await p.click('[data-page=notebook]');
      await p.fill('#notes','Old note');
      await p.click('[data-page=save]');
      await p.click('#checkpoint');
      original = await p.evaluate(()=>JSON.parse(localStorage.getItem('margin-journal-v1')));
    });
    fs.copyFileSync('app.html',app);
    let updated;
    await session(async p=>{
      assert.equal(await p.inputValue('#action'),'Old draft');
      assert.equal(await p.inputValue('#notes'),'Old note');
      assert.equal(await p.inputValue('#campaign'),original.active);
      await p.click('[data-page=save]');
      await p.fill('#backup',JSON.stringify(original));
      await p.click('#import');
      assert.equal(await p.locator('#campaign option').count(),4);
      assert.notEqual(await p.inputValue('#campaign'),original.active);
      await p.click('[data-page=scene]');
      await p.fill('#reply','Survives restart');
      await p.click('#add-turn');
      updated = await p.evaluate(()=>JSON.parse(localStorage.getItem('margin-journal-v1')));
    });
    await session(async p=>{
      assert.match(await p.innerText('#tape'),/Survives restart/);
      assert.equal(await p.inputValue('#campaign'),updated.active);
      await p.selectOption('#campaign',original.active);
      assert.equal(await p.inputValue('#action'),'Old draft');
      assert.equal(await p.locator('#tape article').count(),0);
      assert.equal(await p.locator('[data-fork]').getAttribute('data-fork'),original.campaigns[1].points[0].id);
      await p.selectOption('#campaign',updated.active);
      await p.click('[data-page=canon]');
      await p.click('#delete');
      await p.click('#confirm');
    });
    await session(async p=>{
      assert.equal(await p.locator('#campaign option').count(),3);
      await p.selectOption('#campaign',original.active);
      assert.equal(await p.inputValue('#notes'),'Old note');
    });
    // Check a new export against the real old reader in an independent context.
    fs.copyFileSync(process.argv[2],app);
    const old = await require('./browser.cjs')();
    try {
      const page = await old.newPage({offline:true});
      await page.goto(url);
      await page.evaluate(data=>window.MarginImport(data),JSON.stringify(updated));
      const result = await page.evaluate(()=>JSON.parse(localStorage.getItem('margin-journal-v1')));
      assert.equal(result.campaigns.length,5);
      assert.equal(result.campaigns.at(-1).turns[0].reply,'Survives restart');
    } finally { await old.close(); }
    console.log('PASS: four offline disk-profile launches, 1.1 upgrade, paste import, deletion persistence and 1.1 reader');
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
})().catch(e=>{console.error(e); process.exitCode=1;});
