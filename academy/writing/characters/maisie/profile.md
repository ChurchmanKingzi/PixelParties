---
id: maisie
kind: profile
---

# Maisie Voltage — Profil

> Grundlage: Bibel `cast.CAST.maisie` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
TODO: Wer sie ist, in drei bis fünf Sätzen; was sie antreibt.

## Stimme
TODO: Sprachregeln (Satzlänge, Wortwahl, Ticks, Anrede für Rowan, was sie NIE sagt), mit je einem kurzen Beleg.

## Dialogproben
TODO: 8–12 neue Beispielzeilen nach Lage (Begrüßung je Stufe, Ärger, Verlegenheit, Freude, über Karten/ihr Deck, wenn Rowan ein Geheimnis kennt).

## Geheimnisse
TODO: was, wer es weiß, wie und ab wann es herauskommen darf.

## Wünsche und Ängste
TODO

## Stärken und Schwächen
TODO

## Haltung zu Rowan nach Stufe
TODO: Stranger (≤25) / Friendly (≤50) / Friend (≤75) / Trusted (≤100): wie sie ihn behandelt, was sie anbietet, welche Themen sie öffnet, welche Dialogoptionen Rowan bekommen sollte.

## Wissenstore
TODO: Schlüsselwissen (Faktenschlüssel) → wie die Figur reagiert, sobald Rowan es weiß, und wie sie reagiert, wenn er es NICHT weiß.

## Kontinuität
TODO: was bereits gesagt/erlebt ist und nicht wiederholt werden darf; Running Gags; feste Details (Namen, Zahlen, Orte).

## Beziehungen
TODO: zu den anderen Figuren (kurz; Grundhaltungen stehen unten im GEN-Block).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · f · CM · commons B4 · Deck „Overdraft Mk. III (Debt-O-Trons)“ · nicht romanceable

### Auftritte in erzählten Szenen (17)

- Tag 1 08:00 · `meet_maisie` (character/optional, 61 Zeilen) — Auf dem windgeschützten Backbord-Laufgang steht ein Mädchen in öligem Overall auf einem umgedrehten Eimer, den Arm bis zum Ellbogen in einer tickenden Schottla…
- Tag 1 11:20 · `row_b4` (character/optional, 32 Zeilen) — Auf der Veranda von Bungalow 4 lötet Maisie an den Eingeweiden eines Projektors, Fiona sitzt mit Kerze und Sonnenschirm im tiefen Schatten, und Leona sitzt so …
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 6 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 6 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 15:13 · `placement_r3` (spine/mandatory, 3 Zeilen) — Die letzte Runde: elf Schritte von der Tür zum Stuhl. Rowans Gegnerin oder Gegner kommt aus der Commons-Reihe oder deren Umfeld (Nathan, Baylee, Leona, Dmitri,…
- Tag 2 11:00 · `or_tour_stations` (spine/mandatory, 5 Zeilen) — Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde en…
- Tag 3 21:45 · `tod_night` (side/mandatory, 34 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `pl_r1_watch`, `pl_r3_opponents`, `supper_call`, `day2_morning`, `day2_walk`, `or_lunch_tables`, `or_tour_commons_talks`, `sf_lesson`, `sf_friends`

### Kennenlernen (`met_maisie`)

- **Sicher** kennengelernt in: `placement_r3` (Tag 1, „Placement Runde 3“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Maisie Voltage **nie wieder vor**.
- Möglich auch in: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Freetime maisie

### Was Rowan über Maisie Voltage erfahren kann (56 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `maisie_habit` [habit] asking 'hold that a sec' and handing over whatever she is carrying — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“); Freetime maisie; Freetime maisie [Option „"Need a hand?"“]; Freetime maisie [Option „"Hold anything for you?"“ › wenn s.day === 3 && s.minutes >= 870 && s.m…]
- `maisie_x_anime` [hobby] She watches any anime where somebody builds something out of scrap, and shouts at the engineering. — *möglich*: Freetime bex [wenn !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key]
- `maisie_x_asks_first` [habit] She tries not to mend other people's things unasked, ever since next door's doorbell came back playing three tunes. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Do you mend everything you walk past?"“ › wenn !chat_maisie_ferry_3]
- `maisie_x_auntie_brenda` [family] She once set fire to her Auntie Brenda's caravan awning, and names her prototypes after her. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › Option…]
- `maisie_x_clubs` [hobby] She joined the AV crew and theater lights, and fixed The Top Deck's projector at the Club Fair for a crew badge. — *möglich*: Freetime maisie
- `maisie_x_dad_lathe` [family] Her dad works at a lathe; his hands go steady once he stops being watched. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]
- `maisie_x_dad_talker` [family] Her dad can talk a shopkeeper into anything: 'twenty and a story'. — *möglich*: Freetime maisie
- `maisie_x_dad_watched` [family] When she built her first projector, her dad docked her pocket money, then stood watching it for a long while. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Those are welding goggles. Did you bring them just for the ferry?"“ › …]
- `maisie_x_dorm` [history] She lives in Bungalow 4 in the Commons, with Fiona and Leona. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“); `meet_leona` (Tag 1, „Leona am Musterplan“) [Option „"The girl in the overalls, with the lamp. Do you know her?"“ › wenn cha…]; `meet_leona` (Tag 1, „Leona am Musterplan“) [Option „"The girl with the lamp is Maisie, by the way. Do you know her?"“ › wen…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn !s.flags["met_" + id]]; +3
- `maisie_x_drifts_off` [tic] When a problem grips her she goes quiet and drifts off mid-task; she asks people to tap the bench if it lasts over a minute. — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [Option „Watch Maisie work.“ › wenn !chat_maisie_done › Option „"How does it wor…]
- `maisie_x_goggles` [history] She has had her welding goggles since she was eleven; she took them off a shed hook and was later given them. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Those are welding goggles. Did you bring them just for the ferry?"“ › …]
- `maisie_x_northern_talk` [tic] She talks broad northern: 'love', 'owt', 'summat', 'me dad'. — **sicher**: `placement_r3` (Tag 1, „Placement Runde 3“); *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“)
- `maisie_x_real_surname` [family] Voltage really is on her birth certificate: her dad says it's destiny, her mother says it nearly stopped her marrying him. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Voltage? Is that your real name?"“]
- `maisie_x_ta_love` [tic] She calls everybody 'love' and says 'ta' for thanks. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn !s.flags["met_" + id]]
- `maisie_x_talks_to_machines` [habit] She talks to machines like animals: pats a mended lamp and says good morning to it so it won't sulk. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Is the lamp still behaving?"“ › wenn chat_maisie_ferry_done]; `meet_leona` (Tag 1, „Leona am Musterplan“) [Option „"The girl in the overalls, with the lamp. Do you know her?"“ › wenn cha…]; `meet_leona` (Tag 1, „Leona am Musterplan“) [Option „"The girl with the lamp is Maisie, by the way. Do you know her?"“ › wen…]
- `maisie_1` [trait] She has a workbench of projector parts on her bungalow porch, running off an extension cord nobody approved. — *möglich*: `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); `row_b4` (Tag 1, „Die Veranda von Bungalow 4“); `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Sieg]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Niederlage]; +2
- `maisie_2` [trait] She fixes anything that is put down near her, including things that were not broken. — **sicher**: `placement_r3` (Tag 1, „Placement Runde 3“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Do you mend everything you walk past?"“ › wenn !chat_maisie_ferry_3]; `meet_leona` (Tag 1, „Leona am Musterplan“) [Option „"You've been standing here a while. What have you seen?"“ › wenn !chat_…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); +1
- `maisie_3` [trait] She wants to make a hologram solid enough to touch, and talks about it as a matter of when. — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [Option „Watch Maisie work.“ › wenn !chat_maisie_done › Option „"How does it wor…]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Table tech. What do you actually want to do with it?"“ › wenn !chat_ma…]; Freetime maisie [Option „"What are you building?"“]
- `maisie_4` [trait] Her deck is a row of machines that borrow against the future and has to win before the debt comes due. — **sicher**: `placement_r3` (Tag 1, „Placement Runde 3“); *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Whatever wins. What about you?"“]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn Y3(s) === "maisie"]; +2
- `maisie_5` [trait] She grew up in a scrapyard up north and built her first projector from a car headlamp at eleven. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Those are welding goggles. Did you bring them just for the ferry?"“ › …]; Freetime maisie [Option „"Tell me about your dad."“]
- `maisie_6` [trait] She is the one student allowed into the hologram plant under the Trial Domes, and she earned it in a week. — *möglich*: Freetime maisie
- `maisie_7` [trait] Her father lost two fingers to a press when she was nine, and she has been making machines safer ever since. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › Option…]
- `maisie_8` [trait] She keeps a tin of every component that ever failed on her, labeled with what it taught her. — **offen**
- `maisie_9` [trait] She has never once asked whether a thing should be built, only how. — **offen**
- `maisie_x_table_tech` [trait] She is a table tech on the Auxiliary track and wears the black jacket open over her overalls, sleeves shoved up. — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !met_maisie]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“)
- `maisie_x_bench_legal` [event] Her porch workbench is legal now: Mama signed a form, which Maisie wrote. — *möglich*: Freetime maisie
- `maisie_x_burned_curtains` [event] She has set fire to Fiona's curtains twice. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › Option…]
- `maisie_x_fairy_lights` [event] At the Bonfire Mixer she strung fairy lights through the palms off the bungalow four circuit; one bulb went. — *möglich*: Freetime maisie
- `maisie_x_humming_box` [event] She warned the staff that the junction box at Dome 2 hums flat, and nobody listened. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime maisie [Option „"Is that extension cord allowed?"“]
- `maisie_x_placement` [event] In the placements she lost to Branden and won her second game; her last game decided between 1–2 and 2–1. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn Y3(s) === "maisie"]; Freetime maisie
- `maisie_x_placement_r1` [event] She lost to Branden in her first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `maisie_x_placement_r2` [event] She won her second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `maisie_x_plant_grate` [event] On the orientation tour Professor Helical caught her looking down the grate into the hologram plant under the Trial Domes; she means to go back, with a reason. — **sicher**: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“); *möglich*: Freetime maisie
- `maisie_x_slept_on_leona` [event] At Fiona's Truth or Dare she fell asleep on Leona's shoulder for an hour; Leona let her, and says it's fine. — *möglich*: Freetime maisie; Freetime leona
- `maisie_x_week1_steady` [event] On the first weekly sheet she was up two and down two: holding steady, as her dad would say. — *möglich*: Freetime maisie
- `maisie_x_holo_flat` [opinion] She thinks every hologram she has seen, the island's included, is flat and flickering: 'a lantern slide with ambitions'. — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [Option „"What are you building, Maisie? Is that a hologram projector?"“ › wenn …]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [Option „"Is that the one you mean to shake hands with, Maisie?"“ › wenn maisie_…]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Table tech. What do you actually want to do with it?"“ › wenn !chat_ma…]; Freetime maisie [Option „"What are you building?"“]
- `maisie_x_plant_hum` [opinion] She says the hologram plant under the domes hums, and not like it's meant to: 'like it's got summat to say and nobody's asked'. — *möglich*: Freetime maisie [Option „"What's down there?"“]
- `maisie_want` [want, tief] To shake hands with a hologram she built. — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [Option „"What are you building, Maisie? Is that a hologram projector?"“ › wenn …]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Table tech. What do you actually want to do with it?"“ › wenn !chat_ma…]; Freetime maisie [Option „"What are you building?"“]
- `maisie_fear` [fear, tief] Being the one who takes the guard off: hurting somebody with a thing she made. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › Option…]
- `maisie_like_1` [like] Being handed a broken thing — *möglich*: Freetime maisie [Option „"Need a hand?"“]
- `maisie_like_2` [like] An extra pair of hands that does what it is told — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [Option „Watch Maisie work.“ › wenn !chat_maisie_done › Option „"Can I hold some…]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „Hold the lamp cage steady for her.“]
- `maisie_like_3` [like] Scrap, salvage, a good skip — **offen**
- `maisie_like_4` [like] Questions about how it works — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"What's wrong with it?"“]
- `maisie_like_5` [like] People who own up when they break something — **offen**
- `maisie_like_6` [like] Chips, strong tea, bench-side company — *möglich*: Freetime maisie [Option „"Hold anything for you?"“]
- `maisie_like_7` [like] Being told honestly when an idea is dangerous — with reasons — *möglich*: Freetime maisie [Option „"Is it safe to work on that plugged in?"“ › wenn s.day === 3 && s.minut…]
- `maisie_like_8` [like] Her roommates — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [Option „"I think Maisie may have worked it out."“]; Freetime maisie [wenn !!(s.flags || {})["met_" + id]]
- `maisie_dislike_1` [dislike] 'You can't do that' — *möglich*: Freetime maisie [Option „"What are you building?"“ › Option „"You can't build that. Nobody can."“]
- `maisie_dislike_2` [dislike] Being told to stop without being told why — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Table tech. What do you actually want to do with it?"“ › wenn !chat_ma…]; Freetime maisie [Option „"You'll get yourself thrown out, poking about down there."“]
- `maisie_dislike_3` [dislike] Sealed units and warranty stickers — *möglich*: Freetime maisie [Option „"Built the hologram yet?"“ › wenn KNOWS(s, "maisie_3") › Option „"Save …]
- `maisie_dislike_4` [dislike] Machines with the guards removed — *möglich*: Freetime maisie [Option „"What's down there?"“ › Option „"Want me to keep watch while you get th…]
- `maisie_dislike_5` [dislike] Anyone touching the bench mid-solder — *möglich*: Freetime maisie [Option „Reach in to help with the wire she's working on.“ › wenn s.day === 3 &&…]
- `maisie_dislike_6` [dislike] Secrecy about how things work — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Rowan Vance. Table tech — you mend the holo-tables?"“]
- `maisie_dislike_7` [dislike] Being patronized about tools — *möglich*: Freetime maisie [Option „"Careful with the tools down there, yeah? It's not a scrapyard."“]
- `maisie_secret` [secret, tief] Maisie is the daughter of Derek Voltage (real name; he says it was destiny), scrap dealer and van mechanic at the canal end of an old steel city up north, and grew up among dead televisions. She is a maker in the bone: she thinks with her hands, cannot leave a broken thing broken, and came to the Academy on the Auxiliary tech track because it has the only working holo-tables she could get near. The island's holograms are rudimentary — flat, flickering, the Creatures not even properly animated — and she regards that as a personal insult. Her dream is touchable light. (canon v2) What she does not know: the medium she lacks exists, and it is not of this world. Solid light needs dust from the island's mosaics, the material of the other world, and the only things ever made with it are the Umbra Rares; she would not even know where to begin reproducing one. Lucian Marrow, arriving on Day 61, already has what she is looking for (the medium in his own Umbra Rare and the frequency that wakes it), and he will become her rival. Her arc: learning to ask whether, and building the guard nobody else thought of. — **offen**
- `maisie_deck` [deck] Plays Overdraft Mk. III (Debt-O-Trons). — **sicher**: `placement_r3` (Tag 1, „Placement Runde 3“)

### Was Maisie Voltage über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn row_b4_names]; **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `leona_1` Nobody remembers seeing her at any qualifier, and she changes the subject pleasantly when asked how she got i… — `row_b4` (Tag 1, „Die Veranda von Bungalow 4“)
- `leona_x_unnoticed` People overlook her and forget she is in the room, so they talk and act in front of her; she says it is her f… — `row_b4` (Tag 1, „Die Veranda von Bungalow 4“)
- `rowan_deck` Plays Gather That Storm!. — **sicher** `placement_r3` (Tag 1, „Placement Runde 3“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — **sicher** `placement_r3` (Tag 1, „Placement Runde 3“)
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — **sicher** `placement_r3` (Tag 1, „Placement Runde 3“)
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [Option „Watch Maisie work.“ › wenn !chat_maisie_done › Option „"Can I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „Hold it still.“ › wenn { const k = w && w.stake; if (!k) retu…]; +1
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [Option „"Online, mostly. I've never sat at a real table."“]
- `fiona_x_hides_jokes` She makes deadpan jokes and asks people not to tell the others that she does. — `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [Option „"I think Maisie may have worked it out."“]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn TOD_FS(s) && freya_open_secret]
- `rowan_x_freya_porch` He spends evenings on Freya's porch. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && !TOD_FN(s) && freya_kissed]
- `rowan_x_declined_freya` He turned Freya down, kindly, and they stayed friends. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && (freya_declined || freya_friends)]
- `rowan_x_fiona_candle` On the ferry he kept Fiona's candle alight for her in a high wind. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn fiona_ferry_candle]
- `rowan_x_tod_thought_freya` At Fiona's Truth or Dare he said Freya was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_pippa` At Fiona's Truth or Dare he said Pippa was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Pippa."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_fiona` At Fiona's Truth or Dare he said Fiona was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Fiona."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_ashton` At Fiona's Truth or Dare he named Ashton, dryly, as the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Ashton. Somebody ought to."“ › wenn TOD_…]
- `rowan_x_tod_thought_marit` At Fiona's Truth or Dare he said Marit was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_inya` At Fiona's Truth or Dare he said Inya was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Inya."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_kiss_freya` On a dare at Fiona's bonfire he kissed Freya. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_kissed_freya` He has kissed Freya. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 …]
- `rowan_x_tod_kiss_pippa` On a dare at Fiona's bonfire he kissed Pippa on the cheek. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Kiss Pippa on the cheek.“ › wenn TOD_AFF(s…]
- `rowan_x_tod_kiss_marit` On a dare at Fiona's bonfire he kissed Marit on the cheek. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let …]
- `rowan_x_tod_kiss_inya` At Fiona's Truth or Dare he asked Inya, on Freya's dare, and she kissed him: 'Now it's not a dare, it's a dec… — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Inya, across the fire, if she wants to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]
- `rowan_x_tod_kiss_fiona_hand` On a dare at Fiona's bonfire he kissed the back of Fiona's hand. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Cross the circle and kiss the back of Fion…]
- `rowan_x_tod_kiss_bottle` Dared to kiss somebody at Fiona's bonfire, he kissed the bottle instead. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Pick up the bottle and kiss that.“]
- `rowan_x_tod_worst_loss` On Inya's dare at Fiona's fire he told the whole circle his worst ranked loss, move by move. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Op…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `sammy_x_imitates_fiona` He copies Fiona's walk, her pauses and her manner, and takes notes on them. — `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk; Hedda stopped him a… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [Option „"I'm in."“ › wenn !!beach_vb_won]; Freetime inya [Option „"I'm in."“ › wenn !VB_WON(s)]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime maisie

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("maisie", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +2 → mindestens 10.
- Quellen (55):
  - +3 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Asked about her work“ [Option „"What are you building, Maisie? Is that a hologram projector?"“ › wenn …]
  - +3 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Remembered the handshake“ [Option „"Is that the one you mean to shake hands with, Maisie?"“ › wenn maisie_…]
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [Sieg]
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [Niederlage]
  - +2 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Asked how it works“ [Option „Watch Maisie work.“ › wenn !chat_maisie_done › Option „"How does it wor…]
  - +3 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Lent a hand“ [Option „Watch Maisie work.“ › wenn !chat_maisie_done › Option „"Can I hold some…]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Fair question, fairly asked“ [Option „"Are you allowed to take the ship apart?"“]
  - +2 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Asked what was wrong“ [Option „"What's wrong with it?"“]
  - +2 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Held the cage“ [Option „Hold the lamp cage steady for her.“]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Knew what table tech is“ [Option „"Rowan Vance. Table tech — you mend the holo-tables?"“]
  - +2 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Told her straight“ [Option „"Online, mostly. I've never sat at a real table."“]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Asked about the bill“ [Option „"Whatever wins. What about you?"“]
  - +2 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Asked about the goggles“ [Option „"Those are welding goggles. Did you bring them just for the ferry?"“ › …]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Remembered the dog“ [Option „"Table tech. What do you actually want to do with it?"“ › wenn !chat_ma…]
  - +2 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Took the idea seriously“ [Option „"Table tech. What do you actually want to do with it?"“ › wenn !chat_ma…]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Held the joint“ [Option „Hold it still.“ › wenn { const k = w && w.stake; if (!k) return true; i…]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Knew his own machine“ [Sieg]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Played on the bench“ [Niederlage]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Looked with her“ [Option „Kneel down next to Maisie and look.“]
  - +1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Got the pea“ [Option „Help Maisie with the pea diagram.“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Fixed his own dryer“ [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I fixed it,…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Steadied for me“ [Option „"Dare."“ › Option „Try it.“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Laughed with me“ [Option „Towards Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › Option…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Took it gently“ [Option „Towards Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › Option…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Knew when to hush“ [Option „Towards Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › Option…]
  - **+2** `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Let me fix summat“
  - +1 Freetime maisie „Held the lamp“ [Option „"Need a hand?"“]
  - -1 Freetime maisie „Told her she can't“ [Option „"What are you building?"“ › Option „"You can't build that. Nobody can."“]
  - +1 Freetime maisie „Believed in the hologram“ [Option „"What are you building?"“ › Option „"I'd shake its hand."“]
  - +1 Freetime maisie „Helped with the machine“ [Option „"Hold anything for you?"“]
  - -1 Freetime maisie „Moved the machine with her arm in it“ [Option „Give the drum a helpful shove while her arm is still inside.“]
  - -1 Freetime maisie „Offered to help me get the guard off“ [Option „"What's down there?"“ › Option „"Want me to keep watch while you get th…]
  - -1 Freetime maisie „Told her to stop without a why“ [Option „"You'll get yourself thrown out, poking about down there."“]
  - -1 Freetime maisie „Talked down my tools“ [Option „"Did you see the board?"“ › Option „"You could borrow proper kit off th…]
  - +2 Freetime maisie „Sat and listened to the workshop with her“ [Option „Sit on the step beside her and listen.“]
  - -1 Freetime maisie „Offered to knock on the bolted door“ [Option „"Want me to knock? Somebody might be up."“]
  - -1 Freetime maisie „Told her to leave it alone“ [Option „"Shouldn't you leave it alone? It's not yours."“]
  - +2 Freetime maisie „Listened to the machine with her“ [Option „"Show me what you're listening to."“]
  - -1 Freetime maisie „Asked if she ever switches off“ [Option „"Don't you ever switch off?"“]
  - +1 Freetime maisie „Encouraged her to fix the nurse's drawer“ [Option „"You should go back and fix that drawer for the nurse."“]
  - +2 Freetime maisie „Helped her rescue a motor from the skip“ [Option „Help her heave the motor out over the edge.“]
  - -1 Freetime maisie „Worried the boatmen would mind“ [Option „"Is it all right to take things out of a skip? Won't the boatmen mind?"“]
  - -1 Freetime maisie „Said it was too late for soldering“ [Option „"Isn't it a bit late for soldering? People are trying to sleep."“]
  - +2 Freetime maisie „Held the lamp at her bench“ [Option „Hold the lamp closer while she works.“]
  - +1 Freetime maisie „Fair question“ [Option „"Did you ask Leona first?"“]
  - -1 Freetime maisie „Talked down to her about tools“ [Option „"Careful with the tools down there, yeah? It's not a scrapyard."“]
  - +1 Freetime maisie „Held the screwdriver“ [Option „"Hold anything for you?"“ › wenn s.day === 3 && s.minutes >= 870 && s.m…]
  - +1 Freetime maisie „Asked if it was safe“ [Option „"Is it safe to work on that plugged in?"“ › wenn s.day === 3 && s.minut…]
  - -1 Freetime maisie „Touched the bench mid-solder“ [Option „Reach in to help with the wire she's working on.“ › wenn s.day === 3 &&…]
  - +1 Freetime maisie „Asked about her dad“ [Option „"Tell me about your dad."“]
  - -1 Freetime maisie „Called the helmet junk“ [Option „"Sixty for an old helmet? It's junk."“]
  - -1 Freetime maisie „Wanted to throw the radio away“ [Option „"Can't the lifeguard just get a new one?"“]
  - -1 Freetime maisie „Suggested a sealed kit“ [Option „"Built the hologram yet?"“ › wenn KNOWS(s, "maisie_3") › Option „"Save …]
  - +1 Freetime maisie „Came back to help“ [Option „"Need a hand at the bench?"“ › wenn maisie_bench_held]
  - -1 Freetime maisie „Offered to check with Leona behind my back“ [Option „"Want me to have a word with her? Make sure she's not just being polite…]

### Grundhaltungen (Wissenskatalog `relBase`)

- baylee>maisie +2 ab Tag 4 „friends“: She showed him how the generator works and let him hold the heavy end. They don't need to talk much.
- tomi>maisie +1 ab Tag 5 „teammates“: Anything with a wire in it goes to Maisie. She has never once padded a repair bill.
- wren>maisie +2 ab Tag 10 „friends“: The first person on the tech side who asks what the hologram is FOR.
- santangel>maisie +2 ab Tag 62 „protégé“: A first-year who has built by hand what his lab cannot. He means to have her working for him.
- odalys>maisie +2 ab Tag 3 „friends“: The girl with the goggles made the back burner work after eleven years. She gets the first plate.
- dex>maisie +2 ab Tag 6 „friends“: Takes his rubbish away and brings it back working. He has stopped charging her for sleeves.
- marrow>maisie +2 ab Tag 63 „protégé“: She is building blind, on a porch, what he already owns. Given the medium she would be the process; without it she is a rival worth buying …
- leona>maisie +1 ab Tag 1 „roommates“: Maisie talks about her projector to anyone who will listen, and Leona listens to all of it. She likes her more than she meant to.
- maisie>fiona +1 ab Tag 1 „roommates“: Bungalow 4. Maisie has set fire to Fiona's lace curtain twice and rewired her candle sconce as an apology.
- maisie>leona +1 ab Tag 1 „roommates“: Bungalow 4. Leona is the easiest roommate imaginable — she asks good questions about the projector and then somehow is not in the room.
- maisie>helical +2 ab Tag 4 „protégé“: The Prof let her into the plant under the domes within a week. He is the best teacher she has had, and he changes the subject when she asks…
- maisie>wren +2 ab Tag 10 „friends“: Ink and hardware: Wren tells her what a card should feel like and Maisie tries to make the table do it.
- maisie>baylee +2 ab Tag 4 „friends“: They fix the row between them: he does wood, she does wires.
- maisie>odalys +2 ab Tag 3 „friends“: Rebuilt Mama's oldest stove from pawn-shop parts and has eaten free ever since.
- maisie>santangel -2 ab Tag 62 „distrusts“: He came to see her bench, asked which 'additive' she had in mind, and smiled wrong.
- maisie>marrow +1 ab Tag 63 „owes“: The man from the company offered her a lab, a stipend and parts she could never afford. She has not asked what it is for.
- maisie>dex +2 ab Tag 6 „friends“: Lets her have the dead display cases and broken card scanners from the back of the shop.
- maisie>tomi +1 ab Tag 5 „teammates“: He finds parts; she fixes what he sells. They split it straight down the middle.
- maisie>junho +2 ab Tag 8 „friends“: Brings him broken things to be precise about, and built him a stylus holder he did not ask for.
- maisie>gani +2 ab Tag 6 „protégé“: The stage manager gave her a headset and one rule: not projector four.
- maisie>keoni +2 ab Tag 5 „protégé“: The steward ran her porch a proper lead and labelled the fuse instead of reporting it.
- fiona>maisie +1 ab Tag 1 „roommates“: Maisie is noise, sparks and kindness. Fiona knits her fireproof sleeves.
- helical>maisie +2 ab Tag 4 „mentor“: The best student he has ever had, building on a porch what his plant cannot. He is proud of her and uneasy about where it leads.
- junho>maisie +2 ab Tag 8 „friends“: Her tolerances are appalling and everything she makes works. He has started a document about it.
- keoni>maisie +2 ab Tag 5 „mentor“: Her porch workbench is not authorized. He ran her a proper lead and labeled the fuse.
- gani>maisie +2 ab Tag 6 „mentor“: The first-year in welding goggles asks better questions than the second-years. He has given her a headset and forbidden her projector four.

Änderungen in Szenen:
- Haltung leona→maisie +1 (Watched her talk kindly to a lamp) — `meet_leona` (Tag 1, „Leona am Musterplan“) [Option „"The girl in the overalls, with the lamp. Do you kn…]
- Haltung leona→maisie +1 (Watched her talk kindly to a lamp) — `meet_leona` (Tag 1, „Leona am Musterplan“) [Option „"The girl with the lamp is Maisie, by the way. Do y…]
- Haltung fiona→maisie +1 (Refused to do her voice) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Maisie.“ › wenn !tod_asked_maisie && !tod_d…]
- Haltung hedda→maisie +1 (Mended her squealing megaphone) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung branden→maisie +1 (She said 'ta, love' after he beat her) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- Haltung maisie→branden +1 (He beat her in nine turns and asked her for another game) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- Haltung leona→maisie -1 (Asked whether Professor Helical is her father) — Freetime maisie
- Haltung maisie→leona +1 (Let her sleep on her shoulder at Truth or Dare) — Freetime maisie
- Haltung leona→maisie +1 (Slept on her shoulder at Truth or Dare; she didn't mind) — Freetime leona
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]

### Flags rund um Maisie Voltage (gesetzt → gelesen)

- `chal_maisie_no` ← `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) → nirgends gelesen
- `maisie_bench_held` ← Freetime maisie → Freetime maisie
- `maisie_ferry_holo` ← `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), Freetime maisie
- `maisie_ferry_met` ← `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Logik in 42-truth-or-dare.js
- `maisie_holo_island` ← `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“)
- `rel_maisie_fiona` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_maisie_leona` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `meet_leona` (Tag 1, „Leona am Musterplan“) → nirgends gelesen
- `tod_asked_maisie` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime maisie
- `tod_dared_maisie` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime maisie

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
