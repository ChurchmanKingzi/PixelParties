---
id: q_tobias_stand
title: Keeley IV – Zwei Sekunden am Glaskasten
day: 16-70
time: "19:00"
block: Mittwoch- oder Freitagabend / Hafen, Enzos Stand
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_stand, q_tobias_stand_told, glasscase_look]
status: neu
---

# Keeley IV – Zwei Sekunden am Glaskasten

## Kurzfassung
Im Glaskasten an Enzos Stand liegen King Trex, Qinglong und Great Vanguard Demon, auf einer Hülle ein kleines L. Enzo verkauft zwischen den Märkten per Katalog, es eilt. Rowan lenkt Enzo ab, und Tobias liest den Zettel am Klemmbrett: „N. – 3“.

## Festgelegt
- Ereignis `ev_q_tobias_stand` 19:00–21:30 am Tag SW (Ersatz SF), nur wenn Enzos Stand am Hafen steht; Tobias holt Rowan an dem Werktagabend in die Stadt (`STORY.weekday.townOpen`).
- Preise 30/25/20; Kaufen verhindert Tobias („Only a mug pays twice for one card.“).
- Hinweis `q_tobias_note` nur über die Ablenkung. Glaskasten (`glasscase_look`) rückwirkend immer da.
- Verpasst: Tobias sieht allein nach (`q_tobias_stand_told`).

## Ton
Halbstarke Ruhe, Enzo gönnerhaft charmant.

## Offene Fäden
- Spurtag `q_tobias_T` (nächster freier Samstag/Sonntag, nie ein Night-Market-Samstag: Nell-Abend und Zollhof-Nacht liegen am selben Tag).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~687 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_stand` — 71-q-tobias.js:492 · ~531 Wörter
- `q_tobias_stand_told` — 71-q-tobias.js:534 · ~52 Wörter
- `glasscase_look` — 71-q-tobias-case.js:43 · ~104 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_stand` → `q_tobias_stand` 19:00–21:30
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
- … und 2 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_tobias_stand` Auswahl
  - „Keep him talking. "What's the story with the counterfeit sleeves?"“ → +q_tobias_note; Affection enzo +1 (Let him do his joke)
  - „"Where did you get the King Trex?"“ → Affection enzo -1 (Asked where it came from); Rowan erfährt enzo_dislike_2 („Questions about provenance“)
  - „"I'll buy the King Trex." (30 Smug Coins)“ (nur wenn (s.coins || 0) >= n)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_tobias_stand (`q_tobias_stand`)
- lernt enzo kennen (Enzo Bassi) — wenn !f(s) (`q_tobias_stand`)
- +q_tobias_stand_seen (`q_tobias_stand`)
- Rowan erfährt enzo_1 („He buys cards at seventy-five percent of value.“), enzo_x_q_monsters („He had Leo's King Trex, Qinglong and Great Vanguard Demon in his glass case at thirty, tw…“) (`q_tobias_stand`)
- Affection tobias +1 (Went to look with him) (`q_tobias_stand`)
- Rowan erfährt enzo_x_q_monsters („He had Leo's King Trex, Qinglong and Great Vanguard Demon in his glass case at thirty, tw…“) (`q_tobias_stand_told`)
- +q_tobias_stand_told (`q_tobias_stand_told`)
- +glasscase_seen (`glasscase_look`)

**Figuren (Anzahl Redezeilen):** tobias (10), enzo (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
