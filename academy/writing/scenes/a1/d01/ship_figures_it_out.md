---
id: ship_figures_it_out
title: Das Schiff rechnet es aus
day: 1
time: "09:45"
block: Fähre (Deck)
strand: spine
duty: branch
thread: wildcard
covers: [ship_figures_it_out]
status: ok
---

# Das Schiff rechnet es aus

## Kurzfassung
Um 09:45, falls noch niemand Rowans Geheimnis verbreitet hat, ruft ein Mädchen über das ganze Deck „It's the one without the jacket!“: Die Passagierliste ist gelesen, die Rechnung gemacht, alle drehen sich zu Rowan um.

## Festgelegt
- Läuft nur, wenn `ship_knows_wildcard` um 09:45 noch nicht gesetzt ist und Rowan an Bord ist; sonst wurde die Aufdeckung schon durch Nathan (`ferry_prologue`, `meet_nathan`) oder Gideon (`lounge_first`) erledigt. Auf jedem Pfad weiß das Schiff ab spätestens 09:45, wer der Wildcard ist.
- Setzt `ship_knows_wildcard`; 37 Mitreisende (praktisch alle Erstsemester inklusive Nathan, Baylee, Gideon, Inya, Tomi, Viktor, Pippa, Georgie …) wissen nun, dass Rowan der Wildcard ist (`rowan_x_wildcard`) und ohne rote Jacke ankam (`rowan_x_no_jacket`).
- Die Ruferin ist ein namenloses Mädchen („a girl's voice, high and delighted“) nahe der Lounge-Treppe; nicht festgelegt, wer es war.
- Erkennungsmerkmal: Rowan ist der einzige in Regenjacke, ohne Kragen.

## Ton
Kurzer, trockener Pointen-Moment: Massenblick, dann Rowans lakonisches „Well. That didn't take long.“

## Offene Fäden
- Ab jetzt wird Rowan an Bord und auf der Insel als „the Wildcard“ wahrgenommen; Begegnungen danach setzen das voraus.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~90 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ship_figures_it_out` — 10-10-ferry-deck.js:344 · ~90 Wörter

**Auslöser:**
- Ereignis `ship_figures_it_out` → `ship_figures_it_out`, Tag 1 09:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ship_knows_wildcard
- 37 Anwesende bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“), rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“)

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ship_knows_wildcard` → `bridge_list` (Tag 1, „Die Passagierliste am Ruderhaus“), `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), +7
<!-- GEN:END -->
