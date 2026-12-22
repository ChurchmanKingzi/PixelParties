---
id: lilia_recruit
title: "Captain's Choice: Lilia kommt zur Reihe"
day: 22-25
time: "18:30"
block: 
strand: main
duty: mandatory
thread: battle-team
covers: [lilia_recruit]
status: neu
---

# Captain's Choice: Lilia kommt zur Reihe

## Kurzfassung
Lilias erster Auftritt und der größte von Akt 1: Sie kommt allein zur Commons-Reihe (oder dorthin, wo Rowan ist), die Insel verstummt vor ihr. Sie nennt die eine Sache, die sie hergebracht hat, fragt „What were you afraid of?“ und bietet ihm ihre Captain's Choice an.

## Festgelegt
- Pflicht vor der Nacht von Tag 26 (Spielgestalter 9.12.2026); Lilia war Woche 1–3 nicht auf der Insel (Ausland, Pro-League-Tour), zurück Sonntagnacht Tag 21.
- Sie hat von Rowan durch Saoirse gehört: „Saoirse doesn't rate people. She rates you.“ (Bibel `saoirse.rowanFan`).
- Begründung je nach Auslöser (Cup, Ranked-Sieg, Top 30, sonst die Sheets); ehrliche Antwort auf ihre Frage → `lilia_e1_done` und ihr „Good.“
- Setzt `lilia_met`, `lilia_recruited`; Angebot: „I get one pick a year that doesn't go through tryouts. Captain's Choice. I've never used it.“
- Hedda zählt laut „Two full years at line one.“; Pippa, Bex, Tomi reagieren; Saoirse auf der Reling.

## Ton
Ein Wetterumschwung: das Idol für die Reihe, für EINEN Satz das echte Gesicht für Rowan.

## Offene Fäden
- Cup-Fassung läuft erst, wenn der Freshman Cup geschrieben ist und `freshman_cup_won` setzt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1891 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lilia_recruit` — 55e-captains-choice.js:107 · ~1891 Wörter

**Auslöser:**
- Ereignis `lilia_recruit` → `lilia_recruit` 17:30–21:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_saoirse` ← `bt_practice` (Tag 2, „Das Battle Team stellt sich vor“); `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_saoirse]; `bt_induction` (Tag 23–26, „Aufnahme ins Battle Team“); `sfan_spark` (Tag 2–20, „Saoirses Funke: das erste Spiel“) [wenn nicht V(s).sfan_where === k › wenn nicht V(s).sfan_where === k]; +3

**Entscheidungen des Spielers:**
- Auswahl
  - „"Being watched. Getting it wrong where people could see."“ → +lilia_e1_done; Rowan erfährt lilia_like_6 („Honest answers to her one precise question“), lilia_habit („a quiet 'Good.' when someone surprises her; it belongs to the real face, and the smile dr…“); lilia erfährt von Rowan rowan_x_told_lilia_fear („Asked by t…
  - „"Nerves. And the draw was bad."“ → Rowan erfährt lilia_dislike_3 („Excuses about luck“); Affection lilia -1 (Blamed luck and nerves)
  - „"Why do you want to know?"“
- Auswahl
  - „"Why me?"“ → Rowan erfährt lilia_x_why_rowan („She picked Rowan because she does not know how he will play next week; everybody else, sh…“)
  - „"I'll be there."“
  - „Say nothing. Nod.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt lilia kennen (Lilia Mann) — wenn nicht V(s).lilia_rc === 1
- lernt lilia kennen (Lilia Mann) — wenn V(s).lilia_rc === 1
- Rowan erfährt lilia_10 („In public she is the perfect captain: always smiling, always gracious, flawless in every …“)
- Rowan erfährt lilia_3 („She does not watch first-year matches in person: Dom writes her one page on every first-y…“) — wenn WHY(s) === k
- Rowan erfährt lilia_3 („She does not watch first-year matches in person: Dom writes her one page on every first-y…“) — wenn nicht WHY(s) === k › wenn WHY(s) === k
- Rowan erfährt lilia_x_reads_margins („She reads what nobody reads on a game sheet: the margins, where Ms. Kirishima writes down…“) — wenn nicht WHY(s) === k › wenn nicht WHY(s) === k
- Rowan erfährt lilia_x_saoirse_rates_you („She heard about Rowan from Saoirse, who talked about him on the phone to her every night …“)
- Rowan erfährt lilia_x_captains_choice („The captain has one pick a year that does not go through tryouts, Captain's Choice. She h…“), rowan_x_lilia_offer („The captain came to him herself, alone and on foot, on a weekday evening, and offered him…“)
- 7 Anwesende bezeugen rowan_x_lilia_offer („The captain came to him herself, alone and on foot, on a weekday even…“)
- +lilia_met
- +lilia_recruited

**Figuren (Anzahl Redezeilen):** lilia (27), nathan (5), bex (3), hedda (2), pippa (2), tomi (2), baylee (1), keoni (1), odalys (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `lilia_e1_done` → `bt_induction` (Tag 23–26, „Aufnahme ins Battle Team“), Logik in 55e-captains-choice.js
- `lilia_recruited` → Logik in 42c-sunny-route.js, Logik in 55e-captains-choice.js, Logik in 55j-cup-week.js, Logik in 93-talk-g2.js, Logik in 93-talk-g3.js
<!-- GEN:END -->
