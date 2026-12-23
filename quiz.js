// The brain: questions, scoring, and choosing what to ask next. No page code here, so tools/check.js can test it.
const _Y = typeof YESHIVAS !== 'undefined' ? YESHIVAS : require('./data.js').YESHIVAS;
const AXES = ['R', 'Z', 'C', 'I', 'B', 'M', 'S', 'X'];
const AXIS_W = { R: 1.5, Z: 1.2, C: 1.1, I: .8, B: .8, M: .9, S: .7, X: .9 };

// An option: emoji, text, scales it points to, tags it adds or takes away, what the Mashgiach says, when it shows
const o = (e, t, v = {}, g = {}, say = '', show) => ({ e, t, v, g, say, show });

// Rule: never ask about yeshiva. Ask everyday things that give away a person's hashkafa and derech halimud.
// ctx helpers. c.T = tag points so far, c.u = the scales so far, c.has(question, option text start)
const il = c => c.land !== 'us', us = c => c.land !== 'il';
const lead = (c, ...tags) => c.near(tags) >= .45;     // almost half of the front-runners are of this kind
const some = (c, ...tags) => c.near(tags) >= .12;

// Sliders: what each scale looks like from 0 to 10, and the tags the two ends lean to
const SLIDES = {
  I: { t: 'Your flight is six hours late', lo: { chill: 2, gap: 1 }, hi: { elite: 2, post: 1 }, lv: [['😴', 'Nap. Snack. Nap'], ['🥨', 'I know every snack at Gate 9'], ['📰', 'I read one article about a rabbi'], ['👀', 'A bit of learning, a bit of people-watching'], ['📖', 'Finally! Time to finish the perek'], ['🤝', 'I found a chavrusa at Gate 9'], ['🔥', 'What flight?']] },
  S: { t: 'The sign says "No food in the library"', lo: { chill: 3 }, hi: { strict: 3 }, lv: [['🧆', 'I am holding a falafel'], ['🤫', 'A small snack. Very quietly'], ['🍬', 'A mint is not food'], ['🚪', 'I finish it outside, like a mensch'], ['🙅', 'I ate at home, to be safe'], ['☝️', 'I go talk to the falafel guy'], ['📏', 'I laminated that sign']] },
  M: { t: 'The chazzan starts a very slow tune', lo: { lomdus: 1, rational: 1 }, hi: { sing: 3 }, lv: [['⌚', 'I check my watch'], ['🙂', 'I check my watch, but politely'], ['🎵', 'I hum along'], ['🎶', 'I do the harmony'], ['🙌', 'Eyes closed, shuckling'], ['🕺', 'I start a circle. Around the bimah'], ['😭', 'I am the chazzan. I am crying']] },
  R: { t: 'The wedding invitation says "dress nicely"', lo: { lib: 1.5 }, hi: {}, lv: [['🩴', 'Sandals. My nice sandals'], ['🌺', 'A shirt with birds on it'], ['👕', 'A polo. Tucked in!'], ['👔', 'A tie. It is borrowed'], ['🕴️', 'Dark suit, white shirt'], ['🎩', 'Dark suit, and the good hat'], ['🖤', 'I always look like this']] },
  Z: { t: 'A car drives by with an Israeli flag', lo: { antiz: 2 }, hi: { dl: 2, hesder: 1 }, lv: [['🙈', 'I look at the tree instead'], ['🤷', 'It is a car'], ['🙂', 'I smile at the driver'], ['👋', 'I wave'], ['📣', 'I yell "Am Yisrael chai!"'], ['🎺', 'I sing. The whole song'], ['🚗', 'That is my car']] },
  C: { t: 'The science museum is free today', lo: { yid: 1 }, hi: { college: 2 }, lv: [['🤨', 'What is a museum?'], ['🚌', 'I wait on the bus'], ['🥪', 'I came for the sandwiches'], ['🦖', 'One dinosaur, then Mincha'], ['🎧', 'I got the audio guide'], ['🎟️', 'I have a membership'], ['🎓', 'I corrected the audio guide']] },
  B: { t: 'Your friend says "it\'s complicated"', lo: { halacha: 2 }, hi: { lomdus: 2.5 }, lv: [['👍', '"So is that a yes?"'], ['🗒️', '"Give me the short version"'], ['🤔', '"Okay. Tell me both sides"'], ['🔍', '"Wait. Which part?"'], ['🧩', '"That is really two questions"'], ['📐', '"I made a diagram"'], ['🌀', '"Define \'it\'"']] },
  X: { t: 'Someone says "as everyone knows…"', lo: { elite: 2, beginner: -2 }, hi: { beginner: 4, kiruv: 2 }, lv: [['📚', 'I wrote the footnote'], ['🤓', 'I know. I also know who argues'], ['👌', 'I know most of it'], ['😅', 'I nod, then I look it up'], ['🙋', 'I ask him after. Quietly'], ['✋', 'I ask right now. Out loud'], ['🤯', 'I did not know! Tell me everything!']] },
};
// Knobs for the scoring: slide = how loud a slider is next to a normal answer, far = distance on the scales, tag = tags
const TUNE = { slide: 2.6, slideTag: .8, far: 7, tag: 1.7, base: 2.2, len: .35, clue: 3, heat: 1.6 }; // clue = what was and wasn't picked
// A small nudge for each yeshiva, by its place in data.js, so that every one really comes up. Made by tools/balance.js
const BIAS = [9.9, -4.7, 15.2, 11.9, 9.3, -9.3, -13, -19.7, 6.2, 13.2, 15.9, -8.9, -7.8, -23.8, 2.4, -3.3, 15.8, -1.1, 7.8, -7.5, 15.9, 13, 10, 15.7, 15.9, 11.8, 15.3, -4.7, 9.4, 12.4, -0.5, 2.2, -13.5, 2, -0.9, 2.2, -24.1, 9.5, -21.5, -17.3, 1.7, -2.4, 2.7, -14.6, -2.1, -6.1, -24.1, -13.5, -24.1, -24.1, -4.9, 3.3, 5.5, -19.7, -21.4, -24.1, -8.7, -9, -2.7, 3, 0.7, -5.5, -6.5, 15.9, 15.9, 12, 8.4, 11.6, 14.2, 8.5, 7.9, 7.4, 8.7, 11.6, 8.9, 5.1, 3.1, 6.4, 2.9, 7.9, 15.9, 15.9, 13.8, 15.9, 15.9, 15.9, 11.1, 1.9, 15.9, 15.4, 15.8, 15.9, 4.9, 15.9, 15.9, 15.9, 15.9, 11.1, 15.9, 15.9, 13.8, 10.7, 8.6, -4, 15.9, 8.4, 7.2, 4.2, -15.7, -14.4, -14.9, -21.3, -0.1, -11, -9.9, -14.3, -9.3, -22.7, -14.6, -3.7, -20.5, -20.4, -16, -24.1, -20, -22.4, -24.1, 8, -18.6, -14.4, -12.9, -22.1, -12.7, -14.5, -20, -19.8, -20.3, -10.1, -16.2, -12.4, -8.3, -10.4, -18.8, -11.7, -14.6, -8, -2.2, -11.6, -19.4, -3.2, -10.7, -2.2, -7.4, -8.3, -7.5, 1.7, 0.8, 1.1, 3.3, -9.8, -5.1, 2.3, 3.7, 10.8, 6.2, 10.4, -2.9, -7.4, -15.2, 6.5, 11.2, 9.1, 11.9, 9, 3.7, 0.6, -5.5, -7.7, 5.8, 7.8, 11.6, -1.8, -19.3, -2.4, 5, -18.6, 3.7, 4.3, 12.8, 12.9, 5, 9.1, 12.9, 9.2, -0.5, 4.5, 3.7, -1.6, -0.3, -0.7, -2.7, 8.5, -3.4, -0.8, 0.7, 15.5, 7.5, 3.5, 3.4, 3.9, -0.4, 1.4, 6.7, 10.1, 13, 15.9, 7.3, 13.6, 8.7, 11.4, 10.6, -2.5, 15.1, 3.8, 7.9, 2.4, -0.2];
_Y.forEach((y, i) => BIAS[i] ??= 0);
const LEFT = 4.5; // coed yeshivas are only for people who land left of this on R

const open = c => (c.u.R ?? 5) < LEFT && c.rank.slice(0, 16).filter(r => r.y.who === 'c').length >= 5;

const FLOW = [
{ id: 'land', q: 'You are at the airport. Where to?', o: [
  o('🕍', 'Israel! I clap when we land', {}, {}, 'You clapped before we landed. That is a safek bracha.'),
  o('🗽', 'Nowhere. America is good', {}, {}, 'No jet lag. Smart.'),
  o('🍲', 'Wherever the cholent is better. You decide', {}, {}, 'A man of principle. Sorry: a person of principle.') ] },

{ id: 'stage', q: '"So," says the passport lady. "Tell me about yourself"', o: [
  o('🎓', 'I just finished high school', { X: 4 }, { gap: 4, post: -2 }, 'Mazal tov. You know everything now. Give it a week.'),
  o('📚', 'I have been learning for years', { I: 9.3, X: 1 }, { post: 2, kiruv: -4, gap: -1, beginner: -2 }, 'Years! And you still can\'t find your chavrusa\'s phone number.'),
  o('🌱', 'I am new to all this. I love it', { X: 9.6 }, { kiruv: 6, beginner: 5, gap: -2 }, 'Welcome! Secret rule: nobody knows what page we are on.'),
  o('🔋', 'I know all the songs. I forgot why we sing them', { M: 7.5, X: 6 }, { warm: 3, chill: 3, gap: 1, sing: 1 }, 'Come sit. We will find the why. There is cake.'),
  o('🎤', 'I am the one people bring their questions to', { C: 7 }, { semicha: 5, post: 2, teach: 3, halacha: 1.5 }, 'And you answer them! With crumbs on your tie.'),
  o('👵', 'My mother sent me this link', { X: 5 }, { warm: 2, gap: 2 }, 'Tell your mother she did the right thing.') ] },

{ id: 'level', q: 'Somebody hands you a page of Gemara. No English, no vowels. Now what?', when: c => (c.u.X ?? 0) < 8.6, o: [
  o('🔎', 'I look for the page number, and then for help', { X: 8.2, I: 5 }, { beginner: 3, kiruv: 1, warm: 1 }, 'You found the page number! Many never do.'),
  o('🐢', 'I can read it. What it means is another story', { X: 6, I: 6.2 }, { warm: 2, gap: 2, skills: 1, chill: 1 }, 'You read it beautifully. In the wrong tune, but beautifully.'),
  o('📖', 'Gemara and Rashi, slowly, with a dictionary', { X: 4, I: 7.6 }, { gap: 2, skills: 2, college: .5 }, 'Slow is good. Rashi has waited 900 years. He is fine.'),
  o('🧗', 'Gemara, Rashi, Tosafos. Now I have a question', { X: 2.4, I: 8.6 }, { lomdus: 1.5, gap: .5 }, 'Just one? Look again.'),
  o('🏔️', 'I go see how the Rashba and the Ritva answer it', { X: 1.2, I: 9.2 }, { lomdus: 2.5, post: 1, elite: 1 }, 'You brought a whole shelf to one page.'),
  o('🗻', 'I know this page. Did you want it with the Acharonim?', { X: .2, I: 9.8 }, { elite: 5, post: 2, bekius: 1 }, 'You closed the Gemara to answer. Show-off. I love it.') ] },

{ id: 'head', q: 'What is on your head right now?', o: [
  o('🎩', 'Black hat, brim down', { R: 9.2, Z: 2.3, C: 2.8 }, { lit: 4, chas: -3 }, 'Brim down. I felt that from here.'),
  o('🤠', 'Black hat, but I bend it a little', { R: 8.3, Z: 4, C: 4.8 }, { lit: 3, warm: 1.5, gap: 1, chas: -2 }, 'A slight bend. We will discuss it privately.'),
  o('👑', 'A shtreimel, or it is in the box', { R: 9.8, Z: 1.2, C: .8, M: 8 }, { chas: 7, yid: 2 }, 'I hope the box has its own seat on the plane.'),
  o('🕵️', 'A fedora with a pinch, Yechi optional', { R: 9, M: 9.4, Z: 4 }, { chabad: 8, chas: -1 }, 'Have you put on tefillin today? Oh. You were about to ask me.'),
  o('🧢', 'A knitted kippah the size of a coaster', { R: 5.6, Z: 8.2, C: 7.8 }, { mo: 4, gap: 1, hesder: 1.5 }, 'A coaster. Two clips, I assume.'),
  o('🥣', 'A knitted kippah the size of a salad bowl', { R: 7, Z: 9.7, C: 4, M: 7.3 }, { dl: 4, hesder: 4, chasneo: 2 }, 'It has its own zip code. Beautiful.'),
  o('🧴', 'A hat, and excellent cologne', { R: 8.4, Z: 5, C: 3.5, M: 6.5 }, { seph: 9 }, 'I smelled the besamim before you came in. Ahlan.'),
  o('🌈', 'A kippah with a strong opinion on it', { R: 2.4, Z: 7, C: 9 }, { lib: 5, egal: 3, mo: 1 }, 'I read your whole kippah. Great point.'),
  o('🧑‍🦲', 'Hair. Mostly hair', { R: 6.5, X: 8.7, C: 6.5 }, { kiruv: 4, beginner: 3 }, 'We have a box of kippahs by the door. They are all satin.') ] },

{ id: 'midnight', q: 'It is 1:47 a.m. Where are you?', o: [
  o('🕯️', 'One more line of Gemara. What time is it?', { I: 9.5, X: 1.5 }, { lomdus: 1.5, elite: 1 }, 'It is 1:47. Someone should tell you.', ),
  o('🎸', 'A roof. There is a guitar', { M: 9, S: 2 }, { sing: 3, arts: 2, chill: 1.5 }, 'There is always a roof. There is always a guitar.'),
  o('🥃', 'At a tish or a farbrengen, singing the slow part', { M: 9.3, R: 9, C: 2 }, { chas: 3, chabad: 3, breslov: 2, sing: 1.5 }, 'The slow part is forty minutes. You are in the middle.', c => c.u.R === undefined || c.u.R > 6.5),
  o('🍔', 'Ordering food with people I met four hours ago', { S: 2.5, X: 6 }, { warm: 2, sports: 2, gap: 1.5, chill: 1 }, 'Best friends. You do not know their last names.'),
  o('🧠', 'Arguing about free will', { C: 7.8, B: 7.5, M: 3.5 }, { thought: 4, rational: 2.5 }, 'You had to argue about it. Or did you?'),
  o('😴', 'Asleep. Vasikin is at 5:40', { S: 8.5, R: 9 }, { strict: 3, halacha: 1.5 }, 'Asleep! Finally, somebody I can trust.') ] },

{ id: 'cholent', deep: 1, q: 'Build your cholent', hint: 'Drop in up to 3', max: 3, o: [
  o('🥔', 'Potatoes, beans, barley. The end', { R: 8.8 }, { lit: 2.5 }, 'Beans, barley, dignity.'),
  o('🌭', 'Kishke. More kishke', { R: 9.3, C: 2.5 }, { heimish: 3, yid: 2, chas: 1.5 }, 'There is a small amount of cholent in your kishke.'),
  o('🥚', 'Rice, chickpeas and a brown egg', { M: 6.2 }, { seph: 5 }, 'That is dafina, and it is better. I said it.'),
  o('🥃', 'A splash of l\'chaim', { M: 9 }, { chabad: 2.5, breslov: 1.5, sing: 1.5 }, 'A splash? I saw the bottle.'),
  o('🥬', 'Quinoa and kale', { C: 9, R: 3 }, { lib: 2.5, egal: 1.5, arts: 1 }, 'The pot asked me to call someone.', c => (c.u.R ?? 5) < 8.5),
  o('🌶️', 'Every hot sauce on the table', { S: 2.5 }, { sports: 2.5, chill: 1.5, warm: 1 }, 'You can\'t taste it. You can only feel it.'),
  o('🥫', 'Army tuna. It is all we have', { Z: 9.6 }, { army: 3, hesder: 2 }, 'The can says 2009. It will outlive us.', il),
  o('🌡️', 'A thermometer and a chart', { B: 8.5, C: 8 }, { rational: 3.5, engineering: 1.5, college: 1 }, 'You measured the cholent. It felt judged.') ] },

{ id: 'red', deep: 1, about: 'hashkafa', q: 'A man at the bus stop offers you a red string for good luck. What do you do?', when: c => c.u.C === undefined || c.u.C > 4 || some(c, 'rational', 'kabbalah'), o: [
  o('🧵', 'I take two. Can\'t hurt', { M: 8.8, B: 3.5 }, { kabbalah: 3, breslov: 2, chasneo: 2, rational: -5 }, 'Now you have twice the string.'),
  o('🧐', 'I ask him how, exactly, the string works', { B: 9.3, M: 1.2, C: 7.8 }, { rational: 7, rambam: 3 }, 'He missed his bus. You both did.'),
  o('🙂', 'I give him ten shekel and say "tizku l\'mitzvos"', { M: 5.8 }, { warm: 2, lit: 1 }, 'You are a good egg.'),
  o('📜', 'I look up whether it is darchei Emori', { B: 4.5, I: 8 }, { halacha: 4, rational: 1 }, 'You looked it up. On a bus bench. I am moved.'),
  o('🎨', 'I ask if he has it in blue', { M: 6, S: 2 }, { chill: 3, arts: 2 }, 'It does now.') ] },

{ id: 'rambam', q: 'The Rambam says one thing here and the opposite there. What do you say?', when: c => (c.u.X ?? 0) < 8.6, o: [
  o('✌️', 'It isn\'t the opposite. There are two different dinim', { B: 10, I: 9.3, M: 2 }, { brisk: 5, lomdus: 3 }, 'Two dinim. There are ALWAYS two dinim.'),
  o('🔬', 'We didn\'t define the idea well enough. Start over', { B: 9, C: 7 }, { rational: 5, rambam: 4, thought: 2 }, 'First we ask: what IS a contradiction?'),
  o('📜', 'Somebody copied it wrong. Check the old manuscripts', { C: 9, B: 6.5, R: 3.5 }, { academic: 5, lib: 2, rambam: 1 }, 'It was a smudge. It is always a smudge.', c => (c.u.R ?? 5) < 8.5),
  o('🍽️', 'Fine, but which one do I actually do?', { B: 2.5 }, { halacha: 5 }, 'Practical. Ask your rav. He will ask his rav.'),
  o('🔥', 'On a deeper level, they are the same', { M: 9.3, B: 3.5 }, { chas: 2, chabad: 2, chasneo: 3, breslov: 2, thought: 1 }, 'Everything is the same on a deeper level. Even lunch.'),
  o('🪞', 'The better question: do I ever contradict myself?', { M: 5, S: 6 }, { mussar: 7 }, 'I need to sit down.') ] },

{ id: 'aleph', q: 'You open a Gemara for the first time. First thought?', when: c => (c.u.X ?? 0) >= 8.6, o: [
  o('🤯', 'Why is the page number a letter?', { X: 9.8 }, { beginner: 2, warm: 2 }, 'And why does it start on page two? We don\'t discuss it.'),
  o('⚖️', 'This is law school with better food', { C: 8, B: 7, M: 3 }, { college: 3, thought: 2, lit: 2, chabad: -2 }, 'The food is not better. I respect the hope.'),
  o('🎶', 'I want to know the tune', { M: 9.3 }, { chabad: 4, sing: 3, chasneo: 3, breslov: 1 }, 'There is a thumb motion too. We will get there.'),
  o('🏛️', 'I would like proof this is all true', { C: 7.5, B: 6.5 }, { leadership: 3, thought: 3, kotel: 1 }, 'Pull up a chair. Pull up nine chairs.'),
  o('🕍', 'My great-grandfather could read this', { M: 6.5, R: 7.8 }, { warm: 2, lit: 1, seph: 1, russian: 3 }, 'So can you. Page two. Let\'s go.'),
  o('🥾', 'Nice! Can we learn it on a hike?', { Z: 9.5 }, { dl: 6, nature: 1 }, 'Yes. You carry the Gemara. I carry the water.', il) ] },

{ id: 'yom', q: c => c.land === 'us' ? 'It is Yom Ha\'atzmaut in America. What do you put on the radio?' : 'It is Yom Ha\'atzmaut. What do you put on the radio?', o: [
  o('🎺', 'Hallel, live, with a full band', { Z: 9.8 }, { dl: 2, hesder: 1.5, mo: 1 }, 'You own a flag cape. Don\'t tell me you don\'t.', c => (c.u.Z ?? 9) > 3),
  o('🍖', 'Israeli pop songs. I am at the barbecue', { Z: 7 }, { chill: 1, mo: .5, gap: 1 }, 'Turn it up. And turn the chicken over.'),
  o('📖', 'Nothing. It is a regular day, and I am learning', { Z: 2.3, R: 9, I: 9 }, { lit: 2 }, 'Then why are you holding a radio?'),
  o('🤐', 'A tape of Tachanun. Loud', { Z: .4, R: 9.8 }, { antiz: 4, brisk: 2 }, 'I heard you from the next building.', c => (c.u.R ?? 8) > 7.5),
  o('🙏', 'One quiet song to say thank You', { Z: 5.3 }, { thought: 1.5 }, 'Short and honest. I liked that.'),
  o('🕊️', 'A talk show: "Israel, it\'s complicated"', { Z: 6.8, R: 2.2, C: 9 }, { lib: 3, egal: 1 }, 'The next caller has a question that is more of a comment.', c => (c.u.R ?? 3) < 7) ] },

{ id: 'aunt', q: 'Aunt Faigy wants to know: what about college?', when: c => (c.u.C ?? 5) > 2, o: [
  o('🏃', 'Wow, Auntie, who made this herring?', { C: 2, R: 9.2 }, { post: 1 }, 'Smooth. She did not notice. She noticed.'),
  o('🌙', 'Yes, at night. In the day I learn', { C: 5.5, R: 8 }, { college: 3, lit: 2 }, 'Two hours of sleep. It is "handled".'),
  o('🏫', 'Of course! I already bought the hoodie', { C: 9.4, R: 5.6 }, { torahumadda: 3, mo: 3, college: 2 }, 'The hoodie is the real acceptance letter.'),
  o('⚙️', 'Engineering. In Israel', { C: 9, Z: 8.5 }, { engineering: 6, college: 3, he: 1 }, 'Your aunt just told six people.', il),
  o('🪖', 'Army first, Auntie', { Z: 9.6, C: 5.5 }, { army: 4, hesder: 3 }, 'She is crying. She is proud. She is making you a plate.', il),
  o('✅', 'Already finished! Now I want to learn Torah', { C: 8, X: 8.5 }, { kiruv: 2.5, college: 2, thought: 1.5 }, 'The degree is on the wall. The wall is proud.') ] },

{ id: 'sliders', kind: 'sliders', q: 'What would you do? Be honest', hint: 'Slide all three', axes: () => ['I', 'S', 'M'] },

// ——— The deep ones. The quiz asks only a few of these: each time, the one that splits your front-runners best (see deepest) ———
{ id: 'POOL' },

{ id: 'leaf', deep: 1, about: 'hashkafa', q: 'You are eating outside. A leaf falls on your pizza. What do you think?', o: [
  o('🍃', 'Wind. Not everything is a message', { M: 1.8, B: 8.3, C: 7.5 }, { rational: 6, rambam: 4, academic: 1 }, 'The Rambam agrees. The leaf has no comment.'),
  o('✨', 'Hashem sent this leaf to this slice, just for me', { M: 9, B: 3.8 }, { chas: 3, chabad: 3, chasneo: 3, breslov: 2, rational: -5 }, 'The Baal Shem Tov says yes. Even which side landed up.'),
  o('🛑', 'This is my third slice. I get the hint', { S: 7, M: 5 }, { mussar: 6, novardok: 2, kelm: 2 }, 'A leaf with good middos.'),
  o('🔎', 'Are there bugs on it? I have to check', { B: 3.5, S: 7 }, { halacha: 6, strict: 1 }, 'Eleven minutes. The pizza is cold. The pizza is kosher.'),
  o('⚖️', 'Did the leaf land on the pizza, or did the pizza catch it?', { B: 9.8, I: 9 }, { lomdus: 4, brisk: 1.5, telz: 1.5 }, 'Nafka minah: who has to say sorry.', c => (c.u.X ?? 0) < 8.6),
  o('🌳', 'A leaf from Eretz Yisrael! I kiss it', { Z: 9.8, M: 7 }, { dl: 4, nature: 3 }, 'There is sauce on your nose now. Holy sauce.', il) ] },

{ id: 'couch', deep: 1, about: 'hashkafa', q: 'You want to buy a blue couch. How do you decide?', o: [
  o('🧓', 'I ask a gadol. He sees what I can\'t', { R: 9.4, C: 2.3 }, { lit: 3, strict: 1, chas: -2 }, 'He said: what is wrong with the old couch?'),
  o('👑', 'I ask my Rebbe for a bracha on it', { R: 9.3, M: 8.6, C: 1.8 }, { chas: 5, chabad: 3 }, 'You left with a bracha, an apple and no couch.'),
  o('📗', 'I ask a rav if it has shatnez. The color is my problem', { R: 6, C: 7.3, B: 5 }, { mo: 4, halacha: 2, gap: 1 }, 'The lab said it is fine. The lab did not love the color.'),
  o('🧠', 'I think. Hashem gave me a brain. It works on couches', { B: 8.4, C: 8, M: 2.5 }, { rational: 6, rambam: 2, college: 1 }, 'A chart of nine couches. I respect the chart.'),
  o('🗳️', 'Everybody who sits on it gets a vote', { R: 2, C: 9 }, { lib: 4, egal: 3, egalish: 2, secular: 1 }, 'It is now a green couch. That is democracy.'),
  o('🪑', 'I decide that I don\'t need a couch', { S: 8, R: 9 }, { mussar: 5, novardok: 5, kelm: 2, small: 1 }, 'You are sitting on a milk crate. You are very free.') ] },

{ id: 'goat', deep: 1, about: 'derech', q: 'The neighbor\'s goat ate your whole cholent. First thought?', when: c => (c.u.X ?? 0) < 8.6, o: [
  o('🧩', 'Does he pay because he was careless, or because it is HIS goat?', { B: 10, I: 9.2 }, { lomdus: 4, brisk: 2, telz: 1.5 }, 'You are hungry, and you have never been happier.'),
  o('📏', 'What are the Rambam\'s exact words about goats?', { B: 8.8, C: 6.5 }, { rambam: 5, rational: 4, brisk: 1 }, 'Every word counts. The goat ate every word.'),
  o('🧮', 'Fine. How much is a bowl of cholent worth?', { B: 3 }, { halacha: 5 }, 'Four dollars. Six with kishke.'),
  o('🪞', 'Why am I so angry about beans?', { M: 5.5, S: 6.5 }, { mussar: 6, slabodka: 1 }, 'The goat did you a favor. Hug the goat.'),
  o('🕯️', 'That goat had a holy spark to fix', { M: 9.4, R: 8 }, { chas: 3, kabbalah: 4, chabad: 1, breslov: 1, rational: -4 }, 'He looked very elevated. He also burped.'),
  o('📜', 'There is a Rashi about this! I love Rashi', { B: 5.5, X: 4 }, { warm: 2, pshat: 3, skills: 2, gap: 1 }, 'Four words long. Three of them are "goat".') ] },

{ id: 'dino', deep: 1, about: 'hashkafa', q: 'You are at a museum. The sign says the dinosaur is millions of years old. You say:', o: [
  o('🔬', 'Sounds right. "Six days" is deeper than a calendar', { C: 9, R: 4.6, B: 7.5 }, { rational: 4, mo: 3, torahumadda: 3, academic: 2, lib: 1 }, 'You read the sign AND the Ramban.'),
  o('📅', 'The sign is wrong. The world is 5,787 years old', { R: 9.5, C: 1.3 }, { chas: 1.5, lit: 1.5, antiz: 1, strict: 1 }, 'You did the math faster than the museum.'),
  o('🎨', 'Hashem could make a world that is already old', { R: 7.6, C: 4.5 }, { thought: 2, kiruv: 2, chabad: 2, gap: 1 }, 'Adam was one day old and he had a beard.'),
  o('🌀', 'It is from one of the worlds before ours', { M: 9.2, B: 4 }, { kabbalah: 5, chas: 2, chasneo: 2, thought: 1 }, 'You said it so quietly. The guard got chills.'),
  o('🍖', 'Never mind that. Was it kosher?', { B: 4.5 }, { halacha: 3, warm: 2, sports: 1, chill: 1 }, 'No split hooves. We are safe.'),
  o('🙋', 'I don\'t know what to say. Who can I ask?', { X: 8.5 }, { beginner: 4, kiruv: 3 }, 'Best answer in the room. Come, I know a guy.') ] },

{ id: 'rent', deep: 1, about: 'hashkafa', q: 'Rent is due. Your wallet has a button in it. What now?', o: [
  o('💼', 'I get a job. That is how Hashem runs the world', { C: 8, R: 6 }, { college: 4, rational: 2, mo: 2, torahumadda: 1 }, 'Rabbi Yishmael is proud of you.'),
  o('✉️', 'I send one email. That is my part. The rest is up to Hashem', { R: 8.8, C: 4.5 }, { lit: 4, warm: 1 }, 'One email. No subject line. Full bitachon.'),
  o('📖', 'I learn more. It will work out', { I: 9.8, R: 9.5, C: .8 }, { elite: 3, post: 2, novardok: 3 }, 'It will. The landlord also needs bitachon.'),
  o('🌲', 'I go to a field and tell Hashem everything', { M: 9.6 }, { breslov: 7, chasneo: 2, nature: 1 }, 'You told Him about the button too. Good.'),
  o('🍞', 'I say Parshas HaMann and light a candle for a tzaddik', { R: 9.4, M: 8, C: 1.5 }, { heimish: 3, chas: 3, yid: 1, seph: 2, rational: -4 }, 'And you put it on your fridge. Next to the bill.'),
  o('🫂', 'My friends pass a hat around', { M: 6.5 }, { warm: 4, small: 2, sing: 1, volunteer: 1 }, 'You got the rent, and eleven invitations for Shabbos.') ] },

{ id: 'moshiach', deep: 1, about: 'hashkafa', q: 'Moshiach comes on Tuesday. What do you do on Monday?', o: [
  o('📖', 'The same thing I did on Sunday. One more blatt', { I: 9.7, R: 9.2 }, { lit: 3, elite: 2, lomdus: 1 }, 'He will find you in the same seat.'),
  o('💃', 'Finally! I already have the banner', { M: 9.4, R: 8.6 }, { chabad: 8 }, 'You have had it in the trunk for years.'),
  o('🏗️', 'Keep building. We started this part already', { Z: 9.9, R: 7 }, { dl: 6, hesder: 3, army: 1 }, 'You brought your own hammer. Rav Kook is smiling.'),
  o('📘', 'Check the Rambam. He says it is a normal Tuesday', { B: 8.6, M: 2 }, { rational: 6, rambam: 5 }, 'No flying. Just no more emails from Bavel.'),
  o('😰', 'Teshuvah. Fast. Very fast', { S: 8, M: 6 }, { mussar: 5, strict: 1 }, 'You called everyone. Even the guy from camp.'),
  o('🎶', 'We stay up all night and sing', { M: 9.5 }, { sing: 4, chas: 2, breslov: 3, chasneo: 2 }, 'You will be asleep when he comes. But smiling.'),
  o('💌', 'Make sure everybody is invited. EVERYBODY', { R: 3, C: 8.5 }, { lib: 4, egal: 3, warm: 1, pastoral: 2 }, 'You made a sign-up sheet for the kugels.') ] },

{ id: 'sefer', deep: 1, about: 'derech', q: 'Rainy Shabbos afternoon. Which book do you grab?', hint: 'Pick up to 2', max: 2, o: [
  o('📕', 'Ketzos HaChoshen', { B: 9.7, I: 9.4 }, { lomdus: 5, telz: 1, elite: 1 }, 'For a nap? No. For a fight.', c => (c.u.X ?? 0) < 8.6),
  o('📘', 'Moreh Nevuchim', { B: 8.5, C: 7.8, M: 2 }, { rational: 6, rambam: 4, thought: 2 }, 'You are perplexed. He wrote it for you.'),
  o('📗', 'Mesillas Yesharim', { S: 6.8 }, { mussar: 6, slabodka: 1, kelm: 1 }, 'Chapter one, again. It is a very good chapter.'),
  o('📙', 'Tanya', { M: 8.8 }, { chabad: 7, chasneo: 1 }, 'You are a beinoni. That is a compliment. Look it up.'),
  o('📓', 'Likutei Moharan', { M: 9.7 }, { breslov: 7, chasneo: 3 }, 'You opened to a random page. It was about you.'),
  o('📔', 'Rav Kook\'s Orot', { Z: 9.8, M: 7.5 }, { dl: 6, hesder: 2, chasneo: 1 }, 'You read one line and looked out the window for an hour.'),
  o('📒', 'Rav Soloveitchik\'s Halakhic Man', { C: 9, B: 8.5, R: 5 }, { torahumadda: 5, mo: 4, thought: 1 }, 'You have it in Hebrew too. And you compared.'),
  o('📚', 'Mishnah Berurah', { B: 3.5, S: 7, R: 8.5 }, { halacha: 5, lit: 1, strict: 1 }, 'You just learned six things you did wrong today.'),
  o('🕯️', 'Ben Ish Chai', { R: 8.4, M: 6.8 }, { seph: 7, kabbalah: 2, halacha: 1 }, 'Halacha, then a story, then a secret. Perfect book.'),
  o('🖼️', 'Whichever one has English', { X: 8.5 }, { beginner: 4, kiruv: 3, gap: 1 }, 'The side in English is also Torah. Sit, sit.') ] },

{ id: 'scooped', deep: 1, about: 'derech', q: 'You had a brilliant idea. Then you see Tosafos said it 800 years ago', when: c => (c.u.X ?? 0) < 8 && some(c, 'lomdus'), o: [
  o('🕺', 'Best day of my life', { M: 6.3 }, { warm: 3, lomdus: 1, small: 1 }, 'You called your mother. She said "who is Tosafos?"'),
  o('🗡️', 'Good. Now I have a question on Tosafos', { B: 9.7, I: 9.7 }, { elite: 5, lomdus: 3, strict: .5 }, 'He has been waiting for you since 1200.'),
  o('🔀', 'We said the same words. We didn\'t mean the same thing', { B: 9.9 }, { brisk: 4, telz: 3, lomdus: 2 }, 'Two dinim in one brilliant idea.'),
  o('🔬', 'Is that really what Tosafos wrote? Let me see the old print', { C: 9, B: 7 }, { academic: 6, mo: 2, lib: 1, torahumadda: 1 }, 'The library opens at nine. You were there at eight.'),
  o('🪞', 'Why did I want it to be mine?', { M: 5, S: 7 }, { mussar: 6, kelm: 2, novardok: 1 }, 'Ouch. I also need to go think now.'),
  o('🏀', 'So Tosafos and I agree. Who wants to play ball?', { S: 3, I: 7 }, { sports: 5, chill: 2, gap: 1 }, 'He would have been a good point guard. Very short comments.') ] },

{ id: 'praise', deep: 1, q: 'Someone says you are an amazing person. What do you do?', when: c => some(c, 'mussar') && (c.u.R ?? 8) > 6.5, o: [
  o('🤴', 'Stand up straight. A person really is a prince', { M: 5 }, { slabodka: 7, mussar: 1.5 }, 'The Alter of Slabodka just fixed your collar.'),
  o('🔨', 'Quick, I go ask for milk in a hardware store', { S: 7.5, R: 9 }, { novardok: 10, mussar: 2 }, 'They laughed at you. Novardok is so proud.'),
  o('🤐', 'Say nothing. Fix my hat. Close the door quietly', { S: 8.4 }, { kelm: 8, mussar: 1.5, strict: 1, quiet: 1 }, 'I didn\'t hear you leave. That is Kelm.'),
  o('🧐', 'What exactly do you mean by "person"?', { B: 9.6 }, { brisk: 4, telz: 4, lomdus: 2 }, 'They only wanted to be nice.'),
  o('😊', 'Say thank you, and say something nice back', { M: 6.5 }, { warm: 5, small: 1 }, 'So healthy. Who raised you?') ] },

{ id: 'month', deep: 1, about: 'derech', q: 'You have one month and one masechta. What is the plan?', when: c => (c.u.X ?? 0) < 8, o: [
  o('🏃', 'Finish it. Then finish it again', { B: 4.2, I: 9 }, { bekius: 7 }, 'You made a siyum. You made it so fast the herring was frozen.'),
  o('🐌', 'Page one. We may never leave page one', { B: 9.8, I: 9.2 }, { lomdus: 4, brisk: 1.5, bekius: -2 }, 'It is a very good page. See you there next month.'),
  o('💎', 'Every Rishon, until the simple meaning is really simple', { B: 6.3, I: 8.8 }, { pshat: 7 }, 'It took you a month to say one clear sentence. A perfect sentence.'),
  o('🍽️', 'From the Gemara to the Shulchan Aruch: what do we do today?', { B: 3.2 }, { halacha: 6 }, 'Now you know what to do. And you know why your uncle is wrong.'),
  o('🔧', 'Learn HOW to learn. Next month I do it without help', { B: 6.5, X: 4 }, { skills: 7 }, 'Give a man a blatt, he learns for a day…'),
  o('🌅', 'Look for the big idea hiding in it', { B: 5, M: 7 }, { thought: 5, chasneo: 1.5, dl: 1 }, 'You found it. It was behind the ox.') ] },

{ id: 'tallis', deep: 1, about: 'derech', q: 'Two men grab one tallis. Each one yells "It\'s all mine!" What do you want to know?', when: c => (c.u.X ?? 0) < 8.6, o: [
  o('✌️', 'If they split it: is that a ruling, or just a doubt?', { B: 10, I: 9.3 }, { brisk: 5, lomdus: 3 }, 'They went home an hour ago. You did not notice.'),
  o('🤔', 'WHY does holding a thing make it yours?', { B: 9.2, I: 9 }, { telz: 7, lomdus: 2, thought: .5 }, 'I am holding my hat. Now I am nervous.'),
  o('🖍️', 'How does Rashi read these exact words?', { B: 6.2, I: 8 }, { pshat: 5, skills: 2.5 }, 'Rashi says it in five words. We need a week for them.'),
  o('🗂️', 'Where else does this come up? I know six places', { B: 5, I: 9.4 }, { bekius: 6, elite: 1.5 }, 'Seven. But six is very nice.'),
  o('⚖️', 'What does a beis din do with them today?', { B: 3, S: 6 }, { halacha: 6 }, 'It gives them a number and a chair. Sit.'),
  o('🪞', 'How did two grown men get to this?', { M: 5.5, S: 6.5 }, { mussar: 6 }, 'It is never about the tallis.'),
  o('🏺', 'Is this line older than the line after it?', { C: 9.2, B: 6 }, { academic: 6, lib: 1, conserv: 1 }, 'You are holding a tiny brush. Of course you are.', c => (c.u.R ?? 5) < 7) ] },

{ id: 'flight', deep: 1, about: 'hashkafa', q: 'Ten hours on a plane. Who do you want in the next seat?', o: [
  o('✂️', 'Rav Chaim of Brisk', { B: 10, R: 9 }, { brisk: 6, lomdus: 2 }, 'He said nine words. You need ten years for them.'),
  o('📚', 'Rav Moshe Feinstein', { R: 8.6, B: 5.5 }, { halacha: 4, lit: 2, pshat: 1 }, 'You brought a list. He answered all of it, and thanked you.'),
  o('🌲', 'The Baal Shem Tov', { M: 9.3 }, { chas: 4, chasneo: 3, breslov: 2, chabad: 1 }, 'The whole plane is singing. Even the pilot.'),
  o('🩺', 'The Rambam', { B: 8.7, C: 7.5, M: 2 }, { rational: 6, rambam: 5 }, 'He told you to eat less salt. Then he explained the universe.'),
  o('🎓', 'Rav Soloveitchik', { C: 9, R: 5.2, B: 8.5 }, { torahumadda: 5, mo: 4 }, 'He quoted Kant and the Beis HaLevi in one breath. You had peanuts.'),
  o('🌄', 'Rav Kook', { Z: 9.8, M: 7.5 }, { dl: 6, chasneo: 1 }, 'He cried when we landed. You also cried.', c => (c.u.Z ?? 9) > 3.5),
  o('🪞', 'Rav Yisrael Salanter', { S: 7, M: 5 }, { mussar: 6 }, 'He gave the armrest to you. You will think about it forever.'),
  o('🕶️', 'Rav Ovadia Yosef', { M: 6.5, R: 8.4 }, { seph: 6, halacha: 2, bekius: 1 }, 'He knows forty sources about airplane food. By heart.'),
  o('✊', 'Rabbi Heschel', { R: 1.8, C: 9, M: 7 }, { lib: 3, conserv: 3, plural: 2, egal: 1 }, 'He looked out the window and said "wow". For ten hours.', c => (c.u.R ?? 5) < 6) ] },

{ id: 'neighbor', deep: 1, about: 'hashkafa', q: 'Your neighbor doesn\'t keep Shabbos. He invites you for Friday night. You say:', o: [
  o('🍲', '"No, no. You come to ME. There is kugel"', { M: 7, X: 6 }, { kiruv: 4, warm: 3, chabad: 3 }, 'He came. He took kugel home. He is coming next week.'),
  o('🙏', '"That is so kind! I can\'t, but thank you"', { R: 9, S: 6.5 }, { lit: 3 }, 'You sent a cake. A very good cake.'),
  o('🥡', '"Sure! I will bring my own food"', { R: 5.5, C: 7.8 }, { mo: 4, gap: 1 }, 'You came with four pans. You fed the whole table.'),
  o('🤗', '"Of course, brother! We are one family"', { Z: 9.6, R: 7 }, { dl: 4, hesder: 2 }, 'You sang together until one. In the wrong key, together.', c => (c.u.Z ?? 9) > 5),
  o('🍷', '"Yes! I\'ll bring wine and a good argument"', { R: 1.8, C: 9 }, { plural: 4, lib: 3, secular: 1 }, 'You both won.', c => (c.u.R ?? 5) < 7),
  o('🏘️', '"Which neighbor? My whole street is my cousins"', { R: 9.8, C: 1 }, { chas: 3, yid: 2, heimish: 2, antiz: 1 }, 'And they are all outside right now. All of them.') ] },

{ id: 'shakespeare', deep: 1, about: 'hashkafa', q: 'Can you learn something about life from Shakespeare?', o: [
  o('🎭', 'Yes. Truth is truth, whoever says it', { C: 9.3, R: 5 }, { torahumadda: 5, mo: 3, academic: 1 }, 'You quoted Hamlet at a sheva brachos. It worked!'),
  o('📜', 'Maybe. But the Torah already has it, and better', { C: 3.8, R: 8.8 }, { lit: 3 }, 'Hafoch bah. Also, his plays are long.'),
  o('📝', 'I can pass the test on him. That is all', { C: 5.6, R: 8 }, { college: 4, lit: 1.5 }, 'You got an A. You remember nothing. Perfect.'),
  o('✨', 'Yes. There is a holy spark in there somewhere', { M: 8.8, C: 6 }, { chasneo: 4, breslov: 1, chabad: 1, arts: 1 }, 'You found it in act three. Next to the skull.'),
  o('📐', 'Only if what he says makes sense', { B: 8.8, M: 2 }, { rational: 6, rambam: 3 }, 'You sent it back with corrections.'),
  o('❓', 'Who?', { C: .5, R: 9.7 }, { yid: 2, chas: 2, antiz: 1 }, 'A shadchan from London. Don\'t worry about it.'),
  o('🎨', 'Yes. I put him on the same page as the Gemara', { R: 1.6, C: 9.6 }, { lib: 3, arts: 3, secular: 2, plural: 1 }, 'They are arguing. Shakespeare is losing.', c => (c.u.R ?? 5) < 6) ] },

{ id: 'chumra', deep: 1, about: 'hashkafa', q: 'A Shabbos question. One opinion is strict, one is easy. What do you do?', o: [
  o('🧱', 'Strict. I want to be right for everybody', { S: 8.6, R: 9.3 }, { strict: 4, brisk: 3 }, 'You are sitting in the dark. You are very sure.'),
  o('📘', 'Whatever the Mishnah Berurah says', { S: 6.8, R: 8.7, B: 4 }, { halacha: 4, lit: 2 }, 'He also brings both opinions. Turn the page.'),
  o('👴', 'What my father did, and his father', { R: 9.6, C: 1.5 }, { chas: 3, heimish: 2, yid: 1.5, antiz: 1 }, 'And his father asked his mother.'),
  o('🌞', 'Easy, if it is solid. That takes a bigger talmid chacham', { S: 3.8, B: 4 }, { seph: 5, halacha: 2, warm: 1 }, 'Koach d\'heteira! Rav Ovadia is smiling.'),
  o('🧠', 'I learn both, and see which one makes sense', { B: 8.6, C: 7 }, { rational: 4, mo: 2, lomdus: 1 }, 'You finished on Tuesday. It was a Shabbos question.'),
  o('🤝', 'The one that lets everybody join in', { R: 2, S: 1.8 }, { lib: 4, pastoral: 2, egal: 2 }, 'Everybody joined. We need more chairs.', c => (c.u.R ?? 5) < 7),
  o('📞', 'I call my rav. That is why I have one', { S: 5, X: 5 }, { warm: 3, gap: 1.5, small: 1 }, 'He knew it was you before he picked up.') ] },

{ id: 'geulah', deep: 1, about: 'hashkafa', q: 'You see a train full of people in the middle of Yerushalayim. What do you think?', when: c => c.land !== 'us' || some(c, 'dl', 'mo', 'antiz'), o: [
  o('🚆', 'The Geulah has a train station. I might cry', { Z: 10, R: 7.6 }, { dl: 6, hesder: 1.5 }, 'You missed your stop. You were saying Hallel.'),
  o('🤞', 'Maybe this is the start. It also needs more seats', { Z: 8.5, C: 7.6, R: 5.2 }, { mo: 4, hesder: 2, torahumadda: 1 }, 'A dreamer who reads the budget. We need you.'),
  o('🎁', 'A big kindness from Hashem. Let\'s not use big words', { Z: 5, R: 8.4 }, { lit: 3, warm: 1 }, 'You said thank You and moved to the back.'),
  o('🙈', 'Only Moshiach brings the Geulah. I will walk', { Z: .6, R: 9.8 }, { antiz: 6, chas: 1, brisk: 1 }, 'It is uphill. You are proud. You are sweating.'),
  o('🎧', 'Every kind of Jew in one car, and nobody is fighting', { Z: 7.4, R: 2.4 }, { plural: 4, lib: 2.5, secular: 2 }, 'Wait for the next stop.', c => (c.u.R ?? 5) < 7),
  o('🪑', 'A free seat! I can learn until the last stop', { I: 9.5, Z: 2.5, R: 9.2 }, { lit: 2, lomdus: 2, elite: 1 }, 'You rode back and forth four times. Great day.') ] },

// ——— these depend on who is in front right now ———
{ id: 'tish', q: 'What does a perfect tish sound like?', when: c => lead(c, 'chas'), o: [
  o('🎼', 'Singing! Forty nigunim before the soup', { M: 9.2 }, { sing: 4 }, 'The soup is cold. Nobody minds.'),
  o('⏱️', 'A clock. The Rebbe starts at exactly 9:00:00', { S: 9.3, B: 6.5 }, { lomdus: 3, strict: 2, sing: -2 }, 'You were there at 8:59:30. Late.'),
  o('📢', 'LOUD', { M: 9.2 }, { loud: 8 }, 'WHAT?'),
  o('🤫', 'Quiet and deep', { M: 8, B: 5.6 }, { quiet: 7, thought: 2 }, 'You nodded. I understood everything.'),
  o('🛡️', 'Just like it did in 1840', { R: 10, Z: 0, C: .3, S: 9 }, { antiz: 5, strict: 2 }, 'The light bulb was a hard year.'),
  o('🧥', 'Small. The Rebbe says hello to me by name', { M: 8 }, { small: 6, big: -4 }, 'He does. He asked why you were late.') ] },

{ id: 'yiddish', q: 'Quick: how is your Yiddish?', when: c => some(c, 'yid') && lead(c, 'chas', 'breslov'), o: [
  o('👶', 'I dream in it', { Z: 1 }, { yid: 4 }, 'Nu, zeier gut.'),
  o('🥯', 'I can order and complain', {}, { yid: 1 }, 'That is 90% of the language.'),
  o('🫥', 'I nod and laugh when others laugh', { C: 4 }, { yid: -4 }, 'They were laughing at you. With love.') ] },

{ id: 'shlichus', q: 'Mazal tov, you are being sent on shlichus! Where to?', when: c => lead(c, 'chabad'), o: [
  o('🏠', 'I never leave 770', {}, { big: 3, sing: 2, beach: -2 }, 'Your mail goes there. Your mail has always gone there.', us),
  o('🌴', 'Somewhere with palm trees and lost Israelis', { C: 3 }, { beach: 6 }, 'You will meet all nine million of them.', us),
  o('🍊', 'An orange grove with four hundred cousins', { Z: 5.5 }, { big: 3, nature: 3 }, 'Pack light. Bring a fork.', il),
  o('🌫️', 'A misty mountain full of artists', { M: 9.7 }, { kabbalah: 4, nature: 2, chasneo: 2 }, 'Half of them will offer you clay.', il),
  o('🏛️', 'Old Jerusalem, small and serious', { S: 6.5, B: 5.5 }, { small: 5, big: -3 }, 'A Chabadnik with a quiet voice. A collector\'s item.', il),
  o('🎒', 'Wherever people have a lot of questions', { X: 9.3, C: 6 }, { beginner: 5, kiruv: 4, warm: 2 }, 'They have so many questions. So did you.'),
  o('📏', 'Wherever things start on time', { S: 7 }, { strict: 5 }, 'In Chabad? I will make some calls.') ] },

{ id: 'shiur', q: 'You lost your keys! What is your first thought?', when: c => lead(c, 'lit') && !lead(c, 'beginner'), o: [
  o('🔪', 'What does "lost" mean? Give me three hours', { B: 9.6, I: 9.3 }, { lomdus: 4, brisk: 2 }, 'The keys are in your hand. You are not ready to hear that.'),
  o('💔', 'Why am I a person who loses keys?', { M: 5.2, S: 7 }, { mussar: 6 }, 'You are a wonderful person who loses keys. Hug?'),
  o('⚖️', 'Is there a siman on them? Then the finder has to give them back', { B: 4.5 }, { halacha: 6 }, 'Two simanim and a witness. Then you may drive.'),
  o('🌌', 'What is Hashem locking me out of?', { M: 6, C: 5 }, { thought: 6 }, 'A beautiful thought. You are still locked out.'),
  o('🫂', 'My friends will help me look. Then we get pizza', { M: 6, S: 4, X: 4.5 }, { warm: 5, small: 3 }, 'The keys were in the pizza box. Worth it.'),
  o('🏟️', 'Klap on the bimah! Three hundred people. Somebody saw them', { S: 3.5 }, { big: 6, small: -4 }, 'Eleven people found keys. None are yours.') ] },

{ id: 'getin', q: 'The best steakhouse in town is full. How do you get in?', when: c => lead(c, 'lit') && (c.u.I ?? 0) > 7.4 && !lead(c, 'beginner'), o: [
  o('🚪', 'I stand by the door for a month. He will see I am serious', { I: 9.7, R: 9.6 }, { elite: 5, brisk: 5 }, 'He knows you are there. That is the test. Also, wear a coat.'),
  o('🧠', 'I learn the whole menu by heart, to impress the owner', { I: 9.3 }, { elite: 3, lomdus: 1.5 }, 'The waiter asked you about the first line. Only the first line.'),
  o('📞', 'My uncle calls the owner\'s brother-in-law', { R: 8.8 }, { heimish: 5, big: 1.5 }, 'You have a table, a discount and three new cousins.'),
  o('📝', 'I book online, like a normal person', { C: 5.5 }, { gap: 2, college: 2, elite: -3 }, 'There is a website? Nobody told me there is a website.'),
  o('🤷', 'I don\'t. It wasn\'t bashert. Falafel?', { M: 5.8 }, { warm: 3, small: 1.5, elite: -4 }, 'That was so healthy I got nervous.') ] },

{ id: 'army', q: 'Your Israeli cousin asks: "So, what about the army?"', when: c => c.land !== 'us' && lead(c, 'hesder', 'dl', 'army') && (c.u.Z ?? 0) > 6.5, o: [
  o('🪖', 'Army AND learning. That is the whole point', { Z: 9.7 }, { hesder: 4, army: 4, gap: -1 }, 'Your Gemara has a camo cover. Of course it does.'),
  o('💪', 'Yes! And I want to lead', { Z: 9.9, S: 6 }, { army: 3, leadership: 5, strict: 3, big: 1 }, 'You are doing push-ups right now, aren\'t you.'),
  o('📚', 'Years of learning first. The country needs that too', { I: 9, Z: 9.6, R: 8 }, { dl: 4, post: 4, army: -2 }, 'Rav Kook just smiled somewhere.'),
  o('✈️', 'I am only here for the year. I bring the soldiers pizza', { Z: 8, C: 7 }, { gap: 5, army: -4, he: -4 }, 'You will also bring back eleven bags of Bamba.') ] },

{ id: 'terrain', q: 'You open the curtains. What do you hope to see?', when: c => c.land !== 'us' && some(c, 'hesder', 'dl', 'chasneo') && (c.u.Z ?? 0) > 6, o: [
  o('🏜️', 'Desert, forever', {}, { 'r:south': 5, nature: 1 }, 'That is not a mirage. That is the bus. It left.'),
  o('🏔️', 'Green mountains up north', {}, { 'r:north': 5, nature: 1 }, 'Bring a sweater. Bring your friend\'s sweater.'),
  o('🌊', 'The sea', {}, { beach: 6 }, 'Ahh. Very spiritual. Very sandy.'),
  o('🫒', 'Hills straight out of Bereishis', {}, { 'r:judea': 4, 'r:shomron': 4 }, 'Avraham walked there. Uphill. You will too.'),
  o('🏙️', 'City lights and a shawarma place', { C: 6.5 }, { 'r:center': 4, 'r:jlm': 2, college: 1 }, 'The shawarma guy will learn your name first.'),
  o('🕍', 'The Kotel, obviously', {}, { kotel: 6, 'r:jlm': 2 }, 'Everyone will want to be your friend on Shavuos.') ] },

{ id: 'soul', q: 'Your soul is hungry. What do you feed it?', when: c => some(c, 'chasneo', 'arts', 'breslov', 'kabbalah') && (c.u.M ?? 0) > 6.6, o: [
  o('🌲', 'A walk in the forest, talking to Hashem out loud', { M: 9.8 }, { breslov: 5, nature: 2, chasneo: 1 }, 'The forest says "same".'),
  o('📓', 'Chassidus and a philosophy book, side by side', { C: 6.5, M: 8.2 }, { chasneo: 3, thought: 4 }, 'You underlined both. In the same pen.'),
  o('🪕', 'Music, art and a friendly dog', { M: 8.6, S: 1.5 }, { arts: 5, chill: 3, sing: 1 }, 'The dog is named Shabbos.'),
  o('🔯', 'Secrets of the universe', { M: 9.7, B: 2.5 }, { kabbalah: 6 }, 'I would tell you, but you are under forty.'),
  o('☕', 'Honestly? A nap and a good friend', { M: 6.5 }, { warm: 4, chill: 2 }, 'In that order.') ] },

{ id: 'gapyear', q: 'Which photo is your lock screen?', when: c => lead(c, 'gap', 'mo') && c.land !== 'us', o: [
  o('📈', 'A chart I made. It is about one Tosafos', { I: 8.6, B: 7.8, X: 2.5 }, { lomdus: 4 }, 'The chart has a legend. The legend has a source.'),
  o('⛰️', 'Me and forty friends with one sunburn', { S: 3 }, { nature: 3, sports: 3, warm: 1 }, 'It was one sunburn, but it was ALL of you.'),
  o('🎶', 'Me crying at a kumzitz. Happy crying', { M: 8 }, { sing: 5, warm: 2 }, 'It was the same song all three times.'),
  o('💭', 'A wall. I stared at it for two hours and had a big idea', { C: 7.8, B: 7 }, { thought: 5, small: 1.5, rational: 1 }, 'And? What was the idea? You can\'t stop there!'),
  o('🚑', 'Me in a volunteer vest', { X: 6 }, { volunteer: 6 }, 'You kept the vest. You wear the vest.'),
  o('📕', 'Me standing where David stood, holding a map', { Z: 8.5 }, { tanach: 6 }, 'David stood HERE. Move over.') ] },

{ id: 'yutrack', q: 'Where are you in ten years?', when: c => us(c) && c.land === 'us' && some(c, 'college', 'mo') && (c.u.C ?? 0) > 5, o: [
  o('🧪', 'Teaching Torah and philosophy in the same class', { C: 9.4, R: 5.5 }, { torahumadda: 5, mo: 2 }, 'The class is full. They all have questions. Good luck.'),
  o('💼', 'In an office, with a Gemara in the top drawer', { C: 8, R: 7.4 }, { college: 4, lit: 2 }, 'I just heard a shadchan drop a phone.'),
  o('🧠', 'Still asking everyone "but does that make sense?"', { B: 9, C: 7.5, M: 1.5 }, { rational: 6, rambam: 3 }, 'Does it? Now I am not sure either.'),
  o('🎙️', 'Running a shul, and every meeting in it', { R: 4 }, { semicha: 4, pastoral: 5, teach: 3, lib: 1 }, 'Then I hope you like meetings about the roof.'),
  o('🌆', 'In a quiet town with a big backyard', { C: 5.8, R: 8.2 }, { small: 2, warm: 2, 'r:oot': 4 }, 'Quiet! With a parking lot!') ] },

{ id: 'shuk', q: 'Selichot at 4:30 a.m. What is yours like?', when: c => lead(c, 'seph') || (c.T.seph || 0) >= 8, o: [
  o('📯', 'Like a stadium. The neighbors know the words', { M: 7.8 }, { warm: 3, big: 2 }, 'The neighbors are Ashkenazi. They are getting better.'),
  o('🔤', 'Perfect. Every shva na in its place', { S: 7 }, { dikduk: 8, strict: 1 }, 'You winced at someone\'s kamatz. I saw it.'),
  o('📚', 'Short, because Maran says so, and here is where', { B: 4 }, { halacha: 5 }, 'You brought the sefer. To Selichot.'),
  o('🔯', 'Slow, with kavanot nobody else can see', { M: 9.7 }, { kabbalah: 7 }, 'The first word took eleven minutes.'),
  o('🏍️', 'New to me, but I sing the loudest', { X: 7 }, { kiruv: 5, beginner: 3 }, 'His motorcycle helmet is saving your seat.'),
  o('🎓', 'Beautiful. Then we explain it all in English', { C: 6.5, Z: 7.8 }, { gap: 5, he: -4 }, 'You explained it to the taxi driver too.', il),
  o('🗽', 'Early! It is Brooklyn. I need parking', { C: 3.5 }, { 'r:nyc': 4 }, 'You found parking? Never move that car.', us) ] },

{ id: 'mechitza', q: 'You are starting a minyan. What is the one big rule?', when: c => some(c, 'egal', 'secular') || lead(c, 'lib'), o: [
  o('⚖️', 'Men and women do everything, the same', { R: 1.2 }, { egal: 5 }, 'Now everybody is responsible for the kugel.'),
  o('🪟', 'As open as Orthodox halacha allows', { R: 3 }, { lib: 3, mo: 3, egal: -2, pastoral: 2 }, 'You checked every door. Twice.'),
  o('🎵', 'Everybody sings. In harmony', { M: 8 }, { sing: 5, egal: 1 }, 'The altos have a WhatsApp group.'),
  o('🏳️‍🌈', 'Come exactly as you are', { R: .5, M: 7 }, { small: 3, arts: 3, egal: 3 }, 'They came. In pajamas. A rule is a rule.'),
  o('📚', 'Keep it short. We have texts to study', { C: 9, M: 5 }, { thought: 4, academic: 3, egalish: 3 }, 'We need a tenth. You are holding a book. Close enough.'),
  o('🌊', 'No davening. We talk, on the beach', { R: 0, C: 9.5 }, { secular: 8, beach: 2, volunteer: 1 }, 'Someone brought a Bialik poem and a watermelon.', il) ] },

// three for the open end of the map: they tell the movements apart without naming one
{ id: 'newrule', q: 'Your shul needs a new rule about phones. Who decides?', when: open, o: [
  o('📜', 'A committee writes a teshuvah. A second committee disagrees', { R: 1.8, S: 3 }, { conserv: 6 }, 'Both papers passed. Nobody knows about the phones.'),
  o('🙋', 'Learn about it, then each person chooses', { R: .6 }, { reform: 6 }, 'You chose. Your phone is ringing.'),
  o('🗳️', 'We vote. The past gets a vote too, not a veto', { R: .4 }, { recon: 7 }, 'The past voted no. It does not like the ringtone.'),
  o('🧘', 'We breathe together until we know', { M: 9.5 }, { renewal: 7 }, 'It has been an hour. I feel wonderful. What was the question?'),
  o('🍲', 'Invite one of each kind of Jew. Feed them. Wait', { R: 1.4 }, { plural: 6 }, 'No rule yet. But the soup got a standing ovation.'),
  o('📖', 'Ask a rav. A brave one', { R: 3.3 }, { mo: 4, halacha: 2, conserv: -1 }, 'He said yes. He also moved apartments.'),
  o('📱', 'What shul? We meet at a café', { R: 0 }, { secular: 7 }, 'The café has a rule about phones, too.') ] },

{ id: 'friday', q: 'Friday night, everyone is here. What is still missing?', when: open, o: [
  o('🎸', 'A guitar, and the one with the clap', { M: 7.5, R: .6 }, { reform: 5, sing: 1 }, 'You clapped on the wrong beat. With great feeling.'),
  o('🎼', 'The right nusach. And page numbers, every two minutes', { S: 3, R: 1.8 }, { conserv: 5 }, 'Page 142. We are still on page 142.'),
  o('🪘', 'A drum, and shoes are optional', { M: 9.7 }, { renewal: 6, arts: 1 }, 'I found nine shoes. I am worried about the nine.'),
  o('📝', 'A poem in Hebrew', { Z: 7.5 }, { secular: 4, arts: 3, he: 1 }, 'It was about the sea. It is always about the sea.'),
  o('🎶', 'Nothing. Just voices, in four parts', { M: 8 }, { sing: 4, egal: 2 }, 'The table is humming too.'),
  o('🤟', 'Somebody signing the words, so everyone can follow', { M: 7 }, { deaf: 7, volunteer: 1 }, 'I learned "Shabbat shalom" with my hands. And "more kugel".'),
  o('🤝', 'The neighbor who says he is "not religious"', { X: 6 }, { plural: 4, volunteer: 1 }, 'He came. He knew every song.') ] },

{ id: 'phone2am', q: 'Your phone rings at 2 a.m. Who is it?', when: open, o: [
  o('🏥', 'A family in the hospital. They want me there', { M: 7 }, { semicha: 3, pastoral: 4 }, 'You already have your shoes on. I like you.'),
  o('🎓', 'A professor. She found a comma in an old manuscript', { C: 9.7 }, { academic: 5 }, 'It was a crumb. You are both writing a paper on it.'),
  o('🎨', 'A painter with an idea about Bereishis', { C: 9 }, { arts: 5 }, 'The idea is a very big fish.'),
  o('🧺', 'A neighbor. The food drive has 400 potatoes and no van', {}, { volunteer: 5, leadership: 2 }, 'You have a van now. It smells like potato.'),
  o('🏕️', 'My army friends. They are making coffee on a hill', { Z: 8.8 }, { army: 4, nature: 3 }, 'You went. In pajamas. The coffee was mud.'),
  o('🤔', 'My friend, who can\'t sleep because of free will', {}, { thought: 5 }, 'He chose to call you. Or did he?') ] },

{ id: 'hebrew', q: 'How is your Hebrew?', when: c => c.land !== 'us' && some(c, 'he') && !lead(c, 'yid'), o: [
  o('🗣️', 'I argue with taxi drivers and win', {}, { he: 4 }, 'Nobody wins. But I respect it.'),
  o('📖', 'I read fine. I speak like the Mishnah', {}, { he: 1 }, 'You asked for a bus in Aramaic.'),
  o('🥙', '"Ani rotzeh… laffa"', { X: 5 }, { he: -5, gap: 1.5 }, 'A complete sentence. A complete meal.') ] },

// three more, about whatever the front-runners still disagree on
{ id: 'sliders2', kind: 'sliders', q: 'Three more. What would you do?', hint: 'Slide all three', axes: c => {
  const rs = c.rank.slice(0, 20);
  return ['R', 'Z', 'C', 'B', 'X'].map(k => [k, AXIS_W[k] * Math.sqrt(spread(rs, r => r.y.v[k])) / (1 + .12 * (c.d[k] || 0))]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]); } },

{ id: 'where', q: 'Where do you get off the train?', when: c => c.regions.length > 1 && !c.done('terrain'), o: [
  ['nyc', '🚇', 'New York City. I need noise', 'You asked for noise. It is a leaf blower.'],
  ['nj', '🛣️', 'New Jersey. Lakewood is a lifestyle', 'Turn left. No, you can\'t turn left.'],
  ['monsey', '🏡', 'Monsey and up. Trees, but heimish trees', 'Even the squirrels say "gut Shabbos".'],
  ['li', '🏖️', 'Five Towns or Far Rockaway', 'You will never be far from sushi.'],
  ['oot', '🌽', 'Out of town! People say hello there', 'They do say hello. And then you have to talk.'],
  ['jlm', '🕍', 'Yerushalayim. Nothing else counts', 'Uphill both ways. Worth it.'],
  ['bb', '🧃', 'Bnei Brak. Real life, real prices', 'You can get a cheese Danish at 3 a.m. That is civilization.'],
  ['judea', '🫒', 'Gush and the Judean hills', 'Hitchhiking counts as a social life.'],
  ['shomron', '⛺', 'The Shomron, on a windy hill', 'The wind also has a kippah.'],
  ['north', '🌿', 'Up north, in the green', 'You own a sweater now.'],
  ['south', '🐪', 'The Negev and the south', 'It is a dry heat. So is second seder.'],
  ['center', '🚆', 'The center, near a train', 'The train is late. Say Tehillim.']
 ].map(([r, e, t, say]) => o(e, t, {}, { ['r:' + r]: 5 }, say, c => c.regions.includes(r))) },

{ id: 'chavrusa', kind: 'swipe', q: 'Chavrusa speed dating', hint: 'These six were picked for you. Yes or no?', n: 6 },
];

// Chavrusa cards. The quiz deals the six that split your front-runners best.
const CARDS = [
  ['brisk', 'Shloimy, 22', 'Has not spoken since Sunday. He is thinking. About one word.', { brisk: 3, lomdus: 2, rational: -.5 }],
  ['bekius', 'Yanky, 22', 'Finishes a masechta the way you finish a bag of chips. Wants to race.', { bekius: 4 }],
  ['pshat', 'Meir, 23', '"Stop. Read it again. What does it SAY?" He is right every time. It is annoying.', { pshat: 4 }],
  ['skills', 'Dovi, 20', 'Will not tell you what the word means. Hands you the dictionary. Smiles.', { skills: 4 }],
  ['mussar', 'Yehoshua, 24', 'Asked himself a hard question in 2023. Still working on it. You\'re next.', { mussar: 3 }],
  ['sing', 'Eitan, 19', 'Learns with a guitar on his lap. The guitar is in tune. He says it learns too.', { sing: 3, chasneo: 1, arts: 1 }],
  ['halacha', 'Naftali, 23', 'Knows which bracha to make on a Pringle, and why you were wrong.', { halacha: 3 }],
  ['thought', 'Gavi, 20', 'Two lines of Gemara, then "but what IS a cow, really?"', { thought: 2.5, rational: 2 }],
  ['sports', 'Moish, 19', 'Brings a basketball to learning "just to hold". Three-point average: excellent.', { sports: 3, warm: 1 }],
  ['army', 'Itamar, 21', 'Falls asleep in ten seconds, anywhere, in boots. Finishes the daf anyway.', { army: 3, hesder: 1 }],
  ['big', 'Forty Dovids', 'You will never find the same Dovid twice. The room holds a thousand.', { big: 3, small: -3 }],
  ['small', 'Everyone (11 guys)', 'All of them fit at one table. They noticed you were out sick. They made soup.', { small: 3, big: -3 }],
  ['strict', 'Yossel, 21', 'Has a timer for his timer. Has never been late, or relaxed.', { strict: 3, chill: -2 }],
  ['chill', 'Ari, 19', '"Let\'s learn at nine-ish." It is eleven. He brought you an iced coffee.', { chill: 3, strict: -2 }],
  ['college', 'Jeremy, 21', 'Holds an organic chemistry book inside his Gemara. Or the other way around.', { college: 3, torahumadda: 1 }],
  ['nature', 'Noam, 20', 'Learns outside. A goat ate his Tosafos. He forgave the goat.', { nature: 3, arts: .5 }],
  ['kabbalah', 'Reb Zushe, age unclear', 'Told you your name before you said it. Drinks tea. Never blinks.', { kabbalah: 3, breslov: 1.5 }],
  ['tanach', 'Elisha, 19', 'Has found a chiasm. It is always a chiasm. This one is actually a chiasm.', { tanach: 3 }],
  ['volunteer', 'Benny, 20', 'Late to learn with you because he was delivering food to a widow. You can\'t even be mad.', { volunteer: 3 }],
  ['egal', 'Rachel, 27', 'Will learn with anyone, footnotes everything, and brought a babka.', { egal: 3, lib: 1.5 }],
  ['renewal', 'Reb Barry, 58', 'Brought a drum to the silent part. Says the drum was being silent.', { renewal: 4, arts: 1, sing: .5 }],
  ['plural', 'Gil and Yossi, 25', 'One keeps Shabbos and one drives on it. They have shared one Gemara since the army.', { plural: 4 }],
  ['beginner', 'Tyler, 26', 'Was a drummer until March. Asks the question everyone else is too scared to ask.', { beginner: 3, kiruv: 1.5 }],
  ['heimish', 'Chaim Yida, 22', 'Says "geshmak" forty times an hour. Somehow every time is different.', { heimish: 3, yid: 1.5, chas: 1 }],
  ['post', 'Reb Aryeh, 41', 'Same seat for nineteen years. The seat is named after him.', { post: 3, gap: -2 }],
  ['kotel', 'Yaakov, 19', 'Does "quick" trips to the Kotel. He has been gone since Tuesday.', { kotel: 3 }],
  ['elite', 'Refoel, 20', 'Knows Shas. Will tell you he doesn\'t. Will prove that he does.', { elite: 3, beginner: -1.5 }],
];

// This or that. After every answer, the one that best separates your front-runners comes next.
const D = (id, a, av, ag, b, bv, bg) => ({ id, a: o('', a, av, ag), b: o('', b, bv, bg) });
const DUELS = [
  D('size', 'A thousand guys and a roar', {}, { big: 4, small: -2 }, 'Everybody fits in one van', {}, { small: 4, big: -2 }),
  D('mussar', 'Work on my middos', {}, { mussar: 4 }, 'Work on my Ketzos', { B: 9 }, { lomdus: 3, mussar: -1.5 }),
  D('halacha', 'Tell me what to do', { B: 3.5 }, { halacha: 4 }, 'Tell me why', { B: 8 }, { thought: 3, lomdus: 1 }),
  D('rules', 'A loud bell at 7:00 sharp', { S: 8.8 }, { strict: 3, chill: -2 }, '"Come when you can, tzaddik"', { S: 2.5 }, { chill: 3, warm: 2, strict: -2 }),
  D('music', 'Three songs at every meal', { M: 8.5 }, { sing: 4 }, 'Three vorts at every meal', { M: 3.8 }, { lomdus: 1.5, sing: -2, thought: 1 }),
  D('beach', 'Ocean breeze', {}, { beach: 5 }, 'I burn easily', {}, { beach: -4 }),
  D('nature', 'Trees and silence', {}, { nature: 4 }, 'Pizza and traffic', {}, { nature: -3, big: 1 }),
  D('rational', 'If it can\'t be explained, I\'m out', { M: 1.5, B: 9 }, { rational: 5, rambam: 2 }, 'If it CAN be explained, it isn\'t deep', { M: 9 }, { rational: -5, kabbalah: 2, chasneo: 2 }),
  D('zion', 'Flag on the wall', { Z: 9.5 }, { dl: 2 }, 'Gedolim cards on the wall', { Z: 2, R: 9.3 }, { dl: -2, lit: 1 }),
  D('pace', 'A hundred pages, once', { B: 4 }, { bekius: 4 }, 'One page, a hundred times', { B: 9 }, { lomdus: 2, bekius: -3 }),
  D('why', 'WHAT is the halacha made of?', { B: 9.8 }, { brisk: 4, telz: -2 }, 'WHY is it the halacha?', { B: 8.8 }, { telz: 4, thought: 1.5, brisk: -2 }),
  D('pshat', 'The simple meaning', { B: 5.8 }, { pshat: 4, skills: 1 }, 'The brilliant meaning', { B: 9.3 }, { lomdus: 2, elite: 1, pshat: -2 }),
  D('fish', 'Teach me how to fish', { X: 4.5 }, { skills: 4 }, 'I came for the fish', {}, { skills: -3, warm: .5 }),
  D('modern', 'I have seen the movie', { C: 8, R: 6 }, { college: 1 }, 'What movie?', { C: 1, R: 9.5 }, {}),
  D('elite', 'Throw me in the deep end', { X: .8, I: 9.6 }, { elite: 3 }, 'The shallow end has nicer people', { X: 5.5 }, { warm: 3, elite: -3 }),
  D('stay', 'Ten quiet years', { I: 9 }, { post: 3, gap: -2 }, 'One amazing year', {}, { gap: 3, post: -2 }),
  D('people', 'I want to go teach the world', {}, { teach: 4, volunteer: 2, leadership: 2, pastoral: 1.5 }, 'The world can come to me', { I: 9 }, { teach: -2, lomdus: 1 }),
  D('rk', 'Rav Kook makes me cry', { Z: 9.8, M: 7.5 }, { dl: 4 }, 'Rav Soloveitchik makes me think', { B: 8.5, C: 8 }, { mo: 3, lomdus: 2, dl: -1.5 }),
  D('chasneo', 'Chassidus in sandals', { M: 9 }, { chasneo: 4, arts: 1.5 }, 'Gemara in shoes', { M: 4 }, { chasneo: -3, lomdus: 1.5 }),
  D('kotel', 'Five minutes from the Kotel', {}, { kotel: 4 }, 'Five minutes from a real supermarket', {}, { kotel: -3 }),
  D('hands', 'Give me a job to do', {}, { volunteer: 4, army: 1 }, 'Give me a Gemara and a chair', { I: 8.8 }, { volunteer: -2 }),
  D('sports', 'A sefer, then basketball', { S: 4 }, { sports: 4 }, 'A sefer, then another sefer', { I: 9.2 }, { sports: -3 }),
  D('heimish', 'Kugel is a food group', { C: 2.5 }, { heimish: 4, yid: 1.5 }, 'Sushi is a food group', { C: 6.5 }, { heimish: -2, yid: -1.5 }),
  D('tanach', 'Tanach with a map', {}, { tanach: 4 }, 'Gemara with a headache', { B: 8 }, { lomdus: 2, tanach: -1.5 }),
  D('old', 'Meah Shearim in the rain', { R: 9.8, M: 9 }, { breslov: 3, antiz: 1.5, small: .5 }, 'A new building with an elevator', { C: 2 }, { big: 2, breslov: -2 }),
  D('hebrew', 'All in Hebrew, bring it on', {}, { he: 3 }, 'English please, I have big thoughts', {}, { he: -3 }),
];
const DUEL_N = 3, BLIND_N = 2, DEEP_N = 6;
const TURNS = ['derech', 'hashkafa', 'hashkafa', 'derech', 'hashkafa', null];
const DUEL_Q = ['This or that?', 'Quick! No thinking', 'Last one like this, bli neder'];

// ——— Scoring ———
const tagPts = (y, g) => { let s = 0; for (const k in g) if (k.startsWith('r:') ? y.region === k.slice(2) : y.tags.includes(k)) s += g[k]; return s; };
// How much a yeshiva agrees with an option
const fit = (y, op) => { let w = 0, n = 0; for (const k in op.v) { w += (op.v[k] - y.v[k]) ** 2; n++; } return 1.2 * tagPts(y, op.g) - (n ? 1.6 * Math.sqrt(w / n) : 0); };
// How likely each yeshiva's own student is to pick option j out of the ones on the table (a log). Not picking something is a clue too.
const _fit = new Map();
const fits = op => { let f = _fit.get(op); if (!f) _fit.set(op, f = _Y.map(y => fit(y, op) / TUNE.heat)); return f; };
function clue(L, op, list, w) {
  const mine = fits(op), all = list.map(fits);
  for (let i = 0; i < L.length; i++) { let t = 0; for (const f of all) t += Math.exp(f[i] - mine[i]); L[i] -= w * Math.log(t); }
}
const byId = Object.fromEntries(FLOW.map(q => [q.id, q]));

// answers: [{ id, p }] in order. p = option numbers, { scale: 0–10 }, { cardId: true/false }, 'a'/'b', or a yeshiva number
function state(answers) {
  const n = {}, d = {}, T = {}, direct = {}, L = new Float64Array(_Y.length); let land = null;
  const add = (op, w = 1) => { for (const k in op.v) { n[k] = (n[k] || 0) + op.v[k] * w; d[k] = (d[k] || 0) + w; }
    for (const k in op.g) T[k] = (T[k] || 0) + op.g[k] * w; };
  for (const { id, p } of answers) {
    if (id.startsWith('duel:')) { const x = DUELS.find(x => x.id === id.slice(5)); clue(L, x[p], [x.a, x.b], 1); add(x[p], .8); continue; }
    if (id.startsWith('blind:')) { p.shown.forEach(i => direct[i] = (direct[i] || 0) + (i === p.pick ? 7 : p.pick == null ? -5 : -1.5)); continue; }
    const q = byId[id];
    if (q.kind === 'sliders') for (const k in p) { // p = { scale: 0–10 }
      n[k] = (n[k] || 0) + p[k] * TUNE.slide; d[k] = (d[k] || 0) + TUNE.slide;
      const e = (p[k] - 5) / 5, g = e < 0 ? SLIDES[k].lo : SLIDES[k].hi; for (const t in g) T[t] = (T[t] || 0) + g[t] * Math.abs(e) * TUNE.slideTag; }
    else if (q.kind === 'swipe') for (const k in p) { const g = CARDS.find(x => x[0] === k)[3]; for (const t in g) T[t] = (T[t] || 0) + g[t] * (p[k] ? .8 : -.5); }
    else {
      if (id !== 'where') { const u = {}; for (const k in n) u[k] = n[k] / d[k]; const list = q.o.filter((op, j) => p.includes(j) || !op.show || op.show({ u, T, land })); p.forEach(j => clue(L, q.o[j], list, 1 / Math.sqrt(p.length))); }
      p.forEach(j => add(q.o[j], 1 / Math.sqrt(p.length)));
      if (id === 'land') land = ['il', 'us', 'any'][p[0]]; }
  }
  const u = {}; for (const k in n) u[k] = n[k] / d[k];
  const pool = _Y.filter(y => (y.who !== 'c' || (u.R ?? 0) < LEFT) && (!land || land === 'any' || y.land === land));
  const rank = pool.map(y => {
    let s = 0, w = 0;
    for (const k in u) { const c = AXIS_W[k] * Math.min(1, .45 + d[k] * .2); s += c * (u[k] - y.v[k]) ** 2; w += c; }
    const far = w ? Math.sqrt(s / w) : 0, t = tagPts(y, T) / Math.sqrt(TUNE.base + y.tags.length * TUNE.len);
    return { y, far, t, s: 60 - TUNE.far * far + TUNE.tag * t + TUNE.clue * L[y.i] + (direct[y.i] || 0) + BIAS[y.i] * Math.min(1, answers.length / 14) };
  }).sort((a, b) => b.s - a.s || a.y.i - b.y.i);
  const top = rank.slice(0, 16);
  const c = { u, T, land, rank, d,
    near: tags => top.length ? top.filter(r => r.y.tags.some(t => tags.includes(t))).length / top.length : 0,
    regions: [...new Set(rank.slice(0, 40).map(r => r.y.region))],
    done: id => answers.some(a => a.id === id) };
  // at least 4: the blind date always seats four
  c.left = Math.max(Math.min(4, rank.length), rank.filter(r => r.s > rank[0].s - Math.max(16, 105 - answers.length * 3.6)).length);
  return c;
}

// How well does something split the front-runners?
const spread = (rs, f) => { const x = rs.map(f), m = x.reduce((a, b) => a + b, 0) / x.length; return x.reduce((a, b) => a + (b - m) ** 2, 0) / x.length; };
const opts = (q, c) => q.o.map((op, j) => ({ ...op, j })).filter(op => !op.show || op.show(c));

// The deep question that splits the front-runners into the most even groups
function deepest(c, seen, about) {
  const rs = c.rank.slice(0, 24); let best = null, top = 0;
  for (const q of FLOW) {
    if (!q.deep || seen(q.id) || (about && q.about !== about) || (q.when && !q.when(c))) continue;
    const list = opts(q, c), sum = list.map(() => 0);
    for (const x of rs) { const e = list.map(op => Math.exp(fit(x.y, op))), t = e.reduce((a, b) => a + b, 0); e.forEach((v, j) => { sum[j] += v / t / rs.length; }); }
    const h = -sum.reduce((s, p) => s + (p > 0 ? p * Math.log(p) : 0), 0);
    if (h > top) { top = h; best = q; }
  }
  return best;
}

function next(answers) {
  const c = state(answers), seen = id => answers.some(a => a.id === id);
  for (let q of FLOW) {
    if (q.id === 'POOL') { const n = answers.filter(a => byId[a.id]?.deep).length; if (n >= DEEP_N) continue; q = deepest(c, seen, TURNS[n]) || deepest(c, seen); if (!q) continue; }
    else if (q.deep || seen(q.id) || (q.when && !q.when(c))) continue;
    if (q.kind === 'swipe') {
      const rs = c.rank.slice(0, 24);
      const cards = CARDS.map(k => [k, spread(rs, r => tagPts(r.y, k[3]))]).filter(x => x[1] > 0 && (!['egal', 'renewal', 'plural'].includes(x[0][0]) || (c.u.R ?? 5) < LEFT)).sort((a, b) => b[1] - a[1]).slice(0, q.n).map(x => x[0]);
      if (cards.length < 3) continue;
      return { id: q.id, kind: 'swipe', q: q.q, hint: q.hint, cards, c };
    }
    const list = q.kind === 'sliders' ? q.axes(c).map(ax => ({ ax, ...SLIDES[ax] })) : opts(q, c);
    return { id: q.id, kind: q.kind || 'tiles', q: typeof q.q === 'function' ? q.q(c) : q.q, hint: q.hint, max: q.max || 1, o: list, c };
  }
  const duels = answers.filter(a => a.id.startsWith('duel:')).length, blinds = answers.filter(a => a.id.startsWith('blind:'));
  if (duels < DUEL_N && c.rank.length > 6) {
    const rs = c.rank.slice(0, 12);
    const best = DUELS.filter(x => !seen('duel:' + x.id)).map(x => [x, spread(rs, r => {
      let s = 1.7 * (tagPts(r.y, x.a.g) - tagPts(r.y, x.b.g)) / Math.sqrt(2.2 + r.y.tags.length * .35);
      for (const k in x.a.v) s -= .35 * Math.abs(x.a.v[k] - r.y.v[k]); for (const k in x.b.v) s += .35 * Math.abs(x.b.v[k] - r.y.v[k]); return s; })]).sort((a, b) => b[1] - a[1])[0];
    if (best && best[1] > .3) return { id: 'duel:' + best[0].id, kind: 'duel', q: DUEL_Q[duels], a: best[0].a, b: best[0].b, c };
  }
  if (blinds.length < BLIND_N && c.rank.length > 4) {
    const used = new Set(blinds.flatMap(b => b.p.shown));
    const list = c.rank.filter(r => !used.has(r.y.i)).slice(0, 4).map(r => r.y);
    // the second round brings the first winner back against new faces
    const champ = blinds.length && blinds[0].p.pick != null ? _Y[blinds[0].p.pick] : null;
    const shown = champ ? [champ, ...list.slice(0, 3)] : list;
    return { id: 'blind:' + (blinds.length + 1), kind: 'blind', q: blinds.length ? (champ ? 'Your letter is back, with competition' : 'Fine! Four new letters') : 'Four letters, no names', hint: 'Open them all. Which one sounds like you?', list: shown.slice().sort((a, b) => (a.i * 7919) % 31 - (b.i * 7919) % 31), c };
  }
  return { id: 'end', kind: 'end', c };
}

// A rough count of what is still to come, for the progress bar
function togo(answers) {
  const c = state(answers), seen = id => answers.some(a => a.id === id);
  const flow = FLOW.filter(q => !q.deep && q.id !== 'POOL' && !seen(q.id) && (!q.when || q.when(c))).length + Math.max(0, DEEP_N - answers.filter(a => byId[a.id]?.deep).length);
  return flow + Math.max(0, DUEL_N - answers.filter(a => a.id.startsWith('duel:')).length) + Math.max(0, BLIND_N - answers.filter(a => a.id.startsWith('blind:')).length);
}

const percent = r => Math.round(Math.max(31, Math.min(99, 98 - Math.max(0, r.far - .6) * 9 + Math.min(4, r.t * .3))));

// Things the Mashgiach notices when two answers don't go together
const CATCH = [
  [a => a('midnight', 5) && a('stage', 3), 'You forgot why we sing AND you are up for vasikin. We need to talk.'],
  [a => a('head', 0) && a('yom', 0), 'Brim down, flag cape. I have so many questions and I love it.'],
  [a => a('head', 2) && a('aunt', 2), 'A shtreimel AND a college hoodie. I would like to see that.'],
  [a => a('head', 4) && a('yom', 3), 'A knitted kippah, saying Tachanun loudly. You are a one-man machlokes.'],
  [a => a('red', 1) && a('rambam', 4), 'You debunked the string and then went "deeper level". Interesting.'],
  [a => a('stage', 1) && a('midnight', 3), 'Years of learning, and at 1:47 a.m. you chose fries. Correct.'],
  [a => a('head', 1) && a('midnight', 4), 'A bent hat and free will. Did you choose the bend?'],
  [a => a('stage', 0) && a('rambam', 0), 'Eighteen years old and already "tzvei dinim". Your poor chavrusa.'],
  [a => a('head', 0) && a('cholent', 4), 'Brim down, quinoa in the pot. Your mother knows?'],
  [a => a('red', 1) && a('cholent', 7), 'You questioned the string and measured the cholent. You are consistent.'],
  [a => a('land', 2) && a('midnight', 3), 'You came for cholent and you are ordering burgers. Loyalty, please.'],
];
function remark(answers) {
  if (!answers.length) return '';
  const has = (id, j) => answers.some(a => a.id === id && Array.isArray(a.p) && a.p.includes(j)), last = answers[answers.length - 1];
  const before = (id, j) => answers.slice(0, -1).some(a => a.id === id && Array.isArray(a.p) && a.p.includes(j));
  const hit = CATCH.find(([f]) => f(has) && !f(before)); if (hit) return hit[1];
  const q = byId[last.id];
  if (q && !q.kind) return q.o[last.p[last.p.length - 1]].say;
  if (last.id === 'sliders') { const { I, S, M } = last.p; return I > 8 && S < 3 ? 'Six hours of learning and a falafel in the library! I need to lie down.' : I < 3 && S < 3 ? 'A nap and a falafel. You are on vacation inside.' : M > 8 ? 'You are the chazzan AND you are crying. Tissues are by the bimah.' : M < 2 ? 'You checked your watch. The chazzan saw!' : S > 8 ? 'You laminated it! Can you do my parking spot?' : I > 8 ? 'They called your name four times. Beautiful.' : 'Balanced. Suspicious, but balanced.'; }
  if (last.id === 'sliders2') { const { R, Z, C, B, X } = last.p; return Z > 9 ? 'That was YOUR car? Slow down, please.' : B > 9 ? 'You lost a friend, but you defined "it".' : X > 9 ? 'Okay! Sit. In the beginning…' : C > 9 ? 'The audio guide is crying.' : R < 1.5 ? 'They ARE nice sandals.' : C < 1 ? 'A museum is a big genizah with a gift shop.' : R > 9 ? 'The invitation was written about you.' : B < 1 ? 'Yes or no! I like it. We save so much time.' : 'Very interesting. I wrote something down. Don\'t worry about it.'; }
  if (last.id === 'chavrusa') { const y = Object.values(last.p).filter(Boolean).length; return y === 0 ? 'Nobody? You will be learning with the wall.' : y >= 5 ? 'You said yes to nearly everyone. Shidduchim will be easy.' : `${y === 1 ? 'One yes' : y + ' yeses'}. They said yes too. I didn't tell them about the snoring.`; }
  if (last.id.startsWith('blind:')) return last.p.pick == null ? 'None? The mailman is a little hurt.' : 'Ooh! I wrote that one myself.';
  return '';
}

if (typeof module !== 'undefined') module.exports = { BIAS, fit, TUNE, SLIDES, FLOW, CARDS, DUELS, state, next, togo, percent, remark, tagPts, opts };
