// How each question looks. Every one is a different thing to play with; quiz.js decides what is asked.
// A scene gives: html(q, B), go = the words on the confirm button (none = one tap moves on), wait = ms before moving on, live(root, j, on) = what happens on a tap.
const h = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TILT = [-2, 1.4, -1, 2.2, -1.6, .8, 1.8, -2.4, 1];
const each = (q, B, f, cls = '') => q.o.map((o, n) => B(o, f(o, n), cls, `--t:${TILT[n % 9]}deg;--n:${n}`)).join('');

// Hats, drawn to sit on a head whose top is at y=62 in a 160 x 190 box
const HATS = [
  '<path d="M46 56 50 18q30-10 60 0l4 38z" fill="#2a2147"/><path d="M48 44h64v10H48z" fill="#3a4147"/><path d="M22 52q58-10 116 0 6 14-6 16-52-10-104 0-12-2-6-16z" fill="#2a2147"/>',
  '<path d="M46 54 48 20q14-10 30 0 18-10 34 0l4 34z" fill="#1d2226"/><path d="M47 42h67v9H47z" fill="#6b747a"/><path d="M20 44q20 12 60 8t62-14q2 20-22 24-50 6-84 2-16-4-16-20z" fill="#1d2226"/>',
  '<ellipse cx="80" cy="44" rx="58" ry="24" fill="#5b3418"/><path d="M26 44h108M34 32h92M34 56h92" stroke="#7d4b25" stroke-width="5" stroke-dasharray="3 6"/><ellipse cx="80" cy="26" rx="34" ry="9" fill="#2a2147"/>',
  '<path d="M46 56 52 20l20 8 8-6 8 6 20-8 6 36z" fill="#2a2147"/><path d="M47 45h66v9H47z" fill="#2c3338"/><path d="M24 54q56-8 112 0 4 10-6 12-50-8-100 0-10-2-6-12z" fill="#2a2147"/>',
  '<path d="M58 50q22-20 44 0-22 8-44 0z" fill="#2458d6"/><path d="M62 46q18-10 36 0" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="4 3"/><path d="M98 48l10 5" stroke="#9aa3a7" stroke-width="4"/>',
  '<path d="M34 70q2-52 46-52t46 52q-46-18-92 0z" fill="#f4f0e6" stroke="#2a2147" stroke-width="2"/><path d="M38 58q42-20 84 0M44 42q36-18 72 0" stroke="#12a594" stroke-width="6" fill="none"/>',
  '<path d="M46 56 50 20q30-10 60 0l4 36z" fill="#2a2147"/><path d="M48 45h64v9H48z" fill="#8a3ab0"/><path d="M22 52q58-10 116 0 6 14-6 16-52-10-104 0-12-2-6-16z" fill="#2a2147"/><g fill="#ffd84d"><path d="m138 14 4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><path d="m18 28 3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/></g>',
  '<path d="M44 58q4-36 36-36t36 36q-36-14-72 0z" fill="#d92d27"/><path d="M50 46q30-18 60 0" stroke="#ff9a3c" stroke-width="6" fill="none"/><path d="M58 36q22-14 44 0" stroke="#ffd84d" stroke-width="6" fill="none"/><path d="M46 55q34-16 68 0" stroke="#2458d6" stroke-width="5" fill="none"/>',
  '<path d="M40 74q-6-52 40-52t40 52q-8-18-18-22-8 8-22 6t-22-4q-10 6-18 20z" fill="#6b3f1d"/><path d="M60 26q-4-12 6-14M84 22q2-14 14-10" stroke="#6b3f1d" stroke-width="6" fill="none" stroke-linecap="round"/>'];
const FACE = '<ellipse cx="80" cy="100" rx="40" ry="46" fill="#f2c9a4" stroke="#2a2147" stroke-width="3"/><circle cx="66" cy="98" r="4" fill="#2a2147"/><circle cx="94" cy="98" r="4" fill="#2a2147"/><path d="M66 120q14 11 28 0" stroke="#2a2147" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M22 190q4-42 58-42t58 42z" fill="#fff" stroke="#2a2147" stroke-width="3"/><path d="M80 150v40" stroke="#2a2147" stroke-width="2"/>';
const hat = j => `<svg viewBox="10 4 140 70" aria-hidden="true">${HATS[j]}</svg>`;

const VIEWS = [['#f7b267', '#e08e45', '🏜️ 🐪', '🚌'], ['#9ad7f5', '#3f8f4f', '🏔️ 🌲🌲', '🐄'], ['#8fd0ff', '#2a7fc0', '⛵ 🌊', '🏖️'], ['#ffd9a0', '#8a9a4b', '🫒 🌄', '🐑'], ['#2b2f63', '#2a2147', '🏙️ 🌙', '🥙'], ['#bfe3f7', '#d9c08a', '🕍 🕊️', '🙏']];
const AUNT = ['Where did you GO??', 'When do you SLEEP??', 'Baruch Hashem. Do you have a warm coat', 'ENGINEERING!! I am telling everyone', '😭😭😭 I am making you schnitzel', 'So NU, are you dating?'];
const DAF = { rambam: ['The Brisker', 'The Philosopher', 'The Professor', 'The Posek', 'The Chassid', 'The Mussarnik'], aleph: ['The Confused', 'The Lawyer', 'The Singer', 'The Skeptic', 'The Grandchild', 'The Tourist'] };
const BOARD = [['08:15', 'TEL AVIV', 'Pushing in line'], ['09:40', 'NEW YORK', 'Delayed by cholent'], ['??:??', 'CHOLENT', 'Smells ready']];
const LEVELS = {
  I: [['😴', 'Nap. Snack. Nap'], ['📰', 'I read one article about a rabbi'], ['👀', 'A bit of learning, a bit of people-watching'], ['📖', 'Finally! Time to finish the perek'], ['🔥', 'What flight?']],
  S: [['🧆', 'I am holding a falafel'], ['🤫', 'A small snack. Very quietly'], ['🚪', 'I finish it outside, like a mensch'], ['☝️', 'I go talk to the falafel guy'], ['📏', 'I laminated that sign']],
  M: [['⌚', 'I check my watch'], ['🙂', 'I check my watch, but politely'], ['🎵', 'I hum along'], ['🙌', 'Eyes closed, shuckling'], ['😭', 'I am the chazzan. I am crying']] };

const pile = (q, B, art, cls) => `<div class="pile ${cls}"><div class="hold"><div class="in" aria-hidden="true"></div>${art}</div><div class="things">${each(q, B, o => `<i>${o.e}</i><span>${h(o.t)}</span>`)}</div></div>`;
const fill = (root, j, on, q) => { const o = q.o.find(x => x.j === j), box = root.querySelector('.in');
  if (on) box.insertAdjacentHTML('beforeend', `<b data-k="${j}">${o.e}</b>`); else box.querySelector(`[data-k="${j}"]`)?.remove(); };

const SCENES = {
  who: { wall: '#a9dcf5', wait: 450, html: (q, B) => `<div class="belt">${each(q, B, (o, n) => `<i class="hdl"></i><i class="case" style="--c:${['#c9182b', '#8a3ab0', '#0b7a4b'][n]}">${o.e}</i><span class="tag">${h(o.t)}</span>`, 'bag')}</div>` },
  land: { wall: '#ffd98a', wait: 650, html: (q, B) => `<div class="board"><p><span>Departures</span><span aria-hidden="true">✈</span></p>${each(q, B, (o, n) => `<span class="tm">${BOARD[n][0]}</span><span class="flap" aria-hidden="true">${[...BOARD[n][1]].map((x, k) => `<i style="--k:${k}">${x}</i>`).join('')}</span><span class="st">${BOARD[n][2]}</span><span class="say">${h(o.t)}</span>`)}</div>` },
  stage: { wall: '#ffc2d4', wait: 700, html: (q, B) => `<div class="pass"><p class="he" lang="he" dir="rtl">דרכון</p><p>Welcome! Stamp one, please.</p><div>${each(q, B, (o, n) => `<i>${o.e}</i><span>${h(o.t)}</span>`, 'ink')}</div></div>` },
  head: { wall: '#d5c8ff', go: 'That is me', html: (q, B) => `<div class="hall"><div class="mirror"><svg viewBox="0 0 160 190" role="img" aria-label="You, in the mirror">${FACE}<g id="on"></g></svg></div><div class="rack">${each(q, B, o => `${hat(o.j)}<span>${h(o.t)}</span>`)}</div></div>`,
    live: (r, j) => { r.querySelector('#on').innerHTML = HATS[j]; } },
  tote: { wall: '#d5c8ff', go: 'Zip it up', html: (q, B) => pile(q, B, '<svg viewBox="0 0 200 170" aria-hidden="true"><path d="M62 62q0-52 38-52t38 52" fill="none" stroke="#2a2147" stroke-width="9"/><path d="M24 58h152l-10 106H34z" fill="#f8b0d4" stroke="#2a2147" stroke-width="5"/><text x="100" y="146" text-anchor="middle" font-family="Fredoka" font-size="17">I ♥ footnotes</text></svg>', 'tote'), live: fill },
  midnight: { wall: '#35397a', wait: 500, html: (q, B) => `<div class="dorm"><p aria-hidden="true">🌙</p><div>${each(q, B, o => `<i>${o.e}</i><span>${h(o.t)}</span>`)}</div><b>Shhh. People are sleeping (one person)</b></div>` },
  cholent: { wall: '#ffcb9e', go: 'Put the lid on', html: (q, B) => pile(q, B, '<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M8 62h184v14H8z" fill="#2a2147"/><path d="M22 70h156l-8 58q-2 14-18 14H48q-16 0-18-14z" fill="#c9182b" stroke="#2a2147" stroke-width="5"/><path d="M60 40q-8-12 0-22M100 36q-8-12 0-22M140 40q-8-12 0-22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" class="steam"/></svg>', 'pot'), live: fill },
  red: { wall: '#b5e8c8', wait: 450, html: (q, B) => `<div class="stop"><p class="man" aria-hidden="true">🧔‍♂️</p><p class="bub">"Red string? For luck. Free! Ten shekel."</p></div><div class="string">${each(q, B, o => `<i>${o.e}</i><span>${h(o.t)}</span>`)}</div>` },
  rambam: { wall: '#ffe38a', wait: 550, html: (q, B) => daf(q, B, 'רמב״ם', 'He says one thing here. He says another thing there. You have been staring at it for an hour.') },
  aleph: { wall: '#ffe38a', wait: 550, html: (q, B) => daf(q, B, 'מאימתי', 'There are no vowels. There are no commas. There is a picture of nothing. Everyone else is nodding.') },
  yom: { wall: '#a9dcf5', go: 'Leave it on this station', html: (q, B) => `<div class="radio"><div class="ant" aria-hidden="true"></div><div class="scr" aria-live="polite"><b></b><p></p></div><label for="tune">Turn the dial</label><input type="range" id="tune" min="0" max="${q.o.length - 1}" step="1" value="0"><div class="ticks" aria-hidden="true">${q.o.map(o => `<i>${o.e}</i>`).join('')}</div></div>`,
    init: (r, q, pick) => { const t = r.querySelector('#tune'), f = () => { const o = q.o[+t.value]; r.querySelector('.scr b').textContent = (88.1 + o.j * 3.7).toFixed(1) + ' FM'; r.querySelector('.scr p').textContent = o.t; t.setAttribute('aria-valuetext', o.t); r.querySelectorAll('.ticks i').forEach((x, k) => x.classList.toggle('on', k === +t.value)); pick(o.j); }; t.oninput = f; f(); } },
  aunt: { wall: '#b5e8c8', wait: 2300, html: (q, B) => `<div class="wa"><div class="hd"><i aria-hidden="true">👵</i><p><b>Aunt Faigy</b><span>typing…</span></p></div><div class="log" aria-live="polite"><p>Mazal tov on everything!!</p><p>So what about COLLEGE</p><p>?</p><p>??</p></div><div class="rep">${each(q, B, o => h(o.t))}</div></div>`,
    live: (r, j, on, q) => { const l = r.querySelector('.log'); r.querySelector('.rep').remove(); l.insertAdjacentHTML('beforeend', `<p class="me">${h(q.o.find(o => o.j === j).t)}</p>`); setTimeout(() => l.isConnected && l.insertAdjacentHTML('beforeend', `<p>${AUNT[j]}</p>`), 800); } },
  tish: { wall: '#d5c8ff', wait: 800, html: (q, B) => `<div class="tapes">${each(q, B, o => `<b>${h(o.t)}</b><i class="reels" aria-hidden="true"><s></s><s></s></i>`)}</div>` },
  yiddish: { wall: '#b5e8c8', wait: 900, html: (q, B) => gauge(q, B, 'Yiddish') },
  hebrew: { wall: '#a9dcf5', wait: 900, html: (q, B) => gauge(q, B, 'Hebrew') },
  shlichus: { wall: '#ffcb9e', wait: 450, html: (q, B) => `<div class="cards">${each(q, B, (o, n) => `<i style="--c:${['#8fd0ff', '#ffd84d', '#f8b0d4', '#a7e3bd', '#ffb37a', '#cdbcff', '#d8f0f2'][n]}">${o.e}</i><span>${h(o.t)}</span><em aria-hidden="true">✉️</em>`)}</div>` },
  shiur: { wall: '#a9dcf5', wait: 650, html: (q, B) => `<div class="fly">${each(q, B, (o, n) => `<b>Found?</b><i>${o.e}</i><span>${h(o.t)}</span><em aria-hidden="true">${'<u>call</u>'.repeat(5)}</em>`)}</div>` },
  getin: { wall: '#ffd98a', wait: 800, html: (q, B) => `<div class="door"><div class="dr" aria-hidden="true"><b>Steak!</b><i></i></div><div class="keys">${each(q, B, (o, n) => `<svg viewBox="0 0 90 36" aria-hidden="true"><g fill="none" stroke="${['#c9a227', '#9aa3a7', '#b5651d', '#d8f0f2', '#ff9a3c'][n]}" stroke-width="7"><circle cx="18" cy="18" r="11"/><path d="M30 18h52M66 18v11M78 18v9"/></g></svg><span>${h(o.t)}</span>`)}</div></div>`,
    live: r => r.querySelector('.dr').classList.add('open') },
  army: { wall: '#cfe3a4', wait: 600, html: (q, B) => `<div class="patch">${each(q, B, (o, n) => `<i style="--c:${['#c9182b', '#2458d6', '#8a3ab0', '#ee7d1a'][n]}">${o.e}</i><span>${h(o.t)}</span>`)}</div>` },
  terrain: { wall: '#a5e3e0', go: 'Ahh. This one', html: (q, B) => `<div class="win"><div class="sky"><b></b><i></i></div></div><div class="cur">${each(q, B, o => `<i>${o.e}</i><span>${h(o.t)}</span>`)}</div>`,
    live: (r, j) => { const v = VIEWS[j], s = r.querySelector('.sky'); s.style.setProperty('--a', v[0]); s.style.setProperty('--b', v[1]); s.querySelector('b').textContent = v[2]; s.querySelector('i').textContent = v[3]; }, init: (r, q) => SCENES.terrain.live(r, 0) },
  soul: { wall: '#ffc2d4', wait: 1100, html: (q, B) => `<div class="vend"><p>Soul-o-matic</p><div>${each(q, B, (o, n) => `<i>${o.e}</i><span>${h(o.t)}</span><em>${'ABC'[n / 2 | 0]}${n % 2 + 1}</em>`)}</div><div class="tray" aria-hidden="true"></div></div>`,
    live: (r, j, on, q) => { r.querySelector('.tray').innerHTML = `<b>${q.o.find(o => o.j === j).e}</b>`; } },
  gapyear: { wall: '#d5c8ff', wait: 500, html: (q, B) => `<div class="pola">${each(q, B, (o, n) => `<i style="--c:${['#cdbcff', '#a7e3bd', '#ffb37a', '#d8d2c4', '#8fd0ff', '#ffd84d'][n]}">${o.e}</i><span>${h(o.t)}</span>`)}</div>` },
  yutrack: { wall: '#b5e8c8', wait: 550, html: (q, B) => `<div class="menu"><p>Today's blends</p>${each(q, B, (o, n) => `<i>${o.e}</i><span>${h(o.t)}</span><em>${['₪ 32', '₪ 18', '₪ 14 (exactly)', '₪ 25', '₪ 20'][n]}</em>`)}</div>` },
  shuk: { wall: '#ffcb9e', wait: 500, html: (q, B) => `<div class="spice">${each(q, B, (o, n) => `<i style="--c:${['#d92d27', '#ffb300', '#6a8f2f', '#8a4b1f', '#ee7d1a', '#f3d27a', '#7a1f35'][n]}">${o.e}</i><span>${h(o.t)}</span>`)}</div>` },
  mechitza: { wall: '#a5e3e0', wait: 600, html: (q, B) => `<div class="mail"><p><b>Drafts</b><span>Send one to the whole list</span></p>${each(q, B, o => `<i>${o.e}</i><span>${h(o.t)}</span><em>Send</em>`)}</div>` },
  where: { wall: '#ffd98a', wait: 700, html: (q, B) => { const us = ['nyc', 'nj', 'monsey', 'li', 'oot'], L = [[], []]; q.o.forEach(o => L[us.includes(Object.keys(o.g)[0].slice(2)) ? 1 : 0].push(o));
    return `<div class="metro">${L.map((l, k) => l.length ? `<section style="--c:${k ? '#ff5a4d' : '#3aa0ff'}"><h3>${k ? 'America line' : 'Israel line'}</h3>${each({ o: l }, B, o => `<i></i><span>${h(o.t)}</span>`)}</section>` : '').join('')}</div>`; } },
};
function daf(q, B, big, mid) {
  const nm = DAF[q.id], c = q.o.map((o, n) => B(o, `<b>${nm[o.j]}</b><span>${h(o.t)}</span>`, '', '')), k = Math.ceil(c.length / 2);
  return `<div class="daf"><div class="cl">${c.slice(0, k).join('')}</div><div class="mid"><b lang="he" dir="rtl">${big}</b><p>${mid}</p></div><div class="cl">${c.slice(k).join('')}</div></div>`;
}
function gauge(q, B, name) {
  return `<div class="gauge"><svg viewBox="0 0 220 124" aria-hidden="true"><g fill="none" stroke-width="26"><path d="M24 110a86 86 0 0 1 43-74" stroke="#0b7a4b"/><path d="M70 34a86 86 0 0 1 80 0" stroke="#ffb300"/><path d="M153 36a86 86 0 0 1 43 74" stroke="#c9182b"/></g><path class="nd" d="M110 112V42" stroke="#2a2147" stroke-width="7" stroke-linecap="round"/><circle cx="110" cy="112" r="10" fill="#2a2147"/></svg><p>${name} meter</p><div>${each(q, B, o => `<i>${o.e}</i><span>${h(o.t)}</span>`)}</div></div>`;
}
SCENES.yiddish.live = SCENES.hebrew.live = (r, j) => r.querySelector('.nd').style.transform = `rotate(${[-62, 0, 62][j]}deg)`;
const DUEL_SKINS = ['rope', 'doors', 'scale', 'chairs'];
const WALLS = { sliders: '#a5e3e0', chavrusa: '#ffc2d4', duel: ['#b5e8c8', '#ffd98a', '#a9dcf5', '#d5c8ff'], blind: '#ffc2d4' };
const AVATAR = { brisk: '🤔', mussar: '😔', sing: '🎸', halacha: '🥨', thought: '🐄', sports: '🏀', army: '🪖', big: '👥', small: '🍲', strict: '⏱️', chill: '🧊', college: '🧪', nature: '🐐', kabbalah: '🫖', tanach: '🗺️', volunteer: '📦', egal: '🥖', beginner: '🥁', heimish: '🍮', post: '🪑', kotel: '🚶', elite: '🧠' };
