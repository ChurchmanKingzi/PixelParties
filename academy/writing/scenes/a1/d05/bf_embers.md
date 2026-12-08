---
id: bf_embers
title: Glut
day: 5
time: "22:10"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_embers]
status: ok
---

# Glut

## Kurzfassung
Um zehn nach zehn ist das Feuer in sich zusammengefallen; der Tower geht in Dreiergruppen den Pfad hinauf, Rare Hall in einem lauten Knäuel. Mit Date gehört die Glut der Partnerin, mit Freyas angenommener Einladung geht Rowan mit ihr; sonst bringt er Freya heim, recht mit Tobias die Asche, sitzt bei Dmitri oder geht schlafen.

## Festgelegt
- Ereignis an der Bonfire Pit, Tag 5, 22:10–22:45; setzt `bf_embers_done`, `bf_attended`.
- Mit Route und nach `bf_dance` (ohne `date_after_done`): weiter in `date_after` (→ `date_after_<id>`); hier endet die Szene.
- Mit `bf_freya_invite`: Freya sitzt nüchtern auf ihrer Kiste mit einem Glas Wasser, „sober as a lighthouse“; einzige Wahl „Go up the row with Freya“ → `bf_freya_door`.
- Sonst liegt Freya mit der Flasche auf der Brust im Sand und dirigiert die Sterne. Wahl:
  - Freya mit Hedda und Trixie heimbringen (`bf_walked_freya`; sie singt den Fischer und die Ziege): „You didn't try anything … I'll find out who you are and buy you a drink.“ Trixie stellt Wasser und einen Zettel mit Biene ans Bett.
  - Mit Tobias Asche über die Glut rechen: „Proper ending, that story.“; Odalys: „Somebody raised the both of you.“
  - Bei Dmitri unter der Decke sitzen: „The fire went down at fourteen minutes past ten … Everybody will get home.“; bis die drei Tower-Laternen über den Pfad sind.
  - Zurück nach Bungalow 7: Die Kleider riechen nach Rauch.

## Ton
Ausklang, leise und müde, „loud with other people's quiet“. Kleine Gesten statt großer Worte.

## Offene Fäden
- Freya ohne Einladung ist hier betrunken und kennt Rowan angeblich nicht („I'll find out who you are“) – das widerspricht dem Pflicht-Kennenlernen in Truth or Dare, möglichen Veranda-Besuchen und `bf_dance_freya`, wo sie seit der zweiten Strophe nüchtern ist (auch nach „Not tonight“ oder Nein).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~399 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_embers` — 52-bonfire.js:479 · ~399 Wörter

**Auslöser:**
- Ereignis `bf_embers` → `bf_embers`, Tag 5 22:10–22:45
- aufgerufen von `bf_round` in `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `bf_freya_invite` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [Option „"Yes. After the embers."“]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [Option „"After the embers, then."“]
- `date_after_done` ← `date_after` (Tag 5, „Nach dem Feuer mit dem Date (Verteiler)“)

**Entscheidungen des Spielers:**
- Auswahl
  - „Go up the row with Freya.“ (nur wenn !!(s.flags || {})[k])
  - „Help Hedda and Trixie get Freya home.“ (nur wenn !(s.flags || {})[k]) → rowan, hedda, trixie bezeugen rowan_x_walked_freya („After the Bonfire Mixer he helped Hedda and Trixie get Freya home to …“), trixie_x_water_for_freya („After the Bonfire Mixer she left Freya a glass of water and a note wi…“); Rowan erfährt freya_x_bonfire_s…
  - „Help Tobias rake the ash over the embers.“ → Affection tobias +1 (Raked the ash with me); Affection odalys +1 (Helped put the fire to bed)
  - „Sit with the boy under the blanket and watch the last of it.“ → Affection dmitri +1 (Sat with me at the embers)
  - „Go back to bungalow 7.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** dmitri (1), freya (1), odalys (1), tobias (1), trixie (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_walked_freya` → `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
<!-- GEN:END -->
