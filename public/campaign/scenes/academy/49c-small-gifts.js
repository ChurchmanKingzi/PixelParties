// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// KLEINE GESCHENKE VON FIGUREN AN ROWAN (Wunsch des Autors: „Und Karten, die andere einem schenken … sollen Common sein – so kann
// man diese Geschenke nicht einfach zurückgeben, um Affection zu bekommen. Und speaking of: Solche kleinen Preise sollten sehr
// häufig sein.“ Später zurückgenommen: „Und die Geschenke sind jetzt zu häufig, habe ich das Gefühl.“, siehe HÄUFIGKEIT unten.)
//
// ZEILEN (verbindliches Format, geschrieben in src/49d-small-gift-lines.js):
//   STORY.smallGift = STORY.smallGift || { lines: {} };
//   STORY.smallGift.lines["<id>"] = { card: ["\"…\""], coins: ["\"…\""], thing: ["\"…\""] };
//   card/coins/thing je 1–3 Varianten (eine je Tag), Text der Figur inkl. Anführungszeichen wie in say-Schritten; eine Zeile, die
//   NICHT mit einem Anführungszeichen beginnt, ist Erzähltext. Die Zeilen nennen weder Kartennamen noch Betrag (das sagt die
//   Übergabezeile danach). thing = Booster Pack oder Trinket. Ohne Eintrag: allgemeine Zeilen (SG_GEN, ohne Stimme).
//   Die Zeilen werden erst beim Spielen gelesen (49d lädt nach dieser Datei).
//
// MECHANIK
//   Haken: 99-talk-route.js spielt in jeder Gesprächshülle talkw_<id>_<stufe> nach der Stufen-Szene sgift_<id>, wenn
//   STORY.smallGift.due(s, id) gilt; davor merkt STORY.smallGift.mark(s, id) die Zuneigung (ein Gespräch, das Zuneigung gekostet
//   hat, endet ohne Geschenk, ebenso das Gespräch, in dem Rowan die Figur erst kennenlernt).
//   due:  ab Tag 1 abends (nach den Placements, ab 18:00) bzw. Tag 2 · Name bekannt (met_<id>) · Rowan folgt der Figur nicht ·
//         Zuneigung (Startwert DATA.startAff + s.vars.aff_<id>, wie im People-Fenster) mindestens 8 und im Gespräch nicht
//         gesunken · HÄUFIGKEIT (Autor, später: „Und die Geschenke sind jetzt zu häufig, habe ich das Gefühl.“; vorher 55 % und
//         alle 3 Tage je Figur, ohne Gesamtsperre):
//           je Figur höchstens alle 7 Tage (SG_GAP, s.vars.sg_last_<id>) · Würfel aus Figur und Tag (SG_ROLL, 30 %) ·
//           über ALLE Figuren höchstens ein Geschenk je 3 Tage (SG_GAP_ALL, s.vars.sg_last_any; zählt ab dem Tag des letzten).
//           Ergebnis (Simulation über 120 Tage, tägliche Gespräche mit Figuren ab Zuneigung 8): von einer einzelnen Figur etwa
//           alle zweieinhalb bis drei Wochen ein Geschenk; über alle Figuren zusammen bei vier bis acht solchen Gesprächen täglich
//           etwa eins alle vier bis fünf Spieltage, bei nur ein, zwei engen Bekannten alle ein bis zwei Wochen (vorher: bei sechs
//           Figuren fast täglich eins) · nicht Rowan, Marrow, Lilia.
//   Was (zweiter Würfel aus Figur und Tag):
//     coins  2–6 Smug Coins (45 %)                          card  eine COMMON-Karte aus ihrem Deck, from: id (35 %)
//     thing  ein Trinket aus 48-finds.js, das sie selbst weder liebt noch ablehnt und das Rowan gerade nicht hat (12 %),
//            sonst bzw. selten ein Booster Pack (8 %)
//     Kinder (Georgie, Branden): nie Geld, nur Karte oder Trinket. Ohne Duelldeck: Münzen statt Karte (Kinder: Trinket).
//   Ablauf: Einleitung (Erzähltext) → Zeile der Figur (lines[id][card|coins|thing] bzw. SG_GEN) → Übergabe mit Popup über die
//   vorhandenen Schritte (coins/card/item) → kurzer Dank Rowans. Keine Zuneigung (das Geschenk kommt von der Figur).
//   Gesetzt: s.vars.sg_last_<id> und s.vars.sg_last_any (Tag), s.vars.small_gifts (Anzahl), s.smallGiftLog = [[id, Tag, Art, Was], …] (die letzten 60),
//   bei Trinkets s.itemFrom[id] = [Name, …] (für eine spätere Rückgabesperre in 48-finds.js), NOTE beim ersten Mal.
STORY.smallGift = STORY.smallGift || { lines: {} };
STORY.smallGift.lines = STORY.smallGift.lines || {};

const SG_NO = new Set(["rowan", "marrow", "lilia"]);
const SG_KIDS = new Set(["georgie", "branden"]);
const SG_HASH = (str) => { let h = 7; for (const c of str) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const SG_ROLL = 30, SG_GAP = 7, SG_GAP_ALL = 3, SG_MIN = 8;   // Häufigkeit: siehe Kopf (je Figur alle 7 Tage, 30 %, insgesamt höchstens eins je 3 Tage)
const SG_DAYOK = (s) => s.day > 1 || (s.day === 1 && (s.vars || {}).pl_phase === "done" && s.minutes >= 1080);
const SG_AFF = (s, id) => { const A = (typeof DATA !== "undefined" && DATA && DATA.startAff) || {}; const b = A[id] != null ? A[id] : A["default"] != null ? A["default"] : 8;
  return b + ((s.vars || {})["aff_" + id] || 0); };
const SG_POOL = (id) => (STORY.duelPrize && STORY.duelPrize.pool) ? STORY.duelPrize.pool(id) : [];
// Trinkets, die die Figur weder liebt noch ablehnt (48-finds.js: GIFTS[id].love/hate, LOVE_ANY[id])
function SG_THINGS(id) {
  const F = STORY.finds; if (!F || !F.TRINKETS) return [];
  const g = (F.GIFTS || {})[id] || {}, any = (F.LOVE_ANY || {})[id], skip = new Set([].concat(Object.keys(g.love || {}), Object.keys(g.hate || {}), any ? [any[0]] : []));
  return Object.keys(F.TRINKETS).filter(t => !skip.has(t));
}
// Was es heute wäre: { kind: "coins"|"card"|"thing"|"pack", n, card, item }
function SG_WHAT(s, id) {
  const h = SG_HASH("gift|" + id + "|" + s.day), r = h % 100, kid = SG_KIDS.has(id), pool = SG_POOL(id), F = STORY.finds;
  const free = SG_THINGS(id).filter(t => !((s.items || {})[F.TRINKETS[t].name] > 0));
  let kind = kid ? (r < 75 ? "card" : "thing") : (r < 45 ? "coins" : r < 80 ? "card" : r < 92 ? "thing" : "pack");
  if (kind === "card" && !pool.length) kind = kid ? "thing" : "coins";
  if (kind === "thing" && !free.length) kind = kid ? (pool.length ? "card" : "none") : "coins";
  if (kind === "none") return null;
  const k = Math.floor(h / 100);
  if (kind === "coins") return { kind, n: 2 + (k % 5) };
  if (kind === "card") return { kind, card: pool[k % pool.length] };
  if (kind === "thing") return { kind, item: F.TRINKETS[free[k % free.length]].name };
  return { kind: "pack", item: "Booster Pack" };
}
const SG_DUE = (s, id) => !!s && !SG_NO.has(id) && !!(STORY.world.cast || {})[id] && SG_DAYOK(s) && !!(s.flags || {})["met_" + id] && !(s.flags || {})["follow_" + id]
  && SG_AFF(s, id) >= SG_MIN && (s.vars.sg_aff0_id !== id || (SG_AFF(s, id) >= (s.vars.sg_aff0 || 0) && s.vars.sg_met0 === 1))
  && (s.vars["sg_last_" + id] == null || s.day - s.vars["sg_last_" + id] >= SG_GAP)
  && (s.vars.sg_last_any == null || s.day - s.vars.sg_last_any >= SG_GAP_ALL)
  && SG_HASH(id + "|" + s.day) % 100 < SG_ROLL && !!SG_WHAT(s, id);
const SG_MARK = (s, id) => { s.vars.sg_aff0_id = id; s.vars.sg_aff0 = SG_AFF(s, id); s.vars.sg_met0 = (s.flags || {})["met_" + id] ? 1 : 0; };

// Allgemeine Zeilen (Figuren ohne eigenen Eintrag in 49d; ohne Stimme, ohne Kartennamen und Betrag)
const SG_GEN = {
  card: ["\"Here. I had a spare of this one, and it's no use to me twice. Go on, it's yours.\"", "\"Take this. I've got another copy, and you'll get more out of it than my binder will.\""],
  coins: ["\"Here. For a coffee. Or a cinnamon roll. Don't argue.\"", "\"Take these. I was paid back today for once, and it feels wrong to keep all of it.\""],
  thing: ["\"I found this and thought of you. Don't ask me why. Just take it.\"", "\"Here. It's nothing, really. I just thought you might like it.\""],
};
const SG_LEAD = ["Before you go, [[ID|they]] stops you with a hand on your sleeve.", "As you turn to leave, [[ID|they]] calls you back.", "[[ID|They]] digs in a pocket before you can go."];
const SG_THANKS = ["\"Thank you. That's really kind.\"", "\"Oh. Thanks. I mean it.\"", "\"You didn't have to. Thank you.\""];
const SG_SAYS = (t) => typeof t === "string" && t.charAt(0) === "\"";
const SG_PICK = (a, k) => Array.isArray(a) ? (a.length ? a[k % a.length] : null) : (a || null);
function SG_LINE(s, id) {
  const v = s.vars, L = (STORY.smallGift.lines || {})[id] || {}, key = v.sg_kind === "pack" ? "thing" : v.sg_kind, k = (s.day || 0) + SG_HASH(id);
  return SG_PICK(L[key], k) || SG_PICK(SG_GEN[key], k) || "";
}
function sgiftScene(id) {
  if (SG_NO.has(id) || !(STORY.world.cast || {})[id]) return null;
  const name = "sgift_" + id; if (STORY.scenes[name]) return name;
  const nm = "[[" + id + "|They]]", is = (k, f) => (s) => s.vars.sg_id === id && s.vars.sg_kind === k && (!f || f(s));
  const line = (s) => SG_LINE(s, id);
  const pool = SG_POOL(id), things = SG_THINGS(id).map(t => STORY.finds.TRINKETS[t].name);
  scene(name, { steps: [
    { run: (s) => { const w = SG_WHAT(s, id); for (const k of ["sg_id", "sg_kind", "sg_n", "sg_card", "sg_item"]) delete s.vars[k]; if (!w) return;
      s.vars.sg_id = id; s.vars.sg_kind = w.kind; if (w.n) s.vars.sg_n = w.n; if (w.card) s.vars.sg_card = w.card; if (w.item) s.vars.sg_item = w.item;
      s.vars["sg_last_" + id] = s.day; s.vars.sg_last_any = s.day; s.vars.small_gifts = (s.vars.small_gifts || 0) + 1;
      (s.smallGiftLog = s.smallGiftLog || []).push([id, s.day, w.kind, w.card || w.item || w.n]); if (s.smallGiftLog.length > 60) s.smallGiftLog.shift();
      if (w.kind === "thing") { s.itemFrom = s.itemFrom || {}; const a = (s.itemFrom[id] = s.itemFrom[id] || []); if (a.indexOf(w.item) < 0) a.push(w.item); } } },
    { when: (s) => s.vars.sg_id !== id, end: true },
    { text: (s) => SG_LEAD[(s.day + SG_HASH(id)) % SG_LEAD.length].replace(/ID/g, id) },
    { when: (s) => SG_SAYS(line(s)), say: id, text: line },
    { when: (s) => !!line(s) && !SG_SAYS(line(s)), text: line },
    ...[2, 3, 4, 5, 6].map(n => ({ when: is("coins", (s) => s.vars.sg_n === n), coins: n, text: nm + " presses " + WORDS(n) + " Smug Coins into your palm." })),
    ...pool.map(n => ({ when: is("card", (s) => s.vars.sg_card === n), card: n, rarity: "common", from: id, text: nm + " hands you a spare " + n + "." })),
    ...things.map(n => ({ when: is("thing", (s) => s.vars.sg_item === n), item: n, text: nm + " puts it in your hand: " + (/^[AEIOU]/.test(n) ? "an " : "a ") + n.toLowerCase() + "." })),
    { when: is("pack"), item: "Booster Pack", text: nm + " hands you a Booster Pack, still sealed." },
    { say: "rowan", text: (s) => SG_THANKS[(s.day + (s.vars.small_gifts || 0)) % SG_THANKS.length] },
    NOTE(id, "Gives you a little something now and then."),
    { run: (s) => { for (const k of ["sg_id", "sg_kind", "sg_n", "sg_card", "sg_item", "sg_aff0", "sg_aff0_id", "sg_met0"]) delete s.vars[k]; } },
    { time: 1 }
  ] });
  return name;
}
STORY.smallGift.due = SG_DUE; STORY.smallGift.mark = SG_MARK; STORY.smallGift.scene = sgiftScene; STORY.smallGift.what = SG_WHAT;
STORY.smallGift.things = SG_THINGS; STORY.smallGift.ROLL = SG_ROLL; STORY.smallGift.GAP = SG_GAP; STORY.smallGift.GAP_ALL = SG_GAP_ALL;
