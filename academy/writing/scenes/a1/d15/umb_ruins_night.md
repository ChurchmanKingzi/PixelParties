---
id: umb_ruins_night
title: TODO
day: 15
time: "22:00"
block: 
strand: main
duty: optional
covers: [umb_ruins_night]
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

**Code-Szenen** (1, zusammen ~1332 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ruins_night` — 58-arc1-inside.js:125 · ~1332 Wörter

**Auslöser:**
- Ereignis `umb_ruins_go` → `umb_ruins_night` 21:30–23:25

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_rope_held` ← `umb_gorge` (Tag 8)
- `viktor_journal_seen` ← `umb_journal` (Tag 11)
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „Hold the lamp steady and say nothing.“ → Rowan erfährt viktor_like_10 („Drawing beside someone who does not need to talk“); Affection viktor +1 (Held the light without talking)
  - „"Can I draw a corner?"“ → +umb_ruins_drew; Rowan erfährt viktor_like_10 („Drawing beside someone who does not need to talk“); Affection viktor +1 (Drew beside him)
  - „"What's it a picture of?"“
- Auswahl
  - „"We could go a little further."“ → +viktor_case_ommery
  - „"Where does it go?"“
  - „Turn round with him. Don't argue.“ → Affection viktor +1 (Turned back without arguing)
- Auswahl [wenn !(s.flags || {})[k]]
  - „"Another time, then."“ → Affection viktor +1 (Didn't push)
  - „Pass him the pot. Say nothing.“ → Affection viktor +2 (Said nothing when it mattered)
- Auswahl [wenn !!(s.flags || {})[k]]
  - „"Dreams use the voices we have."“ → Affection viktor +1 (Gave him a good sentence)
  - „"What was he counting?"“ → Rowan erfährt viktor_x_father_counted_tiles („His father counted tiles out loud in the field, every one; it drove his mother mad.“); Affection viktor +1 (Asked about his father kindly)
  - „"You walked in your sleep?"“
  - „Pass him the coffee. Say nothing.“ → Affection viktor +2 (Said nothing when it mattered)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_ruins_night
- Rowan erfährt viktor_like_3 („People who can keep quiet on a trail“)
- Rowan erfährt viktor_x_turned_back („At the ruins field one night he found an overgrown path running on north from the end of …“)
- +umb_dream_hinted — wenn !(s.flags || {})[k]
- Rowan erfährt viktor_x_dream_counting („On the island he dreams every night of his father's voice counting, never anywhere else; …“) — wenn !!(s.flags || {})[k]
- +umb_dream_heard — wenn !!(s.flags || {})[k]
- Affection viktor +1 (A second night out with him) — wenn !(s.flags || {})[k]
- umb_trust 

**Figuren (Anzahl Redezeilen):** viktor (22)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ruins_night` → `umb_invite` (Tag 7–20), `umb_journal` (Tag 11), `umb_hearing` (Tag 9), Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js, Logik in 59-arc1-door.js
<!-- GEN:END -->
