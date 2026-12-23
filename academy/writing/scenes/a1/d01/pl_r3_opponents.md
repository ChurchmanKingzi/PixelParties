---
id: pl_r3_opponents
title: "Pause 3 und danach: Gespräche"
day: 1
time: "15:24"
block: Placement-Nachmittag
strand: spine
duty: optional
thread: placement
covers: [pl3_opp, pl3_rana, pl3_tomi, pl3_nathan, pl3_inya, pl3_georgie, pl3_branden, pl3_ashton, pl3_jessica]
status: ok
---

# Pause 3 und danach: Gespräche

## Kurzfassung
Nach Runde 3 warten alle auf die Karten. Rowans letzter Gegner kommentiert das Spiel, Rana und Nathan nennen ihre Bilanzen, Inya kommt auf ihn zu. Nach den Rangkarten treffen sich auf dem Rasen Georgie, Branden, Ashton und Jessica.

## Festgelegt
- `pl3_opp`: der Gegner aus Runde 3 (Nathan „It's a family loss!“, Hedda „Pre-Winners' Final“, Sammy „Defeat becomes me“ usw.; andere Zeilen als direkt am Tisch, `PL_OPP`).
- Rana: „One and two. Reyes in the last.“ (nach Sieg Rowans) bzw. „Two and one. Bell got me in the middle.“ Tomi: „Oh and three! … Retired.“; Jun-ho und Teobalt sind Mitbewohner.
- Nathan (falls nicht Gegner): „Bell got me! … TWO AND ONE, Rowan!“
- Inya (Begegnung ab +7, `pl_enc_inya`): drei Siege; ihr Notizbuch über verlorene Spiele (`inya_3`).
- Nach den Karten: Georgie (3–0; „How was the walking in?“ nur mit `georgie_bench_promise` oder bekanntem `georgie_x_minds_walking_in`), Branden und Ashton (reagieren auf ihre Rangkarte; die zehnte Entschuldigung bzw. „very dull, and I loved it“ nur, wenn `pla3_georgie-branden` bzw. `pla3_ashton-viktor` nicht lief), Jessica.

## Ton
Erschöpfte Bilanz, leicht feierlich; die Danach-Szenen schon gelöst.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (9, zusammen ~1250 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl3_opp` — 47-placement-afternoon.js:2110 · ~331 Wörter
- `pl3_rana` — 47-placement-afternoon.js:2122 · ~68 Wörter
- `pl3_tomi` — 47-placement-afternoon.js:2136 · ~36 Wörter
- `pl3_nathan` — 47-placement-afternoon.js:2149 · ~37 Wörter
- `pl3_inya` — 47-placement-afternoon.js:2166 · ~309 Wörter
- `pl3_georgie` — 47-placement-afternoon.js:2280 · ~158 Wörter
- `pl3_branden` — 47-placement-afternoon.js:2313 · ~119 Wörter
- `pl3_ashton` — 47-placement-afternoon.js:2336 · ~121 Wörter
- `pl3_jessica` — 47-placement-afternoon.js:2351 · ~71 Wörter

**Auslöser:**
- Platz `trial_dome` (baylee) → `pl3_opp`
- Platz `trial_dome` (leona) → `pl3_opp`
- Platz `trial_dome` (dmitri) → `pl3_opp`
- Platz `trial_dome` (maisie) → `pl3_opp`
- Platz `trial_dome` (hedda) → `pl3_opp`
- Platz `trial_dome` (trixie) → `pl3_opp`
- Platz `trial_dome` (sammy) → `pl3_opp`
- Platz `trial_dome` (rana) → `pl3_rana`
- Platz `trial_dome` (tomi) → `pl3_tomi`
- Platz `trial_dome` (nathan) → `pl3_nathan`
- Ereignis `pl_enc_inya` → `pl3_inya`, Tag 1
- Platz `trial_dome` (inya) → `pl3_inya`
- Platz `trial_dome` (georgie) → `pl3_georgie`
- Platz `trial_dome` (branden) → `pl3_branden`
- Platz `trial_dome` (ashton) → `pl3_ashton`
- Platz `trial_dome` (jessica) → `pl3_jessica`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `pl1_rana_done` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done]
- weiß `inya_3` („She keeps a tally of every loss in the back of a notebook, with one l…“) ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn !(chat_inya_1 && chat_inya_2 && chat_inya_3 && chat_inya_x && (d…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn nicht !(s.duels["ferry_inya"]==="won")]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn nicht isle_inya_done › wenn ferry_inya_lost]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn nicht isle_inya_done]; +4
- $pl_enc ← (Motor/Hülle oder nie gesetzt)
- `georgie_bench_promise` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done › Option „"Would it help to have a frien…]
- `pl_georgie_bench` ← `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht plw1_georgie-magnus › wenn georgie_bench_promise]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn plw1_georgie-magnus › wenn georgie_bench_promise]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht plw2_georgie-gideon › wenn georgie_bench_promise]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn plw2_georgie-gideon › wenn georgie_bench_promise]; +2
- weiß `georgie_x_minds_walking_in` („Before a duel she minds the walking in, not the game.“) ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done]
- `pl_branden_after` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_branden › Option „"After the placements. If there's…]
- `pla3_georgie-branden` ← `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- `pla3_ashton-viktor` ← `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- `placement_lost` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) < 2]
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `pl3_inya` Auswahl [wenn nicht pl_enc_inya]
  - „"Congratulations. Really."“ → Affection inya +1 (Meant it, and kept it short)
  - „"Write something anyway. What you'd do if you'd lost."“ → Affection inya +2 (Gave her something to write); Notiz inya: „Went three and oh in the placements and found it unsettling to have nothing to write in t…“
  - „"Who's next for you? Tomorrow, I mean."“ → Rowan erfährt inya_x_ladder_plan („On the ladder she means to take on whoever is twenty places above her, every day.“)
- `pl3_georgie` Auswahl
  - „"Three wins. You should be proud."“ → Rowan erfährt hana_5 („She looks out for the fourteen-year-old prodigy with a fierceness that surprises people.“)
  - „"How was the walking in?"“ (nur wenn KNOWS(s, "georgie_x_minds_walking_in") || georgie_bench_promise) → Rowan erfährt georgie_x_counts_steps („She counts her steps under her breath when she is nervous.“); Affection georgie +1 (Asked the right question)
  - „"You look like somebody who's just been let out of somewhere."“ (nur wenn !(KNOWS(s, "georgie_x_minds_walking_in") || georgie_bench_promise)) → Rowan erfährt georgie_x_counts_steps („She counts her steps under her breath when she is nervous.“); Affection georgie +1 (Noticed without making a fuss)
- `pl3_branden` Auswahl
  - „"Not today, Branden. Today's done."“ → Rowan erfährt branden_x_ten („He is ten years old.“)
  - „"Next time she'll say sorry eleven times."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sammy_x_placement („He won at most one of his three placement games.“), sammy_x_voice_act („His low, slow voice is put on; his own is soft and flat-voweled.“) — wenn Y3(s) === "sammy" (`pl3_opp`)
- Rowan erfährt trixie_x_placement („She won at most one of her three placement games.“), trixie_deck („Plays Bzzz-BOOM (Bomblebees).“) — wenn Y3(s) === "trixie" (`pl3_opp`)
- Rowan erfährt hedda_x_placement („She won at most one of her three placement games.“) — wenn Y3(s) === "hedda" (`pl3_opp`)
- Rowan erfährt maisie_x_placement („In the placements she lost to Branden and won her second game; her last game decided betw…“), maisie_4 („Her deck is a row of machines that borrow against the future and has to win before the de…“) — wenn Y3(s) === "maisie" (`pl3_opp`)
- Rowan erfährt dmitri_x_placement („In the placements he lost to Leona and beat Tomi; his last game decided between 1–2 and 2…“), dmitri_x_insomnia („He has insomnia, and says waiting is the only thing it teaches.“) — wenn Y3(s) === "dmitri" (`pl3_opp`)
- Rowan erfährt leona_x_placement („In the placements she beat Dmitri and lost to Sunny; her last game decided between 2–1 an…“) — wenn Y3(s) === "leona" (`pl3_opp`)
- Rowan erfährt baylee_x_placement („He beat Trixie and Eloise in the placements and finished 2–1 or 3–0, depending on his las…“), baylee_x_yup („He answers most things with a single 'yup'.“) — wenn Y3(s) === "baylee" (`pl3_opp`)
- Rowan erfährt nathan_x_placement („He beat Hedda and Pippa in the placements and finished 2–1 or 3–0, depending on his last …“) — wenn Y3(s) === "nathan" (`pl3_opp`)
- Rowan erfährt rana_x_placement („In the placements she lost to Inya and beat Tomi; her record turned on her first game, ag…“), rana_habit („a muttered 'whatever' to close a subject she cares about“) — wenn s.duels["placement_rana"] === "won" (`pl3_rana`)
- Rowan erfährt rana_x_placement („In the placements she lost to Inya and beat Tomi; her record turned on her first game, ag…“), rana_habit („a muttered 'whatever' to close a subject she cares about“) — wenn !R1W(s) (`pl3_rana`)
- Rowan erfährt tomi_x_placement („He went 0–3 in the placements.“), tomi_deck („Keeps no deck of his own; plays a borrowed Free Port deck.“) (`pl3_tomi`)
- Rowan erfährt junho_x_rooms_with_teobalt („He shares a room in Rare Hall with Teobalt Fullington.“), tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) (`pl3_tomi`)
- Rowan erfährt nathan_x_placement („He beat Hedda and Pippa in the placements and finished 2–1 or 3–0, depending on his last …“), inya_x_placement („She went 3–0 in the placements.“) — wenn nicht Y3(s) === "nathan" (`pl3_nathan`)
- Rowan erfährt baylee_x_yup („He answers most things with a single 'yup'.“) — wenn nicht Y3(s) === "nathan" (`pl3_nathan`)
- lernt inya kennen (Inya Bell) — wenn nicht pl_enc_inya (`pl3_inya`)
- Rowan erfährt inya_x_placement („She went 3–0 in the placements.“) — wenn nicht pl_enc_inya (`pl3_inya`)
- Rowan erfährt inya_3 („She keeps a tally of every loss in the back of a notebook, with one line on what she shou…“) — wenn nicht pl_enc_inya (`pl3_inya`)
- inya erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht pl_enc_inya (`pl3_inya`)
- Rowan erfährt rana_habit („a muttered 'whatever' to close a subject she cares about“) — wenn nicht pl_enc_inya (`pl3_inya`)
- +pl_enc_inya — wenn nicht pl_enc_inya (`pl3_inya`)
- lernt georgie kennen (Georgie Santa) (`pl3_georgie`)
- Rowan erfährt georgie_x_placement („She went 3–0 in the placements.“), georgie_habit („'sorry' after winning“) (`pl3_georgie`)
- georgie erfährt von Rowan rowan_x_georgie_bench („He kept his promise and sat at the side of the bench while Georgie played her placements.“) — wenn pl_georgie_bench (`pl3_georgie`)
- Rowan erfährt georgie_x_counts_steps („She counts her steps under her breath when she is nervous.“) — wenn georgie_bench_promise && !pl_georgie_bench (`pl3_georgie`)
- georgie erfährt von Rowan rowan_x_missed_georgie_bench („He promised Georgie to sit at the side of the bench during her placements, and wasn't the…“) — wenn georgie_bench_promise && !pl_georgie_bench (`pl3_georgie`)
- lernt branden kennen (Branden Sunflower) (`pl3_branden`)
- Rowan erfährt branden_4 („He has asked Georgie for a game at every nationals since he was eight, nine friendlies in…“), georgie_habit („'sorry' after winning“) (`pl3_branden`)
- Rowan erfährt branden_x_placement („He went 2–1 in the placements.“), branden_x_ancient („He calls anyone older than him 'ancient'.“) (`pl3_branden`)
- lernt ashton kennen (Ashton Beaumont-Lyle) (`pl3_ashton`)
- Rowan erfährt ashton_x_placement („He went 1–2 in the placements.“) (`pl3_ashton`)
- ashton erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) (`pl3_ashton`)
- lernt jessica kennen (Jessica Montclair) (`pl3_jessica`)
- Rowan erfährt jessica_x_placement („She went 2–1 in the placements.“), jessica_x_respectable („She says she was sent to the Academy to be respectable.“) (`pl3_jessica`)
- Rowan erfährt jessica_x_ashton („She is not as indifferent to Ashton Beaumont-Lyle as she says, and would not tell him so.“) (`pl3_jessica`)

**Figuren (Anzahl Redezeilen):** inya (17), georgie (8), branden (7), ashton (5), nathan (4), jessica (4), baylee (2), dmitri (2), hedda (2), leona (2), maisie (2), sammy (2), trixie (2), rana (2), tomi (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `rana_x_placement` („In the placements she lost to Inya and beat Tomi; her record turned o…“) → Freetime rana
- weiß `tomi_x_placement` („He went 0–3 in the placements.“) → Freetime tomi
- weiß `inya_x_placement` („She went 3–0 in the placements.“) → Freetime inya
- weiß `inya_3` („She keeps a tally of every loss in the back of a notebook, with one l…“) → Freetime inya
- weiß `georgie_x_placement` („She went 3–0 in the placements.“) → Freetime pippa
- weiß `branden_4` („He has asked Georgie for a game at every nationals since he was eight…“) → `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), Freetime branden
<!-- GEN:END -->
