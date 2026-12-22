---
id: umb_gw_viktor
title: Viktor geht trotzdem hinauf
day: 22
time: "15:00"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_gw_viktor]
status: ok
---

# Viktor geht trotzdem hinauf

## Kurzfassung
Viktor hat von Ed (zweimal) von der Geisterwache gehört und geht in der Nacht trotzdem hinauf. Wenn Rowan schon im Haus war oder Wache gehalten hat und Viktor ihm vertraut, bietet er an: „You could watch them watch me.“

## Festgelegt
- Nur mit `viktor_trust`, (`umbra_entered` oder `umb_lookout`), ohne `viktor_cut_off`; Tag 22, 15:00–20:30 in den Commons; einmal (`umb_gw_b_asked`).
- „I'll keep watch for you.“ → "Behind the observatory, then. Half past nine." → `umb_gw_b` (Fassung B, `umb_ghost_inside`).
- „I'm going with Nathan.“ → "Then wave." (Fassung A). „Don't go tonight.“ → "They'll see a light. Lights are cheap."
- Kanon: Viktor ist in der Nacht von Tag 22 auf jedem Pfad im Haus; das wandernde Licht der Geisterwache ist seine Lampe.

## Ton
Trockener Humor ("Ed told me. He was out of breath."), Komplizenschaft.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~91 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_gw_viktor` — 58-arc1-inside.js:712 · ~91 Wörter

**Auslöser:**
- Ereignis `umb_gw_viktor` → `umb_gw_viktor`, Tag 22 15:00–20:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'll keep watch for you."“ → +umb_gw_b
  - „"I'm going with Nathan."“
  - „"Don't go tonight. Half the row will be looking."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_gw_b_asked

**Figuren (Anzahl Redezeilen):** viktor (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_gw_b_asked` → Logik in 58-arc1-inside.js
- `umb_gw_b` → Logik in 58-arc1-inside.js
<!-- GEN:END -->
