---
id: umb_hearing_after
title: Abend nach der Anhörung
day: 9-26
time: "17:30"
block: Arc 1 Nebenszenen
strand: main
duty: skippable
thread: umbra
covers: [umb_hearing_after]
status: ok
---

# Abend nach der Anhörung

## Kurzfassung
Am Abend nach der Anhörung bei Mama: Hat Rowan Viktor nicht verraten, setzt sich Viktor zum ersten Mal ihm gegenüber und stellt ihm einen Becher hin („Didn't give me up.“). Hat Rowan ihn genannt, sitzt Viktor am fernen Ende der Tafel und sieht nur zur Tür.

## Festgelegt
- Nach `umb_hearing` (17:30–22:00, Mamas Küche), nur bei `umb_hearing_nobody` oder `umb_hearing_named`; einmal (`umb_hearing_after_done`). Derzeit unerreichbar, weil `umb_caught` nie gesetzt wird.
- Ed hat der ganzen Reihe erzählt, dass Rowan zur Kanzlerin musste, zweimal, beim zweiten Mal der Reihe nach.
- Nicht verraten: "Didn't give me up." viktor +2.
- Verraten: Viktor wurde nach Rowan hinaufgerufen; er sitzt weit weg, Blick zur Tür.

## Ton
Stiller Nachklang; Loyalität oder Kälte ohne Worte.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~117 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_hearing_after` — 59-arc1-door.js:755 · ~117 Wörter

**Auslöser:**
- Ereignis `umb_hearing_after` → `umb_hearing_after` 17:30–22:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_hearing_named` ← `umb_hearing` (Tag 9–26, „Anhörung bei der Kanzlerin“) [Option „"Viktor Hale."“ › wenn { const w = (s.vars || {}).umb_caught_…]
- `umb_hearing_nobody` ← `umb_hearing` (Tag 9–26, „Anhörung bei der Kanzlerin“) [Option „"Nobody."“ › wenn { const w = (s.vars || {}).umb_caught_with;…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_hearing_after_done
- Affection viktor +2 (Didn't give me up) — wenn !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** viktor (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_hearing_after_done` → Logik in 59-arc1-door.js
<!-- GEN:END -->
