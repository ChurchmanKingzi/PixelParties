<script>/* 91u-plans-d2.js */
// TAGESPLÄNE TAG 2 (Dienstag), ABEND NACH DER RALLYE (Spielgestalter 14.12.2026: frische Dialoge je Abschnitt, laufende Figuren, feste Pläne).
// Schnittstelle: STORY.sched (91s-schedule.js). Die einmaligen Gespräche dieses Abschnitts heißen sd_<figur>_2_ev und stehen in 93-talk-sd2*.js
// (sie dürfen sich auf die Rallye beziehen: STORY.rally.rank(s), Mannschaften STORY.rally.TEAMS, Fischnamen STORY.rally.FISH).
// Fenster: 20:30 (Ende der Rallye, RL.END) bis 22:15; die Spätabendessen-Runde in der Küche läuft bis 22:00 (97t-rally-teams.js, LATE_SUP).
// Wer an Tag 2 in der Rallye selbst spielt (Victoria, Ashton im Team von Rowan), steht trotzdem hier: danach sind alle zurück an den Commons.
(function (world, scene) {
const S = STORY.sched, loop = S.loop, ping = S.ping, once = S.once;
const RALLY_DONE = (s) => !!(STORY.rally && STORY.rally.done && STORY.rally.done(s));
const MET = (id) => (s) => !!(s.flags || {})["met_" + id] && RALLY_DONE(s);
// [Figur, Ort, Spot, Weg (optional), Notiz]
const D2 = (id, lid, spot, walk, note) => S.set(id, 2, [{ from: "20:30", to: "22:15", lid, spot, slot: "ev", walk, when: MET(id), note }]);

// Küche: Spätabendessen bei Mama Odalys
D2("rafa",    "commons_kitchen", ["commons__0", 10, 6], null, "kocht mit, will wissen, wie die Küche die Tafel gesehen hat");
D2("tobias",  "commons_kitchen", ["commons__0", 12, 7], null, "isst im Stehen, zählt Fehlversuche");
D2("hedda",   "commons_kitchen", ["commons__0", 11, 5], null, "Teamkameradin von Tobias und Rafa, Möwen und Regeln");
D2("livvie",  "commons_kitchen", ["commons__0", 3, 6], null, "leise am Tisch, Gideons Team");
D2("leona",   "commons_kitchen", ["commons__0", 3, 5], null, "liest beim Essen, Sammys Team");
// Gemeinschaftsraum
D2("nathan",  "commons_room", ["commons__6", 4, 8], null, "Beweisheft, Jessicas Team");
D2("pippa",   "commons_room", ["commons__6", 6, 8], null, "Kamera, fotografiert die Tafel ab");
D2("baylee",  "commons_room", ["commons__6", 5, 6], null, "Magnus' Team, Mutter-Anruf");
// Lagerfeuerplatz
D2("fiona",   "bonfire_pit", ["commons", 46, 33], null, "das Team (Ed, Teobalt) rollt die Zahlen aus");
S.set("teobalt", 2, [{ from: "21:00", to: "22:15", lid: "bonfire_pit", spot: ["commons", 44, 33], slot: "ev", when: MET("teobalt"), note: "Fionas Team; vorher läuft sein Strang tf_notice am Strand (90-people.js, 19:00–21:00)" }]);
D2("ed",      "bonfire_pit", ["commons", 47, 35], null, "Fionas Team");
S.set("freya", 2, [{ from: "20:30", to: "22:00", lid: "bonfire_pit", spot: ["commons", 45, 37], slot: "ev", when: MET("freya"), note: "Georgies Team, an der Feuerstelle ab 19:30 wie bisher (Veranda ab 22:00: 41-freya-evenings.js)" }]);
D2("georgie", "bonfire_pit", ["commons", 43, 35], ping([[43, 35], [43, 31]], { speed: 24 }), "Sieger-Anspruch, läuft auf und ab");
D2("marit",   "bonfire_pit", ["commons", 51, 35], null, "Georgies Team, still");
D2("gideon",  "bonfire_pit", ["commons", 55, 32], null, "Sieger der Wertung, Ruhe nach dem Spiel");
D2("eberhart","bonfire_pit", ["commons", 57, 31], loop([[57, 31], [57, 34], [53, 34], [53, 31]], { speed: 20 }), "Inyas Team, Spaziergang am Feuer");
D2("noor",    "bonfire_pit", ["commons", 53, 34], null, "Gideons Team");
// Strand der Commons
D2("victoria","commons_beach", ["commons", 28, 24], null, "Team der Herrings, nüchterne Nachbesprechung");
D2("ashton",  "commons_beach", ["commons", 31, 24], null, "Team der Herrings, Brief an Clemmie");
D2("maisie",  "commons_beach", ["commons", 30, 25], null, "Werkbank, Dmitri und Junho");
D2("junho",   "commons_beach", ["commons", 32, 26], null, "Maisies Team");
D2("branden", "commons_beach", ["commons", 37, 27], null, "zählt Fehlversuche anders");
D2("trixie",  "commons_beach", ["commons", 17, 24], loop([[17, 24], [22, 24], [22, 27], [17, 27]], { speed: 24 }), "Brandens Team, Bienen/Motten am Abend");
D2("cas",     "commons_beach", ["commons", 19, 26], null, "Brandens Team");
D2("tomi",    "commons_beach", ["commons", 40, 24], ping([[40, 24], [34, 24]], { speed: 32 }), "hat die Tafel geführt, rennt der Stimmung nach");
D2("anni",    "commons_beach", ["commons", 33, 23], null, "Inyas Team");
// Küste
D2("inya",    "commons_shore", ["commons", 21, 30], loop([[21, 30], [31, 30], [31, 36], [21, 36]], { jog: true }), "joggt nach der Rallye den Strand ab: Platz drei zählt nicht");
D2("sunny",   "commons_shore", ["commons", 37, 42], null, "Magnus' Team, Bay-Crossing");
D2("magnus",  "commons_shore", ["commons", 33, 42], null, "Magnus' Team");
D2("rana",    "commons_shore", ["commons", 8, 42], null, "Ranas Team");
D2("viktor",  "commons_shore", ["commons", 10, 42], null, "Ranas Team");
D2("mikoto",  "commons_shore", ["commons", 12, 40], null, "Ranas Team");
D2("sammy",   "commons_shore", ["commons", 26, 38], ping([[26, 38], [26, 41]], { speed: 20 }), "Letzter Platz, geht es ab");
D2("eloise",  "commons_shore", ["commons", 20, 37], null, "Sammys Team");
D2("dmitri",  "commons_shore", ["commons", 24, 39], null, "Maisies Team");
D2("jessica", "commons_shore", ["commons", 27, 37], null, "Nathans Team");
D2("freddie", "commons_shore", ["commons", 27, 39], once([[27, 39], [34, 41]], { speed: 24 }), "kein Team, sieht zu");
})(defineWorld, defineScene);
</script>
