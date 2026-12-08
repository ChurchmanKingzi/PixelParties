// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
// TOWN RALLY, Station „trade“ (Murmel green): Merrick Sloane an seiner roten Bude auf dem Market Square (96-market.js). Kern: 97-rally.js.
//   · Tauschkette („trade up“): Merrick fehlt in seinem Guardian-Beast-Deck die Ratte, „Guardian Beast Shu“. Er gibt Rowan eine Karte
//     aus einer ungeöffneten Kiste, „Cute Cheese“, und ein Gerücht (Old Tamsins Möwe hat heute früh eine Karte mit einer Ratte gebracht).
//     Die Tauschware liegt jeweils als Karte in der Rallye-Box (RL.addCard ±1); RL.sst(s, "trade").item ist die aktuelle Tauschkarte.
//   · Kette (richtiger Weg):  Cute Cheese → Inês (Terrasse des Café Cantrip): Coffee  → Hob (vor Penhallow's Tackle): Crying Seagulls
//                             → Old Tamsin (Hafenbank): Guardian Beast Shu → Merrick: Murmel.
//     Abzweigungen, alle umkehrbar (keine Sackgasse): Inês gibt wahlweise Tea (will niemand; sie tauscht Tea und Coffee gegeneinander und nimmt beides
//     gegen den Käse zurück); Greta (vor Holm Photographic) tauscht den Käse gegen Cute Camera („Say cheese.“) und wieder zurück.
//     Abkürzung: Hob verkauft die Möwen auch für 2 Rally Tokens („für den Enkel“); lässt Rowan Ashton verhandeln, für 1. Die bisherige
//     Tauschkarte bleibt dann einfach in der Rallye-Box.
//   · Steckt die Tauschkarte gerade im Rallye-Deck (alle Kopien verbaut), wird sie nicht weggegeben; Victoria sagt es, RL.EDIT öffnet
//     den Deck-Builder.
//   · Figuren: Merrick während der ganzen Rallye an der Bude (dienstags ist sonst kein Markt). Inês, Greta, Hob, Tamsin stehen nur,
//     solange die Kette läuft (RL.npc mit Bedingung), an bzw. nahe ihren gewohnten Plätzen; danach wieder nach ihrem Tagesplan.
//   · Belohnung: RL.MARBLE("trade"), RL.PICK (1 aus 3), 3 Rally Tokens.
// ZUSTAND: RL.sst(s, "trade") = { stage (0/1), item, log: [[gegeben, bekommen]], hob (Möwen weg), haggle, ash (Ashton bei Tamsin), seen: {id: 1}, vis (Länge von log bei Gesprächsbeginn) }.
(function (world, scene) {
const RL = STORY.rally;
if (!RL || !RL.station) return;
const ID = "trade";
const N = (text, o) => Object.assign({ text }, o || {});
const SS = (s) => RL.sst(s, ID);
const MET_ = (s, id) => !!(s.flags || {})["met_" + id];
const MEET = (id, full) => ({ run: (s) => { s.names = s.names || {}; if (!s.names[id]) s.names[id] = full; s.flags["met_" + id] = true; } });
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const L1 = (id) => (text, o) => Object.assign({ say: id, text }, o || {});
const Mk = L1("merrick"), In = L1("ines"), Gr = L1("greta"), Hb = L1("hob"), Tm = L1("tamsin"), Vi = L1("victoria"), As = L1("ashton"), ME = L1("rowan");

const CHEESE = "Cute Cheese", COFFEE = "Coffee", TEA = "Tea", CAMERA = "Cute Camera", GULLS = "Crying Seagulls", RAT = "Guardian Beast Shu";
const ITEM = (s) => SS(s).item || "";
const IS = (n) => (s) => ITEM(s) === n;
// frei = in der Rallye-Box, ohne dass das Rallye-Deck die Kopie braucht
const used = (s, n) => { const d = RL.deck(s) || {}; let k = 0; for (const z of ["main", "potions"]) k += ((d[z] || {})[n] || 0); for (const h of d.heroes || []) if (h === n) k++; return k; };
const FREE = (s, n) => ((((RL.st(s).owned || {})[n]) || {}).common || 0) - used(s, n) >= 1;
const CAN = (n) => (s) => IS(n)(s) && FREE(s, n);
const STUCK = (s) => !!ITEM(s) && !FREE(s, ITEM(s));
const SWAP = (a, b) => ({ run: (s) => { RL.addCard(s, a, -1); RL.addCard(s, b, 1); const z = SS(s); z.item = b; z.log = (z.log || []).concat([[a, b]]);
  try { setTimeout(() => { try { toast("", "Traded " + a, "for " + b + " · in your rally box"); sfx("draw", .45); } catch (e) {} }, 40); } catch (e) {} } });
const ON = (s) => RL.on(s) && (SS(s).stage || 0) >= 1 && !RL.has(s, ID);
const OPEN = (s) => RL.open(s, ID);
// pro Besuch: nach einem Tausch keine Rückfrage im selben Gespräch („Changed your mind?“ erst beim nächsten Besuch)
const MARK = { run: (s) => { SS(s).vis = (SS(s).log || []).length; } };
const TRADED = (s) => (SS(s).log || []).length !== (SS(s).vis || 0);
// Tauschkarte steckt im Deck: Hinweis und Deck-Builder
const STUCK_OPT = { text: "Offer your trade card.", when: STUCK, steps: [
  Vi("\"Every copy of it is in your rally deck, Rowan. Take one out first, or you will be trading away a hole in your deck.\""),
  { choice: [{ text: "Open the rally deck.", hint: "Deck", steps: [RL.EDIT] }, { text: "Leave it for now." }] }] };

RL.station({ id: ID, name: "The Red Stall", place: "w_market", host: "merrick", color: "green",
  clue: "Twenty-five coins, twenty-five cards, and a loud man who wants just one.", note: "Market Square, under the red awning. Trade up through the town." });
RL.npc("merrick", "w_market", ["market", 44, 32], "rl_trade");
RL.npc("ines", "main_street", ["town_north", 19, 12], "rl_tr_ines", ON, { tag: "trade" });
RL.npc("greta", "harbor", ["harbour", 61, 13], "rl_tr_greta", ON, { tag: "trade" });
RL.npc("hob", "harbor", ["harbour", 10, 13], "rl_tr_hob", ON, { tag: "trade" });
RL.npc("tamsin", "harbor", ["harbour", 34, 30], "rl_tr_tamsin", ON, { tag: "trade" });

// ═══════════ Merrick ═══════════
scene("rl_trade", { steps: [
  { when: (s) => RL.has(s, ID), say: "merrick", text: "\"My friend! The Rat is HOME!\" He pats his deck box like a dog. \"Twelve beasts! Well. Eleven and a Rat. I still won't play the Ox.\"" },
  { when: (s) => !RL.has(s, ID) && RL.on(s) && RL.marbles(s) >= RL.NEED, say: "merrick", text: "\"Five marbles! FIVE! What are you doing at my stall, my friend? Run! The Market Square is that way! It's this way! You're on it!\"" },
  { when: (s) => !RL.has(s, ID) && !RL.on(s), say: "merrick", text: "\"Trading's closed, my friend! The committee says so, and the committee has a whistle!\"" },
  { when: (s) => !OPEN(s), end: true },
  // erstes Mal: Kiste, Käse, Gerücht
  { when: (s) => !SS(s).stage, text: "The red stall on the Market Square has a hand-lettered sign today: RALLY STATION · TRADE UP! Merrick stands behind it with the speaking trumpet raised, for once, although you are ten feet away." },
  { when: (s) => !SS(s).stage, say: "merrick", text: "\"A TEAM! A team at the red stall! My friends, I have a marble the green of a good bargain, and I want ONE card for it!\"", alias: AL("merrick") },
  { when: (s) => !SS(s).stage && !MET_(s, "merrick"), say: "merrick", text: "\"Merrick Sloane! Market crier, box merchant, honest man. On a Tuesday, also a rally station.\"" },
  { when: (s) => !SS(s).stage && !MET_(s, "merrick"), ...MEET("merrick", "Merrick Sloane") },
  { when: (s) => !SS(s).stage, say: "merrick", text: "\"Guardian Beast Shu! The Rat! I've got eleven beasts in my deck, my friend, ELEVEN, and the Rat runs first in the great race, and I haven't got him!\"" },
  { when: (s) => !SS(s).stage, say: "merrick", text: "\"The Ox I'll never play. On principle. You've heard Ox at the fish auction. But the Rat!\"" },
  { when: (s) => !SS(s).stage, say: "merrick", text: "\"Rules of the trade-up! I give you one card off the top of an unsorted box. You trade it in town for something better, and that for something better, until somebody hands you a Rat. Bring me the Rat, the marble's yours.\"" },
  { when: (s) => !SS(s).stage, text: "He slits the tape on a sealed box with his thumbnail, takes the top card without looking at it, and holds it up to the sky like a winning ticket." },
  { when: (s) => !SS(s).stage, say: "merrick", text: "\"Cute Cheese! Every trade starts with cheese, my friend. Ask any rat.\"" },
  { when: (s) => !SS(s).stage, run: (s) => { const z = SS(s); z.stage = 1; z.item = CHEESE; RL.addCard(s, CHEESE, 1); try { setTimeout(() => { try { toast("", "Rally box: Cute Cheese", "Your first trade card"); sfx("draw", .45); } catch (e) {} }, 40); } catch (e) {} } },
  { when: (s) => SS(s).stage === 1 && !SS(s).told, say: "merrick", text: "\"And a free rumor, because I like your face! Old Tamsin's gull came down on the harbor this morning with a card in his beak. Had a rat on it. Or the gull had a rat. One of those.\"" },
  { when: (s) => SS(s).stage === 1 && !SS(s).told, say: "victoria", text: "\"Then we know where the card is. We do not know what she wants for it.\"" },
  { when: (s) => SS(s).stage === 1 && !SS(s).told, say: "ashton", text: "\"Leave the old lady to me, Vance. Old ladies adore me. It's a burden.\"" },
  { when: (s) => SS(s).stage === 1 && !SS(s).told, run: (s) => { SS(s).told = 1; }, end: true },
  // Rückkehr
  { when: CAN(RAT), jump: "win" },
  { when: (s) => IS(RAT)(s) && STUCK(s), say: "merrick", text: "\"Is that... it IS! The Rat! In your DECK! My friend, I'd never ask a man to break up a deck. Take it out, and then break my heart with it.\"" },
  { when: IS(CHEESE), say: "merrick", text: "\"Still the cheese! Cheese is a beginning, my friend, not a career! Somebody in town has a use for it. Somebody always does.\"" },
  { when: IS(COFFEE), say: "merrick", text: "\"Coffee! Inês, I bet. Who on this island is never allowed coffee? Not me. I'm allowed everything.\"" },
  { when: IS(TEA), say: "merrick", text: "\"Tea! Lovely. Nobody wants Tea, my friend. That's how you know it's Tea.\"" },
  { when: IS(CAMERA), say: "merrick", text: "\"A camera! Smile! I don't need a camera, my friend. I need a RAT.\"" },
  { when: IS(GULLS), say: "merrick", text: "\"Gulls! Getting warmer! Gulls know where everything is. Ask the one on Tamsin's shoulder. Don't ask him twice.\"" },
  { say: "merrick", text: "\"Off you go! Trade up! Twenty-five coins of advice, and today it's free!\"" },
  { end: true },
  { label: "win" },
  { text: "Merrick sees the card in your hand from across the stall. He puts the speaking trumpet down. Then, very slowly, he takes his flat cap off." },
  { say: "merrick", text: "\"The Rat.\" For once he says it at a normal volume, and it is somehow louder. \"My friend. My dear friend. Off the top of an unsorted box, and look where it took you.\"" },
  { run: (s) => { RL.addCard(s, RAT, -1); const z = SS(s); z.item = ""; z.log = (z.log || []).concat([[RAT, "marble"]]); } },
  { say: "merrick", text: "\"A marble, as promised! Green as a good bargain!\" He presses it into your palm with both hands. \"Don't shake it. It doesn't help.\"" },
  RL.MARBLE(ID),
  { say: "merrick", text: "\"And from the committee's box, my friend, one card of your choosing. I don't look inside. Looking is for buyers.\"" },
  ...RL.PICK({ prompt: "Merrick fans out three cards from the committee's box. Pick one for your rally box." }),
  RL.TOKENS(3, "Merrick: \"A tip! For the best trader on the island this Tuesday!\""),
  { say: "ashton", text: "\"Not one fair price in the whole chain. I've never been prouder of anyone.\"" },
  { say: "victoria", text: "\"Cheese to a Rat.\" She writes it down. \"I would like to remember the order.\"" },
] });

// ═══════════ Inês, Terrasse des Café Cantrip ═══════════
const INES_MEET = [
  { when: (s) => !MET_(s, "ines"), say: "ines", text: "\"Sit, filho. No, you can't sit, you're running. Rally!\" She flaps a dishcloth at you. \"Inês. This is my café. The terrace is my café with weather.\"", alias: AL("ines") },
  { when: (s) => !MET_(s, "ines"), ...MEET("ines", "Inês Carvalho") }];
scene("rl_tr_ines", { steps: [
  { when: (s) => !ON(s), end: true }, // nur während der Tauschkette (Merrick hat den Käse ausgegeben)
  MARK,
  { text: (s) => s.minutes >= 1020 ? "The café door says CLOSED. Inês is out on the terrace of Café Cantrip, stacking chairs with her reading glasses swinging on their pearl chain." : "Inês is out on the terrace of Café Cantrip, wiping the little tables, reading glasses swinging on their pearl chain." },
  ...INES_MEET,
  { when: STUCK, choice: [STUCK_OPT, { text: "\"Never mind.\"" }] },
  { when: STUCK, end: true },
  // Käse
  { when: CAN(CHEESE), say: "ines", text: "\"Is that Cute Cheese? Ai, filho. Over the toastie press I pin a card, so people know what's in the toastie. A gull took my Cheese card on Sunday. Took it! Off the wall!\"" },
  { when: CAN(CHEESE), say: "ines", text: "\"I give you a card for it. I have a Coffee and a Tea in the drawer. Pick. Coffee, somebody always wants. Tea, nobody wants. That's why it's in the drawer.\"" },
  { when: CAN(CHEESE), choice: [
    { text: "Trade the Cute Cheese for Coffee.", hint: "Trade", steps: [SWAP(CHEESE, COFFEE),
      { say: "ines", text: "\"Good choice. Take it to somebody who misses it, filho. Hob Penhallow. The doctor took his coffee away. Very sad. Very loud about it.\"" }] },
    { text: "Trade the Cute Cheese for Tea.", hint: "Trade", steps: [SWAP(CHEESE, TEA),
      { say: "ines", text: "\"Tea! Brave. Come back when nobody wants it. I swap you, no hard feelings.\"" },
      { say: "victoria", text: "\"She told us nobody wants it.\" A pause. \"I think we should have listened.\"" }] },
    { text: "Keep the cheese for now.", steps: [{ say: "ines", text: "\"Keep it. My toasties can wait. They're very patient toasties.\"" }] }] },
  { when: TRADED, end: true },
  // Kaffee oder Tee zurück, oder umtauschen
  { when: (s) => CAN(COFFEE)(s) || CAN(TEA)(s), say: "ines", text: "\"Changed your mind? Like my customers. Every morning, 'a Counterspell, no, a Mana Surge, no, a Counterspell.'\"" },
  { when: (s) => CAN(COFFEE)(s) || CAN(TEA)(s), choice: [
    { text: "Swap the Tea for Coffee.", hint: "Trade", when: CAN(TEA), steps: [SWAP(TEA, COFFEE), { say: "ines", text: "\"Coffee. Better. Hob Penhallow will cry. Tell him from me, no sugar.\"" }] },
    { text: "Swap the Coffee for Tea.", hint: "Trade", when: CAN(COFFEE), steps: [SWAP(COFFEE, TEA), { say: "ines", text: "\"Tea. You're a strange boy, filho. I like strange.\"" }] },
    { text: "Ask for the cheese back.", hint: "Trade", when: CAN(COFFEE), steps: [SWAP(COFFEE, CHEESE), { say: "ines", text: "She unpins it from the shutter. \"Fine. My toasties go naked again.\"" }] },
    { text: "Ask for the cheese back.", hint: "Trade", when: CAN(TEA), steps: [SWAP(TEA, CHEESE), { say: "ines", text: "She unpins it from the shutter. \"Fine. My toasties go naked again.\"" }] },
    { text: "\"No, I'm happy with it.\"", steps: [{ say: "ines", text: "\"Then go! Run! I'll watch from the terrace. Everybody runs past the terrace eventually.\"" }] }] },
  // anderes
  { when: (s) => IS(CAMERA)(s) || IS(GULLS)(s) || IS(RAT)(s), say: "ines", text: (s) => IS(RAT)(s) ? "\"A rat! On my terrace! Take it to Merrick before the health inspector sees it, filho.\"" : "\"No, no. I have everything I need except an afternoon off. You can't trade me one of those.\"" },
] });

// ═══════════ Greta, vor Holm Photographic ═══════════
scene("rl_tr_greta", { steps: [
  { when: (s) => !ON(s), end: true }, // nur während der Tauschkette (Merrick hat den Käse ausgegeben)
  MARK,
  { text: "Outside Holm Photographic, Greta Holm is holding a strip of negatives up to the harbor light, loupe in one eye." },
  { when: (s) => !MET_(s, "greta"), say: "greta", text: "\"Greta Holm. Film, prints, and every Academy class photo for forty years.\" She lowers the loupe. \"Rally. I'm photographing it. You'll want to look less out of breath.\"", alias: AL("greta") },
  { when: (s) => !MET_(s, "greta"), ...MEET("greta", "Margarethe \"Greta\" Holm") },
  { when: STUCK, choice: [STUCK_OPT, { text: "\"Never mind.\"" }] },
  { when: STUCK, end: true },
  { when: CAN(CHEESE), say: "greta", text: "She looks at your card. \"Cheese.\" Then, very nearly smiling: \"Say cheese.\"" },
  { when: CAN(CHEESE), say: "greta", text: "\"I'll trade you. I have a spare Cute Camera. A card nobody wants and everybody photographs.\"" },
  { when: CAN(CHEESE), choice: [
    { text: "Trade the Cute Cheese for the Cute Camera.", hint: "Trade", steps: [SWAP(CHEESE, CAMERA),
      { say: "greta", text: "\"Mm. Good. If nobody wants it, bring it back. Cameras are used to being returned.\"" },
      { say: "ashton", text: "\"Vance. I say this as someone who loves you. Nobody wants a Cute Camera.\"" }] },
    { text: "Keep the cheese.", steps: [{ say: "greta", text: "\"Mm. Wise. Or not. I'll know when the prints are dry.\"" }] }] },
  { when: TRADED, end: true },
  { when: CAN(CAMERA), say: "greta", text: "\"Back already.\" She doesn't sound surprised. Forty years of class photos; nothing surprises her. \"Want your cheese back?\"" },
  { when: CAN(CAMERA), choice: [
    { text: "Trade the Cute Camera back for the Cute Cheese.", hint: "Trade", steps: [SWAP(CAMERA, CHEESE), { say: "greta", text: "\"Cheese. Somebody up Main Street pins cards over her toastie press. That's all I'll say.\"" }] },
    { text: "Keep the camera.", steps: [{ say: "greta", text: "\"Keep it crooked. Like a horizon.\"" }] }] },
  { when: (s) => IS(COFFEE)(s) || IS(TEA)(s), say: "greta", text: "\"I don't drink it. Fixer is enough. But Hob Penhallow has been grumbling about coffee all week. Through my window. Every morning.\"" },
  { when: (s) => IS(GULLS)(s) || IS(RAT)(s), say: "greta", text: (s) => IS(RAT)(s) ? "\"A rat. Merrick will cry. I'd like to be there with a camera.\"" : "\"Gulls. Tamsin's Admiral will hate that card. He hates every gull who isn't him.\"" },
] });

// ═══════════ Hob, vor Penhallow's Tackle ═══════════
const HAGGLE = (s) => !!SS(s).haggle;
const PRICE = (s) => HAGGLE(s) ? 1 : 2;
// Auswahltext mit Preis zur Laufzeit (Getter wie RL.PICK; der Läufer liest .text direkt)
const PAY_OPT = (o) => { Object.defineProperty(o, "text", { enumerable: true, get: () => { let p = 2; try { p = PRICE(S); } catch (e) {} return "Pay " + p + " Rally Token" + (p === 1 ? "" : "s") + " for the Crying Seagulls."; } }); return o; };
scene("rl_tr_hob", { steps: [
  { when: (s) => !ON(s), end: true }, // nur während der Tauschkette (Merrick hat den Käse ausgegeben)
  { text: "In front of Penhallow's Tackle & Hardware, Hob is mending a lantern, cold pipe in his teeth. His glass eye watches the harbor. The other one watches you." },
  { when: (s) => !MET_(s, "hob"), say: "hob", text: "\"Rally! Ran the rally in '71. Found a whale. Not on the list. Didn't count.\" He taps the glass eye with the pipe stem. \"Hob Penhallow. This is Nelson.\"", alias: AL("hob") },
  { when: (s) => !MET_(s, "hob"), ...MEET("hob", "Hob Penhallow") },
  { when: (s) => !!SS(s).hob, say: "hob", text: "\"Nelson says the gulls are in good hands. Nelson's glass, mind. Nelson'd say that about anybody.\"" },
  { when: (s) => !!SS(s).hob, end: true },
  { when: (s) => !SS(s).hobSeen, say: "hob", text: "\"Something to trade, lad? I've a card of Crying Seagulls in the tin. Spare. Shows them to Tamsin's Admiral to make him jealous. Works every time.\"" },
  { when: (s) => !SS(s).hobSeen, say: "hob", text: "\"But I want something for it. Something I'm not allowed. Or two of those brass rally coins. My grandson collects them.\"" },
  { run: (s) => { SS(s).hobSeen = 1; } },
  { when: CAN(COFFEE), say: "hob", text: "He sees the card and takes the pipe out of his mouth. \"Is that Coffee? A card of it? The doctor took the real stuff off me. Nelson says a picture counts.\"" },
  { when: IS(CHEESE), say: "hob", text: "\"Cheese? Cheese is bait for rats, lad. Not for gulls. Not for me.\"" },
  { when: IS(TEA), say: "hob", text: "\"Tea. Tea's for when you're dying. I'm not dying. The doctor says I'm dying slower without coffee.\"" },
  { when: IS(CAMERA), say: "hob", text: "\"Put that away. Nelson doesn't like cameras. Nelson's shy.\"" },
  { choice: [
    { text: "Trade the Coffee for Crying Seagulls.", hint: "Trade", when: CAN(COFFEE), steps: [SWAP(COFFEE, GULLS), { run: (s) => { SS(s).hob = 1; } },
      { say: "hob", text: "He tucks the Coffee card into his oilskins over his heart. \"Don't tell Yusuf. Nelson won't.\"" }] },
    PAY_OPT({ hint: "Tokens", when: (s) => !IS(GULLS)(s) && RL.tokens(s) >= PRICE(s),
      steps: [{ run: (s) => { const z = SS(s), p = PRICE(s); z.paid = p; RL.addCard(s, GULLS, 1); z.item = GULLS; z.hob = 1; z.log = (z.log || []).concat([["tokens", GULLS]]); } },
        { run: (s) => { const p = SS(s).paid || 2; RL.st(s).tok = Math.max(0, (RL.st(s).tok || 0) - p); try { setTimeout(() => { try { toast("", "−" + p + " " + RL.TOKEN + (p === 1 ? "" : "s"), "For Hob's grandson. Crying Seagulls in your rally box."); sfx("ui_click", .35); sfx("draw", .45); } catch (e) {} }, 40); } catch (e) {} } },
        { say: "hob", text: "He bites the coin. \"Brass. Good. The boy'll be pleased.\" The Crying Seagulls card comes out of a tobacco tin, smelling faintly of herring." }] }),
    { text: "Let Ashton haggle.", hint: "Ashton", when: (s) => !HAGGLE(s) && !IS(GULLS)(s), steps: [
      { say: "ashton", text: "\"Two coins? For a card of birds?\" He lays a hand on his Spectral collar as if wounded there. \"Mr. Penhallow. I've seen your windows. You're a man of taste.\"" },
      { say: "hob", text: "A long look from the real eye. A longer one from Nelson. \"...One. Because you said Mister. Nobody's said Mister since '82.\"" },
      { run: (s) => { SS(s).haggle = 1; } },
      { say: "victoria", text: "\"I did not know that worked.\" Quietly, to you: \"I do not think it would work for me.\"" }] },
    STUCK_OPT,
    { text: "\"Not right now.\"", steps: [{ say: "hob", text: "\"Tide'll wait. Gulls won't. Gulls never wait.\"" }] }] },
] });

// ═══════════ Old Tamsin, Hafenbank ═══════════
scene("rl_tr_tamsin", { steps: [
  { when: (s) => !ON(s), end: true }, // nur während der Tauschkette (Merrick hat den Käse ausgegeben)
  MARK,
  { text: "Old Tamsin sits on the harbor bench inside her enormous oilskin coat. The Admiral stands on her shoulder. Under one pink foot, pinned to the oilskin, is a playing card." },
  { when: (s) => !MET_(s, "tamsin"), say: "tamsin", text: "\"Tamsin. Old Tamsin, they say, like there's a young one somewhere. This is the Admiral.\" The gull looks at your whole team with deep contempt.", alias: AL("tamsin") },
  { when: (s) => !MET_(s, "tamsin"), ...MEET("tamsin", "Old Tamsin") },
  { when: (s) => !SS(s).ash, say: "ashton", text: "\"Allow me, Vance.\" He bows to the bench. \"Madam. What a magnificent bird. What a magnificent card. Might I...\"" },
  { when: (s) => !SS(s).ash, text: "The Admiral leans forward and pecks the Spectral collar, once, precisely, where the embroidery is." },
  { when: (s) => !SS(s).ash, say: "ashton", text: "\"My COLLAR.\"" },
  { when: (s) => !SS(s).ash, say: "tamsin", text: "\"The Admiral's been wrong twice. That wasn't one of them.\"" },
  { when: (s) => !SS(s).ash, run: (s) => { SS(s).ash = 1; } },
  { when: STUCK, choice: [STUCK_OPT, { text: "\"Never mind.\"" }] },
  { when: STUCK, end: true },
  { when: (s) => !IS(RAT)(s) && !CAN(GULLS)(s), say: "tamsin", text: "\"The card? The Admiral brought it. The Admiral keeps it. Unless.\" She puffs the empty pipe. \"He'd like a picture of his people. Gulls. Crying, if you've got them. His people are always crying.\"" },
  { when: IS(CHEESE), say: "tamsin", text: "\"Cheese. The Admiral eats cheese. Not that cheese. Paper cheese is beneath him.\"" },
  { when: (s) => IS(COFFEE)(s) || IS(TEA)(s), say: "tamsin", text: "\"I don't drink. Not that. Hob might. Hob's got a card of gulls he waves at the Admiral every morning to make him jealous.\"" },
  { when: IS(CAMERA), say: "tamsin", text: "\"A camera.\" The Admiral turns his back on it. \"He's been photographed. He didn't care for the result.\"" },
  { when: CAN(GULLS), say: "tamsin", text: "The Admiral sees the Crying Seagulls card and goes very still. Then he lifts his foot off the playing card, like a gentleman stepping back from a duel." },
  { when: CAN(GULLS), choice: [
    { text: "Trade the Crying Seagulls for the Admiral's card.", hint: "Trade", steps: [SWAP(GULLS, RAT),
      { say: "tamsin", text: "\"Guardian Beast Shu. A rat. The Admiral found it under the night market tables.\" She tucks the gulls into her coat for him. \"He'll look at them all evening. Take it to whoever lost it.\"" },
      { say: "victoria", text: "\"Merrick did not lose it. But he will be very happy to find it.\"" }] },
    { text: "Keep the gulls for now.", steps: [{ say: "tamsin", text: "\"Suit yourself. The Admiral can wait. The Admiral has outwaited three harbor masters.\"" }] }] },
  { when: TRADED, end: true },
  { when: IS(RAT), say: "tamsin", text: (s) => (SS(s).log || []).some(x => x[1] === RAT) ? "\"Still here? Take the rat to the loud man. The Admiral's busy with his people.\"" : "\"You've got a rat already. Two rats is a plague.\"" },
] });
})(defineWorld, defineScene);
