<script>/* 96-trade.js */
// FERNHANDEL UND KARTENTAUSCH (Runde 7, Agent „Post“): Angebote „Karte A gegen Karte B“ an drei Stellen.
//   1. POST: „The Mainland Swap Sheet“ an Catis Schalter (Option „Ask about mainland trades“ in 96-mail.js). Sechs Sammler vom
//      Festland, jede Woche vier neue Angebote. Rowan schickt seine Kopie für 2 SC Porto ab; die Gegenkarte kommt mit der ersten
//      Fähre ab drei Tagen später zu Cati (STORY.post.send, Brief „packet“ mit einem Zettel des Sammlers).
//   2. BRETT: Zettel unter „Trade offers“ am Schwarzen Brett auf dem Campus (drei je Woche, Studierende) und am Aushang in der Stadt
//      (drei je Woche, Leute aus Port Mulligan) über den Haken von 96-jobs.js (STORY.jobs.board.extra). Jeder Zettel ist von einer
//      NAMENTLICHEN Figur unterschrieben (SIGN; Spielgestalter 8.12.2026: „Man findet Zettel mit Angeboten, unterzeichnet von einem
//      namentlichen Charakter. Mit diesem Wissen spricht man den Charakter an und vollzieht, sofern man die Karte hat, den Trade“).
//      Lesen merkt den Zettel vor (s.trade.seen, Notiz zur Figur); getauscht wird im Gespräch mit ihr („I saw your note on the
//      board.“, trade_b_<id>). Die Gegenkarte stammt aus ihrem Deck. Jeder Zettel hat einen Aushangtag (o.day): Erstsemester
//      hängen frühestens an Tag 3 etwas aus („An Tag 2 darf noch KEIN First-Year ein Trade-Offer gepostet haben“), höhere Jahrgänge
//      ab Tag 2. Es gibt kein „Uncommon House“: Häuser sind die Commons, Rare Hall und Spectral Tower.
//   3. MITSCHÜLER: „Want to trade cards?“ im Gespräch, sobald Rowan ihr Deck kennt (deck_known_<id>). Sie wollen eine Karte aus IHREM
//      Deck, die Rowan übrig hat, und geben eine Karte aus ihrem Deck; einmal je Woche und Person; Zuneigung +1 (beim ersten Tausch +2).
// Regeln: dieselbe Seltenheit hin und zurück („whatever copy you send is the copy you get back“), nur Common bis Spectral (Storm,
//   Stained und Umbra brauchen ein Motiv mit Maske). Getauscht wird nur eine ÜBRIGE Kopie: Besitz minus der höchsten Nutzung in
//   irgendeinem Deck (S.deck und S.decks, je Seltenheit nach deck.rar), es geht nie eine Kopie verloren, die ein Deck braucht.
//   Die Wahl der Kopie: Fenster mit Kartenbildern (io.fx("trade"), installiert beim Laden der Seite), sonst Auswahl im Text.
// Angebote: jede Woche neu (Saat s.vars.trade_seed + Woche), ungefähr die Hälfte will eine Karte, die Rowan gerade übrig hat;
//   die Gegenkarte ist möglichst eine, die er noch nicht besitzt.
// ZUSTAND: s.trade = { wk, off: { post: [], campus: [], town: [] }, done: { angebotId: Tag }, seen: { angebotId: Tag }, met: { id: n }, n, log: [[A, B, r, wo, Tag]] }.
// VARS: trade_seed, tr_offer (laufendes Angebot), tr_rar (gewählte Kopie). Keine Flags, keine Gegenstände.
// API: STORY.trade.offers(s, place), find(s, id), spare(s, name) → { total, by: { seltenheit: n } }, postOpen(s).
(function (world, scene) {
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text) => ({ say: id, text, alias: ALIAS(id) }), ME = (text) => ({ say: "rowan", text }), N = (text) => ({ text });
const ORD = ["common", "uncommon", "rare", "prismatic", "super", "storm", "spectral", "stained", "umbra"];
const OK_R = new Set(["common", "uncommon", "rare", "prismatic", "super", "spectral"]);
const LBL = { common: "Common", uncommon: "Uncommon", rare: "Rare", prismatic: "Prismatic", super: "Super Rare", storm: "Storm Rare", spectral: "Spectral", stained: "Stained Rare", umbra: "Umbra" };
const WK = (s) => Math.floor(((s.day || 1) - 1) / 7);
const hash = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = (Math.imul(h, 31) + str.charCodeAt(i)) >>> 0; return h; };
const rng = (seed) => { let x = (seed >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };

// ── Übrige Kopien (alle Decks beachten) ──
const CG = () => STORY.cardGift || {};
const ownedOf = (s) => s.owned || (CG().build ? CG().build(s).owned : {});
const decksOf = (s) => { const out = [], d0 = s.deck || (CG().build ? CG().build(s).deck : null); if (d0) out.push(d0);
  for (const d of s.decks || []) if (d && (!d0 || d.id !== d0.id)) out.push(d); return out; };
const useOf = (d, n) => {
  const tot = ((d.main || {})[n] || 0) + ((d.potions || {})[n] || 0) + ((d.heroes || []).indexOf(n) >= 0 ? 1 : 0), by = {}, rar = d.rar || {};
  for (const z of ["main", "potions"]) { const m = (rar[z] || {})[n]; if (m) for (const [r, k] of Object.entries(m)) by[r] = (by[r] || 0) + k; }
  const hi = (d.heroes || []).indexOf(n), hr = hi >= 0 && rar.heroes && rar.heroes[hi] ? rar.heroes[hi].hero : null;
  if (hr && hr !== "common") by[hr] = (by[hr] || 0) + 1;
  const nc = Object.values(by).reduce((a, b) => a + b, 0); by.common = Math.max(0, tot - nc); return { tot, by };
};
const spare = (s, n) => {
  const o = ownedOf(s)[n] || {}, total = Object.values(o).reduce((a, k) => a + (k > 0 ? k : 0), 0);
  let maxTot = 0; const maxBy = {};
  for (const d of decksOf(s)) { const u = useOf(d, n); maxTot = Math.max(maxTot, u.tot); for (const [r, k] of Object.entries(u.by)) maxBy[r] = Math.max(maxBy[r] || 0, k); }
  const any = total - maxTot, by = {}; if (any < 1) return { total: 0, by };
  for (const r of ORD) { const k = Math.min((o[r] || 0) - (maxBy[r] || 0), any); if (k > 0 && OK_R.has(r)) by[r] = k; }
  return { total: Object.keys(by).length ? any : 0, by };
};
const spareNames = (s) => Object.keys(ownedOf(s)).filter(n => spare(s, n).total > 0).sort();
const pool = () => { try { if (STORY.reward && STORY.reward.pool) return STORY.reward.pool(); } catch (e) {} return ["Fighting", "Attack", "Heal"]; };

// ── Wer bietet an ──
const COLLECTORS = [
  { k: "ashworth", who: "Mr. P. Ashworth", town: "Lindmouth", ad: "Gentleman collector, twenty-five years in the hobby, seeks", back: "\"With compliments. I trust the card arrives as described. Mine did. P. Ashworth (Mr.)\"" },
  { k: "tillybo", who: "Tilly and Bo", town: "Grayford", ad: "WE WANT (pleese)", back: "\"THANK YOU!!! Bo wanted to keep yours but I said a deal is a deal. From Tilly (and Bo).\"" },
  { k: "gullclub", who: "the Gull and Anchor Card Club", town: "Port Selby", ad: "Club secretary, on behalf of the members, wishes to acquire", back: "\"Received with thanks and minuted. The members voted to send this one in a double sleeve. Hon. Sec., G&A Card Club.\"" },
  { k: "reyes", who: "J. Reyes", town: "Hallow Mill", ad: "Night-shift player, slow replies, honest trades. Looking for", back: "\"Sorry it took a while. Nights. Good luck at the Academy, everyone here is jealous. J.\"" },
  { k: "agathe", who: "Sister Agathe", town: "St. Brennock's", ad: "For the convent's Thursday games, kindly offered in exchange:", back: "\"God bless, and thank you. The other sisters are going to be furious. Sr. A.\"" },
  { k: "lindqvist", who: "K. Lindqvist", town: "Northpoint", ad: "Grinding the ladder, need", back: "\"Trade received. If you're ever on the ladder at three in the morning, look for me. I'll be there. K.L.\"" },
];
// Unterschriften der Zettel (aus der Bibel, cast.CAST: Name, Jahrgang (0 = Stadt), Haus). Nur Figuren mit Deck; aushängen darf nur,
// wer eine Gesprächsszene hat (sonst könnte man den Tausch nicht abschließen).
const SIGN = {
  inya: ["Inya Bell", 1, "the Commons"],
  lilia: ["Lilia Mann", 4, "Spectral Tower"],
  willas: ["Willas Tann", 4, "Spectral Tower"],
  ashton: ["Ashton Beaumont-Lyle", 1, "Spectral Tower"],
  baylee: ["Baylee Halvorsen", 1, "the Commons"],
  jessica: ["Jessica Montclair", 1, "Spectral Tower"],
  georgie: ["Georgie Santa", 1, "Spectral Tower"],
  livvie: ["Livvie Thana", 1, "the Commons"],
  marit: ["Marit Solberg", 1, "Rare Hall"],
  nathan: ["Nathan Whisper", 1, "the Commons"],
  rana: ["Rana Marika", 1, "the Commons"],
  teobalt: ["Teobalt Fullington", 1, "Rare Hall"],
  viktor: ["Viktor Hale", 1, "the Commons"],
  noor: ["Noor Al-Sayed", 1, "Rare Hall"],
  pippa: ["Pippa Lund", 1, "Rare Hall"],
  sunny: ["Sunny Aldane", 1, "Rare Hall"],
  tomi: ["Tomi Reyes", 1, "the Commons"],
  gideon: ["Gideon Pryce", 1, "Spectral Tower"],
  brant: ["Brant Kessler", 2, "Rare Hall"],
  dom: ["Dominic Achterberg", 3, "Spectral Tower"],
  saoirse: ["Saoirse Flynn", 3, ""],
  kenji: ["Kenji Watanabe", 2, "Rare Hall"],
  priya: ["Priya Raman", 2, "Rare Hall"],
  octavia: ["Octavia Sterling", 4, "Spectral Tower"],
  bex: ["Bex Calloway", 2, "Rare Hall"],
  wren: ["Wren Ishikawa", 3, ""],
  felix: ["Felix Okoro", 2, "Rare Hall"],
  dex: ["Dex Quill", 0, ""],
  mika: ["Mika Tanabe", 0, ""],
  josie: ["Josie Hart", 0, ""],
  selene: ["Selene Vasquez", 0, ""],
  abel: ["Captain Abel Stroud", 0, ""],
  oru: ["Madame Oru", 0, ""],
  sammy: ["Sammy Counts", 1, "the Commons"],
  leona: ["Leona Helical", 1, "the Commons"],
  victoria: ["Victoria Capulet", 1, "Rare Hall"],
  ophelia: ["Ophelia Capulet", 2, "Rare Hall"],
  eberhart: ["Eberhart von Düsterwald", 1, "Rare Hall"],
  magnus: ["Magnus Prospero", 1, "Spectral Tower"],
  maisie: ["Maisie Voltage", 1, "the Commons"],
  mikoto: ["Mikoto Yamaguchi", 1, "Rare Hall"],
  fiona: ["Fiona Blackwood", 1, "the Commons"],
  freya: ["Freya Nordlicht", 1, "the Commons"],
  hedda: ["Hedda Njord", 1, "the Commons"],
  tobias: ["Tobias Crowe", 1, "the Commons"],
  ed: ["Ed Venture", 1, "the Commons"],
  eloise: ["Eloise Lafayette", 1, "Rare Hall"],
  trixie: ["Trixie Hollis", 1, "the Commons"],
  dmitri: ["Dmitri Volkov", 1, "the Commons"],
  rafa: ["Rafa Okonjo", 1, "Rare Hall"],
  cas: ["Cas Abernathy", 1, "Rare Hall"],
  junho: ["Park Jun-ho", 1, "Rare Hall"],
  anni: ["Anni Brandt", 1, "Spectral Tower"],
  lucas: ["Lucas Brennan", 3, "Rare Hall"],
  tariq: ["Tariq Aziz", 2, "Rare Hall"],
  sebastian: ["Sebastian Thorne", 3, "Spectral Tower"],
  imara: ["Imara Adeyemi", 3, "Rare Hall"],
  tavita: ["Tavita Leota", 4, "the Commons"],
  pilar: ["Pilar Estévez", 2, "Rare Hall"],
  thandi: ["Thandi Mokoena", 4, "Spectral Tower"],
  keoni: ["Keoni Kahale", 3, "the Commons"],
  zeynep: ["Zeynep Arslan", 3, "Rare Hall"],
  shirin: ["Shirin Daneshvar", 3, "Rare Hall"],
  baraka: ["Baraka Otieno", 4, "Spectral Tower"],
  cati: ["Cati Fagundes", 2, "the Commons"],
  gani: ["Gani Villaluz", 2, "Rare Hall"],
  branden: ["Branden Sunflower", 1, "Spectral Tower"],
  ines: ["Inês Carvalho", 0, ""],
  ravi: ["Ravi Menon", 0, ""],
  tinka: ["Tinka Horvath", 0, ""],
  hesper: ["Hesper Quigley", 0, ""],
  sal: ["Sal Benedetti", 0, ""],
  yusuf: ["Dr. Yusuf Aydın", 0, ""],
  dot: ["Dot Pryor", 0, ""],
  nell: ["Nell Fairweather", 0, ""],
  leo: ["Leo Ruiz", 0, ""],
  luz: ["Luz Ruiz", 0, ""],
  ezekiel: ["Ezekiel Marsh", 0, ""],
  juno: ["Juno Castellanos", 0, ""],
  ola: ["Ola Bergsland", 0, ""],
  tomasz: ["Ox Wierzbicki", 0, ""],
  hob: ["Hob Penhallow", 0, ""],
  bess: ["Bess Kalloway", 0, ""],
  constance: ["Constance Kalloway", 0, ""],
  imogen: ["Imogen Ashby", 0, ""],
  fergus: ["Fergus Mallory", 0, ""],
  gus: ["Gus Pallino", 0, ""],
  wynn: ["Wynn Achterberg", 0, ""],
  enzo: ["Enzo Bassi", 0, ""],
  hamish: ["Hamish Rourke", 0, ""],
  laszlo: ["László Vrba", 0, ""],
  greta: ["Greta Holm", 0, ""],
  marisol: ["Marisol Ortega", 0, ""],
  bray: ["Rev. Lorcan Bray", 0, ""],
  dorrit: ["Dorrit Ames", 0, ""],
  merrick: ["Merrick Sloane", 0, ""],
  maeve: ["Maeve Tolland", 0, ""],
  vigo: ["Vigo Stahl", 0, ""],
  dunstan: ["Dunstan Keel", 0, ""],
  kerensa: ["Kerensa Voss", 0, ""],
  jory: ["Jory Penhallow", 0, ""],
  edda: ["Edda Vossberg", 0, ""],
  finnian: ["Finnian Roe", 0, ""],
  odhran: ["Odhran Vail", 0, ""],
  petra: ["Petra Nyqvist", 0, ""],
  wilf: ["Wilf Kettering", 0, ""],
  xavi: ["Xavi Montes", 0, ""],
  ansel: ["Ansel Pruitt", 0, ""],
  hattie: ["Hattie Tuttle", 0, ""]
};
// Wortlaut des Zettels in der Stimme dessen, der ihn unterschreibt (ohne Eintrag: „Same rarity both ways. Find me.“)
const SIGN_SAY = {
  inya: "Same rarity. I'll be done in two minutes. Bring a sleeve.",
  lilia: "Same rarity. Weekdays. I'm quick.",
  willas: "Same rarity, no messing. Shout, I'll hear you.",
  ashton: "A gentleman's exchange. Same rarity. I am generally to be found near a mirror.",
  baylee: "Same rarity. No rush.",
  jessica: "One card of equal rarity. I do not negotiate; I receive.",
  georgie: "Only if you want to! Same rarity. Sorry about the tack.",
  livvie: "Same rarity. I've checked the going price on both. It's fair. It's two coins in your favor.",
  marit: "A SWAP! In TWO ACTS! Same rarity! Bring your best face!",
  nathan: "SAME RARITY!! I'm the one with the loud voice!!",
  rana: "Same rarity. Don't make it a whole thing.",
  teobalt: "Same rarity. Available between items two and three of any day.",
  viktor: "Same rarity. I'll be outside.",
  noor: "Same rarity, both cards inspected by both parties. This is not a contract. It is very nearly one.",
  pippa: "Same rarity! It's for a photo. I'll give it a good home after.",
  sunny: "Same rarity, no dramas. Try the pool. Try the sea. Try the pool again.",
  tomi: "Same rarity, no fee, first and last time I write that down.",
  gideon: "Same rarity. Gloves available on request.",
  brant: "Same rarity. You know where I sit.",
  dom: "Equal rarity. Expected value: zero, for both of us. This is not a complaint.",
  saoirse: "Same rarity, whenever you're passing. I'll be sitting down.",
  kenji: "Same rarity. Catch me between queues. You get four minutes.",
  priya: "Same rarity! Meet you on a run? I'll slow down.",
  octavia: "Same rarity. Appointments not required. Clean hands are.",
  bex: "BREAKING: same rarity, no spoilers. Sources say I'm in the studio.",
  wren: "Same rarity. The back of the card is more interesting. I'll show you.",
  felix: "Same rarity. I only want it for the green.",
  dex: "Same rarity. Counter's open. Don't tell me what it's worth. I know what it's worth.",
  mika: "Same rarity. You won't beat me for it.",
  josie: "Same rarity. Ask at the bar. You're not in trouble.",
  selene: "Same rarity, honey. Come in, sit down, breathe out, trade.",
  abel: "Same rarity. Find me aboard. Mind the step.",
  oru: "Same rarity. You were going to read this.",
  sammy: "THE EXCHANGE. Same rarity. Come alone. Or with a friend, that's fine too.",
  leona: "Same rarity. You'll know why you want it when you hold it.",
  victoria: "Same rarity. I am at the fountain at four. I shall have it with me.",
  ophelia: "Same rarity. Leave a note. I will find you.",
  eberhart: "Same rarity. Avenue, evenings. Punctually.",
  magnus: "Same rarity. Bring the card. I have already brought mine.",
  maisie: "Same rarity, love. Mine's got a bit of solder on the sleeve, not on the card.",
  mikoto: "Same rarity! If it's a bad time, that's all right! Sorry! I'll be near a wall!",
  fiona: "One card for another. Nothing is ever really given up. Same rarity.",
  freya: "Same rarity. Come to the wall. Bring a scarf.",
  hedda: "Same rarity. This note is printed on the back of a leaflet. Read the leaflet.",
  tobias: "Same rarity. Porch, bungalow six. I ain't nicked it.",
  ed: "SAME RARITY! Is trading dangerous? Let's find out!",
  eloise: "Same rarity. If I've forgotten who you are, show me this. It's my handwriting.",
  trixie: "Same rarity! There was a ladybug on this note when I pinned it! Is she still there?",
  dmitri: "Same rarity. After dark.",
  rafa: "Same rarity. Come hungry.",
  cas: "And it's an even swap, folks, same rarity! Off air: thank you for reading this.",
  junho: "Same rarity. Version 1.2 of this note. Fixed: a comma.",
  anni: "Equal rarity. Condition: as stated. Please read the statement.",
  lucas: "Same rarity. No hurry, and no hard feelings if you'd rather keep it.",
  tariq: "Same rarity. Mine comes with its history, two pages, if you'd like it.",
  sebastian: "Same rarity. Let's do this properly: a table, two cards, one handshake.",
  imara: "Same rarity. The columns balance. I checked twice.",
  tavita: "Same rarity, bro. Any time before ten. After ten, go to bed.",
  pilar: "Same rarity! There's a sticker in it for you!",
  thandi: "Same rarity. Good for you, good for me, good for the deck.",
  keoni: "Same rarity, ya? I'm under something, prob'ly. Call out.",
  zeynep: "Same rarity. In ink, so it stands.",
  shirin: "Same rarity, azizam. I'll explain what it does. You can't stop me.",
  baraka: "Same rarity. Come and tell me who you are, and we'll trade.",
  cati: "Same rarity. I haven't read your card. I've read everything else.",
  gani: "Same rarity. Look up. I'm probably on the ladder.",
  branden: "SAME RARITY! From a CHAMPION! Two-time! It's basically SIGNED!",
  ines: "Same rarity, filho. The trade is one minute. The coffee is ten.",
  ravi: "Same rarity. You didn't read this. Destroy after reading.",
  tinka: "Same rarity. Aurèle says no notes on boards. That's why it's on a board.",
  hesper: "Same rarity. This is 200-gram cotton stock, by the way. Please feel it.",
  sal: "Same rarity! You trade while you wait! Bring courage!",
  yusuf: "Same rarity, precisely. Not suitable for hesitation.",
  dot: "Form 11: exchange of like for like. Same rarity. Fill in the back.",
  nell: "Same rarity. I didn't find it. I actually own this one.",
  leo: "SAME RARITY! We're at the— (ask Luz)",
  luz: "—arcade! Same rarity! Leo wrote half of this!",
  ezekiel: "Same rarity. Its last owner would not mind. I asked.",
  juno: "Same rarity. That's the rule. For once it's a good one.",
  ola: "Same rarity. La la la, I'm on the corner with the guitar…",
  tomasz: "SAME RARITY! ONE LOT! GOING! Come before the fish does!",
  hob: "Same rarity. Card once belonged to a mermaid. Forty percent.",
  bess: "Same rarity, dear. Constance says it isn't. It is.",
  constance: "Same rarity.",
  imogen: "Same rarity. Before six. Shut the door behind you.",
  fergus: "Same rarity! There's a story comes with it, and a pint of ginger beer to sit under it!",
  gus: "Same rarity. She's a lovely card. The answer to the riddle on the back of this is 'trade'.",
  wynn: "Same rarity. Expected gain: nil. Please come anyway.",
  enzo: "Same rarity. Don't ask where it's from. It's from my table.",
  hamish: "Same rarity, and a wee drink on the side. Watch the glass.",
  laszlo: "A small, friendly exchange. Same rarity. Nothing at stake. This time.",
  greta: "Same rarity. Hold it by the edges.",
  marisol: "Same rarity. Not with broth on your fingers.",
  bray: "Same rarity. After Evensong, or during, if you're quiet.",
  dorrit: "Same rarity. Clean hands, please, and say thank you to each other.",
  merrick: "SAME RARITY, my friends, a fair swap at a fair stall, come one, come one at a time!",
  maeve: "Same rarity. House rules. It goes on the slate.",
  vigo: "Hm. Same rarity. Come when the hammer stops.",
  dunstan: "Same rarity. No rush. Card's not going to warp.",
  kerensa: "Same rarity. Weighs the same as well. I checked.",
  jory: "Same rarity. Crate by the boathouse. I'll be on it.",
  edda: "Same rarity. Walk up slowly.",
  finnian: "Same rarity! I'm grand to come down to you, no need to come up near the hives at all!",
  odhran: "Same rarity. End of the breakwater. Any time these next forty years.",
  petra: "One card for one card of equal rarity. In person, in office hours, in ink.",
  wilf: "Same rarity, young'un. Wave from any road.",
  xavi: "Same rarity! I'll throw in a spoon of whatever nobody's ordering!",
  ansel: "Same rarity. If the wind's up, wait.",
  hattie: "Same rarity. If a crow's got hold of this note, that's Pecksniff. Take it off him.",
};
let talkers = null;
const canTalk = (id) => { if (!talkers) { talkers = new Set(); for (const k of Object.keys(STORY.scenes || {})) { const m = /^talk_([a-z]+)_/.exec(k); if (m) talkers.add(m[1]); } } return talkers.has(id); };
const deckNames = (id) => (CG().names ? CG().names(id) : []).filter(n => n);
const signers = (place) => Object.keys(SIGN).filter(id => (place === "town" ? SIGN[id][1] === 0 : SIGN[id][1] > 0) && canTalk(id) && deckNames(id).length > 1);
const signOf = (id) => { const g = SIGN[id]; return g ? g[0] + (g[2] ? ", " + g[2] : "") : id; };
const STUDENTS = new Set("inya willas ashton baylee jessica georgie livvie marit nathan rana teobalt viktor noor pippa sunny tomi gideon brant dom saoirse kenji priya octavia bex wren felix sammy leona victoria ophelia eberhart magnus maisie mikoto fiona freya hedda tobias ed eloise trixie dmitri rafa cas junho anni lucas tariq sebastian imara tavita pilar thandi keoni zeynep shirin baraka gani branden".split(" "));

// ── Angebote erzeugen (wöchentlich, fest je Spielstand) ──
const TR = (s) => { const t = (s.trade = s.trade || {}); t.off = t.off || {}; t.done = t.done || {}; t.met = t.met || {}; t.n = t.n || 0; t.log = t.log || []; return t; };
const seed = (s) => { if (s.vars.trade_seed == null) s.vars.trade_seed = Math.floor(Math.random() * 1e9); return s.vars.trade_seed; };
function gen(s, place, k) {
  const R = rng(hash(place + "|" + WK(s) + "|" + seed(s))), P = pool(), sp = spareNames(s), own = ownedOf(s), out = [];
  const pk = (a) => a[Math.floor(R() * a.length)];
  for (let i = 0; i < k; i++) {
    let want = (i % 2 === 0 && sp.length) ? pk(sp) : pk(P);
    const fresh = P.filter(n => !own[n] && n !== want);
    let give = fresh.length ? pk(fresh) : pk(P); if (give === want) give = pk(P);
    if (!want || !give || give === want || out.some(o => o.want === want)) continue;
    const o = { id: place.charAt(0) + WK(s) + "_" + i, place, want, give };
    if (place === "post") { const c = COLLECTORS[Math.floor(R() * COLLECTORS.length)]; o.who = c.who; o.town = c.town; o.c = c.k; }
    else {
      // unterschrieben von einer Figur, die noch keinen Zettel dieser Woche hat; ihre Karte stammt aus ihrem Deck
      // der erste Zettel der Woche hängt schon am zweiten Tag (Campus: von einem höheren Jahrgang), die übrigen am zweiten bis vierten
      let ids = signers(place).filter(id => !out.some(x => x.npc === id)); if (i === 0 && place !== "town") ids = ids.filter(id => SIGN[id][1] > 1);
      if (!ids.length) continue;
      const id = pk(ids), mine = deckNames(id).filter(n => n !== want), news = mine.filter(n => !own[n]);
      o.give = news.length ? pk(news) : mine.length ? pk(mine) : give; if (o.give === want) continue;
      o.npc = id; o.who = SIGN[id][0];
      const d0 = WK(s) * 7 + 2 + (i === 0 ? 0 : Math.floor(R() * 3));         // Aushang: zweiter bis vierter Tag der Woche
      o.day = Math.max(d0, SIGN[id][1] === 1 ? 3 : 2);                         // Erstsemester frühestens an Tag 3
    }
    out.push(o);
  }
  return out;
}
function genClass(s, id) {
  const names = (CG().names ? CG().names(id) : []).filter(n => n), own = ownedOf(s), R = rng(hash("k|" + id + "|" + WK(s) + "|" + seed(s)));
  const want = names.filter(n => spare(s, n).total > 0); if (!want.length) return null;
  const a = want[Math.floor(R() * want.length)], gives = names.filter(n => n !== a && !own[n]), g2 = gives.length ? gives : names.filter(n => n !== a);
  if (!g2.length) return null;
  return { id: "k_" + id + "_" + WK(s), place: "cls", npc: id, want: a, give: g2[Math.floor(R() * g2.length)] };
}
const ensure = (s) => { const t = TR(s); t.seen = t.seen || {};
  if (t.wk !== WK(s)) { t.wk = WK(s); t.off = { post: gen(s, "post", 4), campus: gen(s, "campus", 3), town: gen(s, "town", 3) }; t.cls = {}; }
  // alte Spielstände: Zettel ohne Unterschrift (anonym, „Uncommon House“) durch unterschriebene ersetzen
  for (const pl of ["campus", "town"]) if ((t.off[pl] || []).some(o => !o.npc)) t.off[pl] = gen(s, pl, 3);
  return t; };
const offers = (s, place) => (ensure(s).off[place] || []).filter(o => !TR(s).done[o.id] && (o.day || 0) <= (s.day || 1));
// Zettel, den Rowan gelesen hat und den die Figur noch offen hat
const boardOffer = (s, id) => { const t = ensure(s); for (const pl of ["campus", "town"]) for (const o of offers(s, pl)) if (o.npc === id && t.seen[o.id]) return o; return null; };
// Anbieten nur, wenn Rowan die gesuchte Karte gerade frei besitzt (außerhalb seiner Decks) — Spielgestalter 14.12.2026: sonst fängt
// man den Tausch an, hört „steckt in einem Deck“ und fliegt wieder raus. Gilt für Mitschüler, Zettel-Schreiber und das Swap Sheet.
const canGive = (s, o) => !!o && spare(s, o.want).total > 0;
const clsOffer = (s, id) => { const t = ensure(s); if (!(id in t.cls)) t.cls[id] = genClass(s, id); const o = t.cls[id]; return o && !t.done[o.id] ? o : null; };
const find = (s, oid) => { const t = ensure(s); for (const L of Object.values(t.off)) for (const o of L || []) if (o.id === oid) return o; for (const o of Object.values(t.cls || {})) if (o && o.id === oid) return o; return null; };
const curO = (s) => find(s, (s.vars || {}).tr_offer);

const T = STORY.trade = STORY.trade || {};
Object.assign(T, { offers, find, spare, spareNames, clsOffer, boardOffer, postOpen: (s) => (s.day || 1) >= 2, LBL, OK_R, COLLECTORS, SIGN });

// ── Der Tausch selbst ──
const UI = () => typeof window !== "undefined" && !!window.PPTradeUI;
const label = (o) => (o.place === "post" ? o.who + ", " + o.town : o.place === "cls" ? "[[" + o.npc + "|them]]" : o.who);
// Die Übergabe, der Reihe nach (Zähler der abgeschlossenen Tauschgeschäfte)
const HANDS = ["You swap cards, both of you checking the rarity twice.", "Two cards change hands. For a moment you are both holding both of them.", "You trade face down, turn them over together, and nod.",
  "The cards go across, and you each check a corner and pretend you weren't checking.", "Your old card is gone before you've had time to miss it, and the new one is still warm from somebody's pocket."];
scene("trade_do", { steps: [
  { run: (s) => { delete s.vars.tr_rar; } },
  { when: (s) => !curO(s), text: "The offer has been crossed out. Somebody got there first." },
  { when: (s) => !curO(s), end: true },
  { text: (s) => { const o = curO(s); return (o.place === "post" ? "On the sheet, from " + o.who + " in " + o.town + ": your " : o.npc ? "Your " : "On the slip, from " + o.who + ": your ") + o.want + " for their " + o.give + ". Same rarity both ways: whatever copy you send is the copy you get back."; } },
  { when: (s) => spare(s, curO(s).want).total < 1, text: (s) => "You don't have a spare " + curO(s).want + ". Every copy you own is in one of your decks, and they stay there." },
  { when: (s) => spare(s, curO(s).want).total < 1, end: true },
  { when: (s) => curO(s).place === "post" && (s.coins || 0) < 2, text: "Postage to the mainland is two coins, and you don't have two coins." },
  { when: (s) => curO(s).place === "post" && (s.coins || 0) < 2, end: true },
  { when: UI, fx: "trade" },
  { when: (s) => !UI(), prompt: "Which copy do you trade?", choice: ORD.filter(r => OK_R.has(r)).map(r => ({ text: "The " + LBL[r] + " copy.", when: (s) => !!curO(s) && (spare(s, curO(s).want).by[r] || 0) > 0, steps: [{ set: { tr_rar: r } }] }))
    .concat([{ text: "Keep my cards." }]) },
  { when: (s) => !s.vars.tr_rar || !((spare(s, curO(s).want).by || {})[s.vars.tr_rar] > 0), run: (s) => { delete s.vars.tr_rar; } },
  { when: (s) => !s.vars.tr_rar, text: "You slide the card back into the box. Not this one." },
  { when: (s) => !s.vars.tr_rar, end: true },
  // Kopie A abgeben (aus der Sammlung, nie aus einem Deck), B bekommen
  { run: (s) => {
    const o = curO(s), r = s.vars.tr_rar, t = TR(s);
    if (!s.owned || !s.deck) { const b = CG().build ? CG().build(s) : { owned: {}, deck: null }; if (!s.owned) s.owned = b.owned; if (!s.deck && b.deck) s.deck = b.deck; }
    const own = s.owned[o.want] = s.owned[o.want] || {}; own[r] = Math.max(0, (own[r] || 0) - 1); if (!own[r]) delete own[r]; if (!Object.keys(own).length) delete s.owned[o.want];
    if (s.collection && s.collection[o.want]) { s.collection[o.want] = Math.max(0, s.collection[o.want] - 1); if (!s.collection[o.want]) delete s.collection[o.want]; }
    t.done[o.id] = s.day; t.n++; t.log.push([o.want, o.give, r, o.npc || o.place, s.day]); if (t.log.length > 60) t.log.shift();
    if (o.place === "post" && STORY.post && STORY.post.send) {
      const c = COLLECTORS.find(x => x.k === o.c) || COLLECTORS[0], P = STORY.post;
      P.send(s, { type: "trade", kind: "packet", at: P.nextFerry(s.day + 3), title: "from " + o.who + ", " + o.town, lines: [c.back, "Inside, in two sleeves: " + o.give + ", " + LBL[r] + ", exactly as promised."], card: [o.give, r] });
    }
  } },
  { when: (s) => curO(s).place === "post", coins: -2 },
  { when: (s) => curO(s).place === "post", say: "cati", text: (s) => "Cati weighs the padded envelope, writes the grams down, and drops it in the mainland sack. \"Two coins. " + curO(s).who + " gets it off the next boat. Theirs comes back on one after that, if they're honest.\" She glances at the address. \"" + curO(s).town + ". They're usually honest in " + curO(s).town + ".\"" },
  { when: (s) => curO(s).place === "post", ...LEARN("cati_7") },
  { when: (s) => curO(s).place !== "post", text: (s) => curO(s).place === "cls" ? HANDS[TR(s).n % HANDS.length] : curO(s).npc ? HANDS[TR(s).n % HANDS.length] + " The note on the board can come down." : "The trade is done in the time it takes to tear off a tab: their card in a sleeve, pinned to the board with your name on it by the afternoon." },
  { when: (s) => curO(s).place !== "post", cards: (s) => [[curO(s).give, 1, s.vars.tr_rar]] },
  { when: (s) => !!curO(s).npc, run: (s, io) => { const id = curO(s).npc, t = TR(s), first = !t.met[id]; t.met[id] = (t.met[id] || 0) + 1; const n = first ? 2 : 1; if (STORY.ladder) STORY.ladder.grow(s, id, "trade");
    s.vars["aff_" + id] = (s.vars["aff_" + id] || 0) + n; if (io && io.popup) io.popup({ type: "aff", id, n, why: first ? "Your first card trade" : "A fair trade" }); } },
  { time: 5 }
] });

// ── Post: das Swap Sheet bei Cati ──
const cur = () => (typeof S !== "undefined" && S ? S : null);
const optOf = (o, back) => ({ when: (s) => canGive(s, o), text: o.want + " for " + o.give + " (" + (o.place === "post" ? o.who + ", " + o.town : o.who) + ")", hint: "Trade",
  steps: [{ run: (s) => { s.vars.tr_offer = o.id; } }, { scene: "trade_do" }], goto: back });
scene("trade_post", { steps: [
  { when: (s) => !s.flags.trade_sheet_seen, say: "cati", text: "\"The Mainland Swap Sheet.\" She unhooks a mimeographed page from a nail behind the counter. \"Comes with the Saturday boat. Collectors on the mainland who'd give a kidney for a card from Caldera Key. You send yours, they send theirs, I weigh both.\"" },
  { when: (s) => !s.flags.trade_sheet_seen, say: "cati", text: "\"Same rarity both ways, that's the sheet's rule. And nobody's ever cheated on it, which is more than I can say for net-whist.\"" },
  { when: (s) => !s.flags.trade_sheet_seen, ...LEARN("cati_4") },
  { flag: "trade_sheet_seen" },
  { text: (s) => { const L = offers(s, "post"); return L.length ? "This week's sheet has " + WORDS(L.length) + " offer" + (L.length === 1 ? "" : "s") + " still open. Postage is two coins." : "Every offer on this week's sheet has been crossed out. A new sheet comes on Monday's sorting."; } },
  { label: "m" },
  { prompt: "The Mainland Swap Sheet:", get choice() { const s = cur(); return (s ? offers(s, "post") : []).map(o => optOf(o, "m")).concat([{ text: "Hand the sheet back." }]); } }
] });

// ── Brett (96-jobs.js: STORY.jobs.board.extra) ──
STORY.jobs = STORY.jobs || {}; STORY.jobs.board = STORY.jobs.board || {}; STORY.jobs.board.extra = STORY.jobs.board.extra || [];
const dot = (n) => /[.!?]$/.test(n) ? n : n + ".";   // Satzende nach einem Kartennamen („REVENGE!!!“ braucht keinen Punkt mehr)
// Lesen merkt den Zettel vor (seen) und schreibt eine Notiz zur Figur; getauscht wird im Gespräch mit ihr (trade_b_<id>).
STORY.jobs.board.extra.push((s, where) => offers(s, where === "town" ? "town" : "campus").filter(o => o.npc).map(o => ({ id: o.id, hint: TR(s).seen[o.id] ? "Read" : "Trade",
  title: "\"WANTED: " + dot(o.want) + " Will swap " + dot(o.give) + "\"",
  text: "A white card pinned with a red tack. \"" + (SIGN_SAY[o.npc] || "Same rarity both ways. Find me.") + "\" Signed: " + signOf(o.npc) + ".",
  steps: [{ run: (s2) => { ensure(s2).seen[o.id] = s2.day; } },
    NOTE(o.npc, "Note on the " + (where === "town" ? "town" : "campus") + " board: " + o.want + " wanted, " + o.give + " offered (same rarity)."),
    { when: (s2) => spare(s2, o.want).total > 0, text: "You have a spare " + dot(o.want) + " All that's left is to find " + o.who + " and ask." },
    { when: (s2) => spare(s2, o.want).total < 1, text: "You haven't got a spare " + dot(o.want) + " Every copy you own is in a deck, if you own one at all." }] })));

// ── Mitschüler ──
STORY.talkExtra = STORY.talkExtra || [];
const LINES = [
  ["\"Trade? Yeah, go on. I'd give you my", "for your", "copy. Same rarity, straight swap.\""],
  ["\"Funny you ask. I was hoping somebody had a spare", "and I've got a", "you haven't got. Same rarity?\""],
  ["\"I'll trade. You've got one", "I want, and my", "is doing nothing in my binder. Same rarity, no takebacks.\""],
];
// Eigene Zeilen je Mitschüler (Spielgestalter 7.12.2026: „jeder NPC soll einen eigenen Dialog haben, wenn man den Trade vollendet“):
// offer mit {want} (Rowans Karte) und {give} (ihre Karte), done nach dem Tausch. Fehlt ein Eintrag, gelten LINES und die alte Schlusszeile.
// Kein Satz darf eine längere gemeinsame Vorgeschichte voraussetzen: Tauschen geht ab Tag 2.
const TLINES = {
  "inya": {"offer": "\"Your {want} for my {give}. Same rarity. I did the math, it's fair, stop looking at me like that.\"", "done": "\"Done. Don't get attached to the {give}. Rabbits don't get attached to burrows. They just dig a better one.\""},
  "willas": {"offer": "\"Go on, then. Your {want}, my {give}, same rarity, and don't haggle or I'll lose my temper and give you the lot.\"", "done": "\"There. Not so hard, was it, you absolute teaspoon?\" A pause. \"That was friendly. I meant that friendly.\""},
  "ashton": {"offer": "\"I'll be generous, old thing: my {give} for your {want}, same rarity, and you may tell people I was charming about it.\"", "done": "\"Splendid. The {want} goes straight into the smog, where it will do dreadful things to people with nicer decks than yours.\""},
  "baylee": {"offer": "He thinks about it for a while. \"Your {want}. For my {give}. Same rarity.\" Another pause. \"Seems square.\"", "done": "\"Good trade.\" He tucks the {want} into his box like an egg he doesn't want to crack. \"Thanks.\""},
  "jessica": {"offer": "\"I should like your {want}, and I'm prepared to part with my {give} for it. The same rarity, naturally. I don't haggle.\"", "done": "\"How lovely. Thank you for not making me ask twice.\""},
  "georgie": {"offer": "\"Um. If it's all right — your {want}? I have a {give}. It's the same rarity, I checked twice. You don't have to.\"", "done": "\"Thank you. The {want} goes in the front sleeve, next to Ember. She'll guard it.\" A small pause. \"She's a plush. I know.\""},
  "livvie": {"offer": "\"Quick thing — your {want} for my {give}. Same rarity, so nobody's out a coin. I did the sums.\"", "done": "\"Good. First trade this week I didn't lose money on.\" A small sideways look. \"Don't tell Tomi the rarity.\""},
  "marit": {"offer": "\"Behold, a bargain! Your {want} for my {give}, rarity for rarity, a fair exchange between artists.\" Quieter: \"It's a good deal, honestly.\"", "done": "\"And the {give} exits stage left, to thunderous applause!\" Then, in her ordinary voice: \"Look after it. I'm sentimental about odd things.\""},
  "nathan": {"offer": "\"Trade! Yes! Your {want}, my {give}, same rarity, done. It's better for you, no offense. Or for me. One of us.\"", "done": "\"Ha! My old guys are gonna argue about the {want} all night. That's a compliment. To the card, not you.\""},
  "rana": {"offer": "\"Your {want}. My {give}. Same rarity. Yes or no?\"", "done": "\"Fine. Good.\" She is already slotting the {want} between two bugs. \"It chains off the ants. Not that you asked. Whatever.\""},
  "teobalt": {"offer": "\"Three things. One: I'd like your {want}. Two: I offer my {give}. Three: same rarity, as the rules require.\"", "done": "\"Excellent. I'll log it: date, cards, rarity. Purely for the record. You may request a copy of the record.\""},
  "viktor": {"offer": "\"Your {want}. I'd give the {give} for it. Same rarity.\" A long pause. \"Found that one under a jetty. It wants to move on.\"", "done": "\"Mm.\" He turns the {want} over twice. \"Man in Gull Reach traded his whole binder for one card, '04. They found the binder.\""},
  "noor": {"offer": "\"I would propose your {want} for my {give}. Same rarity, as the trade rules require, so neither of us has grounds to appeal.\"", "done": "\"Then it is settled, and fairly. To be precise, it was settled the moment you let go of the card.\""},
  "pippa": {"offer": "\"Ooh, okay: your {want} for my {give}? Same rarity, I promise, I checked it under the lamp.\"", "done": "\"Hang on — don't move — okay. Got it. You, holding my {give} like it might bite. That one's going on the wall.\""},
  "sunny": {"offer": "\"Swap? Your {want} for my {give}, same rarity, no dramas. Shake on it.\"", "done": "\"Sorted! The {want} is gonna slide all over the place. Nice doing business with you, wildcard.\""},
  "tomi": {"offer": "\"Now we're talking. Your {want}, my {give}, same rarity, straight across. Friend price, which is the price.\"", "done": "\"Pleasure doing business. Don't tell anyone what I gave you for it. They'll all want the same deal, and they can't have it.\""},
  "gideon": {"offer": "\"I find myself wanting your {want}. My {give} in exchange; same rarity, of course. One does like things tidy.\"", "done": "\"How resourceful. I'll remember who had a spare {want}, and where he kept it.\""},
  "brant": {"offer": "\"Your {want}. I'll even give you my {give} for it, same rarity. See? I can be nice. Relax.\"", "done": "\"Look at you. A proper trade, and nothing missing from the binder.\" He grins a beat too early. \"Relax, it's a joke.\""},
  "dom": {"offer": "\"By my count your {want} improves my list by four percent. I offer my {give}; same rarity. That is a fair price.\"", "done": "\"Objectively a fair trade. You lost nothing on the rarity, which is more than most first-years manage.\""},
  "saoirse": {"offer": "\"Ah, go on, pet. Your {want} for my {give}, same rarity. I'll not even pretend I'm robbing you.\"", "done": "\"Lovely. That {want} will be down at the bottom of the sea with the rest of them by tonight.\""},
  "kenji": {"offer": "\"Quick. Your {want} for my {give}, same rarity. My list's at sixty-one percent without it. Yes?\"", "done": "\"Cool. Testing it next queue. If the {want} breaks something, you heard it here first. GG.\""},
  "priya": {"offer": "\"I'd like your {want}. I can give you my {give}, same rarity. That's fair both ways.\"", "done": "She slides the {want} into a sleeve, straight and level. \"Fair. Thank you.\""},
  "octavia": {"offer": "\"Your {want}, my {give}, same rarity. It's an efficient trade, and I don't have time for the other kind.\"", "done": "\"Noted. You'll find the {give} does exactly what it says. Mine always do.\""},
  "bex": {"offer": "\"BREAKING: I want your {want}. You get my {give}, same rarity, and I keep it off the stream. Deal of the century.\"", "done": "\"And that's the trade of the day, folks. Storm boy walks off with the {give}. Back after the break.\""},
  "wren": {"offer": "\"Hm. Hmm. Your {want}... for my {give}? Same rarity. I want to see where the strings go on it.\"", "done": "\"Thank you.\" She is already holding the {want} up to the light. \"Oh, there's a hinge in this. Look. No, go, I'll lose the thread.\""},
  "felix": {"offer": "\"Trade you my {give} for your {want}? Same rarity. Mostly I want to stare at the art for a while.\"", "done": "\"Thanks. Tell me later what color the {give} turns when you play it. Not what it does. The color.\""},
  "sammy": {"offer": "\"Your {want}. I will take it... in exchange for my {give}. Same rarity.\" A beat. \"That sounded ominous. It's a normal trade.\"", "done": "\"It is done. The {want} belongs to the darkness now.\" He checks your face. \"I mean my binder. It's a nice binder.\""},
  "leona": {"offer": "\"Would you trade your {want} for my {give}? Same rarity. It seems fair to me.\"", "done": "\"Thank you.\" She puts the {want} away so neatly you lose track of which pocket. \"That one was yours a minute ago.\""},
  "victoria": {"offer": "\"I should like your {want}, for the picture. You may have my {give}, which is the same rarity and has a very fine sky.\"", "done": "\"Thank you. A lady does not gloat over a trade, so I shall only look at it a little.\" She looks at it for some time."},
  "ophelia": {"offer": "\"Your {want} for my {give}. Same rarity. I need it for the turn that ends the game.\"", "done": "\"Good. One card closer to the turn.\" A pause. \"That wasn't a joke. Why are you smiling?\""},
  "eberhart": {"offer": "\"Your {want}. I offer my {give}. The same rarity. It is a fair exchange.\"", "done": "He gives a short, correct bow of the head. \"Thank you. The {give} is a good card. Use it honestly.\""},
  "magnus": {"offer": "\"Your {want} for my {give}. Same rarity. Don't get excited, it's not a compliment. The numbers like it this week.\"", "done": "\"Fine. It's in my list by tonight, and I'll win more with it than you did.\" Then, carefully polite: \"Thank you for the trade.\""},
  "maisie": {"offer": "\"Hold that a sec.\" She hands you a spanner. \"Right, your {want} for my {give}, same rarity, fair's fair. Deal, love?\"", "done": "\"Lovely. That {want}'s going straight in with the Debt-O-Trons. They'll adore it till the bill arrives. Spanner back, ta.\""},
  "mikoto": {"offer": "\"Okay, okay, um — your {want}? For my {give}? Same rarity, I checked, I checked twice, sorry. Is that allowed? It's allowed.\"", "done": "\"We did it!\" A bright, helpless giggle. \"I'm calling the {want} Mister Rattles. He's going to be so happy with the others.\""},
  "fiona": {"offer": "\"Your {want}. My {give} in exchange, same rarity.\" A pause, placed like a candle. \"Everything changes hands eventually.\"", "done": "\"Thank you. The {give} will outlive us both, you know. Cards usually do.\""},
  "freya": {"offer": "\"Your {want} for my {give}. Same rarity. I'd call that a fair trade sober, so it is one.\"", "done": "\"Good. I'd propose a toast to the {want}, but it's daylight. Remind me after ten.\""},
  "hedda": {"offer": "\"Fair trade proposal: your {want} for my {give}. Same rarity, no exploitation. I'll put it in writing if you want.\"", "done": "\"There. A fair exchange between equals. Do you know how rare that is on this island? Don't answer. I have figures.\""},
  "tobias": {"offer": "\"Your {want}. My {give} for it, same rarity. You won't miss it. I ain't one to take what people would miss.\"", "done": "\"Fair and square.\" He weighs the {want} in his hand. \"Six coins on the docks, dead cheap. Worth more in the deck.\""},
  "ed": {"offer": "\"Hey, trade ya! Your {want} for my {give}, same rarity. Is it a dangerous card? Please say it's a dangerous card.\"", "done": "\"Yeehaw! The monkees are gonna go wild for the {want}. Thanks, partner. I owe you one.\""},
  "eloise": {"offer": "\"Your {want}... the light in it is wrong for you and right for me. My {give} for it? Same rarity. Yes, the same.\"", "done": "\"Thank you. I'm going to paint it six feet tall and then—\" She has stopped to stare at the window. \"Sorry. Thank you.\""},
  "trixie": {"offer": "\"Ooh, swap? Your {want} for my {give}, same rarity, honest as a hive. Oh, hello, little beetle! Sorry. Swap?\"", "done": "\"Thank you! Buzz, buzz, bang. The {want} goes right in. Dad'll say it's not respectful to bees.\""},
  "dmitri": {"offer": "\"Your {want}. I give my {give}, same rarity. I decided this at 2:47 last night. It seemed a good idea then also.\"", "done": "\"Good. I will try it tonight, on the porch, around the second pot of tea. Come by, if you are awake.\""},
  "rafa": {"offer": "\"You eaten? Good. Your {want} for my {give}, same rarity. Fair as a loaf cut down the middle.\"", "done": "\"There we go. A fair trade deserves a fair plate. Kitchen's open at six; come hungry.\""},
  "cas": {"offer": "\"And here's the offer: Abernathy puts his {give} on the table for the {want}, same rarity. The crowd leans in.\"", "done": "\"The trade is complete! Clean exchange, nobody dies, somebody wins a little cup.\" Then, in his own voice: \"Thanks. M-much appreciated.\""},
  "junho": {"offer": "\"Proposal: your {want} for my {give}. Same rarity, so the trade is balanced. I've run it twice.\"", "done": "\"Thank you. Patch note: deck is now one card closer to finished. I'll update the version number tonight.\""},
  "anni": {"offer": "\"I would like to propose an exchange: your {want} for my {give}. Same rarity, as the rule requires. Do you accept?\"", "done": "\"Accepted, and correctly done. Both rarities matched; I watched. You may consider this a properly conducted trade.\""},
  "lucas": {"offer": "\"If you'd like — no rush — I could give you my {give} for your {want}. Same rarity, of course. Only if it suits you.\"", "done": "\"Thank you. I'll keep it beside the deck for now.\" He looks at the {want} as if it might ask him to decide something."},
  "tariq": {"offer": "\"Your {want} for my {give}. Same rarity. You knew I'd ask, didn't you? Go on, how did you know?\"", "done": "\"Lovely. Your {want} is now filed under B-14: Things Acquired Fairly. It's a short shelf.\""},
  "sebastian": {"offer": "\"I'd hate to rush you. But your {want}, my {give}, same rarity... I think we'd both come out of it rather well.\"", "done": "\"There. Everyone leaves the table content. You'd be surprised how rarely that happens upstairs.\""},
  "imara": {"offer": "\"Your {want} for my {give}. Same rarity, so the books balance. Let me check that aloud: one card in, one out. Yes.\"", "done": "\"Balanced. I'm writing it down anyway, with the date and the rarity. A trade without a record is only a rumor.\""},
  "tavita": {"offer": "\"Hey, bro. Your {want} for my {give}? Same rarity, straight swap. Nobody gets shorted on my watch.\"", "done": "\"Good trade. Clean.\" He tucks the {want} away. \"Now. Have you had dinner? No? Go have dinner.\""},
  "pilar": {"offer": "\"You! Perfect. Your {want} for my {give}, same rarity. Best deal on campus, and I would know, I write the bulletin.\"", "done": "\"Fabulous! The {want} will be the star of my crowd. Trust me, it will be beautiful.\""},
  "thandi": {"offer": "\"I'll trade my {give} for your {want}. Same rarity, so nobody comes out worse. That's the only kind of trade I make.\"", "done": "\"Good. Nobody hurt, both sides happy. Write it down; it doesn't happen often enough.\""},
  "keoni": {"offer": "\"Ooh, that {want} of yours, where's it been living? I'd swap my {give} for it, same rarity. Give it a good home.\"", "done": "\"Thanks, eh. I'll find the {want} a proper box. Every card needs somewhere to live.\""},
  "zeynep": {"offer": "\"For the record: your {want}, my {give}. Same rarity, which makes it a valid trade. Do you accept?\"", "done": "\"Recorded.\" She makes one small, very straight mark in a notebook. \"Not in the ledger. The ledger is for results.\""},
  "shirin": {"offer": "\"Okay, so what do we know? You have a spare {want}. I have a {give}. Same rarity. So we trade! See? Easy.\"", "done": "\"Perfect, perfect. If the {give} confuses you, come to the tutor desk. Tuesdays. Don't make that face.\""},
  "baraka": {"offer": "\"Your {want}. My {give}, same rarity. My mother would haggle for an hour. I'm too tired.\"", "done": "\"Good. The sharks thank you.\" He settles back in his chair. \"My mother would say I left money on the table. She'd be wrong. She'd say it anyway.\""},
  "gani": {"offer": "\"Your {want} for my {give}? Same rarity. Quick one, I've got a lighting cue at eight.\"", "done": "\"Thanks. Clean change, nobody saw a thing.\" Under his breath, already walking: \"Standing by.\""},
  "branden": {"offer": "\"Trade! Your {want} for my {give}. Same rarity. That's a rule. It's *my* rule. Also it's the actual rule.\"", "done": "\"YES. Champion trade. When I beat Georgie with the {want}, you're *technically* allowed to say you helped.\""}
};
const fill = (t, o) => t.replace("{want}", o.want).replace("{give}", o.give);
for (const id of STUDENTS) {
  scene("trade_k_" + id, { steps: [
    ME("\"Want to trade cards?\""),
    { run: (s) => { const o = clsOffer(s, id); s.vars.tr_offer = o ? o.id : ""; } },
    { when: (s) => !s.vars.tr_offer, say: id, text: "\"Not this week. You've got nothing spare I need, and I'm not giving anything away for free.\"" },
    { when: (s) => !s.vars.tr_offer, end: true },
    { say: id, text: (s) => { const o = curO(s), L = LINES[hash(id) % LINES.length]; if (TLINES[id]) return fill(TLINES[id].offer, o);
      return L === LINES[0] ? L[0] + " " + o.give + " " + L[1] + " " + o.want + " " + L[2] : L[0] + " " + o.want + " " + L[1] + " " + o.give + " " + L[2]; } },
    { scene: "trade_do" },
    { when: (s) => !!(s.trade && s.trade.done && s.trade.done[s.vars.tr_offer]), say: id, text: (s) => { const o = curO(s) || { want: "card", give: "card" }; return TLINES[id] ? fill(TLINES[id].done, o) : "\"Pleasure. Don't tell anyone what I gave you for it.\""; } },
    { run: (s) => { delete s.vars.tr_offer; delete s.vars.tr_rar; } }
  ] });
}
// Zettel vom Brett: wer ihn gelesen hat, spricht die Unterzeichnerin oder den Unterzeichner darauf an
const BLINE = (id, o) => TLINES[id] ? fill(TLINES[id].offer, o) : "\"That's mine, yes. Your " + o.want + " for my " + o.give + ". Same rarity, straight swap.\"";
for (const id of Object.keys(SIGN)) {
  scene("trade_b_" + id, { steps: [
    { run: (s) => { const o = boardOffer(s, id); s.vars.tr_offer = o ? o.id : ""; } },
    { when: (s) => !s.vars.tr_offer, end: true },
    ME("\"I saw your note on the board.\""),
    { say: id, text: (s) => BLINE(id, curO(s)) },
    { scene: "trade_do" },
    { when: (s) => !!(s.trade && s.trade.done && s.trade.done[s.vars.tr_offer]), say: id, text: (s) => { const o = curO(s) || { want: "card", give: "card" }; return TLINES[id] ? fill(TLINES[id].done, o) : "\"Good. I'll take the note down.\""; } },
    { run: (s) => { delete s.vars.tr_offer; delete s.vars.tr_rar; } }
  ] });
}
STORY.talkExtra.push((id) => !SIGN[id] ? null : [
  { text: "\"I saw your note on the board.\"", hint: "Trade", when: (s) => canGive(s, boardOffer(s, id)), steps: [{ scene: "trade_b_" + id }] }
]);
STORY.talkExtra.push((id) => !STUDENTS.has(id) ? null : [
  { text: "\"Want to trade cards?\"", hint: "Trade", when: (s) => !!(s.flags || {})["deck_known_" + id] && (s.day || 1) >= 2 && canGive(s, clsOffer(s, id)), steps: [{ scene: "trade_k_" + id }] }
]);

// ── Fenster: welche Kopie (io.fx("trade")) ──
function install() {
  if (window.PPTradeUI || typeof io === "undefined" || typeof $ !== "function") return;
  const st = document.createElement("style");
  st.textContent = [
    ".trd-row{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;margin:6px 0}",
    ".trd-side{flex:1 1 140px;padding:6px 8px;background:var(--bg);box-shadow:0 0 0 2px var(--edge);font-size:16px;color:var(--dim)}",
    ".trd-side b{color:var(--text);font-weight:400}",
    ".trd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;margin:6px 0}",
    ".trd-grid .ppc-card.on{box-shadow:0 0 0 2px var(--gold),0 0 0 4px #000}",
    ".trd-bar{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}",
  ].join("\n");
  document.head.append(st);
  const C = () => window.PPCards || {};
  async function pick() {
    const s = S, o = curO(s); if (!o) return;
    try { unlockAudio(); } catch (e) {}
    try { if (C().load) await C().load(); if (C().ensure) C().ensure(); } catch (e) {}
    const sp = spare(s, o.want), ov = $("overlay"); ov.hidden = false;
    try { sfx("ui_prompt_open", .35); } catch (e) {}
    return new Promise((res) => {
      let sel = null;
      const close = (r) => { ov.hidden = true; ov.innerHTML = ""; if (r) mutate(x => { x.vars.tr_rar = r; }); res(); };
      const tile = (n, sub, r) => { try { return C().cardTile(n, sub, r); } catch (e) { const d = document.createElement("div"); d.textContent = n; return d; } };
      const draw = () => {
        const who = o.place === "cls" ? (typeof tagName === "function" ? tagName(o.npc) : o.npc) : o.who + (o.town ? ", " + o.town : "");
        ov.innerHTML = '<div><h2>Trade: ' + esc(o.want) + ' for ' + esc(o.give) + '</h2><div class="note">From ' + esc(who) + '. Same rarity both ways: the copy you send decides the copy you get. Only copies none of your decks need.</div>'
          + '<div class="trd-row"><div class="trd-side" id="trdA"><b>You give</b><br></div><div class="trd-side" id="trdB"><b>You get</b><br></div></div>'
          + '<div class="note">Your spare copies of ' + esc(o.want) + ':</div><div class="trd-grid" id="trdG"></div>'
          + '<div class="trd-bar"><button id="trdGo"' + (sel ? '' : ' disabled') + '>' + (sel ? 'Trade the ' + esc(LBL[sel]) + ' copy' : 'Pick a copy') + '</button><button id="trdNo">Keep my cards</button></div></div>';
        $("trdA").append(tile(o.want, sel ? LBL[sel] : "your copy", sel || "common"));
        $("trdB").append(tile(o.give, sel ? LBL[sel] : "same rarity", sel || "common"));
        const G = $("trdG");
        for (const r of ORD) { const k = sp.by[r] || 0; if (!k) continue;
          const b = tile(o.want, LBL[r] + " · ×" + k + " spare", r); b.classList.add("ppc-card"); if (sel === r) b.classList.add("on");
          b.onclick = (e) => { e.stopPropagation(); try { sfx("ui_click", .4); } catch (er) {} sel = sel === r ? null : r; draw(); }; G.append(b); }
        if (!G.children.length) G.outerHTML = '<div class="note">No spare copy. Your decks need every one you own.</div>';
        $("trdGo").onclick = (e) => { e.stopPropagation(); if (!sel) return; try { sfx("ui_click", .4); } catch (er) {} close(sel); };
        $("trdNo").onclick = (e) => { e.stopPropagation(); try { sfx("ui_click", .4); } catch (er) {} close(null); };
      };
      draw();
    });
  }
  const fx0 = io.fx;
  io.fx = async (name, ms) => { if (name === "trade") return pick(); return fx0 ? fx0(name, ms) : undefined; };
  window.PPTradeUI = { pick };
}
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => { try { install(); } catch (e) { console.error("[Tausch] Fenster:", e); } });
})(defineWorld, defineScene);
</script>
