---
id: q_mikoto_start
title: Name a Set I – Chucks Zettel
day: 8-68
time: "11:00"
block: Vormittag
strand: side
duty: skippable
thread: quest-mikoto
covers: [q_mikoto_start]
status: neu
---

# Name a Set I – Chucks Zettel

## Kurzfassung
Werktags am späten Vormittag im Design Lab bringt Wren Mikoto einen Zettel von Chuck: „THE BOY WITH THE NAMES. TEN DAYS. DON'T MAKE IT SOUND LIKE A CEREAL.“ Mikoto lacht, entschuldigt sich fast zwei Minuten lang und bittet Rowan, „only for the first bit“ dabei zu sein; er meint alle zehn Tage. Er zeigt die drei Spalten seines Notizbuchs, legt eine vierte an (NAMES OTHER PEOPLE GAVE ME, zehn Zeilen) und bittet Rowan, für ihn zu fragen.

## Festgelegt
- Start der Quest (Rahmen 70-quests.js): 50 Zuneigung, Tag 8–70 (`window`), Ereignis werktags 11:00–12:15 im Design Lab, wenn Mikoto und Wren laut Tagesplan dort stehen, nicht an Tag 19 (Freshman Cup) und 47 (Zwischenprüfungen). `QUEST.begin`, Stufe 1.
- Vortrag zehn Tage später, höchstens Tag 79 (Kaboom braucht den Namen bis Tag 80), Wochenende und die Tage 19/47 auf den Werktag davor vorgezogen (`vars.q_mikoto_pitch`, Kalender 10:30 Design Lab). Wren nennt den Tag relativ („next Thursday“).
- Wren: Die Hälfte der Arbeitstitel an den Pinnwänden ist in Mikotos Handschrift (`mikoto_10`). Chuck hasst den Arbeitstitel „Community Pack“ und will „three sentences and a name“.
- Mikotos Notizbuch: drei Spalten (people, cards, NAMES NOBODY HAS USED YET über drei Seiten; `mikoto_11`), neu die vierte, zehn Zeilen („That's where the page turns“). Fakt `mikoto_x_names_the_set`.
- „All of it“ +2, „Why me?“ +1 („when I laughed just now, you didn't go anywhere“), „I'll ask them for you“ +1.
- Mikoto spricht Rowan mit `mikoto_rowrow` als „Row-Row“ an, sonst „Rowan“.

## Ton
Mikotos Freude und Angst in einem Atemzug; Wren nebenbei genau und sanft. Ein einziges Lachen, danach Ernst unter der Hast.

## Offene Fäden
- Die Befragungen (q_mikoto_asks), die Spalte (q_mikoto_column), der Vortrag (q_mikoto_pitch).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~635 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_mikoto_start` — 71-q-mikoto.js:209 · ~635 Wörter

**Auslöser:**
- Ereignis `ev_q_mikoto_start` → `q_mikoto_start` 11:00–12:15

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mikoto_rowrow` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › Option „"Sure. Row-Row is fine."“]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › Option „"What happens if I say no?"“]; `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) [wenn !(s.flags || {})[k] › Option „"Row-Row. Write it."“]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]

**Entscheidungen des Spielers:**
- Auswahl
  - „"All of it, Mikoto. Not just the first bit."“ → Affection mikoto +2 (Said all of it, not just the first bit)
  - „"Sure. The first bit."“
  - „"Why me?"“ → Affection mikoto +1 (Didn't go anywhere when he laughed)
- Auswahl
  - „"Then I'll ask them for you."“ → Affection mikoto +1 (Offered to ask for him)
  - „"Ask them yourself. They won't go."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_mikoto_d0
- set q_mikoto_pitch
- Rowan erfährt mikoto_10 („He names cards the way he names people — on the spot, sweetly and somehow right; half the…“)
- Rowan erfährt mikoto_11 („His notebook on its pencil string has three columns: people, cards, and 'names nobody has…“)
- Rowan erfährt mikoto_x_names_the_set („Chuck sent him a note through Wren: name the community set ('Community Pack' is only the …“)
- Notiz mikoto: „Chuck asked him, through Wren, to name the community set ('Community Pack' is only the wo…“

**Figuren (Anzahl Redezeilen):** mikoto (13), wren (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `mikoto_10` („He names cards the way he names people — on the spot, sweetly and som…“) → Freetime mikoto
<!-- GEN:END -->
