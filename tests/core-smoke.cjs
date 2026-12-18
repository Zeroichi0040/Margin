// Execute selected actual inline functions in a DOM-free sandbox, not a browser.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'app.html'), 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
new vm.Script(js); // Parse the complete application before isolating core functions.
const start = js.indexOf('function status(');
const buildStart = js.indexOf('function build(fresh,');
const buildEnd = js.indexOf('function manual(', buildStart);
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
active.points=[{id:id(),title:'point',at:0,scene:snapshot}]; const imported=normalize(active); assert.notEqual(imported.id,active.id); assert.equal(imported.notes,active.notes);
assert.throws(()=>normalize({...active,points:[{at:999}]}),/Invalid checkpoint/);
assert.equal(validRoll({sides:20,raw:21,mod:0}),null);
const journal={version:1,active:active.id,campaigns:[active]};
const before=JSON.stringify(journal);
assert.equal(decode(before,false).campaigns[0].points[0].id,active.points[0].id);
const copies=decode(before,true);
assert.notEqual(copies.active,active.id);
assert.equal(copies.active,copies.campaigns[0].id);
assert.notEqual(copies.campaigns[0].points[0].id,active.points[0].id);
assert.equal(build(true,copies.campaigns[0]),build(true));
active.mechanics.stats[0].value='5';
assert.equal(snapshot.mechanics.stats[0].value,'3');
for (const change of [
  {turns:[null]}, {turns:[{action:'a',reply:3}]}, {notes:{}},
  {mechanics:{...active.mechanics,rolls:[{sides:6,raw:9,mod:0}]}},
  {points:[{at:0,title:'Bad',scene:{}}]},
  {turns:[{action:'a',reply:'b',rolls:[],used:{sides:6,raw:4,mod:0}}]}
]) assert.throws(()=>normalize({...active,...change}), /Invalid/);
const legacy=JSON.parse(before);
delete legacy.campaigns[0].mechanics;
delete legacy.campaigns[0].points[0].scene.mechanics;
legacy.campaigns[0].turns=[{action:'Wait',reply:'Rain'}];
const restored=decode(JSON.stringify(legacy),false).campaigns[0];
assert.equal(restored.mechanics.diceOn,false);
assert.equal(restored.points[0].scene.mechanics.statsOn,false);
assert.equal(restored.notes,active.notes);
assert.equal(restored.turns[0].reply,'Rain');
assert.throws(()=>decode(JSON.stringify({...journal,version:2}),true));
assert.throws(()=>decode(JSON.stringify({...journal,campaigns:[active,active]}),true));
`, {assert});
console.log('PASS: actual core functions — optional mechanics, prompt privacy, snapshots, import validation');
