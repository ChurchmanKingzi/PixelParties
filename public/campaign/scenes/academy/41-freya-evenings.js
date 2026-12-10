// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL „Freyas Abende“. Story-Autoren müssen diese Datei NICHT lesen. Schnittstelle (nur lesen):
//   STORY.freya.visits(s) Besuche · nights(s) Nächte · tier(s) Flirt-Stufe 1–3 · slept(s) mindestens eine Nacht · openSecret(s)
//   alle wissen es · friendsOnly(s) Rowan hat abgelehnt · tonight(s) heute Abend auf ihrer Veranda gewesen.
//   Szenen zum Einhängen: freya_evening (Veranda, 90-people.js), freya_public / freya_open (Abendessen, 45-days.js).
//   Ältere Story-Dateien lesen noch Flags direkt (freya_slept, freya_open_secret, vars.freya_visits …); neue nehmen STORY.freya.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// FREYAS ABENDE — eingehängt (Testfassung ab Tag 2, siehe 45-days.js und 90-people.js).
//
// SO IST ES EINGEHÄNGT:
//   · Freya ist ab Tag 2 jeden Abend von 22:00 bis 23:00 („wicked by ten“) als anklickbare Figur auf der Veranda von Bungalow 2
//     (90-people.js, Spot commons 16/25, wie row_b2 an Tag 1) → freya_evening. Die Abendregel (91-ambient.js, STORY.evening;
//     umgesetzt in 99-talk-route.js) beschränkt den Platz aus 90-people.js (dort 18:00–23:00) auf ab 22:00: vorher isst sie bei
//     Mama (18:00–19:30) und sitzt dann bis 22:00 an der Feuerstelle (Tag 5: am Bonfire; dort Smalltalk ihrer Stufe, eve_freya_<stufe>),
//     ab 23:00 schläft sie in Bungalow 2. Am Abend von Fionas Truth or Dare (s.vars.tod_day) ist sie ab 21:30 nicht dort (sie
//     sitzt am Feuer). Die Zweige „vor 21:30“ unten (Besuch 1: Buch auf dem Gesicht, „It is not ten“; early) bleiben für ältere
//     Spielstände stehen, kommen aber nicht mehr vor.
//   · freya_night / freya_night_again: vor dem Morgen ein run-Schritt mit Tag +1 (freya_night 06:00, freya_night_again
//     06:30); freya_morning endet auf der Bungalow-Reihe (goto commons_beach), freya_nathan spielt in Bungalow 7 (goto
//     commons_room), freya_night_again endet auf der Reihe. Der Schlaf-Mechanismus (sleep) wird dabei übersprungen.
//   · freya_public / freya_open: im Commons-Abendessen (commons_supper in 45-days.js): Mama Odalys steht ab Tag 2 von
//     18:00 bis 19:30 in der Küche (Bungalow 1); wer sie anspricht, isst mit. freya_open ab Tag 4, sonst freya_public ab
//     Tag 3 (beide prüfen ihre Bedingungen selbst); spielt keins, kommt eine kurze allgemeine Abendessen-Zeile.
//
// URSPRÜNGLICHER VORSCHLAG:
// Wann/wo: ab Tag 2, abends nach dem Commons-Abendessen (18:00, Bungalow 1) bis etwa 23:00. Ort: Veranda von Bungalow 2
//   bzw. die Holzstufen hinter dem Bungalow, die zur Bucht hinuntergehen. Freyas Stunde ist „ab zehn“ (Fähre: „I'm wicked
//   by ten“); vor 21:30 liegt sie in Besuch 1 noch unter ihrem Buch und kommentiert das, alles andere läuft zu jeder Abendzeit.
// Einhängen: EINE Aktion an Freyas Abendplatz (Bungalow 2 / commons, Spot wie in row_b2), z. B.
//   { label: "Visit Freya", scene: "freya_evening", when: (s)=>s.day>=2 && s.minutes>=1080 && s.minutes<1380 && !!s.flags["met_freya"] }
//   freya_evening verteilt selbst: Besuch 1 → 2 → 3 (Einladung) → danach freya_again. Ein Besuch pro Abend (s.vars.freya_day).
//   Vorwissen: Hedda, Trixie und Mama Odalys sind bekannt (welcome_supper an Tag 1 ist Pflicht und setzt met_hedda/_trixie/
//   _odalys/_freya); ihre say-Zeilen tragen trotzdem Aliasse. Tomi nur mit met_tomi. Fähre, row_b2 und die Freya-Chats sind
//   optional: was dort gesagt wurde, steht nur hinter Flags (chat_freya_2, freya_said_wicked); Nathans Fähren-Echo in
//   freya_nathan nur mit nathan_tell_beat && nathan_read_list.
// Tageswechsel: freya_night spielt die Abblende und ruft direkt freya_morning (nächster Morgen, Bungalow 2, Morgengrauen).
//   Den Sprung auf den nächsten Tag (s.day+1, 06:00) und den Ort danach (Bungalow-Reihe, dann Bungalow 7) erledigen jetzt
//   der run-Schritt vor { scene: "freya_morning" } und die goto-Schritte (siehe „So ist es eingehängt“).
// Weitere Nächte: Nach der ersten Nacht sagt Freya (freya_morning), ihr Bett stehe ihm jederzeit offen. In freya_again kann
//   Rowan dann wieder bleiben → freya_night_again (gleiche Regeln: ausgesprochenes Ja an der Tür, Abbruch möglich, Abblende,
//   kurzer Morgen in drei wechselnden Fassungen). Einfach besuchen und gehen kostet nichts.
// Steigerung (FTIER unten): Punkte = freya_visits + 2 × freya_nights. Stufe 1 (< 6): necken wie in Besuch 1–3. Stufe 2 (6–10):
//   kühner, sagt laut, was ihr an seiner Verlegenheit Spaß macht. Stufe 3 (≥ 11): offen forsch, auch vor Hedda und Trixie.
//   Sie sagt auf Stufe 2 und 3 je einmal ausdrücklich, dass es casual bleibt (freya_said_t2 / freya_said_t3).
//   Bremse: „Ease off a little tonight?“ setzt s.vars.freya_cap = 1 (Deckel auf Stufe 1, sofort und ohne Schmollen);
//   „You don't have to be [well-behaved]“ hebt den Deckel wieder auf (freya_cap = 0). Hat Rowan abgelehnt (freya_declined /
//   freya_friends) und nie mit ihr geschlafen, bleibt sie immer auf Stufe 1.
// Nachfragen unter Freunden (freya_again, FREASK unten): Hat Rowan nicht mit ihr geschlafen, bleibt sie auf Stufe 1, fragt
//   aber ab und zu leicht nach, ob sich seine Antwort geändert hat — mit leichtem Nein, ohne Schuld, das Thema ist sofort weg.
//   Abstand: frühestens drei Besuche nach dem letzten Fragen/Nein (s.vars.freya_reask_last, Start = Besuch 3; auch ein Nein an
//   der Tür setzt den Wert), also nie zwei Besuche hintereinander. Drei Wortlaute nach s.vars.freya_reask_no (Zahl der Neins);
//   nach drei Neins fragt sie nicht mehr (Rowan kann jederzeit selbst fragen). Ja → freya_night (Ja an der Tür, Abbruch möglich,
//   Abblende, freya_morning); danach gelten die normalen Stufen.
//   Hartes Nein (freya_declined, „I don't think I want that“): sie fragt höchstens EIN einziges Mal, frühestens ab Besuch 9,
//   danach nie wieder (freya_reask_final). freya_friends (Nein schon zum Kuss): sie hat versprochen, nie wieder zu fragen, und
//   hält sich daran; Rowan kann über „I said I might change my mind“ selbst darauf kommen.
// freya_public (Szene unten): kurzer öffentlicher Moment beim Commons-Abendessen in Bungalow 1, einmalig. Einhängen z. B. im
//   Abendessen ab Tag 3: { scene: "freya_public", when: (s)=>FTIER(s)>=2 && !s.flags["freya_public_done"] } — FTIER ist nur
//   in dieser Datei sichtbar, also beim Einhängen die Bedingung nachbauen oder die Szene selbst prüfen lassen (sie beendet
//   sich auf Stufe 1 bzw. nach „keep it for the porch“ von selbst). Setzt freya_public_done, ggf. freya_porch_only.
// Offenes Geheimnis (freya_open, FOPEN unten): Schläft Rowan oft bei ihr, wird es irgendwann allgemein bekannt — vor allem
//   durch Freyas offenes Flirten und Rowans immer entspanntere Reaktionen. Auslöser: mindestens 3 Nächte UND Stufe 3 (also
//   nicht gebremst; hat Rowan „keep it for the porch“ gesagt, erst ab 6 Nächten, dann über Trixie). Oder sofort in
//   freya_public, wenn Rowan auf Stufe 3 nach 2+ Nächten mitspielt. Szene freya_open: beim Commons-Abendessen sagt Trixie
//   es geradeheraus, der Tisch reagiert, Freya ist völlig unbeeindruckt; Rowan steht dazu, zuckt die Schultern oder windet
//   sich. Setzt freya_open_secret. Einhängen: im Abendessen ab Tag 4, { scene: "freya_open" } (prüft FOPEN selbst).
//   Danach darf Nathan offen darüber reden (seine Erleichterung in freya_open; Folgeszenen dürfen das aufgreifen).
//   FÜR SPÄTERE STRÄNGE: freya_open_secret und s.vars.freya_nights sollen von den Romance-Strängen (Pippa, Fiona sind
//   romanceable) gelesen werden — wer weiß davon, wie viele Nächte, ob es öffentlich ist. Das ist bewusst als großes
//   Konfliktpotenzial gedacht (Eifersucht, Gerede, ob Rowan es beendet, wie Freya damit umgeht: sie mag keine Eifersuchtsszenen).
// Flags (alle mit Präfix freya_): freya_v1, freya_v2 (Besuch erledigt) · freya_invited (Einladung ausgesprochen) ·
//   freya_lamp_off (Besuch 1: Rowan hielt zu Heddas Motten) · freya_water (trinkt Wasser statt Schnaps) ·
//   freya_blink_rowan / freya_blink_freya / freya_sea (Besuch 2: Starr-Spiel gewonnen / verloren / nicht gespielt) ·
//   freya_kissed / freya_slow / freya_no_kiss (Besuch 2: Gutenachtkuss ja / langsamer / nein) ·
//   freya_slept (mindestens eine gemeinsame Nacht) · freya_not_yet (nicht heute, Angebot steht) · freya_declined (will das
//   nicht) · freya_friends (nach Nein zum Kuss: Besuch 3 als Freundschaftsabend, keine Einladung) · freya_door_open ·
//   freya_reoffered (in freya_again einmal nach dem Angebot gefragt) · freya_morning_done · freya_said_t2 / freya_said_t3 ·
//   freya_eased (einmal gebremst, Zuneigung nur beim ersten Mal) · freya_public_done · freya_porch_only ·
//   freya_open_secret (es ist allgemein bekannt) · freya_nathan_* (siehe freya_nathan).
//   freya_reask_final (hartes Nein: einmal nachgefragt) · freya_ended (Rowan hat es beendet; freya_end) · Hilfsflags, die die Szenen selbst wieder löschen: freya_ask_now,
//   freya_tonight, freya_reask_yes, freya_open_pub.
//   Variablen: freya_visits (Zahl aller Besuche), freya_nights (Zahl der Nächte), freya_cap (0 oder 1), freya_reask_no, freya_reask_last
//   (siehe oben), freya_day (Tag des
//   letzten Besuchs; ein Besuch pro Abend), freya_night_day (Tag/Abend der letzten gemeinsamen Nacht; gelesen von
//   STORY.romance.freyaNow in 42c-sunny-route.js: „schläft Rowan aktuell mit Freya?“, Abstand FREYA_GAP = 7 Tage), freya_ended_day
//   (Tag, an dem Rowan es beendet hat; ebenfalls freyaNow), freya_ends (wie oft beendet; FE_BACK, siehe „ROWAN BEENDET ES“).
// Ton: Abends ist Freya ausgesprochen flirty, aber nie drängend; jedes Nein wird sofort und freundlich angenommen und gibt
//   eher Zuneigung. Sex nur angedeutet (Einwilligung ausdrücklich an der Tür, Abblende, Morgen danach). Casual, nicht
//   romanceable: sie sagt es selbst (Besuch 1 Ende, Einladung, Morgen, Stufe 2/3). Nächte geben KEINE Zuneigung.
// ROMANCE-ROUTE (42b-romance-route.js), Vorgabe des Spielgestalters: Freya flirtet auch bei einer Route weiter (das ist ihre
//   Natur), nur weniger forsch, und sie wird NIE körperlich, solange ein anderes Mädchen im Spiel ist. FHOLD = Route committed
//   oder Kandidatin aus Truth or Dare noch offen. Dann: Stufe 1 (necken, nichts vor Publikum), Besuch 1 ja (reines Gespräch),
//   Besuch 2 (Gutenachtkuss) und 3 (Einladung) nicht, kein Nachfragen, keine Nacht-Angebote in freya_again. Ist die Route
//   committed, sagt sie es einmal selbst (freya_step_back, Flag freya_stepped_back) und neckt danach mit Blick auf das Date
//   (FBACK-Zeilen in freya_again). Ohne Route (romance_none) ist sie weiter casual spielbar; am Mixer kann der Strang mit
//   einer ausdrücklichen Einladung richtig losgehen (bf_dance_freya in 52b-mixer-dance.js).
//   Späte Route Sunny (42c-sunny-route.js, ab Tag 20): nur, wenn die letzte Nacht mit Freya mindestens eine Woche zurückliegt
//   (freya_night_day); danach gilt FHOLD wie bei den anderen Routen, und freya_step_back spricht ohne Mixer.
// ROWAN BEENDET ES (freya_end, O-067; Spielgestalter 9.12.2026: „Rowan sollte die Freya-Sache beenden können, mit unique Szenen je
//   weiter man mit ihr ist“; ihre Szenen leichtfüßig und flirty, nicht tief und problematisch): Option „Tell her you want to end it.“
//   in freya_again, nur wenn es etwas zu beenden gibt (FE_OK: Besuche/Flirt, Kuss oder Nächte; nicht nach freya_declined/_friends ohne
//   Nacht, das ist schon Freundschaft). Auch mit Route oder offener Kandidatin (FHOLD): dann „I'm with somebody now“ (committed) bzw.
//   „There's somebody I like“; mit freya_stepped_back verweist sie auf ihre eigenen Regeln von der Stufe. Rowan nennt den Grund
//   (Route / jemand anderes / Freunde / kein Grund, je +1) oder zieht zurück („It'll keep“: nichts passiert). Fassungen nach Stand
//   (FE_* wie FF_* in 55-first-friday.js): (a) nur Besuche/Flirt: Achselzucken, Toast „the shortest affair on the island“; (b) Kuss:
//   „exactly the right size … the whole size“, gute Kurzgeschichte; (c) Nächte, heimlich: „the standing offer sits down“, Hedda zählt
//   ihn nicht mehr zu den Möwen (nur wenn sie es weiß), der Kaffee um sechs bleibt; (d) Nächte, offen bekannt: durchs Fenster nimmt
//   Trixie ihn vom Honig-Dienstplan („Can he stay on as a guest?“), Hedda darf wieder drinnen schlafen, die Reihe hört es beim
//   Abendessen von Freya. Fehlgriff danach: „Are you sure you're all right?“ (−1, freya_dislike_3). Freya hat das letzte Wort
//   („Goodnight, friend Rowan …“). Setzt freya_ended, vars.freya_ended_day (gelesen: R.freyaNow in 42c-sunny-route.js) und
//   vars.freya_ends (Zahl der Enden).
//   DANACH (FEND): Stufe 1 (FTIER), kein Nachfragen (FREASK), keine Nacht-Angebote, kein Kuss/keine Einladung (Besuch 2/3 entfallen),
//   eigene Begrüßung als Freundin („Friend Rowan … You will notice I am not flirting“); freya_public/freya_open laufen nicht mehr
//   (brauchen Stufe ≥ 2). Am First Friday (55) gilt sie als FF_FN (Freunde, an der Tür kein Hereinbitten); am Mixer (52b) nur ein
//   Tanz; tagsüber eine Pool-Zeile in 93-talk-g1.js („Still friends, still fine, still far too hot“). Komplimente macht sie weiter
//   (so sagt sie guten Abend), Hände, Küsse, Türen nicht.
//   WIEDER AUFLEBEN (FE_BACK): Freya fragt nie danach. Rowan kann es EINMAL selbst zurücknehmen („About ending it. I think I've
//   changed my mind.“), ab dem Abend nach dem Ende und ohne Route/Kandidatin; sie erlaubt es („I do not do thirds“), aber erst ab dem
//   nächsten Abend. Das löscht freya_ended; der alte Stand (Kuss, Nächte, Stufe) gilt wieder. Ein zweites Ende ist endgültig
//   (vars.freya_ends ≥ 2: kein FE_BACK mehr).
// Offen für den Autor: Freyas „eine Regel“ (Bibel) bleibt unberührt; Dmitri/Josie/Tobias-Bezüge erst ab ihren Tagen.

const FALIAS = { hedda: "Girl with a petition", trixie: "Girl in a striped shirt", odalys: "Woman with a wooden spoon" };
const FVIS = (s)=>s.vars["freya_visits"]||0, FNIGHTS = (s)=>s.vars["freya_nights"]||0;
// Romance-Route committed (42b-romance-route.js): Freya sagt es einmal (freya_step_back) und neckt danach nur noch.
const FBACK = (s)=>!!(STORY.romance && STORY.romance.committed(s));
// Ein anderes Mädchen ist im Spiel (Route committed oder Kandidatin noch offen): flirten ja, körperlich nie.
const FHOLD = (s)=>FBACK(s) || !!(STORY.romance && STORY.romance.candidate(s) && !STORY.romance.none(s));
const FDATE = (s)=>(STORY.romance && STORY.romance.NAME[STORY.romance.route(s)]) || "your date";
// Rowan hat es beendet (freya_end, siehe Kopfkommentar „ROWAN BEENDET ES“); wieder aufgelebt heißt: Flag gelöscht.
const FEND = (s)=>!!s.flags["freya_ended"];
// Stand für die Abschiedsszene (wie FF_* in 55-first-friday.js): Nächte (offen bekannt) · Kuss · nur Besuche/Flirt · abgelehnt.
const FE_S = (s)=>!!s.flags["freya_slept"], FE_O = (s)=>FE_S(s) && !!s.flags["freya_open_secret"];
const FE_N = (s)=>!FE_S(s) && !!(s.flags["freya_declined"] || s.flags["freya_friends"]);
const FE_K = (s)=>!FE_S(s) && !FE_N(s) && !!s.flags["freya_kissed"];
const FE_V = (s)=>!FE_S(s) && !FE_N(s) && !FE_K(s) && FVIS(s) > 0;
const FE_OK = (s)=>!FEND(s) && (FE_S(s) || FE_K(s) || FE_V(s));
// Wieder aufleben: nur auf Rowans eigenes Wort, ab dem Abend nach dem Ende, ohne Route, und nur einmal (vars.freya_ends < 2).
const FE_BACK = (s)=>FEND(s) && !FHOLD(s) && (s.vars["freya_ends"]||0) < 2 && (s.vars["freya_ended_day"]||0) < s.day;
// Flirt-Stufe 1–3 (siehe Kopfkommentar).
const FTIER = (s)=>{
  if (FHOLD(s) || FEND(s)) return 1;
  if (!s.flags["freya_slept"] && (s.flags["freya_declined"] || s.flags["freya_friends"])) return 1;
  const p = FVIS(s) + 2 * FNIGHTS(s), t = p >= 11 ? 3 : p >= 6 ? 2 : 1, cap = s.vars["freya_cap"]||0;
  return cap ? Math.min(t, cap) : t;
};
const FT = (n)=>(s)=>FTIER(s) === n, FV = (n)=>(s)=>FVIS(s) % 3 === n;
// Schnittstelle des Moduls (Kopf der Datei)
STORY.freya = { visits: FVIS, nights: FNIGHTS, tier: FTIER, slept: (s)=>!!s.flags["freya_slept"], openSecret: (s)=>!!s.flags["freya_open_secret"],
  friendsOnly: (s)=>!s.flags["freya_slept"] && !!(s.flags["freya_declined"] || s.flags["freya_friends"]),
  tonight: (s)=>(s.vars["freya_day"]||0) === (s.minutes < 330 ? s.day - 1 : s.day) };
// Wird es heute zum offenen Geheimnis? (siehe Kopfkommentar)
const FOPEN = (s)=>!s.flags["freya_open_secret"] && !!s.flags["freya_slept"] && FTIER(s) === 3 && FNIGHTS(s) >= (s.flags["freya_porch_only"] ? 6 : 3);
// Fragt sie heute (unter Freunden) nach, ob er es sich anders überlegt hat? (siehe Kopfkommentar)
const FRLAST = (s)=>(s.vars["freya_reask_last"] === undefined ? 3 : s.vars["freya_reask_last"]), FRNO = (s)=>s.vars["freya_reask_no"]||0;
const FREASK = (s)=>{
  if (FHOLD(s) || FEND(s)) return false;
  if (s.flags["freya_slept"] || s.flags["freya_friends"] || FVIS(s) - FRLAST(s) < 3) return false;
  if (s.flags["freya_not_yet"]) return FRNO(s) < 3;
  if (s.flags["freya_declined"]) return !s.flags["freya_reask_final"] && FVIS(s) >= 9;
  return false;
};

scene("freya_evening", {
  background: "commons_beach",   // Veranda von Bungalow 2, an der Reihe
  steps: [
    { when: (s)=>!s.flags["met_freya"], jump: "stranger" },
    // nach ff_door_fail (55-first-friday.js): erst ein kühler Abend, bis Rowan sich ohne Ausreden entschuldigt hat (ff_mended)
    { when: (s)=>!!s.flags["ff_door_fail"] && !s.flags["ff_mended"] && s.minutes >= 1080, scene: "ff_porch_cold" },
    { when: (s)=>(s.vars["ff_cold_day"]||0) === s.day, end: true },
    { when: (s)=>s.minutes < 1080, jump: "early" },
    { when: (s)=>(s.vars["freya_day"]||0) === s.day, jump: "twice" },
    { run: (s)=>{ s.vars["freya_day"] = s.day; } },
    // Beim Einhängen korrigiert: erst verzweigen, dann spielen (sonst liefen Besuch 1, 2 und 3 an einem Abend hintereinander,
    // weil jeder Besuch die Bedingung des folgenden end-Schritts schon selbst aufhebt).
    // Besuch 1 ist reines Gespräch und läuft auch bei einer Route; Kuss (2) und Einladung (3) nicht (FHOLD).
    { when: (s)=>!s.flags["freya_v1"], jump: "v1" },
    { when: (s)=>FBACK(s) && !s.flags["freya_stepped_back"], jump: "back" },
    // nach freya_end (Rowan hat es beendet): kein Kuss, keine Einladung mehr
    { when: (s)=>!FHOLD(s) && !FEND(s) && !s.flags["freya_v2"], jump: "v2" },
    { when: (s)=>!FHOLD(s) && !FEND(s) && !s.flags["freya_invited"], jump: "v3" },
    { scene: "freya_again" },
    { end: true },
    { label: "back" },
    { scene: "freya_step_back" },
    { end: true },
    { label: "v1" },
    { scene: "freya_visit1" },
    { end: true },
    { label: "v2" },
    { scene: "freya_visit2" },
    { end: true },
    { label: "v3" },
    { scene: "freya_visit3" },
    { end: true },
    { label: "stranger" },
    { text: "On the porch of bungalow 2 a very long girl lies under a paperback, a bottle by her hand. You do not know her well enough to go up the steps." },
    { end: true },
    { label: "early" },
    { text: "Bungalow 2 is quiet. Freya is flat on the porch bench with a paperback over her face, and does not stir." },
    LEARN("freya_x_book_on_face"),
    { when: (s)=>!!s.flags["freya_said_wicked"], think: "Not her hour yet. She did say: wicked by ten." },
    { when: (s)=>!!s.flags["freya_said_wicked"], ...LEARN("freya_x_after_ten") },
    { when: (s)=>!s.flags["freya_said_wicked"], think: "Not her hour yet, by the look of it." },
    { end: true },
    { label: "twice" },
    { say: "freya", text: "\"Twice in one evening, Rowan?\" From the step, without turning round. \"I am flattered. I am also going to bed. Come tomorrow.\"" },
    { end: true }
  ]
});

// ───────────────────────── Besuch 1: der Ton wird gesetzt ─────────────────────────
scene("freya_visit1", {
  steps: [
    { text: "The porch lamp of bungalow 2 is on, and every moth in the Commons has heard about it." },
    { show: ["hedda", "trixie"] },
    { text: "Hedda is standing on a chair underneath it with a clipboard, one hand on the switch. Trixie sits on the rail beside her, heels swinging, the enamel bee on her collar winking in the light." },
    { when: (s)=>s.minutes < 1290, text: "Freya is stretched along the porch bench with a paperback over her face. A bottle of something clear stands on the boards by her hand, next to two small glasses." },
    { when: (s)=>s.minutes < 1290, say: "freya", text: "\"It is not ten.\" The book does not move. \"But I will allow it. Early is a kind of compliment.\" It comes off; she sits up, grinning, and moves down to the top step." },
    { when: (s)=>s.minutes >= 1290, text: "Freya sits on the top step in her shirtsleeves, tie pulled loose, the red jacket folded beside her like a flag. A bottle of something clear stands by her hand, next to two small glasses." },
    { when: (s)=>s.minutes >= 1290, say: "freya", text: "\"Rowan.\" Not a greeting so much as a verdict. Then a slow, wide grin. \"Good. I hoped it would be you. After ten, I generally get what I hope for.\"" },
    LEARN("freya_x_dorm", "freya_x_after_ten"),
    { say: "hedda", alias: FALIAS.hedda, text: "\"Good. A witness.\" She raps the clipboard at you. \"This lamp kills forty moths a night. I've counted. I want it OFF.\"" },
    NOTE("hedda", "Has counted the moths the porch lamp of bungalow 2 kills: forty a night."),
    LEARN("hedda_x_lamp_moths"),
    { say: "freya", text: "\"And I want it on.\" She points her glass at you. \"Somebody has come up my path, Hedda. I should like to watch him go red.\"" },
    WITNESS(["hedda", "trixie"], "freya_x_flirting_rowan"),
    { choice: [
      { text: "\"I'm not going to go red.\"", steps: [
        { say: "rowan", text: "\"I'm not going to go red.\"" },
        { say: "freya", text: "\"You are going red now. Hedda, write it down. For science.\"" },
        { say: "hedda", alias: FALIAS.hedda, text: "\"I am NOT recording that.\" She writes something down." }
      ] },
      { text: "\"Forty moths? Turn it off. I can go red in the dark.\"", hint: "Side with Hedda", steps: [
        { say: "rowan", text: "\"Forty moths? Turn it off. I can go red in the dark.\"" },
        { say: "hedda", alias: FALIAS.hedda, text: "\"THANK you. Somebody on this porch with principles.\"" },
        { text: "Click. The porch drops into blue moonlight off the cove, and forty moths go off to find somewhere better." },
        { say: "freya", text: "Freya laughs, loud and delighted, in the dark. \"Traitor. Very well. I shall simply have to sit closer to see it.\"" },
        AFF("hedda", 1, "Sided with the moths"),
        { flag: "freya_lamp_off" }
      ] },
      { text: "\"Do I get a vote, or am I the lamp in this argument?\"", steps: [
        { say: "rowan", text: "\"Do I get a vote, or am I the lamp in this argument?\"" },
        { say: "freya", text: "\"You are the reason for the lamp. That is much better than a vote.\"" },
        { say: "trixie", alias: FALIAS.trixie, text: "\"Ooh.\"" }
      ] }
    ] },
    { when: (s)=>!s.flags["freya_lamp_off"], say: "trixie", alias: FALIAS.trixie, text: "\"Half an hour, then off!\" Trixie swings her feet up onto the rail. \"Moths are ever so patient. They'll wait half an hour if you ask nicely.\"" },
    { when: (s)=>!s.flags["freya_lamp_off"], say: "hedda", alias: FALIAS.hedda, text: "\"Thirty minutes.\" She sets a tin egg timer on the sill and climbs down. \"And then bed. Gulls at half past five; somebody on this island has to count them.\"" },
    { when: (s)=>!!s.flags["freya_lamp_off"], say: "hedda", alias: FALIAS.hedda, text: "Hedda climbs down off the chair, glowing with victory. \"Bed. Gulls at half past five; somebody on this island has to count them.\"" },
    LEARN("hedda_5"),
    { say: "hedda", alias: FALIAS.hedda, text: "She points the clipboard at the bottle. \"Water, Freya. One glass for every one of those.\"" },
    NOTE("hedda", "Tells Freya to drink a glass of water for every glass from the bottle."),
    LEARN("hedda_x_minds_freya"),
    NOTE("hedda", "Counts the gulls every morning at half past five."),
    { say: "freya", text: "\"Yes, Mother.\"" },
    { say: "trixie", alias: FALIAS.trixie, text: "The door bangs behind Hedda. Trixie hops off the rail and leans in to you, as if passing on something about a hive. \"She's been watching the path since supper, you know.\"" },
    LEARN("hedda_x_dorm"),
    { say: "freya", text: "\"I was watching the sea. The path was in the way.\"" },
    LEARN("freya_x_watched_path"),
    { say: "trixie", alias: FALIAS.trixie, text: "\"Course you were.\" She pats the bee on her collar, as if they both know, and skips off round the side of the bungalow to say goodnight to a bee hotel she has nailed up under the eaves." },
    NOTE("freya", "Trixie says she watched the path all evening for him; Freya says she was watching the sea."),
    NOTE("trixie", "Has nailed up a bee hotel under the eaves of bungalow 2 and says goodnight to it."),
    LEARN("trixie_2", "trixie_x_dorm"),
    { say: "freya", text: "\"Sit. Here, by me. Not that end; there is a splinter there, and I am saving it for somebody I dislike.\" She pours two glasses and holds one out to you between two fingers." },
    NOTE("freya", "Keeps the splintery end of her step for people she dislikes."),
    LEARN("freya_x_splinter_seat"),
    { choice: [
      { text: "Take the glass.", steps: [
        { text: "It smells of aniseed and goes down like a lit match." },
        { say: "rowan", text: "\"What *is* that?\"" },
        { say: "freya", text: "\"Something from home. It tastes of licorice and bad decisions. Only the licorice is guaranteed.\"" },
        NOTE("freya", "Drinks something clear from home that smells of aniseed: \"licorice and bad decisions\", she says."),
        LEARN("freya_x_aniseed_spirit"),
      ] },
      { text: "\"Water for me, if there's any going.\"", steps: [
        { say: "rowan", text: "\"Water for me, if there's any going.\"" },
        { when: (s)=>!!s.flags["chat_freya_2"], say: "freya", text: "\"I told you that you would want a glass of water. I did not think it would be the very first thing.\"" },
        { text: "She goes in and comes back with a jug and a tin mug, and no fuss at all." },
        { say: "freya", text: "\"Good. I like a man who knows his own glass. After ten they are rarer than you would think.\"" },
        NOTE("freya", "Likes it when somebody knows his own glass and asks for water."),
        LEARN("freya_like_2"),
        { flag: "freya_water" }
      ] }
    ] },
    { say: "freya", text: "She lifts her glass at the night in general. \"To Hedda's moths. May every one of them find a lamp that loves it back.\"" },
    NOTE("freya", "Proposes toasts to absurd things; one night, to Hedda's moths."),
    LEARN("freya_habit"),
    { text: "You drink to the moths. She settles back on her elbows and looks at you as if you were the view." },
    { when: (s)=>!!s.flags["chat_freya_2"], say: "freya", text: "\"So. I said that by ten I would tell you what I think of you, and then what I should like to do about it.\"" },
    { when: (s)=>!s.flags["chat_freya_2"], say: "freya", text: "\"So. This is how I am after ten. First I tell you what I think of you. Then what I should like to do about it.\"" },
    { say: "freya", text: "\"What I think: you have a good mouth that you do not use enough, and you sit as if somebody might take the step away. I like both.\" A comfortable pause. \"One of them I should like to fix.\"" },
    NOTE("freya", "After ten she tells you what she thinks of you, and then what she would like to do about it."),
    LEARN("freya_4"),
    { choice: [
      { text: "\"…Which one?\"", hint: "Play along", steps: [
        { say: "rowan", text: "\"…Which one?\"" },
        { say: "freya", text: "\"Guess.\"" },
        { text: "She lets the silence run. She is entirely at home in it. You are not." },
        { say: "freya", text: (s) => "\"The sitting. You thought I meant the other one.\" The grin comes back, slowly. \"And now you are red, Rowan. I can see it in this light. I could see it from " + ((s.scenesDone && s.scenesDone["ferry_freya"]) ? "the ferry" : "the other end of the supper bench") + ".\"" },
        AFF("freya", 1, "Played along")
      ] },
      { text: "\"Do you say that to everyone who sits on your step?\"", steps: [
        { say: "rowan", text: "\"Do you say that to everyone who sits on your step?\"" },
        { say: "freya", text: "\"Most people do not come up the step. Of the ones who do, I do not like all of them. The ones I do not like get the splinter.\"" },
        { say: "freya", text: "\"I like you. I say it when it is true. It saves everybody weeks.\"" },
        NOTE("freya", "Says she likes people out loud when it is true, because it saves everybody weeks."),
      ] },
      { text: "\"Honestly? I've no idea how to do this part.\"", hint: "Honest", steps: [
        { say: "rowan", text: "\"Honestly? I've no idea how to do this part.\"" },
        { say: "freya", text: "\"Then do not do it.\" Easily, as if it were obvious. \"Sit there and be told nice things. That is your whole part tonight. You are doing it beautifully.\"" },
        AFF("freya", 2, "Said he didn't know how")
      ] }
    ] },
    { say: "freya", text: "\"Your hands are shaking, Rowan.\" Not teasing, this time; only looking. \"Is it the step, or is it me?\"" },
    TELL("freya", "rowan_x_hands_shake"),
    { text: "She does not wait for an answer. She puts her own hand down flat on the step beside yours, an inch away, not touching, the way you would set a cup down near somebody." },
    { say: "freya", text: "\"There. Two hands on this step, and only one is shaking. Between us it averages out.\"" },
    { say: "freya", text: "\"And so that nobody is surprised later: I flirt because it is fun, and I mean every word. I do not mean anything I have not said.\"" },
    NOTE("freya", "Flirts because it is fun and means every word, but nothing she has not said."),
    LEARN("freya_x_flirts_for_fun"),
    { say: "freya", text: "\"Come again. Another night. Bring that face.\"" },
    { when: (s)=>!s.flags["freya_lamp_off"], say: "freya", text: "On the sill the egg timer goes off with a tinny clatter. A small hand comes out of a window and switches off the lamp. \"Hedda,\" says Freya to the dark, with enormous approval." },
    { when: (s)=>!!s.flags["freya_lamp_off"], text: "Somewhere inside, an alarm clock goes off: Hedda, going to bed on the stroke. Freya laughs until she has to put her glass down." },
    { flag: "freya_v1" },
    { add: { freya_visits: 1 } },
    NOTE("freya", "In the evenings she sits on the step of bungalow 2 with a bottle from home and flirts as if it were a sport she has trained for."),
    { time: 45 },
    // Spielgestalter 8.12.2026: nicht hart von hier zu „You sleep“ — heim nach Bungalow 7, Nathan, Rückblick, Licht aus (45b-bedtime.js)
    { choice: [
      { text: "Say goodnight and head home to bed.", steps: [
        { say: "rowan", text: "\"Goodnight, Freya.\"" },
        { say: "freya", text: "\"Goodnight, Rowan. Sleep badly. Think about the step.\" She raises her glass to the dark, and to you in it." },
        { scene: "sleep" }
      ] },
      { text: "Not ready for bed yet. Walk on a little.", steps: [
        { say: "freya", text: "\"Walk, then. The night is very large, and I have finished with my half of it.\"" },
        { think: "Not yet. Half an hour of sea air, and then bed." }
      ] }
    ] }
  ]
});

// ───────────────────────── Besuch 2: näher; ihr Spiel ─────────────────────────
scene("freya_visit2", {
  steps: [
    { show: "trixie" },
    { text: "Bungalow 2's porch is dark tonight. Only Trixie is on it, cross-legged under the eaves with a torch, explaining something to the bee hotel." },
    LEARN("trixie_1"),
    { say: "trixie", alias: FALIAS.trixie, text: "\"Oh! It's you! Good.\" The torch swings round. \"She's round the back, on the steps. She said if it's you, send you round. If it's anyone else, she's dead.\"" },
    { say: "trixie", alias: FALIAS.trixie, text: "\"Are you nervous, or just walking? Your face does the same thing for both.\" A gap-toothed beam. \"Never mind. The bees say good luck.\"" },
    NOTE("trixie", "Asks blunt, kind questions, like whether you are nervous or just walking."),
    LEARN("trixie_8"),
    { bg: "commons_shore" },   // hinter Bungalow 2: die Stufen zur Bucht
    { text: "Behind the bungalow, three wooden steps go down into the sand. The cove opens out in front of them, flat and silver, and far along the beach the Bonfire Pit is a small orange eye." },
    { text: "Freya sits on the bottom step with her boots off and her feet in the cold sand. Beside her: the bottle, one glass, and a jam jar with a candle in it." },
    { say: "freya", text: "\"I bet myself a glass that you would come back.\" She pours it, and drinks it, with great satisfaction. \"I always pay my debts.\"" },
    NOTE("freya", "Makes bets with herself, and pays them off in drink."),
    LEARN("freya_x_bets_herself"),
    { say: "hedda", alias: FALIAS.hedda, text: "Above you a window bangs open. \"If you two are going to flirt, do it QUIETER. Some of us are up with the gulls.\"" },
    { say: "freya", text: "\"We are not flirting, Hedda. I am flirting. He is going red.\"" },
    { say: "hedda", alias: FALIAS.hedda, text: "\"Then tell him to go red QUIETER.\" The window bangs shut." },
    TELL("hedda", "freya_x_flirting_rowan"),
    { say: "freya", text: "\"Now. Where I am from, the dark lasts so long that people invent games for it. This is the best one. Two people, one candle. You look at each other. Whoever looks away first pays a forfeit, and the other one chooses it.\"" },
    LEARN("freya_x_staring_game", "freya_x_dark_winters"),
    { choice: [
      { text: "\"Deal.\"", steps: [
        { say: "rowan", text: "\"Deal.\"" },
        { say: "freya", text: "\"No hesitation. I like that in a victim.\"" },
        { scene: "freya_blink" }
      ] },
      { text: "\"Being stared at is the one thing I'm bad at. You've seen my hands.\"", hint: "Honest", steps: [
        { say: "rowan", text: "\"Being stared at is the one thing I'm bad at. You've seen my hands.\"" },
        TELL("freya", "rowan_x_hands_shake"),
        { say: "freya", text: "\"I have. That is why it is a good game for you.\" Then, more quietly: \"But not if it is a bad one. Say which.\"" },
        { choice: [
          { text: "\"…One round. Go easy.\"", steps: [
            { say: "rowan", text: "\"…One round. Go easy.\"" },
            { say: "freya", text: "\"I never go easy. I go slowly. It is a different thing.\"" },
            { scene: "freya_blink" }
          ] },
          { text: "\"Let's just look at the sea.\"", steps: [
            { say: "rowan", text: "\"Let's just look at the sea.\"" },
            { say: "freya", text: "\"Then the sea.\" She turns, without fuss, so that the two of you sit side by side, facing the water." },
            { text: "For a while nobody looks at anybody. It is the easiest you have felt on this island." },
            { say: "freya", text: "\"I shall look at you now and then. Sideways. You may bear it or not.\"" },
            AFF("freya", 1, "Said what he could bear"),
            { flag: "freya_sea" }
          ] }
        ] }
      ] },
      { text: "\"What do I get if I win?\"", steps: [
        { say: "rowan", text: "\"What do I get if I win?\"" },
        { say: "freya", text: "\"Whatever you like, within reason. My reason.\" Not a flicker. \"I have never lost. I have stared down a whole family, one dark winter at a time.\"" },
        NOTE("freya", "Says she has never lost the staring game: she stared down her whole family, one dark winter at a time."),
        { scene: "freya_blink" }
      ] }
    ] },
    { say: "freya", text: "The candle has burned down to a stub. \"I should like to kiss you goodnight, Rowan. Only that, tonight.\"" },
    { say: "freya", text: "\"You may say no, and I will like you exactly as much. Possibly more. It is rare.\"" },
    NOTE("freya", "Asks before she kisses anybody, and means it when she says no is fine."),
    LEARN("freya_x_asks_first"),
    { choice: [
      { text: "\"Yes.\"", steps: [
        { say: "rowan", text: "\"Yes.\"" },
        { text: "She leans over and kisses you, unhurried and quite certain. She tastes of aniseed and candle smoke." },
        { say: "freya", text: "\"There.\" She sits back, pleased with herself. \"That was exactly the right size for tonight.\"" },
        { flag: "freya_kissed" }
      ] },
      { text: "\"I'd like to. Can we go slower than that?\"", hint: "Slower", steps: [
        { say: "rowan", text: "\"I'd like to. Can we go slower than that?\"" },
        { say: "freya", text: "\"Slower. I can do slower. I come from a place where the sun takes three months to come up.\"" },
        NOTE("freya", "Comes from a place where the sun takes three months to come up."),
        LEARN("freya_x_dark_winters"),
        { text: "She kisses two of her own fingertips instead, and touches them, very lightly, to the back of your hand." },
        AFF("freya", 1, "Asked for slower, plainly"),
        { flag: "freya_slow" }
      ] },
      { text: "\"No. I don't think I want that.\"", steps: [
        { say: "rowan", text: "\"No. I don't think I want that.\"" },
        { say: "freya", text: "\"Then no.\" No pause, no sulk; she simply believes you. \"Thank you for saying it with your mouth. Most people say it with their feet, halfway down the path.\"" },
        NOTE("freya", "Takes a no said out loud at once, and thinks better of you for it."),
        LEARN("freya_like_1"),
        AFF("freya", 2, "Said no straight out"),
        { flag: "freya_no_kiss" }
      ] }
    ] },
    { say: "freya", text: "\"Goodnight, Rowan. Mind the top step. It is loose, and it has opinions.\"" },
    { flag: "freya_v2" },
    { add: { freya_visits: 1 } },
    NOTE("freya", "Knows a staring game from the dark winters at home: whoever looks away first pays a forfeit."),
    { time: 50 }
  ]
});

// Das Starr-Spiel aus Besuch 2 (eigene Szene, weil es aus drei Antworten erreicht wird).
scene("freya_blink", {
  steps: [
    { text: "She sets the jam jar on the step between you, so that the candle stands in the middle, and looks at you. Not a glance, not a sideways look. All of it, at once." },
    { text: "Within three seconds your hands want to leave. Within five, the rest of you does." },
    { say: "freya", text: "\"You have a freckle under your left eye,\" she says, without blinking. \"I am going to think about it later. In detail.\"" },
    { choice: [
      { text: "Hold her gaze. Breathe the way you do before a ranked final.", hint: "Steady", steps: [
        { text: "In for four. Out for four. The candle, the pale eyes, the sea going in and out. Your hands shake, and you let them." },
        { text: "And it is Freya — Freya — whose eyes slip, for one half-second, down to your mouth." },
        { say: "freya", text: "\"Pfft.\" She throws her head back and laughs, loud enough to wake half the row. \"That does not count. It counts. I am honest. You win.\"" },
        AFF("freya", 1, "Out-stared her"),
        { flag: "freya_blink_rowan" }
      ] },
      { text: "Look away, at the sea.", steps: [
        { text: "You last eleven seconds, which is ten more than you expected. Then the sea becomes extremely interesting." },
        { say: "freya", text: "\"Eleven. That is respectable. My cousin managed four, and he was pretending to be a bear at the time.\"" },
        NOTE("freya", "Has a cousin who once lasted four seconds at the staring game while pretending to be a bear."),
        LEARN("freya_x_bear_cousin"),
        { flag: "freya_blink_freya" }
      ] },
      { text: "\"Hedda's watching us from the window.\"", hint: "Cheat", steps: [
        { say: "rowan", text: "\"Hedda's watching us from the window.\"" },
        { text: "Freya's head turns. The window is shut. It has been shut the whole time." },
        { say: "freya", text: "\"That,\" she says, turning slowly back, \"is cheating. I respect it enormously. You win.\"" },
        { flag: "freya_blink_rowan" }
      ] }
    ] },
    { when: (s)=>!!s.flags["freya_blink_rowan"], say: "freya", text: "\"So. Your forfeit. Name it, within reason.\"" },
    { when: (s)=>!!s.flags["freya_blink_rowan"], choice: [
      { text: "\"Tell me one true thing nobody else here knows.\"", steps: [
        { say: "rowan", text: "\"Tell me one true thing nobody else here knows.\"" },
        { text: "She thinks about it properly, which you had not expected." },
        { say: "freya", text: "\"I have never read the end of the book I keep on my face. Not once, and I have had it for years. I know who did it.\" A shrug. \"I do not want to find out I am right. It would spoil it.\"" },
        NOTE("freya", "Has never read the end of the book she keeps on her face, although she knows who did it."),
        LEARN("freya_x_unread_ending")
      ] },
      { text: "\"Sing something. From home.\"", steps: [
        { say: "rowan", text: "\"Sing something. From home.\"" },
        { text: "She does not even pretend to be shy. She stands up on the step and sings, at full voice, a song with a great many verses about a fisherman, a goat and a misunderstanding." },
        NOTE("freya", "Sings loudly and without any shyness, including a very long song from home about a fisherman and a goat."),
        LEARN("freya_x_sings_loud"),
        { say: "hedda", alias: FALIAS.hedda, text: "From the window: \"FREYA.\"" },
        { say: "freya", text: "\"He won, Hedda! It is a debt of honor!\" And she finishes the last verse anyway, with feeling." }
      ] }
    ] },
    { when: (s)=>!!s.flags["freya_blink_freya"], say: "freya", text: "\"My forfeit. Tell me one thing you like about me. Out loud, and looking at me. I will know if you look at the candle.\"" },
    { when: (s)=>!!s.flags["freya_blink_freya"], choice: [
      { text: "\"You sit in a silence like it's a chair.\"", steps: [
        { say: "rowan", text: "\"You sit in a silence like it's a chair.\"" },
        { say: "freya", text: "\"…Oh.\" For once she has nothing ready. \"That is a good one. That is a very good one. I am going to keep it.\"" },
        NOTE("freya", "Was caught off guard, for once, when he said she sits in silence as if it were a chair."),
        { text: "Freya Nordlicht, you notice, does not go red. She simply becomes very interested in a jam jar." },
        AFF("freya", 1, "Saw something true")
      ] },
      { text: "\"Your face. You started it.\"", steps: [
        { say: "rowan", text: "\"Your face. You started it.\"" },
        { say: "freya", text: "\"Ha! I did.\" The grin, wide and wicked. \"Fair. Shallow, but fair. I respect shallow; it is honest.\"" },
        NOTE("freya", "Respects a shallow answer, because it is honest."),
      ] }
    ] }
  ]
});

// ───────────────────────── Besuch 3: die Einladung ─────────────────────────
const FREYA_STEP_EVENING = [
  { text: "She pulls the cork at last, and the night turns back into an ordinary good one. She tells you about the worst ski instructor she ever had, at length and with impressions." },
  NOTE("freya", "Skis, and does impressions of the worst ski instructor she ever had."),
  LEARN("freya_x_skis"),
  { text: "You laugh until your ribs hurt. Somewhere along the beach, a moth sheet glows like a small cinema screen." },
  { say: "freya", text: "\"Goodnight, Rowan. Mind the top step; it still has opinions.\"" }
];

scene("freya_visit3", {
  steps: [
    { flag: "freya_invited" },
    { add: { freya_visits: 1 } },
    { when: (s)=>!!s.flags["freya_no_kiss"], jump: "friends" },
    { show: ["trixie", "hedda"] },
    { text: "As you come along the row, the door of bungalow 2 opens and two people back out of it carrying a bedsheet." },
    { say: "trixie", alias: FALIAS.trixie, text: "\"Moth night!\" Trixie has a paraffin lamp in one hand and a roll of tape in the other. \"We're doing a census! You hang a sheet with a lamp behind it, and they all come and say hello!\"" },
    NOTE("trixie", "Holds moth nights: a sheet, a lamp behind it, and a census of whatever comes."),
    LEARN("trixie_x_moth_nights"),
    { say: "hedda", alias: FALIAS.hedda, text: "\"Trixie's doing a census.\" Hedda has the other end of the sheet, and a pencil in her teeth, which she removes. \"I'm making sure nobody treads on them.\"" },
    NOTE("hedda", "Goes along on Trixie's moth nights to make sure nobody treads on the moths."),
    LEARN("hedda_x_moth_guard"),
    { say: "hedda", alias: FALIAS.hedda, text: "\"We're out till dawn. Freya's round the back.\" A narrow, assessing look, which has a long way to travel upwards. \"She's had one glass. I counted.\"" },
    NOTE("hedda", "Keeps count of how many glasses Freya has had."),
    LEARN("hedda_x_minds_freya"),
    { say: "trixie", alias: FALIAS.trixie, text: "\"There's water by your bunk, Freya!\" she bellows at the bungalow, and off they go toward the Bonfire Pit, the sheet flapping between them like a flag of surrender." },
    NOTE("trixie", "Leaves a glass of water by Freya's bunk."),
    LEARN("trixie_x_minds_freya"),
    { bg: "commons_shore" },
    { text: "Behind the bungalow the steps are where they were, and so is she. No candle tonight: only the cove, very still, with the moon laid down across it." },
    { text: "The bottle stands beside her, corked. There is one glass, half full, and it stays half full." },
    { say: "freya", text: "\"Rowan. Sit with me.\" She does not grin this time. She looks at you levelly, without a trace of it, which is somehow worse." },
    { when: (s)=>!!s.flags["freya_slow"], say: "freya", text: "\"You said slower, the other night. So I am going to ask instead of doing. That is as slow as I come.\"" },
    { say: "freya", text: "\"I should like you to stay tonight. Inside, with me. The others are out with the moths until dawn.\"" },
    { say: "freya", text: "\"I have had one glass, on purpose, so that you know it is me asking and not the bottle.\"" },
    NOTE("freya", "Asked him to stay after one glass, on purpose, so that it was her asking and not the bottle."),
    { say: "freya", text: "\"And so it is said before and not after: this is not the start of a love story. I do not want one. I like you, I should like a good night, and coffee in the morning. That is the whole offer.\"" },
    NOTE("freya", "Says plainly she does not want a love story: a good night and coffee in the morning is the whole offer."),
    LEARN("freya_x_no_love_story"),
    { say: "freya", text: "\"It is a good offer.\" The corner of her mouth moves. \"But it is only an offer. No is a perfectly good word on this step.\"" },
    { choice: [
      { text: "\"Yes. I'd like that.\"", steps: [
        { say: "rowan", text: "\"Yes. I'd like that.\"" },
        { scene: "freya_night" }
      ] },
      { text: "\"I want to. I'm also completely terrified.\"", hint: "Honest", steps: [
        { say: "rowan", text: "\"I want to. I'm also completely terrified.\"" },
        { say: "freya", text: "\"Good. Both are allowed.\" She stands and holds out her hand, and does not take yours until you take hers." },
        { say: "freya", text: "\"Terrified is not no. But I will ask again at the door, and you may change your answer there, and nobody will mind.\"" },
        AFF("freya", 1, "Told her he was scared"),
        { scene: "freya_night" }
      ] },
      { text: "\"Not tonight. But I'd like to keep sitting on this step.\"", steps: [
        { say: "rowan", text: "\"Not tonight. But I'd like to keep sitting on this step.\"" },
        { say: "freya", text: "\"Then not tonight.\" As easily as she would say the weather. \"The step is yours whenever you want it. The offer keeps. It is not milk.\"" },
        NOTE("freya", "Says her offer keeps: \"It is not milk.\""),
        AFF("freya", 1, "Said not tonight, kindly"),
        { flag: "freya_not_yet" },
        ...FREYA_STEP_EVENING
      ] },
      { text: "\"I don't think I want that. But I like this. The step. The talking.\"", steps: [
        { say: "rowan", text: "\"I don't think I want that. But I like this. The step. The talking.\"" },
        { say: "freya", text: "\"Then that is what we have.\" No pause at all. \"Do not look like that, Rowan; I am not wounded. I asked a question and you gave me a real answer.\"" },
        { say: "freya", text: "\"Most people answer that question with a maybe, or an early start they have just remembered. A plain no is a compliment.\"" },
        NOTE("freya", "Takes a plain no as a compliment."),
        LEARN("freya_like_1"),
        AFF("freya", 2, "Gave her a real answer"),
        { flag: "freya_declined" },
        ...FREYA_STEP_EVENING
      ] }
    ] },
    { when: (s)=>!s.flags["freya_slept"], time: 40 },
    { end: true },
    { label: "friends" },
    { bg: "commons_shore" },
    { text: "Behind bungalow 2 the steps are where they were, and so is Freya, with the bottle and two glasses and the moon on the cove." },
    { text: "From somewhere along the beach comes Trixie's voice, telling a moth it is beautiful, and Hedda's, telling Trixie to keep her voice down for the moth." },
    LEARN("trixie_1"),
    { say: "freya", text: "\"Rowan. Sit.\" She hands you a glass without a speech. \"You said no to a kiss the other night, and you said it properly. So I shall not ask you anything of that kind again.\"" },
    NOTE("freya", "Promised never to ask him for more than friendship again after he said no to a kiss."),
    { say: "freya", text: "\"I am telling you so that you can stop waiting for it. You have been sitting on this step like a man waiting for a bus.\"" },
    { choice: [
      { text: "\"Thank you. That actually helps.\"", steps: [
        { say: "rowan", text: "\"Thank you. That actually helps.\"" },
        { say: "freya", text: "\"I know. Your shoulders just came down an inch. I am very observant, after ten.\"" }
      ] },
      { text: "\"And if I changed my mind?\"", steps: [
        { say: "rowan", text: "\"And if I changed my mind?\"" },
        { say: "freya", text: "\"Then you would say so, with your mouth, like before, and I would hear you.\" A shrug. \"But I do not wait by doors. I am far too busy.\"" },
        NOTE("freya", "If he ever changes his mind, he has to say so; she does not wait by doors."),
        { flag: "freya_door_open" }
      ] }
    ] },
    { text: "So instead she explains her deck to you. As far as you can follow, it is a snowball fight with excellent paperwork, and she has never lost one." },
    NOTE("freya", "Her deck, as far as he can follow, is a snowball fight with excellent paperwork, and she says she has never lost one."),
    LEARN("freya_deck"),
    { say: "freya", text: "\"Goodnight, friend Rowan. That is not a demotion. I keep the good ones.\"" },
    AFF("freya", 1, "Kept coming anyway"),
    { flag: "freya_friends" },
    { time: 40 }
  ]
});

// Die Tür: zweite ausdrückliche Einwilligung, Abblende. Aufgerufen aus freya_visit3 und freya_again.
scene("freya_night", {
  steps: [
    { text: "She stands and takes you to the door of bungalow 2. The porch lamp is off; the moths have the night to themselves." },
    { text: "At the door she stops with her hand on it, and turns round." },
    { say: "freya", text: "\"Once more, out loud. I do not do maybe, and I do not do nods in the dark.\"" },
    NOTE("freya", "Wants a yes out loud at the door, every time: no maybes, no nods in the dark."),
    LEARN("freya_x_asks_first"),
    { say: "freya", text: "\"Yes, or not tonight. Both are good answers. I have heard both before, and liked the people who said them.\"" },
    { choice: [
      { text: "\"Yes.\"", steps: [
        { say: "rowan", text: "\"Yes.\"" },
        { say: "freya", text: "\"Good.\" And there is the grin, all of it, the whole cool arrangement melting at once. \"Then come in, and mind Trixie's boots.\"" },
        { flag: "freya_slept" },
        { add: { freya_nights: 1 } },
        { run: (s)=>{ s.vars["freya_night_day"] = s.day; } }
      ] },
      { text: "\"…Actually — not tonight. Sorry.\"", steps: [
        { say: "rowan", text: "\"…Actually — not tonight. Sorry.\"" },
        { say: "freya", text: "\"Do not be sorry. You asked to stop, so we stop. That is how a door works.\"" },
        NOTE("freya", "Takes \"not tonight\" at the door without a flicker of sulk."),
        { text: "She kisses your cheek, briskly, like somebody stamping a ticket." },
        { say: "freya", text: "\"Goodnight, Rowan. Come and sit on my step again. I mean that, and I am sober, so it counts.\"" },
        AFF("freya", 1, "Stopped at the door"),
        { flag: "freya_not_yet" },
        { run: (s)=>{ s.vars["freya_reask_last"] = s.vars["freya_visits"]||0; } },
        { time: 30 }
      ] }
    ] },
    { when: (s)=>!s.flags["freya_slept"], end: true },
    { text: "The door closes on the cove. Inside, somebody laughs, low and delighted, and then the light goes out." },
    { text: "The rest of the night belongs to the two of you, and it stays there." },
    // Eingehängt (45-days.js): der nächste Morgen, Tag +1, Morgengrauen in Bungalow 2 (Hedda zählt die Möwen ab halb sechs).
    { run: (s)=>{ s.day += 1; s.minutes = 360; } },
    { scene: "freya_morning" }
  ]
});

// ───────────────────────── Der Morgen danach ─────────────────────────
scene("freya_morning", {
  background: "commons_room",   // in Bungalow 2 (die Bungalow-Zimmer teilen sich das Zimmerbild)
  steps: [
    { text: "Gray light. The small, tidy noise of the sea. A blanket that smells of wool and aniseed, on a bunk that was not built for anyone your height, let alone two." },
    { text: "Freya is already up, sitting on the end of the bunk in her shirt and tie, the braid redone. A steel flask is in her hand, and her face has gone cool and level again, giving nothing away." },
    { say: "freya", text: "\"Coffee.\" It is not a question. She fills the cap and holds it out." },
    NOTE("freya", "Keeps black coffee in a steel flask, strong enough to stand a spoon in."),
    { text: "Through the window, down on the beach, a small voice is counting. \"Twenty-nine. Thirty. Thirty-one…\"" },
    NOTE("hedda", "Counts the gulls every morning at half past five."),
    LEARN("hedda_5"),
    { say: "freya", text: "\"Hedda is doing the gulls. When she reaches the end, she comes in for her notebook. You have perhaps four minutes. Or you may stay, and be counted.\"" },
    { choice: [
      { text: "Take the coffee and stay.", steps: [
        { text: "You take it. She says nothing about last night, and neither do you. You drink coffee strong enough to stand a spoon in, side by side, and watch the window go from gray to pale." },
        { say: "freya", text: "\"This is the best part,\" she says eventually, to the window. \"Do not tell anybody. They will all want some.\"" },
        LEARN("freya_like_6"),
        NOTE("freya", "Calls coffee in the quiet morning \"the best part\", and asked him not to tell anybody."),
        AFF("freya", 2, "Stayed for coffee"),
        { show: "hedda" },
        { text: "The door opens. Hedda comes in for her notebook, sees you, and stops dead." },
        { say: "hedda", alias: FALIAS.hedda, text: "\"…Thirty-eight gulls.\" She picks up the notebook. \"I am writing down thirty-eight gulls. That is ALL I am writing down.\"" },
        TELL("hedda", "rowan_x_slept_with_freya"),
        { text: "She goes out again. Behind her coffee, Freya is shaking with silent laughter." },
        { say: "freya", text: "\"Come and sit on my step again, Rowan. Nothing has to be different.\"" },
        { say: "freya", text: "\"And the bunk is too short and the blanket smells of aniseed, and you are welcome in it whenever you like. That is not a question. It is a standing offer, like the step.\"" }
      ] },
      { text: "\"Should we talk about last night?\"", steps: [
        { say: "rowan", text: "\"Should we talk about last night?\"" },
        { say: "freya", text: "\"No.\" Level, not unkind. \"It was good. That is the whole report.\"" },
        LEARN("freya_like_6"),
        { say: "freya", text: "\"I will say one thing, in the morning, so that you know it is sober. I like you. I do not want a sweetheart. Both are true, and neither one is a promise.\"" },
        NOTE("freya", "Says she likes him and does not want a sweetheart, and that neither is a promise."),
        LEARN("freya_x_no_love_story"),
        { choice: [
          { text: "\"That suits me.\"", steps: [
            { say: "rowan", text: "\"That suits me.\"" },
            { say: "freya", text: "\"Good. Then nothing needs mending. Drink your coffee.\"" }
          ] },
          { text: "\"I don't know yet if it suits me. But I heard you.\"", hint: "Honest", steps: [
            { say: "rowan", text: "\"I don't know yet if it suits me. But I heard you.\"" },
            { say: "freya", text: "\"That is fair. When you know, tell me, and I will not break. I am not made of glass, Rowan. I come from a long way north of glass.\"" },
            NOTE("freya", "Does not want to be handled as if she might break: \"a long way north of glass\"."),
            LEARN("freya_dislike_3"),
            AFF("freya", 1, "Didn't pretend")
          ] }
        ] },
        { text: "You drink the coffee. Down on the beach, the counting stops, and you are out of the back door before it starts again." },
        { say: "freya", text: "From inside, after you: \"The step is yours any night, Rowan. So is the bunk, if you want it. Standing offer. Neither one is a question.\"" }
      ] },
      { text: "Find your shoes, and slip out before Hedda finishes.", steps: [
        { text: "You find your shoes. Freya points the flask at the back door without looking round." },
        { say: "freya", text: "\"The back steps. The front ones creak, and Hedda has ears like a gull.\"" },
        { say: "freya", text: "Then, as you reach the door: \"Rowan. The step is yours any night. So is the bunk, if you want it. Standing offer; nothing has to be different.\"" },
        { show: "hedda", bg: "commons_shore" },
        { text: "The back steps do not creak. Hedda, however, is standing at the bottom of them with her notebook." },
        { say: "hedda", alias: FALIAS.hedda, text: "\"— thirty-seven, thirty-eight —\" She sees you. A pause. \"— thirty-nine.\"" },
        TELL("hedda", "rowan_x_slept_with_freya"),
        { text: "She writes it down. You are fairly sure you are thirty-nine." }
      ] }
    ] },
    { think: "Nathan will have noticed the empty bunk. Nathan notices things at volume." },
    // Eingehängt: danach auf die Bungalow-Reihe (freya_nathan geht von dort in Bungalow 7).
    { goto: "commons_beach", travel: 0 },
    { flag: "freya_morning_done" },
    NOTE("freya", "After a night together she wants coffee and quiet in the morning, and no talk about it. Casual, and she likes it that way."),
    NOTE("freya", "Her bunk is a standing offer: any night he wants it, and no hard feelings on the nights he does not."),
    { when: (s)=>!s.flags["freya_nathan_done"], scene: "freya_nathan" }
  ]
});

// ───────────────────────── Zurück in Bungalow 7: Nathan will es wissen ─────────────────────────
// Folgt einmal auf den ersten Morgen bei Freya (aus freya_morning). Nathan hat das leere Bett bemerkt und wartet; Baylee ist
// auch da. Rowan kann es sagen, ausweichen oder nichts sagen; er kann Nathan bitten, es für sich zu behalten (Echo der
// Wildcard-Szene auf der Fähre: Nathan fragt erst hinterher um Erlaubnis, „my mom says that's the wrong order“).
// Flags: freya_nathan_done, freya_nathan_told (Rowan hat es gesagt), freya_nathan_secret (Nathan behält es für sich).
// Nichts wird ausgemalt; Rowan kann jede Nachfrage abblocken.
// Nathan hält die Freya-Sache danach geheim: er sagt es nie offen und verplappert sich nicht. Anspielen darf er (Zwinkern, das
// Verandalicht, „moths“, ein bedeutungsvolles Husten, ein zweites Frühstück nach einer Nacht auswärts) — so in freya_public und
// nach späteren Nächten (freya_night_again). Erst wenn freya_open_secret gesetzt ist, redet er offen darüber (Erleichterung in
// freya_open). Anders als die Wildcard, die ohnehin allgemein bekannt ist und die Rowan selbst nicht verbirgt.
scene("freya_nathan", {
  steps: [
    { flag: "freya_nathan_done" },
    { goto: "commons_room", travel: 2 },
    { text: "Bungalow 7 is three doors along. The row is still asleep. You open the door as quietly as a door can be opened." },
    { show: "nathan" },
    { text: "Nathan is sitting bolt upright on his bunk, fully dressed, hair already up, with the look of somebody who has been waiting since a quarter to six." },
    { show: "baylee" },
    { text: "Baylee is on the bunk under the window, lacing a boot, with a mug of coffee on the sill beside him." },
    { say: "nathan", text: "\"ROWAN. Don't sit down. Interrogations are standing up. I read that somewhere.\"" },
    { say: "nathan", text: "\"Your bunk has not been slept in. I checked. I checked TWICE. Once at two and once at four. I'm not proud of the four.\"" },
    NOTE("nathan", "Notices an empty bunk, and checked it twice in the night (at two and at four)."),
    LEARN("nathan_x_checked_bunk"),
    { say: "baylee", text: "\"He woke me for the four.\"" },
    { say: "nathan", text: "\"So. Where. Were. You.\" He holds up a finger for every word, and then one more, for emphasis." },
    { choice: [
      { text: "\"Out.\"", hint: "Dry", steps: [
        { say: "rowan", text: "\"Out.\"" },
        { say: "nathan", text: "\"OUT. He says OUT, Baylee.\"" },
        { say: "baylee", text: "\"Heard.\"" },
        { say: "nathan", text: "\"Fine. FINE. I'll deduce it.\" He circles you once, slowly. \"Sand on the shoes. That's the beach. Everyone's got sand on their shoes, that's nothing.\"" },
        { say: "nathan", text: "\"But this.\" He plucks something pale off your sleeve and holds it up to the light. \"MOTH DUST. Somebody's got a moth sheet up behind bungalow 2.\"" },
        { say: "nathan", text: "\"Bungalow 2 is Hedda, Trixie and —\" His eyes go very wide. \"Rowan. ROWAN.\"" },
        { choice: [
          { text: "\"Yes. Freya.\"", steps: [
            { say: "rowan", text: "\"Yes. Freya.\"" },
            { flag: "freya_nathan_told" },
            WITNESS(["nathan", "baylee"], "rowan_x_slept_with_freya")
          ] },
          { text: "\"I'm not going to confirm that.\"", steps: [
            { say: "rowan", text: "\"I'm not going to confirm that.\"" },
            { say: "baylee", text: "\"That's a yes.\" Into the coffee. \"Where I'm from, that's a yes.\"" },
            NOTE("baylee", "Where he is from, refusing to confirm something counts as a yes."),
            LEARN("baylee_x_farm_sayings"),
            WITNESS(["nathan", "baylee"], "rowan_x_slept_with_freya"),
            { flag: "freya_nathan_told" }
          ] }
        ] }
      ] },
      { text: "\"With Freya.\"", hint: "Honest", steps: [
        { say: "rowan", text: "\"With Freya.\"" },
        { text: "Nathan opens his mouth. Nothing comes out of it, which you have never seen happen before." },
        { say: "baylee", text: "\"Huh.\" He goes back to the boot. \"Good for you.\"" },
        WITNESS(["nathan", "baylee"], "rowan_x_slept_with_freya"),
        AFF("nathan", 1, "Told me straight"),
        { flag: "freya_nathan_told" }
      ] },
      { text: "\"I'd rather not say, Nathan.\"", steps: [
        { say: "rowan", text: "\"I'd rather not say, Nathan.\"" },
        { text: "It visibly costs him something. He holds the question in for a count of five, like somebody holding a sneeze." },
        { say: "nathan", text: "\"Okay. Okay! Not saying is allowed. It's in the roommate rules. I'm writing the roommate rules. It's rule four.\"" },
        NOTE("nathan", "Keeps a secret if you ask him first. Has started writing roommate rules (rule four: not saying is allowed)."),
        LEARN("nathan_x_roommate_rules"),
        { say: "nathan", text: "\"But if you're okay, blink twice. That's rule five. I just made rule five.\"" },
        { choice: [
          { text: "Blink twice.", steps: [
            { text: "You blink twice. Nathan sags with relief, all the way down, like a tent with the pole taken out." },
            { say: "nathan", text: "\"Good. GOOD. That's all I wanted. That's honestly all I wanted.\" A pause. \"…That's not all I wanted.\"" },
            AFF("nathan", 1, "Blinked twice")
          ] },
          { text: "Roll your eyes, and blink twice anyway.", steps: [
            { text: "You roll your eyes at him. Then you blink twice. Baylee snorts into his coffee." },
            { say: "nathan", text: "\"That counts! Eye-rolling and blinking is still blinking!\"" },
            AFF("nathan", 1, "Blinked twice")
          ] }
        ] },
        { say: "baylee", text: "\"Moth dust.\" He points at your sleeve with the mug, without looking up. \"Just saying.\"" },
        { say: "nathan", text: "\"BAYLEE. Rule four!\" He claps his hands over his ears. \"I didn't hear that. I'm not deducing anything. I'm deducing NOTHING.\"" },
        TELL("baylee", "rowan_x_slept_with_freya")
      ] }
    ] },
    { when: (s)=>!!s.flags["freya_nathan_told"], say: "nathan", text: "\"FREYA. Freya under-the-book Freya. Freya who lies across two chairs and makes Hedda move her petitions.\"" },
    { when: (s)=>!!s.flags["freya_nathan_told"], ...LEARN("freya_x_book_on_face") },
    { when: (s)=>!!s.flags["freya_nathan_told"], say: "nathan", text: "\"Is she your GIRLFRIEND? Do I have to be nice to her? I'm already nice to her. Do I have to be NICER?\"" },
    { when: (s)=>!!s.flags["freya_nathan_told"], choice: [
      { text: "\"It's not like that. It's casual. We both like it that way.\"", steps: [
        { say: "rowan", text: "\"It's not like that. It's casual. We both like it that way.\"" },
        { say: "nathan", text: "\"Casual.\" He tries the word out like a new card in a deck he knows. \"Casual. Okay. So it's like… a standing appointment.\"" },
        { say: "baylee", text: "\"Like a cat that visits.\"" },
        NOTE("baylee", "Compares a casual thing to a cat that visits: you do not own it, it just comes by."),
        { say: "nathan", text: "\"BAYLEE.\"" },
        { say: "baylee", text: "\"Good cats, those. You don't own them. They just come by.\" He finishes the boot. \"Best kind.\"" },
        NOTE("baylee", "Has a farm saying for everything, and the saying is usually right."),
        LEARN("baylee_x_farm_sayings")
      ] },
      { text: "\"No more questions. Seriously.\"", steps: [
        { say: "rowan", text: "\"No more questions. Seriously.\"" },
        { text: "Nathan zips his mouth shut with a finger, locks it, and throws the key over his shoulder. It hits Baylee." },
        { say: "baylee", text: "\"Ow.\" It did not hurt. He says it anyway, as a favor to the bit." }
      ] }
    ] },
    { say: "rowan", text: "\"Nathan. Please don't tell everyone.\"" },
    { when: (s)=>!!(s.flags["nathan_tell_beat"] && s.flags["nathan_read_list"]), say: "nathan", text: "\"I won't! I —\" He stops. You watch him go back over the whole of the ferry in his head. \"I'm asking FIRST this time. Is it okay if I don't tell anyone?\"" },
    { when: (s)=>!!(s.flags["nathan_tell_beat"] && s.flags["nathan_read_list"]), say: "nathan", text: "\"That's the right order, right? My mom would be so proud. I'm going to write and tell her. Not about THIS. About the order.\"" },
    NOTE("nathan", "His mom taught him to ask before telling somebody's secret, not after."),
    { when: (s)=>!(s.flags["nathan_tell_beat"] && s.flags["nathan_read_list"]), say: "nathan", text: "\"I won't! I —\" He stops, and visibly remembers something. \"Wait. My mom says you ask FIRST. So I'm asking first. Is it okay if I don't tell anyone?\"" },
    { when: (s)=>!(s.flags["nathan_tell_beat"] && s.flags["nathan_read_list"]), say: "nathan", text: "\"She'd be so proud. I'm going to write and tell her. Not about THIS. About the asking.\"" },
    NOTE("nathan", "His mom taught him to ask before telling somebody's secret, not after."),
    LEARN("nathan_x_asks_before_telling"),
    { choice: [
      { text: "\"That's the right order. Thanks, Nathan.\"", steps: [
        { say: "rowan", text: "\"That's the right order. Thanks, Nathan.\"" },
        { when: (s)=>!!(s.flags["nathan_tell_beat"] && s.flags["nathan_read_list"]), say: "nathan", text: "\"This is a REAL one.\" Both hands over his mouth, muffled. \"Not like the Wildcard. That one lasted eleven people, and then it was just true.\"" },
        { when: (s)=>!(s.flags["nathan_tell_beat"] && s.flags["nathan_read_list"]) && !s.flags["nathan_inked"], say: "nathan", text: "\"This is a REAL secret.\" Both hands over his mouth, muffled. \"I've never had a real one. I've had a surprise party, once, and I told the person.\"" },
        { when: (s)=>!(s.flags["nathan_tell_beat"] && s.flags["nathan_read_list"]) && !!s.flags["nathan_inked"], say: "nathan", text: "\"This is a REAL secret.\" Both hands over his mouth, muffled. \"The Wildcard was my first one, and I kept it the whole boat. This is my SECOND. I'm basically a vault now.\"" },
        NOTE("nathan", "Has never kept a real secret before; he once told somebody about their own surprise party."),
        LEARN("nathan_x_bad_with_secrets"),
        { say: "nathan", text: "\"This one stays in bungalow 7. Baylee, it stays in bungalow 7.\"" },
        { say: "baylee", text: "\"Wasn't going anywhere.\"" },
        AFF("nathan", 2, "Trusted me with it"),
        { flag: "freya_nathan_secret" }
      ] },
      { text: "\"You'll last until lunch.\"", hint: "Tease", steps: [
        { say: "rowan", text: "\"You'll last until lunch.\"" },
        { say: "nathan", text: "\"I will last until GRADUATION.\" Hand on his heart. \"Baylee, time me.\"" },
        { say: "baylee", text: "\"Starting now.\" He does not look at a clock. He does not own one." },
        NOTE("baylee", "Does not own a clock."),
        LEARN("baylee_x_no_clock"),
        AFF("nathan", 1, "Believed in me, sort of"),
        { flag: "freya_nathan_secret" }
      ] }
    ] },
    { text: "Baylee holds out the mug from the sill without a word. The coffee is cold. You drink it anyway; it is the kindest thing anybody has done for you all morning." },
    NOTE("baylee", "Hands over his coffee without asking any questions."),
    { say: "baylee", text: "\"You look like you slept.\" A beat. \"Some.\"" },
    { say: "nathan", text: "\"Also I'm leaving the porch light on. From now on. In case.\" Very casually, to the ceiling. \"For moths. I like moths now.\"" },
    NOTE("nathan", "Has started leaving the porch light of bungalow 7 on, \"for moths\"."),
    LEARN("nathan_x_porch_light"),
    NOTE("nathan", "Keeps a secret if you ask him first."),
    AFF("baylee", 1, "Cold coffee, no questions"),
    { time: 15 }
  ]
});

// ───────────────────────── Spätere Besuche ─────────────────────────
scene("freya_again", {
  steps: [
    { add: { freya_visits: 1 } },
    // Bühne (wechselt mit der Besuchszahl); auf Stufe 3 sind die Mitbewohnerinnen noch da
    { when: (s)=>FV(1)(s) && FTIER(s) < 3, text: "A new banner is drying on the porch rail of bungalow 2: SHARE THE BEACH WITH THE CRABS. Freya sits on the step below it, glass in hand, like its patron." },
    { when: FV(1), ...NOTE("hedda", "Paints protest banners and dries them on the porch rail of bungalow 2.") },
    { when: FV(1), ...LEARN("hedda_3") },
    { when: (s)=>FV(2)(s) && FTIER(s) < 3, bg: "commons_shore", text: "Freya is on the back steps, boots off, feet in the sand. Somebody has left a white sheet pegged up along the beach behind her, glowing faintly in the dark." },
    { when: (s)=>FV(0)(s) && FTIER(s) < 3, text: "Freya is flat along the porch bench with a paperback over her face, although it is well after dark. A protest, you gather, against the heat." },
    { when: (s)=>FV(0)(s) && FTIER(s) < 3, ...NOTE("freya", "Sometimes lies under her paperback even after dark, as a protest against the heat.") },
    { when: (s)=>FV(0)(s) && FTIER(s) < 3, ...LEARN("freya_x_book_on_face", "freya_dislike_6") },
    { when: (s)=>FV(1)(s) && FT(3)(s), show: ["hedda", "trixie"] },
    { when: (s)=>FV(1)(s) && FT(3)(s), text: "The porch of bungalow 2 is full tonight: Hedda painting a banner, Trixie on the rail with her heels swinging, and Freya on the top step with her glass, watching the path." },
    { when: (s)=>FV(1)(s) && FT(3)(s), ...NOTE("hedda", "Paints protest banners and dries them on the porch rail of bungalow 2.") },
    { when: (s)=>FV(2)(s) && FT(3)(s), show: ["hedda", "trixie"] },
    { when: (s)=>FV(2)(s) && FT(3)(s), text: "Trixie is on the porch rail, Hedda on the step below her with a pot of glue and a placard. Freya has the top step, and the bottle, and the best view of you coming." },
    { when: (s)=>FV(0)(s) && FT(3)(s), show: ["hedda", "trixie"] },
    { when: (s)=>FV(0)(s) && FT(3)(s), text: "Hedda is on the porch, eating a carrot with great moral force. Trixie is under the eaves, talking to the bee hotel. Freya sits up the moment she sees you." },
    { when: (s)=>FV(0)(s) && FT(3)(s), ...LEARN("hedda_2", "trixie_1") },
    // Begrüßung nach Stand
    { when: (s)=>!FEND(s) && !!s.flags["freya_slept"] && FTIER(s) < 3, say: "freya", text: "\"Rowan.\" She makes room, easy as anything. \"Sit. Nothing to report. It is my favorite kind of evening.\"" },
    { when: (s)=>!FEND(s) && !s.flags["freya_slept"] && !!(s.flags["freya_declined"] || s.flags["freya_friends"]), say: "freya", text: "\"Friend Rowan. Sit. I have saved you the end without the splinter.\"" },
    { when: (s)=>!FEND(s) && !s.flags["freya_slept"] && !s.flags["freya_declined"] && !s.flags["freya_friends"] && FTIER(s) < 3, say: "freya", text: "\"Rowan. Sit. The step has missed you. I have mentioned this to nobody.\"" },
    // nach freya_end: Freundschaft, und es ist alles gut (wechselt mit der Besuchszahl)
    { when: (s)=>FEND(s) && FV(1)(s), say: "freya", text: "\"Friend Rowan.\" She shifts up without being asked. \"You will notice I am not flirting. I am finding it very easy, which is a little insulting.\"" },
    { when: (s)=>FEND(s) && FV(2)(s), say: "freya", text: "\"There he is.\" The ordinary grin, the daytime one. \"Sit. We are fine. You have a face that keeps checking, and it can stop.\"" },
    { when: (s)=>FEND(s) && FV(0)(s), say: "freya", text: "\"Friend Rowan. Water's in the jug, the step is warm, and Hedda has a new petition. Sit; you can sign it or argue.\"" },
    { when: FEND, ...NOTE("freya", "Since he ended it, she greets him as a friend on the step, easily; nothing between them has gone sour.") },
    // Stufe 1: necken
    { when: (s)=>FT(1)(s) && FV(1)(s), say: "freya", text: "\"Hedda has a new petition. It is against me; apparently I sing on the back steps.\" She considers this. \"I signed it. It is a fair petition.\"" },
    { when: (s)=>FT(1)(s) && FV(1)(s), ...NOTE("hedda", "Started a petition against Freya singing on the back steps; Freya signed it.") },
    { when: (s)=>FT(1)(s) && FV(1)(s), ...LEARN("hedda_4", "freya_x_sings_loud") },
    { when: (s)=>FT(1)(s) && FV(2)(s), say: "freya", text: "\"Trixie talks in her sleep. To the bees. Last night it was about rent.\" Thoroughly pleased to be indiscreet. \"Do not tell her I told you. Tell her I told everybody.\"" },
    { when: (s)=>FT(1)(s) && FV(2)(s), ...NOTE("trixie", "Talks to the bees in her sleep, according to Freya; once it was about rent.") },
    { when: (s)=>FT(1)(s) && FV(2)(s), ...LEARN("trixie_x_sleep_talks") },
    { when: (s)=>FT(1)(s) && FV(0)(s), say: "freya", text: "The book lifts a quarter of an inch. \"You have caught the sun on your nose. It suits you. I say so in case nobody else has had the manners.\"" },
    // Route committed: sie neckt weiter, mit Blick auf das Date, und bleibt dabei auf ihrer Seite der Stufe
    { when: (s)=>FBACK(s) && FV(1)(s), say: "freya", text: (s)=>"\"How is " + FDATE(s) + "? Tell her I said you have a good jaw. Not to make trouble. To make conversation.\"" },
    { when: (s)=>FBACK(s) && FV(2)(s), text: "She looks you over, once, out of pure habit, and then turns to the sea with enormous virtue." },
    { when: (s)=>FBACK(s) && FV(2)(s), say: "freya", text: "\"I was not looking. I was admiring the general area. It is allowed; I asked the general area.\"" },
    { when: (s)=>FBACK(s) && FV(0)(s), say: "freya", text: (s)=>"\"I am behaving, Rowan. It is exhausting. You may tell " + FDATE(s) + " I am behaving, and that it is a compliment to her.\"" },
    { when: FBACK, ...NOTE("freya", "Still flirts now that he has a date, lightly and out loud, and keeps her hands entirely to herself.") },
    // Stufe 2: sagt laut, was ihr Spaß macht
    { when: (s)=>FT(2)(s) && FV(1)(s), say: "freya", text: "\"Do you know my favorite thing on this island? Not the sea. The half-second before you go red, while you are still deciding whether to.\"" },
    { when: (s)=>FT(2)(s) && FV(1)(s), ...NOTE("freya", "Says her favorite thing on the island is the half-second before he goes red.") },
    { when: (s)=>FT(2)(s) && FV(1)(s), say: "freya", text: "She watches for it, chin on her hand. \"There. That. Worth the whole ferry.\"" },
    { when: (s)=>FT(2)(s) && FV(2)(s), say: "freya", text: "She looks you over, slowly and entirely on purpose, from your shoes to your hair, and watches it land. \"That. I could do that all evening. It is better than a fire, and cheaper.\"" },
    { when: (s)=>FT(2)(s) && FV(0)(s), say: "freya", text: "The book comes off. \"I thought about you at supper. Not sweetly.\" Thoroughly pleased with herself. \"Hedda asked what I was smiling at, so I told her. She has gone to bed early, in protest.\"" },
    { when: (s)=>FT(2)(s) && FV(0)(s), ...NOTE("freya", "Tells her roommates exactly what she thinks about him, which sends Hedda to bed in protest.") },
    { when: (s)=>FT(2)(s) && FV(0)(s), ...TELL("hedda", "freya_x_flirting_rowan") },
    // Stufe 3: offen forsch, vor den Mitbewohnerinnen
    { when: (s)=>FT(3)(s) && FV(1)(s), say: "freya", text: "\"Rowan. Good. Come here and sit where I can reach you.\" She pats her own knee, and then, as a concession to the public, the step." },
    { when: (s)=>FT(3)(s) && FV(1)(s), say: "hedda", alias: FALIAS.hedda, text: "\"I am RIGHT HERE, Freya.\"" },
    { when: (s)=>FT(3)(s) && FV(1)(s), say: "freya", text: "\"I know, Hedda. That is half the fun.\"" },
    { when: (s)=>FT(3)(s) && FV(2)(s), say: "freya", text: "\"Trixie. Tell Rowan what I said about his shoulders this afternoon.\"" },
    { when: (s)=>FT(3)(s) && FV(2)(s), say: "trixie", alias: FALIAS.trixie, text: "\"She said they'd make a lovely hive stand!\" A gap-toothed beam. \"That's a compliment. From me, anyway.\"" },
    { when: (s)=>FT(3)(s) && FV(2)(s), ...NOTE("trixie", "Thinks his shoulders would make a lovely hive stand, and means it as a compliment.") },
    { when: (s)=>FT(3)(s) && FV(2)(s), say: "freya", text: "\"That is not what I said.\" She looks at you over her glass until you have to look somewhere else. \"He can guess what I said. Look at him guessing.\"" },
    { when: (s)=>FT(3)(s) && FV(0)(s), say: "freya", text: "She hooks one finger in your collar, in full view of the porch, and tows you down onto the step beside her. \"Hello. I have missed this face all day. And several other parts.\"" },
    { when: (s)=>FT(3)(s) && FV(0)(s), say: "hedda", alias: FALIAS.hedda, text: "\"Some of us are EATING.\"" },
    { when: FT(3), text: "Eventually the porch empties of roommates: Hedda with enormous dignity, Trixie with a wink so large it involves her whole face." },
    { when: FT(3), ...WITNESS(["hedda", "trixie"], "freya_x_flirting_rowan") },
    // Je einmal: bleibt casual
    { when: (s)=>FT(2)(s) && !s.flags["freya_said_t2"], flag: "freya_said_t2", say: "freya", text: "\"Before you get ideas from the way I am talking: still no love story. I like you a great deal, and I like this, and that is all it is. It is plenty.\"" },
    { when: (s)=>!!s.flags["freya_said_t2"], ...NOTE("freya", "Says it stays casual however she talks: she likes him a great deal, and that is all it is.") },
    { when: (s)=>FT(3)(s) && !s.flags["freya_said_t3"], flag: "freya_said_t3", say: "freya", text: "\"And do not look at me as if you are about to propose. I am enjoying you, Rowan; you go off like a firework every single time. That is a different thing, and frankly a better one.\"" },
    { when: (s)=>!!s.flags["freya_said_t3"], ...NOTE("freya", "Says she is enjoying him, not falling for him, and that this is the better thing.") },
    // Unter Freunden: ab und zu leise nachfragen (FREASK)
    { when: (s)=>FREASK(s) && !!s.flags["freya_declined"] && !s.flags["freya_not_yet"], say: "freya", text: "\"Once, and then never again, I promise: are you still a no? It is allowed. It was a very good no.\" She is already reaching for the bottle." },
    { when: (s)=>FREASK(s) && !!s.flags["freya_not_yet"] && FRNO(s) === 0, say: "freya", text: "\"Weather report, Rowan. Is it still 'not tonight', or has the wind turned?\" Light and easy, already half turned back to the sea." },
    { when: (s)=>FREASK(s) && !!s.flags["freya_not_yet"] && FRNO(s) === 1, say: "freya", text: "\"I ask now and then, so that you never have to be the one who brings it up.\" A small shrug. \"Anything changed? No is still a perfectly good word.\"" },
    { when: (s)=>FREASK(s) && !!s.flags["freya_not_yet"] && FRNO(s) >= 2, say: "freya", text: "She tips her glass toward the bungalow door, eyebrows up, a question with no weight on it at all. \"Hm? Or no?\"" },
    { when: FREASK, choice: [
      { text: "\"Not any more. Yes.\"", steps: [
        { say: "rowan", text: "\"Not any more. Yes.\"" },
        { say: "freya", text: "\"Then I shall stop asking and start enjoying myself.\" She pushes her glass away along the step. \"The others are out with the moths. Come.\"" },
        { flag: "freya_reask_yes" },
        { scene: "freya_night" }
      ] },
      { text: "\"Still no. But I like the way you ask.\"", steps: [
        { say: "rowan", text: "\"Still no. But I like the way you ask.\"" },
        { say: "freya", text: "\"Then still no.\" Dropped at once, like a card she did not need. \"Now. Did I tell you about Hedda and the crab?\"" },
        NOTE("freya", "Asks now and then whether his answer has changed, and drops it at once if it has not."),
        { text: "She did not, and she does, at length, and the evening goes on every bit as good as it was." },
        { when: (s)=>!!s.flags["freya_declined"] && !s.flags["freya_not_yet"], flag: "freya_reask_final" },
        { add: { freya_reask_no: 1 } },
        { run: (s)=>{ s.vars["freya_reask_last"] = s.vars["freya_visits"]||0; } }
      ] }
    ] },
    { when: (s)=>!!s.flags["freya_reask_yes"], unflag: "freya_reask_yes", end: true },
    { choice: [
      { text: "Sit, and stay a while.", steps: [
        { text: "You stay a while. She talks; you mostly listen; the cove does what coves do." },
        { text: "Somewhere in the middle of it you notice that this is one of the easier hours of your week." },
        { time: 30 }
      ] },
      { text: "\"Is that standing offer still standing?\"", when: (s)=>!!s.flags["freya_slept"] && !FHOLD(s) && !FEND(s), steps: [
        { say: "rowan", text: "\"Is that standing offer still standing?\"" },
        { scene: "freya_night_again" }
      ] },
      { text: "\"That offer of yours. Does it keep?\"", when: (s)=>!FHOLD(s) && !FEND(s) && !s.flags["freya_slept"] && !s.flags["freya_reoffered"] && FRLAST(s) !== FVIS(s) && !!(s.flags["freya_not_yet"] || s.flags["freya_declined"]), steps: [
        { say: "rowan", text: "\"That offer of yours. Does it keep?\"" },
        { flag: "freya_reoffered" },
        { say: "freya", text: "\"It keeps.\" She looks at her glass, which is her first, and pushes it a little away along the step. \"Tonight? Or are you only asking?\"" },
        { flag: "freya_ask_now" }
      ] },
      { text: "\"I said I might change my mind. I have.\"", when: (s)=>!FHOLD(s) && !FEND(s) && !s.flags["freya_slept"] && !s.flags["freya_reoffered"] && !!s.flags["freya_door_open"] && !s.flags["freya_not_yet"] && !s.flags["freya_declined"], steps: [
        { say: "rowan", text: "\"I said I might change my mind. I have.\"" },
        { flag: "freya_reoffered" },
        { say: "freya", text: "\"Have you.\" She sits up, interested, and not in the least surprised, and pushes her glass a little away along the step." },
        { say: "freya", text: "\"Then here are my terms, the same for everybody I like: a good night, coffee in the morning, and no love story. Tonight? Or are you only telling me?\"" },
        { flag: "freya_ask_now" }
      ] },
      { text: "\"Ease off a little tonight? You're winning by a mile.\"", when: (s)=>FTIER(s) >= 2, hint: "Slower", steps: [
        { say: "rowan", text: "\"Ease off a little tonight? You're winning by a mile.\"" },
        { say: "freya", text: "\"Eased.\" At once, without a trace of sulk. She sits back a full foot and folds her hands, and looks almost demure, which on her is alarming." },
        { say: "freya", text: "\"There. Porch volume, porch manners. When you want the rest back, say so; I shall not ask.\"" },
        NOTE("freya", "Eases off at once if he asks, without sulking, and waits for him to say when."),
        { set: { freya_cap: 1 } },
        { when: (s)=>!s.flags["freya_eased"], ...AFF("freya", 1, "Said it plainly") },
        { flag: "freya_eased" },
        { text: "And she keeps her word, all evening, with the air of somebody enjoying a new and difficult sport." },
        { time: 30 }
      ] },
      { text: "\"You've been very well-behaved lately. You don't have to be.\"", when: (s)=>!FEND(s) && (s.vars["freya_cap"]||0) > 0, steps: [
        { say: "rowan", text: "\"You've been very well-behaved lately. You don't have to be.\"" },
        { set: { freya_cap: 0 } },
        { say: "freya", text: "\"Oh, good.\" Enormous relief. \"It was very bad for my health.\" And the grin comes back, all of it, aimed straight at you." },
        { time: 30 }
      ] },
      // Rowan beendet es (freya_end); danach höchstens einmal: es wieder aufleben lassen (FE_BACK)
      { text: "Tell her you want to end it.", when: FE_OK, steps: [
        { scene: "freya_end" }
      ] },
      { text: "\"About ending it. I think I've changed my mind.\"", when: FE_BACK, steps: [
        { say: "rowan", text: "\"About ending it. I think I've changed my mind.\"" },
        { say: "freya", text: "\"Have you.\" She sits up, interested, and not in the least surprised. \"Sequels are usually worse. I shall allow this one, because you go red so well.\"" },
        { say: "freya", text: "\"Once, Rowan. End it again and it stays ended; I do not do thirds.\" She corks the bottle. \"And not tonight. A sequel wants a fresh evening.\"" },
        NOTE("freya", "When he took his ending back, she allowed it once, from the next evening on: \"I do not do thirds.\""),
        { unflag: "freya_ended" },
        { time: 20 }
      ] },
      { text: "\"Just passing. Goodnight, Freya.\"", steps: [
        { say: "rowan", text: "\"Just passing. Goodnight, Freya.\"" },
        { say: "freya", text: "\"Goodnight, passing Rowan.\" She raises her glass to your back." },
        { time: 5 }
      ] }
    ] },
    { when: (s)=>!!s.flags["freya_ask_now"], choice: [
      { text: "\"Tonight.\"", steps: [
        { say: "rowan", text: "\"Tonight.\"" },
        { say: "freya", text: "\"Then it is lucky that Trixie has taken Hedda back out to the moth sheet. They will be gone till dawn; it has become a religion.\"" },
        { unflag: "freya_ask_now" },
        { scene: "freya_night" }
      ] },
      { text: "\"Not tonight. I just wanted to know where we stood.\"", steps: [
        { say: "rowan", text: "\"Not tonight. I just wanted to know where we stood.\"" },
        { say: "freya", text: "\"Now you know. It does not go off.\" And she goes back to her glass as if nothing at all had been said, which is a kindness." },
        { time: 20 }
      ] }
    ] },
    { unflag: "freya_ask_now" }
  ]
});

// Weitere Nächte (aus freya_again): Tür mit ausgesprochenem Ja, Abblende, kurzer Morgen in drei Fassungen (nach freya_nights).
// Tageswechsel: run-Schritt vor dem Morgen (Tag +1, 06:30), am Ende zurück auf die Bungalow-Reihe (eingehängt).
scene("freya_night_again", {
  steps: [
    { when: (s)=>FNIGHTS(s) % 3 === 1, say: "freya", text: "\"Standing, and waiting. Trixie and Hedda are out with the moths again; I have bought Trixie a second lamp.\" Not a flicker of shame. \"It was a very good investment.\"" },
    { when: (s)=>FNIGHTS(s) % 3 === 1, ...NOTE("freya", "Bought Trixie a second lamp for her moth nights, and is not ashamed of it.") },
    { when: (s)=>FNIGHTS(s) % 3 === 2, say: "freya", text: "\"Still standing. Hedda is sleeping out on the point tonight for the gull count, and Trixie has gone with her to keep the gulls calm.\"" },
    { when: (s)=>FNIGHTS(s) % 3 === 2, ...NOTE("hedda", "Sometimes sleeps out on the point for the gull count.") },
    { when: (s)=>FNIGHTS(s) % 3 === 2, ...LEARN("hedda_5") },
    { when: (s)=>FNIGHTS(s) % 3 === 0, say: "freya", text: "\"Always. The others have taken blankets to the Bonfire Pit to watch for shooting stars. Trixie says it is a meteor shower. Hedda says it is a vigil.\"" },
    { text: "At the door she stops, as she always does, and turns round with her hand on it." },
    { when: (s)=>FTIER(s) < 3, say: "freya", text: "\"Out loud, Rowan. Same rule as every time. Yes, or not tonight.\"" },
    NOTE("freya", "Wants a yes out loud at the door, every time: no maybes, no nods in the dark."),
    { when: FT(3), say: "freya", text: "\"I have wanted to say this since supper, so I shall say it here: come to bed with me.\" A beat. \"And you still say yes out loud. I make no exceptions for favorites.\"" },
    { choice: [
      { text: "\"Yes.\"", steps: [
        { say: "rowan", text: "\"Yes.\"" },
        { flag: "freya_tonight" },
        { add: { freya_nights: 1 } },
        { run: (s)=>{ s.vars["freya_night_day"] = s.day; } }
      ] },
      { text: "\"Actually — just the step tonight.\"", steps: [
        { say: "rowan", text: "\"Actually — just the step tonight.\"" },
        { say: "freya", text: "\"Then the step.\" She walks you back round and sits down again as if that had been the plan all along, and hands you the cork to hold, for no reason whatsoever." },
        { text: "You hold the cork. She tells you about her day, with impressions of everyone in it. It is a good evening, and it ends on the step." },
        { time: 30 }
      ] }
    ] },
    { when: (s)=>!s.flags["freya_tonight"], end: true },
    { unflag: "freya_tonight" },
    { when: (s)=>FNIGHTS(s) % 3 === 2, text: "The door closes. Somewhere inside, a chair goes over; Freya says \"Leave it,\" and laughs, and the light goes out." },
    { when: (s)=>FNIGHTS(s) % 3 === 0, text: "She sets the bottle on the windowsill, unopened, and turns the lamp down, and that is where the story politely looks the other way." },
    { when: (s)=>FNIGHTS(s) % 3 === 1, text: "The door closes on the cove, and the rest of the night is nobody's business but yours." },
    // Morgen (eingehängt: Tag +1, halb sieben, Bungalow 2; am Ende zurück auf die Reihe)
    { run: (s)=>{ s.day += 1; s.minutes = 390; } },
    { bg: "commons_room" },   // der Morgen in Bungalow 2
    { when: (s)=>FNIGHTS(s) % 3 === 2, text: "You wake first, for once. Freya is asleep diagonally, with all of the blanket and most of the bunk, one arm over her face like a paperback." },
    { when: (s)=>FNIGHTS(s) % 3 === 2, ...NOTE("freya", "Sleeps diagonally, with all of the blanket, and wants no clever talk before her coffee.") },
    { when: (s)=>FNIGHTS(s) % 3 === 2, say: "freya", text: "Without opening her eyes: \"Coffee is in the flask. Pour me one, and say nothing clever until I have drunk it.\"" },
    { when: (s)=>FNIGHTS(s) % 3 === 2, ...LEARN("freya_like_6") },
    { when: (s)=>FNIGHTS(s) % 3 === 2, text: "You pour. You say nothing clever. It goes down very well." },
    { when: (s)=>FNIGHTS(s) % 3 === 0, text: "You wake to the door banging and a gust of cold air. Freya comes in from the cove, dripping, the braid dark with seawater." },
    { when: (s)=>FNIGHTS(s) % 3 === 0, say: "freya", text: "\"Eleven degrees. Perfect.\" She drips on you, deliberately. \"Get up. You are keeping my bunk warm, and it is getting ideas.\"" },
    { when: (s)=>FNIGHTS(s) % 3 === 0, ...NOTE("freya", "Swims in the cove at dawn and thinks eleven degrees is perfect.") },
    { when: (s)=>FNIGHTS(s) % 3 === 0, ...LEARN("freya_like_3") },
    { when: (s)=>FNIGHTS(s) % 3 === 1, show: "trixie" },
    { when: (s)=>FNIGHTS(s) % 3 === 1, text: "When you wake, Trixie is sitting on the end of the other bunk with toast, already in her striped shirt, back from the shooting stars." },
    { when: (s)=>FNIGHTS(s) % 3 === 1, say: "trixie", alias: FALIAS.trixie, text: "\"Morning, Rowan! Honey on toast? Everyone who stays gets honey. Freya, he's awake!\"" },
    { when: (s)=>FNIGHTS(s) % 3 === 1, ...NOTE("trixie", "Gives honey on toast to everybody who stays over in bungalow 2.") },
    { when: (s)=>FNIGHTS(s) % 3 === 1, ...LEARN("trixie_x_honey_rota") },
    { when: (s)=>FNIGHTS(s) % 3 === 1, ...TELL("trixie", "rowan_x_slept_with_freya") },
    { when: (s)=>FNIGHTS(s) % 3 === 1, say: "freya", text: "From under the pillow: \"Nobody is awake. Give him the honey and lower your voice.\"" },
    { when: (s)=>!!s.flags["freya_nathan_done"] && FNIGHTS(s) === 2, think: "Nathan has stopped asking where I sleep. Nathan has started leaving the porch light on, which is somehow worse." },
    { when: (s)=>!!s.flags["freya_nathan_secret"] && !s.flags["freya_open_secret"] && FNIGHTS(s) === 3, show: "nathan" },
    { when: (s)=>!!s.flags["freya_nathan_secret"] && !s.flags["freya_open_secret"] && FNIGHTS(s) === 3, text: "Back in bungalow 7, Nathan slides a second plate of toast across to you without a word, and winks so hard his whole face takes part." },
    { when: (s)=>!!s.flags["freya_nathan_secret"] && !s.flags["freya_open_secret"] && FNIGHTS(s) === 3, say: "nathan", text: "\"Second breakfast. No reason.\" Very casually, to the toast. \"Big night for the moths, I heard.\"" },
    { when: (s)=>!!s.flags["freya_nathan_secret"] && !s.flags["freya_open_secret"] && FNIGHTS(s) === 3, ...NOTE("nathan", "Keeps the Freya secret, but keeps alluding to it: moths, coughs, the porch light, second breakfasts.") },
    { when: (s)=>!!s.flags["freya_nathan_secret"] && !s.flags["freya_open_secret"] && FNIGHTS(s) >= 5 && FNIGHTS(s) % 2 === 1, think: "At breakfast Nathan coughed every time Freya walked past. Baylee has started keeping count. It is a high number." },
    { when: (s)=>!!s.flags["freya_nathan_secret"] && !s.flags["freya_open_secret"] && FNIGHTS(s) >= 5 && FNIGHTS(s) % 2 === 1, ...NOTE("nathan", "Keeps the Freya secret, but keeps alluding to it: moths, coughs, the porch light, second breakfasts.") },
    { when: (s)=>!!s.flags["freya_open_secret"] && FNIGHTS(s) % 3 === 0, think: "\"How's FREYA?\" Nathan asks at breakfast, loudly, at every opportunity, now that he is allowed to. He seems to be making up for lost time." },
    { goto: "commons_beach", travel: 0 }
  ]
});

// ───────────────────────── Öffentlich: beim Abendessen ─────────────────────────
// Einhängen: im Commons-Abendessen (Bungalow 1, 18:00) ab Tag 3, einmalig, wenn Freyas Stufe ≥ 2 ist (siehe Kopfkommentar).
// Die Szene prüft das selbst und tut auf Stufe 1 nichts. Rowan: mitspielen, ablenken, oder leise bitten, es für die Veranda
// aufzuheben (freya_porch_only; dann hält sie sich in der Öffentlichkeit zurück — spätere öffentliche Szenen sollten das abfragen).
scene("freya_public", {
  steps: [
    { when: (s)=>FTIER(s) < 2 || !!s.flags["freya_public_done"] || !!s.flags["freya_porch_only"], end: true },
    { flag: "freya_public_done" },
    { show: "freya" },
    { text: "Supper at Mama's long table: nineteen people, one pot, boleros through the static. Freya sits opposite you, which, you realize too late, was not an accident." },
    { say: "freya", text: "\"Rowan. Pass the bread.\" You pass it. Her fingers take their time about taking it. \"Thank you. You have lovely wrists. I have been meaning to say so in public.\"" },
    { text: "Down the table, several conversations stop, to listen better." },
    { say: "hedda", alias: FALIAS.hedda, text: "\"Freya. There are PEOPLE.\"" },
    { say: "freya", text: "\"There are always people, Hedda. That is the whole point of a table.\"" },
    { say: "trixie", alias: FALIAS.trixie, text: "\"He's gone pink! Look, Hedda, it's like a sunset, only in a face.\"" },
    WITNESS(["hedda", "trixie", "nathan", "baylee", "odalys"], "freya_x_flirting_rowan"),
    { when: (s)=>!s.flags["freya_nathan_secret"], say: "nathan", text: "\"ROWAN! You're the SAME COLOR AS THE STEW!\"" },
    { when: (s)=>!!s.flags["freya_nathan_secret"] && !s.flags["freya_open_secret"], say: "nathan", text: "Nathan coughs into his bread, three times, very pointedly. \"Moths,\" he says, to nobody. \"Lot of moths about. This time of year.\"" },
    { when: (s)=>!!s.flags["freya_nathan_secret"] && !s.flags["freya_open_secret"], ...NOTE("nathan", "Keeps the Freya secret, but keeps alluding to it: moths, coughs, the porch light, second breakfasts.") },
    { when: (s)=>!!s.flags["freya_nathan_secret"] && !s.flags["freya_open_secret"], show: "baylee" },
    { when: (s)=>!!s.flags["freya_nathan_secret"] && !s.flags["freya_open_secret"], text: "Baylee, beside him, quietly moves the bread out of his reach." },
    { say: "odalys", alias: FALIAS.odalys, text: "Mama Odalys, without looking up from the ladle: \"Freya. Eat.\"" },
    { choice: [
      { text: "\"They're only wrists. You should see me pass the salt.\"", hint: "Play along", steps: [
        { say: "rowan", text: "\"They're only wrists. You should see me pass the salt.\"" },
        { say: "freya", text: "Freya laughs, loud enough to rattle the pans on the wall. \"He bites back! In public! Hedda, I may have to marry the salt.\"" },
        { say: "hedda", alias: FALIAS.hedda, text: "\"I'm moving to the other end of the bench.\" She does not move." },
        AFF("freya", 1, "Bit back in public"),
        { when: (s)=>FTIER(s) === 3 && FNIGHTS(s) >= 2 && !s.flags["freya_open_secret"], flag: "freya_open_pub", scene: "freya_open" }
      ] },
      { text: "\"Mama, this stew's excellent. What's in it?\"", hint: "Deflect", steps: [
        { say: "rowan", text: "\"Mama, this stew's excellent. What's in it?\"" },
        { say: "hedda", alias: FALIAS.hedda, text: "Hedda swings round like a compass needle. \"YES, Mama. What IS in it?\"" },
        NOTE("hedda", "Will always, at once, demand to know what is in Mama's stew."),
        LEARN("hedda_2"),
        { text: "The table erupts, gratefully. Across it, Freya mouths *coward* at you, and looks thoroughly delighted." }
      ] },
      { text: "Lean across, and ask her quietly to keep it for the porch.", steps: [
        { say: "rowan", text: "Under the noise: \"Keep it for the porch? Please.\"" },
        { say: "freya", text: "At once, low, without a flicker of sulk: \"The porch. Of course.\"" },
        NOTE("freya", "When he asked her quietly to keep the flirting for the porch, she did, at once."),
        { text: "She turns to Hedda and asks, with every sign of interest, about the gulls. For the rest of supper she is spectacularly well-behaved, and you suspect she is enjoying that too." },
        AFF("freya", 1, "Asked her quietly"),
        { flag: "freya_porch_only" }
      ] }
    ] }
  ]
});


// ───────────────────────── Offenes Geheimnis ─────────────────────────
// Einhängen: im Commons-Abendessen (Bungalow 1) ab Tag 4, z. B. vor bzw. statt freya_public: { scene: "freya_open" }. Prüft
// FOPEN selbst (sonst sofort Ende); wird außerdem aus freya_public aufgerufen (Mitspielen auf Stufe 3 nach 2+ Nächten).
// Setzt freya_open_secret. Kein Minderjähriger am Tisch (Commons-Abendessen).
scene("freya_open", {
  steps: [
    { when: (s)=>!!s.flags["freya_open_secret"], end: true },
    { when: (s)=>!s.flags["freya_open_pub"] && !FOPEN(s), end: true },
    { flag: "freya_open_secret" },
    { when: (s)=>!s.flags["freya_open_pub"], show: "freya" },
    { when: (s)=>!s.flags["freya_open_pub"], text: "Supper at Mama's long table. Freya comes in late, braid still damp from the cove, and takes the space beside you as if it had her name on it." },
    { when: (s)=>!s.flags["freya_open_pub"], text: "She steals a piece of bread off your plate. You let her. You do not even look round; you just move the butter nearer, and that, it turns out, is the mistake." },
    { say: "trixie", alias: FALIAS.trixie, text: "Trixie, bright and helpful, to the whole table: \"Is Rowan living with us now? Only I need to know for the honey rota.\"" },
    NOTE("trixie", "Keeps a honey rota for bungalow 2."),
    LEARN("trixie_x_honey_rota"),
    { text: "Nineteen people stop chewing at once. Somewhere in the silence the radio finishes a bolero." },
    { when: (s)=>!!s.flags["met_tomi"], say: "tomi", text: "Tomi, without looking up, holds out a hand along the bench. \"Pay up. I had this week. Friend price.\"" },
    { when: (s)=>!!s.flags["met_tomi"], ...NOTE("tomi", "Ran a bet on Rowan and Freya at the Commons table, and won it.") },
    { when: (s)=>!!s.flags["met_tomi"], ...LEARN("tomi_2") },
    { when: (s)=>!!s.flags["met_tomi"], ...TELL("tomi", "rowan_x_slept_with_freya") },
    { say: "hedda", alias: FALIAS.hedda, text: "\"I have slept OUTSIDE,\" says Hedda, to the room, \"more than once. For MOTHS. I would like that minuted.\"" },
    NOTE("hedda", "Has slept outside more than once so that Freya could have the bungalow."),
    LEARN("hedda_x_slept_outside"),
    { say: "freya", text: "Freya, entirely unbothered, butters her bread. \"Yes, Trixie, put him on the rota. He sleeps over, sometimes. It is very casual and extremely good.\"" },
    WITNESS(["hedda", "trixie", "odalys", "nathan", "baylee"], "rowan_x_slept_with_freya"),
    { say: "freya", text: "\"And it is the least interesting thing at this table. Hedda, tell them about the crab.\"" },
    { choice: [
      { text: "\"It's true. And she's right — it's casual.\"", hint: "Own it", steps: [
        { say: "rowan", text: "\"It's true. And she's right — it's casual.\"" },
        { text: "Your hands, you notice, are perfectly steady. Freya notices too. She bumps your shoulder with hers, once, the way you would clink a glass." },
        AFF("freya", 1, "Owned it at the table")
      ] },
      { text: "Shrug, and ask for the salt.", hint: "Shrug", steps: [
        { say: "rowan", text: "\"…Could somebody pass the salt?\"" },
        { text: "Somebody passes the salt. The table, deprived of a reaction, gives up on you and goes back to its stew with audible disappointment." },
        { say: "freya", text: "Under her breath, delighted: \"Cold. Very cold. You are learning from the north.\"" }
      ] },
      { text: "Go red, and look very hard at the stew.", hint: "Squirm", steps: [
        { text: "You go red from the collar upwards and look very hard at the stew. The stew does not help." },
        { say: "freya", text: "\"Look at him. Every time.\" Fond, unrepentant. Then, kindly, to the table: \"Mama, what is in this stew?\" — and Hedda is off, and you are saved." }
      ] }
    ] },
    { when: (s)=>!!s.flags["freya_nathan_secret"], say: "nathan", text: "Nathan slumps across the table with his arms out, like a man crossing a finish line. \"OH, thank GOODNESS.\"" },
    { when: (s)=>!!s.flags["freya_nathan_secret"], say: "nathan", text: "\"Do you know how many times I've said 'moths'? I've had to LIKE moths, Rowan. For WEEKS. I bought a BOOK about moths.\"" },
    { when: (s)=>!!s.flags["freya_nathan_secret"], ...NOTE("nathan", "Bought a book about moths while keeping the Freya secret, and is very relieved it is out.") },
    { when: (s)=>!!s.flags["freya_nathan_secret"], ...LEARN("nathan_x_moth_book") },
    { when: (s)=>!!s.flags["freya_nathan_secret"], say: "baylee", text: "\"It's a good book.\"" },
    { unflag: "freya_open_pub" },
    NOTE("freya", "Everyone on the Commons knows he sleeps over at bungalow 2 sometimes. Freya could not be less bothered.")
  ]
});


// ───────────────────────── Rowan beendet es (O-067) ─────────────────────────
// Aus freya_again (Option „Tell her you want to end it.“, nur mit FE_OK). Rowan nennt einen Grund (oder zieht zurück, dann bleibt
// alles beim Alten); Freya antwortet auf den Grund, dann je nach Stand eine eigene Fassung: nur Flirt/Besuche (Achselzucken und
// Toast), Kuss (Kurzgeschichte), heimliche Nächte (das stehende Angebot „setzt sich“, Kaffee bleibt), offen bekannte Nächte (Trixie
// streicht ihn vom Honig-Dienstplan, Hedda darf wieder drinnen schlafen). Zum Schluss Rowans Nachsatz und Freyas letztes Wort.
// Setzt freya_ended, vars.freya_ended_day (gelesen: R.freyaNow in 42c-sunny-route.js) und vars.freya_ends (Zahl der Enden; FE_BACK).
scene("freya_end", {
  steps: [
    { text: "You turn round on the step to face her properly, which on this step is not easy. Freya notices. She notices anything that changes on her step." },
    { when: (s)=>!(s.vars["freya_ends"]||0), say: "freya", text: "\"That is a face with an announcement in it.\" She leans back on her elbows. \"Go on. I take everything lying down; it saves time.\"" },
    { when: (s)=>(s.vars["freya_ends"]||0) > 0, say: "freya", text: "\"I know that face. I have seen it once before, on this step.\" She leans back on her elbows. \"Go on. The second time is always shorter.\"" },
    { choice: [
      { text: "\"I'm with somebody now. This has to stop.\"", when: (s)=>FBACK(s), steps: [
        { say: "rowan", text: "\"I'm with somebody now. This has to stop.\"" },
        { when: (s)=>!!s.flags["freya_stepped_back"], say: "freya", text: (s)=>"\"" + FDATE(s) + ". I know; I said it first, on this step. But it is good manners to say it back, and you have them.\"" },
        { when: (s)=>!s.flags["freya_stepped_back"], say: "freya", text: (s)=>"\"" + FDATE(s) + ".\" Not a question. \"Good. I like a man who shuts one door before he walks through the next.\"" },
        { say: "freya", text: "\"Most people try to hold both doors open with their feet. It is very bad for the feet.\"" },
        AFF("freya", 1, "Shut one door first")
      ] },
      { text: "\"There's somebody I like. I want to be free for that.\"", when: (s)=>!FBACK(s), steps: [
        { say: "rowan", text: "\"There's somebody I like. I want to be free for that.\"" },
        { say: "freya", text: "\"Then go and be free at them. Loudly. Being free quietly is a waste of a good evening.\"" },
        { say: "freya", text: "\"And do not tell me who. Hedda will know by the weekend, and then so will I.\"" },
        AFF("freya", 1, "Told me before, not after")
      ] },
      { text: "\"I'd like us to be friends. Just friends.\"", steps: [
        { say: "rowan", text: "\"I'd like us to be friends. Just friends.\"" },
        { say: "freya", text: "\"Friends.\" She tries the word out, and it seems to fit. \"I have a few. They are the people who see me at seven in the morning and stay anyway. You will do.\"" },
        AFF("freya", 1, "Asked to stay friends")
      ] },
      { text: "\"No big reason. I just want to stop.\"", hint: "Honest", steps: [
        { say: "rowan", text: "\"No big reason. I just want to stop.\"" },
        { say: "freya", text: "\"No reason. Good.\" Level, and pleased. \"Reasons only make people argue with them, and I am far too comfortable to argue.\"" },
        LEARN("freya_like_1"),
        AFF("freya", 1, "Said it plainly")
      ] },
      { text: "\"…Never mind. It'll keep.\"", steps: [
        { say: "rowan", text: "\"…Never mind. It'll keep.\"" },
        { say: "freya", text: "\"Then it keeps.\"" },
        { text: "She does not ask what it was. She never digs; she only waits, and she is very good at waiting." },
        { time: 15 },
        { end: true }
      ] }
    ] },
    { flag: "freya_ended" },
    { run: (s)=>{ s.vars["freya_ended_day"] = s.day; s.vars["freya_ends"] = (s.vars["freya_ends"]||0) + 1; } },
    TELL("freya", "rowan_x_ended_freya"),
    { when: FE_O, jump: "open" },
    { when: FE_S, jump: "nights" },
    { when: FE_K, jump: "kiss" },
    // (a) nur Flirt und Besuche: ein Achselzucken und ein Toast
    { say: "freya", text: "\"End what?\" Genuinely curious. \"I flirt, and you go red. That is not a thing, Rowan. That is weather, and you are allowed to come in out of it.\"" },
    { text: "She shrugs, with one shoulder, which is all the matter needs. Then she lifts her glass at the cove." },
    { say: "freya", text: "\"To the shortest affair on the island. It never started, so it cannot possibly go wrong.\"" },
    NOTE("freya", "When he said he wanted to stop the flirting, she shrugged and drank to \"the shortest affair on the island\"."),
    { jump: "after" },
    // (b) geküsst
    { label: "kiss" },
    { say: "freya", text: "\"One kiss, on a step, by a jam jar.\" She holds up a single finger, like a tally. \"I said it was exactly the right size. I did not know it was the whole size.\"" },
    { say: "freya", text: "\"That is fine. Where I am from, a good short story beats a bad long one. The winters are long enough already.\"" },
    { text: "She tips her glass to you, an inch, the way you greet somebody across a crowded room." },
    NOTE("freya", "When he ended it after one kiss, she called it a good short story: \"exactly the right size\" turned out to be the whole size."),
    { jump: "after" },
    // (c) gemeinsame Nächte, heimlich
    { label: "nights" },
    { text: "Freya considers this for exactly as long as it takes to finish her glass, which, for her, is not long." },
    { say: "freya", text: "\"Then the standing offer sits down.\" The faintest gleam. \"It was a good offer. A short bunk, an excellent blanket, and nobody to tell, because nobody knew.\"" },
    { when: (s)=>HEARD(s, "hedda", "rowan_x_slept_with_freya"), say: "freya", text: "\"Nearly nobody. Hedda will have to stop counting you with the gulls. She will miss it; it was her favorite number.\"" },
    { say: "freya", text: "\"The coffee stays. If you pass at six, there is a cup in the flask for a friend. It is only the bunk that has retired.\"" },
    NOTE("freya", "When he ended their nights, she retired the standing offer with a straight face and kept the morning coffee for him, as a friend."),
    { jump: "after" },
    // (d) gemeinsame Nächte, offen bekannt: die Reihe weiß es, also erfährt Bungalow 2 es sofort
    { label: "open" },
    { show: ["trixie", "hedda"] },
    { text: "Above you, the window of bungalow 2 is open. It is always open; Hedda believes in air." },
    { text: "Freya does not lower her voice by a single degree." },
    { say: "freya", text: "\"Trixie. Take him off the honey rota.\"" },
    { text: "Trixie's head appears at the sill, upside down, for reasons of her own." },
    { say: "trixie", alias: FALIAS.trixie, text: "\"Aww! Can he stay on as a guest? Guests get honey too. It's in the rules. I wrote the rules.\"" },
    { say: "hedda", alias: FALIAS.hedda, text: "\"I would like it MINUTED,\" says a voice behind her, \"that I may now sleep INSIDE.\"" },
    { say: "freya", text: "\"Minuted, Hedda.\" Then, to you, entirely unbothered: \"The row hears it from me at supper. You will come out of it very handsome. I give excellent reviews.\"" },
    WITNESS(["hedda", "trixie"], "rowan_x_ended_freya"),
    { text: "The window bangs shut on Trixie asking whether anybody's heart is broken, and Hedda answering, firmly, that it is a ROTA." },
    { exit: ["trixie", "hedda"] },
    NOTE("freya", "When he ended it, she had Trixie take him off the honey rota through the window, and promised the row a flattering version at supper."),
    // alle: wie es jetzt ist, Rowans Nachsatz, Freyas letztes Wort
    { label: "after" },
    { when: (s)=>!FE_V(s) && !!s.flags["freya_stepped_back"], say: "freya", text: "\"The rules are the ones I gave you on this step: no hands, no doors. Only now they are yours as well as mine.\"" },
    { when: (s)=>!FE_V(s) && !s.flags["freya_stepped_back"], say: "freya", text: (s)=>"\"So that nobody has to wonder: compliments, yes. I give those to the fishmonger. " + (FE_S(s) ? "Hands, doors and my bunk" : "Hands and kisses") + ", no.\"" },
    { choice: [
      { text: "\"Still friends, then?\"", steps: [
        { say: "rowan", text: "\"Still friends, then?\"" },
        { say: "freya", text: "\"Obviously. Friends are the people who come up the step anyway. You will come up the step anyway; I know your feet.\"" }
      ] },
      { text: "\"Are you sure you're all right?\"", steps: [
        { say: "rowan", text: "\"Are you sure you're all right?\"" },
        { say: "freya", text: "\"Rowan.\" Level. \"Do not tuck me in. I have been let down gently before, by better men and one reindeer.\"" },
        { say: "freya", text: "\"I was fine before you came up the path, and I shall be fine at breakfast. Ask me something interesting.\"" },
        LEARN("freya_dislike_3"),
        AFF("freya", -1, "Handled me like glass")
      ] },
      { text: "Say nothing. Sit with her a while.", steps: [
        { text: "You sit. The cove breathes in and out. After a while she starts a long story about a goat she once owed money to, which is how you know it is fine." }
      ] }
    ] },
    { when: (s)=>KNOWS(s, "freya_x_unread_ending") && (s.vars["freya_ends"]||0) < 2, say: "freya", text: "\"You know I never read the end of a thing.\" A glint, over the glass. \"I read this one all the way through. It was a good ending. I may even keep the book.\"" },
    { when: (s)=>(s.vars["freya_ends"]||0) >= 2, say: "freya", text: "\"And this one stays ended. No thirds. I keep my own rules; it is the only tidy thing about me.\"" },
    { when: FE_V, say: "freya", text: "\"Goodnight, friend Rowan. Come up the step when you like. I shall still say you have a good jaw; that is not flirting, it is a public service.\"" },
    { when: FE_K, say: "freya", text: "\"Goodnight, friend Rowan. If anybody asks, it was a very good kiss and a very good ending. I shall say both. I only say true things.\"" },
    { when: (s)=>FE_S(s) && !FE_O(s), say: "freya", text: "\"Goodnight, friend Rowan. You were very good company in a very short bunk. I say it once, plainly, so it counts, and then never again.\"" },
    { when: FE_O, say: "freya", text: "\"Goodnight, friend Rowan. Tomorrow at supper I shall pass you the bread like a perfectly ordinary person, and the whole table will be disappointed.\"" },
    LEARN("freya_x_takes_endings"),
    NOTE("freya", "He ended it himself, to her face. She took it the way she takes a plain no: at once, with a joke, and kept him as a friend."),
    { time: 30 }
  ]
});
