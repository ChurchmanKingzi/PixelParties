---
id: or_tav_brk
title: Tavita wartet am Arena-Treffpunkt
day: 2
time: 
block: Campus-Tour
strand: spine
duty: optional
thread: orientation
covers: [or_tav_brk]
status: ok
---

# Tavita wartet am Arena-Treffpunkt

## Kurzfassung
Während der Pause lehnt Tavita am Geländer der Great Arena. Spricht Rowan ihn an, kann er bis 12:05 mit ihm warten (dann direkt `or_meet`) oder noch einmal weggehen.

## Festgelegt
- Text: „Five past twelve, bro. Here. I count then, not before.“
- Warten → die anderen trudeln ein, dann `or_meet`. „I'll be back in time.“ → „I know. I'll count you.“
- Ist es schon 12:05, geht die Szene direkt in `or_meet` über.

## Ton
Gelassen.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~47 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_tav_brk` — 51-orientation-tours.js:425 · ~47 Wörter

**Auslöser:**
- Platz `great_arena` (tavita) → `or_tav_brk`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht s.minutes >= MEET_T(s)]
  - „Wait here with him.“
  - „"I'll be back in time."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** tavita (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
