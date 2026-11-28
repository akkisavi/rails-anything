// node bench.js <rounds> : runs every input through ms, prints outputs once, then times <rounds> passes
const ms = require('./ms.js');
const fs = require('fs');
const inputs = fs.readFileSync(__dirname + '/inputs.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l).args);
const call = (a) => { try { const r = ms(...a); return r === undefined ? 'undefined' : JSON.stringify(r); } catch (e) { return 'raise:' + e.message; } };
fs.writeFileSync(__dirname + '/out-node.txt', inputs.map(call).join('\n') + '\n');
const rounds = +process.argv[2] || 200;
for (let i = 0; i < 20; i++) inputs.forEach(call); // warm-up
const t = process.hrtime.bigint();
for (let i = 0; i < rounds; i++) inputs.forEach(call);
const ns = Number(process.hrtime.bigint() - t);
console.log(JSON.stringify({ lang: 'node', calls: rounds * inputs.length, ms: ns / 1e6 }));
