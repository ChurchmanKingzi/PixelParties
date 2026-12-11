---
id: umb_lore_late
title: Zu spät zur ersten Lore-Stunde
day: 3
time: "09:00"
block: Bewegung I „Closed“
strand: main
duty: branch
thread: umbra
covers: [umb_lore_late]
status: ok
---

# Zu spät zur ersten Lore-Stunde

## Kurzfassung
Hat Rowan die Glocke verpasst, merkt er zwischen 09:00 und 10:00, dass Lore schon läuft. Er geht trotzdem hinauf (dann `umb_rollcall` in der Fassung „zu spät“) oder lässt es.

## Festgelegt
- Hingehen setzt `umb_lore_go`; `umb_rollcall` springt ab 09:03 in den Zweig „late“: Rowan erlebt den Namensaufruf nicht, bekommt `umb_lore_late` und einen Bleistiftpunkt in Ashdowns Register ("The dot means late. Three dots mean we talk.").
- „Let it go“ setzt `umb_lore_skip` (wie Schwänzen).
- Nur eine der beiden Karten `umb_lore_bell`/`umb_lore_late` läuft.

## Ton
Ein Gedanke, eine Entscheidung; leicht schuldbewusst, nicht dramatisch.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~43 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_lore_late` — 56-arc1-closed.js:107 · ~43 Wörter

**Auslöser:**
- Ereignis `umb_lore_late` → `umb_lore_late`, Tag 3 09:00–10:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_lore_late` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn s.minutes > HM("09:03")]

**Entscheidungen des Spielers:**
- Auswahl
  - „Go anyway. Late still counts for something.“ → +umb_lore_go
  - „Let it go.“ → +umb_lore_skip

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_lore_skip` → Logik in 56-arc1-closed.js
<!-- GEN:END -->
