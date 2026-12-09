---
id: tod_night
title: Truth or Dare an der Bonfire Pit
day: 3
time: "21:45"
block: Truth or Dare
strand: side
duty: mandatory
thread: truth-or-dare
covers: [tod_night, tod_turn, tod_maisie_fix]
status: ok
---

# Truth or Dare an der Bonfire Pit

## Kurzfassung
Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidatin wird; dazwischen Rowans eigene Züge, Inyas Duell, Maisies Frage und um halb zwölf Fionas „darkest secret“: Sie hat Heimweh. Um Mitternacht bleibt die erwartete Unanständigkeit aus, und alle gehen schlafen.

## Festgelegt
- Pflicht: Ereignis `pp_tod_night` ab 21:45 von überall (außerhalb der Commons geht Rowan erst zurück), Fiona als Figur an der Pit, `sleep` döst an Tag 3 bis 21:45. Setzt `tod_attended`; Ende gegen 00:30 in Bungalow 7, danach `sleep` (kein neuer Kalendertag).
- Club Fair vom Nachmittag (`sf_shadow`): In der Vorstellungsrunde greift Fiona auf, wie es ausging. `sf_shadow_went`: Sammy hat ihr „ominous weather“ gesagt („It was not. I have been thinking about it ever since.“ / Sammy: „It may yet turn.“); `sf_shadow_teased`: er folgte ihr hinter einer Wimpelstange („It was a very good pole.“ / „It was a *tactical* pole.“); `sf_shadow_told`: „He paused very creditably … on the record.“ Damit weiß der ganze Kreis, dass Sammy Fiona nachahmt (`sammy_x_imitates_fiona`).
- Freya ohne Abendbesuch, aber mit `freya_said_wicked` (Fähre): „I said *find me tonight*. I never said which night.“
- Auf dem Hinweg bringt Baylee Branden (in eine Decke gewickelt, „I won FOUR“) zum Tower; Branden: „Grown-ups.“ / „Nope.“
- Der Kreis: Fiona, Sammy, Tobias (mit dem Rücken zum einzigen Felsen, zählt drei Auswege, „Four if you swim“), Freya, Hedda, Maisie, Leona, Jessica, Ashton, Pippa, Marit, Inya und Rowan. Die Vorstellungsrunde setzt `met_*` für alle. Kerzen in Marmeladengläsern im Sand.
- Die vier Regeln: (1) was am Feuer gesagt wird, bleibt dort; (2) jeder darf alles ablehnen, „A refusal is not a forfeit. It is a door“; (3) wen die Flasche wählt, wählt Truth oder Dare, wer gedreht hat, fragt; man darf die Flasche anstupsen. (4) Pippas Kamera („It's got film in“) und Heddas Megafon kommen in Fionas Samtkasten („a coffin for objects“).
- Freya ist Dare-Spielerin und küsst Sammy auf Fionas Dare („the most frightened person“) auf die Stirn. Dann dreht sie auf Rowan: Truth „Who in this circle have you thought about kissing? Since the ferry.“ oder Dare „Kiss somebody in this circle … in front of your grandmother“. Wählbar sind nur Figuren mit angezeigter Zuneigung ≥ 20 (`TOD_OK`), außerdem Flasche/„Nobody“/Pass. Flags `tod_named_<id>` bzw. `tod_kissed_<id>`, dazu `tod_rowan_truth` / `tod_rowan_dare` / `tod_rowan_passed`.
- Route: Am Ende ruft die Szene `STORY.romance.decide`. Genannt oder geküsst wurde Fiona, Pippa, Marit oder Inya → `vars.tod_route` = id (Kandidatin, Einladung in `mixer_ask`); Freya (casual), Ashton (nicht romanceable), Flasche, Nobody oder Pass → `romance_none` (keine Romance in Akt 1). Hedda, Maisie, Leona und Jessica sitzen im Kreis, stehen aber nicht zur Wahl.
- Rowans Züge (`tod_turn`, zweimal): Er dreht auf jemanden, die Figur wählt nach eigenem Muster (`TOD_PICK`), Rowan fragt oder stellt eine Aufgabe; Flags `tod_asked_<id>`, `tod_dared_<id>`, Nachhaken `tod_pried_<id>`, Sonderfälle `tod_ashton_betrayed`, `tod_pippa_photo`, `tod_pippa_golden_hour` (Pippa: „Six o'clock. Golden hour.“), `tod_marit_turn_warm`, `tod_jessica_sand` (Jessica sitzt in Seide im Sand), `tod_inya_threw`, `tod_kissed_bottle`. Bei Maisies Dare repariert sie Heddas quietschendes Megafon mit einer Haarnadel (`tod_maisie_fix`, „Told it off“).
- Weitere Wahlen in `tod_turn` (ohne neue Flags): Leona (Truth) nennt nach Knox' erster Regel und Christies „least likely person“ Hedda als besten Mörder im Kreis („I don't even kill MOTHS. I put them out in a GLASS.“ / „Nobody would ever check the glass.“). Ashton (Truth, „never make it into a speech“) gesteht Cartoons: Seine elfjährige Schwester Clemmie schickt mit jedem Brief eine Liste (`ashton_x_anime`); Sammy widerspricht ihm über die zweite Staffel der Serie mit dem maskierten Prinzen („You and I are going to have words.“). Jessica (Dare) tauft die Flasche „Bertrand“ („a terrible gossip, and he has never once been wrong“; mit `tod_kissed_bottle`: „kissed once already tonight, by a gentleman“). Im zweiten Zug kann Rowan Tobias noch einmal nach den Blumen fragen: „Ain't my secret, Vance. Nobody likes a grass.“ (Fehlgriff, `tod_pried_tobias`).
- Zwischenspiel: Tobias passt bei der Frage, wer Blumen an Bungalow 4 bringt (Rowan und Fiona merken, dass er es weiß); Freya springt ins schwarze Wasser; Sammy stolpert über einen Stamm, Tobias fängt ihn; Ashton zwingt Marit zu einer Minute Schweigen (`tod_marit_hushed`, „Don't do that to me again“); Inya zählt als Pferderennen-Kommentatorin 31 von 52 Kaninchenrassen auf.
- Inya stupst die Flasche zu Rowan: Truth (wen er im Finale am wenigsten treffen will; „You“ → `tod_inya_final`) oder Dare-Duell (`tod_inya_chicken`): Mit dem harten Dare „hand in the sea“ wird Inyas Angst vor tiefem Wasser sichtbar (abbrechen → `inya_cocoa_owed`, `tod_inya_over`; mitgehen → `tod_inya_sea`, „Don't tell anyone“). Ist Inya genannt/geküsst, fordert sie einen (zweiten) Kuss: Kuss → `tod_inya_kiss2`, `tod_inya_draw`; „Tomorrow“ → `tod_inya_tomorrow`, `tod_inya_draw`; Pass → `inya_cocoa_owed`. Die Kakao-Schuld wird am Mixer eingelöst.
- Maisies Truth nach Rowans Dreh: der Toaster, der nur im Dunkeln toastet (Lichtsensor verkehrt herum; ihr Vater aß einen Monat lang im Schuppen bei geschlossener Tür, „so as not to hurt its feelings“). Fiona hätte gern so einen; Maisie verspricht ihr einen („It'll catch fire, mind.“ / „Then it will feel at home among my curtains.“).
- Maisie fragt Rowan: kaputtester Gegenstand (Trockner in Tante Dees Waschsalon, „It's always the belt“) oder Flasche aufstellen (mit `marit_knows_stagefright` lenkt Marit mit einer erfundenen Krabbe ab).
- Fionas Geheimnis: Freya reicht ihre Frage an Rowan weiter; Rowan lässt Sammy fragen (`tod_sammy_asked_fiona`, Fiona sagt zum ersten Mal „Sammy“), nimmt Ashtons „Princess, or Empty Vessel?“ (`tod_asked_blackport`: mit vierzehn hieß sie in der Schule „Princess“) oder fragt selbst nach der Kerze. Kanon für alle: In ihrer Familie brennt eine Kerze im Fenster, bis die Abwesende heimkommt; ihre Mutter hält eine für sie. Fiona ist **neunzehn**, hat Heimweh seit der Fähre; „I miss my mom“ rutscht ihr in ihrer echten, hohen, nördlichen Stimme heraus. Alle im Kreis wissen das (`fiona_x_homesick`, `fiona_x_nineteen`); `tod_fiona_secret`. Marit hält die Stille (Rowan schüttelt den Kopf) oder füllt sie leise.
- Mitternacht: „Literature has lied to me again.“ Pippa fotografiert nur die Füße im Kreis (`tod_feet`). Dmitri holt Freya nach Bungalow 2 („My lighthouse!“). Abschiedszeilen je nach Flags von Pippa, Marit und Inya. Fiona löscht die Kerzen, Sammy hilft. Zu Hause spricht Baylee im Schlaf mit der Kuh Daisy; auf dem Fensterbrett liegt Brandens Zettel „REMATCH. I WAS TIRED. — B. SUNFLOWER (CHAMPION).“
- Freya-Zweige: Nach einem Besuch an Tag 2 grüßt sie Rowan als „Out after dark“. Zweige für `freya_slept`, `freya_open_secret`, `freya_kissed`, `freya_declined`/`freya_friends` (samt Marits Wissen und Freyas „you pick“) sowie `sf_stage` ≥ 2 sind bei festem ToD-Tag 3 unerreichbar; sie bleiben als Reserve stehen und sind im Code mit „unerreichbar seit TOD_DAY = 3“ markiert (Entscheidung des Spielgestalters zu O-003, 9.12.2026).

## Ton
Warm, schräg und langsam brennend: Fiona führt mit feierlichem Ernst, Marit kommentiert, Freya stiftet Unruhe. Die Komik trägt bis zu Fionas Geheimnis, dann wird es still und zart; der Schluss ist müde und freundlich.

## Offene Fäden
- Wer die Blumen an Bungalow 4 bringt (Tobias weiß es).
- Inyas Angst vor tiefem Wasser kennt nur Rowan (bei `tod_inya_sea`).
- Maisie hat Fiona einen Toaster versprochen, der nur im Dunkeln toastet (kein Flag; NOTE bei beiden): Geschenkidee für einen späteren Fiona- oder Maisie-Moment.
- Ashton und Sammy haben „words“ über eine zweite Staffel (nur bei Ashtons neuem Truth, FEEL ashton→sammy): Anknüpfung für eine Begegnung der beiden.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~14437 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tod_night` — 42-truth-or-dare.js:282 · ~8678 Wörter
- `tod_turn` — 42-truth-or-dare.js:1245 · ~5646 Wörter
- `tod_maisie_fix` — 42-truth-or-dare.js:2308 · ~113 Wörter

**Auslöser:**
- aufgerufen von `tod_night_hook` in `tod_night_hook` (Tag 3, „Truth-or-Dare-Abend (Auslöser)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ashton_advised` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_as…]
- `fiona_blackport` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]
- `fiona_ferry_candle` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona › Option „Crouch and cup your hands round the la…]
- `fiona_funeral_home` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › Option „"That is a very good pin, Fiona. Where di…]
- `fiona_knows_laundromat` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]
- `fiona_slip` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]
- `flag_marit_game` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“)
- `freya_declined` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [über bf_dance › Option „Find Freya.“ › wenn !(s.flags || {})[k] › wen…]
- `freya_friends` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_kissed` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_open_secret` ← `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- `freya_said_wicked` ← `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [wenn nicht met_freya]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]
- `freya_slept` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Yes."“]
- `hedda_signed` ← `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „Take the pen and sign it.“]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „"'Legibly.' Who decides what counts as…]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn met_hedda › Option „"Give me the pen. I've thought about it."“ ›…]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && …]; +1
- `isle_pippa_done` ← `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“) [wenn nicht isle_pippa_done]
- `maisie_ferry_met` ← `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]
- `marit_cast_rowan` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_ma…]
- `marit_knows_stagefright` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit › Option „"What kind of arc? I'd like to know wh…]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_ma…]
- `met_dmitri` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_dmitri]; +4
- `met_freya` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn $placement_r2 === id]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [wenn nicht met_freya]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen › wenn !b2_knew_freya && !supper_done]; +5
- `met_hedda` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda]; +6
- `met_inya` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › Option „"Then I'll play her, the way you said."“ ›…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn table_resolved]; +13
- `met_jessica` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]; `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht isle_jessica_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; +5
- `met_leona` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_leona` (Tag 1, „Leona am Musterplan“) [wenn nicht met_leona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_leona]; +5
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“); +5
- `met_pippa` ← `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“) [wenn nicht isle_pippa_done]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn pg_from_pippa]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +8
- `pg_met` ← `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“)
- `pippa_owes_portrait` ← `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“) [wenn nicht chat_pippa_1&&chat_pippa_2&&chat_pippa_3&&chat_pippa_x&&(d…]
- `row_b4_seen` ← `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]
- `rowan_beat_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]
- `sf_shadow_teased` ← `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"You've been doing her walk at the tomatoes for five minutes.…]
- `sf_shadow_told` ← `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Stay here. I'll have a word with her."“]
- `sf_shadow_went` ← `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Go over and say hello. In the other voice."“]
- $freya_visits ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- $sf_stage ← `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“); `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“); `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
- `ashton_says_ended` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht met_ashton › Option „"She told me about the season in the …]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [wenn nicht chat_ashton_1 && chat_ashton_2 && chat_ashton_3 && chat_as…]
- `freya_water` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `jessica_ex_known` ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]
- $tod_pick ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `tod_night` Auswahl [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FS(s) && !frey…]
  - „"Thought about. Mostly."“ → Affection freya +1 (Kept it, and kept cool)
  - „Go red, and say nothing at all.“ → Affection freya +1 (Went red for me)
- `tod_night` Auswahl [Option „"Truth."“]
  - „"You."“ (nur wenn TOD_AFF(s, id) >= 20) → +tod_named_freya; 12 Anwesende bezeugen rowan_x_tod_thought_freya („At Fiona's Truth or Dare he said Freya was the one he had thought abo…“)
  - „"Pippa."“ (nur wenn TOD_AFF(s, id) >= 20) → Rowan und 11 Anwesende bezeugen pippa_x_hides_behind_camera („When she is flustered she reaches for her camera to hide behind.“); 12 Anwesende bezeugen rowan_x_tod_thought_pippa („At Fiona's Truth or Dare he said Pippa was the one he had thought abo…“); Rowan…
  - „"Fiona."“ (nur wenn TOD_AFF(s, id) >= 20) → Notiz fiona: „Is not cold to the touch, for the record.“; Affection fiona +1 (Said it, didn't stare); +tod_named_fiona; 12 Anwesende bezeugen rowan_x_tod_thought_fiona („At Fiona's Truth or Dare he said Fiona was the one he had thought abo…“)
  - „"Ashton. Somebody ought to."“ (nur wenn TOD_AFF(s, id) >= 20) → Notiz ashton: „Goes pink when somebody picks him, and blames the fire.“; Rowan und 11 Anwesende bezeugen ashton_x_goes_pink („He goes pink when somebody picks him, and blames the fire.“); Affection ashton +2 (Picked me, apparently); +tod_named_ashton; 12 Anwe…
  - „"Marit."“ (nur wenn TOD_AFF(s, id) >= 20) → Notiz marit: „Went quiet, in her ordinary voice, when Rowan said he had thought about kissing her.“; Rowan und 11 Anwesende bezeugen marit_8 („Offstage and alone, she is very quiet and a little afraid that nobody…“); Affection marit +3 (Got past the act); +to…
  - „"Inya."“ (nur wenn TOD_AFF(s, id) >= 20) → Rowan und 11 Anwesende bezeugen inya_x_suspects_niceness („She distrusts people who are nice to her on purpose.“); Rowan und 11 Anwesende bezeugen inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“); Notiz inya: „Went red to the hood …
  - „"Nobody. I've mostly thought about sleep."“
  - „"Pass."“
- `tod_night` Auswahl [Option „"Dare."“]
  - „"You, then."“ (nur wenn TOD_AFF(s, id) >= 20) → +tod_kissed_freya; 12 Anwesende bezeugen rowan_x_tod_kiss_freya („On a dare at Fiona's bonfire he kissed Freya.“)
  - „Kiss Pippa on the cheek.“ (nur wenn TOD_AFF(s, id) >= 20) → Notiz pippa: „Went completely still when Rowan kissed her cheek on a dare.“; 12 Anwesende bezeugen rowan_x_tod_kiss_pippa („On a dare at Fiona's bonfire he kissed Pippa on the cheek.“); Rowan und 11 Anwesende bezeugen pippa_x_likes_rowan („She is plainly swee…
  - „Ask Marit, across the fire, if she'll let you.“ (nur wenn TOD_AFF(s, id) >= 20) → Notiz marit: „Let Rowan kiss her cheek on a dare, and forgot to perform it for a moment.“; 12 Anwesende bezeugen rowan_x_tod_kiss_marit („On a dare at Fiona's bonfire he kissed Marit on the cheek.“); Rowan und 11 Anwesende bezeugen marit_8 („Offstage and alon…
  - „Ask Inya, across the fire, if she wants to.“ (nur wenn TOD_AFF(s, id) >= 20) → Rowan erfährt inya_x_be_asked („She hates being handled or spoken for; being asked first matters to her.“); Notiz inya: „Kissed Rowan on Freya's dare after saying plainly that she wanted to: 'Now it's not a dar…“; 12 Anwesende bezeugen rowan_x_tod_kiss_inya (…
  - „Cross the circle and kiss the back of Fiona's hand.“ (nur wenn TOD_AFF(s, id) >= 20) → Notiz fiona: „Approves of a kiss on the hand, 'correctly done'.“; 12 Anwesende bezeugen rowan_x_tod_kiss_fiona_hand („On a dare at Fiona's bonfire he kissed the back of Fiona's hand.“); Rowan und 11 Anwesende bezeugen fiona_x_old_manners („She approves of old…
  - „Pick up the bottle and kiss that.“ → Notiz fiona: „Respects a loophole, and says her mother would have offered Rowan a job.“; 12 Anwesende bezeugen rowan_x_tod_kiss_bottle („Dared to kiss somebody at Fiona's bonfire, he kissed the bottle inste…“); Rowan und 11 Anwesende bezeugen fiona_x_loves_lo…
  - „"No. Not on a dare."“ → Rowan erfährt freya_like_1 („Plain speaking about wanting“); Affection freya +1 (Said no plainly)
- `tod_night` Auswahl
  - „"Truth."“ → +tod_rowan_truth
  - „"Dare."“ → +tod_rowan_dare; Rowan und 11 Anwesende bezeugen freya_x_grandmother („Her grandmother, by her account, was nobody's idea of a prim old lady.“)
  - „"Pass. I'll watch a while."“ → +tod_rowan_passed
- `tod_night` Auswahl [Option „"Truth."“]
  - „"You."“ → Rowan erfährt inya_x_beat_rowan_meaning („She wants Rowan to keep winning, so that beating him means something.“); Notiz inya: „At Fiona's fire Rowan said she was the one he would least want to meet in a final, becaus…“; Affection inya +3 (Least wants me acro…
  - „"Tobias. I'd never know what he was holding."“ → Affection inya +1 (Answered properly, even if wrong)
  - „"Nobody. I'd take any of you."“ → Rowan erfährt inya_x_beat_everyone („She means to beat everyone in the year, in order; Gideon is first on her list, and Rowan …“); Affection inya +2 (Wasn't scared of any of us)
- `tod_night` Auswahl [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past the rocks, where it…]
  - „"Inya. Stop. I pass — on my own dare. I'll buy the cocoa."“ → Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“); Notiz inya: „Went white at a dare to touch the dark sea and walked toward it anyway. Rowan called it o…“; Affection inya +1 (Lost on purpose, and said so); +inya_cocoa_owed; +tod_inya_over
  - „Get up and walk down to the water with her.“ → Rowan erfährt inya_5 („She is afraid of deep water and has never told the pool crowd why she stays in the shallo…“); Notiz inya: „Is afraid of deep water. Put her hand in the dark sea on Rowan's dare anyway, holding on …“; Affection inya +3 (Came into the dar…
  - „Stay by the fire, and let her do it.“ → Notiz inya: „Waded into the dark sea to her knees on Rowan's dare, came back white and soaked, and sai…“; Affection inya +1 (Gave me a real dare)
- `tod_night` Auswahl [Option „"Dare."“]
  - „"Let Freya do your hair. However she likes."“ → Affection inya +1 (A fair opening move)
  - „"Go and put your hand in the sea. Out past the rocks, where it's dark."“ → Rowan erfährt inya_x_grips_deckbox („When she is tense she clamps her deck box to her chest in both hands.“)
  - „"Pass. You win. I'll buy the cocoa."“ → Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“); Affection inya -1 (Handed me a win); +inya_cocoa_owed; +tod_inya_over
- `tod_night` Auswahl [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_named_inya)]
  - „Kiss her.“ → Notiz inya: „Dared Rowan, in their duel by dare, to kiss her again on his own account. He did; she cal…“; 12 Anwesende bezeugen rowan_x_tod_kiss_inya („At Fiona's Truth or Dare he asked Inya, on Freya's dare, and she kiss…“); Affection inya +3 (Didn't pass); …
  - „"Tomorrow. Not with eleven people watching."“ → Affection inya +2 (Wants it without an audience); +tod_inya_tomorrow; +tod_inya_draw
  - „"Pass."“ → +inya_cocoa_owed
- `tod_night` Auswahl [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_named_inya]
  - „Tell it. All of it.“ → Rowan erfährt inya_3 („She keeps a tally of every loss in the back of a notebook, with one line on what she shou…“); 12 Anwesende bezeugen rowan_x_tod_worst_loss („On Inya's dare at Fiona's fire he told the whole circle his worst ran…“); Affection inya +2 (To…
  - „"Pass."“ → +inya_cocoa_owed
- `tod_night` Auswahl
  - „"Truth."“
  - „"Dare."“ → +tod_inya_chicken
  - „"Pass."“
- `tod_night` Auswahl [Option „"Truth."“]
  - „"A dryer. At my aunt's laundromat. Then I fixed it, so it shouldn't count."“ → 12 Anwesende bezeugen rowan_x_aunt_dee („He was raised by his Aunt Dee above her laundromat.“), rowan_x_fixed_dryer („He once broke a dryer at his aunt's laundromat, then fixed it himself…“); Affection maisie +1 (Fixed his own dryer)
  - „"A mouse. I threw it at a wall after a bad ranked game."“ → 12 Anwesende bezeugen rowan_x_threw_mouse („He once threw a computer mouse at a wall after a bad ranked game.“)
  - „"Pass."“
- `tod_night` Auswahl [Option „"Dare."“]
  - „Try it.“ → 12 Anwesende bezeugen rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); Rowan und 11 Anwesende bezeugen maisie_x_dad_lathe („Her dad works at a lathe; his hands go steady once he stops being wat…“); Rowan erfährt mai…
  - „"No. Not with everyone watching."“ → 12 Anwesende bezeugen rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
- `tod_night` Auswahl
  - „"Truth."“
  - „"Dare."“
- `tod_night` Auswahl
  - „"Sammy's had his hand up all night. Let him ask."“ → Haltung fiona→sammy +1 (Asked her the right question); Affection sammy +2 (Gave me the question); +tod_sammy_asked_fiona
  - „"Ashton's question, then. Princess, or Empty Vessel?"“ → Rowan und 11 Anwesende bezeugen fiona_x_princess_name („At fourteen her school called her Princess after the Hero Fiona of Bl…“); Notiz fiona: „At fourteen her school called her Princess, after the card; she chose to be the possessed…“; +tod_asked_blackport; …
  - „"Your darkest secret, then. You promised us everyone's."“
  - „"The lantern on the ferry. Why bring a candle to sea at all?"“ (nur wenn !row_b4_seen && fiona_ferry_candle) → Affection fiona +1 (Asked about the candle)
  - „"The candle on your porch rail. Why does it never go out?"“ (nur wenn row_b4_seen) → Affection fiona +1 (Asked about the candle)
- `tod_night` Auswahl
  - „Catch her eye, and shake your head, very slightly.“ → Notiz marit: „Finds silence hard to sit in; she held one for Fiona anyway.“; Affection marit +2 (Helped me hold the quiet)
  - „Give her a small nod. Let her fill it.“ → Haltung fiona→marit +1 (Filled the silence after her secret kindly); Notiz marit: „Filled the silence after Fiona's secret, kindly, and quietly.“; Affection marit +1 (Let me say it kindly)
- `tod_night` Auswahl
  - „Push your own jam jar an inch toward hers, and say nothing.“ → Affection fiona +2 (Said nothing, kindly)
  - „"Thank you. That was the best one tonight."“ → Affection fiona +2 (Thanked me plainly)
  - „"My aunt leaves the laundromat light on when I'm out. Same thing, I think."“ (nur wenn fiona_knows_laundromat) → 12 Anwesende bezeugen rowan_x_laundromat_light („His aunt leaves the laundromat light on when he is out.“), rowan_x_aunt_dee („He was raised by his Aunt Dee above her laundromat.“); Affection fiona +2 (Kept lit for, too)
  - „"So you do say 'Mom'."“ (nur wenn fiona_slip) → Affection fiona -1 (Teased the voice)
- `tod_turn` Auswahl [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn nicht $tod_pick…]
  - „"Somebody just asked."“ → Affection sammy +2 (Asked, and noticed)
  - „"It's a good coat."“ → Rowan erfährt sammy_like_4 („Compliments on the coat“); Affection sammy +1 (Liked the coat)
- `tod_turn` Auswahl [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn nicht $tod_pick…]
  - „Wait. Let him get there.“ → Rowan und 11 Anwesende bezeugen sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does …“); Haltung fiona→sammy +1 (Said he admires her, kindly meant); Affection sammy +1 (Waited for me); weiß von Beziehung sammy–fiona; +…
  - „"You don't have to say it. We can all see who you're not looking at."“ → Rowan und 11 Anwesende bezeugen sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does …“); Affection sammy -2 (Said it for me); +tod_pried_sammy
- `tod_turn` Auswahl [Option „Toward Sammy.“ › wenn !tod_asked_sammy && !tod_dared_sammy › wenn nicht $tod_pick…]
  - „"Why the coat? The real reason."“ → Rowan und 11 Anwesende bezeugen sammy_x_coat_reason („He wears the coat so that somebody will ask about him; at home you ha…“); Notiz sammy: „Wears the coat so that somebody will ask about him; at home you had to count him twice to…“
  - „"Who in this circle would you most like to be?"“
- … und 140 weitere Zeilen

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt branden_like_1 („Fire, volcanoes and anything that burns on the card table“) (`tod_night`)
- Haltung branden→baylee +1 (Spent the evening at cards with him) (`tod_night`)
- Notiz baylee: „Kept Branden busy at cards on the night of Fiona's Truth or Dare, and walked him back up …“ (`tod_night`)
- Notiz branden: „Was not allowed at Fiona's Truth or Dare night. Played cards with Baylee instead, and say…“ (`tod_night`)
- Rowan erfährt leona_x_overlooked („People tend to overlook her, and she says so mildly: they generally have to look for her.“) — wenn met_leona (`tod_night`)
- +tod_attended (`tod_night`)
- +tod_pippa_known — wenn met_pippa (`tod_night`)
- +tod_marit_known — wenn met_marit (`tod_night`)
- +tod_jessica_known — wenn met_jessica (`tod_night`)
- Rowan erfährt hedda_1 („She carries a megaphone and uses it at breakfast.“) (`tod_night`)
- Rowan und 10 Anwesende bezeugen sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and …“) (`tod_night`)
- Notiz sammy: „Copies Fiona down to the jam jar she keeps her candle in.“ (`tod_night`)
- Rowan und 10 Anwesende bezeugen sammy_x_fiona_jar („He keeps a black candle in a jam jar from the Commons kitchen, the sa…“) (`tod_night`)
- lernt sammy kennen (Sammy Counts) (`tod_night`)
- Rowan und 9 Anwesende bezeugen sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on…“) — wenn !!(sf_shadow_went || sf_shadow_teased || sf_shadow_told) (`tod_night`)
- lernt tobias kennen (Tobias Crowe) (`tod_night`)
- Notiz tobias: „Sits with his back to a wall, and counts the ways out of a place.“ (`tod_night`)
- Rowan und 10 Anwesende bezeugen tobias_x_counts_exits („He sits with his back to a wall and counts the ways out of a place.“) (`tod_night`)
- lernt freya kennen (Freya Nordlicht) (`tod_night`)
- lernt hedda kennen (Hedda Njord) (`tod_night`)
- 11 Anwesende bezeugen rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it i…“) — wenn TOD_FS(s) && freya_open_secret (`tod_night`)
- hedda erfährt von Rowan rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it is casual.“) — wenn TOD_FS(s) && !freya_open_secret (`tod_night`)
- Notiz hedda: „Seems to know more about Freya and Rowan than she says.“ — wenn TOD_FS(s) && !freya_open_secret (`tod_night`)
- 11 Anwesende bezeugen rowan_x_freya_porch („He spends evenings on Freya's porch.“) — wenn !TOD_FS(s) && !TOD_FN(s) && freya_kissed (`tod_night`)
- 11 Anwesende bezeugen rowan_x_declined_freya („He turned Freya down, kindly, and they stayed friends.“) — wenn !TOD_FS(s) && (freya_declined || freya_friends) (`tod_night`)
- Rowan und 10 Anwesende bezeugen fiona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Leona.“) (`tod_night`)
- Rowan und 10 Anwesende bezeugen leona_x_first_name („She goes by her first name and prefers it.“) (`tod_night`)
- lernt maisie kennen (Maisie Voltage) (`tod_night`)
- lernt leona kennen (Leona) (`tod_night`)
- Rowan und 10 Anwesende bezeugen maisie_x_burned_curtains („She has set fire to Fiona's curtains twice.“) (`tod_night`)
- Notiz maisie: „Has set fire to Fiona's curtains twice.“ (`tod_night`)
- weiß von Beziehung maisie–fiona (`tod_night`)
- +rel_maisie_fiona (`tod_night`)
- Rowan und 11 Anwesende bezeugen inya_x_dorm („She lives in Bungalow 3 in the Commons, with Livvie and Rana.“) (`tod_night`)
- lernt inya kennen (Inya Bell) (`tod_night`)
- Rowan und 11 Anwesende bezeugen inya_x_never_backs_down („Once a challenge has been made in front of people, she will not walk …“) (`tod_night`)
- Notiz inya: „Announced at Fiona's fire that she would not pass on anything all night: 'Rule two's a do…“ (`tod_night`)
- Rowan und 10 Anwesende bezeugen jessica_like_1 („Being formally invited: a time, a place, a plan“) (`tod_night`)
- lernt jessica kennen (Jessica Montclair) (`tod_night`)
- Rowan und 10 Anwesende bezeugen jessica_6 („Every piece of jewelry has a name and a story, and she tells them lik…“), jessica_x_brooch_agathe („Her jet brooch is called Agathe and 'has been to four funerals and en…“) (`tod_night`)
- Notiz jessica: „Her jet brooch is called Agathe, and 'has been to four funerals and enjoyed every one of …“ (`tod_night`)
- Rowan und 10 Anwesende bezeugen jessica_1 („She brought three caskets to the island and wears a different piece o…“) — wenn tod_jessica_known (`tod_night`)
- Notiz jessica: „Left her caskets in the Tower for Fiona's bonfire: the first evening she had gone anywher…“ — wenn tod_jessica_known (`tod_night`)
- lernt ashton kennen (Ashton Beaumont-Lyle) (`tod_night`)
- Rowan und 10 Anwesende bezeugen ashton_1 („He buys roses at the town boutique on account and has given one to ev…“) (`tod_night`)
- Rowan und 10 Anwesende bezeugen fiona_like_8 („Dead flowers, sincerely given“) (`tod_night`)
- Notiz ashton: „Kept a rose for two days on Rowan's advice, then gave it to Fiona.“ — wenn ashton_advised (`tod_night`)
- Rowan und 10 Anwesende bezeugen fiona_x_blackport_cards („She shares her name with the Fiona cards, the Princess of Blackport a…“) (`tod_night`)
- lernt pippa kennen (Pippa Lund) (`tod_night`)
- Rowan erfährt fiona_x_surnames („She calls people by their surnames; Pippa thinks it is her way of liking them.“) (`tod_night`)
- Rowan und 11 Anwesende bezeugen marit_x_dorm („She lives in Rare Hall.“) (`tod_night`)
- Rowan erfährt marit_x_staged_entrance („She stages her own entrances, down to waiting behind the rocks for her cue.“) (`tod_night`)
- Rowan erfährt marit_4 („She wears the enamel flame clips in her hair every day and has seven identical sets.“) (`tod_night`)
- lernt marit kennen (Marit Solberg) (`tod_night`)
- Haltung marit→fiona +1 (Saved her an entrance) (`tod_night`)
- Rowan und 11 Anwesende bezeugen marit_x_ashton_nemesis („She has declared Ashton her nemesis, apparently on the spot.“) (`tod_night`)
- Notiz marit: „Has declared Ashton her nemesis, apparently on the spot.“ (`tod_night`)
- weiß von Beziehung ashton–marit (`tod_night`)
- +rel_ashton_marit (`tod_night`)
- Rowan erfährt marit_x_sweet_on_rowan („She is sweeter on Rowan than her performance lets on.“) — wenn TOD_FS(s) && freya_open_secret (`tod_night`)
- … und 55 weitere

**Figuren (Anzahl Redezeilen):** fiona (107), freya (81), inya (74), marit (45), ashton (39), maisie (37), pippa (31), hedda (29), tobias (26), jessica (24), leona (24), sammy (24), branden (4), baylee (3), dmitri (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tod_attended` → `sleep` (täglich, „Schlafen und Aufwachen“), `tod_night_hook` (Tag 3, „Truth-or-Dare-Abend (Auslöser)“), Logik in 06-talk.js, Logik in 45-days.js, Logik in 93-talk-g5.js
- `tod_named_pippa` → `mn_pippa` (Tag 11, „Neben Pippa im Kino“), Freetime pippa, Logik in 42-truth-or-dare.js
- `tod_named_ashton` → Freetime ashton
- `tod_named_marit` → `mn_marit` (Tag 11, „Neben Marit im Kino“), Freetime marit
- `tod_named_inya` → Freetime inya
- `tod_kissed_freya` → Freetime freya
- `tod_kissed_pippa` → `mn_pippa` (Tag 11, „Neben Pippa im Kino“), Freetime pippa, Logik in 42-truth-or-dare.js
- `tod_kissed_marit` → `date_marit` (Tag 5, „Das Date mit Marit“), `mn_marit` (Tag 11, „Neben Marit im Kino“), Freetime marit
- `tod_kissed_inya` → `date_inya` (Tag 5, „Das Date mit Inya“), Freetime inya
- `tod_kissed_fiona` → `date_fiona` (Tag 5, „Das Date mit Fiona“), Freetime fiona
- `tod_marit_hushed` → Freetime marit, Logik in 42-truth-or-dare.js
- `tod_inya_final` → Freetime inya
- weiß `inya_dislike_1` („Being let win, or 'going easy'“) → `date_inya` (Tag 5, „Das Date mit Inya“)
- `inya_cocoa_owed` → `mixer_ask` (Tag 4–5, „Einladung zum Bonfire Mixer“), `date_inya` (Tag 5, „Das Date mit Inya“), Freetime inya
- weiß `inya_5` („She is afraid of deep water and has never told the pool crowd why she…“) → `date_inya` (Tag 5, „Das Date mit Inya“), `mn_inya` (Tag 11, „Neben Inya im Kino“)
- `tod_inya_sea` → `mn_inya` (Tag 11, „Neben Inya im Kino“), Freetime inya
- `tod_inya_draw` → `date_inya` (Tag 5, „Das Date mit Inya“), Freetime inya
- `tod_inya_tomorrow` → `mixer_ask` (Tag 4–5, „Einladung zum Bonfire Mixer“), `date_inya` (Tag 5, „Das Date mit Inya“), Freetime inya
- weiß `inya_3` („She keeps a tally of every loss in the back of a notebook, with one l…“) → `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“), Freetime inya
- `tod_sammy_asked_fiona` → `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), Freetime sammy
- `tod_asked_blackport` → Freetime fiona
- `tod_fiona_secret` → `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), `date_fiona` (Tag 5, „Das Date mit Fiona“), Freetime freya, Freetime hedda, Freetime maisie, Freetime fiona, +2
- `tod_asked_sammy` → Freetime sammy
- `tod_pried_sammy` → Freetime sammy
- `tod_dared_sammy` → Freetime sammy
- `tod_pried_freya` → Freetime freya
- `tod_dared_freya` → Freetime freya
- `tod_asked_hedda` → Freetime hedda
- `tod_pried_hedda` → Freetime hedda
- `tod_dared_hedda` → Freetime hedda
- `tod_asked_maisie` → Freetime maisie
- `tod_dared_maisie` → Freetime maisie
- `tod_asked_leona` → Freetime leona
- `tod_pried_leona` → Freetime leona
- `tod_dared_leona` → Freetime leona
- `tod_asked_tobias` → Freetime tobias
- `tod_pried_tobias` → Freetime tobias
- `tod_dared_tobias` → Freetime tobias
- `tod_asked_ashton` → Freetime ashton
- `tod_dared_ashton` → Freetime ashton
- … und 9 weitere
<!-- GEN:END -->
