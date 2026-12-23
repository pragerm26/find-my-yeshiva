// The page. All the thinking is in quiz.js.
const $app = document.getElementById('app'), $live = document.getElementById('live');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const N = YESHIVAS.length;
let answers = [], busy = false;
// The Mashgiach. mood: '' calm, 'joy', 'what' (surprised), 'hmm' (one eyebrow up)
const MASH = (mood = '') => {
  const m = { '': ['M40 66q10 7 20 0', 0, 0], joy: ['M36 64q14 18 28 0z', -2, -2], what: ['M50 70m-6 0a6 7 0 1 0 12 0a6 7 0 1 0-12 0', -6, -6], hmm: ['M42 69q8-4 17 0', -7, 1] }[mood];
  return `<svg class="mg ${mood}" viewBox="0 0 100 118" aria-hidden="true"><g stroke="#2a2147" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M10 118q2-30 40-30t40 30z" fill="#3c3470"/><path d="M42 90l8 12 8-12z" fill="#fff"/>
  <circle cx="16" cy="56" r="7" fill="#ffd3b0"/><circle cx="84" cy="56" r="7" fill="#ffd3b0"/><rect x="18" y="26" width="64" height="58" rx="30" fill="#ffd3b0"/>
  <path d="M18 58q4 6 14 4 8-8 18-2 10-6 18 2 10 2 14-4 4 42-32 46Q14 100 18 58z" fill="#fff"/><path d="${m[0]}" fill="${mood === 'joy' || mood === 'what' ? '#e8506e' : 'none'}"/>
  <path d="M27 24 31 4q19-6 38 0l4 20z" fill="#2a2147"/><path d="M8 24q42-9 84 0 3 8-5 9-37-8-74 0-8-1-5-9z" fill="#2a2147"/><path d="M29 17h42" stroke="#ff8fab" stroke-width="5"/>
  <path d="M29 ${38 + m[1]}q6-4 12 0M59 ${38 + m[2]}q6-4 12 0" fill="none"/></g>
  <g class="eyes"><circle cx="37" cy="48" r="4.6" fill="#2a2147"/><circle cx="63" cy="48" r="4.6" fill="#2a2147"/><circle cx="38.6" cy="46.4" r="1.6" fill="#fff"/><circle cx="64.6" cy="46.4" r="1.6" fill="#fff"/></g>
  <g fill="none" stroke="#2a2147" stroke-width="2.4"><circle cx="37" cy="48" r="9.5"/><circle cx="63" cy="48" r="9.5"/><path d="M46.500 48h7"/></g><circle cx="25" cy="58" r="4.5" fill="#ff9fb2" opacity=".8"/><circle cx="75" cy="58" r="4.5" fill="#ff9fb2" opacity=".8"/></svg>`;
};
const moodOf = s => /[A-Z]{4,}|\?\?|WHAT/.test(s) ? 'what' : /\?/.test(s) ? 'hmm' : /!/.test(s) || /beautiful|moved|love|good/i.test(s) ? 'joy' : '';
// The smiling yeshiva on the front page, with someone in every window
const BOY = (x, y, hat, c, n) => `<g class="boy" style="--d:${n * .35}s"><g stroke="#2a2147" stroke-width="3" stroke-linejoin="round"><path d="M${x - 15} ${y + 34}q0-16 15-16t15 16z" fill="${c}"/><circle cx="${x}" cy="${y + 6}" r="13" fill="#ffd3b0"/>${hat ? `<path d="M${x - 10} ${y - 3}v-12h20v12zM${x - 17} ${y - 3}h34" fill="#2a2147"/>` : `<path d="M${x - 10} ${y - 1}q10-14 20 0z" fill="#ff7a59"/>`}</g><circle cx="${x - 4}" cy="${y + 6}" r="2" fill="#2a2147"/><circle cx="${x + 5}" cy="${y + 6}" r="2" fill="#2a2147"/><path d="M${x - 3} ${y + 11}q3.500 4 7 0" stroke="#2a2147" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
const WIN = (x, y, hat, c, n) => `<rect x="${x - 27}" y="${y - 24}" width="54" height="58" rx="14" fill="#fff3b8"/><clipPath id="w${n}"><rect x="${x - 27}" y="${y - 24}" width="54" height="58" rx="14"/></clipPath><g clip-path="url(#w${n})">${BOY(x, y, hat, c, n)}</g><rect x="${x - 27}" y="${y - 24}" width="54" height="58" rx="14" fill="none" stroke="#2a2147" stroke-width="4"/>`;
const HOUSE = () => `<svg class="house" viewBox="0 0 520 300" role="img" aria-label="A smiling yeshiva building with a student waving in every window"><g class="cloud" fill="#fff"><path d="M30 70q0-20 20-20 6-20 28-16 20-6 26 14 20 0 20 22z"/><path d="M410 52q0-16 16-16 6-16 24-12 16-4 20 12 16 0 16 16z"/></g>
  <ellipse cx="260" cy="286" rx="240" ry="16" fill="#7ccf8f"/><g stroke="#2a2147" stroke-width="5" stroke-linejoin="round"><path d="M176 74q84-92 168 0z" fill="#ff8fab"/><rect x="96" y="72" width="328" height="212" rx="26" fill="#ffd98a"/><path d="M218 284v-52q0-34 42-34t42 34v52z" fill="#7a5bd6"/></g>
  <path d="M260 30l7 12h14l-7 12 7 12h-14l-7 12-7-12h-14l7-12-7-12h14z" fill="#fff" stroke="#2a2147" stroke-width="3" stroke-linejoin="round" transform="translate(0 -8) scale(1 1)"/>
  ${WIN(144, 124, 1, '#fff', 1)}${WIN(376, 124, 0, '#8fd0ff', 2)}${WIN(150, 220, 0, '#b5e8c8', 3)}${WIN(370, 220, 1, '#fff', 4)}
  <g class="eyes"><circle cx="228" cy="126" r="9" fill="#2a2147"/><circle cx="292" cy="126" r="9" fill="#2a2147"/><circle cx="231" cy="123" r="3" fill="#fff"/><circle cx="295" cy="123" r="3" fill="#fff"/></g><path d="M238 148q22 24 44 0z" fill="#e8506e" stroke="#2a2147" stroke-width="4" stroke-linejoin="round"/><circle cx="208" cy="146" r="9" fill="#ff9fb2"/><circle cx="312" cy="146" r="9" fill="#ff9fb2"/>
  <circle cx="286" cy="246" r="5" fill="#ffe38a"/><g class="boy" style="--d:.2s">${BOY(60, 246, 1, '#fff', 0)}</g><g class="boy" style="--d:.7s">${BOY(462, 246, 0, '#ff8fab', 1)}</g></svg>`;
const look = y => 'https://www.google.com/search?q=' + encodeURIComponent(y.name.replace(/[()]/g, ' ') + (/^Online/.test(y.town) ? '' : ' yeshiva ' + y.town));
const show = (html, focus) => { $app.innerHTML = html; scrollTo(0, 0); if (focus) $app.querySelector(focus)?.focus({ preventScroll: true }); };
const on = (sel, f, ev = 'click') => $app.querySelectorAll(sel).forEach(e => e.addEventListener(ev, () => f(e)));
const paint = c => { const s = document.documentElement.style; s.setProperty('--wall', c || '#a9dcf5'); s.setProperty('--on', c === '#35397a' ? '#fff' : '#2a2147'); };
const go = h => { if (location.hash === h) route(); else location.hash = h; };

function start(friend) {
  const some = ['Kiruv', 'Brisk', 'Hesder', 'Chassidish', 'Modern Orthodox', 'Breslov', 'Sephardic', 'Chabad', 'Mussar', 'Rationalist', 'Egalitarian', 'Out of town'];
  show(`${HOUSE()}<section class="poster start">
    <h1>Find My Yeshiva</h1>
    <p>${friend ? `Your friend belongs in <b>${esc(friend.name)}</b>. Where do you belong?` : 'There is a yeshiva out there with your name on a coat hook.'} We have ${N} real ones, some very silly questions, and a Mashgiach who already likes you.</p>
    <div class="row"><button class="btn" id="go">Let's find it!</button><button class="btn alt" id="all">See all ${N} yeshivas</button></div></section>
    <div class="strips" aria-hidden="true">${some.map(s => `<span>${s}</span>`).join('')}</div>
    <p class="foot">The questions change with your answers. It is all for fun: before you pack, ask your rebbi and call the yeshiva.</p>`);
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
    <div class="mash">${MASH(answers.length ? moodOf(say) : 'joy')}<p>${esc(say || (answers.length ? 'Mm-hm. I like where this is going.' : 'Shalom aleichem! I am the Mashgiach. There are no wrong answers. There are some funny ones.'))}</p></div>`;
  const S = SCENES[q.id], tries = !!(S && S.go), many = q.max > 1;
  const B = (o, inner, cls = '', style = '') => `<button class="pk ${cls}" data-j="${o.j}" aria-pressed="false" style="${style}">${inner}</button>`;
  let body = '';
  if (S) body = `<div class="scene s-${q.id}">${S.html(q, B)}</div>${tries ? `<button class="btn next" id="ok" disabled>${S.go}</button>` : ''}`;
  if (q.kind === 'sliders') body = q.o.map((s, j) => `<div class="sl"><div class="lv" aria-hidden="true">👇</div><div><label for="s${j}">${esc(s.t)}</label><p aria-live="polite">Slide me!</p><input type="range" id="s${j}" min="0" max="10" step="0.5" value="5"></div></div>`).join('') + '<button class="btn next" id="ok" disabled>That\'s me</button>';
  if (q.kind === 'swipe') body = '<div id="deck"></div><div class="two"><button class="btn alt" id="no">✕ Pass</button><button class="btn" id="yes">✓ Learn with me</button></div>';
  const dn = answers.filter(a => a.id.startsWith('duel:')).length % 4, skin = DUEL_SKINS[dn];
  if (q.kind === 'duel') body = `<div class="duel ${skin}">${skin === 'scale' ? '<i class="beam" aria-hidden="true"></i>' : ''}<button data-p="a"><span>${esc(q.a.t)}</span></button>${skin === 'rope' ? '<i class="pull" aria-hidden="true"><s></s></i>' : ''}<button data-p="b"><span>${esc(q.b.t)}</span></button></div>`;
  if (q.kind === 'blind') body = `<div class="envs">${q.list.map((y, k) => `<div class="env"><button class="seal" data-k="${k}" aria-expanded="false"><i aria-hidden="true">💌</i><span>Open letter ${k + 1}</span></button></div>`).join('')}</div><button class="none" id="none">None of these people</button>`;
  const wall = S ? S.wall : q.kind === 'duel' ? WALLS.duel[dn] : q.kind === 'blind' ? WALLS.blind : WALLS[q.id];
  show(`${head}<section class="poster q"><h2 tabindex="-1">${esc(q.q)}</h2>${q.hint ? `<p class="hint">${esc(q.hint)}</p>` : ''}${body}</section>`, 'h2');
  paint(wall);
  on('#back', back);
  const scene = $app.querySelector('.scene'), ok = $app.querySelector('#ok');
  if (S) {
    let p = [];
    const mark = () => { $app.querySelectorAll('.pk').forEach(b => b.setAttribute('aria-pressed', String(p.includes(+b.dataset.j)))); if (ok) ok.disabled = !p.length; };
    if (S.init) S.init(scene, q, j => { p = [j]; mark(); });
    on('.pk', e => {
      if (busy) return; const j = +e.dataset.j;
      if (many) { const was = p.includes(j); if (!was && p.length >= q.max) { $live.textContent = `Only ${q.max}. Take one out first.`; return; } p = was ? p.filter(x => x !== j) : [...p, j]; mark(); S.live?.(scene, j, !was, q); return; }
      p = [j]; mark(); S.live?.(scene, j, true, q);
      if (!tries) { busy = true; const n = answers.length; setTimeout(() => { if (answers.length === n && location.hash === '#quiz' && scene.isConnected) put(q.id, p); }, S.wait); }
    });
    if (ok) on('#ok', () => p.length && put(q.id, p));
  }
  if (q.kind === 'sliders') {
    const p = {}, num = $app.querySelector('.count b');
    q.o.forEach((s, j) => {
      const r = $app.querySelector('#s' + j), box = r.closest('.sl'), pic = box.querySelector('.lv'); let was = -1;
      const f = () => {
        p[s.ax] = +r.value; const n = Math.min(s.lv.length - 1, Math.floor(r.value / 10 * s.lv.length)), l = s.lv[n];
        r.style.setProperty('--p', r.value * 10 + '%'); box.classList.add('set');
        if (n !== was) { was = n; pic.textContent = l[0]; box.querySelector('p').textContent = l[1]; r.setAttribute('aria-valuetext', l[1]); pic.classList.remove('pop'); void pic.offsetWidth; pic.classList.add('pop'); }
        num.textContent = Math.min(left(), state([...answers, { id: q.id, p }]).left);   // the count moves while you slide
        ok.disabled = Object.keys(p).length < q.o.length;
      };
      r.oninput = f; r.onpointerup = f; r.onkeyup = e => { if (/Arrow|Home|End|Page|Enter| /.test(e.key)) f(); };   // the middle is an answer too
    });
    on('#ok', () => put(q.id, p));
  }
  if (q.kind === 'duel') on('.duel button', e => { if (busy) return; busy = true; e.parentNode.classList.add('won-' + e.dataset.p); setTimeout(() => e.isConnected && put(q.id, e.dataset.p), 520); });
  if (q.kind === 'blind') {
    const shown = q.list.map(y => y.i);
    on('.seal', b => { const y = q.list[b.dataset.k], box = b.parentNode; box.classList.add('open'); box.innerHTML = `<p>${esc(y.sign)}</p><button class="btn">These are my people</button>`; const go2 = box.querySelector('button'); go2.focus({ preventScroll: true }); $live.textContent = y.sign; go2.onclick = () => put(q.id, { shown, pick: y.i }); });
    on('#none', () => put(q.id, { shown, pick: null }));
  }
  if (q.kind === 'swipe') {
    const p = {}; let k = 0; const deck = $app.querySelector('#deck');
    const deal = () => { const c = q.cards[k]; deck.innerHTML = `<div class="card"><i aria-hidden="true">${AVATAR[c[0]]}</i><h3>${esc(c[1])}</h3><p>${esc(c[2])}</p><b class="yep" aria-hidden="true">Yes!</b><b class="nah" aria-hidden="true">Pass</b></div><p class="hint">${k + 1} of ${q.cards.length}. Swipe the card, or use the buttons</p>`; $live.textContent = c[1] + '. ' + c[2]; drag(deck.firstChild); };
    const pick = yes => { if (busy) return; busy = true; p[q.cards[k][0]] = yes; const c = deck.firstChild; c.style.transform = ''; c.classList.remove('hold'); c.classList.add(yes ? 'yes' : 'no');
      setTimeout(() => { if (!deck.isConnected) return; busy = false; if (++k < q.cards.length) deal(); else put(q.id, p); }, 220); };
    const drag = c => { let x0 = null, d = 0; const end = () => { if (x0 === null) return; x0 = null; if (Math.abs(d) > 80) pick(d > 0); else { c.style.transform = ''; c.classList.remove('hold', 'r', 'l'); } };
      c.onpointerdown = e => { x0 = e.clientX; d = 0; c.setPointerCapture(e.pointerId); c.classList.add('hold'); };
      c.onpointermove = e => { if (x0 === null) return; d = e.clientX - x0; c.style.transform = `translateX(${d}px) rotate(${d / 22}deg)`; c.classList.toggle('r', d > 40); c.classList.toggle('l', d < -40); };
      c.onpointerup = c.onpointercancel = end; };
    on('#yes', () => pick(true)); on('#no', () => pick(false)); deal();
  }
}

const SCALES = [['R', 'Everybody\'s welcome to disagree', 'Very yeshivish'], ['Z', 'Israel? Politics? No', 'Flag cape'], ['C', 'What movie?', 'Has a degree'], ['B', 'Tell me what to do', 'Tzvei dinim'], ['I', 'Learns, with snack breaks', 'What flight?'], ['X', 'Knows Shas. Denies it', 'Just met Rashi'], ['M', 'Cool head', 'Sings, cries, sings'], ['S', 'Curfew is a feeling', 'Loud bell']];
const WORDS = { bekius: 'covering a lot of ground', pshat: 'getting the simple meaning right', skills: 'learning how to learn', telz: 'always asking why', lit: 'classic Litvish learning', chas: 'a real chassidus', chabad: 'Chabad', breslov: 'Breslov joy', seph: 'Sephardic pride', hesder: 'Torah and army together', dl: 'Rav Kook and the land', mo: 'Modern Orthodoxy', kiruv: 'a place built for newcomers', beginner: 'patience with beginners', rational: 'proof, please', rambam: 'the Rambam', mussar: 'working on your middos', halacha: 'practical halacha', lomdus: 'deep Gemara', brisk: 'two dinim in everything', thought: 'big ideas', sing: 'singing', warm: 'warm rebbeim', chill: 'room to breathe', strict: 'a serious schedule', big: 'a big, loud room', small: 'a place where they know your name', gap: 'a year in Israel', post: 'staying for the long run', college: 'a degree too', torahumadda: 'Torah Umadda', lib: 'an open tent', egal: 'egalitarian davening', plural: 'every kind of Jew at one table', conserv: 'halacha by committee', reform: 'choosing for yourself', recon: 'a vote for everyone', renewal: 'drums and deep breaths', secular: 'Jewish culture, no davening', deaf: 'signing the Shema', nature: 'fresh air', beach: 'the sea', kotel: 'the Kotel', arts: 'art and music', kabbalah: 'secrets of the universe', volunteer: 'helping people', sports: 'basketball', army: 'the army', tanach: 'Tanach', yid: 'Yiddish', heimish: 'heimish vibes', elite: 'a hard bechina', chasneo: 'chassidus in sandals', antiz: 'zero compromise', quiet: 'quiet depth', loud: 'VOLUME', leadership: 'leading others', teach: 'teaching Torah', semicha: 'becoming a rabbi', pastoral: 'caring for people', he: 'learning in Hebrew', dikduk: 'perfect grammar', academic: 'manuscripts', secular: 'texts without a mechitza, or a God', engineering: 'engineering', egalish: 'everyone at one table' };

const row = (y, pct) => `<details class="y"><summary>${pct ? `<em>${pct}%</em>` : ''}<b>${esc(y.name)}</b><span>${esc(y.town)}</span><q>${esc(y.diss)}</q></summary><div><p>${esc(y.what)}</p><p><b>You belong here if:</b> ${esc(y.sign)}</p><a href="${esc(look(y))}" target="_blank" rel="noopener">Look it up</a></div></details>`;

// hats, not confetti
const rain = () => `<div class="rain" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(i * 0.13 % 1.6).toFixed(2)}s;--s:${1.4 + i % 4 * .35}rem;--r:${i % 2 ? 300 : -260}deg">${['🎩', '🎉', '📚', '🥨', '🎩', '⭐'][i % 6]}</i>`).join('')}</div>`;
function result(c) {
  paint();
  const [w, ...rest] = c.rank, y = w.y, pct = percent(w);
  let last = pct; const near = rest.slice(0, 5).map(r => [r.y, last = Math.min(last - 1, percent(r))]);
  const why = y.tags.filter(t => WORDS[t] && c.T[t] > 0).sort((a, b) => c.T[b] - c.T[a]).slice(0, 4).map(t => WORDS[t]);
  const far = c.rank[c.rank.length - 1].y;
  show(`${rain()}<div class="mash">${MASH('joy')}<p>${pct > 93 ? 'I knew it from the first question. I always know.' : 'It is a match. I am a little emotional. It is allergies.'}</p></div>
  <section class="poster res"><span class="he" lang="he" dir="rtl">מזל טוב!</span>
    <div class="stamp" aria-label="${pct} percent match"><b>${pct}%</b>MATCH</div>
    <p>Your yeshiva is</p><h2 tabindex="-1">${esc(y.name)}</h2><p class="town">${esc(y.town)}</p>
    <p class="what">${esc(y.what)}</p>
    <div class="roast"><i aria-hidden="true">🔥</i><p><b>The roast</b>${esc(y.diss)}</p></div>
    <p class="sign"><b>You belong here because:</b> ${esc(y.sign)}</p>
    ${why.length ? `<h3 class="sub">You kept choosing</h3><ul class="why">${why.map(t => `<li>${esc(t[0].toUpperCase() + t.slice(1))}</li>`).join('')}</ul>` : ''}
    <h3 class="sub">Pack a bag</h3>${MAP([[...spot(y), '🏠', y.town.split(',')[0]]], 'Map: your yeshiva is in ' + y.town)}
    <h3 class="sub">You and them</h3><p class="key"><span><i></i>You</span><span><i></i>Them</span></p>
    ${SCALES.filter(s => c.u[s[0]] !== undefined).map(([k, a, b]) => `<div class="rng"><span>${esc(a)}</span><div class="track"><i class="you" style="left:${c.u[k] * 10}%"></i><i class="them" style="left:${y.v[k] * 10}%"></i></div><span>${esc(b)}</span></div>`).join('')}
    <h3 class="sub">Also saving you a seat</h3><div class="list">${near.map(([z, p]) => row(z, p)).join('')}</div>
    ${c.rank.length > 8 ? `<p class="bye">You would last about four minutes in <b>${esc(far.name)}</b>. It's not them. It's you.</p>` : ''}
    <div class="row"><button class="btn" id="share">Send this to a friend</button><a class="btn alt" style="color:var(--ink);text-decoration:none" href="${esc(look(y))}" target="_blank" rel="noopener">Look it up</a><button class="btn alt" id="again">Take it again</button><button class="btn alt" id="all">See all ${N}</button></div></section>
  <p class="foot">This is a joke quiz with real yeshivas in it. The match is a guess. Before you pack, talk to your rebbi and to the yeshiva.</p>`, 'h2');
  setTimeout(() => flyTo($app, 0), 900);
  on('#again', () => { answers = []; ask(); }); on('#all', () => go('#all'));
  on('#share', async b => {
    const url = location.href.split('#')[0] + '#from=' + y.i, text = `I belong in ${y.name} (${pct}% match). "${y.diss}" Where do you belong?`;
    try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Find My Yeshiva', text, url }); else { await navigator.clipboard.writeText(text + ' ' + url); b.textContent = 'Copied! Now paste it'; $live.textContent = 'Copied'; } }
    catch (e) { if (e.name !== 'AbortError') prompt('Copy this:', text + ' ' + url); }
  });
}

const KINDS = [['', 'Every style'], ['lit', 'Litvish / yeshivish'], ['chas', 'Chassidish'], ['chabad', 'Chabad'], ['breslov', 'Breslov'], ['seph', 'Sephardic'], ['mo', 'Modern Orthodox'], ['hesder', 'Hesder'], ['dl', 'Religious Zionist'], ['chasneo', 'Neo-chassidish'], ['kiruv', 'New to learning'], ['rational', 'Rationalist'], ['lib', 'Open / liberal'], ['conserv', 'Conservative'], ['reform', 'Reform'], ['recon', 'Reconstructionist'], ['renewal', 'Renewal'], ['plural', 'Pluralistic'], ['secular', 'Secular'], ['gap', 'Gap year']];
function all() {
  show(`<div class="top"><button id="home">← Back</button></div><section class="poster"><h2 tabindex="-1" style="font-size:clamp(2rem,7vw,3.2rem)">All ${N} yeshivas</h2>
    ${MAP([[35, 31.5, '🕍', YESHIVAS.filter(y => y.land === 'il').length + ''], [-80, 40, '🗽', YESHIVAS.filter(y => y.land === 'us').length + '']], 'Map: yeshivas in Israel and in America')}<div class="find"><input id="f" type="search" placeholder="Search a name or a town" aria-label="Search a name or a town">
    <label>Where<select id="l"><option value="">Everywhere</option><option value="il">Israel</option><option value="us">America</option></select></label>
    <label>Style<select id="k">${KINDS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>
    <label>For<select id="w"><option value="">Everyone</option><option value="m">Men</option><option value="c">Coed</option></select></label></div>
    <p class="hint" id="n" role="status"></p><div class="list" id="list"></div></section>`, 'h2');
  const v = id => $app.querySelector('#' + id).value, flat = s => s.toLowerCase().replace(/['’‘.-]/g, ''), bones = s => flat(s).replace(/tz/g, 'ts').replace(/ch|kh/g, 'h').replace(/[aeiouy]/g, '').replace(/(.)\1/g, '$1');
  // "meir yerushlaim" finds Mir Yerushalayim: every word as typed, or else every word by its consonants
  const words = f => f.split(/\s+/).filter(Boolean), begins = (hay, w) => (' ' + hay).includes(' ' + w);
  const draw = () => { const f = flat(v('f').trim()), text = y => y.name + ' ' + y.town + ' ' + y.what + ' ' + y.diss, exact = YESHIVAS.filter(y => words(f).every(w => flat(text(y)).includes(w))),
    pool = exact.length > 0 && !/^me?i?rr?/.test(f) ? exact : YESHIVAS.filter(y => exact.includes(y) || words(f).every(w => bones(w) && (' ' + words(flat(y.name + ' ' + y.town)).map(bones).join(' ') + ' ').includes(' ' + bones(w) + ' '))), hit = pool.filter(y => (!v('l') || y.land === v('l')) && (!v('k') || y.tags.includes(v('k'))) && (!v('w') || y.who === v('w'))).sort((a, b) => (f ? begins(flat(b.name), f.split(' ')[0]) - begins(flat(a.name), f.split(' ')[0]) : 0) || a.name.localeCompare(b.name));
    $app.querySelector('#n').textContent = hit.length ? `${hit.length} yeshiva${hit.length === 1 ? '' : 's'}` : 'Nothing here. Try a shorter word.'; $app.querySelector('#list').innerHTML = hit.map(y => row(y)).join(''); };
  $app.querySelectorAll('.pin').forEach((p, i) => p.onclick = () => { const s = $app.querySelector('#l'), w = ['il', 'us'][i]; s.value = s.value === w ? '' : w; if (s.value) flyTo($app, i); draw(); });
  on('#f', draw, 'input'); on('select', draw, 'change'); on('#home', () => answers.length ? go('#quiz') : go('#')); draw();
}

function route() {
  paint();
  const h = location.hash;
  if (h === '#quiz') ask(); else if (h === '#all') all(); else start(YESHIVAS[(h.match(/^#from=(\d+)$/) || [])[1]]);
}
addEventListener('hashchange', route);
addEventListener('keydown', e => { if (location.hash !== '#quiz' || e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.key >= '1' && e.key <= '9') $app.querySelectorAll('.pk, .duel button')[e.key - 1]?.click(); });
route();
