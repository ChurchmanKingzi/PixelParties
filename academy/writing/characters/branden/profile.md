---
id: branden
kind: profile
---

# Branden Sunflower — Profil

> Grundlage: Bibel `cast.CAST.branden` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 10 J. · m · CP · spectral S8 · Deck „Hot Stuff (burn around Luna Pele: the Burning Inferno structure deck, exactly as it came out of the box)“ · nicht romanceable

### Auftritte in erzählten Szenen (14)

- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 9 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 20 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 15:24 · `pl_r3_watch` (spine/optional, 4 Zeilen) — Zuschau- und Danach-Szenen für alle Tische der Runde 3 (viele alternative Paarungen je nach Ast).
- Tag 1 15:24 · `pl_r3_opponents` (spine/optional, 6 Zeilen) — Nach Runde 3 warten alle auf die Karten. Rowans letzter Gegner kommentiert das Spiel, Rana und Nathan nennen ihre Bilanzen, Inya kommt auf ihn zu. Nach den Ran…
- Tag 1 · `meet_branden` (character/optional, 134 Zeilen) — Ein zehnjähriger Feuerkopf rollt den Rettungsring des Schiffs übers Deck und will Rowan („Jacketless!“) als Zeitnehmer: Branden Sunflower, zweifacher Landesmei…
- Tag 2 · `rl_teammates` (spine/optional, 5 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 3 07:00 · `tod_invite` (side/branch, 9 Zeilen) — Fiona verteilt unter dem schwarzen Schirm schwarz geränderte Einladungen auf der Bungalow-Reihe und bringt Rowan seine an die Stufen von Bungalow 7, wo Baylee …
- Tag 3 21:45 · `tod_night` (side/mandatory, 4 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Kurzauftritte (1–2 Zeilen): `pl_r1_watch`, `pl_r2_opponents`, `pl_r2_watch`, `or_hall`, `or_tour_stations`, `or_tour_rare_tower_talks`

### Kennenlernen (`met_branden`)

- **Sicher** kennengelernt in: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“). Ab dann stellt sich Branden Sunflower **nie wieder vor**.
- Möglich auch in: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“), `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“), Freetime branden

### Was Rowan über Branden Sunflower erfahren kann (46 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `branden_habit` [habit] announcing a rule he has just made up ('That's a rule. It's *my* rule') — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“); Freetime branden; Freetime branden [Option „"Professor Ashdown has a rule for everything."“]; Freetime branden [Option „Take the second controller.“]
- `branden_x_ancient` [tic] He calls anyone older than him 'ancient'. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"After the placements. If there's time."“]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); Freetime branden
- `branden_x_anime` [hobby] His anime are Pokémon, Black Clover and Dr. Stone, which he quotes as a legal defense. — *möglich*: Freetime bex [wenn !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key]; Freetime bex [wenn { try { return !!c(s) && f(s); } catch (e) { return false; } }]
- `branden_x_cares_georgie` [relation] He pretends not to care what Georgie Santa says about him, and very much does. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn met_georgie && !branden_asked_georgie]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn m…]
- `branden_x_dorm` [history] He lives in the Spectral Tower. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `branden_x_dragon_sleeve` [relation] Georgie lent him a dragon sleeve; he is keeping it so that she has to ask for it back. — *möglich*: Freetime branden [Option „"Do you even like her?"“]
- `branden_x_georgie_nemesis` [relation] He calls Georgie Santa his nemesis, though she doesn't know it yet. — *möglich*: Freetime branden [wenn s.day % 2 === 0]
- `branden_x_likes_georgies_dragons` [relation] He likes Georgie's dragons (Georgie told Mikoto so); that is not the point. — *möglich*: Freetime branden [Option „"Does she even know you're her rival?"“]
- `branden_x_meeting` [history] The Academy held a whole meeting, with a table, about admitting someone his age; he listened at the door. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"How does somebody your age get onto this boat at all?"“]
- `branden_x_memory` [skill] He says his memory is his best thing after his deck. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"After the placements. If there's time."“]
- `branden_x_outdoor_club` [hobby] He signed up for the Outdoor Club three times, at the top, the middle and the bottom of the sheet, so they can't lose him. — *möglich*: Freetime branden [Option „"Sign up and find out."“]
- `branden_x_plays_standing` [habit] He plays standing up and counts his turns out loud. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn X2(s) !== "jessica"]
- `branden_x_technically` [tic] He starts arguments with 'technically'. — *möglich*: `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); Freetime branden [wenn s.day % 2 === 1]
- `branden_x_ten` [body] He is ten years old. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"How old are you, exactly? I'm Rowan, and I'm trying to work out who's …]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“); `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn !met_branden]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn !met_branden]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); +3
- `branden_x_too_small` [body] He is so small that he complains everybody always looks too high for him. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `branden_1` [trait] National champion in the ten-and-under category, two years running; he files the trophy letters in a drawer and does not give the trophy back. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"That's the ship's lifebuoy. Somebody might need it. I'm Rowan, by the …]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"How old are you, exactly? I'm Rowan, and I'm trying to work out who's …]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"What do you play, Branden?"“]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"National champion, you said. Tell me about that."“ › wenn !chat_brande…]; +2
- `branden_2` [trait] Prankster on principle: buckets, a borrowed lifebuoy, every shoe in his school gym on the roof, because then everybody went home in socks together. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“); `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"Is the lifebuoy the best you've got, or have there been better ones?"“…]; Freetime branden [Option „"What's the best prank you've ever pulled?"“]
- `branden_3` [trait] At home nobody wanted to find things out with him; they said he was too much. He wants to know whether you can toast a marshmallow on the volcano. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"A whole island of ancient people. What's in it for you?"“ › wenn !chat…]; Freetime branden
- `branden_4` [trait] He has asked Georgie for a game at every nationals since he was eight, nine friendlies in all, and lost every one. 'Friendlies don't count.' — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn met_georgie && !branden_asked_georgie && !chat_georgie_4 && georgie_said_a…]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn m…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"Who are you hoping for next?"“]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); +2
- `branden_5` [trait] Next year he is too old for the ten-and-under category and has to play the under-sixteens, the category Georgie wins; from then on every loss to her counts. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"National champion, you said. Tell me about that."“ › wenn !chat_brande…]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn m…]; Freetime branden [Option „"She's said sorry ten times now?"“ › wenn branden_nemesis || KNOWS(s, "…]; Freetime branden [Option „"Play her again. One day it'll count."“]
- `branden_6` [trait] Gives the loser of a final his juice, and the other player of a good game a booster from up his sleeve, and does not want anybody to mention it. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“); `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"National champion, you said. Tell me about that."“ › wenn !chat_brande…]
- `branden_7` [trait] He plays the Burning Inferno structure deck exactly as it came out of the box, not one card changed, and is proud of it: you don't fix a thing that's already perfect. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"What do you play, Branden?"“]
- `branden_x_asked_chancellor` [event] At Orientation he asked the Chancellor in front of everyone whether there is an age limit for the Battle Team. 'No. There is a standard. Sit down, Mr. Sunflower.' — **sicher**: `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“)
- `branden_x_detention` [event] Professor Ashdown gave him a detention for timing her (forty-one minutes without blinking); he holds that timing is not against the rules. — *möglich*: Freetime branden
- `branden_x_placement` [event] He went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); Freetime branden; Freetime thandi
- `branden_x_placement_r1` [event] He beat Maisie in his first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- `branden_x_placement_r2` [event] He won his second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn X2(s) !== "jessica"]
- `branden_x_week1` [event] On the first printed sheet he jumped to eighty-nine, past thirty upper-years; Georgie is still twenty-five places ahead. — *möglich*: Freetime branden
- `branden_x_minds_georgie_first` [opinion] He grumbles, not quietly enough, that Georgie is always first. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn m…]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn met_georgie]
- `branden_want` [want, tief] To beat Georgie Santa once, in a game that counts, with everybody watching; and to be looked at first without needing a lifebuoy. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn m…]; Freetime branden
- `branden_fear` [fear, tief] Next year: being moved up out of the ten-and-unders into the under-sixteens, where Georgie wins everything and he is the smallest one in the room, losing every game that finally counts; and being 'too much' again, for indoors. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn m…]
- `branden_x_nervous_tummy` [fear] Before his placement his tummy was 'a bit nervous', which he insists is separate from him. — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"Are you nervous?"“]
- `branden_like_1` [like] Fire, volcanoes and anything that burns on the card table — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: Freetime branden
- `branden_like_2` [like] Being timed — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"All right. Rowan, timekeeper. I'll time you. Go."“]; Freetime branden
- `branden_like_3` [like] People who play along with a prank — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"All right. Rowan, timekeeper. I'll time you. Go."“]
- `branden_like_4` [like] Marshmallows — *möglich*: Freetime branden
- `branden_like_5` [like] Being called champion — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `branden_like_6` [like] Somebody who stays to find things out with him — *möglich*: Freetime branden [Option „"You'd need a grown-up with you."“]; Freetime branden [Option „Help him dig the lava ditch.“]
- `branden_dislike_1` [dislike] Being told it was luck — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“); Freetime branden [Option „"Turn six? Sounds like she drew badly."“]; Freetime branden [Option „"Play her again. One day it'll count."“ › Option „"Even if it's a lucky…]
- `branden_dislike_2` [dislike] Being called annoying — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"Is the lifebuoy the best you've got, or have there been better ones?"“…]; Freetime branden [Option „"You're being a bit annoying, Branden."“]
- `branden_dislike_3` [dislike] Grown-ups who say 'not now' — **offen**
- `branden_dislike_4` [dislike] Georgie saying sorry after she beats him — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"National champion, you said. Tell me about that."“ › wenn !chat_brande…]; Freetime branden
- `branden_dislike_5` [dislike] Being left out because he is small — *möglich*: `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"I'll play you for practice, if you like. I'll even go easy on you."“]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); Freetime branden
- `branden_dislike_6` [dislike] Sitting still — *möglich*: Freetime branden; Freetime branden [Option „Help him dig the lava ditch.“ › Option „"Want to sit in the shade for a…]
- `branden_secret` [secret, tief] Branden is a child and is written as one: ten, far from home, brilliant in one loud way and ordinary in every other. He is never part of anything for adults (Truth or Dare excludes him; Baylee keeps an eye on him that evening). No dark secret is planned. Under the noise: 'too much' is the thing he has been called most, and being looked at first is how he checks that he is still allowed in the room. His rivalry with Georgie is entirely one-sided; she has not noticed it and thinks he likes her dragons. It is meant to grow into a side strand later (see plot.HOOKS h_branden_rival); agree it with the author before writing it. — **offen**
- `branden_deck` [deck] Plays Hot Stuff (burn around Luna Pele: the Burning Inferno structure deck, exactly as it came out of the box). — *möglich*: Freetime branden

### Was Branden Sunflower über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn !met_branden]
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“); **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_age_19` He is nineteen. — `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [Option „"Nineteen."“]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn !met_branden]
- `georgie_x_thinks_branden_dragons` She thinks Branden keeps asking her for games because he likes her dragons. — `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn met_georgie && !branden_asked_georgie && georgie_thinks_dragons]
- `georgie_x_next_year` She says Branden is very good and that she is looking forward to playing him next year. — `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn met_georgie && !branden_asked_georgie && !georgie_thinks_dragons…]
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `rowan_deck` Plays Gather That Storm!. — `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `rowan_x_covered_branden` He backed up Branden's lifebuoy 'exercise' in front of the captain: eleven seconds, he said. — **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rowan_x_photographed_pippa` He took Pippa's own photograph with her camera as the island arrived. — **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn placement_won]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn placement_lost]
- `maisie_x_ta_love` She calls everybody 'love' and says 'ta' for thanks. — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- `rowan_x_promised_branden` He told Branden they could play after the placements, if there was time. — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"After the placements. If there's time."“]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("branden", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (47):
  - +3 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Timed his run“ [Option „"All right. Rowan, timekeeper. I'll time you. Go."“]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Asked his age“ [Option „"How old are you, exactly? I'm Rowan, and I'm trying to work out who's …]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Owned up to nineteen“ [Option „"Nineteen."“]
  - +2 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Beat him fairly“ [Option „"Do you want a game, Branden?"“ › wenn !flag_branden_game && !branden_s…]
  - +2 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Played a proper game“ [Option „"Do you want a game, Branden?"“ › wenn !flag_branden_game && !branden_s…]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Spotted the bucket“ [Option „"Is that a bucket, Branden?"“ › wenn !branden_bucket_asked]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Asked about his deck“ [Option „"What do you play, Branden?"“]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Talked it through“
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Heard about the juice“ [Option „"National champion, you said. Tell me about that."“ › wenn !chat_brande…]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Took the plan seriously“ [Option „"National champion, you said. Tell me about that."“ › wenn !chat_brande…]
  - +2 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Let him boast“ [Option „"National champion, you said. Tell me about that."“ › wenn !chat_brande…]
  - +2 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Asked about the pranks“ [Option „"Is the lifebuoy the best you've got, or have there been better ones?"“…]
  - +2 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Wants to find out too“ [Option „"A whole island of ancient people. What's in it for you?"“ › wenn !chat…]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Took his side“ [Option „"A whole island of ancient people. What's in it for you?"“ › wenn !chat…]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Let him say it himself“ [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn m…]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Asked why her“ [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn m…]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Made him think“ [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn m…]
  - +2 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Gave him a better title“ [Option „"Then you're not the ten-and-under champion today. You're just the one …]
  - +2 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Asked, and kept it quiet“ [Option „"Are you nervous?"“]
  - +1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Saw it his way“ [Option „"Everybody in one go. So if you win, you've beaten everybody."“]
  - -1 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Offered to go easy on him“ [Option „"I'll play you for practice, if you like. I'll even go easy on you."“]
  - +2 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Played him first“ [Sieg]
  - +2 `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) „Played him first“ [Niederlage]
  - +1 Freetime branden „Timed the pebble“ [Option „Time the next pebble for him.“]
  - +1 Freetime branden „Asked to see the play“ [Option „"Burned her board by turn six? Show me."“]
  - -1 Freetime branden „Said it was luck“ [Option „"Turn six? Sounds like she drew badly."“]
  - +1 Freetime branden „Took the rivalry seriously“ [Option „"Prepare first. Don't just throw yourself at her."“]
  - -1 Freetime branden „Said she'd beat me anyway“ [Option „"Honestly? She's going to beat you anyway."“ › wenn !!s.flags["met_" + …]
  - -1 Freetime branden „Tried to find me an opponent“ [Option „"Want me to find you somebody to challenge?"“]
  - +1 Freetime branden „Played me a friendly“ [Option „"I'll play you. Friendly, though."“]
  - -1 Freetime branden „Took the clock's side“ [Option „"Rules are rules, Branden. Seven is seven."“]
  - +1 Freetime branden „Helped me spend my two minutes“ [Option „"Then use the two minutes well. What's the plan?"“]
  - -1 Freetime branden „Said I'm too much indoors“ [Option „"Maybe you're just a bit much, indoors."“]
  - +2 Freetime branden „Asked to see the play“ [Option „"Turn five? Show me."“]
  - +1 Freetime branden „Told me to find out“ [Option „"Sign up and find out."“]
  - -1 Freetime branden „Said I'd need a grown-up“ [Option „"You'd need a grown-up with you."“]
  - +1 Freetime branden „Found me a game“ [Option „"Fifteen minutes is enough for one game."“]
  - -1 Freetime branden „Said 'not now'“ [Option „"Not now, Branden. Later."“ › wenn s.day === 5 && s.minutes < 1230]
  - +1 Freetime branden „Accepted the champion's marshmallow“ [Option „"Save me a marshmallow."“]
  - -1 Freetime branden „Called me annoying“ [Option „"You're being a bit annoying, Branden."“]
  - +1 Freetime branden „Played along“ [Option „Take the second controller.“]
  - +2 Freetime branden „Stayed and dug“ [Option „Help him dig the lava ditch.“]
  - -1 Freetime branden „Suggested he sit still for a bit“ [Option „Help him dig the lava ditch.“ › Option „"Want to sit in the shade for a…]
  - -1 Freetime branden „Said his win might be luck“ [Option „"Play her again. One day it'll count."“ › Option „"Even if it's a lucky…]
  - -1 Freetime branden „Said I'm too small“ [Option „"Bit small for the volleyball, aren't you?"“]
  - +1 Freetime branden „Gave me a number“ [Option „"Twenty-five is one good month."“]
  - -1 Freetime branden „Said Georgie got lucky“ [Option „"Georgie probably just got lucky."“ › wenn !!s.flags["met_" + id]]

### Grundhaltungen (Wissenskatalog `relBase`)

- georgie>branden +2 ab Tag 0 „friends“: He asks her for a game at every nationals and has never won one. She thinks he likes the dragons, and is looking forward to having him in h…
- branden>georgie -1 ab Tag 0 „rivals“: His nemesis, he says. He has asked her for a game at every nationals and never won; next year he has to play in her category. She has not n…
- runa>branden +2 ab Tag 0 „friends“: The ten-year-old from the Academy brought her a lava pebble and a hundred questions. She answered every one.

Änderungen in Szenen:
- Haltung nathan→branden +1 (Loved the lifebuoy run) — `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn follow_nathan]
- Haltung branden→baylee +1 (Spent the evening at cards with him) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung branden→maisie +1 (She said 'ta, love' after he beat her) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- Haltung maisie→branden +1 (He beat her in nine turns and asked her for another game) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- Haltung fiona→branden +1 (He beat her loudly, which she respected) — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn X2(s) !== "fiona"]
- Haltung baylee→branden +1 (Spent the evening playing cards with him) — Freetime baylee
- Haltung bex→branden +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→branden +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→branden +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→branden +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→branden +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→branden +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→branden +1 (Caught one of her references) — Freetime bex [wenn { try { return !!c(s) && f(s); } catch (e) { return fa…]
- Haltung bex→branden +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]

### Flags rund um Branden Sunflower (gesetzt → gelesen)

- `beat_branden` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `branden_asked_georgie` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `branden_bucket_asked` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `branden_champ_snub` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `branden_gave_booster` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → nirgends gelesen
- `branden_gift_refused` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → nirgends gelesen
- `branden_lectured` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `branden_marshmallow_pact` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“), Freetime branden
- `branden_nemesis` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), Freetime branden
- `branden_prank_buddy` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `branden_said_champion` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `branden_said_u16` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `branden_scolded` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `chal_branden_no` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → nirgends gelesen
- `deck_skipped_branden` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `flag_branden_game` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) → `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“)
- `pl2_branden` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → Logik in 47-placement-afternoon.js
- `pl_branden_after` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“)
- `pl_enc_branden` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- `rel_branden_georgie` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“), `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) → nirgends gelesen
- `tod_branden_new` ← `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“) → `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“)

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
