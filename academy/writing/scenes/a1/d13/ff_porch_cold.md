---
id: ff_porch_cold
title: Kalte Veranda nach der Tür
day: 13-105
time: "22:00"
block: Freyas Veranda
strand: side
duty: branch
thread: freya-nights
covers: [ff_porch_cold]
status: ok
---

# Kalte Veranda nach der Tür

## Kurzfassung
Nach dem Fehlschlag an der Tür spielt jeder Abendbesuch auf Freyas Veranda zuerst diese Szene: Freya legt das Buch weg und lässt Rowan sagen, was er zu sagen hat. Eine Entschuldigung ohne Ausreden heilt den Bruch, eine mit Ausrede verlängert ihn.

## Festgelegt
- Nur nach `ff_door_fail` und solange `ff_mended` fehlt, über `freya_evening` (Veranda Bungalow 2, abends). Pro Abend einmal (`ff_cold_day`).
- „I'm sorry. No excuses. It was wrong.“ → „That's the right shape for it. Then we start again from the step. Not from the door.“ Sie macht Platz auf der Splitter-Ecke der Stufe (die sie für Leute hält, die sie nicht mag). → `ff_mended`, `freya_cap` = 1 (Freyas Abende bleiben auf Stufe 1 gedeckelt, wie bei der Bremse „Ease off a little tonight?“; aufhebbar in `freya_evening`), Freya +1.
- „I'd had a few too. It wasn't —“ → „Then you broke it twice.“ → `ff_porch_apology`; beim nächsten Besuch Buch über dem Gesicht, „Not tonight.“; eine zweite Entschuldigung ohne Ausrede („This time.“) setzt ebenfalls `ff_mended` und `freya_cap` = 1.

## Ton
Kühl, sachlich, ohne Drama; Freya urteilt wie über ein Brett vor der ersten Karte.

## Offene Fäden
- `freya_cap` = 1 deckelt Freyas Abende auf Stufe 1, bis Rowan den Deckel in `freya_evening` wieder aufhebt; spätere Szenen sollten den Neuanfang „from the step“ spiegeln.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~164 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_porch_cold` — 55-first-friday.js:1114 · ~164 Wörter

**Auslöser:**
- aufgerufen von `freya_evening` in `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht !!ff_porch_apology]
  - „"I'm sorry. No excuses. It was wrong."“ → +ff_mended; Affection freya +1 (Apologized properly)
  - „"I'd had a few too. It wasn't —"“ → +ff_porch_apology
- Auswahl [wenn !!ff_porch_apology]
  - „"I'm sorry. No excuses this time."“ → +ff_mended
  - „Leave her be.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** freya (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_mended` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), Freetime freya, Logik in 93-talk-g1.js
<!-- GEN:END -->
