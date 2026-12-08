---
id: rl_teammates
title: TODO
day: 2
time: 
block: 
strand: spine
duty: optional
covers: [rl_tm_inya, rl_tm_gideon, rl_tm_magnus, rl_tm_georgie, rl_tm_jessica, rl_tm_branden, rl_tm_fiona, rl_tm_tobias, rl_tm_sammy]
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

**Code-Szenen** (9, zusammen ~2225 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_tm_inya` — 97t-rally-teams.js:468 · ~372 Wörter
- `rl_tm_gideon` — 97t-rally-teams.js:501 · ~537 Wörter
- `rl_tm_magnus` — 97t-rally-teams.js:541 · ~396 Wörter
- `rl_tm_georgie` — 97t-rally-teams.js:575 · ~352 Wörter
- `rl_tm_jessica` — 97t-rally-teams.js:603 · ~304 Wörter
- `rl_tm_branden` — 97t-rally-teams.js · ~60 Wörter
- `rl_tm_fiona` — 97t-rally-teams.js · ~69 Wörter
- `rl_tm_tobias` — 97t-rally-teams.js · ~49 Wörter
- `rl_tm_sammy` — 97t-rally-teams.js · ~86 Wörter

**Auslöser:**
- Platz `card_shop` (inya) → `rl_tm_inya`
- Platz `card_shop` (eberhart) → `rl_tm_inya`
- Platz `card_shop` (anni) → `rl_tm_inya`
- Platz `fish_market` (inya) → `rl_tm_inya`
- Platz `fish_market` (eberhart) → `rl_tm_inya`
- Platz `fish_market` (anni) → `rl_tm_inya`
- Platz `harbor` (inya) → `rl_tm_inya`
- Platz `harbor` (eberhart) → `rl_tm_inya`
- Platz `harbor` (anni) → `rl_tm_inya`
- Platz `w_well_court` (inya) → `rl_tm_inya`
- Platz `w_well_court` (eberhart) → `rl_tm_inya`
- Platz `w_well_court` (anni) → `rl_tm_inya`
- Platz `card_shop` (gideon) → `rl_tm_gideon`
- Platz `card_shop` (livvie) → `rl_tm_gideon`
- Platz `card_shop` (noor) → `rl_tm_gideon`
- Platz `fish_market` (gideon) → `rl_tm_gideon`
- Platz `fish_market` (livvie) → `rl_tm_gideon`
- Platz `fish_market` (noor) → `rl_tm_gideon`
- Platz `w_market` (gideon) → `rl_tm_gideon`
- Platz `w_market` (livvie) → `rl_tm_gideon`
- Platz `w_market` (noor) → `rl_tm_gideon`
- Platz `w_well_court` (gideon) → `rl_tm_gideon`
- Platz `w_well_court` (livvie) → `rl_tm_gideon`
- Platz `w_well_court` (noor) → `rl_tm_gideon`
- Platz `arcade` (magnus) → `rl_tm_magnus`
- … und 47 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `rowan_beat_inya` ← `table_rowan_vs_inya` (Tag 1) [Sieg]
- `rowan_lost_to_inya` ← `table_rowan_vs_inya` (Tag 1) [Niederlage]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt eberhart kennen (Eberhart von Düsterwald) — wenn FIRST("inya")(s) && !MT(s, "eberhart") (`rl_tm_inya`)
- lernt anni kennen (Anneliese "Anni" Brandt) — wenn FIRST("inya")(s) && !MT(s, "anni") (`rl_tm_inya`)
- +rl_tm_inya (`rl_tm_inya`)
- lernt gideon kennen (Gideon Pryce) — wenn FIRST("gideon")(s) && !MT(s, "gideon") (`rl_tm_gideon`)
- lernt livvie kennen (Olivia "Livvie" Thana) — wenn FIRST("gideon")(s) && !MT(s, "livvie") (`rl_tm_gideon`)
- lernt noor kennen (Noor Al-Sayed) — wenn FIRST("gideon")(s) && !MT(s, "noor") (`rl_tm_gideon`)
- $rl_noor_tok = 1 — wenn !(s.vars || {}).rl_noor_tok (`rl_tm_gideon`)
- +rl_tm_gideon (`rl_tm_gideon`)
- lernt magnus kennen (Magnus Prospero) — wenn FIRST("magnus")(s) && !MT(s, "magnus") (`rl_tm_magnus`)
- lernt sunny kennen (Sunniva "Sunny" Aldane) — wenn FIRST("magnus")(s) && !MT(s, "sunny") (`rl_tm_magnus`)
- Rowan erfährt ashton_x_asked_sunny („On day 2 he asked Sunny, the Rare Hall lifeguard who laughed at his rose, to dinner.“) — wenn !T_(k)(s) (`rl_tm_magnus`)
- $rl_bay_tok = 1 — wenn !(s.vars || {}).rl_bay_tok (`rl_tm_magnus`)
- +rl_tm_magnus (`rl_tm_magnus`)
- lernt marit kennen (Marit Solberg) — wenn FIRST("georgie")(s) && !MT(s, "marit") (`rl_tm_georgie`)
- lernt freya kennen (Freya Nordlicht) — wenn FIRST("georgie")(s) && !MT(s, "freya") (`rl_tm_georgie`)
- lernt georgie kennen (Georgie Santa) — wenn FIRST("georgie")(s) && !MT(s, "georgie") (`rl_tm_georgie`)
- +rl_tm_georgie (`rl_tm_georgie`)
- +rl_tm_jessica (`rl_tm_jessica`)

**Figuren (Anzahl Redezeilen):** inya (11), magnus (7), ashton (6), gideon (6), noor (6), livvie (5), freya (5), jessica (5), branden (5), fiona (5), tobias (5), sammy (5), baylee (4), sunny (4), victoria (4), georgie (4), anni (3), marit (3), nathan (3), eberhart (2), pippa (2), trixie (1), teobalt (1), hedda (1), leona (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
