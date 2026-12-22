<script>/* 47-placement-afternoon.js */
// Der Placement-Nachmittag (Tag 1) in Etappen: Aufruf ALLER 38 First-Years (placement_call, 13:30) → Runde 1 (placement_duel) → PAUSE 1 →
// Runde 2 (placement_r2) → PAUSE 2 → Runde 3 (placement_r3) → PAUSE 3 → Rangkarten (pl_final) → Ausklang IN Dome 2. Rundenszenen:
// 14-14-day1-commons.js; Etappen, Aufrufzeiten, PL_IN und die Paarungstabelle PL_TABLE: 05-helpers.js; die Figuren auf der Karte liefert
// diese Datei als STORY.plPeople (90-people.js setzt sie im Abschnitt „Placement-Nachmittag“).
//
// ABLAUF (Autor): Alle spielen jede Runde GLEICHZEITIG an den zwanzig Tischen der beiden Domes (je zehn, window.CalderaIsland.DOME_TABLES;
//   Dome 2, Tisch (15,7) auf dem Teppich = Rowans Feature-Tisch unter Ms. Kirishima). Schweizer System über ALLE Wohnheime. Rowans Deck ist
//   kanonisch sehr schnell: Er ist jede Runde als Erster fertig (pl_end<r>) und wartet; die übrigen Tische werden gestaffelt frei (PL_FIN),
//   der letzte nach PL_LAST = 28 Minuten. Dann hängt Zeynep die Paarungen aus (PL_POSTED), fünf Minuten später läutet sie (pl_call2/3, sonst
//   Tomi läuft; wer „One more minute“ sagt, den holt Zeynep zwölf Minuten später: pl_fetch2/3). Nach Runde 3 dasselbe Warten, dann teilt
//   Zeynep die Rangkarten aus (pl_final). Eine Runde: zwanzig Minuten Uhr plus fünf Extrazüge (Ms. Kirishima), Rowans Spiele dauern je
//   etwa acht Minuten. Zeiten bei zügigem Spiel: Aufruf 13:30, Runde 1 ≈13:45–13:56, Pause 1 bis ≈14:29, Runde 2 bis ≈14:40, Pause 2 bis
//   ≈15:13, Runde 3 bis ≈15:24, Karten ≈15:52 (danach 15 Minuten Ausklang), frei bis zum Abendessen um 18:00.
// IN DEN PAUSEN: An den Tischen sitzen ALLE Paare der laufenden Runde (Figuren an beiden Plätzen x-1 und x+2): die aus R1T/R2T/R3T mit
//   eigener Zuschau-Szene, die übrigen der Runden 2 und 3 an einem festen Tisch (FIX, beim Laden über alle Äste berechnet) mit einer kurzen
//   allgemeinen. SEATS(s, r) (auch STORY.plSeats) liefert Dome und Tisch jeder Paarung. Ist ein Paar fertig (PL_OVER), ist der Tisch leer,
//   und beide stehen woanders (Bank, Vorplatz, Tür) und reden: eigene kurze Szene über das Ergebnis (pla<r>_<sieger>-<verlierer> oder eine
//   eigene Szene der Figur). Wer noch spielt, hat eine Zuschau-Szene (plw<r>_<…>): einmal mit vollem Text, danach nur eine kurze andere
//   Zeile. Rowans nächster Gegner steht ab dem Aushang mit „!“ da.
// ORTE UND TEXTE (Autor: Persistenz): Wo ein Text eine Figur hinschickt („I'm going back in to watch …“), steht sie danach auch dort
//   (MOVES im Abschnitt „Wer wann wo steht“); Texte, die von Rowans Standort abhängen (draußen, Dome 1, Dome 2), fragen AT(s); Zahlen
//   laufender Spiele kommen aus OPEN/LIVE_IN, nicht aus festen Wörtern. Danach-Szenen gibt es nur, wenn das Spiel der Figur zur Uhrzeit
//   vorbei ist (AFT prüft PL_OVER; Begegnungen ebenso, und nicht gleich nachdem Rowan ihr beim Spielen zugesehen hat).
// WIEDERHOLUNGEN („again“, „back on …“) nur, wenn Rowan die frühere Szene gesehen hat (Flags plw<r>_<key>, pla<r>_<key>, pl1_<id>_seen …),
//   sonst eine Fassung ohne. Georgies „How was the walking in?“ (pl3_georgie) nur, wenn er davon weiß (georgie_x_minds_walking_in / Bank-Versprechen).
// BILDSCHIRM in jedem Dome (Sprite i_pairscreen aus island.js, Stelle „The screen“ davor): pl_screen1/2 zeigt die laufenden Paarungen
//   dieses Domes, nach dem letzten Tisch die ausgehängten der nächsten Runde, sonst passende Standzeilen. Die Ergebnistafel draußen
//   (pl_board) zeigt nur Runden, die zur Uhrzeit gespielt sind.
// BEGEGNUNGEN (Figuren kommen auf Rowan zu; Ereignisse unten, nur bei den Domes, höchstens eine zugleich, mindestens acht Minuten Abstand
//   über s.vars.pl_enc; die Figur ist fertig und Rowan hat ihr nicht in den letzten zehn Minuten zugesehen, s.vars.pl_wt_<id>):
//   Pause 1 Nathan (ab +4, bis zum Aushang) und Branden (ab +14), Pause 2 Pippa (ab +8) und Freddie (ab +19), Pause 3 Inya (ab +7).
//   Jede hat mehrere Textboxen, eine kleine Auswahl, eine Abschiedszeile und kostet Zeit; danach steht die Figur mit einer kurzen Zeile da.
//
// PAARUNGSTABELLE (fest; PL_TABLE in 05-helpers.js, geprüft für alle 92 Äste: jede Runde jeder genau einmal, keine Wiederholung, Bilanzen
//   wie in den Gruppen-Dateien, Rangblöcke passend zu PL_RANK). „a>b“ = a schlägt b. Wohnheime: (R) Rare Hall, (T) Tower, sonst Commons.
//   Runde 1: Rowan–Rana · Eberhart>Jun-ho · Sunny>Rafa · Noor>Marit · Teobalt>Cas · Pippa>Victoria · Eloise>Mikoto (alle R) ·
//     Georgie>Magnus · Jessica>Ashton · Branden>Maisie · Gideon>Livvie · Inya>Anni · Freddie>Tomi · Nathan>Hedda · Fiona>Sammy ·
//     Tobias>Ed · Freya>Viktor · Baylee>Trixie · Leona>Dmitri
//   Runde 2, immer: Georgie>Gideon · Eberhart>Freddie · Sunny>Leona · Nathan>Pippa · Baylee>Eloise · Inya>Rana · Cas>Victoria ·
//     Mikoto>Marit · Jun-ho>Rafa · Dmitri>Tomi · Magnus>Ashton · Rowan–x.
//     Schlug Rowan Rana (x aus Freya, Tobias, Fiona, Jessica, Noor): Freya>Tobias (x=Freya: Fiona>Tobias; x=Tobias: Freya>Fiona) ·
//       Branden>Jessica (x=Jessica: Branden>Fiona) · Teobalt>Noor (x=Noor: Teobalt>Fiona) · Livvie>Hedda · Ed>Sammy · Maisie>Anni · Viktor>Trixie
//     Schlug Rana Rowan (x aus Hedda, Trixie, Sammy, Anni): Freya>Tobias · Branden>Jessica · Teobalt>Noor · Fiona>Viktor · Livvie>Hedda
//       (x=Hedda: Livvie>Trixie) · Ed>Sammy (x=Sammy: Ed>Trixie) · Maisie>Anni (x=Anni: Maisie>Trixie)
//   Runde 3, immer: Georgie>Branden · Eberhart>Sunny · Jun-ho>Teobalt · Cas>Ed · Gideon>Mikoto · Victoria>Eloise · Rafa>Marit ·
//     Ashton>Viktor · Rana>Tomi · Inya>Nathan (außer Rowan–Nathan) · Noor>Pippa (außer Rowan verlor gegen x=Noor: Jessica>Pippa, Fiona>Freddie).
//     Rowan 2–0 (y = Nathan/Baylee): y=Nathan: Inya>Freya (x=Freya: Inya>Fiona), Leona>Baylee; y=Baylee: Inya>Nathan, Leona>Freya (Fiona) ·
//       Magnus>Dmitri · Jessica>Freddie · Tobias>Livvie · Freya bzw. Fiona>Maisie · Anni>Hedda · Sammy>Trixie
//     Rowan 1–1 nach Niederlage gegen x (x 2–0; y = Leona/Dmitri/Maisie): Freya schlägt den anderen Zweisieger und geht 3–0; Leona>Baylee
//       (y=Leona: Freya>Baylee, Maisie schlägt den Zweisieger) · Magnus>Dmitri (y=Dmitri: Magnus>Maisie) · Jessica (sonst Fiona)>Freddie ·
//       Tobias (sonst Fiona)>Livvie · Anni>Hedda · Sammy>Trixie
//     Rowan 1–1 nach Sieg über x: Freya>Fiona und Leona>Baylee (y=Leona: Freya>Baylee, Maisie>Fiona) · Noor>Pippa · Tobias>Livvie ·
//       Jessica>Freddie · Magnus>Dmitri (y=Dmitri: Magnus>Maisie) · Anni>Hedda · Sammy>Trixie
//     Rowan 0–2 (y aus Hedda/Trixie/Sammy ohne x): Freya>Fiona · Leona>Baylee · Noor>Pippa · Tobias>Livvie · Jessica>Freddie ·
//       Magnus>Dmitri · Maisie>x · die zwei übrigen aus Hedda/Trixie/Sammy/Anni: Anni schlägt den anderen, sonst Sammy, sonst Trixie>Hedda
//   BILANZEN: 3–0 Eberhart, Georgie, Inya, dazu Freya oder Rowan/Nathan/Baylee (je Ast genau vier) · 2–1 Sunny, Teobalt, Jun-ho, Noor, Cas,
//     Branden, Gideon, Jessica, Magnus, Tobias, Fiona; Nathan/Baylee/Freya, wenn nicht 3–0; Rana, wenn sie Rowan schlug; Leona, Dmitri,
//     Maisie je nach Ast · 1–2 Eloise, Pippa, Mikoto, Victoria, Rafa, Anni, Ashton, Freddie, Ed, Livvie; Rana, wenn Rowan sie schlug ·
//     0–3 Marit (144), Tomi; Hedda, Sammy, Viktor, Trixie je nach Ast (einer bis zwei 1–2). Rowan: PL_RANK (108–143).
//   Abfragen in Texten: PL_GAME(s, id, r), PL_WINS(s, id, n) (05-helpers.js). Kreuzungen über die Wohnheime: in Runde 1 Branden–Maisie,
//     Gideon–Livvie, Inya–Anni, Freddie–Tomi; in Runde 2 Eberhart–Freddie, Sunny–Leona, Nathan–Pippa, Baylee–Eloise, Maisie–Anni, Rowan–Jessica/
//     Noor/Anni; in Runde 3 Cas–Ed, Gideon–Mikoto, Ashton–Viktor, Jessica–Freddie, Anni–Hedda u. a.
// Neue Flags: pl_w<r>_<key> / pl_a<r>_<key> (Zuschau- bzw. Danach-Szene gesehen), pl_enc_<id> (Begegnung gespielt), pl_has_locust /
//   pl_locust_back / pl_locust_zeynep, pl_rana_build, pl_rana_santangel, pl_rana_hands, pl_georgie_bench, pl_hana_brace, pl_hana_chairs,
//   pl_zeynep_q, pl_zeynep_deck, pl_zeynep_tin, pl_rox_asked, pl_branden_after, pl_ed_bird, pl_hedda_signed, pl_hedda_signed2, pl_saw_ledger,
//   pl_nathan_rana, pl_pippa_photo, pl1_tomi_seen, pl_r2_called/pl_r3_called, pl_r2_late/pl_r3_late, pl_tomi_put2/pl_zey_put2 (beim zweiten Aufruf Tomi bzw. Zeynep vertröstet; gelesen in pl_fetch2, pl_call3). Vars: pl_phase, pl_end1/2/3, pl_called2/3, pl_enc, pl_wt_<id> (Minute des letzten Zusehens).

// Ein Ort ohne Kartenplatz für „in Dome 2“ (PL_IN setzt ihn): so bleibt Rowan nach dem Gespräch im Dome stehen.
if (STORY.world && STORY.world.locations) {
  const L0 = STORY.world.locations;
  L0.trial_dome_2 = { name: "Trial Dome 2", background: "trial_dome", music: "duel", travel: 2, travelFrom: { trial_dome: 0 } };
  if (L0.trial_dome) L0.trial_dome.travelFrom = Object.assign({}, L0.trial_dome.travelFrom, { trial_dome_2: 0 });
}

(function(world,scene){
const W = STORY.world;
// Sprecher-Bezeichnung, solange Rowan den Namen nicht kennt (wie DATA.alias bzw. 90-people.js; Sunny und Marit hier mit Dome-Bezeichnung)
const AL = { nathan: "Spiky-haired boy", baylee: "Very tall boy in a straw hat", ed: "Boy in a battered hat", georgie: "Girl with a plush dragon",
  pippa: "Girl with a camera", mikoto: "Apologetic boy", gideon: "Boy in white gloves", inya: "Girl with the bunny clip", tomi: "Boy in a yellow bandana",
  magnus: "Boy with a tablet", noor: "Girl with a rulebook", livvie: "Girl with a clipboard", jessica: "Girl with the caskets", ashton: "Boy with a rose",
  victoria: "Girl with a parasol", sunny: "Sun-browned girl", marit: "Girl with orange bows", rana: "Scowling girl", teobalt: "Boy with a clipboard",
  branden: "Flame-haired kid", freddie: "Girl with goggles on her head", viktor: "Man with a compass", eberhart: "Boy with a scar",
  sammy: "Boy in a long black coat", tobias: "Boy with a broken nose", dmitri: "Boy under a blanket", anni: "Girl with a red pen",
  junho: "Boy with a stylus", eloise: "Girl in a red beret", leona: "Girl with a satchel", maisie: "Girl in welding goggles", fiona: "Girl in black lace",
  cas: "Boy with a microphone", rafa: "Boy in a chef's bandana", hedda: "Girl with a petition", freya: "Girl under a book", trixie: "Girl in a striped shirt",
  zeynep: "Girl with the stamp" };
// Erzählung: Name, sobald Rowan die Figur kennt (met_<id>), sonst eine Beschreibung. In Texten {id} bzw. {^id} (groß am Satzanfang).
const FN = { nathan: "Nathan", baylee: "Baylee", ed: "Ed", inya: "Inya", rana: "Rana", freya: "Freya", fiona: "Fiona", tobias: "Tobias", livvie: "Livvie",
  hedda: "Hedda", trixie: "Trixie", leona: "Leona", dmitri: "Dmitri", maisie: "Maisie", viktor: "Viktor", tomi: "Tomi", sammy: "Sammy", eberhart: "Eberhart",
  mikoto: "Mikoto", teobalt: "Teobalt", junho: "Jun-ho", cas: "Cas", rafa: "Rafa", marit: "Marit", eloise: "Eloise", noor: "Noor", sunny: "Sunny",
  pippa: "Pippa", victoria: "Victoria", georgie: "Georgie", jessica: "Jessica", anni: "Anni", ashton: "Ashton", gideon: "Gideon", magnus: "Magnus",
  freddie: "Freddie", branden: "Branden", zeynep: "Zeynep", hana: "Ms. Kirishima", rox: "Coach Delgado", santangel: "Prof. Santángel" };
const DS = { nathan: "the spiky-haired boy", baylee: "the very tall boy in the straw hat", ed: "the boy in the battered hat", inya: "the girl with the bunny clip",
  rana: "the scowling girl with the red bows", freya: "the tall girl with the pale braid", fiona: "the pale girl in black lace", tobias: "the black-haired boy with the broken nose",
  livvie: "the girl with the clipboard", hedda: "the tiny girl with green hair", trixie: "the girl in the striped shirt", leona: "the girl with the satchel",
  dmitri: "the boy under a blanket", maisie: "the freckled girl in overalls", viktor: "the man with a compass", tomi: "the boy in the yellow bandana",
  sammy: "the boy in the long black coat", eberhart: "the thickset boy with the scar", mikoto: "the thin boy in round glasses", teobalt: "the boy in the long red coat",
  junho: "the neat boy with a stylus behind his ear", cas: "the boy with the radio voice", rafa: "the boy in the chef's bandana", marit: "the girl with orange bows",
  eloise: "the girl in the red beret", noor: "the quiet girl in the blue hijab", sunny: "the tall, sun-browned girl", pippa: "the freckled girl in the yellow bow tie",
  victoria: "the very still girl from Rare Hall", georgie: "the small girl with a feather in her hair", jessica: "the girl with the golden curls", anni: "the girl with the red pen",
  ashton: "the boy with the rose", gideon: "the boy in white gloves", magnus: "the broad blond boy with the tablet", freddie: "the swimmer from the Tower",
  branden: "the flame-haired kid", zeynep: "the girl with the stamp", hana: "the judge", rox: "the woman with the stopwatch", santangel: "the man in the black turtleneck" };
const MT = (s, id) => !!(s.flags && s.flags["met_" + id]);
const NM = (s, id) => MT(s, id) ? (FN[id] || id) : (DS[id] || "somebody");
const CAP = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const TX = (str) => typeof str !== "string" || str.indexOf("{") < 0 ? str : (s) => str.replace(/\{(\^?)([a-z]+)\}/g, (m, c, id) => c ? CAP(NM(s, id)) : NM(s, id));
const T = (id, text, o) => Object.assign({ say: id, text: TX(text) }, AL[id] ? { alias: AL[id] } : {}, o || {});
const N = (text, o) => Object.assign({ text: TX(text) }, o || {});
const ME = (text) => ({ say: "rowan", text });
// Zeile aus Daten: "Erzählung" · ["id", "Rede"] · ["think", "Gedanke"] · fertiger Schritt (Objekt)
// Kurzfassung beim zweiten Besuch: eine einzelne Sprecherzeile ["id", "…"] ist EINE Zeile, nicht zwei Erzählzeilen
const SHORTL = (x) => (Array.isArray(x) && x.length === 2 && typeof x[0] === "string" && typeof x[1] === "string" && /^[a-z_]+$/.test(x[0])) ? [x] : [].concat(x);
const LN = (x) => Array.isArray(x) ? (x[0] === "think" ? { think: true, text: TX(x[1]) } : T(x[0], x[1])) : typeof x === "string" ? N(x) : x;
const UN = (id) => (s) => !s.flags["met_" + id];
const PH = (p) => (s) => PL_PH(s) === p;
const R1W = (s) => s.duels["placement_rana"] === "won";
const R2W = (s) => s.duels["placement_r2"] === "won";
const W2 = (s) => (R1W(s) ? 1 : 0) + (R2W(s) ? 1 : 0);
const X2 = (s) => s.vars["placement_r2"], Y3 = (s) => s.vars["placement_r3"];
// Rowans nächster Gegner, sobald Zeynep die Paarungen aushängt
const NEXT = (id) => (s) => (PH("p1")(s) && X2(s) === id && PL_POSTED(s, 2)) || (PH("p2")(s) && Y3(s) === id && PL_POSTED(s, 3));
const SUR = { rana: "Marika", nathan: "Whisper", baylee: "Halvorsen", freya: "Nordlicht", hedda: "Njord", trixie: "Hollis", inya: "Bell", livvie: "Thana",
  maisie: "Voltage", fiona: "Blackwood", leona: "Helical", viktor: "Hale", tomi: "Reyes", ed: "Venture", sammy: "Counts", tobias: "Crowe", dmitri: "Volkov",
  eberhart: "von Düsterwald", mikoto: "Yamaguchi", teobalt: "Fullington", junho: "Park", cas: "Abernathy", rafa: "Okonjo", marit: "Solberg", eloise: "Lafayette",
  noor: "Al-Sayed", sunny: "Aldane", pippa: "Lund", victoria: "Capulet", georgie: "Santa", jessica: "Montclair", anni: "Brandt", ashton: "Beaumont-Lyle",
  gideon: "Pryce", magnus: "Prospero", freddie: "Camara", branden: "Sunflower", rowan: "Vance" };
const UP = (id) => (SUR[id] || id).toUpperCase();
const ORD = ["", "ONE", "TWO", "THREE"];
// Ergebnisse einer Runde, so weit gestempelt, als Zeilen für die Tafel. PL_TABLE kennt die Sieger der nächsten Runde schon, sobald
// Rowans Gegner feststeht (placement_r2/_r3 am Ende seiner Runde); gezeigt wird nur, was zur Uhrzeit gespielt ist: frühere Runden ganz,
// die laufende Runde (Pause p<r>) nur die fertigen Tische, spätere Runden gar nicht.
const RN = (s) => ({ r1: 1, p1: 1, r2: 2, p2: 2, r3: 3, p3: 3, done: 4 })[PL_PH(s)] || 0;
const DONE_GAMES = (s, r) => { const R = PL_TAB(s)[r - 1] || [], n = RN(s);
  if (n < r || PL_PH(s) === "r" + r) return [];
  return R.filter(g => g[2] && (n > r || PL_OVER(s, g[0], r))); };
const RES = (g) => UP(g[2]) + " beat " + UP(g[2] === g[0] ? g[1] : g[0]);
const CHUNKS = (s, r) => { const out = [], list = DONE_GAMES(s, r).sort((a, b) => (a[0] === "rowan" || a[1] === "rowan") ? -1 : (b[0] === "rowan" || b[1] === "rowan") ? 1 : 0).map(RES);
  let cur = ""; for (const e of list) { if (cur && (cur + " · " + e).length > 230) { out.push(cur); cur = e; } else cur = cur ? cur + " · " + e : e; }
  if (cur) out.push(cur); return out; };
const OPEN = (s, r) => (PL_TAB(s)[r - 1] || []).filter(g => g[0] !== "rowan" && g[1] !== "rowan" && !PL_OVER(s, g[0], r)).length;
// Begegnung: Rowan bei den Domes, Abstand zur letzten Begegnung, frühestens ab „after“; die Figur id ist mit ihrem Spiel der Runde r
// wirklich fertig, und Rowan hat ihr nicht eben erst beim Spielen zugesehen (WATCH merkt sich die Minute in pl_wt_<id>)
const ENC_OK = (s, after, id, r) => PL_HERE(s) && s.minutes >= (s.vars["pl_enc"] || 0) + 8 && s.minutes >= after
  && (!id || (PL_OVER(s, id, r) && s.minutes >= (s.vars["pl_wt_" + id] || -99) + 10));
// Wo Rowan gerade steht (für Texte, die davon abhängen): "d1"/"d2" in Dome 1/2, sonst "out" (Vorplatz bzw. übrige Karte)
const AT = (s) => { try { if (typeof CMAP !== "undefined" && CMAP && CMAP.A && CMAP.A.id) { const id = CMAP.A.id; return id === "campus_west__1" ? "d1" : id === "campus_west__2" ? "d2" : "out"; } } catch (e) {}
  return s.location === "trial_dome_2" ? "d2" : "out"; };
// Hintergrund draußen bei den Domes (Vorplatz, Bänke, Tür): das gemalte Bild des Vorplatzes. Der Ort der Geschichte ist dort
// „trial_dome“, dessen Bild das Dome-Innere zeigt; in den Domes bleibt es beim Innenbild (roomBg). Erster Schritt der Pausen-Szenen.
const PL_OUT = { when: (s) => AT(s) === "out", bg: "trial_domes_plaza" };
// Tische: Dome und Platz JEDER Paarung einer Runde. Rowan am Feature-Tisch (Dome 2, 15/7), Georgie vorn in der Mitte von Dome 1, die
// Paare aus R1T/R2T/R3T an ihren Tischen (dort sitzen sie auch auf der Karte), alle übrigen der Reihe nach an den freien Tischen
// (Dome 1 zuerst). Nummern je Dome: vordere Reihe (y 7) Tisch 1–5 von links, hintere (y 13) Tisch 6–10 (wie DOME_TABLES in island.js).
const DT = [7, 13].flatMap(y => [3, 9, 15, 21, 27].map(x => [x, y]));
const TNUM = (t) => DT.findIndex(q => q[0] === t[1] && q[1] === t[2]) + 1;
const SEATS = (s, r) => { const R = PL_TAB(s)[r - 1] || [], T = [null, R1T, R2T, R3T][r] || [], out = {}, used = {}, K = (g) => g[0] + "-" + g[1];
  const take = (key, t) => { out[key] = t; used[t.join(",")] = true; };
  for (const g of R) { const key = K(g);
    if (g[0] === "rowan" || g[1] === "rowan") take(key, [2, 15, 7]);
    else if (g[0] === "georgie" || g[1] === "georgie") take(key, [1, 15, 7]);
    else { const t = T.find(e => e[0] === key); if (t) take(key, [t[1], t[2], t[3]]); else if (FIX[r] && FIX[r][key]) take(key, FIX[r][key]); } }
  const free = [1, 2].flatMap(d => DT.map(([x, y]) => [d, x, y])).filter(t => !used[t.join(",")]);
  for (const g of R) if (!out[K(g)]) out[K(g)] = free.shift() || [1, 0, 0];
  return out; };
// Laufende Spiele der Runde r in Dome d (ohne Rowans), nach Tischnummer
const LIVE_IN = (s, r, d) => { const st = SEATS(s, r);
  return (PL_TAB(s)[r - 1] || []).filter(g => g[0] !== "rowan" && g[1] !== "rowan" && !PL_OVER(s, g[0], r)).map(g => ({ g, t: st[g[0] + "-" + g[1]] }))
    .filter(e => e.t[0] === d).sort((a, b) => TNUM(a.t) - TNUM(b.t)); };
// „n games still going“ für Texte (Zahl als Wort)
const GAMES = (n) => WORDS(n) + (n === 1 ? " game" : " games");
const ENC_END = { run: (s) => { s.vars["pl_enc"] = s.minutes; } };

// ── Aufrufe, Begegnungen und Rangkarten (Ereignisse) ──
W.events.push(
  { id: "pl_call2", scene: "pl_call2", day: 1, when: (s)=>PL_PH(s) === "p1" && s.minutes >= PL_CALL(s, 2) && !s.flags["pl_r2_called"] },
  { id: "pl_fetch2", scene: "pl_fetch2", day: 1, when: (s)=>PL_PH(s) === "p1" && !!s.flags["pl_r2_called"] && s.minutes >= (s.vars["pl_called2"] || 0) + 12 },
  { id: "pl_call3", scene: "pl_call3", day: 1, when: (s)=>PL_PH(s) === "p2" && s.minutes >= PL_CALL(s, 3) && !s.flags["pl_r3_called"] },
  { id: "pl_fetch3", scene: "pl_fetch3", day: 1, when: (s)=>PL_PH(s) === "p2" && !!s.flags["pl_r3_called"] && s.minutes >= (s.vars["pl_called3"] || 0) + 12 },
  { id: "pl_final", scene: "pl_final", day: 1, when: (s)=>PL_PH(s) === "p3" && s.minutes >= PL_E(s, 3) + PL_LAST },
  // Wer von sich aus kommt (nur bei den Domes, eine Begegnung zur Zeit, mit Abstand)
  { id: "pl_enc_nathan", scene: "pl1_nathan", day: 1, when: (s)=>PH("p1")(s) && !s.flags["pl_enc_nathan"] && ENC_OK(s, PL_E(s, 1) + 4, "nathan", 1) && s.minutes < PL_READY(s, 2) },
  { id: "pl_enc_branden", scene: "pl1_branden", day: 1, when: (s)=>PH("p1")(s) && !s.flags["pl_enc_branden"] && ENC_OK(s, PL_E(s, 1) + 14, "branden", 1) && s.minutes < PL_CALL(s, 2) },
  { id: "pl_enc_pippa", scene: "pl2_pippa", day: 1, when: (s)=>PH("p2")(s) && !s.flags["pl_enc_pippa"] && ENC_OK(s, PL_E(s, 2) + 8, "pippa", 2) && s.minutes < PL_CALL(s, 3) },
  { id: "pl_enc_freddie", scene: "pl2_freddie", day: 1, when: (s)=>PH("p2")(s) && !s.flags["pl_enc_freddie"] && ENC_OK(s, PL_E(s, 2) + 19, "freddie", 2) && s.minutes < PL_CALL(s, 3) },
  { id: "pl_enc_inya", scene: "pl3_inya", day: 1, when: (s)=>PH("p3")(s) && !s.flags["pl_enc_inya"] && ENC_OK(s, PL_E(s, 3) + 7, "inya", 3) && s.minutes < PL_E(s, 3) + PL_LAST - 4 }
);

// Stellen auf der Karte: Ergebnistafel (draußen), Zeyneps Ledger und Ranas verlorene Karte (Dome 2), der eigene Platz am Feature-Tisch
if (typeof window !== "undefined") {
  window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => {
    const st = (typeof S !== "undefined") ? S : null;
    if (!st || st.day !== 1) return [];
    const ph = PL_PH(st), out = [], pause = ph === "p1" || ph === "p2" || ph === "p3", r = ph === "p1" ? 2 : 3;
    if (pause || (ph === "done" && st.minutes < 1080)) out.push({ id: "trial_dome:pl_board", label: "Results board", map: "campus_west", tx: 12, ty: 48, lid: "trial_dome", action: { id: "pl_board", scene: "pl_board" } });
    if (pause || (ph === "done" && st.minutes < 1065)) out.push({ id: "trial_dome:pl_ledger", label: "Zeynep's ledger", map: "campus_west__2", tx: 22, ty: 4, lid: "trial_dome", action: { id: "pl_ledger", scene: "pl_ledger" } });
    if (ph === "p1" && !st.flags["pl_has_locust"]) out.push({ id: "trial_dome:pl_locust", label: "Something on the carpet", map: "campus_west__2", tx: 14, ty: 8, lid: "trial_dome", action: { id: "pl_locust", scene: "pl_find_locust" } });
    if ((ph === "p1" || ph === "p2") && (st.flags["pl_r" + r + "_called"] || st.minutes >= PL_READY(st, r))) out.push({ id: "trial_dome:pl_seat", label: "Your seat", map: "campus_west__2", tx: 14, ty: 7, lid: "trial_dome", action: { id: "pl_seat", scene: "pl_sit" } });
    return out;
  });
  // Der Bildschirm an der Rückwand jedes Domes (Sprite i_pairscreen, island.js): immer ansehbar, Szene pl_screen1/2 (unten)
  window.ppSpotProviders.push(() => [1, 2].map(d => ({ id: "dome" + d + ":pl_screen", label: "The screen", map: "campus_west__" + d, tx: 15, ty: 4, action: { id: "pl_screen" + d, scene: "pl_screen" + d } })));
}

// ── Aufrufe und Abholen ──
scene("pl_call2", {
  steps: [
    { run: (s) => { s.vars["pl_called2"] = s.minutes; } },
    { when: (s)=>PL_HERE(s), jump: "here" },
    { show: "tomi" },
    { text: "Running feet on the path behind you, and a yellow bandana." },
    T("tomi", "\"WILDCARD! Round two! Last table's done, the pairings are up, and Zeynep's rung the bell with the face on!\""),
    { choice: [
      { text: "Run.", steps: [
        { text: "You run. Tomi runs beside you, binder thumping against his hip, quoting you the odds on arriving in time." },
        LEARN("tomi_2"),
        { goto: "trial_dome", travel: 10 },
        { scene: "placement_r2" } ] },
      { text: "\"Tell them I'm on my way.\"", steps: [
        ME("\"Tell them I'm on my way.\""),
        T("tomi", "\"On your way is a direction, not a speed!\""),
        { text: "And he is gone again, the way he came." },
        { flag: "pl_tomi_put2" },
        { flag: "pl_r2_called" } ] }
    ] },
    { end: true },
    { label: "here" },
    PL_OUT,
    { show: "zeynep" },
    { text: "A handbell rings at the door of Dome 2: three brisk strokes, and the whole lawn goes quiet to listen." },
    { say: "zeynep", text: "\"First years, please! All thirty-eight! Round two. Pairings as posted, both doors.\"" },
    { text: "From benches and steps and patches of shade, thirty-seven people stand up at once and go in." },
    { choice: [
      { text: "Go in.", steps: [ { scene: "placement_r2" } ] },
      { text: "\"One more minute.\"", steps: [
        ME("\"One more minute.\""),
        { say: "zeynep", text: "\"A minute is sixty seconds, Mr. Vance. Thirty-seven people are sitting down. I am counting them.\"" },
        { flag: "pl_zey_put2" },
        { flag: "pl_r2_called" } ] }
    ] }
  ]
});

scene("pl_fetch2", {
  steps: [
    { flag: "pl_r2_late" },
    { when: (s)=>PL_HERE(s), jump: "here" },
    { show: "zeynep" },
    { text: "Somebody clears her throat at your elbow. Zeynep is standing there with the ledger strapped shut under her arm. She is not out of breath, which is somehow worse." },
    { say: "zeynep", text: "\"Mr. Vance. Nineteen tables, and one of them has been waiting twelve minutes. Ms. Kirishima has written down twelve. I would prefer it not to become thirteen.\"" },
    LEARN("hana_dislike_7"),
    WITNESS(["zeynep", "hana"], "rowan_x_late_placement"),
    { text: "She walks you back to the domes at a pace that is not quite a march." },
    { goto: "trial_dome", travel: 10 },
    { scene: "placement_r2" },
    { end: true },
    { label: "here" },
    PL_OUT,
    { show: "zeynep" },
    { text: "Zeynep appears at your elbow, the ledger strapped shut under her arm." },
    { when: (s)=>!s.flags["pl_zey_put2"], say: "zeynep", text: "\"The right building, Mr. Vance, and the wrong side of the door. Eighteen tables are playing. Yours is waiting. So is Ms. Kirishima, and she is writing it down.\"" },
    { when: (s)=>!!s.flags["pl_zey_put2"], say: "zeynep", text: "\"Sixty seconds was some time ago, Mr. Vance. Eighteen tables are playing. Yours is waiting. So is Ms. Kirishima, and she is writing it down.\"" },
    LEARN("hana_dislike_7"),
    WITNESS(["zeynep", "hana"], "rowan_x_late_placement"),
    { scene: "placement_r2" }
  ]
});

scene("pl_call3", {
  steps: [
    { run: (s) => { s.vars["pl_called3"] = s.minutes; } },
    { when: (s)=>PL_HERE(s), jump: "here" },
    { show: "tomi" },
    { text: "Running feet again. The yellow bandana has gone slightly limp." },
    T("tomi", "\"Wildcard! Last round! Everybody's done and they've posted it! I'm not running back a third time, I'm management!\""),
    { choice: [
      { text: "Run.", steps: [
        { text: "You run. Tomi does not, as promised; he walks very fast beside you instead and calls it supervision." },
        { goto: "trial_dome", travel: 10 },
        { scene: "placement_r3" } ] },
      { text: "\"Tell them I'm on my way.\"", steps: [
        ME("\"Tell them I'm on my way.\""),
        T("tomi", "\"I told them that last time! They wrote it down!\"", { when: (s)=>!!s.flags["pl_tomi_put2"] }),
        T("tomi", "\"That's what people say who AREN'T! I've got money on you, Wildcard!\"", { when: (s)=>!s.flags["pl_tomi_put2"] }),
        { flag: "pl_r3_called" } ] }
    ] },
    { end: true },
    { label: "here" },
    PL_OUT,
    { show: "zeynep" },
    { text: "The handbell, three strokes, from the door of Dome 2. Fewer people look up this time. The ones who do look at you." },
    { say: "zeynep", text: "\"First years, please! Round three, the last. Pairings as posted.\"" },
    { choice: [
      { text: "Go in.", steps: [ { scene: "placement_r3" } ] },
      { text: "\"One more minute.\"", steps: [
        ME("\"One more minute.\""),
        { when: (s)=>!!s.flags["pl_zey_put2"], say: "zeynep", text: "\"You said that last time, Mr. Vance. I have the time written down.\"" },
        { when: (s)=>!s.flags["pl_zey_put2"], say: "zeynep", text: "\"The last round has exactly as many minutes in it as the others, Mr. Vance. None of them are spare.\"" },
        { flag: "pl_r3_called" } ] }
    ] }
  ]
});

scene("pl_fetch3", {
  steps: [
    { flag: "pl_r3_late" },
    { when: (s)=>PL_HERE(s), jump: "here" },
    { show: "zeynep" },
    { text: "Zeynep has come to find you, the ledger strapped under her arm and a small, exact frown between her eyebrows." },
    { say: "zeynep", text: "\"The last round, Mr. Vance. It is the only one left, which makes it the most important one by default. Come.\"" },
    WITNESS(["zeynep", "hana"], "rowan_x_late_placement"),
    { goto: "trial_dome", travel: 10 },
    { scene: "placement_r3" },
    { end: true },
    { label: "here" },
    PL_OUT,
    { show: "zeynep" },
    { text: "Zeynep is at your elbow, the ledger strapped shut under her arm. She does not say anything at all. She simply waits, and it works." },
    WITNESS(["zeynep", "hana"], "rowan_x_late_placement"),
    { scene: "placement_r3" }
  ]
});

// Platz am Feature-Tisch (sichtbar, sobald die Paarungen hängen, oder nach dem Aufruf)
scene("pl_sit", {
  steps: [
    { when: PH("p2"), jump: "p2" },
    { when: (s)=>!PH("p1")(s), end: true },
    { show: "zeynep" },
    { text: "You sit down at the feature table before anybody calls you. Zeynep looks up, looks at the score clock, and rings the bell for everybody else anyway." },
    { scene: "placement_r2" },
    { end: true },
    { label: "p2" },
    { show: "zeynep" },
    { text: "You sit down in the same chair for the third time. Zeynep looks at you over the top of her ledger, and rings." },
    { scene: "placement_r3" }
  ]
});

// ── Fundstücke ──
const BOARD_ROUND = (r) => [0, 1, 2, 3].map(i => ({ when: (s) => !!CHUNKS(s, r)[i], text: (s) => (i ? "" : "ROUND " + ORD[r] + ": ") + CHUNKS(s, r)[i] + " ·" }));
scene("pl_board", {
  background: "trial_domes_plaza",   // Ergebnistafel am Weg vor den Domes
  steps: [
    { text: "A blackboard on an easel beside the path, under a little tin roof. Somebody with beautiful handwriting keeps it in chalk: every result in the year, from both domes, as soon as Zeynep has stamped it." },
    ...BOARD_ROUND(1),
    { when: PH("p1"), text: (s) => { const n = OPEN(s, 1); return n ? "Underneath, smaller: " + WORDS(n).toUpperCase() + (n === 1 ? " TABLE" : " TABLES") + " STILL PLAYING. ROUND TWO IS PAIRED WHEN THE LAST ONE IS DONE." : "Underneath, smaller: ALL TABLES DONE."; } },
    { when: (s)=>PH("p1")(s) && PL_POSTED(s, 2), text: (s) => "ROUND TWO, DOME 2, FEATURE TABLE: VANCE v. " + UP(X2(s)) + "." },
    { when: (s)=>PH("p1")(s) && PL_POSTED(s, 2) && !s.flags["met_" + X2(s)], think: "A name I don't know yet. Somebody out here does." },
    { when: (s)=>PH("p1")(s) && !PL_POSTED(s, 2), think: "Nobody knows who plays whom until the slowest table on the island has finished. Including the slowest table." },
    ...BOARD_ROUND(2),
    { when: PH("p2"), text: (s) => { const n = OPEN(s, 2); return n ? "Underneath: " + WORDS(n).toUpperCase() + (n === 1 ? " TABLE" : " TABLES") + " STILL PLAYING." : "Underneath: ALL TABLES DONE."; } },
    { when: (s)=>PL_PH(s) !== "p1" && !!PL_GAME(s, "rana", 2) && PL_GAME(s, "rana", 2).won === false, think: "Bell beat Marika. Rana's line has a little chalk mark next to it, where somebody started to write something and rubbed it out." },
    Object.assign(LEARN("rana_x_placement_r2", "inya_x_placement_r2"), { when: (s)=>PL_PH(s) !== "p1" && !!PL_GAME(s, "rana", 2) && PL_GAME(s, "rana", 2).won === false }),
    { when: (s)=>PH("p2")(s) && PL_POSTED(s, 3), text: (s) => "ROUND THREE, DOME 2, FEATURE TABLE: VANCE v. " + UP(Y3(s)) + "." },
    ...BOARD_ROUND(3),
    Object.assign(LEARN("nathan_x_placement", "baylee_x_placement", "ed_x_placement", "inya_x_placement", "rana_x_placement", "freya_x_placement", "fiona_x_placement", "tobias_x_placement", "livvie_x_placement", "hedda_x_placement", "trixie_x_placement", "leona_x_placement", "dmitri_x_placement", "maisie_x_placement", "viktor_x_placement", "tomi_x_placement", "sammy_x_placement", "eberhart_x_placement", "mikoto_x_placement", "teobalt_x_placement", "junho_x_placement", "cas_x_placement", "rafa_x_placement", "marit_x_placement", "eloise_x_placement", "noor_x_placement", "sunny_x_placement", "pippa_x_placement", "victoria_x_placement", "georgie_x_placement", "jessica_x_placement", "anni_x_placement", "ashton_x_placement", "gideon_x_placement", "magnus_x_placement", "freddie_x_placement", "branden_x_placement"), { when: PH("done") }),
    { when: PH("p3"), text: (s) => { const n = OPEN(s, 3); return n ? "Underneath: " + WORDS(n).toUpperCase() + (n === 1 ? " TABLE" : " TABLES") + " STILL PLAYING. CARDS WHEN THE LAST IS IN." : "Underneath: ALL TABLES DONE. CARDS AT THE CONSOLE."; } },
    { when: (s)=>PH("p3")(s) || PH("done")(s), think: true, text: (s) => "And there I am, " + PLACEMENT(s).rec + ". In chalk it looks almost permanent." },
    { time: 2 }
  ]
});

// Der Bildschirm in Dome d: in den Pausen die Paarungen dieses Domes, die gerade noch spielen (aus PL_TABLE, SEATS und der Uhrzeit;
// immer mit vollem Namen wie im Register, auch für Figuren, die Rowan noch nicht kennt: die Anzeige kennt sie), sobald alles fertig
// ist die ausgehängten Paarungen der nächsten Runde, sonst passende Standzeilen (vor dem Aufruf, nach den Placements, an anderen Tagen).
const REG = { anni: "Anneliese Brandt", rowan: "Rowan Vance" };
const BOARD_NM = (id) => REG[id] || ((FN[id] || id) + (SUR[id] ? " " + SUR[id] : ""));
const SCR_LINE = (s, e) => "Table " + WORDS(TNUM(e.t)) + ": " + BOARD_NM(e.g[0]) + " v. " + BOARD_NM(e.g[1]);
const SCR_LIST = (s, d) => { const ph = PL_PH(s), r = RN(s);
  if (s.day !== 1 || !/^p[123]$/.test(ph)) return [];
  const live = LIVE_IN(s, r, d); if (live.length) return live.map(e => SCR_LINE(s, e));
  if (r < 3 && PL_POSTED(s, r + 1)) { const st = SEATS(s, r + 1);
    return (PL_TAB(s)[r] || []).map(g => ({ g, t: st[g[0] + "-" + g[1]] })).filter(e => e.t[0] === d).sort((a, b) => TNUM(a.t) - TNUM(b.t)).map(e => SCR_LINE(s, e)); }
  return []; };
const SCR_CHUNKS = (s, d) => { const out = []; let cur = "";
  for (const e of SCR_LIST(s, d)) { if (cur && (cur + " · " + e).length > 220) { out.push(cur); cur = e; } else cur = cur ? cur + " · " + e : e; }
  if (cur) out.push(cur); return out; };
const SCREEN = (d) => scene("pl_screen" + d, { steps: [
  { text: "Up close, the blurred rows on the screen at the back wall turn out to be letters after all: big square ones, a little too bright, crawling slowly upward." },
  { when: (s)=>s.day !== 1, text: "TRIAL DOME " + ["", "ONE", "TWO"][d] + " · RANKED MATCHES BY BOOKING · Then a booking list: names you don't know yet, times, table numbers. Every table is somebody's at some point today." },
  { when: (s)=>s.day === 1 && !(s.eventsDone || {})["placement_call"], text: "PLACEMENTS · ALL FIRST YEARS · HALF PAST ONE · BOTH DOMES. The line goes round and round, as if somebody might otherwise forget." },
  { when: (s)=>s.day === 1 && !!(s.eventsDone || {})["placement_call"] && /^r[123]$/.test(PL_PH(s)), text: (s) => "ROUND " + ORD[RN(s)] + " · IN PROGRESS · ALL TABLES. Nothing else; the names come up when the first table is done." },
  { when: (s)=>s.day === 1 && PL_PH(s) === "done", text: "PLACEMENTS COMPLETE · THIRTY-EIGHT OF THIRTY-EIGHT · RANKED PLAY FROM TOMORROW, 07:45. Under it the tables of this dome, all ten of them, marked FREE." },
  { when: (s)=>/^p[123]$/.test(PL_PH(s)) && LIVE_IN(s, RN(s), d).length > 0, text: (s) => "ROUND " + ORD[RN(s)] + " · DOME " + ["", "ONE", "TWO"][d] + " · STILL PLAYING. Underneath, the tables of this dome that have not finished, one line each. Every now and then a line blinks out, and the rest close up." },
  { when: (s)=>/^p[12]$/.test(PL_PH(s)) && !LIVE_IN(s, RN(s), d).length && PL_POSTED(s, RN(s) + 1), text: (s) => "ROUND " + ORD[RN(s) + 1] + " · DOME " + ["", "ONE", "TWO"][d] + " · PAIRINGS AS POSTED. Underneath, who sits where in this dome next." },
  { when: (s)=>/^p[123]$/.test(PL_PH(s)) && !LIVE_IN(s, RN(s), d).length && !(RN(s) < 3 && PL_POSTED(s, RN(s) + 1)),
    text: (s) => { const n = OPEN(s, RN(s)); return "ROUND " + ORD[RN(s)] + " · DOME " + ["", "ONE", "TWO"][d] + " · ALL TABLES DONE. " + (n ? "And smaller: " + WORDS(n).toUpperCase() + (n === 1 ? " TABLE" : " TABLES") + " STILL PLAYING IN DOME " + ["", "TWO", "ONE"][d] + "." : RN(s) === 3 ? "And smaller: CARDS AT THE CONSOLE." : ""); } },
  ...[0, 1, 2, 3].map(i => ({ when: (s) => !!SCR_CHUNKS(s, d)[i], text: (s) => SCR_CHUNKS(s, d)[i] + "." })),
  { when: (s)=>d === 2 && /^p[123]$/.test(PL_PH(s)) && LIVE_IN(s, RN(s), d).length > 0, think: "The feature table isn't on it. Mine finished first. It's starting to feel like a habit." },
  { time: 1 } ] });
SCREEN(1); SCREEN(2);

scene("pl_ledger", {
  steps: [
    { show: "zeynep" },
    { text: "Zeynep's ledger lies open on the console beside her: tall, narrow, bound in black, brass at the corners. Nobody else touches it. You can, however, read upside down." },
    { text: "Every result of the afternoon is entered in the same small, upright hand, line after line, both domes, as even as a fence." },
    { when: (s)=>!s.flags["pl_saw_ledger"], text: "Except one. Your line is written larger and slower, every letter finished, as if somebody had changed pens for it." },
    { when: (s)=>!s.flags["pl_saw_ledger"], think: "Or I'm imagining it. It's a ledger. Nobody does calligraphy in a ledger." },
    Object.assign(LEARN("zeynep_10"), { when: (s)=>!s.flags["pl_saw_ledger"] }),
    { when: (s)=>!s.flags["pl_saw_ledger"] && PL_PH(s) !== "done", say: "zeynep", text: "\"Reading upside down is still reading, Mr. Vance.\" She turns the page. Then, after a moment, turns it back." },
    { when: (s)=>!!s.flags["pl_saw_ledger"], think: "Still larger. Still slower. Still probably my imagination." },
    { flag: "pl_saw_ledger" },
    { time: 1 }
  ]
});

scene("pl_find_locust", {
  steps: [
    { text: "On the blue carpet beside the feature table, half under the edge of it, a single sleeved card lies face down." },
    { text: "You turn it over. Cybug LOCUST. The sleeve is matte black, scuffed white at one corner where a thumb has worried at it for a long time." },
    { think: "Rana's. It must have gone when she swept her deck off the table. She would never have left it on purpose. It's the card she built the whole thing around." },
    LEARN("rana_x_locust", "rana_4"),
    { flag: "pl_has_locust" },
    NOTE("rana", "Dropped a sleeved Cybug LOCUST by the feature table in Dome 2 after your placement game."),
    { time: 1 }
  ]
});

// ── Staff ──
scene("pl_zeynep", {
  steps: [
    { when: PH("done"), jump: "after" },
    { text: "Zeynep has set up at the console by the back wall: the black ledger open, the brass stamp on its reel at her hip, a tin of slips beside her, each one held down by a pebble." },
    { say: "zeynep", text: "\"Mr. Vance.\" She does not look up. \"Result, question, or loitering?\"" },
    { choice: [
      { text: "\"Is my table ready?\"", when: (s)=>!PH("p3")(s), steps: [
        ME("\"Is my table ready?\""),
        { when: (s)=>PH("p1")(s) && s.minutes >= PL_READY(s, 2), jump: "go2" },
        { when: (s)=>PH("p2")(s) && s.minutes >= PL_READY(s, 3), jump: "go3" },
        { say: "zeynep", text: (s) => { const n = OPEN(s, PH("p1")(s) ? 1 : 2); return "\"Your table is. The round is not. " + CAP(WORDS(n || 1)) + (n === 1 ? " table is" : " tables are") + " still playing, and Swiss pairs on all of them or on none.\""; } },
        { say: "zeynep", text: "\"Your deck is fast, Mr. Vance. It is not my fault, and it is not theirs. I will ring. You will hear. Everybody hears.\"" },
        LEARN("zeynep_x_measures_fast"),
        TELL("zeynep", "rowan_x_fast_deck"),
        { time: 1 },
        { end: true },
        { label: "go2" },
        { say: "zeynep", text: "\"It is. The last slip is in and the pairings are up.\" She turns a fresh slip to face you. \"Sit. I will ring for everybody else.\"" },
        { scene: "placement_r2" },
        { end: true },
        { label: "go3" },
        { say: "zeynep", text: "\"It is.\" A fresh slip, the last. \"Sit. I will ring for everybody else.\"" },
        { scene: "placement_r3" },
        { end: true } ] },
      { text: "\"When do we get our cards?\"", when: PH("p3"), steps: [
        ME("\"When do we get our cards?\""),
        { say: "zeynep", text: (s) => { const n = OPEN(s, 3); return n ? "\"When the last result is in. " + CAP(WORDS(n)) + (n === 1 ? " table is" : " tables are") + " still playing. A rank is a comparison; I do not compare half a year.\"" : "\"Now, nearly. I am adding up the tiebreaks. Do not stand on my light.\""; } },
        { time: 1 } ] },
      { text: "\"Can I ask a rules question?\"", when: (s)=>!s.flags["pl_zeynep_q"], steps: [
        ME("\"Can I ask a rules question?\""),
        { text: "Something happens to her face that, on anybody else, would be a smile." },
        { say: "zeynep", text: "\"Ask it precisely.\"" },
        { choice: [
          { text: "\"Why does the winner sign first?\"", steps: [
            ME("\"Why does the winner sign first?\""),
            { say: "zeynep", text: "\"Because a loser who signs first sometimes signs a different result. Not on purpose.\" She taps the ledger. \"People's hands write what they hoped.\"" },
            { say: "zeynep", text: "\"The winner's hand writes what happened, and the loser has to read it before he signs. It is the only kind thing in the whole procedure. Nobody notices it.\"" }, LEARN("zeynep_x_winner_signs") ] },
          { text: "\"Why can't the next round start while people are still playing?\"", steps: [
            ME("\"Why can't the next round start while people are still playing?\""),
            { say: "zeynep", text: "\"Because Swiss pairs by record, and a record that is still being played is not a record. It is a hope.\"" },
            { say: "zeynep", text: "\"The fast wait for the slow. It is the only time in the whole procedure that the slow are in charge. Some of them enjoy it very much.\"" } ] }
        ] },
        { say: "zeynep", text: "\"That was a proper question.\" She writes something in the margin of a slip that is not a result. \"Ask me another one some time. When there is time.\"" },
        AFF("zeynep", 2, "Asked a real rules question"),
        { flag: "pl_zeynep_q" },
        NOTE("zeynep", "Likes a rules question asked precisely. Told you to ask her another one, \"when there is time\"."), LEARN("zeynep_like_1") ] },
      { text: "\"What do you play, yourself?\"", when: (s)=>(PH("p2")(s) || PH("p3")(s)) && !s.flags["pl_zeynep_deck"], steps: [
        ME("\"What do you play, yourself?\""),
        { say: "zeynep", text: "\"Three lords. A hundred health each, and nothing touches them.\" A pause. \"Until something does.\"" },
        { say: "zeynep", text: "\"A thing should be either correct or dead. My deck agrees with me. That is rarer than you would think.\"" },
        LEARN("zeynep_deck", "zeynep_6"),
        { flag: "pl_zeynep_deck" } ] },
      { text: "\"Loitering.\"", steps: [
        ME("\"Loitering.\""),
        { say: "zeynep", text: "\"Then loiter there. Not on the ledger side.\"" } ] }
    ] },
    { time: 2 },
    { end: true },
    { label: "after" },
    { text: "Zeynep is packing up: slips squared into the tin, pebbles into a cloth bag, the ledger closed and strapped. She does it in an exact order, and you suspect it is the same order every day." },
    { say: "zeynep", text: "\"Results go to the board. The board goes to the council. The council goes to supper.\" She buckles the strap. \"I go running.\"" },
    LEARN("zeynep_like_4"),
    { choice: [
      { text: "Carry the slip tin for her.", when: (s)=>!s.flags["pl_zeynep_tin"], steps: [
        { text: "She looks at the tin, then at you, then at the tin." },
        { say: "zeynep", text: "\"It goes to the council room. In that order: the tin, then you, then me. Nobody opens it.\"" },
        { text: "You carry it as far as the door. There she takes it back, as if the agreement had always been the door." },
        { say: "zeynep", text: "\"Thank you, Mr. Vance.\" A pause. \"Correct line.\"" },
        AFF("zeynep", 1, "Carried the slip tin"),
        { flag: "pl_zeynep_tin" } ] },
      { text: "\"Thanks for the card.\"", steps: [
        ME("\"Thanks for the card.\""),
        { say: "zeynep", text: "\"Do not thank me. Thank the arithmetic. I only wrote it down.\"" } ] },
      { text: "Leave her to it." }
    ] },
    { time: 3 }
  ]
});

// Ms. Kirishima steht in den Pausen in Dome 1 an Georgies Tisch (in jeder Runde die Mitte der vorderen Reihe), danach in Dome 2
const GEO_OPP = (s) => { const r = PH("p1")(s) ? 1 : PH("p2")(s) ? 2 : 3, g = PL_GAME(s, "georgie", r); return g ? g.opp : "magnus"; };
const GEO_LIVE = (s) => { const r = PH("p1")(s) ? 1 : PH("p2")(s) ? 2 : PH("p3")(s) ? 3 : 0; return r && !PL_OVER(s, "georgie", r); };
scene("pl_hana", {
  steps: [
    { when: PH("done"), jump: "after" },
    { when: (s)=>GEO_LIVE(s) && PH("p1")(s), show: ["georgie", "magnus"] },
    { when: (s)=>GEO_LIVE(s) && PH("p2")(s), show: ["georgie", "gideon"] },
    { when: (s)=>GEO_LIVE(s) && PH("p3")(s), show: ["georgie", "branden"] },
    { when: GEO_LIVE, text: (s) => "Ms. Kirishima stands by the center table of Dome 1, clipboard against her chest, watching " + NM(s, "georgie") + " take apart " + NM(s, GEO_OPP(s)) + ". Her eyes do not leave the table." },
    { when: (s)=>!GEO_LIVE(s), text: "Ms. Kirishima stands at the end of the rows in Dome 1, clipboard against her chest, watching the tables that are still playing. Her eyes go from one to the next and back, like a lighthouse." },
    { say: "hana", text: "\"Mr. Vance.\" Very low; the dome carries everything. \"I am judging. If you wish to watch, sit at the side. If you wish to speak, wait.\"" },
    { choice: [
      { text: "Sit at the side and watch.", when: GEO_LIVE, steps: [ { scene: "pl_watch_georgie" } ] },
      { text: "Wait for a gap between turns.", when: (s)=>!s.flags["pl_hana_brace"], steps: [
        { text: "You wait. On a table a turn ends; she marks something. In the gap before the next one, without looking down, she turns the black brace on her right wrist a quarter-turn, and her face does nothing at all." },
        LEARN("hana_3"),
        ME("\"Is it always like this? The first time?\""),
        TELL("hana", "rowan_x_first_table"),
        { say: "hana", text: "\"The first time is always like this.\" Still watching the tables. \"The tenth time is also like this. One stops mentioning it.\"" },
        LEARN("hana_x_nerves_never_stop"),
        { say: "hana", text: "\"Your hands shake, Mr. Vance. It is not a rule violation. It is only information.\"" },
        TELL("hana", "rowan_x_hands_shake"),
        { when: (s)=>GEO_LIVE(s) && !PH("p3")(s), say: "hana", text: "\"She is fourteen.\" The smallest movement of her chin toward the girl at the table. \"When she wins, she apologizes. Do not laugh at that, ever, and we shall get on.\"" },
        Object.assign(LEARN("hana_5"), { when: (s)=>GEO_LIVE(s) && !PH("p3")(s) }),
        AFF("hana", 1, "Waited for the gap"),
        { flag: "pl_hana_brace" },
        NOTE("hana", "Wears a black brace on her right wrist and adjusts it when she thinks nobody is looking.") ] },
      { text: "\"Why does everybody wait for the slowest table?\"", when: (s)=>!!s.flags["pl_hana_brace"] && !s.flags["pl_hana_slow"], steps: [
        ME("\"Why does everybody wait for the slowest table?\""),
        { say: "hana", text: "\"Because the slowest table is still a table. A fast deck does not buy a faster tournament, Mr. Vance. It buys a longer pause.\"" },
        TELL("hana", "rowan_x_fast_deck"),
        { say: "hana", text: "\"Use it. Most people use it to worry. The better ones use it to watch.\"" },
        LEARN("hana_x_use_the_pause"),
        { flag: "pl_hana_slow" } ] },
      { text: "\"Is my table ready?\"", when: (s)=>!PH("p3")(s), steps: [
        ME("\"Is my table ready?\""),
        { say: "hana", text: "\"Ask Zeynep. Zeynep knows. I only rule.\"" } ] },
      { text: "Leave quietly." }
    ] },
    { time: 2 },
    { end: true },
    { label: "after" },
    { text: "Ms. Kirishima is folding the judges' chairs along the wall of Dome 2, one at a time, left-handed, and leaning them against the curve of the wall." },
    LEARN("hana_3"),
    { say: "hana", text: "\"The cleaning staff do this at six. I prefer it done.\"" },
    { choice: [
      { text: "Help her stack them.", when: (s)=>!s.flags["pl_hana_chairs"], steps: [
        { text: "You take the other end of the row. Neither of you says anything. Twenty chairs, two for every table. She counts them under her breath in a language that is not English, and then again in English, as if to be sure." },
        LEARN("hana_x_counts_other_language"),
        { say: "hana", text: "\"…You stayed to stack the chairs.\"" },
        { text: "She looks at you as if you were a ruling she had not expected to have to make." },
        { say: "hana", text: "\"Nobody stays to stack the chairs.\"" },
        LEARN("hana_like_7"),
        AFF("hana", 3, "Stayed to stack the chairs"),
        { flag: "pl_hana_chairs" } ] },
      { text: "\"'A measurement, not a verdict.' Did you mean that?\"", steps: [
        ME("\"'A measurement, not a verdict.' Did you mean that?\""),
        { say: "hana", text: "\"I never say anything I do not mean, Mr. Vance. It saves a great deal of time.\"" },
        LEARN("hana_x_means_everything"),
        { say: "hana", text: "\"A measurement changes when the thing it measures changes. A verdict does not. You may decide which one you were given.\"" } ] },
      { text: "\"Good evening, Ms. Kirishima.\"", steps: [
        ME("\"Good evening, Ms. Kirishima.\""),
        { say: "hana", text: "\"It is not yet evening, Mr. Vance. Good afternoon.\"" } ] }
    ] },
    { time: 3 }
  ]
});

scene("pl1_rox", {
  steps: [
    PL_OUT,
    { text: "Coach Delgado is leaning on the curve of Dome 2 with one foot flat against the wall behind her, stopwatch in her fist, timing something only she can see." },
    LEARN("rox_x_times_walks"),
    { say: "rox", text: "\"Rookie.\"" },
    { choice: [
      { text: "\"Did you see my hands?\"", when: (s)=>!s.flags["pl_rox_asked"], steps: [
        ME("\"Did you see my hands?\""),
        TELL("rox", "rowan_x_hands_shake"),
        { say: "rox", text: "\"I saw.\" She does not look at them now. \"I'll say something when I've got something worth saying. Not before.\"" },
        LEARN("rox_x_watches_hands"),
        { say: "rox", text: "\"Drink some water. That's not advice about your hands. That's advice about the weather.\"" },
        { flag: "pl_rox_asked" },
        NOTE("rox", "Saw your hands shake at the placement table. Says she will say something when she has something worth saying.") ] },
      { text: "\"What are you timing?\"", steps: [
        ME("\"What are you timing?\""),
        { say: "rox", text: "\"How long people take to walk from the door to the chair. Then how long they take to walk out.\"" },
        LEARN("rox_x_times_walks"),
        ME("\"And?\""),
        { say: "rox", text: "\"Out's always faster. Win or lose.\" A short bark of a laugh. \"Yours was the fastest game in two domes, rookie. I timed that too.\"" }, TELL("rox", "rowan_x_fast_deck") ] },
      { text: "Nod, and leave her to it.", steps: [
        { say: "rox", text: "\"Mm.\"" },
        { text: "She clicks the stopwatch. You have no idea what she has just timed." } ] }
    ] },
    { time: 2 }
  ]
});

scene("pl2_rox", {
  steps: [
    PL_OUT,
    { when: (s)=>!PL_OVER(s, "branden", 2), show: "branden" },
    { text: (s) => "Coach Delgado sits at the end of the bench in Dome 1, elbows on her knees, watching " + (PL_OVER(s, "branden", 2) ? "the empty table where " + NM(s, "branden") + " has just finished" : NM(s, "branden") + "'s hands across the nearest table") + ", and nobody else's." },
    { say: "rox", text: "\"Rookie.\" Without turning her head. \"Ten years old. Quick hands, quicker mouth. One of those I can work with.\"" },
    LEARN("rox_x_rates_branden", "branden_x_ten"),
    { choice: [
      { text: "\"Which one?\"", steps: [
        ME("\"Which one?\""),
        { say: "rox", text: "\"The hands are his. The mouth's whoever coaches him.\" A bark of a laugh, quiet, for her. \"Lord help them.\"" }, LEARN("rox_x_rates_branden") ] },
      { text: "\"And mine?\"", steps: [
        ME("\"And mine?\""),
        { say: "rox", text: "\"Not yet.\" She still does not turn. \"I'll say something when I've got something. I'm close. Go and wait for your round like everybody else.\"" },
        { flag: "pl_rox_asked" } ] }
    ] },
    { time: 2 }
  ]
});

// ── Bausteine: Zuschauen (einmal voll, danach kurz) und Danach (fertige Paare reden woanders) ──
const WATCHED = (a, b) => ({ run: (s) => { s.vars["pl_wt_" + a] = s.vars["pl_wt_" + b] = s.minutes; } });
const WATCH = (id, a, b, full, short, t) => scene(id, { steps: [
  { show: [a, b], for: 3 }, WATCHED(a, b),
  { when: (s) => !!s.flags[id], jump: "again" },
  ...full.map(LN), { flag: id }, { talk: true, time: t || 4 }, { end: true },
  { label: "again" }, ...SHORTL(short).map(LN), { talk: true, time: 1 } ] });
// Rowans nächster Gegner (nach dem Aushang): diese Zeilen einmal je Pause vor dem übrigen Text
const NK = (pid) => (s) => "pl_next_" + pid + "_" + PL_PH(s);
const PAIRED = (pid, lines) => { const c = (s) => NEXT(pid)(s) && !s.flags[NK(pid)(s)];
  return [...lines.map(l => Object.assign({}, LN(l), { when: c })), { when: c, run: (s) => { s.flags[NK(pid)(s)] = true; } }]; };
const AFTER = (id, o) => scene(id, { steps: [
  PL_OUT, { show: o.show, for: 3 },
  ...[].concat(...Object.entries(o.next || {}).map(([pid, lines]) => PAIRED(pid, lines))),
  { when: (s) => !!s.flags[id], jump: "again" },
  ...o.full.map(LN), { flag: id }, { talk: true, time: o.time || 4 }, { end: true },
  { label: "again" }, ...SHORTL(o.short).map(LN), { talk: true, time: 1 } ] });

// ══ PAUSE 1: die übrigen achtzehn Tische spielen Runde 1 ══
// Tische (Dome, linke Kachel x, Zeile y) und Zuschau-Texte. Die Plätze der Figuren: STORY.plPeople unten.
const R1T = [
  // Dome 2 (der Feature-Tisch 15,7 ist Rowans)
  ["nathan-hedda", 2, 3, 7, ["At the end of the front row {nathan} is playing as if the table had personally insulted his family, and {hedda} is defending something with both elbows on the felt.",
      ["hedda", "\"For the RECORD, the forest is not losing. It is regrouping.\""], LEARN("hedda_deck"), ["nathan", "\"It's regrouping really FAST!\""]],
    "{^hedda} is writing something on the back of her wrist. It looks like the start of a petition."],
  ["baylee-trixie", 2, 9, 7, ["{^baylee} sits so still that the chair has stopped complaining. Across from him {trixie} is narrating the life of a bumblebee, turn by turn, to nobody in particular.",
      ["trixie", "\"…and THEN she builds the second chamber —\""], "Something with wings goes over her queen. She claps for it anyway.", LEARN("trixie_deck", "trixie_4")],
    "{^trixie} is still narrating. {^baylee} is still nodding, very slowly, at the right places."],
  ["tobias-ed", 2, 21, 7, ["{^tobias} plays with his hood up and his back to the wall, the way some people sit in cafés. {^ed} keeps looking up at the roof.",
      ["ed", "\"There's a bird in here. Did you see? Brown one.\""], LEARN("tobias_x_back_to_wall", "ed_x_dome_bird"), ["tobias", "\"Your turn, mate.\""], ["ed", "\"Right! Right.\" He plays a card without looking at it."]],
    "{^ed} is still looking for the bird. {^tobias} is still waiting for him, patient as a bailiff."],
  ["fiona-sammy", 2, 27, 7, ["{^fiona} lays out her cards like a funeral arrangement. Opposite her, {sammy} is trying very hard to look as if he were losing on purpose.",
      ["fiona", "\"How fitting.\""], ["sammy", "\"…Thank you.\" He sounds as if he means it with his whole heart."], LEARN("sammy_x_admires_fiona")],
    "{^sammy} is losing with enormous dignity."],
  ["leona-dmitri", 2, 3, 13, ["{^dmitri} sits with his eyes half shut, waiting for something that is not on the table. {^leona} is quietly playing his own cards back at him.",
      ["dmitri", "\"That was mine.\""], ["leona", "\"It was. It's mine for a turn.\" Mild and even. \"I'll give it back.\""], LEARN("leona_2", "dmitri_4")],
    "{^dmitri} is still waiting for the moon. {^leona} has another one of his cards."],
  ["freya-viktor", 2, 9, 13, ["{^freya} announced her deck before the first card, and has done nothing since but exactly that. {^viktor} watches the snow pile up on his side with the interest of a man reading about a disaster somewhere else.",
      ["viktor", "\"Snow.\" A long pause. \"The Vessmark convoy, sixty-one. Fourteen trucks went into one drift. Thirteen drivers walked out. The fourteenth was found in his cab in April, heater on, tank full.\""],
      "\"Your turn,\" says {freya}, who does not seem to need to agree about anything.", LEARN("freya_x_announces_deck", "freya_deck", "viktor_12")],
    "{^viktor} is drawing the snow on his side of the table instead of playing it."],
  ["eberhart-junho", 2, 15, 13, ["{^eberhart} sits forward, both feet flat on the floor, and shuffles before he looks up. {^junho} is noting every one of {eberhart}'s turns on a tablet under the table.",
      ["junho", "\"Turn six. Noted.\""], ["eberhart", "\"You may take notes. You may not take them during my turn.\""], LEARN("junho_x_notes_games")],
    "{^junho} has stopped taking notes. It does not seem to be helping."],
  ["noor-marit", 2, 21, 13, ["{^marit} is losing at the top of her voice. {^noor} is winning at the bottom of hers.",
      ["marit", "\"*ALAS!* The Doom Clock *TOLLS!*\""], ["noor", "\"It ticks. To be precise.\" A pause. \"Your turn.\""], LEARN("marit_1", "marit_habit", "noor_habit", "noor_deck")],
    "{^marit} has died again, theatrically, to scattered applause from two tables over."],
  ["eloise-mikoto", 2, 27, 13, ["{^eloise} has the time painted on the back of her hand in very small numerals, and checks it like a watch. {^mikoto} apologizes every time he plays a card.",
      ["mikoto", "\"Sorry. Sorry. That one's quite rude, sorry.\""], ["eloise", "\"It's a lovely color, though.\""], LEARN("eloise_x_paints_hand", "mikoto_x_apologizes", "eloise_habit")],
    "{^mikoto} is apologizing to the table now, in case it minds."],
  // Dome 1 (Georgie in der Mitte der vorderen Reihe, dort steht Ms. Kirishima)
  ["branden-maisie", 1, 3, 7, ["{^branden} plays standing up. Nobody has managed to make him sit. {^maisie} has her welding goggles pushed up into her hair and is grinning at the speed of it.",
      ["branden", "\"That's turn EIGHT! Next one's NINE!\""], ["maisie", "\"I can count, love.\" Cheerfully. \"I'm just not enjoying it.\""], LEARN("branden_x_plays_standing", "maisie_x_ta_love")],
    "{^branden} is counting his turns out loud."],
  ["freddie-tomi", 1, 9, 7, ["{^freddie} plays as if she were floating on her back. {^tomi} plays a borrowed deck with the face of a man reading somebody else's mail.",
      ["tomi", "\"Is that good? It looks good. It's not my deck.\""], ["freddie", "\"Mizune's doing everything. I'm just holding the cards.\""], LEARN("freddie_x_swimmer", "freddie_x_deck", "tomi_deck")],
    "{^tomi} is taking notes on his own defeat."],
  ["inya-anni", 1, 21, 7, ["{^inya} plays fast and leans in. {^anni} sits straight as a ruler, her pen lying exactly parallel to her deck.",
      ["anni", "\"Paragraph three-four. You may not —\""], ["inya", "\"I didn't.\""], ["anni", "\"…No. You did not. Carry on.\""], LEARN("anni_habit")],
    "{^anni} has stopped citing paragraphs. {^inya} has not slowed down."],
  ["jessica-ashton", 1, 27, 7, ["{^ashton} does not look at his cards. He looks at {jessica}. {^jessica} looks at the cards, and is winning.",
      ["ashton", "\"Lovely play.\""], ["jessica", "\"Thank you. Your turn, Mr. Beaumont-Lyle.\""], LEARN("ashton_x_eyes_jessica")],
    "{^ashton} is still looking at the wrong thing, and knows it."],
  ["gideon-livvie", 1, 3, 13, ["{^gideon} plays in white gloves, with exquisite manners. {^livvie} apologizes for every turn in a reasonable voice, and is losing anyway.",
      ["livvie", "\"Sorry. Is that legal? Sorry, I know it is.\""], ["gideon", "\"Entirely legal, Miss Thana. That is what makes it so instructive.\""], LEARN("gideon_1")],
    "{^livvie} is apologizing again. {^gideon} accepts every apology as a small tribute."],
  ["sunny-rafa", 1, 9, 13, ["{^sunny} sits on the very edge of her chair as if it were a starting block. {^rafa} is plainly thinking about something else, and the something else smells of garlic.",
      ["rafa", "\"Rice.\" To himself. \"It's about the rice.\""], ["sunny", "\"It's about the CARDS, Rafa!\""], LEARN("sunny_x_sport")],
    "{^rafa} is still thinking about rice. {^sunny} is still winning."],
  ["pippa-victoria", 1, 15, 13, ["{^victoria} plays with perfect calm and no wasted movement. {^pippa} keeps glancing at the judge's desk by the door, where her camera sits in a tray with a label on it.",
      ["pippa", "\"Sorry. I'm sorry. Your turn. I'm just saying hello to it.\""], ["victoria", "\"Of course.\""], LEARN("pippa_x_camera")],
    "{^pippa} has apologized again. {^victoria} has accepted again."],
  ["teobalt-cas", 1, 21, 13, ["At the back of Dome 1 {teobalt} plays with a clipboard on his knee and a pocket watch open on the felt. {^cas} has had to unclip his microphone for the game, and is commentating it anyway, under his breath.",
      ["cas", "\"…and he goes long, folks, LONG, and the clock is a factor —\""], ["teobalt", "\"The clock is the factor, Mr. Abernathy. Seven minutes.\""], ["cas", "\"…The box concedes the point.\""], LEARN("teobalt_x_pocket_watch", "cas_1", "cas_2", "cas_x_the_box")],
    "{^cas} is still commentating. {^teobalt}'s watch is still open, and so, now, is his mouth, very slightly."],
];
for (const [key, , , , full, short] of R1T) { const [a, b] = key.split("-"); WATCH("plw1_" + key, a, b, full, short); }

// Georgies Tisch (alle drei Runden in der Mitte der vorderen Reihe von Dome 1): mit Georgies Bank-Versprechen
const BENCH = [
  { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"], text: "You take the end of the bench at the side, as promised. Not the front." },
  { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"], text: "She looks up once, finds you exactly where you said you would be, and does not look up again." },
  Object.assign(TELL("georgie", "rowan_x_georgie_bench"), { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"] }),
  Object.assign(AFF("georgie", 2, "Kept his word about the bench"), { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"] }),
  { when: (s)=>!!s.flags["georgie_bench_promise"], flag: "pl_georgie_bench" } ];
scene("pl_watch_georgie", {
  steps: [
    { when: PH("p2"), jump: "p2" },
    { when: PH("p3"), jump: "p3" },
    { scene: "plw1_georgie-magnus" },
    { end: true },
    { label: "p2" }, { scene: "plw2_georgie-gideon" }, { end: true },
    { label: "p3" }, { scene: "plw3_georgie-branden" }
  ]
});
scene("plw1_georgie-magnus", { steps: [
  { show: ["georgie", "magnus"], for: 3 }, WATCHED("georgie", "magnus"),
  { when: (s)=>!!s.flags["plw1_georgie-magnus"], jump: "again" },
  N("At the center table of Dome 1 {georgie} has set a green plush dragon on the left edge of the felt, where she asked the judge whether it was permitted."),
  LEARN("georgie_2"),
  N("Opposite her, {magnus} has his tablet face-down on his knee and is not looking at it, with visible effort."),
  LEARN("magnus_x_logs"),
  ...BENCH,
  { text: "At a table the hesitation goes out of her entirely. She speaks in short, exact game language, and every word is a decision someone else will have to live with." },
  N("\"Turn six,\" {magnus} says under his breath, the way other people swear. Then nothing else at all."),
  { text: "Ms. Kirishima watches the table without a word. Once, over the top of her red glasses, she looks at the girl, and it is the softest you have seen her face all day." },
  LEARN("georgie_x_table", "hana_5"),
  { flag: "plw1_georgie-magnus" }, { time: 6 }, { end: true },
  { label: "again" }, ...BENCH,
  N("{^georgie} is still playing in short, exact sentences. {^magnus} is still not looking at his tablet."), { time: 1 } ] });

// Danach, Pause 1: fertige Paare und Einzelne (die Szenen der Figuren mit eigener Geschichte stehen weiter unten)
AFTER("pla1_baylee-trixie", { show: ["baylee", "trixie"],
  next: { trixie: [["trixie", "\"Oh! And we're paired! It's on the board! Sorry in advance!\" She considers you. \"Not too sorry. A normal amount.\""], MET("trixie", "Trixie Hollis")] },
  full: ["{^baylee} sits on the grass with his back against the curve of Dome 2, straw hat tipped forward. {^trixie} crouches beside him, explaining something with both hands.",
    ["trixie", "\"…so bees fly TOO, is my point. His things just fly bigger. It was very unfair, aerodynamically.\""], ["baylee", "\"Yup.\""],
    ["trixie", "\"He said sorry three times! I counted. One for each thing that flew over my queen.\""], ["baylee", "\"…Sorry.\""],
    ["trixie", "\"That's FOUR.\" To you, delighted: \"He's ever so good at it.\""], LEARN("baylee_x_placement_r1", "trixie_x_placement_r1", "baylee_x_yup")],
  short: ["trixie", "\"He's still sorry. I've told him it's fine. Bees forgive everybody.\""] });
AFTER("pla1_gideon-livvie", { show: ["gideon", "livvie"],
  full: ["{^gideon} stands by the results board with his gloved hands folded, reading the first slips as Zeynep pins them up. {^livvie} is beside him with her clipboard, copying them down in pencil.",
    ["livvie", "\"Pryce beat Thana. I've written it myself. It looks worse in my own handwriting.\""],
    ["gideon", "\"It looks exactly the same, Miss Thana. That is the point of handwriting.\""],
    ["livvie", "\"Sorry.\" She keeps writing. \"One and nothing for him, nothing and one for me. I've got everyone's on here. Eventually.\""], LEARN("gideon_x_placement_r1", "livvie_x_placement_r1", "livvie_x_tracks_results")],
  short: ["livvie", "\"Still copying. Sorry. It's a lot of tables.\""] });
AFTER("pla1_leona-dmitri", { show: ["dmitri", "leona"],
  full: ["On the bench by the path {dmitri} lies full length in the shade with his eyes closed and the blanket up to his chin. {^leona} sits at the other end of the same bench with a paperback, and you notice her only on the second look.",
    ["dmitri", "\"She played my moon.\" Without opening his eyes. \"In broad daylight. I was going to play it later.\""],
    ["leona", "\"You'd have won with it later.\" Mild and even. \"That's why I played it first.\""],
    ["dmitri", "\"That is fair.\" A long pause. \"I dislike it very much.\""], LEARN("leona_x_placement_r1", "dmitri_x_placement_r1", "leona_x_people_forget_her", "leona_2", "dmitri_4")],
  short: ["dmitri", "\"I am resting my eyes for round two. Both of them.\""] });
AFTER("pla1_sunny-rafa", { show: ["sunny", "rafa"],
  full: ["{^sunny} is doing arm circles at the edge of the lawn, as if the next round were a race. {^rafa} sits on the grass beside her with a paper bag of something fried, offering it to everybody who walks past.",
    ["sunny", "\"One and oh! He had me worried for about a turn and a half!\""],
    ["rafa", "\"I was thinking about rice.\" He holds the bag out to you. \"Fritters. Take two. The rice is for later; the rice was the problem.\""], LEARN("sunny_x_placement_r1", "rafa_x_placement_r1", "rafa_x_shares_food", "sunny_x_sport")],
  short: ["sunny", "\"Still warming up! You should, too. Shake your arms out. Properly, like an idiot.\""] });
AFTER("pla1_eberhart-junho", { show: ["eberhart", "junho"],
  full: ["At the back of Dome 2 {eberhart} stands with his hands behind his back, at ease, as if on a parade ground. {^junho} is beside him, going over the game on his tablet turn by turn.",
    ["junho", "\"Turn six. You could have attacked and you didn't. Why?\""],
    ["eberhart", "\"Because you wanted me to.\" A short bow, to the tablet. \"Note that.\""], LEARN("eberhart_x_placement_r1", "junho_x_placement_r1", "junho_x_notes_games", "eberhart_habit")],
  short: ["junho", "\"I'm noting it.\" He is."] });
AFTER("pla1_noor-marit", { show: ["marit", "noor"],
  next: { noor: [MET("noor", "Noor Al-Sayed"), ["noor", "\"Mr. Vance. We are paired for round two.\" She inclines her head. \"I read the board twice. I always do.\""], LEARN("noor_x_reads_twice")] },
  full: ["{^marit} is giving a performance by the back wall of Dome 2 to three upper years and a bench. {^noor} stands beside her with the rulebook under her arm, waiting for the end of each sentence before she reacts.",
    ["marit", "\"Act ONE! In which our heroine is *CLOCKED!*\""],
    ["noor", "\"Ticked. It ticks.\" Then, very slightly, to you: \"She played it well. She would not want me to say so while she is still dying.\""], LEARN("noor_x_placement_r1", "marit_x_placement_r1", "marit_1")],
  short: ["marit", "\"I am *still* dying!\" She bows. The bench applauds."] });
AFTER("pla1_pippa-victoria", { show: ["pippa", "victoria"],
  full: ["{^pippa} has got her camera back from the judge's desk and is holding it in both hands like a returned kitten. {^victoria} stands beside her with the parasol open, though they are indoors.",
    ["pippa", "\"I won! I said sorry the whole time and I won anyway! Victoria says that's allowed.\""],
    ["victoria", "\"It is allowed. It is not customary.\" A considered pause. \"I enjoyed it very much.\""], LEARN("pippa_x_placement_r1", "victoria_x_placement_r1", "pippa_x_camera", "victoria_x_parasol")],
  short: ["pippa", "\"It's fine. It's fine. It's back.\" She pats the camera."] });
AFTER("pla1_eloise-mikoto", { show: ["eloise", "mikoto"],
  full: ["{^eloise} sits on the floor of Dome 2 with her back against the wall, painting the time on her other hand. {^mikoto} hovers beside her, apologizing for having lost, as if it had been rude of him.",
    ["mikoto", "\"Sorry. You played so nicely and I made you wait.\""],
    ["eloise", "\"You were lovely to wait for.\" She shows him the hand. \"Look. It's later now.\""], FEEL("mikoto", "eloise", 1, "She was kind about his slow, apologetic play"), LEARN("eloise_x_placement_r1", "mikoto_x_placement_r1", "eloise_x_paints_hand", "mikoto_x_apologizes")],
  short: ["mikoto", "\"Sorry. Still sorry. I'll stop soon.\""] });
AFTER("pla1_georgie-magnus", { show: ["georgie", "magnus"],
  full: ["{^georgie} sits on the end of the bench in Dome 1 with the dragon in her lap, looking at the floor. Two seats along, {magnus} has his tablet out and is writing something down very fast.",
    ["magnus", "\"Fourteen turns.\" Without looking up. \"I've got the turn I lost it on. I'm not telling anybody which.\""],
    ["georgie", "\"…Sorry.\""], ["magnus", "\"Don't. I'm logging it.\""], LEARN("georgie_x_placement_r1", "magnus_x_placement_r1", "magnus_x_lost_turn", "georgie_habit")],
  short: "{^magnus} is still logging. {^georgie} is still holding the dragon very tightly." });
AFTER("pla1_teobalt-cas", { show: ["teobalt", "cas"],
  full: ["{^teobalt} closes his pocket watch with a click. {^cas} clips his microphone back on before he says a word, as if words without it did not count.",
    ["cas", "\"And that's TIME, folks. A loss on the clock. The box is gutted and also, frankly, impressed.\""],
    ["teobalt", "\"Time management is a skill.\" He makes a note. \"So is commentary. Your notes were better than mine.\""], FEEL("cas", "teobalt", 1, "Teobalt praised his commentary after beating him"), LEARN("teobalt_x_placement_r1", "cas_x_placement_r1", "cas_x_the_box", "cas_2")],
  short: ["cas", "\"The box is still gutted. The box will recover.\""] });
AFTER("pla1_freya-viktor", { show: ["freya", "viktor"],
  next: { freya: [MET("freya", "Freya Nordlicht"), ["freya", "\"Vance. We are paired. I read the board.\" She turns a page. \"I will tell you what I play when we sit down. Not before. I have a rule about it.\""], LEARN("freya_x_announces_deck")] },
  full: ["{^freya} is reading on the low wall in front of Dome 2, in the one patch of shade, as if the afternoon had been arranged around her. A few yards off, {viktor} sits with a sketchbook on his knee, drawing the ground under her feet.",
    ["viktor", "\"She told me first. Snow.\" A long pause. \"Then she did exactly what she said. Most people lie about their decks. Saves a lot of map, that.\""], FEEL("viktor", "freya", 1, "She told him her deck first and then did exactly that"), LEARN("freya_x_placement_r1", "viktor_x_placement_r1", "freya_x_announces_deck", "viktor_x_sketches"),
    ["freya", "\"I watched your hands across the dome, Vance.\" She turns a page. \"They are very good hands, when they are still.\""], LEARN("freya_4"), TELL("freya", "rowan_x_hands_shake"),
    { choice: [
      { text: "\"And when they aren't?\"", steps: [ ME("\"And when they aren't?\""), T("freya", "\"Then they are interesting.\""), N("She looks up at last, and holds it a second longer than she needs to.") ] },
      { text: "\"What are you reading?\"", steps: [ ME("\"What are you reading?\""), T("freya", "\"A book about snow. It is very long and nothing happens. I find it restful.\"") ] }
    ] }],
  short: "\"I'm drawing the wall,\" says {viktor}, without looking up. \"She's on it. That's not the point.\"" });

// ── Pause 1: Einzelne mit eigener Szene ──
scene("pl1_rana", {
  steps: [
    PL_OUT,
    { when: (s)=>!!s.flags["pl1_rana_done"], jump: "again" },
    { text: "Behind the first dome, where the path gives up and the ferns begin, Rana is sitting on the curb with her deck in her lap." },
    { text: (s) => "She is cutting the same three cards to the top, over and over, without looking at them. From inside both domes comes the murmur of " + GAMES(OPEN(s, 1)) + " that " + (OPEN(s, 1) === 1 ? "is" : "are") + " still going." },
    LEARN("rana_x_cuts_three"),
    { when: R1W, say: "rana", text: "\"Don't.\" She has not looked up. \"Whatever it is. Don't.\"" },
    { when: (s)=>!R1W(s), say: "rana", text: "\"If you've come to say well played, I know. I was there.\"" },
    { choice: [
      { text: "\"The Locust line was good. You set it up two turns early.\"", when: R1W, steps: [
        ME("\"The Locust line was good. You set it up two turns early.\""),
        { say: "rana", text: "\"It's supposed to come in early. You chain it off the Ants before their next turn and the whole swarm comes in at once.\" Fast, flat, exact. \"It's not that interesting.\"" },
        LEARN("rana_4"),
        { text: "For a moment, saying it, she looked almost happy. Then she remembers who she is talking to, and it goes." },
        LEARN("rana_like_2"),
        { say: "rana", text: "\"I had you. Turn six. It was on the board.\" Her hand opens and closes on her knee. \"Whatever.\"" },
        LEARN("rana_habit"),
        AFF("rana", 2, "Talked about her build"),
        { flag: "pl_rana_build" } ] },
      { text: "\"What should I have done on turn four?\"", when: (s)=>!R1W(s), steps: [
        ME("\"What should I have done on turn four?\""),
        { say: "rana", text: "\"Not held.\" Instantly. \"Everybody holds against bugs. Bugs don't care. You go at the hive before it's a hive.\"" },
        { say: "rana", text: "\"You'd have lost anyway. But slower. Slower's respectable.\"" },
        LEARN("rana_like_1"),
        { text: "It is the longest thing she has said to you, and none of it was an insult." },
        AFF("rana", 2, "Asked her, as an equal"),
        { flag: "pl_rana_build" } ] },
      { text: "Give her the Locust from the carpet.", when: (s)=>!!s.flags["pl_has_locust"] && !s.flags["pl_locust_back"], steps: [
        { text: "You hold it out. Black sleeve, scuffed white at one corner." },
        { say: "rana", text: "\"Where was that.\"" },
        ME("\"By the feature table. It must have gone when you swept up.\""),
        { say: "rana", text: "\"I'd have noticed.\" She takes it, looks at it a second too long, and slides it into the middle of the deck without looking at you. \"…Thanks.\"" },
        { text: "It is very quiet, and you suspect it is the first thanks anybody has had out of her all day." },
        AFF("rana", 2, "Brought back her Locust"),
        { flag: "pl_locust_back" } ] },
      { text: "\"Are you all right?\"", steps: [
        ME("\"Are you all right?\""),
        { say: "rana", text: "\"Do I look like I need a nurse?\"" },
        { text: "She cuts the three cards to the top again, harder." },
        LEARN("rana_dislike_1"),
        AFF("rana", -1, "Asked if she was all right") ] },
      { text: "Sit down on the curb, a few feet away, and say nothing.", steps: [
        { text: "You sit. She does not tell you to go away, which is not the same as asking you to stay. A gull walks past. Neither of you looks at it." },
        { text: "After a long time:" },
        { say: "rana", text: "\"He stood in the door. The turtleneck. Four minutes.\" She does not say whose four minutes they were. \"He signed my form last year. The one that put me back.\"" },
        LEARN("santangel_x_watched_rowan", "santangel_4", "rana_x_blames_santangel", "rana_like_8"),
        { when: (s)=>!s.flags["rana_said_repeating"], say: "rana", text: "\"So now they read out 'repeating year' after my name. In case the benches wanted to know where to look.\"" },
        { when: (s)=>!!s.flags["rana_said_repeating"], say: "rana", text: "\"And now the benches know where to look.\"" },
        { flag: "rana_said_repeating" },
        LEARN("rana_x_announced_repeating", "rana_1"),
        AFF("rana", 2, "Sat with her without asking"),
        { flag: "pl_rana_santangel" },
        NOTE("rana", "Says Prof. Santángel signed the form that held her back a year, and that he watched the first four minutes of your game against her.") ] }
    ] },
    { flag: "pl1_rana_done" },
    { say: "rana", text: "\"Go away now. You're the only one of us with nothing to do.\"" },
    { time: 5 },
    { end: true },
    { label: "again" },
    { text: "Rana is still on the curb, still cutting three cards to the top. She does not look up." },
    { say: "rana", text: "\"Still here. Still not interesting.\"" },
    { time: 1 }
  ]
});

// Begegnung: Nathan kommt als Erster aus dem Dome (sein Tisch ist nach Rowans der erste, der fertig ist). Texte je nach Rowans
// Standort (AT) und danach, ob Baylee (Dome 2, Tisch 9/7) noch spielt; Nathans Platz danach: MOVES unten (bei Baylees Tisch, dann bei Baylee draußen).
const BAY1 = (s) => !PL_OVER(s, "baylee", 1);
scene("pl1_nathan", {
  steps: [
    PL_OUT,
    { when: (s)=>!!s.flags["pl_enc_nathan"], jump: "again" },
    { show: "nathan", for: 4 },
    { say: "nathan", text: "\"ROWAN!\"" },
    N("{^nathan} comes at you across the gravel at a dead run, skids, and very nearly takes out an upper year carrying four cups of water. He apologizes to her, and then, separately, to the water.", { when: (s)=>AT(s) === "out" }),
    N("{^nathan} comes up the aisle of Dome 2 at a dead run, from his table at the end of the front row, and very nearly takes out a floor judge carrying four cups of water. He apologizes to her, and then, separately, to the water.", { when: (s)=>AT(s) === "d2" }),
    N("{^nathan} comes in through the door of Dome 1 at a dead run and very nearly takes out a floor judge carrying four cups of water. He apologizes to her, and then, separately, to the water.", { when: (s)=>AT(s) === "d1" }),
    { say: "nathan", text: "\"I BEAT NJORD! Hedda! The petition girl! Second table done in the whole place, after yours! She's started a petition against ME now! It's got two signatures and one of them's hers!\"" },
    TELL("nathan", "hedda_x_petition_nathan"),
    LEARN("nathan_x_placement_r1", "hedda_x_placement_r1", "hedda_x_petition_nathan", "nathan_1"),
    { when: R1W, say: "nathan", text: "\"And you beat REPEATING YEAR! In about four minutes! Everybody inside's saying it! Well, I'm saying it, and then everybody!\"" },
    Object.assign(TELL("nathan", "rowan_x_placement_r1", "rowan_x_fast_deck"), { when: R1W }),
    { when: (s)=>!R1W(s), say: "nathan", text: "\"And you — okay, you lost, but to REPEATING YEAR, and she's had a whole extra year, so really it's like losing to a second-year, which is basically winning!\"" },
    Object.assign(TELL("nathan", "rowan_x_placement_r1"), { when: (s)=>!R1W(s) }),
    { when: (s)=>!PL_POSTED(s, 2), say: "nathan", text: "\"And now we WAIT. Zeynep says nobody gets paired till the last table's done. The LAST table, Rowan! That's going to be somebody who thinks for a living!\"" },
    { when: (s)=>PL_POSTED(s, 2), say: "nathan", text: "\"And it's POSTED! I've got the camera girl from Rare Hall! I waited for the LAST table, Rowan! It was somebody who thinks for a living!\"" },
    { when: (s)=>OPEN(s, 1) > 0, think: true, text: (s) => CAP(GAMES(OPEN(s, 1))) + " still going in two domes, and the two fastest players on the island are standing " + (AT(s) === "out" ? "out here" : "in the aisle") + " with nothing to do." },
    { choice: [
      { text: "\"Her name's Rana.\"", steps: [
        ME("\"Her name's Rana.\""),
        { say: "nathan", text: "\"I know her name! It's on the —\" He stops. For once, he hears it. \"…Rana. Yeah. Okay. Rana.\"" },
        { text: "He looks, briefly, like a man who has stepped on something and is not sure whose it was." },
        { say: "nathan", text: "\"She's in bungalow three, isn't she. With the bunny girl. I'll say hi. Normally. At a normal volume.\"" },
        FEEL("nathan", "rana", 1, "Rowan made him hear how 'repeating year' sounds"),
        LEARN("rana_x_dorm", "inya_x_bungalow3"),
        { flag: "pl_nathan_rana" },
        AFF("nathan", 1, "Told him straight") ] },
      { text: "\"Who's still playing?\"", when: (s)=>OPEN(s, 1) > 0, steps: [
        ME("\"Who's still playing?\""),
        { say: "nathan", text: (s) => { const p = [BAY1(s) ? "Baylee's got the bee girl" : "", !PL_OVER(s, "tobias", 1) ? "Tobias has got Ed" : ""].filter(Boolean);
          return "\"EVERYBODY. " + (p.length ? p.join(", ") + ", and the" : "The") + " Tower's all doing their faces in Dome one." + (PL_OVER(s, "branden", 1) ? "\"" : " Even the ten-year-old!\""); } },
        { say: "nathan", text: "\"And nobody knows who's next. I asked Zeynep. She said 'when it is posted' and stamped my hand.\" He shows you. It says RECORDED, slightly crooked." } ] },
      { text: "\"Nathan. Indoor voice.\"", steps: [
        ME("\"Nathan. Indoor voice.\""),
        { when: (s)=>AT(s) === "out", say: "nathan", text: "\"We're OUTDOORS.\" A pause. Then, in what he sincerely believes is a whisper: \"We're outdoors.\"" },
        { when: (s)=>AT(s) === "out", text: "From the open door of Dome 2, a voice you know says: \"Mr. Whisper.\" It is Zeynep's. He winces all the way down to his shoes." },
        { when: (s)=>AT(s) !== "out", say: "nathan", text: "\"I AM using my —\" He hears it. Then, in what he sincerely believes is a whisper: \"This is my indoor voice.\"" },
        { when: (s)=>AT(s) === "d2", text: "From the console, without looking up, Zeynep says: \"Mr. Whisper.\" He winces all the way down to his shoes." },
        { when: (s)=>AT(s) === "d1", text: "From the center table, without looking up, Ms. Kirishima says: \"Mr. Whisper.\" He winces all the way down to his shoes." } ] }
    ] },
    { when: BAY1, say: "nathan", text: (s) => "\"Okay. OKAY. I'm going " + (AT(s) === "d2" ? "back over there" : "back into Dome 2") + " to watch Baylee finish. Moral support. Quiet moral support.\" He points at you. \"Don't go anywhere. Actually, go anywhere, you've got ages.\"" },
    { when: (s)=>!BAY1(s), say: "nathan", text: "\"Okay. OKAY. Baylee's done, he's out on the grass being sorry at the bee girl. I'm going to go and be supportive near him. Quietly.\" He points at you. \"Don't go anywhere. Actually, go anywhere, you've got ages.\"" },
    { when: (s)=>BAY1(s) && AT(s) === "out", text: "He goes back through the door of Dome 2 at a trot. A moment later, from inside, Zeynep's voice: \"Mr. Whisper.\" And then, much quieter, Nathan's: \"Sorry.\"" },
    N("He trots back down the aisle and plants himself behind {baylee}'s chair, as quietly as a person can plant himself, which in his case is not very.", { when: (s)=>BAY1(s) && AT(s) === "d2" }),
    { when: (s)=>BAY1(s) && AT(s) === "d1", text: "He is out of the door again at a trot, back across to Dome 2. You can hear him most of the way." },
    N("He goes off at a trot toward the curve of Dome 2, where {baylee} is sitting in the grass.", { when: (s)=>!BAY1(s) }),
    { flag: "pl_enc_nathan" },
    { time: 6 },
    ENC_END,
    { end: true },
    { label: "again" },
    { show: "nathan" },
    { when: BAY1, say: "nathan", text: "\"Shh. SHH. Baylee's on turn nine. I'm being moral support.\" At full volume. \"Zeynep says if I ask her the time again she'll stamp my other hand!\"" },
    { when: (s)=>!BAY1(s), say: "nathan", text: "\"Still one and oh! Still loud about it! Zeynep says if I ask her the time again she'll stamp my other hand!\"" },
    { time: 1 }
  ]
});

// Begegnung: Branden (sein Spiel war nach neun Zügen vorbei; seitdem fragt er alle). Danach (MOVES): solange Georgie spielt, in Dome 1
// an ihrem Tisch, sonst an der Ergebnistafel.
scene("pl1_branden", {
  steps: [
    PL_OUT,
    { when: (s)=>!!s.flags["pl_enc_branden"], jump: "again" },
    { show: "branden", for: 4 },
    { text: "Something small and flame-haired hits you at waist height." },
    { when: (s)=>!!s.flags["met_branden"], say: "branden", text: (s) => "\"WILDCARD! I've been looking for you for " + WORDS(Math.max(2, s.minutes - PL_E(s, 1) - 6)).toUpperCase() + " MINUTES! Play me! Practice! You've got a break, I've got a break, everybody's got a break!\"" },
    { when: UN("branden"), say: "branden", alias: AL.branden, text: "\"You're the Wildcard! I'm Branden! Branden Sunflower! Play me! Practice! You've got a break, I've got a break, everybody's got a break!\"" },
    MET("branden", "Branden Sunflower"),
    { say: "branden", text: "\"I'm one and oh. I beat a girl with GOGGLES on her head. In NINE turns. Nine! She said 'ta, love' after. What's ta?\"" },
    LEARN("branden_x_placement_r1", "maisie_x_placement_r1", "maisie_x_ta_love"),
    ME("\"It means thanks.\""),
    TELL("branden", "maisie_x_ta_love"),
    { say: "branden", text: "\"For LOSING?\" He thinks about this with his whole face. \"That's weird. I like her.\"" },
    FEEL("branden", "maisie", 1, "She said 'ta, love' after he beat her"),
    { when: GEO_LIVE, say: "branden", text: "\"Everybody fast is done and everybody slow is still in there doing faces. The Tower's worst. Georgie's been on turn eleven for a WEEK.\"" },
    { when: (s)=>!GEO_LIVE(s), say: "branden", text: "\"Everybody fast was done AGES ago. Georgie only just finished. She said sorry to the tablet boy. I heard it from the DOOR.\"" },
    { choice: [
      { text: "\"Not between rounds, Branden.\"", steps: [
        ME("\"Not between rounds, Branden.\""),
        { say: "branden", text: "\"That's what EVERYBODY says! It's not even a rule!\"" },
        { when: (s)=>AT(s) === "out", text: "From the open door of Dome 1, without raising her voice, Ms. Kirishima says: \"It is a rule.\"" },
        { when: (s)=>AT(s) === "d1", text: "From the center table, without looking up, Ms. Kirishima says: \"It is a rule.\"" },
        { when: (s)=>AT(s) === "d2", text: "From the console, without looking up, Zeynep says: \"It is a rule.\"" },
        { say: "branden", text: "\"…It's a rule.\"" } ] },
      { text: "\"After the placements. If there's time.\"", steps: [
        ME("\"After the placements. If there's time.\""),
        { say: "branden", text: "\"Ancient people always say after.\" He narrows his eyes. \"I'll remember. I've got an amazing memory. It's my best thing after my deck.\"" },
        TELL("branden", "rowan_x_promised_branden"),
        LEARN("branden_x_ancient", "branden_x_memory"),
        { flag: "pl_branden_after" } ] },
      { text: "\"Who are you hoping for next?\"", steps: [
        ME("\"Who are you hoping for next?\""),
        { when: (s)=>!PL_POSTED(s, 2), say: "branden", text: "\"Don't know! They post it when they post it! But if it's Georgie, I'm READY. I've been ready nine times.\"" },
        { when: (s)=>PL_POSTED(s, 2), say: "branden", text: (s) => "\"It's UP! It's not Georgie, it's " + (((PL_GAME(s, "branden", 2) || {}).opp === "fiona") ? "the lace girl" : "Jessica") + ". But if it's Georgie in round three, I'm READY. I've been ready nine times.\"" },
        { when: (s)=>!KNOWS(s, "branden_4"), say: "rowan", text: "\"Nine times?\"" },
        { when: (s)=>!KNOWS(s, "branden_4"), say: "branden", text: "\"Nine friendlies. Friendlies don't count.\" Very seriously, for a moment, he is not bouncing. \"This one counts.\"" },
        { when: (s)=>KNOWS(s, "branden_4"), say: "rowan", text: "\"The nine friendlies.\"" },
        { when: (s)=>KNOWS(s, "branden_4"), say: "branden", text: "\"Which don't count.\" Very seriously, for a moment, he is not bouncing. \"This one counts.\"" }, LEARN("branden_4") ] }
    ] },
    { when: GEO_LIVE, say: "branden", text: "\"Fine. FINE. I'm going to go and watch Georgie's face till she's finished. For research.\"" },
    { when: (s)=>!GEO_LIVE(s), say: "branden", text: "\"Fine. FINE. I'm going to go and read the board again. For research.\"" },
    { when: (s)=>GEO_LIVE(s) && AT(s) === "d1", text: "He gets no farther than the aisle beside the center table, where he can see Georgie's face, and goes perfectly, unnaturally still." },
    { when: (s)=>GEO_LIVE(s) && AT(s) !== "d1", text: "Then he is off toward Dome 1, sleeves flapping past his hands, asking three more people on the way." },
    { when: (s)=>!GEO_LIVE(s), text: "Then he is off toward the results board, sleeves flapping past his hands, asking three more people on the way." },
    { flag: "pl_enc_branden" },
    { time: 5 },
    ENC_END,
    { end: true },
    { label: "again" },
    { show: "branden" },
    { say: "branden", text: "\"I'm not asking YOU any more. I'm asking people who say yes.\" Nobody has said yes." },
    { time: 1 }
  ]
});

scene("pl1_hedda", {
  steps: [
    PL_OUT,
    { show: "hedda" },
    ...PAIRED("hedda", [MET("hedda", "Hedda Njord"), ["hedda", "\"Vance! We're paired! It's on the board! For the record, I'm not a loser. I'm a pre-winner.\""]]),
    { when: (s)=>!!s.flags["pl1_hedda_seen"], jump: "again" },
    N("{^hedda} is going from person to person on the lawn with a clipboard and a megaphone, and getting a signature from about one in five."),
    LEARN("hedda_1", "hedda_4"),
    { when: UN("hedda"), say: "hedda", alias: AL.hedda, text: "\"Hedda Njord! Petitions! Don't make the face, everybody makes the face.\"" },
    MET("hedda", "Hedda Njord"),
    { say: "hedda", text: "\"Petition against shouting in domes.\" She holds out the clipboard. \"Specifically Nathan Whisper. He CELEBRATED. In a DOME. While SEVENTEEN other tables were THINKING.\"" },
    FEEL("hedda", "nathan", -1, "He celebrated at full volume in a dome while others were still playing"),
    LEARN("hedda_x_petition_nathan", "nathan_x_placement_r1"),
    { choice: [
      { text: "Sign it.", steps: [
        { text: "You sign. Above your name there are two others, and one of them is hers." },
        { say: "hedda", text: "\"THANK you. Solidarity.\" Then, quieter: \"He did play well. I'm not petitioning against that. I'd lose.\"" },
        TELL("hedda", "rowan_x_signed_hedda_petition"),
        LEARN("hedda_like_1"),
        AFF("hedda", 1, "Signed her petition"),
        { flag: "pl_hedda_signed" } ] },
      { text: "\"He's my roommate.\"", steps: [
        ME("\"He's my roommate.\""),
        { say: "hedda", text: "\"Then you have SUFFERED.\" She writes something down. \"Witness statement.\"" }, TELL("hedda", "rowan_x_bungalow7") ] }
    ] },
    { flag: "pl1_hedda_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "hedda", text: "\"Three signatures now! Four if you count the one Nathan did by accident.\"" },
    { time: 1 }
  ]
});

scene("pl1_tomi", {
  steps: [
    PL_OUT,
    { show: "tomi" },
    N("{^tomi} has set up shop on an upturned crate beside the results board, binder open on his knees, pencil behind one ear, doing brisk trade in nothing anybody could name."),
    { when: UN("tomi"), say: "tomi", alias: AL.tomi, text: "\"Tomi. Tomás Reyes, bungalow five, the book, the binder, the whole operation.\"" },
    Object.assign(LEARN("tomi_x_bungalow5", "tomi_1"), { when: UN("tomi") }),
    MET("tomi", "Tomás Reyes"),
    { say: "tomi", text: "\"Wildcard! You didn't throw up. That's ten Smug Coins in the bag, and I didn't even have to watch.\"" },
    LEARN("tomi_2"),
    { choice: [
      { text: "\"What's the book saying?\"", steps: [
        ME("\"What's the book saying?\""),
        { when: R1W, say: "tomi", text: "\"Nineteen up, nineteen down, same as every Swiss round since chairs. You're in the top half, and the top half's got Nordlicht in it, and word is she's never lost a game she announced.\"" },
        Object.assign(LEARN("freya_x_announces_deck"), { when: R1W }),
        Object.assign(TELL("tomi", "rowan_x_placement_r1"), { when: R1W }),
        { when: (s)=>!R1W(s), say: "tomi", text: "\"Nineteen up, nineteen down, same as every Swiss round since chairs. You're in the bottom half with the interesting people. Long odds on you going winless. People like you. It's bad for my margins.\"" },
        Object.assign(TELL("tomi", "rowan_x_placement_r1"), { when: (s)=>!R1W(s) }),
        { when: (s)=>PL_OVER(s, "inya", 1), say: "tomi", text: "\"Hot money's on Bell. The bunny clip. She took the Tower girl with the red pen apart like a watch, and then put her back together for her, which was the scary part.\"" },
        Object.assign(LEARN("inya_x_placement_r1", "anni_x_placement_r1"), { when: (s)=>PL_OVER(s, "inya", 1) }),
        { when: (s)=>!PL_OVER(s, "inya", 1), say: "tomi", text: "\"Hot money's on Bell. The bunny clip. She's in Dome one right now, taking the Tower girl with the red pen apart like a watch. Front row. Go and look, it's educational.\"" },
        { say: "tomi", text: "\"And the book doesn't close till the last table does. I've got a side bet on Fullington's pocket watch.\"" }, LEARN("teobalt_x_pocket_watch") ] },
      { text: "\"How did yours go?\"", steps: [
        ME("\"How did yours go?\""),
        { say: "tomi", text: "\"Camara. The Tower girl with the goggles. Swims like a fish, plays like one: everything just slides off.\" He shows you a line in the binder, crossed through very neatly. \"I paid the bill. In full. With interest.\"" },
        LEARN("freddie_x_placement_r1", "tomi_x_placement_r1", "freddie_x_swimmer"),
        { say: "tomi", text: "\"It's fine. Borrowed deck. I'm not here to win. I'm here to know who does.\"" }, LEARN("tomi_deck") ] },
      { text: "\"Anybody betting against Rana?\"", steps: [
        ME("\"Anybody betting against Rana?\""),
        { say: "tomi", text: "\"No.\" Flat and fast, with no patter in it at all. \"Not with me. You don't make book on a Commons kid having a bad year. Bad business.\"" },
        LEARN("tomi_x_no_bets_on_rana", "tomi_3"),
        AFF("tomi", 1, "Asked the right question"),
        NOTE("tomi", "Won't take bets against Rana: \"You don't make book on a Commons kid having a bad year.\"") ] },
      { text: "Leave him to it." }
    ] },
    { flag: "pl1_tomi_seen" },
    { time: 3 }
  ]
});

scene("pl1_freddie", {
  steps: [
    PL_OUT,
    { show: "freddie" },
    { when: (s)=>!!s.flags["pl1_freddie_seen"], jump: "again" },
    N("On the side bench of Dome 1 {freddie} sits cross-legged with a sketchbook, goggles pushed up on her head, drawing somebody as a hermit crab."),
    { when: UN("freddie"), say: "freddie", alias: AL.freddie, text: "\"Hello! You're the Wildcard. I'm Freddie. Freddie Camara, the Tower, only don't hold that against me, I swim.\"" },
    Object.assign(LEARN("freddie_x_spectral", "freddie_x_swimmer"), { when: UN("freddie") }),
    MET("freddie", "Freddie Camara"),
    { say: "freddie", text: "\"I won! One and oh! Mizune did everything and I just watched, like a proud aunt.\" She turns the sketchbook round. \"That's the boy I beat. He's a hermit crab now. It's a compliment.\"" },
    LEARN("freddie_x_placement_r1", "tomi_x_placement_r1", "freddie_x_sea_creatures", "freddie_x_deck"),
    { think: "It's Tomi. The bandana is unmistakable, even on a crab." },
    { say: "freddie", text: "\"He was ever so nice about it. He wrote it in his binder and underlined it.\"" },
    FEEL("freddie", "tomi", 1, "He was gracious about losing to her"),
    { flag: "pl1_freddie_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "freddie", text: "\"I'm drawing everybody who finishes as a sea creature. You're an octopus. Lots of hands.\"" },
    LEARN("freddie_x_sea_creatures"),
    { time: 1 }
  ]
});

scene("pl1_inya", {
  steps: [
    PL_OUT,
    { show: "inya" },
    { when: (s)=>!!s.flags["pl1_inya_seen"], jump: "again" },
    N("{^inya} is doing calf stretches against the wall of Dome 1, as if the placements were a footrace."),
    { when: UN("inya"), say: "inya", alias: AL.inya, text: "\"Inya. Bell. Bungalow three. One and oh.\"" },
    Object.assign(LEARN("inya_x_bungalow3", "inya_x_placement_r1"), { when: UN("inya") }),
    MET("inya", "Inya Bell"),
    { say: "inya", text: (s) => "\"" + (MT(s, "anni") ? "Anni" : "The Tower girl with the red pen") + ". She cited a paragraph at me on turn two. I didn't care. Then she cited another one. I still didn't.\"" },
    LEARN("inya_x_placement_r1", "anni_x_placement_r1", "anni_habit"),
    { when: R1W, say: "inya", text: "\"So you're in my half. Good. Don't lose before I get to you.\"" },
    Object.assign(TELL("inya", "rowan_x_placement_r1"), { when: R1W }),
    { when: (s)=>!R1W(s), say: "inya", text: "\"Rana got you. She's good.\" A short look toward the back of the dome. \"She's better than her collar. Don't tell her I said so. I bet she'd argue with it.\"" },
    Object.assign(LEARN("inya_x_rates_rana"), { when: (s)=>!R1W(s) }),
    Object.assign(TELL("inya", "rowan_x_placement_r1"), { when: (s)=>!R1W(s) }),
    { choice: [
      { text: "\"You share a bungalow with Rana, don't you?\"", steps: [
        ME("\"You share a bungalow with Rana, don't you?\""),
        { say: "inya", text: "\"She hung a sheet round her bed. I talk through the sheet. She hasn't answered yet.\" A beat. \"She will. A rabbit takes about a week to trust a new hutch. I'm on day one.\"" }, LEARN("rana_x_hung_sheet", "inya_x_rabbits") ] },
      { text: "\"Good luck in round two.\"", steps: [
        ME("\"Good luck in round two.\""),
        { say: "inya", text: "\"I don't need luck. I need you to keep winning, so it means something when I beat you.\"" }, LEARN("inya_x_beat_rowan_meaning") ] }
    ] },
    { flag: "pl1_inya_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "inya", text: "\"Still stretching. The slow tables are the real opponent today.\"" },
    { time: 1 }
  ]
});

scene("pl1_anni", {
  steps: [
    PL_OUT,
    { show: "anni" },
    ...PAIRED("anni", [MET("anni", "Anneliese Brandt"), ["anni", "\"Mr. Vance. We are paired for round two.\" She closes the booklet on her pen to keep the page. \"I should tell you now that I intend not to hesitate.\""]]),
    { when: (s)=>!!s.flags["pl1_anni_seen"], jump: "again" },
    N("On the back bench of Dome 1 {anni} sits with a rule booklet open on her knee, writing in the margin in small red letters. Her jacket hangs from her shoulders as if from a hanger."),
    LEARN("anni_2"),
    { when: UN("anni"), say: "anni", alias: AL.anni, text: "\"Anneliese Brandt. Anni. Spectral Tower, Auxiliary, judging track.\" Crisp. \"You are the Wildcard. You finished first. I noted it.\"" },
    Object.assign(TELL("anni", "rowan_x_fast_deck"), { when: UN("anni") }),
    Object.assign(LEARN("anni_x_judging_track"), { when: UN("anni") }),
    MET("anni", "Anneliese Brandt"),
    { say: "anni", text: (s) => "\"I lost to " + (MT(s, "inya") ? "Miss Bell" : "the girl with the bunny clip") + ". I cited paragraph three-four at her, correctly, and she did not do the thing it forbids, also correctly. It was a very orderly defeat.\"" },
    LEARN("anni_x_placement_r1", "inya_x_placement_r1", "anni_habit"),
    { say: "anni", text: "\"I am writing down the ruling I hesitated over. In my own game. It is not an infraction, but it ought to be.\"" },
    LEARN("anni_x_hesitation"),
    { flag: "pl1_anni_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "anni", text: "\"Paragraph four-two, Mr. Vance. Formerly four-three. Nobody announced it.\"" },
    LEARN("anni_4"),
    { time: 1 }
  ]
});

scene("pl1_ed", {
  steps: [
    PL_OUT,
    { show: "ed" },
    { when: (s)=>!!s.flags["pl1_ed_seen"], jump: "again" },
    N("{^ed} is lying flat on his back along the side bench of Dome 2, hat on his chest, staring straight up at the lattice of the roof."),
    { when: UN("ed"), say: "ed", alias: AL.ed, text: "\"Hey! You're the Wildcard! Ed. Ed Venture. Bungalow five. Look up.\"" },
    Object.assign(LEARN("ed_x_dorm"), { when: UN("ed") }),
    MET("ed", "Ed Venture"),
    { say: "ed", text: "\"There's a BIRD in here. There was one in Dome one, too. Or it's the same bird. I think it goes between them.\"" },
    LEARN("ed_x_dome_bird"),
    { say: "ed", text: "\"I could see your table from mine! Your hands were going like —\" He does it, both hands, a whole-body tremor. \"— and then you played like a machine. A shaky machine. It was great. You were done before I'd drawn my sixth card.\"" },
    TELL("ed", "rowan_x_hands_shake", "rowan_x_fast_deck"),
    { choice: [
      { text: "\"How did your game go?\"", steps: [
        ME("\"How did your game go?\""),
        { say: "ed", text: "\"Crowe won. I think. He said he won, and he seemed like he'd know. I was watching the bird.\"" },
        LEARN("ed_x_placement_r1", "tobias_x_placement_r1"),
        { say: "ed", text: "\"There's always another round, right? That's the whole thing about rounds.\"" } ] },
      { text: "Lie down on the bench and look for the bird.", steps: [
        { text: (s) => { const n = LIVE_IN(s, 1, 2).length; return "You lie down on the bench beside him. The lattice goes up and up, cream and sky-blue. " + (n ? "Below it the dome murmurs: " + GAMES(n) + " still going, cards on felt, somebody's chair." : "Below it the dome is nearly quiet now: empty tables, a floor judge's pen, somebody's chair."); } },
        { text: "Then something small and brown crosses a triangle of light, and is gone." },
        { say: "ed", text: "\"SEE?\"" },
        AFF("ed", 2, "Looked for the bird"),
        { flag: "pl_ed_bird" } ] },
      { text: "\"Do my hands really look like that?\"", steps: [
        ME("\"Do my hands really look like that?\""),
        { say: "ed", text: "\"Kind of? But then they stop. Like a dog that's finished barking.\" He thinks about it. \"That's a compliment. I like dogs.\"" } ] }
    ] },
    { flag: "pl1_ed_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "ed", text: "\"No bird yet. It's shy. Or it's in the other dome. Keep your eyes open.\"" },
    { time: 1 }
  ]
});

scene("pl1_tobias", {
  steps: [
    PL_OUT,
    { show: "tobias" },
    ...PAIRED("tobias", [MET("tobias", "Tobias Crowe"), ["tobias", "\"Crowe. Tobias. Board's got us together, yeah?\" He does not get up. \"Round two. Sid's dead keen.\""], LEARN("tobias_deck")]),
    { when: (s)=>!!s.flags["pl1_tobias_seen"], jump: "again" },
    N("{^tobias} sits on the low wall beside a heap of other people's bags, hood up under his jacket, watching them the way a dog watches a gate."),
    LEARN("tobias_x_back_to_wall"),
    { when: UN("tobias"), say: "tobias", alias: AL.tobias, text: "\"Crowe. Tobias. Bungalow six.\"" },
    Object.assign(LEARN("tobias_x_dorm"), { when: UN("tobias") }),
    MET("tobias", "Tobias Crowe"),
    { say: "tobias", text: "\"Watching the bags.\" He does not get up. \"Rare lot and the Tower leave them on the grass like nobody's ever been skint.\"" },
    LEARN("tobias_x_watches_bags", "tobias_dislike_1"),
    { choice: [
      { text: "\"Watching them for whom?\"", steps: [
        ME("\"Watching them for whom?\""),
        { say: "tobias", text: "\"For them.\" A long look. \"Somebody should. Ain't going to be them.\"" } ] },
      { text: "\"How did your first go?\"", steps: [
        ME("\"How did your first go?\""),
        { say: "tobias", text: "\"Beat a bloke in a cowboy hat. He was looking at the ceiling half the game.\" A shrug. \"Felt like robbing a church.\"" }, LEARN("tobias_x_placement_r1", "ed_x_placement_r1", "ed_x_dome_bird") ] }
    ] },
    { flag: "pl1_tobias_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "tobias", text: "\"Still watching. Ain't nobody nicked anything. Yet.\"" },
    { time: 1 }
  ]
});

scene("pl1_ashton", {
  steps: [
    PL_OUT,
    { show: "ashton" },
    { when: (s)=>!!s.flags["pl1_ashton_seen"], jump: "again" },
    { text: "A tall boy with violet hair is walking a short line up and down the grass as if it were a drawing room, a rose in his lapel, squaring a deck that has been square for some time." },
    LEARN("ashton_1"),
    { when: UN("ashton"), say: "ashton", alias: AL.ashton, text: "\"The Wildcard! Ashton Beaumont-Lyle. You'll know the name. If you don't, nobody does.\"" },
    { when: (s)=>!!s.flags["met_ashton"], say: "ashton", text: "\"Vance! Rescue me. I am between rounds, and between rounds is a very long corridor.\"" },
    MET("ashton", "Ashton Beaumont-Lyle"),
    { say: "ashton", text: "\"Eleven turns, and now I wait like everybody else for the slowest table on the island. Swiss is a democracy, Vance. It moves at the speed of its most thoughtful citizen.\"" },
    { say: "ashton", text: (s) => "\"And the draw paired me with Miss Montclair.\" His eyes go, for less than a second, to " + (MT(s, "jessica") ? "Jessica" : "a girl with golden curls") + " across the lawn. \"She won. Eleven turns. She was gracious about it, which was the worst part.\"" },
    REL("ashton", "jessica"),
    LEARN("ashton_x_placement_r1", "jessica_x_placement_r1", "ashton_x_eyes_jessica"),
    { choice: [
      { text: "\"The draw has a sense of humor.\"", steps: [
        ME("\"The draw has a sense of humor.\""),
        { say: "ashton", text: "\"The draw has a sense of theater. I respect it. I resent it, but I respect it.\"" } ] },
      { text: "\"Did you see any of the cards at all?\"", when: (s)=>!s.flags["isle_ashton_done"], steps: [
        ME("\"Did you see any of the cards at all?\""),
        { say: "ashton", text: "\"I held several.\" A rueful look at the deck. \"No. I looked at the face. Every turn. I knew I would, and I sat down anyway.\"" },
        LEARN("ashton_x_eyes_jessica") ] },
      { text: "\"Look at the cards, not the faces.\"", when: (s)=>!!s.flags["isle_ashton_done"], steps: [
        ME("\"Look at the cards, not the faces.\""),
        { say: "ashton", text: "\"Somebody wise said that.\" A slow, delighted smile. \"Clearly unbearable.\" Then, quieter: \"I looked at the face. Every turn. I knew I would.\"" },
        LEARN("ashton_x_eyes_jessica"),
        AFF("ashton", 1, "Gave him back his own advice") ] },
      { text: "Leave him walking his line." }
    ] },
    { flag: "pl1_ashton_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "ashton", text: "\"Still in the corridor, Vance. The carpet is lovely. The doors are all shut.\"" },
    { time: 1 }
  ]
});

scene("pl1_jessica", {
  steps: [
    PL_OUT,
    { show: "jessica" },
    ...PAIRED("jessica", [MET("jessica", "Jessica Montclair"), ["jessica", "\"And the board has paired us, Mr. Vance. Round two.\" A small, finished smile. \"I had rather hoped it would. I read it before I read anything else.\""]]),
    { when: (s)=>!!s.flags["pl1_jessica_seen"], jump: "again" },
    { text: "A girl with long golden curls sits on a folding chair in the shade with a leather casket on her knee, watching the dome doors with the patience of somebody who was taught that watching is a skill." },
    LEARN("jessica_1"),
    { when: UN("jessica"), say: "jessica", alias: AL.jessica, text: "\"Mr. Vance. Jessica Montclair. Spectral Tower, Auxiliary track.\"" },
    Object.assign(LEARN("jessica_x_spectral"), { when: UN("jessica") }),
    MET("jessica", "Jessica Montclair"),
    { say: "jessica", text: "\"I am one and nothing. I beat Mr. Beaumont-Lyle in eleven turns, and he thanked me as if I had passed him the salt.\"" },
    LEARN("jessica_x_placement_r1", "ashton_x_placement_r1"),
    { say: "jessica", text: "\"You will hear that I enjoyed it. I did not. Not very much.\"" },
    LEARN("jessica_x_ashton"),
    { choice: [
      { text: "\"How's the loudspeaker?\"", when: (s)=>!!s.flags["isle_jessica_done"], steps: [
        ME("\"How's the loudspeaker?\""),
        { say: "jessica", text: "\"Unrepentant.\"" },
        { text: "Inside a dome somebody plays a card, and the loudspeaker, in the voice of a very happy second-year, shouts: \"UN-BELIEVABLE!\"" },
        { say: "jessica", text: "\"You see.\"" } ] },
      { text: "\"Is it always this loud out here?\"", when: (s)=>!s.flags["isle_jessica_done"], steps: [
        ME("\"Is it always this loud out here?\""),
        { say: "jessica", text: "\"There is a loudspeaker on every dome, and it is unrepentant.\"" },
        { text: "Inside a dome somebody plays a card, and the loudspeaker, in the voice of a very happy second-year, shouts: \"UN-BELIEVABLE!\"" },
        { say: "jessica", text: "\"You see.\"" } ] },
      { text: "\"Good luck in round two.\"", steps: [
        ME("\"Good luck in round two.\""),
        { say: "jessica", text: "\"Thank you. I shall try not to need it.\"" } ] }
    ] },
    { flag: "pl1_jessica_seen" },
    { time: 2 },
    { end: true },
    { label: "again" },
    { say: "jessica", text: "\"Still waiting, Mr. Vance. It is a skill. I am practicing it.\"" },
    { time: 1 }
  ]
});

scene("pl1_fiona", {
  steps: [
    PL_OUT,
    { show: "fiona" },
    ...PAIRED("fiona", [MET("fiona", "Fiona Blackwood"), ["fiona", "\"Mr. Vance. The board has chosen us for each other. I approve of the board.\""]]),
    { when: (s)=>!!s.flags["pl1_fiona_seen"], jump: "again" },
    N("In the deepest shade on the lawn {fiona} is standing perfectly still, which on a day this hot is a kind of performance."),
    { when: UN("fiona"), say: "fiona", alias: AL.fiona, text: "\"Fiona Blackwood.\" Low and slow, as if reading it off a stone. \"You are the Wildcard. You finished before the rest of us had finished our first breath.\"" },
    Object.assign(TELL("fiona", "rowan_x_fast_deck"), { when: UN("fiona") }),
    Object.assign(LEARN("fiona_1"), { when: UN("fiona") }),
    MET("fiona", "Fiona Blackwood"),
    { say: "fiona", text: (s) => "\"My first was " + (MT(s, "sammy") ? "Mr. Counts" : "a boy in a long coat") + ". He thanked me for beating him.\" She lets that stand a moment in the sun, where it looks uncomfortable. \"I have never been thanked for a funeral before. I found I rather liked it.\"" },
    FEEL("fiona", "sammy", 1, "He thanked her for beating him, and she rather liked it"),
    LEARN("fiona_x_placement_r1", "sammy_x_placement_r1", "fiona_habit"),
    { choice: [
      { text: "\"That's Sammy. He'll follow you around now.\"", when: (s)=>!!s.flags["met_sammy"], steps: [
        ME("\"That's Sammy. He'll follow you around now.\""),
        TELL("fiona", "sammy_x_admires_fiona"),
        { say: "fiona", text: "\"Then he will need a better coat.\"" } ] },
      { text: "\"Is it hot, in all that lace?\"", steps: [
        ME("\"Is it hot, in all that lace?\""),
        { say: "fiona", text: "\"Unbearably.\" For one second her voice is entirely ordinary. Then the other one comes back. \"The dead do not complain.\"" }, LEARN("fiona_x_voice_act", "fiona_dislike_5") ] }
    ] },
    { flag: "pl1_fiona_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "fiona", text: "\"I am still standing in the shade, Mr. Vance. The shade is standing in me.\"" },
    { time: 1 }
  ]
});

scene("pl1_sammy", {
  steps: [
    PL_OUT,
    { show: "sammy" },
    ...PAIRED("sammy", [MET("sammy", "Sammy Counts"), ["sammy", "\"We're paired.\" Low and slow. Then, in a quite different voice: \"Round two. Me and you. I've been practicing a face.\""], LEARN("sammy_x_practices_ominous")]),
    { when: (s)=>!!s.flags["pl1_sammy_seen"], jump: "again" },
    N("A few yards from {fiona}, {sammy} is standing in the edge of the same patch of shade, very straight, as if he had been allowed in on a trial basis."),
    LEARN("sammy_x_admires_fiona"),
    { when: UN("sammy"), say: "sammy", alias: AL.sammy, text: "\"Sammy Counts.\" Low and slow. Then, in a quite different voice: \"I lost to Fiona Blackwood. In round ONE. She said 'how fitting'. At me.\"" },
    Object.assign(LEARN("sammy_x_placement_r1", "fiona_x_placement_r1", "sammy_x_voice_act"), { when: UN("sammy") }),
    { when: (s)=>!!s.flags["met_sammy"], say: "sammy", text: "\"I lost to Fiona Blackwood.\" In his ordinary voice, soft and flat-voweled. \"In round ONE. She said 'how fitting'. At me.\"" },
    Object.assign(LEARN("sammy_x_placement_r1", "fiona_x_placement_r1", "sammy_x_voice_act"), { when: (s)=>!!s.flags["met_sammy"] }),
    MET("sammy", "Sammy Counts"),
    { choice: [
      { text: "\"Congratulations?\"", steps: [
        ME("\"Congratulations?\""),
        { say: "sammy", text: "\"THANK you. Nobody else gets it.\"" } ] },
      { text: "\"You know she's just a person, right?\"", steps: [
        ME("\"You know she's just a person, right?\""),
        { say: "sammy", text: "\"…Don't ruin it.\"" } ] }
    ] },
    { flag: "pl1_sammy_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "sammy", text: "\"I'm practicing standing in shade ominously.\" He is standing in it very correctly." },
    LEARN("sammy_x_practices_ominous"),
    { time: 1 }
  ]
});

scene("pl1_maisie", {
  steps: [
    PL_OUT,
    { show: "maisie" },
    { when: (s)=>!!s.flags["pl1_maisie_seen"], jump: "again" },
    N("{^maisie} is kneeling in the grass with the cover off a junction box at the foot of Dome 2, her welding goggles pushed up into her hair."),
    LEARN("maisie_2"),
    { when: UN("maisie"), say: "maisie", alias: AL.maisie, text: "\"Ey up. Maisie. Bungalow four. Pass us that, love.\" You pass her that." },
    Object.assign(LEARN("maisie_x_dorm", "maisie_x_ta_love"), { when: UN("maisie") }),
    { when: (s)=>!!s.flags["met_maisie"], say: "maisie", text: "\"Ey up, love. Pass us that.\" You pass her that." },
    MET("maisie", "Maisie Voltage"),
    { say: "maisie", text: (s) => "\"Lost to " + (MT(s, "branden") ? "Branden" : "a ten-year-old from the Tower") + " in nine turns. Nine! Me robots never got off the credit.\" She laughs. \"Proper little player, him. Asked me what 'ta' meant, and then what 'love' meant, and then whether I'd play him again.\"" },
    FEEL("maisie", "branden", 1, "He beat her in nine turns and asked her for another game"),
    LEARN("maisie_x_placement_r1", "branden_x_placement_r1", "maisie_4"),
    { say: "maisie", text: "\"This one's humming flat, by the way. I told 'em this morning. Nobody listens to the girl in overalls till the lights go.\"" },
    LEARN("maisie_x_humming_box"),
    { flag: "pl1_maisie_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "maisie", text: "\"Still humming flat. I've given up telling it.\"" },
    { time: 1 }
  ]
});

// ══ PAUSE 2: die übrigen spielen Runde 2 ══
const R2T = [
  ["nathan-pippa", 2, 3, 7, [N("{^nathan} is playing {pippa}, who has had to hand her camera to the judge's desk again and keeps looking at it. {^nathan} keeps looking at it too, out of solidarity.", { when: (s) => !!s.flags["plw1_pippa-victoria"] || !!s.flags["pla1_pippa-victoria"] }),
      N("{^nathan} is playing {pippa}, who has had to hand her camera in at the judge's desk for the game and keeps looking at it. {^nathan} keeps looking at it too, out of solidarity.", { when: (s) => !(s.flags["plw1_pippa-victoria"] || s.flags["pla1_pippa-victoria"]) }),
      ["nathan", "\"It's FINE. It's right THERE. I can see it from here!\""], ["pippa", "\"I know. Thank you. Your turn.\""], LEARN("pippa_x_camera")],
    "{^pippa} has waved at her camera. So, a moment later, has {nathan}."],
  ["baylee-eloise", 2, 9, 7, ["{^baylee} has folded himself into the chair opposite {eloise}. She tells him the color of every card she plays, and he listens as if colors were weather.",
      ["eloise", "\"That one's the blue of the sea just before it rains.\""], ["baylee", "\"…Yup.\" A long pause. \"Seen that.\""], LEARN("eloise_habit", "baylee_x_yup")],
    "{^eloise} is still naming colors. {^baylee} is still listening to every one."],
  ["inya-rana", 2, 21, 7, ["{^inya} and {rana} play fast, both of them, elbows in, like two people trying to finish an argument before a bell.",
      "On turn seven {rana}'s hand stops above the board. You can see her see it. The hand does not move.", ["inya", "\"Your turn,\" {inya} says. Not unkindly."], WITNESS(["inya"], "rana_x_hand_froze"), LEARN("rana_x_hand_froze")],
    "{^rana}'s hand is still above the board."],
  ["cas-victoria", 2, 27, 7, ["{^cas} is playing {victoria}, whose hands lie very still on the felt. A very tall third-year in a cardigan crouches at the table's edge to give a ruling, so that nobody is being loomed over.",
      "{^cas} is commentating his own game. You can tell because his lips never stop moving, and every time the judge glances up they stop, and then start again.",
      ["cas", "\"…and he goes to the Hero, folks, bold, BOLD —\""], ["victoria", "\"Mr. Abernathy. You are narrating again.\""], ["cas", "\"…The box apologizes.\""], LEARN("cas_1", "cas_x_the_box")],
    "{^victoria} plays with perfect calm, makes no mistake you can see, and is losing anyway, as if she had kindly agreed to it in advance."],
  ["dmitri-tomi", 2, 3, 13, ["{^dmitri} plays with his eyes half shut. {^tomi} plays his borrowed deck with his own binder open on his knee, and apologizes to the binder at intervals.",
      ["tomi", "\"Sorry. Not you. Him.\""], ["dmitri", "\"Lethal.\" A yawn. \"Sorry. That was the yawn, not the lethal. The lethal is next turn.\""], LEARN("tomi_deck")],
    "{^tomi} is apologizing to his binder again."],
  ["junho-rafa", 2, 9, 13, ["{^junho} plays with his tablet face-down beside him, which visibly costs him. {^rafa} is not thinking about rice this time. It is not helping.", LEARN("junho_x_notes_games")],
    "{^junho} has turned the tablet face-up again. Just to check something, his face says."],
  ["mikoto-marit", 2, 15, 13, ["{^mikoto} apologizes all the way to {marit}'s Hero. {^marit} receives each apology as if it were a rose thrown onto a stage.",
      ["marit", "\"*ALAS!*\""], "Two tables away a floor judge drops her pen.", LEARN("mikoto_x_apologizes", "marit_habit")],
    "{^marit} has said ALAS again. The floor judge is holding her pen with both hands."],
  ["sunny-leona", 2, 21, 13, ["{^sunny} plays as she swims, straight at the far wall. {^leona} is playing {sunny}'s own cards back at her, mildly, and {sunny} is laughing about it.",
      ["sunny", "\"That's MINE!\""], ["leona", "\"For a turn.\""], LEARN("leona_2")],
    "{^sunny} has her card back. She is still laughing."],
  ["eberhart-freddie", 1, 9, 7, ["{^freddie} plays humming, as if the table were a pool. {^eberhart} plays as if on parade, and bows to her before every attack.",
      ["freddie", "\"Ooh, he bowed. Did you see? He BOWED.\""], LEARN("eberhart_2")],
    "{^eberhart} has bowed again. {^freddie} has bowed back, sitting down, which is harder."],
  ["magnus-ashton", 1, 21, 7, ["{^ashton} plays {magnus}, and this time he looks at the cards. {^magnus} logs every one of his turns on the tablet under the table.",
      ["ashton", "\"Do you log my good turns too, Prospero?\""], ["magnus", "\"I log all of them. The good ones are a short list.\""], LEARN("magnus_x_logs")],
    "{^ashton} is still looking at the cards. It does not seem to be helping."],
  ["branden-jessica", 1, 3, 13, ["{^branden} is playing {jessica} standing up, and explaining each of his turns to her as he makes it.",
      ["branden", "\"— and THAT means you can't —\""], ["jessica", "\"How lovely.\" It is, unmistakably, the dry one of its meanings."], LEARN("branden_x_plays_standing", "jessica_habit")],
    "{^branden} is still explaining. {^jessica} is still letting him."],
  ["branden-fiona", 1, 3, 13, ["{^branden} is playing {fiona} standing up, and explaining each of his turns to her as he makes it.",
      ["fiona", "\"You are very loud, for a demon.\""], ["branden", "\"I'm not a DEMON, I'm TEN!\""], LEARN("branden_x_ten", "branden_x_plays_standing", "fiona_deck")],
    "{^branden} is still explaining. {^fiona} is still enduring it, like a cathedral."],
];
for (const [key, , , , full, short] of R2T) { const [a, b] = key.split("-"); WATCH("plw2_" + key, a, b, full, short); }
scene("plw2_georgie-gideon", { steps: [
  { show: ["georgie", "gideon"], for: 3 }, WATCHED("georgie", "gideon"),
  { when: (s)=>!!s.flags["plw2_georgie-gideon"], jump: "again" },
  N("Dome 1 is quieter than yours. At the center table {georgie} has the green plush dragon on the left edge of the felt again. Opposite her, {gideon} plays with exquisite manners, and is losing.", { when: (s) => !!s.flags["plw1_georgie-magnus"] }),
  N("Dome 1 is quieter than yours. At the center table {georgie} has set a green plush dragon on the left edge of the felt. Opposite her, {gideon} plays with exquisite manners, and is losing.", { when: (s) => !(s.flags["plw1_georgie-magnus"]) }),
  LEARN("georgie_2", "gideon_1"),
  ...BENCH,
  { text: "At a table the hesitation goes out of her entirely. She speaks in short, exact game language, and every word is a decision someone else will have to live with." },
  N("{^gideon} looks at the board for a while, and then, very courteously, at the roof."),
  LEARN("georgie_x_table"),
  { flag: "plw2_georgie-gideon" }, { time: 6 }, { end: true },
  { label: "again" }, ...BENCH, N("{^gideon} is still losing with exquisite manners."), { talk: true, time: 1 } ] });

AFTER("pla2_junho-rafa", { show: ["junho", "rafa"],
  full: ["At the back of Dome 2 {junho} is going over the game on his tablet, turn by turn, for {rafa}, who is listening with the patience of a man waiting for water to boil.",
    ["junho", "\"Here. Turn five. You could have —\""], ["rafa", "\"I know.\" Cheerfully. \"I was thinking about rice. I'm not now. Too late.\""], LEARN("junho_x_placement_r2", "rafa_x_placement_r2", "junho_8", "junho_x_notes_games")],
  short: ["rafa", "\"He's on turn eight now. I've stopped him twice. He starts again.\""] });
AFTER("pla2_mikoto-marit", { show: ["marit", "mikoto"],
  full: ["{^marit} has her arm round {mikoto}'s shoulders, which he is enduring with a look of terrified gratitude.",
    ["marit", "\"Act TWO! In which our heroine is *APOLOGIZED* to death!\""],
    ["mikoto", "\"I'm so sorry.\""], ["marit", "\"*THAT'S* the line!\" Ordinary, for a second: \"He's lovely. Don't tell him I said.\""], FEEL("mikoto", "marit", 1, "She threw an arm round him after he beat her, and called it the line"), FEEL("marit", "mikoto", 1, "He apologized her to death and she found him lovely"), LEARN("mikoto_x_placement_r2", "marit_x_placement_r2")],
  short: ["mikoto", "\"She called me a worthy foe. Nobody's ever called me a foe.\""] });
AFTER("pla2_cas-victoria", { show: ["cas", "victoria"],
  full: ["{^cas} has his microphone back on and is giving the game a post-match review to the wall of Dome 2. {^victoria} stands beside him with the parasol open, though they are indoors.",
    ["victoria", "\"Thank you. That was very thorough.\""],
    ["cas", "\"The box accepts the compliment.\" Off air, quietly: \"She didn't make one mistake. I just made fewer by the end.\""], LEARN("cas_x_placement_r2", "victoria_x_placement_r2", "cas_x_the_box", "cas_7")],
  short: ["cas", "\"And we go to the replay. In my head. Continuously.\""] });

// Pause 2: Einzelne
scene("pl2_rana", {
  steps: [
    PL_OUT,
    { when: (s)=>!!s.flags["pl2_rana_done"], jump: "again" },
    { when: GEO_LIVE, show: ["georgie", "gideon"] },
    { when: GEO_LIVE, text: (s) => "Rana is on the side bench of Dome 1 with her knees drawn up, watching " + NM(s, "georgie") + " take apart " + NM(s, "gideon") + ". She is biting her nails, steadily, down to the quick." },
    { when: (s)=>!GEO_LIVE(s), text: "Rana is on the side bench of Dome 1 with her knees drawn up, watching the last tables. She is biting her nails, steadily, down to the quick." },
    { think: "She didn't touch them once at our table. Not once." },
    NOTE("rana", "Bites her nails during other people's games, not her own."),
    LEARN("rana_3"),
    { say: "rana", text: "\"Bell beat me.\" She does not take her eyes off the tables. \"Round two. I had her. Turn seven, it was on the board, three different ways.\"" },
    LEARN("rana_x_placement_r2", "inya_x_placement_r2", "rana_x_hand_froze"),
    { say: "rana", text: "\"My hand just stopped.\" A flat little pause. \"Like it does. Don't look at me like that.\"" },
    LEARN("rana_x_freezes"),
    { choice: [
      { text: "Hold up your own hand. It is shaking.", steps: [
        { text: "You hold it out between you, palm down. It shakes, small and fine and ugly, the way it has shaken all day." },
        TELL("rana", "rowan_x_hands_shake"),
        { text: "She looks at it. Really looks, the way she looked at the board." },
        { say: "rana", text: "\"…At least yours does it before.\" Very quietly. \"Mine waits till it matters.\"" },
        LEARN("rana_x_freezes"),
        AFF("rana", 2, "Showed her his hands"),
        { flag: "pl_rana_hands" } ] },
      { text: "\"What stops it?\"", steps: [
        ME("\"What stops it?\""),
        { say: "rana", text: "\"If I knew that, I'd still have a blue collar.\"" },
        LEARN("rana_x_was_rare"),
        { text: "She goes back to her nails." } ] },
      { text: "Sit down beside her and watch.", steps: [
        { text: "You sit. Across the dome somebody plays a card, and somebody else puts their head in their hands, very quietly." },
        { say: "rana", text: (s) => "\"Watch the kid.\" Rana nods at " + NM(s, "georgie") + ", barely. \"She doesn't stop. She says sorry, and she doesn't stop.\"" },
        LEARN("rana_x_respects_georgie", "georgie_habit"),
        AFF("rana", 1, "Watched without talking") ] }
    ] },
    { when: (s)=>!!s.flags["pl_locust_zeynep"] && !s.flags["pl_locust_back"], say: "rana", text: "\"Zeynep gave me my Locust back. Said you found it.\" She bites the side of her thumb. \"…Don't make it a thing.\"" },
    Object.assign(AFF("rana", 1, "Found her Locust"), { when: (s)=>!!s.flags["pl_locust_zeynep"] && !s.flags["pl_locust_back"] }),
    { when: (s)=>!!s.flags["pl_locust_zeynep"], flag: "pl_locust_back" },
    { show: "santangel" },
    { text: "In the doorway, for exactly as long as it takes somebody at the center table to win, there is a man in a black turtleneck, turning a ring on his right hand. Then there isn't." },
    LEARN("santangel_3"),
    { text: "Rana has gone very still." },
    { say: "rana", text: "\"Don't,\" she says, \"say his name in here.\"" },
    LEARN("rana_dislike_4"),
    { flag: "pl2_rana_done" },
    { time: 5 },
    { end: true },
    { label: "again" },
    { text: "Rana is still on the side bench, still watching somebody else's game, still biting her nails." },
    { say: "rana", text: "\"Go and win something. One of us should.\"" },
    { time: 1 }
  ]
});

scene("pl2_inya", {
  steps: [
    PL_OUT,
    { show: "inya" },
    { when: (s)=>!!s.flags["pl2_inya_seen"], jump: "again" },
    N("{^inya} is sitting on the ground with her back against the wall of Dome 1, a notebook on her knee, writing nothing in it."),
    { when: UN("inya"), say: "inya", alias: AL.inya, text: "\"Inya. Bell. Bungalow three.\"" },
    Object.assign(LEARN("inya_x_bungalow3"), { when: UN("inya") }),
    MET("inya", "Inya Bell"),
    { say: "inya", text: "\"Two and oh. First table done, after yours.\" Quietly. \"Rana had me on turn seven. She saw it. I watched her see it. Her hand didn't move.\"" },
    WITNESS(["inya"], "rana_x_hand_froze"),
    LEARN("inya_x_placement_r1", "inya_x_placement_r2", "rana_x_placement_r2", "rana_x_hand_froze"),
    { say: "inya", text: "\"I don't know why. I'm going to find out. Slowly. Through a sheet.\"" },
    LEARN("rana_x_hung_sheet"),
    { flag: "pl2_inya_seen" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { say: "inya", text: "\"I'm not writing anything. There's nothing to write when you win. That's the trouble with winning.\"" },
    { time: 1 }
  ]
});

scene("pl2_nathan", {
  steps: [
    PL_OUT,
    { show: "nathan" },
    { when: (s)=>!!s.flags["pl2_nathan_done"], jump: "again" },
    { say: "nathan", text: "\"TWO AND OH! Me! The camera girl from Rare Hall! She kept waving at her camera, so I kept waving at it too, and I STILL won! Is that sportsmanship? I think that's sportsmanship!\"" },
    LEARN("nathan_x_placement_r2", "pippa_x_placement_r2", "pippa_x_camera"),
    { when: (s)=>!PL_POSTED(s, 3), say: "nathan", text: "\"And nobody knows who's next. Zeynep's got the face on again. I asked her twice. She stamped me twice.\" Both hands now say RECORDED." },
    { when: (s)=>PL_POSTED(s, 3) && Y3(s) === "nathan", say: "nathan", text: "\"And it's US! Roommate derby! The feature table! I've told everybody! Baylee was going to sit in the middle of the bench so it's fair, and now he's got his OWN game! He says he'll listen!\"" },
    Object.assign(TELL("nathan", "rowan_x_placement_r2"), { when: (s)=>PL_POSTED(s, 3) && Y3(s) === "nathan" }),
    { when: (s)=>PL_POSTED(s, 3) && Y3(s) === "nathan", think: "Of course it's Nathan." },
    { when: (s)=>PL_POSTED(s, 3) && Y3(s) === "baylee", say: "nathan", text: "\"And you've got BAYLEE! Ha! Good luck! He's a mountain! I've got Bell, which is also bad, but differently!\"" },
    Object.assign(TELL("nathan", "rowan_x_placement_r2"), { when: (s)=>PL_POSTED(s, 3) && Y3(s) === "baylee" }),
    { when: (s)=>PL_POSTED(s, 3) && Y3(s) !== "nathan" && Y3(s) !== "baylee", say: "nathan", text: "\"And I've got Bell! The bunny clip! She looked at me across the lawn like I was a wardrobe she was going to move!\"" },
    { when: (s)=>W2(s) === 1, say: "nathan", text: "\"And you're one and one, which is the middle, which is FINE. Mama Odalys says the middle of the pot's where the flavor is!\"" },
    Object.assign(TELL("nathan", "rowan_x_placement_r2"), { when: (s)=>W2(s) === 1 }),
    { when: (s)=>W2(s) === 0, say: "nathan", text: "\"And you're — okay, that's the bottom. But the bottom's the bit you bounce off! Physics!\"" },
    Object.assign(TELL("nathan", "rowan_x_placement_r2"), { when: (s)=>W2(s) === 0 }),
    { choice: [
      { text: "\"Well played, Nathan. Really.\"", steps: [
        ME("\"Well played, Nathan. Really.\""),
        { say: "nathan", text: "\"…Yeah?\"" },
        { text: "For a second he isn't loud at all. Then he is again, all at once, as if he had caught himself standing somewhere without a coat." },
        { say: "nathan", text: "\"ANYWAY.\"" },
        AFF("nathan", 1, "Meant it") ] },
      { text: "\"Did you sign Hedda's petition?\"", steps: [
        ME("\"Did you sign Hedda's petition?\""),
        { say: "nathan", text: "\"I signed it TWICE. I think she's right. I AM too loud.\" A pause. \"…In a good way.\"" }, LEARN("nathan_x_signed_petition", "nathan_1") ] }
    ] },
    { flag: "pl2_nathan_done" },
    { time: 3 },
    { end: true },
    { label: "again" },
    { when: (s)=>PL_POSTED(s, 3) && Y3(s) === "nathan", say: "nathan", text: "\"Roommate derby! Don't jinx it! Don't LOOK at me!\"" },
    { when: (s)=>!(PL_POSTED(s, 3) && Y3(s) === "nathan"), say: "nathan", text: "\"Still two and oh! Don't jinx it! Don't LOOK at it!\"" },
    { time: 1 }
  ]
});

scene("pl2_baylee", {
  steps: [
    PL_OUT,
    { show: "baylee" },
    N("{^baylee} is sitting on the grass with his back against the curve of Dome 2, hat tipped forward, perfectly still."),
    { say: "baylee", text: "\"Hey.\"" },
    { say: "baylee", text: "\"Two and oh.\" A long pause. \"Lafayette girl told me the color of every card. Didn't think I'd win, after that.\"" },
    LEARN("baylee_x_placement_r2", "eloise_x_placement_r2", "eloise_habit"),
    { when: (s)=>PL_POSTED(s, 3) && Y3(s) === "baylee", say: "baylee", text: "\"Us, then.\" A longer pause. \"…Good.\"" },
    { when: (s)=>PL_POSTED(s, 3) && Y3(s) === "nathan", say: "baylee", text: "\"Nathan had me down for the middle of the bench. So it's fair.\" He thinks about that for a while. \"Got my own table. Suits me. I'll hear it.\"" },
    Object.assign(LEARN("baylee_dislike_1"), { when: (s)=>PL_POSTED(s, 3) && Y3(s) === "nathan" }),
    { when: (s)=>W2(s) < 2, say: "baylee", text: "\"Last one counts the same as the first.\" He says it as if he had read it somewhere, and agreed with it." },
    { choice: [
      { text: "Sit down next to him.", steps: [
        { text: (s) => { const n = LIVE_IN(s, 2, 2).length; return "You sit. The dome is warm against your back. " + (n ? "Inside it, " + WORDS(n) + (n === 1 ? " table murmurs" : " tables murmur") + "." : "Inside it, nothing murmurs at all any more.") + " Neither of you says anything for a while, and it is the best conversation you have had all day."; } },
        LEARN("baylee_like_1"),
        AFF("baylee", 1, "Sat a while") ] },
      { text: "Leave him be." }
    ] },
    { time: 3 }
  ]
});

scene("pl2_tomi", {
  steps: [
    PL_OUT,
    { show: "tomi" },
    N("{^tomi} is back on his crate by the board. The binder has acquired a second binder.", { when: (s) => !!s.flags["pl1_tomi_seen"] }),
    N("{^tomi} has set up shop on an upturned crate beside the results board, two binders open on his knees, pencil behind one ear.", { when: (s) => !(s.flags["pl1_tomi_seen"]) }),
    { say: "tomi", text: "\"Oh and two, me. I'm a rounding error. But the BOOK, Wildcard. The book is having the day of its life.\"" },
    TELL("tomi", "rowan_x_placement_r1", "rowan_x_placement_r2"),
    LEARN("tomi_x_placement_r2", "dmitri_x_placement_r2", "tomi_2"),
    { choice: [
      { text: "\"Standings?\"", steps: [
        ME("\"Standings?\""),
        { say: "tomi", text: (s) => { const a = PL_IDS.filter(id => id !== "rowan" && PL_WINS(s, id, 1) === 1 && PL_GAME(s, id, 2) && PL_GAME(s, id, 2).won && PL_OVER(s, id, 2)).map(id => SUR[id]);
          const list = a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a.join("");
          return "\"Two and oh, so far: " + (list || "nobody yet") + (W2(s) === 2 ? ". And you, which nobody had at the start of the day except me, in pencil." : ".") + " Volkov beat me, by the way. He yawned on lethal.\""; } },
          LEARN("dmitri_x_placement_r2"),
        { say: "tomi", text: "\"Bell beat Marika on turn eight.\" Quieter. \"Marika had her on seven. Everybody saw it.\"" },
        WITNESS(["tomi"], "rana_x_hand_froze"),
        LEARN("inya_x_placement_r2", "rana_x_placement_r2", "rana_x_hand_froze"),
        { text: "He says it without any patter at all, and he does not write it down." } ] },
      { text: "\"Is Rana all right?\"", steps: [
        ME("\"Is Rana all right?\""),
        { say: "tomi", text: "\"Marika hasn't looked all right once today. She's just good.\" He closes the binder on his pencil. \"Don't tell her I said either.\"" }, LEARN("tomi_x_respects_rana") ] },
      { text: "Leave him to it." }
    ] },
    { time: 2 }
  ]
});

// Rowans Bilanz und Rang (dieselben Zahlen wie PL_RANK/PL_KEYS in 14-14-day1-commons.js)
const PLK = ["placement_rana", "placement_r2", "placement_r3"], PW = (s) => PLK.filter(k => s.duels[k] === "won").length;
const PL_RANKS = { WWW: 108, WWL: 112, WLW: 116, LWW: 120, WLL: 126, LWL: 130, LLW: 134, LLL: 143 };
// Livvie zählt mit: was Runde 3 für Rowans Rang heißt (dieselben Zahlen wie PL_RANK in 14-14-day1-commons.js)
const PL_RANK_IF = (s, won) => PL_RANKS[(R1W(s) ? "W" : "L") + (R2W(s) ? "W" : "L") + (won ? "W" : "L")];
scene("pl2_livvie", {
  steps: [
    PL_OUT,
    { show: "livvie" },
    { text: "On the back bench of Dome 2 a girl with a clipboard is keeping a column of figures for the whole year, both domes, in pencil, with the concentration of somebody balancing a till." },
    { when: UN("livvie"), say: "livvie", alias: AL.livvie, text: "\"Livvie. Thana. Bungalow three. Sorry, I'm in the middle of you.\"" },
    Object.assign(LEARN("livvie_x_dorm"), { when: UN("livvie") }),
    MET("livvie", "Livvie Thana"),
    { say: "livvie", text: "\"One and one, me. I've put it in pencil.\"" },
    LEARN("livvie_x_placement_r1", "livvie_x_placement_r2", "livvie_x_tracks_results"),
    { choice: [
      { text: "\"What does my column say?\"", steps: [
        ME("\"What does my column say?\""),
        { say: "livvie", text: (s) => "\"Win the last and you're about " + PL_RANK_IF(s, true) + ". Lose it and you're about " + PL_RANK_IF(s, false) + ".\" She turns the clipboard so you can see the arithmetic. \"Tiebreaks are your opponents' records. Lose late and it's cheaper.\"" },
        TELL("livvie", "rowan_x_placement_r1", "rowan_x_placement_r2"),
        { say: "livvie", text: "\"Sorry. That was a lot of numbers to say to somebody's face.\"" },
        NOTE("livvie", "Kept a pencil column of every result in both domes at the placements, and worked out your rank before Zeynep did.") ] },
      { text: "\"Why pencil?\"", steps: [
        ME("\"Why pencil?\""),
        { say: "livvie", text: "\"Because ink's for when it's paid.\" She does not look up. \"Nothing's paid till the stamp.\"" }, LEARN("livvie_2") ] }
    ] },
    { time: 3 }
  ]
});

scene("pl2_hedda", {
  steps: [
    PL_OUT,
    { show: "hedda" },
    ...PAIRED("hedda", [["hedda", "\"And we're paired. Last round. I've named it the Pre-Winners' Final. It's on the petition.\""]]),
    { when: UN("hedda"), say: "hedda", alias: AL.hedda, text: "\"Hedda Njord. Petitions. Don't make the face, everybody makes the face.\"" },
    Object.assign(LEARN("hedda_4"), { when: UN("hedda") }),
    MET("hedda", "Hedda Njord"),
    { when: (s)=>X2(s) === "hedda" && R2W(s), say: "hedda", text: "\"The forest regroups. I've regrouped. Look.\" A fresh clipboard. \"Abolition of round three. It's got one signature.\"" },
    Object.assign(LEARN("hedda_4"), { when: (s)=>X2(s) === "hedda" && R2W(s) }),
    { when: (s)=>X2(s) === "hedda" && !R2W(s), say: "hedda", text: "\"We DEFENDED it.\" She is still pink with it. \"Thank you for being the forest's problem. Sincerely. I mean that.\"" },
    Object.assign(LEARN("hedda_deck"), { when: (s)=>X2(s) === "hedda" && !R2W(s) }),
    { when: (s)=>X2(s) !== "hedda", say: "hedda", text: "\"Oh and two! Thana beat me. She apologized in a really reasonable voice, which is the WORST kind.\"" },
    Object.assign(LEARN("hedda_x_placement_r1", "hedda_x_placement_r2", "livvie_x_placement_r2"), { when: (s)=>X2(s) !== "hedda" }),
    { choice: [
      { text: "Sign whatever she's holding.", when: (s)=>!s.flags["pl_hedda_signed2"], steps: [
        { text: "You sign. She reads your signature, upside down, very seriously, as if checking it against a list." },
        TELL("hedda", "rowan_x_signed_hedda_petition"),
        { say: "hedda", text: "\"Solidarity.\"" },
        AFF("hedda", 1, "Signed again"),
        { flag: "pl_hedda_signed2" } ] },
      { text: "\"What happens to the petitions?\"", steps: [
        ME("\"What happens to the petitions?\""),
        { say: "hedda", text: "\"I keep them.\" A pause. \"Somebody has to keep them. That's the part nobody signs up for.\"" }, LEARN("hedda_x_keeps_petitions") ] }
    ] },
    { time: 2 }
  ]
});

scene("pl2_sammy", {
  steps: [
    PL_OUT,
    { show: "sammy" },
    ...PAIRED("sammy", [["sammy", "\"And then there's you. Last round.\" He does a face. It is mostly eyebrows. \"I've been practicing.\""]]),
    N("{^sammy} is standing by the results board, very straight, practicing looking ominous at it."),
    LEARN("sammy_x_practices_ominous"),
    { when: UN("sammy"), say: "sammy", alias: AL.sammy, text: "\"Sammy Counts.\" Low and slow. \"Nobody knows my deck.\"" },
    MET("sammy", "Sammy Counts"),
    { when: (s)=>X2(s) === "sammy" && R2W(s), say: "sammy", text: "\"Well played. Earlier.\" The low voice; then the ordinary one, soft and flat-voweled. \"No, really. I've been thinking about it.\"" },
    { when: (s)=>X2(s) === "sammy" && !R2W(s), say: "sammy", text: "\"I won.\" Still astonished, in his ordinary voice. \"Against you. As foretold.\" He tries the low voice on it, and it doesn't fit." },
    { when: (s)=>X2(s) !== "sammy", say: "sammy", text: "\"Ed Venture beat me. He was looking at the ceiling the WHOLE TIME. I have never felt so unsinister.\"" },
    Object.assign(LEARN("sammy_x_placement_r2", "ed_x_placement_r2", "ed_x_dome_bird"), { when: (s)=>X2(s) !== "sammy" }),
    { say: "sammy", text: "\"Fiona says I stand too straight to be ominous.\" He says it as if it were the best thing anybody has said to him all year." },
    Object.assign(FEEL("sammy", "fiona", 1, "She told him he stands too straight to be ominous"), { when: (s)=>!(s.relLog || []).some(r => r[0] === "sammy" && r[1] === "fiona" && r[3] === "She told him he stands too straight to be ominous") }),
    LEARN("sammy_x_admires_fiona", "sammy_x_voice_act"),
    { time: 2 }
  ]
});

const TRIXIE_LOST = { viktor: "\"I lost to the man with the compass. He drew my bees while he beat them. They looked very cross in the drawing.\"",
  livvie: "\"I lost to Livvie. She apologized for every single turn, and then she won, and apologized for that.\"",
  ed: "\"I lost to Ed. He was looking at the ceiling. There's a bird. Did you know there's a bird?\"",
  maisie: "\"I lost to Maisie! Her robots ran on credit and the credit didn't run out! She said that's never happened before.\"" };
scene("pl2_trixie", {
  steps: [
    PL_OUT,
    { show: "trixie" },
    ...PAIRED("trixie", [["trixie", "\"We're paired! Last round! Sorry in advance! Again!\""]]),
    N("{^trixie} is sitting cross-legged in the clover at the edge of the lawn, explaining something to it."),
    LEARN("trixie_1"),
    { when: UN("trixie"), say: "trixie", alias: AL.trixie, text: "\"Hi! Trixie! Sorry, I'm in the middle of a conversation.\" To the clover: \"Not you. Go on.\"" },
    MET("trixie", "Trixie Hollis"),
    { when: (s)=>X2(s) === "trixie" && R2W(s), say: "trixie", text: "\"You got the queen! It was ever so neat. I've told the bees. They're not upset.\"" },
    Object.assign(LEARN("trixie_1"), { when: (s)=>X2(s) === "trixie" && R2W(s) }),
    { when: (s)=>X2(s) === "trixie" && !R2W(s), say: "trixie", text: "\"I blew you up! Sorry! Buzz, buzz, bang!\" A gap-toothed wince. \"Was it all right? You went a bit pale.\"" },
    Object.assign(LEARN("trixie_deck"), { when: (s)=>X2(s) === "trixie" && !R2W(s) }),
    { when: (s)=>X2(s) !== "trixie", say: "trixie", text: (s) => { const g = PL_GAME(s, "trixie", 2); return (g && TRIXIE_LOST[g.opp]) || "\"I lost! Sorry! Not sorry to you. Sorry generally.\""; } },
    Object.assign(LEARN("trixie_x_placement_r2"), { when: (s)=>X2(s) !== "trixie" }),
    { time: 2 }
  ]
});

scene("pl2_maisie", {
  steps: [
    PL_OUT,
    { show: "maisie" },
    ...PAIRED("maisie", [MET("maisie", "Maisie Voltage"), ["maisie", "\"We're paired, love. Last round. Me and you.\" She screws a cover back on. \"Mind, I'm warmed up now.\""]]),
    N("{^maisie} is kneeling by the door of Dome 2 with the cover off something electrical and her welding goggles pushed up into her hair."),
    { when: UN("maisie"), say: "maisie", alias: AL.maisie, text: "\"Maisie. Pass us that, love.\" You pass her that." },
    MET("maisie", "Maisie Voltage"),
    { say: "maisie", text: (s) => { const g = PL_GAME(s, "maisie", 2); return "\"One up, one down. Lost to the little lad, then beat " + (g ? NM(s, g.opp) : "somebody") + ". Robots paid off for once. First time in history.\""; } },
    LEARN("maisie_x_placement_r1", "maisie_x_placement_r2", "maisie_4"),
    { when: (s)=>!s.flags["pl1_maisie_seen"], say: "maisie", text: "\"It's humming flat, this. I told 'em this morning. Nobody listens to the girl in overalls till the lights go.\"" },
    { when: (s)=>!!s.flags["pl1_maisie_seen"], say: "maisie", text: "\"Found your hum, any road. Loose earth, and it's been loose years.\" She holds up a screw with no thread left on it. \"Told the judge. She's written it down. Writing it down never tightened owt, love.\"" },
    LEARN("maisie_x_humming_box"),
    { time: 2 }
  ]
});

scene("pl2_leona", {
  steps: [
    PL_OUT,
    { show: "leona" },
    ...PAIRED("leona", [MET("leona", "Leona"), ["leona", "\"We're paired. Last round. You'll forget my face before the end of it. Everybody does. I've stopped taking it personally; it's too useful.\""], LEARN("leona_x_people_forget_her")]),
    { text: "A girl you are almost sure you have seen before is sitting on the bench by the path with a satchel and a paperback. You could not describe her to anyone." },
    LEARN("leona_x_people_forget_her"),
    { when: UN("leona"), say: "leona", alias: AL.leona, text: "\"Leona. Bungalow four. We may have met. People often aren't sure.\"" },
    Object.assign(LEARN("leona_x_dorm"), { when: UN("leona") }),
    MET("leona", "Leona"),
    { say: "leona", text: (s) => "\"I lost to " + (MT(s, "sunny") ? "Sunny" : "a girl from Rare Hall") + ". She laughed every time I played one of her cards. Most people take it personally. She took it as a compliment, and then she won.\"" },
    LEARN("leona_x_placement_r1", "leona_x_placement_r2", "sunny_x_placement_r2", "leona_2"),
    { say: "leona", text: "\"I'm reading one where the narrator did it.\" She holds up the paperback, cover inward. \"Knox's seventh rule says the detective mustn't commit the crime. It doesn't say a word about the narrator.\"" },
    LEARN("leona_13", "leona_like_2"),
    { choice: [
      { text: "\"Is that fair?\"", steps: [
        ME("\"Is that fair?\""),
        { say: "leona", text: "\"Perfectly. Every clue's on the page. You just trusted the wrong person.\" Mild and even. \"That's how I play, too.\"" } ] },
      { text: "\"Don't tell me who it is.\"", steps: [
        ME("\"Don't tell me who it is.\""),
        { say: "leona", text: "\"I just did.\"" } ] }
    ] },
    { time: 2 }
  ]
});

scene("pl2_dmitri", {
  steps: [
    PL_OUT,
    { show: "dmitri" },
    ...PAIRED("dmitri", [MET("dmitri", "Dmitri Volkov"), ["dmitri", "\"We are paired.\" He does not open his eyes. \"Last round. I am resting them for it. It is the only preparation I trust.\""]]),
    { text: "A hollow-eyed boy under a blanket is lying full length on the bench in the shade with his eyes closed." },
    { when: UN("dmitri"), say: "dmitri", alias: AL.dmitri, text: "\"Dmitri.\" He does not open his eyes. \"Bungalow six. I would get up, but I have only just lain down.\"" },
    Object.assign(LEARN("dmitri_x_dorm"), { when: UN("dmitri") }),
    MET("dmitri", "Dmitri Volkov"),
    { say: "dmitri", text: "\"I beat Reyes. He apologized to his own binder.\" The faintest smile. \"I have been up since three. It helps more than you would think.\"" },
    LEARN("dmitri_x_placement_r1", "dmitri_x_placement_r2", "tomi_x_placement_r2", "dmitri_x_insomnia"),
    { time: 2 }
  ]
});

scene("pl2_gideon", {
  steps: [
    PL_OUT,
    { show: "gideon" },
    { text: "A boy in white gloves stands by the results board, reading the whole of it, both domes, with the polite attention he might give a menu in a language he despised." },
    { when: UN("gideon"), say: "gideon", alias: AL.gideon, text: "\"Gideon Pryce. The Tower. You will have heard, or you will.\"" },
    Object.assign(LEARN("gideon_x_dorm"), { when: UN("gideon") }),
    MET("gideon", "Gideon Pryce"),
    { say: "gideon", text: "\"I was beaten by a fourteen-year-old who apologized.\" Soft, clipped. \"I have been beaten before. I had not been apologized to. It turns out to be the worse of the two.\"" },
    LEARN("gideon_x_placement_r2", "georgie_x_placement_r2", "gideon_x_beaten_by_georgie", "georgie_habit"),
    { say: "gideon", text: (s) => "\"You are " + ["nothing and two", "one and one", "two and nothing"][W2(s)] + ". Dome two, the feature table, a repeating year in the first round. I read your line before my own; it seemed only fair, since you will read mine.\"" },
    TELL("gideon", "rowan_x_placement_r1", "rowan_x_placement_r2"),
    LEARN("gideon_x_reads_results"),
    { choice: [
      { text: "\"She means it, you know. The sorry.\"", steps: [
        ME("\"She means it, you know. The sorry.\""),
        { say: "gideon", text: "\"Yes.\" A pause, filed away somewhere. \"That is precisely the difficulty.\"" } ] },
      { text: "\"How's the Tower doing?\"", steps: [
        ME("\"How's the Tower doing?\""),
        { say: "gideon", text: "\"As the Tower does. Expensively.\" A glance down the board. \"Mixed in with everybody else, which some of us find very bracing.\"" } ] }
    ] },
    { time: 2 }
  ]
});

// Kurze Danach-Szenen (Pause 2): eine Zeile über das Ergebnis, beim zweiten Mal eine andere
const SHORT = (id, who, full, short) => AFTER(id, { show: who, full, short });
SHORT("pl2_eloise", ["eloise", "baylee"], ["{^eloise} is sitting on the grass beside {baylee}, painting the brim of his straw hat on the back of her hand.",
  ["eloise", "\"I lost. He said 'yup' to every color I told him. I've never been agreed with so beautifully.\""], FEEL("eloise", "baylee", 1, "He agreed with every color she named"), LEARN("eloise_x_placement_r2", "baylee_x_placement_r2", "eloise_x_paints_hand", "baylee_x_yup")], ["eloise", "\"The brim's nearly done. It's the yellow of a very old book.\""]);
SHORT("pl2_eberhart", ["eberhart"], ["{^eberhart} stands at the back of Dome 1 with his hands behind his back, at ease.",
  ["eberhart", (s) => "\"Two bouts, two won.\" An entry in a log. \"" + (MT(s, "freddie") ? "Miss Camara" : "The girl with the goggles") + " hummed through all of it. I have never been hummed at across a table. It was not unpleasant.\""], LEARN("eberhart_x_placement_r1", "eberhart_x_placement_r2", "freddie_x_placement_r2")],
  ["eberhart", "\"The chairs are still too low. I have told the floor judge twice.\""]);
SHORT("pl2_branden", ["branden"], ["{^branden} is doing laps of the lawn, which seems to be how he waits.",
  ["branden", "\"TWO AND OH! Did you hear? If it's Georgie next, I'm READY. I've been ready ten times now.\""], LEARN("branden_x_placement_r2", "branden_4")], ["branden", "\"Still two and oh! Still ready! Readier!\""]);
SHORT("pl2_sunny", ["sunny"], ["{^sunny} is lying flat on the warm grass with her arms out, like somebody who has just swum a long way.",
  ["sunny", (s) => "\"Two and oh! " + (MT(s, "leona") ? "Leona" : "The quiet one with the satchel") + " kept playing MY cards back at me. I laughed so much I nearly lost.\""], LEARN("sunny_x_placement_r1", "sunny_x_placement_r2", "leona_x_placement_r2", "leona_2")], ["sunny", "\"Still lying down. Recovering. Laughing's tiring.\""]);
SHORT("pl2_georgie", ["georgie"], ["{^georgie} sits on the back bench of Dome 1 with the dragon in her lap, very still, the way people sit when they have been somewhere loud.",
  ["georgie", "\"He said 'don't be'.\" Very quietly. \"When I said sorry. I don't know how not to be.\""], LEARN("georgie_habit")], ["georgie", "\"Two. That's two.\" She tells the dragon, not you."]);
SHORT("pl2_magnus", ["magnus"], ["{^magnus} sits against the back wall of Dome 1 with his tablet on his knees, scrolling.",
  ["magnus", "\"One and one. Beaumont-Lyle looked at his cards this time. It didn't help him. I logged that too.\""], TELL("magnus", "rowan_x_placement_r1", "rowan_x_placement_r2"), LEARN("magnus_x_placement_r2", "ashton_x_placement_r2", "magnus_x_logs")], ["magnus", "\"Still logging. You're in here, Vance. Page four.\""]);
SHORT("pl2_ashton", ["ashton"], ["{^ashton} is sitting on the grass with his rose in his hand instead of his lapel, which seems to be how he looks defeated.",
  ["ashton", "\"Nothing and two, Vance. I have lost the two best-dressed games on the island. It is a kind of distinction.\""], LEARN("ashton_x_placement_r1", "ashton_x_placement_r2", "magnus_x_placement_r2")], ["ashton", "\"I am composing my face for round three. It is taking a while.\""]);
AFTER("pl2_jessica", { show: ["jessica"],
  full: [{ when: (s)=>X2(s) === "jessica" && R2W(s), say: "jessica", alias: AL.jessica, text: "\"Mr. Vance. You were quicker than I was.\" She has a fresh brooch at her collar, as if changing it were a way of starting again. \"I shall be quicker next time. Tell nobody I said that.\"" }, Object.assign(LEARN("jessica_1"), { when: (s)=>X2(s) === "jessica" && R2W(s) }),
    { when: (s)=>X2(s) === "jessica" && !R2W(s), say: "jessica", alias: AL.jessica, text: "\"Thank you for the game, Mr. Vance.\" A small, finished smile. \"I am told you are fast. I found that I was faster today, which I shall try not to mention more than twice.\"" }, Object.assign(TELL("jessica", "rowan_x_fast_deck"), { when: (s)=>X2(s) === "jessica" && !R2W(s) }), Object.assign(LEARN("jessica_x_placement_r1"), { when: (s)=>X2(s) === "jessica" }),
    { when: (s)=>X2(s) !== "jessica", say: "jessica", alias: AL.jessica, text: (s) => "\"" + (MT(s, "branden") ? "Mr. Sunflower" : "The child from my floor") + " explained every one of his turns to me as he made them. I have never been so thoroughly informed of my own defeat.\"" }, Object.assign(LEARN("jessica_x_placement_r2", "branden_x_placement_r2", "branden_x_plays_standing"), { when: (s)=>X2(s) !== "jessica" })],
  short: ["jessica", "\"One more round, Mr. Vance. I intend to be respectable in it.\""] });
AFTER("pl2_fiona", { show: ["fiona"],
  full: [{ when: (s)=>X2(s) === "fiona" && R2W(s), say: "fiona", alias: AL.fiona, text: "\"I have had a word with my demons, Mr. Vance. They say that the discard pile was comfortable, and that nobody called them.\" She considers it. \"Both are true. That is the worst of it.\"" }, Object.assign(LEARN("fiona_4"), { when: (s)=>X2(s) === "fiona" && R2W(s) }),
    { when: (s)=>X2(s) === "fiona" && !R2W(s), say: "fiona", alias: AL.fiona, text: "\"You looked so pleased, Mr. Vance, each time I threw one of my own demons away.\" She folds her hands. \"I did not like to spoil it. One has so few pleasures in broad daylight.\"" }, Object.assign(LEARN("fiona_4"), { when: (s)=>X2(s) === "fiona" && !R2W(s) }),
    { when: (s)=>X2(s) !== "fiona", say: "fiona", alias: AL.fiona, text: "\"The child from the Tower beat me.\" A pause, placed with care. \"He was very loud about it, which I found I respected. The dead are seldom loud.\"" }, Object.assign(FEEL("fiona", "branden", 1, "He beat her loudly, which she respected"), { when: (s)=>X2(s) !== "fiona" }), Object.assign(LEARN("fiona_x_placement_r2", "fiona_habit"), { when: (s)=>X2(s) !== "fiona" })],
  short: ["fiona", "\"I am still in the shade. One round more, and then the shade may have me.\""] });
AFTER("pl2_freya", { show: ["freya"],
  full: [N("{^freya} is reading on the low wall in front of Dome 2 again, as if nothing had happened, which for her may be the case.", { when: (s) => !!s.flags["pla1_freya-viktor"] }),
    N("{^freya} is reading on the low wall in front of Dome 2, in the one patch of shade, as if nothing had happened, which for her may be the case.", { when: (s) => !(s.flags["pla1_freya-viktor"]) }),
    { when: R2W, say: "freya", alias: AL.freya, text: "\"Somebody asked me what to watch for, against you.\" She does not look up from the book. \"I said the hands. They will learn nothing from the hands. You hold your breath when you have drawn the good one. That I kept.\"" }, Object.assign(TELL("freya", "rowan_x_hands_shake"), { when: R2W }),
    { when: (s)=>!R2W(s), say: "freya", alias: AL.freya, text: "\"Where I come from nobody gloats until the road is dug out.\" She turns a page. \"You stopped shaking around turn four, Vance. That part was good. I was almost sorry about the rest.\"" }, Object.assign(LEARN("freya_x_northern_home"), { when: (s)=>!R2W(s) }), Object.assign(TELL("freya", "rowan_x_hands_shake"), { when: (s)=>!R2W(s) })],
  short: ["freya", "\"Still reading. Still nothing happens. Still restful.\""] });
AFTER("pl2_tobias", { show: ["tobias"],
  full: [N("{^tobias} is back on the low wall by the bags, hood up.", { when: (s) => !!s.flags["pl1_tobias_seen"] }),
    N("{^tobias} sits on the low wall beside a heap of other people's bags, hood up, watching them the way a dog watches a gate.", { when: (s) => !(s.flags["pl1_tobias_seen"]) }),
    { when: R2W, say: "tobias", alias: AL.tobias, text: "\"Ain't sulking. Going back over it.\" He shifts a bag along, about a hand's width. \"You stop shaking once you've drawn. Ain't many do.\"" }, Object.assign(TELL("tobias", "rowan_x_hands_shake"), { when: R2W }),
    { when: (s)=>!R2W(s), say: "tobias", alias: AL.tobias, text: "\"Good deck, that. Dead plain, but it ain't soft.\" He shifts a bag along to make room on the wall. \"All them commons. Sid never knew where to look first.\"" }, Object.assign(LEARN("tobias_deck"), { when: (s)=>!R2W(s) }), Object.assign(TELL("tobias", "rowan_x_prize_deck"), { when: (s)=>!R2W(s) })],
  short: ["tobias", "\"Still watching the bags.\""] });
AFTER("pl2_noor", { show: ["noor"],
  full: ["{^noor} stands at the back of Dome 2 with her rulebook under her arm, reading the room the way she reads a page: to the end before reacting.", LEARN("noor_x_reads_twice"),
    { when: R2W, say: "noor", alias: AL.noor, text: "\"Your sequencing on the fourth turn was correct, Mr. Vance. I said so at the table. I am saying it again, now that it cannot sound like comfort.\"" },
    { when: (s)=>!R2W(s), say: "noor", alias: AL.noor, text: "\"I have been back over your last turn, Mr. Vance. To be precise, I have been back over it twice.\" Quietly. \"With the cards you held there was no better line. You may stop looking for one.\"" }, Object.assign(LEARN("noor_habit"), { when: (s)=>!R2W(s) })],
  short: ["noor", "\"One round more. Then the arithmetic, which is the part I like.\""] });
AFTER("pl2_anni", { show: ["anni"],
  full: ["{^anni} sits on the back bench of Dome 1 with her rule booklet open, the red pen parallel to the spine.",
    { when: R2W, say: "anni", alias: AL.anni, text: "\"I conceded correctly, Mr. Vance. That is something.\" A small, exact pause. \"It is not very much. It is something.\"" },
    { when: (s)=>!R2W(s), say: "anni", alias: AL.anni, text: "\"I did not hesitate.\" She says it as if reading a ruling. \"Not once. I have written it down, in case I need to remember that it is possible.\"" }, Object.assign(LEARN("anni_x_hesitation"), { when: (s)=>!R2W(s) })],
  short: ["anni", "\"Paragraph four-two, Mr. Vance. I am telling you so that somebody knows.\""] });

// Begegnung: Pippa (sie verlor gegen Nathan und hat ihre Kamera wieder). Danach (MOVES) in Dome 1: solange Georgie spielt bei
// Ms. Kirishima, sonst bei Georgie auf der Bank. Für das Foto am Feature-Tisch geht Rowan mit ihr in Dome 2 (PL_IN).
const TO_FEATURE = [N("She walks you into Dome 2, between the tables that are still playing, to the empty feature table on its blue carpet.", { when: (s)=>AT(s) !== "d2" })];
scene("pl2_pippa", {
  steps: [
    PL_OUT,
    { when: (s)=>!!s.flags["pl_enc_pippa"], jump: "again" },
    { show: "pippa", for: 4 },
    { text: "A camera shutter goes off right beside your ear." },
    { when: UN("pippa"), say: "pippa", alias: AL.pippa, text: "\"Sorry! Sorry. Hi. Pippa. Pippa Lund, Rare Hall. I photograph people's hands. Not in a strange way. In a normal, artistic way.\"" },
    Object.assign(LEARN("pippa_x_photographs_hands", "pippa_x_rare_hall"), { when: UN("pippa") }),
    MET("pippa", "Pippa Lund"),
    { say: "pippa", text: (s) => "\"I lost! To your roommate! " + (MT(s, "nathan") ? "Nathan" : "He") + " waved at my camera every time I looked at it, to keep it company. It's the nicest thing anybody's done for it all day.\"" },
    FEEL("pippa", "nathan", 1, "He waved at her camera to keep it company during their game"),
    TELL("pippa", "rowan_x_bungalow7"),
    LEARN("pippa_x_placement_r2", "nathan_x_placement_r2", "pippa_x_camera"),
    { say: "pippa", text: "\"They made me give it to the judge's desk for the whole game. Twenty minutes. I could see it from my chair. It was being so brave.\"" },
    LEARN("pippa_x_camera"),
    { say: "pippa", text: "\"Can I take yours? Your hands, I mean. On the edge of the feature table, while it's empty. It won't be empty again for ages, and then it'll be full of you.\"" },
    { choice: [
      { text: "\"Go on, then.\"", steps: [
        ME("\"Go on, then.\""), ...TO_FEATURE,
        { text: "You put your hands on the rim of the empty feature table, under its ring of lights. They shake a little. You let them." },
        TELL("pippa", "rowan_x_hands_shake"),
        { say: "pippa", text: "\"Perfect. Don't stop. I mean, do stop, eventually. But not for this.\"" },
        { text: "Click. She winds the film on with her thumb, very carefully, the way you would close a door on somebody sleeping." },
        PHOTO("pl_feature_hands", "Rowan's hands on the rim of the empty feature table between rounds", { who: ["rowan"] }),
        AFF("pippa", 1, "Let her take the picture"),
        { flag: "pl_pippa_photo" }, PL_IN(14, 9) ] },
      { text: "\"Take the table without me.\"", steps: [
        ME("\"Take the table without me.\""),
        { say: "pippa", text: "\"Ooh. That's a better one, actually.\" She crouches. \"An empty chair is a question.\"" }, ...TO_FEATURE,
        { text: "Click." },
        PHOTO("pl_feature_empty", "The empty feature table in Dome 2 between rounds", { who: [] }), PL_IN(14, 9) ] },
      { text: "\"Not today.\"", steps: [
        ME("\"Not today.\""),
        { say: "pippa", text: "\"That's fine! That's completely fine. I'll take the doorway instead. Doorways never say no.\"" },
        { when: (s)=>AT(s) !== "d1", text: "Click: the door of Dome 2, half open, and the bright lawn beyond it." },
        Object.assign(PHOTO("pl_dome_door", "The door of Dome 2 between rounds, half open onto the lawn", { who: [] }), { when: (s)=>AT(s) !== "d1" }),
        { when: (s)=>AT(s) === "d1", text: "Click: the door of Dome 1, half open, and the bright lawn beyond it." },
        Object.assign(PHOTO("pl_dome_door", "The door of Dome 1 between rounds, half open onto the lawn", { who: [] }), { when: (s)=>AT(s) === "d1" }) ] }
    ] },
    { say: "pippa", text: "\"Developed in a week. Nobody sees anything till then. Not even me. That's the rule.\"" },
    LEARN("pippa_x_develops_film"),
    { when: GEO_LIVE, say: "pippa", text: "\"I'm going to go and not watch Georgie. I promised her I wouldn't. So I'm going to watch Ms. Kirishima watching her, which is different.\"" },
    { when: (s)=>!GEO_LIVE(s), say: "pippa", text: "\"Georgie's finished. I promised her I wouldn't watch, and I didn't, so now I'm allowed to go and say well done. That's the rule. I made it.\"" },
    LEARN("pippa_x_georgie"),
    { when: (s)=>AT(s) !== "d1", text: "She goes off toward Dome 1 at a half-run, winding the film on as she goes, and very nearly walks into a floor judge, whom she also photographs." },
    { when: (s)=>AT(s) === "d1", text: "She goes off across the dome at a half-run, winding the film on as she goes, and very nearly walks into a floor judge, whom she also photographs." },
    { flag: "pl_enc_pippa" },
    { time: 6 },
    ENC_END,
    { end: true },
    { label: "again" },
    { show: "pippa" },
    { say: "pippa", text: "\"Seventeen left on this roll. I'm saving them for the last round. And for the faces after.\"" },
    { time: 1 }
  ]
});

// Begegnung: Freddie (verlor gegen Eberhart, hat sich die Arme im Seerosenteich östlich der Arena gekühlt; dort steht sie die ganze Pause)
scene("pl2_freddie", {
  steps: [
    PL_OUT,
    { when: (s)=>!!s.flags["pl_enc_freddie"], jump: "again" },
    { show: "freddie", for: 4 },
    N("Somebody drips on you. It is {freddie}, goggles pulled down over her eyes, wet to both elbows, holding a sketchbook carefully above her head."),
    { when: UN("freddie"), say: "freddie", alias: AL.freddie, text: "\"Sorry! Hello! Freddie Camara, the Tower, but I'm all right really, I swim.\"" },
    Object.assign(LEARN("freddie_x_spectral", "freddie_x_swimmer"), { when: UN("freddie") }),
    MET("freddie", "Freddie Camara"),
    { say: "freddie", text: "\"I went and stood in the lily pond past the arena. Just my arms. Between rounds you have to put SOMETHING in water, or you go strange.\"" },
    LEARN("freddie_x_needs_water"),
    { say: "freddie", text: (s) => "\"One and one now. " + (MT(s, "eberhart") ? "Eberhart" : "The boy with the scar") + " bowed at me before every single attack. So I've drawn him as a lobster.\" She shows you: a lobster, bowing. \"Very formal animal, the lobster.\"" },
    LEARN("freddie_x_placement_r1", "freddie_x_placement_r2", "eberhart_x_placement_r2", "eberhart_2", "freddie_x_sea_creatures"),
    { say: "freddie", text: "\"You've got swimmer's shoulders. Or nervous shoulders. They look the same from the back.\"" },
    { choice: [
      { text: "\"Nervous shoulders.\"", steps: [
        ME("\"Nervous shoulders.\""),
        TELL("freddie", "rowan_x_owns_nerves"),
        { say: "freddie", text: "\"Ah. Mine are on my face. Look.\" She pushes the goggles up and pulls a nervous face. It is extremely good." },
        { say: "freddie", text: "\"There. Now we've both got one, and it doesn't count.\"" },
        AFF("freddie", 1, "Owned up to the nerves") ] },
      { text: "\"I swim. Badly.\"", steps: [
        ME("\"I swim. Badly.\""),
        TELL("freddie", "rowan_x_swims_badly"),
        { say: "freddie", text: "\"Badly's fine! Badly still floats. That's the whole secret, honestly. Everything else is showing off.\"" } ] },
      { text: "\"What am I, in the sketchbook?\"", steps: [
        ME("\"What am I, in the sketchbook?\""),
        { say: "freddie", text: "\"You're an octopus! Lots of hands, very clever, slightly alarming.\" She flips back a page: an octopus at a card table, every arm holding a card, every arm trembling a little." },
        LEARN("freddie_x_sea_creatures"),
        TELL("freddie", "rowan_x_hands_shake"),
        NOTE("freddie", "Draws everybody she meets at the placements as a sea creature. You are an octopus.") ] }
    ] },
    { say: "freddie", text: "\"Right! I'm going back to the pond. My arms are drying out, and I've got a whole other round to get through.\"" },
    { text: "She goes off at a jog, dripping, sketchbook held high like a tray." },
    { flag: "pl_enc_freddie" },
    { time: 5 },
    ENC_END,
    { end: true },
    { label: "again" },
    { show: "freddie" },
    { say: "freddie", text: "\"Still damp! Still drawing! You're still an octopus.\"" },
    { time: 1 }
  ]
});

// ══ PAUSE 3: Rowan ist fertig, die übrigen spielen Runde 3; danach die Rangkarten ══
const R3T = [
  ["noor-pippa", 2, 3, 7, ["Rare Hall at the end of the front row: {noor} against {pippa}, who has had to hand her camera to the judge's desk for the third time today and keeps glancing at it like a parent at a school gate.",
      "{^noor} plays the way some people speak: complete, exact, nothing wasted. Every so often she waits, politely, for {pippa} to stop looking at the camera.",
      ["noor", "\"Your turn, Pippa.\""], ["pippa", "\"I know. I'm just saying goodbye to it.\""], LEARN("pippa_x_camera")],
    "{^pippa} catches your eye across the dome, mouths \"hi\", points at the judge's desk, at the camera, and then, tragically, at her own heart."],
  ["cas-ed", 2, 9, 7, [N("{^cas} is commentating under his breath again. {^ed} keeps looking up at the roof, and every time he does, {cas} commentates that too.", { when: (s) => !!s.flags["plw1_teobalt-cas"] || !!s.flags["plw2_cas-victoria"] }),
      N("{^cas} is commentating his own game under his breath. {^ed} keeps looking up at the roof, and every time he does, {cas} commentates that too.", { when: (s) => !(s.flags["plw1_teobalt-cas"] || s.flags["plw2_cas-victoria"]) }),
      ["cas", "\"…and Venture looks to the heavens, folks, for guidance, or for a bird —\""], ["ed", "\"Bird.\""], LEARN("cas_1", "ed_x_dome_bird")],
    "{^ed} has found the bird. {^cas} is describing it to the dome, quietly, like a golf course."],
  ["victoria-eloise", 2, 21, 7, ["{^victoria} and {eloise} are playing very slowly, because every few turns one of them stops to say something kind about the other's cards.",
      ["victoria", "\"Your Heroes have very kind faces.\""], ["eloise", "\"They do, don't they?\" She writes something on the back of her hand."], LEARN("victoria_x_card_art", "eloise_x_paints_hand")],
    "{^eloise} has written another word on her hand. {^victoria} has waited for her to finish."],
  ["rafa-marit", 2, 27, 7, ["{^marit} is dying for the third time this afternoon, magnificently, to an audience of two benches. {^rafa} has a biscuit ready for afterward, wrapped in a napkin on the edge of the table.", LEARN("marit_1", "rafa_1")],
    "{^marit} is still dying. {^rafa} is still holding the biscuit."],
  ["rana-tomi", 2, 3, 13, ["{^rana} plays {tomi} without looking up once. {^tomi} has given up taking notes on his own defeat and is taking notes on hers instead: how she holds her cards, how fast she cuts them.",
      ["tomi", "\"Don't mind me. Market research.\""], ["rana", "\"Whatever.\""], WITNESS(["tomi"], "rana_x_cuts_three"), LEARN("rana_habit")],
    "{^tomi} is still taking notes. {^rana} is still not looking up."],
  ["inya-nathan", 2, 9, 13, ["{^nathan} is playing {inya} at the volume of a man trying to frighten off a bear. {^inya} is playing as if she were angry at the cards personally.",
      ["nathan", "\"That's — okay, that's a LOT of bunnies —\""], ["inya", "\"Your turn.\""], LEARN("inya_deck", "nathan_1")],
    "{^nathan} is still saying \"okay\" at intervals. It is not working."],
  ["ashton-viktor", 2, 21, 13, ["{^ashton} is playing {viktor}, and looking at the cards the whole time. It is, by some distance, the dullest game in the dome, and he appears to be loving it.",
      ["viktor", "\"The Garrow Light keeper, nineteen-oh-four.\" A long pause. \"He also enjoyed a quiet afternoon. They found the lamp lit and the log written up to four o'clock.\""], ["ashton", "\"Vance. Don't interrupt. I'm being dull on purpose.\""], LEARN("viktor_12")],
    "{^ashton} is still being dull on purpose. {^viktor} has started a second drawing."],
  ["eberhart-sunny", 1, 9, 7, ["{^sunny} plays as she swims and very nearly reaches the wall first. {^eberhart} bows before each attack, and {sunny} bows back, and nearly goes over the chair.", LEARN("eberhart_2")],
    "{^eberhart} has bowed again. {^sunny} has grabbed the table and stayed on her chair, just."],
  ["junho-teobalt", 1, 21, 7, ["Roommates at one table: {junho} and {teobalt}, both taking notes on the same game from opposite sides.",
      ["teobalt", "\"Your turn, Jun-ho. Take your time. I'm noting how much.\""], ["junho", "\"I'm noting that you're noting.\""], LEARN("junho_x_rooms_with_teobalt", "junho_x_notes_games", "teobalt_x_pocket_watch")],
    "{^junho} and {teobalt} are still noting each other. It is the last table in Dome 1, and the whole dome is watching it."],
  ["gideon-mikoto", 1, 3, 13, ["{^gideon} plays {mikoto} with exquisite courtesy. {^mikoto} apologizes for each card before he plays it, and {gideon} accepts every apology with a small bow, which seems to make it worse.", LEARN("mikoto_x_apologizes")],
    "{^mikoto} has apologized again. {^gideon} has bowed again."],
];
for (const [key, , , , full, short] of R3T) { const [a, b] = key.split("-"); WATCH("plw3_" + key, a, b, full, short); }

// Die übrigen Paare der Runden 2 und 3 (nicht in R2T/R3T): je Paarung ein FESTER Tisch, beim Laden über alle Äste von PL_TABLE so
// gewählt, dass sich in keinem Ast zwei Spiele einen Tisch teilen (frei = nicht Rowans, nicht Georgies, nicht aus R2T/R3T). So sitzen
// wirklich alle 38 an den zwanzig Tischen, und der Bildschirm im Dome (pl_screen1/2) zeigt nur Tische, an denen jemand sitzt.
// Zuschau-Szene: zwei Sätze, je Figur ihr Spielhabitus (HABIT).
const PL_BRANCHES = (() => { const out = [];
  for (const r1 of ["W", "L"]) for (const x of PL_POOL2[r1]) for (const r2 of ["W", "L"]) {
    const w = (r1 === "W" ? 1 : 0) + (r2 === "W" ? 1 : 0); for (const y of PL_POOL3(x, w)) out.push({ r1, x, r2, y, r3: "W" }); }
  return out; })();
const FIX = [null, {}, {}, {}];
for (const [r, T] of [[2, R2T], [3, R3T]]) {
  const count = {}, br = [], all = [1, 2].flatMap(d => DT.map(([x, y]) => d + "," + x + "," + y));
  for (const o of PL_BRANCHES) { const used = new Set(["2,15,7", "1,15,7"]), un = [];
    for (const g of PL_TABLE(o)[r - 1] || []) { const key = g[0] + "-" + g[1];
      if (["rowan", "georgie"].some(id => g[0] === id || g[1] === id)) continue;
      const t = T.find(e => e[0] === key); if (t) used.add(t[1] + "," + t[2] + "," + t[3]); else un.push(key); }
    br.push({ used, un }); for (const k of un) count[k] = (count[k] || 0) + 1; }
  for (const key of Object.keys(count).sort((a, b) => count[b] - count[a] || (a < b ? -1 : 1))) {
    const mine = br.filter(q => q.un.indexOf(key) >= 0);
    const t = all.find(c => mine.every(q => !q.used.has(c) && !q.un.some(k => k !== key && FIX[r][k] && FIX[r][k].join(",") === c)));
    if (t) FIX[r][key] = t.split(",").map(Number); else console.warn("Placement: kein fester Tisch für", r, key);
  }
}
// Spielhabitus je Figur: [in Runde 2, in Runde 3]. Eine allgemeine Partie setzt zwei davon zusammen, so ist jedes Paar an seinem Spiel zu erkennen.
const HABIT = {
  ed: ["{^ed} has tipped his hat back and is talking to his cards under his breath, as if they were horses."],
  teobalt: ["{^teobalt} says \"I have considered it\" before every turn, lays the card exactly parallel to the last one, and clicks his pen."],
  viktor: ["{^viktor} looks at the board for a long time, as one looks at weather, and then moves one thing."],
  sammy: ["{^sammy} turns each card over at half speed, for the look of it, and once gets the cuff of his coat caught under the deck.",
    "{^sammy} holds his hand of cards like a man with a secret. Every so often he forgets, and his lips simply count."],
  livvie: ["{^livvie} keeps her discards squared to the edge of the felt, and writes something down whenever nobody has moved.",
    "{^livvie} counts her gold with one finger, twice, before she lets go of any of it."],
  hedda: ["{^hedda} is kneeling on her chair to reach the far side of the table, and tells her cards how well they are doing.",
    "{^hedda} has pushed her sleeves up. Whenever she loses a card she says sorry to it, and to nobody else."],
  noor: ["{^noor} names each card as she plays it, quietly, in full, and waits until it has been heard.",
    "{^noor} keeps one hand flat on her rulebook and does not open it. It seems to be enough to know where it is."],
  maisie: ["{^maisie} hums over the board while she works something out, and stops humming when she has it.",
    "{^maisie} plays with both elbows out and one eye shut, as if the board had a bolt loose somewhere."],
  anni: ["{^anni} has her cards in two exact rows, and straightens the second row although nobody has touched it.",
    "{^anni} reaches for the red pen beside her deck, stops herself, and plays the card instead."],
  freya: ["{^freya} plays with one finger in a closed book, to keep the place.",
    "{^freya} lets the other side think, sigh and reconsider, and then does something very short."],
  tobias: ["{^tobias} keeps his cards low and watches the hands across the table, never the face.",
    "{^tobias} lays each card down without a sound, and takes his fingers off it last of all."],
  trixie: ["{^trixie} bounces in her chair until it is her turn, and then holds her breath right through it.",
    "{^trixie} gives every card a small wave on its way to the discard pile."],
  fiona: ["{^fiona} lowers every card as if into a grave, and then checks, quickly, whether that was a good play.",
    "{^fiona} has laid out her discard pile with great care. She looks at it more often than at her hand."],
  jessica: ["", "{^jessica} turns each card with two fingers and does not look down to see where it has landed. It has landed straight."],
  freddie: ["", "{^freddie} holds one card up to the light between turns, admires it, and puts it back in her hand."],
  magnus: ["", "{^magnus} has the next card half out of his hand while the last one is still being read."],
  dmitri: ["", "{^dmitri} closes his eyes between turns, and opens them at exactly the right moment, every time."],
  leona: ["", "{^leona} plays so quietly that a floor judge has to look twice before noticing that there are two people at this table."],
  baylee: ["", "{^baylee} moves his cards the way other people move eggs."],
  inya: ["", "{^inya} slaps each card down flat, and has her eyes on the next one before the sound is back from the roof."],
  pippa: ["", "{^pippa} keeps tilting her head to see the table from the side, and then remembers that it is her turn."]
};
const STILL = [(a, b) => "{^" + a + "} and {" + b + "} are still at it.", (a, b) => "{^" + a + "} is thinking now, and {" + b + "} is waiting. It was the other way round before.", (a, b) => "The board between {" + a + "} and {" + b + "} has changed. Nobody has given an inch."];
for (const r of [2, 3]) for (const key of Object.keys(FIX[r])) { const [a, b] = key.split("-"), h = (id) => (HABIT[id] || [])[r - 2] || (HABIT[id] || [])[0] || "{^" + id + "} does not look up when you stop at the end of the table.";
  WATCH("plw" + r + "_" + key, a, b, [h(a), h(b)], STILL[(a.length + b.length) % 3](a, b), 3); }
scene("plw3_georgie-branden", { steps: [
  { show: ["georgie", "branden"], for: 3 }, WATCHED("georgie", "branden"),
  { when: (s)=>!!s.flags["plw3_georgie-branden"], jump: "again" },
  N("In Dome 1 {georgie} is playing {branden} at the center table, and {branden} is talking."),
  T("branden", "\"— and TECHNICALLY that's a —\""),
  { say: "hana", text: "\"It is not.\"" },
  T("branden", "\"…Technically it's not.\""),
  LEARN("branden_x_technically"),
  ...BENCH,
  N("{^georgie} waits for him to finish, every time. Then she takes something else away from him, very gently, like somebody tidying a room."),
  LEARN("georgie_x_table"),
  { flag: "plw3_georgie-branden" }, { time: 5 }, { end: true },
  { label: "again" }, ...BENCH, N("{^branden} has started another sentence with \"technically\". {^georgie} is waiting for the end of it."), { talk: true, time: 1 } ] });

AFTER("pla3_rafa-marit", { show: ["marit", "rafa"],
  full: ["At the back of Dome 2 {marit} is eating {rafa}'s biscuit with enormous dignity.",
    ["marit", "\"Act THREE! A biscuit! Our heroine dies a third time and is *FED!*\""], ["rafa", "\"She played well. Better than the first two.\" To you, quietly: \"She saved the best for last. Some people do.\""], LEARN("rafa_x_placement", "marit_x_placement", "marit_1")],
  short: ["marit", "\"*Zero* and three, and still the loudest person on the island!\""] });
AFTER("pla3_cas-ed", { show: ["ed", "cas"],
  full: [N("{^ed} is lying on the side bench of Dome 2 again, hat on his chest. {^cas} sits on the end of it with his microphone back on, describing the roof.", { when: (s) => !!s.flags["pl1_ed_seen"] }),
    N("{^ed} is lying flat on his back along the side bench of Dome 2, hat on his chest. {^cas} sits on the end of it with his microphone back on, describing the roof.", { when: (s) => !(s.flags["pl1_ed_seen"]) }),
    ["cas", "\"And the bird, folks, was real. The box apologizes to Mr. Venture for every doubt.\""], ["ed", "\"Told you.\" Very contentedly. \"One and two. Saw a bird. Best day ever.\""], LEARN("ed_x_placement", "cas_x_placement", "ed_x_dome_bird", "cas_x_the_box")],
  short: ["ed", "\"It went into the other dome. It does that.\""] });
AFTER("pla3_georgie-branden", { show: ["georgie", "branden"],
  full: ["On the back bench of Dome 1 {branden} stares at nothing as if it had been rude to him. {^georgie} sits beside him with the dragon in her lap, not quite close enough to touch.",
    ["georgie", "\"Sorry, Branden.\""], "He makes a noise like a kettle.",
    ["branden", "\"Don't SAY sorry! That's TEN! That's ten times! And this one COUNTS!\""], LEARN("georgie_x_placement", "branden_x_placement", "branden_4", "georgie_habit"), ["georgie", "\"…Sorry.\""], REL("branden", "georgie")],
  short: ["branden", "\"I'm not talking to anybody. I'm thinking about turn nine.\""] });
AFTER("pla3_gideon-mikoto", { show: ["mikoto", "gideon"],
  full: ["{^mikoto} is trying to thank {gideon} for the game. {^gideon} is trying to let him, with visible effort.",
    ["mikoto", "\"Thank you. Really. It was very — you were very polite. Sorry.\""], ["gideon", "\"You apologized eleven times, Mr. Yamaguchi. I counted. It is a tournament record I should not like to see broken.\""], LEARN("gideon_x_placement", "mikoto_x_placement", "mikoto_x_apologizes")],
  short: ["mikoto", "\"Twelve. I said it once more on the way out. Sorry.\""] });
AFTER("pla3_eberhart-sunny", { show: ["sunny", "eberhart"],
  full: ["{^sunny} has a towel round her neck. {^eberhart} stands beside her, at ease, as if they had just finished a race rather than a game.",
    ["sunny", "\"He bowed before AND after. I bowed back and nearly went over the chair.\""], ["eberhart", "\"Your second turn was honest. The fourth was afraid.\""], ["sunny", "\"I was RAGING!\" To you, grinning: \"I'm getting him in a rematch. He'll bow, and I'll win.\""], LEARN("eberhart_x_placement", "sunny_x_placement", "eberhart_2")],
  short: ["eberhart", "\"Three bouts. Three won. The chairs were still too low.\""] });
AFTER("pla3_ashton-viktor", { show: ["ashton", "viktor"],
  full: ["{^ashton} is sitting on the grass with the rose back in his lapel. {^viktor} sits a few feet off, finishing a drawing of the grass between them.",
    ["ashton", "\"I looked at the cards the whole time, Vance. It was very dull, and I loved it.\""], ["viktor", "\"He won.\" A long pause. \"It was a nice afternoon. Nobody died.\""], LEARN("ashton_x_placement", "viktor_x_placement", "viktor_x_sketches")],
  short: ["ashton", "\"One and two, and the one was dull. I've never been so proud of anything.\""] });
AFTER("pla3_victoria-eloise", { show: ["victoria", "eloise"],
  full: ["{^victoria} stands by the back wall of Dome 2 with the parasol open, though they are indoors. {^eloise} is beside her, reading something off the back of her own hand.",
    ["eloise", "\"She said my Heroes have very kind faces. I've written it down so I'll know it was true.\""], ["victoria", "\"I only said what they were.\""], FEEL("eloise", "victoria", 1, "She said Eloise's Heroes have very kind faces"), LEARN("victoria_x_placement", "eloise_x_placement", "victoria_x_card_art", "eloise_x_paints_hand")],
  short: ["eloise", "\"Her water card was the blue of a vein at the wrist. She told me so. I've written that too.\""] });
AFTER("pla3_noor-pippa", { show: ["pippa", "noor"],
  full: ["{^pippa} has her camera back and is holding it in both hands. {^noor} stands beside her with the rulebook under her arm, waiting, politely, for the reunion to be over.",
    ["pippa", "\"Twenty minutes. It was so brave.\""], ["noor", "\"It is a camera, Pippa.\" Very slightly: \"It was very brave.\""], LEARN("noor_x_placement", "pippa_x_placement", "pippa_x_camera")],
  short: ["pippa", "\"Sixteen left on the roll. I'm saving them for the faces when the cards come.\""] });
AFTER("pla3_junho-teobalt", { show: ["teobalt", "junho"],
  full: ["{^teobalt} and {junho} stand at the back of Dome 1 with a clipboard and a tablet, already going over the game they have just finished, in opposite directions.",
    ["teobalt", "\"My roommate beat me in the last round. It doesn't count. The table wobbles. My side.\""], ["junho", "\"The table is level. You have been insufferable since the gangway. Now it's documented.\""], ["teobalt", "\"I am not insufferable. I am appealing.\" He hears it a second too late, and goes slightly pink."], LEARN("junho_x_placement", "teobalt_x_placement", "junho_x_rooms_with_teobalt", "junho_3")],
  short: ["teobalt", "\"We are adding a clause to the room document. About placements. And table legs.\""] });

// Rowans Gegner der dritten Runde, gleich danach (ein Satz zum Spiel)
const R3OPP = {
  nathan: ["\"I'm two and one and the one is YOU, so it doesn't count, it's a family loss!\"", "\"THREE AND OH! I beat my own ROOMMATE! I'm telling everybody! In a good way!\""],
  baylee: ["\"Ma'll ask who won.\" A long pause. \"I'll tell her weather.\"", "\"…Three and oh.\" He looks at his hands as if they had done it without asking. \"Didn't think. Nathan's going to yell.\""],
  leona: ["\"You beat me in the last round. You deserved to. I played my average.\"", "\"I beat you in the last round. I'm not entirely sure how. You may have been tired.\""],
  dmitri: ["\"I have looked. It is still daylight.\" He pulls the blanket closer. \"Ask me again after midnight. Then we will both be playing.\"", "\"Two wins, and I was awake for one of them. I will not say which.\" The blanket goes up an inch. \"You should try not sleeping. It makes one very patient.\""],
  maisie: ["\"Repossessed, I were. Robots and all.\" She's grinning about it. \"Come by the porch sometime, love. Show me how you got the wheels off.\"", "\"There's a robot left over. I've never had owt left over.\" She turns the card round, as if there might be a bill on the back. \"Good game, love. I mean it.\""],
  hedda: ["\"The Pre-Winners' Final. You won it. It turns out it was the Not-Winners' Final, which is exactly my point.\"", "\"I won the Pre-Winners' Final! Against YOU! I'm keeping the name.\""],
  trixie: ["\"You got the queen again! She's not upset. I asked her.\"", "\"That's my one! One whole win! I've told the fly from the table. She's ever so pleased for me.\""],
  sammy: ["\"Defeat becomes me.\" The low voice, one hand on his lapel. Then the ordinary one: \"I've had that ready since lunch. Good game.\"", "\"I haven't got a line for winning.\" In his ordinary voice. \"I've got eleven for losing. I'll have to sit down and write one.\""] };
scene("pl3_opp", {
  steps: [
    PL_OUT,
    ...Object.keys(R3OPP).map(id => ({ when: (s)=>Y3(s) === id, show: id })),
    { text: (s) => CAP(NM(s, Y3(s) || "nathan")) + " has come out of the dome after you, and is waiting for the cards like everybody else." },
    ...[].concat(...Object.entries(R3OPP).map(([id, [w, l]]) => [
      { when: (s)=>Y3(s) === id && s.duels["placement_r3"] === "won", say: id, alias: AL[id], text: w },
      { when: (s)=>Y3(s) === id && s.duels["placement_r3"] !== "won", say: id, alias: AL[id], text: l }])), Object.assign(LEARN("sammy_x_placement", "sammy_x_voice_act"), { when: (s)=>Y3(s) === "sammy" }), Object.assign(LEARN("trixie_x_placement", "trixie_deck"), { when: (s)=>Y3(s) === "trixie" }), Object.assign(LEARN("hedda_x_placement"), { when: (s)=>Y3(s) === "hedda" }), Object.assign(LEARN("maisie_x_placement", "maisie_4"), { when: (s)=>Y3(s) === "maisie" }), Object.assign(LEARN("dmitri_x_placement", "dmitri_x_insomnia"), { when: (s)=>Y3(s) === "dmitri" }), Object.assign(LEARN("leona_x_placement"), { when: (s)=>Y3(s) === "leona" }), Object.assign(LEARN("baylee_x_placement", "baylee_x_yup"), { when: (s)=>Y3(s) === "baylee" }), Object.assign(LEARN("nathan_x_placement"), { when: (s)=>Y3(s) === "nathan" }),
    { time: 1 }
  ]
});

scene("pl3_rana", {
  steps: [
    PL_OUT,
    { show: "rana" },
    { when: (s) => !!s.flags["pl1_rana_done"], text: "Rana is back on the curb behind Dome 1, cutting three cards to the top." },
    { when: (s) => !(s.flags["pl1_rana_done"]), text: "Behind Dome 1, where the path gives up and the ferns begin, Rana is sitting on the curb, cutting three cards to the top." },
    { when: R1W, say: "rana", text: "\"One and two. Reyes in the last. I should've beaten him faster.\" Flat. \"Whatever. It's provisional.\"" },
    Object.assign(LEARN("rana_x_placement", "rana_habit"), { when: R1W }),
    { when: (s)=>!R1W(s), say: "rana", text: "\"Two and one. Bell got me in the middle.\" Flat. \"Whatever. It's provisional.\"" },
    Object.assign(LEARN("rana_x_placement", "rana_habit"), { when: (s)=>!R1W(s) }),
    { time: 1 }
  ]
});

scene("pl3_tomi", {
  steps: [
    PL_OUT,
    { show: "tomi" },
    N("{^tomi} is on his crate by the board with three binders now, paying out to nobody in particular."),
    { say: "tomi", text: "\"Oh and three! Paid in full, borrowed deck back with a thank-you note. Retired.\"" },
    LEARN("tomi_x_placement", "tomi_deck"),
    { say: "tomi", text: "\"Book closes when the last table does. Park and Fullington are roommates, so I've got odds on them drawing out of politeness.\"" },
    LEARN("junho_x_rooms_with_teobalt", "tomi_2"),
    { time: 1 }
  ]
});

scene("pl3_nathan", {
  steps: [
    PL_OUT,
    { show: "nathan" },
    { when: (s)=>Y3(s) === "nathan", jump: "derby" },
    { say: "nathan", text: "\"Bell got me! She looked at my cards like they owed her money! Two and one, though. TWO AND ONE, Rowan!\"" },
    LEARN("nathan_x_placement", "inya_x_placement"),
    { say: "nathan", text: "\"I'm going to be unbearable at supper. More than usual. Baylee's already said 'yup' about it.\"" },
    LEARN("baylee_x_yup"),
    { time: 1 },
    { end: true },
    { label: "derby" },
    { scene: "pl3_opp" }
  ]
});

// Begegnung: Inya (3–0, als Erste fertig nach Rowan)
scene("pl3_inya", {
  steps: [
    PL_OUT,
    { when: (s)=>!!s.flags["pl_enc_inya"], jump: "again" },
    { show: "inya", for: 4 },
    N("Somebody falls into step beside you without a word. {^inya}, hands in her hoodie pocket, the clip in her hair slightly askew, as if she had been running."),
    { when: UN("inya"), say: "inya", alias: AL.inya, text: "\"Inya. Bell. Bungalow three.\"" },
    MET("inya", "Inya Bell"),
    { say: "inya", text: (s) => { const g = PL_GAME(s, "inya", 3), o = g ? g.opp : "nathan";
      return o === "nathan" ? "\"Three and oh.\" She says it the way other people say the time. \"Your roommate played like he was trying to scare off a bear. I played like I was the bear.\""
        : "\"Three and oh.\" She says it the way other people say the time. \"" + CAP(NM(s, o)) + " played well. I played better. It isn't complicated.\""; } },
        LEARN("inya_x_placement"),
    { when: (s)=>!KNOWS(s, "inya_3"), say: "inya", text: "\"I keep a page in the back of my notebook. Every loss, one line, what I should have done.\" She pulls it out of the pocket, opens it at today. \"Nothing. There's nothing to write.\"" },
    { when: (s)=>KNOWS(s, "inya_3"), say: "inya", text: "\"The notebook.\" She pulls it out of the pocket, opens it at today. \"Nothing. There's nothing to write.\"" },
    LEARN("inya_3"),
    { say: "inya", text: "\"It feels wrong. Like a step that isn't there in the dark.\"" },
    { when: (s)=>PL_WINS(s, "rowan", 3) === 3, say: "inya", text: "\"You too. Three and oh. Good.\" A short, narrow look. \"Then tomorrow I'll take it off you, and it'll mean something.\"" },
    { when: (s)=>PL_WINS(s, "rowan", 3) === 2, say: "inya", text: "\"Two and one, you. You're close. Close is where I like people.\"" },
    { when: (s)=>PL_WINS(s, "rowan", 3) < 2, say: "inya", text: "\"You'll climb. Tomorrow it counts. I'll be watching, so climb properly.\"" },
    TELL("inya", "rowan_x_placement_record"),
    { choice: [
      { text: "\"Congratulations. Really.\"", steps: [
        ME("\"Congratulations. Really.\""),
        { say: "inya", text: "\"Don't.\" But she almost smiles. \"…Okay. Thanks. Once.\"" },
        AFF("inya", 1, "Meant it, and kept it short") ] },
      { text: "\"Write something anyway. What you'd do if you'd lost.\"", steps: [
        ME("\"Write something anyway. What you'd do if you'd lost.\""),
        { text: "She looks at you for a long moment. Then she writes, small and fast, one line, and turns the notebook away before you can read it." },
        { say: "inya", text: "\"That's cheating.\" She puts the notebook away. \"It's good cheating. I'll allow it.\"" },
        AFF("inya", 2, "Gave her something to write"),
        NOTE("inya", "Went three and oh in the placements and found it unsettling to have nothing to write in the back of her notebook.") ] },
      { text: "\"Who's next for you? Tomorrow, I mean.\"", steps: [
        ME("\"Who's next for you? Tomorrow, I mean.\""),
        { say: "inya", text: "\"Whoever's twenty places up. Every day.\" Flat. \"Then twenty more.\"" }, LEARN("inya_x_ladder_plan") ] }
    ] },
    { say: "inya", text: "\"I'm going to go and tell Rana. She'll probably say 'whatever'. I've decided that means well done.\"" },
    LEARN("rana_habit"),
    { text: "She goes, hands still in her pocket, at the pace of somebody who has already decided where the next twenty places are." },
    { flag: "pl_enc_inya" },
    { time: 5 },
    ENC_END,
    { end: true },
    { label: "again" },
    { show: "inya" },
    { say: "inya", text: "\"Still nothing to write. I'm getting used to it. I don't like it.\"" },
    { time: 1 }
  ]
});

// ══ Die Rangkarten: alle Tische sind fertig (Ereignis pl_final, PL_LAST Minuten nach Rowans dritter Runde) ══
scene("pl_final", {
  background: "trial_dome",
  steps: [
    { when: (s)=>PL_HERE(s), jump: "here" },
    { show: "tomi" },
    { text: "Running feet, a yellow bandana, a binder held over his head like a roof." },
    T("tomi", "\"WILDCARD! Cards! Last table's done and Zeynep's handing out the CARDS! You've got a NUMBER!\""),
    { goto: "trial_dome", travel: 10 },
    { label: "here" },
    { text: "The last slip comes in from Dome 1. Zeynep reads it under her breath as she stamps it: \"Park, one. Fullington, nothing.\" Thud." },
    { text: "And for a moment both domes are completely quiet, because for the first time since half past one, nobody on the island is playing a placement." },
    { run: (s) => { const path = PLK.map(k => s.duels[k] === "won" ? "W" : "L").join(""); s.vars["placement_wins"] = PW(s); s.vars["ladder"] = PL_RANKS[path]; } },
    { say: "hana", text: "\"All results recorded. Ranking is a measurement, not a verdict, Mr. Vance. Zeynep.\"" },
    LEARN("hana_x_measurement"),
    { show: "zeynep" },
    { text: "Zeynep works down the line of first-years at the console, one card each, a stamp each. When she reaches you, she stamps it with a brisk, authoritative thud, and hands it over." },
    { say: "zeynep", text: "\"Provisional ladder placement. Season one. Congratulations, you exist. On paper.\"" },
    { text: (s) => "The card reads: PROVISIONAL — RANK " + s.vars["ladder"] + " OF " + PLACEMENT(s).of + "." },
    WITNESS(["zeynep", "hana", "rox"], "rowan_x_placement_record"),
    { when: (s)=>PW(s) === 3, say: "zeynep", text: "\"Four of you went three and nothing. A girl in the Tower has the best tiebreak. She said sorry to all three of hers.\"" },
    Object.assign(LEARN("georgie_x_placement"), { when: (s)=>PW(s) === 3 }),
    { when: (s)=>PW(s) === 1 || PW(s) === 2, say: "zeynep", text: "\"Ties go on your opponents' records. Lose late, and you lost to somebody good. Lose early, and you didn't.\"" },
    { when: (s)=>PW(s) === 0, say: "zeynep", text: "\"One name under yours. She seemed perfectly content with it.\"" },
    Object.assign(LEARN("marit_x_placement"), { when: (s)=>PW(s) === 0 }),
    // Belohnung je Bilanz
    { when: (s)=>PW(s) === 3, say: "zeynep", text: "\"The council pays the unbeaten in cardboard.\" Two booster packs, still in their foil, slide across the console." },
    { when: (s)=>PW(s) === 3, item: "Booster Pack", n: 2 },
    { when: (s)=>PW(s) === 3, say: "zeynep", text: "\"And one from the prize tin.\" A single card in a hard plastic sleeve. \"Not prize print.\"" },
    { when: (s)=>PW(s) === 3, card: "Gathering Storm", rarity: "prismatic" },
    { when: (s)=>PW(s) === 2, say: "zeynep", text: "\"Two wins, one pack from the council.\" It slides across the console, still in its foil. \"Don't open it on the lawn. People watch.\"" },
    { when: (s)=>PW(s) === 2, item: "Booster Pack" },
    { when: (s)=>PW(s) === 1, say: "zeynep", text: "\"One win, fifteen Smug Coins from the council tin.\" A short, exact stack. \"Ms. Kirishima calls it lunch money. She has never once paid for lunch with it.\"" },
    { when: (s)=>PW(s) === 1, coins: 15 },
    { when: (s)=>PW(s) === 0, say: "zeynep", text: "\"There is a tin for this as well.\" A single card in a hard plastic sleeve: a Resuscitation Potion. \"The joke is the council's. The rare is yours.\"" },
    { when: (s)=>PW(s) === 0, card: "Resuscitation Potion", rarity: "rare" },
    { say: "zeynep", text: "\"The board takes the first year tomorrow at quarter to eight, and then it counts: ranked games, twenty places either way, a printed sheet every Monday. Tonight you're a card in a box.\"" },
    { say: "zeynep", text: "\"Somebody always asks, so: number one is Lilia Mann. Two years running. Battle Team captain.\" The stamp goes back in its tin. \"Don't bother looking for her. She's playing the pros this weekend.\"" },
    NOTE("lilia", "Number one on the Academy ladder for two years running, and captain of the Battle Team. Plays in the pro league at weekends."),
    LEARN("lilia_x_number_one", "lilia_x_captain", "lilia_x_pro_league"),
    NOTE("zeynep", "The ladder's registrar: stamps every ranked result. Handed you your placement card."),
    LEARN("zeynep_1"),
    { think: true, text: (s) => "A hundred and " + WORDS(s.vars["ladder"] - 100) + ". I was top ten on the ladder a month ago." },
    { think: "And I am, for the first time in my life, in a room where that number does not mean what I thought it meant." },
    { show: "rox" },
    { text: "The woman with the stopwatch has not moved. She looks at you for a long moment, at your hands, at your shoulders, and then at the rest of you. She says nothing. She makes a very small mark on a clipboard." },
    { flag: "placement_done" },
    { time: 15 },
    // Ausklang statt hartem Schnitt: Rowan bleibt in Dome 2 stehen (PL_IN); danach freie Zeit bis zum Abendessen um 18:00
    { run: (s) => { s.vars["pl_phase"] = "done"; } },
    { text: "And then it is over, the way the end of an exam is over: all at once, with nobody quite believing it." },
    { text: "All around you thirty-seven other people are holding thirty-seven other cards. Some are comparing them. Some have put them away very fast, in an inside pocket, without looking." },
    { when: (s)=>s.duels["placement_rana"] === "won", think: "Rana won her last. One win in three for her, and it came at the end. I hope somebody tells her that counts." },
    Object.assign(LEARN("rana_x_placement"), { when: (s)=>s.duels["placement_rana"] === "won" }),
    { when: (s)=>s.duels["placement_rana"] !== "won", think: "Rana won her last. Two in three for her, and one of them was me. She'll remember the loss in the middle longer than either." },
    Object.assign(LEARN("rana_x_placement"), { when: (s)=>s.duels["placement_rana"] !== "won" }),
    { text: "The benches empty for the last time, slower now. People stop in the doorway and look back at the ten dark tables, as if they might do something else. From the lawn come the sounds of the afternoon winding down: a laugh, a chair scraped back, the Tower collecting its people." },
    { text: "Ms. Kirishima has stayed behind. She is folding up the judges' chairs along the wall herself, one at a time, left-handed." },
    LEARN("hana_3"),
    { think: "Supper's at six, at Mama Odalys's. Until then the island is mine, and for once nobody is going to look at my hands." },
    PL_IN(12, 10)
  ]
});

// ── Nach den Placements (bis zum Abendessen): ein paar bleiben noch auf dem Rasen ──
scene("pl3_georgie", {
  steps: [
    PL_OUT,
    N("{^georgie} sits at the very edge of the grass with the dragon in her lap and her deck box shut, looking like somebody who has just been let out of somewhere."),
    { when: UN("georgie"), say: "georgie", alias: AL.georgie, text: "\"You're Rowan Vance. They read it out on the Quad. I'm Georgie.\" She goes pink. \"Santa. Georgie Santa.\"" },
    MET("georgie", "Georgie Santa"),
    { say: "georgie", text: "\"Three.\" Very quietly. \"I said sorry to all of them. Branden says that's cheating.\"" },
    LEARN("georgie_x_placement", "georgie_habit"),
    { when: (s)=>!!s.flags["pl_georgie_bench"], say: "georgie", text: "\"You sat at the side. Thank you. I didn't look.\" A pause. \"Once. I looked once.\"" },
    Object.assign(TELL("georgie", "rowan_x_georgie_bench"), { when: (s)=>!!s.flags["pl_georgie_bench"] }),
    { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"], say: "georgie", text: "\"You weren't on the bench.\" Not accusing; reporting it, the way she would report a ruling. \"It's all right. I counted the steps instead.\"" },
    Object.assign(LEARN("georgie_x_counts_steps"), { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"] }),
    Object.assign(TELL("georgie", "rowan_x_missed_georgie_bench"), { when: (s)=>!!s.flags["georgie_bench_promise"] && !s.flags["pl_georgie_bench"] }),
    { choice: [
      { text: "\"Three wins. You should be proud.\"", steps: [
        ME("\"Three wins. You should be proud.\""),
        { say: "georgie", text: "\"I'm —\" She tries the word, and puts it down again. \"…pleased. Proud is for after. Ms. Kirishima said.\"" }, LEARN("hana_5") ] },
      { text: "\"How was the walking in?\"", when: (s)=>KNOWS(s, "georgie_x_minds_walking_in") || !!s.flags["georgie_bench_promise"], steps: [
        ME("\"How was the walking in?\""),
        { say: "georgie", text: "\"Fourteen steps. Then a table.\" She almost smiles. \"It's always a table.\"" },
        LEARN("georgie_x_counts_steps"),
        AFF("georgie", 1, "Asked the right question") ] },
      { text: "\"You look like somebody who's just been let out of somewhere.\"", when: (s)=>!(KNOWS(s, "georgie_x_minds_walking_in") || s.flags["georgie_bench_promise"]), steps: [
        ME("\"You look like somebody who's just been let out of somewhere.\""),
        { say: "georgie", text: "\"Domes are very loud when you win.\" She smooths the dragon's ear flat. \"Nobody says anything. Everybody looks.\"" },
        { say: "georgie", text: "\"I counted the steps out. Fourteen. It's the same as in, so that's all right.\"" },
        LEARN("georgie_x_counts_steps"),
        AFF("georgie", 1, "Noticed without making a fuss") ] }
    ] },
    { time: 2 }
  ]
});

scene("pl3_branden", {
  steps: [
    PL_OUT,
    { when: UN("branden"), say: "branden", alias: AL.branden, text: "\"I'm Branden Sunflower and I'm NOT TALKING ABOUT IT.\"" },
    MET("branden", "Branden Sunflower"),
    { when: (s)=>!s.flags["pla3_georgie-branden"], say: "branden", text: "\"She said SORRY. Ten times now! And this one COUNTED!\"" },
    { when: (s)=>!!s.flags["pla3_georgie-branden"], say: "branden", text: "\"It says PROVISIONAL.\" He has his rank card in both hands, very close to his face. \"That means it's not finished. That means it can go UP.\"" },
    LEARN("branden_4", "georgie_habit"),
    { say: "branden", text: "\"Two and one, though. Two and one's GOOD. For somebody ancient it'd be amazing.\"" },
    LEARN("branden_x_placement", "branden_x_ancient"),
    { when: (s)=>!!s.flags["pl_branden_after"], say: "branden", text: "\"And you said after. It's after.\"" },
    { choice: [
      { text: "\"Not today, Branden. Today's done.\"", steps: [
        ME("\"Not today, Branden. Today's done.\""),
        { say: "branden", text: "\"Ancient people.\" But he says it with a sigh, like a ten-year-old who has had a very long day, which is what he is." }, LEARN("branden_x_ten") ] },
      { text: "\"Next time she'll say sorry eleven times.\"", steps: [
        ME("\"Next time she'll say sorry eleven times.\""),
        { say: "branden", text: "\"NEXT TIME she'll say it to the FLOOR, because I'll be too far ahead to hear it.\"" } ] }
    ] },
    { time: 2 }
  ]
});

scene("pl3_ashton", {
  steps: [
    PL_OUT,
    { when: UN("ashton"), say: "ashton", alias: AL.ashton, text: "\"Ashton Beaumont-Lyle. You'll know the name. If you don't, nobody does.\"" },
    MET("ashton", "Ashton Beaumont-Lyle"),
    { say: "ashton", text: "\"'Provisional,'\" he reads off his card, holding it at arm's length, like a wine. \"One and two, and the island calls me *provisional*. I have been called worse, Vance, but only by people who had met me.\"" },
    LEARN("ashton_x_placement"),
    { when: (s)=>!s.flags["pla3_ashton-viktor"], say: "ashton", text: "\"The last one I looked at the cards the whole time.\" He considers his rose. \"It was very dull, and I loved it.\"" },
    { when: (s)=>!!s.flags["placement_won"], say: "ashton", text: "\"And you won yours. Of course you did. I shall want it turn by turn, the next time I catch you, with the hesitations left in.\"" },
    { when: (s)=>!!s.flags["placement_lost"], say: "ashton", text: "\"And yours went against you. It will have been the room, not the cards. Rooms pass, Vance. I have lost in some excellent ones.\"" },
    TELL("ashton", "rowan_x_placement_record"),
    { time: 2 }
  ]
});

scene("pl3_jessica", {
  steps: [
    PL_OUT,
    { when: UN("jessica"), say: "jessica", alias: AL.jessica, text: "\"Mr. Vance. Jessica Montclair. You were read out on the Quad, and one does listen.\"" },
    MET("jessica", "Jessica Montclair"),
    { say: "jessica", text: "\"Two and one. Respectable, which is what I was sent here to be.\"" },
    LEARN("jessica_x_placement", "jessica_x_respectable"),
    { say: "jessica", text: "\"Mr. Beaumont-Lyle won his last by looking at his cards. I noticed. I shall not tell him I noticed.\"" },
    LEARN("jessica_x_ashton"),
    { say: "jessica", text: "\"Yours is done, and you are upright. I shall not ask the result on a lawn. Tell me when there is somewhere to sit.\"" },
    { time: 2 }
  ]
});

// ══ Wer wann wo steht (für 90-people.js): [tag, Figur, Szene, Stelle, offen, „!“] ══
// Sitzplätze: Sieger links (x-1, y), Verlierer rechts (x+2, y), solange das Spiel läuft; danach die Danach-Plätze (Bank, Vorplatz, Tür).
const PP = (r) => (s) => s.day === 1 && PL_PH(s) === "p" + r;
const D1 = (x, y) => ["campus_west__1", x, y, "fest"], D2 = (x, y) => ["campus_west__2", x, y, "fest"], O = (x, y) => ["campus_west", x, y];
const PEOPLE = [], put = (tag, id, sc, spot, open, alert) => PEOPLE.push([tag, id, sc, spot, open, alert || null]);
const GEO = [[1, "georgie-magnus"], [2, "georgie-gideon"], [3, "georgie-branden"]];
for (const [r, T] of [[1, R1T], [2, R2T], [3, R3T]]) for (const [key, dome, x, y] of T.concat(GEO.filter(g => g[0] === r).map(g => [g[1], 1, 15, 7]), Object.entries(FIX[r] || {}).map(([k, t]) => [k, t[0], t[1], t[2]]))) {
  const [a, b] = key.split("-"), M = dome === 1 ? D1 : D2;
  for (const [id, sx] of [[a, x - 1], [b, x + 2]])
    put("s" + r + "_" + key, id, "plw" + r + "_" + key, M(sx, y), (s) => { if (!PP(r)(s)) return false; const g = PL_GAME(s, id, r); return !!g && g.key === key && !PL_OVER(s, id, r); });
}
// Wohin eine Figur laut Text gegangen ist (Begegnungen), dort steht sie dann auch, statt an ihrem Danach-Platz: [Runde, Figur, Szene,
// Platz, solange]. Gilt eine Zeile, weicht der AFT-Platz derselben Figur in derselben Runde.
const MOVES = [
  [1, "nathan", "pl1_nathan", D2(10, 8), (s) => !!s.flags["pl_enc_nathan"] && !PL_OVER(s, "baylee", 1)],     // hinter Baylees Stuhl (Tisch 9/7)
  [1, "nathan", "pl1_nathan", O(19, 47), (s) => !!s.flags["pl_enc_nathan"] && PL_OVER(s, "baylee", 1)],      // bei Baylee und Trixie draußen
  [1, "branden", "pl1_branden", D1(13, 8), (s) => !!s.flags["pl_enc_branden"] && GEO_LIVE(s)],               // an Georgies Tisch
  [1, "branden", "pl1_branden", O(14, 49), (s) => !!s.flags["pl_enc_branden"] && !GEO_LIVE(s)],              // an der Ergebnistafel
  [2, "pippa", "pl2_pippa", D1(19, 9), (s) => !!s.flags["pl_enc_pippa"] && GEO_LIVE(s)],                     // neben Ms. Kirishima
  [2, "pippa", "pl2_pippa", D1(28, 17), (s) => !!s.flags["pl_enc_pippa"] && !GEO_LIVE(s)],                   // bei Georgie (hintere Bank)
  [3, "inya", "pl3_inya", O(6, 43), (s) => !!s.flags["pl_enc_inya"]],                                        // bei Rana auf dem Bordstein
];
const MOVED = (s, r, id) => MOVES.some(m => m[0] === r && m[1] === id && m[4](s));
MOVES.forEach(([r, id, sc, spot, c], i) => put("m" + r + "_" + i, id, sc, spot, (s) => PP(r)(s) && PL_OVER(s, id, r) && !!c(s)));
const AFT = (r, id, sc, spot, extra, alert) => put("a" + r + (extra ? "_" + sc : ""), id, sc, spot, (s) => PP(r)(s) && PL_OVER(s, id, r) && (!extra || !!extra(s)) && !MOVED(s, r, id), alert);
const NX = (id) => (s) => NEXT(id)(s) && !s.flags[NK(id)(s)];
const ENC = (k) => (s) => !s.flags[k];
const KEY = (id, r, key) => (s) => { const g = PL_GAME(s, id, r); return !!g && g.key === key; };
// Pause 1
[["rana", "pl1_rana", O(6, 42)], ["nathan", "pl1_nathan", O(21, 49), null, ENC("pl_enc_nathan")], ["hedda", "pl1_hedda", O(9, 49), null, NX("hedda")],
 ["baylee", "pla1_baylee-trixie", O(18, 46)], ["trixie", "pla1_baylee-trixie", O(20, 46), null, NX("trixie")], ["tomi", "pl1_tomi", O(13, 49)],
 ["freddie", "pl1_freddie", D1(2, 15)], ["inya", "pl1_inya", O(10, 46)], ["anni", "pl1_anni", D1(30, 15), null, NX("anni")], ["ed", "pl1_ed", D2(30, 14)],
 ["tobias", "pl1_tobias", O(28, 47), null, NX("tobias")], ["ashton", "pl1_ashton", O(20, 44)], ["jessica", "pl1_jessica", O(26, 46), null, NX("jessica")],
 ["fiona", "pl1_fiona", O(32, 46), null, NX("fiona")], ["sammy", "pl1_sammy", O(30, 46), null, NX("sammy")],
 ["gideon", "pla1_gideon-livvie", O(10, 48)], ["livvie", "pla1_gideon-livvie", O(8, 48)], ["leona", "pla1_leona-dmitri", O(23, 44)], ["dmitri", "pla1_leona-dmitri", O(26, 44)],
 ["freya", "pla1_freya-viktor", O(16, 50), null, NX("freya")], ["viktor", "pla1_freya-viktor", O(14, 50)], ["sunny", "pla1_sunny-rafa", O(33, 49)], ["rafa", "pla1_sunny-rafa", O(31, 49)],
 ["eberhart", "pla1_eberhart-junho", D2(8, 18)], ["junho", "pla1_eberhart-junho", D2(10, 18)], ["noor", "pla1_noor-marit", D2(22, 18), null, NX("noor")], ["marit", "pla1_noor-marit", D2(24, 18)],
 ["pippa", "pla1_pippa-victoria", D1(8, 18)], ["victoria", "pla1_pippa-victoria", D1(10, 18)], ["eloise", "pla1_eloise-mikoto", D2(26, 18)], ["mikoto", "pla1_eloise-mikoto", D2(28, 18)],
 ["georgie", "pla1_georgie-magnus", D1(2, 16)], ["magnus", "pla1_georgie-magnus", D1(4, 18)], ["teobalt", "pla1_teobalt-cas", D1(22, 18)], ["cas", "pla1_teobalt-cas", D1(24, 18)],
 ["branden", "pl1_branden", O(23, 48), null, ENC("pl_enc_branden")], ["maisie", "pl1_maisie", O(13, 47)]
].forEach(([id, sc, spot, extra, alert]) => AFT(1, id, sc, spot, extra, alert));
// Pause 2
[["inya", "pl2_inya", O(10, 46)], ["rana", "pl2_rana", D1(2, 14)], ["nathan", "pl2_nathan", O(21, 49), null, NX("nathan")], ["pippa", "pl2_pippa", O(29, 49), null, ENC("pl_enc_pippa")],
 ["baylee", "pl2_baylee", O(18, 46), null, NX("baylee")], ["eloise", "pl2_eloise", O(20, 46)], ["eberhart", "pl2_eberhart", D1(8, 18)], ["freddie", "pl2_freddie", O(60, 36), null, ENC("pl_enc_freddie")],
 ["branden", "pl2_branden", O(23, 48)], ["jessica", "pl2_jessica", O(26, 46), (s) => KEY("jessica", 2, "branden-jessica")(s) || X2(s) === "jessica"],
 ["fiona", "pl2_fiona", O(32, 46), (s) => KEY("fiona", 2, "branden-fiona")(s) || X2(s) === "fiona"], ["dmitri", "pl2_dmitri", O(26, 44), null, NX("dmitri")], ["tomi", "pl2_tomi", O(13, 49)],
 ["sunny", "pl2_sunny", O(28, 44)], ["leona", "pl2_leona", O(23, 44), null, NX("leona")], ["junho", "pla2_junho-rafa", D2(10, 18)], ["rafa", "pla2_junho-rafa", D2(8, 18)],
 ["georgie", "pl2_georgie", D1(30, 16)], ["gideon", "pl2_gideon", O(11, 48)], ["mikoto", "pla2_mikoto-marit", D2(28, 18)], ["marit", "pla2_mikoto-marit", D2(26, 18)],
 ["magnus", "pl2_magnus", D1(22, 18)], ["ashton", "pl2_ashton", O(20, 44)], ["cas", "pla2_cas-victoria", D2(22, 18)], ["victoria", "pla2_cas-victoria", D2(24, 18)],
 ["livvie", "pl2_livvie", D2(30, 15)], ["hedda", "pl2_hedda", O(9, 49), null, NX("hedda")], ["sammy", "pl2_sammy", O(13, 47), null, NX("sammy")],
 ["maisie", "pl2_maisie", O(18, 48), null, NX("maisie")], ["trixie", "pl2_trixie", O(30, 50), null, NX("trixie")],
 ["freya", "pl2_freya", O(16, 50), (s) => X2(s) === "freya"], ["tobias", "pl2_tobias", O(28, 47), (s) => X2(s) === "tobias"],
 ["noor", "pl2_noor", D2(4, 18), (s) => X2(s) === "noor"], ["anni", "pl2_anni", D1(30, 15), (s) => X2(s) === "anni"]
].forEach(([id, sc, spot, extra, alert]) => AFT(2, id, sc, spot, extra, alert));
// Pause 3 (die Gegner der dritten Runde stehen gleich nach Rowans Spiel draußen)
[["inya", "pl3_inya", O(25, 49), null, ENC("pl_enc_inya")], ["nathan", "pl3_nathan", O(21, 49)], ["rana", "pl3_rana", O(6, 42)], ["tomi", "pl3_tomi", O(13, 49)],
 ["rafa", "pla3_rafa-marit", D2(8, 18)], ["marit", "pla3_rafa-marit", D2(10, 18)], ["cas", "pla3_cas-ed", D2(28, 15)], ["ed", "pla3_cas-ed", D2(30, 14)],
 ["georgie", "pla3_georgie-branden", D1(30, 16)], ["branden", "pla3_georgie-branden", D1(28, 16)], ["gideon", "pla3_gideon-mikoto", D1(8, 18)], ["mikoto", "pla3_gideon-mikoto", D1(10, 18)],
 ["eberhart", "pla3_eberhart-sunny", D1(22, 18)], ["sunny", "pla3_eberhart-sunny", D1(24, 18)], ["ashton", "pla3_ashton-viktor", O(20, 44)], ["viktor", "pla3_ashton-viktor", O(22, 44)],
 ["victoria", "pla3_victoria-eloise", D2(22, 18)], ["eloise", "pla3_victoria-eloise", D2(24, 18)],
 ["noor", "pla3_noor-pippa", D2(4, 18), KEY("noor", 3, "noor-pippa")], ["pippa", "pla3_noor-pippa", D2(6, 18), KEY("pippa", 3, "noor-pippa")],
 ["junho", "pla3_junho-teobalt", D1(4, 18)], ["teobalt", "pla3_junho-teobalt", D1(6, 18)],
 ["baylee", "pl3_opp", O(18, 46), (s) => Y3(s) === "baylee"], ["leona", "pl3_opp", O(24, 51), (s) => Y3(s) === "leona"], ["dmitri", "pl3_opp", O(27, 51), (s) => Y3(s) === "dmitri"],
 ["maisie", "pl3_opp", O(19, 46), (s) => Y3(s) === "maisie"], ["hedda", "pl3_opp", O(9, 49), (s) => Y3(s) === "hedda"], ["trixie", "pl3_opp", O(30, 50), (s) => Y3(s) === "trixie"],
 ["sammy", "pl3_opp", O(13, 47), (s) => Y3(s) === "sammy"]
].forEach(([id, sc, spot, extra, alert]) => AFT(3, id, sc, spot, extra, alert));
// Staff in den Pausen, danach ein paar auf dem Rasen
const ANYP = (s) => s.day === 1 && /^p[123]$/.test(PL_PH(s)), PD = (s) => s.day === 1 && PL_PH(s) === "done" && s.minutes < 1080;
put("pl", "zeynep", "pl_zeynep", D2(21, 4), (s) => ANYP(s) || (PD(s) && s.minutes < 1065));
put("pl", "hana", "pl_hana", D1(17, 10), ANYP);
put("pl3", "hana", "pl_hana", D2(5, 5), (s) => PD(s) && s.minutes < 1050);
put("pl1", "rox", "pl1_rox", O(12, 46), PP(1));
put("pl2", "rox", "pl2_rox", D1(2, 15), PP(2));
put("pd", "georgie", "pl3_georgie", O(18, 46), PD); put("pd", "branden", "pl3_branden", O(23, 48), PD);
put("pd", "ashton", "pl3_ashton", O(20, 44), PD); put("pd", "jessica", "pl3_jessica", O(26, 46), PD);
STORY.plPeople = PEOPLE;
// Tische je Runde für Prüfungen und andere Dateien: STORY.plSeats(s, r) → { "a-b": [Dome, x, y] }
STORY.plSeats = SEATS;

})(defineWorld,defineScene);</script>
