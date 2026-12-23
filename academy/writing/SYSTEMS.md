# Systeme und Module (kein Erzählstrang)

> ERZEUGT von `node academy/tools/writing/sync.js`. Diese Dateien sind Mechanik (Jobs, Handel, Geschenke, Ladder, Stadtfiguren …).
> Sie haben keine Szenenkarten; ihr Kopfkommentar ist die Schnittstelle. Wer dort schreibt, liest den Kopfkommentar der Datei und
> die Figurendatei der beteiligten Figur. Die Ladder (`50l-*`, `99z-*`) ist ein geschlossenes Modul (siehe `CLAUDE.md`).

## `00-world.js`

GENERIERT von campaign/tools/build.js aus campaign/src/*.pps, bible/, src/world.json — nicht von Hand ändern. world({ followers: { nathan: "ferry_nathan", baylee: "ferry_baylee" },

Keine eigenen Szenen (Daten/Helfer).

## `05-helpers.js`

SCHREIBWEISE (Autor): Alle Texte in amerikanischer Schreibweise (color, apologize, center, gray, traveling, defense …), außer in der Rede der zwei britischen Ausnahmen Maisie („broad and northern“, „Me dad“) und Tobias (Saltgate: „you was“, „ain't“, „graft“; nie Maisies Wörter). Dritte Ausnahme: Inselmundart (Silas, Abel, Hob, Jory, Finnian) nur in Satzbau und Wortwahl

Keine eigenen Szenen (Daten/Helfer).

## `06-talk.js`

GESPRÄCHSSTUFEN (Autor: „Charaktere sollen sich über die Karten bewegen und nach jedem großen Ereignis Neues zu sagen haben“). STORY.epoch(s) liefert die aktuelle Stufe; nach ihr richtet sich, was eine Figur auf der Karte sagt und wo sie steht. arrival Tag 1 bis zum Ende der eigenen Placements (die bisherigen isle_*/row_*-Szenen gelten)

Keine eigenen Szenen (Daten/Helfer).

## `07-knowledge.js`

ERZEUGT von tools/knowledge.py aus der Bibel und data/knowledge/*.json – nicht von Hand ändern. STORY.facts[key] = [figur, kategorie, text, tief]; STORY.relBase["a>b"] = [haltung, ab Tag]. Helfer: 05-helpers.js (LEARN, TELL, FEEL …). STORY.facts = {"rowan_1":["rowan","trait","Raised by his aunt Dee above her laundromat in a rainy northern port town.",0],"rowan_2":["rowan","trait","Learned the gam…

Keine eigenen Szenen (Daten/Helfer).

## `08-anime.js`

BEX' ANIME-REFERENZEN MIT REAKTION DER ANWESENDEN (Spielgestalter: „Bestimme für jeden Klassenkameraden, welche der Anime er kennt, sodass sie dynamisch auf Bex' Referenzen reagieren können, wenn sie anwesend sind.“) Daten: Bibel cast.ANIME (Katalog: Schlüssel → Name, Kurzname, Jahr, Beschreibung) und cast.CAST.<id>.anime / animeNote (wer kennt was);

Keine eigenen Szenen (Daten/Helfer).

## `09-magnus-decks.js`

MAGNUS WECHSELT WIRKLICH SEIN DECK (Spielgestalter 8.12.2026: „Magnus soll tatsächlich regelmäßig sein Deck wechseln, wie er ja in seinen Texten oft behauptet.“). Bibel: cast.CAST.magnus.deckPool, decks.DECKS.magnus.rotation.

Keine eigenen Szenen (Daten/Helfer).

## `48-finds.js`

FUNDSTÜCKE UND TRINKETS (Wunsch des Autors: „Überall sollten Kleinigkeiten versteckt sein – Karten, Truhen, Boosterpacks, Smug Coins, vielleicht kleine Trinkets, die man NPCs geben kann, um Affection zu bekommen.“)

Szenen (53): `find_ferry_bench` `find_ferry_cap` `find_ferry_lifeboat` `find_ferry_sofa` `find_ferry_chart` `find_dock_feather` `find_dock_anchor` `find_dock_boathouse` `find_dock_bench` `find_gate_bikes` `find_commons_shell` `find_commons_star` `find_commons_log` `find_commons_line` `find_commons_volley` `find_commons_chest` `find_commons_dryer` `find_tide_glass` `find_tide_cove` `find_tide_driftwood` `find_core_pencil` `find_core_pin` `find_core_fountain` `find_core_clock` `find_core_booster` … +28

## `48i-idle.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Zeitvertreib in der Welt (Spielgestalter 18.12.2026, „sehr wichtig“: „Es sollte organische, diegetische Wege geben, ein wenig Zeit totzuschlagen – vielleicht 10, 15 Minuten, wenn man z. B. auf den Unterricht wartet.“).

Szenen (11): `idle_fountain` `idle_bench` `idle_notice` `idle_steps` `idle_library` `idle_mess` `idle_porch` `idle_shore` `idle_pier` `idle_jetty` `idle_market`

## `48s-fishbook.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Fischbuch per Geschichte (QUESTS.md › Freddie, „[NEU] Fischbuch“; wie Mauds Löffler im Vogelbuch). Das Fischbuch ist der Reiter „Fish“ in den Pockets (ui/trinkets-ui.js): alle Einträge mit kind "fish" aus PPSPR.items

Keine eigenen Szenen (Daten/Helfer).

## `49-card-gifts.js`

KARTEN SCHENKEN UND HERAUSFORDERN NACH DEN PLACEMENTS (Wunsch des Autors: „Und jeder, den man anspricht, sollte immer herausgefordert werden können (wobei natürlich nicht jeder immer annimmt), und man sollte Leuten Karten schenken können, um Affection zu erhöhen.“) — Mechanik und Reaktionen der Erstsemester hier; Reaktionen der übrigen Figuren in 49b-card-gifts-staff.js.

Szenen (124): `dprize_abel` `dprize_anni` `dprize_ashdown` `dprize_ashton` `dprize_baraka` `dprize_baylee` `dprize_bex` `dprize_blum` `dprize_branden` `dprize_brant` `dprize_camille` `dprize_cas` `dprize_cati` `dprize_chuck` `dprize_dex` `dprize_dmitri` `dprize_dom` `dprize_eberhart` `dprize_ed` `dprize_eloise` `dprize_felix` `dprize_fiona` `dprize_freddie` `dprize_freya` `dprize_gani` … +99

## `49b-card-gifts-staff.js`

KARTEN VERSCHENKEN, Reaktionen der Figuren, die KEINE Erstsemester sind: höhere Jahrgänge, Studierendenrat, Battle Team, Lehrkräfte und Personal, Leute aus der Stadt, Gäste von North Crown. Mechanik und Erstsemester: 49-card-gifts.js. Wunsch des Autors: Reaktionen je Figur (nicht je Szene); die wichtigsten Karten und die Helden lösen eigene Reaktionen aus;

Keine eigenen Szenen (Daten/Helfer).

## `49c-small-gifts.js`

KLEINE GESCHENKE VON FIGUREN AN ROWAN (Wunsch des Autors: „Und Karten, die andere einem schenken … sollen Common sein – so kann man diese Geschenke nicht einfach zurückgeben, um Affection zu bekommen. Und speaking of: Solche kleinen Preise sollten sehr häufig sein.“ Später zurückgenommen: „Und die Geschenke sind jetzt zu häufig, habe ich das Gefühl.“, siehe HÄUFIGKEIT unten.)

Keine eigenen Szenen (Daten/Helfer).

## `49d-small-gift-lines.js`

KLEINE GESCHENKE AN ROWAN, Zeilen je Figur (Wunsch des Autors: „Solche kleinen Preise sollten sehr häufig sein.“). Mechanik (wann, was, wie viel): 49c-small-gifts.js. Hier nur die Rede der gebenden Figur, je Kategorie 1–3 Varianten. VERBINDLICHES FORMAT:

Keine eigenen Szenen (Daten/Helfer).

## `50l-ladder-lines.js`

Teil des Ladder-Moduls (50l-ladder.js): die eigenen Zeilen jeder Figur für Ranked-Spiele. Story-Autoren brauchen diese Datei nicht. call die Figur fordert Rowan heraus (Ereignis lad_call) yes sie nimmt Rowans Herausforderung an declined Rowan sagt „Not today.“ won sie hat Rowan gerade geschlagen

Keine eigenen Szenen (Daten/Helfer).

## `50l-ladder-refs.js`

Teil des Ladder-Moduls (50l-ladder.js): die SCHIEDSRICHTER am Stempeltisch der Terraces und ihre Zeilen. Story-Autoren brauchen diese Datei nicht. Dienstplan (Rotation) und Logik stehen in 50l-ladder.js; hier nur, wer es sein kann und wie er/sie klingt. alias Sprechername, solange Rowan die Figur nicht kennt

Keine eigenen Szenen (Daten/Helfer).

## `50l-ladder.js`

══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════ LADDER-MODUL (geschlossen). Story-Autoren müssen diese Datei NICHT lesen. Schnittstelle für Story-Dateien: STORY.ladder.rank(s, id) Zeile einer Figur (oder "rowan") STORY.ladder.my(s) Rowans Zeile

Szenen (274): `ladref_open_zeynep` `ladref_talk_zeynep` `ladref_open_lucas` `ladref_talk_lucas` `ladref_open_tavita` `ladref_talk_tavita` `ladref_open_sebastian` `ladref_talk_sebastian` `ladref_open_imara` `ladref_talk_imara` `ladref_open_thandi` `ladref_talk_thandi` `ladref_open_dom` `ladref_talk_dom` `ladref_open_tariq` `ladref_talk_tariq` `ladref_open_baraka` `ladref_talk_baraka` `ladref_open_pilar` `ladref_talk_pilar` `ladref_open_hana` `ladref_talk_hana` `lad_kiri` `ladr_play_saoirse` `ladr_saoirse` … +249

## `60-hookup-haunting.js`

════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════ DER HOOK-UP HAUNTING (geschlossenes Modul; erstes Rätsel, Slow Burn). Story-Autoren müssen diese Datei NICHT lesen. Bibel: plot.ENTITIES.hookup_haunting (start, rules, victims), TIMELINE t_pink_light (Tag 2, Night, commons_room), MYSTERIES

Szenen (4): `haunt_light` `haunt_rare` `haunt_morning` `haunt_ask`

## `60v-visitor-host.js`

WER WIRD DER HOST? (Spielgestalter, 9.12.2026; Bibel plot.HOSTS._common.pick) Der Besucher übernimmt im Morgengrauen von Tag 27 Rowans Romance-Partnerin. Entschieden wird in der Nacht von Tag 26: 1) die feste Route (STORY.romance.route: pippa, inya, marit, fiona; sunny über die späte Route),

Keine eigenen Szenen (Daten/Helfer).

## `70-quests.js`

═══ GESCHLOSSENES MODUL: Figuren-Quests (Rahmen) ═══ Regeln: academy/writing/QUESTS.md, Abschnitt „Rahmen (für alle gleich)“. Story-Autoren müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.

Keine eigenen Szenen (Daten/Helfer).

## `71-q-ashton-garden.js`

═════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Der Pfarrgarten auf Church Hill (Quest „A Yellow Rose“, 71-q-ashton.js; QUESTS.md › Ashton, [NEU]). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Den ummauerten Garten hinter dem Pfarrhaus (church_hill__11, „The

Szenen (2): `vg_look` `vg_bray`

## `71-q-baylee-herd.js`

═════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Tuttles Hof im Sturm und das Kalb (Quest „Before the Storm“, 71-q-baylee.js; QUESTS.md › Baylee, [NEU]). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Auf Mulligan Fields gibt es von Tag 1 an Hatties Hühner mit Stall

Keine eigenen Szenen (Daten/Helfer).

## `71-q-branden-ding.js`

═══════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: „The Six O'Clock Ding“ — Brandens Streich in der Rare Hall und Annis Werktagsrunde (Quest „Under Sixteen“, 71-q-branden.js; QUESTS.md › Branden: „zu festen Zeiten an Fundstellen Dinge ablegen, ohne Annis Runde zu begegnen“). Story-Dateien

Szenen (9): `ding_s_karaoke` `ding_s_tin` `ding_s_shield` `ding_s_mail` `ding_caught` `ding_lone` `ding_wait_table` `ding_wait_window` `ding_anni`

## `71-q-eberhart-plan.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Eberharts Trainingsplan an der Wand der Gymnasium-Halle (Quest „The Regimen“, 71-q-eberhart.js; QUESTS.md › Eberhart, [NEU]). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Sein Plan hing schon immer dort (Karte „The Gymnasium“,

Szenen (1): `regimen_wall`

## `71-q-ed-map.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Eds Gefahrenkarte über seiner Koje und der Eisenring an den Gull Stacks (Quest „The Last Red Cross“, 71-q-ed.js; QUESTS.md › Ed, [NEU] und „Nur Text, braucht Sprite“). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“):

Szenen (2): `dangermap_look` `dangermap_ring`

## `71-q-freddie-book.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Freddies Skizzenbuch als Hinweisbuch (Quest „Every Creature in the Sea“, 71-q-freddie.js; QUESTS.md › Freddie, „⚙ Hinweisbuch: jede Spur eine Notiz mit Quelle; Widersprüche bleiben sichtbar“). Vorbild: Nathans Beweisheft (71-q-nathan-case.js).

Keine eigenen Szenen (Daten/Helfer).

## `71-q-freddie-pages.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Die drei leeren Seiten (Rätsel der Quest „Every Creature in the Sea“, 71-q-freddie.js; QUESTS.md › Freddie). Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten. Jede Seite ist eine andere Art Rätsel mit

Keine eigenen Szenen (Daten/Helfer).

## `71-q-georgie-stitch.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Tinkas Garnwand und die Stichbahn (Quest „Ember's Wing“, 71-q-georgie.js; QUESTS.md › Georgie). Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten. Beide Oberflächen sind eigene kleine

Szenen (1): `stitch_wall`

## `71-q-gideon-book.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Das Terrassenbuch der Spectral-Terrasse und zwei Kleinigkeiten an der Wand der Welt (Quest „The File“, 71-q-gideon.js; QUESTS.md › Gideon, [NEU]). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Das Buch lag schon immer dort.

Szenen (1): `terracebook_read`

## `71-q-gideon-file.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Die Akte (Quest „The File“, 71-q-gideon.js; QUESTS.md › Gideon, Schritt 3 bis 6). Ein Mann, dem Gideons Familie Geld schuldet, will bis Sonntag ein Papier über Rowan. Rowan und Gideon bauen eine Akte, die ganz wahr und ganz nutzlos ist.

Keine eigenen Szenen (Daten/Helfer).

## `71-q-inya-hutch.js`

═════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Kiste, Stall, Kräuter, Wildkaninchen und Mamas Bettwäsche-Runde (Quest „Under the Bunk“, 71-q-inya.js; QUESTS.md › Inya, [NEU]). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Wildkaninchen grasen schon immer in der

Szenen (4): `hutch_herb_0` `hutch_herb_1` `hutch_herb_2` `hutch_herb_3`

## `71-q-livvie-sheet.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Livvies zwei Spalten (Quest „Two Columns“, 71-q-livvie.js; QUESTS.md › Livvie). Ein Brief von zu Hause: 800 Bucks bis zum Stichtag des Vermieters, sonst ist das Haus weg. Das Modul führt die Rechnung, rechnet am Fährtag ab und zeigt Livvies Blatt (Pixel-Oberfläc…

Keine eigenen Szenen (Daten/Helfer).

## `71-q-maisie-frames.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Junhos Takt-Prüfung (Quest „Ordinary Light“, 71-q-maisie.js; QUESTS.md › Maisie). Wren hat die acht Zwischenbilder eines Schritts des Debt-O-Tron Model Scrap Plow gezeichnet; zwei Blätter liegen im Stapel vertauscht, und an der Stelle

Keine eigenen Szenen (Daten/Helfer).

## `71-q-maisie-table.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Der Studiotisch und seine Teile (Quest „Ordinary Light“, 71-q-maisie.js; QUESTS.md › Maisie). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Was die Quest braucht, steht schon immer auf der Karte, als Laufzeit-Sprites in

Szenen (5): `mtable_look` `mtable_proj4` `mtable_cine` `mtable_scanners` `mtable_crate`

## `71-q-mikoto-set.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Der Name des Community-Sets und Mikotos vierte Spalte (Quest „Name a Set“, 71-q-mikoto.js) Spielgestalter 10.12.2026, QUESTS.md › Mikoto: Ist die Quest durch, trägt das letzte Set des Jahres (cards-ui.js PACKS „community“,

Keine eigenen Szenen (Daten/Helfer).

## `71-q-nathan-case.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Nathans Beweisheft (Fall „CARDS“ der Quest „The Evidence“, 71-q-nathan.js) Spielgestalter 10.12.2026, QUESTS.md › Nathan: „Beweise sammeln, Heft ordnen“. Story-Dateien müssen diese Datei NICHT lesen;

Keine eigenen Szenen (Daten/Helfer).

## `71-q-noor-ruling.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Noors Akte zum Inselfinale und der nachgestellte Zug (Quest „The Ruling“, 71-q-noor.js; QUESTS.md › Noor). Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.

Keine eigenen Szenen (Daten/Helfer).

## `71-q-sunny-board.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Die Kreidetafel „Bay Crossing“ im Bootshaus (Quest „Forty Seconds“, 71-q-sunny.js; QUESTS.md › Sunny, [NEU]) Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Die Tafel hing schon immer an der Wand des Bootshauses (Karte

Szenen (2): `crossing_board` `crossing_saoirse`

## `71-q-teobalt-rota.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Teobalts Dienstplan, sein Ordner und das Boilerbuch der Commons (Quest „The Thing That Can't Be Scheduled“, 71-q-teobalt.js; QUESTS.md › Teobalt). Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.

Keine eigenen Szenen (Daten/Helfer).

## `71-q-tobias-case.js`

══════════════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Enzos Glaskasten mit der Kassette darunter und Nells Blechdose auf dem Dach der Netzloft (Quest „Keeley“, 71-q-tobias.js; QUESTS.md › Tobias, „Neu / sichtbar machen (rückwirkend)“). Spielgestalter 10.12.2026 („Neue Dinge gibt es

Szenen (2): `glasscase_look` `magpie_tin_look`

## `71-q-tobias-lockup.js`

══════════════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Enzos Lagerschuppen am alten Zollhof, nachts (Quest „Keeley“, 71-q-tobias.js; QUESTS.md › Tobias, Schritt 6 „Der Beweis“). Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle STORY.lockup.

Keine eigenen Szenen (Daten/Helfer).

## `71-q-victoria-archive.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Bex' Archiv-Rechner (Quest „The Whole Truth“, 71-q-victoria.js; QUESTS.md › Victoria, „Das Archiv retten“). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Der Rechner steht schon immer im Broadcast Studio, als Laufzeit-Sprite in

Szenen (1): `varchive_look`

## `71-q-victoria-hearing.js`

═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Die schriftlichen Fragen der Anhörung (Quest „The Whole Truth“, 71-q-victoria.js; QUESTS.md › Victoria, Schritt 3 und 4). Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.

Keine eigenen Szenen (Daten/Helfer).

## `71-q-viktor-likeness.js`

═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════ GESCHLOSSENES MODUL: Viktors Zeichnung „A Face from Life“ (Quest 71-q-viktor.js; QUESTS.md › Viktor). Rowans Gesicht in Viktors Strich, in vier Stufen, auf dem Boden eines echten Ortes; dazu Viktors Blatt an der Kritikwand des Design Lab (rückwirkend ab Tag 50

Keine eigenen Szenen (Daten/Helfer).

## `90-people.js`

Wer wo steht. Diese Datei läuft als letzte Szenen-Datei: Figuren werden nur gesetzt, wenn es ihre Szene gibt. Fähre: die sechzehn First-Years, die bisher erst auf der Insel auftauchten (alle 38 sind an Bord). Insel, Tag 1 (Mittag bis zum Abendessen): alle First-Years an ihrem Platz; Szene isle_<id>, für die Bungalows 2, 4 und 6 die Gruppen-Szenen row_b2/4/6.

Keine eigenen Szenen (Daten/Helfer).

## `91s-schedule.js`

════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════ TAGESPLÄNE DER FIGUREN (GESCHLOSSENES MODUL, Spielgestalter 14.12.2026: „frische Dialoge jeden Nachmittag, laufende NPCs und feste, über Tage verschiedene Pläne/Aufenthaltsorte je Charakter“). Story-Dateien müssen diese Datei NICHT lesen; sie tragen Pläne und Tages-Szenen

Keine eigenen Szenen (Daten/Helfer).

## `91u-plans-d2.js`

TAGESPLÄNE TAG 2 (Dienstag), ABEND NACH DER RALLYE (Spielgestalter 14.12.2026: frische Dialoge je Abschnitt, laufende Figuren, feste Pläne). Schnittstelle: STORY.sched (91s-schedule.js). Die einmaligen Gespräche dieses Abschnitts heißen sd_<figur>_2_ev und stehen in 93-talk-sd2*.js (sie dürfen sich auf die Rallye beziehen: STORY.rally.rank(s), Mannschaften STORY.rally.TEAMS, Fischnamen STORY.rall…

Keine eigenen Szenen (Daten/Helfer).

## `91u-plans-d3.js`

TAGESPLÄNE TAG 3 (Mittwoch, erster Schultag), FREIE STUNDE 07:45–08:50 (Spielgestalter 14.12.2026). Schnittstelle: STORY.sched (91s-schedule.js). Die einmaligen Gespräche heißen sd_<figur>_3_fh und stehen in 93-talk-sd3*.js. Die Stunde beginnt nach dem Frühstück (Flag wd3_bf) und endet vor dem Abholen um 08:55 (46c-weekday.js). Ohne Plan bleiben: Fiona, Baylee und Branden (Einladung zu Truth or D…

Keine eigenen Szenen (Daten/Helfer).

## `92-farewell-lines.js`

Abschiedszeilen je Figur für das geschlossene Modul 92-farewell.js (Abschied bei Zeitschwelle). Story-Autoren müssen diese Datei NICHT lesen. Format: id: { to: [3 Zeilen mit {to} = Zielwendung samt Präposition: „home“, „to bed“, „to the Library“, „back to my room“ …], plain: [2 ohne Ziel], duel: [1 nach einem Duell im selben Gespräch, passend zu Sieg wie Niederlage] }. {to} nur in der Rede („back…

Keine eigenen Szenen (Daten/Helfer).

## `92-farewell.js`

════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════ ABSCHIED BEI ZEITSCHWELLE (geschlossenes Modul). Story-Autoren müssen diese Datei NICHT lesen. Spielgestalter 8.12.2026: „Wenn man mit einem NPC interagiert und durch diese Interaktion (inklusive durch ein Duell) ein

Keine eigenen Szenen (Daten/Helfer).

## `94-town-0.js`

STADTFIGUREN (Port Mulligan), Rahmen: die 34 Bibelfiguren aus der Stadt, die bis jetzt nur in der Bibel standen (Inês, Ravi, Aurèle, Tinka, der Proprietor, Hesper, Sal, Bram, Dr. Aydın, Clementine, Constable Pryor, Nell, Leo, Luz, Mayor Pelletier, Ezekiel, Juno, Ola, Ox, Hob, die drei Kalloway-Schwestern, Ms. Ashby, Fergus, Rosalind, Gus, Wynn, Enzo, Hamish, László, Old Tamsin, Greta, Marisol).

Keine eigenen Szenen (Daten/Helfer).

## `94-town-a.js`

STADTFIGUREN, Main Street (1): Inês (Café Cantrip), Ravi, Aurèle und Tinka (Maison Topdeck), der Proprietor (Second Draw Pawn & Loan), Hesper (Quigley & Daughter), Sal (Barbierstube), Bram (De Wit's). Rahmen, Plätze, Decks: 94-town-0.js (STORY.town8). Aufgaben (Flags t8_*; Gegenstände in S.items):

Szenen (8): `talk_ines_day2` `talk_ravi_day2` `talk_aurele_day2` `talk_tinka_day2` `talk_proprietor_day2` `talk_hesper_day2` `talk_sal_day2` `talk_bram_day2`

## `94-town-b.js`

STADTFIGUREN, Main Street (2): Dr. Aydın (Mulligan Chemist), Clementine (Post), Constable Pryor, Nell, die Ruiz-Zwillinge, Bürgermeister Pelletier, Ezekiel (Kirche), Juno (Sleeve & Binder), Ola (Straßenmusik). Rahmen: 94-town-0.js (STORY.town8). Aufgaben (Flags t8_*):

Szenen (14): `talk_yusuf_day2` `talk_clementine_day2` `talk_dot_day2` `talk_dot_day2@harbor` `talk_nell_day2` `talk_nell_day2@main_street` `talk_leo_day2` `talk_luz_day2` `talk_augustin_day2` `talk_augustin_day2@main_street` `talk_ezekiel_day2` `talk_ezekiel_day2@w_church` `talk_juno_day2` `talk_ola_day2`

## `94-town-c.js`

STADTFIGUREN, Hafen: Ox (Fischauktion), Hob (Tackle & Hardware), die Kalloway-Schwestern Ada, Bess und Constance (Kai), Ms. Ashby (Hafenmeisterin), Old Tamsin (Bank), Greta (Holm Photographic), Marisol (Noodle Bar). Rahmen: 94-town-0.js. Aufgaben (Flags t8_*):

Szenen (11): `talk_tomasz_day2` `talk_tomasz_day2@w_smokehouse` `talk_hob_day2` `talk_ada_day2` `talk_bess_day2` `talk_constance_day2` `talk_imogen_day2` `talk_imogen_day2@w_customs` `talk_tamsin_day2` `talk_greta_day2` `talk_marisol_day2`

## `94-town-d.js`

STADTFIGUREN, Abend und Spiel: Fergus und Rosalind (The Drowned Anchor), Gus und Wynn (Coin-Op Cove), Enzo (Nachtmarkt), Hamish und László (The Mulligan). Rahmen: 94-town-0.js (STORY.town8). Aufgaben (Flags t8_*):

Szenen (7): `talk_fergus_day2` `talk_rosalind_day2` `talk_gus_day2` `talk_wynn_day2` `talk_enzo_day2` `talk_hamish_day2` `talk_laszlo_day2`

## `95-homes.js`

WOHNSITZE DER STADTFIGUREN (Runde 7, Spielgestalter 6.12.2026: „JEDE Stadtfigur bekommt einen eigenen Wohnsitz“). Die Stadtleute wohnen in echten Häusern der neuen Viertel (Old Lanes, Market Square, Fishermen's Row, Terraces, Shipyard, Church Hill …), denn über den Läden der Main Street gibt es keine Innenräume. Diese Datei:

Keine eigenen Szenen (Daten/Helfer).

## `95-places.js`

ORTE DER INSELERWEITERUNG (Runde 7, Spielgestalter 6.12.2026): Die Orte der neuen Stadtviertel und Außenkarten standen bisher nur als „places“ in public/academy/assets/map/world.json (w_…) und als neutrale Marken auf der Inselkarte. Hier werden sie zu echten Orten der Geschichte (STORY.world.locations): Name, gemaltes Bild (das Bild ihres Kartengebiets, data/bg-areas.json),

Keine eigenen Szenen (Daten/Helfer).

## `95-recipes.js`

REZEPTE FÜR RAFA (Runde 7, Agent „Post“): Rezepte sind Sammelobjekte. Rowan bekommt sie von zu Hause (Tante Dee, Briefe und Pakete, 96-mail.js), von Cati und von Leuten in der Stadt und im Wohnheim (Gesprächsoption „Ask for a recipe“, sobald Rafa ihm von seinem Rezeptheft erzählt hat). Jedes NEUE Rezept, das Rowan zu Rafa bringt, bringt immer mindestens eine Karte (Essen/Gewürze,

Szenen (18): `rc_intro` `rc_rafa` `rc_sp_fish_pie` `rc_sp_limpets` `rc_sp_hedda` `rc_ask_bram` `rc_ask_marisol` `rc_ask_fergus` `rc_ask_ines` `rc_ask_tomasz` `rc_ask_ada` `rc_ask_yusuf` `rc_ask_sal` `rc_ask_baylee` `rc_ask_hedda` `rc_ask_noor` `rc_ask_odalys` `rc_ask_cati`

## `95-rewards.js`

BELOHNUNGEN MIT KARTEN (Spielgestalter 6.12.2026): „JEDE Miniquest und Aufgabe am Schwarzen Brett soll (eventuell neben anderen Rewards) IMMER auch mindestens eine appropriate Karte einbringen.“ Bausteine für alle Aufgaben, Jobs, Märkte und Pakete: STORY.reward.card(names, o) → Schritt: EINE Karte aus der Themenliste names (passend zur Aufgabe), Seltenheit gewürfelt nach

Keine eigenen Szenen (Daten/Helfer).

## `96-chain.js`

TAUSCHKETTE „THE FIRST OPEN“ (Runde 7, Agent „Post“): eine Tauschkette wie in Zelda, zwölf Glieder über bestehende Figuren der Stadt und einen Mitschüler (keine neuen Figuren, keine Figuren anderer Agenten dieser Runde als Pflichtglied). Jedes Glied ist eine kleine Szene mit Kartenspiel-Bezug, bringt eine Karte aus dem Deck bzw. Umfeld der Figur (Tabelle JOB) und einen Hinweis auf die

Szenen (12): `chain_1` `chain_2` `chain_3` `chain_4` `chain_5` `chain_6` `chain_7` `chain_8` `chain_9` `chain_10` `chain_11` `chain_12`

## `96-church.js`

KIRCHE UND SCHULE AUF CHURCH HILL (Runde 7, Spielgestalter 6.12.2026; PLAN.md Punkte 10 und 16): Figuren: Pfarrer Lorcan Bray (bray; St. Brannoc's, church_hill__8; wohnt im Pfarrhaus church_hill__11) und die Lehrerin Dorrit Ames (dorrit; Schulhaus church_hill__9; wohnt church_hill__16). Personen-Fenster, Sprites (tools/town-sprites-kirche.js), Decks

Szenen (12): `dprize_bray` `dprize_dorrit` `cb_box` `cb_kids` `bt_door` `bt_top` `tut_session` `tut_kid_leo` `tut_kid_luz` `tut_kid_nell` `talk_bray_day2` `talk_dorrit_day2`

## `96-food.js`

ESSEN AUF DER INSEL (Runde 7, Spielgestalter 6.12.2026): Bäckerei De Wit's (Bram), Eisdiele am Strandpavillon (Xavi Montes), Windmühle und Mehl (Ansel Pruitt), Tuttle-Hof (Hattie Tuttle), Backen, Essensgeschenke und die Räucherei (Ox). Laufzeitteil (Essen aus der Tasche, Haken in Tagesende/Wege/Zuneigung): snacks.js. Gegenstände: sprites-items.js.

Szenen (15): `dprize_xavi` `dprize_ansel` `dprize_hattie` `fd_bakery` `fd_pretzel` `fd_bake_bram` `fd_bake_commons` `fd_smoke_intro` `fd_smoke` `fd_grocer` `fd_figs` `fd_salt` `talk_xavi_day2` `talk_ansel_day2` `talk_hattie_day2`

## `96-jobs.js`

JOB-SYSTEM: Schwarzes Brett am Campus (Raum gate__2, „The Job Board“) und Aushang am Markt (Karte market, Stelle town_notices). Spielgestalter 6.12.2026: „die allermeisten Mini-Quests im Dorf eignen sich eher als Jobs fürs Schwarze Brett“, und „JEDE Miniquest und Aufgabe am Schwarzen Brett soll IMMER auch mindestens eine appropriate Karte einbringen“. Bibel: places.PLACES.job_board (gelb =

Szenen (13): `jobs_board` `jobs_town` `job_umb_card` `job_kitchen` `job_card_shop` `job_grounds` `job_bar` `job_spa` `job_lifeguard` `job_stream_crew` `job_playtest` `job_ferry` `job_orderly`

## `96-jobs_b.js`

JOBS AM SCHWARZEN BRETT, Teil 2: Sonderjobs aus der Rückmeldung des Spielgestalters (6.12.2026), Stadt-Jobs und rote Zettel. System und Campus-Jobs: 96-jobs.js (STORY.jobs). Diese Datei lädt danach (Unterstrich sortiert nach dem Punkt). EINMAL-REGEL (Kopf von 96-jobs.js): Aufträge sind nach dem Erledigen für immer weg. Wöchentlich wieder hängen nur die echten

Szenen (29): `job_bellows` `job_nets` `job_mill_smithy` `job_mill_deliver` `job_crows_brief` `job_crows_tinka` `job_crows_coat` `job_crow_a` `job_crow_b` `job_crow_c` `job_crows_done` `job_spit_brief` `job_spit_post0` `job_spit_post1` `job_spit_post2` `job_spit_post3` `job_spit_done` `job_parcels_pick` `job_parcel_0` `job_parcel_1` `job_parcel_2` `job_parcels_done` `job_draft_floor` `job_pawn_sort` `job_deck_search0` … +4

## `96-jobs_c.js`

JOBS AM SCHWARZEN BRETT, Teil 3: der tiefe Fundus an EINMALIGEN Stadt-Aufträgen (Spielgestalter 6.12.2026: „einmal erledigte Stadt-Quests nicht wiederholen … deutlich tieferer Fundus“, „Jobs sollten auch Packs, mehrere Karten, Kleidung, Sleeves, Geschenke … als Belohnungen liefern“). System: 96-jobs.js (EINMAL-REGEL im Kopf). Diese Datei lädt nach 96-jobs_b.js; 96-jobs_d.js (Hafen,

Szenen (37): `c_town_register` `c_hundred_loaves` `c_sal_spar` `c_hesper_post` `c_lost_bucket` `c_coffee_name` `c_binder_value` `c_day_trippers` `c_found_cards` `c_house_rule` `c_brass_counters` `c_rules_dispute` `c_deck_homework` `c_fathers_deck` `c_entry_forms` `c_market_voice` `c_blend_name` `c_hero_fitting` `c_sleeve_match` `c_steady_hand` `c_dead_letters` `c_photo_match` `c_busking` `c_flavor_cards` `c_guestbook` … +12

## `96-jobs_d.js`

JOBS AM SCHWARZEN BRETT, Teil 4 (Runde 7, Agent „Jobs B“): einmalige grüne Zettel für Hafen, Fishermen's Row, Werft, Felder und die Außenkarten. System: 96-jobs.js (STORY.jobs, Kopfkommentar = API), Muster: 96-jobs_b.js. Ids mit Präfix „d_“. Spielgestalter 6.12.2026: „einmal erledigte Stadt-Quests nicht wiederholen … deutlich tieferer Fundus“, „Jobs sollten auch Packs,

Szenen (56): `job_d_crate` `job_d_tally` `job_d_tamsin` `job_d_twins` `job_d_nell` `job_d_greta` `job_d_scores` `job_d_hide` `job_d_lot7` `job_d_senna` `job_d_referee` `job_d_cows` `job_d_oru` `job_d_shearing` `job_d_jory` `job_d_labels` `job_d_route_pick` `job_d_route_0` `job_d_route_1` `job_d_route_2` `job_d_route_done` `job_d_menu` `job_d_ships_watch` `job_d_ships_done` `job_d_sk_0` … +31

## `96-lanes.js`

ALTSTADT (Old Lanes), Runde 7, Agent „Markt“: Maeve Tolland und ihre Kneipe „The Ash and Ante“ (old_lanes__15), Vigo Stahl und seine Schmiede (old_lanes__16) mit den Schmiedestücken für eine Person (STORY.crafted) und Mabon, der Kater mit seiner Runde. Lädt vor 96-market.js und legt die gemeinsame Grundlage für alle fünf neuen Figuren an (Cast, Personen-Fenster, Sprites, Wohnsitze,

Szenen (23): `dprize_maeve` `dprize_vigo` `talk_maeve_day2` `mv_table` `mv_single` `mv_swap` `vg_sand_dig` `talk_vigo_day2` `cr_wish_pippa` `cr_wish_baylee` `cr_wish_sal` `cr_wish_ines` `cr_give_pippa` `cr_give_baylee` `cr_give_sal` `cr_give_ines` `mabon_0` `mabon_1` `mabon_2` `mabon_3` `mabon_4` `mabon_5` `mabon_yard`

## `96-livvie-work.js`

LIVVIE ARBEITET SICHTBAR (Spielgestalter 8.12.2026: „setze Livvie auch tatsächlich sichtbar als Schiri ein. Ab Tag 3 soll sie an den Terrassen stehen und (von irgendjemandem bezahlt) beim Schiedsrichtern von unranked Games aushelfen; für ranked fehlt ihr die Qualifikation. Und sie soll eine Chance haben, bei Schicht-Jobs, die der Spieler selbst nicht wahrnimmt, aufzutauchen und dann dort

Szenen (11): `lw_terr` `lw_shift_ferry` `lw_shift_nets` `lw_shift_grounds` `lw_shift_card_shop` `lw_shift_pawn_sort` `lw_shift_spa` `lw_shift_playtest` `lw_shift_stream_crew` `lw_shift_bar` `lw_shift_draft_floor`

## `96-mail.js`

POST NACH HAUSE UND PAKETE (Runde 7, Agent „Post“). Rowan schreibt über Cati (Postschalter im Campus Store, Fährtage am Anleger) an Tante Dee: Postkarte (2 SC oder eine Postcard Stamp) oder Brief (4 SC, auf Wunsch mit einer Postanweisung über 5/10 Bucks). Das Thema hängt davon ab, was passiert ist (Duelle, Freunde, die Stadt, das Essen, Sorgen, Geld, Siege, Unterricht, Cati selbst, das Wetter).

Szenen (5): `post_cati` `post_none` `post_cant` `post_write` `post_pickup`

## `96-market.js`

WOCHENMARKT AUF DEM MARKET SQUARE, Runde 7, Agent „Markt“: Merrick Sloane (Marktschreier, rote Bude) und Farida Haddad (Gewürze, türkise Bude). Grundlage (Cast, Personen-Fenster, Sprites, Wohnsitze, Besuchsplätze STORY.markt.VISIT/HOST): 96-lanes.js.

Szenen (4): `dprize_merrick` `dprize_farida` `talk_merrick_day2` `talk_farida_day2`

## `96-outer.js`

AUSSENKÜSTE (Runde 7, Agent „Werft“): neue Figuren an Cove Path, Sandpiper Spit, Saltings, Honey Hollow und auf der Mole, dazu die gemeinsamen Bausteine für 96-shipyard.js (STORY.werft; diese Datei lädt vorher). Bibel: cast.CAST.<id> (pa-data.json), Decks decks.DECKS.<id> (public/campaign/decks/academy_<id>.txt), Sprites tools/town-sprites-werft.js.

Szenen (19): `dprize_jory` `dprize_edda` `dprize_finnian` `dprize_odhran` `talk_jory_day2` `jw_fire` `jw_rack` `jw_well` `jw_bay` `talk_maud_day2` `talk_maud_day2@w_bird_hide` `ws_pools` `werft_hedda_bird` `talk_edda_day2` `talk_finnian_day2` `werft_trixie_swarm` `ws_hive_in` `ws_hive_out` `talk_odhran_day2`

## `96-shipyard.js`

WERFT UND ZOLLHAUS (Runde 7, Agent „Werft“): Dunstan Keel (Bootsbauer, Shipwright's Shop shipyard__5 und die Helling „The Slip“) und Kerensa Voss (Zöllnerin, Customs House shipyard__6). Bausteine aus 96-outer.js (STORY.werft, lädt vorher). 1. BOOTSBAU (mehrere Wochen): Auf der Helling liegt seit zwölf Jahren ein halb beplankter Rumpf, eine Bestellung der Academy

Szenen (9): `dprize_dunstan` `dprize_kerensa` `talk_dunstan_day2` `ws_work` `ws_launch` `ws_trip` `ws_trip_back` `talk_kerensa_day2` `ws_auction`

## `96-terraces.js`

SEAVIEW ROOMS AUF DEN TERRACES (Runde 7, Spielgestalter 6.12.2026; PLAN.md Punkt 16): Figur: Elowen Trask (elowen; Wirtin der Seaview Rooms, terraces__30; spielt nicht, Bibel „nodeck“). László wohnt im Hinterzimmer (95-homes.js) und ist mit der Miete im Rückstand. Elowen steht 05:00–22:30 am Tresen (terraces__30, 10/11).

Szenen (7): `sv_bed` `seaview_sleep` `sv_secret` `sv_breakfast` `sv_guestbook` `talk_elowen_day2` `sv_dawn`

## `96-trade.js`

FERNHANDEL UND KARTENTAUSCH (Runde 7, Agent „Post“): Angebote „Karte A gegen Karte B“ an drei Stellen. 1. POST: „The Mainland Swap Sheet“ an Catis Schalter (Option „Ask about mainland trades“ in 96-mail.js). Sechs Sammler vom Festland, jede Woche vier neue Angebote. Rowan schickt seine Kopie für 2 SC Porto ab; die Gegenkarte kommt mit der ersten

Szenen (170): `trade_do` `trade_post` `trade_k_inya` `trade_k_willas` `trade_k_ashton` `trade_k_baylee` `trade_k_jessica` `trade_k_georgie` `trade_k_livvie` `trade_k_marit` `trade_k_nathan` `trade_k_rana` `trade_k_teobalt` `trade_k_viktor` `trade_k_noor` `trade_k_pippa` `trade_k_sunny` `trade_k_tomi` `trade_k_gideon` `trade_k_brant` `trade_k_dom` `trade_k_saoirse` `trade_k_kenji` `trade_k_priya` `trade_k_octavia` … +145

## `96-travel.js`

REISEN AUF DER INSEL (Runde 7, Spielgestalter 6.12.2026): „Quick Travel … an eine kleine Quest und einen NPC samt Ort binden“; „Das Stempelheft … für alle Orte auf der Insel, dafür wird die Default-Schnellreise rausgenommen … nur draußen, nur außerhalb von Cutscenes/wichtigen Ereignissen, und nur, wenn der Karren verfügbar ist.“ (Verfügbar ist er seit dem 22.12.2026 fast immer, siehe 2.) Die Inse…

Szenen (6): `dprize_petra` `dprize_wilf` `talk_petra_day2` `talk_wilf_day2` `cart_finn_meet` `cart_ride`

## `96-travelers.js`

DURCHREISENDE (Runde 7, Spielgestalter 6.12.2026): „Statt einen festen Platz zu haben, wo ein Gegner sitzt, wäre eine Reihe von Plätzen, wo täglich insgesamt *mindestens ein Gegner* sitzt, besser. Der Pool muss dann natürlich relativ groß sein.“ · POOL: 32 Reisende (je einer pro Deck der Freitags-Drafts, public/campaign/decks/academy_fnd_*.txt; Stärke = Stufe des Decks:

Szenen (33): `trav_hendrik` `trav_meena` `trav_bertil` `trav_cyril` `trav_mei` `trav_juniper` `trav_quentin` `trav_rufus` `trav_odile` `trav_kasimir` `trav_winifred` `trav_matthias` `trav_peg` `trav_zsofia` `trav_cuthbert` `trav_lotte` `trav_pascal` `trav_dag` `trav_linfeng` `trav_hester` `trav_heinrich` `trav_rosa` `trav_sven` `trav_nesta` `trav_celeste` … +8

## `96-wilf-spares.js`

═══════════════ GESCHLOSSENES MODUL: „The Spares Box“ (Wilfs großer Auftrag; Lohn: Jahreskarte für den Inselkarren) ═══════════════ Spielgestalter 22.12.2026: „Später kann man bei ihm eine Mission annehmen, um ihm einen Gefallen zu tun (z. B. Ersatzteile für ihn zu besorgen, aber NICHT den Karren zu reparieren, der ja immer funktionieren soll), was dauerhaft diese Kosten entfernt, quasi eine

Szenen (3): `wsp_ash` `wsp_oak` `wsp_wagon`

## `99y-ladder-terraces.js`

Zweite Ranglisten-Tafel auf dem Vorplatz der Duel Terraces (campus_west): dieselbe Tafel (Sprite ladder_board aus 50-orientation.js) und dieselbe Stelle (Szene lad_board des Ladder-Moduls 50l-ladder.js, ab Tag 3) wie am Uhrturm des Quad. Die Zellen wählt und prüft der Kartengenerator (tools/mapgen/c5_plan.py › ladder, world.json › c5.ladder: Karte, linke Zelle x, y):

Keine eigenen Szenen (Daten/Helfer).

## `99z-ladder-event.js`

Teil des Ladder-Moduls (50l-ladder.js): die Herausforderung an Rowan in der freien Zeit. Steht als LETZTES Ereignis in der Liste, damit jedes Ereignis der Geschichte, das zur selben Zeit fällig ist, vorgeht. Story-Autoren brauchen diese Datei nicht. Außerdem: die Schiedsrichter im Dienst (Rotation, 50l-ladder.js) als Zeilen des Bevölkerungsplans (91-ambient.js, vorn eingereiht,

Keine eigenen Szenen (Daten/Helfer).

