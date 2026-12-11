---
id: umb_tea
title: Tee mit Mama
day: 11
time: "15:30"
block: Nachmittag
strand: side
duty: skippable
thread: umbra
covers: [umb_tea]
status: neu
---

# Tee mit Mama

## Kurzfassung
Tavita löst sein „Two's a cup of tea with Mama“ ein: In Odalys' Küche gibt es Kekse statt Strafe und die Frage „Where were you, bro?“, auf die Rowan auf drei Arten antworten kann.

## Festgelegt
- Tag 11, 15:30–17:25, nach `umb_gorge` (Tavitas zweite Verwarnung); Flag `umb_tea_done`.
- Verpasst: an Tag 12–14 morgens die Kekse samt „She went quiet. That's worse.“
- `nm_gate_warned` zählt in `umb_gorge` als schon verbrauchte freie Warnung.

## Ton
Warm, ein bisschen beschämend; Mama trägt die Szene mit Güte statt Strafe.

## Offene Fäden
- `umb_lied_tavita` in Tavitas Freetime.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~314 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_tea` — 57-arc1-rope.js:382 · ~314 Wörter

**Auslöser:**
- Ereignis `umb_tea` → `umb_tea`, Tag 11 15:30–17:25
- Ereignis `umb_tea_missed` → `umb_tea` 07:00–11:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_tavita_tea` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) [wenn !!(ort_free_used || umb_tavita_free || nm_gate_warned)]

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht s.day > 11]
  - „"Up the trail. I'm not saying who with."“ → Affection tavita +1 (Answered straight at the tea)
  - „"Walking."“ → Affection odalys -1 (Said 'walking' at my table)
  - „Say nothing. Take a biscuit.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_tea_done
- Notiz tavita: „Kept his word after your second late night: a cup of tea with Mama on Thursday. No slip, …“ — wenn nicht s.day > 11
- Affection tavita -1 (Missed the tea) — wenn s.day > 11
- Affection odalys -1 (Missed my tea) — wenn s.day > 11
- Notiz tavita: „Asked you to tea with Mama after your second late night. You didn't come; he brought you …“ — wenn s.day > 11

**Figuren (Anzahl Redezeilen):** tavita (6), odalys (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_tea_done` → Logik in 57-arc1-rope.js
<!-- GEN:END -->
