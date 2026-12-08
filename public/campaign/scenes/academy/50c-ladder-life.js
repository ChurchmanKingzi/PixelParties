// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// DIE LADDER LEBT (Spielgestalter 8.12.2026): „Wann immer es Freetime gibt, soll eine gewisse Chance bestehen, dass ein eligible Charakter
// Rowan herausfordert, insbesondere ein kompetitiver … Die Charaktere untereinander sollen auch auf den Terrassen und in den Domes ranked
// spielen können, wodurch das Board sich täglich ändern kann … eine interne Tabelle mit der kanonischen Stärke der Charaktere … Höherer
// Wert garantiert keinen Sieg, erhöht aber die Wahrscheinlichkeit. Mit einem Charakter zu duellieren und zu tauschen soll diesen geheimen
// Wert langsam aber sicher erhöhen, sodass der ‚Protege‘ eines Spielers allmählich immer stärker wird. Dieser Wert soll NICHT gezeigt werden.“
//
// KANONISCHE STÄRKE (STR, geheim, nirgends angezeigt): wie stark eine Figur sein SOLL. Gewinnchance A gegen B = A³ / (A³ + B³) (bei doppelter Stärke 89 %).
//   Wachstum (vars.lsx_<id>, Faktor, Start 1): jedes Duell gegen Rowan ×1.04 (Hook in _head.html, jedes Duell mit opponent), jeder
//   Kartentausch (96-trade.js) und jede geschenkte Karte (49-card-gifts.js) ×1.02.
//   Namenlose Zeilen der Oberstufe: Stärke aus den benannten Nachbarn auf ihren Startzeilen (ANON), damit die Tafel ohne Rowan ruhig bleibt.
//
// NPC-RANKED (SIM): Jeden Morgen beim Lauf der Tafel (07:45, Kanon) zählen die gestempelten Spiele des Vortags. Je benannter Figur am Tag
//   eine Chance von 5 % + 20 % × Ehrgeiz (COMP), jemanden innerhalb von zwanzig Zeilen zu fordern (meist nach oben, meist nah), dazu 4 %, dass sie
//   von einer namenlosen Zeile darunter gefordert wird. Gewinnt die untere Zeile, tauschen beide (vars.lad_sw, [Zeile, Zeile, Tag,
//   Sieger, Verlierer], Namenlose als ""). Jede Figur höchstens ein Spiel am Tag; nie Rowan, Lilia (Zeile eins) oder Zeynep (Stempel);
//   nicht an den Cup-Tagen 19/20. Fester Würfel je Tag (gleiches Ergebnis nach Neuladen). Ausgewertet in STORY.afterMutate (_tail.html),
//   vars.lad_sim = letzter ausgewerteter Tag. Die Tafel (lad_board) zeigt die Bewegungen der Nacht unter Bekannten.
//
// HERAUSFORDERUNGEN AN ROWAN (Ereignis lad_call aus 99z-ladder-call.js, ans Ende der Ereignisliste, damit Geschichte vorgeht):
//   ab Tag 3 in der freien Zeit 15:10–21:00 (Zeyneps Stempelzeiten), auf dem Campus, wenn Rowan heute noch kein Ranked-Spiel hatte und in
//   den nächsten 75 Minuten kein anderes Ereignis ansteht. Wer: bekannte Figuren mit Deck in Reichweite, ohne Spiel gegen Rowan in den
//   letzten sieben Tagen; vor allem Figuren UNTER Rowan (Gewicht 0,2 + COMP), sehr ehrgeizige (COMP ≥ 0,6) selten auch von oben (wenn
//   Rowan diese Woche noch nicht aufgestiegen ist). Tageschance min(35 %, 10 % × Summe der Gewichte), Uhrzeit fest je Tag.
//   Rowan nimmt an (ladr_play_<id> aus 50b, Terraces, Zeynep, Tischpreis) oder lehnt ab (ehrgeizige Figuren −1 Zuneigung; nur für heute).
// VARS: lsx_<id>, lad_sim, lad_call (Tag der Herausforderung), lad_c (Herausforderer), lad_cd_<id> (abgelehnt am Tag).
(function (world, scene) {
const LR = () => STORY.ladderRanked || {}, B = () => STORY.orBoard || {};
const V = (s) => s.vars || (s.vars = {});
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const N = (text, o) => Object.assign({ text }, o || {});
const ME = (text) => ({ say: "rowan", text });

// ── Kanonische Stärke (geheim) ──
const STR = {
  lilia: 1000000, saoirse: 800, dom: 520, kenji: 480, priya: 400, sebastian: 380, octavia: 360, willas: 330, baraka: 320, ophelia: 300,
  zeynep: 290, tariq: 260, wren: 240, lucas: 225, imara: 210, shirin: 195, tavita: 180, thandi: 170, keoni: 155, brant: 145, cati: 135,
  bex: 125, gani: 115, pilar: 108, felix: 95,
  georgie: 200, branden: 150, magnus: 140, fiona: 135, gideon: 130, inya: 120, rana: 115, eberhart: 110, junho: 90, noor: 85, ashton: 85,
  dmitri: 85, freya: 80, tobias: 80, livvie: 80, teobalt: 75, mikoto: 75, sammy: 70, tomi: 70, viktor: 65, jessica: 55, hedda: 55,
  pippa: 50, sunny: 50, leona: 50, maisie: 50, trixie: 50, rafa: 50, cas: 50, nathan: 45, ed: 45, anni: 45, baylee: 35, eloise: 35,
  marit: 25, victoria: 15
};
// Ehrgeiz (0–1): wie oft jemand ranked fordert; ab 0,6 fordert er Rowan auch von oben
const COMP = { inya: .95, magnus: .9, priya: .85, gideon: .8, rana: .8, dom: .7, willas: .7, eberhart: .7, octavia: .6, fiona: .6,
  tariq: .6, brant: .6, kenji: .6, nathan: .55, jessica: .5, ashton: .5, branden: .5, junho: .5, sebastian: .4, dmitri: .4, imara: .4,
  victoria: .3, marit: .3, georgie: .25, saoirse: .1, felix: .05, tomi: .05 };
const COMP_OF = (id) => COMP[id] != null ? COMP[id] : .3;
const GROW = { duel: 1.04, trade: 1.02, gift: 1.02 };
const STRENGTH = (s, id) => (STR[id] || 60) * (V(s)["lsx_" + id] || 1);
function grow(s, id, kind) {
  if (!s || !STR[id] || !GROW[kind]) return;
  const v = V(s); v["lsx_" + id] = Math.round((v["lsx_" + id] || 1) * GROW[kind] * 10000) / 10000;
}
// Namenlose Zeilen: geometrisch zwischen den benannten Nachbarn auf ihren Startzeilen; unter 106 (abgerutscht) 70
let ANCH = null;
function ANON(line) {
  if (!ANCH) { const U = B().upper || {}; ANCH = Object.keys(U).filter(id => id !== "lilia" && STR[id]).map(id => [U[id], STR[id]]).sort((a, b) => a[0] - b[0]); ANCH.push([106, 75]); }
  if (line > 106) return 70;
  if (line <= ANCH[0][0]) return ANCH[0][1];
  for (let i = 1; i < ANCH.length; i++) { const [l1, v1] = ANCH[i - 1], [l2, v2] = ANCH[i];
    if (line <= l2) return Math.round(v1 * Math.pow(v2 / v1, (line - l1) / (l2 - l1))); }
  return 70;
}
const WINP = (a, b) => Math.pow(a, 3) / (Math.pow(a, 3) + Math.pow(b, 3));   // Gewinnchance a gegen b
const HASH = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const RNG = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ── Ein Tag NPC-Ranked auf den Terraces und in den Domes ──
const NO_SIM = new Set(["rowan", "lilia", "zeynep"]);
function simDay(s, d, slot) {
  if (d === 19 || d === 20) return [];
  const rnd = RNG(HASH("lad|" + d)), out = [], played = new Set();
  const lineOf = {}; for (const [r, id] of Object.entries(slot)) lineOf[id] = +r;
  const ids = Object.keys(STR).filter(id => !NO_SIM.has(id) && lineOf[id]).sort();
  const play = (hi, lo) => {
    const idHi = slot[hi] || "", idLo = slot[lo] || "";
    const sHi = idHi ? STRENGTH(s, idHi) : ANON(hi), sLo = idLo ? STRENGTH(s, idLo) : ANON(lo);
    if (idHi) played.add(idHi); if (idLo) played.add(idLo);
    if (rnd() < WINP(sLo, sHi)) {
      if (idLo) slot[hi] = idLo; else delete slot[hi]; if (idHi) slot[lo] = idHi; else delete slot[lo];
      if (idLo) lineOf[idLo] = hi; if (idHi) lineOf[idHi] = lo;
      out.push([lo, hi, d, idLo, idHi]);
    }
  };
  for (const id of ids) {
    if (played.has(id)) continue;
    const L = lineOf[id], r = rnd();
    if (r < .05 + .2 * COMP_OF(id)) {
      const up = rnd() < .75;
      for (let k = 0; k < 4; k++) {
        const off = 1 + Math.floor(Math.pow(rnd(), 1.6) * 20), T = up ? L - off : L + off, o = slot[T];
        if (T < 2 || T > 144 || NO_SIM.has(o) || (o && played.has(o))) continue;
        play(Math.min(L, T), Math.max(L, T)); break;
      }
    } else if (r > .96) {                                   // eine namenlose Zeile darunter fordert
      for (let k = 0; k < 4; k++) { const T = L + 1 + Math.floor(Math.pow(rnd(), 1.6) * 20); if (T > 144 || slot[T]) continue; play(L, T); break; }
    }
  }
  return out;
}
// Auswerten bis gestern (der Morgenlauf); höchstens 60 Tage auf einmal
function ensure(s) {
  if (!s || !s.vars || s.day < 3) return;
  const v = s.vars, last = v.lad_sim || 1; if (last >= s.day - 1) return;
  if (!v.ladder && !(s.flags || {}).placement_done) return;
  if (!B().all) return;
  for (let d = Math.max(2, last + 1, s.day - 60); d <= s.day - 1; d++) {
    const out = simDay(s, d, B().all(s));
    if (out.length) { if (!(v.lad_sw || []).length) v.lad_l0 = LR().my ? LR().my(s) : v.ladder; v.lad_sw = (v.lad_sw || []).concat(out); }
    v.lad_sim = d;
  }
}
STORY.afterMutate = STORY.afterMutate || [];
STORY.afterMutate.push(ensure);

// Bewegungen der letzten Nacht unter Bekannten (für die Tafel)
function moves(s) {
  const f = s.flags || {}, known = (id) => !!id && !!f["met_" + id], ln = (id) => B().line(s, id);
  const L = ((s.vars || {}).lad_sw || []).filter(p => p[2] === s.day - 1 && p.length >= 5 && (known(p[3]) || known(p[4])));
  return L.slice(0, 6).map(([lo, hi, , w, l]) => w && l ? (known(w) ? ln(w) : "A name you don't know") + " took line " + hi + " from " + (known(l) ? ln(l) : "somebody you don't know")
    : w ? ln(w) + " climbed to line " + hi : ln(l) + " dropped to line " + lo);
}

// ── Herausforderungen an Rowan ──
const ON_CAMPUS = (s) => { try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return !m || P.regionOfMap(m) === "academy"; } catch (e) { return true; } };
const HAS = (id) => { const D = STORY.duelTalk || {}; return D.hasDeck ? D.hasDeck(id) : false; };
function callers(s) {
  const v = V(s), f = s.flags || {}, me = LR().my(s), out = [];
  const climbed = v.lad_up != null && LR().week(v.lad_up) === LR().week(s.day);
  for (const id of Object.keys(STR)) {
    if (NO_SIM.has(id) || !f["met_" + id] || f["follow_" + id] || !HAS(id)) continue;
    const o = LR().line(s, id); if (!o || Math.abs(o - me) > 20) continue;
    if (v["lad_vs_" + id] != null && s.day - v["lad_vs_" + id] < 7) continue;
    if (v["lad_cd_" + id] === s.day) continue;
    const c = COMP_OF(id), w = o > me ? .2 + c : (c >= .6 && !climbed ? .25 * c : 0);
    if (w > 0) out.push([id, w]);
  }
  return out;
}
// steht in den nächsten 75 Minuten ein anderes Ereignis an? (dann wartet die Herausforderung, die Geschichte geht vor)
function soon(s) {
  for (const ev of (STORY.world.events || [])) {
    if (!ev || ev.id === "lad_call" || ev.at || ev.from == null) continue;
    if (ev.once !== false && s.eventsDone && s.eventsDone[ev.id || ev.scene]) continue;
    if (ev.day != null && ev.day !== s.day) continue;
    const t = HM(ev.from); if (t > s.minutes && t <= s.minutes + 75) return true;
  }
  return false;
}
function due(s) {
  const v = V(s);
  if (!s || s.day < 3 || s.day === 19 || s.day === 20 || v.lad_call === s.day || v.lad_day === s.day) return false;
  const h = HASH("call|" + s.day), at = HM("15:10") + (h % 330);
  if (s.minutes < at || s.minutes >= HM("21:00") || !ON_CAMPUS(s)) return false;
  const C = callers(s); if (!C.length) return false;
  const sum = C.reduce((a, c) => a + c[1], 0), chance = Math.min(.35, .1 * sum);
  if ((HASH("roll|" + s.day) % 1000) / 1000 >= chance) return false;
  return !soon(s);
}
function pick(s) {
  const C = callers(s); if (!C.length) return null;
  const sum = C.reduce((a, c) => a + c[1], 0); let x = (HASH("pick|" + s.day) % 10000) / 10000 * sum;
  for (const [id, w] of C) { if ((x -= w) < 0) return id; } return C[C.length - 1][0];
}
STORY.ladderLife = { grow, ensure, moves, due, pick, callers, sim: simDay, anon: ANON, _str: (s, id) => STRENGTH(s, id) };

// Die Ansprache (eigene Zeilen für einige, sonst allgemein; der Name laut, wie es die Regel will)
const CALL = {
  magnus: "\"Vance.\" Magnus stops a careful arm's length away, tablet first. \"Prospero challenges Vance. Ranked.\" He says it like a result that hasn't happened yet. \"The model says I'm due.\"",
  inya: "\"Rowan Vance!\" Inya plants herself in front of you, hands on hips, all five foot nothing of her. \"Inya Bell challenges you. Ranked. Out loud, see? Rules.\"",
  gideon: "Gideon falls into step beside you, smiling with his mouth. \"Gideon Pryce challenges Rowan Vance. Ranked.\" A glance around. \"There. Witnesses and everything.\"",
  nathan: "\"ROWAN!\" Nathan skids to a halt in front of you. \"Nathan Whisper challenges Rowan Vance! RANKED! Did I say it right? I practiced on Baylee!\"",
  rana: "Rana stops in front of you. \"Marika. Challenging Vance. Ranked.\" That's all of it.",
  priya: "Priya takes three slow breaths before she speaks. Always three. \"Raman challenges Vance. Ranked. Fair?\"",
  eberhart: "Eberhart gives you a small bow, exactly as deep as a formality requires. \"Eberhart von Düsterwald challenges Rowan Vance. Ranked. As is customary.\"",
  willas: "\"Oi! Vance!\" Willas comes over at a jog, jacket tied round his waist. \"Willas Tann challenges you, ranked, out loud and all that. Come on. Hurts us first.\"",
  octavia: "Octavia stops in front of you with a leather notebook already open. \"Octavia Sterling challenges Rowan Vance. Ranked. Formally.\" She writes it down as she says it."
};
const NO_REPLY = { magnus: "\"Noted.\" A swipe. \"In the model that's a draw. You'd hate the model.\"", inya: "\"Coward.\" She's grinning. \"Tomorrow, then. I'm writing it on my hand.\"",
  nathan: "\"Oh! Okay! That's fine! That's TOTALLY fine!\" It is visibly not fine for about four seconds. \"Tomorrow!\"" };

const CALL_IDS = Object.keys(STR).filter(id => !NO_SIM.has(id));
for (const id of CALL_IDS) {
  const play = LR().scene ? (LR().scene(id), "ladr_play_" + id) : null;
  if (!play || !STORY.scenes[play]) continue;
  scene("ladc_" + id, { steps: [
    { say: id, text: CALL[id] || ((s) => "\"" + LR().formal(id) + " challenges Rowan Vance. Ranked.\" Said aloud, by name, to your face, the way the rules want it.") },
    N((s) => { const me = LR().my(s), o = LR().line(s, id); return "Line " + o + " challenging line " + me + ": " + (o > me ? WORDS(o - me) + " below you" : WORDS(me - o) + " above you") + ", inside twenty. Zeynep stamps till ten."; }),
    { choice: [
      { text: "\"Accepted. Terraces.\"", hint: "Ranked", steps: [ME("\"Accepted. Terraces.\""), { scene: play }] },
      { text: "\"Not today.\"", steps: [ME("\"Not today.\""),
        { run: (s) => { V(s)["lad_cd_" + id] = s.day; } },
        { say: id, text: NO_REPLY[id] || (COMP_OF(id) >= .6 ? "\"Your call. It'll keep. I won't, for long.\"" : "\"Another day, then.\"") },
        ...(COMP_OF(id) >= .6 ? [AFF(id, -1, "Turned down their ranked challenge")] : []),
        { time: 2 }] }
    ] }
  ] });
}
scene("lad_call", { steps: [
  { run: (s) => { const v = V(s); v.lad_call = s.day; v.lad_c = pick(s) || ""; } },
  ...CALL_IDS.filter(id => STORY.scenes["ladc_" + id]).map(id => ({ when: (s) => V(s).lad_c === id, scene: "ladc_" + id })),
  { run: (s) => { delete V(s).lad_c; } }
] });

// Bewegungen der Nacht auf der Tafel (lad_board aus 50b, vor Rowans Reichweite)
if (STORY.scenes.lad_board) {
  const st = STORY.scenes.lad_board.steps;
  st.splice(2, 0, { when: (s) => moves(s).length > 0, text: (s) => "Since yesterday's run: " + moves(s).join(" · ") + "." });
}
})(defineWorld, defineScene);
