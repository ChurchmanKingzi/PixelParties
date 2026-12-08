---
id: rl_notice
title: Die Rallye-Nachricht auf allen Telefonen
day: 2
time: "14:00"
block: Rallye
strand: spine
duty: mandatory
thread: rally
covers: [rl_notice]
status: ok
---

# Die Rallye-Nachricht auf allen Telefonen

## Kurzfassung
Nach der Tour summen alle First-Year-Telefone zugleich: Um vier ist auf dem Market Square in Port Mulligan die Town Rally, und die Teilnahme ist Pflicht.

## Festgelegt
- Flag `rl_notice`. Wortlaut: „ACADEMY NOTICE. All first-years: the Market Square, Port Mulligan, four o'clock sharp. THE TOWN RALLY. An island tradition older than the Academy. Comfortable shoes. Attendance is not optional.“
- Port Mulligan liegt eine halbe Stunde zu Fuß die Hafenstraße hinunter. Nach der Tour denkt Rowan an Inya auf den Terraces und an das Battle Team um drei.
- Hat Rowan die Nachricht verpasst, zeigt `rl_start` sie um 15:50 noch einmal.

## Ton
Kurz, ein Schwarm-Summen.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~89 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_notice` — 97t-rally-teams.js:226 · ~89 Wörter

**Auslöser:**
- Ereignis `rl_notice` → `rl_notice`, Tag 2 14:00–15:50

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +rl_notice

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rl_notice` → Logik in 97-rally.js
<!-- GEN:END -->
