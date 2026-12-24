// node test/save.test.js   Save codes come from strangers, so they get rebuilt from known keys only.
const assert = require('assert'), g = require('./load');
const plain = x => JSON.parse(JSON.stringify(x));

const s = g.newSave();
Object.assign(s, { lvl: 5, xp: 33, trips: 4, seen: { open: 1 }, count: { cat: 1 }, hits: { 'cat|7': 1 }, done: ['d1'], q: { d1: 1 }, legends: { kaiser: { w: 52, month: 7 } } });
s.lures.push('crank');
s.best = { cat: { w: 12.3, len: 31.2, lure: 'crawler', spot: 'dock1', month: 7 } };
s.log = [{ sp: 'cat', w: 12.3, len: 31.2, lure: 'crawler', color: 0, spot: 'dock1', month: 7, t: 20.1, depth: 18, temp: 74, wx: 'clear', rel: true, leg: 'kaiser' }];
assert.deepStrictEqual(plain(g.cleanSave(plain(s))), plain(s), 'a real save should come through unchanged');

const X = '<img src=x onerror=alert(1)>', bad = {};
for (const k in g.newSave()) bad[k] = X;
Object.assign(bad, { v: 1, sk: { cast: X }, rods: [X], lures: [X, '__proto__'], best: { cat: { w: X, len: X, lure: X } }, count: { cat: 3 }, legends: { kaiser: { w: X } }, seen: { [X]: 1 }, hits: { [X]: 1 }, done: [X], log: [{ sp: 'cat', w: X, depth: X, temp: X, wx: X, spot: X, lure: X }, { sp: X }] });
assert(!JSON.stringify(g.cleanSave(bad)).includes('<'), 'no pasted text should survive');
for (const junk of [null, 5, {}, { v: 2 }, []]) assert.strictEqual(g.cleanSave(junk), null);
for (const id in g.SPOTS) for (const k of ['n', 's', 'x', 'y', 'prof', 'pop', 'note', 'view', 'plat']) assert(g.SPOTS[id][k] !== undefined, `${id} is missing ${k}`);
for (const q of g.QUESTS) assert(g.TALK[q.id], `${q.id} has no dialogue in people.js`);
console.log('ok');
