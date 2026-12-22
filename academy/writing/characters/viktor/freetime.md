---
id: viktor
kind: freetime
---

# Viktor Hale — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_viktor_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
In der Freetime trifft Rowan Viktor fast nie drinnen: am Wasserfall-Sims mit Kocher, über der Karte am Ende von Mamas Tisch, auf den Felsen über dem Strand, ab Woche 3 abends im Bootshaus beim Netzeflicken (`umb_boat`, 18–20 Uhr). Jede Begegnung beginnt mit Gelände (Gezeit, Wind, Pfad, Licht), nie mit Rowan. Fragen beantwortet er knapp oder gar nicht; was er anbietet, sind Routen, Warnungen und, ab Friendly, ein zweiter Becher. Ein Fall ist eine Warnung und kommt höchstens einmal je Gespräch, nie in einer Szene, in der schon einer fiel. Fehlgriffe sind immer dieselben drei: das Offizielle verteidigen, nach Familie oder Noten fragen, Tageslicht verschwenden (je −1). Gute Griffe: schweigen, nach dem Weg statt nach dem Warum fragen, ihm einen Ort bringen, Ed mitzählen (je +1).

Erreichbarkeit nach heutigem Code (`state.js`): Tag 1 höchstens 33, Tag 7 höchstens 50, Tag 8 59, Tag 10 84. **In Woche 1 gibt es nur Stranger und Friendly; Friend ab Tag 8, Trusted ab Tag 10.** Die Tiefe hängt aber am Hauptplot, nicht nur an der Zahl: Zeilen über Tagebuch, Träume oder Zimmer 9 brauchen zusätzlich `STORY.umbra.stage(s)` ≥ 2 bzw. die genannten Flags (`viktor_journal_seen`, `umb_ruins_night`, `umb_door_night`). Mit `viktor_cut_off` wird jede Stufe zu einem Blick und „Mm.“; keine Option, keine Zuneigung.

Woche 2 bis 4 erzählen die Annäherung von außen: Woche 2 der Mann, der Hilfe braucht und sie nicht erbittet (Seil, Lampe, Deckung); Woche 3 der Mann, der mit jemandem schweigt (Ruinen, Spülküche, Boot); Woche 4 der Mann, der zum ersten Mal wartet statt allein zu gehen (Sturm, Sterne, Tür, Sonntag). Kein Wort über Portal, Leben des Vaters oder eine Deutung von „the crossing“; keine neuen Rätsel.

### Plan (Phase × Stufe)
**post_placement (Tag 1, Wasserfall)**
- Stranger: Er kocht Kaffee und prüft die Fälle gegen die Karte. "Three hundred meters. I paced it twice in case the first time was showing off."
- Friendly (nach gutem `ferry_viktor`/`chat_viktor`): "Rowan." Er rückt auf dem Sims. Option „"What's the worst case you know with a waterfall in it?"“ → er erzählt keinen: "None that ended. That's why I like this one." LEARN `viktor_like_2`, AFF +1 („Asked for a case, not a story“).
- Friend/Trusted: nicht erreichbar (Höchstwert 33).

**evening1 (Tag 1, Commons-Küche)**
- Stranger: Bleistift, Salzstreuer, Becher. "Don't put the cup there. That's the reef."
- Friendly: Option „Hand him the sharpener before he asks.“ → "Mm." Er nimmt ihn, ohne aufzusehen, und spitzt den Bleistift sehr lange. LEARN `viktor_like_6`, AFF +1 („Knew what I needed“).
- Friend/Trusted: nicht erreichbar.

**day2 (Tag 2, Tafel/Pool/Strand)**
- Stranger: "Board says I'm somewhere. Board's never been past the falls."
- Friendly: Option „"What's in the deck? Under the rope."“ (nur mit `viktor_said_deck`) → "Shifting Sandlands. Officially." A pause. "Sand." LEARN `viktor_deck`, AFF 0. Fehlgriff „"Bet you'd rank higher if you practiced."“ → "Mm." −1 („Gave me a schedule“).
- Friend/Trusted: nicht erreichbar.

**classes (Tag 3, 5)**
- Stranger: am Studio-Fenster. "Eleven o'clock light. It's on the floor for six minutes. Then it's on the wall."
- Friendly: Option „"Draw a face for once."“ → er versucht es; es wird ein Kinn und darunter ein sehr genauer Kragen. "That's as far as faces go." neu (Vorschlag) `viktor_x_no_faces`, AFF +1 („Watched me fail at it“).
- Friend/Trusted: nicht erreichbar.

**club_fair (Tag 3–4)**
- Stranger: "Outdoor club wanted my boots size. For the list." A pause. "I gave them Ed's."
- Friendly: Option „"Show me where their bridge really is."“ → er zeichnet zwei Kreuze, vierzig Meter auseinander, auf Rowans Programmzettel. LEARN `viktor_like_1` (falls noch offen), AFF +1 („Asked to be shown“).
- Friend/Trusted: nicht erreichbar.

**tod (Abend/Tag nach Truth or Dare)**
- Stranger: "Somebody left a shoe at the east end. One. I put it on the rock where the tide won't."
- Friendly: Option „"Sammy turned his ankle on a log. You'd have seen the log."“ (mit `sammy_x_fell_over_log`) → "I saw it in daylight. It wasn't moving then." Er zeichnet den Stamm in die Karte. AFF +1 („Gave me a job“).
- Friend/Trusted: nicht erreichbar.

**bonfire (Tag 5–6)**
- Stranger: Er steht am Rand. "Forty-three at the fire. Forty-three at the end. Good night."
- Friendly: Option „"Tell me one, but leave the ending in."“ (mit `viktor_12`) → "They all have the same ending. Nobody knows." Er erzählt keinen; er zählt weiter. LEARN `viktor_dislike_7`, AFF +1 („Didn't want it tidy“).
- Friend/Trusted: nicht erreichbar.

**town (Tag 6–7)**
- Stranger: "Harbormaster's chart has a pier that isn't there." A pause. "Or it was, once."
- Friendly: Option „"Want a coffee from the café?"“ → "It's not coffee." Er gibt Rowan trotzdem die Münze dafür und nimmt den Becher, ohne zu trinken. AFF 0. Option „"Show me the pier that isn't there."“ → er geht mit Rowan bis zur Kante des Kais und zeigt auf Pfähle unter Wasser. LEARN `viktor_like_5` (falls offen), AFF +1 („Went to look“).
- Friend/Trusted: nicht erreichbar.

**beach (Tag 7)**
- Stranger: Felsen, Gezeit. "Rock's an island in forty minutes. Thirty-eight now."
- Friendly: Option „Sit on the rock with him and watch it go under.“ → schweigt die ganze Zeit; als das Wasser kommt: "That's how fast. Tell Ed." LEARN `viktor_like_10`, AFF +1 („Sat and watched“).
- Friend/Trusted: nicht erreichbar.

**Woche 2 (Tag 8–14; Seil Tag 8, zweiter Gang 9–14, Tagebuch ab 10, Mulligan 13)**
- Stranger: Wochenzettel, „I went down. I didn't play.“ ist schon vergeben. Neu: "Gorge is loud this week. It rained up top." A pause. "Don't cross it."
- Friendly (ohne Seil-Szene): Option „"Need a hand with that rope?"“ (nur vor `umb_rope_yes`, nicht am Abend von Tag 8) → "Not yet." Er sieht Rowan länger an als sonst. AFF 0, setzt nichts.
- Friend, mit `umb_rope_held`: "Your hands all right?" A pause. "Rope burns heal faster if you leave them alone." Option „"Same time next week?"“ → "Mm. Maybe." LEARN `viktor_like_4`, AFF +1 („Didn't ask why“).
- Friend, mit `umb_viktor_wrist`: Handgelenk gewickelt. "Slipped." That's all. Option „Rewrap it properly without asking.“ → er hält still. AFF +1 („Knew the knot“); Fehlgriff „"Where were you last night?"“ → −2 („Asked where I go“).
- Friend (Tag 13/14 Wochenende, Wasserfall vormittags): Eloise malt daneben. Option „Carry the easel and say nothing.“ → LEARN `viktor_11`, AFF +1 („Didn't need to talk“), Vorstufe zu `viktor_e4`.
- Trusted (ab Tag 10, `viktor_trust`, Tagebuch noch nicht gesehen): "Two of my courses have written to me." A pause. "I wrote back. Politely." LEARN `viktor_5`. Option „"Do you mind?"“ → "No. That's what worries them." AFF 0.
- Trusted, mit `viktor_journal_seen`: Kein Wort über das Buch vor anderen. Allein: "You put it back a finger's width out." (nur mit `umb_yearbook_exact`) bzw. "Dusk's earlier every day. I've noticed." Option „"Do you want me to read a page with you?"“ → "One. Not the last." neu `viktor_x_reads_together`, AFF +1 („Asked to read, not to know“).

**Woche 3 (Tag 15–21; Ruinen-Nacht 15–17, Netze im Bootshaus, Swim Meet 17, Freshman Cup 19–20, Spülküche 18–21, Gull Rock ab 20)**
- Stranger: am Bootshaus. "Net's got more hole than net." A pause. "So do most things."
- Friendly: Option „"Why mend nets nobody uses?"“ → "Hands want work while the tide turns. Otherwise they start drawing on tables." neu `viktor_x_nets`, AFF +1 („Asked what my hands do“).
- Friend, Freshman Cup: Er zeichnet nicht die Spieler, sondern den Boden der Arena. "Floor's three centimeters lower on the east side. Everybody's losing downhill." neu `viktor_x_arena_floor`, AFF +1 bei „"Can I see?"“ („Looked at the floor too“).
- Friend, mit `umb_ruins_night`, vormittags danach: müde, Stiefel nass. "Slept." A pause. "Boots off." Option „Pour him the coffee this time.“ → AFF +1 („Poured first“). Nichts über den Traum, auch wenn Rowan ihn kennt.
- Trusted, mit `viktor_journal_seen` und `IMOGEN`: Rowan erwähnt Ashdown. "I sat in the back of her class again. She read the list too fast again." A pause. "Not yet." LEARN `viktor_dislike_4`, AFF 0. Fehlgriff „"Just ask her."“ → "No." −1 („Pushed“).
- Trusted, mit `umb_islet_viktor`: kein Wort über die Initialen. "Seals had better manners than Ed." A pause. "Thanks for the boat." AFF +1 („Fetched me for it“).
- Trusted, mit `umb_scullery` und ohne Mitnahme: "You didn't take anything." Schon in der Szene gesagt; hier stattdessen: "Your hands were empty. I've been thinking about that." neu `viktor_x_empty_hands`, kein AFF.

**Woche 4 bis Aktende (Tag 22–26; Geisterwache 22, Sturm 23, Sterne 24, Tür 25, Sonntag/letzter Abend 26)**
- Stranger: Wenn Rowan in Woche 4 noch Stranger ist, ist Viktor schon ganz im Plot und kaum anzutreffen. "Squall's coming. Tie anything you love down."
- Friendly: Geisterwache (Tag 22): "Your roommate counts ghosts. I count lamps." A pause. "Lamps are easier." AFF 0. Option „"Coming to Stargazing?"“ → "Clear sky's forecast. I'll be at the north rail." A pause. "Nobody stands at the north rail." LEARN `viktor_like_7` (falls offen), AFF +1 („Straight answer“).
- Friend, mit `umb_ghost_was_us`: "They wrote the ghost down." Almost a smile. "Two of us, in a book. Good." AFF +1 („Kept quiet“). Ohne: nichts dazu, nur Wetter.
- Friend, mit `umb_storm`: "Socks dried." A pause. "Hers too." AFF +1, nur wenn Rowan nichts fragt („Let it be socks“).
- Trusted, mit `umb_door_night`: "Sunday." Nichts weiter. Option „Say nothing. Pass him the second cup.“ → "Mm." neu `viktor_x_second_cup` (er gießt ab jetzt immer zwei), AFF +1. Fehlgriff „"What will you ask him?"“ → "Not here." −1 („Asked about Sunday in daylight“).
- Trusted, Tag 26 (Draft-Abend): Er kommt nicht in den Sleeve & Binder. "Somebody should be outside tonight. Clear sky." A pause. "Go and play. I'll count." LEARN `viktor_want` nur, wenn `viktor_journal_seen` („bring home what there is to bring“ in seinen Worten: "If there's anything to bring home, I'll carry it."). Kein Vorgriff auf THE BANG über „Clear sky“ hinaus.
- `viktor_fear` bleibt Akt 2 vorbehalten; in Akt 1 höchstens die Zeile „Mine shake at doors.“, die schon erzählt ist.

## Lücken und Ideen
- [ ] Keine Stufe prüft `BOND(s, "viktor")`: Begrüßungen nach Stufe staffeln (siehe Profil-Dialogproben); Friendly-Fassung ab `chat_viktor_done`.
- [x] Woche 2 kennt das Seil: einmalige Nachklänge im Wiedersehen (`FWL.viktor`, `93-talk-g2.js`) für Handgelenk, Seil, Vertrauen, Tagebuch.
- [ ] Woche 3 und 4 haben keine eigenen Zeilen: Tagesbedingungen `s.day >= 15` / `>= 22` mit den Arc-Flags oben.
- [ ] Bootshaus 18–20 ab Tag 15 (`umb_boat`) als Gesprächsort registrieren; der Vorrat sagt abends jetzt Mamas langer Tisch bzw. ab Tag 15 das Bootshaus (früher „by the pool“, passte weder zur Bibel noch zum Bootshaus).
- [ ] `viktor_11` (Eloise) und `viktor_e4` haben keinen Freetime-Zugang: Wochenend-Vormittag am Wasserfall, Tag 13/14 und 20/21.
- [ ] Rowan hat Fälle gehört (`viktor_case_*`): Option „"You never finished Ashbeck."“ → er nennt das eine Detail, das zählt, nie das Ende. Bonus, wenn Leona dabei ist (`rel_leona_viktor`).
- [ ] `or_viktor_keeper` (er kannte den Rundgang-Takt des Leuchtturmwärters) und `or_viktor_ridgepath` sind ungelesen: in Woche 2 eine Zeile „Keeper walks at nine and at two. You noticed too.“
- [ ] Mit `viktor_cut_off`: eigene Fassung jeder Stufe (ein Blick, er geht), statt der normalen Zeilen.

Vorratszeilen (für `P_VIKTOR`, `93-talk-g2.js`):
- `{ when: (s) => s.day >= 15 && s.minutes >= HM(18) && s.minutes < HM(20), t: "\"Net.\" He holds it up to the light; most of it is light. \"Tide's turning in an hour.\"" }`
- `{ when: (s) => s.day >= 8 && !!(s.flags || {}).umb_rope_held, t: "\"Your hands healed.\" A pause. \"Good. Rope doesn't care whose they are.\"" }`
- `{ when: (s) => s.day >= 9 && !!(s.flags || {}).umb_viktor_wrist, t: "He's drawing left-handed today, very slowly. \"Practice,\" he says, before you can ask." }`
- `{ when: (s) => s.day >= 22, t: "\"Glass is falling.\" He taps the barometer by the kitchen door. \"Nobody else looks at it. It's been falling since Saturday.\"" }`
- `{ when: (s) => BOND(s, "viktor") >= 2 && !!(s.flags || {}).viktor_journal_seen, t: "A second cup is poured before you sit. He doesn't mention it, so you don't either." }`
- `{ when: (s) => s.day === 13 || s.day === 20, t: "\"Saturday.\" He checks the compass. \"Harbor at six. The coffee's free; I don't know why.\"" }`
- neu (Vorschlag, Jahr erfunden): `{ t: "\"Thornrigg Edge, eighty-four.\" He looks at the drop. \"Not today. Stand back and I'll tell you on flat ground.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.viktor.schedule`): weekday: Morning design_lab, Midday ruins_field, Afternoon cliff_path, Evening commons_kitchen, Night campsite · weekend: Morning waterfall, Midday north_shore, Afternoon bar, Evening campsite, Night old_observatory

**Plätze im Spiel** (`STORY.talkAt`, 19): `waterfall` (g2_viktor_post), `commons_kitchen` (g2_viktor_eve), `quad` (g2_viktor_fair), `bonfire_pit` (g2_viktor_bonf), `harbor` (g2_viktor_town), `night_market` (g2_viktor_market), `beach_cove` (g2_viktor_beach), `commons_kitchen` (g2_viktor_map), `cliff_path` (q_viktor_cliffs), `waterfall` (q_viktor_falls), `ferry_dock` (q_viktor_dock), `commons_beach` (q_viktor_porch), `duel_terraces` (q_viktor_terraces), `design_lab` (q_viktor_lab), `design_lab` (q_viktor_lamp), `design_lab` (q_viktor_hand), `harbor` (q_viktor_photo), `commons_shore` (sd2_ev), `commons_shore` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js viktor --day N`.

### Gesprächsstufen (`talk_viktor_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 14 | 4 | 0 | **0** | 5 Fakten |
| evening1 | 1 | `Grund` | 12 | 9 | 0 | **0** | 7 Fakten |
| day2 | 2 | `Grund` `commons_kitchen` `pool` `commons_beach` | 33 | 12 | 0 | **0** | 1 Fakten |
| classes | 3, 5 | `Grund` | 19 | 5 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 19 | 7 | 0 | **0** | 5 Fakten |
| bonfire | 5–6 | `Grund` | 15 | 6 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 19 | 8 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 19 | 6 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 22 | 5 | 1 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 17 | 5 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:1990` (12 Zeilen):

- [VK_CUT] "Mm." He folds the map shut, with the pencil still inside it, and waits for you to be somewhere else.
- [VK_CUT] He looks at you for about as long as it takes to read a signpost. Then he goes back to his compass. "Mm."
- [AND(VK_OK, UPK())] "…." He checks the compass. "In case."
- [(s) => VK_OK(s) && s.minutes >= 420 && s.minutes < 840] "Mornings I'm out at the lighthouse on the point. At low water you can see the reef from the rocks under it."
- [(s) => VK_OK(s) && s.minutes >= 1080] "Evenings I'm usually in the boathouse, mending nets. The lamp there is good for drawing." … "Evenings I'm usually at the end of Mama's long table. The lamp th…
- [VK_OK] "Wind's backed south. Means nothing. I just noticed."
- [VK_OK] "Rope bridge sways more after noon. The wind comes up the gorge. Cross in the morning."
- [AND(VK_OK, MT("ed"))] )), t: ` … He turns the hand over. A pause.
- [AND(VK_OK, MT("ed"))] )), t: `
- [AND(VK_OK, AFTN, SUNNY_, NOT(RAIN_LATER))] He looks at the sky the way other people look at a clock. "It'll hold till dark."
- [AND(VK_OK, RAIN_LATER)] He looks at the sky the way other people look at a clock. "That won't hold." A nod at your shoes. "Boots."
- [AND(VK_OK, WET_)] "Steady rain's fine." He turns the map case so that the seam faces down. "It's when it stops and starts that paths move."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("viktor", n)` bzw. `BOND(s, "viktor")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:viktor_2` „He is drawing his own map of the island and it is better than the official one.“ in `talk_viktor_week2`
<!-- GEN:END -->
