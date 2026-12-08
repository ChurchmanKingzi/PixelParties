---
id: umb_locks
title: TODO
day: 9
time: "16:00"
block: 
strand: main
duty: optional
covers: [umb_locks]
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

**Code-Szenen** (1, zusammen ~731 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_locks` — 57-arc1-rope.js:518 · ~731 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_fence_seen` ← `umb_fence` (Tag 4)
- `umb_rattled` ← `umb_fence` (Tag 4) [Option „Rattle the padlock.“ › wenn !(s.flags || {})[k]]
- `umb_rope_held` ← `umb_gorge` (Tag 8)

**Entscheidungen des Spielers:**
- Auswahl
  - „"What's the nine for?"“
  - „"And the black one?"“
  - „Reach for the ring.“ → +umb_reached_ring; Affection silas -1 (Reached for the keys)
  - „Pick up the oil can and wait.“ → Affection silas +1 (Carried the can and didn't ask)
- Auswahl [wenn !!(s.flags || {})[k]]
  - „"That was me."“ → +umb_owned_rattle; Affection silas +1 (Owned up to the padlock)
  - „"Not me."“ → +umb_lied_silas; Affection silas -1 (Lied about the padlock)
  - „Say nothing.“
- Auswahl [wenn !!(s.flags || {})[k]]
  - „"Once."“ → Affection silas +1 (Told me straight about the boy)
  - „"No."“ → +umb_ridge_said; +umb_lied_silas; Affection silas -1 (Lied about the boy)
- Auswahl [wenn !(s.flags || {})[k]]
  - „"No."“
  - „"Ask him."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt silas_x_key_nine („On an old iron ring inside the lighthouse door he keeps the keys of Umbra House: one of b…“)
- Rowan erfährt silas_x_oils_umbra_locks („He oils the old Umbra House padlock and chain after the building crew has gone, without l…“)
- Rowan erfährt silas_7 („He will not go near the north ridge after dark and will not say why.“)
- +umb_silas_rows — wenn f.every(g => g(s))
- Notiz silas: „Rows out to Gull Rock some Sundays when the sea is flat, to see the seals; said there's r…“ — wenn f.every(g => g(s))
- +umb_locks_done
- Notiz silas: „Keeps the Umbra House keys on an old iron ring inside the lighthouse door, apart from the…“

**Figuren (Anzahl Redezeilen):** silas (15)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_reached_ring` → `umb_door` (Tag 25), Logik in 59-arc1-door.js
- `umb_lied_silas` → Logik in 59-arc1-door.js
- `umb_locks_done` → Logik in 57-arc1-rope.js
<!-- GEN:END -->
