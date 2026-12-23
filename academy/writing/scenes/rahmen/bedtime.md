---
id: bedtime
title: Schlafenszeit
day: rahmen
time: 
block: Nacht
strand: frame
duty: mandatory
covers: [bedtime]
status: neu
---

# Schlafenszeit

## Kurzfassung
Zwischen Abendende und „You sleep“ (ab der zweiten Nacht, von `sleep` gerufen): Rowan geht heim nach Bungalow 7, Baylee ist ab 22 Uhr „useless“, Nathan redet noch über höchstens ein Thema, ein, zwei Gedanken zum Tag, Licht aus. Geschlossenes Modul `45b-bedtime.js` (Spielgestalter 8.12.2026).

## Festgelegt
- Heimweg nur, wenn Rowan nicht schon in Bungalow 7 ist; Wortlaut nach Ort (Freyas Stufen, die Reihe, übrige Commons, Campus/anderswo), nach Mitternacht dunkler. Die Bühne wird geräumt.
- Baylee ab 22 Uhr liegend, höchstens ein Wort oder Schlafreden; davor „Night.“
- Nathan nur wach (laut `STORY.evening.phase` bzw. Tagesplan, vor 23:45): höchstens EIN Thema je Nacht, jedes einmal (Flags `bt_n_<k>`): Freyas Veranda, die Rallye, erster Ranked-Sieg bzw. erste Niederlage, sonst jeden zweiten Abend eine Alltagsszene (Notizbuch, Handtuch, „Best thing today“, seine Mutter). Schläft er, schnarcht er.
- Pointen (klemmende Tür, Baylee als Möbel, Kettensäge, „Night, fan“) fallen je einmal (`vars.bt_1_<k>`), danach wechseln kurze, neutrale Fassungen nach Tag.
- Rückblick: höchstens zwei Gedanken nach Gewicht (Freya, Rallye, Ranked, neue Bekannte, Münzen höchstens einmal in sieben Tagen); ohne Anlass nur jeden zweiten Abend ein ruhiger Gedanke; `STORY.bedtime.wake` merkt morgens den Vergleichsstand.

## Ton
Leise, gemütlich, ein Abklingen des Tages; Nathan trägt, Baylee ist Geräusch.

## Offene Fäden
- Visitor-Läufe ab Tag 27: Nathan bleibt vor Rowan gewöhnlich und fröhlich (Bibel HOSTS._common.victims); seine Notizbuch-Zeilen über den Krater gehören nicht in diese Abendgespräche.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1262 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bedtime` — 45b-bedtime.js:127 · ~1262 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `freya_water` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]

**Entscheidungen des Spielers:**
- Auswahl [wenn TOPIC(s) === k]
  - „"That was me. On the step. With Freya."“ → +bt_nathan_porch_told; Affection nathan +1 (Told him the truth)
  - „"Couldn't tell you. I was out walking."“
- Auswahl [wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn TOPIC(s) === k]
  - „"You checked?"“ → Affection nathan +1 (Let him be proud)
  - „"It was close. I got lucky."“
- Auswahl [wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn …]
  - „"I'll get them next time."“
  - „"I don't want to talk about it."“ → Affection nathan +1 (He let it be)
- Auswahl [wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn …]
  - „"Read me the rest."“ → Rowan erfährt nathan_like_4 („Anyone who listens to the evidence notebook“); Affection nathan +1 (Listened to the notebook)
  - „"Night, Nathan."“
- Auswahl [wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn …]
  - „Throw it back at him.“ → Affection nathan +1 (Towel fight)
  - „Hang it over the end of his bunk.“
- Auswahl [wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn …]
  - „"The food."“
  - „"Honestly? Right now."“ → Affection nathan +1 (Best thing: right now)
  - „"Ask me tomorrow."“
- Auswahl [wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn …]
  - „"Thanks. I'll keep it."“ → Affection nathan +1 (Kept his mom's saying)
  - „"What if you are angry?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt baylee_8 („He talks in his sleep, in full, clear sentences, mostly to cows.“) — wenn BAYLEE_IN(s) && !BAYLEE_UP(s) && !LATE(s) && !V(s).bt_1_daisy && TODAY(s) % 3 === 1
- +bt_n_porch — wenn TOPIC(s) === k
- +bt_n_rally — wenn nicht TOPIC(s) === k › wenn TOPIC(s) === k
- +bt_n_rkw — wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn TOPIC(s) === k
- +bt_n_rkl — wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn TOPIC(s) === k
- +bt_n_notebook — wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k…
- +bt_n_towel — wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k…
- Rowan erfährt nathan_2 („He snores, leaves wet towels on other people's beds and eats in his.“) — wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k…
- +bt_n_best — wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k…
- +bt_n_mom — wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k…

**Figuren (Anzahl Redezeilen):** nathan (39), baylee (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bt_n_porch` → Logik in 45b-bedtime.js
- `bt_n_rally` → Logik in 45b-bedtime.js
- `bt_n_rkw` → Logik in 45b-bedtime.js
- `bt_n_rkl` → Logik in 45b-bedtime.js
<!-- GEN:END -->
