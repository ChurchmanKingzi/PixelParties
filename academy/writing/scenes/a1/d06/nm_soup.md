---
id: nm_soup
title: Mamas Suppe nach dem Karren
day: 6
time: "21:45"
block: Night Market
strand: spine
duty: skippable
thread: night-market
covers: [nm_soup]
status: ok
---

# Mamas Suppe nach dem Karren

## Kurzfassung
Wer mit dem letzten Karren heimkommt und in die Commons-Küche geht, findet Mama Odalys mit dem Topf, den sie für die Heimkehrer stehen gelassen hat. Sie will sehen, was Rowan gekauft hat, und urteilt über die Karte in fremder Schrift oder schickt ihn nächstes Mal nach Limetten.

## Festgelegt
- Nur mit `nm_cart_home`, Küche 21:45–22:30. Setzt `nm_soup_done`; Odalys +1 („Came back on the cart“); Rowan erfährt `odalys_x_limes` (nur vom grünen Stand am Kai, „Not from the man with the hat“).
- Odalys hatte angekündigt: „If you are on it, there is soup.“ (talk_odalys_town); Suppe aus Fisch, Limette und etwas Grünem. Nathan schläft am Tisch, den Löffel in der Hand.
- Mit `nm_printing`: „Six? For a card you cannot read? … Good. That is cheap for a secret.“ Ohne: „Nothing? A sensible boy.“ (leicht enttäuscht) plus Limetten-Auftrag. Hat Rowan am Samstag schon nach Besorgungen gefragt (`talk_odalys_limes`), fragt sie in beiden Fassungen nach ihren Limetten („I know. The lanterns.“).

## Ton
Warm, mütterlich, trocken; Odalys trägt die Szene mit ihrem Imperativ-Englisch.

## Offene Fäden
- Der Limetten-Auftrag für den nächsten Stadtbesuch (Bibel Tag 13: Josie kauft Limetten am Markt; Odalys kauft am Markttag ein).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~221 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `nm_soup` — 53-night-market.js:282 · ~221 Wörter

**Auslöser:**
- Ereignis `nm_soup` → `nm_soup`, Tag 6 21:45–22:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `nm_cart_home` ← `nm_last_cart` (Tag 6, „Der letzte Karren um halb zehn“) [Option „Get on the last cart.“]
- `nm_printing` ← `nm_lanterns` (Tag 6, „Laternen auf dem alten Zollhof“) [Option „Buy a Fire Bomb printed in the knitting script. (6 Smug Coins…]
- `talk_odalys_limes` ← Freetime odalys [wenn nicht !!s.flags[k] › wenn nicht s.day !== 6 › wenn s.minutes < 1…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +nm_soup_done
- Rowan erfährt odalys_x_limes („She buys her limes from the green stall on the quay, never from 'the man with the hat', w…“)
- Affection odalys +1 (Came back on the cart)

**Figuren (Anzahl Redezeilen):** odalys (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
