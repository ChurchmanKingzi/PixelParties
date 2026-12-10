// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ERSTSEMESTER-RALLYE, Stationen „draft“ (Sleeve & Binder) und „swap“ (vor der Mulligan). Kern: 97-rally.js (STORY.rally = RL).
// Spielgestalter 6.12.2026:
//   · DRAFT (violett, once): Dex und Mika, hintere Tische der Sleeve & Binder (card_shop). Mini-Draft mit der Technik des Friday Night
//     Draft (fnd.js, window.PPFnd.core: derselbe Wochen-Cube, dieselben Pick-Profile, Seltenheiten, Hausregel „Hero box“, Deckvorschlag,
//     Prüfung und Deck-Builder io.editCustomDeck mit dem Draft-Pool, Abilities frei). Anzeige im Spiel (Spielgestalter 8.12.2026: „sollte
//     das schon existierende Draft-System nutzen“): Draft- und Deckbau-Screen des Cube Draft (io.draftScreen, siehe „Oberfläche“ unten). Pod aus VIER: Rowan, Ashton (links, pickt nach
//     Glanz: Profil „weak“), Mika („strong“), Victoria („weak“). Drei GROSSE Packs à 16 wie beim FND (2 Heroes + 14), Richtung wechselt
//     je Pack, 48 Picks (Spielgestalter 7.12.2026: „Mach da 3 draus“; vorher 3 × 12 = 36, Abilities füllten dann rund die Hälfte des Decks).
//     Der Wochen-Cube (512 Karten, 64 Heroes) reicht für 4 × 3 × 16 = 192 Karten (24 Heroes + 168 andere).
//     Danach EIN Duell gegen Mika; Mika spielt ihr eigenes Draft-Deck (suggest aus ihrem Pool, step.opponentDeckOverride in
//     game-bridge.js; nur wenn es nicht legal wäre, ein gemessenes FND-Deck „fnd_mid_01“).
//     NUR EIN VERSUCH, vor dem Hinsetzen angekündigt und bestätigt. Sieg: Rowan BEHÄLT alle gedrafteten Karten (vorher als Anreiz
//     benannt), aber NICHT für die Rallye: sie gehen in S.owned/S.collection (Draft-Seltenheit, wie beim FND), nicht in die Rallye-Box
//     (s.rally.owned); Heroes aus der Hero box sind nur geliehen. Dazu die normale Rallye-Belohnung: Murmel, RL.PICK, 3 Rally Tokens.
//     Niederlage (zu Ende gespielt): RL.FAIL("draft") (Laufzettel: durchgestrichen), Packs zurück in den Karton. Startet das Duell gar
//     nicht (io.duelError), zählt es nicht: zurück an den Deckbau.
//     NEULADEN (Spielgestalter 7.12.2026: „cheesy, aber Draft kostet sowieso Zeit“): Wer während Draft, Deckbau oder Duell neu lädt (oder
//     das Spiel verlässt), steht wieder VOR dem Draft: Station offen, kein RL.FAIL, keine Karten, der angefangene Draft samt Würfelsamen
//     verworfen (Dex mischt neu, Szene „redeal“). Erkannt an der Kennung der Seitenladung (SID): ein laufender Zustand aus einer anderen
//     Ladung ist verwaist. Wer so aus dem laufenden Duell gegen Mika aussteigt, bekommt einen Fehlversuch (RL.miss, +15 min im Register);
//     Neuladen während Draft oder Deckbau kostet nichts (Spielgestalter 8.12.2026: es zählen nur Versuche).
//     Zustand RL.sst(s, "draft"): { seen, seed, sid, stage: ""|"draft"|"build"|"ready"|"duel"|"won"|"lost", cur (laufender Draft:
//     key, cube, round, pick, packs, pools, rar, talk; nach dem Draft pool, box, deck, mika), kept, redeal (Zahl), told }.
//   · SWAP (orange, wiederholbar): Josie. Tag 2 ist ein Dienstag, und dienstags hat die Mulligan zu (94-town-0.js OPEN_MUL; Josie:
//     „Tuesday the Mulligan rests“) — darum sitzt sie für die Rallye draußen auf der Bretterterrasse vor der Tür (harbour 49/15, wo sie
//     auch am ersten Tag steht), zwei Kisten als Tisch. Decktausch: Rowan spielt Josies „House Special“ (deckOverride; Liste aus
//     /campaign/decks/academy_josie.txt, sonst die Abschrift unten), Josie spielt Rowans aktuelles RALLYE-Deck
//     (step.opponentDeckOverride, geprüft mit RL.problems gegen die Rallye-Box; Reparatur über RL.edit). Sieg: Murmel, RL.PICK,
//     2 Rally Tokens. Niederlage: wieder hinsetzen, so oft man will. Zustand RL.sst(s, "swap"): { seen, tries }.
//   Victoria (nüchtern, beschreibt Bilder, spielt schwach) und Ashton (Spectral-Kragen, eitel, gönnerhaft, spielt stark) kommentieren.
(function (world, scene) {
const W = STORY.world, RL = STORY.rally;
if (!RL || !RL.station) return;
const ME = (t) => ({ say: "rowan", text: t });
const WH = (cond, step) => Object.assign({}, step, { when: cond });
const MET_ = (id) => (s) => !!(s.flags || {})["met_" + id];
const NOT = (f) => (s) => !f(s);
const clone = (x) => JSON.parse(JSON.stringify(x));
const sum = (o) => Object.values(o || {}).reduce((a, k) => a + (Number(k) || 0), 0);
const dErr = () => { try { return typeof io !== "undefined" && io && io.duelError ? io.duelError : null; } catch (e) { return null; } };

RL.station({ id: "draft", name: "Mini Draft", place: "card_shop", host: "dex", color: "violet", once: true,
  clue: "Four seats, three fat packs, one game only. Ask the man whose tattoos were all once for sale.",
  note: "One attempt. Win and you keep every card you draft, just not for the rally." });
RL.station({ id: "swap", name: "Deck Swap", place: "bar", host: "josie", color: "orange",
  clue: "The harbor bar named for a second chance rests on Tuesdays. Its owner doesn't.",
  note: "You play her deck, she plays your rally deck. Sit down as often as you like." });

// Figuren während der Rallye: Dex an der Theke, Mika daneben (beide starten die Draft-Station), Josie draußen vor der Mulligan
RL.npc("dex", "card_shop", ["town_north__2", 2, 14], "rl_draft");
RL.npc("mika", "card_shop", ["town_north__2", 4, 14], "rl_draft");
RL.npc("josie", "bar", ["harbour", 49, 15], "rl_swap");

// ═══════════ Mini-Draft (Technik aus fnd.js) ═══════════
const DR = RL.draftMini = {};
const K = () => (typeof window !== "undefined" && window.PPFnd && window.PPFnd.core) || null;
const C = () => (typeof window !== "undefined" && window.PPCards) || {};
const SEATS = ["rowan", "ashton", "mika", "victoria"], PROF = { ashton: "weak", mika: "strong", victoria: "weak" };
const PACK = 16, BOOSTERS = 3, PICKS = PACK * BOOSTERS, MIKA_FALLBACK = "fnd_mid_01";
const dst = (s) => RL.sst(s, "draft");
// Neuladen: jede Seitenladung hat ihre eigene Kennung. Ein laufender Draft (draft/build/ready) aus einer anderen Ladung ist verwaist; „duel“
// beim Szenenstart ebenso (ein Duell, auf das keine Szene mehr wartet). Dann: alles zurück auf VOR den Draft (redeal), Timer bleibt.
const SID = Math.random().toString(36).slice(2, 10), LIVE = ["draft", "build", "ready", "duel"];
DR.stale = (s) => { const d = (s && s.rally && s.rally.st && s.rally.st.draft) || null; return !!d && LIVE.indexOf(d.stage || "") >= 0 && (d.stage === "duel" || d.sid !== SID); };
DR.redeal = (s) => { const d = dst(s); if (d.stage === "duel") RL.miss(s, "draft"); delete d.cur; delete d.seed; delete d.sid; d.stage = ""; d.redeal = (d.redeal || 0) + 1; d.told = 0; };
// Gleich nach dem Laden aufräumen und speichern (auch am Account), damit Laufzettel und Zustand überall stimmen
if (typeof window !== "undefined" && window.setInterval) { const iv = setInterval(() => { try { if (typeof S === "undefined" || !S) return; clearInterval(iv); if (DR.stale(S)) { DR.redeal(S); save(); } } catch (e) {} }, 300); }
// NUR KARTEN OHNE ARCHETYP (Spielgestalter 8.12.2026: „viele Karten, die einfach nichts bewirken, weil sie Archetype-abhängig sind“):
// Packs und Heldenkiste des Rallye-Drafts nehmen aus dem Wochen-Cube nur Karten ohne Archetyp (Kartendaten aus cards-ui.js, Feld ar).
// Der Cube reicht dafür (ohne Archetyp je Cube rund 50 Heroes und 255–273 andere; gebraucht 24 + 168). Der Friday Night Draft (fnd.js)
// bleibt beim ganzen Cube: acht Plätze brauchen 336 andere Karten.
const plain = (n) => { const c = C().card ? C().card(n) : null; return !!c && !String(c.ar || c.archetype || "").trim(); };
const cardsReady = () => { const k = K(), cube = (k.data().cubes || {})[k.cubeOf(2)] || []; return !!(cube.length && C().card && C().card(cube[0])); };
DR.ready = () => { const k = K(); if (!(k && k.data && (k.data().cubes || {})[k.cubeOf(2)])) return false;
  if (!cardsReady()) { try { if (C().load) C().load(); } catch (e) {} return false; } return true; };
DR.stage = (s) => dst(s).stage || "";
// Packs: je Pack zwei Heroes und vierzehn andere Karten aus dem Cube der Woche (wie packsOf in fnd.js, nur vier Plätze); aus dem Schlüssel
// (Tag + Würfelsamen der Station). Ein Neuladen verwirft den Samen: neuer Tisch, neue Packs.
function packsOf(cur, round) {
  const k = K(), r = k.rng(cur.key + ":packs"), cube = k.shuffle((k.data().cubes[cur.cube] || []).filter(plain), r);
  const heroes = cube.filter(k.isHero), rest = cube.filter(n => !k.isHero(n)), all = [];
  for (let p = 0; p < SEATS.length * BOOSTERS; p++) all.push(k.shuffle(heroes.slice(p * 2, p * 2 + 2).concat(rest.slice(p * (PACK - 2), (p + 1) * (PACK - 2))), r));
  return all.slice(round * SEATS.length, (round + 1) * SEATS.length);
}
const rarFn = (cur) => (n) => { if (!cur.rar[n]) cur.rar[n] = K().rarOf(cur.key, n); return cur.rar[n]; };
DR.start = (s) => {
  const d = dst(s), k = K(); if (d.cur || !k) return;
  d.seed = d.seed || Math.floor(Math.random() * 1e9);
  const cur = { key: "rally" + s.day + ":" + d.seed, day: s.day, cube: k.cubeOf(s.day), round: 0, pick: 0, pools: SEATS.map(() => []), rar: {}, talk: [] };
  cur.packs = packsOf(cur, 0); d.cur = cur; d.stage = "draft"; d.sid = SID;
};
// Tischgespräch (höchstens zwei Zeilen): Ashton ruft jede glänzende Karte aus, Victoria beschreibt Bilder, Mika sagt selten etwas
const VIC = ["\"This one has a lighthouse on it. The light is painted the wrong way round. I am keeping it for that.\"",
  "\"There is a dog in the corner of this picture that nobody mentions. I took it.\"",
  "\"I am choosing by the pictures. I was told that is allowed.\"",
  "\"The sea on this card is the same blue as yesterday's ribbon.\""];
const MIKA_T = ["\"Mm. Somebody at this table is in blue. Somebody is about to regret it.\"", "\"That pack came back thin. Interesting.\"", "\"Don't look at my pile. I'm not looking at yours. ...Much.\""];
DR.pick = (name) => {
  const k = K(), cur = dst(S).cur; if (!k || !cur || !cur.packs || (cur.packs[0] || []).indexOf(name) < 0) return;
  mutate(() => {
    const rar = rarFn(cur), lines = [];
    const chosen = SEATS.map((id, s) => {
      if (!s) return name;
      const pol = k.POL[PROF[id] || "mid"], r = k.rng(cur.key + ":" + cur.round + ":" + cur.pick + ":" + s);
      let best = null, bv = -Infinity;
      for (const n of cur.packs[s]) { const v = k.pickValue(n, cur.pools[s], pol, rar, r, PICKS); if (v > bv) { bv = v; best = n; } }
      return best;
    });
    chosen.forEach((n, s) => { cur.packs[s].splice(cur.packs[s].indexOf(n), 1); cur.pools[s].push(n); rar(n); });
    const no = cur.round * PACK + cur.pick;
    const a = chosen[1], ar = cur.rar[a] || "common";
    if (ar !== "common") lines.push(["ashton", "\"" + (((C().LABEL || {})[ar]) || ar) + "! Naturally. It goes with the collar.\""]);
    if (no % 7 === 4) lines.push(["victoria", VIC[Math.floor(no / 7) % VIC.length]]);
    if (no % 11 === 9) lines.push(["mika", MIKA_T[Math.floor(no / 11) % MIKA_T.length]]);
    const dir = cur.round % 2 === 0 ? 1 : -1, next = new Array(SEATS.length);
    for (let s = 0; s < SEATS.length; s++) next[(s + dir + SEATS.length) % SEATS.length] = cur.packs[s];
    cur.packs = next; cur.pick++;
    if (cur.pick >= PACK) { cur.round++; cur.pick = 0; if (cur.round < BOOSTERS) cur.packs = packsOf(cur, cur.round); }
    cur.talk = lines.slice(-2);
    if (cur.round >= BOOSTERS) finishDraft(cur);
  });
  try { sfx("ui_click", .35); } catch (e) {}
  draw();
};
// Nach dem letzten Pick: Hero box für Rowan und Mika, Deckvorschläge (suggest aus fnd.js), Mikas Deck geprüft
function finishDraft(cur) {
  const k = K(), d = dst(S);
  const box = (pool, tag) => { const names = new Set(pool.filter(k.isHero).map(k.firstName)), r = k.rng(cur.key + ":box:" + tag), out = [];
    for (const h of k.shuffle((k.data().box || []).filter(plain), r)) { if (names.size >= 3) break; if (!names.has(k.firstName(h))) { names.add(k.firstName(h)); out.push(h); } } return out; };
  cur.pool = cur.pools[0].slice(); cur.box = box(cur.pool, "rowan");
  const mc = { day: cur.day, pool: cur.pools[2].slice(), rar: cur.rar }; mc.box = box(mc.pool, "mika");
  cur.deck = k.suggest(cur); cur.deck.id = "rally_draft"; cur.deck.name = "Rally Draft";
  let md = null; try { md = k.suggest(mc); md.id = "rally_draft_mika"; md.name = "Mika's Rally Draft"; if (k.problems(mc, md).length) md = null; } catch (e) { md = null; }
  cur.mika = md;
  delete cur.packs; delete cur.pools; cur.talk = [];
  d.stage = "build";
}
DR.problems = () => { const k = K(), cur = dst(S).cur; if (!k || !cur || !cur.deck) return ["The draft is not finished."]; return k.problems(cur, cur.deck); };
DR.edit = async () => {
  const k = K(), cur = dst(S).cur; if (!k || !cur || !cur.deck || typeof io === "undefined" || !io || !io.editCustomDeck) return;
  const d = await io.editCustomDeck(clone(cur.deck), k.ownedFor(cur));
  if (d) mutate(() => { cur.deck = { id: cur.deck.id, name: d.name || cur.deck.name, heroes: (d.heroes || []).slice(0, 3), main: d.main || {}, potions: d.potions || {}, rar: d.rar || null }; });
};
DR.myDeck = () => { try { const c = dst(S).cur; return c && c.deck ? clone(c.deck) : null; } catch (e) { return null; } };
DR.mikaDeck = () => { try { const c = dst(S).cur; return c && c.mika ? clone(c.mika) : null; } catch (e) { return null; } };
// Gewonnen: alle gedrafteten Karten (ohne die geliehenen Heroes aus der Hero box) in Rowans Sammlung, mit ihrer Draft-Seltenheit
DR.keep = (s) => { const cur = dst(s).cur; if (!cur || !Array.isArray(cur.pool)) return [];
  const m = new Map(); for (const n of cur.pool) { const r = cur.rar[n] || "common", key = JSON.stringify([n, r]); m.set(key, (m.get(key) || 0) + 1); }
  return [...m.entries()].map(([key, k]) => { const [n, r] = JSON.parse(key); return [n, k, r]; }); };

// ── Oberfläche ──
// Im Spiel: die Draft-Screens des Spiels (io.draftScreen → app-academy.jsx → CubeDraftScreen / CubeDraftBuildScreen aus app-main.jsx:
// Pack mit Karten-Tooltips, Pool-Leiste, Ring der Mitspieler, danach der Cube-Deckbau mit freien Abilities und Vorschlag als Startdeck).
// Die Academy rechnet weiter alles selbst (Packs, Picks der drei anderen, Deckvorschlag, Prüfung) und schickt nach jedem Schritt eine
// neue Ansicht. Ohne Spiel (Artefakt-Fassung): das alte Overlay wie fnd.js (Klassen fnd-*/ppc-* aus fnd.js und cards-ui.js).
let doneFn = null;
const SCREEN = () => { try { return (typeof io !== "undefined" && io && io.draftScreen) || null; } catch (e) { return null; } };
DR.run = () => new Promise((res) => {
  doneFn = res;
  const scr = SCREEN(); if (scr) scr.open({ pick: (n) => DR.pick(n), ready: (deck) => DR.submit(deck), close: () => closeUI(true) });
  draw();
});
const closeUI = (fromScreen) => {
  const o = $("overlay"); if (o) { o.hidden = true; o.innerHTML = ""; }
  const scr = SCREEN(); if (scr && !fromScreen) scr.end();
  const f = doneFn; doneFn = null; if (f) f();
};
const label = (id) => { if (id === "rowan") return "You"; try { return (S.names && S.names[id]) || (W.cast[id] && W.cast[id].name) || id; } catch (e) { return id; } };
const talk = (id, t) => "<div class=\"fnd-talk\"><b>" + esc(String(label(id)).split(" ")[0].toUpperCase()) + "</b>" + esc(t) + "</div>";
const first = (id) => String(label(id)).split(" ")[0];
const TYPE = { H: "Hero", C: "Creature", S: "Spell", A: "Attack", R: "Artifact", P: "Potion" };
const fromSeat = (cur) => SEATS[(0 - (cur.round % 2 === 0 ? 1 : -1) + SEATS.length) % SEATS.length];
const listOf = (o) => { const out = []; for (const [n, k] of Object.entries(o || {})) for (let i = 0; i < k; i++) out.push(n); return out; };
// Ansicht für CubeDraftScreen (Form wie cubeDraftPlayerView in server.js): Rowan sitzt auf Platz 0, die Packs wandern in geraden Runden
// zum nächsten Platz ('left' = im Ring nach unten), in ungeraden zurück.
function pickView(cur) {
  const rar = rarFn(cur), pack = (cur.packs[0] || []).slice(), rarities = {};
  for (const n of pack.concat(cur.pools[0])) { const r = rar(n); if (r && r !== "common") rarities[n] = r; }
  return { mode: "pick",
    draft: { round: cur.round, totalRounds: BOOSTERS, pickInRound: cur.pick, totalPicks: PICKS, myPack: pack, myPool: cur.pools[0].slice(),
      myPendingPick: null, myPicked: false, rarities, seatOrder: SEATS.map((_, i) => i), seatIdx: 0,
      players: SEATS.map(id => ({ username: id === "rowan" ? "You" : first(id), isBot: false })), seatPicked: SEATS.map(() => false),
      direction: cur.round % 2 === 0 ? "left" : "right", timerDisabled: true, suspended: false, isSpectator: false },
    note: (cur.pick ? "This pack came from " + label(fromSeat(cur)) + "." : "Your own pack.") + " Hover a card for its text, click it to take it. One sitting, one game against Mika.",
    talk: (cur.talk || []).map(([id, t]) => [first(id), t]) };
}
// Ansicht für CubeDraftBuildScreen: Pool = Draft + Dex' Heldenkiste, Abilities frei (nur die der Kampagne), Startdeck = Vorschlag
function buildView(cur, problems) {
  const k = K(), rarities = {};
  for (const n of cur.pool) if (cur.rar[n] && cur.rar[n] !== "common") rarities[n] = cur.rar[n];
  const d = cur.deck, talkL = [[first("dex"), "Sixty in the main, three Heroes. Abilities are on the house. Then one game."]];
  if ((cur.box || []).length) talkL.push([first("dex"), "Short on Heroes? Hero box: " + cur.box.map(x => String(x).split(",")[0]).join(" and ") + ". Borrowed, not yours."]);
  return { mode: "build", problems: problems || [],
    build: { buildKey: cur.key, pool: cur.pool.concat(cur.box || []), rarities, cubeName: "Rally Draft", freeAbilities: k.abilities(), noSideDeck: true,
      initialDeck: { name: d.name, heroes: (d.heroes || []).slice(0, 3), mainDeck: listOf(d.main), potionDeck: listOf(d.potions) } },
    note: "The suggested deck is already built. Change it if you like. Win, and every card you drafted is yours to keep (not for the rally deck).",
    talk: talkL };
}
// Fertiges Deck aus dem Cube-Deckbau ({ name, heroes: [{ hero }…], mainDeck, potionDeck }) in die Form der Kampagne; Prüfung wie fnd.js
DR.submit = (deck) => {
  const k = K(), d = dst(S), cur = d.cur; if (!k || !cur || d.stage !== "build" || !deck) return;
  const cnt = (a) => { const o = {}; for (const n of Array.isArray(a) ? a : []) if (typeof n === "string") o[n] = (o[n] || 0) + 1; return o; };
  const heroes = (Array.isArray(deck.heroes) ? deck.heroes : []).map(h => h && h.hero).filter(h => typeof h === "string").slice(0, 3);
  const nd = { id: cur.deck.id, name: String(deck.name || cur.deck.name).slice(0, 40), heroes, main: cnt(deck.mainDeck), potions: cnt(deck.potionDeck),
    rar: { main: {}, potions: {}, heroes: heroes.map(h => ({ hero: cur.rar[h] || "common" })) } };
  for (const n of listOf(nd.main)) k.addRar(nd.rar.main, n, cur.rar[n]);
  for (const n of listOf(nd.potions)) k.addRar(nd.rar.potions, n, cur.rar[n]);
  const pr = k.problems(cur, nd);
  mutate(() => { cur.deck = nd; if (!pr.length) d.stage = "ready"; });
  if (pr.length) return draw(pr);
  try { sfx("ui_click", .35); } catch (e) {}
  closeUI();
};
async function draw(problems) {
  const o = $("overlay"), d = dst(S), cur = d.cur, scr = SCREEN();
  if (C().load) { try { await C().load(); } catch (e) {} }
  if (!cur || !K()) return closeUI();
  if (scr) {
    if (d.stage === "draft") return scr.show(pickView(cur));
    if (d.stage === "build") return scr.show(buildView(cur, problems));
    return closeUI();
  }
  o.hidden = false;
  if (d.stage === "draft") return drawDraft(cur, o);
  if (d.stage === "build") return drawBuild(cur, o);
  closeUI();
}
function drawDraft(cur, o) {
  const k = K(), pack = cur.packs[0] || [], rar = rarFn(cur);
  const from = fromSeat(cur);
  let h = "<div><h2>Rally draft</h2><div class=\"fnd-top\"><span>Pack <b>" + (cur.round + 1) + "/" + BOOSTERS + "</b></span><span>Pick <b>" + (cur.pick + 1) + "/" + PACK + "</b></span>" +
    "<span>" + (cur.pick ? "This pack came from " + esc(label(from)) : "Your own pack") + "</span><span>One sitting, one game against Mika</span></div>";
  for (const [id, t] of cur.talk || []) h += talk(id, t);
  h += "<div class=\"fnd-cols\"><div><div class=\"ppc-grid\" id=\"rlDrPack\"></div><div class=\"ppc-detail\" id=\"rlDrDet\" hidden></div><div class=\"fnd-row\"><button id=\"rlDrPick\" disabled>Take it</button></div></div>" +
    "<div class=\"fnd-mine\" id=\"rlDrMine\"></div></div></div>";
  o.innerHTML = h;
  const grid = $("rlDrPack"), det = $("rlDrDet"), btn = $("rlDrPick");
  let sel = null;
  for (const n of pack) {
    const sub = esc(TYPE[k.inf(n)[0]] || "") + (rar(n) !== "common" ? " · " + esc((C().LABEL || {})[rar(n)] || rar(n)) : "");
    const choose = () => { sel = n; btn.disabled = false; btn.textContent = "Take " + n; if (C().showDetail) C().showDetail(det, n); for (const x of grid.children) x.style.outline = x.dataset.n === n ? "2px solid var(--gold)" : ""; };
    let tile = C().cardTile ? C().cardTile(n, sub, rar(n), choose) : null;
    if (!tile) { tile = document.createElement("button"); tile.textContent = n; tile.onclick = choose; }
    tile.dataset.n = n; tile.ondblclick = () => DR.pick(n); grid.append(tile);
  }
  btn.onclick = () => { if (sel) DR.pick(sel); };
  const by = {}; for (const n of cur.pools[0]) { const t = k.inf(n)[0]; (by[t] = by[t] || []).push(n); }
  const NAMES = { H: "Heroes", C: "Creatures", S: "Spells", A: "Attacks", R: "Artifacts", P: "Potions" };
  $("rlDrMine").innerHTML = "<b>Your picks (" + cur.pools[0].length + ")</b>" + Object.keys(NAMES).filter(t => by[t]).map(t => "<br><b>" + NAMES[t] + " " + by[t].length + "</b><br>" + by[t].map(esc).join("<br>")).join("");
}
function drawBuild(cur, o) {
  const pr = DR.problems(), canEdit = typeof io !== "undefined" && io && typeof io.editCustomDeck === "function";
  let h = "<div><h2>Deckbuilding</h2><div class=\"fnd-top\"><span>" + cur.pool.length + " cards drafted</span><span>Abilities are free</span></div>";
  h += talk("dex", "Sixty in the main, three Heroes. Abilities are on the house. Then one game.");
  if ((cur.box || []).length) h += talk("dex", "Short on Heroes? Hero box: " + cur.box.map(x => String(x).split(",")[0]).join(" and ") + ". Borrowed, not yours.");
  h += "<p>Heroes: <b>" + (cur.deck.heroes || []).map(esc).join(", ") + "</b><br>Main deck " + sum(cur.deck.main) + "/60 · Potion Deck " + sum(cur.deck.potions) + "</p>";
  h += pr.length ? "<div class=\"ppc-bad\">" + pr.slice(0, 4).map(esc).join("<br>") + "</div>" : "<div class=\"ppc-ok\">Legal. Win, and every card you drafted is yours to keep (not for the rally deck).</div>";
  h += "<div class=\"fnd-row\">" + (canEdit ? "<button id=\"rlDrEdit\">Edit the deck</button>" : "") + "<button id=\"rlDrGo\"" + (pr.length ? " disabled" : "") + ">Sit down against Mika</button></div></div>";
  o.innerHTML = h;
  const e = $("rlDrEdit"); if (e) e.onclick = async () => { o.hidden = true; await DR.edit(); draw(); };
  $("rlDrGo").onclick = () => { if (DR.problems().length) return draw(); mutate(() => { dst(S).stage = "ready"; }); try { sfx("ui_click", .35); } catch (e2) {} closeUI(); };
}
RL.fx("rl:draft", async () => { if (!DR.ready()) return; if (!dst(S).cur) mutate(s => DR.start(s)); await DR.run(); });

// Duell gegen Mika: Rowan spielt sein Draft-Deck (deckOverride), Mika ihres (opponentDeckOverride); Prüfung = Draft-Regeln aus fnd.js
const MIKA_LINES = { greeting: "One game. I'll be quick. The dogs eat at six.", victory: "Sorry. The dogs were hungry.",
  defeat: "Huh. You read the pass, not the cards.", heroKilled: "That one had a name. ...It still does." };
const mikaDuel = (onWin, onLose) => {
  const d = { duel: "rl_draft_mika", opponent: "mika", arena: "schreibtisch", lines: MIKA_LINES, checkDeck: () => DR.problems(), fixDeck: () => DR.edit(), onWin, onLose };
  Object.defineProperty(d, "deckOverride", { enumerable: true, get: () => DR.myDeck() });
  Object.defineProperty(d, "opponentDeckOverride", { enumerable: true, get: () => DR.mikaDeck() });
  Object.defineProperty(d, "deckId", { enumerable: true, get: () => DR.mikaDeck() ? "mika" : MIKA_FALLBACK });
  return d;
};
const ST = (v) => ({ run: (s) => { dst(s).stage = v; } });
const DRAFT_ON = (s) => RL.open(s, "draft");

scene("rl_draft", { background: "card_shop", steps: [
  { show: ["dex", "mika"] },
  { run: (s) => { if (DR.stale(s)) DR.redeal(s); } },
  WH((s) => RL.has(s, "draft"), { jump: "won" }),
  WH((s) => RL.failed(s, "draft"), { jump: "gone" }),
  WH((s) => !DRAFT_ON(s), { jump: "away" }),
  WH((s) => ["draft", "build", "ready"].indexOf(DR.stage(s)) >= 0, { jump: "resume" }),
  WH((s) => !RL.sst(s, "draft").seen, { jump: "intro" }),
  WH((s) => !!dst(s).redeal && !dst(s).told, { jump: "redeal" }),
  { say: "dex", text: "\"Back for the table? Same deal. One sitting, one game against Mika. Win, and the cards are yours. For after the rally.\"" },
  { jump: "ask" },

  { label: "intro" },
  { text: "The Sleeve & Binder smells of new plastic and old cardboard. On the back table: four place mats, three fat shrink-wrapped packs on each, and a card in marker. RALLY STATION. ONE SITTING." },
  WH(NOT(MET_("dex")), { text: "A bald, broad man with a dark beard and both arms tattooed with cards from wrist to shoulder pushes heavy glasses up his nose to look at you." }),
  WH(NOT(MET_("dex")), { say: "dex", alias: "Tattooed man in a shop apron", text: "\"Dex. My shop. Today it's also a rally station, which means I'm giving away cards. Don't get used to it.\"" }),
  WH(NOT(MET_("dex")), MET("dex", "Dex")),
  { say: "dex", text: "\"You want a marble, you draft for it.\" He taps the place mats one by one. \"Pod of four: you, your two, and Mika. Three packs each, sixteen a pack, same as my Friday table. Take one, pass the rest.\"" },
  { say: "dex", text: "\"Then you build sixty out of what you took. Abilities are on the house. And you play one game against Mika. She plays what she drafted, same as you.\"" },
  WH(NOT(MET_("mika")), { text: "On the stool by the register, a young woman with short teal hair and an apron full of enamel pins opens one eye." }),
  { say: "mika", alias: "Young woman with teal hair", text: "\"One.\" She holds up a finger without opening the other eye. \"Not best of three. Not 'that one didn't count.' One.\"" },
  WH(NOT(MET_("mika")), { say: "mika", alias: "Young woman with teal hair", text: "\"Mika. I usually judge. Today I play, so Dex judges. He's terrible at it. Don't tell him.\"" }),
  WH(NOT(MET_("mika")), MET("mika", "Mika Tanabe")),
  { say: "dex", text: "\"Here's the part that matters, so listen.\" He points the price gun at you. \"Win, and you keep every card you drafted. Yours. Not a loan.\"" },
  { say: "dex", text: "\"Not for today, though. Those go in your binder at home, not in your rally deck. Rally rules: you run what the town handed you, plus what the stations give you.\"" },
  { say: "mika", text: "\"Lose, and the packs go back in the box. And your sheet gets a line through this one. No second sitting.\" A slow blink. \"I'm not mean. I'm just very sure.\"" },
  { show: "victoria" },
  { say: "victoria", text: "\"One attempt. I would like that written on the sheet, so that nobody says afterward that it was unclear.\"" },
  { say: "dex", text: "\"It's on the sheet.\"" },
  { text: "It is. Somebody has underlined it twice." },
  { show: "ashton" },
  { say: "ashton", text: "\"A draft! At last, something with a little glamour.\" He turns his collar so the Spectral stitching catches the light. \"Do sit by me, Vance. I'll pass you the dull ones.\"" },
  { run: (s) => { RL.sst(s, "draft").seen = 1; } },

  { label: "ask" },
  WH((s) => !DR.ready(), { say: "dex", text: "\"Cube's still in the back. Give me a minute and come back.\"" }),
  WH((s) => !DR.ready(), { end: true }),
  { prompt: "One attempt only. Lose against Mika and this station is gone for your team.", choice: [
    { text: "Sit down. One sitting, one game.", hint: "No second try", steps: [ME("\"Deal. One sitting.\""), { say: "dex", text: "\"Good. Sit.\"" }] },
    { text: "Not yet.", steps: [ME("\"Not yet.\""), { say: "dex", text: "\"Table'll be here. So will Mika. She's not going anywhere. She has a stool.\"" }, { end: true }] },
  ] },
  { show: ["dex", "ashton"], for: 1 },
  { text: "Dex slits the shrink wrap on twelve packs with one long pass of a box cutter. Ashton takes the seat to your left before anyone can argue." },
  { run: (s) => { DR.start(s); } },
  { jump: "play" },

  { label: "resume" },
  { say: "dex", text: "\"Your seat's still warm. Sit. The packs didn't move.\"" },

  { label: "play" },
  RL.CLOCK(true),
  { fx: "rl:draft" },
  RL.CLOCK(false),
  WH((s) => DR.stage(s) !== "ready", { say: "dex", text: "\"Not done yet. Your seat stays yours.\"" }),
  WH((s) => DR.stage(s) !== "ready", { end: true }),
  { show: "victoria" },
  { say: "victoria", text: "\"Most of mine have the sea on them. I did not plan that. I think the cards did.\"" },
  { show: "ashton" },
  { say: "ashton", text: "\"I took everything that sparkled, naturally. Mika, darling, you won't mind if I watch from here.\"" },
  { say: "mika", text: "\"Watch quietly.\" She squares her deck with two taps and slides off the stool, which is the most she has moved all day. \"Sit. One game.\"" },
  ST("duel"),
  { label: "duel" },
  mikaDuel([
    { say: "mika", text: "\"Huh.\" She looks at the board for a long moment. \"You read the pass, not the cards. Most people never notice there's a pass.\"" },
    { say: "dex", text: "\"Marble.\" He drops a violet glass marble into your palm, then pushes your whole pile across the table. \"And these. Yours. Keep them in sleeves, not in a pocket.\"" },
    { cards: (s) => DR.keep(s) },
    { run: (s) => { const d = dst(s); d.kept = d.cur && d.cur.pool ? d.cur.pool.length : 0; d.stage = "won"; delete d.cur; } },
    RL.MARBLE("draft"),
    { think: "The drafted cards went into my own collection. Not into the rally box." },
    { say: "dex", text: "\"Binder, not rally deck. I see one of those on a table today, Tomi hears about it, and then the whole square does.\"" },
    { say: "dex", text: "\"The rally box gets something too. Town rules. Pick one.\"" },
    ...RL.PICK({ prompt: "Dex fans three cards across the counter. One goes into your rally box." }),
    RL.TOKENS(3, "Dex, from the till"),
    { show: "victoria" },
    { say: "victoria", text: "\"You won. I would like to look at your cards later, if you do not mind. Only the pictures.\"" },
    { show: "ashton" },
    { say: "ashton", text: "\"Well played, old thing. I'd have won faster, of course. You won more charmingly.\"" },
  ], [
    WH(() => !!dErr(), ST("build")),
    WH(() => !!dErr(), { say: "dex", text: "\"That never got going. Doesn't count.\" He waves at the table. \"Sit back down when you're ready. Same decks.\"" }),
    WH(() => !!dErr(), { end: true }),
    { say: "mika", text: "\"Sorry.\" She doesn't sound sorry. She sounds sleepy. \"The dogs were hungry.\"" },
    { say: "dex", text: "\"Packs go back in the box.\" He sweeps your pile together, not unkindly. \"Station's closed for your team. You knew the deal going in. That's the only way to play one.\"" },
    RL.FAIL("draft"),
    { run: (s) => { const d = dst(s); d.stage = "lost"; delete d.cur; } },
    { show: "victoria" },
    { say: "victoria", text: "\"One attempt. It was written on the sheet.\" A pause. \"That does not make it nicer. It only makes it clear.\"" },
    { show: "ashton" },
    { say: "ashton", text: "\"Never mind, Vance. Drafting is a lottery for people without a deck.\" He says it loud enough for Mika. She does not open her eyes." },
    { think: "A line through the shop on our sheet. There are other stations. Go." },
  ]),
  { end: true },

  { label: "redeal" },
  { text: "The back table has been cleared. Your half-finished pile is gone. Dex is riffling a fresh stack of shrink-wrapped packs like a deck of cards." },
  { say: "dex", text: "\"You got up. Seat went cold, so I swept it.\" He doesn't look up. \"An unfinished sitting doesn't count. Not as a loss, not as a pile. New packs, new table.\"" },
  { say: "mika", text: "\"Only a finished game counts.\" One eye opens. \"You lost time, though. The clock on the square doesn't care about Dex's table.\"" },
  { run: (s) => { RL.sst(s, "draft").told = 1; } },
  { jump: "ask" },

  { label: "won" },
  { say: "dex", text: "\"You've got your marble and your pile. Go spend the cards tomorrow, not today.\"" },
  { say: "mika", text: "\"Say hi to the square for me.\" Eyes closed. \"Not too loud.\"" },
  { end: true },

  { label: "gone" },
  { say: "mika", text: "\"Table's closed for your team. Not personal.\" A pause. \"A little personal. I won.\"" },
  { say: "dex", text: "\"Plenty of other stations in this town. Go find one.\"" },
  { end: true },

  { label: "away" },
  { say: "dex", text: "\"Square's waiting for you. Go. The table will still be here on Friday.\"" },
]
});

// ═══════════ Decktausch bei Josie ═══════════
// Josies Deck (Stand Bibel decks.DECKS.josie, 6.12.2026). Im Spiel wird die ausgelieferte Deckdatei gelesen (rl:josie), damit beide gleich bleiben.
const JOSIE_COPY = { name: "House Special", heroes: ["Sparrow, the Bumbling Buffoon", "Xiong, the Bamboo Guardian", "Pes'zet, the Plague Bringer"],
  main: { "Alchemy": 5, "Barkeeper": 3, "Beer": 4, "Biomancy": 4, "Blow of the Venom Snake": 3, "Fighting": 5, "Golden Ankh": 2, "Hammer Throw": 3, "Heavy Hit": 4, "Juice": 2, "Philosopher's Stone": 3, "Potion Juggler": 3, "Quick Attack": 4, "Stranglehold": 3, "Summoning Magic": 3, "The Brewer's Blade": 3, "Treasure Chest": 3, "Waitress": 3 },
  potions: { "Acid Vial": 2, "Elixir of Immortality": 1, "Elixir of Strength": 2, "Flashbang": 1, "Healing Potion": 2, "Life Serum": 2, "Poison Vial": 2, "Smoke Vial": 1, "Sword in a Bottle": 2 } };
let JOSIE = null;
const parseDeck = (t) => { const d = { name: "", heroes: [], main: {}, potions: {} }; let sec = "";
  for (const l0 of String(t).split(/\r?\n/)) { const l = l0.trim(); if (!l) continue;
    if (/^Name:/.test(l)) { d.name = l.slice(5).trim(); continue; }
    if (/^==/.test(l)) { sec = /HEROES/.test(l) ? "h" : /MAIN/.test(l) ? "m" : /POTION/.test(l) ? "p" : ""; continue; }
    const m = /^(\d+)x\s+(.+)$/.exec(l);
    if (sec === "h") d.heroes.push(l); else if (m && sec === "m") d.main[m[2]] = (d.main[m[2]] || 0) + Number(m[1]); else if (m && sec === "p") d.potions[m[2]] = (d.potions[m[2]] || 0) + Number(m[1]); }
  return d; };
RL.fx("rl:josie", async () => {
  if (JOSIE || typeof fetch !== "function") return;
  try { const r = await fetch("/campaign/decks/academy_josie.txt", { cache: "no-store" }); if (!r.ok) return;
    const d = parseDeck(await r.text()); if (d.heroes.length === 3 && sum(d.main) === 60) JOSIE = d; } catch (e) {}
});
const josieDeck = () => { const d = clone(JOSIE || JOSIE_COPY); d.id = "josie_swap"; d.name = d.name || "House Special"; return d; };
const JOSIE_LINES = { greeting: "Your cards, my hands. Don't take it personally.", victory: "Your deck's fine, kid. You'd just rather be on this side of it.",
  defeat: "Huh. Beaten with my own list.", heroKilled: "Rented Hero. Don't cry for him." };
const josieDuel = (onWin, onLose) => {
  const d = { duel: "rl_swap_josie", opponent: "josie", arena: "pflaster", lines: JOSIE_LINES, checkDeck: () => RL.problems(S), fixDeck: () => RL.edit(), onWin, onLose };
  Object.defineProperty(d, "deckOverride", { enumerable: true, get: () => josieDeck() });
  Object.defineProperty(d, "opponentDeckOverride", { enumerable: true, get: () => { try { return clone(RL.deck(S)); } catch (e) { return null; } } });
  return d;
};

scene("rl_swap", { background: "harbor", steps: [
  { show: "josie" },
  WH((s) => RL.has(s, "swap"), { jump: "won" }),
  WH((s) => !RL.open(s, "swap"), { jump: "away" }),
  WH((s) => !RL.sst(s, "swap").seen, { jump: "intro" }),
  { say: "josie", text: (s) => (RL.sst(s, "swap").tries ? "\"Back on the crate? Same rules. My cards, your mess.\"" : "\"Changed your mind, uphill kid? Same rules. My cards, your mess.\"") },
  { jump: "ask" },

  { label: "intro" },
  { text: "The Mulligan's door is shut, a chalkboard propped against it. CLOSED TUESDAYS. NO EXCEPTIONS. Underneath, in fresher chalk: EXCEPT THE RALLY." },
  { text: "Out on the plank terrace a woman sits on an upturned crate, a second crate for a table, two decks face down on it. Gulls argue over the harbor behind her." },
  WH(NOT(MET_("josie")), { text: "Long dark red hair under a red hairband, arms bare and tattooed with card suits and waves. She gives you a level look." }),
  WH(NOT(MET_("josie")), { say: "josie", alias: "Woman with red hair", text: "\"Josie. That's my bar behind me, and no, it's not open.\"" }),
  WH(NOT(MET_("josie")), MET("josie", "Josie")),
  { say: "josie", text: "\"Tuesday the Mulligan rests.\" She doesn't get up. \"The town still wanted a station, so the station's the step. Sit on the other crate, uphill kid.\"" },
  { say: "josie", text: "\"Here's the game. You play my deck.\" She pushes one stack across. \"I play yours. The one the rally handed you, with whatever you've stuffed into it since.\"" },
  { say: "josie", text: "\"Easiest way to find out what you built is to sit across from it. Beat your own deck with mine and you get a marble.\"" },
  { say: "josie", text: "\"Lose, and you sit back down whenever you like. I'm not going anywhere.\"" },
  { show: "victoria" },
  { say: "victoria", text: "\"I have looked at her cards. There is a great deal of beer in them.\"" },
  { say: "josie", text: "\"It's a bar, kid.\"" },
  { show: "ashton" },
  { say: "ashton", text: "\"Swapping decks with the landlady. How delightfully rustic.\" He dusts the second crate with a silk handkerchief before you sit on it, then sits on it himself, then gets up again." },
  { say: "ashton", text: "\"I'd do it myself, Vance, but the sheet insists on you. Do try to lose with dignity.\"" },
  { run: (s) => { RL.sst(s, "swap").seen = 1; } },

  { label: "ask" },
  { prompt: "Josie plays your rally deck, you play hers. You can come back as often as you like.", choice: [
    { text: "Swap decks and play.", hint: "Duel", steps: [ME("\"Deal.\""), { say: "josie", text: "\"Cut.\" She slides your rally deck to her side of the crate and looks at it the way a mechanic looks at an engine." }] },
    { text: "Later.", steps: [ME("\"Later.\""), { say: "josie", text: "\"Crate's not going anywhere. Neither am I.\"" }, { end: true }] },
  ] },
  { fx: "rl:josie" },
  { run: (s) => { const t = RL.sst(s, "swap"); t.tries = (t.tries || 0) + 1; } },
  josieDuel([
    { say: "josie", text: "\"Huh. Beaten with my own list, by the kid who built the other one.\" Almost a smile. \"Now you know where your deck's thin. Fix it before the square does.\"" },
    RL.MARBLE("swap"),
    { say: "josie", text: "\"Rally box gets a card. Town rules.\" She fans three from a shoebox under the crate. \"Pick.\"" },
    ...RL.PICK({ prompt: "One card from Josie's shoebox goes into your rally box." }),
    RL.TOKENS(2, "Josie, from the tip jar"),
    { show: "victoria" },
    { say: "victoria", text: "\"You played her cards as if they were yours. I could not have done that. I lose very efficiently with my own.\"" },
    { show: "ashton" },
    { say: "ashton", text: "\"Not bad at all. You'd have had it two turns sooner with my line, but who's counting.\" He is." },
  ], [
    WH(() => !!dErr(), { say: "josie", text: "\"That never got started. Doesn't count. Crate's still here.\"" }),
    WH(() => !!dErr(), { end: true }),
    RL.MISS("swap"),
    { say: "josie", text: "\"Your deck beat my deck. Congratulations, sort of.\" She squares both stacks. \"Look at what it did to you. Then sit back down.\"" },
    { show: "ashton" },
    { say: "ashton", text: "\"Beaten by your own cards, old thing. There's a sermon in that somewhere. I shan't give it.\" He gives it." },
    { show: "victoria" },
    { say: "victoria", text: "\"It was a good deck. It was on the wrong side of the crate.\"" },
  ]),
  { end: true },

  { label: "won" },
  { say: "josie", text: "\"You've got your marble. Go on, the square won't wait.\" A beat. \"It will, actually. Don't tell it.\"" },
  { end: true },

  { label: "away" },
  { say: "josie", text: "\"Go on. They're waiting for you up on the square. I'll be on my crate.\"" },
]
});
})(defineWorld, defineScene);
