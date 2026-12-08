// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION } = helpers;
// TAG 2, DER MORGEN (Dienstag): Ladder Season 1 öffnet (Quad, 07:45–08:50) und Orientation Teil 1 (Kowalczyk Lecture Hall, 09:00–10:54).
// Bibel: calendar.EVENTS ladder_s1_opens / orientation, calendar.AGENDA[2] (ls_board, ls_rules, ls_first, o_welcome, o_staff, o_majors,
// o_rules, o_chuck), plot.TIMELINE t_ladder1 / t_orientation, plot.CHARTER (neun Artikel). Touren ab 11:00: 51-orientation-tours.js (Agent B),
// Schnittstelle im Scratchpad (or_contract.md): Flags unten, Übergabe am Brunnen.
//
// ABLAUF
//   07:40–08:04 or_board     Rowan auf dem Quad: die Fallblatt-Tafel klappert alle 144 Namen durch (oben MANN, L. mit einer Lücke darunter,
//                            unten die 38 First-Years 107–144 in Placement-Reihenfolge, Georgie zuerst). Ab 07:50 nur noch das Nachklappern.
//   08:05–08:19 or_season    Prof. Santángel eröffnet Season 1 von den Stufen des Uhrturms: die Ladder-Schleife (Platztausch ±20, Zeyneps
//                            Stempel, Morgenlauf 07:45, gedrucktes Blatt montags ab Tag 8, Top 8 an Stichtagen, erster Tag 31, Listen am
//                            Council-Schalter). Nathan ruft, ob Lilia Mann überhaupt existiert. LILIA TRITT NICHT AUF.
//   08:10–08:44 or_magnus    Magnus sucht Rowan für das erste Ranked-Duell (nur in Reichweite ±20; Rang 143 ist es nicht): jetzt auf den
//                            Terraces (Duell, Zeynep stempelt, Platztausch über vars.or_swap), später, oder nein.
//   08:10–08:49 or_terraces  die Terraces: Dom, Kenji und Priya spielen je eine Schlange von Herausforderern ab.
//   08:50–08:59 or_bell      die Glocke; die First-Years gehen gemeinsam hinauf. Orientation ist PFLICHT (Spielgestalter 7.12.2026):
//                            nur mit Nathan/den Commons gehen oder allein kurz danach; wer nicht auf dem Quad ist, den holt Nathan.
//   09:04–10:39 or_late      Rowan ist (z. B. nach einem langen Duell) nicht im Saal: er geht zu spät hinein, ohne Wahl.
//   Schwänzen (or_hall_missed) und vorzeitiges Gehen (or_hall_left) gibt es nicht mehr; die Flags bleiben nur für alte Spielstände.
//   08:30–10:53 or_hall      Betreten der Kowalczyk Lecture Hall (Innenraum campus_core__1; Ort lecture_hall, siehe Platz unten): der Saal
//                            in fünf Beats nach Bibel-Reihenfolge, jeder vollständig. Wer spät kommt, steht bis zur nächsten Beat-Grenze an der
//                            Rückwand und sitzt dann hinten (or_hall_partial). Ende 10:54 (geplant 10:45; Octavias Rede: Teobalts „nine
//                            minutes over“), dann steht Rowan am Brunnen (Übergabe an die Touren).
//     B1 09:00 Kanzlerin (neun Minuten, nie das Wort Tod: Fiona), alle neun Artikel richtig zitiert (Noor, Eberhart), Umbra House „closed,
//              keep off“, Brandens Frage; die Charter geht auf einem Klemmbrett herum (Heft, Seite neun: Tutor Desk und Annis Druckfehler
//              „shall“ für „may“ in Artikel drei); Noor liest alles und unterschreibt als Letzte; Viktor fehlt (er schwänzt, g2).
//     B2 09:16 das Personal, jede und jeder mit eigener Zeile (Nurse Moreau fehlt: verstauchter Daumen; Chucks Stuhl leer).
//     B3 09:46 die drei Majors (Santángel samt leerem Kapitänsstuhl und Doms Karteikarte, Wren für den Gründer, Ms. Laurent und Bex), die
//              Ladder in Zahlen (Jun-ho: 26 Minuten), Smug Coins (Imara, elf Minuten, drei schreiben mit), Noten (Dr. Blum, neun Minuten Dias im
//              Dunkeln: Sammy); Nurse Moreau kommt, sagt „Infirmary“ und setzt sich.
//     B4 10:28 Charter Duels und Hausregeln (Ms. Kirishima; Hologramm-Insel mit rotem Kasten um Umbra House), der Student Council (Octavia
//              neun Minuten, „available“ statt der vier fröhlichen Wörter: Pilar), dann je eine Zeile von Sebastian, Imara, Tavita, Pilar.
//     B5 10:47 Chuck kommt zu spät (Wren und das Skalpell), neunzig Sekunden Tarleinn-Geschichte (Rowans Online-Name!), Stundenpläne, Pilar
//              liest die Tour-Gruppen: COMMONS mit Tavita Leota, RARE HALL mit Pilar Estévez, SPECTRAL TOWER mit Sebastian Thorne.
//   Sitzplatz (vars.or_seat): commons (Nathan, Baylee) · front (Marit, Jun-ho) · aisle (Fiona am Gang, Sammy) · back (Tobias, Dmitri, Pippa,
//   Victoria am Reihenende, Freya). Je Beat ein Flüstern mit den Nachbarn (Zuneigung ±), dazu Mitschreiben und Einnicken (vorzeitig gehen gibt es nicht).
//
// FLAGS (Übergabe an 51 und spätere Rückblicke): or_hall_done (bis zum Ende da), or_hall_partial (zu spät gekommen oder vorher gegangen),
//   or_hall_left (vorher gegangen; Saal danach zu), or_hall_missed (bewusst geschwänzt), or_charter_signed, or_tours_announced,
//   or_board_seen, or_season_seen, or_magnus_asked, or_magnus_ranked (Duell gespielt), or_magnus_later, or_dozed, or_notes, or_read_page9,
//   or_saw_misprint, or_chuck_story, or_asked_santangel. Vars: or_seat, or_swap ([Rang Rowan, Rang Magnus] nach dem Ranked-Duell).
// STORY.orBoard: order(s) → { Rang: Id } der First-Years 107–144 (nach dem Ranked-Duell mit Magnus getauscht), rank(s, id), line(s, id).
//   Feste Plätze aus den Gesprächsdateien: Georgie 107, Branden 111, Gideon 115, Jessica 117, Magnus 121, Anni 129, Ashton 133, Marit 144,
//   Rowan nach PL_RANK, Nathan 110 (schlug Rowan) bzw. 120 (122, wenn Rowan 120 ist: 121 gehört Magnus). Übrige nach Bilanz und Buchholz;
//   Victoria jeweils ganz unten in ihrer Bilanzgruppe. Gilt nur für den Stand von Tag 2 (spätere Tage ändern die Tafel ohne Szene).
// FIGUREN: Wer teilnimmt, steht dort und nirgends sonst (Objekte unten; Tagesplan und Gesprächsplätze weichen automatisch):
//   Quad 07:40–08:51 zusätzliche Zuschauer (Gesprächshülle ihrer Stufe), Terraces 08:10–08:49 Dom, Kenji, Priya, Saal 08:52–10:53 alle
//   First-Years außer Viktor, das Personal, Council und Battle Team; Nurse Moreau erst ab 10:20, Chuck ab 10:47.
// GEMEINSAME DATEIEN: 91-ambient.js (LOCKS campus_core__1 fragt STORY.orientation.open), 45-days.js (day2_morning ohne Testfassungs-Hinweis).
(function () {
  // Der Innenraum der Lecture Hall (campus_core__1) hat keinen Platz: ohne ihn bliebe der Ort beim Betreten „quad“, und or_hall könnte nicht
  // auslösen. Ein Platz an der Tür (innen) macht ihn zum Ort lecture_hall (walkedInto in _tail.html).
  if (typeof window === "undefined" || !window.CalderaIsland || window.CalderaIsland.__orHall) return;
  const CI = window.CalderaIsland, P0 = CI.patch; CI.__orHall = true;
  CI.patch = function (D) {
    const r = P0.apply(this, arguments), M = (r || D) && (r || D).maps, H = M && M.campus_core__1;
    if (H && !(H.places || []).some(p => p.id === "lecture_hall"))
      H.places = (H.places || []).concat([{ id: "lecture_hall", name: "Kowalczyk Lecture Hall", x: 12, y: 15, text: "Two hundred seats in tiers, a hologram table in the pit, and a felt playmat on every desk." }]);
    return r;
  };
})();
(function (world, scene) {
const W = STORY.world, L = W.locations;
if (L.lecture_hall) {
  L.lecture_hall.background = "lecture_hall";                             // das gemalte Bild des Hörsaals
  // Durch die Tür vom Quad: eine Minute (sonst zehn, und wer um 08:55 an der Tür steht, käme zu spät)
  L.lecture_hall.travelFrom = Object.assign({}, L.lecture_hall.travelFrom, { quad: 1, clock_tower: 1, library: 2, classroom: 2, faculty_wing: 2 });
}
const HALL_BG = "lecture_hall";
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const D2 = (s) => s.day === 2;
const F = (k) => (s) => !!s.flags[k], NF = (k) => (s) => !s.flags[k];
const MT = (id) => (s) => !!s.flags["met_" + id];
const AND = (...f) => (s) => f.every(g => g(s)), NOT = (f) => (s) => !f(s);
const SEAT = (k) => (s) => s.vars.or_seat === k;
const N = (text, o) => Object.assign({ text }, o || {});
const SAY = (id, text, o) => Object.assign({ say: id, text }, o || {});
const ME = (text) => ({ say: "rowan", text });
const TH = (text, o) => Object.assign({ think: true, text }, o || {});
const AT = (t) => ({ run: (s) => { if (s.minutes < t) s.minutes = t; } });
const IF = (c, st) => Object.assign({}, st, { when: c });
// Wo steht Rowan? (Karte, falls vorhanden; sonst der Ort der Geschichte)
const onMap = (re) => { try { return typeof CMAP !== "undefined" && CMAP && CMAP.A && re.test(CMAP.A.id); } catch (e) { return false; } };
const ON_QUAD = (s) => s.location === "quad";                              // auf der Karte campus_core ist „quad“ der einzige Platz im Freien
const ON_TERR = (s) => s.location === "duel_terraces";
const IN_HALL = (s) => s.location === "lecture_hall";

// ── Zeiten (Minuten) ──
const T_OPEN = HM("08:30"), T_BELL = HM("08:50"), T_START = HM("09:00"), T_SIGN = HM("09:09"), T_B2 = HM("09:16"), T_B3 = HM("09:46"),
  T_B4 = HM("10:28"), T_B5 = HM("10:47"), T_END = HM("10:54");
const HALLDAY = (s) => s.day === 2 && !s.flags["or_hall_left"] && !(s.eventsDone && s.eventsDone["or_hall"] && !IN_HALL(s));
STORY.orientation = {
  // Tür der Lecture Hall (91-ambient.js, LOCKS): offen von 08:30 bis zum Ende, nicht mehr für den, der gegangen ist
  open: (s) => !!s && HALLDAY(s) && s.minutes >= T_OPEN && s.minutes < T_END,
  attended: (s) => !!(s && s.flags && (s.flags.or_hall_done || s.flags.or_hall_partial)),
  T: { T_OPEN, T_BELL, T_START, T_B2, T_B3, T_B4, T_B5, T_END }
};

// ── Die Tafel: First-Years 107–144 in Placement-Reihenfolge ──
const SUR = { rana: "Marika", nathan: "Whisper", baylee: "Halvorsen", freya: "Nordlicht", hedda: "Njord", trixie: "Hollis", inya: "Bell", livvie: "Thana",
  maisie: "Voltage", fiona: "Blackwood", leona: "Helical", viktor: "Hale", tomi: "Reyes", ed: "Venture", sammy: "Counts", tobias: "Crowe", dmitri: "Volkov",
  eberhart: "von Düsterwald", mikoto: "Yamaguchi", teobalt: "Fullington", junho: "Park", cas: "Abernathy", rafa: "Okonjo", marit: "Solberg", eloise: "Lafayette",
  noor: "Al-Sayed", sunny: "Aldane", pippa: "Lund", victoria: "Capulet", georgie: "Santa", jessica: "Montclair", anni: "Brandt", ashton: "Beaumont-Lyle",
  gideon: "Pryce", magnus: "Prospero", freddie: "Camara", branden: "Sunflower" };
const INI = { junho: "J" };
const PLR = { WWW: 108, WWL: 112, WLW: 116, LWW: 120, WLL: 126, LWL: 130, LLW: 134, LLL: 143 };
const FIX = { georgie: 107, branden: 111, gideon: 115, jessica: 117, magnus: 121, anni: 129, ashton: 133, marit: 144 };
const PATH = (s) => ["placement_rana", "placement_r2", "placement_r3"].map(k => (s.duels || {})[k] === "won" ? "W" : "L").join("");
function boardBase(s) {
  let T; try { T = PL_TAB(s); } catch (e) { return null; }
  if (!T || T.length < 3) return null;
  const Wn = {}, O = {}; for (const id of PL_IDS) { Wn[id] = 0; O[id] = []; }
  for (const R of T) for (const g of R) { if (!g[2]) return null; Wn[g[2]]++; O[g[0]].push(g[1]); O[g[1]].push(g[0]); }
  const BH = {}; for (const id of PL_IDS) BH[id] = O[id].reduce((a, o) => a + Wn[o], 0) - (id === "victoria" ? 100 : 0);
  const rowan = PLR[PATH(s)] || (s.vars || {}).ladder || 143;
  const nBeat = (s.vars || {}).placement_r3 === "nathan" && (s.duels || {}).placement_r3 === "lost";
  const fix = Object.assign({}, FIX, { rowan, nathan: nBeat ? 110 : (rowan === 120 ? 122 : 120) });
  const n = [0, 0, 0, 0]; for (const id of PL_IDS) n[Wn[id]]++;
  const start = { 3: 107, 2: 107 + n[3], 1: 107 + n[3] + n[2], 0: 107 + n[3] + n[2] + n[1] };
  const slot = {};
  for (const [id, r] of Object.entries(fix)) { const w = Wn[id]; if (r >= start[w] && r < start[w] + n[w] && !slot[r]) slot[r] = id; else delete fix[id]; }
  const rest = PL_IDS.filter(id => !(id in fix)).sort((a, b) => Wn[b] - Wn[a] || BH[b] - BH[a] || PL_IDS.indexOf(a) - PL_IDS.indexOf(b));
  for (const w of [3, 2, 1, 0]) { const free = []; for (let r = start[w]; r < start[w] + n[w]; r++) if (!slot[r]) free.push(r);
    rest.filter(id => Wn[id] === w).forEach((id, i) => { slot[free[i]] = id; }); }
  return { slot, Wn };
}
// Die benannten Oberstufen-Schüler auf den Zeilen 1–106 (Spielgestalter 8.12.2026: Ranked-Duelle selbst starten; die übrigen Zeilen
// gehören Schülern ohne Namen in der Geschichte). Zeile 1 Lilia, 2 Saoirse (die „Nummer zwei“ aus 51c), das Battle Team oben, dann nach
// Spielstärke (Bibel duel.skill) mit Lücken, damit von 107 aus immer jemand Benanntes in Reichweite steht (±20).
const UPPER = { lilia: 1, saoirse: 2, dom: 3, kenji: 4, priya: 5, sebastian: 6, octavia: 7, willas: 8, baraka: 10, ophelia: 13, zeynep: 16,
  tariq: 20, wren: 24, lucas: 28, imara: 33, shirin: 38, tavita: 43, thandi: 48, keoni: 54, brant: 60, cati: 66, bex: 72, gani: 78,
  pilar: 84, felix: 92 };
const SUR_UP = { lilia: "Mann", saoirse: "Flynn", dom: "Achterberg", kenji: "Watanabe", priya: "Raman", sebastian: "Thorne", octavia: "Sterling",
  willas: "Tann", baraka: "Otieno", ophelia: "Capulet", zeynep: "Arslan", tariq: "Aziz", wren: "Ishikawa", lucas: "Brennan", imara: "Adeyemi",
  shirin: "Daneshvar", tavita: "Leota", thandi: "Mokoena", keoni: "Kahale", brant: "Kessler", cati: "Fagundes", bex: "Calloway", gani: "Villaluz",
  pilar: "Estévez", felix: "Okoro" };
// Platztausche aus Ranked-Duellen (50b-ladder-ranked.js): vars.lad_sw = [[Zeile, Zeile], …] in Spielreihenfolge, nach or_swap
const SWAPS = (s, slot) => { for (const p of ((s.vars || {}).lad_sw || [])) { const a = slot[p[0]], b = slot[p[1]];
  if (b) slot[p[0]] = b; else delete slot[p[0]]; if (a) slot[p[1]] = a; else delete slot[p[1]]; } };
function boardOrder(s) {
  const b = boardBase(s); if (!b) return null;
  for (const [id, r] of Object.entries(UPPER)) if (!b.slot[r]) b.slot[r] = id;
  const sw = (s.vars || {}).or_swap;                       // Ranked-Duell mit Magnus: [neuer Rang Rowan, neuer Rang Magnus]
  if (Array.isArray(sw)) { b.slot[sw[0]] = "rowan"; b.slot[sw[1]] = "magnus"; }
  SWAPS(s, b.slot);
  return b;
}
// Ohne vollständige Placement-Tafel (alte Spielstände, Prüfläufe): nur die Oberstufe und Rowan auf seiner Zeile
function boardAll(s) {
  const b = boardOrder(s); if (b) return b;
  const slot = {}; for (const [id, r] of Object.entries(UPPER)) slot[r] = id;
  const v = s.vars || {}, start = Array.isArray(v.or_swap) ? v.or_swap[0] : null;
  if ((v.lad_sw || []).length) { const L0 = v.lad_l0 || start || 143; slot[L0] = "rowan"; SWAPS(s, slot); }
  else slot[v.ladder || 143] = "rowan";
  return { slot, Wn: {} };
}
const rankOf = (s, id) => { const b = boardAll(s);
  for (const [r, x] of Object.entries(b.slot)) if (x === id) return +r; return id === "rowan" ? ((s.vars || {}).ladder || null) : null; };
const lineOf = (s, id) => {
  if (id === "rowan") { const v = s.vars || {}; return String(v.pl || "Vance").toUpperCase() + ", " + String(v.pn || "Rowan").charAt(0).toUpperCase() + "."; }
  return (SUR[id] || SUR_UP[id] || id).toUpperCase() + ", " + (INI[id] || id.charAt(0).toUpperCase()) + ".";
};
const REC = (b, id) => b.Wn[id] == null ? "" : b.Wn[id] + "–" + (3 - b.Wn[id]);
STORY.orBoard = { order: (s) => { const b = boardOrder(s); return b ? b.slot : null; }, all: (s) => boardAll(s).slot, rank: rankOf, line: lineOf, upper: UPPER };
// Ausschnitt der Tafel als Text: Zeilen von a bis e
const ROWS = (s, a, e) => { const b = boardOrder(s); if (!b) return "";
  const out = []; for (let r = a; r <= e; r++) { const id = b.slot[r]; if (id) out.push((r + " " + lineOf(s, id) + " " + REC(b, id)).trim()); } return out.join(" · "); };
const MYRANK = (s) => rankOf(s, "rowan") || (s.vars || {}).ladder || 143;
const NATHAN_RANK = (s) => rankOf(s, "nathan") || 120;
const MAG_RANK = (s) => rankOf(s, "magnus") || 121;
const RW = (n) => n >= 100 ? "a hundred and " + WORDS(n - 100) : WORDS(n);
const NEIGH = (s) => { const r = MYRANK(s), b = boardOrder(s); if (!b) return "";
  const up = b.slot[r - 1], dn = b.slot[r + 1];
  return (up && r - 1 >= 107 ? "Above you: " + (r - 1) + " " + lineOf(s, up) + " " : "") + (dn ? "Below you: " + (r + 1) + " " + lineOf(s, dn) : "Below you: nothing. The board ends with you."); };
// Von irgendwo zur Lecture Hall: ein fester Weg von acht Minuten (or_late bis 10:40, Ankunft spätestens 10:48)
const WALK_IN = [{ run: (s) => { s.minutes += 8; s.location = "lecture_hall"; } }, { mapTo: ["campus_core__1", 12, 15] }];
const INRANGE = (s) => Math.abs(MYRANK(s) - MAG_RANK(s)) <= 20;

// ── Figuren auf der Karte ──
const OBJ = (lid, id, scene, spot, open, tag) => {
  if (!L[lid]) return;
  const objs = (L[lid].objects = L[lid].objects || []), key = id + "@" + lid + "#or_" + tag;
  const sc = typeof scene === "function" ? scene : () => scene;
  const mk = (suffix, label, metCond) => { const o = { id: key + suffix, sprite: id, spot, label, when: (s) => open(s) && metCond(s) };
    Object.defineProperty(o, "scene", { get: sc, enumerable: true }); return o; };
  objs.push(mk("", (DATA.alias && DATA.alias[id]) || "Somebody", (s) => !s.flags["met_" + id]));
  objs.push(mk("_m", (W.cast[id] && W.cast[id].name) || id, (s) => !!s.flags["met_" + id]));
};
// Gesprächshülle der Stufe day2 (99-talk-route.js legt talkw_<id>_day2 an, falls es Menüpunkte gibt)
// Gesprächsszene am Ort lid: Ortsfassung talk_<id>_day2@<lid>, sonst die Grundfassung (99-talk-route.js), jeweils in ihrer Hülle talkw_
const TALKD2 = (id, lid) => () => { const SC = STORY.scenes, st = (typeof S !== "undefined" && S) || null;
  const k = (st && STORY.talkScene && STORY.talkScene(id, st, lid)) || (SC["talk_" + id + "_day2"] ? "talk_" + id + "_day2" : null);
  return k ? (SC["talkw_" + k.slice(5)] ? "talkw_" + k.slice(5) : k) : "or_watch"; };
const WIN = (a, b) => (s) => s.day === 2 && s.minutes >= a && s.minutes < b;
// Quad, 07:40–08:51: wer die Tafel sehen will (dazu die Figuren, die der Tagesplan ohnehin auf den Quad stellt)
const QUAD = [["nathan", 31, 29], ["jessica", 35, 27], ["branden", 37, 27], ["gideon", 26, 28], ["maisie", 28, 28], ["hedda", 30, 25],
  ["ed", 36, 29], ["tomi", 39, 28], ["pippa", 34, 29], ["cas", 32, 29], ["anni", 24, 28]];
for (const [id, x, y] of QUAD) OBJ("quad", id, TALKD2(id, "quad"), ["campus_core", x, y], WIN(HM("07:40"), HM("08:52")), "q");
// Terraces, 08:10–08:49: Dom, Kenji, Priya mit ihren Schlangen
for (const [id, x, y] of [["dom", 50, 44], ["kenji", 55, 43], ["priya", 60, 44]])
  OBJ("duel_terraces", id, "or_terr_" + id, ["campus_west", x, y], WIN(HM("08:10"), HM("08:50")), "t");
// Saal, 08:52–10:53: Sitzplätze (Reihen y 9/11/13/15, Gang x 11–12), Bühne y 3 und 7, Seitengänge x 1 und 22, Rückwand y 15
const HALL = [
  ["hedda", 8, 9], ["trixie", 9, 9], ["marit", 10, 9], ["junho", 13, 9], ["mikoto", 14, 9], ["noor", 15, 9],
  ["ed", 5, 11], ["inya", 6, 11], ["nathan", 7, 11], ["baylee", 9, 11], ["livvie", 10, 11], ["teobalt", 13, 11], ["eberhart", 14, 11], ["eloise", 15, 11],
  ["cas", 16, 11], ["rafa", 17, 11], ["magnus", 18, 11],
  ["leona", 2, 13], ["maisie", 3, 13], ["rana", 4, 13], ["sammy", 8, 13], ["fiona", 10, 13], ["branden", 13, 13], ["anni", 14, 13], ["jessica", 15, 13],
  ["georgie", 16, 13], ["gideon", 17, 13], ["ashton", 18, 13], ["freddie", 19, 13], ["tomi", 20, 13],
  ["tobias", 2, 15], ["dmitri", 3, 15], ["freya", 5, 15], ["pippa", 6, 15], ["victoria", 7, 15], ["sunny", 10, 15],
  ["vicar", 8, 3], ["santangel", 9, 3], ["hana", 10, 3], ["blum", 11, 3], ["ashdown", 12, 3], ["rox", 13, 3], ["vivienne", 14, 3], ["helical", 15, 3],
  ["dom", 16, 7], ["wren", 21, 13], ["bex", 21, 11], ["silas", 13, 15], ["odalys", 17, 15], ["willas", 18, 15], ["kenji", 19, 15], ["priya", 20, 15],
  ["octavia", 22, 11], ["sebastian", 22, 13], ["imara", 22, 15], ["tavita", 1, 11], ["pilar", 1, 13]
];
for (const [id, x, y] of HALL) OBJ("lecture_hall", id, "or_watch", ["campus_core__1", x, y], WIN(HM("08:52"), T_END), "h");
OBJ("lecture_hall", "camille", "or_watch", ["campus_core__1", 16, 3], WIN(HM("10:20"), T_END), "h");
OBJ("lecture_hall", "chuck", "or_watch", ["campus_core__1", 7, 7], WIN(T_B5, T_END), "h");
// Zeyneps Tisch am Morgen: oben an der Treppe der Terraces
OBJ("duel_terraces", "zeynep", "or_terr_zeynep", ["campus_west", 57, 40], WIN(HM("08:15"), HM("08:50")), "t");

// Wer hier als Figur der Szene steht, steht nirgends sonst: Tagesplan (91) und die meisten Gesprächsplätze weichen schon von selbst;
// Plätze aus STORY.talkAt, die das nicht tun (z. B. 93-talk-g4.js), weichen hier in den Zeitfenstern oben (nach dem Laden eingehängt,
// t.when wird bei jedem Aufruf gelesen).
const CLAIMS = [
  { lid: "quad", ids: new Set(QUAD.map(r => r[0])), from: HM("07:40"), to: HM("08:52") },
  { lid: "duel_terraces", ids: new Set(["dom", "kenji", "priya"]), from: HM("08:10"), to: HM("08:50") },
  { lid: "duel_terraces", ids: new Set(["zeynep"]), from: HM("08:15"), to: HM("08:50") },
  { lid: "lecture_hall", ids: new Set(HALL.map(r => r[0])), from: HM("08:52"), to: T_END },
  { lid: "lecture_hall", ids: new Set(["camille"]), from: HM("10:20"), to: T_END },
  { lid: "lecture_hall", ids: new Set(["chuck"]), from: T_B5, to: T_END }
];
const CLAIMED = (id, lid, s) => !!s && s.day === 2 && CLAIMS.some(c => c.lid !== lid && c.ids.has(id) && s.minutes >= c.from && s.minutes < c.to);
STORY.orientation.claimed = CLAIMED;
if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", () => {
  for (const t of STORY.talkAt || []) {
    if (!t || typeof t.when !== "function" || t._orClaim) continue;
    const w = t.when; t._orClaim = true; t.when = (s) => !!w(s) && !CLAIMED(t.id, t.lid, s);
  }
});

// Stelle „The ladder board“ am Fuß des Uhrturms (nur Tag 2: spätere Tage verschieben die Tafel ohne Szene)
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null;
    if (!st || st.day !== 2 || st.minutes < HM("07:45")) return [];
    return [{ id: "quad:or_board_read", label: "The ladder board", map: "campus_core", tx: 27, ty: 25, lid: "quad", action: { id: "or_board_read", scene: "or_board_read" } }];
  });
}

// Die Fallblatt-Tafel selbst als Sprite (32 × 52 Kartenpixel, zwei Zellen breit) rechts am Fuß des Uhrturms: Fußzellen (27,24) und
// (28,24) gesperrt, die Stelle „The ladder board“ (27,25) liegt davor. Gleicher Weg wie die Stempel-Häuschen (96-travel.js):
// window.ppWorldPatches trägt Sprite (ometa[11], Nachtfassung in ometaP[4]) und Objekt vor dem Start der Engine in die Weltdaten ein.
// Schwarzer Kasten mit Goldschild, darunter Fallblatt-Zeilen (Rang · Name · Bilanz); unter der ersten Zeile die Lücke, eine Bilanz rot.
if (typeof window !== "undefined") {
  const LB_DAY = { k: "#12101f", B: "#282834", S: "#59606e", K: "#3e3e51", G: "#fbc86a", P: "#ebdcc1", Q: "#e0c085", R: "#b5171c" };
  const LB_NIGHT = { k: "#170b28", B: "#12101f", S: "#223962", K: "#14285a", G: "#686868", P: "#7e7d9b", Q: "#686868", R: "#19062d" };
  const LB_NAMES = [12, 0, 14, 9, 13, 11, 14, 8, 12, 10, 13];
  const boardCanvas = (night) => {
    const c = document.createElement("canvas"); c.width = 32; c.height = 52; c.setAttribute("data-pp-px", "aus");
    const g = c.getContext("2d"), C = night ? LB_NIGHT : LB_DAY, p = (x, y, w, h, k) => { g.fillStyle = C[k]; g.fillRect(x, y, w, h); };
    p(4, 44, 4, 8, "k"); p(5, 44, 2, 7, "S"); p(24, 44, 4, 8, "k"); p(25, 44, 2, 7, "S");     // Beine
    p(0, 0, 32, 46, "k"); p(1, 1, 30, 44, "B"); p(1, 1, 30, 1, "S"); p(1, 1, 1, 44, "S"); p(30, 2, 1, 43, "K"); p(2, 44, 28, 1, "K");
    p(3, 3, 26, 5, "k"); p(4, 4, 24, 3, "G"); for (let x = 6; x <= 24; x += 3) p(x, 5, 2, 1, "k");   // Schild
    LB_NAMES.forEach((n, i) => {
      const y = 10 + i * 3; if (!n) return;
      p(3, y, 4, 2, "Q"); p(8, y, n, 2, "P"); p(24, y, 5, 2, i === 6 ? "R" : "Q");
    });
    return c;
  };
  window.ppWorldPatches = window.ppWorldPatches || [];
  window.ppWorldPatches.push((D) => {
    const m = D && D.maps && D.maps.campus_core;
    if (!m || !D.names || !D.ometa || D.__ladderBoard || !Array.isArray(m.objs)) return D; D.__ladderBoard = true;
    const i = D.names.length; D.names.push("ladder_board");
    D.ometa.push([0, 0, 32, 52, 2, 1, 0, 0, 16, null, null, boardCanvas(false)]);
    if (D.ometaP && D.ometaP[4]) D.ometaP[4][i] = [0, 0, 32, 52, 2, 1, 0, 0, 16, null, null, boardCanvas(true)];
    m.objs.push([i, 28 * 16, 24 * 16 + 16]);
    const str = typeof m.block === "string", B = str ? Uint8Array.from(atob(m.block), (ch) => ch.charCodeAt(0)) : Uint8Array.from(m.block);
    B[24 * m.w + 27] = 1; B[24 * m.w + 28] = 1;
    if (str) { let t = ""; for (let k = 0; k < B.length; k++) t += String.fromCharCode(B[k]); m.block = btoa(t); } else m.block = B;
    return D;
  });
}

// ── Ereignisse ──
W.events.push(
  { id: "or_board", scene: "or_board", day: 2, from: "07:30", to: "08:05", when: (s) => ON_QUAD(s) && !s.flags["or_board_seen"] },
  { id: "or_season", scene: "or_season", day: 2, from: "08:05", to: "08:20", when: (s) => ON_QUAD(s) && !s.flags["or_season_seen"] },
  { id: "or_magnus", scene: "or_magnus", day: 2, from: "08:10", to: "08:45", when: (s) => (ON_QUAD(s) || ON_TERR(s)) && !s.flags["or_magnus_asked"] },
  { id: "or_terraces", scene: "or_terraces", day: 2, from: "08:10", to: "08:50", at: "duel_terraces" },
  { id: "or_bell", scene: "or_bell", day: 2, from: "08:50", to: "09:00", when: (s) => !IN_HALL(s) && !s.flags["or_hall_missed"] },
  { id: "or_hall", scene: "or_hall", day: 2, from: "08:30", to: "10:54", at: "lecture_hall", when: (s) => !s.flags["or_hall_left"] },
  { id: "or_late", scene: "or_late", day: 2, from: "09:04", to: "10:40",
    when: (s) => !IN_HALL(s) && !s.flags["or_hall_missed"] && !s.flags["or_hall_left"] && !(s.eventsDone && s.eventsDone["or_hall"]) }
);

// ═════════════════════ QUAD: DIE TAFEL (07:45) ═════════════════════
scene("or_board", {
  background: "quad",
  steps: [
    { flag: "or_board_seen" },
    // Die Commons kommen gemeinsam vom Frühstück (46-day2-breakfast.js): auf dem Quad löst sich die Reihe in der Menge auf
    { when: (s) => !!(STORY.day2Walk && STORY.day2Walk.on(s)), text: "The Commons come up onto the Quad behind you in a ragged line, and the line comes apart at once in the crowd." },
    { run: (s) => { if (STORY.day2Walk) STORY.day2Walk.end(s); } },
    { when: (s) => s.minutes >= HM("07:50"), jump: "after" },
    AT(HM("07:41")),
    N("The Quad is already full: second-years in slippers, third-years with toothbrushes, a red jacket over pajamas. Everyone faces the clock tower and the tall black board at its foot."),
    N("Under the board stands [[zeynep|a girl with a stamp]], the ledger flat against her side and the stamp on its reel. Beside her, head tipped back, [[magnus|a broad blond boy with a tablet]] is looking at the empty bottom rows as if they owed him money."),
    { when: MT("magnus"), say: "magnus", text: "\"Seven forty. I said I'd be here at seven forty.\" He doesn't look round. \"I want to hear the first flap.\"" },
    { when: MT("nathan"), text: "Somebody takes hold of the back of your shirt. Nathan, eyes screwed shut. \"I'm here. I'm not looking. You look. Tell me with your face.\"" },
    LEARN("nathan_x_cant_look"),
    AT(HM("07:45")),
    N("The clock tower strikes the three-quarter. Two seconds later the board answers it, as if somebody had kicked it into life: a dry roar of little flaps, a hundred and forty-four rows of them, turning all at once."),
    { when: MT("magnus"), say: "magnus", text: "\"The bell's two minutes fast.\" Very quietly. \"It's always two minutes fast. Somebody should tell the man with the keys.\"" },
    IF(MT("magnus"), LEARN("silas_x_bell_fast")),
    N("Line one settles first. MANN, L. Then nothing, for the length of a breath: under her name the board leaves a row empty, a gap exactly one name high, before line two clatters down after it like rain on a tin roof."),
    LEARN("lilia_x_board_gap"),
    N("The hundred and six upper years shuffle and stop. Two of them have traded places overnight; one line now ends in a small red flap. A third-year groans. Somebody laughs at him, not unkindly."),
    N("Then the bottom quarter, the rows that were blank all yesterday. They spin, and spin, and the first of them stops: 107 SANTA, G."),
    N("The whole Quad turns around to look at a small girl with a dark-purple feather in her hair. She takes one step sideways and is entirely behind [[jessica|a girl with golden curls]], who stands a little straighter, as if she had been asked to."),
    WITNESS(["rowan", "jessica", "magnus", "zeynep"], "georgie_x_stared_at", "georgie_x_hides_behind_jessica"),
    { when: (s) => MYRANK(s) === 108, jump: "second" },
    N((s) => "The three-and-nothings drop in under her, then the rest, row after row, the clatter rolling downhill. You stop breathing when it passes a hundred and ten, and start again when it reaches " + RW(MYRANK(s)) + "."),
    N((s) => MYRANK(s) + " " + lineOf(s, "rowan") + " " + PLACEMENT(s).rec + ". " + NEIGH(s)),
    { jump: "mine" },
    { label: "second" },
    N((s) => "The second flap is yours. 108 " + lineOf(s, "rowan") + " 3–0. It is very loud. It is, you realize, exactly as loud as all the others."),
    { when: MT("magnus"), say: "magnus", text: "\"Second flap.\" He still hasn't looked at you. \"I said.\"" },
    { label: "mine" },
    N("The last rows fall. 144 SOLBERG, M. A delighted shriek from somewhere near the fountain. Then the board is quiet, and the whole school starts talking at once."),
    TH("Online my rank blinked. This one made a noise, and the whole school heard it."),
    { choice: [
      { text: "Find Nathan's line for him.", when: MT("nathan"), steps: [
        N((s) => "You find him at " + RW(NATHAN_RANK(s)) + ". You turn around. Nathan opens one eye, reads your face, and opens the other."),
        SAY("nathan", (s) => "\"" + NATHAN_RANK(s) + "? A HUNDRED AND " + WORDS(NATHAN_RANK(s) - 100).toUpperCase() + "? There are people BELOW me, Rowan!\" He hugs you. He hugs a second-year who happened to be standing there. \"Sorry! Hello!\""),
        AFF("nathan", 1, "Read the board for him"),
        NOTE("nathan", "Couldn't look at the ladder board himself on the first morning; you read his line for him.") ] },
      { text: "Look for Magnus's line.", when: MT("magnus"), steps: [
        N((s) => "121 PROSPERO, M. " + (MYRANK(s) < 121 ? "Below you, by " + WORDS(121 - MYRANK(s)) + "." : "Above you, by " + WORDS(MYRANK(s) - 121) + ".")),
        SAY("magnus", (s) => MYRANK(s) < 121 ? "\"I know.\" He's already looking at it. \"Twenty places either way, Vance. I'm only mentioning it.\"" : "\"Above you.\" He says it like a man reading a thermometer. \"On paper. Paper's only the start.\""),
        LEARN("magnus_x_board_clatter") ] },
      { text: "Look at line one for a while.", steps: [
        N("MANN, L. Two years at the top, and nobody on the Quad is looking at her line except you. The gap under it stays empty. On a machine this exact, that looks deliberate."),
        TH("She isn't here. Of course she isn't. She doesn't need to be.") ] },
      { text: "Read the rows around your own.", steps: [
        N((s) => NEIGH(s)),
        N((s) => "Twenty places either way: from " + Math.max(1, MYRANK(s) - 20) + " to " + Math.min(144, MYRANK(s) + 20) + ". Somewhere in that stretch is everyone you're allowed to fight today.") ] }
    ] },
    N("The talk runs on. Zeynep writes something in the ledger without looking at the board, as though she had known what it would say."),
    AT(HM("07:55")),
    { end: true },
    { label: "after" },
    N("You're just too late for it: the last flaps of the bottom rows are settling with little ticks, like a cooling engine. The whole Quad is reading the board at once and talking over it."),
    N((s) => "Line one: MANN, L., with a gap under it a name high. And at the bottom, among the first-years: " + MYRANK(s) + " " + lineOf(s, "rowan") + " " + PLACEMENT(s).rec + ". " + NEIGH(s)),
    LEARN("lilia_x_board_gap"),
    { when: MT("nathan"), say: "nathan", text: "\"You missed it! It went ROAR, Rowan! Georgie went first and everybody turned around and she hid behind a posh girl!\"" },
    IF(MT("nathan"), LEARN("georgie_x_hides_behind_jessica")),
    { time: 3 }
  ]
});

// Die Ladder noch einmal ERKLÄRT (Wunsch des Autors: wer Santángels Eröffnung um 08:05 verpasst hat, bekommt sie im Saal
// ausführlich, nicht als Stichwortliste). Wer sie gehört hat, bekommt nur die kurze Zusammenfassung.
const LADDER_AGAIN = (tag, shortText) => [
  { when: (s) => !!s.flags["or_season_seen"], text: shortText },
  { when: (s) => !!s.flags["or_season_seen"], jump: "ladder_again_" + tag },
  SAY("santangel", "\"One Ladder for the whole Academy. Every student, every year, every major: a hundred and forty-four lines on the board under the clock tower. Line one is the best player on this island. Line one hundred and forty-four is somebody who is about to get better.\""),
  SAY("santangel", "\"You challenge upward or downward, but only within twenty lines of your own. Say the name, aloud, to the person's face. A challenge spoken within range stays in range, whoever moves before the game is played.\""),
  SAY("santangel", "\"You play in a Trial Dome, booked at the desk, or at a table on the Terraces. No other ranked tables exist. A game in a corridor is a game in a corridor.\""),
  SAY("santangel", "\"If the lower line wins, the two of you swap lines. If the higher line wins, nothing moves; the higher line has merely defended it. Nobody ever loses places for accepting a challenge, only for losing one.\""),
  SAY("santangel", "\"After the game you both take it to the registrar.\" He nods at the front row, where Zeynep lifts her stamp an inch. \"Stamped, it happened. Unstamped, it did not. Do not come to me about games that did not happen.\""),
  LEARN("zeynep_1"),
  SAY("santangel", "\"The board moves with every stamped result. Every morning at a quarter to eight it also runs the whole list through once, top to bottom: new lines, changed lines, penalties. Every Monday a printed sheet goes up beside it, for those of you who like to hold a thing in your hand.\""),
  SAY("santangel", "\"Why it matters: on the snapshot dates, the top eight lines qualify for the events that matter. Cups, invitations, the Battle Team's tryouts. The first snapshot is the thirty-first day of term. Count backward from that.\""),
  SAY("santangel", "\"And one thing that is not the Ladder: inside each major there is a Standing list. It decides where you live next year. The Ladder decides who you are.\" A pause. \"That is all. I promise you nothing above adequate.\""),
  LEARN("santangel_x_season_rules", "santangel_2"),
  { label: "ladder_again_" + tag }
];

// Die Tafel lesen (Stelle am Uhrturm, Tag 2)
scene("or_board_read", {
  background: "quad",
  steps: [
    N("The ladder board: a hundred and forty-four rows of black flaps in a white frame. Line one, MANN, L., and under it the gap, one row deep, that the flaps never fill."),
    N("The bottom block, the first-years, in placement order:"),
    N((s) => ROWS(s, 107, 116)),
    N((s) => ROWS(s, 117, 126)),
    N((s) => ROWS(s, 127, 135)),
    N((s) => ROWS(s, 136, 144)),
    N((s) => "Yours: " + MYRANK(s) + " " + lineOf(s, "rowan") + " Within twenty places: " + Math.max(1, MYRANK(s) - 20) + " to " + Math.min(144, MYRANK(s) + 20) + "."),
    // Wer weder Santángel noch den Saal gehört hat: der Aushang unter der Tafel erklärt die Ladder vollständig
    { when: (s) => !s.flags["or_season_seen"] && !(s.know && s.know.r && s.know.r["santangel_x_season_rules"] != null), text: "Under the board, behind glass, a typed notice: LADDER, SEASON ONE. One list for every student, all years and majors, a hundred and forty-four lines. You may challenge anyone within twenty lines of your own, by name and aloud; a challenge spoken in range stays in range." },
    { when: (s) => !s.flags["or_season_seen"] && !(s.know && s.know.r && s.know.r["santangel_x_season_rules"] != null), text: "Play in a booked Trial Dome or at a table on the Terraces. If the lower line wins, the lines swap; if the higher line wins, nothing moves. Both players take the result to the registrar: stamped, it happened; unstamped, it did not." },
    { when: (s) => !s.flags["or_season_seen"] && !(s.know && s.know.r && s.know.r["santangel_x_season_rules"] != null), text: "The board moves with every stamped result and runs the whole list each morning at 7:45. A printed sheet every Monday. On snapshot dates the top eight qualify for events; the first snapshot is Day 31." },
    Object.assign(LEARN("santangel_x_season_rules"), { when: (s) => !s.flags["or_season_seen"] }),
    { time: 2 }
  ]
});

// ═════════════════════ QUAD: SANTÁNGEL ERÖFFNET (08:05) ═════════════════════
scene("or_season", {
  background: "quad",
  steps: [
    { flag: "or_season_seen" },
    { run: (s) => { if (STORY.day2Walk) STORY.day2Walk.end(s); } },
    { when: (s) => !s.flags["or_board_seen"], text: "The board has finished its morning run; the flaps are still. A crowd stands under it, reading, as if it might change its mind." },
    { when: (s) => !s.flags["or_board_seen"], run: (s) => { s.flags["or_board_seen"] = true; } },
    AT(HM("08:05")),
    // Wie Rowan zu Nathan kommt (Spielgestalter 7.12.2026: „es fehlt eine kurze Einführung, wie Rowan sich zu Nathan gesellt“)
    { when: (s) => !!s.flags["or_season_late"] && !!s.flags["met_nathan"], text: "You come up onto the Quad at Nathan's pace, which is a run, and he steers you through the crowd by the sleeve to the Commons, packed together at the foot of the clock tower steps. Baylee moves half a step and there is room for you." },
    { when: (s) => !s.flags["or_season_late"] && !!s.flags["met_nathan"], text: "Five past eight. The Commons have drifted back together at the foot of the clock tower steps. Nathan spots you, waves with his whole arm, and hauls you into the gap beside him by the sleeve." },
    N("At five past eight a man in a black turtleneck walks up the steps of the clock tower, turns around under the board and waits. He has no notes. The Quad goes quiet in rings, from the steps outward."),
    MET("santangel", "Prof. Santángel"),
    SAY("santangel", "\"Santángel. Competitive Play.\" He doesn't raise his voice; he doesn't have to. \"Season one is open. From this moment, ranked play counts.\""),
    SAY("santangel", "\"You may challenge anyone within twenty places of your line, by name and aloud. Book a Trial Dome, or meet on the Terraces. Win, and you take the loser's line, and the loser takes yours.\""),
    SAY("santangel", "\"When the game is over, you both take it to the registrar.\" Under the board, Zeynep lifts the stamp an inch and lets it down again. \"Stamped, it happened. Unstamped, it did not.\""),
    LEARN("zeynep_1"),
    SAY("santangel", "\"The board moves with every stamped result. And every morning at a quarter to eight it runs the whole list through once: new lists, changed lists, penalties.\""),
    SAY("santangel", "\"Every Monday a printed sheet goes up beside it, the first on Monday next. At each snapshot date the top eight qualify for the events that matter. The first snapshot is the thirty-first day of term.\""),
    SAY("santangel", "\"That is all.\" A pause. \"I promise you nothing above adequate.\""),
    LEARN("santangel_x_season_rules", "santangel_2"),
    N("Beside you, Nathan's hand shoots up and doesn't wait to be called on."),
    SAY("nathan", "\"Sir! Does she actually EXIST?\" He points at line one. \"Because nobody's SEEN her, sir, I've asked everybody!\""),
    N("A laugh goes around the Quad, the relieved kind. Prof. Santángel lets it finish."),
    SAY("santangel", "\"She exists, Mr. Whisper. This week she is abroad, playing a tournament.\" He glances up at the gap under the name, and away. \"Climb, and you may ask her yourself.\""),
    WITNESS(["rowan", "santangel", "zeynep", "magnus"], "nathan_x_asked_lilia"),
    { choice: [
      { text: "\"When does 'within twenty' count: when it's said, or when it's played?\"", steps: [
        ME("\"When does 'within twenty' count: when it's said, or when it's played?\""),
        N("Every head in the Quad turns around. Prof. Santángel finds you without looking for you."),
        SAY("santangel", "\"When it is said, Mr. Vance. A challenge spoken within range stays in range, whoever moves before the game.\" A pause. \"A real question. There will be fewer of those than you think.\""),
        LEARN("santangel_like_1"), AFF("santangel", 1, "Asked a genuinely new question"), { flag: "or_asked_santangel" },
        WITNESS(["santangel", "zeynep", "magnus"], "rowan_x_asked_santangel") ] },
      { text: "\"Is the gap under her name on purpose?\"", steps: [
        ME("\"Is the gap under her name on purpose?\""),
        SAY("santangel", "\"Ask Professor Helical whether a machine does anything on purpose. He will talk for an hour.\" Something not quite a smile. \"Ask me in a year whether the gap was earned.\"") ] },
      { text: "Say nothing. Read the board again.", steps: [
        N((s) => "Your line hasn't moved: " + MYRANK(s) + ". Nobody else's has either. Not yet.") ] }
    ] },
    N("He comes down the steps and is gone into the arcade before the noise starts again. Somebody shouts that the Terraces are already full; half the Quad starts walking west."),
    TH("Fifty minutes to Orientation. Half an hour of it is ranked."),
    AT(HM("08:10"))
  ]
});

// ═════════════════════ MAGNUS: DAS ERSTE RANKED-DUELL ═════════════════════
const SWAP = (won) => ({ run: (s) => {
  const r = MYRANK(s), m = MAG_RANK(s);
  if ((won && r > m) || (!won && r < m)) { s.vars.or_swap = [m, r]; s.vars.ladder = m; }
  // zählt für die Ranked-Schranken (50b-ladder-ranked.js): heutiges Ranked-Duell, Gegner der Woche, Aufstieg der Woche, Siege im Ledger
  s.vars.lad_day = s.day; s.vars["lad_vs_magnus"] = s.day; s.vars.lad_n = (s.vars.lad_n || 0) + 1;
  if (won) s.vars.lad_w = (s.vars.lad_w || 0) + 1; if (won && r > m) s.vars.lad_up = s.day;
  s.vars["duelw_day_magnus"] = s.day; s.vars["duelw_n_magnus"] = (s.vars["duelw_n_magnus"] || 0) + 1; if (won) s.vars["duelw_w_magnus"] = (s.vars["duelw_w_magnus"] || 0) + 1;
} });
scene("or_magnus", {
  steps: [
    { flag: "or_magnus_asked" },
    { when: NOT(MT("magnus")), jump: "stranger" },
    N("Magnus comes through the crowd sideways, tablet first, and stops a careful arm's length away."),
    { when: (s) => !INRANGE(s), jump: "out" },
    SAY("magnus", (s) => "\"" + MAG_RANK(s) + " and " + MYRANK(s) + ". " + WORDS(Math.abs(MYRANK(s) - MAG_RANK(s))).replace(/^./, c => c.toUpperCase()) + " places. In range.\" He says it to the tablet. \"Two years online, Vance. Forty-one to you. None of them counted.\""),
    SAY("magnus", "\"This one would. Ranked, stamped, on the board.\" A breath. \"The Terraces have a free table till half past. Zeynep's set up at the top of the steps.\""),
    LEARN("magnus_x_rival_rowan"),
    { choice: [
      { text: "\"Now. Ranked.\"", hint: "Duel", steps: [ME("\"Now. Ranked.\""), { flag: "or_magnus_now" }] },
      { text: "\"Not before Orientation. This week, though. On the board.\"", steps: [
        ME("\"Not before Orientation. This week, though. On the board.\""),
        SAY("magnus", "\"This week.\" He types it. \"I've put it in the model. The model doesn't like open dates, Vance. Neither do I.\""),
        { flag: "or_magnus_later" }, NOTE("magnus", "Wants a ranked game against you on the official board, 'this week'. No date set.") ] },
      { text: "\"Not today, Magnus.\"", steps: [
        ME("\"Not today, Magnus.\""),
        SAY("magnus", "\"Noted.\" A swipe. \"In my numbers that's a draw. You'd hate my numbers.\""),
        AFF("magnus", -1, "Turned down his first ranked challenge") ] }
    ] },
    { when: NF("or_magnus_now"), jump: "done" },
    { label: "play" },
    { goto: "duel_terraces", travel: 4 },
    { run: (s) => { s.eventsDone["or_terraces"] = true; } },
    N("The Duel Terraces step down the hillside under striped awnings, every table taken but one. At the top of the steps Zeynep has a card table, the ledger and a thermos, and the queue in front of her is already three deep."),
    SAY("zeynep", "\"Ranked. Prospero against Vance.\" She writes both lines before either of you sits down. \"Winner signs first.\""),
    ...DP_ASK("magnus", "or_magnus", [], {}),
    { when: (s) => s.vars.dp_back === 1, jump: "back" },
    { duel: "or_magnus_ranked", arena: "holoarena", opponent: "magnus", opponentName: "Magnus Prospero", mustWin: false,
      onWin: [
        N("Magnus looks at the last board state for a long time. Then he signs second, small and neat, under your name."),
        SWAP(true),
        { when: (s) => Array.isArray(s.vars.or_swap), text: (s) => "Zeynep stamps it. Up on the Quad, faint across the lawn, the board clatters: two rows only. You are " + RW(MYRANK(s)) + " now." },
        { when: (s) => !Array.isArray(s.vars.or_swap), text: "Zeynep stamps it. Nothing moves on the board: you were above him, and you still are." },
        SAY("magnus", "\"Within the model.\" He doesn't sound as if he believes it. \"Again. Not today. Again.\""),
        ...DP_PAY("magnus", true), { flag: "or_magnus_ranked" },
        NOTE("magnus", "Lost the first ranked game of the season to you on the Terraces, on the opening morning.") ],
      onLose: [
        N("Magnus doesn't smile. He signs first, very carefully, and slides the ledger across for your name."),
        SWAP(false),
        { when: (s) => Array.isArray(s.vars.or_swap), text: (s) => "The stamp comes down, and from up on the Quad the board clatters, two rows only: his and yours. You are " + RW(MYRANK(s)) + " now. Magnus closes his eyes, just for a second, to listen." },
        { when: (s) => !Array.isArray(s.vars.or_swap), text: "The stamp comes down. Nothing moves on the board: he was above you already." },
        SAY("magnus", (s) => Array.isArray(s.vars.or_swap) ? "\"That was the noise.\" Almost a whisper. \"That one was me.\"" : "\"Stamped.\" He looks at the ledger, not at you. \"Online doesn't count. This does.\""),
        ...DP_PAY("magnus", false), { flag: "or_magnus_ranked" },
        NOTE("magnus", "Beat you in the first ranked game of the season on the opening morning; he listened for the board.") ] },
    WITNESS(["magnus", "zeynep"], "magnus_x_first_ranked"),
    LEARN("magnus_x_first_ranked"),
    { time: 25 },
    TH("Twenty to nine. Orientation's at nine, in the Lecture Hall.", { when: (s) => s.minutes >= HM("08:35") }),
    TH("Orientation's at nine, in the Lecture Hall. Time for breakfast first, if I run.", { when: (s) => s.minutes < HM("08:35") }),
    { jump: "done" },
    { label: "back" },
    { run: (s) => { delete s.vars.dp_back; } },
    N("Magnus looks at the empty chair for a while, then walks off toward the Quad without another word."),
    { jump: "done" },
    { label: "out" },
    SAY("magnus", (s) => "\"" + MAG_RANK(s) + " and " + MYRANK(s) + ". Twenty-two places.\" He sounds personally offended by the arithmetic. \"I counted twice. The rules say no.\""),
    SAY("magnus", "\"Climb two, Vance. I'll be waiting at twenty.\" He walks off before you can answer, swiping at the tablet."),
    LEARN("magnus_x_rival_rowan"),
    { jump: "done" },
    { label: "stranger" },
    N("A broad blond boy with a tablet walks past you twice, looks at the board, looks at you, and walks off toward the Terraces. Whatever he wanted, he has decided against it."),
    { label: "done" },
    { time: 2 }
  ]
});

// ═════════════════════ DIE TERRACES (08:10–08:50) ═════════════════════
scene("or_terraces", {
  steps: [
    N("The Duel Terraces step down the hillside under striped awnings, and every table is taken. Three of them have queues."),
    N("At the first, [[dom|a neat boy in an ironed red jacket]] plays with a pencil behind his ear and says 'Objectively' before every result. At the second, [[kenji|a boy with an energy drink]] plays so fast his opponents keep checking that it's their turn."),
    N("At the third, [[priya|a girl with an archer's wrist guard]] takes three slow breaths every turn, always three, and wins anyway. When her challenger finally scoops up his cards she says one word: \"Fair.\""),
    LEARN("dom_habit", "priya_habit"),
    N("First-years stand in knots at the rails, daring each other. Nobody from the bottom block is in any of the three queues: those three are a long way up the board, and twenty places is twenty places."),
    { when: MT("inya"), text: "Inya isn't daring anybody. She has a list on the back of her hand, and she is working down it." },
    IF(MT("inya"), LEARN("inya_x_ladder_plan")),
    { time: 5 }
  ]
});
scene("or_terr_dom", { steps: [
  MET("dom", "Dominic Achterberg"),
  SAY("dom", (s) => "\"Achterberg. Vice-captain.\" He glances at you, then at nothing, as if reading a column. \"Vance. " + MYRANK(s) + ". Objectively, you'll move before Friday. The direction is up to you.\""),
  LEARN("dom_1"), { time: 2 } ] });
scene("or_terr_kenji", { steps: [
  N("[[kenji|The boy with the energy drink]] finishes a game, says \"GG\" without looking up, and shuffles for the next one before his opponent has stood."),
  LEARN("kenji_habit"), { time: 1 } ] });
scene("or_terr_priya", { steps: [
  N("[[priya|The archer]] doesn't look up from her breathing. Three breaths. A card. Three breaths. You decide not to interrupt."),
  { time: 1 } ] });
scene("or_terr_zeynep", { steps: [
  SAY("zeynep", "\"Signed and stamped, or it did not happen.\" She doesn't look up. \"The opening morning, here. From tomorrow: the domes at midday, the Arena in the afternoon, the Terraces in the evening.\""),
  LEARN("zeynep_1"), { time: 1 } ] });
// Saal-Figuren (nur sichtbar, solange der Saal läuft; Rowan sitzt dann in der Szene)
scene("or_watch", { steps: [ N("Not now. Somebody at the front is talking, and everyone in the hall is pretending to listen."), { time: 1 } ] });

// ═════════════════════ DIE GLOCKE (08:50) ═════════════════════
scene("or_bell", {
  steps: [
    { when: (s) => ON_QUAD(s) || ON_TERR(s), jump: "here" },
    TH("A bell, faintly, from up the hill: ten to nine. Orientation's at nine, in the Lecture Hall."),
    // Nicht auf dem Quad: Nathan holt Rowan (Mamas Regel: niemand geht verloren)
    { when: MT("nathan"), say: "nathan", text: "\"ROWAN!\" From a long way off, and getting closer. Nathan arrives at a run, out of breath and very pleased with himself. \"Found you! Orientation! Mama said nobody gets lost, so I'm getting you!\"" },
    { when: MT("nathan"), choice: [
      { text: "Go up with him.", steps: [ME("\"Lead the way.\""), SAY("nathan", "\"I LOVE leading the way!\""), { flag: "or_walked_up" }] },
      { text: "\"Go on ahead. I'll be right behind you.\"", steps: [ME("\"Go on ahead. I'll be right behind you.\""),
        SAY("nathan", "\"Right behind! I'll save you a seat! I'll save you TWO seats, in case you're big!\""), N("He runs. You give it a minute on your own, then follow him up the hill."), { flag: "or_after_nathan" }] }
    ] },
    // Nathan rennt: mit ihm (oder knapp hinter ihm) ist man noch vor neun im Saal, egal von wo
    { run: (s) => { s.minutes = Math.max(s.minutes, HM(s.flags["or_after_nathan"] ? "08:59" : "08:58")); s.location = "lecture_hall"; } },
    { mapTo: ["campus_core__1", 12, 15] },
    { end: true },
    { label: "here" },
    N("The clock tower rings ten to nine, two minutes early, and the Quad empties toward the Lecture Hall. Not by order: the first-years simply start walking, the Commons in a loose gray clump, Rare Hall in a neat blue file, the Tower in ones and twos."),
    { when: MT("nathan"), say: "nathan", text: "\"Come ON, Rowan! Mama said we walk up together! Nobody gets lost in a row!\"" },
    { when: MT("baylee"), text: "Baylee falls in on your other side without a word, the straw hat pushed back, and adjusts his stride to yours." },
    { choice: [
      { text: "Walk up with them.", steps: [{ flag: "or_go" }, { flag: "or_walked_up" }] },
      { text: "\"Go on. I'll be right behind you.\"", steps: [ME("\"Go on. I'll be right behind you.\""),
        N("They go. The Quad is suddenly very large and very empty. You give it a minute, alone with the board and the gulls, and then you follow them up.")] }
    ] },
    { when: F("or_go"), text: "Up the path, past the lamp posts, in at the tall doors of the Kowalczyk Lecture Hall with the whole first year around you." },
    { when: (s) => !s.flags["or_go"], text: "Up the path on your own, past the lamp posts, in at the tall doors of the Kowalczyk Lecture Hall just behind the last of the first year." },
    { run: (s) => { s.minutes = Math.max(s.minutes, HM(s.flags["or_go"] ? "08:56" : "08:58")); s.location = "lecture_hall"; } },
    { mapTo: ["campus_core__1", 12, 15] }
  ]
});

// ═════════════════════ NICHT IM SAAL (ab 09:04) ═════════════════════
scene("or_late", {
  steps: [
    TH("Orientation started at nine. Up on the Quad the doors of the Lecture Hall are shut, with the whole first year on the other side of them. Late still counts for something."),
    { flag: "or_go_late" },
    N("You go up the hill at a pace that isn't quite running, past the clock tower and the silent board, to the tall doors of the Kowalczyk Lecture Hall."),
    ...WALK_IN
  ]
});

// ═════════════════════ DIE LECTURE HALL (09:00–10:54) ═════════════════════
// Flüstern mit den Sitznachbarn: je Beat eine Stelle, je Platz ein Austausch (Wahl mit Zuneigung)
scene("or_hall", {
  background: HALL_BG,
  steps: [
    { when: (s) => s.minutes > T_START, jump: "late" },
    { when: (s) => s.minutes < HM("08:50"), text: "The Kowalczyk Lecture Hall is nearly empty. Mr. Grieve stands by the back doors with a ring of keys the size of a dinner plate and nods you in without a word." },
    { when: (s) => s.minutes < HM("08:50"), text: "You sit, and wait, and watch the first rows fill up from the front: the first-years by collar, more or less, as if somebody had told them to. Nobody did. Behind them the tiers climb away empty." },
    AT(HM("08:56")),
    N("Two hundred seats in tiers, far too many for thirty-eight first-years, and every desk has a felt playmat stretched over it where the writing surface ought to be. In the pit at the bottom sits a hologram table the size of a rowing boat, dark."),
    N("The strip lights make everyone faintly green. At the back the upper-years who were told to come stand along the wall in red team jackets, arms folded, doing their best to look frightening. Mr. Grieve has the keys."),
    LEARN("silas_1"),
    { choice: [
      { text: "Sit with the Commons, by Nathan and Baylee.", steps: [{ set: { or_seat: "commons" } }] },
      { text: "Take the front row, by the pit.", steps: [{ set: { or_seat: "front" } }] },
      { text: "Sit on the aisle, by [[fiona|the pale girl in black lace]].", steps: [{ set: { or_seat: "aisle" } }] },
      { text: "Sit at the back of the first-year rows.", steps: [{ set: { or_seat: "back" } }] }
    ] },
    { when: SEAT("commons"), text: "You squeeze in between Nathan and Baylee in the third row. Nathan bounces. Baylee folds himself into a seat built for somebody half his length and is, somehow, comfortable." },
    { when: SEAT("commons"), text: "In front of you [[ed|a boy in a battered hat]] and [[inya|a girl with a bunny clip]]; behind, the rest of the gray collars, whispering." },
    { when: SEAT("front"), text: "Front row, right above the pit. On your left [[marit|a girl with orange bows]] is looking at it the way some people look at a stage; on your right [[junho|a neat boy with a stylus]] has his tablet out already." },
    { when: SEAT("front"), say: "junho", alias: "Boy with a stylus", text: "\"Best view of the hologram table.\" He doesn't look up. \"I checked at half past eight. Nobody else checked.\"" },
    // Kennt Rowan ihn noch nicht (z. B. auf der Fähre nicht getroffen): kurze Vorstellung, bevor er weiter flüstert
    { when: AND(SEAT("front"), NOT(MT("junho"))), say: "rowan", text: "\"Rowan. Commons.\"" },
    { when: AND(SEAT("front"), NOT(MT("junho"))), say: "junho", alias: "Boy with a stylus", text: "\"Park Jun-ho. Rare Hall.\" He looks up, for exactly one second. \"An observation: we sat down together without introductions. A proposed adjustment: hello.\"" },
    Object.assign(MET("junho", "Park Jun-ho"), { when: SEAT("front") }),
    { when: SEAT("front"), text: "Further along, [[hedda|a tiny girl with green hair]] has taken the middle seat of the front row, and next to her [[trixie|a girl in a striped shirt]] is sitting on both hands." },
    { when: SEAT("aisle"), say: "fiona", text: "\"One should always sit where one can leave.\" She has taken the very last seat of the row, on the aisle, and is arranging her lace over the armrest." },
    { when: SEAT("aisle"), text: "You take the seat beside her. On your other side [[sammy|a boy in a long black coat]] sits down, notices how she is sitting, and sits exactly the same way." },
    { when: SEAT("back"), text: "The back row of the first years: [[tobias|a black-haired boy with a broken nose]], and next to him [[dmitri|a boy who looks like he slept in a blanket]], who is already, somehow, asleep with his eyes open." },
    { when: SEAT("back"), text: "Along from you [[freya|a tall girl with a pale braid]] has her eyes closed. At the very end of the row, by the steps, [[victoria|a very still girl]] sits perfectly upright, and next to her [[pippa|a freckled girl with a camera]] does not." },
    IF(SEAT("back"), LEARN("freya_x_eyes_closed")),
    { when: SEAT("back"), text: "Somewhere in the middle rows [[georgie|a small girl with a feather in her hair]] sits next to [[jessica|a girl with golden curls]], in the exact center of the hall." },
    { jump: "b1" },

    // Zu spät: an der Rückwand bis zur nächsten Grenze, dann hinten
    { label: "late" },
    { flag: "or_hall_partial" },
    { set: { or_seat: "back" } },
    N("Mr. Grieve opens the back door a hand's width, looks at you for exactly as long as it takes to be sure you know you're late, and lets you in. The strip lights hum. Thirty-seven first-years in the front rows; nobody turns around except the people who always do."),
    N("You stand against the back wall beside [[sunny|a tall, sun-browned girl]], who is taking notes standing up, and wait for a gap to sit down in."),
    LEARN("sunny_7"),
    { when: (s) => s.minutes < T_SIGN, text: "Down in the pit the Chancellor is reading something aloud from a small book, steadily, article after article." },
    { when: (s) => s.minutes < T_SIGN, jump: "sign" },
    { when: (s) => s.minutes < T_B2, text: "A clipboard is going along the rows; people sign without looking up. By the time you find a seat at the end of the back row it has already gone past you." },
    { when: (s) => s.minutes < T_B2, jump: "b2" },
    { when: (s) => s.minutes < T_B3, text: "One teacher after another stands up at the front, says something and sits down again. When one of them finishes you slide into a seat at the end of the back row." },
    { when: (s) => s.minutes < T_B3, jump: "b3" },
    { when: (s) => s.minutes < T_B4, text: "Somebody at the front is talking about the Ladder, or money, or both. You wait for a gap and slide into the back row." },
    { when: (s) => s.minutes < T_B4, jump: "b3late" },
    { when: (s) => s.minutes < T_B5, text: "Somebody is explaining rules about challenges in a very precise voice. You slide into the back row when she pauses for breath, which is not often." },
    { when: (s) => s.minutes < T_B5, jump: "b4" },
    N("You slide into the back row just as somebody at the front says the word 'adjourned' is still some way off."),
    { jump: "b5" },

    // ── B1 09:00: die Kanzlerin und die Charter ──
    { label: "b1" },
    AT(T_START),
    N("At nine exactly the Chancellor walks down into the pit. She doesn't use the lectern; she stands beside the dark hologram table with her hands folded, and the hall goes quiet without being asked."),
    SAY("vicar", "\"Good morning. You are the twelfth intake of this Academy. Four years. Three majors. One Ladder.\""),
    N("From the third row [[ed|a boy in a battered hat]] whoops, once. Nobody joins in. He seems pleased with it anyway."),
    SAY("vicar", "\"The position is this. We expect two things of you: that you attend, and that you are honest at the table. Everything else we can teach. Those two we cannot.\""),
    LEARN("vicar_habit"),
    SAY("vicar", "\"The island ends, for students, where I say it ends. The wild interior by daylight only, and never alone. Umbra House, on the north ridge, is closed for building works. Keep off.\""),
    N("She says it to the back wall. Behind her the hologram table is dark, and she doesn't look at it."),
    LEARN("vicar_x_umbra_closed"),
    SAY("vicar", "\"Nobody here is owed a place. Not by birth, not by money, not by luck. You hold it, or you give it back.\""),
    SAY("vicar", "\"This island also has a Charter. It is older than the Academy, and the Academy keeps it. I shall read it to you, all of it, because in ten minutes you will sign it.\""),
    SAY("vicar", "\"One. A challenge is made aloud, by name, before one who counts. A challenge not spoken is not a challenge. Two. The challenger names the ante. The challenged answers with an ante of equal weight. Weight is judged by the one who must give it.\""),
    SAY("vicar", "\"Three. A challenge formally made may not be refused. It may be deferred up to three days, once. Four. The challenger names the place. No one may be called to a place they may not enter, unless the challenger invites them in.\""),
    SAY("vicar", "\"Five. One who is bound to a party may stand in that party's place. Six. The result binds both. The ante is paid at once and in full. Seven. What was taken without a game is owed. Any who counted it may call the debt, and the debtor may not name the terms.\""),
    SAY("vicar", "\"Eight. Who plays outside the rules forfeits all antes held. Nine. Where no one counts, nothing was played.\" She closes the little book. \"That is the Charter. Questions.\""),
    LEARN("vicar_x_read_charter", "vicar_x_welcome"),
    { when: SEAT("front"), text: "Along the front row [[noor|the quiet girl in the blue hijab]] closes her own copy and lets out a breath, very slightly, like somebody whose train has come in on time." },
    { when: SEAT("aisle"), text: "Beside you Fiona snaps a little silver watch shut. \"Nine minutes,\" she breathes. \"And not once.\" You don't ask not once what. She tells you anyway: \"Death.\"" },
    IF(SEAT("aisle"), LEARN("fiona_x_timed_chancellor")),
    N("One hand goes up, in the middle of the hall: small, freckled, absolutely steady."),
    SAY("branden", "\"Is there an age limit for the Battle Team?\""),
    SAY("vicar", "\"No.\" Not a flicker. \"There is a standard. Sit down, Mr. Sunflower.\""),
    N("The hall laughs. [[branden|The flame-haired kid]] sits down looking as though he has won something. Two seats along, [[georgie|the small girl with the feather]] has gone very still, the way people do when a joke might be about to turn around and point at them."),
    LEARN("branden_x_asked_chancellor"),
    // Flüstern 1
    { when: SEAT("commons"), say: "nathan", text: "\"Is it bad that I'm scared of her?\" A whisper, for Nathan. Three rows hear it. \"Nice scared. Like a thunderstorm.\"" },
    { when: SEAT("commons"), choice: [
      { text: "\"Everybody's scared of her. That's the point.\"", steps: [ME("\"Everybody's scared of her. That's the point.\""), SAY("nathan", "\"Oh, GOOD.\" Relief, at full whisper. \"I thought it was just me and the gulls.\""), AFF("nathan", 1, "Said everybody's scared of her")] },
      { text: "\"Shh.\"", steps: [ME("\"Shh.\""), N("Nathan shushes himself, twice. On your other side Baylee gives the smallest nod there is."), AFF("baylee", 1, "Kept Nathan quiet in the hall")] }
    ] },
    { when: SEAT("front"), say: "marit", text: "\"She doesn't use the pit. She stands NEXT to it.\" A stage whisper; then, ordinary and very small: \"That's a choice. That's a really good choice.\"" },
    { when: SEAT("front"), choice: [
      { text: "\"You'd have used the pit.\"", steps: [ME("\"You'd have used the pit.\""), SAY("marit", "\"I'd have used the TABLE.\" Delighted. Ordinary: \"Lit. From underneath.\""), AFF("marit", 1, "Talked staging with her")] },
      { text: "Nod, and keep watching.", steps: [N("Marit nods back, as if you'd agreed on something important.")] }
    ] },
    { when: SEAT("aisle"), choice: [
      { text: "\"Who bets on a thing like that?\"", steps: [ME("\"Who bets on a thing like that?\""), SAY("fiona", "\"Tomi. Three to one she would say it before ten minutes.\" A faint, satisfied smile. \"I took the other side. One should always bet on restraint.\""), LEARN("tomi_2"), AFF("fiona", 1, "Asked about her bet")] },
      { text: "\"You timed her?\"", steps: [ME("\"You timed her?\""), SAY("fiona", "\"I time everyone.\" Low. \"It is a kind of respect. Most people do not deserve the second hand.\"")] }
    ] },
    { when: SEAT("back"), say: "pippa", text: "\"I've moved thirty-one times.\" A whisper, as she recrosses her legs. \"Victoria hasn't moved once. I'm counting both of us.\"" },
    { when: SEAT("back"), say: "victoria", text: "\"Thirty-two.\" Without turning her head. \"I am also counting.\"" },
    IF(SEAT("back"), LEARN("victoria_x_chose_end_of_row")),
    { when: SEAT("back"), choice: [
      { text: "\"How long can you keep it up?\"", steps: [ME("\"How long can you keep it up?\""), SAY("victoria", "\"Three hours. It said so on the card.\" A deep calm. \"The end of a row is a very good place.\""), AFF("victoria", 1, "Asked about her stillness without teasing")] },
      { text: "Keep still yourself, for the count.", steps: [N("You keep still. Pippa moves twice more and looks at you as if you had betrayed her.")] }
    ] },

    // ── Die Charter wird unterschrieben ──
    { label: "sign" },
    AT(T_SIGN),
    N("A clipboard starts along the front row with a pen on a string and a thin blue booklet: THE ACADEMY CHARTER, WITH NOTES FOR STUDENTS. Each first-year signs a line on the sheet. Nobody opens the booklet."),
    { choice: [
      { text: "Sign it.", steps: [
        N((s) => "When it reaches you, you find your line, " + lineOf(s, "rowan") + ", and sign. The pen on its string is chewed."),
        TH("Nobody reads these. I'll read it later. Probably.") ] },
      { text: "Read the booklet first. All of it.", steps: [
        N("You open it. The nine articles, the same as she read them. Then pages of notes in smaller type: what an ante may be, what counts as a witness, who keeps the register."),
        N("Page nine is the one nobody turns to. 'Notes on Article Three', and a box at the bottom: THE TUTOR DESK · LIBRARY, GROUND FLOOR · WEEKDAYS FROM ELEVEN. Ask for help before you need it."),
        { flag: "or_read_page9" }, LEARN("shirin_1"),
        { when: (s) => !s.flags["or_hall_partial"], choice: [
          { text: "Read the note on Article Three again, slowly.", steps: [
            N("'A challenge formally made shall be deferred up to three days, once.'"),
            TH("Shall. She read 'may'. 'May' is a permission. 'Shall' would make it a duty: every challenge, put off three days, by law."),
            { flag: "or_saw_misprint" } ] },
          { text: "Close it. Sign.", steps: [] } ] },
        N((s) => "You sign your line, " + lineOf(s, "rowan") + " The row has waited for you; " + (s.vars.or_seat === "commons" ? "Nathan has drawn a gull in the margin of his own booklet while he waited." : "nobody says anything, which is worse.")) ] }
    ] },
    { flag: "or_charter_signed" },
    N("The clipboard travels back along the front row and stops at [[noor|the quiet girl in the blue hijab]], who has had her own bound copy under her arm all morning. She reads the whole booklet, every page, while the hall waits."),
    N("The Chancellor waits too, hands folded, as if this were the only correct use of three minutes. Then the girl signs, last of all, and passes the clipboard up."),
    LEARN("noor_x_signed_last", "noor_x_reads_charter"),
    { when: MT("anni"), text: "Somewhere in the middle rows Anni is following along in a copy of her own with a red pen, and has underlined something on page nine twice." },
    { when: NOT(MT("anni")), text: "Somewhere in the middle rows [[anni|a girl with a red pen]] is following along in a copy of her own, and has underlined something on page nine twice." },
    N("One line on the sheet stays empty: HALE, V. [[ed|The boy in the battered hat]] announces, to nobody in particular, that his roommate went to look at a lighthouse and will want to hear all of it."),

    // ── B2 09:16: das Personal ──
    { label: "b2" },
    AT(T_B2),
    SAY("vicar", "\"Your teachers.\" She doesn't sit. She calls them down one at a time, and each one comes to the pit, says a few words, and goes back."),
    N("First the man in the black turtleneck. No notes again."),
    MET("santangel", "Prof. Santángel"),
    SAY("santangel", "\"Santángel. Competitive Play. Tempo and Resource, Thursday at nine, in this hall. Bring a pencil and a ledger. I give nothing above adequate, and I give it rarely.\""),
    LEARN("santangel_2"),
    N("Then a young woman with a brace on her right wrist, standing as straight as a ruled line."),
    MET("hana", "Ms. Kirishima"),
    SAY("hana", "\"Kirishima. Rules and Judging. I will also be your head judge for ranked play. Correction.\" She stops. \"Chief judge. 'Head judge' is a tournament title. Here it is 'chief'.\""),
    LEARN("hana_x_corrected_herself", "hana_1"),
    { when: SEAT("front"), say: "junho", text: "\"She corrected herself.\" Barely a breath. \"I've noted that she noted it.\"" },
    { when: SEAT("front"), choice: [
      { text: "\"Do you note everything?\"", steps: [ME("\"Do you note everything?\""), SAY("junho", "\"Everything said in a room I'm in.\" A tiny shrug. \"It saves arguments later. I win most of them.\""), LEARN("junho_x_notes_games")] },
      { text: "\"So did I.\"", steps: [ME("\"So did I.\""), SAY("junho", "\"Good.\" He looks, for one second, almost warm. \"Then there are two of us. That's a quorum.\""), AFF("junho", 1, "Noticed the same thing he did")] }
    ] },
    N("A gray-haired man with chalk on both cuffs comes down patting his pockets."),
    MET("blum", "Dr. Blum"),
    SAY("blum", "\"Blum. Probability and Game Theory, next Tuesday. Has anybody seen my —\" Thirty people point at the top of his head. He finds the glasses there. \"Ah. Lesson one. What you're looking for is usually already on you.\""),
    LEARN("blum_1"),
    N("The strip lights hum. The hall is warm. Your eyelids have started to weigh about as much as a deck box each."),
    { choice: [
      { text: "Pinch the back of your hand and listen.", steps: [N("It hurts a little. It works.")] },
      { text: "Rest your eyes. Just for a minute.", steps: [{ flag: "or_dozed" }] }
    ] },
    { when: F("or_dozed"), text: "…a brisk woman's voice, very far away, reads a list of book titles at great speed, and says 'outside the syllabus', and is gone…" },
    { when: F("or_dozed"), jump: "rox" },
    N("A brisk woman in a field vest takes the pit as though it were a trench she had dug herself."),
    MET("ashdown", "Prof. Ashdown"),
    SAY("ashdown", "\"Ashdown. Lore and History of the Game, tomorrow at nine, in this hall. Two pencils. Field sections at the ruins are supervised. Everything else up on that mountain is outside the syllabus.\""),
    LEARN("ashdown_2"),
    N("Then, for three of her four minutes, she reads out a reading list: titles, authors, editions, chapters to skip. Pencils move for the first title and stop at the second. Nobody gets it all. Nobody gets half."),
    LEARN("ashdown_x_reading_list_talk"),
    { label: "rox" },
    N("A woman with a whistle around her neck doesn't come down to the pit. She just stands up in the front row and turns around."),
    MET("rox", "Coach Delgado"),
    SAY("rox", "\"Delgado. Practicum, Conditioning, Battle Team. Everybody up.\""),
    N("Thirty-seven seats creak. The whole first year stands, and along the back wall the upper-years in red jackets straighten up out of habit."),
    { when: F("or_dozed"), jump: "rox_late" },
    SAY("rox", "\"Sit.\" They sit. \"Your legs are weak. Gym opens at seven.\" She sits down. It has taken forty seconds."),
    LEARN("rox_x_stand_up"),
    { jump: "after_rox" },
    { label: "rox_late" },
    N("The creak wakes you. Everybody is standing. You stand up a full second after the last of them, alone, into a silence."),
    SAY("rox", "\"Again.\" The whole hall sits, and stands up again, because of you. \"Sit. Your legs are weak. Gym opens at seven.\""),
    LEARN("rox_x_stand_up", "rox_habit"),
    AFF("rox", -1, "Stood up last, half asleep"),
    WITNESS(["rox", "gideon"], "rowan_x_dozed_orientation"),
    { when: MT("gideon"), text: "Halfway up the hall Gideon has turned in his seat. He isn't looking at the coach. He's looking at you, with the polite interest of a man watching who yawns." },
    { when: NOT(MT("gideon")), text: "Halfway up the hall [[gideon|a boy in white gloves]] has turned in his seat. He isn't looking at the coach. He's looking at you, with the polite interest of a man watching who yawns." },
    { when: SEAT("commons"), text: "Nathan's elbow arrives in your ribs a second too late to help. \"You were SNORING,\" he whispers. \"A bit. Nicely.\"" },
    { label: "after_rox" },
    N("Down in the front row [[trixie|the girl in the striped shirt]] slips out of her seat and up the steps to the red jackets along the wall. One of them, a red-haired boy with rolled sleeves, listens, and points gloomily at a door. She is through it at a fast walk."),
    N("A woman in a stage blazer comes down the steps as if there were a spotlight following her. There isn't. It doesn't matter."),
    MET("vivienne", "Ms. Laurent"),
    SAY("vivienne", "\"Welcome back.\""),
    N("It's the voice from three world finals, and thirty people turn around in their seats to see who has come back. Ms. Laurent lets them look at the empty doorway for a beat, and smiles."),
    SAY("vivienne", "\"Casting and Media, darlings. Lesson one, free of charge: composure on camera is a profession, not a temperament. You can learn it. Most of you will have to.\""),
    LEARN("vivienne_x_welcome_back", "vivienne_x_composure", "vivienne_x_famous_caster"),
    SAY("vicar", "\"Professor Helical, the man who keeps the lights on.\""),
    N("A thin man in a cardigan comes to the hologram table. It flickers as he reaches it, blue, then nothing, then blue."),
    MET("helical", "Prof. Helical"),
    SAY("helical", "\"Forgive me —\" To the table, not to you. Then, to you: \"Hologram Engineering and Table Tech. If a table misbehaves, tell me. Please don't tell the table.\""),
    LEARN("helical_x_lights_on", "helical_habit"),
    SAY("vicar", "\"Nurse Moreau has been called to the infirmary: a sprained thumb, before nine. She will join us. Mr. Grieve.\""),
    N("From the back doors, without coming one step closer:"),
    MET("silas", "Mr. Grieve"),
    SAY("silas", "\"The north cliffs are rotten. The tide at Mulligan Point comes in faster than you walk. If somebody's hurt, ring the infirmary bell, not the lighthouse.\" Then nothing. That was all of it."),
    LEARN("silas_x_three_sentences"),
    SAY("vicar", "\"And our Mrs. Fuentes.\""),
    N("At the very back Mama Odalys stands up and waves a wooden spoon over her head like a flag. \"Breakfast is not optional!\" The whole Commons cheers, every one of them still full of plantain. Viktor's empty seat says nothing."),
    LEARN("odalys_x_mrs_fuentes"),
    SAY("vicar", "\"Mr. Kaboom, our Founder and honorary lecturer, will join us.\" Without inflection. Beside the pit an armchair stands empty, with a coat over it."),
    N("A few upper-years along the back wall laugh, the way people laugh at the weather."),
    // Flüstern 2
    { when: SEAT("commons"), say: "baylee", text: "\"Legs're fine.\" A low mutter, to nobody. Baylee is looking at his knees, which reach most of the way to the row in front." },
    { when: SEAT("commons"), choice: [
      { text: "\"Yours are trees, Baylee.\"", steps: [ME("\"Yours are trees, Baylee.\""), N("The corner of Baylee's mouth moves, which in Baylee is a laugh."), AFF("baylee", 1, "Stood up for his legs")] },
      { text: "Say nothing.", steps: [] }
    ] },
    { when: SEAT("aisle"), text: "Sammy has tilted his head at exactly Fiona's angle. He leans toward you without moving the head. \"How does she look so bored?\" Hushed, reverent. \"It's beautiful.\"" },
    IF(SEAT("aisle"), LEARN("sammy_x_imitates_fiona")),
    { when: SEAT("aisle"), choice: [
      { text: "\"Practice, I expect.\"", steps: [ME("\"Practice, I expect.\""), SAY("sammy", "\"Practice.\" He writes it down. In a black notebook. On a page headed HER."), AFF("sammy", 1, "Took his question seriously")] },
      { text: "\"Ask her.\"", steps: [ME("\"Ask her.\""), N("Sammy looks at you as though you had suggested he walk into the sea."), AFF("sammy", -1, "Told him to just ask Fiona")] }
    ] },
    { when: SEAT("back"), text: "Dmitri hasn't blinked since Dr. Blum. On his other side Tobias leans around you to look at him, and nods, satisfied." },
    { when: SEAT("back"), say: "tobias", text: "\"He looks very engaged.\"" },
    IF(SEAT("back"), LEARN("dmitri_2")),
    { when: SEAT("back"), choice: [
      { text: "\"Should we wake him?\"", steps: [ME("\"Should we wake him?\""), SAY("tobias", "\"Never wake a man who's winning.\""), AFF("tobias", 1, "Let Dmitri sleep")] },
      { text: "Leave him be.", steps: [] }
    ] },
    { when: SEAT("front"), text: "At the other end of the front row Trixie is back in her seat, sitting on her hands again. Hedda's elbow is ready, just in case." },
    AT(HM("09:44")),

    // ── B3 09:46: die drei Majors, die Ladder, Credits, Noten ──
    { label: "b3" },
    AT(T_B3),
    SAY("vicar", "\"The three majors.\""),
    N("Prof. Santángel again. Beside the pit, next to his chair, stands a second chair, empty, with a folded card on the seat: L. MANN."),
    SAY("santangel", "\"Competitive Play. The red jackets, and the largest of the three. Hours at a real table, in front of real people, and a life on the Ladder. It decides your events, your name and in the end your career.\""),
    SAY("santangel", "\"The Ladder forgives everything except not playing.\" He lets that sit. \"The captain apologizes. She is abroad this week, playing a tournament, and sends the hall her regards.\""),
    LEARN("santangel_x_forgives", "lilia_x_empty_chair", "lilia_x_abroad_orientation"),
    N("[[dom|A neat boy in an ironed red jacket]] stands up, takes an index card from his breast pocket and reads it off, word for word, with no inflection at all."),
    MET("dom", "Dominic Achterberg"),
    SAY("dom", "\"'Welcome to the Academy. The Ladder is open to all of you, and so, in time, is the team. Play every game you can, and look after each other.'\" He puts the card away. \"End of message.\""),
    LEARN("dom_x_read_lilia_card"),
    N("The hall applauds a chair. Nathan applauds it loudest."),
    { when: SEAT("back"), text: "Pippa has her camera up before the applause stops: the empty chair, the folded card, the vice-captain's back. Click." },
    IF(SEAT("back"), PHOTO("or_lilia_chair", "the captain's empty chair at Orientation, a folded card on the seat: L. MANN", { who: ["dom"] })),
    N("Game Design has no Founder to present it. Instead a third-year in pajama trousers and a gold jacket comes down with ink to the second knuckle of every finger, and hums, twice, before she speaks."),
    MET("wren", "Wren Ishikawa"),
    SAY("wren", "\"Mm. Mm-hm. Wren. I'm standing in for Chuck.\" A small wave at the empty armchair. \"Game Design: you design cards, balance them, word them, print them and playtest them until they stop lying to you. Design Contest in the first term. The winner gets printed.\""),
    LEARN("wren_x_stand_in", "wren_habit"),
    N("Then Ms. Laurent again, for the black jackets."),
    SAY("vivienne", "\"Auxiliary, darlings. Commentary, judging and refereeing, table and hologram tech, event staff. Without us, a final is two people at a table in an empty room.\""),
    N("From the side aisle a girl with a cat-eared headset leans into the light."),
    MET("bex", "Bex Calloway"),
    SAY("bex", "\"BREAKING: The Top Deck goes back on air next week. Tuesdays and Fridays. Be interesting, and I'll find you.\""),
    LEARN("bex_habit", "bex_1"),
    SAY("vicar", "\"The Ladder, for those of you who were not on the Quad at five past eight.\""),
    ...LADDER_AGAIN("b3", "Prof. Santángel gives it again, more slowly, for the ones who missed it: one Ladder, a hundred and forty-four lines, twenty places either way, the stamp, the run at a quarter to eight, the Monday sheet, the top eight. Each major's Standing decides next year's dorm. You listen anyway."),
    LEARN("santangel_x_season_rules"),
    N("Then a girl with a ledger and a key on a string around her neck."),
    MET("imara", "Imara Adeyemi"),
    SAY("imara", "\"Imara. Treasurer. Credits.\" She opens the ledger. \"On this island that means Smug Coins. Your purse came with your letter; it is not a wage, so don't spend it like one.\""),
    SAY("imara", "\"The job board pays on the day the work is done, in exact change, against a receipt. Fines are mine: late library books, noise after eleven, a missed shift. Tuition for your second year is due unless you hold a scholarship. Receipts, always.\""),
    LEARN("imara_x_credits_talk", "imara_habit"),
    N("She talks for eleven minutes, about fines mostly. Halfway through, the hall starts to sag."),
    { choice: [
      { text: "Take notes. By hand.", steps: [{ flag: "or_notes" },
        N("You write it down: job board, same day, receipt; fines; second year. A few rows up [[mikoto|a thin boy in round glasses]] is on his fourth page. At the back [[sunny|the sun-browned girl]] writes standing up."),
        N("Imara looks up from the ledger, finds the three of you, and very nearly smiles."),
        AFF("imara", 1, "Took notes on credits"), WITNESS(["imara"], "rowan_x_handwritten_notes") ] },
      { text: "Just listen.", steps: [
        N("You listen. Three people in the hall take notes: [[mikoto|a thin boy in round glasses]], already on his fourth page; [[sunny|the sun-browned girl]] at the back, standing up; and [[junho|the neat boy with the tablet]]. Imara counts them. You can see her do it.") ] }
    ] },
    // Flüstern 3 (Credits)
    { when: SEAT("commons"), text: "Nathan's booklet is open on his knee. He has been taking notes too: one crab, very good, with all its legs." },
    IF(SEAT("commons"), LEARN("nathan_x_crab_notes")),
    { when: SEAT("commons"), choice: [
      { text: "\"That's a really good crab.\"", steps: [ME("\"That's a really good crab.\""), SAY("nathan", "\"I KNOW.\" Overjoyed, in a whisper. \"I'm going to give him a fine. For being a crab.\""), AFF("nathan", 1, "Admired his crab")] },
      { text: "\"Write down the fines, Nathan.\"", steps: [ME("\"Write down the fines, Nathan.\""), N("He writes FINES under the crab, and then, after some thought, draws the crab paying one.")] }
    ] },
    N("Dr. Blum comes back for the grades, with slides. The lights go down. For nine minutes the hall is dark except for the screen."),
    { when: SEAT("aisle"), say: "sammy", text: "\"Nine minutes and nobody can see me.\" A blissful whisper in the dark. \"This is the best part.\"" },
    { when: SEAT("aisle"), say: "fiona", text: "\"Hush.\" Not unkindly. \"The dark is for listening, Sammy.\"" },
    SAY("blum", "\"Every course, every term, A to F. Forty points for being there, forty for studying, twenty for the exams. A skipped class counts the moment it's over.\" The second slide comes up. He looks at his notes, then at his empty hands."),
    SAY("blum", "\"I've lost my notes.\" He seems delighted. \"Good. Here's the part that matters: two F's in one term and you're on probation. Nobody wants that. Least of all me; I'd have to fill in a form.\""),
    LEARN("blum_x_grades", "blum_x_lost_notes", "blum_habit"),
    N("Without the notes the talk gets better: odds, how often a good player loses anyway, why that's not the same as luck. When the lights come up three people are disappointed."),
    AT(HM("10:20")),
    N("The side door opens and a nurse in a white uniform and a white cap with a green cross slips in, a little out of breath."),
    SAY("vicar", "\"Nurse Moreau.\""),
    MET("camille", "Nurse Moreau"),
    SAY("camille", "\"Infirmary.\"", {}),
    N("She sits down again. The whole speech. Somebody at the back applauds it, and she raises one hand without looking round."),
    LEARN("camille_x_infirmary_word"),
    { when: SEAT("front"), say: "junho", text: "\"Twenty-six minutes on the Ladder today.\" He turns the tablet a quarter so you can see the column. \"Five on the Quad, nine in here, nine in the dark, three from the vice-captain. The board explains it in one look.\"" },
    { when: SEAT("front"), choice: [
      { text: "\"If you already understand it.\"", steps: [ME("\"If you already understand it.\""), N("Jun-ho stops. Then he types it in, word for word, under the column."), AFF("junho", 1, "Finished his thought better than he had"), LEARN("junho_x_ladder_minutes")] },
      { text: "\"You counted the dark?\"", steps: [ME("\"You counted the dark?\""), SAY("junho", "\"The dark had a clock in it.\""), LEARN("junho_x_ladder_minutes")] }
    ] },
    { when: SEAT("back"), say: "pippa", text: "\"Do you think Lilia Mann minded? That they clapped a chair?\" Pippa is winding on her film. \"I'd mind. I'd want them to clap me.\"" },
    { when: SEAT("back"), choice: [
      { text: "\"Maybe she wanted the chair to get it.\"", steps: [ME("\"Maybe she wanted the chair to get it.\""), SAY("pippa", "\"Ohh. That's sad and nice at the same time.\" She writes something on the film box."), SAY("pippa", "\"Every picture of her is the same picture, did you notice? Same smile, poster to poster.\" She taps the camera. \"I want the other one. Everybody has another one.\""), AFF("pippa", 1, "Wondered about it with her")] },
      { text: "\"I'd mind too.\"", steps: [ME("\"I'd mind too.\""), SAY("pippa", "\"Right? Clap ME.\" She claps, once, very quietly, for herself.")] }
    ] },
    { jump: "b4" },
    // Spätkommer während Laurents Teil: ab der Ladder
    { label: "b3late" },
    { when: (s) => s.minutes >= HM("10:04"), jump: "b3dark" },
    AT(HM("10:00")),
    SAY("vicar", "\"The Ladder, for those of you who were not on the Quad at five past eight.\""),
    ...LADDER_AGAIN("b3late", "Prof. Santángel gives it again, slowly: one Ladder, a hundred and forty-four lines, twenty places either way, the stamp, the morning run at a quarter to eight, the Monday sheet, the top eight. You heard it on the Quad; it sounds the same in here."),
    LEARN("santangel_x_season_rules"),
    N("Then a girl with a ledger talks for eleven minutes about Smug Coins, the job board, fines and receipts. Three people take notes; she counts them."),
    LEARN("imara_x_credits_talk"),
    { label: "b3dark" },
    AT(HM("10:11")),
    N("The lights go down for Dr. Blum's slides. In the dark he talks about grades: A to F, forty for attendance, forty for study, twenty for exams; two F's in a term and you're on probation. Somewhere around the second slide he loses his notes and gets better."),
    LEARN("blum_x_grades", "blum_x_lost_notes"),
    N("When the lights come up you can see the front properly for the first time: beside Prof. Santángel's chair stands an empty one, with a folded card on the seat. L. MANN."),
    LEARN("lilia_x_empty_chair"),
    AT(HM("10:20")),
    N("The side door opens and a nurse in a white uniform and cap slips in. \"Nurse Moreau,\" says the Chancellor. The nurse stands. \"Infirmary.\" She sits down again."),
    LEARN("camille_x_infirmary_word"),

    // ── B4 10:28: Charter Duels, Hausregeln, Student Council ──
    { label: "b4" },
    AT(T_B4),
    SAY("vicar", "\"Ms. Kirishima. The Charter, in practice.\""),
    SAY("hana", "\"An ordinary game binds nobody. Win or lose, you shake hands and nothing is owed. A Charter Duel is different.\""),
    SAY("hana", "\"It is a challenge made aloud, by name, before a witness, with a stated ante. It cannot be refused. It can be deferred once, for up to three days. The result binds both players, and the ante is paid at once.\""),
    SAY("hana", "\"If you are not sure whether you have been challenged, you have not. If you are not sure whether you are about to challenge somebody, stop.\""),
    LEARN("hana_x_charter_duels"),
    N("It is the fourth time this morning somebody has explained challenges. Almost nobody is listening any more. [[eberhart|A thickset boy with a scar]] in the second row is listening very hard."),
    SAY("hana", "\"House rules. Uniform in class. Every door has its hours on it; read them. Guests sign in at Rare Hall. The Spectral Tower is by invitation. Staff rooms and the tunnels are off limits. Before you go into the wild, tell somebody where.\""),
    LEARN("hana_x_house_rules"),
    N("Prof. Helical touches the hologram table, and the island rises out of it in blue light: the harbor, the campus, the volcano. On the north ridge one building is outlined in a hard red box. UMBRA HOUSE · CLOSED · WORKS."),
    { when: MT("hedda"), text: "Hedda's hand goes up so fast her chair squeaks." },
    SAY("hedda", "\"POINT OF ORDER. WHY is it closed? And if it's closed, why is it being DONE UP?\""),
    N("Ms. Kirishima looks at the Chancellor. The Chancellor does not look at the map."),
    SAY("vicar", "\"The position is: it is closed. That is the whole of the position, Miss Njord.\""),
    FEEL("vicar", "hedda", -1, "Asked about Umbra House in front of the hall"),
    N("The red box goes out with the rest of the island. Hedda writes something down. It looks like the first line of a petition."),
    N("Then, from the side aisle, the student council: five upper-years in sashes, standing in a row as if for a photograph. The girl in the middle steps forward."),
    MET("octavia", "Octavia Sterling"),
    SAY("octavia", "\"Octavia Sterling, council president. The council is available to you. Our office hours are available. Our sessions, Mondays and Thursdays at two, are available to every student.\""),
    LEARN("octavia_1", "octavia_x_council_hours"),
    N("She speaks for nine minutes. She does not pause once. At the end of the row [[pilar|a girl with a red-ribboned ponytail]] is mouthing every word a fraction of a second ahead of her, and twice winces."),
    { when: SEAT("commons"), text: "Nathan is counting on his fingers. \"Available,\" he whispers. \"FOUR.\" He holds up the fingers. At the side aisle a very large proctor turns his head, slowly, like a door on a hinge." },
    { when: SEAT("front"), say: "marit", text: "\"Nine minutes and not ONE pause.\" Stage whisper, appalled; then, small and ordinary: \"You have to let them breathe. Otherwise it's just weather.\"" },
    { when: SEAT("front"), text: "And at the end of the row the ponytail girl mouths 'available' a beat before the president says it, and closes her eyes." },
    IF(SEAT("front"), LEARN("pilar_x_writes_speeches")),
    { when: SEAT("aisle"), say: "fiona", text: "\"Nine minutes.\" The watch again. \"The same as the Chancellor. Neither of them mentioned death.\" A pause. \"I'm starting to take it personally.\"" },
    IF(SEAT("aisle"), LEARN("fiona_x_timed_chancellor")),
    { when: SEAT("back"), text: "People have been squeezing in and out along your row all morning, knees turned aside, bags held high. Only [[victoria|the very still girl]] by the steps has not had to stand once: she took the last seat on purpose, so nobody would ever need to get past her." },
    { when: SEAT("back"), say: "victoria", text: "\"The end of a row.\" Very softly, with deep satisfaction. \"Nobody has had to climb over me. Not once. That is why one sits here.\"" },
    { when: SEAT("back"), choice: [
      { text: "\"I won't be the first.\"", steps: [ME("\"I won't be the first.\""), SAY("victoria", "\"I know.\" She doesn't turn her head. \"You sat down from the other side.\""), AFF("victoria", 1, "Respected the end of her row")] },
      { text: "Smile, and say nothing.", steps: [] }
    ] },
    AT(HM("10:38")),
    N("The other four, one line each."),
    MET("sebastian", "Sebastian Thorne"),
    SAY("sebastian", "\"Sebastian Thorne, vice-president. Permits and sanctions. Let's keep this calm: if you need a yes, come early. I say 'not this term' far more often than I say no.\""),
    SAY("imara", "\"Treasurer. You've had eleven minutes of me already.\" A few people laugh; she looks pleased about it."),
    N("Then a fourth-year so broad that he blocks most of the side aisle, and looks, standing there, exactly like a door."),
    MET("tavita", "Tavita Leota"),
    SAY("tavita", "\"Tavita Leota. Head proctor. Inspections, noise, lost property.\" A wide, slow smile. \"First one's free.\""),
    MET("pilar", "Pilar Estévez"),
    SAY("pilar", "\"Pilar Estévez, events and press! The Club Fair is TOMORROW afternoon, half past two, on the Quad. Stalls around the fountain. Trust me, it will be beautiful.\""),
    LEARN("sebastian_1", "sebastian_habit", "imara_1", "tavita_1", "tavita_habit", "pilar_1", "pilar_habit"),

    // ── B5 10:47: der Gründer, Stundenpläne, Tour-Gruppen ──
    { label: "b5" },
    AT(T_B5),
    N("The side door bangs open so hard that the hologram table flickers. A wiry old man in a salt-stained field jacket comes in backward, talking over his shoulder to somebody outside, drops a sheaf of notes on the steps and leaves them there."),
    MET("chuck", "Chuck Kaboom"),
    SAY("chuck", "\"Sorry! Sorry. The tide.\" He beams up at thirty-seven first-years and a hundred and sixty-odd empty seats. \"Have I missed me? Founder, honorary lecturer, gloriously unreliable. Hello, Wren!\""),
    N("He waves at the third-year in the gold jacket. Wren waves back, with the scalpel she has been trimming card stock with all morning. The two people on either side of her move a seat away."),
    LEARN("wren_x_scalpel_wave"),
    SAY("chuck", "\"I'm meant to say something useful. Instead I'll tell you about the time I crossed the Sandlands with Tarleinn. We had one canteen between us, and Tarleinn said —\""),
    N("It takes ninety seconds. He was there; you can hear that he was there. The canteen, the dune that moved in the night, the floating island that wasn't on any map until Tarleinn looked up. The hall is silent the whole time and laughs in the right two places."),
    TH("Tarleinn. My Hero card. My name online. He talks about her as if he'd walked beside her and given her his last mouthful of water."),
    { flag: "or_chuck_story" },
    LEARN("chuck_x_tarleinn", "chuck_1"),
    N("Through all of it the Chancellor studies the ceiling, with great attention, as though there were a crack in it that needed her."),
    N("From the staff chairs Prof. Ashdown says, not quite under her breath:"),
    SAY("ashdown", "\"An excellent primary source. For what Mr. Kaboom believes.\""),
    LEARN("ashdown_x_on_chuck_tales"),
    SAY("vicar", "\"Thank you, Mr. Kaboom. Mr. Kaboom teaches Card Design Basics on Fridays. His stories are not on any syllabus. Please do not cite them in Professor Ashdown's essays.\""),
    SAY("chuck", "\"Fridays! The Design Lab. Bring scissors.\" He looks around for his notes, sees them on the steps, and decides to let them have the morning off."),
    N("Timetables come along the rows, one sheet each. Yours: classes start tomorrow, first bell at twenty to nine. WEDNESDAY: Lore and History, here, nine · Table Practicum, the Trial Domes, half past eleven."),
    N("THURSDAY: Tempo and Resource · Rules and Judging. FRIDAY: Card Design Basics, the Design Lab · Table Practicum. MONDAY as Thursday. TUESDAY: Physical Conditioning, the gym · Probability and Game Theory."),
    { flag: "or_timetable" },
    N("Then Pilar again, with a clipboard covered in stickers."),
    SAY("pilar", "\"Tours, by dorm! THE COMMONS, with Tavita Leota. RARE HALL, with me. The SPECTRAL TOWER, with Sebastian Thorne. At the fountain, eleven o'clock sharp. Sharp, people!\""),
    { flag: "or_tours_announced" },
    LEARN("pilar_x_tour_groups"),
    AT(T_END),
    SAY("vicar", "\"Orientation is adjourned.\""),
    N("In the front row [[teobalt|a boy in a long red coat]] writes down the time and underlines it twice. The program said a quarter to eleven. It is six minutes to."),
    LEARN("teobalt_x_measures"),
    { flag: "or_hall_done" },
    { goto: "quad" },
    N("The front rows empty at once. The whole first year pours down the steps and out into the white sunshine of the Quad, blinking, toward the fountain."),
    { when: MT("nathan"), say: "nathan", text: "\"Commons! Tavita! He's the big one! He looks like a DOOR!\"" },
    // Keine freie Pause bis zur Tour (Spielgestalter 7.12.2026): die sechs Minuten vergehen hier, dann beginnt die Tour sofort
    // (51-orientation-tours.js, or_tour; stellt die Gruppen selbst am Brunnen auf und setzt or_tour_started).
    N("The first year spreads out around the fountain to wait: six minutes of sun, gulls, spray on the wind, and everybody comparing what they think they heard."),
    { run: (s) => { s.location = "quad"; s.minutes = Math.max(s.minutes, T_END + 1); } },
    { mapTo: ["campus_core", 35, 31] },
    { scene: "or_tour" },
    { end: true }
  ]
});

})(defineWorld, defineScene);
