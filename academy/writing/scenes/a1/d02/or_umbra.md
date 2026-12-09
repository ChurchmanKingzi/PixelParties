---
id: or_umbra
title: Der Blick auf Umbra House am Ende der Quad-Runde
day: 2
time: "11:10"
block: Campus-Tour
strand: main
duty: mandatory
thread: umbra
covers: [or_umbra]
status: ok
---

# Der Blick auf Umbra House am Ende der Quad-Runde

## Kurzfassung
Letzte Station der Quad-Runde: Tavita dreht die Commons-Gruppe nach Norden. Auf dem Grat steht Umbra House, halb eingerüstet. Tavita nennt es „Building site. Keep off.“, die Gruppe liefert Seltenheit, Gerücht, ein gerades Dach und Inyas grüne Tür; bei pünktlichem Start stehen Teobalt und Noor von Rare Hall noch am Becken. Rowan fragt, stachelt Ed an oder schaut nur.

## Festgelegt
- Flag `or_umbra_seen`. Ein dreistöckiges Haus mit Schieferdach auf dem Nordgrat, halb eingerüstet; oben blitzt etwas wie ein geöffnetes Fenster.
- Tavita: „Umbra House. The fourth house. Shut nine years; they've been doing it up since the summer. … Building site. Keep off.“ (`tavita_x_umbra`). Mr. Grieve hat den einzigen Schlüssel zum Tor (`silas_dislike_6`, `ed_4`).
- Nathan: Umbra wie die Seltenheit, die schwarze Kante. Tomi: „Fifteen in ten thousand.“ Nathan wiederholt Tomis Gerücht vom Frühstück (`nathan_x_haunted_theory`).
- Baylee: „Roof's straight. … Damage sags.“ (`baylee_x_roof_straight`).
- Inya: „The door used to be green. … In the brochure.“ (`or_inya_green_door`, `inya_x_green_door`).
- Tomi nimmt Wetten an, wer zuerst durch den Zaun kommt (`tomi_x_umbra_book`).
- Nur wenn Rare Hall noch am Becken steht (`ort_rh_wait`, pünktlicher Start):
  - Teobalt: Die Häuser seien nach der Seltenheitstabelle benannt, die oberste Stufe wurde geschlossen und wird jetzt wieder geöffnet, „nobody has said for whom“ (`teobalt_x_rarity_houses`).
  - Noor: Auf der Karte im Charter-Heft ist Umbra durchgestrichen, als einzige Änderung ohne Datum („That line does not.“, `noor_x_undated_line`). `umb_noor_note` (Tag 18) liest dieses Wissen und erzählt es dann nicht neu.
- Wahl (`vars.or_umbra_pick`):
  - `ask`: „Who's it being done up for?“ → Tavita +1.
  - `fence`: Ed unterstützen → Ed +1, Tavita −1, „First one's free, bro.“ (`ort_free_used`).
  - `rarity`: nur mit Rare Hall am Becken.
  - `watch`: Rowan schweigt und beobachtet (`rowan_x_watched_umbra`); Leona schaut genauso.

## Ton
Der einzige leise unheimliche Ton des Rundgangs: eine verbarrikadierte Kuriosität (Akt 1), nichts Kosmisches. Die Gruppe redet durcheinander, Tavita bleibt ruhig.

## Offene Fäden
- Umbra House: eingerüstet, „for whom“ unbeantwortet, ein gerades Dach, Inyas grüne Tür, Noors undatierte Linie, Grieves Schlüssel, Tomis Wette auf den Zaun.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~691 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_umbra` — 51-orientation-tours.js:622 · ~691 Wörter

**Auslöser:**
- aufgerufen von `or_s_fountain` in `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ort_free_used` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Who's it being done up for?"“ → $or_umbra_pick = "ask"; Affection tavita +1 (Asked straight)
  - „"We could just look from the fence." (Back Ed up.)“ → $or_umbra_pick = "fence"; Affection ed +1 (Backed him up); Rowan erfährt tavita_habit („'First one's free' — a warning in place of a slip“), tavita_2 („He gives everybody one warning before a slip, and remembers who has had theirs.“); Affection tavita -1 (Egg…
  - „"Why shut the rarest house for nine years, and open it now?"“ (nur wenn !!V(s, "ort_rh_wait")) → $or_umbra_pick = "rarity"
  - „Say nothing. Watch the house.“ → $or_umbra_pick = "watch"; Rowan erfährt rowan_x_watched_umbra („On the tour he stood and studied Umbra House while the others talked.“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +or_umbra_seen
- Rowan erfährt tavita_x_umbra („On the orientation tour he pointed out Umbra House on the north ridge: shut nine years fo…“)
- Rowan erfährt teobalt_x_rarity_houses („He noticed that the houses are named up the rarity table, Commons, Rare, Spectral, Umbra,…“) — wenn !!V(s, "ort_rh_wait")
- Rowan erfährt silas_dislike_6 („Anyone rattling the Umbra padlock“), ed_4 („He cannot hear a warning without wanting to go and look.“)
- Rowan erfährt nathan_x_haunted_theory („He believes the story that a whole class went up to Umbra House one night and never came …“)
- Rowan erfährt baylee_x_roof_straight („He looked at Umbra House from the Quad and said the roof was straight: "Damage sags."“)
- Rowan erfährt noor_x_undated_line („She noticed that Umbra House is struck through on the map in the Charter notes, and that …“) — wenn !!V(s, "ort_rh_wait")
- +or_inya_green_door
- Rowan erfährt inya_x_green_door („On the tour she said Umbra House's door used to be green, then said she had seen it in th…“)
- Rowan erfährt tomi_x_umbra_book („He opened a book on which first-year would be first through the Umbra House fence: Ed at …“)

**Figuren (Anzahl Redezeilen):** tavita (8), nathan (6), tomi (5), ed (4), baylee (2), inya (2), teobalt (2), noor (1), pilar (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `or_umbra_seen` → `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“), `umb_ed_two` (Tag 16–18, „Eds Expedition zum Zaun“), `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“), Freetime teobalt, Logik in 56-arc1-closed.js, Logik in 58-arc1-inside.js
- weiß `tavita_x_umbra` („On the orientation tour he pointed out Umbra House on the north ridge…“) → `umb_vicar_walk` (Tag 3–26, „Der Morgenrundgang der Kanzlerin“)
- weiß `teobalt_x_rarity_houses` („He noticed that the houses are named up the rarity table, Commons, Ra…“) → `umb_teobalt_roof` (Tag 4–7, „Level, level, level“)
- weiß `silas_dislike_6` („Anyone rattling the Umbra padlock“) → `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“)
- weiß `baylee_x_roof_straight` („He looked at Umbra House from the Quad and said the roof was straight…“) → `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“), `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“)
- weiß `noor_x_undated_line` („She noticed that Umbra House is struck through on the map in the Char…“) → `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“)
- `or_inya_green_door` → Freetime inya
- weiß `inya_x_green_door` („On the tour she said Umbra House's door used to be green, then said s…“) → `cup_roster` (Tag 19, „KABOOM, Inya“)
<!-- GEN:END -->
