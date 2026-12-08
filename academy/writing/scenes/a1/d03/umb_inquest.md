---
id: umb_inquest
title: TODO
day: 3
time: "19:30"
block: 
strand: main
duty: optional
covers: [umb_inquest]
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

**Code-Szenen** (1, zusammen ~728 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_inquest` — 57-arc1-rope.js:895 · ~728 Wörter

**Auslöser:**
- Platz `commons_kitchen` (leona) → `umb_inquest`
- Platz `commons_kitchen` (viktor) → `umb_inquest`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_fence_seen` ← `umb_fence` (Tag 4)
- `umb_rope_held` ← `umb_gorge` (Tag 8)
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4)
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)
- weiß `baylee_x_roof_straight` („He looked at Umbra House from the Quad and said the roof was straight…“) ← `or_tour_stations` (Tag 2)
- weiß `leona_x_fire_exits` („On the orientation tour she counted eleven fire exits in the Lecture …“) ← `or_tour_stations` (Tag 2)

**Entscheidungen des Spielers:**
- Auswahl
  - „Put the Umbra House case on the table.“ (nur wenn f.every(g => g(s))) → Rowan erfährt leona_x_noticed_viktor_lie („At the inquest table she caught Viktor telling the Harrowdale case wrong, on purpose, the…“); Affection leona +1 (Brought a real case); +umb_inquest_public; Notiz leona: „At the inquest table she caught Viktor tellin…
  - „Bring another case.“
  - „Keep the Umbra House thing for Viktor. Later, on his porch.“ (nur wenn f.every(g => g(s))) → Affection viktor +1 (Told me privately, not at the table); +umb_inquest_private; umb_trust
  - „Just listen.“ → Affection leona +1 (Listened properly)
- Auswahl
  - „"Eleven fire exits in the Lecture Hall building. The plan by the door says nine."“ (nur wenn KNOWS(s, "leona_x_fire_exits")) → Affection leona +1 (Remembered my eleven exits); Affection viktor +1 (Brought a real one); +umb_inquest_other
  - „"The clock tower runs fast all week. Somebody sets it back every Sunday morning."“ → Affection leona +1 (Brought a small real puzzle); Affection viktor +1 (Brought a real one); +umb_inquest_other
  - „"Actually, I'll listen this time."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt leona kennen (Leona)
- lernt viktor kennen (Viktor Hale)
- Rowan erfährt leona_x_viktor_cases („Viktor tells her real cases; she tells him which of Knox's rules each one breaks, and the…“)

**Figuren (Anzahl Redezeilen):** leona (8), viktor (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
