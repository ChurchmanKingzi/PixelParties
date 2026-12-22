---
id: bf_wall
title: Das Singen durch die Bretterwand
day: 5
time: "19:40"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_wall]
status: ok
---

# Das Singen durch die Bretterwand

## Kurzfassung
Wer dem Mixer fernbleibt und in den Commons ist, hört die ganze Reihe am Feuer singen, schief dirigiert. Rowan geht doch noch hinunter oder bleibt, wo er ist.

## Festgelegt
- Ereignis Tag 5, 19:40–22:10, nur wenn Rowan noch bei keinem Beat war (`!bf_attended`) und sich in Bungalow 7, auf der Reihe, in Küche, Waschküche oder am Ufer der Commons aufhält. Einmalig (`bf_wall_heard`). Bibel: „he hears the row singing through the plank wall“.
- Zwei Fassungen: in Bungalow 7 durch die Bretterwand, sonst vom Ende der Bucht mit orangem Schein auf dem Wasser.
- „Go down after all“: Rowan geht zur Pit, „Nobody asks where you've been. Somebody moves up on a log.“ → `bf_attended`; die noch fälligen Beats folgen.
- „Stay where you are“: `bf_stayed_away`; „when it stops it is somehow louder.“

## Ton
Melancholisch-weich, ein kurzer Moment des Abseitsstehens ohne Vorwurf.

## Offene Fäden
- `bf_stayed_away` wird (noch) nirgends aufgegriffen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~113 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_wall` — 52-bonfire.js:554 · ~113 Wörter

**Auslöser:**
- Ereignis `bf_wall` → `bf_wall`, Tag 5 19:40–22:10

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Go down after all.“ → +bf_attended
  - „Stay where you are.“ → +bf_stayed_away

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +bf_wall_heard

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_wall_heard` → Logik in 52-bonfire.js
- `bf_attended` → `bf_wood` (Tag 5, „Holz für das Feuer“), `bf_light` (Tag 5, „Mama Odalys zündet das Feuer an“), `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“), `bf_song` (Tag 5, „Singen am Feuer“), `bf_duels` (Tag 5, „Duelle im Feuerschein“), `bf_shell` (Tag 5, „Die Muschel“), +13
- `bf_stayed_away` → Freetime nathan
<!-- GEN:END -->
