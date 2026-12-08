---
id: ferry_prologue
title: TODO
day: 1
time: "08:00"
block: 
strand: spine
duty: optional
covers: [ferry_prologue]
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

**Code-Szenen** (1, zusammen ~1743 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_prologue` — 10-10-ferry-deck.js:3 · ~1743 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_baylee` ← `placement_r3` (Tag 1); `tod_invite` (Tag 3)
- `met_nathan` ← `placement_r3` (Tag 1)

**Entscheidungen des Spielers:**
- „How do you introduce yourself?“
  - „"Rowan Vance. Yes, first-year, and I think I'm in the Commons as well, bungalow seven. I only got my housing two weeks …“
  - „"Rowan. Just Rowan for now. I'm in the Commons too, apparently. Have you had a look round the ship yet? Anything worth …“
  - „Shake his hand and say only that you are tired and new, and that you would rather listen for a while.“
- Auswahl
  - „"Yes, that's me. I won the Wildcard Qualifier two weeks ago, the last open seat of the year. I still feel a bit strange…“
  - „"Yes. But I would honestly rather the whole boat didn't hear about it before I've even found the lounge."“
  - „"That's me. Does the betting pool pay out to the winner of the mystery? I'd like a cut."“
- „What do you do?“
  - „"Show me this card table. I want to see how he plays."“
  - „"I'd like to have a look at the whole ship first. Come with me, if you want."“
  - „Stay at the rail and watch the island come closer.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“)
- Rowan erfährt baylee_x_holds_small („He is the tallest first-year by a head and a half and holds his shoulders in so that peop…“)
- Rowan erfährt nathan_deck („Plays War Room (War Counselors).“), nathan_x_dorm („He lives in Bungalow 7 in the Commons, with Baylee and Rowan.“), nathan_x_loves_gray („He has decided gray is the best color because it goes with everything.“)
- +met_nathan
- +deck_known_nathan
- Rowan erfährt baylee_x_dorm („He lives in Bungalow 7 in the Commons, with Nathan and Rowan.“)
- +met_baylee
- +flag_prologue_done
- nathan, baylee bezeugen rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“)
- $aff_nathan += 1
- +follow_nathan
- +follow_baylee
- +nathan_read_list
- nathan, baylee bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“)
- Rowan erfährt nathan_x_tells_everyone („He cannot keep news to himself; whatever he hears, the whole boat hears.“)
- +told_wildcard
- +ship_knows_wildcard
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“)
- +nathan_gave_tour
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“)
- Rowan erfährt gideon_x_refuses_inya („On the ferry he held the lounge table from before dawn, won three in a row and would not …“), tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“)
- Rowan erfährt jessica_1 („She brought three caskets to the island and wears a different piece of jewelry every day.“)

**Figuren (Anzahl Redezeilen):** nathan (22), baylee (11)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `met_nathan` → `or_season_pull` (Tag 2), `or_season` (Tag 2), Freetime lucas, Freetime keoni, Logik in 58-arc1-inside.js, Logik in 94-town-b.js
- `met_baylee` → `meet_baylee` (Tag 1)
- `flag_prologue_done` → `ferry_docks` (Tag 1), Logik in 00-world.js
- $aff_nathan → `ferry_arrival` (Tag 1)
- `follow_nathan` → `deck_rail` (Tag 1), `deck_collars` (Tag 1), `deck_lighthouse` (Tag 1), `deck_seasick` (Tag 1), `meet_ed` (Tag 1), `meet_georgie` (Tag 1), +52
- `follow_baylee` → `deck_rail` (Tag 1), `deck_collars` (Tag 1), `deck_lighthouse` (Tag 1), `deck_seasick` (Tag 1), `meet_ed` (Tag 1), `meet_georgie` (Tag 1), +51
- `nathan_read_list` → `meet_nathan` (Tag 1), `freya_night` (Tag 4)
- `told_wildcard` → `meet_pippa` (Tag 1), `lounge_first` (Tag 1), `meet_ashton` (Tag 1), `meet_sunny` (Tag 1), `meet_livvie` (Tag 1), `meet_cas` (Tag 1)
- `ship_knows_wildcard` → `meet_nathan` (Tag 1), `meet_pippa` (Tag 1), `meet_mikoto` (Tag 1), `lounge_first` (Tag 1), `meet_tomi` (Tag 1), `meet_noor` (Tag 1), +7
<!-- GEN:END -->
