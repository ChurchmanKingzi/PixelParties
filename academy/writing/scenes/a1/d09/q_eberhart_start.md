---
id: q_eberhart_start
title: The Regimen I – Das Blatt
day: 9-60
time: "14:00"
block: Nachmittag / Gymnasium
strand: side
duty: skippable
thread: quest-eberhart
covers: [q_eberhart_start]
status: neu
---

# The Regimen I – Das Blatt

## Kurzfassung
Nachmittags in der Halle räumt Eberhart die Hantelscheiben nach Größe ein. Er hat Rowan viermal spielen sehen, ohne dass Rowan es merkte („One is not meant to.“): „In the second hour you play like a man who would like to sit down.“ Dann faltet er ein getipptes Blatt auf (THE REGIMEN · Rowans Nachname und Initiale): sieben Morgen um fünf in der Halle, zehn Minuten Mischen unter seinen Augen, dann ein Duell „mit Gewichten“, eine Zusatz-Action auf seiner Seite in jeder Runde. „In earnest, nobody will have it. Then it will feel light.“

## Festgelegt
- Start der Quest „The Regimen“ (70-quests.js): 50 Zuneigung, Ereignis 14:00–17:30 in der Halle (Eberhart laut Tagesplan dort), Tag 9–60 (wie die übrigen Quests der Gruppe 1), nicht an Tag 12, 19, 20, 23, 26, 27, 47 (20: Eberhart spielt nachmittags im Cup-Viertelfinale). `QUEST.begin`, Stufe 1 für die ganze Serie.
- Morgen I ist der nächste Tag, der kein Ruhetag ist (Ruhetage 12, 19, 20, 23, 26, 27, 47 stehen als REST auf dem Blatt und zählen nicht als verpasst; OPEN O-192). Er nennt Wochentag und „Five o'clock. Not one minute past.“
- Auf dem Blatt unten, doppelt unterstrichen: „A MORNING MISSED, THE SHEET BEGINS AGAIN AT I.“ Das Blatt behält Eberhart und trägt jeden Morgen das Ergebnis mit Bleistift ein.
- Die Halle ist vor sieben zu und gehört ab sechs dem Battle Team (Kanon 93-talk-g3.js); für die sieben Morgen hat er von Coach Delgado den Schlüssel von fünf bis sechs, schriftlich erbeten („She gave it to me without looking up.“). Hat Rowan seinen Satz aus Woche 2 gehört (`eberhart_x_harder_regimen`: „Before seven the gym is the Battle Team's“), sagt Rowan es so, und Eberhart berichtigt sich selbst („I said it. It was not exact.“: ab sechs gehört sie dem Team, von fünf bis sechs niemandem). Fakten `eberhart_x_weights`, `eberhart_x_gym_key` (OPEN O-191).
- Zuneigung: „…That's fair.“ +1, „Why are you doing this for me?“ +1, „Five. I'll be there.“ +1. Notiz zu Eberhart (der Plan).
- Ab jetzt steht der nächste Morgen im Kalender („Eberhart, 5 a.m.“, Gymnasium); sonst erinnert nur Eberhart im Gespräch („\"Five o'clock?\"“). Kein Questlog.

## Ton
Förmlich, exakt, trocken; Kritik als Dienst, nicht als Kränkung („It is exact. Harsh is something else.“). Eberhart trägt die Szene, Rowan reagiert.

## Offene Fäden
- Die sieben Morgen (q_eberhart_dawn, q_eberhart_mornings), der Kampf (q_eberhart_bout).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~510 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_eberhart_start` — 71-q-eberhart.js:246 · ~510 Wörter

**Auslöser:**
- Ereignis `ev_q_eberhart_start` → `q_eberhart_start` 14:00–17:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `eberhart_x_harder_regimen` („Coach Delgado gave him a harder regimen without his asking; he does i…“) ← `q_eberhart_mornings` (Tag 10–95, „The Regimen III – Sechs Morgen (fünf mit Gewichten)“); Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"That's a bit harsh."“
  - „"…That's fair."“ → Affection eberhart +1 (Took the criticism)
  - „Wait for the rest.“
- Auswahl
  - „"An extra Action every turn? That's not fair."“
  - „"You said the gym was the Battle Team's before seven."“ (nur wenn KNOWS(s, "eberhart_x_harder_regimen")) → +q_eberhart_key_told
  - „"The gym's shut before seven."“ (nur wenn !KNOWS(s, "eberhart_x_harder_regimen")) → +q_eberhart_key_told
  - „"Why are you doing this for me?"“ → Affection eberhart +1 (Asked why)
- Auswahl
  - „"Five. I'll be there."“ → Affection eberhart +1 (Said yes to five)
  - „"Can I think about it?"“
  - „"Five in the afternoon would be nicer."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt eberhart_x_weights („He trains 'with weights': against more than one will meet in earnest, so that the real th…“)
- Rowan erfährt eberhart_x_gym_key („For your seven mornings he asked Coach Delgado in writing for the gym key from five to si…“)
- set q_eberhart_p1
- Notiz eberhart: „Wrote you a regimen: seven mornings at five in the gym, ten minutes' shuffling while he w…“

**Figuren (Anzahl Redezeilen):** eberhart (17)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
