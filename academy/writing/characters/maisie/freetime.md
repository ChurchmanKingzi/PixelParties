---
id: maisie
kind: freetime
---

# Maisie Voltage — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_maisie_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Freetime-Maisie steckt immer halb in einem Gerät: Waschmaschine, Funkgerät, Palme mit Lichterkette, Pfandhausfenster. Das Gespräch läuft neben der Arbeit, sie schaut selten auf. Jede Begegnung bietet Rowan zuerst etwas zum Halten an („Hold that a sec“ höchstens einmal) und dann eine Frage, wie etwas funktioniert. Spieltext in **britischer Schreibweise und nördlicher Mundart** (einzige Ausnahme der Kampagne), maßvoll: „love“, „ta“, „owt/summat“, „me dad“, „were“. Gestaffelt wird mit `BOND(s, "maisie")`: Stranger bekommt Werkzeug in die Hand, Friendly Tee an der Bank und Geschichten von Dad, Friend etwas Selbstgebautes und die Schutzvorrichtung. **Trusted ist in Akt 1 nicht erreichbar** (Spanne bis 67); keine Zeile darf es voraussetzen. Fallen auf jeder Stufe: „you can't do that“, herablassend über Werkzeug reden, ungefragt an die Bank fassen, eine Hand in die laufende Maschine, „just buy a new one“, „sealed“. Was immer hilft: richtig herum halten, nach dem Wie fragen, ehrlich sagen, wenn etwas gefährlich aussieht, und begründen. Akt-1-Grenze: Die Anlage unter den Domes bleibt Technik (Relais, Lüfter, Linsen), Helical wechselt das Thema, kein „solid light“-Fortschritt.

**Plan** (S = Stranger, F = Friendly, Fr = Friend, T = Trusted; „neu“ = Vorschlag. Spanne laut GEN: Tag 1 bis 41, Tag 2 bis 52, Tag 3 bis 65, Tag 26 bis 67.)

**post_placement** (Tag 1, Werkbank auf der Veranda von Bungalow 4)
- S: Projektorlampen, Platzierung, Kabel (besteht).
- F (mit `maisie_ferry_met`): Die Fährlampe als Brücke. — "Lamp lad! Your lamp's still behaving, last I heard. I asked a steward. He looked at me funny." · Option „"Did you say good morning to it?"“ → `maisie_x_talks_to_machines`, AFF +1 „Remembered the lamp“.
- Fr/T: Tag 1 nicht erreichbar.

**evening1** (Tag 1, halb in der Waschmaschine)
- S: Socken, Pfeffermühle, Schubs (besteht).
- F: der übrig gebliebene Teil. — "There's a spare bit from the pepper mill. I've kept it. You don't throw out a spare bit, it's a clue." · Option „"A clue to what?"“ → neu `maisie_x_spare_bits` (Vorstufe zur Blechdose `maisie_8`), AFF +1.
- Fr/T: nicht erreichbar.

**day2** (Tag 2, Gitterrost, Anlage)
- S: Anlage, Tafel, Rost (besteht).
- F: Der Lüfter, wie auf der Fähre versprochen (`rowan_x_first_table`). — "Come here. Your table, Dome Two, the fan's under the left lip. Put your hand there. Feel it? That's the table breathing. Look at that, not at the benches." · Option „Put your hand on the fan.“ → neu `maisie_x_showed_fan` (löst `meet_maisie` ein), AFF +2 „Let me show him the fan“.
- Fr (nur über Tag-1-Höchstwerte): — "You hold a lamp like you mean it. Most folk hold it like it's going to bite. Bench after supper, if you want." · Option „"I'll bring tea."“ → `maisie_like_6`, AFF +1.
- T: nicht erreichbar.

**classes** (Tag 3/5, Relais an Tisch 4)
- S: Relais, Helical, Leona-Frage (besteht).
- F: Helical und die Frage nach dem Warum. — "I asked him why they can't be solid. He said 'Miss Voltage, have you eaten?' and gave me a biscuit." · Option „"Did you eat the biscuit?"“ → AFF +1; LEARN neu `maisie_x_helical_biscuit` (Running Gag; keine Antwort auf die Frage).
- Fr: Sie gibt Rowan die Lötstation unter Aufsicht. — "Go on. Little bit of solder, little bit of heat, count to two. Not three. Three's how curtains happen." · Option „Count to two.“ → AFF +1 „Did it the way I said“; Option „Count to three.“ → kleine Rauchwolke, „There. Now you know why it's two.“, AFF 0.
- T: nicht erreichbar.

**club_fair** (Tag 3–4, Top-Deck-Projektor)
- S: Projektor, Crew-Abzeichen (besteht).
- F: Bühne und Dimmer. — "The dimmer board in the theatre's got valves, love. VALVES. I've asked Gani if I can marry it. She said not projector four." · Option „"What's wrong with projector four?"“ → neu `maisie_x_projector_four` (Gani-Regel, Bibel ab Tag 6; vorziehen nur als Hörensagen), AFF +1.
- Fr: — "Come to the studio when they go live. Somebody has to stand by the fuse with a calm face. You've got one." · Option „"I'll stand by the fuse."“ → AFF +1.
- T: nicht erreichbar.

**bonfire** (Tag 5–6, Lichterketten, die Stufe hat keine Optionen)
- S: 95 Prozent (besteht).
- F: die geplatzte Birne. — "I've kept the one that went. It's going in the tin. It were the fourteenth on the string. It knew." · Option „"What did it teach you?"“ → `maisie_8` (Blechdose, erste Erwähnung), AFF +1.
- Fr: mit `bf_walked_freya` oder `bf_freya_water`. — "Saw you with Freya's water. That's a proper fuse, that is. Blows before the house does." · Option „"Somebody had to."“ → AFF +1.
- T: nicht erreichbar.

**town** (Tag 6–7, Taucherhelm)
- S: Helm, Dad „twenty and a story“ (besteht).
- F: Sie zählt ihr Geld. — "Eleven-forty and a winch. If I fix his till for him, that's twenty off. If I fix his kettle, that's thirty. I've seen his kettle." · Option „"Want me to do the talking?"“ → AFF +1, neu `maisie_x_helmet_deal` (Rowan als Verhandler; Ergebnis offen); Option „"Let me chip in."“ → „Ta, love, but no. It's not mine till I've earned it.“, AFF +1.
- Fr: Mama und der Herd (Bibel ab Tag 3). — "Mama's oldest stove were going to the tip. I rebuilt it from pawn-shop bits. Now I eat free and it sings when it's hot." · Option „"Sings?"“ → neu `maisie_x_mama_stove`, AFF +1.
- T: nicht erreichbar.

**beach** (Tag 7, Funkgerät)
- S: Salz, Fiona im Schatten (besteht).
- F: Sie lässt ihn die Kontakte putzen. — "Pencil eraser on the contacts. Gentle. Like you're rubbing out a word you nearly liked." · Option „Clean the contacts.“ → AFF +1 „Steady hands“.
- Fr: Dad und das Meer. — "Me dad's never seen the sea proper. Canal, aye. He wants a photo of this radio working. Not the sea. The radio." · Option „Take the photo for her.“ → AFF +1.
- T: nicht erreichbar.

**tod** (Tag 3–4, steifer Nacken)
- S: Leona-Schulter, Wahrheit/Mutprobe (besteht).
- F: Nach dem Megafon (Mutprobe → `tod_maisie_fix`). — "Hedda keeps looking at me like I've done her a favour she can't pay. I've told her it were a hairgrip. She's got that face on anyway." · Option „"Let her pay you in leaflets."“ → AFF +1.
- Fr: Nach der Wahrheit über die Presse (`maisie_7`), nur mit AFF „Took it gently“. — "You didn't make it sad. Ta. Most folk do. Then I have to cheer *them* up, and I'm not built for it." · Option „"He waves with the other one."“ → AFF +1 „Remembered how I said it“.
- T: nicht erreichbar.

**Woche 2 (Tag 8–14)**
- S: Tafel, legale Bank (besteht).
- F: Junho ab Tag 8. — "Built the precise lad a stylus holder. He didn't ask. He's used it every day. He hasn't said owt. That's how I know." · Option „"Build me one?"“ → „Bring us a broken thing first. That's the price.“, AFF +1.
- Fr: Sie baut ihm etwas (Bibel `maisie_e2`, Vorschlag `maisie_x_made_rowan`). — "Here. Bunk lamp. Clip goes on the rail, switch is where your hand falls in the dark. Don't thank me, tell me if it flickers." · Option „"It's perfect."“ → AFF +2; Option „"Can you show me how it's wired?"“ → AFF +2 und `maisie_like_4`.
- T: nicht erreichbar.

**Woche 3 (Tag 15–21)**
- S: Cup Practice (Tag 16). — "They want me on the Dome tables for the Cup. Me. With a headset. If owt flickers I've got four seconds to fix it before the judge notices." · Option „"Four seconds?"“ → AFF +1.
- F: mit `rowan_x_hands_shake`, vor dem Cup (Tag 19–20). — "Your table's the one with the good fan. I checked. Hands on the lip when you sit down. Feel it breathing. Then play." · Option „"Thanks, Maisie."“ → AFF +1 „Took the fan“.
- Fr: die Blechdose (`maisie_8`). — "That's the tin. Every bit that ever failed on me. 'Relay, Year Nine: listen sooner.' 'Bulb fourteen: it knew.'" · Option „"What's the oldest one?"“ → „The headlamp spring. It taught me I were eleven and daft.“, AFF +2.
- T: nicht erreichbar.

**Woche 4 bis Aktende (Tag 22–26)**
- S: Heddas Picket (Tag 22). — "Mama's stove's thirty paces from Hedda. I measured an' all. Then I fixed Hedda's megaphone again, because it's my megaphone now, morally." · Option „"Whose side are you on?"“ → „The stove's.“, AFF +1.
- F: Squall Warning (Tag 23). — "Storm tonight. I'm unplugging the bench. Every bit. Me dad says lightning doesn't care how clever you are." · Option „Help her carry the bench inside.“ → AFF +1 „Helped with the bench before the storm“.
- Fr: Stargazing (Tag 24). — "Telescope's got a wobbly focuser. I've brought a shim. Nobody look through it till I've done, or you'll see two moons and blame the sky." · Option „Hold the torch while she fixes it.“ → AFF +1; keine Himmelsdeutung.
- T: nicht erreichbar. Falls eine neue Quelle Trusted ermöglicht, gehört dorthin die Zeile „Sit with me while I solder this. It goes steadier with somebody there.“ (ohne Romantik).

## Lücken und Ideen
- [ ] Das Versprechen aus `meet_maisie` („I'll show you where the fan is on yours“) wird nie eingelöst; day2/W3 oben, Schlüssel `maisie_x_showed_fan`.
- [ ] Die Bonfire-Stufe hat 0 Optionen; eine Option zur geplatzten Birne (Blechdose `maisie_8`).
- [ ] Kein `BOND` in keiner Stufe; die Bank „after supper“ (Friendly) und „etwas für Rowan gebaut“ (Friend, Bibel `maisie_e2`) fehlen ganz.
- [ ] `maisie_8` und `maisie_9` sind offen; `maisie_9` bleibt Akt 2, `maisie_8` passt in Woche 3.
- [ ] Mamas Herd (Bibel ab Tag 3) ist im Code nicht erzählt.
- [ ] Woche 3/4 ohne eigene Zeilen (Cup-Technik, Sturm, Teleskop).
- [ ] `chal_maisie_no`, `rel_maisie_fiona`, `rel_maisie_leona` werden nicht gelesen.
- [x] „me mum“ (`meet_maisie`) und „me mam“ (`talk_maisie_club_fair`) vereinheitlicht: überall „me mum“.
- [ ] Prototypentest mit Feuer (Bibel `maisie_e2` „Auntie Brenda“) hat keine Szene; Vorschlag für Woche 2/3 auf der Veranda, Prototyp „Brenda Mk. II“.
- [ ] Helm aus dem Pfandhaus bleibt ohne Ausgang; Szene, in der Maisie Dex' Kasse repariert (Bibel `dex` ab Tag 6).

**Vorratszeilen** (für `93-talk-g1.js:3701`, britische Schreibweise)
- `{ when: (s) => EVEN(s) && BOND(s, "maisie") >= 1, t: "\"Kettle's on the camping stove, love. Sugar's in the tin marked FUSES. It's a system.\"" }`
- `{ when: (s) => s.day >= 8, t: "\"Fourteen odd socks out of that machine now. I've pegged them on the line in order of colour. It's an exhibition.\"" }`
- `{ when: (s) => s.day >= 6, t: "\"Dex let me have a dead card scanner from the back. Dead's a strong word. It's resting.\"" }`
- `{ when: (s) => s.day >= 10, t: "\"Wren says a card should feel like a door shutting. I've been at the table all week trying to make it go 'clunk'.\"" }`
- `{ when: (s) => KNOWS(s, "maisie_x_auntie_brenda"), t: "\"Brenda Mk. Two's on the bench. She's not caught fire yet. Give her time, she's a Brenda.\"" }`
- `{ when: (s) => s.day >= 4, t: "\"Baylee's doing the porch rail at our place. He does wood, I do wires. Between us the row stays up.\"" }`
- `{ when: AFTN, t: "\"Helical let me re-seat a lens down the plant. Then he asked if I'd eaten. He always asks if I've eaten. I think it's a technique.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.maisie.schedule`): weekday: Morning broadcast_studio, Midday trial_dome, Afternoon commons_beach, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday pawn_shop, Afternoon trial_dome, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 11): `commons_beach` (g1_7), `commons_laundry` (g1_16), `commons_beach` (g1_30), `quad` (g1_38), `bonfire_pit` (g1_48), `pawn_shop` (g1_56), `beach_cove` (g1_66), `broadcast_studio` (q_maisie_prep), `broadcast_studio` (q_maisie_show), `commons_beach` (sd2_ev), `commons_beach` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js maisie --day N`.

### Gesprächsstufen (`talk_maisie_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 27 | 6 | 2 | **0** | 13 Fakten |
| evening1 | 1 | `Grund` | 13 | 4 | 0 | **0** | 2 Fakten |
| day2 | 2 | `Grund` `chuck_workshop` `quad` `gym` `harbor` `commons_beach` | 58 | 22 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 14 | 5 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 14 | 4 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 10 | 0 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 13 | 5 | 0 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 12 | 3 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 15 | 5 | 1 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 13 | 2 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | 1 Vorrat-Zeilen | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | 1 Vorrat-Zeilen | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:3931` (16 Zeilen):

- [UPK()] \"Oh, and … , love. I've written it on me hand.\" She shows you. It is written in solder.
- [(s) => s.minutes >= 420 && s.minutes < 660] \"Mornings I'm round the back of the Design Lab, at the Founder's workshop. He lets me sort his drawer of bits. It's a very big drawer.\"
- [(s) => s.minutes >= 840 && s.minutes < 1080] \"Afternoons I'm usually down by the boats. The boatmen chuck out the best motors. Perfectly good, just sulking.\"
- [(s) => s.minutes >= 1140 && s.minutes < 1290] \"Bench is open after supper, love. Bring owt that's broken. Or owt that isn't. I'm not fussy.\"
- [AFTN] \"Hot again. Me solder's going soft in the tin.\" Cheerfully. \"That's not a complaint. That's a fact about solder.\"
- [immer] \"Ladder's a machine an' all, love. Put summat in, summat comes out. Mostly what you put in, if you've wired it right.\"
- [(s) => !!s.flags["met_fiona"] && s.minutes >= 1080 && s.minutes < 1260] met_fiona … \"Fiona's usually in the Library after six. Says it's for the quiet. It's for the dark corner by the old atlases.\"
- [immer] \"The holo on one of the Dome tables still comes on a tick late. Somebody'll lose a game over it one day.\" A grim little nod. \"Not if I get there first.\"
- [(s) => s.day >= 9 && !!s.flags["met_fiona"]] met_fiona … \"Fiona's candle's on the sill again. I've put a tray under it, and a bucket by it. She says the bucket's morbid.\"
- [(s) => !!s.flags["mf_toaster_gift"]] mf_toaster_gift … \"Fiona's sleeves are champion, love. Grinder threw a spark right on me elbow this morning. Nowt. Not a mark.\"
- [RROUTE("fiona")] \"You and Fiona, eh? Don't pull that face, love, I live with her. She hums now. Low, mind. Like a fridge.\"
- [ALL(RROUTE("fiona"), (s) => s.day >= 17 && s.day <= 23 && !(s.scenesDone || {})["fiona_po…] ), (s) => s.day >= 17 && s.day <= 23 && !(s.scenesDone || {})[ … \"She's asked you to supper on our porch? Aye, I'm cooking. Well. I'm carrying. Mama does the …
- [(s) => !!(s.scenesDone || {})["fiona_porch_supper"]] fiona_porch_supper … \"Proper guest, you, love. Ate what you were given and never once looked at the fire blanket.\"
- [(s) => !!s.flags["maisie_table"] && !(STORY.quest && STORY.quest.running(s, "maisie"))] maisie_table … \"Studio table's still walking, love. Half bright. Gani checks me limiter every morning like it's a dog that might bite.\"
- [(s) => !!s.flags["maisie_table"] && !(STORY.quest && STORY.quest.running(s, "maisie"))] maisie_table … \"Everybody wants their own Creature walking next. Inya's asked four times. I've said aye four times. I've not said when.\"
- [(s) => !!s.flags["maisie_table"] && !(STORY.quest && STORY.quest.running(s, "maisie")) &&…] maisie_table … )) && !!(s.vars || {}).maisie_fuse, t: … Still got me fuse, love? Good. It's the only part in that tin that ever went to a good home.\"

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
| Woche 3 (Tag 15–21) | 1 Tageszeilen | 1 Tageszeilen | 1 Tageszeilen | 1 Tageszeilen |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("maisie", n)` bzw. `BOND(s, "maisie")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:maisie_3` „She wants to make a hologram solid enough to touch, and talks about it as a mat…“ in `talk_maisie_post_placement`, `talk_maisie_week2`
- `knows:maisie_x_humming_box` „She warned the staff that the junction box at Dome 2 hums flat, and nobody list…“ in `talk_maisie_post_placement`
<!-- GEN:END -->
