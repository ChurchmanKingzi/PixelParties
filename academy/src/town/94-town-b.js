<script>/* 94-town-b.js */
// STADTFIGUREN, Main Street (2): Dr. Aydın (Mulligan Chemist), Clementine (Post), Constable Pryor, Nell, die Ruiz-Zwillinge,
// Bürgermeister Pelletier, Ezekiel (Kirche), Juno (Sleeve & Binder), Ola (Straßenmusik). Rahmen: 94-town-0.js (STORY.town8).
// Aufgaben (Flags t8_*):
//   Dot und Nell: Gladys' Klingel. Nell hat sie „gefunden“ (gegen Süßes von De Wit's oder Zuneigung) → zurück an Dot → Dots Geheimnis.
//   Nell: Fährgeld-Dose (ab Zuneigung 5), Rowan kann etwas dazulegen.
//   Leo/Luz: Süßes von Bram gegen Gerüchte; danach (Zuneigung 3) das Geheimnis ihres Vaters.
//   Augustin und Kalloway-Schwestern (94-town-c.js) und Greta: Foto von Constances Turniersieg („Tournament Photograph“) → Tafel im Rathaus.
//   Ezekiel: drei Partien an der Kirchhofmauer an drei Tagen (statt Abrieben, Spielgestalter 6.12.2026) → der Name auf dem Stein „a sailor“.
//   Juno: schwarzer Kaffee von Inês („Coffee“) → Wette mit Dex (Geheimnis, ab Zuneigung 4); Tinkas Skizze → Freitagspreis (t8_juno_sleeves).
//   Ola: Wunschlieder (1 SC), Hustenbonbons von Dr. Aydın; Geheimnis (Zuneigung 4) → Gitarre beim Proprietor zurückkaufen → ihr geben.
(function (world, scene) {
const T = STORY.town8;
const { F, NF, ME, O, UP, DOWN, TOPIC, TALK, GIFT, CARDS, DUEL, SMALL, BUY, HAS, GET, TAKE, AFFD, DOW, SAT, SUN, SHOPS_OPEN, SHUT } = T;
const say = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const N = (text, o) => Object.assign({ text }, o || {});
const AFF_ = (id, n) => (s) => AFFD(s, id) >= n;
const SWEET = (s) => ((s.items || {})["Coconut Rolls"] || 0) + ((s.items || {})["Ginger Biscuits"] || 0) + ((s.items || {})["Pastry"] || 0) > 0;
const TAKE_SWEET = { run: (s) => { for (const k of ["Coconut Rolls", "Ginger Biscuits", "Pastry"]) if ((s.items[k] || 0) > 0) { s.items[k]--; if (!s.items[k]) delete s.items[k]; return; } } };
// ── Ortsfassungen (99-talk-route.js; Spielgestalter: an jedem neuen Ort ein eigener Dialog) ──
// T.placeTalk(id, lid, o): talk_<id>_day2@<lid> nach dem Gerüst von TALK (94-town-0.js). Kennenlernen, Themenmenü und Smalltalk sind
// DIESELBEN Schritt-Objekte wie in der Grundfassung (Themen, die 96-*.js später per WK.topic einhängen, erscheinen so auch hier).
// Neu je Ort: o.intro (erster Besuch hier, Figur schon bekannt), o.main (Hauptteil mit Auswahl; nach dem Kennenlernen direkt),
// Flag talk_<id>_day2@<lid>_seen, danach o.hello [{ w?, n?, t? }] (erste passende) statt der Begrüßung der Grundfassung.
// Wie die Grundfassung gilt die Ortsfassung in allen späteren Stufen (Stadtfiguren haben nur day2): Texte ohne Tagesbezug.
// Heimatort der Grundfassung: STORY.talkHome.<id>_day2 (vor dem Aufruf eintragen). Genutzt auch von 94-town-c.js und 96-outer.js.
T.placeTalk = (id, lid, o) => {
  const base = STORY.scenes["talk_" + id + "_day2"]; if (!base) { console.warn("[town] keine Grundfassung für", id); return; }
  const st = base.steps, iK = st.findIndex(x => x && x.label === "known"), iM = st.findIndex(x => x && x.label === "menu");
  if (iK < 2 || iM < iK || !st[iK - 1] || st[iK - 1].jump !== "menu") { console.warn("[town] Gerüst unbekannt bei", id); return; }
  const SEEN = "talk_" + id + "_day2@" + lid + "_seen";
  const hi = (s) => (o.hello || []).find(h => { try { return !h.w || !!h.w(s); } catch (e) { return false; } }) || null;
  const v = (x, s) => typeof x === "function" ? x(s) : x;
  scene("talk_" + id + "_day2@" + lid, { steps: [
    st[0],
    { when: F("met_" + id), jump: "known" },
    ...st.slice(2, iK - 1),
    { jump: "here" },
    { label: "known" },
    { when: F(SEEN), jump: "back" },
    ...(o.intro || []),
    { label: "here" },
    ...(o.main || []),
    { flag: SEEN },
    { time: 3 },
    { jump: "menu" },
    { label: "back" },
    { when: (s) => { const h = hi(s); return !!h && !!h.n; }, text: (s) => v(hi(s).n, s) },
    { when: (s) => { const h = hi(s); return !!h && !!h.t; }, say: id, text: (s) => v(hi(s).t, s) },
    ...st.slice(iM)
  ] });
};

// ═══════════ Dr. Yusuf Aydın, Mulligan Chemist ═══════════
{ const Y = say("yusuf");
TALK("yusuf", {
  meet: [
    N("Outside Mulligan Chemist, a slim man in a white coat over a knitted waistcoat is pinning a card to the door: BAROMETER 1016, RISING. FAIR. His gray beard is trimmed to the millimeter; he wears a bow tie and reading glasses pushed up on his forehead."),
    Y("\"Sunscreen is not a personality, but it is a start.\" He looks at your nose. \"You have neither.\"", { alias: "Pharmacist in a bow tie" }),
    Y("\"Aydın. Doctor of pharmacy, Izmir, a long time ago. I supply your infirmary up the hill, so if you are ill, I already know about it.\""),
    LEARN("yusuf_1", "yusuf_3"), MET("yusuf", "Dr. Yusuf Aydın")],
  hello: [
    { w: F("t8_yusuf_secret"), n: "Dr. Aydın nods to you, the nod of a man who has told you exactly one thing more than he tells anyone.", t: "\"Fair and rising. Like your standing with me. Do not let it go to your head.\"" },
    { n: "Dr. Aydın taps the barometer in the window before he looks at you.", t: "\"Fair. What can I do for you, precisely?\"" }],
  topics: [
    TOPIC("yusuf_shop", "Look at the counter.", [
      Y("\"Plasters. Aspirin. Sunscreen, which you need. Honey drops, which nobody needs and everybody buys.\""),
      { choice: [
        BUY("Honey cough drops. (2 Smug Coins)", 2, [GET("Honey Cough Drops"), Y("\"For the throat. Not for the soul. People get confused.\"")]),
        BUY("Sunscreen. (3 Smug Coins)", 3, [GET("Sunscreen"), Y("\"Good. Apply it before you need it. That is the whole of medicine.\"")]),
        O("\"Just browsing.\"", [Y("\"Browsing is not a symptom. Take your time.\"")])] }], { repeat: true, hint: "Shop", noEcho: true, time: 3, when: SHOPS_OPEN }),
    SHUT("yusuf_shut", "Look at the counter.", [
      N("The counter is bare except for a jar of honey drops with a paper lid and a note: ACADEMY STUDENTS — AFTER THE RALLY."),
      Y("\"Your Academy pays us to entertain you, not to sell you aspirin. Its words, not mine.\" He taps the barometer. \"When the rally is over, the counter is yours. If you are actually ill before then, the infirmary up the hill has my aspirin already. Go there.\"")]),
    TOPIC("yusuf_unwell", "\"I've been feeling a bit off. I looked it up and I think I've got...\"", [
      N("He raises one eyebrow. It goes up exactly as far as it needs to."),
      Y("\"You looked it up.\" A pause, prescription-length. \"Ask me how you feel and you will get a bill. Ask me a precise question and you will get a precise answer.\""),
      { choice: [
        O("\"Fine. I slept four hours and drank three coffees. Is that why my hands shake?\"", [Y("\"Yes.\" He seems almost pleased. \"Sleep. Water. One coffee. That is a precise answer to a precise question, and it was free.\""), LEARN("yusuf_like_2"), UP("yusuf", "Asked him a precise question")]),
        O("\"It said it might be something rare.\"", [Y("\"The internet says everything is rare. That is how it sells you things.\" He goes back to his barometer."), LEARN("yusuf_dislike_3"), DOWN("yusuf", "Self-diagnosed from the internet")])] }]),
    TOPIC("yusuf_camille", "\"Nurse Moreau says chamomile helps.\"", [
      Y("\"Chamomile does nothing. Tell Nurse Moreau I said so. She enjoys it.\""),
      Y("\"We have been friends for two years and at war about chamomile for all of it. I check her orders twice. She checks mine three times. It is the healthiest relationship on the island.\""),
      LEARN("yusuf_2")]),
    TOPIC("yusuf_oru", "\"Have you ever had your cards read by Madame Oru?\"", [
      Y("\"No.\" Flat. \"She tells people the cards say rest and drink water. I tell them the same thing, and I have a degree.\""),
      LEARN("yusuf_5", "yusuf_dislike_2"),
      { choice: [
        O("\"She was weirdly accurate about me, though.\"", [Y("\"So is a horoscope, if you are vague enough.\" The eyebrow. \"You are being vague.\""), DOWN("yusuf", "Defended Madame Oru")]),
        O("\"Fair enough. A degree beats a deck.\"", [Y("\"Usually. Not always at backgammon.\"")])] }]),
    TOPIC("yusuf_tavla", "\"Do you play cards, Doctor?\"", [
      Y("\"Cards, yes. Correctly, carefully, and slowly. Potions and cures around a quiet alchemist. It is like filling prescriptions.\""),
      Y("\"But I would rather play tavla. Backgammon. There is a board behind the counter. In backgammon, the dice lie to everyone equally. That is fair.\""),
      DECK("yusuf"), LEARN("yusuf_deck", "yusuf_4"),
      { choice: [
        O("\"Teach me a game of backgammon.\"", [
          N("He sets out the board on the counter with great care. The dice are bone, yellow with age."),
          Y("\"Six and one. Where do you move?\""),
          { choice: [
            O("Count the pips aloud and make the safe point.", [Y("\"Correct. Boring. Correct.\" He nearly smiles. \"You may come back.\""), LEARN("yusuf_like_1"), UP("yusuf", "Played backgammon properly")]),
            O("\"It basically doesn't matter, right? It's dice.\"", [Y("\"It basically does.\" He reads you the rule, aloud, in full. Then the next one. You lose by forty pips.")])] }], { time: 15 }),
        O("\"Maybe another day.\"", [Y("\"The board will be here. Boards are patient. Unlike patients.\"")])] }]),
    TOPIC("yusuf_secret", "\"Do you know what everyone up the hill takes?\"", [
      N("He takes off the reading glasses, folds them, and puts them in his top pocket. He has not done that before."),
      Y("\"Yes. Every prescription on that hill passes my counter. Who sleeps badly, who does not eat, who is more afraid than they say.\""),
      Y("\"And I say nothing. Not to the Chancellor, not to the nurse, not to you. Ever.\" A pause. \"Once, perhaps, if a life depended on it. I hope I never have to find out which once.\""),
      LEARN("yusuf_x_keeps_silent"), { flag: "t8_yusuf_secret" }, AFF("yusuf", 2, "Understood why he says nothing"),
      NOTE("yusuf", "Knows every prescription at the Academy and keeps absolute silence. Would break it only if a life depended on it.")], { when: AFF_("yusuf", 5), noEcho: true }),
  ],
  chat: [
    "\"Chamomile does nothing. Tell Nurse Moreau I said so. She enjoys it.\"",
    "\"Sunscreen is not a personality, but it is a start.\"",
    { t: "\"The barometer is rising. Do not take it personally. Or do. It is good news.\"", learn: LEARN("yusuf_like_3") },
    "\"Water. Sleep. One coffee. I have just saved you a consultation.\"",
    "\"A hypochondriac came in this morning with a list. I gave him a bill. He felt much better.\""],
  bye: "\"Thank you, Doctor.\""
});
GIFT("yusuf", { love: {
    die: [5, ["He turns the die over twice, then rolls it on the counter. A six.", "\"A good die. Weighted honestly, which is to say not at all. It goes with the tavla board. Thank you, precisely.\""], LEARN("yusuf_like_1")],
    compass: [3, ["\"A compass. A barometer for direction.\" He taps it, exactly as he taps the barometer. \"Accurate. I approve.\""]] },
  hate: { star: [0, ["\"A glow star.\" He reads the back of it. \"Phosphorescent. Harmless. Useless. Thank you.\""]] } });
CARDS("yusuf", {
  tiers: { low: ["\"Thank you. It will go in the binder, alphabetically.\""], mid: ["\"Hm. A useful card. Not a miracle cure, but useful.\""],
    high: ["\"That is a generous dose. Thank you. I will not overprescribe it.\""], top: ["\"I...\" He puts his glasses on, then takes them off. \"That is precisely the card I would not have bought myself. Thank you.\""] },
  key: { "Philosopher's Stone": "\"The Philosopher's Stone. Alchemists wanted gold. I would settle for patients who read the leaflet.\"", "Experimental Potion": "\"Experimental Potion. In my profession, we call that 'off-label'. I disapprove. I will play it.\"" },
  hero: { "Nicolas, the Hidden Alchemist": "\"Nicolas. A quiet alchemist who keeps to the back of the shop. I recognize the type.\"" },
});
DUEL("yusuf", { need: 3, yes: "\"Very well. Slowly. And if you say 'it basically does', I read the card aloud.\"", no: "\"Not now. I have three prescriptions and a barometer to attend to.\"",
  win: "\"Correct play. Mine was correct too, only slower. Well done.\"", lose: "\"Precise. Patient. That is all a cure is.\"" });
SMALL("yusuf", { card: ["\"A card. A rep left it with the samples. I prescribe it to you.\""], coins: ["\"You overpaid for the plasters. I keep honest books.\""], thing: ["\"Here. It is not medicine. It may still help.\""] });
}

// ═══════════ Clementine Arbuckle, Post Office (seit Runde 7 in den Old Lanes, old_lanes__6) ═══════════
{ const C = say("clementine");
TALK("clementine", {
  meet: [
    N("The post office in the Old Lanes is the size of a cupboard. Behind its counter, a tiny woman with a white bun skewered by three pencils is reading the address on a parcel aloud, and correcting it."),
    C("\"'Acadmey.' A-C-A-D-E-M-Y, dear. If it's on the outside of the envelope, it's public, and it's spelled wrong.\"", { alias: "Tiny postmistress" }),
    C("\"Clementine Arbuckle. Postmistress. One card a week, by ferry, signed for. Rules are rules.\""),
    LEARN("clementine_1"), MET("clementine", "Clementine Arbuckle")],
  hello: [
    { w: F("t8_clem_parcel"), n: "Clementine looks up from her ledger.", t: "\"Ah. My courier. Cati may have competition, dear. She doesn't. But she may.\"" },
    { n: "Clementine is stamping envelopes, one firm stamp each, like a judge.", t: "\"Yes, dear? Speak up. Or don't. I can always switch you off.\"" }],
  topics: [
    TOPIC("clem_cati", "\"Do you send everything up the hill yourself?\"", [
      C("\"Certainly not. Cati takes it. Cati is the only reliable person on this island under sixty.\""),
      C("\"Counts the parcels twice. Signs in full. Never once licked a stamp she shouldn't have.\""),
      LEARN("clementine_2", "clementine_3", "clementine_like_3")]),
    TOPIC("clem_order", "\"Can I order a card through you?\"", [
      C("\"One card a week, dear, by ferry, signed for. Write it on the slip. Legibly.\" She pushes a slip and a pencil across."),
      { choice: [
        O("Print every letter carefully, like a ransom note made of love.", [C("\"Oh. Oh, that is lovely. Look at your e's.\" She holds the slip up to the window. \"Order. Finally, order.\""), LEARN("clementine_like_2", "clementine_dislike_2"), UP("clementine", "Wrote legibly")]),
        O("Scrawl it fast and slide it back.", [N("She looks at the slip. She looks at you. She reaches up and switches off her hearing aid."), C("\"I'm sorry, dear, I can't hear handwriting like that.\""), LEARN("clementine_4", "clementine_dislike_2"), DOWN("clementine", "Scrawled the order slip")])] }]),
    TOPIC("clem_tape", "Ask about the box of rejected parcels by the door.", [
      C("\"Plastic tape.\" She nudges the box an inch farther away with one foot. \"And no return address. A parcel without a return address is a parcel that has something to hide, dear.\""),
      LEARN("clementine_dislike_1", "clementine_dislike_3"),
      C("\"Paper tape. String. Sealing wax, if you're civilized. Hesper sells it. Hesper is a dear.\"")]),
    TOPIC("clem_boosters", "\"Have you ever opened one of the boosters that come through?\"", [
      C("\"Never. Not one, in twenty-five years.\" She lifts a sealed booster from the ferry crate and weighs it on one palm. \"Eighteen grams. That one has a foil. Don't ask me how I know.\""),
      C("\"Tampering with the mail starts with curiosity, dear. I am the least curious woman on this island.\" She is lying, and very slightly pleased about it."),
      LEARN("clementine_x_never_opened")]),
    TOPIC("clem_hob", "\"Can I help? You look busy.\"", [
      C("\"Busy? I'm drowning, dear.\" She taps a lumpy brown-paper parcel. \"For Penhallow. The tackle shop. Brown paper, string, no return address, and it rattles. I won't hold it a day longer.\""),
      { choice: [
        O("\"I'll take it down to the harbor.\"", [GET("Parcel for Hob"), C("\"Signed for.\" She makes you sign. In full. \"Legibly.\""), { flag: "t8_clem_parcel" }, NOTE("clementine", "Gave you a rattling parcel with no return address for Hob at the tackle shop.")]),
        O("\"Sorry, not today.\"", [C("\"Then it waits. Parcels are patient. I am not.\"")])] }], { when: AFF_("clementine", 1) }),
    TOPIC("clem_secret", "\"You must see an awful lot of postcards.\"", [
      N("She looks over her glasses at you for a long moment. Then she reaches under the counter and brings out a stamp album."),
      C("\"If it's on the outside, dear, it's public. And a postcard is all outside.\" She turns a page. \"I read them. Every one. I know who misses whom and who owes what.\""),
      C("\"I'll trade you one for a stamp, some day. Today, a free one: every year the inn gets a letter for Room 7. Cash, no return address. The same handwriting since my first winter behind this counter. Nobody has ever stayed in Room 7.\""),
      LEARN("clementine_x_reads_postcards", "rosalind_4"), { flag: "t8_clem_secret" }, AFF("clementine", 2, "Trusted with what she reads"),
      NOTE("clementine", "Reads every postcard and trades rumors for stamps. Says the inn gets a letter with cash for Room 7 every year.")], { when: AFF_("clementine", 5), noEcho: true }),
  ],
  chat: [
    "\"If it's on the outside of the envelope, dear, it's public.\"",
    "\"One card a week, by ferry, signed for. Rules are rules.\"",
    { t: "\"A stamp is a tiny painting that goes on a journey. Nobody appreciates them. I do.\"", learn: LEARN("clementine_like_1") },
    "\"Cati is the only reliable person on this island under sixty.\"",
    "\"Speak up, dear. Or don't. I have options.\""],
  bye: "\"Thank you, Mrs. Arbuckle.\""
});
GIFT("clementine", { love: {
    pencil: [3, ["\"A pencil. Sharpened properly, with a knife, not one of those machines.\" It goes into the bun with the other three.", "\"Four. Now I'm armed.\""]],
    ribbon: [4, ["\"Blue ribbon. For tying the registered post. Oh, that is proper. That is so proper.\""], LEARN("clementine_like_2")] },
  hate: { bottlecap: [0, ["\"A bottle cap.\" She holds it at arm's length. \"Where would I file this, dear?\"", "She finds a place for it: the bin, labeled MISC."]] } });
DUEL("clementine", { never: true, no: "\"Me? Play? I handle every booster on this island, dear, and I've never opened one. I'm not about to start sitting down with them.\"", yes: "\"No.\"", win: "\"Well.\"", lose: "\"Well.\"" });
SMALL("clementine", { card: ["\"This came back undeliverable. Wrong address, no return. Legally, dear, it's lost property. Illegally, it's yours.\""], coins: ["\"You paid postage twice. I keep exact books.\""], thing: ["\"Something from the dead-letter drawer. Don't tell Cati.\""] });
}

// ═══════════ Constable Dorothea „Dot“ Pryor ═══════════
{ const D = say("dot");
TALK("dot", {
  meet: [
    N("A stocky woman with short red hair and a uniform with rolled sleeves is parking a bicycle with a wicker basket. A notebook hangs from her belt on a string."),
    D("\"Lost, stolen, or borrowed by someone who forgot to ask. Three different forms. Which is it?\"", { alias: "Police officer with a bicycle" }),
    D("\"Constable Pryor. Dot. Only police on the island, so whatever it is, it's me.\""),
    LEARN("dot_1"), MET("dot", "Dorothea \"Dot\" Pryor")],
  hello: [
    { w: F("t8_dot_bell_back"), n: "Dot rings Gladys's bell at you as you come up. Twice.", t: "\"Form 9-C, item returned, closed. Best form there is.\"" },
    { w: (s) => s.location === "harbor", n: "Dot is walking Gladys along the quay, writing in her notebook without looking.", t: "\"Afternoon. Nothing to report. That's how I like it.\"" },
    { n: "Dot looks up from her notebook.", t: "\"Constable Pryor. Form number?\"" }],
  topics: [
    TOPIC("dot_lostfound", "\"I'd like to look at the Lost & Found.\"", [
      D("\"Board's by the station door. Bicycle pumps, umbrellas, one wooden leg, not a person's.\" She flips a page. \"Things go missing on this island. Things turn up again. Mostly.\""),
      LEARN("dot_2"),
      { choice: [
        O("\"If I find anything, I'll bring it straight to you.\"", [D("\"Good. Honest finders. Rarest thing on the island after a dry August.\""), LEARN("dot_like_2"), UP("dot", "Promised to hand in finds")]),
        O("\"Finders keepers, though, right?\"", [D("\"Form 14-A. Unlawful retention.\" She doesn't write it. She looks like she could.")])] }]),
    TOPIC("dot_fence", "\"Is it true you catch students on the fence at night?\"", [
      D("\"Climb that fence again and I'll write you up in triplicate.\" A pause. \"Not you. The ones before you. Probably you, later.\""),
      LEARN("dot_4", "dot_dislike_1"),
      { choice: [
        O("\"I'd never climb the fence.\"", [D("\"That's what they all say, right before they do.\" But she nods.")]),
        O("\"It's practically a tradition, though.\"", [D("\"So's paperwork.\" Her pen hovers. \"Name?\""), DOWN("dot", "Called fence-climbing a tradition")])] }]),
    TOPIC("dot_gladys", "\"Nice bicycle.\"", [
      D("\"Gladys.\" She pats the saddle. \"Gladys and I have seen everything on this island twice.\""),
      LEARN("dot_3", "dot_like_3"),
      D("\"She had a bell. Brass, from my father's bike. Went missing a week ago, off the handlebars, outside the station. Outside the POLICE station.\""),
      D("\"I know where these things go. I don't chase them. Things turn up. That bell had better.\""),
      LEARN("dot_x_gladys_bell"), NOTE("dot", "Gladys's brass bell, from her father's bike, went missing outside the station.")]),
    TOPIC("dot_deck", "\"Do you play, Constable?\"", [
      D("\"With the fishermen, on the quay, on my break. Guards and nets. One arrest at a time.\""),
      D("\"Honest deck. Predictable. You can't bluff me, so don't try. Lie to me at the table and I stop playing and start asking questions.\""),
      DECK("dot"), LEARN("dot_5", "dot_deck")]),
    TOPIC("dot_enzo", "\"What do you think of the card stall at the night market?\"", [
      D("\"Enzo Bassi.\" Her pen clicks. \"Seventy-five percent. Where from? 'History.'\""),
      D("\"I can't prove anything. When I can, Gladys and I will come down that market at a very slow pace.\""),
      LEARN("dot_dislike_3", "enzo_dislike_1")], { when: AFF_("dot", 2) }),
    TOPIC("dot_bell", "Hand her Gladys's brass bell.", [
      TAKE("Brass Bicycle Bell"),
      N("Dot turns it over. Her thumb goes to a dent in the rim without looking for it."),
      D("\"Where did you find it?\""),
      { choice: [
        O("\"On the quay. Near the net loft.\"", [
          D("\"Near the net loft.\" She writes it down. Then she crosses it out. \"Form 9-C, item returned. That's all I'm writing.\""),
          D("\"Listen. I know who's been 'finding' things on this island. I've known for a year. Everything always turns up again, so I let her be. She's got enough to deal with.\""),
          D("\"Except one thing. There's one thing missing that doesn't fit how she works. That one, I'm still looking for.\""),
          LEARN("dot_x_knows_nell"), AFF("dot", 3, "Returned Gladys's bell without naming names"), { flag: "t8_dot_bell_back" },
          NOTE("dot", "Knows Nell is behind the 'finds' and lets her be while things turn up. One missing thing does not fit the pattern.")]),
        O("\"Nell had it. She took it.\"", [
          D("\"I know.\" Flatly. \"I know she did. I didn't ask you to tell me.\""),
          D("\"Form 9-C, item returned. And next time, let the kid have the dignity of a quay.\""),
          AFF("dot", 1, "Returned the bell"), AFF("nell", -3, "Snitched on her to Dot"), { flag: "t8_dot_bell_back" }, { flag: "t8_nell_snitched" }, LEARN("dot_x_knows_nell")])] }], { when: HAS("Brass Bicycle Bell"), noEcho: true }),
  ],
  chat: [
    "\"Lost, stolen, or borrowed by someone who forgot to ask. Three forms.\"",
    "\"Two parking tickets this year. One cart, one pony. The pony contested it.\"",
    "\"Missing form? Then it didn't happen. Then it did, and I need a form for that.\"",
    { t: "\"Order. Not glamorous. Works.\"", learn: LEARN("dot_like_1") },
    "\"Mind the cobbles, they're loose by the chemist's.\""],
  bye: "\"Thanks, Constable.\""
});
GIFT("dot", { love: {
    key: [4, ["\"A key. Unclaimed.\" She tags it at once, Form 3-B. \"Lost & Found. If nobody claims it in thirty days, you get it back. That's the law, and it's the nicest law I've got.\""], LEARN("dot_like_2")],
    pencil: [3, ["\"A pencil. Mine's down to a stub.\" She ties it to her notebook string right away. \"Practical. Good.\""]] },
  hate: { token: [-1, ["\"An arcade token.\" She looks at it as if it might have prints on it. \"From the cove, or from Bassi's stall?\" She doesn't wait for the answer."], LEARN("dot_dislike_3")] } });
CARDS("dot", {
  tiers: { low: ["\"Thank you. Logged. Form 2-A, gifts received.\""], mid: ["\"That's a good card. Honest card. I'll play it on the quay.\""],
    high: ["\"I'll need to log this as a gift and not a bribe.\" She does. \"Thank you.\""], top: ["\"I can't accept... I can. Form 2-A.\" She writes it slowly, very neatly. \"Thank you.\""] },
  key: { "Capture": "\"Capture. One arrest at a time. That's police work.\"", "Enhanced Guard Dog": "\"A guard dog! Gladys would be jealous. Gladys is a bicycle. Still.\"" },
  hero: { "Boris, the Guardian of Blackport": "\"Boris. Big lad, guards a town. Never takes a day off. Recognize him.\"" },
});
DUEL("dot", { need: 2, yes: "\"On my break. Guards and nets. And don't bluff me.\"", no: "\"On duty. Gladys needs walking.\"",
  win: "\"Fair and square.\" She writes something in her notebook. \"Witnessed.\"", lose: "\"One arrest at a time. Works every time.\"" });
SMALL("dot", { card: ["\"Unclaimed, thirty days. Lost & Found rules. It's yours now.\""], coins: ["\"Reward money. Somebody's wallet, returned with a thank-you. You helped. Indirectly.\""], thing: ["\"Unclaimed. Thirty days. Lost & Found says it's yours.\""] });
// Ortsfassung (T.placeTalk): die Grundfassung spielt an der Wache auf der Main Street; nachmittags auf der Runde am Hafen ein eigenes Gespräch
STORY.talkHome.dot_day2 = ["main_street"];
T.placeTalk("dot", "harbor", {
  intro: [N("Dot is walking Gladys along the quay, one hand on the handlebars and the other writing in her notebook without looking. Every few yards she stops to look at a mooring line the way other people look at a suspect.")],
  main: [
    D("\"Afternoon round. Quay, net loft, slipway, back. Gladys does the cobbles; I do the paperwork.\""),
    D("\"Fishermen leave things on the quay and swear blind they were stolen. Then the tide brings them back and nobody fills in a form.\" She writes something down. \"Form 4-D. Returned by the sea.\""),
    { choice: [
      O("\"What do you write in that notebook all the time?\"", [D("\"Everything. Times, tides, who's on the quay. Nothing happens on this island that isn't in here.\" She taps it. \"Mostly nothing happens. That's in here too.\"")]),
      O("\"Gladys looks like she's earned a rest. Ever thought about a new bike?\"", [
        D("\"A NEW...\" She puts a hand on the saddle as if to cover Gladys's ears. \"Gladys has done this quay every day since before you were born. She'll be doing it after you've gone.\""),
        N("She walks on. Gladys squeaks, reproachfully."), LEARN("dot_like_3"), DOWN("dot", "Suggested replacing Gladys")]),
      O("Point out the mooring line that has slipped off its bollard further down.", [
        N("She follows your finger, walks down, and drops the loop back over the bollard with one practiced flick."),
        D("\"Well spotted. Nobody notices a rope until the boat's gone.\" She writes it down, with you in it. \"Witness. Very good.\""),
        LEARN("dot_like_1"), AFF("dot", 2, "Spotted a slipped mooring line on the quay")])] }],
  hello: [
    { w: F("t8_dot_bell_back"), n: "Dot rings Gladys's bell at you from halfway down the quay. Twice.", t: "\"Best sound on the harbor, that. Don't tell the gulls.\"" },
    { n: "Dot and Gladys are working their way along the quay, one bollard at a time.", t: "\"Still nothing to report. Gladys is disappointed. I'm not.\"" }]
});
}

// ═══════════ Nell Fairweather, „The Magpie“ ═══════════
{ const Nl = say("nell");
TALK("nell", {
  meet: [
    N("Something tugs your sleeve. A thin, barefoot girl in a fisherman's jacket three sizes too big grins up at you with a gap where a front tooth should be."),
    Nl("\"Wanna see a trick? Check your pockets.\"", { alias: "Barefoot girl in a big jacket" }),
    N("You check. Your pocket now contains a seashell that wasn't there. Something else that was there isn't."),
    Nl("\"Ha! Nell. Here's your thing back. I don't keep stuff off people I like. Mostly.\""),
    LEARN("nell_2", "nell_3"), MET("nell", "Nell Fairweather")],
  hello: [
    { w: F("t8_nell_snitched"), n: "Nell sees you and doesn't run, which is worse.", t: "\"Oh. It's you. The snitch.\" She keeps her hands in her pockets, all of them." },
    { w: (s) => s.location === "night_market", n: "Nell is weaving between the night market stalls, eating something sticky she probably did not pay for.", t: "\"Psst! Market night! Everything's shinier at night. Everything.\"" },
    { n: "Nell is sitting on a bollard, swinging her bare feet.", t: "\"Hiya. Lose anything? I found it.\"" }],
  topics: [
    TOPIC("nell_trick", "\"How do you DO that pocket thing?\"", [
      Nl("\"Found it. Things get lost. I find them. It's a service.\""),
      Nl("\"I don't steal. Stealing's when nobody wanted it lost. Most stuff wants to be lost a bit.\""),
      { choice: [
        O("\"So you're basically a thief.\"", [Nl("\"I'm NOT.\" Real hurt, under the cheek. \"Didn't steal it. It was lonely.\""), LEARN("nell_dislike_3"), DOWN("nell", "Called her a thief")]),
        O("\"That's honestly impressive.\"", [Nl("\"I KNOW.\" She produces a gull feather from your collar with a flourish. \"Professional.\""), UP("nell", "Admired her trick")])] }]),
    TOPIC("nell_gran", "\"Where do you live?\"", [
      Nl("\"Up over the net loft. With Gran. She does the nets with the old ladies, the Kallo-ways. She's slower now.\""),
      Nl("\"School's boring. School's for people who don't already know where everything is.\""),
      LEARN("nell_1", "nell_dislike_2")]),
    TOPIC("nell_sweets", "Offer her something sweet from the bakery.", [
      TAKE_SWEET,
      N("It disappears faster than her trick. Crumbs only."),
      Nl("\"Ohhh. De Wit's. You're all right.\" With her mouth full. \"Okay. One free thing. The man with the sunglasses at the night market? He gives coins for shiny cards and he doesn't ask where they're from. That's a rumor. It's true, though.\""),
      LEARN("nell_4", "nell_like_2", "nell_x_sells_to_enzo"), UP("nell", "Brought her something sweet")], { when: SWEET, noEcho: true }),
    TOPIC("nell_bell", "\"Constable Pryor's missing her bicycle bell. Brass. You wouldn't have...\"", [
      Nl("\"Gladys's bell?\" Too fast. \"Never seen it. What bell. Is it brass? I mean, what bell.\""),
      { choice: [
        O("\"I won't tell her where it came from. Promise.\"", [Nl("\"...Promise-promise?\" She digs into a pocket that goes on for a long time and comes up with a brass bell with a dent in it."), Nl("\"It was lonely. It kept ringing for nobody.\""), GET("Brass Bicycle Bell"), { flag: "t8_nell_bell" }, LEARN("nell_like_3"), NOTE("nell", "Gave you Gladys's bell to take back to Dot, on a promise not to say where it came from.")], { when: (s) => AFFD(s, "nell") >= 2 }),
        O("Hold out something sweet from De Wit's as a trade.", [TAKE_SWEET, Nl("\"...Deal. Don't tell. You never saw me.\" Out of the pocket comes a dented brass bell."), GET("Brass Bicycle Bell"), { flag: "t8_nell_bell" }], { when: SWEET }),
        O("\"Okay, never mind.\"", [Nl("\"Never mind is my favorite thing anybody says.\"")])] }], { when: (s) => !!s.flags.t8_dot_gladys && !s.flags.t8_nell_bell, noEcho: true }),
    TOPIC("nell_deck", "\"Do you play cards?\"", [
      Nl("\"Course. My deck's called Finders Keepers. Every card in it, somebody lost first.\" She fans them out. Several of them have someone else's initials on the sleeve."),
      Nl("\"I take your stuff and then I forget to hit you. Gran says that's my whole personality.\""),
      DECK("nell"), LEARN("nell_deck", "nell_like_1")]),
    TOPIC("nell_secret", "Ask about the tin she keeps checking in her jacket.", [
      N("A tobacco tin, dented, with an old ferry timetable folded on the lid. When she opens it, it's coins. Lots of small ones, very carefully stacked."),
      Nl("\"It's for the ferry. And a train after. Mainland's big.\" She shuts it. \"My mom's somewhere on it. I'm going to look. When there's enough.\""),
      Nl("\"Don't tell Gran. Don't tell Dot. Don't tell nobody. You're the first person I told who didn't laugh.\""),
      LEARN("nell_x_ferry_tin"),
      { choice: [
        BUY("Put five Smug Coins in the tin.", 5, [Nl("\"...Why'd you do that?\" She stares at the coins like they might be a trick. \"Okay. Okay. I'm counting it as found.\""), AFF("nell", 3, "Put coins in her ferry tin")]),
        O("\"I won't tell anyone.\"", [Nl("\"Better not. I know where all your stuff is.\""), AFF("nell", 1, "Kept her secret")])] },
      { flag: "t8_nell_secret" }, NOTE("nell", "Is saving for the ferry to the mainland to look for her mother. Nobody else knows.")], { when: (s) => AFFD(s, "nell") >= 5 && !s.flags.t8_nell_snitched, noEcho: true }),
  ],
  chat: [
    "\"Found it. Things get lost. I find them.\"",
    "\"Didn't steal it. It was lonely.\"",
    { t: "\"Shiny things are just things that want to be found.\"" },
    "\"Dot's following me. Dot's ALWAYS following me. Gladys squeaks, though, so.\"",
    "\"Wanna see a trick? No? Check your pockets anyway.\""],
  bye: "\"See you, Nell.\""
});
GIFT("nell", { love: {
    seaglass: [5, ["\"SEA GLASS. Green! Green's the rarest after blue!\" It's in her mouth to test it before you can stop her, then in a pocket.", "\"You found it? YOU found it? Ha. You're one of us now.\""], LEARN("nell_like_1")],
    bottlecap: [3, ["\"A star cap! Shiny AND it's got a star!\" She polishes it on her jacket."]] },
  hate: { pencil: [0, ["\"A pencil.\" Deeply suspicious. \"Is this a school thing? Is this Gran's idea?\" She puts it behind her ear, under protest."], LEARN("nell_dislike_2")] } });
CARDS("nell", {
  tiers: { low: ["\"For me? Like, given? Not found?\" She holds it carefully. \"Weird. Nice weird.\""], mid: ["\"Shiny! Okay. This one I'm not giving to anyone. Not even for coins.\""],
    high: ["\"You're GIVING it?\" She checks her own pockets, then yours. \"Okay. Thank you. Seriously. Thank you.\""], top: ["\"...I'm not crying. It's the wind. It's always the wind.\""] },
  key: { "Mimic": "\"Mimic! It's a treasure chest that bites. That's me. That's literally me.\"", "Mine! Mine! Mine!": "\"MINE! MINE! MINE! It's my motto. It's on my door. I don't have a door. It would be.\"" },
  hero: { "Key, the Cursed Thief": "\"Key! She can open anything. I can open anything. We're basically sisters.\"" },
});
DUEL("nell", { need: 1, yes: "\"Yeah! Watch your stuff.\" She means your cards. She also means your pockets.", no: "\"Can't. Dot's about. Laters.\"",
  win: "\"Aw. I took all your things and forgot to hit you. Gran's right.\"", lose: "\"FINDERS KEEPERS!\" She does a little dance on the bollard." });
SMALL("nell", { card: ["\"Found it. It was lonely. Now it's yours. Don't ask.\""], coins: ["\"Found these. Under a bench. Probably yours. Probably.\""], thing: ["\"Check your pockets.\" There's something new in one."] });
// Ortsfassung (T.placeTalk): die Grundfassung spielt am Hafen (Poller); abends auf der Main Street ein eigenes Gespräch
STORY.talkHome.nell_day2 = ["harbor"];
T.placeTalk("nell", "main_street", {
  intro: [N("On Main Street the shops are pulling their shutters down one by one. Nell sits on the step of a shut doorway with her knees up inside the big jacket, watching the lamps come on as if somebody had lit them for her.")],
  main: [
    Nl("\"Evening's the best bit. Everybody's tired and going home, and nobody's looking at their pockets.\" A gap-toothed grin. \"Not that I'm looking. I'm sitting. Sitting's legal. Dot said.\""),
    Nl("\"The café stacks its chairs at seven. Under the chairs is where the day goes. Coins, buttons, one time a whole earring.\""),
    { choice: [
      O("\"It's getting dark. Shall I walk you home?\"", [
        Nl("\"Home?\" She looks at you as if you'd offered to walk a gull to the sea. \"I know every street on this island. You don't even know where the net loft is.\""),
        N("She's off the step and round the corner before you can answer, and back again a moment later, to make the point."),
        DOWN("nell", "Offered to walk her home")]),
      O("\"What's the best thing you found today?\"", [
        N("She checks left, checks right, and opens one grubby hand: a brass button with an anchor on it, polished on her jacket until it shines."),
        Nl("\"Off a captain. Probably. Or off a coat that wanted to be a captain.\" Her hand closes. \"You can look. You can't have.\""),
        LEARN("nell_like_1"), AFF("nell", 2, "Asked about her best find")]),
      O("\"Are you here every evening?\"", [Nl("\"When there's no market. When there's a market I'm at the market. Everybody knows that.\" She swings her bare feet. \"You're new.\"")])] }],
  hello: [
    { w: F("t8_nell_snitched"), n: "Nell sees you coming down Main Street and doesn't run, which is worse.", t: "\"Oh. The snitch. Out for a walk.\"" },
    { n: "Nell is still on her step, counting something in her pocket by feel.", t: "\"Hiya. Lamps are on. Best bit.\"" }]
});
}

// ═══════════ Die Ruiz-Zwillinge: Leo und Luz ═══════════
{ const Le = say("leo"), Lz = say("luz");
const TWIN = (me, other) => ({
  meet: me === "leo" ? [
    N("Two freckled nine-year-olds in matching striped shirts come pelting up, binders under their arms. The boy has a bandage on his nose; the girl has braces and glitter stickers on everything."),
    Le("\"Are you from—\"", { alias: "Freckled boy with a binder" }), Lz("\"—up the hill?\""), Le("\"Can we—\""), Lz("\"—see your deck?\""),
    Le("\"I'm Leo. That's Luz. I'm older.\""), Lz("\"I'm older. By four minutes. He knows.\""),
    LEARN("leo_1", "luz_1"), MET("leo", "Leo Ruiz"), MET("luz", "Luz Ruiz")] : [
    N("Two freckled nine-year-olds in matching striped shirts come pelting up. The girl gets there first, braces flashing, glitter stickers on her binder."),
    Lz("\"Are you from up the hill? Can we see your deck?\"", { alias: "Freckled girl with glitter stickers" }), Le("\"I was gonna ask that—\""), Lz("\"—but I asked it. I'm Luz. That's Leo. I'm older.\""),
    Le("\"By four MINUTES.\""),
    LEARN("leo_1", "luz_1"), MET("luz", "Luz Ruiz"), MET("leo", "Leo Ruiz")],
  hello: [
    { w: (s) => s.minutes >= 1080, n: "The twins are dragging their feet toward home, binders trailing.", t: me === "leo" ? "\"We're not tired. We're NOT. Is it bedtime? It's not bedtime.\"" : "\"It's not bedtime. Leo's tired. I'm not.\"" },
    { n: "The twins are trading cards on the harbor wall, loudly.", t: me === "leo" ? "\"Hi! Have you got any rare ones today? Even a bad rare one?\"" : "\"Hi! Is that a foil? Is ANY of it foil?\"" }],
});
const TWIN_TOPICS = (me) => [
  TOPIC(me + "_deck", "\"Show me your deck, then.\"", me === "leo" ? [
    Le("\"My deck has the biggest monster in the whole game. Gigantisaur King Trex! I can't play it yet. But it's in there.\""), Lz("\"He's never played it. Not once.\""), Le("\"Yet!\""),
    DECK("leo"), LEARN("leo_deck", "leo_like_3"),
    { choice: [
      O("\"One day you'll summon it and it'll be amazing.\"", [Le("\"I KNOW.\""), Lz("\"He's going to be unbearable.\""), UP("leo", "Believed in the King Trex")]),
      O("\"You're probably a bit too little for that deck.\"", [Le("\"I'm NOT too little!\" His bandage wobbles with outrage."), LEARN("leo_dislike_2"), DOWN("leo", "Called him too little")])] }] : [
    Lz("\"Mine is the shiny deck. Shiny wins. That's science.\" Every card is gold or gem or glitter. Several have stickers on them."), Le("\"That's not science.\""), Lz("\"It's SHINY science.\""),
    DECK("luz"), LEARN("luz_deck", "luz_4", "luz_like_3"),
    { choice: [
      O("\"That Golden Ladybug is gorgeous.\"", [Lz("\"I KNOW. She's my best one. She does nothing. She's perfect.\""), UP("luz", "Admired her shiny cards")]),
      O("\"Some of these are pretty plain, though.\"", [Lz("\"PLAIN?\" She covers the cards with both arms. \"Leo, tell him.\""), Le("\"They're a bit plain.\""), Lz("\"LEO!\""), LEARN("luz_dislike_3"), DOWN("luz", "Called her cards plain")])] }]),
  TOPIC(me + "_sweets", "Hand over something sweet from De Wit's.", [
    TAKE_SWEET,
    N("It is split with a precision that would impress a pharmacist."),
    Le("\"Okay. Rumor. The barber's got a book—\""), Lz("\"—of everyone who ever beat him—\""), Le("\"—and it's only got nine people in—\""), Lz("\"—because nobody beats Sal. That's the rumor. You owe us nothing. You owe us more sweets.\""),
    LEARN("leo_2", "luz_2", "sal_3"), AFF("leo", 1, "Brought sweets"), AFF("luz", 1, "Brought sweets"), { flag: "t8_twins_sweets" }], { when: SWEET, noEcho: true, repeat: false }),
  TOPIC(me + "_errand", "\"I hear you two run errands.\"", [
    Le("\"We run ALL the errands.\""), Lz("\"For coins. Or sweets. Or rare cards, even a bad rare card.\""),
    Le("\"We did the rally last year and we found a marble before the students.\""), Lz("\"We found it first. I found it first.\""),
    LEARN("leo_3", "luz_3", "leo_like_1")]),
  TOPIC(me + "_nathan", "\"Have you met Nathan from the Commons?\"", [
    Le("\"NATHAN!\""), Lz("\"Nathan is the loudest person up the hill.\""), Le("\"We're louder.\""), Lz("\"We're louder together.\""),
    LEARN("leo_like_2", "luz_like_2"), UP(me, "Brought up Nathan")], { when: F("met_nathan") }),
  TOPIC(me + "_secret", "\"Does your dad play too?\"", [
    N("For once, neither of them talks. They look at each other, and then at the far end of the quay, where a man with a broom is sweeping, slowly, the way he does every morning."),
    Le("\"He went up the hill. To the Academy. When he was big.\""), Lz("\"He didn't finish.\""), Le("\"He doesn't talk about it.\""), Lz("\"He's got a card in his wallet he never plays. We looked.\""),
    Le("\"Don't tell him we said.\""), Lz("\"Don't.\""),
    LEARN("leo_x_father_dropout"), { flag: "t8_twins_secret" }, AFF("leo", 2, "Kept the twins' secret"), AFF("luz", 2, "Kept the twins' secret"),
    NOTE(me, "Their father, who sweeps the harbor every morning, once went to the Academy and dropped out. He keeps one card in his wallet and never plays it.")], { when: (s) => !!s.flags.t8_twins_sweets && AFFD(s, me) >= 3 && !s.flags.t8_twins_secret, noEcho: true }),
];
TALK("leo", Object.assign(TWIN("leo", "luz"), { topics: TWIN_TOPICS("leo"),
  chat: ["\"That's not fair! ... Again?\"", "\"My deck has the biggest monster in the whole game.\"", { t: "\"Bedtime's a scam. Mom made it up.\"", learn: LEARN("leo_dislike_1") }, "\"Luz says I lose too much. I lose the RIGHT amount.\"", "\"Are you from— I mean, you ARE from up the hill. I know.\""], bye: "\"See you, Leo. Bye, Luz.\"" }));
TALK("luz", Object.assign(TWIN("luz", "leo"), { topics: TWIN_TOPICS("luz"),
  chat: ["\"Shiny wins. That's science.\"", "\"Leo, it's my turn. It is. It IS.\"", { t: "\"Leo went first again. He ALWAYS goes first.\"", learn: LEARN("luz_dislike_2") }, "\"Is that a foil? Can I hold it? I'll give it back. Probably.\"", "\"Bedtime is for people with no plans.\""], bye: "\"Bye, Luz. See you, Leo.\"" }));
GIFT("leo", { love: { die: [4, ["\"A DIE! For rolling MONSTERS!\" He rolls it right there on the quay. Six. \"SIX! The King Trex approves!\""], LEARN("leo_like_3")], token: [3, ["\"An arcade token! One free go! Luz, don't look, it's mine.\""]] },
  hate: { flower: [0, ["\"A flower.\" He holds it at arm's length. \"Luz! You want a flower?\" Luz wants the flower."]] } });
GIFT("luz", { love: { star: [5, ["\"It GLOWS. In the DARK.\" She puts it on her binder, next to the glitter, and stares at it. \"This is the best day of my life.\""], LEARN("luz_like_3")], seaglass: [4, ["\"It's like a gem! It's a gem, Leo. It's a GEM.\""]] },
  hate: { pebble: [0, ["\"It's... a rock.\" A polite pause from a nine-year-old is a terrible thing. \"Leo likes rocks.\" Leo does not like rocks."]] } });
CARDS("leo", { tiers: { low: ["\"For MY deck? Luz, look! A card! For me!\""], mid: ["\"Is it rare? Even a bit rare? It's RARE. Luz, it's rare.\""], high: ["\"I'm going to put it in the front of my binder FOREVER.\""], top: ["\"Mom! MOM! Somebody gave me—\" He's already running."] },
  key: { "Gigantisaur King Trex": "\"ANOTHER KING TREX? Now I have TWO monsters I can't play!\"", "3-Headed Giant": "\"Three heads! That's two more than you need! That's the best amount!\"" },
  hero: { "Peter Röll, the Protagonist": "\"Peter Röll! He's the main character. Like me.\"" } });
CARDS("luz", { tiers: { low: ["\"Is it shiny? It's a bit shiny. I'll put a sticker on it.\""], mid: ["\"It's SPARKLY. Leo, it sparkles more than any of yours.\""], high: ["\"This is the shiniest card I've ever had and I'm never playing it, it might get scratched.\""], top: ["\"I'm going to cry. Happy crying. Shiny crying.\""] },
  key: { "Golden Ladybug": "\"Another Golden Ladybug! Now they can be friends!\"", "Shiny Slime": "\"Shiny Slime! It's slime AND it's shiny! It's both things!\"" },
  hero: { "Cute Angel Molinda": "\"Molinda! She has a halo! A halo is basically a gold ring for your head.\"" } });
DUEL("leo", { need: 0, yes: "\"YES! My plan is: I play all my monsters. Don't tell anyone.\"", no: "\"Can't, Mom says dinner.\"", win: "\"That's not fair! ...Again? AGAIN?\"", lose: "\"I WON? Luz! LUZ! I WON!\"" });
DUEL("luz", { need: 0, yes: "\"Yes! Shiny goes first. That's the rules. My rules.\"", no: "\"Can't, Leo's sulking. I have to watch him sulk.\"", win: "\"Okay. Fine. But I want a rematch. Against LEO.\"", lose: "\"SHINY WINS. That's science.\"" });
SMALL("leo", { card: ["\"I've got two of this one. It's not even a monster. You have it.\""], coins: ["\"Errand money. We did your share.\""], thing: ["\"Found it on the quay. Luz said give it to you.\""] });
SMALL("luz", { card: ["\"This one isn't shiny enough for my deck. It's shiny enough for yours.\""], coins: ["\"Errand money. Leo did half. I did more.\""], thing: ["\"For you! I put a sticker on it. You're welcome.\""] });
}

// ═══════════ Bürgermeister Augustin Pelletier (Runde 7: vormittags im Rathaus am Market Square, market__19) ═══════════
{ const A = say("augustin");
TALK("augustin", {
  meet: [
    N("A round man in a linen suit and a Panama hat bears down on you, dabbing his forehead with a handkerchief. A heavy gilt chain of office bounces on his chest."),
    A("\"A student! A photograph, young man! For the newsletter! Smile as if you had won!\"", { alias: "Man with a chain of office" }),
    A("\"Augustin Pelletier, mayor of Port Mulligan. Port Mulligan and the Academy: two hands, one deck!\""),
    LEARN("augustin_3"), MET("augustin", "Augustin Pelletier")],
  hello: [
    { w: F("t8_mayor_plaque"), n: "The mayor seizes your hand with both of his.", t: "\"The young historian! Port Mulligan remembers its champions, thanks to you. That will be on the plaque. Well. In my speech.\"" },
    { w: (s) => s.minutes < 720, n: "In the Town Hall on Market Square, the mayor is rehearsing a speech from the lectern to forty empty chairs.", t: "\"Ah! An audience! Better than the chairs. Marginally.\"" },
    { n: "The mayor is 'on duty', which appears to involve a café chair and a lemonade.", t: "\"Young man! Sit! The office of mayor never sleeps. It occasionally reclines.\"" }],
  topics: [
    TOPIC("aug_photo", "Pose for his photograph.", [
      N("He produces a camera from somewhere inside the linen and hands it to a passing fisherman, who sighs like a man who has done this before."),
      A("\"Chin up! Chain visible! And: two hands, one deck!\" Click."),
      LEARN("augustin_like_1", "augustin_like_3"), UP("augustin", "Posed for the newsletter"), A("\"Splendid! Page one. Or three. Page one is the breakwater.\"")], { noEcho: true }),
    TOPIC("aug_events", "\"What's on in town?\"", [
      A("\"Everything! The Harbor Market, the Swap Cup on the first town Saturday, the festivals. I open them all. I hand out every prize myself.\""),
      A("\"A prize is not a prize until the mayor has handed it to you in front of a camera. That is civic law. I wrote it.\""),
      LEARN("augustin_1", "augustin_2", "augustin_like_2")]),
    TOPIC("aug_breakwater", "\"Is the new breakwater really worth it?\"", [
      A("\"The breakwater is not a cost.\" He mops his brow, building up steam. \"It is an investment in tomorrow's tides!\""),
      { choice: [
        O("\"Old Tamsin says it'll ruin the harbor.\"", [A("\"Old Tamsin says a lot of things, young man, and a gull agrees with all of them.\" The handkerchief comes out. The speech is over."), LEARN("augustin_dislike_1", "tamsin_dislike_1"), DOWN("augustin", "Criticized the breakwater")]),
        O("\"Who's paying for it?\"", [A("\"Ah! Well. Partners. Friends of the town.\" He looks, very briefly, up the hill. \"We shall see who comes forward.\""), LEARN("augustin_x_looks_uphill")])] }]),
    TOPIC("aug_kalloway", "\"Do you know the Kalloway sisters on the quay?\"", [
      A("\"The Kalloways.\" A wince, quickly smiled over. \"Charming ladies. They have opinions about my hat. And my speeches. And my father's speeches.\""),
      LEARN("augustin_dislike_3", "ada_4")]),
    TOPIC("aug_photo_plaque", "Show him the old tournament photograph from Greta's archive.", [
      N("He takes it. Young Constance Kalloway, very straight-backed, a trophy in one hand, the old town hall behind her. On the back, in Greta's pencil: the year, and WINNER."),
      A("\"But this is... the old town tournament. The rummy. She WON it? Constance Kalloway?\" He turns it over again. \"It's not in the book. The book has a gap that year.\""),
      A("\"A first! The first woman! And nobody wrote it down!\" You can see him finding the speech in his head. \"A plaque. In the town hall. With a ceremony. With a PHOTOGRAPH.\""),
      { choice: [
        O("\"Maybe a quiet plaque. She hates a fuss.\"", [A("\"A quiet plaque.\" It visibly pains him. \"...A quiet plaque. With a very short speech. Very short. Three minutes.\""), AFF("augustin", 1, "Talked him into a quiet plaque"), { flag: "t8_mayor_quiet" }]),
        O("\"Make it big. She deserves the whole ceremony.\"", [A("\"Brass band! Bunting! I shall wear BOTH chains!\""), AFF("augustin", 2, "Let him plan a ceremony")])] },
      TAKE("Tournament Photograph"), { flag: "t8_mayor_plaque" }, LEARN("augustin_x_plaque"),
      NOTE("augustin", "Is putting up a plaque in the town hall for Constance Kalloway's unrecorded tournament win.")], { when: HAS("Tournament Photograph"), noEcho: true }),
    TOPIC("aug_secret", "\"Why does the tournament matter so much to the town?\"", [
      A("\"Because, young man, the eyes of the whole card world turn to this island once a year.\" He lowers his voice to a stage whisper. \"And when a great Academy looks at a small harbor, it notices the harbor needs a breakwater.\""),
      A("\"I may have suggested, in a letter, that the tournament's continued welcome depends on certain... civic investments.\" He dabs. \"Nobody need know that.\""),
      LEARN("augustin_x_tournament_lever"), AFF("augustin", 1, "Let him confide"),
      NOTE("augustin", "Wants the Academy to pay for the breakwater and is using the tournament to press for it.")], { when: AFF_("augustin", 5), noEcho: true }),
  ],
  chat: [
    "\"Port Mulligan and the Academy: two hands, one deck!\"",
    "\"A photograph, young man! Smile as if you had won!\"",
    "\"The breakwater is not a cost. It is an investment in tomorrow's tides.\"",
    { t: "\"Rain on a festival. The cruelest weather. I take it personally.\"", learn: LEARN("augustin_dislike_2") },
    "\"The office of mayor never sleeps. It occasionally reclines.\""],
  bye: "\"Thank you, Mr. Mayor.\""
});
GIFT("augustin", { love: {
    pin: [4, ["\"A pin! A rabbit in a party hat! Festive!\" It goes on the lapel next to the chain of office, which it outshines.", "\"I shall wear it at the Harbor Market. Civic joy!\""]],
    ribbon: [3, ["\"A blue ribbon! For cutting! I cut ribbons, young man. It's half the job.\""]] },
  hate: { pebble: [0, ["\"A rock.\" He weighs it. \"For the breakwater?\" A hopeful pause. \"No? Ah. Well. Thank you.\""]] } });
CARDS("augustin", { tiers: { low: ["\"A card! From a student! Hold it up. Smile. Two hands, one deck!\""], mid: ["\"A fine card, young man. It will go in the deck and, I promise, it will be mentioned in a speech.\""], high: ["\"My word. This is a very good card. Get the photographer. No, before I put it down. Now.\""], top: ["\"I...\" The mayor, for once, has no speech. He holds the card in both hands like a ribbon he is about to cut. \"On behalf of the town. On behalf of me. Thank you.\""] },
  key: { "Leadership": "\"Leadership! Friends, every great town needs one card that says: follow me. Into the deck it goes. Twice, if they print it twice.\"", "Chatty Town Guard": "\"A Chatty Town Guard! He hands out favors. Small ones. Constituents remember small ones.\"", "Cute Camera": "\"A camera! Hold it there. No, there. Now nobody can object to anything. That is the whole secret of public life.\"", "Live Show": "\"Live Show! Everything in the open, young man. Transparency! Within reason.\"", "Aggressive Town Guard": "\"The town guard! Keen fellows. Slightly too keen. I shall mention it in the newsletter.\"" },
  hero: { "Don Quisto, the Gold Seeker": "\"Don Quisto! A man who finds gold. The council has been looking for him for years.\"", "Layn, Defender of Deri": "\"Layn! A defender. Every town needs a breakwater, and every breakwater needs a Layn.\"", "Cute Starlet Megu": "\"Megu! A natural in front of the lens. I shall study her. Purely for the posture.\"" } });
DUEL("augustin", { never: true, no: "\"Play? Me? Young man, I hand out the trophies. Imagine the photograph if I lost one.\"", yes: "\"No.\"", win: "\"Well! A victory for the town!\" He looks around for a photographer. \"Did anyone... no? Ah. Then I shall describe it in the newsletter. Generously.\"", lose: "\"Well.\" He straightens the chain of office. \"Smile as if you had won, young man. I always do.\"" });
SMALL("augustin", { card: ["\"A small prize, from the mayor, in recognition of civic spirit! Hold it up. Smile.\""], coins: ["\"A civic stipend! For services to the newsletter.\""], thing: ["\"A token of the town's esteem! Two hands, one deck!\""] });
// Ortsfassung (T.placeTalk): die Grundfassung spielt vormittags im Rathaus; nachmittags „on duty“ auf der Café-Terrasse ein eigenes Gespräch
STORY.talkHome.augustin_day2 = ["w_townhall"];
T.placeTalk("augustin", "main_street", {
  intro: [N("On the café terrace on Main Street the mayor is 'on duty': a café chair, a lemonade with a paper umbrella in it, and the chain of office arranged on his chest so that it catches the sun.")],
  main: [
    A("\"Young man! Sit! Afternoon surgery. The town brings me its troubles, and I hear them over lemonade.\""),
    A("\"Mornings are for the Town Hall and the paperwork. Afternoons are for being seen. A mayor who is not seen is merely a man with a chain.\""),
    LEARN("augustin_4"),
    N("He raises his glass to a passing fishwife, who does not raise anything back."),
    { choice: [
      O("Ask him to try out his newest slogan on you.", [
        A("He rises, sets down the lemonade and addresses the terrace. \"Port Mulligan: where the tide comes in, and so do our friends!\" Two tables clap. One of them means it."),
        A("\"You asked! Nobody asks!\" He shakes your hand with both of his. \"I shall use it at the Harbor Market.\""),
        LEARN("augustin_like_2", "augustin_habit"), AFF("augustin", 2, "Asked to hear his slogan")]),
      O("\"Looks like rain later, doesn't it?\"", [
        A("\"Rain?\" He looks up at the sky as if it had betrayed him personally. \"Do not say that word on Main Street, young man. The awnings can hear you.\""),
        LEARN("augustin_dislike_2"), DOWN("augustin", "Forecast rain on his terrace")]),
      O("\"What troubles has the town brought you today?\"", [A("\"A loose cobble outside the chemist's, a dispute over a gull, and the breakwater.\" He sips. \"The cobble I can fix. The gull is beyond politics.\"")])] }],
  hello: [
    { w: F("t8_mayor_plaque"), n: "The mayor waves you over to the terrace with his lemonade.", t: "\"The young historian! Sit! I have been rehearsing the plaque speech on the waiter.\"" },
    { n: "The mayor is still on the café terrace, the lemonade at exactly the same level.", t: "\"Back for more surgery? The mayor's door is always open. It is a terrace. It has no door.\"" }]
});
}

// ═══════════ Ezekiel Marsh, Küster (Runde 7: Kirche und Kirchhof auf Church Hill) ═══════════
{ const E = say("ezekiel");
const RUBBED = (s) => (s.vars || {}).t8_rubbings || 0;
const STONES = ["Agnes Penhallow, who kept the lamp at the old pier", "the three Fairweather brothers, under one stone, as they would have wanted", "Jonah Kalloway, net-maker, who mended the nets of half the island and drowned in the other half"];
TALK("ezekiel", {
  meet: [
    N("Up on Church Hill, by the churchyard gate, a gaunt old man in a black suit with a faint green sheen is unlocking something with one of the hundred keys on his ring. He carries a lit lantern, though it is broad day."),
    E("\"Every stone has a name. Some just haven't told it yet.\"", { alias: "Sexton with a lantern" }),
    E("\"Ezekiel Marsh. I ring the bell and I keep the churchyard. The residents are very quiet neighbors.\""),
    LEARN("ezekiel_2"), MET("ezekiel", "Ezekiel Marsh")],
  hello: [
    { w: (s) => s.minutes >= 715 && s.minutes <= 725, n: "The noon bell is still humming in the stones as Ezekiel lets go of the rope.", t: "\"Noon. The dead keep their own hours. The living like to be told.\"" },
    { w: F("t8_ez_secret"), n: "Ezekiel lifts his lantern an inch higher when he sees you.", t: "\"Ah. You. Elias sends his regards. Figuratively. He is very quiet.\"" },
    { n: "Ezekiel is weeding round a slate headstone with great care.", t: "\"Good day. Mind the path. Mrs. Abernethy does not like to be walked on.\"" }],
  topics: [
    TOPIC("ez_bell", "\"Do you ring the bell yourself?\"", [
      E("\"At seven, at noon, at six. In between, the dead keep their own hours.\""),
      E("\"The church bell is rung by me. Nobody else. A bell rung by the wrong hands is only noise with ambition.\""),
      LEARN("ezekiel_1", "ezekiel_dislike_2")]),
    TOPIC("ez_history", "\"You must know the island's history.\"", [
      E("\"Better than anyone living. Worse than anyone here.\" He gestures at the stones with his lantern."),
      E("\"This is Captain Bartholomew Grieve, lighthouse keeper, great-great-uncle to the present one. He was very fond of rain.\" He moves the lantern. \"So am I.\""),
      LEARN("ezekiel_3", "ezekiel_like_2"),
      { choice: [
        O("Stand quietly for a moment, as you would at a door.", [E("\"Ah.\" Approval, as dry as a pressed leaf. \"You have manners for the dead. Rarer than you'd think.\""), LEARN("ezekiel_like_3"), UP("ezekiel", "Kept a moment's silence")]),
        O("Take a quick selfie with the old stone.", [E("\"Child.\" He does not raise his voice; he never does. \"Captain Grieve was not consulted about that photograph.\""), LEARN("ezekiel_dislike_1"), DOWN("ezekiel", "Took a selfie with a grave")])] }]),
    TOPIC("ez_sailor", "\"Which is the oldest stone?\"", [
      N("He leads you to the corner by the wall. A slab worn almost smooth. All it says, deep-cut: A SAILOR. And a date, two hundred years gone."),
      E("\"No name. The sea gave him back and the town did not know him.\" A pause. \"Or so the town believes.\""),
      E("\"A bargain, then. A game at the churchyard wall, one a day and no more. The stones like to watch a game played slowly. Win or lose, afterward I tell you who was watching.\""),
      E("\"Three games, on three different days, and I will tell you a name.\""),
      { flag: "t8_ez_charcoal" }, LEARN("ezekiel_4"),
      NOTE("ezekiel", "Will tell you the name on the 'a sailor' stone after three games with him at the churchyard wall, on three different days.")]),
    // Spielgestalter 6.12.2026: kein Abrieb-Sammeln, Miniquests mit Bezug zu Pixel Parties. Drei Partien an der Mauer, je Tag eine;
    // nach jeder erzählt Ezekiel von einem der „Zuschauer“ (STONES). t8_ez_charcoal/t8_rubbings/t8_rub_day bleiben als Namen (Spielstände).
    TOPIC("ez_rub", "\"A game at the wall, Mr. Marsh?\"", [
      { run: (s) => { s.vars = s.vars || {}; s.vars.t8_rub_day = s.day; } },
      N("He clears the moss from the flat top of the churchyard wall with his sleeve and sets his lantern at the end of it, where a third player would sit."),
      { duel: "t8_ez_wall", opponent: "ezekiel", opponentName: "Ezekiel Marsh", mustWin: false,
        onWin: [E("\"Well played. They saw that.\" He nods toward the stones, not at all joking.")],
        onLose: [E("\"Slowly is not the same as badly. You only hurried twice.\"")] },
      N((s) => "He gathers the cards and tips his lantern toward one stone: " + STONES[Math.min(RUBBED(s), 2)] + "."),
      E((s) => ["\"Agnes kept the lamp lit forty years. She would have played the long game. She'd have liked yours.\"", "\"The brothers argued over every card, my father said. Three under one stone. They are still arguing.\"", "\"Jonah mended nets on this wall. He used to say a knot is only a card you play with string.\""][Math.min(RUBBED(s), 2)]),
      { run: (s) => { s.vars.t8_rubbings = RUBBED(s) + 1; } },
      E((s) => RUBBED(s) >= 3 ? "\"Three games. Three days. Three neighbors who watched.\" He holds his lantern up to your face. \"Come, then.\"" : "\"Another day, another game. The dead are not in a hurry. Nor should you be.\"")],
      { repeat: true, noEcho: true, time: 20, when: (s) => !!s.flags.t8_ez_charcoal && RUBBED(s) < 3 && (s.vars || {}).t8_rub_day !== s.day }),
    TOPIC("ez_secret", "\"You promised me a name.\"", [
      N("He walks you to the corner by the wall and holds the lantern low over the smooth slab, for a long time."),
      E("\"Agnes. The brothers. Jonah.\" He nods to each stone, as if they had come in. \"Good. You played slowly enough for them to follow.\""),
      E("\"The sailor's name was Elias Dunmore. Of the brig Kittiwake, lost on the reef in a winter storm. The town buried him as nobody because the town was ashamed. The Kittiwake's lamps were burning. Somebody on this island put out the light on the point.\""),
      E("\"I found the logbook in the church loft fifty years ago. I have told four people. You are the fifth.\" He snuffs his lantern, then lights it again. \"Elias is very grateful. He is also very quiet about it.\""),
      LEARN("ezekiel_x_sailor_name"), { flag: "t8_ez_secret" }, AFF("ezekiel", 4, "Played three games for the sailor's name"), { card: "Salute to the Fallen", rarity: "uncommon", from: "ezekiel" },
      NOTE("ezekiel", "Told you the name on the 'a sailor' stone: Elias Dunmore of the brig Kittiwake. The light on the point was put out the night he drowned.")], { when: (s) => RUBBED(s) >= 3 && !s.flags.t8_ez_secret, noEcho: true }),
    TOPIC("ez_piano", "\"I heard piano music from the church last night.\"", [
      E("\"Did you.\" He polishes his lantern glass. \"The church is very old. It makes many sounds at night.\""),
      E("\"Some of them are in tune.\" That is all he will say. But he leaves the side door's key on the ring where you can see it."),
      LEARN("ezekiel_5")], { when: (s) => AFFD(s, "ezekiel") >= 3 }),
    TOPIC("ez_deck", "\"Do you play cards?\"", [
      E("\"Slowly. With great respect for the discard pile. Worms, gravediggers, and Creatures that come back.\""),
      E("\"I will not be hurried. Players who hurry me find that the clock is the only one who wins.\""),
      DECK("ezekiel"), LEARN("ezekiel_deck")]),
  ],
  chat: [
    "\"Every stone has a name. Some just haven't told it yet.\"",
    "\"The bell at seven, at noon, at six.\"",
    { t: "\"Fresh paint on an old stone. Nothing is more vulgar. The dead do not want to look younger.\"", learn: LEARN("ezekiel_dislike_3") },
    "\"This is Mrs. Abernethy. She baked. Everybody says so. Nobody says what.\"",
    "\"Rain tomorrow, I think. The stones always know first.\""],
  bye: "\"Good day, Mr. Marsh.\""
});
GIFT("ezekiel", { love: {
    candle: [5, ["\"A candle.\" He holds it to his lantern and lights it at once, and sets it on the oldest stone.", "\"For the sailor. Nobody has lit one for him in two hundred years. Thank you, child.\""]],
    flower: [3, ["\"Pressed. Dried. Remembered.\" He lays it on a grave without hesitation. \"Mrs. Abernethy says thank you.\""]] },
  hate: { star: [0, ["\"A plastic star.\" He studies it in the lantern light. \"It glows without burning. That is not a light, child. That is a lie with a battery.\""]] } });
CARDS("ezekiel", {
  tiers: { low: ["\"Thank you. It will rest in the pile and rise again. Most of them do.\""], mid: ["\"A fine card. It will go to its rest with dignity, and come back with more.\""],
    high: ["\"Generous. The dead are generous too, in their way. They leave everything behind.\""], top: ["\"Child.\" He bows his head. \"I shall remember this one by name.\""] },
  key: { "Gravedigger Slap": "\"Gravedigger Slap.\" The faintest smile. \"Professional courtesy.\"", "Grave Worm": "\"A Grave Worm. My oldest colleagues. Tireless.\"", "Exorcism": "\"Exorcism. For guests who overstay. Rarely needed. The dead have manners.\"" },
  hero: { "Rick, the Trigger Happy Undertaker": "\"Rick. An undertaker with no patience. A contradiction in terms. I like him anyway.\"" },
});
DUEL("ezekiel", { need: 2, yes: "\"Very well. Slowly. With respect for the discard pile.\"", no: "\"Not now. The bell, shortly. The bell does not wait.\"",
  win: "\"Well played. You were not hurried. Good.\"", lose: "\"They came back. They always come back, in the end.\"" });
SMALL("ezekiel", { card: ["\"This card was left on a grave. It has done its mourning. It may as well be played.\""], coins: ["\"Found in the collection box, marked 'for the living'. You qualify.\""], thing: ["\"From the church loft. It has been waiting for someone. Apparently you.\""] });
// Ortsfassung (T.placeTalk): die Grundfassung spielt im Kirchhof (Gräber, Mauer); in der Kirche zur Glocke um sieben und um sechs ein eigenes Gespräch
STORY.talkHome.ezekiel_day2 = ["w_graveyard"];
T.placeTalk("ezekiel", "w_church", {
  intro: [N((s) => s.minutes < 720
    ? "Inside the church the air is cold and smells of candle wax. Ezekiel stands at the foot of the tower with the bell rope in both hands, his lantern lit on the pew beside him, waiting for seven o'clock by his own pocket watch."
    : "In the church the evening light comes in low through the west windows. Ezekiel stands at the foot of the tower with the bell rope in both hands, his lantern lit on the pew beside him, waiting for six o'clock by his own pocket watch.")],
  main: [
    E("\"A moment.\" He does not look round. \"The bell does not wait, and neither, just now, will I.\""),
    N("He pulls. The rope climbs and falls, and somewhere above you the bell speaks to the whole hill, and to the harbor, and to the boats beyond it."),
    E((s) => s.minutes < 720 ? "\"Seven. The living like to be told when the day has begun. The dead know already.\"" : "\"Six. The day is over for the town, whatever the town thinks.\""),
    LEARN("ezekiel_1"),
    { choice: [
      O("\"How old is the bell?\"", [E("\"Older than anyone it has rung for, and it has rung for everybody in the churchyard.\" He hangs the rope on its hook. \"It does not tell me its age. I do not ask.\"")]),
      O("\"Can I have a go next time? I'll be careful.\"", [
        E("\"No.\" Not unkindly, and not open to appeal. \"This rope has known only my hands for a long time. It would not know what to make of yours, and the hill would hear the difference.\""),
        LEARN("ezekiel_dislike_2"), DOWN("ezekiel", "Asked to ring the bell")]),
      O("Stand still until the last of the sound has gone out of the stones.", [
        N("You wait. The hum goes out of the floor, then out of the pews, then out of the air, and only then does he let go of the rope."),
        E("\"Ah. You waited for the end of it.\" A dry nod. \"Most people start talking on the last stroke. The last stroke is the one that matters.\""),
        LEARN("ezekiel_like_3"), AFF("ezekiel", 2, "Waited out the bell in silence")])] }],
  hello: [
    { n: "Ezekiel is at the foot of the tower again, the bell rope coiled on its hook and his lantern on the pew.", t: "\"Not yet. The bell has its hour, and this is not quite it.\"" }]
});
}

// ═══════════ Juno Castellanos, Sleeve & Binder ═══════════
{ const J = say("juno");
TALK("juno", {
  meet: [
    N("Behind the tournament table at Sleeve & Binder, a tall girl with a black ponytail and a judge's vest covered in badges is writing pairings on a whiteboard. A stopwatch hangs round her neck. She starts it, apparently for no reason."),
    J("\"Rules are posted. Rules are final. Rules are, this week, deeply stupid. You're welcome.\"", { alias: "Judge with a stopwatch" }),
    J("\"Juno Castellanos. Rare Hall, fourth year, certified judge. I run Saturday Sanctioned and the Friday Night Draft. Registration closes on time. Not near on time.\""),
    LEARN("juno_1"), MET("juno", "Juno Castellanos")],
  hello: [
    { w: F("t8_juno_coffee"), n: "Juno clicks her stopwatch at you as a greeting.", t: "\"My coffee supplier. Late registration forgiven. Once.\"" },
    { n: "Juno is sorting deck lists into piles with alarming speed.", t: "\"Registration? No? Then talk fast. I'm timing you.\"" }],
  topics: [
    TOPIC("juno_wheel", "\"What's the big wheel behind you?\"", [
      J("\"The special rule. I spin it every week before round one. This week: all Creatures cost one more, and you must say 'please' to attack. Yes, really.\""),
      LEARN("juno_2"),
      { choice: [
        O("\"Do you ever play in your own tournaments?\"", [J("\"Never. A judge who plays is a judge who has a stake. I don't have stakes. I have a clipboard.\""), LEARN("juno_3")]),
        O("\"Who decides what goes on the wheel?\"", [J("\"Me. And sometimes Dex.\" The stopwatch clicks. \"Don't read anything into that.\""), LEARN("juno_x_wheel_dex")])] }]),
    TOPIC("juno_judge", "\"If my opponent's doing something shady, can I call 'Judge!'?\"", [
      J("\"You can call 'Judge!' once. Then you explain yourself to me.\""),
      { choice: [
        O("\"What if I just call it to rattle them?\"", [J("\"Then you're the shady one.\" Her pen hovers over a penalty slip. \"You don't call 'Judge!' to bluff. Ever.\""), LEARN("juno_dislike_1"), DOWN("juno", "Joked about bluffing a judge call")]),
        O("\"Then I'll make sure I've read the card properly first.\"", [{ when: (s) => s.day >= 5, ...J("\"...Correct answer.\" She looks faintly surprised. \"Anni says that too. Anni is the only person here who reads the rules page. I respect Anni enormously.\"") }, { when: (s) => s.day >= 5, ...LEARN("juno_4") },
          { when: (s) => s.day < 5, ...J("\"...Correct answer.\" She looks faintly surprised. \"Say it again in a month, when you're losing.\"") }, LEARN("juno_like_2"), UP("juno", "Respected the rules")])] }]),
    TOPIC("juno_late", "\"Can I sign up for Saturday on the day?\"", [
      J("\"Registration closes at ten. At ten-oh-one you are a spectator. Spectators get to watch. Watching is very educational.\""),
      LEARN("juno_dislike_2")]),
    TOPIC("juno_deck", "\"What do you play, when you're not judging?\"", [
      J("\"Precise control. Fifteen one-off Spells, so I carry my own wheel. Outside my own events, I'm ruthless.\" She doesn't smile. \"Inside them, I'm fair. That's the difference.\""),
      DECK("juno"), LEARN("juno_deck")]),
    TOPIC("juno_coffee", "Put a cup of Inês's coffee on her table. Black.", [
      TAKE("Coffee"),
      J("\"Black?\" She lifts the lid and checks. \"Black. No sugar. Who told you?\""),
      J("\"Coffee. Black. Then we talk.\" She drinks half of it in one go. \"Okay. We're talking.\""),
      LEARN("juno_5", "juno_like_3"), AFF("juno", 3, "Brought her black coffee"), { flag: "t8_juno_coffee" }], { when: HAS("Coffee"), noEcho: true }),
    TOPIC("juno_sleeves", "Show her Tinka's sleeve sketch.", [
      TAKE("Tinka's Sleeve Sketch"),
      N("Juno holds the sketch at arm's length, then close up, then at arm's length again. The safety-pin dragon glares back at her."),
      J("\"Who did this?\" She doesn't wait. \"The hat girl. From the boutique. Obviously. Look at the stitching on the wing.\""),
      J("\"Friday prize. Custom sleeves, one set, designed by Tinka Horvath. I'll tell Dex it was my idea. He'll say no first. Then he'll print a hundred.\""),
      { flag: "t8_juno_sleeves" }, AFF("juno", 2, "Brought her something good for the prize table"), LEARN("juno_x_tinka_prize"),
      NOTE("juno", "Is putting Tinka's sleeve design up as a Friday Draft prize.")], { when: HAS("Tinka's Sleeve Sketch"), noEcho: true }),
    TOPIC("juno_secret", "\"Why do the special rules always seem to hurt Dex's favorite decks?\"", [
      N("The stopwatch stops. She looks at you over it, for exactly five seconds; she checks."),
      J("\"Because Dex and I have a bet. Every week, one of us picks a rule the other's deck hates. End of the season, whoever has more wins in the Sanctioned standings with their pet decks gets the shop for a day.\""),
      J("\"If I win, I'm repricing every binder. If he wins, I wear a costume he picks. It is the cleanest dirty bet on the island.\" She restarts the stopwatch. \"Tell anyone and I'll spin you a rule.\""),
      LEARN("juno_x_bet_with_dex"), { flag: "t8_juno_secret" }, AFF("juno", 2, "Kept the bet quiet"),
      NOTE("juno", "Has a running bet with Dex settled through the weekly special rules. Winner gets the shop for a day.")], { when: (s) => !!s.flags.t8_juno_coffee && AFFD(s, "juno") >= 4, noEcho: true }),
  ],
  chat: [
    "\"Rules are posted. Rules are final.\"",
    "\"Coffee. Black. Then we talk.\"",
    { t: "\"Clean tournament this week. Nobody cried. One person nearly. Clean.\"", learn: LEARN("juno_like_1") },
    "\"Sugar in coffee is a rules violation in my house.\"",
    "\"Five seconds.\" Click. \"Just checking you're still there.\""],
  bye: "\"See you, Juno.\""
});
GIFT("juno", { love: {
    compass: [4, ["\"A compass. True north. Non-negotiable.\" She checks it against the window. \"Correct. I like things that are correct.\""]],
    die: [3, ["\"A die. For the wheel, when the wheel breaks.\" She rolls it. \"Four. Fine. All Spells cost four. I'll consider it.\""]] },
  hate: { candle: [0, ["\"A candle.\" She looks at the paper-covered tables. \"In a card shop. Rule zero.\" She puts it in her bag, unlit, very far from the sleeves."]] } });
CARDS("juno", {
  tiers: { low: ["\"Registered. Thank you.\""], mid: ["\"A legal, playable, decent card. That's high praise from me.\""],
    high: ["\"I'd have to declare this if it were a tournament. It isn't. Thank you.\""], top: ["\"...I'm checking the clock for no reason. That's what I do when I'm moved. Thank you.\""] },
  key: { "Null Zone": "\"Null Zone. Nothing happens. My favorite kind of turn.\"", "Dangerous Knowledge": "\"Dangerous Knowledge. Ironic, for a judge.\"" },
  hero: { "Victorica, the Eternal Empress": "\"Victorica. An empress who rules forever. She'd make a terrible judge and a magnificent tournament organizer.\"" },
});
DUEL("juno", { need: 3, busy: 25, yes: "\"Not in my event. Outside it? Fine. Don't expect mercy. Expect precision.\"", no: "\"I'm judging. Judges don't play while judging. Rule one.\"",
  win: "\"Correct. You beat me correctly. Clean game.\" She writes it on her clipboard.", lose: "\"Precise.\" Click. \"Four minutes, eleven seconds.\"" });
SMALL("juno", { card: ["\"Prize support overflow. It's yours. Don't make it weird.\""], coins: ["\"Refund. You were charged late registration. You weren't late. I checked.\""], thing: ["\"Lost property from the tournament tables. Unclaimed after two weeks. Rules.\""] });
}

// ═══════════ Ola Bergsland, Straßenmusikerin ═══════════
{ const Ol = say("ola");
TALK("ola", {
  meet: [
    N("A young woman with blonde braids and patched overalls is sitting on an upturned crate, playing a sticker-covered guitar. Her open case has a few coins in it and a hand-lettered card: REQUESTS 1."),
    Ol("\"Request? One coin. Request I like? Free.\" The chord rings out. \"This one's about a fishing boat. All of them are, really.\"", { alias: "Busker with a guitar" }),
    Ol("\"Ola. Commons, once. Now just... Main Street. And guitar lessons, if anyone ever asks.\""),
    LEARN("ola_1", "ola_2"), MET("ola", "Ola Bergsland")],
  hello: [
    { w: F("t8_ola_guitar"), n: "Ola is playing the old twelve-fret today. She grins when she sees you and doesn't stop playing.", t: "\"Listen. It still knows the songs. It waited for me.\"" },
    { n: "Ola is tuning, one ear down to the strings.", t: "\"Hey, you. Got a song in you today? Or just ears?\"" }],
  topics: [
    TOPIC("ola_request", "Drop a coin in the case and ask for a song.", [
      { coins: -1 },
      { choice: [
        O("\"Something of Freya's. The northern-lights one.\"", [N("She plays it slower than Freya would, and sadder, and for a moment the whole street is somewhere much colder and much brighter."), Ol("\"Freya taught me that on a porch in the Commons. She'd hate how I play it. She'd say so.\""), LEARN("ola_3", "ola_like_1"), UP("ola", "Asked for Freya's song")], { when: (s) => s.day >= 8 }),
        O("\"That fishing boat one again.\"", [Ol("\"Again?\" A wince on one string. \"Same song twice in a row... the second one's never true. Pick another.\""), LEARN("ola_dislike_2"), DOWN("ola", "Asked for the same song twice")], { when: F("t8_ola_heard") }),
        O("\"Whatever you feel like.\"", [N("She plays something you've never heard. Halfway through, she starts singing it, and the last line goes up like a question."), Ol("\"...that one's new. You're the first. Don't tell anyone it exists.\""), { flag: "t8_ola_heard" }])] }], { repeat: true, noEcho: true, when: (s) => (s.coins || 0) >= 1, hint: "1 SC", time: 6 }),
    TOPIC("ola_film", "Take out your phone to record her playing.", [
      N("The music stops. Not dramatically. Her hand just goes flat on the strings."),
      Ol("\"Don't film. Just listen. It only happens once.\""),
      { choice: [
        O("Put the phone away.", [Ol("\"Thank you.\" She starts again, from exactly where she stopped.")]),
        O("\"It's just for me, I promise.\"", [Ol("\"It's never just for you.\" She waits until the phone is away. Then she waits a bit longer."), DOWN("ola", "Filmed her playing")])] },
      LEARN("ola_4", "ola_dislike_1")], { noEcho: true }),
    TOPIC("ola_odalys", "\"Do you still eat up at the Commons?\"", [
      Ol("\"Sundays, when I can. Mama Odalys sets me a place. She never asks why I'm thin. She just adds a ladle.\""),
      Ol("\"Sunsets from the Commons beach, though. Nothing in town's better than that. Not even this street.\""),
      LEARN("ola_like_2", "ola_like_3")]),
    TOPIC("ola_deck", "\"Do you play cards too?\"", [
      Ol("\"A setlist. Every card's got a song name, near enough, and I play them in the order I'd play a gig.\" She shows you: Harpyformers and instruments, sleeves drawn on in biro."),
      Ol("\"If the table's too quiet, I hum, and then I lose count. Don't let me get quiet.\""),
      DECK("ola"), LEARN("ola_deck")]),
    TOPIC("ola_drops", "Give her a packet of Dr. Aydın's honey cough drops.", [
      TAKE("Honey Cough Drops"),
      Ol("\"Honey drops.\" She pops one in at once. \"Three hours a day of singing over gulls, you know. You've just saved a whole verse.\""),
      AFF("ola", 2, "Brought her honey drops")], { when: HAS("Honey Cough Drops"), noEcho: true }),
    TOPIC("ola_secret", "\"Why's there a guitar-shaped gap in your case's lining?\"", [
      N("The lining has two dents worn into it: one for the guitar she's holding, and a second, smaller one, empty."),
      Ol("\"Second guitar.\" She doesn't stop playing; she just plays quieter. \"My old twelve-fret. The scholarship got... shaky. Rent didn't. So it's in the pawn shop window. Well. In the back, not the window.\""),
      Ol("\"The ticket's run out. He'll sell it to anyone now.\" A chord that doesn't resolve. \"It's fine. Guitars find people. That's what they're for.\""),
      LEARN("ola_x_pawned_guitar"), { flag: "t8_ola_secret" },
      NOTE("ola", "Pawned her old twelve-fret guitar at Second Draw when money got tight. The ticket has run out.")], { when: AFF_("ola", 4), noEcho: true }),
    TOPIC("ola_guitar", "Hand her back the twelve-fret from the pawn shop.", [
      TAKE("Guitar"),
      N("She stops playing. She puts the sticker guitar down on the crate, very carefully, and takes the old one in both hands, and checks the crack she repaired badly, and it is still there."),
      Ol("\"You... how much was...\" She shakes her head. \"No. Don't tell me. If you tell me, I'll owe you, and I don't want to owe you. I want to have been given something.\""),
      N("She plays. It sounds older than the other one, and warmer, and the sixth string buzzes in exactly the right place."),
      Ol("\"It's mine. It was always mine. Thank you.\" And then, singing it: \"♪ and the boat came home... ♪\""),
      AFF("ola", 5, "Bought back her guitar"), { flag: "t8_ola_guitar" }, LEARN("ola_x_guitar_home"),
      NOTE("ola", "You bought back her pawned guitar and gave it to her. She plays it on Main Street now.")], { when: (s) => !!s.flags.t8_prop_guitar && HAS("Guitar")(s), noEcho: true }),
  ],
  chat: [
    "\"Request? One coin. Request I like? Free.\"",
    "\"This one's about a fishing boat. All of them are, really.\"",
    { t: "\"Rain on the strings is the worst sound. I play under the café awning. Inês pretends not to mind.\"", learn: LEARN("ola_dislike_3") },
    "\"♪ ...and the tide goes out, and the tide comes back ♪\"",
    "\"Don't film. Just listen.\""],
  bye: "\"See you, Ola.\""
});
GIFT("ola", { love: {
    shell: [4, ["\"A shell! You can hear the sea in it. Shh.\" She holds it up to the guitar's soundhole instead of her ear.", "\"The guitar hears it too. Look, it's smiling.\""]],
    feather: [3, ["\"A feather! It's going in my braid. Musicians are allowed to be ridiculous.\""]] },
  hate: { token: [0, ["\"An arcade token.\" She turns it over. \"I'll put it in the case. Maybe somebody'll pay for a song with it. Ha.\" She looks sadder than the joke."]] } });
CARDS("ola", {
  tiers: { low: ["\"A card for the setlist! I'll find it a slot. Before the encore.\""], mid: ["\"Oh, that's a good one. That's an opener.\""],
    high: ["\"You're giving me a headliner. You're very strange. Thank you.\""], top: ["\"♪ ...and somebody gave her the moon ♪\" She stops. \"Sorry. Thank you. Really.\""] },
  key: { "Storm Piano": "\"Storm Piano! It's a whole band in one card.\"", "Rain Viola": "\"Rain Viola. For the slow song in the middle.\"", "Thunder Trumpet": "\"The Thunder Trumpet. Every setlist needs a closer.\"" },
  hero: { "Tempeste Moana, the Rain Singer": "\"Tempeste Moana. A rain singer. I'd sing in the rain if the strings didn't hate it.\"" },
});
DUEL("ola", { need: 2, yes: "\"Okay. But don't let it get quiet. If it gets quiet I hum.\"", no: "\"Mid-set! Never stop mid-set. Later?\"",
  win: "\"You played that like a closing number. Nice.\"", lose: "\"Encore!\" She bows from the crate." });
SMALL("ola", { card: ["\"From the case. Somebody paid for a song with it. I think it's yours more than mine.\""], coins: ["\"You request so much I owe you change.\""], thing: ["\"Found it in the case. Somebody's payment. Wasn't a coin. Is now yours.\""] });
}

})(defineWorld, defineScene);
</script>
