---
id: mn_background
title: Jun-ho, Mikoto, Fiona und Sammy im Publikum
day: 11
time: "19:30"
block: Movie Night
strand: character
duty: optional
thread: movie-night
covers: [mn_bg_junho, mn_bg_mikoto, mn_bg_sf]
status: ok
---

# Jun-ho, Mikoto, Fiona und Sammy im Publikum

## Kurzfassung
Vor dem Film kann Rowan die Randfiguren im Publikum ansprechen: Jun-ho auf dem roten Sofa, der die Brettspiele sortiert hat, den entschuldigenden Mikoto daneben und, ab sf_stage 2, Fiona und Sammy in Schwarz auf dem hinteren Sofa.

## Festgelegt
- Jun-ho (ab 19:30): kennt Rowan ihn nicht, stellt er sich vor („Park Jun-ho. … I've sorted the board games by complexity while we wait. It's a kindness.“, `met_junho`); sonst kündigt er an, die Kanonen zu zählen (zwölf ist das Maximum für ein Schiff dieser Größe).
- Mikoto (ab 19:35): unbekannt „Mikoto. Yamaguchi. I'm in Rare Hall. Sorry …“ (`met_mikoto`); bekannt: Piraten ließen niemanden über die Planke gehen, „Sorry“.
- Fiona und Sammy (ab 19:45, nur sf_stage ≥ 2): „Sammy is here to study the villain.“ – „I'm studying the coat.“ Mit `sf_lesson_glad`: „He has also learned to look glad … It is his best trick.“ (die frühere, an Tag 11 unerreichbare Zeile über `sf_defend` ist entfallen). Auf der Fiona-Route führt dieselbe Figur in ihre eigene Szene (`mn_p_fiona`, Karte `mn_fiona`).

## Ton
Je eine kurze Charakterzeile, trocken (Jun-ho), zerknirscht (Mikoto), düster-komisch (Fiona und Sammy).

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~174 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_bg_junho` — 54-movie-night.js:359 · ~39 Wörter
- `mn_bg_mikoto` — 54-movie-night.js:368 · ~42 Wörter
- `mn_bg_sf` — 54-movie-night.js:377 · ~93 Wörter

**Auslöser:**
- Platz `student_lounge` (junho) → `mn_bg_junho`
- Platz `student_lounge` (mikoto) → `mn_bg_mikoto`
- Platz `student_lounge` (fiona) → `mn_bg_sf`
- Platz `student_lounge` (sammy) → `mn_bg_sf`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `sf_lesson_glad` ← `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt junho kennen (Park Jun-ho) (`mn_bg_junho`)
- lernt mikoto kennen (Mikoto Yamaguchi) (`mn_bg_mikoto`)

**Figuren (Anzahl Redezeilen):** junho (2), mikoto (2), fiona (2), sammy (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
