---
id: talk_sunny_advice
title: Sunny gibt Rat
day: 9
time: 
block: 
strand: side
duty: optional
thread: romance
covers: [talk_sunny_advice]
status: neu
---

# Sunny gibt Rat

## Kurzfassung
Rowan fragt Sunny ernsthaft um Rat zu einem Matchup. Sie rät „Storm waits; go first, go hard“ – und merkt erst danach, dass sie jemand gefragt hat, was sie *denkt*.

## Festgelegt
- Option in Sunnys Gesprächshülle (`STORY.talkExtra`), ab Tag 9, Stufe Friendly, einmalig.
- Rat angenommen → `sunny_advice_taken` (+1, NOTE); in `sunny_stand` nennt sie es als Grund, warum sie ihn mag. „Just a lifeguard“ → `sunny_dislike_1`, −1.
- Teil des Aufbaus zur späten Sunny-Route (Spielgestalter 9.12.2026: subtil, aber vorhanden).

## Ton
Leicht und sportlich; ein kurzer ernster Moment, den sie sofort weglacht.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~193 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `talk_sunny_advice` — 42c-sunny-route.js:94 · ~193 Wörter

**Auslöser:**
- aufgerufen von `talkw_sunny_post_placement` in Freetime sunny
- aufgerufen von `talkw_sunny_evening1` in Freetime sunny
- aufgerufen von `talkw_sunny_day2` in Freetime sunny
- aufgerufen von `talkw_sunny_day2@rare_lobby` in Freetime sunny
- aufgerufen von `talkw_sunny_classes` in Freetime sunny
- aufgerufen von `talkw_sunny_club_fair` in Freetime sunny
- aufgerufen von `talkw_sunny_bonfire` in Freetime sunny
- aufgerufen von `talkw_sunny_town` in Freetime sunny
- aufgerufen von `talkw_sunny_beach` in Freetime sunny
- aufgerufen von `talkw_sunny_week2` in Freetime sunny
- aufgerufen von `talkw_eve_sunny_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_sunny_evening1` in Freetime eve
- aufgerufen von `talkw_eve_sunny_day2` in Freetime eve
- aufgerufen von `talkw_eve_sunny_classes` in Freetime eve
- aufgerufen von `talkw_eve_sunny_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_sunny_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_sunny_town` in Freetime eve
- aufgerufen von `talkw_eve_sunny_beach` in Freetime eve
- aufgerufen von `talkw_eve_sunny_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_sunny` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn !met_sunny]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sunny]; +5

**Entscheidungen des Spielers:**
- Auswahl
  - „"Then I'll play it your way."“ → +sunny_advice_taken; Notiz sunny: „Gave Rowan advice on a matchup: against waiters, go first and go hard. He said he would p…“; Affection sunny +1 (Asked what I think, and used it)
  - „"Against you I'll wait, then."“
  - „"Bit much deck theory for a lifeguard."“ → Rowan erfährt sunny_dislike_1 („Being called 'just' the lifeguard or the fun one“); Affection sunny -1 (Called me just the lifeguard)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- sunny erfährt von Rowan rowan_deck („Plays Gather That Storm!.“)
- Rowan erfährt sunny_like_3 („Being asked her opinion and having it used“)

**Figuren (Anzahl Redezeilen):** sunny (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `sunny_advice_taken` → `sunny_stand` (Tag 20, „Where do I stand“), `q_sunny_lesson` (Tag 9–66, „Forty Seconds 0 – Baylees Schwimmstunde“), Logik in 71-q-sunny.js, Logik in 93-talk-g3.js
<!-- GEN:END -->
