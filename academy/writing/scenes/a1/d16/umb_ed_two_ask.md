---
id: umb_ed_two_ask
title: Expedition Number Two
day: 16-18
time: "07:00"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_ed_two_ask]
status: ok
---

# Expedition Number Two

## Kurzfassung
Ed stürmt morgens die Stufen von Bungalow 7 hinauf: Expedition Nummer zwei geht nach Umbra House, bei Tageslicht, um drei hinter der Sternwarte, „We just LOOK“. Rowan sagt zu, wendet „keep-off“ ein oder sagt ab. Vertraut Viktor ihm und Rowan sagt zu, bittet Viktor im Vorbeigehen: „The fence on the north side. Keep him off it.“

## Festgelegt
- Tag 16–18 morgens 07:00–09:30 in den Commons, wenn Rowan Ed kennt; einmal (`umb_ed_two_asked`).
- Zusage → `umb_ed_two_yes`, `vars.umb_ed_two_day`, ed +1; Tomi und Trixie ("she wants beetles") kommen mit.
- „Ed. It's keep-off.“ → "Keep off the RIDGE. We'll be on the PATH. … The path's NEAR the ridge."
- Absage → `umb_ed_two_no`: "Another day, then! … I'll tell you about it either way. Twice."
- Mit Zusage, `viktor_trust` und ohne `viktor_cut_off`: Viktor (Seil über der Schulter, auf dem Weg zum Leuchtturm) → `umb_viktor_asked_ed`. Viktor weiß also von der Expedition.

## Ton
Ed in Hochform, laut und herzlich; Viktors Bitte als leiser Kontrapunkt.

## Offene Fäden
- `umb_ed_two`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~146 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ed_two_ask` — 58-arc1-inside.js:551 · ~146 Wörter

**Auslöser:**
- Ereignis `umb_ed_two_ask` → `umb_ed_two_ask` 07:00–09:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `viktor_cut_off` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [Option „"Tell Tavita."“ › Option „Go down and tell Tavita.“]; `umb_hearing` (Tag 9–26, „Anhörung bei der Kanzlerin“) [Option „"Viktor Hale."“ › wenn { const w = (s.vars || {}).umb_caught_…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'm in."“ → +umb_ed_two_yes; Affection ed +1 (Signed up for Expedition Number Two)
  - „"Ed. It's keep-off."“ (nur wenn !(s.flags || {})[k]) → +umb_ed_two_q
  - „"Not today, Ed."“ → +umb_ed_two_no

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_ed_two_asked
- +umb_viktor_asked_ed — wenn f.every(g => g(s))

**Figuren (Anzahl Redezeilen):** ed (5), viktor (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ed_two_asked` → Logik in 58-arc1-inside.js
- `umb_ed_two_yes` → Logik in 58-arc1-inside.js
- `umb_viktor_asked_ed` → `umb_ed_two` (Tag 16–18, „Eds Expedition zum Zaun“)
<!-- GEN:END -->
