---
id: umb_storm
title: TODO
day: 23
time: "18:45"
block: 
strand: main
duty: mandatory
covers: [umb_storm]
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

**Code-Szenen** (1, zusammen ~1000 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_storm` — 58-arc1-inside.js:880 · ~1000 Wörter

**Auslöser:**
- Ereignis `umb_storm` → `umb_storm`, Tag 23 18:45–21:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_owes_secret` ← `umb_journal` (Tag 11) [Option „"I don't have one worth trading."“]
- hat gehört `viktor:rowan_1` ← (Motor/Hülle oder nie gesetzt)
- hat gehört `viktor:rowan_x_hands_shake` ← (Motor/Hülle oder nie gesetzt)
- hat gehört `viktor:rowan_x_online_handle` ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_1` („Raised by his aunt Dee above her laundromat in a rainy northern port …“) ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_hands_shake` („His hands shake at a physical table until the first card goes down.“) ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_online_handle` („Online he plays as Best_Tarleinn and sits in the top ten of the ladde…“) ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „Find the hammer.“ → Affection baylee +1 (Found the hammer)
  - „Take a saucepan and bail.“ → Affection inya +1 (Bailed without being asked)
  - „Help Nathan narrate.“ → Affection nathan +1 (Co-commentated the storm)
- Auswahl
  - „"You sound different when you read him."“ → Affection viktor +2 (Noticed, and asked gently)
  - „"What about your mother?"“ → Rowan erfährt viktor_x_mother_socks („His mother signed the Academy's settlement because she was told to; she sends him socks. …“); Affection viktor +1 (Asked about his mother)
  - „Make the cocoa. Don't talk.“ → Affection viktor +1 (Brought cocoa and didn't talk)
- Auswahl [wenn f.every(g => g(s))]
  - „"My hands shake at a real table. Every time, until the first card's down."“ (nur wenn !HEARD(s, "viktor", "rowan_x_hands_shake")) → viktor erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); +umb_secret_paid; Affection viktor +2 (Traded a secret)
  - „"Online I'm Best_Tarleinn. Top ten."“ (nur wenn !HEARD(s, "viktor", "rowan_x_online_handle")) → viktor erfährt von Rowan rowan_x_online_handle („Online he plays as Best_Tarleinn and sits in the top ten of the ladder.“); +umb_secret_paid; Affection viktor +2 (Traded a secret)
  - „"My aunt leaves the light on over her laundromat until I'm home. She says she forgets."“ (nur wenn !HEARD(s, "viktor", "rowan_1")) → viktor erfährt von Rowan rowan_1 („Raised by his aunt Dee above her laundromat in a rainy northern port town.“); +umb_secret_paid; Affection viktor +2 (Traded a secret)
  - „"Still nothing worth trading."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_storm_done
- +umb_storm_viktor
- Rowan erfährt viktor_x_reads_aloud („He reads his father's handwriting aloud, and his accent changes when he does: 'I learned …“)

**Figuren (Anzahl Redezeilen):** viktor (13), baylee (2), odalys (2), nathan (1), inya (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
