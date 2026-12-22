<script>/* 96-mail.js */
// POST NACH HAUSE UND PAKETE (Runde 7, Agent „Post“). Rowan schreibt über Cati (Postschalter im Campus Store, Fährtage am Anleger)
// an Tante Dee: Postkarte (2 SC oder eine Postcard Stamp) oder Brief (4 SC, auf Wunsch mit einer Postanweisung über 5/10 Bucks). Das Thema hängt
// davon ab, was passiert ist (Duelle, Freunde, die Stadt, das Essen, Sorgen, Geld, Siege, Unterricht, Cati selbst, das Wetter).
// Die Antwort kommt mit der Fähre ein paar Tage später (Abfahrt: nächste Fähre nach dem Absendetag; Antwort: erste Fähre ab
// Abfahrt + 3 Tage) und liegt dann bei Cati: verschiedene Reaktionen, manchmal mit Geld, einer Karte, einem Pack, einem Rezept
// (95-recipes.js) oder einer Kleinigkeit. Catis Eigenheiten: sie liest jede Postkarte laut vor (die eigenen ausgehenden auch),
// öffnet nie einen Brief und wiegt jeden ausgehenden Brief (Gramm ins Heft). Keine Post an Inselbewohner.
// Dee schreibt auch von selbst: die Postkarte „Postcard for the Wildcard“ (Bibel cati_e1) mit der ersten Fähre ab Tag 10, danach
// alle 14 Tage einen Brief; einmal liegen 40 SC drin, die sie nicht übrig hat (Bibel), sonst eher „the boiler“.
// PAKETE: Beim Aufwachen (Szene sleep, 45-days.js) würfelt STORY.post.roll(s) je neuem Tag ab Tag 3 mit 10 % ein Paket; es kommt mit
// der nächsten Fähre. Inhalt: ein Zettel von Dee + eine Karte (60 %), ein Booster Pack (25 %) oder ein Sleeve, den Rowan noch nicht
// hat (15 %, PPSleeveBox.give) + eine Kleinigkeit von zu Hause (Geschenk aus PPSPR.gifts 55 %, Trinket 35 %, Rezept 10 %).
// Kleidung: clothes.js (STORY.clothes.give / STORY.reward.give([{ clothes }])); Pakete von zu Hause enthalten bisher keine.
// Abholung: bei Cati, nur während ihrer Zeiten (91-ambient.js): Schalter im Campus Store (alles, was angekommen ist; Fährpost ab
// 9:30), am Anleger früh an Fährtagen (nur Abgeben), sonntags am Hafen nur, wenn sie Rowan gut genug mag (Zuneigung ≥ 20).
// Hinweis am Morgen: liegt angekommene Post schon seit gestern bereit, steckt ein Zettel von Cati unter der Tür.
// Pockets › Letters: alle gelesenen Briefe und Karten zum Wiederlesen (window.PPPocketsExtra).
//
// API: STORY.post.send(s, eintrag) legt eingehende Post an Cati (Fernhandel 96-trade.js, andere Dateien): { type, kind: "card" |
//   "letter" | "parcel" | "packet", at: Ankunftstag (sonst nächste Fähre), title, cati: [Zeilen, die Cati sagt], lines: [Text],
//   coins, card: [Name, Seltenheit], pack, recipe, thing (Gegenstandsname), sleeve, aff: { id: n }, flag, log: true (in Letters),
//   env (eigener Satz zum Umschlag eines Briefs statt Dees blauem Umschlag) }. STORY.post.deeExtra: Liste (s, zeilen, eintrag) → void,
//   die einem neuen Dee-Brief Zeilen anhängen darf (71-q-livvie.js: Dee merkt den Monat ohne Postanweisung).
//   STORY.post.nextFerry(tag), STORY.post.waiting(s) (abholbereit), STORY.post.roll(s) (Pakete würfeln, aus der Szene sleep).
// ZUSTAND: s.post = { box: [eingehend], out: [{ topic, kind, sent, dep, at }], log: [{ d, t, l }], sent: { thema: n }, n, last,
//   home (Bucks nach Hause geschickt), rolled (letzter Würfeltag), deeAt (nächster Dee-Brief), deeN, asks: [tag, n],
//   seen { card, out, in, lout, lin, parcel, money } (wie oft Catis Handgriff schon beschrieben wurde: einmal voll, dann kurze Fassungen) }.
// GELD (Spielgestalter 10.12.2026; STYLE.md Regel 14): SC gelten nur auf der Insel, draußen heißt Geld „Bucks“. Umgetauscht wird nur
//   per Postanweisung (Catis Schalter oder der Postschalter am Hafen, wo Tomi und Tobias ihre schicken). Herein: 1 Buck = 1 SC.
//   Hinaus: 2 SC je Buck, bei Cati mit Zuneigung ≥ 40 1,75, ≥ 60 1,5 (sie rundet zu Rowans Gunsten); höchstens 100 Bucks je Person
//   und Monat (Monat = 30-Tage-Block ab Tag 1). API: STORY.post.rate(s), cost(s, bucks), room(s), sendOut(s, bucks, an).
//   Empfänger („an“): "dee", "livvie" (Livvies Mutter, Quest „Two Columns“, über STORY.columns); weitere (Tobias' Schwester, Tomis Großmutter) sind geplant
//   (docs-Planung, Rahmen „Geld außerhalb der Insel“). s.post.home zählt Bucks, s.post.homeTo { an: Bucks }, s.post.outM { m, b }.
// FLAGS: post_seen (einmal am Schalter), dee_pc1 (Postkarte Tag 10 abgeholt), dee_sent_40 (die 40 SC), post_cati_card (Karte
//   über Cati geschrieben). VARS: post_force (Testschalter: nächstes Aufwachen bringt sicher ein Paket), pw_* (beim Schreiben).
(function (world, scene) {
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text) => ({ say: id, text, alias: ALIAS(id) }), ME = (text) => ({ say: "rowan", text }), N = (text) => ({ text });
const AFFNOW = (s, id) => { const A = (typeof DATA !== "undefined" && DATA && DATA.startAff) || {}; return (A[id] != null ? A[id] : A["default"] != null ? A["default"] : 8) + ((s.vars || {})["aff_" + id] || 0); };
const DOW = (d) => ((d - 1) % 7 + 7) % 7;                              // 0 = Montag; Fähren Mittwoch (2) und Samstag (5)
const nextFerry = (d) => { d = Math.max(1, Math.floor(d)); for (let i = 0; i < 8; i++) if (DOW(d + i) === 2 || DOW(d + i) === 5) return d + i; return d; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const cap = (t) => String(t).replace(/^./, (c) => c.toUpperCase());

const ST = (s) => { const p = (s.post = s.post || {}); p.box = p.box || []; p.out = p.out || []; p.log = p.log || []; p.sent = p.sent || {}; p.n = p.n || 0; p.home = p.home || 0; return p; };
const RO = (s) => (s && s.post) || { box: [], out: [], log: [], sent: {} };
const avail = (s, e) => e.at < s.day || (e.at === s.day && s.minutes >= 570);
const where = (s) => (STORY.ambient && STORY.ambient.at ? STORY.ambient.at("cati", s) : "store");
const friendly = (s) => AFFNOW(s, "cati") >= 20;
const waiting = (s) => (RO(s).box || []).filter(e => avail(s, e));
const outstanding = (s) => (RO(s).out || []).filter(o => o.at > s.day || (o.at === s.day && s.minutes < 570)).length;
const onDuty = (s) => where(s) === "store" || where(s) === "dock";
const canSend = (s) => onDuty(s) && RO(s).last !== s.day && outstanding(s) < 2;

const P = STORY.post = STORY.post || {};
Object.assign(P, { nextFerry, waiting, avail, ST, where });
// ── Postanweisungen: Umtausch SC → Bucks (Regel oben) ──
const MONTH = (d) => Math.floor((Math.max(1, d) - 1) / 30);
P.rate = (s) => { const a = AFFNOW(s, "cati"); return a >= 60 ? 1.5 : a >= 40 ? 1.75 : 2; };
P.cost = (s, bucks) => Math.ceil(bucks * P.rate(s));
P.room = (s) => { const o = RO(s).outM; return Math.max(0, 100 - (o && o.m === MONTH(s.day) ? o.b : 0)); };
P.sendOut = (s, bucks, to) => { const p = ST(s), m = MONTH(s.day); if (!p.outM || p.outM.m !== m) p.outM = { m, b: 0 };
  p.outM.b += bucks; p.home += bucks; p.homeTo = p.homeTo || {}; p.homeTo[to || "dee"] = (p.homeTo[to || "dee"] || 0) + bucks; };
P.send = (s, e) => { const p = ST(s); e = Object.assign({ id: (p.uid = (p.uid || 0) + 1) }, e); if (e.at == null) e.at = nextFerry(s.day + 1); p.box.push(e); return e; };

// ── Statistik für die Themen ──
const duels = (s) => { let w = 0, l = 0; for (const v of Object.values(s.duels || {})) { if (v === "won") w++; else if (v === "lost") l++; } return { w, l, n: w + l }; };
const SKIP = new Set(["rowan", "marrow", "lilia", "cati"]);
const metIds = (s) => Object.keys(s.flags || {}).filter(k => k.indexOf("met_") === 0 && s.flags[k]).map(k => k.slice(4)).filter(id => !SKIP.has(id));
const bestFriend = (s) => { let b = null, v = -1; for (const id of metIds(s)) { const a = AFFNOW(s, id); if (a > v) { v = a; b = id; } } return b; };
const REF = (id, d) => "[[" + id + "|" + (d || "a friend") + "]]";
const visitedTown = (s) => !!((s.visited || {}).main_street || (s.visited || {}).harbor || (s.visited || {}).fish_market);

// ── Themen: was Rowan schreibt (write: Erzählung; card: was Cati von der Postkarte vorliest) und Dees Antwort (reply → Eintrag) ──
// reply(s, n, kind) bekommt n = wie oft das Thema schon geschrieben wurde (0 = erstes Mal) und liefert { lines, cati?, coins?, card?, … }.
const D = (t) => "*" + t + "*";                                         // Dees Handschrift (kursiv wie im ersten Brief)
const cardFromPool = (table) => { const p = STORY.reward ? STORY.reward.pool() : ["Fighting"]; return [pick(p), STORY.reward ? STORY.reward.roll(table || "JOB") : "common"]; };
const TOPICS = [
  { id: "duels", choice: "About the duels you've played.", when: (s) => duels(s).n >= 1,
    write: (s) => { const d = duels(s); return "You write about the real tables: " + WORDS(d.n) + " duel" + (d.n === 1 ? "" : "s") + ", " + WORDS(d.w) + " won. You leave out how your hands shook, then put it back in."; },
    card: (s) => { const d = duels(s); return "\"'Dear Aunt Dee. " + cap(WORDS(d.n)) + " real duels so far. Won " + WORDS(d.w) + ". You were right, the cards are the same on a table. The people are worse and better. " + INIT(s) + ".'\" She looks up. \"Worse and better. That's the island, all right.\""; },
    reply: (s, n) => { const d = duels(s), up = d.w >= d.l;
      const L = up ? [D("Rowan, " + WORDS(d.w) + " wins! I read it out to the Tuesday queue and Mrs. Pell clapped with a basket of whites under her arm."), D("I always knew you would be good with people watching. You just had to stop expecting them to boo.")]
        : [D("So you lost a few. You lost your first hundred on that phone as well, and look at you now."), D("A loss is a wash cycle. It comes out the other end cleaner, or at least wetter. Keep going.")];
      if (n === 0) { L.push(D("P.S. This was in the pocket of somebody's jeans on a forty wash. Nobody claimed it in a month, so it is yours. It has been through the dryer, but so have you.")); return { lines: L, card: cardFromPool("JOB") }; }
      return { lines: L }; } },
  { id: "friends", choice: "About the people you've met.", when: (s) => metIds(s).length >= 3,
    write: (s) => { const b = bestFriend(s); return "You write about the people: the bungalow, the row, the ones who say hello first." + (b ? " You write the most about " + REF(b, "one of them") + ", and only notice when you read it back." : ""); },
    card: (s) => { const b = bestFriend(s); return "\"'Dear Aunt Dee. I have friends. Plural. " + (b ? cap(REF(b, "One of them")) + " is the best of them. " : "") + "Don't make a fuss. " + INIT(s) + ".'\" Cati turns the card over twice. \"She's going to make a fuss.\""; },
    reply: (s, n, kind) => { const b = bestFriend(s);
      const L = [kind === "letter" ? D("A whole page of people! I read it twice, and then I read it to Mrs. Pell, who hadn't asked.") : D("Friends, PLURAL. I underlined it on the card and stuck it on the till where Mrs. Pell can see it."), b ? D("Tell " + REF(b, "your friend") + " I said thank you for looking after you. Tell them I said it, not you. You'll mumble it.") : D("Tell them I said thank you. You'll mumble it, but tell them.")];
      if (n === 0) { L.push(D("There's shortbread in with this. For sharing. I know you, Rowan. SHARING.")); return { lines: L, thing: "Shortbread Tin" }; }
      return { lines: L }; } },
  { id: "town", choice: "About Port Mulligan.", when: visitedTown,
    write: () => "You write about Port Mulligan: the fish market at dawn, the barber who plays at his window, the old woman on the harbor bench with a gull.",
    card: (s) => "\"'Dear Aunt Dee. The town has a harbor like ours, only the sun shines on it. A man shouts about fish and nobody understands him. You'd like it. " + INIT(s) + ".'\" Cati snorts. \"Ox. Nobody understands Ox. That's how you know he's honest.\"",
    reply: (s, n, kind) => ({ lines: [kind === "letter" ? D("A barber who plays cards in his window. Ours only does the crossword. I've put that page on the fridge.") : D("A harbor where the sun shines. I don't believe you, but I've put it on the fridge."), n === 0 ? D("Your Uncle Marcus says every port town has one man shouting about fish and one old woman who knows everything. He says find the old woman. He also says you still owe him a game of dominoes.") : D("Send me more about the town. I like to think of you walking somewhere warm.")],
      card: n === 1 ? cardFromPool("JOB") : null }) },
  { id: "food", choice: "About the food.", when: (s) => !!(s.flags.met_odalys || s.flags.met_rafa),
    write: (s) => "You write about the food: Mama Odalys and her spoon" + (s.flags.met_rafa ? ", and a boy called Rafa who asks everybody whether they've eaten" : "") + ". You admit, in writing, that you have been eating vegetables.",
    card: (s) => "\"'Dear Aunt Dee. There is a cook here who would fight you about salt. I am eating green things. Do not frame this card. " + INIT(s) + ".'\" Cati is already laughing. \"She's framing it.\"",
    reply: (s, n, kind) => { const R = STORY.recipes, ids = ["dee_fish_pie", "dee_lentil_soup", "dee_eggy_bread"], next = ids.find(id => !(R && R.has(s, id)));
      const L = [D((kind === "letter" ? "Vegetables! In writing!" : "Green things!") + " I've told the whole street. Mr. Okafor at the corner shop says he doesn't believe it either.")];
      if (next === "dee_fish_pie") L.push(D("Since you've got a cook to fight about salt, here is the fish pie you used to ask for on your birthday. Fork lines on the top, or it isn't a pie."));
      else if (next === "dee_lentil_soup") L.push(D("Here is the lentil soup, for rainy days. I know you don't have them there. Make one up."));
      else if (next === "dee_eggy_bread") L.push(D("And here is eggy bread for one, which you are not to live on. I mean it."));
      else L.push(D("I've no recipes left that you don't know. Ask that cook for his."));
      return { lines: L, recipe: next || null }; } },
  { id: "worries", choice: "About what's been worrying you.", when: () => true,
    write: () => "You write about the thing you don't say out loud: that one bad week could send you home to the laundromat having proved you only ever belonged on a phone. Then you nearly tear it up.",
    card: (s) => "\"'Dear Aunt Dee. What if I'm only good on a screen? " + INIT(s) + ".'\" Cati stops. She reads it again, silently this time, and hands it back to the stamp tray very gently. \"That's a letter, Wildcard. Not a postcard. But I'll send it.\"",
    reply: (s, n, kind) => { const L = [kind === "letter" ? D("You never only belonged on that phone. You are good, and the phone was just what you happened to be holding.") : D("You are not only good on a screen. You are good, and the screen was just where you happened to be sitting."), D("When you were nine you broke the big dryer and then you fixed it yourself, with the belt, and you cried the whole time. That is the kind of good you are.")];
      if (n === 0) { L.push(D("Mrs. Pell's grandson says this card is lucky. I don't know what it does and neither does he. Keep it in your pocket.")); return { lines: L, card: ["Luck", STORY.reward ? STORY.reward.roll("JOB") : "common"] }; }
      if (n === 1) { L.push(D("Another lucky one. Mrs. Pell's grandson has a lot of these, I'm starting to think he isn't a reliable boy.")); return { lines: L, card: ["Friendship", STORY.reward ? STORY.reward.roll("JOB") : "common"] }; }
      return { lines: L.concat([D("Write to me whenever it's bad. I leave the light on either way.")]) }; } },
  { id: "money", choice: "About money.", when: (s) => (s.coins || 0) < 60,
    write: () => "You write about money, carefully, the way you'd write about a cough: not much, nothing to worry about, it'll pass.",
    card: (s) => "\"'Dear Aunt Dee. Money is fine. Don't send any. " + INIT(s) + ".'\" Cati holds it up to the light. \"That's the most expensive postcard I've ever read.\"",
    reply: (s, n, kind) => { if (!s.flags.dee_sent_40) return { lines: [D((kind === "letter" ? "Nothing to worry about, you say." : "'Don't send any.'") + " I've known you nineteen years, Rowan."), D("There's a money order in here for forty Bucks and I don't want to hear one word about it. It was in the tin, and now it's in the envelope, and that's all that's happened.")], coins: 40, flag: "dee_sent_40", note: "Aunt Dee sent you forty she can't spare." };
      return { lines: [D("Nothing in this one, honey. The boiler is making the noise again and the man wants paying before he'll look at it."), D("Eat at that Mama's. Don't eat toast for dinner. I'll know.")] }; } },
  { id: "wins", choice: "About winning.", when: (s) => duels(s).w >= 3,
    write: (s) => "You write that you've won " + WORDS(duels(s).w) + " real games now, and then, because it looks like bragging, that you were lucky in most of them. You weren't.",
    card: (s) => "\"'Dear Aunt Dee. Won " + WORDS(duels(s).w) + ". Mostly luck. " + INIT(s) + ".'\" Cati raises an eyebrow. \"Mostly luck. Sure. I've seen you play.\"",
    reply: (s, n, kind) => n === 0 ? { lines: [D((kind === "letter" ? "Lucky, were you?" : "Mostly luck!") + " I showed Mr. Okafor and he laughed so hard he had to sit on a sack of potatoes."), D("He had a pack of your cards behind the counter since forever. Nobody here plays. He says you should have it, for the luck.")], pack: 1 }
      : { lines: [D("More wins. I've run out of people to tell. I told the dryers."), D("Don't get a big head. Your head was big enough for the hat I knitted and I'm not knitting another.")] } },
  { id: "academy", choice: "About classes.", when: (s) => (s.day || 1) >= 3,
    write: () => "You write about classes: lectures with slides, a professor who asks you questions in front of everybody, a ladder board that clatters in the morning.",
    card: (s) => "\"'Dear Aunt Dee. There is homework. About cards. I am doing it. " + INIT(s) + ".'\" Cati stamps it hard. \"Homework about cards. My mother would have sold the house.\" She stops, as if she said one word too many.",
    reply: (s, n, kind) => ({ lines: [kind === "letter" ? D("A professor who asks you questions in front of everybody. I went red for you, standing in my own kitchen.") : D("Homework about cards. I said it to myself three times in the kitchen and it doesn't get less strange."), n % 2 === 0 ? D("Sit at the front. Ask the question. The ones who ask are the ones they remember.") : D("Are you sleeping? You don't sleep when something's on your mind. When you were six I used to put you in the warm towels.")],
      thing: n === 0 ? "Ginger Thins" : null }) },
  { id: "cati", choice: "About the girl who reads every postcard.", when: (s) => !!s.flags.met_cati && AFFNOW(s, "cati") >= 12 && !s.flags.post_cati_card && s.vars.pw_kind === "card",
    write: () => "You write about the mail window, and the girl behind it who reads every postcard out loud. You write it on a postcard. On purpose.",
    card: () => "\"'Dear Aunt Dee. There is a girl at the post window who reads every postcard out loud, so she is reading this one, so: hello, Cati.'\" She stops dead. Her ears go red, then her neck. \"That's tampering with the mail, Wildcard.\" She sends it anyway. She sends it first.",
    aff: { cati: 2 }, flag: "post_cati_card",
    reply: () => ({ kind: "card", title: "a gray harbor in the rain",
      cati: ["\"'Rowan. Tell the girl who reads this: hello. And thank you for sending him my post. D.'\"", "She lowers the card, very slowly. \"Your aunt says hello. To me.\" A pause. \"Tell her hello back. On a postcard. So I can read it.\""],
      lines: [], aff: { cati: 1 }, learn: ["cati_like_6"] }) },
  { id: "weather", choice: "About the weather.", when: () => true,
    write: () => "You write about the weather, because it is the only thing you can say to Aunt Dee that isn't something else: sun, surf, warm stone, every day.",
    card: (s) => "\"'Dear Aunt Dee. It is hot. Again. " + INIT(s) + ".'\" Cati weighs the card in one hand, out of habit. \"Riveting. Your aunt's going to frame it.\"",
    reply: (s, n) => n === 0 ? { lines: [D("It is raining here. It has rained since the day you left. Mrs. Pell says that is your fault and I've stopped arguing with her."), D("I've put in a pair of socks. You don't need them. Wear them anyway, at night, so you remember where you're from.")], thing: "Dry Socks" }
      : { lines: [D("Still raining. The window over the machines has a new leak. I've put a pan under it and named it after you."), D("Send me more sun.")] } },
];
const TOPIC = {}; for (const t of TOPICS) TOPIC[t.id] = t;
P.TOPICS = TOPICS;

// ── Dees eigene Post (ohne Anlass) ──
const DEE_LETTERS = [
  [D("No news, which is news. The big machine took a sock and won't give it back. Mrs. Pell's dog has learned to open the door, so now the dog comes in and sits by the dryers like a customer."), D("I miss your face over the counter. That's all. Don't answer this one, just eat something.")],
  [D("Your Uncle Marcus came by for a wash and stayed for three hours and talked about you the whole time. He says you'll be champion of the world by Christmas. I said by Easter, to be safe."), D("Write to me about the people. I want names.")],
  [D("The light over the door is on. It's always on. I just wanted you to know it's still on."), D("Mrs. Pell asks after you every Tuesday, and every Tuesday I lie and say you write every day.")],
  [D("A man came in with a bag of nothing but red socks. A whole bag. Wash forty. I didn't ask, and I want you to know I didn't ask, because I'm proud of myself."), D("Are you sleeping? Count the dryers. It used to work.")],
  [D("I watched a match of your game on Mr. Okafor's phone. I didn't understand one thing. Everybody was very serious. Be less serious than them."), D("Love, and fold your shirts.")],
];
// ── Paketinhalt ──
const HOME_GIFTS = ["Northern Toffee", "Ginger Thins", "Licorice Twists", "Shortbread Tin", "Jar of Boiled Sweets", "Dry Socks", "Skein of Gray Wool", "Tin of Sardines", "Strong Plain Tea", "Breakfast Tea"];
const HOME_TRINKETS = ["Bottle Cap", "Pencil Stub", "Rabbit Pin", "Blue Ribbon", "Old Key", "Bone Die", "Glow Star", "Candle Stub"];
const HOME_SLEEVES = ["first-snowfall", "birthday-wish", "rain-singer", "porthole", "harvest-dusk", "stargazer", "night-watch", "spring-thunder", "balloon-drift", "kitten-escort", "fox-pond", "open-lead"];
// Zettel im Paket: [Bedingung an den Inhalt, Text]. Erst ein unbenutzter, der zum Inhalt passt, dann ein unbenutzter allgemeiner (s.post.notesUsed)
const SWEETS = ["Northern Toffee", "Licorice Twists", "Jar of Boiled Sweets"], TEAS = ["Strong Plain Tea", "Breakfast Tea"];
const FOOD = SWEETS.concat(["Ginger Thins", "Shortbread Tin", "Tin of Sardines"]);
const PARCEL_NOTES = [
  [(e) => e.thing === "Northern Toffee", D("Mrs. Pell sent the toffee. I sent everything else. The tape is because the post office here is run by animals.")],
  [(e) => SWEETS.includes(e.thing), D("Uncle Marcus says hello and wants his sweets back. I've sent you more sweets out of spite.")],
  [(e) => FOOD.includes(e.thing), D("Something for the luck, something for the stomach. The string is the laundry knot. You'll remember how.")],
  [(e) => e.thing === "Tin of Sardines", D("The sardines are Mr. Okafor's idea. I told him you live on an island. He said islands run out.")],
  [(e) => TEAS.includes(e.thing), D("It's tea. I know they have tea there. It isn't this tea. Love, D.")],
  [(e) => e.thing === "Dry Socks", D("Socks. Don't roll your eyes, I can hear it from here.")],
  [(e) => e.thing === "Skein of Gray Wool", D("The wool was going to be your winter hat, and then you moved somewhere without a winter. Give it to somebody who's cold.")],
  [(e) => HOME_TRINKETS.includes(e.thing), D("I was dusting your room and found one of your treasures. I don't know what it's for. I never did. Love, D.")],
  [null, D("A few things. Don't open it in front of anybody, you'll go red.")],
  [null, D("It was this or another lecture, and the lecture wouldn't fit in the box. Eat something. Love, D.")],
  [null, D("I had an empty box and a quiet Sunday. Don't read anything into it. Love, D.")],
];
const parcelNote = (s, e) => { const p = ST(s), used = p.notesUsed = p.notesUsed || [], idx = PARCEL_NOTES.map((x, i) => i);
  const fits = idx.filter(i => PARCEL_NOTES[i][0] && PARCEL_NOTES[i][0](e)), any = idx.filter(i => !PARCEL_NOTES[i][0]), fresh = (l) => l.filter(i => !used.includes(i));
  const i = pick(fresh(fits).length ? fresh(fits) : fresh(any).length ? fresh(any) : fits.concat(any)); if (!used.includes(i)) used.push(i); return PARCEL_NOTES[i][1]; };
// „a packet of Ginger Thins“ statt „a Ginger Thins“
const PACKED = { "Northern Toffee": "a bag of ", "Ginger Thins": "a packet of ", "Licorice Twists": "a bag of ", "Dry Socks": "a pair of ", "Strong Plain Tea": "a box of ", "Breakfast Tea": "a box of " };
const aThing = (n) => (PACKED[n] || (/^[AEIOU]/.test(n) ? "an " : "a ")) + n;
const sleeveOwned = (id) => { try { return !!(window.PPSleeveBox && window.PPSleeveBox.has(id)); } catch (e) { return false; } };
const sleeveName = (id) => { try { const L = window.PPSleeves || []; const x = L.find ? L.find(v => v.id === id) : null; return x ? x.name : id; } catch (e) { return id; } };
function makeParcel(s) {
  const e = { type: "parcel", kind: "parcel", title: "a parcel from home", lines: [], log: true };
  const r1 = Math.random(), r2 = Math.random();
  if (r1 < 0.15) { const free = HOME_SLEEVES.filter(id => !sleeveOwned(id) && !((s.post || {}).sleevesSent || []).includes(id)); if (free.length) { e.sleeve = pick(free); (ST(s).sleevesSent = ST(s).sleevesSent || []).push(e.sleeve); } }
  if (!e.sleeve) { if (r1 < 0.40) e.pack = 1; else e.card = cardFromPool("JOB"); }
  const R = STORY.recipes, rec = ["dee_oat_biscuits", "dee_cinnamon_sweets"].find(id => !(R && R.has(s, id)) && !((s.post || {}).recipesSent || []).includes(id));
  if (r2 < 0.10 && rec) { e.recipe = rec; (ST(s).recipesSent = ST(s).recipesSent || []).push(rec); }
  else if (r2 < 0.45) e.thing = pick(HOME_TRINKETS); else e.thing = pick(HOME_GIFTS);
  e.lines = [parcelNote(s, e)];
  return e;
}
// Würfeln beim Aufwachen (je neuer Tag einmal; mehrere übersprungene Tage höchstens 7 Würfe)
P.roll = (s) => {
  const p = ST(s); delete p.note;
  const from = p.rolled == null ? s.day : p.rolled + 1, to = s.day;
  if (p.rolled == null || p.rolled < s.day) p.rolled = s.day;
  for (let d = Math.max(from, to - 6); d <= to; d++) {
    if (d < 3) continue;
    const force = !!(s.vars || {}).post_force && d === to;
    if (force || Math.random() < 0.10) { const e = makeParcel(s); e.at = nextFerry(d + (DOW(d) === 2 || DOW(d) === 5 ? 0 : 1)); if (e.at < s.day) e.at = s.day; p.box.push(Object.assign({ id: (p.uid = (p.uid || 0) + 1) }, e)); if (force) delete s.vars.post_force; }
  }
  // Dees Postkarte ab Tag 10 und Briefe alle 14 Tage
  if (s.day >= 8 && !p.deePc) { p.deePc = 1; P.send(s, { type: "dee", kind: "card", at: nextFerry(10), title: "a laundromat with a striped awning", tease: true, flag: "dee_pc1", log: true,
    cati: ["\"Postcard for the Wildcard.\" She doesn't hand it over. She turns it around and clears her throat.", "\"'Rowan. Your aunt says eat something. Love, D.'\" She lowers it. \"I agree with your aunt.\""], lines: [] }); p.deeAt = nextFerry(24); }
  if (p.deeAt) while (p.deeAt + 14 < s.day) p.deeAt = nextFerry(p.deeAt + 14);   // alter Spielstand: nicht alle verpassten Briefe auf einmal
  if (p.deeAt && s.day >= p.deeAt - 3 && !(p.box || []).some(e => e.type === "deeL")) {
    const k = p.deeN = (p.deeN || 0) + 1, L = DEE_LETTERS[(k - 1) % DEE_LETTERS.length].slice(), e = { type: "deeL", kind: "letter", at: p.deeAt, title: "a letter from Aunt Dee", lines: L, log: true };
    if (k === 2 && !s.flags.dee_sent_40) { L.push(D("There's a money order in here for forty Bucks. The big machine had a good month and I don't want to hear one word about it.")); e.coins = 40; e.flag = "dee_sent_40"; }
    for (const f of (P.deeExtra || [])) { try { f(s, L, e); } catch (x) {} }   // Zusätze aus Quest-Dateien (71-q-livvie.js: der leere Monat)
    p.box.push(Object.assign({ id: (p.uid = (p.uid || 0) + 1) }, e)); p.deeAt = nextFerry(p.deeAt + 14);
  }
  // Zettel unter der Tür: Post liegt seit gestern oder länger bereit
  const old = p.box.filter(e => e.at < s.day);
  if (old.length) p.note = "A slip of paper has been pushed under the door in square capitals: " + (old.some(e => e.kind === "parcel") ? "PARCEL" : old.length > 1 ? "POST (" + old.length + ")" : "POST") + " FOR VANCE · WINDOW · C. Cati lives on the Old Row; she must have come past on her way home.";
};

// Catis feste Handgriffe: die volle Fassung einmal, danach kurze im Wechsel. Zähler in s.post.seen: card (irgendeine Karte vorgelesen),
// out/in (Karte ab/an), lout/lin (Brief ab/an), parcel, money. TX liest nur, SEEN zählt danach weiter.
const seenN = (s, k) => ((RO(s) || {}).seen || {})[k] || 0;
const TX = (k, first, list, key) => (s) => !seenN(s, key || k) ? first : list[seenN(s, k) % list.length];
const SEEN = (...ks) => ({ run: (s) => { const p = ST(s), o = (p.seen = p.seen || {}); for (const k of ks) o[k] = (o[k] || 0) + 1; } });
const CARD_OUT = TX("out", "You hand it over. Cati doesn't stamp it. She turns it around and reads it out loud, the way she reads every postcard on the island.", [
  "You hand it over. Cati has it turned around before it has properly left your fingers.",
  "Cati holds the card at arm's length, finds the beginning, and raises her voice a little for the benefit of the store.",
  "You hand it over picture side up. It makes no difference. She reads the other side first and stamps it afterward."], "card");
const CARD_IN = TX("in", "Cati doesn't hand it over. She turns it around and reads it to you, as she reads every postcard on the island.", [
  "You hold out your hand. Cati ignores the hand and reads.",
  "Cati props it against the brass scale, picture side to you, and reads it off the back.",
  "Cati has been keeping this one on top. She clears her throat."], "card");
const LET_SCALE = TX("lout", "Cati lays the envelope on her brass scale without looking at the address, waits for the needle to settle, and writes a number in a small notebook nobody asked her to keep.", [
  "The envelope goes on the brass scale. The needle settles. The number goes in the notebook.",
  "On the scale, off the scale, into the notebook. Cati is quicker at it than the needle is.",
  "Cati weighs the envelope with one hand and turns the radio down with the other."]);
const LET_SAY = TX("lout", "She has never once asked what is in one. \"Sealed things are none of my business. That's the whole job.\"", [
  "The stamp comes down. \"Gone. Nobody saw it, least of all me.\"",
  "She turns it face down on the pile. \"And if you forgot to sign it, it's too late now.\"",
  "A look over the top of the scale. \"You're an easy one, Wildcard. Some of them come back at noon and want it out of the sack again.\""]);
const LET_IN = TX("lin", "Cati hands it over without so much as a glance at the back. She has never opened a letter in her life.", [
  "Cati slides it across to you face down.",
  "Cati holds it out by one corner and studies the ceiling until you've taken it.",
  "It's across the counter before you've finished asking."]);
const PARCEL_IN = TX("parcel", "A parcel in brown paper, too much tape, and string tied in the laundromat knot nobody else can undo. Cati weighs it before she lets go of it.", [
  "A parcel: brown paper, that knot, tape on top of the tape. Cati sets it on the scale and makes you wait for the needle.",
  "Another parcel from home. Cati heaves it onto the scale, reads off the needle and pushes it across to you with her elbow.",
  "Brown paper and string. One end of the knot has been picked at, a little. Cati looks you straight in the eye and weighs it."]);
const PARCEL_SAY = TX("parcel", "Your aunt tapes like she's expecting a storm.", [
  "Sign here. A name, please, not a squiggle.", "My back says three.", "If there's toffee in it, I'm on the Old Row all evening. I'm only mentioning it."]);
const MONEY_IN = [
  (n) => "\"Money order from the mainland. Coming in, it's one for one.\" She counts " + n + " Smug Coins onto the counter. \"Going out, it's another story.\"",
  (n) => "\"Money order.\" She counts out " + n + " Smug Coins in short stacks. \"Count them after me. I won't be hurt.\"",
  (n) => "\"Green slip for you.\" " + n.charAt(0).toUpperCase() + n.slice(1) + " Smug Coins come across under her flat hand. \"Put them away before you're out of the door.\"",
  (n) => "\"And one for one, " + n + ".\" She lines the coins up along the edge of the counter. \"Somebody's had a good week at the machines.\""];
const MONEY_THINK = TX("money", "She doesn't have it to spare. She never has it to spare.", [
  "I could write to Aunt Dee and tell her to stop. She'd only send more.",
  "These go in the other pocket. Not the one for booster packs.",
  "That's a lot of other people's sheets."]);

// ── Szenen ──
scene("post_cati", { steps: [
  { when: (s) => where(s) === "harbor" && !friendly(s), say: "cati", text: "\"It's Sunday, Wildcard. The window's shut, the sack's in the store, and I'm a private citizen with a radio.\" She turns the football up. \"Tomorrow. Eight o'clock.\"" },
  { when: (s) => where(s) === "harbor" && !friendly(s), end: true },
  { when: (s) => where(s) === "harbor" && waiting(s).length > 0, say: "cati", text: "\"It's Sunday. I'm off.\" She digs in her satchel anyway. \"But I might have brought yours down. In case. Don't tell anyone, they'll all want Sunday service.\"" },
  { when: (s) => where(s) === "harbor" && waiting(s).length > 0, scene: "post_pickup" },
  { when: (s) => where(s) === "harbor", end: true },
  { when: (s) => !s.flags.post_seen, say: "cati", text: "\"The window's open. Postcards two, letters four, weighed and logged. Letters for the boat have to be in my box by the evening before. After supper, they wait for the next one.\"" },
  { when: (s) => !s.flags.post_seen, ...LEARN("cati_1", "cati_x_mail_deadline") },
  { flag: "post_seen" },
  { label: "menu" },
  { prompt: "Cati's mail window:", choice: [
    { text: "\"Anything for me?\"", hint: "Post", when: (s) => where(s) === "store" && waiting(s).length > 0, steps: [{ scene: "post_pickup" }], goto: "menu" },
    { text: "\"Anything for me?\"", when: (s) => where(s) === "store" && !waiting(s).length, steps: [{ scene: "post_none" }], goto: "menu" },
    { text: "\"Anything for me?\"", when: (s) => where(s) === "dock", steps: [ME("\"Anything for me?\""),
      SAY("cati", "\"It's in the sack, the sack's on my back, and I'm on a gangway.\" She heaves it up a notch. \"Window, after half past nine. Sorted, stamped, alphabetical.\"")], goto: "menu" },
    { text: "Write home.", hint: "Post", when: canSend, steps: [{ scene: "post_write" }], goto: "menu" },
    { text: "Write home.", hint: "Post", when: (s) => onDuty(s) && !canSend(s), steps: [{ scene: "post_cant" }], goto: "menu" },
    { text: "Ask about mainland trades.", hint: "Trade", when: (s) => !!(STORY.trade && STORY.trade.postOpen && STORY.trade.postOpen(s)), steps: [{ scene: "trade_post" }], goto: "menu" },
    { text: "\"That's all.\"", steps: [ME("\"That's all.\""), { when: (s) => AFFNOW(s, "cati") >= 14, ...SAY("cati", "\"It's never all. Come back Wednesday.\"") }] }
  ] },
] });
scene("post_none", { steps: [
  ME("\"Anything for me?\""),
  { run: (s) => { const p = ST(s); if (!p.asks || p.asks[0] !== s.day) p.asks = [s.day, 0]; p.asks[1]++; } },
  { when: (s) => ST(s).asks[1] === 1 && outstanding(s) > 0, say: "cati", text: (s) => { const o = ST(s).out.filter(x => x.at >= s.day).sort((a, b) => a.at - b.at)[0], d = o ? o.at - s.day : 0;
    return "\"Not yet. Yours " + (o && o.dep <= s.day ? "went out on the boat already" : "goes out on the next boat") + ". Mainland and back: " + (d <= 0 ? "it should be in the sack today" : d === 1 ? "tomorrow, if the sea behaves" : WORDS(d) + " more days, if the sea behaves") + ".\""; } },
  { when: (s) => ST(s).asks[1] === 1 && !outstanding(s), say: "cati", text: "\"Nothing. Post comes Wednesdays and Saturdays, and somebody has to write to you first.\" She taps the stamp tray. \"Hint.\"" },
  { when: (s) => ST(s).asks[1] === 2, say: "cati", text: "\"Still nothing. The sea doesn't go faster because you ask.\"" },
  { when: (s) => ST(s).asks[1] >= 3, say: "cati", text: "\"That's three times today, Wildcard. I'm counting. People get a nickname at three.\"" },
  { when: (s) => ST(s).asks[1] >= 3, ...LEARN("cati_dislike_2") },
  { time: 1 }
] });
scene("post_cant", { steps: [
  { when: (s) => RO(s).last === s.day, say: "cati", text: "\"You already wrote today. Save something for the next one. Aunts like a cliffhanger.\"" },
  { when: (s) => RO(s).last !== s.day && outstanding(s) >= 2, say: "cati", text: "\"Two out, none back. Let her answer, Wildcard. You'll drown the woman.\"" }
] });

scene("post_write", { steps: [
  { run: (s) => { for (const k of ["pw_kind", "pw_stamp", "pw_topic", "pw_money"]) delete s.vars[k]; } },
  { prompt: "A postcard or a letter?", choice: [
    { text: "A postcard, with your Postcard Stamp.", when: (s) => ((s.items || {})["Postcard Stamp"] || 0) > 0, steps: [{ set: { pw_kind: "card", pw_stamp: 1 } }] },
    { text: "A postcard (2 SC).", when: (s) => (s.coins || 0) >= 2, steps: [{ set: { pw_kind: "card" } }] },
    { text: "A letter (4 SC).", when: (s) => (s.coins || 0) >= 4, steps: [{ set: { pw_kind: "letter" } }] },
    { text: "Not today." }
  ] },
  { when: (s) => !s.vars.pw_kind, end: true },
  { prompt: "What do you write about?", choice: TOPICS.map(t => ({ text: t.choice, when: (s) => { try { return !!t.when(s) && !(RO(s).out || []).some(o => o.topic === t.id && o.at >= s.day); } catch (e) { return false; } },
    steps: [{ set: { pw_topic: t.id } }] })).concat([{ text: "Never mind." }]) },
  { when: (s) => !s.vars.pw_topic, end: true },
  { text: (s) => TOPIC[s.vars.pw_topic].write(s) },
  // Postkarte: Cati liest vor (auch die ausgehende). Brief: Cati wiegt ihn.
  { when: (s) => s.vars.pw_kind === "card", text: CARD_OUT }, { when: (s) => s.vars.pw_kind === "card", ...SEEN("card", "out") },
  { when: (s) => s.vars.pw_kind === "card", say: "cati", text: (s) => TOPIC[s.vars.pw_topic].card(s) },
  { when: (s) => s.vars.pw_kind === "card", ...LEARN("cati_2", "cati_habit") },
  { when: (s) => s.vars.pw_kind === "letter" && (s.coins || 0) >= 4 + P.cost(s, 5) && P.room(s) >= 5, prompt: "Put a money order in with it?", choice: [
    // Auswahltexte sind feste Strings (die Engine wertet dort keine Funktionen aus): je Kurs eine Fassung.
    ...[2, 1.75, 1.5].flatMap(r => [
      { text: "Five Bucks by money order (" + Math.ceil(5 * r) + " SC). She'd never take it if you asked.", when: (s) => P.rate(s) === r && (s.coins || 0) >= 4 + P.cost(s, 5) && P.room(s) >= 5, steps: [{ set: { pw_money: 5 } }] },
      { text: "Ten Bucks (" + Math.ceil(10 * r) + " SC). The stipend can stretch.", when: (s) => P.rate(s) === r && (s.coins || 0) >= 4 + P.cost(s, 10) && P.room(s) >= 10, steps: [{ set: { pw_money: 10 } }] }]),
    { text: "Just the letter." }
  ] },
  { when: (s) => !!s.vars.pw_money && !s.flags.post_rate_seen, say: "cati", text: "\"Island coins are no good past the arch, so it goes as a money order. Two coins a Buck going out, a hundred Bucks a head a month. The Academy's rule, not mine.\" She fills in the green form without looking up. \"Coming in, it's one for one. Funny, that.\"" },
  { when: (s) => !!s.vars.pw_money && !s.flags.post_rate_seen, flag: "post_rate_seen" },
  { when: (s) => !!s.vars.pw_money && P.rate(s) < 2, say: "cati", text: "\"I round in your favor. Don't tell anybody. They'll all want to be my friend.\"" },
  { when: (s) => s.vars.pw_kind === "letter", text: LET_SCALE },
  { when: (s) => s.vars.pw_kind === "letter", say: "cati", text: (s) => (s.vars.pw_money ? "\"Twenty-six grams, with the form.\" " : "\"Eighteen grams.\" ") + LET_SAY(s) },
  { when: (s) => s.vars.pw_kind === "letter", ...SEEN("lout") },
  { when: (s) => s.vars.pw_kind === "letter", ...LEARN("cati_7") },
  { when: (s) => s.vars.pw_kind === "letter" && !!s.vars.pw_money, ...LEARN("rowan_x_short_money") },
  // bezahlen und abschicken
  { when: (s) => !!s.vars.pw_stamp, item: "Postcard Stamp", n: -1 },
  { when: (s) => s.vars.pw_kind === "card" && !s.vars.pw_stamp, coins: -2 },
  { when: (s) => s.vars.pw_kind === "letter", coins: -4 },
  { when: (s) => !!s.vars.pw_money, run: (s) => { s.coins = (s.coins || 0) - P.cost(s, s.vars.pw_money); } },
  { run: (s, io) => {
    const p = ST(s), t = TOPIC[s.vars.pw_topic], n = p.sent[t.id] || 0, kind = s.vars.pw_kind;
    const dep = nextFerry(s.day + 1), at = nextFerry(dep + 3);
    p.out = p.out.filter(o => o.at >= s.day - 30); p.out.push({ topic: t.id, kind, sent: s.day, dep, at }); p.sent[t.id] = n + 1; p.n++; p.last = s.day;
    if (s.vars.pw_money) P.sendOut(s, s.vars.pw_money, "dee");
    let r = {}; try { r = t.reply(s, n, kind) || {}; } catch (e) { console.error("[Post] Antwort warf:", e); r = { lines: [D("Got your post. Write again soon. Love, D.")] }; }
    // liegt etwas bei (Geld, Karte, Kekse, Rezept), kommt Dees Antwort als Brief, auch auf eine Postkarte
    const back_ = r.kind || (r.coins || r.thing || r.pack || r.card || r.recipe ? "letter" : kind);
    const back = Object.assign({ type: "reply", topic: t.id, kind: back_, at, log: true, title: back_ === "card" ? pick(["a gray harbor in the rain", "a laundromat with a striped awning", "the pier in fog", "a seagull on a lamppost"]) : "a letter from Aunt Dee" }, r);
    back.lines = (r.lines || []).slice();
    if (s.vars.pw_money) back.lines.push(D("And the money order came, " + (s.vars.pw_money === 10 ? "ten" : "five") + " Bucks. It's in the jar marked ROWAN on the shelf over the machines, where it will stay. " + ["Don't do it again. I mean it. (Thank you.)", "I told you not to do it again. I'm looking at the jar as I write this. It looks very well on you.", "I've stopped telling you not to. Mrs. Pell says I should buy a bigger jar. I have bought a bigger jar."][Math.min(2, p.monN || 0)])); p.monN = (p.monN || 0) + (s.vars.pw_money ? 1 : 0);
    if (back.kind === "card" && !back.cati) { back.cati = back.lines.map(l => "\"" + l.replace(/^\*|\*$/g, "'") + "\""); back.lines = []; }
    P.send(s, back);
    if (t.aff) for (const [id, k] of Object.entries(t.aff)) { s.vars["aff_" + id] = (s.vars["aff_" + id] || 0) + k; if (io && io.popup) io.popup({ type: "aff", id, n: k, why: "You wrote about her on a postcard" }); }
    if (t.flag) s.flags[t.flag] = true;
  } },
  { say: "cati", text: (s) => { const o = ST(s).out[ST(s).out.length - 1], d = o ? o.dep - s.day : 1, k = o ? o.at - s.day : 6;
    return "\"" + (d <= 1 ? "Tomorrow's boat" : "The " + (DOW(o.dep) === 2 ? "Wednesday" : "Saturday") + " boat") + ". If your aunt writes back the same day, you'll have it in " + WORDS(k) + " days. Aunts usually do.\""; } },
  { when: (s) => (RO(s).n || 0) === 1, ...LEARN("rowan_x_aunt_postcards") },
  { run: (s) => { for (const k of ["pw_kind", "pw_stamp", "pw_topic", "pw_money"]) delete s.vars[k]; } },
  { time: 10 }
] });

// Abholen: alles, was angekommen ist, nacheinander
const cur = (s) => (s.post && s.post.cur) || null;
const C = (k) => (s) => !!cur(s) && cur(s).kind === k;
const lineAt = (arr, i) => (s) => { const c = cur(s); return !!(c && c[arr] && c[arr][i]); };
const lineTx = (arr, i) => (s) => { const c = cur(s); return (c && c[arr] && c[arr][i]) || ""; };
scene("post_pickup", { steps: [
  ME("\"Anything for me?\""),
  { run: (s) => { s.vars.pk_n = 0; } },
  { label: "next" },
  // Briefe vor Paketen; kommt mit derselben Fähre ein Paket von zu Hause, erwähnt Dee es im Brief (Spielgestalter 6.12.2026)
  { run: (s) => { const p = ST(s); let i = p.box.findIndex(e => avail(s, e) && e.kind !== "parcel"); if (i < 0) i = p.box.findIndex(e => avail(s, e));
    p.cur = i >= 0 ? p.box.splice(i, 1)[0] : null; if (p.cur) s.vars.pk_n++;
    const c = p.cur;
    if (c && !c.ps && (c.type === "deeL" || c.type === "reply") && p.box.some(e => e.type === "parcel" && avail(s, e) && e.at === c.at)) {
      c.ps = 1; const ps = pick(["P.S. I've sent you something as well. It's on the same boat. Don't open it in front of anybody.", "P.S. Look out for a parcel. Same boat. The tape is my fault.", "P.S. There's a box coming with this. " + (p.box.some(e => e.type === "parcel" && avail(s, e) && e.thing === "Northern Toffee") ? "Share the toffee, or don't. Your choice, you're grown." : "Open it sitting down. The string fights back.")]);
      if (c.kind === "card") (c.cati = c.cati || []).push("\"'" + ps + "'\" She taps the card. \"There's a parcel with your name on it, too.\"");
      else (c.lines = c.lines || []).push(D(ps));
    } } },
  { when: (s) => !cur(s), jump: "done" },
  { when: (s) => C("card")(s) && !cur(s).tease, text: (s) => "A postcard: " + (cur(s).title || "a picture of somewhere rainy") + ". " + (where(s) !== "store" ? "Cati turns the football down and reads it to you, and to the gulls." : CARD_IN(s)) },
  { when: C("card"), ...SEEN("card", "in") },
  { when: lineAt("cati", 0), say: "cati", text: lineTx("cati", 0) },
  { when: lineAt("cati", 1), say: "cati", text: lineTx("cati", 1) },
  { when: lineAt("cati", 2), say: "cati", text: lineTx("cati", 2) },
  { when: lineAt("cati", 3), say: "cati", text: lineTx("cati", 3) },
  { when: lineAt("cati", 4), say: "cati", text: lineTx("cati", 4) },
  { when: lineAt("cati", 5), say: "cati", text: lineTx("cati", 5) },
  { when: (s) => C("card")(s), ...LEARN("cati_2", "cati_habit") },
  { when: C("letter"), text: (s) => cur(s).env ? cur(s).env : (cur(s).type === "trade" ? "A stiff envelope with a mainland postmark." : "A blue envelope addressed in block capitals that lean uphill.") + " " + (where(s) !== "store" ? "Cati holds it out of the satchel by one corner, looking at the boats." : LET_IN(s)) },
  { when: C("letter"), ...SEEN("lin") },
  { when: C("parcel"), text: (s) => where(s) !== "store" ? "A parcel in brown paper, too much tape, and string tied in the laundromat knot nobody else can undo. Cati has carried it down the hill under one arm, and hefts it once in both hands before she lets you have it." : PARCEL_IN(s) },
  { when: C("parcel"), say: "cati", text: (s) => "\"" + pick(["Two kilos four hundred", "One kilo nine hundred", "Two kilos and a bit", "One kilo six hundred"]) + ". " + PARCEL_SAY(s) + "\"" },
  { when: C("parcel"), ...SEEN("parcel") },
  { when: C("parcel"), ...LEARN("cati_7") },
  { when: C("parcel"), text: (s) => { const c = cur(s), L = [];
    if (c.card) L.push("a card in a sandwich bag"); if (c.pack) L.push("a booster pack Mr. Okafor must have dug out from behind his counter");
    if (c.thing) L.push(aThing(c.thing)); if (c.recipe) L.push("an index card with a recipe on it");
    return "Inside, padded with pages of the local paper from home: " + (L.length > 1 ? L.slice(0, -1).join(", ") + " and " + L[L.length - 1] : L[0] || "a lot of newspaper") + "."; } },
  { when: C("packet"), text: (s) => "A padded envelope, " + (cur(s).title || "from the mainland") + ". Something card-shaped inside, wrapped in two sleeves and a lot of opinions." },
  { when: lineAt("lines", 0), text: lineTx("lines", 0) },
  { when: lineAt("lines", 1), text: lineTx("lines", 1) },
  { when: lineAt("lines", 2), text: lineTx("lines", 2) },
  { when: lineAt("lines", 3), text: lineTx("lines", 3) },
  { when: lineAt("lines", 4), text: lineTx("lines", 4) },
  { when: lineAt("lines", 5), text: lineTx("lines", 5) },
  { when: lineAt("lines", 6), text: lineTx("lines", 6) },
  { when: lineAt("lines", 7), text: lineTx("lines", 7) },
  // Beilagen
  { when: (s) => !!(cur(s) && cur(s).coins), run: (s) => { s.coins = (s.coins || 0) + cur(s).coins; } },
  { when: (s) => !!(cur(s) && cur(s).coins && cur(s).type !== "trade"), say: "cati", text: (s) => where(s) !== "store" ? "\"Money order from the mainland.\" She counts " + WORDS(cur(s).coins) + " Smug Coins into your palm out of her own pocket. \"I'll square it with the till tomorrow. Don't make me look bad.\"" : MONEY_IN[seenN(s, "money") ? 1 + seenN(s, "money") % 3 : 0](WORDS(cur(s).coins)) },
  { when: (s) => !!(cur(s) && cur(s).coins && cur(s).type !== "trade"), think: true, text: MONEY_THINK },
  { when: (s) => !!(cur(s) && cur(s).coins && cur(s).type !== "trade"), ...SEEN("money") },
  { when: (s) => !!(cur(s) && cur(s).card), cards: (s) => [[cur(s).card[0], 1, cur(s).card[1] || "common"]] },
  { when: (s) => !!(cur(s) && cur(s).pack), item: "Booster Pack" },
  { when: (s) => !!(cur(s) && cur(s).recipe && !(STORY.recipes && STORY.recipes.has(s, cur(s).recipe))), text: (s) => { const r = STORY.recipes && STORY.recipes.list[cur(s).recipe]; return "Folded in with it, on an index card: " + (r ? r.name : "a recipe") + ", in Aunt Dee's uphill hand. Rafa will want to see this."; } },
  { when: (s) => !!(cur(s) && cur(s).recipe), run: (s) => { if (STORY.recipes) STORY.recipes.take(s, cur(s).recipe); } },
  { when: (s) => !!(cur(s) && cur(s).thing && cur(s).kind !== "parcel"), text: (s) => "A small packet is taped to the back of it, in newspaper: " + aThing(cur(s).thing) + "." },
  { when: (s) => !!(cur(s) && cur(s).thing), run: (s) => { const t = cur(s).thing; s.items[t] = (s.items[t] || 0) + 1; } },
  { when: (s) => !!(cur(s) && cur(s).sleeve), text: (s) => "And, under everything, a card sleeve still in its wrapper: " + sleeveName(cur(s).sleeve) + ". Mrs. Pell's grandson must have advised." },
  { when: (s) => !!(cur(s) && cur(s).sleeve), run: (s) => { try { if (window.PPSleeveBox) window.PPSleeveBox.give(cur(s).sleeve); } catch (e) {} } },
  { when: (s) => !!(cur(s) && cur(s).aff), run: (s, io) => { for (const [id, k] of Object.entries(cur(s).aff)) { s.vars["aff_" + id] = (s.vars["aff_" + id] || 0) + k; if (io && io.popup) io.popup({ type: "aff", id, n: k, why: id === "cati" ? "Your aunt said hello to her" : "Post from home" }); } } },
  { when: (s) => !!(cur(s) && cur(s).learn), run: (s) => { s.know = s.know || { r: {}, n: {} }; s.know.r = s.know.r || {}; for (const k of cur(s).learn) if (s.know.r[k] == null) s.know.r[k] = s.day; } },
  { when: (s) => !!(cur(s) && cur(s).note), run: (s) => { s.notes = s.notes || {}; const a = (s.notes.rowan = s.notes.rowan || []); if (a.indexOf(cur(s).note) < 0) a.push(cur(s).note); } },
  { when: (s) => !!(cur(s) && cur(s).flag), run: (s) => { s.flags[cur(s).flag] = true; } },
  // Die erste Postkarte von Dee (Bibel cati_e1): Necken nimmt sie gut auf
  { when: (s) => !!(cur(s) && cur(s).tease), prompt: "", choice: [
    { text: "\"You read all of them out loud? Every postcard on the island?\"", steps: [ME("\"You read all of them out loud? Every postcard on the island?\""),
      SAY("cati", "\"Every one. If you wanted privacy you should've bought an envelope, Wildcard. Two coins more. Privacy is two coins.\""), LEARN("cati_2")] },
    { text: "\"Then I'll eat something. If you're buying.\"", steps: [ME("\"Then I'll eat something. If you're buying.\""),
      SAY("cati", "\"Ha!\" It surprises her; it comes out like a gull. \"Cheek. From a boy who got a postcard from his aunt.\" She is still grinning when she turns back to what she was doing."),
      AFF("cati", 1, "Teased her back"), LEARN("cati_like_1")] },
    { text: "Take the card and say nothing.", steps: [N("You take it. She watches you put it in your inside pocket, carefully, flat, and for once she doesn't say anything either.")] }
  ] },
  { when: (s) => !!cur(s), run: (s) => { const c = cur(s); if (c.log) { const p = ST(s), L = [].concat(c.cati || [], c.lines || []); p.log.push({ d: s.day, t: cap(c.title || "post"), l: L }); if (p.log.length > 80) p.log.shift(); } } },
  { jump: "next" },
  { label: "done" },
  { when: (s) => !s.vars.pk_n, say: "cati", text: "\"Nothing. Wednesdays and Saturdays, Wildcard, and somebody has to write to you first.\"" },
  { run: (s) => { delete s.vars.pk_n; if (s.post) delete s.post.cur; } },
  { time: 3 }
] });

// Gesprächsoption bei Cati (99-talk-route.js, STORY.talkExtra)
STORY.talkExtra = STORY.talkExtra || [];
STORY.talkExtra.push((id) => id !== "cati" ? null : [
  { text: "The mail window.", hint: "Post", when: (s) => onDuty(s) || (where(s) === "harbor" && waiting(s).length > 0), steps: [{ scene: "post_cati" }] }
]);

// Pockets › Letters (Reiter über window.PPPocketsExtra, siehe trinkets-ui.js)
if (typeof window !== "undefined") {
  const W8 = window.PPPocketsExtra = window.PPPocketsExtra || [];
  let open = -1;
  const e = (t) => (typeof esc === "function" ? esc(t) : String(t));
  const show = (t) => { let x = String(t); try { if (typeof sub === "function") x = sub(x); } catch (er) {} return e(x).replace(/\*([^*]+)\*/g, "<i>$1</i>"); };
  W8.push({ id: "letters", label: "Letters", count: () => (typeof S !== "undefined" && S && S.post && S.post.log ? S.post.log.length : 0), html: () => {
    const p = (S && S.post) || {}, log = p.log || [], box = (p.box || []).filter(x => avail(S, x));
    let h = '<div class="pk-area"><span class="a">· Post from home</span><span class="c">' + log.length + '</span></div>';
    if (box.length) h += '<div class="note">Waiting at Cati\'s mail window: ' + box.length + ' (Campus Store, 8 to 5; on ferry days from half past nine).</div>';
    const out = (p.out || []).filter(o => o.at > S.day);
    if (out.length) h += '<div class="note">On its way: ' + out.length + ' ' + (out.length === 1 ? 'reply' : 'replies') + ' from Aunt Dee.</div>';
    if (!log.length) return h + '<div class="note">Nothing yet. Cati sells postcards and stamps at the back of the Campus Store.</div>';
    log.slice().reverse().forEach((x, i0) => { const i = log.length - 1 - i0;
      h += '<button class="pk-row" data-pmail="' + i + '" style="display:block;width:100%;text-align:left"><span>Day ' + x.d + ': ' + e(x.t) + '</span></button>';
      if (open === i) h += '<div class="pk-det"><div>' + (x.l || []).map(show).join('<br><br>') + '</div></div>';
    });
    return h;
  }, bind: (o, redraw) => { o.querySelectorAll('[data-pmail]').forEach(b => b.onclick = () => { const i = +b.dataset.pmail; open = open === i ? -1 : i; try { sfx('ui_click', .3); } catch (er) {} redraw(); }); } });
}
})(defineWorld, defineScene);
</script>
