// The page. All the thinking is in quiz.js.
const $app = document.getElementById('app'), $live = document.getElementById('live');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const N = YESHIVAS.length;
let answers = [], busy = false;
const MASH = `<svg viewBox="0 0 62 66" aria-hidden="true"><path d="M14 14 17 3h28l3 11z" fill="#14171a"/><rect x="2" y="13" width="58" height="6" rx="3" fill="#14171a"/><path d="M15 19h32v14c0 6-7 10-16 10s-16-4-16-10z" fill="#f2c9a4"/><path d="M13 28c2 6 6 7 9 6 3-2 15-2 18 0 3 1 7 0 9-6 3 16-4 34-18 38C17 62 10 44 13 28z" fill="#dfe5e8" stroke="#14171a" stroke-width="2"/><g fill="none" stroke="#14171a" stroke-width="2.2"><circle cx="23.5" cy="26" r="5"/><circle cx="38.5" cy="26" r="5"/><path d="M28.500 26h5M27 39q4 3 8 0" stroke-linecap="round"/></g><circle cx="24.5" cy="26.5" r="1.6"/><circle cx="37.5" cy="26.5" r="1.6"/></svg>`;
const look = y => 'https://www.google.com/search?q=' + encodeURIComponent(y.name.replace(/[()]/g, ' ') + ' yeshiva ' + y.town);
const show = (html, focus) => { $app.innerHTML = html; scrollTo(0, 0); if (focus) $app.querySelector(focus)?.focus({ preventScroll: true }); };
const on = (sel, f, ev = 'click') => $app.querySelectorAll(sel).forEach(e => e.addEventListener(ev, () => f(e)));
const go = h => { if (location.hash === h) route(); else location.hash = h; };

function start(friend) {
  const some = ['Kiruv', 'Brisk', 'Hesder', 'Chassidish', 'Modern Orthodox', 'Breslov', 'Sephardic', 'Chabad', 'Mussar', 'Rationalist', 'Egalitarian', 'Out of town'];
  show(`<section class="poster tape start"><span class="he" lang="he" dir="rtl">דרושה: ישיבה</span>
    <h1>Find My Yeshiva</h1>
    <p>${friend ? `Your friend belongs in <b>${esc(friend.name)}</b>. Where do you belong?` : 'You belong in a yeshiva. We just have to find out which one.'} ${N} real yeshivas in Israel and America, one nosy Mashgiach, and questions that change with every answer.</p>
    <div class="row"><button class="btn" id="go">Start the quiz</button><button class="btn alt" id="all">See all ${N} yeshivas</button></div></section>
    <div class="strips" aria-hidden="true">${some.map(s => `<span>${s}</span>`).join('')}</div>
    <p class="foot">Made with love, for laughs. The matches are a friendly guess, not advice: ask your rebbi, and call the yeshiva.</p>`);
  on('#go', () => { answers = []; go('#quiz'); }); on('#all', () => go('#all'));
}

// never goes back up, even when an answer brings some yeshivas back
const left = () => answers.reduce((m, _, i) => Math.min(m, state(answers.slice(0, i + 1)).left), N);
function put(id, p) { answers.push({ id, p }); ask(); }
function back() { if (answers.length) { answers.pop(); ask(); } else go('#'); }

function ask() {
  busy = false;
  const q = next(answers);
  if (q.kind === 'end') return result(q.c);
  const say = remark(answers), pct = Math.round(100 * answers.length / (answers.length + togo(answers)));
  const head = `<div class="top"><button id="back">← Back</button><div class="bar" role="progressbar" aria-label="Quiz progress" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(3, pct)}%"></i></div>
    <div class="count"><b>${left()}</b>still in the running</div></div>
    <div class="mash">${MASH}<p>${esc(say || (answers.length ? 'Mm-hm. Next.' : 'I am the Mashgiach. I will be watching. Relax.'))}</p></div>`;
  let body = '';
  if (q.kind === 'tiles') body = `<div class="opts">${q.o.map(o => `<button class="opt" data-j="${o.j}"${q.max > 1 ? ' aria-pressed="false"' : ''}><span class="em" aria-hidden="true">${o.e}</span><span>${esc(o.t)}</span></button>`).join('')}</div>${q.max > 1 ? '<button class="btn next" id="ok" disabled>Next</button>' : ''}`;
  if (q.kind === 'sliders') body = q.o.map((s, j) => `<div class="sl"><label for="s${j}">${s.t}</label><input type="range" id="s${j}" min="0" max="10" value="5"><div class="ends"><span>${esc(s.a)}</span><span>${esc(s.b)}</span></div></div>`).join('') + '<button class="btn next" id="ok">That\'s me</button>';
  if (q.kind === 'swipe') body = '<div id="deck"></div><div class="two"><button class="btn alt" id="no">✕ Pass</button><button class="btn" id="yes">✓ Learn with me</button></div>';
  if (q.kind === 'duel') body = `<div class="duel"><button data-p="a">${esc(q.a.t)}</button><button data-p="b">${esc(q.b.t)}</button></div>`;
  if (q.kind === 'blind') body = `<div class="opts blind">${q.list.map((y, k) => `<button class="opt" data-i="${y.i}"><span class="em" aria-hidden="true">${['🚪', '🪟', '📦', '🎁'][k]}</span><span>${esc(y.sign)}</span></button>`).join('')}</div><button class="none" id="none">None of these people</button>`;
  show(`${head}<section class="poster q"><h2 tabindex="-1">${esc(q.q)}</h2>${q.hint ? `<p class="hint">${esc(q.hint)}</p>` : ''}${body}</section>`, 'h2');
  on('#back', back);
  const once = f => e => { if (busy) return; busy = true; f(e); };
  if (q.kind === 'tiles' && q.max === 1) on('.opt', once(e => { e.setAttribute('aria-pressed', 'true'); setTimeout(() => put(q.id, [+e.dataset.j]), 140); }));
  if (q.kind === 'tiles' && q.max > 1) {
    const picked = () => [...$app.querySelectorAll('.opt[aria-pressed=true]')].map(x => +x.dataset.j);
    on('.opt', e => { const was = e.getAttribute('aria-pressed') === 'true'; if (!was && picked().length >= q.max) return; e.setAttribute('aria-pressed', String(!was)); $app.querySelector('#ok').disabled = !picked().length; });
    on('#ok', () => put(q.id, picked()));
  }
  if (q.kind === 'sliders') on('#ok', () => put(q.id, q.o.map((_, j) => +$app.querySelector('#s' + j).value)));
  if (q.kind === 'duel') on('.duel button', once(e => put(q.id, e.dataset.p)));
  if (q.kind === 'blind') { const shown = q.list.map(y => y.i); on('.opt', once(e => put(q.id, { shown, pick: +e.dataset.i }))); on('#none', once(() => put(q.id, { shown, pick: null }))); }
  if (q.kind === 'swipe') {
    const p = {}; let k = 0; const deck = $app.querySelector('#deck');
    const deal = () => { const c = q.cards[k]; deck.innerHTML = `<div class="card"><h3>${esc(c[1])}</h3><p>${esc(c[2])}</p></div><p class="hint">${k + 1} of ${q.cards.length}</p>`; $live.textContent = c[1] + '. ' + c[2]; };
    const pick = yes => { if (busy) return; busy = true; p[q.cards[k][0]] = yes; deck.firstChild.classList.add(yes ? 'yes' : 'no');
      setTimeout(() => { if (!deck.isConnected) return; busy = false; if (++k < q.cards.length) deal(); else put(q.id, p); }, 200); };
    on('#yes', () => pick(true)); on('#no', () => pick(false)); deal();
  }
}

const SCALES = [['R', 'Everybody\'s welcome to disagree', 'Very yeshivish'], ['Z', 'Israel? Politics? No', 'Flag cape'], ['C', 'What movie?', 'Has a degree'], ['B', 'Tell me what to do', 'Tzvei dinim'], ['M', 'Cool head', 'Sings, cries, sings'], ['S', 'Curfew is a feeling', 'Loud bell']];
const WORDS = { lit: 'classic Litvish learning', chas: 'a real chassidus', chabad: 'Chabad', breslov: 'Breslov joy', seph: 'Sephardic pride', hesder: 'Torah and army together', dl: 'Rav Kook and the land', mo: 'Modern Orthodoxy', kiruv: 'a place built for newcomers', beginner: 'patience with beginners', rational: 'proof, please', rambam: 'the Rambam', mussar: 'working on your middos', halacha: 'practical halacha', lomdus: 'deep Gemara', brisk: 'two dinim in everything', thought: 'big ideas', sing: 'singing', warm: 'warm rebbeim', chill: 'room to breathe', strict: 'a serious schedule', big: 'a big, loud room', small: 'a place where they know your name', gap: 'a year in Israel', post: 'staying for the long run', college: 'a degree too', torahumadda: 'Torah Umadda', lib: 'an open tent', egal: 'egalitarian davening', nature: 'fresh air', beach: 'the sea', kotel: 'the Kotel', arts: 'art and music', kabbalah: 'secrets of the universe', volunteer: 'helping people', sports: 'basketball', army: 'the army', tanach: 'Tanach', yid: 'Yiddish', heimish: 'heimish vibes', elite: 'a hard bechina', chasneo: 'chassidus in sandals', antiz: 'zero compromise', quiet: 'quiet depth', loud: 'VOLUME', leadership: 'leading others', teach: 'teaching Torah', semicha: 'becoming a rabbi', pastoral: 'caring for people', he: 'learning in Hebrew', dikduk: 'perfect grammar', academic: 'manuscripts', secular: 'texts without a mechitza, or a God', engineering: 'engineering', egalish: 'everyone at one table' };

const row = (y, pct) => `<details class="y"><summary>${pct ? `<em>${pct}%</em>` : ''}<b>${esc(y.name)}</b><span>${esc(y.town)}</span></summary><div><p>${esc(y.what)}</p><p><b>You belong here if:</b> ${esc(y.sign)}</p><a href="${esc(look(y))}" target="_blank" rel="noopener">Look it up</a></div></details>`;

function result(c) {
  const [w, ...rest] = c.rank, y = w.y, pct = percent(w);
  let last = pct; const near = rest.slice(0, 5).map(r => [r.y, last = Math.min(last - 1, percent(r))]);
  const why = y.tags.filter(t => WORDS[t] && c.T[t] > 0).sort((a, b) => c.T[b] - c.T[a]).slice(0, 4).map(t => WORDS[t]);
  const far = c.rank[c.rank.length - 1].y;
  show(`<div class="mash">${MASH}<p>${pct > 93 ? 'I knew it from the first question. I always know.' : 'It is a match. I am a little emotional. It is allergies.'}</p></div>
  <section class="poster tape res"><span class="he" lang="he" dir="rtl">מזל טוב!</span>
    <div class="stamp" aria-label="${pct} percent match"><b>${pct}%</b>MATCH</div>
    <p>Your yeshiva is</p><h2 tabindex="-1">${esc(y.name)}</h2><p class="town">${esc(y.town)}</p>
    <p class="what">${esc(y.what)}</p>
    <p class="sign"><b>You belong here because:</b> ${esc(y.sign)}</p>
    ${why.length ? `<h3 class="sub">You kept choosing</h3><ul class="why">${why.map(t => `<li>${esc(t[0].toUpperCase() + t.slice(1))}</li>`).join('')}</ul>` : ''}
    <h3 class="sub">You and them</h3><p class="key"><span><i></i>You</span><span><i></i>Them</span></p>
    ${SCALES.filter(s => c.u[s[0]] !== undefined).map(([k, a, b]) => `<div class="scale"><span>${esc(a)}</span><div class="track"><i class="you" style="left:${c.u[k] * 10}%"></i><i class="them" style="left:${y.v[k] * 10}%"></i></div><span>${esc(b)}</span></div>`).join('')}
    <h3 class="sub">Also saving you a seat</h3><div class="list">${near.map(([z, p]) => row(z, p)).join('')}</div>
    ${c.rank.length > 8 ? `<p class="bye">You would last about four minutes in <b>${esc(far.name)}</b>. It's not them. It's you.</p>` : ''}
    <div class="row"><button class="btn" id="share">Send this to a friend</button><a class="btn alt" style="color:var(--ink);text-decoration:none" href="${esc(look(y))}" target="_blank" rel="noopener">Look it up</a><button class="btn alt" id="again">Take it again</button><button class="btn alt" id="all">See all ${N}</button></div></section>
  <p class="foot">This is a joke quiz with real yeshivas in it. The match is a guess. Before you pack, talk to your rebbi and to the yeshiva.</p>`, 'h2');
  on('#again', () => { answers = []; ask(); }); on('#all', () => go('#all'));
  on('#share', async b => {
    const url = location.href.split('#')[0] + '#from=' + y.i, text = `I belong in ${y.name} (${pct}% match). Where do you belong?`;
    try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Find My Yeshiva', text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); b.textContent = 'Copied! Now paste it'; $live.textContent = 'Copied'; } }
    catch (e) { if (e.name !== 'AbortError') prompt('Copy this:', text + ' ' + url); }
  });
}

const KINDS = [['', 'Every style'], ['lit', 'Litvish / yeshivish'], ['chas', 'Chassidish'], ['chabad', 'Chabad'], ['breslov', 'Breslov'], ['seph', 'Sephardic'], ['mo', 'Modern Orthodox'], ['hesder', 'Hesder'], ['dl', 'Religious Zionist'], ['chasneo', 'Neo-chassidish'], ['kiruv', 'New to learning'], ['rational', 'Rationalist'], ['lib', 'Open / liberal'], ['gap', 'Gap year']];
function all() {
  show(`<div class="top"><button id="home">← Back</button></div><section class="poster"><h2 tabindex="-1" style="font-size:clamp(2rem,7vw,3.2rem)">All ${N} yeshivas</h2>
    <div class="find"><input id="f" type="search" placeholder="Search a name or a town" aria-label="Search a name or a town">
    <label>Where<select id="l"><option value="">Everywhere</option><option value="il">Israel</option><option value="us">America</option></select></label>
    <label>Style<select id="k">${KINDS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>
    <label>For<select id="w"><option value="">Everyone</option><option value="m">Men</option><option value="w">Women</option><option value="c">Both together</option></select></label></div>
    <p class="hint" id="n" role="status"></p><div class="list" id="list"></div></section>`, 'h2');
  const v = id => $app.querySelector('#' + id).value, flat = s => s.toLowerCase().replace(/['’‘.-]/g, '');
  const draw = () => { const f = flat(v('f').trim()), hit = YESHIVAS.filter(y => (!f || flat(y.name + ' ' + y.town + ' ' + y.what).includes(f)) && (!v('l') || y.land === v('l')) && (!v('k') || y.tags.includes(v('k'))) && (!v('w') || y.who === v('w'))).sort((a, b) => a.name.localeCompare(b.name));
    $app.querySelector('#n').textContent = hit.length ? `${hit.length} yeshiva${hit.length === 1 ? '' : 's'}` : 'Nothing here. Try a shorter word.'; $app.querySelector('#list').innerHTML = hit.map(y => row(y)).join(''); };
  on('#f', draw, 'input'); on('select', draw, 'change'); on('#home', () => answers.length ? go('#quiz') : go('#')); draw();
}

function route() {
  const h = location.hash;
  if (h === '#quiz') ask(); else if (h === '#all') all(); else start(YESHIVAS[(h.match(/^#from=(\d+)$/) || [])[1]]);
}
addEventListener('hashchange', route);
addEventListener('keydown', e => { if (location.hash !== '#quiz' || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.key >= '1' && e.key <= '9') $app.querySelectorAll('.opt, .duel button')[e.key - 1]?.click(); });
route();
