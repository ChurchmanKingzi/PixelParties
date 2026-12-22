<script>/* 55b-friday-draft.js */
// FRIDAY NIGHT DRAFT: die festen Szenen um den ersten Abend (Tag 26, Bibel AGENDA[26] fd_sign 18:30, fd_draft 19:00, fd_rounds 20:05,
// fd_walk 21:20; Ereignis friday_draft_1). Der Abend selbst (Anmeldung, Draft, Deckbau, drei Runden, Preise) läuft in fnd.js; diese Datei
// liefert die Szenen davor, dazwischen und danach:
//   · fd_notice      Vorwarnung: beim ersten Besuch der Sleeve & Binder ab Tag 12 (bis Tag 25) zeigt Dex das Plakat. Eintritt 150 SC,
//                    „spar dein Geld für das große Event“. Flag fd_notice.
//   · fd_poster      Das Plakat am Glastresen (Stelle, Tag 12–26, beliebig oft lesbar).
//   · fd_eve_nathan  Tag 25 (Do) abends in Bungalow 7: Nathan erinnert an morgen und fragt, ob Rowan die 150 hat. Flag fd_eve.
//   · fd_sign        Tag 26, erster Klick auf den Tisch (fnd.js ruft die Szene vor dem Anmeldefenster): Würfelbeutel, Mika als Judge,
//                    der Pod (Nathan, Inya, Tomi, Kenji und drei Stadtleute). Flag fd_sign_seen.
//   · fd_rail        Tag 26, wer nicht mitspielt: vom Geländer aus zusehen, kostenlos (Bibel). Nathan verliert gegen Inya und den Fischer,
//                    gewinnt eine Runde aus Versehen, Mika entscheidet zweimal im Sitzen. fd_rail_any: dasselbe an späteren Freitagen.
//   · fd_walk        Tag 26 nach dem Abend (aus fnd.js, Knopf „Walk home with Nathan“, oder nach fd_rail): der Heimweg an der Hafenstraße.
//                    GANZ GEWÖHNLICH, kein Omen (Bibel). Nathan redet den ganzen Weg; mit halber Lautstärke: der beste Monat seines Lebens,
//                    Rowan sei „all right for a guy who never talks“. Vor zehn durchs Tor. Flag fd_walked; danach steht Rowan in Bungalow 7.
// Die Runden-Ergebnisse von Tag 26 (Nathan verliert gegen Inya und Hob) und Mikas zwei Entscheidungen stehen in fnd.js (FIRST).
(function(world, scene){
const W = STORY.world;
const WH = (cond, step) => Object.assign({}, step, { when: cond });
const ME = (t) => ({ say: "rowan", text: t });
const ROUTE = (id) => (s) => !!(STORY.romance && STORY.romance.route(s) === id);   // Partnerin (42b-romance-route.js)
const TO = (m) => ({ run: (s) => { if (s.minutes < m) s.minutes = m; } });
const RICH = (s) => (s.coins || 0) >= 150;
// Rowans eigener Abend (fnd.js): S.fnd.cur bleibt bis zum Heimweg stehen, S.fnd.history trägt record/top/dropped (O-029)
const CUR26 = (s) => { const c = s.fnd && s.fnd.cur; return c && c.day === 26 && c.rec && c.results ? c : null; };
const NIGHT = (s) => (((s.fnd && s.fnd.history) || []).find((h) => h.day === 26)) || null;
const VSN = (won) => (s) => { const c = CUR26(s), r = c && c.results.find((x) => x.opp === "nathan"); return !!r && !!r.won === won; };
// Nathans Siege (nur nach drei vollen Runden verlässlich; sonst -1 = Bibel-Fassung „I won one“)
const NREC = (s) => { const c = CUR26(s), i = c ? c.seats.indexOf("nathan") : -1; return c && i >= 0 && c.r >= 3 ? c.rec[i] : -1; };
const MINE = (k) => (s) => { const h = NIGHT(s); return !!h && k(h); };
const WINS = (h) => parseInt(String(h.record || "0"), 10) || 0;

W.events.push(
  { id: "fd_notice", scene: "fd_notice", at: "card_shop", when: (s) => s.day >= 12 && s.day < 26 && !s.flags.fd_notice },
  { id: "fd_eve", scene: "fd_eve_nathan", day: 25, at: "commons_room", from: "19:00", to: "23:29", when: (s) => !s.flags.fd_eve }
);

if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null;
    if (!st || st.day < 12 || st.day > 26) return [];
    return [{ id: "card_shop:fd_poster", label: "Poster: Friday Night Draft", map: "town_north__2", tx: 5, ty: 15, lid: "card_shop", action: { id: "fd_poster", scene: "fd_poster", repeat: true } }];
  });
}

// ───────────────────────── Vorwarnung: das Plakat und Dex ─────────────────────────
const POSTER = [
  { text: "Taped to the glass case, hand-lettered in marker on the back of a booster display: FRIDAY NIGHT DRAFT. BACK TABLES. SIGN-UP 6:30. ENTRY 150 SC. THREE BOOSTERS, KEEP WHAT YOU PICK. POD WINNER TAKES HOME A STACK." },
  { text: "Underneath, smaller, in a sleepier hand: Judge on duty. Questions welcome. Stupid questions welcome louder. — M." },
  WH((s) => s.day < 19, { think: "Not this Friday. The one after." }),
  WH((s) => s.day === 19, { think: "A week from tonight." }),
  WH((s) => s.day > 19 && s.day < 25, { think: "This Friday." }),
  WH((s) => s.day === 25, { think: "Tomorrow night." }),
  WH((s) => s.day === 26, { think: "Tonight." })
];
scene("fd_poster", {
  background: "card_shop",
  steps: POSTER.concat([
    WH((s) => s.day < 26 && !RICH(s), { think: "A hundred and fifty. I'm not there yet. Better stop buying singles." }),
    WH((s) => s.day < 26 && RICH(s), { think: "A hundred and fifty. I have it, if I don't spend it." }),
    { time: 1 }
  ])
});

scene("fd_notice", {
  background: "card_shop",
  steps: [
    { flag: "fd_notice" },
    { show: "dex" },
    { text: "Dex is on a step stool behind the counter, taping a hand-lettered poster to the inside of the glass case. He sees you reading it upside down and turns it round." },
    ...POSTER,
    { say: "dex", text: "\"Friday Night Draft. First one of the term. Eight to a pod, three boosters each, and everything you pick goes home with you.\"" },
    { say: "dex", text: "\"A hundred and fifty at the counter.\" He holds up a hand before you can make the face. \"I know. Here's the math: you walk out with forty-eight cards, every one of them yours.\"" },
    { say: "dex", text: "\"And the pod winner walks out with a stack of my boosters on top. Best value in this shop. Only thing in this shop I'll say that about.\"" },
    { say: "dex", text: "\"So, free advice, which is more than I usually charge: don't blow your coins on singles the week before. Every term some kid comes in on Friday with twelve SC and a dream, and I have to send him to the rail to watch.\"" },
    { show: "mika" },
    { say: "mika", text: "\"He means it.\" From the stool by the register, without opening her eyes all the way. \"He sent his own nephew to the rail. The kid cried. Dex sold him a sleeve.\"" },
    { say: "dex", text: "\"Card sleeves are a comfort.\"" },
    { choice: [
      { text: "\"I'll be there. With the coins.\"", steps: [ME("\"I'll be there. With the coins.\""), { say: "dex", text: "\"Good. Six-thirty. Don't be the one who shows up at seven and asks if we started.\"" }] },
      { text: "\"A hundred and fifty is a lot.\"", steps: [ME("\"A hundred and fifty is a lot.\""), { say: "dex", text: "\"It is. That's why I'm telling you now and not on Friday.\" A shrug. \"Watching from the rail is free. Nobody's ever learned less from watching.\"" }] },
      { text: "\"What's a pod?\"", steps: [ME("\"What's a pod?\""), { say: "mika", text: "\"Eight people at a table. You open a pack, take one card, pass the rest. Then the next pack comes from the other side. It's like dinner with your family, but the plates are worth money.\"" }] }
    ] },
    { think: "A hundred and fifty SC. I should start putting coins aside for that." },
    { time: 5 }
  ]
});

// ───────────────────────── Tag 25, abends in Bungalow 7 ─────────────────────────
scene("fd_eve_nathan", {
  background: "commons_room",
  steps: [
    { flag: "fd_eve" },
    { show: "nathan" },
    { text: "Nathan is sitting cross-legged on his bed with every card he owns spread out around him in a fan, like a man about to be crowned king of a very small country." },
    { say: "nathan", text: "\"TOMORROW. Draft. Dex's back tables. You're coming. I'm not asking, it's a fact, I've told my brothers you're coming and they didn't believe me, so now you have to.\"" },
    { say: "nathan", text: "\"You've got the hundred and fifty, right?\" A pause, slightly too late to be casual. \"Right?\"" },
    WH(RICH, { choice: [
      { text: "\"I've got it.\"", steps: [ME("\"I've got it.\""), { say: "nathan", text: "\"YES. Okay. We walk down together. Six-thirty. I'll be the loud one, you be the one who knows what the cards do.\"" }] },
      { text: "\"Maybe. Depends what I buy tomorrow.\"", steps: [ME("\"Maybe. Depends what I buy tomorrow.\""), { say: "nathan", text: "\"Don't buy ANYTHING tomorrow. Buy nothing. Be a monk. A monk with a hundred and fifty coins.\"" }] }
    ] }),
    WH((s) => !RICH(s), { choice: [
      { text: "\"I'm short.\"", steps: [ME("\"I'm short.\""), { say: "nathan", text: "\"Oh.\" Real disappointment, then immediately not. \"Then come watch from the rail, it's free. Somebody has to tell me which of my picks were bad. Not that they'll be bad.\"" }] },
      { text: "\"I'll find it somehow.\"", steps: [ME("\"I'll find it somehow.\""), { flag: "fd_eve_find" }, { say: "nathan", text: "\"That's the spirit. Sell a kidney. You've got two, I checked. ...That was a joke. Don't sell a kidney. Sell Tomi something.\"" }] }
    ] }),
    { say: "nathan", text: "\"Six-thirty,\" he says again, and goes back to his fan of cards, and starts telling them about tomorrow, quietly, the way other people talk to dogs." },
    { time: 10 }
  ]
});

// ───────────────────────── Tag 26: Anmeldung und Sitzordnung (18:30) ─────────────────────────
scene("fd_sign", {
  background: "card_shop",
  steps: [
    { flag: "fd_sign_seen" },
    { text: "The back tables of the Sleeve & Binder have been pushed into two long rows under the fluorescent tubes. Somebody has set out paper cups of pencils and a stack of score pads; somebody else has already spilled a soda on one." },
    { show: "dex" },
    { text: "Dex stands at the head of the room with a velvet dice bag full of folded names, shaking it like a raffle." },
    { say: "dex", text: "\"Pay at the counter, names in the bag. Eight to a pod. I draw, you sit where I say, nobody swaps seats to sit next to their girlfriend. That means you, table four.\"" },
    { show: "mika" },
    { text: "Mika is perched on a high stool at the end of the room with a mug that says WORLD'S OKAYEST JUDGE and a whistle on a cord. She raises the mug to you, a quarter of an inch." },
    { say: "mika", text: "\"I'm the judge. If you have a question, raise your hand. If it's a dumb question, raise it higher. I'm sleepy and I'll need the help.\"" },
    { show: "nathan" },
    { say: "nathan", text: "\"THERE you are.\" Both arms over his head, from the far end of a table. \"I saved you a seat. Dex says I can't save seats. I saved it emotionally.\"" },
    WH((s) => !!s.flags.fd_eve_find && RICH(s), { say: "nathan", text: "\"You FOUND it? You found it! I didn't ask how. I'm not asking how. Was it Tomi?\"" }),
    WH((s) => !!s.flags.fd_eve_find && !RICH(s), { say: "nathan", text: "\"You didn't find it.\" Not a question. Then, fast: \"The rail's better anyway. You get to see everybody's mistakes. Mostly mine.\"" }),
    { text: "Around him, the rest of what Dex's bag will turn into your pod: [[inya|a girl with a bunny keychain]], already sitting, chin on her fist; [[tomi|a boy]] flipping through a binder of prices; [[kenji|a boy with headphones round his neck]], who has not looked up." },
    // im Battle Team (bt_induction, 55e-captains-choice.js) ist Kenji seit ein paar Tagen Rowans Teamkollege
    WH((s) => !!s.flags.team_pick, { say: "kenji", text: "\"Vance.\" He still doesn't look up, but one finger lifts off the deck box. \"I've logged tonight as practice. Three rounds, forty-eight cards. You should log it too. Dom checks.\"" }),
    // Inya-Route: der letzte gewöhnliche Abend, und sie sitzt im selben Pod
    WH(ROUTE("inya"), { text: "Inya hasn't said anything either. One foot has hooked the chair next to hers and pulled it out by a hand's width." }),
    WH(ROUTE("inya"), { say: "inya", text: "\"He said table four.\" To the box of pencils. \"This is table two. I checked.\"" }),
    { text: "And three people from town who look like they have been coming every Friday since before you were born: [[hob|an old fisherman with a glass eye]] and [[ola|a busker in patched overalls]]," },
    { text: "and [[laszlo|a man in a waistcoat with a ring on every finger]], shuffling a deck very fast." },
    WH(RICH, { think: "A hundred and fifty at the counter. Forty-eight cards I keep. Here goes." }),
    WH((s) => !RICH(s), { think: "A hundred and fifty. I don't have it. The rail it is, then." }),
    { time: 5 }
  ]
});

// ───────────────────────── Vom Geländer aus zusehen ─────────────────────────
scene("fd_rail", {
  background: "card_shop",
  steps: [
    { flag: "fd_railed" },
    { text: "The rail is a waist-high strip of wood along the back wall with a row of mismatched stools behind it. From there you can see every table and hear most of them." },
    { show: "nathan" },
    { text: "Nathan drafts badly and LOUDLY. He announces every card he takes, asks the whole table what he should have taken, and takes the shiny one anyway. He is having the time of his life." },
    { say: "nathan", text: "\"I GOT A FOIL. Is it good? It's purple. Purple's good, right? Kenji. Kenji, is purple good.\"" },
    { text: "Kenji drafts in total silence. Tomi prices every pack out loud as it goes by, like an auctioneer at a very small auction." },
    { time: 45 },
    { text: "Round one: Nathan against [[inya|the girl with the bunny keychain]]. It takes eleven minutes. Inya shakes his hand at the end and says something that makes him laugh and clutch his chest." },
    { show: "mika" },
    { text: "Twice in the next hour somebody raises a hand, and twice Mika rules on it from her stool without getting up: once in under three seconds, once after a long, sleepy sip of her mug, which turns out to be the same thing as thinking." },
    { say: "mika", text: "\"No. The Potion goes first. ...Yes, I'm sure. I'm always sure. Play on.\"" },
    { text: "Round two: Nathan against [[hob|the old fisherman]]. The fisherman plays like the tide: slowly, and then all at once. Nathan loses, and asks him for a photo." },
    { text: "Round three, Nathan wins. Nobody, including Nathan, is entirely sure how. He stands on his chair." },
    { say: "nathan", text: "\"THAT'S A TITLE. Somebody write it down! One and two is a TITLE where I come from!\"" },
    { say: "dex", text: "\"Get off the chair.\"" },
    { text: "The pod winner takes home a stack of Dex's boosters. Everyone else takes home what they picked, and Nathan takes home a story he will tell until Christmas." },
    TO(1275),
    { think: "Next Friday I'm at the table, not the rail." }
  ]
});
scene("fd_rail_any", {
  background: "card_shop",
  steps: [
    { text: "You lean on the rail at the back of the Sleeve & Binder and watch the pods draft: the hiss of foil wrappers, Tomi pricing every pack out loud, Mika ruling on something from her stool without getting up." },
    { text: "Three rounds later, Dex hands the pod winners their boosters, and the room empties into the night with everyone talking at once about the card they should have taken." },
    { think: "Watching is free. Playing is better." }
  ]
});

// ───────────────────────── Der Heimweg (21:20, Hafenstraße) ─────────────────────────
scene("fd_walk", {
  background: "harbor",
  steps: [
    { flag: "fd_walked" },
    TO(1280),
    { show: "nathan" },
    { text: "The shuttle up the hill stopped at nine, and Nathan won't hear of the night cart. \"You can't sit down after a night like this!\" So you walk: the harbor road, the lamps doubled in the black water, the smell of diesel and fried dough, a dog asleep across the doorway of the bait shop." },
    { text: "Nathan talks the whole way. His picks, in order, with commentary. Which ones were mistakes (none of them, he has decided). His brothers, all three, and what each of them would have drafted, and why each of them would have been wrong." },
    WH(ROUTE("inya"), { show: "inya" }),
    WH(ROUTE("inya"), { text: "Inya walks on your other side with her picks in a paper bag. Halfway along the harbor her hand comes out of the hoodie pocket and turns up in yours. She is looking at the boats." }),
    WH(ROUTE("inya"), { say: "inya", text: "\"Pick nine wasn't a mistake,\" she tells Nathan, past you. \"Pick nine was a cry for help.\" And then, not to Nathan: \"I had a good Friday. Don't write it down.\"" }),
    WH((s) => !!s.flags.fd_railed, { say: "nathan", text: "\"And you watched the whole thing! From the RAIL! Like a scout! Did you see the fisherman? Did you see what he did to me? He did it so NICELY.\"" }),
    WH((s) => !s.flags.fd_railed, { say: "nathan", text: "\"And the fisherman! Did you play the fisherman? He beat me so NICELY. He said 'good game, son' and I almost cried. He has a glass eye. I think the glass eye is the good one.\"" }),
    WH(VSN(true), { say: "nathan", text: "\"And YOU beat me. Then you shook my hand like a dad at a bank. I'm going to remember that handshake forever.\"" }),
    WH(VSN(false), { say: "nathan", text: "\"And I beat YOU. I want that on record. I want it on a plaque. A small plaque. Tasteful.\"" }),
    WH(MINE((h) => h.top && !h.dropped), { say: "nathan", text: "\"And you WON the POD. I was IN the pod you won. That's basically half mine.\"" }),
    WH(MINE((h) => !!h.dropped), { say: "nathan", text: "\"You left early. That's fine. That's a strategy. I'll tell my brothers it was a strategy.\"" }),
    WH(MINE((h) => !h.dropped && WINS(h) === 0), { say: "nathan", text: "\"And zero and three is a record too. Ask the fisherman. He says everybody has one, and it's character.\"" }),
    WH((s) => NREC(s) === 0, { say: "nathan", text: "\"I didn't win one. I know. But I PLAYED three. At a real table, in front of people.\" A big breath of sea air. \"In front of PEOPLE, Rowan.\"" }),
    WH((s) => NREC(s) >= 2, { say: "nathan", text: "\"I won TWO. Two! I know I said it was a title. It's not a title. It's two wins, at a real table, in front of people.\" A big satisfied breath of sea air. \"In front of PEOPLE, Rowan.\"" }),
    WH((s) => NREC(s) === 1 || NREC(s) < 0, { say: "nathan", text: "\"I won one. I know I said it was a title. It's not a title. It's a win, though. A real one, at a real table, in front of people.\" A big satisfied breath of sea air. \"In front of PEOPLE, Rowan.\"" }),
    WH((s) => !!s.flags.team_pick, { say: "nathan", text: "\"And you're on the BATTLE TEAM. My roommate. I tell people. I tell people who didn't ask. I told the guard on the ferry dock, and he hadn't asked either.\"" }),
    { time: 15 },
    { bg: "main_street" },
    WH(ROUTE("inya"), { text: "At the corner of the avenue she lets go. Livvie is outside the last fry stand with two paper cones and an expression. \"She's splitting the bill to the chip,\" says Inya. \"Go. I'm faster than both of you.\"" }),
    WH(ROUTE("inya"), { exit: "inya" }),
    { text: "Up the avenue, past the closed shutters and the one café still open, the hill getting steeper. Nathan gets quieter as it gets steeper, which you have never seen happen before." },
    { text: "Then, halfway up, unprompted, at about half his usual volume:" },
    { say: "nathan", text: "\"This is the best month I've ever had. You know that? Ever. Out of all of them.\" He kicks a pebble ahead of him and follows it. \"And you're all right. For a guy who never talks.\"" },
    { choice: [
      { text: "\"Mine too.\"", steps: [ME("\"Mine too.\""), { say: "nathan", text: "\"Yeah?\" He grins at the road. \"Yeah. Good.\" And that, for about ten whole steps, is all he says." }, AFF("nathan", 1, "Told him it was your best month too")] },
      { text: "\"I talk.\"", steps: [ME("\"I talk.\""), { say: "nathan", text: "\"You said 'I talk.' That's two words. That's a record. I'm telling my brothers.\"" }] },
      { text: "Say nothing. Bump his shoulder with yours.", steps: [{ text: "You bump his shoulder with yours. He bumps back, too hard, and nearly goes into a hedge, and laughs about it all the way to the top." }, AFF("nathan", 1, "Bumped his shoulder on the walk home")] }
    ] },
    { time: 15 },
    { bg: "main_gate" },
    { text: "You are through the main gate before ten. The guard nods at you both. Nathan tells the guard about the fisherman." },
    { goto: "commons_room", travel: 0 },
    TO(1315),
    { text: "In bungalow 7, Nathan gets into bed still talking. He is halfway through a sentence about pick nine when you turn the light off." },
    { time: 1 }
  ]
});

})(defineWorld, defineScene);</script>
