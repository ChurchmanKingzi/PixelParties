---
id: q_branden_plan
title: Under Sixteen III – The Six O'Clock Ding
day: 10-90
time: "16:15"
block: Nachmittag / Rare Hall
strand: side
duty: skippable
thread: quest-branden
covers: [q_branden_plan, q_branden_bench, q_branden_six, q_branden_told]
status: neu
---

# Under Sixteen III – The Six O'Clock Ding

## Kurzfassung
Am Streichtag sitzt Branden auf der Bank unter der Laterne vor der Rare Hall und kippt einen Socken aus: vier Küchenwecker (Henne eine Stunde, Tomate 45, Rakete 30, Ei 15 Minuten), vier Verstecke in der Halle und ein Heftblatt mit Annis Fahrplan. Um Punkt sechs sollen alle vier klingeln, wenn alle zum Abendessen herunterkommen. Rowan ist der Zeitnehmer; Branden darf nicht hinein, Anni kennt sein Gesicht. Um sechs die Auswertung und die Lehre: „You knew when Anni does her thing, so you were where she WASN'T. That's what the big kids do to ME.“

## Festgelegt
- Branden ruft, sobald Rowan am Tor ist (16:15–17:44), oder man spricht ihn an der Bank an; ab 17:45 ist es zu spät („Even the EGG can't make six from here. Ancient people are SLOW.“, gilt als verpasst, Erinnerung dann „You came at nearly SIX.“). Knobelei als geschlossenes Modul `71-q-branden-ding.js` (`STORY.ding`): Wecker klingeln nur voll aufgezogen; nicht jeder passt überall hin (Henne nur unter die Karaoke-Abdeckung); ein Versteck je Wecker. Pünktlich heißt 17:58–18:02. Einzige Lösung: Henne 17:00 Karaoke, Tomate 17:15 Schild, Rakete 17:30 Keksdose („cookie tin“, ONE EACH auf dem Deckel), Ei 17:45 Briefkasten. Die Fundstellen sind Stellen auf der Karte `gate__0` (per Mausklick erreichbar, im Gegenlesen geprüft); die Wecker selbst haben kein Sprite (versteckt ist versteckt).
- Annis Werktagsrunde (OPEN O-178): 17:00 Lobby-Brett, 17:15 oben (Brett und Ligatafel), 17:30 unten am Dorm-Schild, 17:45 weg. Wer im selben Raum wie Anni einen Wecker aufzieht, wird erwischt (`ding_caught`, ihre Vorstellung nur, wenn Rowan sie noch nicht kennt): Anni nimmt ihn mit, notiert nichts („I am not noting this. I am telling you.“), Fakt `anni_x_checks_branden_door`. Erwischt werden ist kein Scheitern.
- Warten bis zur nächsten Viertelstunde am niedrigen Tisch in der Lobby-Ecke (das Sofa ist seit Kartenrunde 8 weg; O-312) oder am Fenster des Gemeinschaftsraums; ein zu früh gezogener Wecker klingelt allein (`ding_lone`, nur wenn Rowan in der Halle ist, bis drei Minuten danach). Anni auf ihrer Runde spricht außerhalb des Streichs ihr gewöhnliches Gespräch, am Streichtag die kurze Szene `ding_anni`.
- Um sechs (`q_branden_six`, 18:00–18:44 in oder vor der Halle): Anzahl pünktlicher Wecker 4 → +2 („TIMEKEEPER!“ nach `branden_prank_buddy`), 2–3 → +1, 1 und 0 tröstet er sich selbst („That's DATA.“). Ab zwei pünktlichen: „That's called SIGNING it.“ (B. SUNFLOWER steht unten auf jedem Wecker; die Rare Hall bringt sie zurück). Gehört hat Rowan das Klingeln nur, wenn er um sechs (bis 18:02) in oder vor der Halle war; ein zu spät gezogener Wecker klingelt dann einzeln nach, aber nur bis Viertel vor sieben (danach ist Branden auf dem Heimweg, er muss um sieben drinnen sein). Wer um sechs nicht da war, hört es an der Bank (aus der Halle geht Rowan erst hinaus) oder am nächsten Tag (`q_branden_told`, dann bekommt Branden zuerst seine Socke zurück). Danach läuft er mit der Socke zum Tower. Stufe 4.
- Verpasster Streich (gar nichts aufgezogen): einmal auf den nächsten Werktag verlegt („"When's the… thing?"“), beim zweiten Mal fällt er aus (`q_branden_ding_off`), die Quest läuft weiter (OPEN O-182). Den verlegten Tag zeigt der Kalender erst, wenn Branden ihn genannt hat („About the… thing.“).

## Ton
Kinderstreich mit Stoppuhr-Ernst. In der Halle Zeitdruck und Annis Korrektheit, draußen Branden auf seinen Händen. Am Ende die Einsicht, ausgesprochen von einem Zehnjährigen, der sie selbst gerade erst versteht.

## Offene Fäden
- Partie 3 (q_branden_game3).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~1147 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_branden_plan` — 71-q-branden.js:302 · ~364 Wörter
- `q_branden_bench` — 71-q-branden.js:333 · ~59 Wörter
- `q_branden_six` — 71-q-branden.js:363 · ~548 Wörter
- `q_branden_told` — 71-q-branden.js:411 · ~176 Wörter

**Auslöser:**
- Ereignis `ev_q_branden_call` → `q_branden_plan` 16:15–17:44, wiederholbar
- Ereignis `ev_q_branden_six` → `q_branden_six` 18:00–18:44, wiederholbar
- aufgerufen von `talkw_branden_evening1` in Freetime branden
- aufgerufen von `talkw_branden_day2` in Freetime branden
- aufgerufen von `talkw_branden_day2@student_lounge` in Freetime branden
- aufgerufen von `talkw_branden_day2@spectral_lobby` in Freetime branden
- aufgerufen von `talkw_branden_classes` in Freetime branden
- aufgerufen von `talkw_branden_club_fair` in Freetime branden
- aufgerufen von `talkw_branden_bonfire` in Freetime branden
- aufgerufen von `talkw_branden_town` in Freetime branden
- aufgerufen von `talkw_branden_beach` in Freetime branden
- aufgerufen von `talkw_branden_week2` in Freetime branden
- aufgerufen von `talkw_branden_tod` in Freetime branden

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `branden_prank_buddy` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht met_branden › Option „"All right. Rowan, timekeeper. I'll …]

**Entscheidungen des Spielers:**
- `q_branden_plan` Auswahl
  - „"Why six?"“
  - „"Which one goes where?"“
  - „Take the sock.“
- `q_branden_bench` Auswahl
  - „Read his timetable again.“
  - „"Going."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt branden_x_timers („He owns four kitchen timers, a china hen (an hour), a red tomato (forty-five minutes), a …“) (`q_branden_plan`)
- ding_arm  (`q_branden_plan`)
- Rowan erfährt branden_x_six_oclock_ding („The Six O'Clock Ding: his plan to hide his four kitchen timers round the Rare Hall so tha…“) (`q_branden_plan`)
- Notiz branden: „The Six O'Clock Ding: four kitchen timers hidden round the Rare Hall, all to ring at six …“ (`q_branden_plan`)
- set q_branden_slow — wenn !f(s) (`q_branden_bench`)
- set q_branden_heard (`q_branden_six`)
- set q_branden_where (`q_branden_six`)
- ding_settle  (`q_branden_six`)
- time_set  — wenn nicht !f(s) (`q_branden_six`)
- Affection branden +2 (The Six O'Clock Ding: all four at once) — wenn nicht !f(s) › wenn ON(s) === 4 (`q_branden_six`)
- Affection branden +1 (The Six O'Clock Ding) — wenn nicht !f(s) › wenn ON(s) === 2 || ON(s) === 3 (`q_branden_six`)
- Rowan erfährt anni_x_checks_branden_door („She checks Branden's corridor in the Spectral Tower at ten every night, whether anybody a…“) — wenn nicht !f(s) › wenn OF("caught")(s).length > 0 (`q_branden_six`)
- +q_branden_told (`q_branden_six`)
- Notiz branden: „After the Six O'Clock Ding: 'You knew when Anni does her thing, so you were where she was…“ (`q_branden_six`)
- ding_settle  (`q_branden_told`)
- Affection branden -1 (Didn't hide the timers) — wenn !DG || !DG.any(s) (`q_branden_told`)
- Affection branden +1 (The Six O'Clock Ding) — wenn ON(s) >= 2 (`q_branden_told`)
- +q_branden_told (`q_branden_told`)

**Figuren (Anzahl Redezeilen):** branden (43)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_branden_told` → `q_branden_game3` (Tag 11–104, „Under Sixteen IV – Sechs, und er sieht es kommen“), Logik in 71-q-branden.js
<!-- GEN:END -->
