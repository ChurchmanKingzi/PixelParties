---
id: meet_branden
title: Branden – Rettungsring, Champion, Nemesis
day: 1
time: 
block: Fähre und Insel vor den Placements
strand: character
duty: optional
covers: [ferry_branden, deck_branden, post_branden, chat_branden, isle_branden, chal_branden]
status: ok
---

# Branden – Rettungsring, Champion, Nemesis

## Kurzfassung
Ein zehnjähriger Feuerkopf rollt den Rettungsring des Schiffs übers Deck und will Rowan („Jacketless!“) als Zeitnehmer: Branden Sunflower, zweifacher Landesmeister der Zehn-und-unter-Klasse und jüngster Student. Rowan kann ihn tadeln, mitspielen oder nach dem Alter fragen, später mit ihm spielen und über Pokal, Streiche, den Vulkan und seine „Nemesis“ Georgie reden. Auf der Insel balanciert Branden vor den Trial Domes auf dem Bordstein und wartet nervös auf die Placements.

## Festgelegt
- Code-Szenen: `ferry_branden` (Vordeck; geht direkt in `chat_branden` über; zweiter Besuch: Eimer auf der Rettungsbootsabdeckung über der Lounge-Tür), `chat_branden` (Fragenmenü, auch später über Freetime-Hüllen), `deck_branden`, `post_branden` (nach dem Fährspiel), `isle_branden` (Rasen vor den Trial Domes bei den wartenden Spectrals), `chal_branden` (Herausforderung bis 13:00).
- Branden Sunflower: Spectral (weiß-goldener Kragen), zehn und drei Viertel (`branden_x_ten`), flammend orange Stachelhaare, Jacke drei Nummern zu groß (`branden_2`); „National champion. Ten and under. Two years running.“ (`branden_1`, `branden_said_champion`), gibt den Pokal nicht zurück und „files“ die Mahnbriefe in einer Schublade. Über ihn gab es „a meeting … with a table“ (`branden_x_meeting`). Er nennt Rowan „Jacketless“ (weiß `rowan_x_no_jacket`) und alle anderen „ancient“; Rowan ist 19 (bei Antwort „Nineteen.“ weiß Branden `rowan_x_age_19`).
- Rettungsring-Abzweigung: Tadel → `branden_scolded` („the boring one who's about to tell on me“; kein Fährspiel-Angebot, auf der Insel spielt er nur widerwillig); Zeitnehmen → Kapitän ruft „WHO HAS MY LIFEBUOY?“, 11 Sekunden, Rowan zahlt 1 Smug Coin (`branden_prank_buddy`, Branden +3, „Timekeeper“); Altersfrage → Branden +1.
- Fährspiel (`flag_branden_game`): Rowans Sieg → `beat_branden`, Branden: „Do it again tomorrow“; schenkt einen Booster aus dem Ärmel (Zehn-und-unter-Preis, `branden_gave_booster`, sonst `branden_gift_refused`; „If there's a fire one I want it back.“). Brandens Sieg: „You were the first person today who didn't say it was luck.“ (`branden_dislike_1`).
- Deck: Burning Inferno, Strukturdeck „Straight out of the box“, unverändert (`branden_7`): Luna Pele, Barker, Alex, Harpyformers, Heat Wave, Heart of the Mountain, Candlestick Squires, Luna Kiai, ein Goff (mit Gon, 250 Leben). Schwäche laut Rowan: fast alles 30–50 Leben, ein Sweep reicht. Branden weiß `rowan_x_reads_decks`.
- `chat_branden`: Finale in einer Schulturnhalle, der andere Junge weinte, Branden gab ihm seinen Saft (`branden_6`, geheim). Nächstes Jahr ist er zu alt und muss in die Unter-Sechzehn (`branden_5`), wo Georgie zweimal gewonnen hat und sich beim Siegen entschuldigt (Rowan weiß `georgie_x_u16_champion`, `georgie_habit`; „sorry“ ist für Branden das Schlimmste, `branden_dislike_4`). Streiche: Eimer, noch ein Eimer, alle Schuhe der Schulturnhalle aufs Dach (per Leiter); seine letzte Lehrerin machte danach Gartenarbeit (`branden_lectured`). Vulkan: Er will wissen, ob man darauf Marshmallows rösten kann; zu Hause war er „too much“ (`branden_3`); ggf. Pakt: Rowan trägt die Marshmallows, Branden den Stock (`branden_marshmallow_pact`). Georgie (nur nach `met_georgie`): „my nemesis“ (`branden_nemesis`); er fragte sie bei jeder Meisterschaft nach einem Spiel, neun Freundschaftsspiele, alle verloren (`branden_4`); eifersüchtig, dass sie früher die Jüngste war und alle zuerst sie ansehen (`branden_x_minds_georgie_first`). Rowan kann Branden Georgies Sicht weitergeben (`georgie_x_thinks_branden_dragons` bzw. „looking forward to next year“, `georgie_x_next_year`).
- Insel: Branden zählt Schritte auf dem Bordstein (42); keiner spielt ihn zur Übung; es gibt hier keine Zehn-und-unter-Klasse, „There's just everybody“. Ohne Fährbegegnung: „You're the Wildcard! They read you out! Your jacket fits!“ (Rowan hat jetzt eine Jacke). Ggf. „Just the one with the fire“ als neuer Titel; Bauch nervös (`branden_x_nervous_tummy`); Angebot, ihn zu schonen, kränkt ihn (`branden_dislike_5`, −1). Er hat Gideon (weiße Handschuhe) angesprochen, der sich nicht umdrehte.
- Mit Nathan an Bord: Nathan liebt den Rettungsring-Lauf (Haltung nathan→branden +1); Baylee: „No.“

## Ton
Hektisch, frech und laut, voller kursiver Betonungen und „technically“; unter der Prahlerei kurze verletzliche Momente (Saft, „too much“, Bauchweh). Rowan spielt den nachsichtigen „Alten“.

## Offene Fäden
- Marshmallow-Pakt am Vulkan (`branden_marshmallow_pact`).
- Revanche „tomorrow“ nach Rowans Fährsieg; Branden hat „two new things“ vorbereitet.
- Brandens Rivalität mit Georgie und sein Wechsel in die Unter-Sechzehn.
- Der Eimer über der Lounge-Tür („performance art“).
- Widerspruch im Code: `isle_branden` lässt Branden nach den Placements („You won yours, I heard … I'm going to win mine“) immer noch auf seinen Aufruf warten, obwohl alle 38 gleichzeitig um 13:30 spielen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~3399 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_branden` — 32-deck-b.js:873 · ~773 Wörter
- `deck_branden` — 32-deck-b.js:1226 · ~268 Wörter
- `post_branden` — 32-deck-b.js:1269 · ~404 Wörter
- `chat_branden` — 32-deck-b.js:1007 · ~1199 Wörter
- `isle_branden` — 32-deck-b.js:1828 · ~599 Wörter
- `chal_branden` — 46-isle-challenge.js:728 · ~156 Wörter

**Auslöser:**
- Platz `ferry_deck` (branden) → `ferry_branden`
- aufgerufen von `talkw_branden_evening1` in Freetime branden
- aufgerufen von `talkw_branden_day2` in Freetime branden
- aufgerufen von `talkw_branden_day2@student_lounge` in Freetime branden
- aufgerufen von `talkw_branden_day2@spectral_lobby` in Freetime branden
- aufgerufen von `talkw_branden_classes` in Freetime branden
- aufgerufen von `talkw_branden_club_fair` in Freetime branden
- aufgerufen von `talkw_branden_bonfire` in Freetime branden
- aufgerufen von `talkw_branden_town` in Freetime branden
- aufgerufen von `talkw_branden_beach` in Freetime branden
- aufgerufen von `talkw_branden_week2` in Freetime branden
- aufgerufen von `talkw_branden_tod` in Freetime branden

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `georgie_said_after` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn met_branden && !chat_georgie_4 && !georgie_said_after]
- `georgie_thinks_dragons` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"Have you met Branden? Flame-orange hair, about ten?"“ › wenn…]
- `met_branden` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); +1
- `met_georgie` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“); `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); +2
- `placement_lost` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) < 2]
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_branden` Auswahl
  - „"That's the ship's lifebuoy. Somebody might need it. I'm Rowan, by the way."“ → Rowan erfährt branden_1 („National champion in the ten-and-under category, two years running; he files the trophy l…“); +branden_scolded; +branden_said_champion
  - „"All right. Rowan, timekeeper. I'll time you. Go."“ → Rowan erfährt branden_like_2 („Being timed“), branden_like_3 („People who play along with a prank“); Affection branden +3 (Timed his run); +branden_prank_buddy
  - „"How old are you, exactly? I'm Rowan, and I'm trying to work out who's in charge here."“ → Rowan erfährt branden_x_ten („He is ten years old.“); Rowan erfährt branden_1 („National champion in the ten-and-under category, two years running; he files the trophy l…“); Affection branden +1 (Asked his age); +branden_said_champion
- `ferry_branden` Auswahl
  - „"Nineteen."“ → branden erfährt von Rowan rowan_x_age_19 („He is nineteen.“); Affection branden +1 (Owned up to nineteen)
  - „"The best seat for what?"“
  - „"How does somebody your age get onto this boat at all?"“ → Rowan erfährt branden_x_meeting („The Academy held a whole meeting, with a table, about admitting someone his age; he liste…“)
- `ferry_branden` Auswahl
  - „"Do you want a game, Branden?"“ (nur wenn !flag_branden_game && !branden_scolded) → +flag_branden_game
  - „"Never mind the bucket. Have you got a minute?"“ (nur wenn !chat_branden_done)
  - „"Is that a bucket, Branden?"“ → +branden_bucket_asked
  - „Leave him to his art.“
- `deck_branden` Auswahl
  - „"What do you play, Branden?"“ → Rowan erfährt branden_7 („He plays the Burning Inferno structure deck exactly as it came out of the box, not one ca…“); Rowan erfährt branden_1 („National champion in the ten-and-under category, two years running; he files the trophy l…“); +branden_said_champ…
  - „Let the cards wait for now.“ → +deck_skipped_branden
- `deck_branden` Auswahl
  - „"I believe you about the Goff."“
  - „"And when somebody does sweep the board?"“
- `post_branden` Auswahl
  - „"It wasn't luck. Luck doesn't set a whole table on fire."“
  - „"Who said it was luck?"“
- `post_branden` Auswahl
  - „"Tomorrow. Bring everything you've got."“
  - „"You nearly had me on the turn before."“
- `post_branden` Auswahl
  - „"Thanks, Branden. I'll open it on the island."“ → +branden_gave_booster
  - „"Keep it, champion. You won it."“ → +branden_gift_refused
- `chat_branden` Auswahl [Option „"National champion, you said. Tell me about that."“ › wenn !chat_branden_1 && bra…]
  - „"What happens when the drawer's full?"“
  - „"Did the other kid really cry?"“ → Rowan erfährt branden_6 („Gives the loser of a final his juice, and the other player of a good game a booster from …“); Affection branden +1 (Heard about the juice)
- `chat_branden` Auswahl [Option „"National champion, you said. Tell me about that."“ › wenn !chat_branden_1 && bra…]
  - „"She sounds lovely, though. I bet she'd give you some tips if you asked."“ → +branden_champ_snub
  - „"Then you've got a year to get ready."“ → Affection branden +1 (Took the plan seriously)
  - „"Saying sorry is the bad part?"“ → Rowan erfährt branden_dislike_4 („Georgie saying sorry after she beats him“)
- `chat_branden` Auswahl [Option „"Is the lifebuoy the best you've got, or have there been better ones?"“ › wenn !c…]
  - „"Why shoes?"“ → Rowan erfährt branden_dislike_2 („Being called annoying“)
  - „"Did they ever find out it was you?"“
  - „"Your poor teachers. You must have driven them completely mad."“ → +branden_lectured
- `chat_branden` Auswahl [Option „"A whole island of ancient people. What's in it for you?"“ › wenn !chat_branden_3]
  - „"I'd like to know about the marshmallow myself."“ → Affection branden +2 (Wants to find out too); +branden_marshmallow_pact
  - „"Too much for whom?"“ → Affection branden +1 (Took his side)
  - „Say nothing. Look at the island with him.“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „Say nothing. Look up at the volcano with him.“ (nur wenn !ABOARD(s))
- `chat_branden` Auswahl [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn met_georgie…]
  - „"Does she know that?"“
  - „"She's fourteen and you're ten. How is she your nemesis?"“
- `chat_branden` Auswahl [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn met_georgie…]
  - „"And how many of the friendlies did she win?"“ → Affection branden +1 (Let him say it himself)
  - „"Why her? There's a whole boat of people to beat."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"Why her? There's a whole school of people to beat."“ (nur wenn !ABOARD(s)) → Affection branden +1 (Asked why her)
- `chat_branden` Auswahl [Option „"Have you met Georgie? The girl with the green plush dragon?"“ › wenn met_georgie…]
  - „"They looked at you first when you had the lifebuoy."“ (nur wenn ABOARD(s) || !!(s.scenesDone && s.scenesDone["ferry_" + id]))
  - „"Maybe she'd rather they didn't."“ → Affection branden +1 (Made him think)
- `chat_branden` Auswahl
  - „"National champion, you said. Tell me about that."“ (nur wenn !chat_branden_1 && branden_said_champion) → Rowan erfährt branden_1 („National champion in the ten-and-under category, two years running; he files the trophy l…“); Rowan erfährt branden_5 („Next year he is too old for the ten-and-under category and has to play the under-sixteens…“); +chat_branden_1; +b…
  - „"Is the lifebuoy the best you've got, or have there been better ones?"“ (nur wenn !chat_branden_2 && FMET("branden")(s)) → Rowan erfährt branden_2 („Prankster on principle: buckets, a borrowed lifebuoy, every shoe in his school gym on the…“); +chat_branden_2; Notiz branden: „Pranks: the bucket, the other bucket, and every shoe in the school gym on the roof.“
  - „"A whole island of ancient people. What's in it for you?"“ (nur wenn !chat_branden_3) → Rowan erfährt branden_3 („At home nobody wanted to find things out with him; they said he was too much. He wants to…“); +chat_branden_3; Notiz branden: „Wants to find out whether you can toast a marshmallow on the volcano. At home nobody want…“
  - „"Have you met Georgie? The girl with the green plush dragon?"“ (nur wenn met_georgie && !chat_branden_4) → Rowan erfährt branden_x_cares_georgie („He pretends not to care what Georgie Santa says about him, and very much does.“); Rowan erfährt branden_4 („He has asked Georgie for a game at every nationals since he was eight, nine friendlies in…“); Rowan erfährt bra…
  - „Steer the talk to cards.“ (nur wenn !deck_known_branden)
  - „"I'll leave you to your bucket."“ (nur wenn branden_bucket_seen && ABOARD(s))
  - „"I'll leave you to your lifebuoy."“ (nur wenn !branden_bucket_seen && ABOARD(s))
  - „"I'll leave you to it, Branden."“ (nur wenn !ABOARD(s))
- `isle_branden` Auswahl
  - „"Then you're not the ten-and-under champion today. You're just the one with the fire."“ (nur wenn deck_known_branden) → Affection branden +2 (Gave him a better title)
  - „"Are you nervous?"“ → Rowan erfährt branden_x_nervous_tummy („Before his placement his tummy was 'a bit nervous', which he insists is separate from him.“); Affection branden +2 (Asked, and kept it quiet)
  - „"Everybody in one go. So if you win, you've beaten everybody."“ → Affection branden +1 (Saw it his way)
  - „"I'll play you for practice, if you like. I'll even go easy on you."“ → Rowan erfährt branden_dislike_5 („Being left out because he is small“); Affection branden -1 (Offered to go easy on him)
- `isle_branden` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Branden to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the curb.“
- `isle_branden` Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Branden to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the curb.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt branden_2 („Prankster on principle: buckets, a borrowed lifebuoy, every shoe in his school gym on the…“) (`ferry_branden`)
- branden erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) (`ferry_branden`)
- lernt branden kennen (Branden Sunflower) (`ferry_branden`)
- nathan bezeugen branden_2 („Prankster on principle: buckets, a borrowed lifebuoy, every shoe in h…“) — wenn follow_nathan (`ferry_branden`)
- Haltung nathan→branden +1 (Loved the lifebuoy run) — wenn follow_nathan (`ferry_branden`)
- $ferry_talked += 1 (`ferry_branden`)
- Rowan erfährt branden_x_ten („He is ten years old.“) (`ferry_branden`)
- +chat_branden_offered (`ferry_branden`)
- +branden_bucket_seen (`ferry_branden`)
- Rowan erfährt branden_x_cares_georgie („He pretends not to care what Georgie Santa says about him, and very much does.“) — wenn met_georgie && !branden_asked_georgie (`ferry_branden`)
- branden erfährt von Rowan georgie_x_thinks_branden_dragons („She thinks Branden keeps asking her for games because he likes her dragons.“) — wenn met_georgie && !branden_asked_georgie && georgie_thinks_dragons (`ferry_branden`)
- branden erfährt von Rowan georgie_x_next_year („She says Branden is very good and that she is looking forward to playing him next year.“) — wenn met_georgie && !branden_asked_georgie && !georgie_thinks_dragons && chat_georgie_4 (`ferry_branden`)
- Rowan erfährt branden_4 („He has asked Georgie for a game at every nationals since he was eight, nine friendlies in…“) — wenn met_georgie && !branden_asked_georgie && !chat_georgie_4 && georgie_said_after (`ferry_branden`)
- +branden_asked_georgie — wenn met_georgie (`ferry_branden`)
- branden erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_branden`)
- kennt Deck von branden (`deck_branden`)
- kennt Deck von branden (`post_branden`)
- branden erfährt von Rowan rowan_deck („Plays Gather That Storm!.“) (`post_branden`)
- Rowan erfährt branden_dislike_1 („Being told it was luck“) (`post_branden`)
- Rowan erfährt branden_6 („Gives the loser of a final his juice, and the other player of a good game a booster from …“), branden_habit („announcing a rule he has just made up ('That's a rule. It's *my* rule')“) (`post_branden`)
- +branden_said_champion (`post_branden`)
- Affection branden +1 (Talked it through) (`post_branden`)
- +chat_branden_done (`chat_branden`)
- branden erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn !met_branden (`isle_branden`)
- Rowan erfährt branden_1 („National champion in the ten-and-under category, two years running; he files the trophy l…“), branden_x_ten („He is ten years old.“) — wenn !met_branden (`isle_branden`)
- branden erfährt von Rowan rowan_x_age_19 („He is nineteen.“) — wenn !met_branden (`isle_branden`)
- lernt branden kennen (Branden Sunflower) (`isle_branden`)
- Rowan erfährt branden_x_minds_georgie_first („He grumbles, not quietly enough, that Georgie is always first.“) — wenn met_georgie (`isle_branden`)
- branden erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn placement_won (`isle_branden`)
- branden erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn placement_lost (`isle_branden`)
- Notiz branden: „Waiting for his placement duel by the Trial Domes. Has found out there is no ten-and-unde…“ (`isle_branden`)
- +isle_branden_done (`isle_branden`)
- Rowan erfährt branden_habit („announcing a rule he has just made up ('That's a rule. It's *my* rule')“) (`chal_branden`)
- Affection branden +2 (Played him first) — Sieg (`chal_branden`)
- Notiz branden: „Lost a game to you on the island, before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_branden`)
- Affection branden +2 (Played him first) — Niederlage (`chal_branden`)
- Notiz branden: „Beat you in a game on the island, before the placements.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_branden`)
- +chal_branden_done (`chal_branden`)
- +chal_branden_no (`chal_branden`)

**Figuren (Anzahl Redezeilen):** branden (134), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `branden_prank_buddy` → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- weiß `branden_4` („He has asked Georgie for a game at every nationals since he was eight…“) → `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), Freetime branden
- `branden_marshmallow_pact` → Freetime branden
- `branden_nemesis` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), Freetime branden
<!-- GEN:END -->
