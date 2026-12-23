---
id: bf_duels
title: Duelle im Feuerschein
day: 5
time: "20:15"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_duels]
status: ok
---

# Duelle im Feuerschein

## Kurzfassung
Teobalt läutet die Feuerschein-Duelle ein: keine Hologramme, keine Uhr, keine Rangliste, „Winner stays“. Inya hält die große Planke sechs Spiele lang, bis Gideon Pryce aus dem Dunkel tritt und sie schlägt. Rowan spielt an der zweiten Planke gegen Nathan oder Sunny, wettet bei Tomi auf Inya oder sieht zu.

## Festgelegt
- Ereignis an der Bonfire Pit, Tag 5, 20:15–21:00 (durch den Tanz eher gegen 20:45); setzt `bf_duels_done`, `bf_attended`. Rowans erste Spiele vor Publikum ohne Bildschirm.
- Weiter unten am Strand spielen zwei Third-Years eine eigene Partie beim Licht eines brennenden Liegestuhls (Rox, Silas und Dex erwähnen ihn an Tag 6).
- Regeln (Teobalt): „No holograms, no clock, no ladder. Winner stays. Losers carry wood.“ Inya: „Everybody's honest by firelight.“ Tomi nimmt Wetten in Spießen, Münzen und einer Socke an, spielt nie selbst und nennt Rowan „Wildcard“. Nathan legt „PLANK TWO“ aus.
- Duell gegen Nathan (`bf_duel_nathan`, Ergebnis in `s.duels.bf_nathan`): Sieg = 10 Smug Coins aus dem Topf (Nathan hatte seine Karte angekündigt); Niederlage = Rowans Spieß, den Nathan zurückgibt und halb aufisst.
- Duell gegen Sunny (`bf_duel_sunny`): Verlierer macht zwanzig Liegestütze im Meer; wahlweise 10 Münzen je Seite (Sieg +10, sonst +8 aus dem Topf, Sunny schuldet Tomi; Niederlage −10 nur mit Einsatz).
- Wette auf Inya (`bf_bet_inya`, −10 Münzen): Inya gewinnt gegen Ed, Maisie, einen Drittklässler aus Rare Hall und zweimal Nathan; dann Gideon (ohne `met_gideon` „a pale boy in white gloves“) mit Handschuhen: „I do not come to the cove of my own accord … I was just leaving.“ Tomi: „Never bet against the dark.“ Inya: „Next time back me against HIM.“
- Auf jedem Pfad: Inya gewinnt sechs in Folge, Gideon beendet ihre Serie (beim Zusehen „in eleven turns“) und bleibt am Rand des Lichts stehen, statt zu gehen (`inya_x_plank_winner`, `gideon_x_beat_inya_plank`). Inya notiert eine Zeile in ihr Verlustbuch.

## Ton
Spielerischer Wettkampf mit Volksfest-Lärm; Gideons Auftritt bringt Kälte in den Feuerschein.

## Offene Fäden
- Gideon bleibt bis nach der Geistergeschichte am Rand (`bf_ghost`, `bf_figures`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1369 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_duels` — 52-bonfire.js:273 · ~1369 Wörter

**Auslöser:**
- Ereignis `bf_duels` → `bf_duels`, Tag 5 20:15–21:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]

**Entscheidungen des Spielers:**
- Auswahl [Option „Take plank two against the girl still steaming from the sea.“]
  - „"Ten a side."“ (nur wenn (s.coins || 0) >= 10) → $bf_sunny_bet = 1
  - „"Just the push-ups."“ → $bf_sunny_bet = 0
- Auswahl
  - „Sit down at plank two opposite Nathan.“ → +bf_duel_nathan; nathan erfährt von Rowan rowan_x_firelight_duel („He played a firelight duel on plank two at the Bonfire Mixer.“)
  - „Take plank two against the girl still steaming from the sea.“ → +bf_duel_sunny; Rowan erfährt rowan_x_firelight_duel („He played a firelight duel on plank two at the Bonfire Mixer.“); sunny erfährt von Rowan rowan_x_firelight_duel („He played a firelight duel on plank two at the Bonfire Mixer.“)
  - „Put ten Smug Coins on Inya to hold the plank until the shell.“ (nur wenn (s.coins || 0) >= 10) → Rowan und 31 Anwesende bezeugen inya_x_plank_winner („At the Bonfire Mixer she held the firelight plank, winner stays, for …“), gideon_x_beat_inya_plank („At the Bonfire Mixer he stepped out of the dark when Inya asked wheth…“); +bf_bet_inya; Affection inya +…
  - „Just watch the big plank.“ → kennt Deck von inya; Rowan und 31 Anwesende bezeugen inya_x_plank_winner („At the Bonfire Mixer she held the firelight plank, winner stays, for …“), gideon_x_beat_inya_plank („At the Bonfire Mixer he stepped out of the dark when Inya asked wheth…“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tomi_5 („He keeps two ledgers: what he is owed, and what he owes, and settles the second one first.“)
- Rowan und 31 Anwesende bezeugen inya_x_plank_winner („At the Bonfire Mixer she held the firelight plank, winner stays, for …“), gideon_x_beat_inya_plank („At the Bonfire Mixer he stepped out of the dark when Inya asked wheth…“) — wenn !!bf_duel_nathan || !!bf_duel_sunny
- 7 Anwesende bezeugen rowan_x_firelight_duel („He played a firelight duel on plank two at the Bonfire Mixer.“) — wenn !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny

**Figuren (Anzahl Redezeilen):** noor (12), inya (7), tomi (7), nathan (5), sunny (5), gideon (2), teobalt (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_duel_sunny` → Logik in 42c-sunny-route.js
<!-- GEN:END -->
