---
id: bf_wood
title: TODO
day: 5
time: "18:00"
block: 
strand: spine
duty: mandatory
covers: [bf_wood]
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

**Code-Szenen** (1, zusammen ~460 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_wood` — 52-bonfire.js:77 · ~460 Wörter

**Auslöser:**
- Ereignis `bf_wood` → `bf_wood`, Tag 5 18:00–18:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5) [Option „Go down after all.“]
- `met_teobalt` ← `meet_teobalt` (Tag 1); `ferry_arrival` (Tag 1); `tf_notice` (Tag 2); `tf_coda` (Tag 12); +3

**Entscheidungen des Spielers:**
- Auswahl
  - „Carry a log down from the stack by the boardwalk.“ → +bf_log; Affection teobalt +1 (Carried his log without being asked)
  - „Take two logs, then go back up with Baylee for a crate.“ → +bf_log; +bf_log2; Affection baylee +2 (Carried a crate with him); Rowan erfährt rowan_x_bonfire_log („He carried his log down to the Bonfire Mixer, as Mama asked everybody to.“)
  - „Sit on the woodpile and watch the others carry.“ → +bf_no_log; Affection teobalt -1 (Sat on the woodpile)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_rotas („He draws up rotas for everything: lunch for people who forget it, the bonfire firewood, t…“)
- Rowan erfährt hedda_x_clean_grill („She fought for one clean grill, never touched by meat, at the Bonfire Mixer, and guarded …“)

**Figuren (Anzahl Redezeilen):** baylee (3), teobalt (3), hedda (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_log` → `bf_light` (Tag 5)
- `bf_log2` → Logik in 52-bonfire.js
- `bf_no_log` → `bf_light` (Tag 5)
<!-- GEN:END -->
