# Find My Yeshiva

A funny quiz that matches you to one of 214 real yeshivas in Israel and America.

**Play it:** https://pragerm26.github.io/find-my-yeshiva/

- The questions change with your answers. After every answer all the yeshivas are ranked again, and that ranking picks the next question, the choices in it, the chavrusa cards, the this-or-that rounds and the secret letters.
- From Brisk to YCT: Litvish, chassidish, Chabad, Breslov, Sephardic, hesder, Modern Orthodox, rationalist, kiruv, open and egalitarian. Mostly men's yeshivas, plus some for women and some for everyone.
- Plain HTML, CSS and JavaScript. Nothing to install, and it saves and sends nothing about you.

It is a joke quiz. The descriptions and the 0–10 scores are a friendly guess, not a ranking and not advice. No yeshiva here asked to be in it or approved it. Found a mistake? Open an issue.

## Changing things

- `data.js`: the yeshivas, one line each. The top of the file explains the columns.
- `quiz.js`: the questions, the jokes and the scoring.
- `formats.js`: how each question looks (the departures board, the dorm, the page of Gemara).
- `app.js` and `style.css`: the page.
- `node tools/check.js`: checks that every yeshiva can still win and that no path gets stuck, and that no question asks about yeshiva directly. Run it after any change.

The one rule for questions: never ask about yeshiva. Ask everyday, silly things that give away a person's hashkafa and derech halimud.
