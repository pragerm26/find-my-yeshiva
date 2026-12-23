// The brain: questions, scoring, and choosing what to ask next. No page code here, so tools/check.js can test it.
const _Y = typeof YESHIVAS !== 'undefined' ? YESHIVAS : require('./data.js').YESHIVAS;
const AXES = ['R', 'Z', 'C', 'I', 'B', 'M', 'S', 'X'];
const AXIS_W = { R: 1.5, Z: 1.2, C: 1.1, I: .8, B: .8, M: .9, S: .7, X: .9 };

// An option: emoji, text, scales it points to, tags it adds or takes away, what the Mashgiach says, when it shows
const o = (e, t, v = {}, g = {}, say = '', show) => ({ e, t, v, g, say, show });

// Rule: never ask about yeshiva. Ask everyday things that give away a person's hashkafa and derech halimud.
// ctx helpers. c.T = tag points so far, c.u = the scales so far, c.has(question, option text start)
const il = c => c.land !== 'us', us = c => c.land !== 'il';
const man = c => c.who === 'm';
const lead = (c, ...tags) => c.near(tags) >= .45;     // almost half of the front-runners are of this kind
const some = (c, ...tags) => c.near(tags) >= .12;

const FLOW = [
{ id: 'who', q: 'Who is packing the suitcase?', hint: 'Three suitcases. One of them is yours.', o: [
  o('🧳', 'A guy, with too many white shirts', {}, {}, 'White shirts. Good. We can work with this.'),
  o('🎒', 'A woman, with an actual packing list', {}, {}, 'A packing list. You are already ahead of everyone.'),
  o('🤝', 'Everybody! We are sharing one giant suitcase', { R: 1.5 }, {}, 'One suitcase for everyone! Who packed the babka?') ] },

{ id: 'land', q: 'Your boarding pass says…', o: [
  o('🇮🇱', 'TLV. Clap when we land', {}, {}, 'You clapped before we landed. That is a safek bracha.'),
  o('🗽', 'Staying in America', {}, {}, 'No jet lag. Smart.'),
  o('🍲', 'Wherever the cholent is better', {}, {}, 'A man of principle. Sorry: a person of principle.') ] },

{ id: 'stage', q: 'Passport control. Which stamp is yours?', o: [
  o('🎓', 'My graduation photo is still warm', { X: 4 }, { gap: 4, post: -2 }, 'Mazal tov. You know everything now. Give it a week.', c => c.who !== 'c'),
  o('📚', 'I still owe someone a shtickel Torah from 2022', { I: 9.3, X: 1 }, { post: 2, kiruv: -4, gap: -1, beginner: -2 }, 'He is still waiting. He made a folder for it.'),
  o('🌱', 'I learned what "bli neder" means last year', { X: 9.6 }, { kiruv: 6, beginner: 5, gap: -2 }, 'Welcome! Secret rule: nobody knows what page we are on.'),
  o('🔋', 'I know all the songs. I forgot why', { M: 7.5, X: 6 }, { warm: 3, chill: 3, gap: 1, sing: 1 }, 'Come sit. We will find the why. There is cake.'),
  o('🎤', 'Strangers ask me questions at kiddush', { C: 7 }, { semicha: 5, post: 2, teach: 3, halacha: 1.5 }, 'And you answer them! With crumbs on your tie.'),
  o('👵', 'My mother sent me this link', { X: 5 }, { warm: 2, gap: 2 }, 'Tell your mother she did the right thing.') ] },

{ id: 'head', q: 'What is on your head right now?', when: man, o: [
  o('🎩', 'Black hat, brim down', { R: 9.2, Z: 2.3, C: 2.8 }, { lit: 4, chas: -3 }, 'Brim down. I felt that from here.'),
  o('🤠', 'Black hat, but I bend it a little', { R: 8.3, Z: 4, C: 4.8 }, { lit: 3, warm: 1.5, gap: 1, chas: -2 }, 'A slight bend. We will discuss it privately.'),
  o('👑', 'A shtreimel, or it is in the box', { R: 9.8, Z: 1.2, C: .8, M: 8 }, { chas: 7, yid: 2 }, 'I hope the box has its own seat on the plane.'),
  o('🕵️', 'A fedora with a pinch, Yechi optional', { R: 9, M: 9.4, Z: 4 }, { chabad: 8, chas: -1 }, 'Have you put on tefillin today? Oh. You were about to ask me.'),
  o('🧢', 'A knitted kippah the size of a coaster', { R: 5.6, Z: 8.2, C: 7.8 }, { mo: 4, gap: 1, hesder: 1.5 }, 'A coaster. Two clips, I assume.'),
  o('🥣', 'A knitted kippah the size of a salad bowl', { R: 7, Z: 9.7, C: 4, M: 7.3 }, { dl: 4, hesder: 4, chasneo: 2 }, 'It has its own zip code. Beautiful.'),
  o('🧴', 'A hat, and excellent cologne', { R: 8.4, Z: 5, C: 3.5, M: 6.5 }, { seph: 9 }, 'I smelled the besamim before you came in. Ahlan.'),
  o('🌈', 'A kippah with a strong opinion on it', { R: 3, Z: 7, C: 9 }, { lib: 5, egal: 2, mo: 1 }, 'I read your whole kippah. Great point.'),
  o('🧑‍🦲', 'Hair. Mostly hair', { R: 6.5, X: 8.7, C: 6.5 }, { kiruv: 4, beginner: 3 }, 'We have a box of kippahs by the door. They are all satin.') ] },

{ id: 'tote', q: 'What is in your tote bag?', when: c => !man(c), hint: 'Pick up to 2', max: 2, o: [
  o('📖', 'A Gemara with sticky notes on the sticky notes', { B: 7.5, I: 8 }, { lomdus: 3, halacha: 2 }, 'There is more sticky note than Gemara.'),
  o('🗺️', 'A Tanach and a map of Shomron', { Z: 8.8 }, { tanach: 4, nature: 1 }, 'You are the reason tour guides get nervous.'),
  o('🕯️', 'Seven skirts and a sefer on emunah', { R: 7.6, M: 6.5 }, { gap: 2, strict: 2, warm: 1 }, 'All seven skirts are black. Correct.'),
  o('✊', 'A tallis, tefillin and a petition', { R: 1.2, C: 9 }, { egal: 5, lib: 4 }, 'I signed page two.'),
  o('🥾', 'Army boots', { Z: 9.6 }, { army: 5, volunteer: 2 }, 'You will be early for everything. Forever.'),
  o('❓', 'A list of questions I was told not to ask', { X: 8.8 }, { kiruv: 4, beginner: 4, thought: 2 }, 'Ask number three first. That one is good.') ] },

{ id: 'midnight', q: 'It is 1:47 a.m. Where are you?', o: [
  o('🕯️', 'One more line of Gemara. What time is it?', { I: 9.5, X: 1.5 }, { lomdus: 1.5, elite: 1 }, 'It is 1:47. Someone should tell you.', ),
  o('🎸', 'A roof. There is a guitar', { M: 9, S: 2 }, { sing: 3, arts: 2, chill: 1.5 }, 'There is always a roof. There is always a guitar.'),
  o('🥃', 'At a tish or a farbrengen, singing the slow part', { M: 9.3, R: 9, C: 2 }, { chas: 3, chabad: 3, breslov: 2, sing: 1.5 }, 'The slow part is forty minutes. You are in the middle.', c => c.u.R === undefined || c.u.R > 6.5),
  o('🍔', 'Ordering food with people I met four hours ago', { S: 2.5, X: 6 }, { warm: 2, sports: 2, gap: 1.5, chill: 1 }, 'Best friends. You do not know their last names.'),
  o('🧠', 'Arguing about free will', { C: 7.8, B: 7.5, M: 3.5 }, { thought: 4, rational: 2.5 }, 'You had to argue about it. Or did you?'),
  o('😴', 'Asleep. Vasikin is at 5:40', { S: 8.5, R: 9 }, { strict: 3, halacha: 1.5 }, 'Asleep! Finally, somebody I can trust.') ] },

{ id: 'cholent', q: 'Build your cholent', hint: 'Drop in up to 3', max: 3, o: [
  o('🥔', 'Potatoes, beans, barley. The end', { R: 8.8 }, { lit: 2.5 }, 'Beans, barley, dignity.'),
  o('🌭', 'Kishke. More kishke', { R: 9.3, C: 2.5 }, { heimish: 3, yid: 2, chas: 1.5 }, 'There is a small amount of cholent in your kishke.'),
  o('🥚', 'Rice, chickpeas and a brown egg', { M: 6.2 }, { seph: 5 }, 'That is dafina, and it is better. I said it.'),
  o('🥃', 'A splash of l\'chaim', { M: 9 }, { chabad: 2.5, breslov: 1.5, sing: 1.5 }, 'A splash? I saw the bottle.'),
  o('🥬', 'Quinoa and kale', { C: 9, R: 3 }, { lib: 2.5, egal: 1.5, arts: 1 }, 'The pot asked me to call someone.', c => (c.u.R ?? 5) < 8.5),
  o('🌶️', 'Every hot sauce on the table', { S: 2.5 }, { sports: 2.5, chill: 1.5, warm: 1 }, 'You can\'t taste it. You can only feel it.'),
  o('🥫', 'Army tuna. It is all we have', { Z: 9.6 }, { army: 3, hesder: 2 }, 'The can says 2009. It will outlive us.', il),
  o('🌡️', 'A thermometer and a chart', { B: 8.5, C: 8 }, { rational: 3.5, engineering: 1.5, college: 1 }, 'You measured the cholent. It felt judged.') ] },

{ id: 'red', q: 'A man at the bus stop offers you a red string for good luck', when: c => c.u.C === undefined || c.u.C > 4 || some(c, 'rational', 'kabbalah'), o: [
  o('🧵', 'I take two. Can\'t hurt', { M: 8.8, B: 3.5 }, { kabbalah: 3, breslov: 2, chasneo: 2, rational: -5 }, 'Now you have twice the string.'),
  o('🧐', 'I ask him how, exactly, the string works', { B: 9.3, M: 1.2, C: 7.8 }, { rational: 7, rambam: 3 }, 'He missed his bus. You both did.'),
  o('🙂', 'I give him ten shekel and say "tizku l\'mitzvos"', { M: 5.8 }, { warm: 2, lit: 1 }, 'You are a good egg.'),
  o('📜', 'I look up whether it is darchei Emori', { B: 4.5, I: 8 }, { halacha: 4, rational: 1 }, 'You looked it up. On a bus bench. I am moved.'),
  o('🎨', 'I ask if it comes in blue', { M: 6, S: 2 }, { chill: 3, arts: 2 }, 'It does now.') ] },

{ id: 'rambam', q: 'The Rambam seems to contradict himself. What do you do?', when: c => (c.u.X ?? 0) < 8.6, o: [
  o('✌️', 'He doesn\'t. There are two dinim', { B: 10, I: 9.3, M: 2 }, { brisk: 5, lomdus: 3 }, 'Two dinim. There are ALWAYS two dinim.'),
  o('🔬', 'Define the concept until it stops contradicting', { B: 9, C: 7 }, { rational: 5, rambam: 4, thought: 2 }, 'First we ask: what IS a contradiction?'),
  o('📜', 'Check the manuscripts', { C: 9, B: 6.5, R: 3.5 }, { academic: 5, lib: 2, rambam: 1 }, 'It was a smudge. It is always a smudge.', c => (c.u.R ?? 5) < 8.5),
  o('🍽️', 'Great question, but what do I DO?', { B: 2.5 }, { halacha: 5 }, 'Practical. Ask your rav. He will ask his rav.'),
  o('🔥', 'On a deeper level, they are the same', { M: 9.3, B: 3.5 }, { chas: 2, chabad: 2, chasneo: 3, breslov: 2, thought: 1 }, 'Everything is the same on a deeper level. Even lunch.'),
  o('🪞', 'The question is: am I contradicting MYself?', { M: 5, S: 6 }, { mussar: 7 }, 'I need to sit down.') ] },

{ id: 'aleph', q: 'You open a Gemara for the first time. First thought?', when: c => (c.u.X ?? 0) >= 8.6, o: [
  o('🤯', 'Why is the page number a letter?', { X: 9.8 }, { beginner: 2, warm: 2 }, 'And why does it start on page two? We don\'t discuss it.'),
  o('⚖️', 'This is law school with better food', { C: 8, B: 7, M: 3 }, { college: 3, thought: 2, lit: 2, chabad: -2 }, 'The food is not better. I respect the hope.'),
  o('🎶', 'I want to know the tune', { M: 9.3 }, { chabad: 4, sing: 3, chasneo: 3, breslov: 1 }, 'There is a thumb motion too. We will get there.'),
  o('🏛️', 'I would like proof this is all true', { C: 7.5, B: 6.5 }, { leadership: 3, thought: 3, kotel: 1 }, 'Pull up a chair. Pull up nine chairs.'),
  o('🕍', 'My great-grandfather could read this', { M: 6.5, R: 7.8 }, { warm: 2, lit: 1, seph: 1, russian: 3 }, 'So can you. Page two. Let\'s go.'),
  o('🇮🇱', 'I came for Israel. This is a bonus', { Z: 9.5 }, { dl: 6, nature: 1 }, 'Every great story here starts like that.', il) ] },

{ id: 'yom', q: c => c.land === 'us' ? 'It is Yom Ha\'atzmaut. What is on your radio in America?' : 'It is Yom Ha\'atzmaut. What is on your radio?', o: [
  o('🎺', 'Hallel with a bracha, a band and a flag cape', { Z: 9.8 }, { dl: 2, hesder: 1.5, mo: 1 }, 'You washed the cape? Good.', c => (c.u.Z ?? 9) > 3),
  o('🍖', 'Someone\'s barbecue. I\'m a supporter of the grill', { Z: 7 }, { chill: 1, mo: .5, gap: 1 }, 'The grill thanks you for your service.'),
  o('📖', 'Nothing. I don\'t own a radio. I\'m learning', { Z: 2.3, R: 9, I: 9 }, { lit: 2 }, 'You are holding a radio. But I see your point.'),
  o('🤐', 'We say Tachanun. Loudly', { Z: .4, R: 9.8 }, { antiz: 4, brisk: 2 }, 'I heard you from the next building.', c => (c.u.R ?? 8) > 7.5),
  o('🙏', 'Thankful for the land, still thinking about the rest', { Z: 5.3 }, { thought: 1.5 }, 'Honest. Rare. Write that down.'),
  o('🕊️', 'Celebrating, and also at a panel discussion', { Z: 6.8, R: 2.2, C: 9 }, { lib: 3, egal: 1 }, 'The panel had questions that were more of a comment.', c => (c.u.R ?? 3) < 7) ] },

{ id: 'aunt', q: 'Aunt Faigy found your number', when: c => (c.u.C ?? 5) > 2 && c.who !== 'c', o: [
  o('🏃', 'I pretend the herring needs me', { C: 2, R: 9.2 }, { post: 1 }, 'The herring did need you.'),
  o('🌙', 'At night, after learning. It\'s handled', { C: 5.5, R: 8 }, { college: 3, lit: 2 }, 'Two hours of sleep. It is "handled".'),
  o('🏫', 'Obviously! I already bought the mattress topper', { C: 9.4, R: 5.6 }, { torahumadda: 3, mo: 3, college: 2 }, 'The mattress topper is the real acceptance letter.'),
  o('⚙️', 'Engineering. In Israel', { C: 9, Z: 8.5 }, { engineering: 6, college: 3, he: 1 }, 'Your aunt just told six people.', il),
  o('🪖', 'Army first, Auntie', { Z: 9.6, C: 5.5 }, { army: 4, hesder: 3 }, 'She is crying. She is proud. She is making you a plate.', il),
  o('✅', 'Done. I have the degree and the emptiness', { C: 8, X: 8.5 }, { kiruv: 2.5, college: 2, thought: 1.5 }, 'The degree is on the wall. The emptiness we can fix.') ] },

{ id: 'sliders', kind: 'sliders', q: 'Be honest. The Mashgiach can tell', o: [
  { ax: 'I', t: 'Your flight is six hours late' },
  { ax: 'S', t: 'The sign says "No food in the library"' },
  { ax: 'M', t: 'The chazzan starts a very slow tune' } ] },

// ——— these depend on who is in front right now ———
{ id: 'tish', q: 'The Rebbe walks in. Which tape is playing?', when: c => lead(c, 'chas'), o: [
  o('🎼', 'Music! Forty nigunim before the soup', { M: 9.2 }, { sing: 4 }, 'The soup is cold. Nobody minds.'),
  o('⏱️', 'Exact. The Rebbe starts at 9:00:00', { S: 9.3, B: 6.5 }, { lomdus: 3, strict: 2, sing: -2 }, 'You were there at 8:59:30. Late.'),
  o('📢', 'LOUD', { M: 9.2 }, { loud: 8 }, 'WHAT?'),
  o('🤫', 'Quiet and deep', { M: 8, B: 5.6 }, { quiet: 7, thought: 2 }, 'You nodded. I understood everything.'),
  o('🛡️', 'Not one thing has changed since 1840', { R: 10, Z: 0, C: .3, S: 9 }, { antiz: 5, strict: 2 }, 'The light bulb was a hard year.'),
  o('🧥', 'Small. I want the Rebbe to know my name', { M: 8 }, { small: 6, big: -4 }, 'He does. He asked why you were late.') ] },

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
  o('🎒', 'Send me beginners', { X: 9.3, C: 6 }, { beginner: 5, kiruv: 4, warm: 2 }, 'They have so many questions. So did you.'),
  o('📏', 'Wherever things start on time', { S: 7 }, { strict: 5 }, 'In Chabad? I will make some calls.') ] },

{ id: 'shiur', q: 'You lost your keys! How do you find them?', when: c => lead(c, 'lit') && !lead(c, 'beginner'), o: [
  o('🔪', 'First, define "lost". Give me three hours', { B: 9.6, I: 9.3 }, { lomdus: 4, brisk: 2 }, 'The keys are in your hand. You are not ready to hear that.'),
  o('💔', 'The real question is why I am a person who loses keys', { M: 5.2, S: 7 }, { mussar: 6 }, 'You are a wonderful person who loses keys. Hug?'),
  o('⚖️', 'If I find them, must I give myself a siman?', { B: 4.5 }, { halacha: 6 }, 'Two simanim and a witness. Then you may drive.'),
  o('🌌', 'Maybe a key is only a mashal', { M: 6, C: 5 }, { thought: 6 }, 'A beautiful mashal. You are still locked out.'),
  o('🫂', 'I call a friend. We look together. We get pizza', { M: 6, S: 4, X: 4.5 }, { warm: 5, small: 3 }, 'The keys were in the pizza box. Worth it.'),
  o('🏟️', 'Klap on the bimah. Tell all three hundred people', { S: 3.5 }, { big: 6, small: -4 }, 'Eleven people found keys. None are yours.') ] },

{ id: 'getin', q: 'The best steakhouse in town is full. How do you get in?', when: c => lead(c, 'lit') && (c.u.I ?? 0) > 7.4 && !lead(c, 'beginner'), o: [
  o('🚪', 'I stand by the door for a month. He will see I am serious', { I: 9.7, R: 9.6 }, { elite: 5, brisk: 5 }, 'He knows you are there. That is the test. Also, wear a coat.'),
  o('🧠', 'I memorize the entire menu, with the footnotes', { I: 9.3 }, { elite: 3, lomdus: 1.5 }, 'The waiter asked you about the first line. Only the first line.'),
  o('📞', 'My uncle calls the owner\'s brother-in-law', { R: 8.8 }, { heimish: 5, big: 1.5 }, 'You have a table, a discount and three new cousins.'),
  o('📝', 'I book online, like a normal person', { C: 5.5 }, { gap: 2, college: 2, elite: -3 }, 'There is a website? Nobody told me there is a website.'),
  o('🤷', 'If it\'s full, it wasn\'t bashert. Falafel?', { M: 5.8 }, { warm: 3, small: 1.5, elite: -4 }, 'That was so healthy I got nervous.') ] },

{ id: 'army', q: 'Which patch goes on your bag?', when: c => c.land !== 'us' && lead(c, 'hesder', 'dl', 'army') && (c.u.Z ?? 0) > 6.5, o: [
  o('🪖', 'Both. That is the whole point', { Z: 9.7 }, { hesder: 4, army: 4, gap: -1 }, 'Your Gemara has a camo cover. Of course it does.'),
  o('💪', 'Leadership! I already picked a unit', { Z: 9.9, S: 6 }, { army: 3, leadership: 5, strict: 3, big: 1 }, 'You are doing push-ups right now, aren\'t you.'),
  o('📚', 'Years of learning first. The state needs that too', { I: 9, Z: 9.6, R: 8 }, { dl: 4, post: 4, army: -2 }, 'Rav Kook just smiled somewhere.'),
  o('✈️', 'I fly home in June, but I will cry at the siren', { Z: 8, C: 7 }, { gap: 5, army: -4, he: -4 }, 'You will also bring back eleven bags of Bamba.') ] },

{ id: 'terrain', q: 'You open the curtains. What do you hope to see?', when: c => c.land !== 'us' && some(c, 'hesder', 'dl', 'chasneo') && (c.u.Z ?? 0) > 6, o: [
  o('🏜️', 'Desert, forever', {}, { 'r:south': 5, nature: 1 }, 'That is not a mirage. That is the bus. It left.'),
  o('🏔️', 'Green mountains up north', {}, { 'r:north': 5, nature: 1 }, 'Bring a sweater. Bring your friend\'s sweater.'),
  o('🌊', 'The sea', {}, { beach: 6 }, 'Ahh. Very spiritual. Very sandy.'),
  o('🫒', 'Hills straight out of Bereishis', {}, { 'r:judea': 4, 'r:shomron': 4 }, 'Avraham walked there. Uphill. You will too.'),
  o('🏙️', 'City lights and a shawarma place', { C: 6.5 }, { 'r:center': 4, 'r:jlm': 2, college: 1 }, 'The shawarma guy will learn your name first.'),
  o('🕍', 'The Kotel, obviously', {}, { kotel: 6, 'r:jlm': 2 }, 'Everyone will want to be your friend on Shavuos.') ] },

{ id: 'soul', q: 'Your soul is hungry. Press a button', when: c => some(c, 'chasneo', 'arts', 'breslov', 'kabbalah') && (c.u.M ?? 0) > 6.6, o: [
  o('🌲', 'To scream in a forest, respectfully', { M: 9.8 }, { breslov: 5, nature: 2, chasneo: 1 }, 'The forest says "same".'),
  o('📓', 'Chassidus and a philosophy book, side by side', { C: 6.5, M: 8.2 }, { chasneo: 3, thought: 4 }, 'You underlined both. In the same pen.'),
  o('🪕', 'Music, clay and a dog that lives nearby', { M: 8.6, S: 1.5 }, { arts: 5, chill: 3, sing: 1 }, 'The dog is named Shabbos.'),
  o('🔯', 'Secrets of the universe', { M: 9.7, B: 2.5 }, { kabbalah: 6 }, 'I would tell you, but you are under forty.'),
  o('☕', 'Honestly? A nap and a good friend', { M: 6.5 }, { warm: 4, chill: 2 }, 'In that order.') ] },

{ id: 'gapyear', q: 'Which photo is your lock screen?', when: c => lead(c, 'gap', 'mo') && c.land !== 'us', o: [
  o('📈', 'A chart I made. It is about one Tosafos', { I: 8.6, B: 7.8, X: 2.5 }, { lomdus: 4 }, 'The chart has a legend. The legend has a source.'),
  o('⛰️', 'Me and forty friends with one sunburn', { S: 3 }, { nature: 3, sports: 3, warm: 1 }, 'It was one sunburn, but it was ALL of you.'),
  o('🎶', 'Me crying at a kumzitz. Happy crying', { M: 8 }, { sing: 5, warm: 2 }, 'It was the same song all three times.'),
  o('💭', 'A wall I stared at for two hours. I left a new man', { C: 7.8, B: 7 }, { thought: 5, small: 1.5, rational: 1 }, 'What did the wall say?'),
  o('🚑', 'Me in a volunteer vest', { X: 6 }, { volunteer: 6 }, 'You kept the vest. You wear the vest.'),
  o('📕', 'Me standing where David stood, holding a map', { Z: 8.5 }, { tanach: 6 }, 'David stood HERE. Move over.') ] },

{ id: 'yutrack', q: 'The smoothie bar is open. Pick your blend', when: c => us(c) && c.land === 'us' && some(c, 'college', 'mo') && (c.u.C ?? 0) > 5, o: [
  o('🧪', 'Rav Soloveitchik and Kant, blended until smooth', { C: 9.4, R: 5.5 }, { torahumadda: 5, mo: 2 }, 'Kant brought nothing. Rude.'),
  o('💼', 'Gemara first, spreadsheet on top', { C: 8, R: 7.4 }, { college: 4, lit: 2 }, 'I just heard a shadchan drop a phone.'),
  o('🧠', 'The Rambam: all reason, no added magic', { B: 9, C: 7.5, M: 1.5 }, { rational: 6, rambam: 3 }, 'He was also a doctor. Overachiever.'),
  o('🎙️', 'The Good Listener. For people who end up running the meeting', { R: 4 }, { semicha: 4, pastoral: 5, teach: 3, lib: 1 }, 'Then I hope you like meetings about the roof.'),
  o('🌆', 'The Slow One. Served far from traffic', { C: 5.8, R: 8.2 }, { small: 2, warm: 2, 'r:oot': 4 }, 'Quiet! With a parking lot!') ] },

{ id: 'shuk', q: 'Selichot, 4:30 a.m. Pick your flavor', when: c => lead(c, 'seph') || (c.T.seph || 0) >= 8, o: [
  o('📯', 'Like a stadium. The neighbors know the words', { M: 7.8 }, { warm: 3, big: 2 }, 'The neighbors are Ashkenazi. They are getting better.'),
  o('🔤', 'Perfect. Every shva na in its place', { S: 7 }, { dikduk: 8, strict: 1 }, 'You winced at someone\'s kamatz. I saw it.'),
  o('📚', 'Short, because Maran says so, and here is where', { B: 4 }, { halacha: 5 }, 'You brought the sefer. To Selichot.'),
  o('🔯', 'Slow, with kavanot nobody else can see', { M: 9.7 }, { kabbalah: 7 }, 'The first word took eleven minutes.'),
  o('🏍️', 'Like the guy next to me: new here, and loud', { X: 7 }, { kiruv: 5, beginner: 3 }, 'His motorcycle helmet is saving your seat.'),
  o('🎓', 'Good, but my friends at home speak English', { C: 6.5, Z: 7.8 }, { gap: 5, he: -4 }, 'We found the one with peanut butter.', il),
  o('🗽', 'Like Brooklyn, before the traffic', { C: 3.5 }, { 'r:nyc': 4 }, 'There is no "before the traffic".', us) ] },

{ id: 'mechitza', q: 'You run the minyan. Which email do you send?', when: c => lead(c, 'lib', 'egal', 'coed') || c.who === 'c', o: [
  o('⚖️', 'Fully egalitarian. Everybody leads', { R: 1.2 }, { egal: 5 }, 'Now everybody is responsible for the kugel.'),
  o('🪟', 'Orthodox, with every door open that can be', { R: 3 }, { lib: 3, mo: 3, egal: -2, pastoral: 2 }, 'You checked every door. Twice.'),
  o('🎵', 'Four-part harmony is the only rule', { M: 8 }, { sing: 5, egal: 1 }, 'The altos have a WhatsApp group.'),
  o('🏳️‍🌈', 'It says who we are on the sign, big', { R: .5, M: 7 }, { small: 3, arts: 3, egal: 3 }, 'I like the sign. Good font.'),
  o('📚', 'Minyan? I came for the texts', { C: 9, M: 5 }, { thought: 4, academic: 3, egalish: 3 }, 'We need a tenth. You are holding a book. Close enough.'),
  o('🌊', 'No minyan. A discussion, on a beach', { R: 0, C: 9.5 }, { secular: 8, beach: 2, volunteer: 1 }, 'Someone brought a Bialik poem and a watermelon.', il) ] },

{ id: 'hebrew', q: 'How is your Hebrew?', when: c => c.land !== 'us' && some(c, 'he') && !lead(c, 'yid') && c.who !== 'c', o: [
  o('🗣️', 'I argue with taxi drivers and win', {}, { he: 4 }, 'Nobody wins. But I respect it.'),
  o('📖', 'I read fine. I speak like the Mishnah', {}, { he: 1 }, 'You asked for a bus in Aramaic.'),
  o('🥙', '"Ani rotzeh… laffa"', { X: 5 }, { he: -5, gap: 1.5 }, 'A complete sentence. A complete meal.') ] },

{ id: 'where', q: c => c.land === 'us' ? 'Where do you get off the train?' : 'Where do you get off the train?', when: c => c.regions.length > 1 && !c.done('terrain'), o: [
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
  ['tanach', 'Tali, 19', 'Has found a chiasm. It is always a chiasm. This one is actually a chiasm.', { tanach: 3 }],
  ['volunteer', 'Benny, 20', 'Late to learn with you because he was delivering food to a widow. You can\'t even be mad.', { volunteer: 3 }],
  ['egal', 'Rachel, 27', 'Will learn with anyone, footnotes everything, and brought a babka.', { egal: 3, lib: 1.5 }],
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
  D('modern', 'I have seen the movie', { C: 8, R: 6 }, { college: 1 }, 'What movie?', { C: 1, R: 9.5 }, {}),
  D('elite', 'Throw me in the deep end', { X: .8, I: 9.6 }, { elite: 3 }, 'The shallow end has nicer people', { X: 5.5 }, { warm: 3, elite: -3 }),
  D('stay', 'I finish every book I start', { I: 9 }, { post: 3, gap: -2 }, 'I leave the party while it is still fun', {}, { gap: 3, post: -2 }),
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
const DUEL_N = 4, BLIND_N = 2;
const DUEL_Q = ['This or that?', 'Quick! No thinking', 'Okay, but which one is more you?', 'Last one like this, bli neder'];

// ——— Scoring ———
const tagPts = (y, g) => { let s = 0; for (const k in g) if (k.startsWith('r:') ? y.region === k.slice(2) : y.tags.includes(k)) s += g[k]; return s; };
const byId = Object.fromEntries(FLOW.map(q => [q.id, q]));

// answers: [{ id, p }] in order. p = option numbers, slider values, { cardId: true/false }, 'a'/'b', or a yeshiva number
function state(answers) {
  const n = {}, d = {}, T = {}, direct = {}; let who = null, land = null;
  const add = (op, w = 1) => { for (const k in op.v) { n[k] = (n[k] || 0) + op.v[k] * w; d[k] = (d[k] || 0) + w; }
    for (const k in op.g) T[k] = (T[k] || 0) + op.g[k] * w; };
  for (const { id, p } of answers) {
    if (id.startsWith('duel:')) { add(DUELS.find(x => x.id === id.slice(5))[p], .8); continue; }
    if (id.startsWith('blind:')) { p.shown.forEach(i => direct[i] = (direct[i] || 0) + (i === p.pick ? 7 : p.pick == null ? -5 : -1.5)); continue; }
    const q = byId[id];
    if (q.kind === 'sliders') q.o.forEach((s, j) => { n[s.ax] = (n[s.ax] || 0) + p[j] * 1.6; d[s.ax] = (d[s.ax] || 0) + 1.6; });
    else if (q.kind === 'swipe') for (const k in p) { const g = CARDS.find(x => x[0] === k)[3]; for (const t in g) T[t] = (T[t] || 0) + g[t] * (p[k] ? .8 : -.5); }
    else { p.forEach(j => add(q.o[j], 1 / Math.sqrt(p.length)));
      if (id === 'who') who = 'mwc'[p[0]];
      if (id === 'land') land = ['il', 'us', 'any'][p[0]]; }
  }
  const u = {}; for (const k in n) u[k] = n[k] / d[k];
  const pool = _Y.filter(y => (!who || (who === 'm' ? y.who !== 'w' : who === 'w' ? y.who !== 'm' : y.who === 'c')) && (!land || land === 'any' || y.land === land));
  const rank = pool.map(y => {
    let s = 0, w = 0;
    for (const k in u) { const c = AXIS_W[k] * Math.min(1, .45 + d[k] * .2); s += c * (u[k] - y.v[k]) ** 2; w += c; }
    const far = w ? Math.sqrt(s / w) : 0, t = tagPts(y, T) / Math.sqrt(2.2 + y.tags.length * .35);
    return { y, far, t, s: 60 - 7 * far + 1.7 * t + (direct[y.i] || 0) };
  }).sort((a, b) => b.s - a.s || a.y.i - b.y.i);
  const top = rank.slice(0, 16);
  const c = { u, T, who, land, rank, d,
    near: tags => top.length ? top.filter(r => r.y.tags.some(t => tags.includes(t))).length / top.length : 0,
    regions: [...new Set(rank.slice(0, 40).map(r => r.y.region))],
    done: id => answers.some(a => a.id === id) };
  // at least 4: the blind date always seats four
  c.left = Math.max(Math.min(4, rank.length), rank.filter(r => r.s > rank[0].s - Math.max(12, 40 - answers.length * 1.4)).length);
  return c;
}

// How well does something split the front-runners?
const spread = (rs, f) => { const x = rs.map(f), m = x.reduce((a, b) => a + b, 0) / x.length; return x.reduce((a, b) => a + (b - m) ** 2, 0) / x.length; };
const opts = (q, c) => q.o.map((op, j) => ({ ...op, j })).filter(op => !op.show || op.show(c));

function next(answers) {
  const c = state(answers), seen = id => answers.some(a => a.id === id);
  for (const q of FLOW) {
    if (seen(q.id) || (q.when && !q.when(c))) continue;
    if (q.kind === 'swipe') {
      const rs = c.rank.slice(0, 24);
      const cards = CARDS.map(k => [k, spread(rs, r => tagPts(r.y, k[3]))]).filter(x => x[1] > 0 && (x[0][0] !== 'tanach' && x[0][0] !== 'egal' || c.who !== 'm')).sort((a, b) => b[1] - a[1]).slice(0, q.n).map(x => x[0]);
      if (cards.length < 3) continue;
      return { id: q.id, kind: 'swipe', q: q.q, hint: q.hint, cards, c };
    }
    const list = q.kind === 'sliders' ? q.o : opts(q, c);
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
    return { id: 'blind:' + (blinds.length + 1), kind: 'blind', q: blinds.length ? (champ ? 'Your letter is back, with competition' : 'Fine! Four new letters') : 'Four secret letters', hint: 'Open them. Which one is about you?', list: shown.slice().sort((a, b) => (a.i * 7919) % 31 - (b.i * 7919) % 31), c };
  }
  return { id: 'end', kind: 'end', c };
}

// A rough count of what is still to come, for the progress bar
function togo(answers) {
  const c = state(answers), seen = id => answers.some(a => a.id === id);
  const flow = FLOW.filter(q => !seen(q.id) && (!q.when || q.when(c))).length;
  return flow + Math.max(0, DUEL_N - answers.filter(a => a.id.startsWith('duel:')).length) + Math.max(0, BLIND_N - answers.filter(a => a.id.startsWith('blind:')).length);
}

const percent = r => Math.round(Math.max(31, Math.min(99, 98 - Math.max(0, r.far - .6) * 9 + Math.min(4, r.t * .3))));

// Things the Mashgiach notices when two answers don't go together
const CATCH = [
  [a => a('midnight', 5) && a('stage', 3), 'You need a recharge AND you are up for vasikin. Pick a battery.'],
  [a => a('head', 0) && a('yom', 0), 'Brim down, flag cape. I have so many questions and I love it.'],
  [a => a('head', 2) && a('aunt', 2), 'A shtreimel and a mattress topper. You contain multitudes.'],
  [a => a('head', 4) && a('yom', 3), 'A knitted kippah, saying Tachanun loudly. You are a one-man machlokes.'],
  [a => a('red', 1) && a('rambam', 4), 'You debunked the string and then went "deeper level". Interesting.'],
  [a => a('stage', 1) && a('midnight', 3), 'You owe a man a shtickel Torah and you are ordering fries!'],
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
  if (last.id === 'sliders') return last.p[0] > 8 && last.p[1] < 3 ? 'Six hours of learning and a falafel in the library! I need to lie down.' : last.p[0] < 3 && last.p[1] < 3 ? 'A nap and a falafel. You are on vacation inside.' : last.p[2] > 8 ? 'You are the chazzan AND you are crying. Tissues are by the bimah.' : last.p[2] < 2 ? 'You checked your watch. The chazzan saw!' : 'Balanced. Suspicious, but balanced.';
  if (last.id === 'chavrusa') { const y = Object.values(last.p).filter(Boolean).length; return y === 0 ? 'Nobody? You will be learning with the wall.' : y >= 5 ? 'You said yes to nearly everyone. Shidduchim will be easy.' : `${y === 1 ? 'One yes' : y + ' yeses'}. They said yes too. I didn't tell them about the snoring.`; }
  if (last.id.startsWith('blind:')) return last.p.pick == null ? 'None? The mailman is a little hurt.' : 'Ooh! I wrote that one myself.';
  return '';
}

if (typeof module !== 'undefined') module.exports = { FLOW, CARDS, DUELS, state, next, togo, percent, remark, tagPts, opts };
