---
id: freya
kind: freetime
---

# Freya Nordlicht — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_freya_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Freetime-Freya ist die **Tages-Freya**: nüchtern, eben, ein bisschen spöttisch, meist im Wasser, unter dem Buch oder bleich und kerzengerade am Morgen danach. Sie meldet Lage wie Wetter (Uhrzeit, Ort, ein Tipp: „Twenty places either way, Vance. Pick somebody slow and play him before lunch.“) und verschiebt alles Begehrliche auf „after ten“. Flirt tagsüber nur als ein trockener Satz; das Abendprogramm gehört `41-freya-evenings.js`, nicht der Freetime. Der Abend-Strang ist der wichtigste Zustand: Jede Stufe prüft zuerst `freya_slept`/`freya_declined`/`freya_friends`/`freya_stepped_back`/`ff_door_fail`/`freya_ended` und erst dann `BOND`. Mit `freya_ended` (Rowan hat es beendet, `freya_end` in `41-freya-evenings.js`) ist sie tagsüber die Freundin: kein Flirt über ein Kompliment hinaus, nie gekränkt, eine Zeile „alles gut“ im Zeilenvorrat (`P_FREYA`, `93-talk-g1.js`: „Still friends, still fine, still far too hot.“); neue Freetime-Zeilen über Nächte/Kuss prüfen `!freya_ended`. Persönliches (Norden, Familie, die stille Stunde) nur als eigene Option und nach Stufe; den Vater nur hinter `KNOWS(s, "freya_fear")`. Fehlgriffe, die sie verlässlich kosten: Moralisieren, Eifersucht, Fürsorge wie für etwas Zerbrechliches, „ice queen“, Nachbohren (`tod_pried_freya`). Was sie verlässlich freut: kalte Dinge, ein klares Nein, Gesellschaft ohne Gerede, ein Toast. Anrede „Vance“; „Rowan“ nur in einem echten Moment.

**Plan** (S = Stranger, F = Friendly, Fr = Friend, T = Trusted; „neu“ = Vorschlag, Schlüssel noch anzulegen).

**post_placement** (Tag 1, knietief hinter der Reihe; Spanne bis 34)
- S: enttäuscht vom warmen Meer, Ergebnis wie Wetter. — "It is warm. Even the sea." (besteht)
- F: erkennt die Bank vom Morgen wieder. — "You again. The careful feet. The sea is no colder than this morning; I checked twice." · Option „"Found the cold part yet?"“ → sie zeigt auf die Strömung vor der Landzunge, `freya_x_swims_the_point` (früh), AFF +1 „Remembered what I wanted“.
- Fr/T: am Tag 1 nicht erreichbar.

**evening1** (Tag 1, oberste Stufe, nach dem Abendessen; bis 34)
- S: Toast auf die erste Nacht (besteht).
- F: hat ihm vom Tisch aus zugesehen. — "You laughed at the right places at supper. Most people laugh at all of them." · Option „"Save me a step for ten?"“ → „Ten. I'll know your feet.“, `freya_x_after_ten`, AFF +1 „Asked for the hour“.
- Fr/T: nicht erreichbar.

**day2** (Tag 2, bleich und gerade, Ladder-Tafel; bis 54)
- S: Tafel, Lilia, „Hedda has a leaflet“ (besteht).
- F: hat ihn auf der Tafel gesucht. — "I found you on the board before I found me. Don't let it go to your head; you were higher." · Option „"Play me before ten tomorrow?"“ → neu `freya_x_morning_games` (spielt morgens am besten, wettet einen Kaffee), AFF +1 „Wanted me at my best“.
- Fr (nur mit `talk_freya_evening1_seen`): der erste Abend auf der Stufe. — "You sat on my step last night and didn't talk about the board. Rare. Do it again." · Option „"Only if there's water."“ → `freya_like_2`, AFF +1 „Knew his own glass“.
- T: nicht erreichbar.

**classes** (Tag 3/5, nach Lore bzw. Delgado)
- S: Ashdown, Delgado, Hände (besteht).
- F: Hörsaal als Kältetest. — "The Lecture Hall has a fan that works on every fourth turn. I sit under it and wait." · Option „"Blum's odds. Worse or better than you hoped?"“ → Blum, Wahrscheinlichkeit; neu `freya_x_counts_odds` (rechnet beim Trinken Gläser gegen Stunden, nur als Witz).
- Fr: lässt sich bei Blum abschreiben, wenn es kalt ist. — "Sit by me in Probability. I copy nothing, but I like company for the bad news." · Option „"You were asleep in Lore."“ → „Eyes closed. Different thing.“; kein Wissen, AFF +1 „Played along“.
- T: sitzt wortlos neben ihm, Tag 5 nach der Bonfire-Einladung. — "Friday. Bring nothing. I'll have enough for both of us, and you'll have water." · Option „"Will you have water too?"“ → ehrlich: „One glass for every Hedda.“, `hedda_x_minds_freya`, AFF 0.

**club_fair** (Tag 3–4)
- S: Swim Squad, Outdoor Club (besteht).
- F: — "The swim squad trains at half past six. The captain asked if I was sure. I asked if the water was." · Option „"Can I come to the shooting?"“ → neu `freya_x_clay_offer` (Nordufer, Dienstag), AFF +1.
- Fr: die Liste, die sie für ihn im Kopf hat. — "I didn't sign you up. I wrote you down for the astronomy lot, in my head. You like the dark more than you say." · Option „"Why the dark?"“ → Rowans Online-Nächte; `rowan_x_laundromat_light` (TELL, wenn bekannt), AFF +1.
- T: wie Fr; Tag 3/4 kaum erreichbar.

**bonfire** (Tag 5–6, Morgen danach)
- S: „Was I loud?“ (besteht; liest `bf_walked_freya` noch nicht → Lücke).
- F: mit `bf_freya_water`: — "You brought me water between verses. I noticed on verse six. That's early, for me." · Option „"You conducted beautifully."“ (ohne Details) → AFF +1 `freya_like_6`.
- Fr: mit `bf_walked_freya`: — "Hedda says it was you on the path. I owe you a drink. I'll pay it in coffee; it's the only kind I'm good for before ten." · Option „Take the coffee.“ → AFF +1 „Took the debt“.
- T: Morgenstille ohne Thema. — "Sit. If you say a word about last night I'll throw you in the sea, kindly." · Option „Sit, and say nothing.“ → `freya_like_6`, AFF +1.

**town** (Tag 6–7, Fischmarkt/Hafenmauer/Night Market)
- S: vier Schnitte (besteht).
- F: Eis-Karren, Fischhändler. — "The fishmonger saved me the ice he was going to throw out. I've never been courted so well." · Option „"Show me the four cuts again."“ (nur Fischmarkt) → AFF +1 „Wanted to learn“.
- Fr: Großmutter statt Vater. — "My grandmother gutted fish faster than the men and said so at their funerals." · Option „"Tell me about her."“ → `freya_x_grandmother`, neu `freya_x_grandmother_knife` (das Messer ist von ihr), AFF +1.
- T: die Mutter kurz, ohne Drama (nur `KNOWS(s, "freya_5")`). — "My mother taught me the cuts. Then she went south. The cuts stayed." · Option „Don't ask the next question.“ → neu `freya_x_mother_south` (tief), AFF +2 „Didn't dig“. Achtung Widerspruch zu evening1 („She stayed at home“), siehe Bericht.

**beach** (Tag 7, Driftwood Cove)
- S: Strömung, Rettungsschwimmerin (besteht).
- F: — "The lifeguard has a second whistle, it turns out. It's for me. I am honored." · Option „"Race you to the rocks?"“ → sie gewinnt; AFF +1 „Kept up, or said so“.
- Fr: lädt zur Strömung ein. — "I'll show you where the cold starts. You'll swear. Everybody swears." · Option „"Show me."“ → neu `freya_x_shared_current`, AFF +1.
- T: am Abend vor der ersten Wochentafel. — "Tomorrow the sheet. Tonight the sea. I like a week that ends in cold water." · Option „"Swim tonight? Sober?"“ → sie überlegt, sagt ja; Ausblick auf `freya_e3` (daylight invitation), ohne Romantik; AFF +1.

**tod** (Tag 3–4, Morgen nach Fionas Spiel)
- S: Tobias-Strichliste, `tod_*`-Flags (besteht).
- F: — "Fiona keeps her rules in a velvet box. I keep mine in my head. Hers are better dressed." · Option „"What would your dare have been?"“ → `freya_x_always_dare`, Starrspiel-Andeutung; AFF +1.
- Fr: mit `tod_pried_freya` Versöhnung: — "Yesterday you dug. Today you're asking about breakfast. Better." · Option „"Sorry. One question was the deal."“ → AFF +1 „Owned it“.
- T: selten erreichbar; wie Fr.

**Woche 2 (Tag 8–14)** – Ladder, Cove-Party, ab Tag 13 Folgen des First Friday
- S: Pfeilstrich, Party (besteht).
- F: Party-Organisation, Becher-Regel. — "Nineteen cups promised. Twelve exist. Tomi is finding me seven, at a price I refuse to know." · Option „"Need hands for the wood?"“ → neu `freya_x_ff_wood` (Tag 9–12), AFF +1.
- Fr (Tag 13–14): je nach Party. Mit `ff_kept_rule`: — "Sober me promised to be unbearable about the rule. I'm being unbearable. Thank you." Mit `ff_dawn_spared`: "A very good kind of liar. I've decided it's a compliment." Mit `ff_lectured` ohne Entschuldigung: kühl, „Darling, no“ als Kurzzitat, keine Einladung (`freya_no_invites`). · Option „"I shouldn't have lectured you at your own party."“ (nur `ff_lectured`) → hebt `freya_no_invites` auf, AFF +1 „Took it back properly“.
- T (mit `ff_dawn_truth`): — "You were still there at sunrise. I keep thinking about that, which is annoying." · Option „"Same step tomorrow?"“ → neu `freya_x_morning_step` (feste Morgenstunde ohne Gespräch), AFF +1.
- Pflicht: `ff_door_fail` ohne `ff_mended` → nur „From the step. Not from the door.“ bzw. Schweigen; keine Option über +0.
- Die Nacht an der Tür: Umgesetzt (O-062): `talk_<id>_week2`, Sprungmarke `ffr`, einmal Tag 13–16 (`ff_react_<id>`), für `ff_door_hedda` (je nach `ff_door_how`), `ff_door_fail` und `ff_kept_rule`. Ton leichtfüßig und flirty (Spielgestalter 9.12.2026); liest `ff_dawn_done`, damit die Torch-Zeile nicht doppelt kommt.

**Woche 3 (Tag 15–21)** – Story Hour, Practice Night, Swim Meet (17), Freshman Cup (19–20); Freya entspannter, weil die Reihe ihr gehört, aber die erste stille Woche nach der großen Party
- S: Ladder und Cup. — "Freshman Cup on Friday. I've entered. I'll be sober for every round and hate all of it." · Option: keine neue (S).
- F: Swim Meet. — "The Commons relay needs a fourth. Sunny's in Rare Hall, so it's me, two strangers and whoever I glare at." · Option „"Glare at me."“ → Teilnahme-Vorbereitung `swim_meet`, AFF +1 „Volunteered“.
- Fr: Bex-Rivalität (Bond ab Tag 7). — "Bex says my build is wrong. We've settled it four times. I'm winning on points; she's winning on drinks." · Option „"Show me your build."“ → neu `freya_x_bex_build` (Snowstorm-Kern statt Bear Riders), AFF +1.
- T: die stille Stunde, nüchtern (nur `KNOWS(s, "freya_9")`). — "Three o'clock. Hedda's at the greenhouse, Trixie's with the bees. You can stay. You don't have to talk." · Option „Stay, and read the book she never finishes.“ → `freya_x_unread_ending` (wenn bekannt) als Insider; neu `freya_x_three_oclock`, AFF +2 „Stayed in the quiet“.

**Woche 4 (Tag 22–26)** – Heddas Picket (22), Squall Warning (23), Stargazing (24), Friday Night Draft (26); Freya ist dieselbe, nur ehrlicher am Morgen. Keine Vorahnung, kein Abschied (RULES 9).
- S: Picket. — "Hedda is picketing Mama at lunch. I've signed. I'm also eating the stew. Both are allowed."
- F: Sturm. — "Squall tomorrow. Real wind. I've told the swim captain I'm going out in it. She's told the lifeguard." · Option „"Don't. Watch it from the step with me."“ → sie gibt nach, ohne Fürsorge-Ton; AFF +1 „Offered the step, not a lecture“. (Gegenoption „"You'll drown."“ → −1, `freya_dislike_3`.)
- Fr: Draft. — "Friday they draft. I'm going to take every cold card on the table and call it a theme." · Option „"Sit next to me at the draft."“ → AFF +1.
- T: Stargazing (24) ohne Teleskop. — "That one is nearly straight up at home. Here it's sulking on the horizon." · Option „"Name me one."“ → neu `freya_x_home_star` (der Polarstern steht in Frostmark fast senkrecht; sie hat ein eigenes Wort dafür), AFF +1. Kein Ton von „letzte Woche“.

## Lücken und Ideen
- [ ] **Keine einzige `BONDV`-Zeile** in allen elf Stufen: Plan oben als je eine Zeile + eine Option ab Friendly einbauen; Start mit `day2`, `bonfire`, `week2`.
- [ ] `post_placement` × Friendly: Rückbezug auf die Fährbank (`chat_freya_ferry_done`), Strömung als erste kalte Sache.
- [ ] `evening1` × Friendly: Verabredung „ten“, liest `freya_said_wicked`.
- [ ] `bonfire` liest `bf_walked_freya`, `bf_freya_water`, `bf_freya_encore`, `bf_danced_freya` nicht: je eine Zeile (Dank in Kaffee; „verse six“; Zugabe-Rache; „you can't dance either“).
- [ ] `tod` × Friend: Versöhnung nach `tod_pried_freya`; `tod_named_freya` (er nannte sie als „thought about kissing“) ungelesen → trockene Zeile.
- [ ] `week2` liest kein `ff_*`: Zweige für `ff_kept_rule`, `ff_dawn_truth`, `ff_dawn_spared`, `ff_sat_step`, `ff_danced`, `ff_lectured`+`freya_no_invites` (`ff_door_fail`/`ff_mended`, `ff_door_hedda`, `ff_kept_rule`: erledigt, Sprungmarke `ffr`).
- [ ] Woche 3 fehlt ganz: Swim Meet (Swim Squad!), Freshman Cup, Bex.
- [ ] Woche 4 fehlt ganz: Picket (sie unterschreibt), Squall (Sturm als Freude), Stargazing (Sterne von zu Hause), Draft.
- [ ] Wissenstor `freya_fear`/`freya_x_make_it_summer` wird nirgends in der Freetime genutzt: eine Trusted-Zeile Woche 3+ (drei Uhr).
- [ ] Wissenstor `freya_7` → `freya_x_the_rule` nur am Tag 12 nutzbar: in `week2` (Tag 8–11) eine Option „"Is it before a party yet?"“.
- [ ] `freya_stepped_back` (Rowan hat ein Date): Tages-Zeile, die das Date grüßt, ohne Flirt über ein Kompliment hinaus.
- [ ] `ambient` (3 Zeilen) erweitern: Buch unter Hitze, Ziegenlied leise, Hedda-Zutatenliste.

**Zeilenvorrat (Vorschläge)**
- `{ when: (s) => MORN(s) && BOND(s, "freya") >= 2, t: "\"Coffee's in the flask. The flask is in my hand. Work it out, Vance.\"" }`
- `{ when: (s) => !!s.flags["ff_kept_rule"], t: "\"I am still being unbearable about the rule. Today it's a quiet kind.\"" }`
- `{ when: (s) => !!s.flags["freya_slept"] && !s.flags["freya_stepped_back"] && !s.flags["freya_ended"], t: "\"Nothing to report.\" A level look. \"My favorite report.\"" }`
- `{ when: (s) => !!s.flags["freya_ended"] && MORN(s), t: "\"Coffee's in the flask, friend. Friends' coffee. It tastes exactly the same, I checked.\"" }`
- `{ when: (s) => !!s.flags["freya_declined"] || !!s.flags["freya_friends"], t: "\"Friend. You look like a man who needs a cold sea. There's one behind the row.\"" }`
- `{ when: (s) => s.day >= 15 && WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1020, t: "\"Pool. Lengths. The water's warm, but the coach isn't.\"" }`
- `{ when: (s) => s.day === 23, t: "\"Squall warning. Finally, weather.\"" }`
- `{ when: (s) => !!s.flags["ff_door_fail"] && !s.flags["ff_mended"], t: "\"Vance.\" Only that. The book goes back over her face." }`
- `{ when: (s) => KNOWS(s, "freya_x_unread_ending") && BOND(s, "freya") >= 2, t: "\"Page nine still. I'm keeping him innocent a while longer.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.freya.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon pool, Evening bonfire_pit, Night commons_beach · weekend: Morning commons_room, Midday beach_cove, Afternoon bar, Evening bonfire_pit, Night commons_beach

**Plätze im Spiel** (`STORY.talkAt`, 10): `commons_shore` (g1_1), `commons_beach` (g1_10), `quad` (g1_19), `commons_shore` (g1_27), `commons_beach` (g1_28), `quad` (g1_42), `harbor` (g1_50), `beach_cove` (g1_62), `bonfire_pit` (sd2_ev), `bonfire_pit` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js freya --day N`.

### Gesprächsstufen (`talk_freya_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 24 | 7 | 1 | **0** | 9 Fakten |
| evening1 | 1 | `Grund` | 15 | 6 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `cafeteria` `gym` `spa` | 38 | 14 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 18 | 8 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 15 | 4 | 1 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 22 | 8 | 0 | **0** | 5 Fakten |
| town | 6–7 | `Grund` | 23 | 9 | 0 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 15 | 4 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 35 | 11 | 0 | **0** | 7 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 15 | 3 | 0 | **0** | 4 Fakten |
| ambient | — | `Grund` | 3 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:287` (12 Zeilen):

- [F_COLD] \"Vance.\" A nod, exactly as long as a nod has to be. She goes back to looking at the water.
- [(s) => F_COLD(s) && s.minutes >= 1260] \"It's late.\" She doesn't move over on the step. \"Good night, Vance.\"
- [UPM("freya")] ), t: (s) => … + CAP(UP(s, … . I am telling you so you can't say nobody did.\"
- [MORN] \"Morning, Vance. The sea is cold for another half hour. After that it's soup.\"
- [AFTN] \"Hot again. I have stopped mentioning it.\" A pause. \"That was me mentioning it.\"
- [(s) => AFTN(s) && !F_COLD(s)] \"Supper at six, and Mama counts the plates. Don't be the empty one.\"
- [(s) => EVEN(s) && s.minutes < 1260] \"Eighteen people on this row and one good kettle. Wars have started over less.\"
- [(s) => s.minutes >= 1260 && !F_COLD(s)] \"Late. Go to bed or come and sit. Not both.\"
- [LADDER] \"Number … . Twenty places either way, Vance. Pick somebody slow and play him before lunch.\"
- [(s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080 && !s.flags.team_pick] \"The Battle Team trains in the Great Arena after three. The stands are open. Nobody on the floor smiles until six.\"
- [(s) => !!s.flags["met_hedda"] && s.minutes >= 1110 && s.minutes < 1320] met_hedda … \"Hedda is usually in the laundry at this hour, arguing with the machines. The machines are losing.\"
- [(s) => !!s.flags["freya_ended"]] freya_ended … \"Vance. Still friends, still fine, still far too hot.\" A level look. \"Two out of three. Here, that is a good day.\"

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
| Woche 2 (Tag 8–14) | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("freya", n)` bzw. `BOND(s, "freya")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:freya_5` „She grew up in Frostmark, a mining town on an island in the far north, where th…“ in `talk_freya_post_placement`, `talk_freya_club_fair`
<!-- GEN:END -->
