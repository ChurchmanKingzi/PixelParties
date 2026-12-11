---
id: bt_fetch
title: Abholung zum ersten Battle-Team-Training
day: 2
time: "14:50"
block: Battle Team
strand: spine
duty: skippable
thread: battle-team
covers: [bt_fetch]
status: ok
---

# Abholung zum ersten Battle-Team-Training

## Kurzfassung
Um zehn vor drei holt einer der bekannten First-Years Rowan zum ersten Training des Battle Teams in der Great Arena ab: Nathan, Inya, Magnus oder Gideon, je nachdem, wen Rowan am meisten mag. Danach folgt direkt `bt_practice`.

## Festgelegt
- Ereignis von 14:50 bis 15:15, nur auf dem Campus. Begleiter ist der bekannte First-Year aus Nathan, Inya, Magnus und Gideon mit der höchsten Zuneigung (`vars.bt_with`).
- Je nach Begleiter:
  - Nathan: „It's ten to THREE! The BATTLE TEAM! Front row!“
  - Inya: „I'm watching how the vice-captain sequences. You can come and be quiet next to me.“
  - Magnus: „Four minutes ten from the Terraces to the Arena … The vice-captain logs every game.“
  - Gideon: „One ought to see what one is aiming at. … The Tower has the good bench.“ Das ist eine klare Einladung. Hat Rowan ihm an der Arena für Inya geantwortet (`or_arena_answered`), setzt er nach: "Unless you would prefer the upper tier, of course. … I understand the view is excellent."
- Ankunft 14:58 in der Arena. Wer allein hineingeht, sieht das Training ohne Begleitung (`bt_enter`).
- Ist Rowan in der Stadt oder in der Wildnis, holt ihn niemand. Dann verpasst er das Training.

## Ton
Kurz und mitreißend, ganz in der Stimme des jeweiligen Begleiters.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~258 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bt_fetch` — 51c-bt-practice.js:50 · ~258 Wörter

**Auslöser:**
- Ereignis `bt_fetch` → `bt_fetch`, Tag 2 14:50–15:15

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `or_arena_answered` ← `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „"Best view of the stage is from the top. Ask anyone who's pai…]
- `or_magnus_later` ← `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“) [wenn nicht !f(s) › wenn nicht !INRANGE(s) › Option „"Not before Orien…]
- `or_magnus_ranked` ← `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“) [wenn nicht !f(s) › wenn nicht !INRANGE(s) › wenn nicht !s.flags[k] › …]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** magnus (5), gideon (2), nathan (2), inya (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
