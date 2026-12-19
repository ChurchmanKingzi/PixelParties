---
id: q_eberhart_bout
title: The Regimen IV – Der Kampf
day: 17-95
time: "05:00"
block: Morgengrauen / Gymnasium
strand: side
duty: skippable
thread: quest-eberhart
covers: [q_eberhart_bout, q_eberhart_name]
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
- Anrede (O-195): Ist Rowan nach den Zuneigungspunkten des Kampfes Friend (BOND ≥ 2) und nennt Eberhart ihn noch „Vance“, wechselt er beim Übergeben des Blatts einmal und mit Absicht: „Rowan.“ A pause long enough to show that it was chosen. „I have decided that it is shorter.“ (Flag `eberhart_calls_rowan`). Sonst kommt derselbe Satz im ersten Gespräch nach Erreichen von Friend (Stimmungsszene `q_eberhart_name`, nie während die Quest läuft; Rowan nickt, „Took you long enough.“ → „I do not decide things twice.“, oder „Then I'll keep calling you Eberhart.“ → „That is short enough as it is.“). Der Kampf begrüßt mit „Vance.“ bzw. „Rowan.“, je nach Stand.
- Danach im Gespräch die Option „\"About the wall in the gym…\"“ (`eberhart_x_training_partner`).

## Ton
Förmlich bis zur Feierlichkeit, ohne Pathos. Der einzige weiche Satz ist „You have.“, sehr leise. Die zwei Blätter an der Wand sind die eigentliche Geste.

## Offene Fäden
- Eberhart als fester Trainingspartner im Freetime-Gespräch; Bleistiftzeile auf seinem Plan als Echo, falls spätere Szenen seinen zweiten Zug aufgreifen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~822 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_eberhart_bout` — 71-q-eberhart.js:599 · ~727 Wörter
- `q_eberhart_name` — 71-q-eberhart.js:782 · ~95 Wörter

**Auslöser:**
- aufgerufen von `q_eberhart_arrive` in `q_eberhart_dawn` (Tag 10–95, „The Regimen II – Halb fünf“)
- aufgerufen von `talkw_eberhart_post_placement` in Freetime eberhart
- aufgerufen von `talkw_eberhart_evening1` in Freetime eberhart
- aufgerufen von `talkw_eberhart_day2` in Freetime eberhart
- aufgerufen von `talkw_eberhart_day2@gym` in Freetime eberhart
- aufgerufen von `talkw_eberhart_day2@main_gate` in Freetime eberhart
- aufgerufen von `talkw_eberhart_day2@rare_lobby` in Freetime eberhart
- aufgerufen von `talkw_eberhart_classes` in Freetime eberhart
- aufgerufen von `talkw_eberhart_club_fair` in Freetime eberhart
- aufgerufen von `talkw_eberhart_bonfire` in Freetime eberhart
- aufgerufen von `talkw_eberhart_town` in Freetime eberhart
- aufgerufen von `talkw_eberhart_beach` in Freetime eberhart
- aufgerufen von `talkw_eberhart_week2` in Freetime eberhart
- aufgerufen von `talkw_eve_eberhart_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_evening1` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_day2` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_classes` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_town` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_beach` in Freetime eve
- aufgerufen von `talkw_eve_eberhart_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_eberhart_miss_told` ← (Motor/Hülle oder nie gesetzt)
- `q_eberhart_watched` ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“) [wenn !!(s.flags || {})[k]]
- `regimen_amended` ← (Motor/Hülle oder nie gesetzt)
- `met_eberhart` ← `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht met_eberhart]; `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“) [wenn nicht isle_eberhart_done]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; +7

**Entscheidungen des Spielers:**
- `q_eberhart_bout` Auswahl
  - „Bow back.“ → Rowan erfährt eberhart_like_4 („Courtesy: a bow returned“); Affection eberhart +1 (Returned the bow); +q_eberhart_bowed
  - „Hold out your hand.“
  - „"Do I have to?"“
- `q_eberhart_bout` Auswahl
  - „"Your second Action. It always goes on Toras."“ (nur wenn !!(s.flags || {})[k]) → Rowan erfährt eberhart_like_2 („Exact criticism of his play“), eberhart_x_second_turn („He is working on his second turn, which Coach Delgado calls honest and slow.“); set q_eberhart_crit; regimen_amend ; Affection eberhart +3 (Exact criticism)
  - „"Toras carries everything. One freeze and you're done."“ → Rowan erfährt eberhart_like_2 („Exact criticism of his play“); set q_eberhart_crit; Affection eberhart +2 (Named the weak point)
  - „"Honestly? You were great."“ → set q_eberhart_crit; Affection eberhart -1 (Was vague when I asked)
  - „"Loosen up. Have a bit of fun with it."“ → Rowan erfährt eberhart_x_not_a_game („Cards are not a game to him but a discipline to train, like footwork.“); set q_eberhart_crit; Affection eberhart -2 (Told me to have fun)
  - „Bow, and say nothing.“ → Rowan erfährt eberhart_x_second_turn („He is working on his second turn, which Coach Delgado calls honest and slow.“); set q_eberhart_crit
- `q_eberhart_bout` Auswahl
  - „"Thank you, Eberhart."“
  - „"Half past four? Really?"“
  - „Look at the two sheets side by side.“
- `q_eberhart_name` Auswahl
  - „Nod, as if nothing had happened.“
  - „"Took you long enough."“
  - „"Then I'll keep calling you Eberhart."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_eberhart_sunny_told — wenn (V(s, "q_eberhart_sunny") || 0) > (V(s, "q_eberhart_sunny_told") || 0) (`q_eberhart_bout`)
- set q_eberhart_bout (`q_eberhart_bout`)
- time_set  (`q_eberhart_bout`)
- Rowan erfährt eberhart_x_asked_criticism („After the formal bout on the last of your seven mornings he bowed and asked you to tell h…“) (`q_eberhart_bout`)
- regimen_pin  (`q_eberhart_bout`)
- Rowan erfährt eberhart_x_copy_pinned („He pinned a copy of his own regimen with your name on it beside his on the gym wall: 'One…“) (`q_eberhart_bout`)
- Notiz eberhart: „Seven mornings at five in the gym, with weights; then a formal bout with bows, and he ask…“ (`q_eberhart_bout`)
- Affection eberhart +3 (Seven mornings) (`q_eberhart_bout`)
- set q_eberhart_fday (`q_eberhart_bout`)
- set q_eberhart_k (`q_eberhart_bout`)
- Affection eberhart +1 (Came at five) — wenn !(s.flags || {})[k] (`q_eberhart_bout`)
- +q_eberhart_a7 (`q_eberhart_bout`)
- +eberhart_calls_rowan — wenn !CALLS(s) && BOND(s, ID) >= 2 (`q_eberhart_bout`)
- +eberhart_calls_rowan (`q_eberhart_name`)

**Figuren (Anzahl Redezeilen):** eberhart (18)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `eberhart_calls_rowan` → Freetime eberhart, Logik in 55h-freshman-cup.js, Logik in 71-q-eberhart.js, Logik in 93-talk-g3.js
<!-- GEN:END -->
