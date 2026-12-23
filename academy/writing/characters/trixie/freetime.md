---
id: trixie
kind: freetime
---

# Beatrix "Trixie" Hollis — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_trixie_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Freetime-Trixie ist immer gerade mitten in etwas Lebendigem: Gewächshaus, Bienenhotel, Gezeitentümpel, eine Motte in den Händen. Jede Begegnung hat drei Takte. Zuerst eine Neuigkeit aus der Insektenwelt (mit Freude), dann eine ehrliche Frage an Rowan („Are you all right, though? Properly?“), dann eine Einladung, langsam zu sein. Ihre Freundlichkeit ist auf jeder Stufe gleich; was sich mit `BOND(s, "trixie")` ändert, ist die Tiefe. Stranger hört Neuigkeiten, Friendly bekommt das Notizbuch und eine ganze Tangente, Friend darf an den Stock (Bibel `trixie_e2`), Trusted (frühestens ab Tag 12) bekommt die gerade Frage „Do you like me?“ (Bibel `trixie_e3`, in Akt 1 nur freundschaftlich zu beantworten) und Geschichten von Zuhause. Fallen auf jeder Stufe: Schlagen, Spray, „Shh“, „scatterbrained“, ein Tier zum Vorzeigen mitnehmen, „I'm fine“ durch die Zähne. Was immer hilft: still stehen, ehrlich sagen, wie es einem geht, eine Tangente bis zum Ende hören. Akt-1-Grenze: Der Stock klingt normal (nur Schwarm/Königin als echte Imkerei), keine Tanzrichtungen, kein Verstummen.

**Plan** (S = Stranger, F = Friendly, Fr = Friend, T = Trusted; „neu“ = Vorschlag. Spanne laut GEN: Tag 1 bis 50, Tag 2 bis 62, Trusted erst ab Tag 12 erreichbar.)

**post_placement** (Tag 1, Nase an der Gewächshausscheibe)
- S: Stock unter dem Laken, Ergebnis, „placement face“ (besteht).
- F (nach `trixie_held_belinda`): Belinda als Gesprächsbrücke. — "Belinda asked after you. Well. I asked her if she'd like to, and she didn't say no." · Option „"Tell her I'm doing all right."“ → AFF +1 „Sent Belinda a message“; nur mit `trixie_ferry_belinda`.
- Fr/T: Tag 1 nicht erreichbar.

**evening1** (Tag 1, Bienenhotel unter der Traufe)
- S: Hotel, Honig-Rota, Mücke (besteht).
- F: Sie bittet ihn, die erste Tür zu taufen. — "Every room needs a name on the door. You do the end one. Something a bee wouldn't be embarrassed by." · Option „"Clover Room."“ → neu `trixie_x_named_room`, AFF +1 „Named a room properly“; Option „"Room 101."“ → „That's a number, Rowan. Bees can't read numbers.“, AFF 0.
- Fr/T: nicht erreichbar.

**day2** (Tag 2, Gewächshausecke, Königin Silas)
- S: Ecke, Spray, „slow face“ (besteht).
- F: Sie gibt ihm Eintritt nach Regeln. — "Rule one, slowly. Rule two, no perfume. Rule three, if one lands on you, you're a twig." · Option „"I can be a twig."“ → `trixie_like_7`, AFF +1.
- Fr (nur über `meet_trixie` + `row_b2` mit voller Punktzahl): ihr Morgen mit Sunny. — "I ran round the whole Commons at six. Sunny didn't tell me to slow down once. I didn't know people did that." · Option „"Can I come tomorrow?"“ → neu `trixie_x_morning_run` (ab Tag 6 mit Sunny laut Bibel; davor allein), AFF +1.
- T: nicht erreichbar.

**classes** (Tag 3/5, Platz am Gang, Käfer)
- S: Gang, einsame Motte (besteht).
- F: Delgados Rahmen, Kosten eins. — "My beetle's cost is one. Delgado said 'and what does it DO', and I said 'it's brave in threes', and he wrote that down." · Option „"Is that a keyword?"“ → AFF +1; LEARN `trixie_12` (Vorstufe: Schwarmdenken).
- Fr: Sie zeigt eine Seite des Notizbuchs mit Freundesliste. — "Every family has a page for who it's friends with. The dung-beetles are friends with nobody. They're too busy." · Option „"Who are the moths friends with?"“ → `trixie_like_5`, AFF +1.
- T: nicht erreichbar.

**club_fair** (Tag 3–4, Kompost, Klettern)
- S: Gärtnerclub, Outdoor, Astronomy (besteht).
- F: Sie bietet ihm den Kompost an. — "Hold the sack. It's very honest, compost. It just gets on with being compost." · Option „"Sign me up for the gardening club."“ → neu `trixie_x_rowan_gardens` (Rowan im Gärtnerclub, Hedda freut sich gegen ihren Willen), AFF +1.
- Fr: Wettklettern mit Freya. — "Freya says she'll beat me up the wall. I've told her I climbed Dad once. She thought I was joking." · Option „"Who's winning, then?"“ → AFF +1; `trixie_x_climbing`.
- T: nicht erreichbar.

**bonfire** (Tag 5–6, Florence, Schrei)
- S: Florence, Geistergeschichte (besteht).
- F (mit `bf_danced_trixie`): — "You danced slow for Florence. She said you were the best one. Don't tell Mikoto, he was counting." · Option „"Tell Florence thanks."“ → AFF +1 (liest endlich `bf_danced_trixie`).
- Fr (mit `bf_walked_freya`): — "You carried Freya's left side and didn't say anything clever. Hedda noticed. I noticed Hedda noticing." · Option „"Did she drink the water?"“ → `trixie_x_water_for_freya`, AFF +1.
- T: nicht erreichbar.

**town** (Tag 6–7, Wabenhonig, Laternen)
- S: Honig, Grandad, „quiet for a day“ (besteht).
- F: Sie hat ihm etwas aus dem Pfandhaus gezeigt. — "There's a beetle book in the pawn shop with somebody's notes in the margin. Somebody who LOVED beetles. I can't afford it. I go and visit it." · Option „"I'll keep an eye on it for you."“ → neu `trixie_x_pawn_beetle_book` (Bibel-Geschenk „field guide to beetles from the pawn shop“), AFF +1.
- Fr: die Brüder. — "I've got two brothers. They're big and quiet and they let me be loud for all three of us. It's a system." · Option „"Do they keep bees too?"“ → neu `trixie_x_brothers` (Namen in der Bibel offen), AFF +1.
- T: nicht erreichbar.

**beach** (Tag 7, Tümpel)
- S: Tümpelstadt, Seestern (besteht).
- F: — "The hermit crabs settled it. The little one got the big shell and the big one got a bigger one. Nobody had to lose." · Option „Lie down on the rock and watch with her.“ → AFF +1 „Watched the city“.
- Fr: — "Everybody went to the net. You came here. Was that for me or for the crabs?" · Option „"Both."“ → AFF +1; Option „"The crabs."“ → „Good answer. They'll be pleased.“, AFF +1.
- T: nicht erreichbar.

**tod** (Tag 3–4; Trixie war nicht im Kreis, die Stufe ist leer)
- S: hat es von Hedda und Freya gehört. — "Hedda says there were truths and dares and she did a good one. Freya says she did three. I was with the moths. The moths were very good." · Option „"What did the moths do?"“ → AFF +1 „Asked about my evening“.
- F: Bei `tod_dared_hedda` (Look up): — "Hedda made everybody look up! Through the megaphone! I heard it from the boardwalk. I looked up too. Nobody told me to." · Option „"Was it worth it?"“ → AFF 0, Stimmung.
- Fr: Bei `tod_asked_hedda`: Trixie weiß von der Flan nichts und fragt. — "Hedda came home and ate a whole pepper raw and wouldn't say why. Do you know why?" · Option „"Ask her yourself."“ → AFF +1 „Didn't tell tales“; Option „Tell her about the flan.“ → AFF −1 und FEEL hedda→rowan −1.
- T: nicht erreichbar.

**Woche 2 (Tag 8–14)**
- S: Tafel, Geburtstag, Wunsch (besteht).
- F: Tag 8, eine Woche nach `meet_trixie` (Vorschlag: Flag `trixie_week_promise` dort setzen). — "It's been a week. You said ask again in a week. Am I a lot?" · Option „"You're a lot. I'm still here."“ → `trixie_like_9`, AFF +2; Option „"A bit."“ → „A bit's honest.“, AFF +1.
- Fr: Tag 11, nach dem Geburtstag (Kalender `bday_trixie`; Vorschlag Flag `bday_trixie_came`). — "The first slice went to the bee hotel. For the girls. Mama said that's the most sensible thing anybody's done with cake." · Option „"Did the girls like it?"“ → AFF +1; ohne Besuch: "You didn't come. That's all right. There was a lot of cake. There's a bit left, if you want it." · Option „"I'm sorry. I should have."“ → AFF +1.
- T (ab Tag 12, nach First Friday): — "You asked how I was, on Friday. Properly. Nobody asks the staff. I've been thinking about it all weekend." · Option „"How are you now?"“ → `trixie_like_3`, AFF +1; die Nacht an Freyas Tür ist umgesetzt (O-062, `talk_trixie_week2`, Sprungmarke `ffr`, einmal Tag 13–16): bei `ff_door_fail` „Sorry. Not for what I said. Just for the volume. … Why did you, though?“ · Option „"I wasn't thinking. I'm sorry."“ → AFF +1; Option „"She asked me in."“ → „She asked the moon to dance, on the headland. Twice.“, AFF −1; bei `ff_door_hedda` die Reiher-Zeile und „Are you all right, though? Properly?“; bei `ff_kept_rule` „I HEARD you!“.

**Woche 3 (Tag 15–21)**
- S: Cup Practice (Tag 16). — "I'm not in the Cup. I'm in the stands with a flag with a bee on it. Well. It'll be a bee when I've finished it." · Option „"Make one for me too."“ → AFF +1.
- F: Wren und das Streichen. — "Wren says I have to cut thirty-nine families. THIRTY-NINE. I cried in the toilets and then I cut one. One's a start." · Option „"Which one did you cut?"“ → neu `trixie_x_cut_one`, AFF +1.
- Fr: Mottenhof im Testspiel (`KNOWS(s, "trixie_x_moth_court")`). — "Seven cards. Play the court with me? You'll lose your brightest card first. That's how moths say hello." · Option „"Deal them."“ → neu `trixie_x_court_test` (Duell oder Kurzszene), AFF +2.
- T: vor dem Cup (Tag 19–20). — "Do you like me? Not 'like' like everybody. I mean me. I'd rather know than wonder." · Option „"I do. As a friend. A proper one."“ → AFF +2, neu `trixie_x_asked_straight`; Option „"I don't know yet."“ → „That's honest. Ask me again in a week? No. I'll ask YOU.“, AFF +1. (Keine Romantik-Option in Akt 1.)

**Woche 4 bis Aktende (Tag 22–26)**
- S: Heddas Picket (Tag 22). — "Hedda's standing thirty paces from Mama's stove with a sign. I'm bringing her honey sandwiches. And Mama some too. I'm neutral. I'm a bee." · Option „"Neutral with sandwiches?"“ → AFF +1.
- F: Squall Warning (Tag 23). — "The bees knew at lunch. They all came home early and sat very tight. Bees don't need a siren." · Option „"Can I help close the greenhouse vents?"“ → AFF +1 „Helped with the hive before the storm“.
- Fr: Stargazing (Tag 24). — "The astronomy club says look up. The moths say look up too, but they mean the lamp." · Option „Turn off the torch so the moths go home.“ → AFF +1; keine Bedeutung des Himmels über Sterne hinaus.
- T: das erste Erschrecken (Vorschlag `trixie_x_first_fright`, tief). — "I was eleven. One spring a hive at home didn't make a sound. Dad opened it and I stood there for an hour and didn't move. That's the first time I've ever been properly frightened." · Option „Stand still with her for a while.“ → AFF +2, `trixie_fear` nur andeuten, nicht LEARN.

## Lücken und Ideen
- [ ] `talk_trixie_tod` ist leer (0 Zeilen); Trixie war nicht im Kreis. Grundfassung mit Hörensagen und einer Hedda-Flan-Falle (s. o.).
- [ ] Das Geburtstagsversprechen (kleiner Finger, `talk_trixie_week2`) hat kein Flag und keine Szene; Kalender `bday_trixie` verlangt Kosten bei Vergessen. Vorschlag: Szene Tag 10, 19:00, Flags `bday_trixie_came`/`bday_trixie_beetle`.
- [ ] Rowans „Ask me again in a week“ aus `meet_trixie` hat kein Flag; Tag-8-Fassung oben braucht `trixie_week_promise`.
- [ ] `bf_danced_trixie`, `chal_trixie_no`, `wager_isle_trixie_won`, `trixie_moth_court` werden nirgends gelesen.
- [ ] Keine Szene am Stock (Bibel `trixie_e2` „Slowly, slowly“) außer der Königin-Quest; Ortsfassung `greenhouse` AFTN mit Hum-Option existiert, aber ohne Stufe.
- [ ] Bienenhotel-Reparatur mit Baylee (Bibel ab Tag 4) fehlt; Freetime-Fassung `commons_row` MORN, Rowan hält die Leiter.
- [ ] Woche 3/4 ohne eigene Zeilen (Cup, Wren, Squall, Stargazing, Picket).
- [x] `ff_door_fail`, `ff_door_hedda`, `ff_kept_rule`: einmalige Folgezeilen Tag 13–16 (`talk_trixie_week2`, Sprungmarke `ffr`).
- [ ] Brant ab Tag 20: Freetime braucht eine Regel, ab wann fehlende Karten erwähnt werden dürfen (erst nach der Spine-Szene).

**Vorratszeilen** (für `93-talk-g1.js:1456`)
- `{ when: (s) => MORN(s) && s.day >= 6, t: "\"Sunny and I did the Commons loop twice! She says I'm getting faster. I say I'm getting more interested.\"" }`
- `{ when: (s) => !!s.flags["ws_queen_lent"] && !s.flags["ws_queen_back"], t: "\"Lenora's laying! Lenora the Lent! She's ever so grand about it.\"" }`
- `{ when: (s) => s.day >= 11, t: "\"There's still a bit of the almond bee left. I can't eat his head. I've tried.\"" }`
- `{ when: (s) => s.day >= 15 && KNOWS(s, "trixie_x_moth_court"), t: "\"The moth court's got a lantern card now. It gets stronger the brighter the other side is. Wren says that's 'interactive'. I say it's moths.\"" }`
- `{ when: (s) => BOND(s, "trixie") >= 2 && AFTN(s), t: "\"Come to the greenhouse. Not to do anything. Just to listen. They're happy today, you can hear it.\"" }`
- `{ when: (s) => s.day >= 4, t: "\"Baylee's mending the bee hotel roof. I'm telling him about queens. He keeps saying 'right'. He's a very good listener.\"" }`
- `{ when: EVEN, t: "\"Mama's let me bring the beetle to supper as long as he stays in his box. He's very well behaved. Nathan isn't.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.trixie.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon greenhouse, Evening commons_kitchen, Night commons_room · weekend: Morning orchard, Midday greenhouse, Afternoon commons_beach, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 10): `greenhouse` (g1_3), `commons_beach` (g1_12), `commons_beach` (g1_29), `quad` (g1_35), `bonfire_pit` (g1_44), `main_street` (g1_55), `night_market` (g1_60), `tide_pools` (g1_67), `commons_beach` (sd2_ev), `quad` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js trixie --day N`.

### Gesprächsstufen (`talk_trixie_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 27 | 8 | 0 | **0** | 12 Fakten |
| evening1 | 1 | `Grund` | 11 | 4 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `infirmary` `cafeteria` `gym` `greenhouse` `commons_beach` | 57 | 23 | 0 | **0** | 5 Fakten |
| classes | 3, 5 | `Grund` | 17 | 5 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 17 | 7 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 17 | 3 | 0 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 20 | 7 | 1 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 15 | 6 | 0 | **0** | 1 Fakten |
| week2 | ab 8 | `Grund` | 41 | 11 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 0 | 0 | 0 | **0** | — |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 5 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:1621` (10 Zeilen):

- [UPM("trixie")] ), t: (s) => … Ooh, and … ! I've written it on my hand.\" She shows you. It is written on a leaf. \"Same thing.\"
- [(s) => MORN(s) && KNOWS(s, "trixie_2")] trixie_2 … \"Good morning! The bee hotel's got a new guest. She checked in at six and she's ever so particular about the end room.\"
- [(s) => s.minutes >= 780 && s.minutes < 1080 && s.location !== "greenhouse"] greenhouse … \"I'm off to the greenhouse in a bit. Afternoons are when the hive's chattiest. You can come, if you're slow about it.\"
- [AFTN] \"It's so warm the beetles are out in the middle of the day. That's not usual. They look ever so surprised.\"
- [immer] \"Are you climbing the ladder? Dad says the trick is not looking down.\" A beat. \"I always look down. There's beetles down there.\"
- [(s) => !!s.flags["met_hedda"] && s.minutes >= 840 && s.minutes < 1080] met_hedda … \"Hedda's usually at the job board in the afternoons, pinning petitions over other petitions. The ones underneath must feel ever so squashed.\"
- [(s) => s.minutes >= 840 && s.minutes < 1080] \"Supper's at six! I help Mama with the plates if I'm early. She lets me as long as I don't bring anything alive.\"
- [immer] \"Somebody on the Terraces was playing spiders. I said hello to every one of them.\" A pause. \"He didn't like that. They did.\"
- [(s) => s.day >= 11 && !s.flags["brant_hollowed"] && !(STORY.casebook && STORY.casebook.is…] brant_hollowed … \"Sir Dusty's on loan. He's my best Moth. A boy's looking after him.\" A small pause. \"It's been ever such a long day, for a loan.\"
- [(s) => !!(STORY.casebook && STORY.casebook.isReturned(s) && STORY.casebook.has(s, "moth"))] \"Sir Dusty's home! He's had a bath. Well. A new sleeve. It's the same thing, for a Moth.\"

### Abdeckung (Ziel: für jede Phase × Stufe eigene Zeilen)

| Phase | Stranger | Friendly | Friend | Trusted |
|---|---|---|---|---|
| post_placement | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| evening1 | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| day2 | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| classes | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| club_fair | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| bonfire | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| town | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| beach | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| tod | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| Woche 2 (Tag 8–14) | week2 + 1 Tageszeilen | week2 + 1 Tageszeilen | week2 + 1 Tageszeilen | week2 + 1 Tageszeilen |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("trixie", n)` bzw. `BOND(s, "trixie")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:trixie_5` „Her family have kept bees on the edge of a high moor back home for four generat…“ in `talk_trixie_town`
<!-- GEN:END -->
