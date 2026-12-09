---
id: nm_lanterns
title: Laternen auf dem alten Zollhof
day: 6
time: "18:00"
block: Night Market
strand: spine
duty: skippable
thread: night-market
covers: [nm_lanterns]
status: ok
---

# Laternen auf dem alten Zollhof

## Kurzfassung
Rowan betritt den Night Market auf dem alten Zollhof: Laternen, Grills, ein Stand mit Karten in fremden Schriften, Mika, die mit einem Spieß in der Hand die Kiste durchsieht, und Livvie bei der Schicht am Spießstand. Er kann bei Livvie einen Spieß kaufen, einen Fire Bomb in der „Strick-Schrift“ kaufen (Tomi taucht auf), Mika um Rat fragen oder nur schlendern.

## Festgelegt
- Auf jedem Pfad (wer den Markt am Tag 6 zwischen 18:00 und 21:10 betritt): Laternen ab 18:00 (vor 18:30 hängt eine Frau sie mit Hakenstange auf; danach „two hundred of them … no two the same yellow“) zwischen den alten Zollschuppen; Grills, Shaved Ice, gefälschte Hüllen, Glückswürfel. Am hinteren Ende streitet eine Blaskapelle über die erste Melodie.
- Ein Stand verkauft Karten in fremden Schriften: eine „all hooks and little roofs“, eine „that looks like knitting“, eine in Spalten „like rain“ — bewusst keine echten Sprachnamen. Gleiche Kunst, gleiche Zahlen.
- Mika (ohne `met_mika` nur „young woman with short teal hair and an apron full of enamel pins“): „The language doesn't play. The card plays.“ → Rowan weiß `mika_2`. Die Szene setzt KEIN `met_mika`.
- Livvie arbeitet am Spießstand in einer zu großen Schürze; Rowan sieht es (`livvie_x_market_shift`).
- Setzt `nm_lanterns_done`, `nm_town_day6`.
- Spieß (2 SC): Livvie gibt ihm einen besseren vom hinteren Grill — „The burnt ones are mine. That's the deal.“ → `nm_skewer`, Livvie +1.
- Fire Bomb in der Strick-Schrift (6 SC, Karte geht in die Sammlung): Tomi (Alias „boy with a ledger“) lobt den Kauf („nobody at a table can argue with it“) → `nm_printing`, Tomi +1, Notiz bei Tomi. Mama Odalys kommentiert den Kauf später in `nm_soup`.
- Mika fragen: „The skewers.“ Echte Karten unter dem blauen Tuch; unter dem roten auch echt, aber „somebody's uncle has drawn on them“ → Mika +1.

## Ton
Sinnlich, warm, leicht verschmitzt; das Gewimmel trägt die Szene, Mika und Livvie liefern je eine trockene Pointe.

## Offene Fäden
- Die fremdsprachige Fire Bomb (`nm_printing`) kann als Gesprächsstück wiederkehren.
- Livvies Marktschicht (Spießstand) und ihre Geldnot.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~455 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `nm_lanterns` — 53-night-market.js:81 · ~455 Wörter

**Auslöser:**
- Ereignis `nm_lanterns` → `nm_lanterns`, Tag 6 18:00–21:10

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_mika` ← Freetime mika [wenn nicht !!s.flags[k]]; `rl_draft` (Tag 2, „Rallye-Station Draft im Sleeve & Binder“) [wenn nicht RL.has(s, "draft") › wenn nicht RL.failed(s, "draft") › we…]

**Entscheidungen des Spielers:**
- Auswahl
  - „Buy a skewer from Livvie. (2 Smug Coins)“ (nur wenn (s.coins || 0) >= 2) → +nm_skewer; Affection livvie +1 (Bought a skewer at my stall)
  - „Buy a Fire Bomb printed in the knitting script. (6 Smug Coins)“ (nur wenn (s.coins || 0) >= 6) → +nm_printing; Notiz tomi: „Says a foreign printing plays the same as any other, and that nobody at a table can argue…“; Affection tomi +1 (Bought sensibly)
  - „Ask Mika what's worth buying here.“ → Affection mika +1 (Asked before buying)
  - „Just walk the stalls.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +nm_lanterns_done
- +nm_town_day6
- Rowan erfährt mika_2 („She knows every price and every rumor, and offers both if she likes you.“)
- rowan bezeugen livvie_x_market_shift („At the Night Market she worked a skewer stall for six an hour and all…“)

**Figuren (Anzahl Redezeilen):** mika (2), livvie (1), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `nm_lanterns_done` → `nm_band` (Tag 6, „Blaskapelle und Ringwerfen“), `nm_far_end` (Tag 6, „Madame Orus violettes Zelt“), `nm_figures` (Tag 6, „Teobalt und Tavita am Tor“)
- `nm_town_day6` → `nm_figures` (Tag 6, „Teobalt und Tavita am Tor“)
- `nm_printing` → `nm_soup` (Tag 6, „Mamas Suppe nach dem Karren“)
<!-- GEN:END -->
