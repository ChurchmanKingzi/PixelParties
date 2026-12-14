---
id: sunny_dawn
title: "Pool um sechs: erste Tauchstunde"
day: 21-25
time: "05:45"
block: 
strand: side
duty: optional
thread: romance
covers: [sunny_dawn]
status: neu
---

# Pool um sechs: erste Tauchstunde

## Kurzfassung
Am Morgen nach dem Nachtschwimmen klopft Sunny um Viertel vor sechs an Bungalow 7 und holt Rowan zum Pool. Erste Tauchstunde am Beckenrand: Atemanhalten von 34 auf 58 Sekunden, Regel „never alone“, dann „Same time tomorrow?“.

## Festgelegt
- Schritt 1 der Sunny-Route (`sunny_step`), nur nach `sunny_swim_done`; früher Weckruf über `STORY.earlyWake` (45-days.js).
- Clingy-Zähler `sunny_cling`: genießen, sanfte Grenze (+1) oder schroff (−1).
- Freddie (engste Person): Sunny erwähnt nebenbei, dass Freddie „five minutes and change“ unten bleibt (nur mit `met_freddie`).
- Nur bei Route Sunny (`STORY.romance.route(s) === "sunny"`), höchstens ein Schritt pro Tag, spätestens Tag 25.

## Ton
Sportlich, verschlafen-komisch, sie ist schon hellwach.

## Offene Fäden
- Läuft das Nachtschwimmen spät (Tag 23–25), bleiben spätere Schritte für Akt 2 übrig.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~653 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sunny_dawn` — 42c-sunny-route.js:280 · ~653 Wörter

**Auslöser:**
- Ereignis `pp_sunny_dawn` → `sunny_dawn` 05:30–10:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; +10

**Entscheidungen des Spielers:**
- Auswahl
  - „"Give me two minutes."“ → $sunny_cling += 1; Affection sunny +1 (Came straight out)
  - „"Not every morning, Sunny. Some mornings I sleep."“ → $sunny_cling += -1; Affection sunny +1 (Told me straight)
  - „"Is this what dating a lifeguard is like?"“ → Affection sunny +1 (Played along)
- Auswahl
  - „Think about the ladder sheet.“
  - „Listen to her count.“
- Auswahl
  - „"Same time tomorrow."“ → $sunny_cling += 1; Affection sunny +1 (Said yes to the mornings)
  - „"Every other day. I need the sleep."“ → $sunny_cling += -1; Affection sunny +1 (Gave me a real answer)
  - „"Only if you bring breakfast."“ → Affection sunny +1 (Drove a bargain)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sunny_2 („She swims two kilometers before breakfast and thinks everyone should.“)
- $sunny_step = 1
- Notiz sunny: „Fetched Rowan for a dawn swim the morning after their night swim, and taught him to hold …“

**Figuren (Anzahl Redezeilen):** sunny (16)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
