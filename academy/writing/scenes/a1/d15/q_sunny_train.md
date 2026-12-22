---
id: q_sunny_train
title: Forty Seconds III – Trainingsmorgen
day: 15-80
time: "05:30"
block: Morgen
strand: side
duty: skippable
thread: quest-sunny
covers: [q_sunny_train]
status: neu
---

# Forty Seconds III – Trainingsmorgen

## Kurzfassung
Eine Woche: fünf Morgen (Mo–Fr zwischen Bootsstunde und Rennen; O-150) um halb sechs am Bootshaus-Slip: Sunny schwimmt Längen (Slip-Boje zu den Moorings und zurück), Rowan rudert auf ihrer rechten Seite und stoppt die Zeit. Jeden Morgen sieht er etwas und entscheidet, was er sagt.

## Festgelegt
- Morgen 1: Sunny gibt Rowan ihre Stoppuhr („Mine since I was twelve… Don't drop it in, and don't round.“), Split 5:21; „About five ten“ ist eine „Freddie number“ (−1).
- Morgen 2: der Haken in der rechten Schulter (Hand kommt kurz). Sagt Rowan, WAS er sieht („Your right hand's coming in short. Third length running. Out.“), ist sie wütend (−1), steigt aber aus und ist am nächsten Morgen „Clean.“ (+2). „Keep going“ oder bloße Sorge („Worry's free, mate. The watch isn't.“) verschlimmert die Schulter (verdeckt `vars.q_sunny_sh`).
- Morgen 3 (Mittwoch): sie will zu viel; die Zahlenliste (5:02, 5:06, 5:13) überzeugt sie. Morgen 4: Baylee am Slip mit dem Handtuch, „Fast.“, 4:58, „First time since the shoulder.“ Morgen 5 (der letzte vor dem Rennen, Taper, zwei leichte Längen): Kabbelwasser, der Haken kommt wieder und sie atmet nur noch links (Schonung; „You noticed the breathing.“ oder `sh` +1), danach auf dem Slip „Straight answer. Can I do it?“. Damit hat die Schulter weiter drei Gelegenheiten (Morgen 2, 3, 5).
- Verdeckt `vars.q_sunny_gain` (ehrliche, genaue Zahlen, höchstens 24 Sekunden). Schulter: zwei „weiter“ = deutlich langsamer, drei = sie gibt im Rennen auf.
- `vars.q_sunny_train_day` merkt den Tag (Querverbindung e52_dawn, Akt 2).
- Der fünfte Morgen (Taper) liegt immer auf dem letzten Trainingstag vor dem Rennen; vorher höchstens vier Morgen (bei Lücken übernimmt der Taper). Rückt das Rennen (verpasster Sonntag), liegen vier Morgen in der Woche nach der Bootsstunde und der Taper am Freitag vor dem neuen Renntag.
- Visitor-Fassung (Sunny ist Wirt, bis `memories_back_sunny`): gute, menschliche Zeiten, der Haken höchstens einmal; je Morgen genau eine Kleinigkeit (wartet, bis Rowan die Zeit sagt / lacht erst am Satzende / will das Boot näher); Begrüßung, Länge, Dank und Abschluss wechseln von Morgen zu Morgen (fünf Fassungen, die letzte am Morgen vor dem Rennen: „Two easy ones.“, „Neither of you says the word Saturday.“). Nichts Übernatürliches: kein Wort über ihr Haar, kein Laufschritt-Vergleich. Rundet Rowan ab, sagt sie nur „The watch says something else.“ und wartet auf die echte Zahl.

## Ton
Graue Morgen, kaltes Wasser, kurze Sätze. Die Ehrlichkeit ist die Spannung, nicht das Wetter.

## Offene Fäden
- Das Rennen (q_sunny_race).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1835 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_sunny_train` — 71-q-sunny.js:415 · ~1835 Wörter

**Auslöser:**
- Ereignis `ev_q_sunny_train` → `q_sunny_train` 05:30–06:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_sunny_tide` ← `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“) [Option „"Sunny said you'd say that."“]; `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“) [Option „"Thank you. I'll tell her six twelve."“]
- weiß `sunny_x_times_freddie` („She times Freddie's swims, and, Freddie says, rounds down.“) ← `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht s.day ===…]
  - „"Five twenty-one."“ → $q_sunny_gain += 3; Affection sunny +1 (Told me the real number)
  - „"About five ten."“ → Affection sunny -1 (Rounded me down)
  - „"Swim the other two. I'll tell you at the end."“ → $q_sunny_gain += 1
- Auswahl [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht s.day ===…]
  - „"Your right hand's coming in short. Third length running. Out."“ → +q_sunny_clean; $q_sunny_gain += 2; Affection sunny -1 (Took me out of the water)
  - „"Keep going. You look fine."“ → $q_sunny_sh += 1
  - „"Sunny, I'm worried about your shoulder."“ → $q_sunny_sh += 1
- Auswahl [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht s.day ===…]
  - „"Five-oh-two, five-oh-six, five-thirteen. You're slower every length. That's today."“ → $q_sunny_gain += 3; Affection sunny +1 (Showed me the numbers)
  - „"Go on, then. Two more."“ → $q_sunny_sh += 1
  - „"You've done enough."“ → $q_sunny_sh += 1
- Auswahl [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht s.day ===…]
  - „"Four fifty-eight."“ → Affection sunny +1 (Said it plain)
  - „Hold the watch out so she can read it herself.“ → Affection sunny +1 (Let me read it)
- Auswahl [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht s.day ===…]
  - „"Four fifty-eight."“ → Affection sunny +1 (Said it plain)
  - „Hold the watch out so she can read it herself.“ → Affection sunny +1 (Let me read it)
- Auswahl [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny]
  - „"You're breathing left to spare it, and the right hand's short again. Out."“ → +q_sunny_clean2; $q_sunny_gain += 2; Affection sunny +1 (Noticed the breathing)
  - „"Finish the length. Nearly done."“ → $q_sunny_sh += 1
  - „"Take it easy today."“ → $q_sunny_sh += 1
- Auswahl [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny]
  - „"Yes. If you swim it the way you swam that four fifty-eight."“ (nur wenn BASE(s) - 8 <= OLD && SH(s) < 2 && TN(s) >= 4) → $q_sunny_gain += 2; Affection sunny +1 (Gave me a real answer)
  - „"Yes. If you swim it like the good lengths, not the angry ones."“ (nur wenn BASE(s) - 8 <= OLD && SH(s) < 2 && TN(s) < 4) → $q_sunny_gain += 2; Affection sunny +1 (Gave me a real answer)
  - „"Not yet. You're closer than forty. You're not under."“ (nur wenn !(BASE(s) - 8 <= OLD && SH(s) < 2)) → $q_sunny_gain += 2; Affection sunny +1 (Gave me a real answer)
  - „"Easy. You'll walk it."“ → Affection sunny -1 (Told me it was easy)
  - „"I don't know. Nobody knows till Saturday."“
- Auswahl [wenn Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny]
  - „Tell her the split, exactly.“ → $q_sunny_gain += 3
  - „Knock a few seconds off it.“
  - „Say nothing, and let her swim.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_sunny_t_day
- set q_sunny_train_day
- Affection sunny +2 (Said what he saw) — wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht s.day === LAST_SLOT(s) › wenn…
- −q_sunny_clean — wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht s.day === LAST_SLOT(s) › wenn…
- $q_sunny_gain += 5 — wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht s.day === LAST_SLOT(s) › wenn…
- Haltung sunny→baylee +1 (Came to the slip and said fast) — wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht s.day === LAST_SLOT(s) › wenn…
- $q_sunny_gain += 3 — wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny › wenn nicht s.day === LAST_SLOT(s) › wenn…
- $q_sunny_n += 1
- set q_sunny_t_prev
- Notiz sunny: „Morning training from the boathouse slip at half past five, you in the tender with her st…“

**Figuren (Anzahl Redezeilen):** sunny (43), baylee (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
