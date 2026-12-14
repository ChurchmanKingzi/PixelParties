---
id: q_eberhart_bout
title: The Regimen IV – Der Kampf
day: 17-95
time: "05:00"
block: Morgengrauen / Gymnasium
strand: side
duty: skippable
thread: quest-eberhart
covers: [q_eberhart_bout]
status: neu
---

# The Regimen IV – Der Kampf

## Kurzfassung
Am siebten Morgen brennen alle Lichter, statt der Matte stehen Tisch und zwei Stühle. Eberhart in der roten Jacke, zugeknöpft: „No weights today.“ Er verbeugt sich richtig, aus der Hüfte. Ein normales Duell. Danach legt er die Hände flach auf den Tisch: „Tell me what I did wrong. Exactly. Not kindly. Exactly.“ Am Ende pinnt er eine Abschrift seines eigenen Plans mit Rowans Namen neben seinen an die Hallenwand und gibt Rowan das Wochenblatt mit sieben Bleistiftwörtern.

## Festgelegt
- Verbeugen: „Bow back.“ → `eberhart_like_4`, +1, `q_eberhart_bowed`; Handschlag oder „Do I have to?“ ohne Folge. Duell ohne Ziel und ohne Zusatz-Action (Var `q_eberhart_bout` won|lost); Ausgang ändert nur die Erzählzeile.
- Kritik (Var `q_eberhart_crit`): „Your second Action. It always goes on Toras.“ nur mit `q_eberhart_watched` → +3, `eberhart_like_2`, `eberhart_x_second_turn`, und er schreibt eine Bleistiftzeile unter seinen Plan an der Wand (`STORY.regimen.amend`); „Toras carries everything…“ +2; „You were great.“ −1 („That is weather.“); „Have a bit of fun…“ −2 (`eberhart_x_not_a_game`); schweigend verbeugen ±0 (er sagt es selbst).
- Die Abschrift: dieselben Zeilen wie sein Plan, oben Rowans Nachname und Initiale, unten „COPIED: E. v. D.“; hängt ab jetzt neben seinem Blatt an der Wand der Halle (`STORY.regimen.pin`, Fakt `eberhart_x_copy_pinned`). „It is there so that the wall knows.“
- Gegenstand „Eberhart's Regimen“ (das Wochenblatt mit den sieben Wörtern, letztes BOUT). Zuneigung +3 („Seven mornings“). `QUEST.finish`: Skill „On the Beat“.
- Danach im Gespräch die Option „\"About the wall in the gym…\"“ (`eberhart_x_training_partner`).

## Ton
Förmlich bis zur Feierlichkeit, ohne Pathos. Der einzige weiche Satz ist „You have.“, sehr leise. Die zwei Blätter an der Wand sind die eigentliche Geste.

## Offene Fäden
- Eberhart als fester Trainingspartner im Freetime-Gespräch; Bleistiftzeile auf seinem Plan als Echo, falls spätere Szenen seinen zweiten Zug aufgreifen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~672 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_eberhart_bout` — 71-q-eberhart.js:587 · ~672 Wörter

**Auslöser:**
- aufgerufen von `q_eberhart_arrive` in `q_eberhart_dawn` (Tag 10–95, „The Regimen II – Halb fünf“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_eberhart_miss_told` ← (Motor/Hülle oder nie gesetzt)
- `q_eberhart_watched` ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen mit Gewichten“) [wenn !!(s.flags || {})[k]]
- `regimen_amended` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „Bow back.“ → Rowan erfährt eberhart_like_4 („Courtesy: a bow returned“); Affection eberhart +1 (Returned the bow); +q_eberhart_bowed
  - „Hold out your hand.“
  - „"Do I have to?"“
- Auswahl
  - „"Your second Action. It always goes on Toras."“ (nur wenn !!(s.flags || {})[k]) → Rowan erfährt eberhart_like_2 („Exact criticism of his play“), eberhart_x_second_turn („He is working on his second turn, which Coach Delgado calls honest and slow.“); set q_eberhart_crit; regimen_amend ; Affection eberhart +3 (Exact criticism)
  - „"Toras carries everything. One freeze and you're done."“ → Rowan erfährt eberhart_like_2 („Exact criticism of his play“); set q_eberhart_crit; Affection eberhart +2 (Named the weak point)
  - „"Honestly? You were great."“ → set q_eberhart_crit; Affection eberhart -1 (Was vague when I asked)
  - „"Loosen up. Have a bit of fun with it."“ → Rowan erfährt eberhart_x_not_a_game („Cards are not a game to him but a discipline to train, like footwork.“); set q_eberhart_crit; Affection eberhart -2 (Told me to have fun)
  - „Bow, and say nothing.“ → Rowan erfährt eberhart_x_second_turn („He is working on his second turn, which Coach Delgado calls honest and slow.“); set q_eberhart_crit
- Auswahl
  - „"Thank you, Eberhart."“
  - „"Half past four? Really?"“
  - „Look at the two sheets side by side.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_eberhart_sunny_told — wenn (V(s, "q_eberhart_sunny") || 0) > (V(s, "q_eberhart_sunny_told") || 0)
- set q_eberhart_bout
- time_set 
- Rowan erfährt eberhart_x_asked_criticism („After the formal bout on the last of your seven mornings he bowed and asked you to tell h…“)
- regimen_pin 
- Rowan erfährt eberhart_x_copy_pinned („He pinned a copy of his own regimen with your name on it beside his on the gym wall: 'One…“)
- Notiz eberhart: „Seven mornings at five in the gym, with weights; then a formal bout with bows, and he ask…“
- Affection eberhart +3 (Seven mornings)
- set q_eberhart_fday
- set q_eberhart_k
- Affection eberhart +1 (Came at five) — wenn !(s.flags || {})[k]
- +q_eberhart_a7

**Figuren (Anzahl Redezeilen):** eberhart (14)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
