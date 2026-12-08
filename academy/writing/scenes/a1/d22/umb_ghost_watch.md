---
id: umb_ghost_watch
title: TODO
day: 22
time: "22:00"
block: 
strand: main
duty: mandatory
covers: [umb_ghost_watch]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~579 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ghost_watch` — 58-arc1-inside.js:750 · ~579 Wörter

**Auslöser:**
- Ereignis `umb_gw_quad` → `umb_ghost_watch`, Tag 22 22:00–22:45
- aufgerufen von `umb_gw_fetch` in `umb_gw_fetch` (Tag 22)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_lookout` ← `umb_scullery` (Tag 18) [Option „"I'll keep watch."“]
- `umbra_entered` ← `umb_scullery` (Tag 18)

**Entscheidungen des Spielers:**
- Auswahl [Option „Join the theories.“]
  - „"He's still marking it. Nine years of essays."“ → Affection nathan +2 (Built a ghost with him)
  - „"Or it's somebody with a flashlight."“ → Affection nathan +1 (Kept it friendly)
- Auswahl
  - „"Probably Mr. Grieve, checking the locks."“ (nur wenn f.some(g => g(s))) → +umb_covered_ghost
  - „Join the theories.“
  - „Watch Tavita, not the house.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_gw_done
- +umb_ghost_seen
- Rowan erfährt nathan_x_ghost_watch („He held a ghost watch on the Quad with a frying pan, 'in case', and called it a total suc…“)
- Rowan erfährt tavita_x_ghost_matches („On the ghost light in Umbra House: 'Ghosts don't need matches.'“)
- 6 Anwesende bezeugen tavita_x_ghost_matches („On the ghost light in Umbra House: 'Ghosts don't need matches.'“), nathan_x_ghost_watch („He held a ghost watch on the Quad with a frying pan, 'in case', and c…“)

**Figuren (Anzahl Redezeilen):** nathan (6), tavita (3), ed (2), fiona (1), sammy (1), trixie (1), viktor (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_gw_done` → Logik in 58-arc1-inside.js
- `umb_ghost_seen` → `umb_star_fig` (Tag 24), Logik in 58-arc1-inside.js, Logik in 93-talk-g2.js
<!-- GEN:END -->
