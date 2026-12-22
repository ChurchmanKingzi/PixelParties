---
id: q_tobias_form
title: Keeley XI – Ein Schlüssel in der Tasche
day: 22-93
time: 
block: Campus
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_form, q_tobias_lapsed_talk, q_tobias_cold_talk, q_tobias_leo_pryor]
status: neu
---

# Keeley XI – Ein Schlüssel in der Tasche

## Kurzfassung
Sind Post und Leo erledigt, findet Rowan in der Jackentasche neben seinen Münzen einen kleinen Messingschlüssel: den zu Enzos Kassette. Ende der Quest. Daneben die Nachklänge bei Verfall und nach dem Pryor-Weg.

## Festgelegt
- Ereignis `ev_q_tobias_form` auf dem Campus, frühestens 90 Minuten nach dem letzten der beiden Schritte; Gegenstand „Key to Enzo's Cash Box“, `QUEST.finish` (Skill „Light Fingers“).
- Verfall (Nell-Abend zweimal verpasst): `QUEST.fail`, Tobias erzählt es (`q_tobias_lapsed_talk`), zahlt das Darlehen zurück und nimmt Leos Murmel mit.
- Pryor-Weg: eine Woche nur ein Nicken (`q_tobias_cold_talk`); das Darlehen gibt er trotzdem zurück. Ist der Posttag vorbei, sagt er einmal, dass Keeleys Geld weg ist. Ab dem zweiten Tag danach erzählen Leo und Luz beim Ansprechen einmal, dass das Deck mit Formular zurückkam; Nell sitzt nicht mehr auf der Mauer (`q_tobias_leo_pryor`).

## Ton
Ein stiller Witz am Ende, ohne Wort von Tobias.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~337 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_form` — 71-q-tobias.js:931 · ~66 Wörter
- `q_tobias_lapsed_talk` — 71-q-tobias.js:980 · ~83 Wörter
- `q_tobias_cold_talk` — 71-q-tobias.js:993 · ~57 Wörter
- `q_tobias_leo_pryor` — 71-q-tobias.js:1005 · ~131 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_form` → `q_tobias_form` 08:00–22:30
- aufgerufen von `talkw_tobias_post_placement` in Freetime tobias
- aufgerufen von `talkw_tobias_evening1` in Freetime tobias
- aufgerufen von `talkw_tobias_day2` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@quad` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@cafeteria` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@gym` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@boathouse` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@harbor` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@commons_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_classes` in Freetime tobias
- aufgerufen von `talkw_tobias_club_fair` in Freetime tobias
- aufgerufen von `talkw_tobias_bonfire` in Freetime tobias
- aufgerufen von `talkw_tobias_town` in Freetime tobias
- aufgerufen von `talkw_tobias_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_week2` in Freetime tobias
- aufgerufen von `talkw_tobias_tod` in Freetime tobias
- aufgerufen von `talkw_eve_tobias_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_tobias_evening1` in Freetime eve
- aufgerufen von `talkw_eve_tobias_day2` in Freetime eve
- aufgerufen von `talkw_eve_tobias_classes` in Freetime eve
- aufgerufen von `talkw_eve_tobias_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_tobias_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_tobias_town` in Freetime eve
- aufgerufen von `talkw_eve_tobias_beach` in Freetime eve
- … und 4 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_tobias_c_stair` ← `q_tobias_trail` (Tag 19–76, „Keeley V – Wo das Deck hinging“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_tobias_form (`q_tobias_form`)
- Rowan erfährt tobias_x_q_key („After Enzo's ledger was handed in, the key to Enzo's cash box turned up in Rowan's pocket…“) (`q_tobias_form`)
- +q_tobias_loan_back — wenn !!((s.vars || {}).q_tobias_loan) && !(s.flags || {}).q_tobias_loan_back (`q_tobias_lapsed_talk`)
- +q_tobias_lapsed_told (`q_tobias_lapsed_talk`)
- +q_tobias_cold_said — wenn V(s, "q_tobias_post") === "alone" && D(s, "P") && s.day > D(s, "P") (`q_tobias_cold_talk`)
- +q_tobias_loan_back — wenn !!((s.vars || {}).q_tobias_loan) && !(s.flags || {}).q_tobias_loan_back (`q_tobias_cold_talk`)
- +q_tobias_leo_pryor (`q_tobias_leo_pryor`)

**Figuren (Anzahl Redezeilen):** tobias (6), leo (3), luz (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_tobias_form` → `q_tobias_leo_back` (Tag 21–92, „Keeley IX – LEO in Filzstift“), `q_tobias_post` (Tag 21–80, „Keeley X – For the trip. Go on. — T.“), Logik in 71-q-tobias.js
- `q_tobias_loan_back` → Logik in 71-q-tobias.js
- `q_tobias_leo_pryor` → `q_tobias_leo_back` (Tag 21–92, „Keeley IX – LEO in Filzstift“)
<!-- GEN:END -->
