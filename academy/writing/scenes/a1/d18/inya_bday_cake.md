---
id: inya_bday_cake
title: Inyas Geburtstagskuchen
day: 18
time: "19:00"
block: 
strand: side
duty: optional
covers: [inya_bday_cake]
status: neu
---

# Inyas Geburtstagskuchen

## Kurzfassung
Inyas Geburtstag in Mamas Küche: Tres leches mit einem streng blickenden Spritzhasen, Livvie schenkt Batterien fürs Radio, Rana einen Bleistift an einer Schnur. Nathan findet an der Hintertür ein Paket ohne Marke: einen alten, handgeschnitzten Holzhasen, „from home“. Danach leert sich die Küche, und Inya geht auf den Boardwalk.

## Festgelegt
- Tag 18 (Donnerstag), 19:00–20:15, commons_kitchen, für alle, die Inya kennen; einmal (Flag `inya_bday_cake`).
- Mama Odalys kennt den Geburtstag von der Liste des Büros (Geburtstage und Allergien), nicht den Namen (`odalys_x_birthday_list`).
- Singen trotz Verbot, schweigen oder summen (`vars.inya_bday_sang`); Geschenk über `give_inya`, am Geburtstag +1.
- Holzhase (`inya_x_wooden_rabbit`) wird NIE erklärt; nach dem Absender fragen kostet −1 (`vars.inya_bday_rabbit`). Er ist von Chuck.
- Mit Route oder Bindung ≥ 2 kann Rowan ihr nachgehen (→ `inya_bday_walk`) oder Mama beim Abtrocknen helfen.

## Ton
Warm, laut, komisch; Inya erträgt einen Abend lang, gefeiert zu werden.

## Offene Fäden
- Der Holzhase sollte später wiederkehren (Akt 2, Chuck-Strang im Inya-Lauf).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1013 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_bday_cake` — 55i-inya-pippa.js:86 · ~1013 Wörter

**Auslöser:**
- Ereignis `pp_inya_bday_cake` → `inya_bday_cake`, Tag 18 19:00–20:15

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- Affection inya Stufe ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „Sing anyway, as loud as Nathan.“
  - „Keep your mouth shut and watch her.“ → Affection inya +1 (Didn't sing, like I said)
  - „Hum it. Technically, that isn't singing.“ → Affection inya +1 (Found a loophole)
- Auswahl
  - „"Happy birthday, Inya."“ → Affection inya +1 (Said it once, at the cake)
  - „Give her something from your pocket.“ (nur wenn !!STORY.scenes[GIVE] && !!(STORY.finds && STORY.finds.canGive && STORY.finds.canGive(s, "inya")))
  - „Eat your cake.“
- Auswahl
  - „Watch her, and say nothing.“
  - „"It's a good rabbit."“ → Affection inya +1 (Said the right thing about the rabbit)
  - „"Who's it from, really?"“ → Affection inya -1 (Asked who the rabbit was from)
- Auswahl [wenn ROUTE("inya")(s) || BOND(s, "inya") >= 2]
  - „Go out after her.“
  - „Stay, and help Mama dry the plates.“ → +inya_bday_walk_done

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_x_birthday („Her birthday is on day 18, the third Thursday; she cannot stand having it said at her, an…“), odalys_x_birthday_list („Every year the office sends her a list of the students' birthdays and allergies; she bake…“)
- Rowan erfährt inya_4 („She cannot sleep without noise and leaves a tiny radio on low all night.“)
- rowan bezeugen inya_x_wooden_rabbit („On her birthday a parcel with no stamp and no name but hers was left …“)
- +inya_bday_cake
- Affection inya +2 (Came to my cake)
- Notiz inya: „Had her birthday cake in Mama's kitchen: a tres leches with a stern rabbit piped on top. …“
- Notiz odalys: „Bakes a cake for every birthday on the office's list. She reads the birthdays; the allerg…“
- +inya_bday_walk_done — wenn !f(s)

**Figuren (Anzahl Redezeilen):** inya (19), odalys (4), nathan (3), livvie (2), rana (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_bday_cake` → `inya_bday_walk` (Tag 18, „Der letzte Abend als Inya Bell“), Logik in 55i-inya-pippa.js
- `inya_bday_walk_done` → Logik in 55i-inya-pippa.js
<!-- GEN:END -->
