---
id: nm_far_end
title: Madame Orus violettes Zelt
day: 6
time: "20:00"
block: Night Market
strand: spine
duty: skippable
thread: night-market
covers: [nm_far_end]
status: ok
---

# Madame Orus violettes Zelt

## Kurzfassung
Am hinteren Ende des Hofs steht Madame Orus violette Markise mit Sternen. Ed kommt strahlend heraus, Marit nach zehn stillen Sekunden, Cas traut sich nicht hinein. Setzt Rowan sich, liest Oru drei seiner Karten: „You sleep in a room of three. One of them will keep the bed and lose the sleeper.“ — draußen lacht Tomi es als Grundriss weg, und es klingt wie Jahrmarktsgerede.

## Festgelegt
- Auf jedem Pfad (Markt 20:00–21:10): Ed (Alias „boy in a cowboy hat“) verkündet „'You'll go further than you should!' … Best fortune EVER!“ (Zeugen Rowan, Marit, Cas, Tomi: `ed_x_fortune`). Marit (Alias „girl with a lantern“) schweigt fast zehn Sekunden, kauft eine zweite Laterne, dann: „*Tragically* vague … I want her at my funeral.“ (`marit_x_deck_reading`). Auf der Marit-Route hängt sie die zweite Laterne Rowan über die Finger („I just wanted there to be two.“). Cas, leise und „off air“: „What if she says something I can't describe?“ (Zeugen Rowan, Marit: `cas_x_afraid_of_reading`). Setzt `nm_far_done`.
- Setzt Rowan sich (`nm_sat_oru`), läuft `talk_oru_town` (93-talk-g7.js): Madame Oru (Kapuzenrobe mit Sternen, sehr goldene Augen) stellt sich vor, falls unbekannt („Sit, or do not sit. Both are answers.“). Preis 5 SC, sie liest aus dem eigenen Deck des Kunden, „with the other hand. That one lies less.“
- Nur mit Lesung (`oru_read_d6`, 5 SC bezahlt): Wortlaut „You sleep in a room of three. One of them will keep the bed and lose the sleeper.“ Keine Erklärung, keine Wiederholung (Oru: „I do not read twice for the same question“). Oru weiß danach `rowan_x_bungalow7`, ebenso Tomi (hat es gehört). Tomi: „Wildcard, everybody on the row sleeps in a room of three. That's not a prophecy. That's a floor plan.“ Marit: „It's a bit ominous. Everything's a bit ominous after dark.“ Rowan lacht mit und vergisst es „more or less“.
- Ohne Geld, mit „Skip the reading. Just tell me what to play“ (Oru −1, `oru_dislike_1`) oder „Maybe another night“ bleibt die Lesung aus; dann fehlen auch Tomis und Marits Kommentare.
- Bibel: Orus Lesungen sind wahr und vage; heute muss es als Karnevalsgeplapper gelten — niemand Anwesendes nimmt es ernst.

## Ton
Stiller werdend am Rand des Lärms, dann sofort wieder Jahrmarkt; Ed und Marit tragen den Auftakt komisch, Oru ist knapp und unbewegt, Tomi holt es mit Trockenheit auf den Boden.

## Offene Fäden
- Orus Prophezeiung („keep the bed and lose the sleeper“) deutet auf die Nacht von Tag 26 voraus; Akt-1-Regel: niemand darf vorab als Betroffener markiert werden, die Zeile bleibt Jahrmarktsgerede, bis die Handlung sie einlöst.
- Cas' Angst vor einer Lesung („something I can't describe“) ist angestoßen.
- Eds „You'll go further than you should“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~322 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `nm_far_end` — 53-night-market.js:173 · ~322 Wörter

**Auslöser:**
- Ereignis `nm_far_end` → `nm_far_end`, Tag 6 20:00–21:10

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `nm_lanterns_done` ← `nm_lanterns` (Tag 6, „Laternen auf dem alten Zollhof“)
- `oru_read_d6` ← Freetime oru [wenn nicht !!s.flags[k] › Option „Lay three of your cards on the squa…]

**Entscheidungen des Spielers:**
- Auswahl
  - „Sit down at Madame Oru's table.“ → +nm_sat_oru
  - „Not tonight.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +nm_far_done
- rowan, marit, cas, tomi bezeugen ed_x_fortune („At the Night Market a fortune-teller read his deck: 'You'll go furthe…“)
- rowan, ed, cas, tomi bezeugen marit_x_deck_reading („She had her deck read at the Night Market and was delighted that it w…“)
- rowan, marit bezeugen cas_x_afraid_of_reading („He did not have his deck read at the Night Market, afraid the reader …“)

**Figuren (Anzahl Redezeilen):** marit (3), cas (1), ed (1), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
