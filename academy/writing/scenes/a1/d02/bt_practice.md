---
id: bt_practice
title: Das Battle Team stellt sich vor
day: 2
time: "15:00"
block: Battle Team
strand: spine
duty: skippable
thread: battle-team
covers: [bt_practice]
status: ok
---

# Das Battle Team stellt sich vor

## Kurzfassung
In der Great Arena stellt Gani über die Lautsprecher das Battle Team vor, jedes Mitglied mit Deck und Hologramm. Lilia Mann ist nur ein leerer Scheinwerfer mit Thorad darüber. Im traditionellen Schaukampf des ersten Trainings schlägt Saoirse den bestens vorbereiteten Vize-Captain Dom mit dem Dark Deepsea God. Danach lehnt sich Willas an die Brüstung und plaudert mit Rowan.

## Festgelegt
**Auf jedem Pfad:**
- Flag `bt_practice_seen`, Beginn 15:00, Ende etwa 15:25. Die Ränge sind nach Kragen sortiert: grau vorn, blau in der Mitte, weiß auf der guten Bank am Spielertunnel.
- Coach Delgado (`met_rox`): Das Battle Team trainiert werktags von 15 bis 18 Uhr; während der Drills wird nicht geklatscht. „The new year gets the show. Once.“ Gani Villaluz steht am Lichtpult, Zeynep sitzt am Schreibertisch.
- Die Mitglieder, in Vorstellungsreihenfolge:
  - Priya Raman: First Reserve, zweites Jahr, Rare Hall; Deck „Pew-Pew!“, Bogenschütze im Hologramm. Sie blickt zur weißen Bank und zu Rana am Ende der grauen Reihen (`met_priya`, `priya_1`).
  - Kenji Watanabe: Starter, zweites Jahr, Rare Hall; Deck „Future Tech, version nine“. „Fourteen hours yesterday. Thirteen and a half. … GG in advance.“ (`met_kenji`, `kenji_1`).
  - Willas Tann: Starter, viertes Jahr, Spectral, „formerly of the Commons“; Deck „Suicide Bombers“ mit Ida, Adept of Destruction. „Hurts us first. Hurts them worse.“ Er isst sonntags bei Mama (`met_willas`, `willas_1`).
  - Saoirse Flynn: Starter, drittes Jahr, wohnt im Bootshaus (Ansage „the Boathouse“, Gideon: „The Boathouse. How irritating.“); Deck „Deepsea Terror“ mit Siphem. Sie kommt 41 Sekunden zu spät, barfuß und mit Apfel über die Ränge („Tide was doing something.“, `met_saoirse`, `saoirse_2`).
  - Dominic Achterberg: Vize-Captain, drittes Jahr, Spectral; Deck „Endgame Study“ mit Kasperov. „Sixty-three and a half percent, not sixty-four.“ (`met_dom`, `dom_1`).
  - Lilia Mann: Captain, viertes Jahr, zwei Jahre in Folge auf Ladder-Zeile eins; Deck „Cool Gang“ mit Thorad, „Currently abroad.“ Saoirse: „She says hello. She says don't be weird about the spotlight.“ (`saoirse_x_lilia_best_friend`).
- Der Schaukampf Dom gegen Saoirse, „Exhibition. Not ranked, not stamped.“:
  - Dom hat Notizen „SAOIRSE · LAST 200“ und ist fünf Züge lang vorn.
  - Saoirse schickt ihre Creatures immer wieder auf die Hand zurück, und Siphems Zähler steigt. Georgie zählt mit.
  - In Zug fünf taucht der Dark Deepsea God auf. Dom: „I was wrong. … I dislike it. Note the date.“ (`saoirse_4`, `dom_5`).
  - Delgado: „She's not losing. She's waiting for the tide.“
- Willas an der Brüstung, Wahl:
  - „How do you beat her?“ → Willas +1 und Notiz: Nur Lilia schlägt Saoirse regelmäßig.
  - „Started in the Commons?“ → Willas +1; Bungalow fünf, oberes Bett.
  - Priya ansprechen → Willas −1, `priya_3`: Priya will Willas' Startplatz.
- Rana beobachtet Priyas Tisch und tut so, als täte sie es nicht. Rowan: „One day I'd like to make that hall go quiet like that.“

**Nur mit Begleiter** (`bt_with`): Nathan in der ersten Reihe („He was US!“), Inya in Reihe drei („I want to play her.“), Magnus mit Tablet („That's not supposed to be enough to lose.“) oder Gideon auf der Tower-Bank („One day they will do that for me.“). Danach verweisen alle auf die Rallye um vier.

## Ton
Großes Spektakel, liebevoll und mit Witz. Jedes Teammitglied bekommt einen klaren Auftritt, und der leere Scheinwerfer für Lilia ist der leiseste und stärkste Moment.

## Offene Fäden
- Lilia Mann ist abwesend, Saoirse ist ihre beste Freundin.
- Priya will Willas' Platz; Rana beobachtet Priya.
- Dom geht die Partie „turn by turn“ nach. Inya will gegen Saoirse spielen.
- Rowan wird dem Team später zwangsläufig beitreten. Die Szene sät das.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~2727 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bt_practice` — 51c-bt-practice.js:69 · ~2727 Wörter

**Auslöser:**
- Ereignis `bt_enter` → `bt_practice`, Tag 2 14:55–15:20
- aufgerufen von `bt_fetch` in `bt_fetch` (Tag 2, „Abholung zum ersten Battle-Team-Training“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"How do you beat her? Saoirse."“ → Affection willas +1 (Asked a real question); Notiz willas: „Says only Lilia beats Saoirse with any regularity; he tries to hit her fast while she's '…“
  - „"Is it true you started in the Commons?"“ → Rowan erfährt willas_1 („He started in the Commons and still turns up at Mama Odalys's kitchen most Sundays.“); Affection willas +1 (Asked about the Commons)
  - „"The archer looked at you like she wanted your seat."“ → Rowan erfährt priya_3 („She believes Willas Tann is holding the seat she has earned, and tells him so to his face.“); Affection willas -1 (Brought up Priya)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +bt_practice_seen
- lernt rox kennen (Coach Delgado)
- lernt priya kennen (Priya Raman)
- Rowan erfährt priya_1 („She is the Battle Team's first reserve and wants a starting seat, won fairly.“)
- lernt kenji kennen (Kenji Watanabe)
- Rowan erfährt kenji_1 („He plays about fourteen hours a day and logs every game.“)
- lernt willas kennen (Willas Tann)
- Rowan erfährt willas_1 („He started in the Commons and still turns up at Mama Odalys's kitchen most Sundays.“)
- lernt saoirse kennen (Saoirse Flynn)
- Rowan erfährt saoirse_2 („She has not worn shoes on campus in three years.“)
- lernt dom kennen (Dominic Achterberg)
- Rowan erfährt dom_1 („He keeps statistics on every ranked player in the Academy and will tell you yours.“)
- Rowan erfährt saoirse_x_lilia_best_friend („She calls Lilia Mann, the captain, her best friend ('the poor thing').“)
- Rowan erfährt saoirse_4 („She is the second-best player in the school and treats it as a mildly funny accident.“), dom_5 („He will always tell you the true number even when a kind one would help him.“)

**Figuren (Anzahl Redezeilen):** gani (9), rox (6), nathan (5), saoirse (5), willas (5), gideon (4), inya (4), magnus (4), dom (3), kenji (1), zeynep (1), priya (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bt_practice_seen` → `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“), `bt_induction` (Tag 23–26, „Aufnahme ins Battle Team“), Freetime willas, Freetime priya, Logik in 51c-bt-practice.js, Logik in 93-talk-g4.js, +1
- weiß `saoirse_x_lilia_best_friend` („She calls Lilia Mann, the captain, her best friend ('the poor thing').“) → Freetime saoirse
<!-- GEN:END -->
