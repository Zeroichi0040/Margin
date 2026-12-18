const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const launch = require('./browser.cjs');
const url = pathToFileURL(path.resolve('app.html')).href;
const key = 'margin-journal-v1';
const errors = [], requests = [];
const saved = page => page.evaluate(k => localStorage.getItem(k), key);
const journal = async page => JSON.parse(await saved(page));
const nav = (page, view) => page.click('[data-page=' + view + ']');
const active = db => db.campaigns.find(c => c.id === db.active);
const readClipboard = p => p.evaluate(() => navigator.clipboard.readText());
const done = text => console.log('PASS:', text);
async function open(browser, options = {}, init) {
  const context = await browser.newContext({offline:true, viewport:{width:1366,height:768}, ...options});
  const p = await context.newPage();
  p.setDefaultTimeout(5000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('request', req => { if (/^https?:/.test(req.url())) requests.push(req.url()); });
  if (init) await p.addInitScript(init);
  await p.goto(url);
  return p;
}
async function download(p, button) {
  const [item] = await Promise.all([p.waitForEvent('download'), p.click(button)]);
  return fs.readFileSync(await item.path(), 'utf8');
}
async function selected(p, selector) {
  return p.locator(selector).evaluate(el =>
    document.activeElement === el && el.selectionStart === 0 && el.selectionEnd === el.value.length && el.value.length > 0);
}

(async () => {
  const browser = await launch();
  try {
    console.log('Chromium', browser.version());
    const p = await open(browser, {permissions:['clipboard-read','clipboard-write']});
    await p.focus('#new');
    await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'title');
    await p.fill('#title','A & B <shore>');
    await p.fill('#known','Iron sinks');
    await p.fill('#suspect','Maybe salt floats');
    await nav(p,'notebook');
    await p.fill('#notes','PRIVATE SENTINEL');
    await nav(p,'scene');
    await p.fill('#action','OOC: what can I observe?');
    const before = await saved(p);
    await p.click('#copy-packet');
    await p.waitForFunction(()=>document.querySelector('#status').innerText.includes('packet copied'));
    const fresh = await readClipboard(p);
    assert.match(fresh,/Confirmed canon:\nIron sinks/);
    assert.match(fresh,/Player hypotheses, not facts:\nMaybe salt floats/);
    assert.doesNotMatch(fresh,/PRIVATE SENTINEL/);
    assert.equal(await saved(p),before);
    await p.click('#copy-turn');
    await p.waitForFunction(()=>document.querySelector('#status').innerText.includes('Turn copied'));
    assert.doesNotMatch(await readClipboard(p),/Iron sinks|PRIVATE SENTINEL|Maybe salt/);
    await p.click('#transfer summary');
    await p.selectOption('#preview-mode','fresh');
    assert.equal(await p.inputValue('#packet'), fresh);
    await p.fill('#action','Look for the moon 🌒');
    assert.match(await p.inputValue('#packet'),/moon 🌒/);
    await p.fill('#reply','<img src=x onerror=alert(1)> No moon.');
    await p.reload();
    assert.match(await p.inputValue('#reply'), /No moon/);
    assert.match(await p.inputValue('#action'),/moon 🌒/);
    await p.click('#add-turn');
    assert.equal(await p.locator('#tape img').count(),0);
    await p.reload();
    assert.match(await p.innerText('#tape'),/No moon/);
    done('keyboard creation, drafts, real clipboard, prompt privacy, OOC preview, safe transcript and reload');

    await nav(p,'mechanics');
    await p.check('#stats-enabled');
    await p.fill('#stat-name','Energy');
    await p.fill('#stat-value','9');
    await p.click('#stat-add');
    await p.check('#dice-enabled');
    await p.fill('#dice-mod','100');
    await p.click('#dice-roll');
    assert.equal(active(await journal(p)).mechanics.rolls.length,0);
    await p.fill('#dice-mod','-3');
    await p.click('#dice-roll');
    await p.check('#dice-use');
    await p.click('#dice-roll');
    assert.equal(await p.isChecked('#dice-use'),false);
    await p.check('#dice-use');
    await nav(p,'save');
    await p.fill('#checkpoint-name','Before rain');
    await p.click('#checkpoint');
    await nav(p,'scene');
    await p.fill('#action','Wait');
    await p.fill('#reply','Rain arrives.');
    await p.click('#add-turn');
    const turn = active(await journal(p)).turns.at(-1);
    assert.deepEqual(turn.used,turn.rolls.at(-1));
    assert.equal(active(await journal(p)).mechanics.attach,false);
    await nav(p,'canon');
    await p.fill('#known','Changed future');
    await nav(p,'save');
    const original = active(await journal(p));
    await p.click('[data-fork]');
    const fork = active(await journal(p));
    assert.equal(fork.known,'Iron sinks');
    assert.equal(fork.notes,'');
    assert.equal(fork.turns.length,1);
    assert.equal(fork.mechanics.rolls.length,0);
    assert.equal(fork.mechanics.stats[0].value,'9');
    await nav(p,'mechanics');
    await p.locator('#stat-list input').last().fill('0');
    await p.selectOption('#campaign',original.id);
    assert.deepEqual(active(await journal(p)),original);
    await p.selectOption('#campaign',fork.id);
    await nav(p,'canon');
    await p.click('#delete');
    await p.keyboard.press('Escape');
    assert.equal((await journal(p)).campaigns.length,3);
    await p.click('#delete');
    await p.click('#confirm');
    assert.equal((await journal(p)).campaigns.length,2);
    await p.selectOption('#campaign',original.id);
    assert.deepEqual(active(await journal(p)),original);
    done('roll validation, explicit attachment reset, status snapshots, fork isolation, switching and confirmed deletion');

    await p.click('#email-dot');
    await p.fill('#dot-address','bad@example.invalid?bcc=other');
    await p.click('#dot-save');
    assert.equal(await p.evaluate(()=>localStorage.getItem(DOT_KEY)),null);
    await p.fill('#dot-address','journal+qa@example.invalid');
    await p.click('#dot-save');
    await p.reload();
    const draft = new URL(await p.evaluate(()=>draftURL(dot,build(true))));
    assert.equal(draft.protocol,'mailto:');
    assert.equal(decodeURIComponent(draft.pathname),'journal+qa@example.invalid');
    assert.equal(draft.searchParams.get('body'),await p.evaluate(()=>build(true)));
    assert.doesNotMatch(draft.href,/PRIVATE/);
    await p.fill('#action','x'.repeat(8500));
    await p.click('#email-dot');
    assert.match(await p.innerText('#status'),/too long/);
    assert.ok(await selected(p,'#packet'));
    await p.fill('#action','Wait');
    await nav(p,'save');
    const backup = await download(p,'#export');
    assert.deepEqual(JSON.parse(backup),await journal(p));
    assert.match(backup,/PRIVATE SENTINEL/);
    assert.doesNotMatch(backup,/example.invalid/);
    await p.fill('#dot-address','');
    await p.click('#dot-save');
    assert.equal(await p.evaluate(()=>localStorage.getItem(DOT_KEY)),null);
    await p.fill('#backup','do not replace');
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(Error())}}));
    await p.click('#copy-backup');
    assert.ok(await selected(p,'#backup-output'));
    assert.equal(await p.inputValue('#backup'), 'do not replace');
    await nav(p,'scene');
    await p.click('#copy-turn');
    assert.ok(await selected(p,'#packet'));
    assert.doesNotMatch(await p.inputValue('#packet'),/PRIVATE|Changed future/);
    done('Dot preference validation, encoded draft, oversized fallback, real JSON download, denied clipboard and selection');

    const mobile = await open(browser,{isMobile:true,hasTouch:true,viewport:{width:360,height:760}},()=>{
      window.MarginAndroid = {exportData:text=>window.exported=text, importData:()=>{}};
    });
    await mobile.evaluate(text=>window.MarginImport(text),backup);
    await mobile.reload();
    const fromPC = active(await journal(mobile));
    assert.equal(fromPC.notes,'PRIVATE SENTINEL');
    assert.notEqual(fromPC.id,original.id);
    assert.deepEqual(fromPC.turns,original.turns);
    assert.deepEqual(fromPC.mechanics,original.mechanics);
    assert.equal(await mobile.inputValue('#dot-address'),'');
    await nav(mobile,'save');
    await mobile.tap('#export');
    const portable = await mobile.evaluate(()=>window.exported);
    const other = await open(browser);
    await nav(other,'save');
    await other.setInputFiles('#file',{name:'transfer.json',mimeType:'application/json',buffer:Buffer.from(portable)});
    await other.waitForFunction(()=>document.querySelector('#status').innerText.includes('imported'));
    await other.reload();
    assert.equal((await journal(other)).campaigns.length,4);
    assert.deepEqual(active(await journal(other)).turns,original.turns);
    done('desktop download → simulated WebView callback → native export mock → separate browser file input');

    await nav(other,'save');
    const unchanged = await saved(other);
    const invalid = JSON.parse(backup);
    invalid.campaigns.push({...original,id:'malformed',turns:[null]});
    for (const text of ['{', '{}', '{"version":2}', JSON.stringify(invalid)]) {
      await other.fill('#backup',text);
      await other.click('#import');
      assert.match(await other.innerText('#status'),/Import failed/);
      assert.equal(await saved(other),unchanged);
      assert.equal(await other.locator('#campaign option').count(),4);
    }
    await other.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')};});
    await other.fill('#backup',backup);
    await other.click('#import');
    assert.match(await other.innerText('#status'),/cancelled/);
    assert.equal(await other.inputValue('#backup'),backup);
    assert.equal(await other.locator('#campaign option').count(),4);
    await nav(other,'canon');
    await other.click('#delete');
    await other.click('#confirm');
    assert.equal(await other.locator('#campaign option').count(),4);
    await other.fill('#title','Exportable edit');
    assert.equal(await saved(other),unchanged);
    assert.ok(await other.isVisible('#warning'));
    await nav(other,'save');
    assert.match(await download(other,'#export'),/Exportable edit/);
    const damaged = await open(browser,{},()=>localStorage.setItem('margin-journal-v1','{broken'));
    await damaged.fill('#action','Should never overwrite');
    assert.equal(await saved(damaged),'{broken');
    assert.equal(await download(damaged,'#recover'),'{broken');
    const blocked = await open(browser,{},()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
    await blocked.fill('#action','Keep in memory');
    assert.ok(await blocked.isVisible('#warning'));
    await nav(blocked,'save');
    assert.match(await download(blocked,'#export'),/Keep in memory/);
    const stale = await p.context().newPage();
    await stale.goto(url);
    await nav(p,'scene');
    await p.fill('#action','Most recent edit');
    await stale.fill('#action','Stale edit');
    assert.match(await stale.innerText('#warning'),/Another window/);
    assert.equal(active(await journal(p)).action,'Most recent edit');
    done('atomic rejection, quota failures, protected corrupt saves, denied storage, recovery and competing tabs');

    for (const width of [320,360,390,600,768,820,960,1024,1366,1440]) {
      await mobile.setViewportSize({width,height:820});
      for (const name of ['scene','canon','notebook','mechanics','save']) {
        await nav(mobile,name);
        assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' '+name);
        assert.ok(await mobile.evaluate(()=>Array.from(document.querySelectorAll('nav button')).every(
          b=>b.getBoundingClientRect().height>=44 && b.scrollWidth<=b.clientWidth+1)),width+' nav');
      }
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(requests,[]);
    done('50 viewport/view combinations, navigation targets, zero page errors or HTTP requests');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e); process.exitCode=1;});
