---
id: q_maisie_show
title: Ordinary Light IV – The Top Deck, live
day: 30-66
time: "18:10"
block: Abend / Broadcast Studio
strand: side
duty: skippable
thread: quest-maisie
covers: [q_maisie_show, q_maisie_show_late, q_maisie_after, q_maisie_show_prep]
status: neu
---

# Ordinary Light IV – The Top Deck, live

## Kurzfassung
Maisie holt Rowan zur Sendung. Auf dem Tisch ein Messingkasten: LIMITER. DO NOT BRIDGE. Vor dem Spiel legt sie den Scrap Plow für die Kamera auf; er läuft, flüssig, ruckelnd oder hölzern, je nachdem, wer gezeichnet und geprüft hat. Bex vergisst einen Satz lang zu reden: „BREAKING. It walked.“ Dann eine ganze Partie unter Last gegen Maisies eigenes Debt-O-Tron-Deck (Gani: „no credit on live telly“, Maisie: „it’s not credit, love. It’s a loan.“); der Plow vom Testlauf steht die ganze Partie am Rand des Glases. Nach dem Spiel dreht er den Kopf zu Maisie und hebt einen Arm (Wrens neuntes Blatt). Maisie streckt die Hand aus, sie geht durchs Licht: „Not yet.“ Dann noch einmal, leiser. Sie schenkt Rowan die Sicherung als Anhänger mit Etikett und teilt Bex' vierzig Coins mit Tomi.

## Festgelegt
- Duell `q_maisie_show` gegen Maisies eigenes Deck „Overdraft Mk. III“ (`academy_maisie`: Kent, Kazena, Vena, Debt-O-Trons; Duell-Sprüche aus `academy/data/duel-lines.json`; Spielgestalter 16.12.2026 statt der früheren Quest-Fassung „Live Wire“; CPU gegen CPU gegen Rowans Startdeck: Rowan 61,5 % in 200 Partien, Ziel 55–70 %), normale Regeln, Skills gelten, `mustWin: false`; Bex kommentiert; mit `q_maisie_merrick_air` nennt sie Merrick auf Sendung.
- Maisie holt Rowan ab 18:10 ab; Einlass 18:30, ON AIR um sieben (die Szene wartet bis 19:00).
- Am Sendetag steht Maisie von 14 bis 18 Uhr im Studio unter dem Tisch (O-266, Tagesplan am Hafen ist an dem Tag überschrieben); wer sie anspricht, hört einmal „Can't stop, love“ und die Zeiten (in the chair by half six, on air at seven; `q_maisie_show_prep`, Flag `q_maisie_prep_told`), danach der gewohnte Smalltalk.
- Ganis Satz hängt an der Probenacht (Headset, „Standing by“).
- Ab Tag 61 steht Marrow hinten im Studio, klatscht nicht und fragt: „Which lens did you use?“ (Vorbote für maisie_e4, sonst nichts).
- Andenken „Maisie's Fuse“ (Etikett nach der Nacht: DIDN'T BLOW. SOMEBODY SAID WHY. / BLEW. HE SAID DON'T. / BLEW. HE HELD THE LAMP. / BLEW. NOBODY THERE TO SAY.), `maisie_8`, `QUEST.finish` (Skill Overdraft), Flag `maisie_table`, `vars.maisie_table_stage` = 1; Tisch umgebaut (Zustand 2).
- Mit Wrens und Jun-hos Bildern läuft der Plow so, wie Rowan es Wren beschrieben hat (`vars.q_maisie_feel`: schwer und spät hoch / Kopf wippt zu viel / Arm schwingt, lehnt sich hinein).
- Hat Rowan Wren gefragt, die Blätter aber nie abgeholt, bringt Wren sie am Sendetag um vier selbst ins Studio (Spielgestalter 18.12.2026, O-268; Flag `q_maisie_wren_self`, setzt auch `q_maisie_frames`): Maisie sagt es einmal unter dem Countdown („Wren came by at four with her walk in a folder. Said you'd be busy, and she'd rather not wait. … Nobody's checked the order, mind.“), der Plow läuft mit Wrens Lauf, ungeprüft also mit Haken, und das neunte Blatt wirkt trotzdem. Rowans Abholung (das verdeckte Blatt in der Hand) bleibt verpasst. Ebenso bei Zu spät und Verpasst (dann sagt Maisie es in `q_maisie_after`).
- Sendetage gegen die Geburtstage (Spielgestalter 18.12.2026, O-253): Tag 44 (Nathans Kuchen um 19 Uhr, nichts danach) ist kein Sendetag; Start 34/35 sendet am Tag 51. Tag 65 (Tomis Geburtstag) bleibt: erst die Sendung (bis etwa 19:55), danach Tomis Abend auf den Stufen von Bungalow 5 (Bibel 19:45 Zählen, 22:15 Strand). Maisie nennt es am Nachmittag („And it's Tomi's birthday. He's raffling on the boardwalk at half six and I'll miss the draw.“) und beim Teilen des Honorars („Birthday money and all. … Come down after, love.“). Die Probenacht 64 liegt nach dem Industry Talk (bis etwa 20:30), keine Überschneidung.
- Kommt Rowan erst nach 19:10 ins Studio, sieht er von hinten, wie Bex auf seinem Stuhl gegen Maisie spielt (`q_maisie_show_late`, Flag gleichen Namens; Spieltest 15.12.2026: vorher stand dort ein dunkler Tisch); am nächsten Tag sagt Maisie „Saw you come in at the back, love.“ statt „You missed it“.
- Verpasst Rowan die Sendung, ist am Morgen Stufe 4; Maisie erzählt sie auf „How did the show go?“ (`q_maisie_after`) und gibt die Sicherung. Nach sieben Tagen endet die Quest still (`q_maisie_owed`), die Frage bleibt offen.

## Ton
Live und laut (Bex: Storm, babe, Anime), dann mitten im Lärm ein stiller Moment. Das Ende ist ein Fast, kein Sieg der Technik.

## Offene Fäden
- „Danach“ nur in wenigen Freetime-Zeilen auf `maisie_table`; der Rest ist [ausbau] (O-257).
- Marrows Frage und das Zusammenspiel mit maisie_e4 (O-256).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~1896 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_maisie_show` — 71-q-maisie.js:422 · ~1309 Wörter
- `q_maisie_show_late` — 71-q-maisie.js:513 · ~98 Wörter
- `q_maisie_after` — 71-q-maisie.js:527 · ~373 Wörter
- `q_maisie_show_prep` — 71-q-maisie.js:574 · ~116 Wörter

**Auslöser:**
- Ereignis `ev_q_maisie_show` → `q_maisie_show` 18:10–19:10
- Ereignis `ev_q_maisie_show_late` → `q_maisie_show_late` 19:10–20:30
- aufgerufen von `talkw_maisie_post_placement` in Freetime maisie
- aufgerufen von `talkw_maisie_evening1` in Freetime maisie
- aufgerufen von `talkw_maisie_day2` in Freetime maisie
- aufgerufen von `talkw_maisie_day2@chuck_workshop` in Freetime maisie
- aufgerufen von `talkw_maisie_day2@quad` in Freetime maisie
- aufgerufen von `talkw_maisie_day2@gym` in Freetime maisie
- aufgerufen von `talkw_maisie_day2@harbor` in Freetime maisie
- aufgerufen von `talkw_maisie_day2@commons_beach` in Freetime maisie
- aufgerufen von `talkw_maisie_classes` in Freetime maisie
- aufgerufen von `talkw_maisie_club_fair` in Freetime maisie
- aufgerufen von `talkw_maisie_bonfire` in Freetime maisie
- aufgerufen von `talkw_maisie_town` in Freetime maisie
- aufgerufen von `talkw_maisie_beach` in Freetime maisie
- aufgerufen von `talkw_maisie_week2` in Freetime maisie
- aufgerufen von `talkw_maisie_tod` in Freetime maisie
- aufgerufen von `talkw_eve_maisie_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_maisie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_maisie_day2` in Freetime eve
- aufgerufen von `talkw_eve_maisie_classes` in Freetime eve
- aufgerufen von `talkw_eve_maisie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_maisie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_maisie_town` in Freetime eve
- aufgerufen von `talkw_eve_maisie_beach` in Freetime eve
- … und 2 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_marrow` ← `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) [wenn f.every(g => g(s))]
- `q_maisie_alone_told` ← `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“)
- `q_maisie_merrick_air` ← (Motor/Hülle oder nie gesetzt)
- `q_maisie_tomi_yes` ← (Motor/Hülle oder nie gesetzt)
- `q_maisie_wren` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_maisie_show_seen (`q_maisie_show`)
- +q_maisie_frames (`q_maisie_show`)
- +q_maisie_wren_self (`q_maisie_show`)
- Rowan erfährt maisie_x_q_walked („On The Top Deck, live, her Scrap Plow walked across the studio table: the first Creature …“), bex_x_q_speechless („When Maisie's Scrap Plow walked on The Top Deck, Bex forgot to talk for a whole sentence,…“) (`q_maisie_show`)
- +q_maisie_won — Sieg (`q_maisie_show`)
- Rowan erfährt maisie_x_q_not_yet („After the show she put her hand into the walking Scrap Plow and it went straight through …“) (`q_maisie_show`)
- Rowan erfährt wren_x_q_ninth („Under the eight frames of the walk she put a ninth, face down: the Scrap Plow turning its…“) — wenn !!(s.flags || {})[k] (`q_maisie_show`)
- Notiz maisie: „After the show a man in a gray coat asked her which lens she used. He didn't clap.“ — wenn s.day >= 61 (`q_maisie_show`)
- set maisie_fuse (`q_maisie_show`)
- Rowan erfährt maisie_8 („She keeps a tin of every component that ever failed on her, labeled with what it taught h…“) (`q_maisie_show`)
- Affection maisie +3 (The Scrap Plow walked) (`q_maisie_show`)
- maisie erfährt von Rowan rowan_x_q_maisie_show („He played Maisie live on The Top Deck on the studio table she rebuilt, the night her Scra…“) (`q_maisie_show`)
- Notiz maisie: „Her Scrap Plow walked on The Top Deck, live: the first Creature that ever moved on the is…“ (`q_maisie_show`)
- Notiz bex: „Lost her words on air for a whole sentence when Maisie's Scrap Plow walked.“ (`q_maisie_show`)
- +maisie_table (`q_maisie_show`)
- set maisie_table_stage (`q_maisie_show`)
- mtable_phase 2 (`q_maisie_show`)
- +q_maisie_ended (`q_maisie_show`)
- +q_maisie_frames (`q_maisie_show_late`)
- +q_maisie_wren_self (`q_maisie_show_late`)
- +q_maisie_show_late (`q_maisie_show_late`)
- Rowan erfährt maisie_x_q_walked („On The Top Deck, live, her Scrap Plow walked across the studio table: the first Creature …“), maisie_x_q_not_yet („After the show she put her hand into the walking Scrap Plow and it went straight through …“) (`q_maisie_after`)
- Rowan erfährt wren_x_q_ninth („Under the eight frames of the walk she put a ninth, face down: the Scrap Plow turning its…“) — wenn !!(s.flags || {})[k] (`q_maisie_after`)
- set maisie_fuse (`q_maisie_after`)
- Rowan erfährt maisie_8 („She keeps a tin of every component that ever failed on her, labeled with what it taught h…“) (`q_maisie_after`)
- Affection maisie +1 (Asked about the show) (`q_maisie_after`)
- Notiz maisie: „Her Scrap Plow walked on The Top Deck while you weren't there. She put her hand through i…“ (`q_maisie_after`)
- +maisie_table (`q_maisie_after`)
- set maisie_table_stage (`q_maisie_after`)
- mtable_phase 2 (`q_maisie_after`)
- +q_maisie_ended (`q_maisie_after`)
- +q_maisie_prep_told (`q_maisie_show_prep`)

**Figuren (Anzahl Redezeilen):** maisie (38), bex (6), gani (4), marrow (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_maisie_show_seen` → Logik in 71-q-maisie.js
- `q_maisie_frames` → Logik in 71-q-maisie.js
- `q_maisie_wren_self` → Logik in 71-q-maisie.js
- `maisie_table` → Logik in 71-q-maisie.js, Logik in 93-talk-g1.js, Logik in 93-talk-g2.js
- `q_maisie_ended` → Logik in 71-q-maisie.js
- `q_maisie_show_late` → Logik in 71-q-maisie.js
<!-- GEN:END -->
