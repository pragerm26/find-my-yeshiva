// Run: node tools/check.js   (a few seconds)
// 1. Can every yeshiva win?  For each one, a make-believe student who answers like that yeshiva takes the quiz.
// 2. Do the questions really change with the answers?  3. Does any random path get stuck?
const { YESHIVAS: Y } = require('../data.js');
const Q = require('../quiz.js');
const { state, next, percent, remark } = Q;

const TAGS = new Set(Y.flatMap(y => y.tags)), bad = new Set();
const seeTags = g => Object.keys(g).forEach(k => { if (!k.startsWith('r:') && !TAGS.has(k)) bad.add(k); });
Q.FLOW.forEach(q => q.o && q.kind !== 'sliders' && q.o.forEach(o => seeTags(o.g)));
Q.CARDS.forEach(k => seeTags(k[3])); Q.DUELS.forEach(d => { seeTags(d.a.g); seeTags(d.b.g); });
if (bad.size) console.log('Tags no yeshiva has:', [...bad].join(' '));

// The rule: no question or answer may ask about yeshiva itself
const words = [...Q.FLOW.flatMap(q => [q.hint, typeof q.q === 'function' ? q.q({ land: 'us' }) + q.q({ land: 'il' }) : q.q, ...(q.o || []).map(o => o.t)]), ...Q.CARDS.map(k => k[2]), ...Q.DUELS.flatMap(d => [d.a.t, d.b.t])].filter(w => /yeshiv|shiur|bechina|dorm|\bseder\b|beis medrash/i.test(w || ''));
if (words.length) console.log('Asks about yeshiva directly:\n  ' + words.join('\n  '));

// how much a yeshiva "agrees" with an option
const fit = (y, op) => { let s = 1.2 * Q.tagPts(y, op.g); let n = 0, w = 0; for (const k in op.v) { w += (op.v[k] - y.v[k]) ** 2; n++; } return s - (n ? 1.6 * Math.sqrt(w / n) : 0); };
function answer(q, pickOp, y) {
  if (q.id === 'who') return [y ? 'mwc'.indexOf(y.who) : Math.random() * 3 | 0];
  if (q.id === 'land') return [y ? (y.land === 'il' ? 0 : 1) : Math.random() * 3 | 0];
  if (q.kind === 'tiles') return [pickOp(q.o).j];
  if (q.kind === 'sliders') return q.o.map(s => y ? Math.round(y.v[s.ax]) : Math.random() * 11 | 0);
  if (q.kind === 'swipe') return Object.fromEntries(q.cards.map(k => [k[0], y ? Q.tagPts(y, k[3]) > 0 : Math.random() < .5]));
  if (q.kind === 'duel') return pickOp([q.a, q.b]) === q.a ? 'a' : 'b';
  const shown = q.list.map(x => x.i);
  return { shown, pick: y ? (shown.includes(y.i) ? y.i : pickOp ? null : null) : shown[Math.random() * shown.length | 0] };
}
function run(pickOp, y) {
  const a = []; for (let i = 0; i < 60; i++) { const q = next(a); if (q.kind === 'end') return { a, c: q.c };
    if (q.kind === 'tiles' && q.o.length < 2) throw Error('too few options: ' + q.id);
    a.push({ id: q.id, p: answer(q, pickOp, y) }); remark(a); }
  throw Error('never ended');
}
const miss = [], paths = new Set(), lens = [], pc = [];
for (const y of Y) {
  const r = run(ops => ops.slice().sort((p, q) => fit(y, q) - fit(y, p))[0], y);
  const at = r.c.rank.findIndex(x => x.y.i === y.i);
  if (at) miss.push([at + 1, y.name, '→ ' + r.c.rank[0].y.name]); else pc.push(percent(r.c.rank[0]));
  paths.add(r.a.map(x => x.id).join()); lens.push(r.a.length);
}
console.log(`${Y.length} yeshivas, ${Y.length - miss.length} come first for their own student, ${miss.filter(m => m[0] <= 5).length} more in the top 5`);
miss.sort((a, b) => b[0] - a[0]).forEach(m => console.log('  #' + m.join('  ')));
console.log(`${paths.size} different sets of questions, ${Math.min(...lens)} to ${Math.max(...lens)} questions; match ${Math.min(...pc)}–${Math.max(...pc)}%`);
const wins = {}, rp = new Set(), RN = 1500;
for (let i = 0; i < RN; i++) { const r = run(ops => ops[Math.random() * ops.length | 0]); const w = r.c.rank[0].y.name; wins[w] = (wins[w] || 0) + 1; rp.add(r.a.map(x => x.id).join()); }
const ws = Object.entries(wins).sort((a, b) => b[1] - a[1]);
console.log(`${RN} random students: no path got stuck, ${rp.size} different sets of questions, ${ws.length} different winners; most common ${ws.slice(0, 6).map(x => x.join(' ')).join(', ')}`);
process.exitCode = bad.size || words.length || miss.some(m => m[0] > 5) ? 1 : 0;
