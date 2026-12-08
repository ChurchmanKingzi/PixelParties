---
id: rl_finale
title: TODO
day: 2
time: 
block: 
strand: spine
duty: mandatory
covers: [rl_finale]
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

**Code-Szenen** (1, zusammen ~1647 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_finale` — 97t-rally-teams.js:663 · ~1647 Wörter

**Auslöser:**
- Ereignis `rl_finale_call` → `rl_finale`, Tag 2

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_ashton` ← (Motor/Hülle oder nie gesetzt)
- `follow_victoria` ← (Motor/Hülle oder nie gesetzt)
- `lw_heard` ← System 96-travel.js [Option „"I heard you can get an Island Pass here."“ › wenn (o.repeat …]; System 96-travel.js [Option „"What happened to the cart?"“ › wenn (o.repeat || !(s.flags |…]
- `pass_got` ← System 96-travel.js [Option „"I heard you can get an Island Pass here."“ › wenn (o.repeat …]
- `rl_done` ← (Motor/Hülle oder nie gesetzt)
- `town_shops_open` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- „The Gauntlet is played with your rally deck.“
  - „Look over the rally deck.“
  - „Shuffle up. Ready.“
- Auswahl [wenn !pass_got]
  - „"Tarleinn the Traveler."“
  - „"Nicolas, the Hidden Alchemist."“
  - „"Treasure Huntress Semi."“
  - „"Leave it plain."“
- Auswahl [wenn tok(s) > 0]
  - „Glass Marble (2 tokens)“ (nur wenn tok(s) >= n)
  - „Tiny Lighthouse (3 tokens)“ (nur wenn tok(s) >= n)
  - „Lava Glass Shard (4 tokens)“ (nur wenn tok(s) >= n)
  - „Cash in the rest (3 SC each).“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt gideon kennen (Gideon Pryce) — wenn !MT(s, id)
- lernt petra kennen (Petra Nyqvist) — wenn !pass_got
- Rowan erfährt petra_1 („She issues the Island Pass: a stamp book printed on the backs of misprinted card sheets f…“), petra_2 („She cut every stamp in the pass herself from linoleum, one for each place on the island, …“), petra_7 („She had a little roofed stamp booth put up at every place in her register (a violet ink p…“)
- Notiz petra: „Gave every rally finisher an Island Pass. Full pages pay a card at the Town Hall; the who…“
- Affection victoria +2 (Won the Town Rally's Gauntlet board beside you)
- Affection ashton +2 (Herrings together)

**Figuren (Anzahl Redezeilen):** augustin (11), petra (11), ashton (7), victoria (7), gideon (4), tomi (4), georgie (2), sunny (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
