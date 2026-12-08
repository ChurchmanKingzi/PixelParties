---
id: cas
kind: profile
---

# Caspian "Cas" Abernathy — Profil

> Grundlage: Bibel `cast.CAST.cas` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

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

**Stammdaten (Bibel):** 19 J. · m · CM · rare R103 · Deck „Regatta (Race Boats)“ · nicht romanceable

### Auftritte in erzählten Szenen (15)

- Tag 1 08:00 · `meet_cas` (character/optional, 82 Zeilen) — Am Flaggenstock kommentiert Cas Abernathy das Achterdeck in ein Mikrofon, das an nichts angeschlossen ist – gerade Ashtons Rosenzeilen an Jessica –, nimmt Rowa…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 3 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 4 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 14:40 · `pl_r2_watch` (spine/optional, 4 Zeilen) — Zuschau- und Danach-Szenen für alle Tische der Runde 2.
- Tag 12 20:25 · `ff_talks` (character/optional, 6 Zeilen) — An der Cove kann Rowan sieben Figuren ansprechen: Freya (vor dem Trinken oder schon laut), Trixie am leuchtenden Wasser, Hedda mit dem Wasserkrug, die Rettungs…
- Kurzauftritte (1–2 Zeilen): `meet_ashton`, `pl_r3_watch`, `or_tour_rare_tower_talks`, `date_marit`, `date_marit_dune`, `bf_crowd`, `bf_song`, `bf_dance`, `nm_far_end`, `ff_swim`

### Kennenlernen (`met_cas`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_cas` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `ff_talks` (Tag 12, „Gespräche an der Cove“), Freetime cas

### Was Rowan über Caspian "Cas" Abernathy erfahren kann (55 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `cas_habit` [habit] narrating his own embarrassment as it occurs — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“); `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"That microphone lead doesn't go anywhere. Why wear it?"“ › wenn !chat_…]
- `cas_x_anime` [hobby] He studies sports anime for their commentators, whom he considers criminally underused. — *möglich*: Freetime bex [wenn !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key]
- `cas_x_commentary_track` [history] He is on the Auxiliary track, studying commentary. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“); `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn !met_cas]; Freetime cas [Option „"Who calls the real matches here?"“]
- `cas_x_dad_listened` [family] His father, the lock-keeper, listened to his boat calls from the far gate and remarked on them at tea. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „Ask whether he really knows boats.“ › wenn !chat_cas_2 › Option „"Who w…]
- `cas_x_dorm` [history] He lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `cas_x_kind_to_victoria` [relation] In Casting One he co-commentates with Victoria and 'translates' her, very kindly; Ms. Laurent has forbidden anyone to laugh at her 'different program'. — *möglich*: Freetime victoria [wenn s.day === d]
- `cas_x_lighthouse_call` [habit] He walked out to the lighthouse on the first evening to call the lamp coming on: one long, two short. — *möglich*: Freetime cas
- `cas_x_mother_rang` [family] His mother rang the Rare Hall porter's desk on the second morning to ask where he had placed. — *möglich*: Freetime cas [Option „"Did you find yourself on it?"“]
- `cas_x_rare_hall` [history] He lives in Rare Hall, room 103. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“); `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn !met_cas]
- `cas_x_roommate_rafa` [relation] His roommate is Rafa Okonjo. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"Room 103, you said. Who are you sharing with?"“ › wenn !chat_cas_3 && …]; Freetime cas [Option „"Who did you get as a roommate?"“]
- `cas_x_rooms_with_rafa` [relation] He shares Rare Hall 103 with Rafa, who fries things at night on a forbidden hotplate while Cas commentates. — *möglich*: Freetime cas [Option „"How's Rafa?"“ › wenn !!(s.flags || {})["met_" + id]]
- `cas_x_sailing` [hobby] He wants to sail from the boathouse; Saoirse lets him come if he does not commentate the knots, and he did. — *möglich*: Freetime cas [Option „"Which other clubs are worth it?"“]
- `cas_x_stage_minute` [skill] He cannot yet last Ms. Laurent's silent minute on stage: forty-one seconds, then fifty-three, before he describes the curtains. — *möglich*: Freetime cas; Freetime cas [Option „"What did Ms. Laurent say?"“]; Freetime victoria [wenn s.day === d]
- `cas_x_tells_fountain` [habit] He tells everything to anyone in earshot, even the fountain: placement results, birthdays. — *möglich*: Freetime mikoto [wenn PLACEMENT(s).wins >= 2]; Freetime teobalt [Option „"Isn't tomorrow your birthday?"“ › wenn f.every(g => g(s))]
- `cas_x_the_box` [tic] When he commentates he calls himself 'the box'. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“); `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); `ff_talks` (Tag 12, „Gespräche an der Cove“)
- `cas_x_world_final` [plan] He wants to call a world final one day. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"That microphone lead doesn't go anywhere. Why wear it?"“ › wenn !chat_…]
- `cas_1` [trait] He commentates whatever is in front of him, in a caster's voice, whether or not anyone is listening. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“); `meet_cas` (Tag 1, „Cas kommentiert das Heck“); `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); +7
- `cas_2` [trait] He wears a clip-on microphone that is usually not plugged into anything. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn !met_cas]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“); `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn !met_cas]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [Option „"Black jacket. Auxiliary. And you spent the crossing in a galley."“ › w…]; +3
- `cas_3` [trait] He narrates his own embarrassments in the third person while they are happening. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Sieg]
- `cas_4` [trait] His deck is a boat race in which nothing is destroyed, and he calls every game of it aloud. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „Ask whether he really knows boats.“ › wenn !chat_cas_2]
- `cas_5` [trait] His room always smells of someone frying, and he is always describing it. — *möglich*: Freetime cas [Option „"How's Rafa?"“ › wenn !!(s.flags || {})["met_" + id]]
- `cas_6` [trait] He grew up in a lock-keeper's cottage on a big river and called the boats going through from the age of six. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „Ask whether he really knows boats.“ › wenn !chat_cas_2]; Freetime cas [Option „"Who calls the real matches here?"“]
- `cas_7` [trait] Without the commentary voice he speaks slowly and carefully, and it costs him something. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"You got there in the end. Most people wouldn't have caught the name."“]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"That microphone lead doesn't go anywhere. Why wear it?"“ › wenn !chat_…]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"And he doesn't mind? The describing?"“]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Sieg]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Niederlage]; +7
- `cas_8` [trait] He had a stammer until he was thirteen, and the microphone voice is how he lost it. — **offen**
- `cas_x_bonfire_quiet` [event] He did not commentate Nathan's forty-minute story at the bonfire, not once, and was very proud of it. — *möglich*: `bf_shell` (Tag 5, „Die Muschel“); Freetime cas [wenn s.day === d]
- `cas_x_dreads_quiet_duel` [event] He had to play his placement duel without the microphone and dreaded the quiet. — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"Do you ever have to play one instead of calling it?"“]
- `cas_x_no_mic_placements` [event] He played his placements without the microphone and found he could hear his own breathing. — *möglich*: Freetime cas
- `cas_x_placement` [event] He went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“); Freetime cas; Freetime victoria
- `cas_x_placement_r1` [event] He lost to Teobalt in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); Freetime cas
- `cas_x_placement_r2` [event] He beat Victoria in his second placement game. — *möglich*: `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“); Freetime cas
- `cas_x_saw_ferry_off` [event] He went down to the pier on the first afternoon to see the ferry off 'properly', because somebody should. — *möglich*: Freetime cas [Option „"Do you love boats, or just this one?"“]
- `cas_x_top_deck_cable` [event] Bex let him hold a cable at The Top Deck's season premiere on the ninth: his foot in the door. — *möglich*: Freetime cas [wenn s.day > 9]
- `cas_x_towel_commentary` [event] At Freya's beach party he commentated the night swim from a towel he never left. — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“); `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“)
- `cas_x_wants_rowan_voice` [opinion] He thinks Rowan should be The Top Deck's 'Commons voice', and would like a booth partner who lets him finish his sentences. — *möglich*: Freetime cas [Option „"You think I should talk to her?"“]
- `cas_want` [want, tief] To be the voice of a world final — and to be able to say one important thing without the microphone. — **offen**
- `cas_x_dream_final` [want] He dreams of calling a final in the Great Arena with Lilia Mann at the table. — *möglich*: Freetime cas [wenn s.day % 2 === 0]; Freetime cas [Option „"Who calls the real matches here?"“]
- `cas_x_top_deck_hope` [want] He hopes Bex Calloway will give him a place on The Top Deck; he put his name on her sheet twice. — *möglich*: Freetime cas [Option „"You could commentate the ladder for real."“]; Freetime cas
- `cas_fear` [fear, tief] Opening his mouth, off air, and finding the stammer is all that is there. — **offen**
- `cas_x_afraid_of_reading` [fear, tief] He did not have his deck read at the Night Market, afraid the reader would say something he could not describe. — *möglich*: `nm_far_end` (Tag 6, „Madame Orus violettes Zelt“); Freetime cas [Option „"Did you have yours read?"“ › wenn f.some(g => g(s))]
- `cas_like_1` [like] Being listened to off air, patiently — *möglich*: Freetime cas [Option „"Call the lamp again. I'll listen."“]
- `cas_like_2` [like] A co-commentator with good timing — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“) [Option „Co-commentate with him.“]
- `cas_like_3` [like] Boats, rivers, locks, the ferry — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „Ask whether he really knows boats.“ › wenn !chat_cas_2 › Option „"So th…]; Freetime cas [Option „"Do you love boats, or just this one?"“]; Freetime cas
- `cas_like_4` [like] Rafa's cooking, described — *möglich*: Freetime cas [Option „"Who did you get as a roommate?"“]; Freetime cas; Freetime cas [wenn s.day === d]; Freetime rafa [wenn s.day === d]
- `cas_like_5` [like] Being allowed to finish a difficult word — *möglich*: Freetime marit [wenn s.day === d]; System 96-chain.js [Option „Wait for him to finish.“]
- `cas_like_6` [like] Kindness to Victoria — **offen**
- `cas_like_7` [like] A well-called match — **offen**
- `cas_x_boats` [like] He loves boats. — *möglich*: Freetime cas; Freetime cas [Option „"Do you love boats, or just this one?"“]
- `cas_dislike_1` [dislike] Being interrupted mid-word — *möglich*: Freetime cas [Option „Cut in while he's mid-word: "Yeah, yeah. Where am I?"“]; Freetime cas [Option „"Describe the market for me."“ › Option „"— Madame Oru, I know. Marit t…]
- `cas_dislike_2` [dislike] Having his sentences finished for him — *möglich*: Freetime cas [Option „"Who did you get as a roommate?"“ › Option „"— that he snores in time?"“]; Freetime cas [Option „"You think I should talk to her?"“]
- `cas_dislike_3` [dislike] Impressions of his voice — *möglich*: Freetime cas [Option „Do his voice: "And the Wildcard is, folks, VERY impressed."“]
- `cas_dislike_4` [dislike] Dead air he did not choose — *möglich*: Freetime cas [Option „"Can you just stop narrating for five minutes?"“]
- `cas_dislike_5` [dislike] Being told he 'never switches off' — *möglich*: `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"That microphone lead doesn't go anywhere. Why wear it?"“ › wenn !chat_…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [Option „"Do you ever switch off?"“]; Freetime cas [Option „"You never switch off, do you?"“]
- `cas_dislike_6` [dislike] Reading someone else's script — *möglich*: Freetime cas [Option „"Which other clubs are worth it?"“ › Option „"You should read the annou…]
- `cas_secret` [secret, tief] Caspian Abernathy is the son of a lock-keeper on a big, slow river. As a small boy he stammered so badly he would not speak at school; what he would do, alone on the lock gate, was call the boats — a pretend commentary, in a pretend voice, on every punt and cruiser that came through. In that voice the words did not catch. A speech therapist had the sense to build on it, and by thirteen the stammer was gone, or rather had been built over: Cas speaks fluently as long as some part of him is on air. The compulsive narration is therefore not vanity. It is scaffolding. Narrating his own embarrassment is how he stays ahead of it. Wound: he is afraid that the broadcaster is the only fluent person in there. Contradiction: a boy with a beautiful voice who does not believe he can talk. Off air, in a quiet room, with someone he trusts, he speaks slowly, in a much plainer voice, and on b's and m's the old catch is still there. Race Boats is the lock again: a regatta, a little cup, nothing killed.
He is good — the best natural play-by-play voice in the year, and he knows the game. Vivienne Laurent hears herself at nineteen and is unusually kind; Bex Calloway has him on The Top Deck by week three and is, for once, a little rattled by a co-host who might be better than she is; he sits next to Victoria Capulet on the student desk and has made himself her interpreter, turning 'the red is rather sad in that one' into something an audience can follow without ever making her the joke. He is fascinated by Marit Solberg, who performs for the love of it where he performs from need, and would give a great deal to know how she does it. Captain Stroud, discovering a student who plays his one silly deck, has adopted him.
After the first collapse the administration wants calm voices, and his is the calmest. On the morning after the second collapse he is put on the stream to read a statement, and for the first time since he was thirteen the voice will not come: there is no way to commentate a boy sitting at a table with nobody home. He stammers through it on air. It is the most honest broadcast of the term and he thinks it is the end of him. What he does next — goes silent, or learns to speak in his own voice — is his arc. The thing in bungalow 7 enjoys him ('he says what is happening while it happens; that is very clear') and once asked him to narrate IT; he tried, got three words in, and stopped, and could not say why. — **offen**
- `cas_deck` [deck] Plays Regatta (Race Boats). — **offen**

### Was Caspian "Cas" Abernathy über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn told_wildcard || ship_knows_wildcard]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn !met_cas]; +1
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_cas` (Tag 1, „Cas kommentiert das Heck“)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `jessica_x_dated_ashton` She and Ashton Beaumont-Lyle were together for one season in the city, last spring. — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"One season in the city, last spring. It ended by letter."“ ›…]
- `jessica_x_ended_by_letter` She says she ended it with Ashton, by letter. — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"One season in the city, last spring. It ended by letter."“ ›…]
- `rafa_4` He is always chewing something, and can tell you what it does for the digestion. — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"Room 103, you said. Who are you sharing with?"“ › wenn !chat…]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"What's the line on the Wildcard?"“ › wenn !placement_done]; Freetime cas
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"What's the line on the Wildcard?"“ › wenn placement_done]; Freetime mikoto [wenn PLACEMENT(s).wins >= 2]; Freetime cas
- `rowan_x_firelight_duel` He played a firelight duel on plank two at the Bonfire Mixer. — `bf_duels` (Tag 5, „Duelle im Feuerschein“) [wenn !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_cas_cocommentary` He co-commentated Freya's beach party with Cas, and let him finish his sentences. — `ff_talks` (Tag 12, „Gespräche an der Cove“) [Option „Co-commentate with him.“]
- `marit_x_silent_minute` In Voice and Stage Presence she stood the silent minute on stage like a statue that has been told a secret. — Freetime cas [wenn s.day === d]
- `victoria_x_silent_minute` In Voice and Stage Presence she stood the silent minute on stage as though she had waited all her life to be … — Freetime cas [wenn s.day === d]
- `marit_x_lantern_entrance` She made an entrance down the dunes with a lantern at the Bonfire Mixer, and had Cas describe it back to her … — Freetime cas [wenn s.day === d › Option „"Who made the best entrance at the fire?"“]
- `marit_x_deck_reading` She had her deck read at the Night Market and was delighted that it was 'tragically vague'. — Freetime cas [wenn f.some(g => g(s))]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("cas", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (61):
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Joined the broadcast“ [Option „"Who's winning?"“]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked the obvious thing“ [Option „"Is that microphone plugged into anything?"“]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Gave him the real story“ [Option „"One season in the city, last spring. It ended by letter."“ › wenn jess…]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Was kind about the error“ [Option „"You got there in the end. Most people wouldn't have caught the name."“]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked him to play fair“ [Option „"Maybe leave them out of it. They can hear you from here."“]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Good timing“ [Option „"Put that I talk to the wake. It doesn't answer either."“]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Waited for the slow answer“ [Option „"That microphone lead doesn't go anywhere. Why wear it?"“ › wenn !chat_…]
  - -1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked me to switch off“ [Option „"That microphone lead doesn't go anywhere. Why wear it?"“ › wenn !chat_…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Said he was good“ [Option „"That microphone lead doesn't go anywhere. Why wear it?"“ › wenn !chat_…]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked who listened“ [Option „Ask whether he really knows boats.“ › wenn !chat_cas_2 › Option „"Who w…]
  - -1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Called the boats traffic“ [Option „Ask whether he really knows boats.“ › wenn !chat_cas_2 › Option „"Calli…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Let him say it“ [Option „Ask whether he really knows boats.“ › wenn !chat_cas_2 › Option „"So th…]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Let him say it“ [Option „Ask whether he really knows boats.“ › wenn !chat_cas_2 › Option „"So th…]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Found his roommate“ [Option „"Room 103, you said. Who are you sharing with?"“ › wenn !chat_cas_3 && …]
  - -1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Said he'd get used to me“ [Option „"Room 103, you said. Who are you sharing with?"“ › wenn !chat_cas_3 && …]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Called it a selling point“ [Option „"Room 103, you said. Who are you sharing with?"“ › wenn !chat_cas_3 && …]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked how it really went“ [Option „"And he doesn't mind? The describing?"“]
  - +2 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Booked the replay“ [Option „"Do you ever have to play one instead of calling it?"“]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Asked for his call“ [Option „"What's the line on the Wildcard?"“]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Let him call it“ [Sieg]
  - +1 `meet_cas` (Tag 1, „Cas kommentiert das Heck“) „Let him call it“ [Niederlage]
  - +1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Co-commentated with good timing“ [Option „Co-commentate with him.“]
  - -1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Asked if he ever switches off“ [Option „"Do you ever switch off?"“]
  - +1 Freetime cas „Listened to the replay he had booked“ [wenn !!(s.flags || {})[k]]
  - -2 Freetime cas „Did an impression of his voice“ [Option „Do his voice: "And the Wildcard is, folks, VERY impressed."“]
  - +1 Freetime cas „Asked about his roommate“ [Option „"Who did you get as a roommate?"“]
  - -1 Freetime cas „Finished my sentence“ [Option „"Who did you get as a roommate?"“ › Option „"— that he snores in time?"“]
  - +1 Freetime cas „Asked how the quiet was“ [Option „"How was playing without the microphone, really?"“ › wenn !(s.flags || …]
  - +2 Freetime cas „Watched the ferry go with him“ [Option „Watch the ferry with him.“]
  - +2 Freetime cas „Listened to him without the box“ [Option „"Call the lamp again. I'll listen."“]
  - -1 Freetime cas „Wanted it on air“ [Option „"Call the lamp again. I'll listen."“ › Option „"That was beautiful. You…]
  - -1 Freetime cas „Asked about the stammer“ [Option „"Who calls the real matches here?"“ › Option „"Does the stammer go away…]
  - -1 Freetime cas „Told him he never switches off“ [Option „"You never switch off, do you?"“]
  - +1 Freetime cas „Asked about his own line“ [Option „"Did you find yourself on it?"“]
  - -1 Freetime cas „Interrupted him mid-word“ [Option „Cut in while he's mid-word: "Yeah, yeah. Where am I?"“]
  - +1 Freetime cas „Let him call his line“ [Option „"Call my line for me."“]
  - +2 Freetime cas „Asked which boat I like best“ [Option „"Which one's your favorite?"“]
  - -1 Freetime cas „Rushed me“ [Option „"Faster! A real announcer would do all eleven in one breath."“]
  - +1 Freetime cas „Let me call a boat for him“ [Option „"Call one for me."“]
  - -1 Freetime cas „Offered to put in a word for me“ [Option „"You should be on the actual radio. I'll tell the studio people you're …]
  - +2 Freetime cas „Listened to my wrap-up of the day“ [Option „"Do the wrap-up. I'll be the audience."“]
  - +1 Freetime cas „Asked about my tour“ [Option „"How was the rest of the tour?"“]
  - +1 Freetime cas „Played along with the clocks“ [Option „"Which clock's right?"“]
  - -1 Freetime cas „Wanted me loud in quiet hours“ [Option „"Go on, do a big sign-off. Wake the house!"“]
  - +2 Freetime cas „Liked my broadcast“ [Option „"Good night, Cas. Good broadcast today."“]
  - -1 Freetime cas „Called his progress a low bar“ [Option „"Standing still for a minute? That's a pretty low bar."“]
  - +2 Freetime cas „Took his seconds seriously“ [Option „"That's a good start."“]
  - +1 Freetime cas „Took his idea seriously“ [Option „"You think I should talk to her?"“]
  - -1 Freetime cas „Suggested I read a script“ [Option „"Which other clubs are worth it?"“ › Option „"You should read the annou…]
  - +1 Freetime cas „Gave him a match to call“ [wenn s.day === d › Option „"Call the next firelight duel."“]
  - -1 Freetime cas „Told me to rest my voice“ [wenn s.day === d › Option „"Call the next firelight duel."“ › Option „"Let some…]
  - +1 Freetime cas „Asked, and got the real answer“ [Option „"Did you have yours read?"“ › wenn f.some(g => g(s))]
  - -1 Freetime cas „Cut me off“ [Option „"Describe the market for me."“ › Option „"— Madame Oru, I know. Marit t…]
  - +1 Freetime cas „Sent him toward the water“ [Option „"Go and take the surfing lesson."“]
  - +2 Freetime cas „Sat with him in the quiet“ [Option „"You're allowed a day off, you know."“]
  - -1 Freetime cas „Told him to stop narrating“ [Option „"Can you just stop narrating for five minutes?"“]
  - +1 Freetime cas „Promised to come to the premiere“ [Option „"I'll be in the audience."“ › wenn s.day <= 9]
  - -1 Freetime cas „Called the frying a nuisance“ [Option „"How's Rafa?"“ › wenn !!(s.flags || {})["met_" + id] › Option „"Doesn't…]
  - -1 Freetime cas „Offered me a script“ [Option „"Who are the ones to watch?"“ › Option „"You could call the Cup for the…]
  - +2 System 96-chain.js „Let him finish his words“ [Option „Wait for him to finish.“]
  - +1 System 96-chain.js „Brought him his cough drops“ [Option „"Don't talk. Write it down."“]

### Grundhaltungen (Wissenskatalog `relBase`)

- jessica>cas -1 ab Tag 6 „rivals“: Mr Abernathy has the voice; she has the read. She would like the second chair and intends to earn it.
- marit>cas +2 ab Tag 5 „friends“: Her Herald: the only cast member who knows everybody's lines. She has not noticed whom he says them to.
- pippa>cas +2 ab Tag 5 „friends“: He narrates her taking the picture. She has started timing the shutter to his sentences.
- bex>cas -1 ab Tag 14 „rivals“: She is used to being the best voice in the room. Then a first-year opened his mouth.
- vivienne>cas +2 ab Tag 4 „mentor“: The best natural play-by-play voice she has had. She hears the catch under it and has decided to say nothing until he does.
- abel>cas +2 ab Tag 6 „friends“: A lock-keeper's boy who knows a bow line from a spring. He lets him do the announcements on the crossing.
- victoria>cas +1 ab Tag 4 „teammates“: Her partner on the student desk. He says what is happening so that she may say what it looks like.
- rafa>cas +1 ab Tag 1 „roommates“: Cas describes his cooking aloud as it happens. Rafa has started plating for the commentary.
- cas>rafa +1 ab Tag 1 „roommates“: Rare Hall 103. His roommate fries things at eleven at night on an illegal hotplate, and Cas commentates every one.
- cas>victoria +1 ab Tag 4 „teammates“: He 'translates' for her on air and has never once let her be the joke.
- cas>marit +2 ab Tag 5 „friends“: She performs for joy; he performs because he must. He would give a great deal to know how she does it.
- cas>bex +2 ab Tag 14 „mentor“: She gave him a slot in week three and taught him how a rundown works. He thinks she is the bravest broadcaster he has met.
- cas>vivienne +2 ab Tag 4 „protégé“: Ms Laurent interrupts him twice a sentence and has never once imitated him.
- cas>jessica -1 ab Tag 6 „rivals“: The other first-year people listen to. She makes the call a turn early in half the words.
- cas>abel +2 ab Tag 6 „friends“: The ferry captain plays the same silly boat deck. Cas calls his one game a year as if it were a final.
- cas>pippa +2 ab Tag 5 „friends“: She shoots, he talks; between them they are most of The Top Deck's first-year coverage.
- cas>lucas +2 ab Tag 8 „friends“: The judge who gives him a beat to finish the word. Cas would walk through a wall for him.
- lucas>cas +2 ab Tag 8 „friends“: Steadies the student desk when the commentary runs away with itself.
- gani>cas +2 ab Tag 8 „friends“: Wears a clip-on microphone connected to nothing. Gani connected it once, as a kindness, and has regretted it since.
- halvard>cas +2 ab Tag 0 „admirer“: He listens to Cas's broadcasts on an old valve radio and writes him letters about the shipping news.

Änderungen in Szenen:
- Haltung cas→rafa +1 (Said he did not mind the commentary) — `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [Option „"And he doesn't mind? The describing?"“]
- Haltung cas→teobalt +1 (Teobalt praised his commentary after beating him) — `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“)
- Haltung bex→cas +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]

### Flags rund um Caspian "Cas" Abernathy (gesetzt → gelesen)

- `cas_heard` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“) → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“)
- `cas_said_history` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“) → nirgends gelesen
- `chal_cas_no` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“) → nirgends gelesen
- `ff_t_cas` ← `ff_talks` (Tag 12, „Gespräche an der Cove“) → `ff_talks` (Tag 12, „Gespräche an der Cove“), Logik in 55-first-friday.js
- `isle_cas_booked` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“) → `meet_cas` (Tag 1, „Cas kommentiert das Heck“), Freetime cas
- `rel_rafa_cas` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
