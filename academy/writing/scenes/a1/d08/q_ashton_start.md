---
id: q_ashton_start
title: A Yellow Rose I – Zwölf Rosen, keine zurück
day: 8-60
time: "08:00"
block: Vormittag
strand: side
duty: skippable
thread: quest-ashton
covers: [q_ashton_start]
status: neu
---

# A Yellow Rose I – Zwölf Rosen, keine zurück

## Kurzfassung
Vormittags auf der Terrasse vor dem Café Cantrip entdornt Ashton die zwölf Rosen der Woche mit seinem kleinen Silbermesser. Inês fragt, wer ihm je eine geschenkt hat: „Nobody.“ Ashton erklärt die Farben; Gelb ist für Freunde, und die Maison führt kein Gelb. Rowan hat die Idee, nur als Gedanke.

## Festgelegt
- Start der Quest „A Yellow Rose“ (70-quests.js): 50 Zuneigung, Tag 8–60, nie Tag 19, 27, 47, an Tag 12 nicht vor zehn (OPEN O-162); Ashton laut Tagesplan auf der Café-Terrasse (91-ambient.js, 07–14 Uhr), Inês im Café; Ereignis 08:00–13:30 an der Main Street oder im Café. `QUEST.begin`, Stufe 1.
- Ashtons Wochenration: zwölf Rosen aus der Maison, entdornt mit dem Silbermesser („Thumb, blade, flick“), die Dornen in die Untertasse (`ashton_2`).
- Inês: „Twelve. Every week twelve, and every week they all go.“ – „And who gives you one, filho?“ Ashton: „Nobody, Inês. That's the beauty of being the one with the knife.“
- Farben laut Ashton: Rot zum Werben, Weiß für Entschuldigungen („which I don't make“), Rosa für die Schüchternen, Gelb für Freunde – „one can't very well buy oneself one of those“. Aurèle führt kein Gelb: „it bruises on the crossing“. Fakt `ashton_x_never_given_rose`.
- „Sit and watch him work.“ +1 (Sat with me while I did the roses).

## Ton
Leicht, Ashton im Plauderton; unter der Pointe „Nobody“ liegt sein Geheimnis (wer die Rosen verteilt, dem fällt nicht auf, dass er nie eine bekommt). Rowan sagt nichts davon laut.

## Offene Fäden
- Spuren bei Aurèle, Tinka, Ezekiel, Nell und Hedda; Knobeln bei Bray (q_ashton_bray).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~358 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ashton_start` — 71-q-ashton.js:110 · ~358 Wörter

**Auslöser:**
- Ereignis `ev_q_ashton_start` → `q_ashton_start` 08:00–13:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Nobody? Ever?"“
  - „"Who are this week's twelve for, then?"“
  - „Sit and watch him work.“ → Affection ashton +1 (Sat with me while I did the roses)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_ashton_d0
- set q_ashton_clue
- Rowan erfährt ashton_2 („He removes the thorns himself with a small silver knife and is weirdly good at it.“)
- Rowan erfährt ashton_x_never_given_rose („He hands out twelve roses a week and has never once been given one; yellow is for friends…“)

**Figuren (Anzahl Redezeilen):** ashton (7), ines (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
