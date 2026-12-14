---
id: meet_fiona
title: Fiona und die Sturmlaterne
day: 1
time: "08:00"
block: Fähre (Deck)
strand: character
duty: optional
covers: [ferry_fiona, chat_fiona_ferry, chal_fiona]
status: ok
---

# Fiona und die Sturmlaterne

## Kurzfassung
Am Heckende des Backbord-Laufgangs sitzt ein Mädchen in schwarzer Spitze unter einem Sonnenschirm und versucht, im Wind eine kleine Sturmlaterne anzuzünden; sieben Streichhölzer liegen schon in einer Reihe. Rowan schirmt die Flamme ab, fragt nach dem Sinn oder hält dagegen, und als die Laterne fast vom Spind rutscht, rutscht Fiona Blackwood kurz eine ganz andere, helle Stimme heraus. Im Gespräch geht es um das Bestattungsinstitut ihrer Mutter, die Jungen, die sie stumm umkreisen, Bungalow 4 und ihren Namen; auf der Insel kann Rowan sie vor den Placements herausfordern.

## Festgelegt
- Fiona Blackwood (`met_fiona`, `fiona_ferry_met`): schwarze Spitze, schwarzer Lippenstift, blauschwarzes Haar bis zur Taille, roter Blazer (Competitive Play) mit grauem Kragen (Commons) und silberner Sarg-Anstecknadel, ledergebundenes Buch, schwarzer Sonnenschirm; spricht tief, langsam, jede Silbe gesetzt (`fiona_1`).
- Schirmt Rowan die Flamme mit den Händen ab, brennt die Laterne (`fiona_ferry_candle`): „You have warm hands. Enjoy them while they last.“ (`fiona_habit`). Die Kerze markiert ihre erste Überfahrt vom Festland (`fiona_x_first_crossing`, wenn Rowan fragt).
- Der Ausrutscher „Oh, *flip* –“ in hoher, heller Stimme (`fiona_slip`, `fiona_x_real_voice`): Rowan weiß, dass ihre tiefe Stimme gespielt ist; je nach Reaktion tut er, als hätte er nichts gehört, lobt die Stimme oder schaut taktvoll zum Horizont.
- Sie weiß, dass Rowan keinen Blazer hat („the one they have not dressed“). Fürchtet er sich nicht vor ihr, ist sie erleichtert (`fiona_like_1`); den Witz mit den Streichhölzern quittiert sie fast lachend (`fiona_6`).
- Gespräch (`chat_fiona_ferry`): Die Sargnadel ist ein Geschenk ihrer Mutter, die ein Bestattungsinstitut führt (`fiona_5`, `fiona_x_coffin_pin`, `fiona_funeral_home`); die Spitze ist Kostüm (`fiona_x_lace_costume`), sie hat seit neun die Blumen gemacht und bei Trauernden gesessen (`fiona_x_did_flowers`). Rowan erzählt von Tante Dees Waschsalon (`rowan_x_aunt_dee`, `fiona_knows_laundromat`): „both children of clean linen“.
- Ein schmächtiger Junge im langen schwarzen Mantel (Sammy) läuft immer wieder vorbei, ohne ein Wort (`sammy_orbit_seen`, `sammy_x_orbits_fiona`); „They do not speak. They orbit.“ (`fiona_2`). Ihre Art soll Abstand halten und zieht doch Motten an (`fiona_x_manner_distance`).
- Sie wohnt in Bungalow 4, hat Spitze fürs Fenster und Shortbread für die Mitbewohnerinnen dabei (`fiona_x_dorm`, `fiona_x_shortbread`); Rowan sagt ihr Bungalow 7 (`rowan_x_bungalow7`). Hat Leona es ihm verraten (`leona_told_b4`), weiß Rowan, dass Maisie ebenfalls in Bungalow 4 wohnt, und schweigt.
- Ihr Name: Als die Karte „Fiona, Princess of Blackport“ erschien, war sie vierzehn und hieß in der Schule „Princess“; sie wählte die besessene Ascended-Fassung, „The Empty Vessel“, und trägt seither Spitze (`fiona_x_princess_name`, `fiona_blackport`). Fragt Rowan, welche ihr näher ist, berührt das ihre Angst (`fiona_fear`, `fiona_blackport_vessel`).
- Nathan fragt laut nach dem Sarg am Kragen; Baylee zieht vor ihr den Hut (falls sie Rowan folgen).
- Herausforderung (`chal_fiona`, Insel vor den Placements): Einsatz ist die Karte, mit der man begraben werden möchte. Gewinnt Rowan, nennt sie ihre: „Harpyformer Choir. Somebody ought to sing.“ (`fiona_burial_card`, `fiona_x_burial_card`); verliert er, soll er über seine nachdenken.

## Ton
Gothic-Deadpan mit Sprüngen: Fiona inszeniert Würde und Düsternis, Rowan bringt sie fast zum Lachen. Der Reiz liegt in den Rissen – die helle Stimme, das unterdrückte Lächeln, die Einsamkeit hinter der Pose.

## Offene Fäden
- Ihre „echte“ Stimme und das Mädchen, das „flip“ sagt.
- „Drop it for a day“: Sie will auf der Insel entscheiden, ob das weise oder unhöflich war.
- Princess oder Vessel: „Ask me again at the end of term.“
- Verliert Rowan die Herausforderung, schuldet er ihr die Antwort, mit welcher Karte er begraben werden will.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1898 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_fiona` — 38-rows.js:252 · ~716 Wörter
- `chat_fiona_ferry` — 38-rows.js:371 · ~981 Wörter
- `chal_fiona` — 46-isle-challenge.js:114 · ~201 Wörter

**Auslöser:**
- Platz `ferry_deck` (fiona) → `ferry_fiona`
- aufgerufen von `chat_row_b4` in `row_b4` (Tag 1, „Die Veranda von Bungalow 4“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_fiona` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); +8
- `leona_told_b4` ← `meet_leona` (Tag 1, „Leona am Musterplan“) [über ferry_leona › wenn nicht met_leona › wenn !(chat_leona_ferry_1 &…]
- `met_maisie` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]; +6
- `met_sammy` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy]; +12

**Entscheidungen des Spielers:**
- `ferry_fiona` Auswahl [wenn nicht met_fiona]
  - „Crouch and cup your hands round the lantern.“ → Rowan erfährt fiona_habit („a calm remark about mortality offered as small talk“); +fiona_ferry_candle; Affection fiona +2 (Sheltered the flame)
  - „"It's broad daylight. What's the candle for?"“ → Rowan erfährt fiona_x_first_crossing („The ferry crossing was the first time she ever left the mainland.“); Affection fiona +1 (Asked instead of staring)
  - „"You could move out of the wind."“ → Affection fiona +1 (Didn't back away)
- `ferry_fiona` Auswahl [wenn nicht met_fiona]
  - „"Hear what?"“ → Affection fiona +2 (Heard nothing)
  - „"It was a nice voice."“ → Affection fiona +1 (Liked the wrong voice)
  - „Look at the horizon and say nothing.“ → Affection fiona +2 (Tact)
- `ferry_fiona` Auswahl [wenn nicht met_fiona]
  - „"No. Should I be?"“ → Rowan erfährt fiona_like_1 („Being unfazed by — and unfazed in return“); Affection fiona +2 (Not frightened)
  - „"A little. Mostly of the matches."“ → Rowan erfährt fiona_6 („When she laughs properly her voice goes up an octave, and she clears her throat and prete…“); Affection fiona +2 (Nearly made her laugh)
  - „"I'm too tired to be frightened of anyone."“ → Affection fiona +1 (Honest about being tired)
- `ferry_fiona` Auswahl [wenn met_fiona]
  - „Sit down on the end of the locker.“ (nur wenn !chat_fiona_ferry_done)
  - „"This side's got the better shade."“ (nur wenn chat_fiona_ferry_done) → Rowan erfährt fiona_dislike_5 („Sunburn“)
  - „Leave her to the shade.“
- `chat_fiona_ferry` Auswahl [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fiona_ferry_2…]
  - „"So the lace isn't a costume. It's the uniform."“ → Rowan erfährt fiona_x_lace_costume („She says the lace is entirely a costume; her mother, the undertaker, wears gray wool and …“); Affection fiona +2 (Asked about the lace)
  - „"Did you help? In the business?"“ → Rowan erfährt fiona_x_did_flowers („From the age of nine she helped in the family funeral home: the flowers, and sitting with…“); Affection fiona +2 (Asked without flinching)
  - „"Was it strange, growing up there?"“ → Rowan erfährt fiona_habit („a calm remark about mortality offered as small talk“)
- `chat_fiona_ferry` Auswahl [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fiona_ferry_2…]
  - „"Does it bother you?"“
  - „"You could say hello first."“ → Rowan erfährt fiona_dislike_1 („Being adored for the costume“)
- `chat_fiona_ferry` Auswahl [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fiona_ferry_2…]
  - „"You could drop it for a day and see who's still there."“ → Affection fiona +2 (Said the risky thing)
  - „"Keep the lace. Change the moths."“ → Affection fiona +2 (Matched her deadpan)
- `chat_fiona_ferry` Auswahl [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fiona_ferry_2…]
  - „"What if they like sunlight?"“ → Rowan erfährt fiona_x_shortbread („She brought shortbread, earplugs and a spare candle to share with roommates she had never…“)
  - „"What are you hoping they'll be like?"“ → Rowan erfährt fiona_x_shortbread („She brought shortbread, earplugs and a spare candle to share with roommates she had never…“), fiona_9 („She would like to meet one person who is neither frightened of the act nor in love with i…“)
- `chat_fiona_ferry` Auswahl [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fiona_ferry_2…]
  - „"The Vessel's a monster. Every Spell in the deck, three levels cheaper."“ → Affection fiona +2 (Knew the card)
  - „"Does anybody still call you Princess?"“ → Affection fiona +1 (Asked about the name)
  - „"Which one is closer to you?"“ → Rowan erfährt fiona_fear („That the act is all anyone will ever want of her — and that one day it will be all there …“); Affection fiona +2 (Asked the real question); +fiona_blackport_vessel
- `chat_fiona_ferry` Auswahl [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 && chat_fiona_ferry_2…]
  - „"That pin on your collar. Is it a coffin?"“ (nur wenn !chat_fiona_ferry_1) → Rowan erfährt fiona_x_coffin_pin („The small silver coffin pinned to her collar was a gift from her mother.“); Rowan erfährt fiona_5 („Her family are undertakers in Hollowcliff, and she talks about death the way a baker talk…“); +fiona_funeral_home; fiona erf…
  - „"Somebody keeps walking past us."“ (nur wenn !chat_fiona_ferry_2) → +sammy_orbit_seen; Rowan erfährt sammy_x_orbits_fiona („On the ferry he kept walking past Fiona, looking, and never managed a word.“); Rowan erfährt fiona_2 („Several boys in the year are plainly smitten with her, and she is more irritated than fla…“), fiona_…
  - „"Gray collar. So you're in the bungalows as well?"“ (nur wenn !chat_fiona_ferry_3) → Rowan erfährt fiona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Leona.“); fiona erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“); Affection fiona +1 (Asked where she'll live); Notiz fio…
  - „"Fiona. Like the Princess of Blackport?"“ (nur wenn met_fiona && !chat_fiona_ferry_4) → Rowan erfährt fiona_x_princess_name („At fourteen her school called her Princess after the Hero Fiona of Blackport; she chose t…“); Notiz fiona: „Shares her name with the Hero Fiona, the Princess of Blackport. At fourteen her school ca…“; +fiona_blackport; +c…
  - „"I'll leave you to your book."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“) — wenn nicht met_fiona (`ferry_fiona`)
- Rowan erfährt fiona_x_real_voice („Her real voice is light, quick and an octave higher; the low, slow one is put on, and she…“) — wenn nicht met_fiona (`ferry_fiona`)
- +fiona_slip — wenn nicht met_fiona (`ferry_fiona`)
- fiona erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_fiona (`ferry_fiona`)
- lernt fiona kennen (Fiona Blackwood) — wenn nicht met_fiona (`ferry_fiona`)
- +fiona_ferry_met — wenn nicht met_fiona (`ferry_fiona`)
- nathan erfährt von Rowan fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“) — wenn nicht met_fiona › wenn follow_nathan (`ferry_fiona`)
- baylee erfährt von Rowan fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“) — wenn nicht met_fiona › wenn follow_baylee (`ferry_fiona`)
- $ferry_talked += 1 — wenn nicht met_fiona (`ferry_fiona`)
- +chat_fiona_ferry_done — über ferry_fiona › wenn nicht met_fiona › wenn nicht !(chat_fiona_ferry_1 && chat_fiona_ferry_2 && chat_fiona… (`chat_fiona_ferry`)
- Rowan erfährt fiona_habit („a calm remark about mortality offered as small talk“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_fiona`)
- Rowan erfährt fiona_3 („She has hung black lace over the bungalow window and keeps a candle on the sill.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_fiona`)
- +fiona_burial_card — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_fiona`)
- Rowan erfährt fiona_x_burial_card („The card she would like to be buried with is a Harpyformer Choir, because somebody ought …“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_fiona`)
- +wager_isle_fiona_won — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_fiona`)
- +wager_isle_fiona_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_fiona`)
- Affection fiona +1 (Beat her in the shade) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_fiona`)
- Notiz fiona: „Lost a game to you in the shade, and told you the card she would be buried with: a Harpyf…“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_fiona`)
- Affection fiona +2 (Played to the end) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_fiona`)
- Notiz fiona: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_fiona`)
- +chal_fiona_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_fiona`)
- +chal_fiona_no — wenn !!s.flags[P + "_done"] (`chal_fiona`)

**Figuren (Anzahl Redezeilen):** fiona (66), baylee (2), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `fiona_ferry_candle` → `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), Freetime fiona
- `fiona_slip` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“)
- `fiona_ferry_met` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“)
- weiß `fiona_6` („When she laughs properly her voice goes up an octave, and she clears …“) → Freetime fiona
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `fiona_funeral_home` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `date_fiona` (Tag 5, „Das Date mit Fiona“)
- `fiona_knows_laundromat` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `sammy_orbit_seen` → `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“)
- `chat_fiona_ferry_2` → `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“)
- weiß `fiona_x_shortbread` („She brought shortbread, earplugs and a spare candle to share with roo…“) → Freetime fiona
- `fiona_blackport` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), `lore1_frame` (Tag 3, „Lore & History, Stunde 1 – Überblick: Spiel, Liga, Academy, Pixel Planet“)
- `fiona_burial_card` → Freetime fiona
<!-- GEN:END -->
