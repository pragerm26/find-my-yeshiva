# Find My Yeshiva

A funny quiz that matches you to one of 227 real yeshivas in Israel and America.

**Play it:** https://pragerm26.github.io/find-my-yeshiva/

- The questions change with your answers. After every answer all the yeshivas are ranked again, and that ranking picks the next question, the choices in it, the chavrusa cards, the this-or-that rounds and the secret letters.
- After an update, raise the `?v=` number in index.html, so that nobody gets a mix of old and new files.
- Six deep questions, taking turns between derech halimud (one month and one masechta, two men with one tallis) and hashkafa (Shakespeare, the seat next to you on the plane), are picked from nineteen: whichever split your front-runners best. What you did not pick counts too.
- From Brisk to YCT: Litvish, chassidish, Chabad, Breslov, Sephardic, hesder, Modern Orthodox, rationalist, kiruv, open and egalitarian. Men's yeshivas, plus 27 coed ones on the far left (Conservative, Reform, Reconstructionist, Renewal, pluralistic, secular and a few more). A coed one only comes up for somebody who answers that way.
- Every yeshiva gets a roast, with love. Tease the place, never a person.
- Plain HTML, CSS and JavaScript. Nothing to install, and it saves and sends nothing about you.

It is a joke quiz. The descriptions and the 0–10 scores are a friendly guess, not a ranking and not advice. No yeshiva here asked to be in it or approved it. Found a mistake? Open an issue.

## Changing things

- `data.js`: the yeshivas, one line each. The top of the file explains the columns.
- `quiz.js`: the questions, the jokes and the scoring.
- `formats.js`: how each question looks (the departures board, the dorm, the page of Gemara).
- `app.js` and `style.css`: the page.
- `node tools/check.js`: checks that every yeshiva can still win and that no path gets stuck, and that no question asks about yeshiva directly. Run it after any change.
- Every yeshiva has to really come up. `node tools/balance.js` shows how often each one does; `node tools/balance.js learn` tunes it again after you change yeshivas or questions.

The one rule for questions: never ask about yeshiva. Ask everyday, silly things that give away a person's hashkafa and derech halimud.
