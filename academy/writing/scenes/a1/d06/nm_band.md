---
id: nm_band
title: Blaskapelle und Ringwerfen
day: 6
time: "19:15"
block: Night Market
strand: spine
duty: skippable
thread: night-market
covers: [nm_band]
status: ok
---

# Blaskapelle und Ringwerfen

## Kurzfassung
Die Blaskapelle spielt, Pippa liegt mit der Kamera rücklings auf dem Pflaster, und am Ringwurfstand nimmt Tomi Wetten auf Inya an. Rowan setzt zehn SC auf sie, wirft selbst (und bekommt von Inya Nachhilfe), legt sich neben Pippa oder schaut zu; in jeder Fassung gewinnt Inya den großen Plüschhasen.

## Festgelegt
- Auf jedem Pfad: Blaskapelle aus vier Spielern mit drei Melodien, die sie „as often as possible“ spielen. Pippa liegt mitten unter den Laternen flach auf dem Pflaster, Kamera senkrecht nach oben; Leute steigen über sie.
- Inya (Alias „a small girl with mint-green hair“) gewinnt am Ringwurfstand den Plüschhasen, „the big prize. Nobody's had the rabbit tonight“; sie behauptet, ihn nicht zu behalten, und behält ihn offensichtlich. Rowan und Tomi sind Zeugen (`inya_x_plush_rabbit`) — außer in der Pippa-Fassung, in der Rowan es nicht sieht. Tomi macht das Buch („Inya at evens“) und sagt „the book pays out on Bell“ (Inya Bell).
- Wette (10 SC): Inya trifft mit Ring zwei und drei, Rowan bekommt 20 SC ausgezahlt → `nm_bet_inya`, Inya +1. Tomi notiert Rowans Namen „very small“.
- Selbst werfen (3 SC): alle drei daneben (der dritte auf dem Fuß des Standbesitzers); Inya: „You're throwing with your shoulder. It's the wrist.“ und gewinnt den Hasen mit fremden Ringen → `nm_rings`, Inya +1.
- Neben Pippa legen: „Don't move. You're in the corner of this one.“ → Pippa-Foto `nm_pippa_cobbles` (Laternen von unten, Rowans Schulter in einer Ecke), Pippa +1.
- Partnerin (`STORY.romance.route`): Pippa schiebt sich auf dem Pflaster an seine Schulter und will ihn in der Ecke des Bildes haben; Inya gibt ihm den Plüschhasen in Verwahrung („That's custody. I want him back at the cart.“, sie behält ihn also); Fiona kommt mit Parasol und einer „neun Stunden garantierten“ Kerze und geht eine Runde an seinem Arm.
- Zuschauen: keine Wirkung außer der Zeugenschaft. Setzt `nm_band_done`.

## Ton
Jahrmarktsleicht und komisch (Ringe „like a sheep“, der Hase „like a prisoner“); Inya trägt die Szene mit ihrer Wettkampfmiene, Tomi mit Buchmacher-Seufzern.

## Offene Fäden
- Inyas Plüschhase: sie hat ihn im letzten Karren auf dem Knie (`nm_last_cart`); kann als Requisit in Bungalow 3 wiederkehren.
- Pippas Foto `nm_pippa_cobbles` (entwickelt noch nirgends gezeigt).
- Tomis Wettbuch (Rowan als Kunde) — nächste Wette bei der Movie Night (Tag 11).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~631 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `nm_band` — 53-night-market.js:122 · ~631 Wörter

**Auslöser:**
- Ereignis `nm_band` → `nm_band`, Tag 6 19:15–20:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `nm_lanterns_done` ← `nm_lanterns` (Tag 6, „Laternen auf dem alten Zollhof“)

**Entscheidungen des Spielers:**
- Auswahl
  - „Put ten Smug Coins on Inya.“ (nur wenn (s.coins || 0) >= 10) → rowan, tomi bezeugen inya_x_plush_rabbit („At the Night Market she won a plush rabbit at the ring toss and says …“); +nm_bet_inya; Affection inya +1 (Backed me at the ring toss)
  - „Have a go yourself. (3 Smug Coins for three rings)“ (nur wenn (s.coins || 0) >= 3) → rowan, tomi bezeugen inya_x_plush_rabbit („At the Night Market she won a plush rabbit at the ring toss and says …“); +nm_rings; Affection inya +1 (Took my advice on the rings)
  - „Lie down on the cobbles next to Pippa.“ → Pippa-Foto „The Night Market's lanterns from below, with the edge of Ro…“; Affection pippa +1 (Lay down on the cobbles with me)
  - „Watch.“ → rowan, tomi bezeugen inya_x_plush_rabbit („At the Night Market she won a plush rabbit at the ring toss and says …“)
- Auswahl [wenn !!(STORY.romance && STORY.romance.route(s) === id)]
  - „Offer her your arm.“ → Affection fiona +1 (Offered his arm, correctly)
  - „"Too many lanterns for you?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +nm_band_done
- Rowan erfährt inya_x_plush_rabbit („At the Night Market she won a plush rabbit at the ring toss and says she is not keeping i…“) — wenn !!(STORY.romance && STORY.romance.route(s) === id)

**Figuren (Anzahl Redezeilen):** inya (3), fiona (2), pippa (2), tomi (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `nm_bet_inya` → `mn_inya` (Tag 11, „Neben Inya im Kino“), `mn_tomi` (Tag 11, „Neben Tomi im Kino“)
- `nm_rings` → `mn_film` (Tag 11, „Der Piratenfilm“)
- weiß `inya_x_plush_rabbit` („At the Night Market she won a plush rabbit at the ring toss and says …“) → `mn_inya` (Tag 11, „Neben Inya im Kino“)
<!-- GEN:END -->
