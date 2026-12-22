---
id: rl_finale
title: Gauntlet und Siegerehrung der Town Rally
day: 2
time: "19:20"
block: Rallye
strand: spine
duty: mandatory
thread: rally
covers: [rl_finale]
status: ok
---

# Gauntlet und Siegerehrung der Town Rally

## Kurzfassung
Mit der fünften Murmel laufen die Herrings auf dem Market Square ein, und Petra stempelt die Zeit. Im Gauntlet verliert Ashton gegen Georgie, Victoria schlägt Sunny, und Rowan spielt eine echte Partie gegen Gideon. Bis 20:30 kommen alle Teams herein. Dann verliest der Bürgermeister die Platzierungen, Petra stellt die Island Passes aus, und Rowan setzt den ersten Stempel. Wilf Kettering fährt mit dem Inselkarren vor und bietet die Fahrten an, und Tomi tauscht übrige Tokens.

## Festgelegt
**Auf jedem Pfad:**
- Die Uhr steht beim Einlauf immer auf 19:20 (fünf Murmeln à 40 Minuten).
- Gauntlet:
  - Tisch eins: Ashton gegen Georgie Santa, „National under-sixteens champion. Fourteen years old“. Ashton verliert fest, spielt aber besser, als er zugibt („Tell no one. I have a reputation.“).
  - Tisch zwei: Victoria gegen Sunny. Victoria gewinnt fest („I should like Pippa to write that on a card.“).
  - Tisch drei: Rowan gegen Gideon, echt gespielt. Jedes verlorene Brett kostet +15 Minuten.
- Gideon kennt Rowans Placement-Spiele „since yesterday“. Hat Rowan an der Arena für Inya geantwortet (`or_arena_answered`): "You answered for Miss Bell at the Arena. … Let us see whether you can answer for yourself." Rowan gewinnt („How resourceful.“) oder verliert („I learned more than I expected.“); Gideon schreibt es in sein Notizbuch.
- Platzierung: fehlerfrei ist Platz eins möglich, mit bis zu drei Fehlversuchen und Gauntlet-Sieg bleibt Rowan vorn. Preise:

| Platz | Preis |
|---|---|
| 1 | 3 Booster, 60 SC, eine Kartenhülle |
| 2 | 2 Booster, 30 SC |
| 3 | 1 Booster, 25 SC |
| 4–6 | 1 Booster |
| 7–12 | 15 SC |

- Bei Platz eins ruft Tomi „ELEVEN TO ONE!“, und Ashton muss „Clemmie a second letter“ schreiben.
- Island Pass von Petra Nyqvist (`met_petra`, `petra_1/2/7`, Flag `pass_got`): Das Heft ist aus einem fehlgedruckten Kartenbogen gefaltet. Cover nach Wahl (`vars.rl_cover`): Tarleinn the Traveler, Nicolas the Hidden Alchemist, Treasure Huntress Semi oder schlicht. Der erste Stempel kommt aus der Bude am Market Square; volle Seiten zahlen sich im Town Hall aus. Den zweiten Stempel (Main Gate) schenkt Petra dazu: „You arrived on this island through the Main Gate, and I have the paperwork to prove it.“
- Wilf Kettering (`met_wilf`, `wilf_1/5`) hält mit Parsnip vor dem Preistisch: zehn Smug Coins pro Kopf, zu jedem gestempelten Ort, jedes Stempelhäuschen ist Haltestelle. Sechs bis neun Uhr abends fährt er, von neun bis Mitternacht sein Partner Finnian Roe mit dem Honig. Ab hier ist der Inselkarren frei (`96-travel.js`), ohne weitere Quest.
- Übrige Tokens tauscht Tomi gegen Glass Marble (2), Tiny Lighthouse (3), Lava Glass Shard (4) oder 3 SC pro Stück.
- Abschluss:
  - Flags `rl_done` und `town_shops_open`; Victoria und Ashton folgen nicht mehr. Das Rallye-Deck „Town Rally“ und alle gewonnenen Karten gehören jetzt Rowan.
  - Victoria +2 und Ashton +2. Victoria: „Thank you for telling me the plan.“ Ashton: „Herrings forever, or at least until breakfast.“
  - Mama hält am Rallye-Abend das Essen warm, bis 22:00.

## Ton
Ein triumphaler, warmer Abend auf dem Marktplatz, der vom Kupfer- ins Blaulicht übergeht. Gideons Partie ist der ernste Kern, Victorias Sieg der rührende Moment.

## Offene Fäden
- Die Rivalität mit Gideon (sein Notizbuch).
- Ashtons verborgene Stärke („better than he wanted anyone to see“).
- Georgie als Nationalmeisterin.
- Island Pass: Stempelsammlung. Wilfs Karren; später sein großer Auftrag „The Spares Box“ mit der Jahreskarte (`96-wilf-spares.js`, ab Tag 12).
- Victoria und Ashton als Freunde; Clemmie.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1871 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_finale` — 97t-rally-teams.js:692 · ~1871 Wörter

**Auslöser:**
- Ereignis `rl_finale_call` → `rl_finale`, Tag 2

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_ashton` ← (Motor/Hülle oder nie gesetzt)
- `follow_victoria` ← (Motor/Hülle oder nie gesetzt)
- `or_arena_answered` ← `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „"Best view of the stage is from the top. Ask anyone who's pai…]
- `pass_got` ← System 96-travel.js [wenn nicht !open(s) › Option „"I heard you can get an Island Pass her…]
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
- Rowan erfährt petra_1 („She issues the Island Pass: a stamp book printed on the backs of misprinted card sheets f…“), petra_2 („She cut every stamp in the pass herself from linoleum, one for each place on the island, …“), petra_7 („She had little roofed stamp booths put up across the island, one to each corner of it (a …“)
- Notiz petra: „Gave every rally finisher an Island Pass. Full pages pay a card at the Town Hall; the who…“
- lernt wilf kennen (Wilf Kettering) — wenn !met(s, "wilf")
- Rowan erfährt wilf_1 („His pony is called Parsnip, is twenty-two years old and knows every road on the island be…“), wilf_5 („He takes passengers for ten Smug Coins a head, from six in the morning until nine at nigh…“)
- Notiz wilf: „Drives you from any road to any place stamped in your Island Pass for ten Smug Coins a he…“
- Affection victoria +2 (Won the Town Rally's Gauntlet board beside you)
- Affection ashton +2 (Herrings together)

**Figuren (Anzahl Redezeilen):** petra (12), augustin (11), ashton (9), victoria (7), gideon (5), wilf (5), tomi (4), georgie (2), sunny (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
