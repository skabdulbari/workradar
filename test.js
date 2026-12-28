// Run: node test.js
const fs = require('fs'), assert = require('assert');
eval(fs.readFileSync(__dirname + '/data.js', 'utf8') + fs.readFileSync(__dirname + '/logic.js', 'utf8').replace(/if \(typeof module.*\n/, '') + `
const v = buildView({}, '');
assert(v.attention[0].id && v.top.length === 5);
assert(!v.open.some(i => i.id === 'MOB-29'), 'done items are excluded');
assert.deepStrictEqual(v.blocked.map(i => i.id).sort(), ['AUTH-88', 'DATA-57', 'PAY-150']);
assert(attention(ITEMS.find(i => i.id === 'DATA-57')).some(f => f.why.includes('Jira says')), 'conflicting signal found');
assert(EVENTS.every(e => ITEMS.some(i => i.id === e.item)), 'every event links to an item');
assert(buildView({'PAY-142': true}, '').open.every(i => i.id !== 'PAY-142'));
assert(buildView({}, 'Ben').open.every(i => i.owner === 'Ben'));
console.log('All tests passed');
console.log(v.attention.map(i => i.id + ':' + i.total).join(' '), '| top', v.top.map(i => i.id + ':' + i.total).join(' '));
`);
