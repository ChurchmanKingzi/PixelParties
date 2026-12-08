---
id: nm_lanterns
title: TODO
day: 6
time: "18:00"
block: 
strand: spine
duty: mandatory
covers: [nm_lanterns]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~455 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `nm_lanterns` — 53-night-market.js:80 · ~455 Wörter

**Auslöser:**
- Ereignis `nm_lanterns` → `nm_lanterns`, Tag 6 18:00–21:10

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_mika` ← Freetime mika; `rl_draft` (Tag 2) [wenn !f(s)]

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
- `nm_lanterns_done` → `nm_band` (Tag 6), `nm_far_end` (Tag 6)
- `nm_printing` → `nm_soup` (Tag 6)
<!-- GEN:END -->
