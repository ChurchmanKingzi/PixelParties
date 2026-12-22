---
id: hedda
kind: freetime
---

# Hedda Njord — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_hedda_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Freetime-Hedda ist mitten in einer Kampagne: Sie hat ein Projekt in der Hand (Klebeband, Pinsel, Notizbuch, Zange an der sauberen Grillstelle), meldet eine Zahl und eine Empörung und testet Rowan mit einer Frage. Es gibt drei Fallen, an denen jede Stufe Rowan prüft: Beschwichtigen („sweet“, „great, really“), Kleinreden („only a …“, „just how things are“) und Fleisch als Pointe. Es gibt drei Wege, die immer helfen: ehrlich widersprechen, unspektakulär mitarbeiten, ein Tier ernst nehmen. Bisher klingt jede Stufe gleich. Neue Zeilen staffeln mit `BOND(s, "hedda")`: Stranger hört Kampagnenton, Friendly bekommt ein aufgehobenes Flugblatt und Streit mit Regeln, Friend den leisen Morgen am Strand (Zählung halb sieben, Bibel `hedda_e2`), Trusted die Briefe vom Fensterbrett (frühestens Woche 3) und einmal die Frage „Am I cruel?“. Vorrang der Zustände: zuerst `ff_door_fail` (ab Tag 13), dann `tod_pried_hedda`, dann `BOND`. Akt-1-Grenze: Möwenzahlen schwanken aus natürlichen Gründen; kein „None today“ vor Tag 27, keine Vorahnung. Megafon höchstens einmal je Gespräch, in Grundszenen lieber eine auffliegende Möwe.

**Plan** (S = Stranger, F = Friendly, Fr = Friend, T = Trusted; „neu“ = Vorschlag, Schlüssel noch anzulegen. Spanne laut GEN: Tag 1 bis 61, Tag 2 bis 72, Tag 3 bis 80, Tag 12 bis 86.)

**post_placement** (Tag 1, Laternenpfahl ABOLISH ROUND THREE)
- S: Petition, Ergebnis, Bungalowaufteilung (besteht).
- F (meist nach `hedda_signed`): Zeile 27 als Präzedenzfall. — "Line twenty-seven on the boat, line four on the lamppost. You're becoming a habit. I approve of habits." · Option „"What's the next one?"“ → sie zeigt den Entwurf gegen die Tafelschrift; `hedda_4`, AFF +1 „Asked for the next fight“.
- Fr (Tag 1 nur über `meet_hedda`+`row_b2` mit Lesen und Änderung): Sie gibt ihm Klebeband. — "Hold the corner. No, the OTHER corner. You're the first person today who didn't ask why." · Option „Tape the card without a word.“ → neu `hedda_x_tape_corner` (sie mag Hilfe ohne Kommentar), `hedda_like_5`, AFF +1 „Held the corner“.
- T: Tag 1 nicht erreichbar.

**evening1** (Tag 1, Transparent NOT THE DRAIN)
- S: Reis, Abfluss, Möwenrand (besteht).
- F: Sie hat ihm den Rand angeboten, nicht nur die Buchstaben. — "You can do one gull. One. If it's adorable I'm painting over it." · Option „Paint the gull furious.“ → AFF +1 „Painted it properly cross“; bei `hedda_sausage_joke` stattdessen: "You joked about the sausage. You can do the letters. Gulls are earned."
- Fr: Halb sieben als Einladung, nicht als Information. — "Half past six. Behind the row. If you come, don't talk till I've done the gulls. Then you can talk." · Option „"I'll be there."“ → setzt neu `hedda_x_dawn_invite`; LEARN `hedda_5`, AFF +1 „Said yes to the count“.
- T: nicht erreichbar.

**day2** (Tag 2, 41 Möwen, Tafel)
- S: Notizbuch, Lilia, Schrift-Petition (besteht).
- F: Sie fragt nach seiner Zahl, falls er morgens am Strand war (`hedda_x_dawn_invite` o. Ä.). — "Were you up? What did you get? Don't round. Rounding is how numbers lie." · Option „"Forty. I lost one behind a boat."“ → AFF +1 „Didn't round“; neu `hedda_x_no_rounding`.
- Fr: zeigt die Spalte THE BROWN ONE. — "That's not a gull. I don't know what it is. I've never said that out loud before." · Option „"Ask the bird warden?"“ → neu `hedda_x_maud_notes` (Zettel im Versteck am Spit), AFF +2 „Took the brown one seriously“.
- T: Tag 2 kaum erreichbar; wie Fr.

**classes** (Tag 3/5, Ashdown, Cuteness Wars)
- S: Liste der vernünftigen Erwachsenen (besteht).
- F: Sie streitet über Delgado. — "Delgado says every card is a tool. A hammer is a tool. I don't put a hammer in a forest." · Option „"So what's in your forest instead?"“ → `hedda_6`, AFF +1 „Asked about the forest“.
- Fr: die aussortierten Karten. — "I left out three Spells. They win. They're also horrible. I'd rather lose with a straight face." · Option „"Show me which three."“ → neu `hedda_x_three_left_out`, AFF +1 „Respected the box“; Option „"That's why you're stuck at the bottom."“ → AFF −1 „Made it about winning“.
- T (ab Tag 3): Ashdowns Cuteness Wars treffen sie anders. — "Wars above the clouds, and everyone took notes like it was history. Nobody asked what the creatures ate. It isn't history where I'm from." (Hintergrund: Ashdown hat Heddas Frage beantwortet: „Love and admiration“; Hedda war überrascht, dass es niemanden kostet.) · Option „Say nothing. Just stay.“ → AFF +2 „Didn't make me explain“ (kein Wissen; Vorstufe zu `hedda_7`).

**club_fair** (Tag 3–4, Stand ohne Genehmigung)
- S: drei Anliegen, Clubs (besteht).
- F: Sie gibt ihm den zweiten Stapel. — "Stand on the left. Pilar comes from the left. If she moves us, she moves you first, and you're tall." · Option „Hold the stall for ten minutes.“ → AFF +1 „Stood on the chalk“.
- Fr: der Mann mit der Ölkanne im Gärtnerclub ist Silas Grieve (`trixie_x_gardening_club`). — "The gardening club is me, Trixie and Mr. Grieve's oil can. He oils the gate. The gate's never squeaked. He just likes being needed." · Option „"Room for a fourth?"“ → neu `hedda_x_garden_club_fourth` (Rowan im Gärtnerclub), AFF +2.
- T: kaum erreichbar; wie Fr.

**bonfire** (Tag 5–6, saubere Grillstelle)
- S: Grill, Rafas Tablett (besteht).
- F: Mit `bf_shell_lie`: — "You lied to the shell. In front of everybody. It was a good story. It was NOT TRUE." · Option „"Fair. It wasn't."“ → AFF +1 „Owned the lie“. Ohne: "Thirty-eight. They don't like smoke. I don't either, but I stayed."
- Fr: Mit `bf_embers`-Heimbringen. — "You carried the left side of Freya. I counted the glasses. Between us we're nearly a nurse." · Option „"Same again next time?"“ → neu `hedda_x_water_duty` (inoffizielle Wasseraufsicht für Freya), AFF +1.
- T: die Nacht von der anderen Seite. — "I was happy last night. Properly. I kept checking if I was allowed." · Option „"You were."“ → AFF +1; LEARN `hedda_fear` NICHT, nur Andeutung.

**town** (Tag 6–7, Kai, 212 Möwen)
- S: Zählung, „Four boats“ (besteht).
- F: Abel und der Kai. — "The man with the cap said good morning to me. I told him what he does for a living. He said 'aye'. Just 'aye'." · Option „"Maybe he meant good morning."“ → AFF +1 „Made me think about it“; neu `hedda_x_abel_aye`.
- Fr (nur `KNOWS(s, "hedda_7")`): wie man eine Leine aufschießt, ohne nachzudenken. — "Don't look. My hands do this by themselves. I didn't ask them to." · Option „"Your hands know boats."“ → neu `hedda_x_tiller`, AFF +1; bei `tod_pried_hedda` ersetzt durch "Not here. I said not yet. I meant it."
- T (Night Market): die Laternen statt der Spieße. — "Look at that. Nobody had to die for a single one of those lights." · Option „Buy her the paper lantern with the gull on it.“ → AFF +2 „Bought the gull lantern“.

**beach** (Tag 7, Krabbe)
- S: Krabbe, Nathan (besteht).
- F: Danach, trocken. — "The crab's fine. I checked twice. Nathan apologized to the rock. It was a start." · Option „"Want company on crab watch?"“ → AFF +1.
- Fr: die Narben an den Knien, nur ein Satz. — "Rocks. Boats. I was a fast child." · Option „Leave it there.“ → AFF +1 „Didn't ask“. (Körperdetail aus der Bibel, nie mehr als diese Zeile in Akt 1.)
- T: vor der ersten Wochentafel. — "Tomorrow there's a sheet with an arrow. Tonight there's a crab under a rock. I know which one I'll remember." · Option „"Me too."“ → AFF +1.

**tod** (Abend/Tag nach Truth or Dare)
- S: Kippers, Truth/Dare-Nachklang (besteht).
- F: Nach `tod_dared_hedda` (Look up): — "Everyone looked up. Twelve people. I counted. Twelve people looked up at once because I asked." · Option „"You should ask more often."“ → AFF +1 „Liked the announcement“.
- Fr: Nach `tod_asked_hedda` (Flan) und „Rule one“: — "You kept it at the fire. Freya didn't. Freya never does. You did." · Option „"It's yours to tell."“ → AFF +1.
- T: kaum erreichbar (Tag 3–4); wie Fr.

**Woche 2 (Tag 8–14)**
- S: Tafel +4/−3, Lampen-Petition (besteht). Nach der Tür: Umgesetzt (O-062): `talk_<id>_week2`, Sprungmarke `ffr`, einmal Tag 13–16 (`ff_react_<id>`), für `ff_door_hedda` (je nach `ff_door_how`), `ff_door_fail` und `ff_kept_rule`. Nach `ff_door_fail` höflich-kühl mit einer Zahl; knappe Entschuldigung +1, Wegerklären −1.
- F: Judge Circle (Montag Tag 8/15). — "I brought three wrong rulings. Two were mine. The circle clapped. I don't know what to do with clapping." · Option „"Bring me next week."“ → AFF +1; neu `hedda_x_judge_circle_rowan`.
- Fr: Baylee ab Tag 12. — "There's a farmer's boy who names the gulls. He called the stern one Reginald. It isn't. It's a female. I haven't told him." · Option „"Tell him."“ → AFF +1 „Wanted it honest“; LEARN neu `hedda_x_baylee_gulls`.
- T: Morgen nach First Friday (Tag 13), ohne `ff_door_fail`. — "Twenty-one out, twenty-one in. I counted twice. You were one fewer. I wrote that down too." · Option „"You did the hard job."“ → AFF +1; ab `ff_counted` stattdessen "We disagreed by one. We were both wrong. It was a good night."

**Woche 3 (Tag 15–21)**
- S: Founder's Story Hour, Swim Meet. — "The Commons relay needs a fourth. I'm not swimming. I'm counting." · Option „"I'll swim."“ (nur wenn kein anderer Commons-Vierter) → AFF +1.
- F: Octavia (ab Tag 14) hat vier Petitionen formal abgelehnt. — "Out of order on FORMATTING. Teobalt says the margins are a weapon. I'm learning margins." · Option „"Show me the rule."“ → AFF +1 „Read the appendix with me“.
- Fr: Wren ab Tag 15, das Spiel ohne Töten. — "A third-year gave me three constraints and told me to come back. Nobody's ever told me to come back." · Option „"What are the three?"“ → neu `hedda_x_no_kill_game`, AFF +2.
- T: die Briefe (nur `KNOWS(s, "hedda_x_dad_writes")` && `!tod_pried_hedda`). — "Nine letters. On the windowsill, next to the lavender. I've opened all of them." · Option „Don't ask what's in them.“ → neu `hedda_x_letters_count`, AFF +2; Option „"Will you write back?"“ → „Rule two.“ leise, AFF −1.

**Woche 4 bis Aktende (Tag 22–26)**
- S: Picket an Mamas Küche (Tag 22, ab 13:05). — "Thirty paces. She MEASURED. I've moved thirty-one. Out of principle." · Option „Hold the other end of the sign.“ → AFF +1.
- F: Squall Warning (Tag 23). — "The gulls came inland at four. Before the siren. I said so at four. Nobody wrote it down." · Option „"I'll write it down."“ → AFF +1 „Wrote down my four o'clock“.
- Fr: Stargazing (Tag 24), Gegenstück zum Dare. — "No megaphone tonight. You just look. It's allowed. I checked." · Option „Lie down next to her and count stars.“ → AFF +1; kein Kometenbezug über die Szene hinaus.
- T: Trockenfisch (nur nach `hedda_x_letters_count`). — "My mother sends dried fish. I can't eat it. I can't throw it away. It's under my bed, being a problem." · Option „"Then let it be a problem a bit longer."“ → neu `hedda_x_dried_fish` (tief), AFF +2. Und einmal: "Am I cruel, Vance? Don't be nice. Be right." · Option „"You're angry. That isn't the same thing."“ → AFF +2, kein LEARN von `hedda_fear`.

## Lücken und Ideen
- [x] `ff_door_fail`, `ff_door_hedda`, `ff_kept_rule`: einmalige Folgezeilen Tag 13–16 (`talk_hedda_week2`, Sprungmarke `ffr`).
- [ ] `tod_pried_hedda` wird nur in `talk_hedda_tod` und der Njord-Option gelesen; eine Wiedergutmachung ab Friend fehlt (Vorschlag `hedda_x_rule_two_kept`).
- [ ] `bf_shell_lie` und das Heimbringen aus `bf_embers` erscheinen nicht in `talk_hedda_bonfire`.
- [ ] `ff_counted` (Rowan hat mitgezählt) bleibt in Woche 2 folgenlos; Vorratszeile oder Tag-13-Option.
- [ ] Morgenzählung am Strand (Bibel `hedda_e2`, `commons_beach` am Wochenende) hat keine eigene Szene; Ortsfassung `commons_beach` MORN mit zwei Durchgängen und Zähler `hedda_counts_with_rowan`.
- [ ] Woche 3 und 4 haben keine eigenen Zeilen: Wren (Tag 15), Octavia (Tag 14), Swim Meet (Tag 17), Picket (Tag 22), Squall (Tag 23), Stargazing (Tag 24).
- [ ] `hedda_signed`-Running-Gag „the line's still open“ endet nie; ab Friendly beenden („A no that holds is worth more than a name.“).
- [ ] `chal_hedda_no` und `hedda_bet_lost` (Fähre) ungenutzt; Vorrat: „You owe me a game. I've minuted it.“
- [ ] Mama Odalys' Topf (Bibel `odalys`-Bond) kommt in der Freetime nur als „the stew“ vor; eine Abendfassung in der Küche (Evening laut Plan) fehlt.
- [ ] Eberhart (Hook-Up Haunting) fehlt im Code; sobald es eine Szene gibt, ein Vorrat „He's written me a poem. It scans. I hate that it scans.“

**Vorratszeilen** (für `93-talk-g1.js:812`)
- `{ when: (s) => MORN(s) && BOND(s, "hedda") >= 2, t: "\"You're late. The gulls aren't. Left half's yours, quietly.\"" }`
- `{ when: (s) => s.day >= 8 && !!s.flags["ff_counted"], t: "\"We were out by one on Friday. Both wrong. I've started a column for us.\"" }`
- `{ when: (s) => s.day >= 14, t: "\"Octavia Sterling returned my petition with the margins circled. In red. Red is MY color.\"" }`
- `{ when: (s) => s.day >= 15 && BOND(s, "hedda") >= 2, t: "\"A game where nothing has to die. Wren says that's not a rule, it's a genre. I'm writing it down as both.\"" }`
- `{ when: (s) => s.day >= 12, t: "\"Baylee names the gulls. I count them. Between us they're nearly a census.\"" }`
- `{ when: (s) => EVEN(s) && BOND(s, "hedda") >= 1, t: "\"Mama put my pot on the back ring again. The warm one. She didn't say anything. She never says anything. It's unbearable.\"" }`
- `{ when: (s) => s.day >= 22 && s.day <= 23, t: "\"Thirty-one paces from the stove. I measured mine too. Mama brought me a bowl at the thirtieth.\"" }`
- `{ when: AFTN, t: "\"Trixie's bees and my gulls have nothing to do with each other. I've checked. I'm checking again on Tuesday.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.hedda.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon quad, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday fish_market, Afternoon greenhouse, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 10): `quad` (g1_2), `commons_beach` (g1_11), `quad` (g1_25), `commons_shore` (g1_26), `quad` (g1_34), `bonfire_pit` (g1_43), `harbor` (g1_51), `beach_cove` (g1_63), `commons_kitchen` (sd2_ev), `commons_shore` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js hedda --day N`.

### Gesprächsstufen (`talk_hedda_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 29 | 8 | 1 | **0** | 9 Fakten |
| evening1 | 1 | `Grund` | 16 | 6 | 1 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `commons_shore` `cafeteria` `gym` `job_board` `commons_laundry` | 55 | 22 | 0 | **0** | 5 Fakten |
| classes | 3, 5 | `Grund` | 21 | 7 | 0 | **0** | 4 Fakten |
| club_fair | 3–4 | `Grund` | 14 | 4 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 19 | 8 | 1 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 15 | 6 | 1 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 18 | 9 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 27 | 10 | 0 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 18 | 5 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:921` (9 Zeilen):

- [UPK()] \"Reminder: … .\" A leaflet is already on its way to your hand. \"It's on the leaflet. Everything is on a leaflet.\"
- [(s) => HE_BIRDS(s) && MORN(s)] \"The gulls are counted. All except the one that won't hold still. I've given him a name. It's a stern name.\"
- [immer] \"Twenty places either way, that's the ladder rule. I've read the rule. I've read the APPENDIX. Nobody reads the appendix.\"
- [(s) => s.day >= 9] \"Judge Circle, Mondays at seven. We spent the whole of the last one on whether a Creature that's asleep can be surprised. I spoke for it. It was asleep, so so…
- [(s) => !!s.flags["met_trixie"] && s.minutes >= 840 && s.minutes < 1140] met_trixie … \"Trixie's usually in the greenhouse in the afternoons. If you can't see her, listen for the humming. Some of it is the bees.\"
- [AFTN] \"It's hot. The gulls are standing in the shade of the boats. The gulls have more sense than the Tower, and I'm prepared to say so on a banner.\"
- [(s) => s.minutes >= 1110 && s.minutes < 1320] \"Laundry. The second machine eats socks. I've drafted a motion. It's a sock motion.\"
- [immer] \"The Battle Team has no sign-up sheet. A team that picks its own members with no posted criteria? I have QUESTIONS. Nobody will take them.\"
- [(s) => KNOWS(s, "eberhart_x_smitten_hedda")] eberhart_x_smitten_hedda … \"That boy from Rare Hall with the scar has carried four of my crates this week. Nobody asked him. I've asked him to put it in writi…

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("hedda", n)` bzw. `BOND(s, "hedda")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:hedda_x_keeps_petitions` „She keeps every petition; somebody has to.“ in `talk_hedda_post_placement`
- `knows:hedda_5` „She counts the birds on the island every morning and keeps the figures in a not…“ in `talk_hedda_evening1`
- `knows:hedda_x_reasonable_adults` „She keeps a short list of 'reasonable adults': Professor Ashdown, the nurse pro…“ in `talk_hedda_bonfire`
- `knows:hedda_7` „She grew up on the Gannet Isles in a family of fishermen, and has not been home…“ in `talk_hedda_town`
<!-- GEN:END -->
