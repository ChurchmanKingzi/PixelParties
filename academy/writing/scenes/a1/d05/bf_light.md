---
id: bf_light
title: TODO
day: 5
time: "18:45"
block: 
strand: spine
duty: mandatory
covers: [bf_light]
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

**Code-Szenen** (1, zusammen ~392 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_light` — 52-bonfire.js:116 · ~392 Wörter

**Auslöser:**
- Ereignis `bf_light` → `bf_light`, Tag 5 18:45–19:20

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5) [Option „Go down after all.“]
- `bf_log` ← `bf_wood` (Tag 5) [Option „Carry a log down from the stack by the boardwalk.“]; `bf_wood` (Tag 5) [Option „Take two logs, then go back up with Baylee for a crate.“]
- `bf_no_log` ← `bf_wood` (Tag 5) [Option „Sit on the woodpile and watch the others carry.“]
- `met_teobalt` ← `meet_teobalt` (Tag 1); `ferry_arrival` (Tag 1); `tf_notice` (Tag 2); `tf_coda` (Tag 12); +3

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'll carry the pot down for you at half past."“ → Affection odalys +1 (Offered to carry the pot); Rowan erfährt odalys_like_1 („Help in the kitchen, offered not assigned“)
  - „Stand close and warm your hands.“
  - „Ask Baylee what's in the crates.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt odalys_5 („She has been warden for all twelve years and remembers every student who came through.“)
- Affection odalys -1 (Didn't carry a log) — wenn !!(s.flags || {})[k]
- Rowan und 4 Anwesende bezeugen teobalt_x_bonfire_on_time („He was moved that the Commons bonfire ran to schedule within four min…“) — wenn s.minutes <= HM(18, 50)
- Rowan erfährt odalys_x_house_rules („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet from ten, and if you …“)

**Figuren (Anzahl Redezeilen):** odalys (6), teobalt (2), baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `odalys_x_house_rules` („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet f…“) → `meet_viktor` (Tag 1)
<!-- GEN:END -->
