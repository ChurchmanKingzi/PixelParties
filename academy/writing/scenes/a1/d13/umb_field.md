---
id: umb_field
title: TODO
day: 13
time: "10:30"
block: 
strand: main
duty: mandatory
covers: [umb_field]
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

**Code-Szenen** (1, zusammen ~1516 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_field` — 57-arc1-rope.js:979 · ~1516 Wörter

**Auslöser:**
- Ereignis `umb_field` → `umb_field`, Tag 13 10:30–11:10

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `talk_ashdown_field` ← Freetime ashdown [Option „"Put me down for it."“ › wenn !s.flags[k]]
- `umb_rope_held` ← `umb_gorge` (Tag 8)
- `umb_viktor_wrist` ← `umb_wrist` (Tag 9)
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4)
- `viktor_journal_seen` ← `umb_journal` (Tag 11)
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)
- weiß `viktor_x_imogen_line` („The last line of his father's journal names 'Imogen', Professor Ashdo…“) ← `umb_journal` (Tag 11) [Option „"Imogen. That's Professor Ashdown's first name."“ › wenn { if…]

**Entscheidungen des Spielers:**
- Auswahl
  - „Cross steadily, eyes on the far post.“
  - „Look down. Everybody says not to.“ → Affection viktor +1 (Walked over on my boots)
- Auswahl
  - „Stay with Viktor at the head of the avenue.“ → Rowan erfährt viktor_x_avenue („On the ruins field he said of the avenue of stumps: 'Rock faces don't have avenues.'“); Affection viktor +1 (Stood with me at the avenue)
  - „Sit with Pippa and Noor on the wall.“ → lernt noor kennen (Noor); Pippa-Foto „Rowan and Noor on the old wall at the ruins field, eating s…“; Affection pippa +1 (Posed without fuss)
  - „Wander over to the covered trench.“
  - „Pocket a loose tile chip from the grass.“ → Affection ashdown -2 (Pocketed a tile from the site); Rowan erfährt ashdown_like_4 („Respect for sites: nothing taken, nothing moved“), ashdown_dislike_1 („Souvenir-hunters“); +umb_field_took
- Auswahl
  - „"Professor — did you know a Professor Hale?"“ (nur wenn !!(umb_yearbook_seen || viktor_journal_seen)) → Rowan erfährt ashdown_2 („She says 'that's outside the syllabus' more than any other sentence.“), ashdown_dislike_2 („The name Hale said casually“); +umb_ashdown_hale; Affection ashdown -2 (Said the name Hale at the site)
  - „Keep working. Get the whole traveler on paper.“
- Auswahl
  - „Wait until the others have gone, then ask her something real about the tiles.“ (nur wenn f.every(g => g(s))) → Rowan erfährt ashdown_x_loved_their_game („Of the tile-makers she said, privately: 'They loved their game more than their gods. Nobo…“), ashdown_like_3 („Questions asked in private rather than in class“); Affection ashdown +2 (Asked a real question, in privat…
  - „"Thank you for today, Professor."“
  - „Head back with the others.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_field_done
- +field_section_1_done
- lernt ashdown kennen (Prof. Ashdown)
- +ashdown_first_name
- Rowan erfährt ashdown_dislike_5 („Students past the fence“)
- Rowan erfährt ashdown_8 („She avoids one first-year in particular and watches him when he is not looking.“)
- lernt viktor kennen (Viktor Hale)
- Rowan erfährt ashdown_1 („She teaches the history of the game and leads the only permitted field trips to the surfa…“)
- lernt pippa kennen (Pippa)
- Rowan erfährt ashdown_like_2 („Students who look at a mosaic before photographing it“)
- Pippa-Foto „The traveler mosaic at the ruins field, after looking at it…“
- Notiz ashdown: „Has a pale scar across the back of her left hand.“
- Rowan erfährt ashdown_x_rock_face („Asked on the field section where the avenue of stumps leads, she said 'To a rock face' an…“)
- umb_trust 

**Figuren (Anzahl Redezeilen):** ashdown (13), viktor (4), pippa (2), noor (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_field_done` → Logik in 57-arc1-rope.js
- `ashdown_first_name` → Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js
- `umb_ashdown_hale` → `umb_ashdown_after` (Tag 17), Logik in 58-arc1-inside.js
<!-- GEN:END -->
