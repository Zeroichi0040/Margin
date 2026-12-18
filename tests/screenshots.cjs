// Recreate presentation captures using only synthetic journal entries.
const launch = require('./browser.cjs');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const dest = process.argv[2] || 'dist';
fs.mkdirSync(dest, {recursive:true});
(async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({offline:true});
    await page.goto(pathToFileURL(path.resolve('app.html')).href);
    await page.click('#new');
    await page.fill('#title', 'The Last Ferry');
    await page.click('[data-page=scene]');
    for (const [move,reply] of [
      ['I count the lanterns along the far bank.',
        'Six lights sway. A seventh moves upstream without a boat.'],
      ['I ask the ferryman, “How many crossed?”',
        '“Six,” he says.\n\nA wet handprint darkens the last empty seat. The far bell rings once.']
    ]) {
      await page.fill('#action', move);
      await page.fill('#reply', reply);
      await page.click('#add-turn');
    }
    await page.fill('#action','I check the back of my ticket for the return time.');
    await page.reload();
    for (const [device,width,height] of [['Desktop',1440,900],['Tablet',820,1050],['Mobile',390,844]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(() => {
        window.scrollTo(0,0);
        const tape = document.querySelector('#tape');
        tape.scrollTop = tape.scrollHeight;
      });
      await page.screenshot({path:path.join(dest,'Margin-1.2-'+device+'.png'), fullPage:device==='Mobile'});
    }
  } finally { await browser.close(); }
})().catch(err=>{ console.error(err); process.exitCode=1; });
