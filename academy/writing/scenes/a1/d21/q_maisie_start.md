---
id: q_maisie_start
title: Ordinary Light I – Der Tisch stirbt
day: 21-56
time: "08:30"
block: Wochenendmorgen / Broadcast Studio
strand: side
duty: skippable
thread: quest-maisie
covers: [q_maisie_start, q_maisie_idea, q_maisie_idea_talk]
status: neu
---

# Ordinary Light I – Der Tisch stirbt

## Kurzfassung
Maisie drückt Rowan an einem Wochenendmorgen ihre Kabeltrommel in die Hand („Hold that a sec“) und nimmt ihn als Gesellschaft für ihren Bereitschaftsdienst mit ins Broadcast Studio. Bex zeichnet das Wochenendspiel zweier Rare-Hall-Zweitjahre auf; mitten in der Partie fällt der Studiotisch aus, die Creatures bleiben einen Atemzug flach stehen und kippen um wie Münzen. Gani: „Fix it. Don't improve it. And not projector four.“ Bex bucht Rowan live gegen Maisie, auf dem reparierten Tisch, zehn Tage später. Am Abend an der Werkbank (`q_maisie_idea`, verpasst: Option „About the studio table…“) erklärt Maisie, warum die Creatures der Insel nur stehen und flackern: Niemand hat die Bilder dazwischen gezeichnet. Der erste, der laufen soll, ist ihr eigener Scrap Plow.

## Festgelegt
- Start der Quest „Ordinary Light“ (70-quests.js) bei 50 Zuneigung zu Maisie, Tag 21–56 an einem Samstag oder Sonntag 08:30–10:30, wenn Rowan auf dem Campus ist (Commons, Werkstatt, Design Lab, Quad, Store, Lounge, Mensa, Tor, Bibliothek, Terraces). Nicht an Sperrtagen (12, 19, 20, 23, 26, 27, 47–49, 54). `QUEST.begin`, Stufe 1; Studiotisch tot (`STORY.studiotable` Zustand 1).
- Sendetag: der erste Dienstag/Freitag 9–13 Tage nach dem Start, ohne eigenes Abendprogramm, höchstens Tag 66; gibt es dort keinen, der nächste bis 17 Tage danach. Mögliche Paare 21→30, 34/35→51, 41/42→51, 55/56→65 (`vars.q_maisie_show`). Tag 44 ist Nathans Geburtstag (Kuchen um 19 Uhr) und kein Sendetag (Spielgestalter 18.12.2026, O-253); bei Start 34/35 sagt Gani statt „Ten days, near enough“: „We're live the Tuesday after midterms. Seventeen days. Nobody watches anything in midterm week.“ (16 bei Start 35), Rowans Gedanke endet „And midterms in the middle of it.“, die Notiz „until after midterms“. Termine im Kalender (Probe nach der Idee, Sendung ab Start).
- Projektor vier mit Ganis gelbem Zettel „NOT FOUR. —G.“ steht rückwirkend immer im Studio (Sprite, `71-q-maisie-table.js`).
- Idee: drei Dinge (Tisch, der schnell genug umschaltet; Licht; jemand, der einen Gang zeichnet); Teile nur technisch beschrieben (Projektormotor mit Flügelblende, Lötzinn auf der roten Rolle, tote Kartenscanner, geschliffenes Prisma). Strom: die Veranda reicht nicht. Probe: Vorabend der Sendung, 22 Uhr, im Studio. Stufe 2, Flag `q_maisie_idea_seen`.
- Fakten: `maisie_x_q_table_died`, `gani_x_not_four`, `maisie_x_q_inbetween`, `maisie_x_q_plow_first`, `maisie_3`; Maisie und Bex wissen `rowan_x_q_maisie_booked`.

## Ton
Maisie im Laufschritt, begeistert und ein wenig gefährlich, „love“, „summat“, „me dad“. Bex Sendersprache für den Chat. Gani wortkarg, zählt unter dem Atem. Rowan denkt eine Zeile: Sie wird ihn verbessern.

## Offene Fäden
- Die zehn Tage (`q_maisie_solder` und die Gesprächsoptionen), die Probenacht (`q_maisie_night`), die Sendung (`q_maisie_show`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1617 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_maisie_start` — 71-q-maisie.js:168 · ~611 Wörter
- `q_maisie_idea` — 71-q-maisie.js:263 · ~514 Wörter
- `q_maisie_idea_talk` — 71-q-maisie.js:264 · ~492 Wörter

**Auslöser:**
- Ereignis `ev_q_maisie_start` → `q_maisie_start` 08:30–10:30
- Ereignis `ev_q_maisie_idea` → `q_maisie_idea` 19:00–21:15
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
- `met_gani` ← `cup_draw` (Tag 20, „Auslosung und Wooden Spoon“) [wenn !(s.flags || {})["met_" + id]]; Freetime gani [wenn !s.flags["met_" + id]]

**Entscheidungen des Spielers:**
- `q_maisie_start` Auswahl
  - „"Lead the way."“
  - „"Coughing how?"“ → Affection maisie +1 (Asked how it works)
  - „"Do I get paid for standby?"“
- `q_maisie_start` Auswahl
  - „"I'm in."“
  - „"Against Maisie?"“
  - „"Ask me nicely."“
- `q_maisie_idea` Auswahl
  - „"The ones in between?"“ → Affection maisie +1 (Asked how it works); Rowan erfährt maisie_like_4 („Questions about how it works“)
  - „"So draw them."“
  - „"Gani said fix it. Not improve it."“
- `q_maisie_idea` Auswahl
  - „"I'll be there."“
  - „"Ten's late."“
- `q_maisie_idea_talk` Auswahl
  - „"The ones in between?"“ → Affection maisie +1 (Asked how it works); Rowan erfährt maisie_like_4 („Questions about how it works“)
  - „"So draw them."“
  - „"Gani said fix it. Not improve it."“
- `q_maisie_idea_talk` Auswahl
  - „"I'll be there."“
  - „"Ten's late."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_maisie_d0 (`q_maisie_start`)
- set q_maisie_show (`q_maisie_start`)
- mtable_phase 1 (`q_maisie_start`)
- lernt gani kennen (Gani Villaluz) (`q_maisie_start`)
- Rowan erfährt bex_1 („She runs the campus stream 'The Top Deck' and half the island watches it nightly.“), gani_1 („He is stage manager and projection chief for the Great Arena and the festival stages: the…“), gani_x_not_four („Projector four in the Broadcast Studio stands on its own by the wall with his yellow note…“), maisie_x_q_table_died („The studio table of The Top Deck died on camera in the middle of a game. Gani gave her un…“) (`q_maisie_start`)
- maisie erfährt von Rowan rowan_x_q_maisie_booked („Bex booked him live on The Top Deck against Maisie, on the studio table once Maisie had f…“) (`q_maisie_start`)
- bex erfährt von Rowan rowan_x_q_maisie_booked („Bex booked him live on The Top Deck against Maisie, on the studio table once Maisie had f…“) (`q_maisie_start`)
- Notiz maisie: „The studio table died on camera. Gani gave her ten days: "Fix it. Don't improve it. And n…“ — wenn !f(s) (`q_maisie_start`)
- Notiz maisie: „The studio table died on camera. Gani gave her until after midterms: "Fix it. Don't impro…“ — wenn SHOW(s) - (V(s, "q_maisie_d0") || s.day) > 13 (`q_maisie_start`)
- Notiz gani: „Stage manager and projection chief; the studio's projectors are his too. Projector four h…“ (`q_maisie_start`)
- Notiz bex: „Booked you live on The Top Deck against Maisie, on the studio table, once it's fixed.“ (`q_maisie_start`)
- Rowan erfährt maisie_x_q_inbetween („She says the Creatures on the island's duel tables only stand and flicker because nobody …“), maisie_x_q_plow_first („The first Creature that ever walks across a duel table was to be her own Debt-O-Tron Mode…“), maisie_3 („She wants to make a hologram solid enough to touch, and talks about it as a matter of whe…“) (`q_maisie_idea`)
- +q_maisie_idea_seen (`q_maisie_idea`)
- Notiz maisie: „Wants the island's first walking Creature to be her own Scrap Plow. Needs a motor, solder…“ (`q_maisie_idea`)
- Rowan erfährt maisie_x_q_inbetween („She says the Creatures on the island's duel tables only stand and flicker because nobody …“), maisie_x_q_plow_first („The first Creature that ever walks across a duel table was to be her own Debt-O-Tron Mode…“), maisie_3 („She wants to make a hologram solid enough to touch, and talks about it as a matter of whe…“) (`q_maisie_idea_talk`)
- +q_maisie_idea_seen (`q_maisie_idea_talk`)
- Notiz maisie: „Wants the island's first walking Creature to be her own Scrap Plow. Needs a motor, solder…“ (`q_maisie_idea_talk`)

**Figuren (Anzahl Redezeilen):** maisie (43), bex (6), gani (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `maisie_3` („She wants to make a hologram solid enough to touch, and talks about i…“) → Freetime maisie
- `q_maisie_idea_seen` → Logik in 71-q-maisie.js
<!-- GEN:END -->
