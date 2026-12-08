---
id: umb_rollcall
title: TODO
day: 3
time: "09:00"
block: 
strand: main
duty: optional
covers: [umb_rollcall]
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

**Code-Szenen** (1, zusammen ~1078 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_rollcall` — 56-arc1-closed.js:120 · ~1078 Wörter

**Auslöser:**
- aufgerufen von `umb_lore_bell` in `umb_lore_bell` (Tag 3)
- aufgerufen von `umb_lore_late` in `umb_lore_late` (Tag 3)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_viktor` ← `supper_call` (Tag 1); `meet_viktor` (Tag 1); `umb_rope` (Tag 7–20); `umb_inquest` (Tag 3); +2

**Entscheidungen des Spielers:**
- Auswahl
  - „Watch Professor Ashdown.“ → +umb_rc_ashdown; Rowan erfährt ashdown_x_hale_pause („At the first Lore roll call she stopped at the name Hale and read the next name too fast.“); Notiz ashdown: „At the first Lore roll call she stopped at the name Hale, didn't look up, and read the ne…“
  - „Watch the boy at the back.“ → +umb_rc_viktor; Rowan erfährt viktor_x_watches_ashdown („He came to the first Lore class only, sat at the back, and watched the professor, not the…“)
  - „Get your pencil out. Take notes.“ → +umb_rc_notes; Rowan erfährt rowan_x_handwritten_notes („He takes lecture notes by hand instead of photographing the slides.“)
- Auswahl
  - „Watch Professor Ashdown.“ → +umb_rc_ashdown; Rowan erfährt ashdown_8 („She avoids one first-year in particular and watches him when he is not looking.“)
  - „Watch the boy in the corner.“ → +umb_rc_viktor; Rowan erfährt viktor_x_watches_ashdown („He came to the first Lore class only, sat at the back, and watched the professor, not the…“)
  - „Get your pencil out. Take notes.“ → +umb_rc_notes; Rowan erfährt rowan_x_handwritten_notes („He takes lecture notes by hand instead of photographing the slides.“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_lore_attended
- +umb_lore_late
- ashdown erfährt von Rowan rowan_x_handwritten_notes („He takes lecture notes by hand instead of photographing the slides.“) — wenn !!(s.flags || {})[k]
- Rowan erfährt ashdown_8 („She avoids one first-year in particular and watches him when he is not looking.“) — wenn !!(s.flags || {})[k]
- Rowan erfährt ashdown_x_hale_pause („At the first Lore roll call she stopped at the name Hale and read the next name too fast.“) — wenn f.every(g => g(s))
- +umb_rollcall_done

**Figuren (Anzahl Redezeilen):** ashdown (6), viktor (2), baylee (1), ed (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_lore_late` → `umb_lore_late` (Tag 3), Logik in 56-arc1-closed.js
- `umb_rollcall_done` → `umb_yearbook` (Tag 4)
<!-- GEN:END -->
