// Run: node tools/check.js         everything (about 20 seconds)
// or the three parts side by side: node tools/check.js win / random / people
// 1. Can every yeshiva win?  For each one, a make-believe student who answers like that yeshiva takes the quiz.
// 2. Do the questions really change with the answers?  3. Does any random path get stuck?
const { YESHIVAS: Y } = require('../data.js');
const Q = require('../quiz.js');
const { state, next, percent, remark } = Q;

const part = process.argv[2], does = p => !part || part === p;
const noRoast = Y.filter(y => !y.diss).map(y => y.name); if (noRoast.length) { console.log('No roast for:', noRoast.join(', ')); process.exitCode = 1; }
const TAGS = new Set(Y.flatMap(y => y.tags)), bad = new Set();
const seeTags = g => Object.keys(g).forEach(k => { if (!k.startsWith('r:') && !TAGS.has(k)) bad.add(k); });
Object.values(Q.SLIDES).forEach(s => { seeTags(s.lo); seeTags(s.hi); });
Q.FLOW.forEach(q => q.o && q.o.forEach(o => seeTags(o.g)));
Q.CARDS.forEach(k => seeTags(k[3])); Q.DUELS.forEach(d => { seeTags(d.a.g); seeTags(d.b.g); });
if (bad.size) console.log('Tags no yeshiva has:', [...bad].join(' '));

// The rule: no question or answer may ask about yeshiva itself
const words = [...Object.values(Q.SLIDES).flatMap(s => [s.t, ...s.lv.map(l => l[1])]), ...Q.FLOW.flatMap(q => [q.hint, typeof q.q === 'function' ? q.q({ land: 'us' }) + q.q({ land: 'il' }) : q.q, ...(q.o || []).map(o => o.t)]), ...Q.CARDS.map(k => k[2]), ...Q.DUELS.flatMap(d => [d.a.t, d.b.t])].filter(w => /yeshiv|shiur|bechina|dorm|\bseder\b|beis medrash/i.test(w || ''));
if (words.length) console.log('Asks about yeshiva directly:\n  ' + words.join('\n  '));

// wobble 0 = answers exactly like the yeshiva; 1 = a real person, who is only mostly like it
let wobble = 0; const dist = (a, b) => Math.sqrt(['R', 'Z', 'C', 'I', 'B', 'M', 'S', 'X'].reduce((s, k) => s + (a.v[k] - b.v[k]) ** 2, 0) / 8); const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const fit = Q.fit;
function answer(q, pickOp, y) {
  if (q.id === 'land') return [y ? (y.land === 'il' ? 0 : 1) : Math.random() * 3 | 0];
  if (q.kind === 'tiles') return [pickOp(q.o).j];
  if (q.kind === 'sliders') return Object.fromEntries(q.o.map(s => [s.ax, y ? Math.max(0, Math.min(10, Math.round(2 * (y.v[s.ax] + 2.5 * wobble * gauss())) / 2)) : Math.round(Math.random() * 20) / 2]));
  if (q.kind === 'swipe') return Object.fromEntries(q.cards.map(k => [k[0], y ? Q.tagPts(y, k[3]) + 2 * wobble * gauss() > 0 : Math.random() < .5]));
  if (q.kind === 'duel') return pickOp([q.a, q.b]) === q.a ? 'a' : 'b';
  const shown = q.list.map(x => x.i);
  if (y && wobble) { const d = x => dist(x, y) + 1.2 * gauss() - (x.tags.filter(t => y.tags.includes(t)).length) * .4, b = q.list.map(x => [x, d(x)]).sort((a, b) => a[1] - b[1])[0]; return { shown, pick: b[1] < 1.6 ? b[0].i : null }; }
  return { shown, pick: y ? (shown.includes(y.i) ? y.i : pickOp ? null : null) : shown[Math.random() * shown.length | 0] };
}
function run(pickOp, y) {
  const a = []; for (let i = 0; i < 60; i++) { const q = next(a); if (q.kind === 'end') return { a, c: q.c };
    if (q.kind === 'tiles' && q.o.length < 2) throw Error('too few options: ' + q.id);
    a.push({ id: q.id, p: answer(q, pickOp, y) }); remark(a); }
  throw Error('never ended');
}
const miss = [], paths = new Set(), lens = [], pc = [];
if (does('win')) { for (const y of Y) {
  const r = run(ops => ops.slice().sort((p, q) => fit(y, q) - fit(y, p))[0], y);
  const at = r.c.rank.findIndex(x => x.y.i === y.i);
  if (at) miss.push([at + 1, y.name, '→ ' + r.c.rank[0].y.name]); else pc.push(percent(r.c.rank[0]));
  paths.add(r.a.map(x => x.id).join()); lens.push(r.a.length);
}
console.log(`${Y.length} yeshivas, ${Y.length - miss.length} come first for their own student, ${miss.filter(m => m[0] <= 5).length} more in the top 5`);
miss.sort((a, b) => b[0] - a[0]).forEach(m => console.log('  #' + m.join('  ')));
console.log(`${paths.size} different sets of questions, ${Math.min(...lens)} to ${Math.max(...lens)} questions; match ${Math.min(...pc)}–${Math.max(...pc)}%`);
}
if (does('random')) {
const wins = {}, rp = new Set(), RN = 1500;
for (let i = 0; i < RN; i++) { const r = run(ops => ops[Math.random() * ops.length | 0]); const w = r.c.rank[0].y.name; wins[w] = (wins[w] || 0) + 1; rp.add(r.a.map(x => x.id).join()); }
const ws = Object.entries(wins).sort((a, b) => b[1] - a[1]);
console.log(`${RN} random students: no path got stuck, ${rp.size} different sets of questions, ${ws.length} different winners; most common ${ws.slice(0, 6).map(x => x.join(' ')).join(', ')}`);
}
// Real people: 4 wobbly students per yeshiva. How often do they land on it, or near it?
let coed = 0; const never = [];
if (does('people')) { wobble = 1; let first = 0, five = 0, near = 0, tot = 0;
const real = y => run(ops => ops.map(p => [p, fit(y, p) + 2 * gauss()]).sort((a, b) => b[1] - a[1])[0][0], y).c;
for (const y of Y) { let won = 0; for (let i = 0; i < 4; i++) {
  const c = real(y), at = c.rank.findIndex(x => x.y.i === y.i), w = c.rank[0].y;
  tot++; won += at === 0; first += at === 0; five += at >= 0 && at < 5; coed += w.who === 'c' && y.v.R > 5;
  near += dist(w, y);
  }
  // every yeshiva has to be a real possibility, not only for a perfect student
  for (let i = 0; i < 30 && !won; i++) won += real(y).rank[0].y === y; if (!won) never.push(y.name);
}
console.log(never.length ? 'Never comes up for a real person: ' + never.join(', ') : 'Every yeshiva comes up for real people');
console.log(`Real people: right yeshiva ${Math.round(100 * first / tot)}%, in the top 5 ${Math.round(100 * five / tot)}%, winner is ${(near / tot).toFixed(2)} points off on a scale; sent to a coed one by mistake: ${coed}`); }
if (coed || never.length) process.exitCode = 1;
process.exitCode ||= bad.size || words.length || miss.length ? 1 : 0;
