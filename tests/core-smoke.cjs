// Execute selected actual inline functions in a DOM-free sandbox, not a browser.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const start = js.indexOf('function status(');
const buildStart = js.indexOf('function build(fresh)');
const buildEnd = js.indexOf('async function copy(', buildStart);
assert.ok(start > 0 && buildStart > start && buildEnd > buildStart);
vm.runInNewContext(js.slice(0, start) + js.slice(buildStart, buildEnd) + `
active=make('Synthetic'); active.mechanics=mechanics();
active.notes='PRIVATE SENTINEL'; active.known='Iron cannot be mended'; active.suspect='Maybe animals'; active.action='Wait';
assert.equal(active.mechanics.statsOn,false); assert.equal(active.mechanics.diceOn,false);
assert.match(build(true),/Iron cannot be mended/); assert.match(build(true),/Player hypotheses, not facts/); assert.doesNotMatch(build(true),/PRIVATE SENTINEL/);
assert.doesNotMatch(build(false),/Iron cannot be mended|PRIVATE SENTINEL/);
const free=build(true); active.mechanics.stats=[{name:'HP',value:'3'}]; active.mechanics.rolls=[{sides:20,raw:17,mod:2}];
assert.equal(build(true),free); active.mechanics.statsOn=true; active.mechanics.diceOn=true;
assert.match(build(true),/HP/); assert.doesNotMatch(build(true),/Player-attached local roll/);
active.mechanics.attach=true; assert.match(build(true),/d20: 17 \\+ 2 = 19/);
const snapshot=snap(active); assert.equal(snapshot.mechanics.attach,false); assert.equal(snapshot.mechanics.rolls.length,0); assert.ok(!('notes' in snapshot));
active.points=[{title:'point',at:0,scene:snapshot}]; const imported=normalize(active); assert.notEqual(imported.id,active.id); assert.equal(imported.notes,active.notes);
assert.throws(()=>normalize({...active,points:[{at:999}]}),/Invalid checkpoint/);
assert.equal(validRoll({sides:20,raw:21,mod:0}),null);
`, {assert});
console.log('PASS: actual core functions — optional mechanics, prompt privacy, snapshots, import validation');
