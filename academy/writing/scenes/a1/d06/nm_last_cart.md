---
id: nm_last_cart
title: Der letzte Karren um halb zehn
day: 6
time: "21:10"
block: Night Market
strand: spine
duty: skippable
thread: night-market
covers: [nm_last_cart]
status: ok
---

# Der letzte Karren um halb zehn

## Kurzfassung
Um kurz vor halb zehn wartet der letzte Karren unten in der Main Street. Steigt Rowan ein, fährt er mit dem schlafenden Nathan, Ed, Trixie, Inya samt Hasen und Tomi heim; Livvie springt in letzter Sekunde auf, und Teobalt hakt Rowan am Tor ab. Lässt er ihn fahren, beginnt der Fußweg (`nm_missed`).

## Festgelegt
- Auslöser: wer sich am Tag 6 zwischen 21:10 und 21:31 in der Stadt aufhält (oder nach 20:30 die Rückkarren-Stelle nutzt). Der Pförtner liest an der Ladeklappe die Namen vor „in the voice of a man who has done this every Saturday for thirty years“. Setzt in beiden Fassungen `nm_last_cart_done`.
- Mitfahren (`nm_cart_home`, Abfahrt 21:30): Nathan schläft an Eds Schulter mit einer Tüte Fried Dough, Trixie beobachtet die Motten an der Karrenlampe, Inya hat den Hasen auf dem Knie „and is not discussing it“. Um 21:29 kommt Livvie gerannt, Schürze unter dem Arm: „Thirty minutes. Four streets. … I said I'd timed it.“ Tomi zählt: „Forty-one out, forty-one back. Assuming Nathan counts as one.“ Am beleuchteten Tor (bunte Glasscheiben des Bogens) hakt Teobalt ab: „Vance. Back.“ mit Minutenangabe bis zehn → Rowan weiß `teobalt_x_sign_out_book`. Folge: Mamas Suppe (`nm_soup`) steht offen.
- Fahren lassen (`nm_cart_left`): Rowan sieht dem Karren nach und dreht noch eine Runde (Uhr ≥ 21:32); daraus folgt zwingend der Fußweg `nm_missed` mit Tavita am Tor.

## Ton
Müde, zärtlich, gemeinschaftlich (die schläfrige Karrenladung, die Kapelle beginnt in der Ferne wieder von vorn); Livvies Sprint und Tomis Zählung liefern die Pointen.

## Offene Fäden
- Teobalt wartet nach dem Karren noch bis zehn am Tor (`nm_figures`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~294 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `nm_last_cart` — 53-night-market.js:182 · ~294 Wörter

**Auslöser:**
- Ereignis `nm_last_cart` → `nm_last_cart`, Tag 6 21:10–21:31
- aufgerufen von `nm_cart_back` in `nm_cart_back` (Tag 6, „Mit dem Karren zurück zur Akademie“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Get on the last cart.“ → Rowan erfährt teobalt_x_sign_out_book („On town Saturdays he keeps the sign-out book at the gate with the porter and writes the l…“); +nm_cart_home; +nm_last_cart_done
  - „Let it go. One more lap of the lanterns.“ → +nm_cart_left; +nm_last_cart_done

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** teobalt (2), livvie (1), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `nm_cart_home` → `nm_missed` (Tag 6, „Zu Fuß heim, Tavita am Pförtchen“), `nm_soup` (Tag 6, „Mamas Suppe nach dem Karren“), `nm_figures` (Tag 6, „Teobalt und Tavita am Tor“)
- `nm_last_cart_done` → Logik in 53-night-market.js
<!-- GEN:END -->
