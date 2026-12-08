---
id: umb_fence
title: TODO
day: 4
time: "08:00"
block: 
strand: main
duty: optional
covers: [umb_fence]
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

**Code-Szenen** (1, zusammen ~1444 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_fence` — 56-arc1-closed.js:267 · ~1444 Wörter

**Auslöser:**
- aufgerufen von `umb_fence_ed` in `umb_fence_ed` (Tag 2–14)
- aufgerufen von `umb_fence_teobalt` in `umb_fence_teobalt` (Tag 2–14)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_ed` ← `meet_ed` (Tag 1); `supper_call` (Tag 1); `ferry_arrival` (Tag 1); `pl_r1_opponents` (Tag 1); +1
- `met_leona` ← `row_b4` (Tag 1); `placement_r3` (Tag 1); `supper_call` (Tag 1); `meet_leona` (Tag 1); +5
- `talk_ed_buddy` ← Freetime ed [Option „"I'll be your buddy. Daylight only."“ › wenn s.minutes >= 600]
- `umb_ed_waiting` ← (Motor/Hülle oder nie gesetzt)
- weiß `baylee_x_roof_straight` („He looked at Umbra House from the Quad and said the roof was straight…“) ← `or_tour_stations` (Tag 2)
- weiß `silas_dislike_6` („Anyone rattling the Umbra padlock“) ← `or_tour_stations` (Tag 2)

**Entscheidungen des Spielers:**
- Auswahl [Option „Walk the fence line.“ › wenn !(s.flags || {})[k] › wenn (s.vars || {}).umb_with =…]
  - „Stop him. "Ed. No."“ → Affection ed -1 (Wouldn't let me through the fence); +umb_ed_kept_out
  - „Laugh, and shake your head.“
- Auswahl
  - „Call up to the men on the scaffolding.“ (nur wenn f.every(g => g(s))) → +umb_fence_called
  - „Walk the fence line.“ (nur wenn !(s.flags || {})[k]) → +umb_fence_walked; +umb_fence_cut_seen
  - „Rattle the padlock.“ (nur wenn !(s.flags || {})[k]) → +umb_rattled; Rowan erfährt silas_dislike_6 („Anyone rattling the Umbra padlock“)
  - „Stand back and study the roof.“ (nur wenn !(s.flags || {})[k]) → +umb_fence_roof
  - „Leave it for today.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_fence_seen
- Rowan erfährt rowan_x_umbra_fence („He has walked up to the Umbra House fence.“)
- +umb_fence_rumor
- $umb_with = ""
- −umb_ed_waiting

**Figuren (Anzahl Redezeilen):** ed (9), leona (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_fence_seen` → `umb_fence_teobalt` (Tag 2–14), `umb_locks` (Tag 9), `umb_inquest` (Tag 3), `umb_star_fig` (Tag 24), Logik in 56-arc1-closed.js, Logik in 57-arc1-rope.js, +1
- `umb_fence_walked` → Logik in 56-arc1-closed.js
- `umb_fence_cut_seen` → `umb_scullery` (Tag 18)
- `umb_rattled` → `umb_locks` (Tag 9), Logik in 56-arc1-closed.js
- `umb_fence_roof` → `umb_fence_teobalt` (Tag 2–14), Logik in 56-arc1-closed.js
<!-- GEN:END -->
