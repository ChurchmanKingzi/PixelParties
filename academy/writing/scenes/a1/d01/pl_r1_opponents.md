---
id: pl_r1_opponents
title: "Pause 1: Gespräche vor den Domes"
day: 1
time: "13:56"
block: Placement-Nachmittag
strand: spine
duty: optional
thread: placement
covers: [pl1_rox, pl1_rana, pl1_nathan, pl1_branden, pl1_hedda, pl1_tomi, pl1_freddie, pl1_inya, pl1_anni, pl1_ed, pl1_tobias, pl1_ashton, pl1_jessica, pl1_fiona, pl1_sammy, pl1_maisie]
status: ok
---

# Pause 1: Gespräche vor den Domes

## Kurzfassung
Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Nathan und Branden kommen von selbst auf ihn zu.

## Festgelegt
- Die Figuren stehen nur da, wenn ihr Spiel zur Uhrzeit vorbei ist. Begegnungen höchstens eine zugleich, mindestens acht Minuten Abstand: Nathan (ab +4 bis zum Aushang, `pl_enc_nathan`), Branden (ab +14, `pl_enc_branden`).
- Rox (`pl1_rox`): misst, wie lange man von der Tür zum Stuhl und wieder hinaus braucht; Rowans Spiel war das schnellste in beiden Domes. „Did you see my hands?“ – „I'll say something when I've got something worth saying.“ (`pl_rox_asked`).
- Rana (`pl1_rana`) sitzt hinter Dome 1 auf dem Bordstein und schneidet immer dieselben drei Karten nach oben. Über ihr Deck reden (`pl_rana_build`, +2), Locust zurückgeben (`pl_locust_back`, +2), „Are you all right?“ (−1) oder still dazusetzen: dann erzählt sie, dass **Santángel ihr Formular für die Wiederholung unterschrieben hat** und vier Minuten zugeschaut hat (`pl_rana_santangel`, `rana_said_repeating`, +2).
- Nathan: Rowan kann ihm Ranas Namen sagen (`pl_nathan_rana`). Branden will ein Spiel; „After the placements“ setzt `pl_branden_after`. Hedda sammelt Unterschriften (`pl_hedda_signed`). Ed: auf der Bank nach dem Vogel suchen (`pl_ed_bird`).
- Weitere Kurzszenen: Tomi (nimmt keine Wetten gegen Rana an), Freddie, Inya, Anni, Tobias, Ashton, Jessica, Fiona, Sammy, Maisie.

## Ton
Gewusel, Erleichterung und Nervosität gemischt; viele kurze Charaktermomente.

## Offene Fäden
- Ranas Groll gegen Santángel.
- Brandens Spiel „after the placements“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (16, zusammen ~3379 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl1_rox` — 47-placement-afternoon.js:571 · ~133 Wörter
- `pl1_rana` — 47-placement-afternoon.js:799 · ~441 Wörter
- `pl1_nathan` — 47-placement-afternoon.js:868 · ~534 Wörter
- `pl1_branden` — 47-placement-afternoon.js:930 · ~433 Wörter
- `pl1_hedda` — 47-placement-afternoon.js:986 · ~109 Wörter
- `pl1_tomi` — 47-placement-afternoon.js:1020 · ~276 Wörter
- `pl1_freddie` — 47-placement-afternoon.js:1060 · ~93 Wörter
- `pl1_inya` — 47-placement-afternoon.js:1084 · ~155 Wörter
- `pl1_anni` — 47-placement-afternoon.js:1117 · ~112 Wörter
- `pl1_ed` — 47-placement-afternoon.js:1143 · ~219 Wörter
- `pl1_tobias` — 47-placement-afternoon.js:1181 · ~95 Wörter
- `pl1_ashton` — 47-placement-afternoon.js:1211 · ~241 Wörter
- `pl1_jessica` — 47-placement-afternoon.js:1249 · ~203 Wörter
- `pl1_fiona` — 47-placement-afternoon.js:1288 · ~144 Wörter
- `pl1_sammy` — 47-placement-afternoon.js:1320 · ~97 Wörter
- `pl1_maisie` — 47-placement-afternoon.js:1351 · ~94 Wörter

**Auslöser:**
- Platz `trial_dome` (rox) → `pl1_rox`
- Platz `trial_dome` (rana) → `pl1_rana`
- Ereignis `pl_enc_nathan` → `pl1_nathan`, Tag 1
- Platz `trial_dome` (nathan) → `pl1_nathan`
- Ereignis `pl_enc_branden` → `pl1_branden`, Tag 1
- Platz `trial_dome` (branden) → `pl1_branden`
- Platz `trial_dome` (hedda) → `pl1_hedda`
- Platz `trial_dome` (tomi) → `pl1_tomi`
- Platz `trial_dome` (freddie) → `pl1_freddie`
- Platz `trial_dome` (inya) → `pl1_inya`
- Platz `trial_dome` (anni) → `pl1_anni`
- Platz `trial_dome` (ed) → `pl1_ed`
- Platz `trial_dome` (tobias) → `pl1_tobias`
- Platz `trial_dome` (ashton) → `pl1_ashton`
- Platz `trial_dome` (jessica) → `pl1_jessica`
- Platz `trial_dome` (fiona) → `pl1_fiona`
- Platz `trial_dome` (sammy) → `pl1_sammy`
- Platz `trial_dome` (maisie) → `pl1_maisie`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `pl_rox_asked` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"And mine?"“]
- `pl_has_locust` ← `pl_find_locust` (Tag 1, „Ranas Locust auf dem Teppich“)
- `pl_locust_back` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done › wenn pl_locust_zeynep]
- `rana_said_repeating` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht isle_rana_done › wenn placement_done]
- $pl_enc ← (Motor/Hülle oder nie gesetzt)
- `met_branden` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht met_branden]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht isle_branden_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); +3
- weiß `branden_4` („He has asked Georgie for a game at every nationals since he was eight…“) ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn met_branden › wenn met_georgie && !branden_asked_georgie && !cha…]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht (chat_branden_1 || !branden_said_champion) && (chat_brande…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id]]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; +2
- `isle_ashton_done` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht isle_ashton_done]
- `met_ashton` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht isle_ashton_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +8
- `isle_jessica_done` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done]
- `met_sammy` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy]; +10
- `met_maisie` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]; +5

**Entscheidungen des Spielers:**
- `pl1_rox` Auswahl
  - „"Did you see my hands?"“ (nur wenn !pl_rox_asked) → rox erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); Rowan erfährt rox_x_watches_hands („She watches players' hands rather than their cards.“); +pl_rox_asked; Notiz rox: „Saw your hands shake at th…
  - „"What are you timing?"“ → Rowan erfährt rox_x_times_walks („She times how long players take to walk to the table and away from it; out is always fast…“); rox erfährt von Rowan rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“)
  - „Nod, and leave her to it.“
- `pl1_rana` Auswahl [wenn nicht pl1_rana_done]
  - „"The Locust line was good. You set it up two turns early."“ (nur wenn s.duels["placement_rana"] === "won") → Rowan erfährt rana_4 („Her Cybug list is entirely her own build and nobody on the ladder runs it the same way.“); Rowan erfährt rana_like_2 („Specific, technical praise of a build or a line“); Rowan erfährt rana_habit („a muttered 'whatever' to close a subjec…
  - „"What should I have done on turn four?"“ (nur wenn !R1W(s)) → Rowan erfährt rana_like_1 („Being argued with as an equal“); Affection rana +2 (Asked her, as an equal); +pl_rana_build
  - „Give her the Locust from the carpet.“ (nur wenn pl_has_locust && !pl_locust_back) → Affection rana +2 (Brought back her Locust); +pl_locust_back
  - „"Are you all right?"“ → Rowan erfährt rana_dislike_1 („Pity, pep talks, 'you'll get it next time'“); Affection rana -1 (Asked if she was all right)
  - „Sit down on the curb, a few feet away, and say nothing.“ → Rowan erfährt santangel_x_watched_rowan („He watched the first four minutes of Rowan's placement game against Rana from the door.“), santangel_4 („He signs off on every hold-back and promotion in Competitive Play personally.“), rana_x_blames_santangel („She r…
- `pl1_nathan` Auswahl [wenn nicht pl_enc_nathan]
  - „"Her name's Rana."“ → Haltung nathan→rana +1 (Rowan made him hear how 'repeating year' sounds); Rowan erfährt rana_x_dorm („She lives in Bungalow 3 in the Commons, with Inya and Livvie.“), inya_x_bungalow3 („She has the bed by the door in Bungalow 3 of the Commons, under bunny bun…
  - „"Who's still playing?"“ (nur wenn OPEN(s, 1) > 0)
  - „"Nathan. Indoor voice."“
- `pl1_branden` Auswahl [wenn nicht pl_enc_branden]
  - „"Not between rounds, Branden."“
  - „"After the placements. If there's time."“ → branden erfährt von Rowan rowan_x_promised_branden („He told Branden they could play after the placements, if there was time.“); Rowan erfährt branden_x_ancient („He calls anyone older than him 'ancient'.“), branden_x_memory („He says his memory is his best t…
  - „"Who are you hoping for next?"“ → Rowan erfährt branden_4 („He has asked Georgie for a game at every nationals since he was eight, nine friendlies in…“)
- `pl1_hedda` Auswahl [wenn nicht pl1_hedda_seen]
  - „Sign it.“ → hedda erfährt von Rowan rowan_x_signed_hedda_petition („He signed Hedda's petition during the placements.“); Rowan erfährt hedda_like_1 („Signing the petition and meaning it“); Affection hedda +1 (Signed her petition); +pl_hedda_signed
  - „"He's my roommate."“ → hedda erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“)
- `pl1_tomi` Auswahl
  - „"What's the book saying?"“ → Rowan erfährt teobalt_x_pocket_watch („He plays with a pocket watch open on the felt and plays the clock.“)
  - „"How did yours go?"“ → Rowan erfährt freddie_x_placement_r1 („She beat Tomi in her first placement game.“), tomi_x_placement_r1 („He lost to Freddie in his first placement game.“), freddie_x_swimmer („She swims; she came to the first supper with her hair still wet.“); Rowan erfährt…
  - „"Anybody betting against Rana?"“ → Rowan erfährt tomi_x_no_bets_on_rana („He won't take bets against Rana: 'You don't make book on a Commons kid having a bad year.'“), tomi_3 („He never cheats a Commons kid and gives first-timers one free bad trade back.“); Affection tomi +1 (Asked the right q…
  - „Leave him to it.“
- `pl1_inya` Auswahl [wenn nicht pl1_inya_seen]
  - „"You share a bungalow with Rana, don't you?"“ → Rowan erfährt rana_x_hung_sheet („She has hung a sheet round her bed in Bungalow 3 to shut her roommates out.“), inya_x_rabbits („She loves rabbits and brings them into everything.“)
  - „"Good luck in round two."“ → Rowan erfährt inya_x_beat_rowan_meaning („She wants Rowan to keep winning, so that beating him means something.“)
- `pl1_ed` Auswahl [wenn nicht pl1_ed_seen]
  - „"How did your game go?"“ → Rowan erfährt ed_x_placement_r1 („He lost to Tobias in his first placement game.“), tobias_x_placement_r1 („He beat Ed in his first placement game.“)
  - „Lie down on the bench and look for the bird.“ → Affection ed +2 (Looked for the bird); +pl_ed_bird
  - „"Do my hands really look like that?"“
- `pl1_tobias` Auswahl [wenn nicht pl1_tobias_seen]
  - „"Watching them for whom?"“
  - „"How did your first go?"“ → Rowan erfährt tobias_x_placement_r1 („He beat Ed in his first placement game.“), ed_x_placement_r1 („He lost to Tobias in his first placement game.“), ed_x_dome_bird („He spent the placements watching for a small brown bird in the roof of the domes.“)
- `pl1_ashton` Auswahl [wenn nicht pl1_ashton_seen]
  - „"The draw has a sense of humor."“
  - „"Did you see any of the cards at all?"“ (nur wenn !isle_ashton_done) → Rowan erfährt ashton_x_eyes_jessica („He still watches Jessica Montclair when he thinks nobody notices.“)
  - „"Look at the cards, not the faces."“ (nur wenn isle_ashton_done) → Rowan erfährt ashton_x_eyes_jessica („He still watches Jessica Montclair when he thinks nobody notices.“); Affection ashton +1 (Gave him back his own advice)
  - „Leave him walking his line.“
- `pl1_jessica` Auswahl [wenn nicht pl1_jessica_seen]
  - „"How's the loudspeaker?"“ (nur wenn isle_jessica_done)
  - „"Is it always this loud out here?"“ (nur wenn !isle_jessica_done)
  - „"Good luck in round two."“
- `pl1_fiona` Auswahl [wenn nicht pl1_fiona_seen]
  - „"That's Sammy. He'll follow you around now."“ (nur wenn met_sammy) → fiona erfährt von Rowan sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does it; he insists it is…“)
  - „"Is it hot, in all that lace?"“ → Rowan erfährt fiona_x_voice_act („Her low, eerie voice is put on; for a second at a time it slips into an ordinary one.“), fiona_dislike_5 („Sunburn“)
- `pl1_sammy` Auswahl [wenn nicht pl1_sammy_seen]
  - „"Congratulations?"“
  - „"You know she's just a person, right?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt rox_x_times_walks („She times how long players take to walk to the table and away from it; out is always fast…“) (`pl1_rox`)
- Rowan erfährt rana_x_cuts_three („When she is upset she cuts the same three cards to the top of her deck, over and over.“) — wenn nicht pl1_rana_done (`pl1_rana`)
- +pl1_rana_done — wenn nicht pl1_rana_done (`pl1_rana`)
- nathan erfährt von Rowan hedda_x_petition_nathan („On placement day she started a petition against shouting in the domes, aimed at Nathan Wh…“) — wenn nicht pl_enc_nathan (`pl1_nathan`)
- Rowan erfährt nathan_x_placement_r1 („He beat Hedda in his first placement game.“), hedda_x_placement_r1 („She lost to Nathan in her first placement game.“), hedda_x_petition_nathan („On placement day she started a petition against shouting in the domes, aimed at Nathan Wh…“), nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“) — wenn nicht pl_enc_nathan (`pl1_nathan`)
- nathan erfährt von Rowan rowan_x_placement_r1 („How his first placement game, against Rana Marika, went.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“) — wenn nicht pl_enc_nathan › wenn s.duels["placement_rana"] === "won" (`pl1_nathan`)
- nathan erfährt von Rowan rowan_x_placement_r1 („How his first placement game, against Rana Marika, went.“) — wenn nicht pl_enc_nathan › wenn !R1W(s) (`pl1_nathan`)
- +pl_enc_nathan — wenn nicht pl_enc_nathan (`pl1_nathan`)
- lernt branden kennen (Branden Sunflower) — wenn nicht pl_enc_branden (`pl1_branden`)
- Rowan erfährt branden_x_placement_r1 („He beat Maisie in his first placement game.“), maisie_x_placement_r1 („She lost to Branden in her first placement game.“), maisie_x_ta_love („She calls everybody 'love' and says 'ta' for thanks.“) — wenn nicht pl_enc_branden (`pl1_branden`)
- branden erfährt von Rowan maisie_x_ta_love („She calls everybody 'love' and says 'ta' for thanks.“) — wenn nicht pl_enc_branden (`pl1_branden`)
- Haltung branden→maisie +1 (She said 'ta, love' after he beat her) — wenn nicht pl_enc_branden (`pl1_branden`)
- +pl_enc_branden — wenn nicht pl_enc_branden (`pl1_branden`)
- lernt hedda kennen (Hedda Njord) — wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)] (`pl1_hedda`)
- Rowan erfährt hedda_1 („She carries a megaphone and uses it at breakfast.“), hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“) — wenn nicht pl1_hedda_seen (`pl1_hedda`)
- lernt hedda kennen (Hedda Njord) — wenn nicht pl1_hedda_seen (`pl1_hedda`)
- Haltung hedda→nathan -1 (He celebrated at full volume in a dome while others were st…) — wenn nicht pl1_hedda_seen (`pl1_hedda`)
- Rowan erfährt hedda_x_petition_nathan („On placement day she started a petition against shouting in the domes, aimed at Nathan Wh…“), nathan_x_placement_r1 („He beat Hedda in his first placement game.“) — wenn nicht pl1_hedda_seen (`pl1_hedda`)
- +pl1_hedda_seen — wenn nicht pl1_hedda_seen (`pl1_hedda`)
- Rowan erfährt tomi_x_bungalow5 („He lives in Bungalow 5 of the Commons and trades from its step.“), tomi_1 („He runs the unofficial Commons trade binder and knows every price on the island.“) — wenn !s.flags["met_" + id] (`pl1_tomi`)
- lernt tomi kennen (Tomás Reyes) (`pl1_tomi`)
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) (`pl1_tomi`)
- +pl1_tomi_seen (`pl1_tomi`)
- Rowan erfährt freddie_x_spectral („She lives in Spectral Tower, and doesn't want it held against her.“), freddie_x_swimmer („She swims; she came to the first supper with her hair still wet.“) — wenn nicht pl1_freddie_seen › wenn !s.flags["met_" + id] (`pl1_freddie`)
- lernt freddie kennen (Freddie Camara) — wenn nicht pl1_freddie_seen (`pl1_freddie`)
- Rowan erfährt freddie_x_placement_r1 („She beat Tomi in her first placement game.“), tomi_x_placement_r1 („He lost to Freddie in his first placement game.“), freddie_x_sea_creatures („She draws everybody she meets as a sea creature; Rowan is an octopus.“), freddie_x_deck („Her deck leans on Silent Water Mizune; she says Mizune does everything.“) — wenn nicht pl1_freddie_seen (`pl1_freddie`)
- Haltung freddie→tomi +1 (He was gracious about losing to her) — wenn nicht pl1_freddie_seen (`pl1_freddie`)
- +pl1_freddie_seen — wenn nicht pl1_freddie_seen (`pl1_freddie`)
- Rowan erfährt freddie_x_sea_creatures („She draws everybody she meets as a sea creature; Rowan is an octopus.“) — wenn pl1_freddie_seen (`pl1_freddie`)
- Rowan erfährt inya_x_bungalow3 („She has the bed by the door in Bungalow 3 of the Commons, under bunny bunting, and calls …“), inya_x_placement_r1 („She beat Anni in her first placement game.“) — wenn nicht pl1_inya_seen › wenn !s.flags["met_" + id] (`pl1_inya`)
- lernt inya kennen (Inya Bell) — wenn nicht pl1_inya_seen (`pl1_inya`)
- Rowan erfährt inya_x_placement_r1 („She beat Anni in her first placement game.“), anni_x_placement_r1 („She lost to Inya in her first placement game.“), anni_habit („citing the paragraph number of whatever has just been broken“) — wenn nicht pl1_inya_seen (`pl1_inya`)
- inya erfährt von Rowan rowan_x_placement_r1 („How his first placement game, against Rana Marika, went.“) — wenn nicht pl1_inya_seen › wenn s.duels["placement_rana"] === "won" (`pl1_inya`)
- Rowan erfährt inya_x_rates_rana („She thinks Rana is better than her gray collar.“) — wenn nicht pl1_inya_seen › wenn !R1W(s) (`pl1_inya`)
- inya erfährt von Rowan rowan_x_placement_r1 („How his first placement game, against Rana Marika, went.“) — wenn nicht pl1_inya_seen › wenn !R1W(s) (`pl1_inya`)
- +pl1_inya_seen — wenn nicht pl1_inya_seen (`pl1_inya`)
- lernt anni kennen (Anneliese Brandt) — wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)] (`pl1_anni`)
- Rowan erfährt anni_2 („She carries a red pen and writes people up, legibly, with the paragraph number — though s…“) — wenn nicht pl1_anni_seen (`pl1_anni`)
- anni erfährt von Rowan rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“) — wenn nicht pl1_anni_seen › wenn !s.flags["met_" + id] (`pl1_anni`)
- Rowan erfährt anni_x_judging_track („She is on the Auxiliary judging track and lives in the Spectral Tower.“) — wenn nicht pl1_anni_seen › wenn !s.flags["met_" + id] (`pl1_anni`)
- lernt anni kennen (Anneliese Brandt) — wenn nicht pl1_anni_seen (`pl1_anni`)
- Rowan erfährt anni_x_placement_r1 („She lost to Inya in her first placement game.“), inya_x_placement_r1 („She beat Anni in her first placement game.“), anni_habit („citing the paragraph number of whatever has just been broken“) — wenn nicht pl1_anni_seen (`pl1_anni`)
- Rowan erfährt anni_x_hesitation („She hates hesitating over a ruling and writes it down whenever she does.“) — wenn nicht pl1_anni_seen (`pl1_anni`)
- +pl1_anni_seen — wenn nicht pl1_anni_seen (`pl1_anni`)
- Rowan erfährt anni_4 („Her rule booklets are filed by edition, and she can tell you what changed in each.“) — wenn pl1_anni_seen (`pl1_anni`)
- Rowan erfährt ed_x_dorm („He lives in Bungalow 5 in the Commons, with Tomi and Viktor.“) — wenn nicht pl1_ed_seen › wenn !s.flags["met_" + id] (`pl1_ed`)
- lernt ed kennen (Ed Venture) — wenn nicht pl1_ed_seen (`pl1_ed`)
- Rowan erfährt ed_x_dome_bird („He spent the placements watching for a small brown bird in the roof of the domes.“) — wenn nicht pl1_ed_seen (`pl1_ed`)
- ed erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“) — wenn nicht pl1_ed_seen (`pl1_ed`)
- +pl1_ed_seen — wenn nicht pl1_ed_seen (`pl1_ed`)
- lernt tobias kennen (Tobias Crowe) — wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)] (`pl1_tobias`)
- Rowan erfährt tobias_deck („Plays Smash and Grab (Andras, with Sid).“) — wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)] (`pl1_tobias`)
- Rowan erfährt tobias_x_back_to_wall („He sits with his hood up and his back to the wall.“) — wenn nicht pl1_tobias_seen (`pl1_tobias`)
- Rowan erfährt tobias_x_dorm („He lives in Bungalow 6 in the Commons, with Sammy and Dmitri.“) — wenn nicht pl1_tobias_seen › wenn !s.flags["met_" + id] (`pl1_tobias`)
- lernt tobias kennen (Tobias Crowe) — wenn nicht pl1_tobias_seen (`pl1_tobias`)
- Rowan erfährt tobias_x_watches_bags („He keeps watch over the bags the rich students leave lying about, for their sake.“), tobias_dislike_1 („Wealth worn as a right“) — wenn nicht pl1_tobias_seen (`pl1_tobias`)
- +pl1_tobias_seen — wenn nicht pl1_tobias_seen (`pl1_tobias`)
- Rowan erfährt ashton_1 („He buys roses at the town boutique on account and has given one to every woman in the yea…“) — wenn nicht pl1_ashton_seen (`pl1_ashton`)
- lernt ashton kennen (Ashton Beaumont-Lyle) — wenn nicht pl1_ashton_seen (`pl1_ashton`)
- weiß von Beziehung ashton–jessica — wenn nicht pl1_ashton_seen (`pl1_ashton`)
- … und 32 weitere

**Figuren (Anzahl Redezeilen):** nathan (25), branden (20), rana (14), tomi (10), ashton (10), jessica (10), inya (8), ed (8), fiona (8), rox (6), hedda (6), anni (6), tobias (6), sammy (6), maisie (6), freddie (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `rana_4` („Her Cybug list is entirely her own build and nobody on the ladder run…“) → Freetime rana
- `pl_locust_back` → `placement_r2` (Tag 1, „Placement Runde 2“), `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `rana_said_repeating` → `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- `pl1_rana_done` → `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“)
- `pl_branden_after` → `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“)
- weiß `branden_4` („He has asked Georgie for a game at every nationals since he was eight…“) → Freetime branden
- weiß `hedda_4` („She starts a new petition roughly every week and actually collects th…“) → Freetime teobalt
- `pl1_tomi_seen` → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- weiß `inya_x_rates_rana` („She thinks Rana is better than her gray collar.“) → Freetime inya
- weiß `rana_x_hung_sheet` („She has hung a sheet round her bed in Bungalow 3 to shut her roommate…“) → Freetime rana
- `pl1_ed_seen` → `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“), Logik in 47-placement-afternoon.js
- `pl1_tobias_seen` → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Logik in 47-placement-afternoon.js
- weiß `maisie_x_humming_box` („She warned the staff that the junction box at Dome 2 hums flat, and n…“) → `placement_r3` (Tag 1, „Placement Runde 3“), Freetime maisie
- `pl1_maisie_seen` → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
<!-- GEN:END -->
