---
id: q_sunny_abel
title: Forty Seconds II – Abels Beiboot
day: 14-73
time: "06:00"
block: Morgen
strand: side
duty: skippable
thread: quest-sunny
covers: [q_sunny_abel]
status: neu
---

# Forty Seconds II – Abels Beiboot

## Kurzfassung
Sonntag um sechs im Hafen: Captain Stroud leiht an seinem freien Tag das Beiboot der Second Chance („I'll not lend her to a man who can't hold a line.“), lässt Rowan zur grünen Boje rudern und erklärt vier Regeln. Sunny schwimmt eine Länge zur Probe, Rowan rudert sie zum Bootshaus-Slip.

## Festgelegt
- Abels Regeln (Fakt `abel_x_escort_rules`): 1. auf ihrer Atemseite bleiben (rechts); 2. nie vor ihr (Kielwasser); 3. beim Ebbstrom läuft es vor Mulligan Point seewärts, innen an der Boje vorbei zielen; 4. Armzeichen: Arm hoch = auf Kurs, Arm zur Seite = dorthin, Arme über dem Kopf gekreuzt = stopp, zum Boot.
- „Eyes on the stern“ / „Show me first?“ → `q_sunny_line_good`, Abel +1; neben ihr auf Schulterhöhe → `q_sunny_side_good` (hilft im Rennen).
- Abel rät, die Strömung aus einer Gezeitentafel zu holen („somebody up at that school will have a tide table and the patience for it“); Sunny nennt Noor (wenn Rowan sie kennt). Das ist der einzige Wink auf `q_sunny_noor`.
- Das Beiboot bleibt bis zum Rennen am Bootshaus-Slip. Verpasst Rowan den Sonntag, rücken Stunde und Rennen eine Woche weiter (Rennen nie Tag 27: aus Tag 20 wird Tag 34); der zweite verpasste Termin (Sonntag oder Rennen) beendet die Quest ohne ihn (`q_sunny_lapsed`, `QUEST.fail`; Sunny erzählt es auf „About the crossing…“). Nach dem ersten verpassten Sonntag (`q_sunny_l_missed`) bietet Sunny „Sorry about Sunday.“ an: Abel stand bis halb sieben am Kai, der neue Termin („he'll say it the once“; Visitor: „There is time.“). Danach Stufe 2.
- Visitor-Fassung: Sunny wartet, bis Abel fertig gezählt hat (die eine Kleinigkeit), und geht danach ohne Eile, nicht im Laufschritt.

## Ton
Abels ruhige Inselmundart, Zählen, Geduld; ein Ruderunterricht ohne Drama.

## Offene Fäden
- Erstes Training am Montag danach (eine Woche, Mo–Fr).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~728 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_sunny_abel` — 71-q-sunny.js:293 · ~728 Wörter

**Auslöser:**
- Ereignis `ev_q_sunny_abel` → `q_sunny_abel` 05:30–06:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_sunny_cant_row` ← `q_sunny_start` (Tag 9–66, „Forty Seconds I – Nass beim Frühstück“) [Option „"I can't row."“]

**Entscheidungen des Spielers:**
- Auswahl
  - „Fix your eyes on the stern and the quay behind it, and pull even.“ → +q_sunny_line_good; Affection abel +1 (Held a line)
  - „Pull as hard as you can, and get it over with.“
  - „"Show me first?"“ → +q_sunny_line_good; Affection abel +1 (Asked before he tried)
- Auswahl
  - „Stay on her right, a boat's length off, level with her shoulders.“ → +q_sunny_side_good
  - „Row a little ahead of her, so she can follow you.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt abel kennen (Captain Abel Stroud) — wenn !f(s)
- Rowan erfährt abel_x_escort_rules („He lent the ferry's tender for Sunny's crossing on his day off and taught Rowan to escort…“)
- Notiz abel: „Lent you the ferry's tender for Sunny's crossing, on his day off, and taught you to escor…“
- set q_sunny_L
- set q_sunny_R
- set q_sunny_t_prev

**Figuren (Anzahl Redezeilen):** abel (17), sunny (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_sunny_side_good` → `q_sunny_race` (Tag 20–80, „Forty Seconds IV – Die Bay Crossing“)
<!-- GEN:END -->
