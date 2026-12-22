---
id: q_sunny_start
title: Forty Seconds I – Nass beim Frühstück
day: 9-66
time: "05:45"
block: Morgen
strand: side
duty: skippable
thread: quest-sunny
covers: [q_sunny_start]
status: neu
---

# Forty Seconds I – Nass beim Frühstück

## Kurzfassung
Rowan wacht um Viertel vor sechs auf und folgt Sunnys Lachen in Mamas Küche, wo Baylee für alle, die im Wasser waren, Eier brät. Sunny sitzt tropfnass mit Salz auf der Schulter und Sand an den Knöcheln da und lügt „Pool. Two k.“. Sie ist die Bay Crossing allein und ohne Boot geschwommen, gegen ihre eigene Regel: 24:20 gegen ihre umgerechnete alte Zeit 23:40. „Forty seconds. That's all it is. Forty seconds.“ Rowan soll im Boot sitzen, mit ihrer Uhr: „You'll tell me the truth on the watch. Everyone else rounds down.“

## Festgelegt
- Start der Quest (70-quests.js): 50 Zuneigung, Tag 9–13 oder 28–66 (O-150: in Akt 1 nur so früh, dass das Rennen am Samstag 20 liegt; ab Tag 28 sperrt der Rahmen Sunny als Wirt bis zu ihrer Rückkehr), nie Tag 12 und 27, Bibel sunny_e2 erfüllt (`sunny_advice_taken` und Schwimmstunde bzw. Route). Rowan wird über `STORY.earlyWake` um 05:45 geweckt, nur an Morgen ohne Sunny-Route-Termin, ohne Baylees Weckruf (`vars.baylee_dawn`) und nicht Tag 13 nach dem Fun-Fair-Abend. `QUEST.begin`, Stufe 1.
- Neu: Baylee macht um sechs Eier für alle, die im Wasser waren; Baylee hat damit am Tag seiner ersten Stunde angefangen.
- Ihre alte Zeit ist umgerechnet (aus einer Bestzeit vor der Schulter), 23:40; allein 24:20. Fakten `sunny_x_swam_crossing_alone`, `sunny_x_forty_seconds`. Der ertrunkene Junge (sunny_e4) wird NICHT erwähnt.
- Termine: Bootsstunde am nächsten Sonntag um sechs im Hafen (`vars.q_sunny_L`), eine Woche Training, Rennen am Samstag danach (`vars.q_sunny_R` = L+6, nie Tag 27; Tag 20, der Morgen des Cup-Finales, ist erlaubt). Bei einem Start in Akt 1: Bootsstunde Tag 14, Rennen Tag 20 („next Saturday“).
- „Why me?“ → „you'd say five twenty-one when it's five twenty-one“.

## Ton
Sunnys Tempo, das an einer einzigen Zahl stockt. Komik der Lüge, dann Ernst ohne Pathos.

## Offene Fäden
- Bootsstunde mit Abel (q_sunny_abel), Training, Rennen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~592 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_sunny_start` — 71-q-sunny.js:230 · ~592 Wörter

**Auslöser:**
- Ereignis `ev_q_sunny_start` → `q_sunny_start` 05:45–06:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `crossing_read` ← System 71-q-sunny-board.js
- weiß `sunny_x_shoulder` („Her shoulder went at seventeen: a torn labrum, two surgeries, and her…“) ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_su…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"The pool doesn't have sand in it."“ → Affection sunny +1 (Caught me out straight)
  - „"There's salt on your shoulder."“ → Affection sunny +1 (Saw it and said it)
  - „Say nothing. Eat your eggs.“
- Auswahl
  - „"Deal. And no more swimming it alone."“ → Affection sunny +1 (Made me promise)
  - „"I can't row."“ → +q_sunny_cant_row; Affection sunny +1 (Told me straight)
  - „"Why me?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_sunny_d0
- set q_sunny_L
- set q_sunny_R
- set q_sunny_n
- set q_sunny_gain
- set q_sunny_sh
- set q_sunny_st
- Rowan erfährt sunny_x_shoulder („Her shoulder went at seventeen: a torn labrum, two surgeries, and her times never came ba…“) — wenn !KNOWS(s, "sunny_x_shoulder")
- Rowan erfährt sunny_x_swam_crossing_alone („She swam the Bay Crossing alone at first light, with no boat and nobody watching, against…“), sunny_x_forty_seconds („She converted her best time from before the shoulder to the crossing: 23:40. Alone she sw…“)
- Notiz sunny: „Swam the bay crossing alone at dawn, no boat, against her own rule: forty seconds behind …“

**Figuren (Anzahl Redezeilen):** sunny (16), baylee (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `sunny_x_shoulder` („Her shoulder went at seventeen: a torn labrum, two surgeries, and her…“) → `sunny_hold` (Tag 23–25, „Zu viel“)
- `q_sunny_cant_row` → `q_sunny_abel` (Tag 14–73, „Forty Seconds II – Abels Beiboot“)
<!-- GEN:END -->
