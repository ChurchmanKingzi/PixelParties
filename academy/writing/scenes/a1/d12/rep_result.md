---
id: rep_result
title: Teobalt gewinnt die Wahl
day: 12
time: "08:00"
block: 
strand: side
duty: mandatory
thread: council
covers: [rep_result]
status: neu
---

# Teobalt gewinnt die Wahl

## Kurzfassung
Auf dem Quad wird das Ergebnis ausgehängt: Teobalt gewinnt 24 zu 13 (elf Stimmen Vorsprung, Bibel gideon_3). Gideon gratuliert; kennt Rowan Gideons Kandidatur, gibt es einen ehrlichen Nebenweg.

## Festgelegt
- Tag 12; erzählt `gideon_3` (die Wahl um elf Stimmen verloren).

## Ton
Würdevoll; Gideon verliert mit Titel und Haltung.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~391 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rep_result` — 55d-week2-events.js:260 · ~391 Wörter

**Auslöser:**
- Ereignis `rep_result` → `rep_result`, Tag 12 08:00–12:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `rep_leaflet_pencil` ← `rep_leaflets` (Tag 9–10, „Flugblätter am Uhrturm“) [wenn nicht !V(s, "rep_lf") › wenn V(s, "rep_lf") === "pencil"]
- `rep_leafleted` ← `rep_leaflets` (Tag 9–10, „Flugblätter am Uhrturm“) [wenn nicht !V(s, "rep_lf") › wenn nicht V(s, "rep_lf") === "pencil"]
- weiß `gideon_x_runs_for_rep` („He is standing for first-year representative on the Student Council; …“) ← Freetime gideon [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id]]; Freetime gideon [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn !f(…]

**Entscheidungen des Spielers:**
- Auswahl [wenn KNOWS(s, "gideon_x_runs_for_rep")]
  - „"You shook his hand like you meant it."“ → Affection gideon +1 (Noticed that I meant it)
  - „"I'm sorry, Gideon."“
  - „"Eleven's a lot. Maybe they just like him better."“ → Affection gideon -1 (Rubbed it in)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt gideon_3 („He lost the first-year representative election by eleven votes and congratulated the winn…“)
- Notiz teobalt: „Won the first-year representative ballot against Gideon Pryce, 24 to 13.“

**Figuren (Anzahl Redezeilen):** gideon (6), teobalt (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
