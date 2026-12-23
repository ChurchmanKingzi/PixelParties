---
id: q_sunny_race
title: Forty Seconds IV – Die Bay Crossing
day: 20-80
time: "05:30"
block: Morgen
strand: side
duty: skippable
thread: quest-sunny
covers: [q_sunny_race]
status: neu
---

# Forty Seconds IV – Die Bay Crossing

## Kurzfassung
Samstag früh: Noor mit der Startliste am Slip, Baylee mit dem Handtuch, Saoirse barfuß auf dem Dachfirst. Rowan rudert Sunny zum Lighthouse Rock; sie schwimmt zur roten Boje vor dem Bootshaus-Slip. Rowan steuert drei Abschnitte mit dem Arm; bei zwei Dritteln fragt sie „Time?“.

## Festgelegt
- Renntag: Samstag nach der Trainingswoche, bei einem Start in Akt 1 Tag 20 (Morgen des Cup-Finales: „It's the morning of the Cup final. Down here on the slip, nobody mentions it.“; um sieben vorbei, die Auslosung ist um neun).
- Gewitter am Freitag- oder Donnerstagabend (Wetterplan 17–23 Uhr, im Abendzustand ausgewertet, O-155) → Dünung, Sunny verschiebt um eine Woche und hasst jede Stunde (`q_sunny_postponed`); Text „Last night's storm“ bzw. „Thursday's storm is two nights gone“; Noor rechnet neu (sechs Minuten später). Wäre der Samstag danach Tag 27, rückt das Rennen auf Tag 34: „Not next Saturday; the captain wants his tender back for that one. The Saturday after. Fourteen days.“ (dann ggf. Visitor-Fassung).
- Bühne: Noor, Baylee und Saoirse bleiben am Slip; beim Wechsel zum Lighthouse Rock wird die Bühne geräumt. Visitor-Fassung: der Kreidestrich an der Tafel steht ausdrücklich „Inside the boathouse“.
- Abschnitt 1 (Landzunge): mit Noors Zeit geradeaus richtig, ohne sie Arm rechts (innen); Arm links falsch. Abschnitt 2 (Kabbelwasser): auf Schulterhöhe bleiben richtig, voraus falsch. Abschnitt 3 (Gegenlicht, weiße Boje): Arm rechts richtig.
- „Time?“: Wahrheit → letztes Drittel wie nie (−10 s, `q_sunny_truth`); „You're on it.“ (nur, wenn sie mehr als zwei Sekunden zurückliegt) → Lüge, sie liest am Ziel den Split ab, sagt nichts mehr dazu, nimmt die Uhr zurück, schreibt allein an, −3, keine Form, die Quest ist trotzdem abgeschlossen (`QUEST.finish`, Skill; O-151); „Swim.“ neutral.
- Zeit = 24:20 − Training (höchstens 24 s) + Schulter (4/10 s) − 8 s (Noors Zeit) + Steuern − 10 s (Wahrheit). Bis 23:40 → Noor schreibt an und zeichnet als Zeugin (ohne Noor Saoirse, sonst Baylee); darüber → Sunny schreibt selbst mit „+ R.“ (Initiale über `INIT`; an der Tafel „…, and after it, a little smaller: + R.“): „N seconds. Ask me again in spring.“ Beides mit Form: nasser Kuss auf die Wange an der Boje (auf der Sunny-Route ein richtiger), die Stoppuhr („Keep it. You're better at it than me.“), `QUEST.finish` (Skill Head Start).
- Schulter kaputt (drei Fehler): sie hört im letzten Drittel auf, Rowan zieht sie ins Boot, kein Tafeleintrag, Schlinge für zwei Wochen, Uhr bleibt bei Rowan, `q_sunny_ruin` (für sunny_e4), `QUEST.finish`.
- Lüge: Sunny schreibt die Zeit klein und ohne Zeugin an, auch wenn sie unter der alten Zeit liegt.
- Visitor-Fassung: dieselbe Rechnung ohne Schulter-Ende, fragt nicht, sieht ihn nur an; am Slip erst ihn, dann die Tafel; Noor zeichnet (ohne Noor Saoirse, die auch hier auf dem Dach sitzt); der Kuss eine Spur zu lang (auf der Sunny-Route ein richtiger Kuss, eine Spur zu lang); `q_sunny_v_race`.
- Verpasstes Rennen: nächster freier Samstag (nie Tag 27). Zweimal verpasst (Sonntag oder Rennen): die Quest endet ohne Rowan (`q_sunny_lapsed`, `QUEST.fail`); Abel rudert sie, 24:03, nicht angeschrieben, sie nimmt die Uhr zurück.

## Ton
Weite, stille Bucht, wenige Worte, Rowans Arm als einzige Sprache. Das Ende bleibt klein: eine Zahl an der Tafel.

## Offene Fäden
- Nach der Rückkehr der echten Sunny (Visitor-Lauf): q_sunny_feel.
- Schulter-Ende jetzt meist an Tag 20 (Schlinge für zwei Wochen): Sunnys Route-Szenen an Tag 20–25 (`sunny_stand`, `sunny_cove`, `sunny_reef`) und der Rettungsstuhl im Ambient wissen davon noch nichts (`q_sunny_ruin`). Akt 2: sunny_e4 bekommt mit `q_sunny_ruin` eine Zeile mehr.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~2112 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_sunny_race` — 71-q-sunny.js:658 · ~2112 Wörter

**Auslöser:**
- Ereignis `ev_q_sunny_race` → `q_sunny_race` 05:30–06:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_sunny_side_good` ← `q_sunny_abel` (Tag 14–73, „Forty Seconds II – Abels Beiboot“) [Option „Stay on her right, a boat's length off, level with her should…]
- `q_sunny_tide` ← `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“) [Option „"Sunny said you'd say that."“]; `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“) [Option „"Thank you. I'll tell her six twelve."“]

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht STORM_EVE(s) > 0]
  - „Arm straight up.“
  - „Arm out to the right.“
  - „Arm out to the left.“ → $q_sunny_st += 12
- Auswahl [wenn nicht STORM_EVE(s) > 0]
  - „Drop back, level with her shoulders, a boat's length off.“
  - „Pull ahead, so she can follow the boat.“ → $q_sunny_st += 9
  - „Row in close, so she can see you better.“ → $q_sunny_st += 2
- Auswahl [wenn nicht STORM_EVE(s) > 0]
  - „Tell her the number on the watch.“ → +q_sunny_truth
  - „"You're on it."“ (nur wenn DIFF(s) > 2) → +q_sunny_lied
  - „"Swim."“ (nur wenn !f(s)) → +q_sunny_swim
  - „Point at the buoy and say nothing.“ (nur wenn Q.hosted(s, ID) && !(s.flags || {}).memories_back_sunny) → +q_sunny_swim
- Auswahl [wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3]
  - „Arm out to the right.“ → $q_sunny_st += -6
  - „Arm straight up.“ → $q_sunny_st += 9
  - „Both arms crossed over your head.“ → $q_sunny_st += 6
- Auswahl [wenn nicht STORM_EVE(s) > 0 › wenn !HOSTED(s) && SH(s) >= 3]
  - „Bring the tender in alongside her and haul her in under the arms.“
  - „Get her hand onto the gunwale first, then pull her in.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt noor kennen (Noor Al-Sayed) — wenn nicht STORM_EVE(s) > 0 › wenn f.every(g => g(s))
- crossing_write  — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn nicht Q.hosted(s, ID) && !(s.flags |…
- +q_sunny_under — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn nicht Q.hosted(s, ID) && !(s.flags |…
- Affection sunny +2 (Told me the truth on the watch) — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn nicht Q.hosted(s, ID) && !(s.flags |…
- Affection sunny +2 (Was in the boat) — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn nicht Q.hosted(s, ID) && !(s.flags |…
- +q_sunny_over — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn nicht Q.hosted(s, ID) && !(s.flags |…
- Affection sunny +1 (Was in the boat) — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn nicht Q.hosted(s, ID) && !(s.flags |…
- Affection sunny -3 (Told me I was on it) — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn nicht Q.hosted(s, ID) && !(s.flags |…
- Haltung sunny→rowan -1 (Lied to me on the watch) — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn nicht Q.hosted(s, ID) && !(s.flags |…
- Notiz sunny: „Swam the bay crossing. At two-thirds she asked for the time, and you told her she was on …“ — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn nicht Q.hosted(s, ID) && !(s.flags |…
- +q_sunny_ruin — wenn nicht STORM_EVE(s) > 0 › wenn !HOSTED(s) && SH(s) >= 3
- Affection sunny +1 (Pulled me in) — wenn nicht STORM_EVE(s) > 0 › wenn !HOSTED(s) && SH(s) >= 3
- Rowan erfährt sunny_x_crossing_shoulder („Her shoulder went in the last third of the crossing; Rowan pulled her into the boat. A sl…“) — wenn nicht STORM_EVE(s) > 0 › wenn !HOSTED(s) && SH(s) >= 3
- crossing_write  — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn Q.hosted(s, ID) && !(s.flags || {}).…
- +q_sunny_v_race — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn Q.hosted(s, ID) && !(s.flags || {}).…
- +q_sunny_under — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn Q.hosted(s, ID) && !(s.flags || {}).…
- +q_sunny_over — wenn nicht STORM_EVE(s) > 0 › wenn nicht !HOSTED(s) && SH(s) >= 3 › wenn Q.hosted(s, ID) && !(s.flags || {}).…
- Rowan erfährt sunny_x_crossing_swum („She swam the Bay Crossing from Lighthouse Rock to the boathouse slip with Rowan rowing be…“) — wenn nicht STORM_EVE(s) > 0 › wenn !(s.flags || {})[k]
- Notiz sunny: „Swam the bay crossing, Lighthouse Rock to the boathouse slip, with you in the boat and he…“ — wenn nicht STORM_EVE(s) > 0 › wenn !(s.flags || {})[k]
- Notiz sunny: „Her shoulder went in the last third of the bay crossing, and you pulled her into the boat…“ — wenn nicht STORM_EVE(s) > 0 › wenn !!(s.flags || {})[k]
- +q_sunny_postponed — wenn STORM_EVE(s) > 0

**Figuren (Anzahl Redezeilen):** sunny (21), noor (3), saoirse (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_sunny_truth` → Logik in 71-q-sunny.js
- `q_sunny_v_race` → Logik in 71-q-sunny.js
- `q_sunny_postponed` → Logik in 71-q-sunny.js
<!-- GEN:END -->
