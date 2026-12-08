---
id: umb_hearing
title: TODO
day: 9
time: "08:30"
block: 
strand: main
duty: optional
covers: [umb_hearing]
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

**Code-Szenen** (1, zusammen ~396 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_hearing` — 59-arc1-door.js:712 · ~396 Wörter

**Auslöser:**
- Ereignis `umb_hearing` → `umb_hearing` 08:30–12:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_lookout` ← `umb_scullery` (Tag 18) [Option „"I'll keep watch."“]
- `umb_rope_held` ← `umb_gorge` (Tag 8)
- `umb_ruins_night` ← `umb_ruins_night` (Tag 15)
- `umbra_entered` ← `umb_scullery` (Tag 18)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Nobody."“ → +umb_warned
  - „"Viktor Hale."“ (nur wenn { const w = (s.vars || {}).umb_caught_with; if (w) return w === "viktor"; return !!(umbra_entered || umb_lookout || umb…) → +viktor_warned; +viktor_cut_off; +umb_hearing_named; Notiz viktor: „You gave his name to the Chancellor. He knows.“
  - „"I'd rather not say."“ → +umb_warned

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_hearing_done
- Rowan erfährt vicar_7 („There is one building on campus she never looks at when she passes it.“)
- Rowan erfährt vicar_dislike_3 („Any mention of Umbra House by a student“)
- Rowan erfährt vicar_x_wont_say_hale („She will not say the name Hale aloud; at a hearing about the north ridge she began "Mr. —…“)
- Notiz vicar: „Will not say the name Hale aloud.“
- Notiz vicar: „Gave you a formal warning over the north ridge.“ — wenn !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** vicar (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_hearing_done` → Logik in 59-arc1-door.js
- `umb_hearing_nobody` → `umb_hearing_after` (Tag 24–26), Logik in 59-arc1-door.js
- `viktor_cut_off` → `umb_ed_two_ask` (Tag 15–23), `umb_star_fig` (Tag 24), `umb_boat` (Tag 15), Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js, Logik in 59-arc1-door.js
- `umb_hearing_named` → `umb_hearing_after` (Tag 24–26), Logik in 59-arc1-door.js
<!-- GEN:END -->
