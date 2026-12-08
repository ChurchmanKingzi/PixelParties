---
id: umb_ed_two
title: TODO
day: 16
time: "14:30"
block: 
strand: main
duty: optional
covers: [umb_ed_two]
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

**Code-Szenen** (1, zusammen ~615 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ed_two` — 58-arc1-inside.js:581 · ~615 Wörter

**Auslöser:**
- Ereignis `umb_ed_two_fetch` → `umb_ed_two` 14:30–15:15
- Ereignis `umb_ed_two_go` → `umb_ed_two` 14:30–16:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_rope_held` ← `umb_gorge` (Tag 8)
- `umb_viktor_asked_ed` ← `umb_ed_two_ask` (Tag 15–23) [wenn f.every(g => g(s))]
- `umbra_entered` ← `umb_scullery` (Tag 18)

**Entscheidungen des Spielers:**
- Auswahl [Option „"Let's see where it goes."“]
  - „Grab his belt.“ → +umb_ed_belt
  - „Let him go.“ → +umb_ed_silas; Affection silas -1 (Egged a boy through his fence)
- Auswahl
  - „"Probably Mr. Grieve. He looks after the place."“ → +umb_ed_steered
  - „"Let's see where it goes."“
  - „"Forget the fence. I know a ledge over a waterfall."“ (nur wenn !!(s.flags || {})[k]) → +umb_ed_ledge; Affection ed +1 (Found him a better expedition); Affection viktor -1 (Gave away his ledge)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_ed_two_done
- Rowan erfährt ed_x_expedition_two („His Expedition Number Two was Umbra House by daylight; he found the mended gap in the nor…“)
- tomi, trixie bezeugen ed_x_expedition_two („His Expedition Number Two was Umbra House by daylight; he found the m…“)

**Figuren (Anzahl Redezeilen):** ed (9), tomi (5), silas (2), trixie (1), viktor (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ed_two_done` → Logik in 58-arc1-inside.js
<!-- GEN:END -->
