---
id: bt_induction
title: Aufnahme ins Battle Team
day: 23-26
time: "14:40"
block: 
strand: main
duty: mandatory
thread: battle-team
covers: [bt_induction, bt_ind_fetch]
status: neu
---

# Aufnahme ins Battle Team

## Kurzfassung
Am Nachmittag nach der Rekrutierung wird Rowan in der Great Arena ins Battle Team aufgenommen; kommt er nicht von selbst, holt Willas ihn („She said you'd come. I said I'd make sure.“). Rox steckt ihm die Nadel schief an, das Team reagiert, Lilia kommt die letzten Minuten herein und sagt einen Satz.

## Festgelegt
- Pflicht; setzt `team_pick`: ab hier ist Rowan im Battle Team (Grund, warum der Visitor ihn in jedem Lauf für wertvoll hält).
- Reaktionen: Willas grummelig froh, Dom kühl und neugierig, Priya korrekt und verletzt, Kenji zählt seine Spiele, Saoirse amüsiert.
- Lilias Satz hängt von `lilia_e1_done` ab.

## Ton
Gewicht ohne Pathos; Training wie für alle.

## Offene Fäden
- Kann an Tag 24/25 Schritte der Sunny-Route verdrängen (`sunny_cove`, `sunny_springs`).
- Nach `team_pick` laden Freetime-Zeilen nicht mehr auf die Tribüne ein (`PRE_` in 93-talk-g4.js); Willas hat dann eine eigene Zeile („on the floor now“), Nathan erzählt es auf dem Heimweg an Tag 26 (`fd_walk`) allen.
- Am Aufnahmetag sind Bucht und Quellen der Sunny-Route schon mittags zu haben (`IND_TODAY`, 42c-sunny-route.js), damit die Pflicht-Aufnahme keinen Schritt verdrängt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1216 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bt_induction` — 55e-captains-choice.js:299 · ~981 Wörter
- `bt_ind_fetch` — 55e-captains-choice.js:273 · ~235 Wörter

**Auslöser:**
- Ereignis `bt_induction` → `bt_induction` 14:40–17:50
- Ereignis `bt_ind_fetch` → `bt_ind_fetch` 15:15–17:50

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bt_practice_seen` ← `bt_practice` (Tag 2, „Das Battle Team stellt sich vor“)
- `lilia_e1_done` ← `lilia_recruit` (Tag 22–25, „Captain's Choice: Lilia kommt zur Reihe“) [Option „"Being watched. Getting it wrong where people could see."“]
- `saoirse_fan` ← `sfan_spark` (Tag 2–20, „Saoirses Funke: das erste Spiel“)
- `met_willas` ← `bt_practice` (Tag 2, „Das Battle Team stellt sich vor“); Freetime willas [wenn !s.flags["met_" + id]]; Freetime willas [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn !s.flags[…]

**Entscheidungen des Spielers:**
- `bt_induction` Auswahl
  - „Go after Priya.“ → Affection priya +1 (Came to say it to my face)
  - „"Did I take her seat?"“
  - „Leave it alone.“
- `bt_induction` Auswahl
  - „Run it without a word.“ → Affection rox +1 (Ran the drill without arguing)
  - „"What are the laps for, Coach?"“ → Rowan erfährt rox_x_weak_legs („In Practicum she tells every first-year their legs are weak, and by most accounts she is …“)
  - „"I'm here for cards, Coach, not laps."“ → Affection rox -1 (Argued with the drill)
- `bt_ind_fetch` Auswahl
  - „"I was coming."“
  - „"I wasn't sure I was going to."“ → Affection willas +1 (Said straight out he wasn't sure)
  - „"I've got something on."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +team_pick (`bt_induction`)
- Rowan und 7 Anwesende bezeugen rowan_x_captains_pick („He is on the Battle Team as the captain's pick; Coach Delgado pinned …“) (`bt_induction`)
- lernt willas kennen (Willas Tann) (`bt_induction`)
- lernt kenji kennen (Kenji Watanabe) (`bt_induction`)
- lernt saoirse kennen (Saoirse Flynn) (`bt_induction`)
- lernt priya kennen (Priya Raman) (`bt_induction`)
- Rowan erfährt dom_x_page_on_rowan („He has a one-page sheet on Rowan, as on every first-year who plays a ranked game, and wan…“) (`bt_induction`)
- Rowan erfährt priya_x_challenge_declined („She has asked three times to challenge Willas Tann for his seat; each time the captain de…“) (`bt_induction`)
- lernt willas kennen (Willas Tann) (`bt_ind_fetch`)
- Rowan erfährt willas_x_made_sure („When Rowan did not turn up to his first practice on his own, Willas came and fetched him:…“) (`bt_ind_fetch`)

**Figuren (Anzahl Redezeilen):** rox (11), willas (7), saoirse (6), lilia (4), kenji (2), priya (2), dom (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `team_pick` → `fd_sign` (Tag 26, „Anmeldung an den hinteren Tischen“), `fd_walk` (Tag 26, „Heimweg mit Nathan“), Freetime willas, Logik in 42c-sunny-route.js, Logik in 55e-captains-choice.js, Logik in 93-talk-g1.js, +4
<!-- GEN:END -->
