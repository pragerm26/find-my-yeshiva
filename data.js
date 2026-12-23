// The yeshivas. One line each:
// name | town | region | who (m men, w women, c everyone) | tags | R Z C I B M S X | what it is | you belong here if…
// R how far right (0 pluralist, 10 very yeshivish)   Z Zionist   C college and the wide world   I hours of learning
// B lomdus (0 practical, 10 pure analysis)   M heart, singing, chassidus   S strictness   X good for beginners
// The numbers are one person's friendly guess, not a ranking.
const RAW = `
Beth Medrash Govoha (BMG)|Lakewood, NJ|nj|m|lit lomdus big post|9.3 2.5 3 9.6 8 3 5 1|The giant. The biggest yeshiva in America, with a town built around it.|You need a map, a schedule and a bike to find your own chavrusa.
Ner Israel|Baltimore, MD|oot|m|lit big college mussar|8.6 4 6 8.7 7 4 6.5 3|A classic Litvish yeshiva with its own campus, known for letting talmidim do college at night.|You have a blatt shiur at noon and an accounting final at seven.
Telshe Cleveland|Wickliffe, OH|oot|m|lit lomdus mussar strict|9.3 2 1.5 9 8.8 3 9 1.5|Telz, moved from Lithuania to Ohio. Order, logic and seriousness.|You came to seder early and you were still the last one there.
Telshe Chicago|Chicago, IL|oot|m|lit lomdus mussar|9 2.5 2.5 8.8 8.4 3.5 8 2|The Chicago branch of the Telz tradition.|You say "Telzer derech" and also "deep dish".
Telshe Riverdale|Bronx, NY|nyc|m|lit lomdus small|9 2.5 3 8.7 8.4 3.5 7 2|Telz in the Bronx: a small yeshiva on a quiet hill.|You tell people you live in the Bronx just to see their face.
Chofetz Chaim (RSA)|Queens, NY|nyc|m|lit mussar lomdus teach big|8.3 4 5 8.7 9 4.5 6 3.5|Slow, deep Gemara, lots of mussar, and a mission to go teach Torah all over America.|You spent a month on one Tosafos and called it "a quick overview".
Chaim Berlin|Brooklyn, NY|nyc|m|lit lomdus thought big|8.8 2.5 4.5 8.8 8 5.5 5.5 2|A Brooklyn powerhouse with a taste for deep Jewish thought, in the path of Rav Hutner.|You read Pachad Yitzchak for fun, then again to understand it.
Torah Vodaath|Brooklyn, NY|nyc|m|lit heimish big|8.7 3 4.5 8.3 7 5.5 5.5 3|One of the oldest big yeshivas in America. Litvish learning with a chassidish heartbeat.|Your grandfather went here. So did everyone else's.
Mir Brooklyn|Brooklyn, NY|nyc|m|lit mussar lomdus|9.1 2.5 3 8.9 7.8 4 6.5 2|Mirrer Yeshiva on Ocean Parkway, rebuilt after Shanghai.|You bring up Shanghai within five minutes of meeting anyone.
Philly|Philadelphia, PA|oot|m|lit lomdus strict elite|9.2 2.5 2.5 9.3 8.7 3 8 1|The Talmudical Yeshiva of Philadelphia. Small numbers, enormous reputation.|Your bechina was more stressful than your SAT, your road test and your vort combined.
Scranton (Beth Moshe)|Scranton, PA|oot|m|lit mussar small|8.9 2.5 2.5 8.7 7.8 4 7 2|A mountain-town yeshiva where nothing distracts you from learning.|Everyone makes the Office joke. You have never seen it. (Sure.)
Mesivtha Tifereth Jerusalem (MTJ)|Lower East Side, NY|nyc|m|lit halacha small post|8.8 3 4 8 5 4 4.5 3|Rav Moshe Feinstein's yeshiva. Halacha lives here.|You settle every argument with "let's look at the Igros Moshe".
Yeshiva of Staten Island|Staten Island, NY|nyc|m|lit halacha small|9 2.5 3 8.7 7 4 7 2|A quiet, leafy yeshiva over the bridge, from the family of MTJ.|You think the toll is a fence around the Torah.
Sh'or Yoshuv|Lawrence, NY|li|m|lit sing warm chill|8 5 5.5 7.7 6 7.5 3.5 6|A warm Five Towns yeshiva that finds the spark in every kind of guy.|Your rebbi hugged you before he knew your name.
Yeshiva of Far Rockaway|Far Rockaway, NY|li|m|lit mussar lomdus|8.7 3 4.5 8.6 7.8 4.5 6 2.5|Derech Ayson: a serious, close-knit yeshiva near the beach.|You live by the ocean and have seen it twice.
Yeshiva B'nei Torah (YBT)|Far Rockaway, NY|li|m|rational thought lomdus rambam small college|7.2 5 7.5 8.4 9.6 .6 3.5 3.5|Rabbi Yisrael Chait's yeshiva: razor-sharp Gemara, the Rambam's philosophy, and no patience for superstition.|Someone offered you a red string and got a 40-minute shiur on causality.
Long Beach|Long Beach, NY|li|m|lit mussar beach|9 2.5 3 8.8 7.5 5.5 7 2|The Rabbinical College of Long Island: mussar and Gemara a block from the boardwalk.|You do cheshbon hanefesh to the sound of waves.
Shaar HaTorah|Kew Gardens, NY|nyc|m|lit lomdus college|8.5 3.5 5.5 8.6 8.5 3.5 5.5 2.5|A Queens yeshiva with sharp lomdus, where many talmidim also earn a degree.|You take the E train and use it for chazara.
Yeshiva Derech Chaim|Brooklyn, NY|nyc|m|lit lomdus post|8.9 2.5 4 8.7 8 4 5 1.5|A respected Boro Park beis medrash for serious learners.|You are in Boro Park for the learning. The kugel is a side benefit.
Yeshivas Novominsk|Brooklyn, NY|nyc|m|lit chas heimish strict|9.4 2 2.5 8.7 7 6 7.5 1.5|Kol Yehuda: a chassidish court with a yeshivish-style beis medrash.|You own a beketshe and a strong opinion on Rav Chaim.
Bais Binyomin|Monsey, NY|monsey|m|lit lomdus|9 2.5 3 9 8.6 3.5 6.5 1.5|The yeshiva formerly known as "Stamford", now in Monsey.|You still call it Stamford.
Beth Shraga|Monsey, NY|monsey|m|lit mussar small|8.9 2.5 3 8.5 7.3 4 6 2.5|One of Monsey's veteran yeshivas.|You remember when Monsey had trees. Or your rebbi does, often.
Central Yeshiva Beth Joseph (Novardok)|Airmont, NY|monsey|m|lit mussar small|9.2 2 2 8.6 6.5 5.5 7.5 2|Heir to Novardok, the most fearless mussar movement ever.|You would walk into a pharmacy and ask for nails. For your middos.
Ohr HaMeir (Peekskill)|Cortlandt Manor, NY|monsey|m|lit mussar nature|8.9 2.5 3 8.6 7.5 4 6.5 2|A Hudson Valley yeshiva with a big campus and fresh air.|You saw a deer during second seder and gave it a vort.
South Fallsburg (Zichron Moshe)|South Fallsburg, NY|monsey|m|lit mussar nature strict|9.5 1.5 1 9.2 8 5 8 1|Serious Torah in the Catskills, all year and not just in summer.|You know the Catskills in February. Nobody should know that.
Yeshiva Gedolah of Passaic|Passaic, NJ|nj|m|lit lomdus mussar strict|9.2 2 2 9.1 8.5 3.5 8 1|A top-tier Litvish yeshiva in a warm New Jersey town.|You can say "chap a shtickel lomdus" with a straight face.
Yeshiva Gedolah Zichron Leyma|Union, NJ|nj|m|lit mussar small|8.9 2.5 3 8.6 7.5 4 6.5 2|A close-knit North Jersey yeshiva.|You explain where it is by naming three highways.
Adelphia (Talmudical Academy of NJ)|Adelphia, NJ|nj|m|lit warm nature|8.6 3 4 8 6.8 5 5.5 4|A country yeshiva in Monmouth County with a warm name.|You are ten minutes from Lakewood traffic and a world away from it.
Yeshiva Gedolah of Cliffwood|Keyport, NJ|nj|m|lit lomdus|9 2.5 3.5 8.8 7.9 4 6 1.5|A respected yeshiva near the Jersey shore.|You went "down the shore" and came back with a chaburah.
Yesodei HaTorah|Lakewood, NJ|nj|m|lit lomdus|9.2 2 2.5 8.9 7.8 4 6.5 1.5|A Lakewood beis medrash with a serious daily schedule.|You double-parked for mincha and felt at home.
Toras Chaim Lakewood|Lakewood, NJ|nj|m|lit warm|9 2.5 3 8.6 7.2 5 6 2.5|One of the many batei medrash that make Lakewood Lakewood.|Someone asked "which yeshiva in Lakewood?" and you got tired just thinking about it.
Bais Medrash Toras Chesed|Lakewood, NJ|nj|m|lit warm small|8.9 2.5 3 8.5 7 5.3 6 3|A smaller Lakewood yeshiva for guys who like being known by name.|You want Lakewood learning without needing a badge to get in.
Rabbi Jacob Joseph (RJJ)|Edison, NJ|nj|m|lit college warm|8.2 4 5.5 8 6.8 4.5 5 3.5|A historic New York name that moved out to Edison.|You are 120 years old in school pride.
Rochester (TIUNY)|Rochester, NY|oot|m|lit mussar small teach|8.4 3.8 4.5 8.4 8.5 4.5 6 3.5|A Chofetz Chaim branch in the snow belt.|You learned hilchos muktzeh with a snow shovel in hand.
Talmudic College of Florida|Miami Beach, FL|oot|m|lit lomdus beach|8.7 3 4 8.6 8 4.5 5.5 3|Litvish lomdus under the palm trees.|Your black hat has a tan line.
Yeshiva Gedolah of Greater Detroit|Oak Park, MI|oot|m|lit lomdus|9 2.5 3 8.9 8 4 6.5 2|A strong Midwest yeshiva in a friendly community.|Three families are fighting over you for Shabbos lunch.
Yeshiva of Greater Washington|Silver Spring, MD|oot|m|lit thought college warm|8.3 4.5 6 8.3 7 5.5 5 3.5|Tiferes Gedaliah: a thoughtful yeshiva near DC that thinks hard about real life.|You can argue about a Ramchal and the Beltway in one breath.
Yeshiva Toras Chaim of Denver|Denver, CO|oot|m|lit mussar nature|8.9 2.8 3.5 8.5 7.3 4.5 6.5 3|A pioneering yeshiva a mile high.|You get dizzy from the sugya. Or it is the altitude.
Yeshiva Gedolah of Waterbury|Waterbury, CT|oot|m|lit warm sing sports big|8.3 3.8 4.5 8 6.3 7 4 5|A big-hearted yeshiva known for warmth, ruach and seeing the good in every bochur.|You have cried at a kumzitz and dunked on someone the same night.
Wisconsin Institute for Torah Study (WITS)|Milwaukee, WI|oot|m|lit teach college small|8.2 4 5.5 8 8 4.5 5.5 4|A lakefront Milwaukee yeshiva in the Chofetz Chaim family.|You have worn a coat over a coat over a tzitzis.
Bais HaMedrash of Baltimore|Baltimore, MD|oot|m|lit warm small|8.8 2.8 3.5 8.5 7.2 5 6 3|Baltimore's other yeshiva: smaller and personal.|You keep having to say "no, not Ner Yisroel".
Yeshiva Zichron Aryeh|Bayswater, NY|li|m|lit warm small|8.7 3 4.5 8.4 7.2 5 5 3|A Far Rockaway–area yeshiva with a neighborly feel.|You fall asleep to planes landing at JFK and call it white noise.
Heichal Dovid|Far Rockaway, NY|li|m|lit lomdus small|8.8 3 4 8.6 7.7 4 6 2|A Far Rockaway beis medrash for growing learners.|You can point to five yeshivas from your dorm window.
Mercaz HaTorah of Belle Harbor|Belle Harbor, NY|li|m|lit warm beach sports|8 4.5 5 7.5 6 6 4.5 5|A yeshiva right by Rockaway Beach.|You keep sand in your Gemara. Not on purpose.
Yeshiva Sholom Shachna|Brooklyn, NY|nyc|m|lit warm small|8.6 3 4.5 8.1 6.6 5 5 3.5|A Flatbush yeshiva with a personal touch.|You believe small shiurim are better and small coffees are worse.
Yeshiva Gedolah Ohr Yisrael|Brooklyn, NY|nyc|m|lit lomdus college|8.6 3 5 8.4 7.6 4 5.5 2.5|A Marine Park–area beis medrash with a serious morning.|You have a favorite parking spot on Nostrand and tell no one.
Lander College for Men (Beis Medrash L'Talmud)|Queens, NY|nyc|m|college lit mo lomdus|7.3 6 8.5 7.6 7.5 4 3.5 3.5|Touro's yeshiva and college in one: real seder, real degree.|You want a yeshiva, a CPA license and parking.
Yeshiva University (YU / RIETS)|Washington Heights, NY|nyc|m|mo college lomdus big torahumadda|5.6 8.6 9.6 7.4 8.2 4 3 4.5|Torah Umadda headquarters: world-class roshei yeshiva and organic chemistry in one building.|You heard a two-hour shiur, a finance lecture and a Maccabeats joke before dinner.
Hebrew Theological College|Skokie, IL|oot|m|mo college halacha|7 6.8 7.5 7.4 6.5 4 4.5 3.5|"Skokie": a Midwest yeshiva that has trained American rabbis for a century.|You believe a hot dog has no ketchup and a rabbi has a good sense of humor.
Yeshivat Chovevei Torah (YCT)|Riverdale, NY|nyc|m|lib mo pastoral post semicha college|2.8 7 9 6.6 5.5 6 2 4|An open-minded Modern Orthodox rabbinical school with pastoral training and big questions welcome.|You asked "but how did that make the Tanna feel?" and everyone took notes.
Yeshivat Maharat|Bronx, NY|nyc|w|lib mo pastoral post semicha halacha|2.6 7 9 7 5.5 6 2.5 3|The first yeshiva in North America to ordain Orthodox women as clergy.|You can pasken it, preach it and organize the meal train for it.
Hadar|Upper West Side, NY|nyc|c|egal lib sing thought halacha|1.4 6 9 7 6.5 7.8 2 5|A traditional, egalitarian yeshiva with serious text study and gorgeous singing.|You harmonize. At Mincha. On a Tuesday.
Drisha|New York, NY|nyc|c|lib mo egalish thought tanach|3 6.8 9 6.6 7 5 1.5 5|A pioneer in high-level Talmud learning for women, now with programs for everyone.|You have been waiting for someone to ask what you think of the Ritva.
SVARA|Chicago, IL|oot|c|lib egal small arts beginner|.4 2.5 8.5 5.5 6 7 1 8|A "traditionally radical" queer yeshiva where everyone cracks open Talmud in the original.|You looked up one word in Jastrow and had a feeling.
Ateret Torah|Brooklyn, NY|nyc|m|seph halacha big strict|8.9 4 3 8.4 6 5.5 7 3|The big Sephardic yeshiva of Flatbush.|Your bet medrash smells like Torah and your mother's rice.
Mikdash Melech|Brooklyn, NY|nyc|m|seph halacha warm kabbalah|8.2 5.5 4 7.8 5 6.8 5 4.5|A warm Sephardic yeshiva in Flatbush with Moroccan roots.|You think Selichot is the best month-long concert of the year.
Ohr Somayach Monsey|Monsey, NY|monsey|m|kiruv beginner lit warm|7.8 4.5 6.5 6.8 6 5 3 9|A home in Monsey for men who are new to learning, or returning to it.|You learned aleph-beis last year and are now correcting your uncle.
Hadar Hatorah|Crown Heights, NY|nyc|m|kiruv beginner chabad warm|8 4.5 5 6.8 3.5 8.8 4 9.5|Chabad's yeshiva for newcomers, open since 1962 and called the first of its kind.|You came for one Shabbos. That was four years ago.
Tiferes Bachurim|Morristown, NJ|nj|m|kiruv beginner chabad warm|7.8 4.8 6 6.6 3.5 8.5 3.5 9.3|A Chabad program in Morristown for college-age beginners.|You own a hockey stick, a Tanya and three questions.
Rabbinical College of America|Morristown, NJ|nj|m|chabad strict|9 3.5 2 8.3 4.5 9 7 2|The Lubavitcher yeshiva of Morristown.|You see a mall and think "mivtzoyim".
Oholei Torah|Crown Heights, NY|nyc|m|chabad big|9.2 3.5 1 8.3 4.5 9.4 6 2|A flagship Chabad yeshiva on Eastern Parkway.|You can fit a farbrengen into any size room, at any hour, on no notice.
Tomchei Tmimim 770|Crown Heights, NY|nyc|m|chabad big sing|9.3 3.5 1 8 4 9.8 4.5 2|Learning in 770 itself, the center of the Chabad world.|You have never once asked "which 770?"
Yeshiva Ohr Elchonon Chabad (LA)|Los Angeles, CA|oot|m|chabad beach strict|9.1 3.5 2 8.3 5.5 9 6.5 2|West Coast Lubavitch, with a strong name in Gemara.|You put tefillin on a man dressed as Spider-Man on Hollywood Boulevard.
Yeshiva Gedolah of Miami|Miami Beach, FL|oot|m|chabad beach warm|8.9 4 2 7.9 4.5 9 5 3|A Lubavitcher yeshiva with an ocean breeze.|You are on shlichus. It is 82 degrees. Someone has to.
Satmar (United Talmudical Seminary)|Williamsburg, NY|nyc|m|chas yid strict big antiz|10 0 .5 8.3 4.5 7 8.5 1|The heart of Satmar in Williamsburg.|You give directions in Yiddish to people who did not ask.
Satmar Kiryas Joel (UTA)|Monroe, NY|monsey|m|chas yid strict big antiz nature|10 0 .3 8.3 4.5 7 9 1|Satmar's own town upstate, with its own mesivta.|Your whole zip code came to your bar mitzvah.
Bobov|Boro Park, NY|nyc|m|chas yid sing big|9.6 1.8 1.2 8 4.5 9 7 1.5|Bnei Zion of Bobov: a warm chassidus famous for its music and Purim shpiels.|You can hum forty nigunim and name the year of each one.
Bobov-45|Boro Park, NY|nyc|m|chas yid sing|9.6 1.8 1.2 8.2 4.8 8.7 7.2 1.5|The Talmudical Seminary of Bobov, on 50th Street.|You explain the numbers to outsiders and it takes a while.
Vizhnitz Monsey|Monsey, NY|monsey|m|chas yid sing strict|9.7 1 1 8.1 4.5 8.8 7.5 1.2|A major Vizhnitz court in Rockland County.|You think a tish that ends before 2 a.m. is a kiddush.
Skver|New Square, NY|monsey|m|chas yid strict quiet nature|10 1 .2 8.3 4.2 8 9 1|Chassidic life in its own village, far from the noise.|You heard a car horn once. You did not like it.
Karlin-Stolin|Boro Park, NY|nyc|m|chas yid loud sing|9.5 2.2 1.5 8 4.6 9 6.5 1.8|The chassidus that davens at full volume.|Your inside voice at Shacharis set off a car alarm.
Belz (Machzikei Hadath)|Boro Park, NY|nyc|m|chas yid big|9.6 2 1.2 8 4.7 8 7 1.8|The American home of Belz.|You think every shul is a bit small.
Nitra|Williamsburg, NY|nyc|m|chas yid strict lomdus|9.9 .5 .5 8.6 6 5.5 8.5 1|A Hungarian yeshiva rebuilt in America after the war, with a serious name in learning.|You can hear an Oberland accent from across the street.
Pupa (Kehilath Yakov)|Williamsburg, NY|nyc|m|chas yid strict|9.9 .7 .5 8.4 4.8 6.8 8.3 1|Pupa: a Hungarian chassidus with a gentle style and high standards.|You are the calm one in Williamsburg.
Spinka (Imrei Yosef)|Boro Park, NY|nyc|m|chas yid sing small|9.7 1 .8 8 4.3 8.6 7.3 1.3|A passionate Hungarian chassidus.|You shake so much in davening that your phone counts it as steps.
Kasho|Brooklyn, NY|nyc|m|chas yid small strict|9.8 .7 .6 8 4.3 7.6 8 1.2|A smaller Hungarian chassidus with loyal families.|You wanted a chassidus your cousin had not already joined.
Sanz-Klausenburg|Boro Park, NY|nyc|m|chas yid lomdus strict|9.7 1.8 1 8.8 5.8 7.3 8 1.2|A chassidus that takes tests on whole masechtos seriously.|You have been tested on 400 blatt and offered herring as a prize.
Arugath Habosem|Brooklyn, NY|nyc|m|chas yid strict lomdus small|9.9 .4 .4 8.4 5.3 6.3 8.5 1|A Hungarian yeshiva in the path of the sefer it is named for.|You keep a siddur from 1958 because the new one moved a comma.
Aleksander (Tiferes Shmiel)|Brooklyn, NY|nyc|m|chas yid small sing|9.5 1.8 1 7.9 4.4 8.5 6.8 1.8|A smaller Polish chassidus with a long memory.|You like your chassidus vintage.
Yeshiva Shaar Ephraim|Monsey, NY|monsey|m|lit heimish small|9.1 2.2 2.5 8.4 6.8 5.2 6.5 2|A heimish Monsey yeshiva.|You describe everything good as "geshmak", including parking.
Yeshiva D'Monsey|Monsey, NY|monsey|m|lit heimish lomdus|9.2 2 2.3 8.7 7.4 4.8 6.8 1.6|A Monsey beis medrash where Litvish meets heimish.|You have been to three vorts tonight and it is only Monday.
Brisk: Rav Avrohom Yehoshua's|Jerusalem|jlm|m|lit brisk lomdus elite|10 0 .1 9.8 10 1 6 0|The Brisker Rav's grandson's yeshiva. Kodshim, precision, and an acceptance process of legend.|You read this and said "tzvei dinim". There are two ways to belong here.
Brisk: Rav Dovid's|Gush Shmonim, Jerusalem|jlm|m|lit brisk lomdus elite|9.8 .3 .3 9.7 10 1.2 5.5 0|The Brisk that generations of Americans mean when they say "I learned by Rav Dovid".|You waited outside a door for three weeks and call it the best zman of your life.
Mir Yerushalayim|Jerusalem|jlm|m|lit big lomdus post|9.3 2 1.5 9.4 8 4 3 2|The largest yeshiva around: thousands of men, every kind of shiur, and one very packed street.|You found your seat, your chavrusa and your rebbi by getting lost.
Mir Brachfeld|Modiin Illit|center|m|lit big lomdus he|9.4 1.5 1 9.3 8 3.5 6 1|The Mir's branch in Brachfeld, full of strong Israeli bochurim.|You like the Mir but want to see the floor.
Chevron|Givat Mordechai, Jerusalem|jlm|m|lit lomdus big he elite|9.2 1.8 1 9.4 8.5 3.5 4 .6|Knesses Yisrael, straight from Slabodka by way of Chevron. Proud, polished, brilliant.|Your hat costs more than your phone. Gadlus ha'adam!
Ponevezh|Bnei Brak|bb|m|lit lomdus big he elite|9.6 1 .5 9.6 8.8 3 5 .5|The yeshiva on the hill. The most famous address in Bnei Brak.|You believe the sweetest words in Hebrew are "Rav Shach said".
Slabodka Bnei Brak|Bnei Brak|bb|m|lit lomdus mussar he elite|9.6 1 .5 9.6 8.9 3.5 7 .5|Lithuanian greatness, with a Bnei Brak address.|You stand up straight because you are the crown of creation.
Kol Torah|Bayit Vegan, Jerusalem|jlm|m|lit halacha strict he|9.2 2 1.5 9.2 7.3 3.5 8 .8|Founded by German rabbis, and led for decades by Rav Shlomo Zalman Auerbach.|You were on time, and you brought a pen.
Kamenitz|Jerusalem|jlm|m|lit lomdus he|9.4 1.4 .8 9.2 8.3 3.5 6.5 .7|An old Lithuanian name with a big Jerusalem family.|You think Rav Boruch Ber is relatable.
Ohr Elchonon|Jerusalem|jlm|m|lit lomdus mussar he|9.4 1.3 .8 9.2 8.2 4 6.5 .8|A strong Israeli Litvish yeshiva carrying Rav Elchonon Wasserman's name.|Your Kovetz Shiurim has more tape than paper.
Tifrach|Tifrach, the Negev|south|m|lit lomdus nature he strict|9.6 1 .4 9.4 8.3 4 7.5 .6|A pure Litvish yeshiva in a quiet Negev moshav.|You wanted Lithuania, but warmer.
Grodno|Ashdod|south|m|lit lomdus beach he|9.4 1.3 .7 9.2 8.8 3.5 6.5 .7|Grodno, reborn by the sea in Ashdod.|You keep Shaarei Yosher in your beach bag.
Orchos Torah|Bnei Brak|bb|m|lit halacha big he|9.8 .6 .3 9.3 7 3.8 7.5 .7|A large Bnei Brak yeshiva in the world of Rav Shteinman and Rav Chaim Kanievsky.|You measure everything in Chazon Ish shiurim, including soup.
Beis Mattisyahu|Bnei Brak|bb|m|lit lomdus mussar he|9.6 1 .4 9.3 8.3 4 7 .6|A respected Bnei Brak yeshiva with a deep, careful style.|You wrote three pages on one line, then crossed out two.
Tiferes Tzion (Wolfson)|Bnei Brak|bb|m|lit mussar he strict|9.6 1 .4 9.2 7.8 4 7.5 .7|A Bnei Brak classic in the spirit of the Chazon Ish.|You have a favorite bench and it has a history.
Kfar Chassidim (Knesses Chizkiyahu)|Rechasim|north|m|lit mussar nature he|9.4 1.5 .7 9.1 7.8 4.8 7 1|A northern stronghold of mussar near Haifa.|You came to work on your middos and stayed for the view.
Nachalas HaLeviim|Haifa|north|m|lit lomdus he|9.3 1.6 .8 9 8 3.8 6.5 .9|A serious Litvish yeshiva in a city better known for the port.|You carry a Ketzos up Mount Carmel.
Ofakim|Ofakim|south|m|lit mussar he warm|9.4 1.4 .7 9 7.5 4.6 6.5 1|A Negev yeshiva with a proud mussar tradition.|You think the desert is underrated for concentration.
Ateres Yisrael|Bayit Vegan, Jerusalem|jlm|m|lit lomdus he|9.3 1.5 1 9.3 8.6 3.5 5.5 .7|A leading Israeli Litvish yeshiva in Bayit Vegan.|You can hear three shiurim through one open window.
Maalot HaTorah|Jerusalem|jlm|m|lit lomdus elite he|9.5 1 .6 9.6 8.8 3.5 6 .5|A small-room, big-brain Jerusalem yeshiva.|You got into a machlokes with the footnotes.
Beis HaTalmud|Jerusalem|jlm|m|lit mussar post small|9.5 1 .7 9.3 7.5 4.5 7 .8|Quiet greatness in the old style of Mir and Kelm.|You close doors softly, on purpose, as avodah.
Yeshivas Itri|Jerusalem|jlm|m|lit lomdus post heimish|9.1 2 1.5 9 8 4 5 1.8|The Israel Torah Research Institute: the most NASA-sounding name in the yeshiva world.|You tell your boss you did "advanced research in Israel".
Mercaz HaTorah|Jerusalem|jlm|m|lit lomdus gap small|8.9 2.5 2.5 9 8.4 3.5 6 1.5|Serious beis medrash learning for English speakers.|You came for one year with two suitcases of seforim.
Torah Ore|Kiryat Mattersdorf, Jerusalem|jlm|m|lit halacha post|9.3 1.8 1.5 9.1 6.8 4.3 5 1.6|Rav Scheinberg's yeshiva, an American-flavored home in Mattersdorf.|You wear more than one pair of tzitzis and feel underdressed.
Lakewood East|Jerusalem|jlm|m|lit lomdus post|9.3 2 2 9.2 8.2 3.5 5 1.2|The Lakewood style of learning, moved six thousand miles closer to the Kosel.|You miss Lakewood, but not Route 9.
Toras Moshe (ToMo)|Jerusalem|jlm|m|lit lomdus gap|8.6 3 4 9.2 9.2 3 6 1.2|High-level lomdus for American guys, in the path of Rav Moshe Meiselman and Brisk.|You were told "no fluff" and said "finally".
Bais Yisroel (Bais)|Neve Yaakov, Jerusalem|jlm|m|lit gap mussar|9 2.5 2 8.8 7.3 4.5 7 2.5|An English-speaking Litvish yeshiva for post-high-school guys who want to steig.|You use "steig" as a verb, a noun and a greeting.
Mishkan HaTorah|Jerusalem|jlm|m|lit lomdus post small|8.7 3 3.5 9 8 4 5 1.8|A post-gap-year yeshiva for guys who are not done yet.|Shana Bet ended. Nobody told you.
Midrash Shmuel|Jerusalem|jlm|m|lit gap thought warm|8.2 4 4.5 8.4 7.3 5.5 4 3|A Shaarei Chesed yeshiva with thinkers, growers and good conversation.|You went for a coffee and came back with a chavrusa in Maharal.
Derech Etz Chaim (DEC)|Har Nof, Jerusalem|jlm|m|lit gap thought small warm|8 4.5 5 8.3 7 6 4.5 3.5|Small, close to the rebbeim, and big on thinking about who you want to be.|Your rebbi knows your coffee order and your fears.
Ohr Yerushalayim (OJ)|Beit Meir|jlm|m|lit gap sports warm nature|7.7 5 5.5 7.7 6.3 5 5 4.5|A classic American yeshiva with a real campus in the Judean Hills.|You have an opinion on "OJ" jokes and it is tired.
Tiferet Yerushalayim (TJ)|Jerusalem|jlm|m|gap warm lit mo|7.2 6 6 7.4 6 6 4 5|A warm gap-year yeshiva between yeshivish and modern.|You own a black hat and a baseball glove, and wear both.
Aderes HaTorah|Jerusalem|jlm|m|lit gap lomdus small|8.7 3 3 8.8 8 4 6 2|A small, focused yeshiva for strong learners from abroad.|You asked how many hours of seder there are and hoped the answer was "more".
Ateret Yerushalayim|Jerusalem|jlm|m|lit gap warm|8 4 4.5 8 6.5 5.5 5 3.5|A gap-year yeshiva with a yeshivish tilt and lots of personal care.|You said "just one year" in the same voice everyone uses.
Beis Dovid|Jerusalem|jlm|m|lit gap warm small|8.2 3.8 4 8.1 6.6 5.5 5 3.3|A small yeshiva where nobody can hide in the back row.|There is no back row.
Bircas HaTorah|Old City, Jerusalem|jlm|m|lit gap post warm kotel|8.3 4 3.5 8.6 6.8 5 4.5 4.5|A serious Old City beis medrash that will tell you plainly it is not a party program.|You read "not a party program" and felt seen.
Chofetz Chaim Yerushalayim|Jerusalem|jlm|m|lit mussar lomdus gap|8.4 4 4 8.7 9 4.5 6 3|The Israel home of the Chofetz Chaim way: depth, skills, mussar.|You finished four lines of Gemara this week. A personal best!
Yeshivas Toras Chaim (TC)|Jerusalem area|jlm|m|gap warm sing sports|7 6.5 6 7 5.5 7 3.5 5.5|A gap-year yeshiva with energy, ruach and a lot of heart.|Your first text home was a video of everybody dancing on a Tuesday.
Ohr Dovid|Jerusalem|jlm|m|gap warm small lit|7.6 5.5 5.5 7.2 5.8 6 4 5.5|A smaller gap-year yeshiva that meets each guy where he is.|You were told you have "potential" for twelve years. These people mean it.
Har Etzion (Gush)|Alon Shvut, Gush Etzion|judea|m|hesder mo lomdus tanach big gap torahumadda|5.4 8.6 8 8.8 9 4 3.5 2.8|Gush: Brisker lomdus, literary Tanach and Rav Lichtenstein's big, honest mind.|You quoted Milton in a chaburah and somebody corrected the quote.
Kerem B'Yavneh (KBY)|near Yavneh|center|m|hesder dl lomdus gap nature|6.8 8.6 4.5 8.7 7.8 4.5 5 2.8|The very first hesder yeshiva, surrounded by fields.|You can smell cows and hear Ketzos at the same time.
Sha'alvim|Sha'alvim|center|m|hesder mo lomdus gap big sports|6.7 8.4 6.5 8.4 7.6 5 4.5 3.5|A powerhouse hesder yeshiva with a big American program and wide lawns.|You came for the learning and also joined every single game.
HaKotel|Old City, Jerusalem|jlm|m|hesder dl gap kotel sing|6.8 9 5 8 6.8 6.5 4.5 4|A hesder yeshiva whose view is, you know, the Kotel.|You give tourists directions with your eyes closed.
Netiv Aryeh|Old City, Jerusalem|jlm|m|mo gap kotel big halacha|6.6 8 6.5 7.8 6.8 5.5 4 3.8|Rav Bina's yeshiva across from the Western Wall.|You heard "are you in yeshiva or are you IN yeshiva?" and wrote it down.
Sha'arei Mevaseret Zion|Mevaseret Zion|jlm|m|mo gap big sports warm college|6 7.6 7.5 7.3 6 5.5 4 5|"Mevaseret": a big American gap-year yeshiva with tons of choice.|You know somebody from every camp in North America, and they are all in your shiur.
Reishit Yerushalayim|Jerusalem hills|jlm|m|mo gap warm big sing|6.2 8 7 7.4 6 6.5 4 5|Reishit: high-energy, caring rebbeim and a lot of growth.|You have a rebbi, a backup rebbi and a rebbi for tiyulim.
Lev HaTorah|Ramat Beit Shemesh|center|m|mo gap warm sing thought|6.6 8 6.5 7.5 6 7.3 4 5|Heart and head together, out in Ramat Beit Shemesh.|Your year in one word: "Lev." You will not stop saying it.
Migdal HaTorah|Modi'in|center|m|mo gap rational thought college rambam small|6 7.8 8 7.6 8.8 2 3 5|A thinking person's gap year in Modi'in: sharp Gemara, philosophy and real-world skills.|You asked "but how do we KNOW that?" and the rebbi pulled up a chair.
Eretz HaTzvi|Jerusalem|jlm|m|mo gap small lomdus tanach college|5.3 8.3 8 7.8 7.5 4.5 3 4|A small, thoughtful Religious Zionist yeshiva in leafy Jerusalem.|You like your shiur small and your questions large.
Orayta|Old City, Jerusalem|jlm|m|mo gap thought small sing kotel chasneo college|4.8 7.8 8.5 7 6.3 7.8 2 5.5|Gemara, Jewish thought and rooftop soul, in the Old City.|You had a crisis of meaning on a roof at sunset and it was the best night of the year.
Ashreinu|Ramat Beit Shemesh|center|m|gap warm volunteer sports chill|6 8 7 5.8 4.5 7 2.5 7.5|Learning mixed with volunteering and hands-on Israel.|You learn best when your hands are doing something. Preferably with an ambulance.
Derech Institute|Jerusalem|jlm|m|mo gap thought chill college|5.8 7 8 6.3 6 6.5 2.5 6.5|A gap year about big questions and personal direction.|You do not know what you want yet, and you want to know it properly.
Torah V'Avodah (YTVA)|Baka, Jerusalem|jlm|m|mo gap dl volunteer college warm hesder|5.3 9.3 7.5 6.5 5.3 6.5 3 6|A Bnei Akiva yeshiva in Baka with Gemara, philosophy, Tanach and Rav Kook.|You still know the hand motions. All of them.
Yishrei Lev|Jerusalem area|jlm|m|gap chill warm sports beginner|6 7.5 7.5 5.6 4.5 7 2 7.5|A relaxed yeshiva built around connection and confidence.|You hated school and loved the one teacher who took class outside.
Moreshet Yerushalayim|Jerusalem|jlm|m|seph gap halacha warm|7 7.8 6.5 7.2 5 6.8 4 5.5|A Sephardic post-high-school yeshiva in Jerusalem.|You were tired of explaining rice on Pesach.
Torat Shraga|Bayit Vegan, Jerusalem|jlm|m|mo gap lomdus college|6.5 7.8 7 8 7.6 4.5 4 3.2|A strong gap-year yeshiva on the YU campus in Jerusalem.|You already picked your YU shiur for two years from now.
Aish Gesher|Old City, Jerusalem|jlm|m|gap thought warm chill kotel leadership|6.2 7.2 7.5 6 5 6.5 2.5 7|A gap year at Aish: big ideas, leadership and a rooftop that ruins all other rooftops.|You want to change the world and also sleep until 8:15.
Aish HaTorah|Old City, Jerusalem|jlm|m|kiruv beginner kotel thought leadership|7.2 6.5 6.8 6.5 5.2 6 3 9.2|The famous yeshiva for asking whether any of this is true, facing the Kotel.|You came to win the argument, and now you run the discussion group.
Ohr Somayach|Maalot Dafna, Jerusalem|jlm|m|kiruv beginner lit thought big|8.2 3.8 5 7.6 6.8 5 3.8 8.6|A campus in Jerusalem for every level, from first Aleph to full lomdus.|You arrived with a backpack and a flight home that you kept changing.
Derech Ohr Somayach|Jerusalem|jlm|m|gap warm chill sports lit|7.5 5 5.5 6.5 5.5 6 3 7|Ohr Somayach's post-high-school program, with patient rebbeim and good trips.|High school told you to sit still. This place told you to pull up a chair.
Machon Shlomo|Har Nof, Jerusalem|jlm|m|kiruv beginner small thought college elite|7.6 5 7.5 7.4 6 5.5 5 8.5|A small, selective program for college grads who are new to learning.|You left consulting to find meaning and made a spreadsheet about it.
Machon Yaakov|Har Nof, Jerusalem|jlm|m|kiruv beginner small thought college|7.5 5 7.5 7.2 5.8 6 4.5 8.7|Machon Shlomo's sibling: thoughtful, small and personal.|You read this whole page before starting the quiz.
Shapell's / Darche Noam|Jerusalem|jlm|m|kiruv beginner halacha thought mo|6.6 6.8 7.5 7 6 5 3.5 8.6|Skills-first learning for thoughtful adults, with many paths respected.|You asked for the source, the translation and the other opinion.
Mayanot|Jerusalem|jlm|m|kiruv beginner chabad thought warm|7.4 5.5 6.5 6.8 4 8.7 3 8.8|A Chabad institute for young adults who want text, soul and a l'chaim.|You said "just one niggun" and the sun came up.
Dvar Yerushalayim|Har Nof, Jerusalem|jlm|m|kiruv beginner small warm|7.8 4.5 5 6.8 5 5.5 3.5 8.6|One of Jerusalem's early yeshivas for newcomers.|You like your outreach the way you like your cholent: slow and old-school.
Diaspora Yeshiva|Mount Zion, Jerusalem|jlm|m|kiruv beginner sing arts chill kotel|7.3 5.5 4 6.3 5.5 8.6 1.8 8.3|The Mount Zion yeshiva that gave the world the Diaspora Yeshiva Band.|You own a banjo, a beard and a view of King David's Tomb.
Simchat Shlomo|Nachlaot, Jerusalem|jlm|m|chasneo sing arts chill beginner breslov|5 7.5 5.5 5.3 2.5 10 .8 8.4|Learning in the spirit of Reb Shlomo Carlebach, in Nachlaot.|You hugged someone at Kabbalat Shabbat and still don't know who it was.
Machon Meir|Kiryat Moshe, Jerusalem|jlm|m|kiruv beginner dl halacha warm big|7 9.8 4 7 4.5 6.8 3 8.5|A Rav Kook–style yeshiva for newcomers, olim and everyone on the way.|You made aliyah, learned Hebrew and cried at a flag, all in one week.
Toldos Yeshurun|Jerusalem|jlm|m|kiruv beginner russian halacha warm|8.4 4 5 7.2 6 4.5 4.5 7.8|A home for Russian-speaking Jews returning to Torah.|You beat your rebbi at chess and he beat you at Gemara.
Temimei Darech|Tzfat|north|m|kiruv beginner chasneo chabad kabbalah nature chill arts|7 6.5 5 6 3 9.4 1.5 8.8|An English-speaking yeshiva in misty, mystical Tzfat.|You own something you call "my Tzfat pants".
Mercaz HaRav|Kiryat Moshe, Jerusalem|jlm|m|dl he big thought halacha post|7.6 10 2 8.8 7 6.5 4.5 1.8|Rav Kook's own yeshiva, the mother ship of Religious Zionism.|You say "Eretz Yisrael" the way others say their kid's name.
Har HaMor|Har Homa, Jerusalem|jlm|m|dl he strict thought post|8.6 9.6 .6 9.2 7.2 6 7 .8|The strict, all-in wing of the Rav Kook world.|You found Mercaz a little casual.
Ateret Kohanim (Ateret Yerushalayim, Old City)|Muslim Quarter, Jerusalem|jlm|m|dl he kotel thought halacha|7.6 10 2 8.4 6.3 6.8 4.5 2|Rav Aviner's yeshiva, steps from the Temple Mount.|You texted a rav a yes-or-no question and got a two-word answer. Perfect.
Yeshivat Beit El|Beit El|shomron|m|dl he thought nature post|7.6 9.9 2 8.3 6.3 7 4.5 1.8|A Religious Zionist yeshiva in the hills where Yaakov dreamed.|You use a rock as a pillow, for the experience.
Birkat Moshe|Ma'ale Adumim|judea|m|hesder rambam rational he halacha army lomdus|6 9 5.5 8.6 7.5 3.5 4 2|A hesder yeshiva where the Rambam is practically on staff.|You have a favorite edition of the Rambam. And a second favorite.
Otniel|Otniel, Hebron Hills|judea|m|hesder chasneo he thought sing arts army|5.4 9 6 7.9 5.5 9.2 2.5 2.5|Hesder with chassidus, poetry and a lot of soul.|You journaled about a Tosafos.
Siach Yitzchak|Efrat|judea|m|hesder chasneo he thought small arts army|5 8.8 7 7.8 6 8.7 2 2.3|Rav Shagar's yeshiva, where chassidus meets postmodern philosophy.|You think "certainty" is a fascinating genre.
Yeshivat Tekoa|Tekoa|judea|m|hesder chasneo he nature arts army chill|4.6 8.5 6.5 7.2 5 8.8 1.5 3|A hesder yeshiva in the free spirit of Rav Menachem Froman's Tekoa.|You learn barefoot, and the goat is not technically yours.
Sderot|Sderot|south|m|hesder dl he big army warm|7 10 4 8 6.3 7 4.5 2.5|One of the biggest hesder yeshivas, and an anchor of a brave city.|You are the first to volunteer and the last to mention it.
Yerucham|Yerucham, the Negev|south|m|hesder he lomdus nature army volunteer|5.7 9 6 8.7 8.2 6 3.5 2.2|A high-level hesder yeshiva that helps build a desert town.|You moved to the desert for the Gemara. Moshe Rabbeinu nods.
Ma'ale Gilboa|Kibbutz Ma'ale Gilboa|north|m|hesder lib mo he thought nature academic army|3.6 8.2 8.4 8 7.3 5.5 1.5 3|Open, brainy and kibbutz-grown, with Talmud and academic tools side by side.|You checked the manuscript, the Yerushalmi and the avocado trees.
Or Etzion|Merkaz Shapira|south|m|hesder dl he army strict|7.3 10 3.5 8 6.3 6 6 2|Rav Drukman's hesder yeshiva, all in for Torah, the people and the land.|You iron your Shabbat shirt and your uniform with the same love.
Har Bracha|Har Bracha, Shomron|shomron|m|hesder dl he halacha college army nature|6.8 10 6.5 7.8 4 5.5 4 2.5|Home of Peninei Halakha: clear, practical halacha for people with jobs.|You want the answer, the reason and the page number, in that order.
Elon Moreh|Elon Moreh, Shomron|shomron|m|hesder dl he nature army|7.5 10 2.8 8 6 6.8 5 1.8|A hesder yeshiva on the mountain over Shechem.|Your morning commute is Parshas Vayishlach.
Karnei Shomron|Karnei Shomron|shomron|m|hesder dl he army warm|6.8 9.6 4.5 7.7 6 6.2 4 2.4|A down-to-earth hesder yeshiva in the Shomron.|You brought sunflower seeds for the whole bus.
Shilo|Shilo|shomron|m|hesder dl he nature army small|7.2 9.8 3 7.7 6 6.8 4.5 2.2|Hesder where the Mishkan once stood.|You daven Chana's prayer about 200 meters from where she did.
Hesder Ramat Gan|Ramat Gan|center|m|hesder dl he big college army thought|6.7 9.5 6 8 6.8 5.8 4 2.4|A big-city hesder yeshiva in the middle of everything.|You can get from a sugya to a sushi place in four minutes.
Hesder Petach Tikva|Petach Tikva|center|m|hesder dl he mo thought army college|5.5 9 7 7.6 6.8 5.5 3 2.8|A city hesder yeshiva with an open, ethical conversation.|You ask "is it kosher?" and then "is it right?"
Orot Shaul|Tel Aviv|center|m|hesder mo lib he thought college army beach volunteer|4.2 9 8 7 6 5.5 2 3.5|Hesder in the first Hebrew city, talking to all of Israel.|You explained Rav Kook at a Tel Aviv café and got a free coffee.
Yeshivat HaGolan|Hispin, Golan Heights|north|m|hesder dl he nature army strict|7.4 9.9 3 8 6.2 6.3 5 2|Mountain air and serious Torah in the Golan.|You own hiking boots for weekdays and hiking boots for Shabbat.
Kiryat Shmona|Kiryat Shmona|north|m|hesder dl he nature army volunteer warm|7 9.9 3.5 7.8 6 6.8 4 2.6|A hesder yeshiva at the very top of the map.|You think Haifa is "the center of the country".
Hesder Akko|Akko|north|m|hesder dl he beach army volunteer|7 9.8 4 7.5 5.8 6.5 4 2.8|Hesder in an ancient city by the sea.|You learn Mishnah and can throw a stone at a Crusader wall.
Ma'alot|Ma'alot|north|m|hesder dl he nature army|7 9.7 4 7.8 6.5 6 4.3 2.3|A western Galilee hesder yeshiva, green and grounded.|You like your Torah with a forest attached.
Nahariya|Nahariya|north|m|hesder dl he beach army warm|6.7 9.6 4.5 7.4 5.8 6.4 3.8 2.8|A beach-town hesder yeshiva near the Lebanon border.|You have run to seder in flip-flops.
Shavei Hevron|Hebron|judea|m|dl hesder he thought kabbalah army|7.6 10 2.5 8 6 7.8 4.5 2|Torah in the city of the Avos and Imahos.|You say good Shabbos to Avraham Avinu personally.
Nir Kiryat Arba|Kiryat Arba|judea|m|hesder dl he halacha army strict|8 9.9 2 8.2 6 6 5.5 1.7|A veteran hesder yeshiva beside Hebron.|You bargained like Avraham and paid full price anyway.
Bnei David (Eli)|Eli, Shomron|shomron|m|dl he army strict thought leadership|8 10 2 7.8 5.5 6.3 5.5 2.3|Famous for its pre-army academy, with a yeshiva for those who keep learning.|You do push-ups between perakim.
Bat Ayin|Bat Ayin, Gush Etzion|judea|m|chasneo dl beginner nature arts kabbalah breslov|7 9 4 6.8 3.5 9.5 1.5 6.5|Chassidus, farming and wide-open spirituality on a hilltop.|Your challah is sourdough, your tzitzis are techeles and your car is mostly dust.
Mitzpe Ramon (Midbara K'Eden)|Mitzpe Ramon|south|m|hesder dl he arts nature chasneo army sing|6.2 9.3 5 7 5.5 8.5 2 3|A desert yeshiva on the edge of the crater, with room for art and music.|You looked into the crater. The crater asked what your sugya is.
Ayelet HaShachar|Eilat|south|m|hesder dl he beach nature army volunteer|6.7 9.8 4 7.3 5.6 6.5 3.8 3|Torah at the southern tip, next to the Red Sea.|You make a bracha on coral. (Ask your rav.)
Tefahot|Tefahot, Galilee|north|m|hesder dl he nature army small|7.2 9.7 3.5 7.8 6.4 6.3 4.8 2.2|A Galilee hesder yeshiva near the Kinneret.|You are an hour from everything and you like it that way.
Hesder Haifa|Haifa|north|m|hesder dl he college army volunteer|6.2 9.3 6.5 7.5 6.3 5.8 3.5 2.8|Hesder in the city of the port, the mountain and the Technion.|You want to learn Eruvin and then engineer one.
JCT: Machon Lev|Givat Mordechai, Jerusalem|jlm|m|college he dl halacha big engineering|6.8 8.3 9.5 6.6 6 3.8 3.5 3.5|Beis medrash in the morning, engineering the rest of the day.|You debugged code during chazaras hashatz and feel bad about it.
Porat Yosef|Jerusalem|jlm|m|seph halacha he elite kabbalah big|9 4 1 9 6 6.3 6 1.3|The crown of Sephardic yeshivas. Generations of great Sephardic rabbis learned here.|You say "Maran" and everybody knows which one you mean, both times.
Kisse Rahamim|Bnei Brak|bb|m|seph halacha he dikduk strict|9.1 3.8 .8 8.8 5 6 7 1.6|The Tunisian yeshiva of the Mazuz family, famous for precise Hebrew grammar.|You corrected someone's dagesh during Birkat Kohanim.
Or HaChaim|Bukharim, Jerusalem|jlm|m|seph kiruv he warm beginner big|8.7 5.5 1.5 7.5 4.5 7.5 5 6|Rav Reuven Elbaz's yeshiva, which brings Israelis home by the thousands.|You walked in with a motorcycle helmet and walked out with a hat.
Yechaveh Daat|Jerusalem|jlm|m|seph halacha he post|9 4.8 1.2 8.7 4.2 5.5 5.5 1.5|Practical halacha in the path of Rav Ovadia Yosef.|You quote 38 sources and then rule leniently.
Hazon Ovadia|Jerusalem|jlm|m|seph halacha he strict|9.1 4.3 .8 8.8 5 5.6 6.5 1.3|A Sephardic beis medrash carrying Rav Ovadia Yosef's name and derech.|You have memorized a teshuvah and its footnotes.
Nahar Shalom|Nachlaot, Jerusalem|jlm|m|seph kabbalah he small post|8.8 5 .8 8.2 2.5 9.6 4.5 1|A home of the kabbalists who pray with the Rashash's intentions.|Your Amidah takes 90 minutes and you felt rushed.
Yeshivat HaMekubalim Beit El|Old City, Jerusalem|jlm|m|seph kabbalah he kotel post small|8.7 5.5 .8 8 2.5 9.8 4 1|The historic center of Jerusalem's kabbalists.|You turned 40, know all of Shas, and are finally ready to begin.
Sfas Emes (Ger)|Jerusalem|jlm|m|chas yid he strict lomdus big|9.9 1.5 .3 9 6.5 6 9.5 .6|Gerrer precision: sharp learning, exact times, very tall hats.|You are never late. The time is early.
Belz Yerushalayim|Jerusalem|jlm|m|chas yid he big sing|9.7 1.8 .7 8.3 4.8 8 7 1.4|Belz, with the most enormous shul you have ever seen.|You got lost between Mincha and Maariv without leaving the building.
Vizhnitz Bnei Brak|Bnei Brak|bb|m|chas yid he sing big|9.7 1.5 .6 8.2 4.5 9.2 7 1.4|Warmth, love of Jews and famous melodies.|You sway even when there is no music. Especially then.
Toldos Aharon|Meah Shearim, Jerusalem|jlm|m|chas yid strict antiz loud|10 0 0 8.4 3.8 9 9.8 .5|Striped robes, fiery davening and zero compromise, in Meah Shearim.|You think Satmar went a bit modern.
Sanz Netanya|Kiryat Sanz, Netanya|center|m|chas yid he beach lomdus|9.6 2.2 1 8.7 5.6 7.4 7.5 1.4|Sanz-Klausenburg by the sea, beside the hospital the Rebbe built.|You toivel in the Mediterranean and call it cardio.
Slonim (Beis Avrohom)|Jerusalem|jlm|m|chas he yid thought quiet|9.5 1.8 .8 8.8 5.8 8.6 6.8 1.4|A deep Lithuanian chassidus, home of the Nesivos Sholom.|You cried reading Nesivos Sholom, and you are not even chassidish.
Boyan (Tiferes Yisroel)|Jerusalem|jlm|m|chas he yid quiet|9.4 2.2 1.2 8.4 5 7.6 6.3 1.7|The dignified royal style of Ruzhin.|You believe holiness includes good posture.
Erlau (Ohel Shimon)|Jerusalem|jlm|m|chas he yid strict lomdus|9.6 1.5 .8 8.7 5.6 5.8 7.5 1.3|A Hungarian yeshiva in the path of the Chasam Sofer.|You say "chadash assur min haTorah" about the new coffee machine.
Tomchei Tmimim Kfar Chabad|Kfar Chabad|center|m|chabad he big nature|9 5.5 1 8.2 4.5 9.4 6 2|The big yeshiva in Chabad's own Israeli village.|You think it is normal that 770 has a twin in an orange grove.
Tzeirei HaShluchim|Tzfat|north|m|chabad he nature sing kabbalah|8.9 5.5 1 7.8 4 9.6 5 2.4|Chabad learning in the mystical air of Tzfat.|You did mivtzoyim, a mikveh and a mountain, before breakfast.
Toras Emes|Jerusalem|jlm|m|chabad he small|9.1 4.5 1 8.4 5 9.3 6.3 1.8|Chabad's old Jerusalem yeshiva, founded in Hebron over a century ago.|You like your Tanya with extra Jerusalem.
Breslov Yeshiva of Meah Shearim|Meah Shearim, Jerusalem|jlm|m|breslov chas he yid sing|9.5 1.5 .5 7.8 3 9.9 5 2.5|Classic Yerushalmi Breslov: hisbodedus, simcha, and Rosh Hashanah in Uman.|You talk to Hashem in the forest and also in line at the bank.
Nachal Novea|Tzfat|north|m|breslov he sing nature kabbalah warm|8.9 4 1.2 7.3 2.8 10 3.5 5|Breslov in Tzfat, with joy as a full-time job.|You danced at a red light and the driver joined.
Pardes|Jerusalem|jlm|c|lib egalish thought tanach college beginner|1.8 7 9 6.4 5.8 6 1.5 7.5|An open, non-denominational beis medrash for men and women.|Your chavruta is a Reform cantor, your other chavruta is a lawyer, and all three of you are right.
Conservative Yeshiva|Jerusalem|jlm|c|egal lib halacha academic beginner|1.8 7.2 9 6.3 5 5.8 2 7|Egalitarian learning that puts tradition and critical study at one table.|You said "it's a later layer of the text" and nobody left the room.
BINA Secular Yeshiva|Tel Aviv|center|c|lib secular volunteer arts he thought beach|0 7.5 9.5 4 4 5 .8 8|A secular yeshiva. Yes, really: Jewish texts, culture and social action in Tel Aviv.|You don't believe in God, but you do believe in arguing about Him.
Nishmat|Jerusalem|jlm|w|mo halacha gap thought tanach post|5.4 8 8 7.6 6 5.5 3 4.5|Serious women's learning, famous for training yoatzot halacha.|People text you halacha questions with "sorry if this is weird".
Matan|Jerusalem|jlm|w|mo tanach thought halacha post|4.9 8.3 8.7 7 6 5.2 2 4.5|A leading center for women's advanced Torah study.|You have a color-coded Tanach and a seven-point outline of Shmuel.
Midreshet Lindenbaum|Jerusalem|jlm|w|mo halacha lomdus gap hesder post army|4.4 8.8 8.4 7.5 7.4 5 2.3 4|High-level Gemara and halacha for women, with an army track too.|You finished a sugya, laced your boots and left early to change the world.
Migdal Oz|Gush Etzion|judea|w|mo tanach lomdus gap he nature thought|5 9 8 7.9 7.6 5.5 2.5 3|The women's beit midrash of Har Etzion.|You did a literary structure of Yonah on a napkin, and it held up.
Midreshet HaRova|Old City, Jerusalem|jlm|w|mo gap kotel warm dl sing volunteer|6 9.2 6.5 6.8 4.8 7.3 3.5 5|A Religious Zionist midrasha in the Jewish Quarter.|You walked to the Kotel "for five minutes" and missed curfew.
Michlalah|Bayit Vegan, Jerusalem|jlm|w|gap tanach strict college halacha|7.6 6.5 6.5 8.2 5.5 5 6 2.5|A serious women's college with a famous overseas program.|You have a Ramban opinion, a Ramban notebook and a backup Ramban notebook.
Neve Yerushalayim|Har Nof, Jerusalem|jlm|w|kiruv beginner warm thought big|8 4.5 6 6.4 3.8 6.5 4 9.3|A big Jerusalem campus for women who are new to Torah learning.|You came for a two-week trip and now you own a labeled challah board.
`;
const YESHIVAS = RAW.trim().split('\n').map((l, i) => {
  const [name, town, region, who, tags, v, what, sign] = l.split('|');
  const n = v.trim().split(/\s+/).map(Number);
  return { i, name, town, region, who, tags: tags.split(' '), what, sign,
    v: { R: n[0], Z: n[1], C: n[2], I: n[3], B: n[4], M: n[5], S: n[6], X: n[7] },
    land: ['jlm', 'judea', 'bb', 'north', 'south', 'center', 'shomron'].includes(region) ? 'il' : 'us' };
});
if (typeof module !== 'undefined') module.exports = { YESHIVAS };
