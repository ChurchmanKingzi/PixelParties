---
id: talk_sunny_brochure
title: Das Gesicht für die Broschüre
day: 12
time: 
block: 
strand: side
duty: optional
thread: romance
covers: [talk_sunny_brochure]
status: neu
---

# Das Gesicht für die Broschüre

## Kurzfassung
Rowan fragt, warum die Akademie Sunny wollte. Offizielle Antwort: Stipendium; echte: „a lifeguard and a face for the brochure“. Die zweite Frage – was *sie* wollte – hat ihr noch niemand gestellt.

## Festgelegt
- Option in Sunnys Gesprächshülle, ab Tag 12, Stufe Friend, einmalig; Fakt `sunny_x_brochure`.
- „And what did you want?“ → `sunny_asked_want` (+2): „A pool that wasn't home. Long story.“ Das Geheimnis (Labrum, die Spiele) bleibt zu.
- Kompliment ans Gesicht → −1.

## Ton
Heiter an der Oberfläche, darunter ein Spalt, der sich sofort wieder schließt.

## Offene Fäden
- Ihr Geheimnis (die Spiele, die nie kamen) später.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~152 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `talk_sunny_brochure` — 42c-sunny-route.js:116 · ~152 Wörter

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
  - „"And what did you want?"“ → +sunny_asked_want; Notiz sunny: „Says the Academy wanted 'a lifeguard and a face for the brochure'. When Rowan asked what …“; Affection sunny +2 (Asked what I wanted)
  - „"Well, it's a good face for a brochure."“ → Affection sunny -1 (Talked about the face)
  - „Say nothing. Let her go on.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sunny_x_brochure („She says the Academy wanted 'a lifeguard and a face for the brochure' when it gave her th…“)

**Figuren (Anzahl Redezeilen):** sunny (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `sunny_asked_want` → `sunny_stand` (Tag 20, „Where do I stand“)
<!-- GEN:END -->
