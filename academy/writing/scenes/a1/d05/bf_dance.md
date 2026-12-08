---
id: bf_dance
title: TODO
day: 5
time: "20:05"
block: 
strand: side
duty: mandatory
covers: [bf_dance, bf_dance_freya]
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

**Code-Szenen** (2, zusammen ~2169 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_dance` — 52b-mixer-dance.js:538 · ~1774 Wörter
- `bf_dance_freya` — 52b-mixer-dance.js:688 · ~395 Wörter

**Auslöser:**
- Ereignis `bf_dance` → `bf_dance`, Tag 5 20:05–20:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5) [Option „Go down after all.“]
- `bf_dance_done` ← (Motor/Hülle oder nie gesetzt)
- `freya_declined` ← `freya_evening` (Tag 2) [Option „"I don't think I want that. But I like this. The step. The ta…]
- `freya_friends` ← `freya_evening` (Tag 2)
- `freya_no_kiss` ← `freya_evening` (Tag 2) [Option „"No. I don't think I want that."“]
- `freya_slept` ← `freya_night` (Tag 4) [Option „"Yes."“]
- `met_freya` ← `row_b2` (Tag 1) [wenn !b2_knew_freya && !supper_done]; `row_b2` (Tag 1); `placement_r2` (Tag 1); `supper_call` (Tag 1); +5

**Entscheidungen des Spielers:**
- `bf_dance` Auswahl
  - „Find Freya.“ (nur wenn !(s.flags || {})[k]) → +bf_danced_freya
  - „Ask Sunny.“ (nur wenn !(s.flags || {})[k]) → +bf_danced_sunny; Affection sunny +2 (Raced me, badly)
  - „Ask Mama Odalys.“ (nur wenn !(s.flags || {})[k]) → +bf_danced_odalys; Notiz odalys: „Danced one bolero with Rowan at the mixer, and said he was all elbows, like her boy was. …“; Affection odalys +2 (Danced with Mama)
  - „Ask Trixie.“ (nur wenn !(s.flags || {})[k]) → +bf_danced_trixie; Affection trixie +2 (Danced slow for Florence)
  - „Ask Inya.“ (nur wenn f.every(g => g(s))) → +bf_danced_inya; Affection inya +1 (Didn't go easy)
  - „Ask Marit.“ (nur wenn f.every(g => g(s))) → +bf_danced_marit; Affection marit +1 (Played my scene partner)
  - „Ask Pippa.“ (nur wenn f.every(g => g(s))) → +bf_danced_pippa; Affection pippa +1 (Asked me into the middle)
  - „Ask Fiona.“ (nur wenn f.every(g => g(s))) → +bf_danced_fiona; Affection fiona +1 (One turn, correctly done)
  - „Sit this one out, and eat.“ → $bf_dances = 9
- `bf_dance_freya` Auswahl
  - „"Yes. After the embers."“ → +bf_freya_invite; +freya_invited; Notiz freya: „At the mixer she switched to water so that she could ask him, sober, to her door after th…“
  - „"Not tonight. But I'm glad you asked."“ → +freya_invited; +freya_v2; +freya_not_yet; Notiz freya: „Says her offer keeps: "It is not milk."“; Affection freya +1 (Said not tonight, kindly)
  - „"I don't think I want that. But I liked the dance."“ → +freya_invited; +freya_v2; +freya_declined; Rowan erfährt freya_like_1 („Plain speaking about wanting“); Affection freya +2 (Gave her a real answer)
- `bf_dance_freya` Auswahl
  - „"After the embers, then."“ → +bf_freya_invite
  - „"Not tonight."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan und 30 Anwesende bezeugen rafa_x_banquet („At the Bonfire Mixer he and Baylee laid out a banquet on three borrow…“) (`bf_dance`)
- Rowan erfährt ed_9 („He signed Guitar No. 6 out of the music room for the Bonfire Mixer and knows three chords…“) (`bf_dance`)
- Rowan erfährt jessica_11 („She plays the violin to concert standard and brought it to the island in the third of her…“) (`bf_dance`)
- Rowan erfährt tobias_10 („Classical music is his guilty pleasure: he can name most pieces within a few bars, from t…“) (`bf_dance`)
- Rowan und 30 Anwesende bezeugen tobias_x_names_bach („At the Bonfire Mixer he named Jessica's Bach from his rock before he …“) (`bf_dance`)
- Rowan erfährt odalys_4 („She sings while she cooks and expects harmony from whoever is peeling.“) (`bf_dance`)
- Rowan und 30 Anwesende bezeugen teobalt_x_danced_freddie („At the Bonfire Mixer Freddie asked him to dance. He wrote it on the r…“) (`bf_dance`)
- +bf_tf_dance (`bf_dance`)
- Rowan und 30 Anwesende bezeugen inya_x_dance_off_sunny („At the Bonfire Mixer she challenged Sunny to a dance-off, lost by a m…“) — wenn !f(s) (`bf_dance`)
- Rowan und 30 Anwesende bezeugen ashton_x_waltz_jessica („At the Bonfire Mixer he and Jessica waltzed to Ed's three guitar chor…“) (`bf_dance`)
- $bf_dances += 1 (`bf_dance`)
- lernt freya kennen (Freya Nordlicht) — wenn !(s.flags || {})[k] (`bf_dance_freya`)
- Rowan erfährt freya_like_8 („Dancing“) (`bf_dance_freya`)
- Rowan erfährt freya_x_asks_first („She asks before she kisses anyone, wants a yes out loud at the door, and takes any no at …“) (`bf_dance_freya`)
- Rowan erfährt freya_x_no_love_story („She says plainly she does not want a love story: a good night and coffee in the morning i…“) (`bf_dance_freya`)
- rowan, freya bezeugen freya_x_mixer_invite („At the Bonfire Mixer she switched to water at the second song so that…“) (`bf_dance_freya`)
- Affection freya +1 (Danced with me) (`bf_dance_freya`)

**Figuren (Anzahl Redezeilen):** freya (14), freddie (3), inya (3), jessica (3), odalys (3), sunny (3), tobias (3), baylee (2), fiona (2), rafa (2), teobalt (2), cas (1), dmitri (1), ed (1), marit (1), nathan (1), noor (1), pippa (1), tomi (1), trixie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_freya_invite` → `bf_embers` (Tag 5)
- `freya_invited` → `freya_evening` (Tag 2), `bf_freya_door` (Tag 5)
- `freya_v2` → `freya_evening` (Tag 2), `bf_freya_door` (Tag 5)
- `freya_not_yet` → `freya_evening` (Tag 2), Logik in 41-freya-evenings.js
- `freya_declined` → `freya_evening` (Tag 2), `tod_night` (Tag 3), `ff_pit` (Tag 12), `ff_arrive` (Tag 12), `ff_late` (Tag 12), Logik in 41-freya-evenings.js, +2
<!-- GEN:END -->
