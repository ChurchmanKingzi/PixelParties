<script>/* 91u-plans-d3.js */
// TAGESPLÄNE TAG 3 (Mittwoch, erster Schultag), FREIE STUNDE 07:45–08:50 (Spielgestalter 14.12.2026). Schnittstelle: STORY.sched (91s-schedule.js).
// Die einmaligen Gespräche heißen sd_<figur>_3_fh und stehen in 93-talk-sd3*.js. Die Stunde beginnt nach dem Frühstück (Flag wd3_bf) und endet vor dem
// Abholen um 08:55 (46c-weekday.js). Ohne Plan bleiben: Fiona, Baylee und Branden (Einladung zu Truth or Dare auf der Veranda von Bungalow 7,
// 07:00–08:25, 42-truth-or-dare.js) und Teobalt (sein Strand-Strang tf_*, 90-people.js).
(function (world, scene) {
const S = STORY.sched, loop = S.loop, ping = S.ping, once = S.once;
const OK = (id) => (s) => !!(s.flags || {})["met_" + id] && !!(s.flags || {}).wd3_bf;
const D3 = (id, lid, spot, walk, note) => S.set(id, 3, [{ from: "07:45", to: "08:50", lid, spot, slot: "fh", walk, when: OK(id), note }]);

// Commons: Küche, Strand, Wäscherei
D3("livvie",  "commons_kitchen", ["commons__0", 3, 6], null, "hilft Mama beim Abwasch, Verband für Eds Hand");
D3("ed",      "commons_kitchen", ["commons__0", 4, 6], null, "Rally-Wunde, trödelt vor dem Unterricht");
D3("rafa",    "commons_kitchen", ["commons__0", 10, 6], null, "räumt auf, Frühstücks-Nachlese");
D3("tobias",  "commons_laundry", ["commons__7", 6, 5], null, "Wäschereiecke, Parkin-Stück in der Manteltasche");
D3("maisie",  "commons_beach", ["commons", 30, 25], null, "Werkbank der Reihe, vor dem Unterricht noch ein Handgriff");
D3("leona",   "commons_beach", ["commons", 31, 24], null, "liest auf der Bank vor dem ersten Unterricht");
D3("sammy",   "commons_beach", ["commons", 40, 24], null, "üblicher Platz im Winkel, zählt");
D3("hedda",   "commons_shore", ["commons", 24, 39], null, "zählt Möwen, abwesender als sonst (Spuknacht, haunt_ask)");
D3("dmitri",  "commons_shore", ["commons", 26, 38], null, "wach seit drei Uhr, wandert am Wasser");
D3("freddie", "commons_shore", ["commons", 27, 39], once([[27, 39], [34, 41]], { speed: 24 }), "nasse Haare, Inselrunde");
D3("viktor",  "commons_shore", ["commons", 10, 42], null, "Skizzenbuch, Fall der Murmel");
D3("rana",    "commons_shore", ["commons", 8, 42], null, "stiller Platz am Ende der Reihe");
D3("mikoto",  "commons_shore", ["commons", 12, 40], null, "Möwe Mrs. Pemberton, Nice List");
D3("freya",   "bonfire_pit", ["commons", 45, 37], null, "sitzt vor dem Unterricht an der Feuerstelle");
// Quad
D3("nathan",  "quad", ["campus_core", 31, 29], null, "wartet dort, wo er heute abholt (Abholen 08:55)");
D3("trixie",  "quad", ["campus_core", 34, 29], ping([[34, 29], [38, 29]], { speed: 24 }), "hängt Club-Flyer auf");
D3("tomi",    "quad", ["campus_core", 39, 28], ping([[39, 28], [36, 26]], { speed: 30 }), "Wettbuch, sammelt Quoten für heute");
D3("pippa",   "quad", ["campus_core", 32, 30], null, "Kamera, erste Bilder des Schultags");
D3("jessica", "quad", ["campus_core", 35, 27], null, "Brosche, beobachtet den Quad");
D3("gideon",  "quad", ["campus_core", 26, 28], null, "ruhig, nach der Rallye-Wertung");
D3("anni",    "quad", ["campus_core", 24, 28], null, "Rallye-Bericht, Absätze");
D3("noor",    "quad", ["campus_core", 30, 26], null, "Gideons Team, genau");
D3("cas",     "quad", ["campus_core", 33, 31], null, "kommentiert für sich den Morgen");
D3("victoria","quad", ["campus_core", 28, 28], null, "Herrings, nüchterne Nachlese");
D3("ashton",  "quad", ["campus_core", 37, 27], null, "Herrings, Brief an Clemmie");
// Bibliothek, Tor, Terraces
D3("marit",   "library", ["campus_core", 35, 14], null, "Stufen der Bibliothek, Notizbuch");
D3("eloise",  "library", ["campus_core", 34, 15], null, "Stufen der Bibliothek, Skizze");
D3("eberhart","main_gate", ["gate", 35, 15], ping([[35, 15], [35, 11]], { speed: 22 }), "am Tor, schlief nicht gut (Spuknacht; nur vage)");
D3("magnus",  "main_gate", ["gate", 34, 15], null, "Tablet, Rallye-Auswertung");
D3("georgie", "main_gate", ["gate", 36, 15], null, "Sieger-Anspruch, nach den Crabs");
D3("junho",   "job_board", ["gate", 55, 25], null, "am Aushang, Bericht");
D3("sunny",   "boathouse", ["gate", 16, 37], null, "Bootshaus, Bay Crossing");
D3("inya",    "duel_terraces", ["campus_west", 53, 49], loop([[53, 49], [58, 49], [58, 52], [53, 52]], { jog: true }), "wärmt sich für Ranked auf");
})(defineWorld, defineScene);
</script>
