---
id: teobalt_stapler
title: Teobalts Tacker kommt zurück
day: 1
time: "08:00"
block: Fähre (Brücke)
strand: character
duty: optional
covers: [teobalt_stapler]
status: ok
---

# Teobalts Tacker kommt zurück

## Kurzfassung
Unterszene von `meet_teobalt`: Rowan gibt Teobalt den schweren türkisfarbenen Tacker zurück, den er in der Lounge hinter einem Seesack gefunden hat. Teobalt, der ihn für gestohlen hielt und eine Verdächtigenliste geführt hat, ist erleichtert („You are not on it. You have never been on it.“), weiht Rowan in Punkt drei ein – die unbeanspruchte Tuba – und zahlt zehn Smug Coins Finderlohn.

## Festgelegt
- Nur, wenn Rowan den Tacker gefunden hat (`found_stapler` aus `lounge_benches`) und ihn noch nicht zurückgegeben hat.
- Der Tacker: schwer, türkis (teal), mit Teobalts Namen schabloniert; auf dem Sockel die Anweisung, nichts zu tackern („The instruction is there because of a history.“). Seit dem Hafen verschwunden; Teobalt hatte ihn als gestohlen geführt (`teobalt_x_stapler`). Ohne vorherige Liste hatte er noch niemandem davon erzählt.
- Erzählt Rowan, er lag hinter einem Seesack in der Lounge „with a sock“, notiert Teobalt die Socke; er ist erleichtert, dass auf diesem Schiff niemand etwas genommen hat.
- Punkt drei: jemand ist mit einer Tuba an Bord gekommen, niemand beansprucht sie („A thing nobody owns is a thing nobody will collect.“; Rowan weiß `teobalt_x_tuba`, falls nicht schon aus `chat_teobalt`).
- Immer: Gegenstand „Teobalt's stapler“ geht an Teobalt zurück, Rowan erhält 10 Smug Coins aus einem nicht neuen Umschlag „FINDER'S FEES“; `stapler_returned`, `teobalt_tuba_quest`, Teobalt Aff +4. Auf der Liste steht Punkt zwei danach in Violett (gelöst).

## Ton
Klein, gerührt-pedantisch; Teobalt ringt kurz um Worte und rettet sich in Notizen. Er trägt die Szene.

## Offene Fäden
- Tuba-Auftrag (`teobalt_tuba_quest`): Besitzer der Tuba finden.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~305 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `teobalt_stapler` — 37-bridge.js:1015 · ~305 Wörter

**Auslöser:**
- aufgerufen von `ferry_teobalt` in `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“)
- aufgerufen von `teobalt_list` in `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `teobalt_list_told` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [über ferry_teobalt › wenn nicht met_teobalt › Option „"May I see the …]

**Entscheidungen des Spielers:**
- Auswahl
  - „"It was behind a duffel in the lounge. With a sock."“
  - „"It says to staple nothing. I stapled nothing."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_stapler („He lost a stapler stenciled with his name on the ferry and drew up a list of suspects.“)
- Rowan erfährt teobalt_x_tuba („An unclaimed tuba in the ferry's luggage cage worried him; he meant to carry it up himsel…“) — wenn !chat_teobalt_1 && teobalt_list_told
- Rowan erfährt teobalt_x_tuba („An unclaimed tuba in the ferry's luggage cage worried him; he meant to carry it up himsel…“) — wenn !chat_teobalt_1 && !teobalt_list_told
- +stapler_returned
- +teobalt_tuba_quest
- Notiz teobalt: „Somebody boarded with a tuba that nobody has claimed. He would like its owner found.“
- Affection teobalt +4 (Returned his stapler)

**Figuren (Anzahl Redezeilen):** teobalt (11)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `stapler_returned` → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“), Freetime teobalt
- `teobalt_tuba_quest` → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“), Freetime teobalt
<!-- GEN:END -->
