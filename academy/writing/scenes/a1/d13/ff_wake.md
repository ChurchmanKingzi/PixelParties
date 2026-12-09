---
id: ff_wake
title: Morgen danach in Bungalow 7
day: 13
time: "06:00"
block: First Friday
strand: side
duty: branch
thread: first-friday
covers: [ff_wake]
status: ok
---

# Morgen danach in Bungalow 7

## Kurzfassung
Wer Freya heimgebracht hat, wacht am Samstagmorgen auf und sieht durch den Fensterladen Freya hinter der Reihe schwimmen – oder erinnert sich, nach der Tür, peinlich genau an Heddas Taschenlampe, Trixies Stimme und die Verandalampen.

## Festgelegt
- Nur mit `ff_walked` (Tag 13, 06:00–07:45, Bungalow 7). Setzt `ff_wake`.
- Ohne Fehlschlag: lange langsame Züge, heller Zopf, graues Licht – „Four hours ago she couldn't climb a headland. Of course she's in the sea.“
- Mit `ff_door_fail`: „Morning. Hedda's torch, Trixie's voice, and every porch lamp on the row.“
- Mit `ff_door_hedda` (schon gemeinsame Nächte, nur Hedda an der Tür): Freya schwimmt wie ohne Fehlschlag, dazu „She fell asleep on her own doorstep, mid-sentence. I'd like to know how it ended.“

## Ton
Ein, zwei Zeilen, still und klar; Morgenluft nach der lauten Nacht.

## Offene Fäden
- Freya ist ab 06:30 am Ufer ansprechbar (`ff_dawn`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~66 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_wake` — 55-first-friday.js:1019 · ~66 Wörter

**Auslöser:**
- Ereignis `ff_wake` → `ff_wake`, Tag 13 06:00–07:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_door_fail` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `ff_door_hedda` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_wake

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_wake` → Logik in 55-first-friday.js
<!-- GEN:END -->
