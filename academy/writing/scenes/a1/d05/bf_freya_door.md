---
id: bf_freya_door
title: Mit Freya die Reihe hinauf
day: 5
time: "22:10"
block: Bonfire Mixer
strand: side
duty: skippable
thread: freya-nights
covers: [bf_freya_door]
status: ok
---

# Mit Freya die Reihe hinauf

## Kurzfassung
Nach der Glut geht Rowan mit der nüchternen Freya die Bungalow-Reihe hinauf, sie trägt ihre Schuhe in der Hand. Auf den Stufen von Bungalow 2 sitzt sie aus Gewohnheit einen Atemzug lang, dann folgt die erste Nacht bei ihr.

## Festgelegt
- Nur aus `bf_embers` mit `bf_freya_invite` (Einladung in `bf_dance_freya` angenommen; ohne Route).
- Unterwegs leuchtet irgendwo am Strand Heddas und Trixies Mottenlaken „like a small cinema“ (die beiden machen bis zum Morgen Motten, darum ist Bungalow 2 frei).
- Setzt `freya_v1`, `freya_v2`, `freya_invited`, `vars.freya_visits` +1, `vars.freya_day` = 5; Hedda und Trixie wissen, dass Freya mit Rowan flirtet (`freya_x_flirting_rowan`). Danach direkt `freya_night` (erste Nacht, siehe dort).

## Ton
Kurze, ruhige Brücke; Erwartung ohne Worte, Freya gelassen und nüchtern.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~50 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_freya_door` — 52b-mixer-dance.js:748 · ~50 Wörter

**Auslöser:**
- aufgerufen von `bf_embers` in `bf_embers` (Tag 5, „Glut“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `freya_invited` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [Option „"Yes. After the embers."“]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [Option „"Not tonight. But I'm glad you asked."“]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [Option „"I don't think I want that. But I liked the dance."“]
- `freya_v1` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_v2` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [Option „"Not tonight. But I'm glad you asked."“]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [Option „"I don't think I want that. But I liked the dance."“]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- hedda, trixie bezeugen freya_x_flirting_rowan („She flirts openly with Rowan on her step in the evenings, in front of…“)

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
