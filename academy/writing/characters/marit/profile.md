---
id: marit
kind: profile
---

# Marit Solberg — Profil

> Grundlage: Bibel `cast.CAST.marit` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Marit ist die lauteste Person der Insel, und zwar mit Absicht: Sie macht aus jedem Ort eine Bühne (Poller, Torbogen, Koffer, Düne), aus jedem Menschen eine Rolle und aus jeder Niederlage einen „tragedy in three acts“. Das ist echt, sie liebt das Spektakel und ist gut darin, aber es trägt Last: Hinter der Lautstärke steht ein Haus, in dem es still geworden ist, und die Überzeugung, dass die Stille hereinkommt, sobald sie aufhört. Darum gibt es zwei Stimmen, die große für den letzten Rang und die kurze, trockene „ordinary voice“, die die Wahrheit sagt und sich sofort wieder versteckt. Was sie gewinnt, ist nicht Applaus, sondern jemand, der auf die leise Stimme antwortet und dableibt, wenn der Saal leer ist. Ihr Deck (Phoenix Encore) ist ihr Glaubensbekenntnis: Etwas, das zurückkommt, ist die einzige Siegbedingung, an die sie glaubt.

## Stimme
- **Zwei Register in einer Box.** Erst die große Zeile (Ausrufe, `**FETT**` für Lautstärke, `*kursiv*` für Betonung, Bühnenwörter), danach mit Erzähler-Marke „Ordinary:“ / „quick and ordinary“ / „The ordinary voice“ die kleine Korrektur: „"Ladies and gentlemen, the gate is OPEN!" … "It's always open. I just like saying it."“ (`91-ambient.js`). Die kleine Zeile ist kurz, schlicht, oft eine Selbstkorrektur oder ein Geständnis. Nicht jede Zeile braucht beide Hälften; etwa jede zweite bis dritte.
- **Je ernster, desto weniger Großbuchstaben.** In echten Momenten nur noch die leise Stimme: „No capitals at all.“ (`isle_marit`, nach verlorenem Placement), „"You came." The ordinary voice. "People say they'll come."“ (`date_marit_dune`). Danach kommt die Lautstärke oft „a beat too late“ zurück („"**ANYWAY!**"“, `talk_marit_post_placement`).
- **Theaterwortschatz** statt Vergleichen: act one/two, curtain, exeunt, the back row, the stalls, entrance, sequel, interval, critics, cameo, places. Sie besetzt alle („the Tragic Artist“, „the Raven“, „Dark Stranger“, „my nemesis“). Leicht nördlicher Tonfall in der Wortwahl („I shan't look“, „Darling.“), Rechtschreibung amerikanisch.
- **Sie gibt Zeilen zurück und nennt den Urheber:** „That's going in my notebook. With your name on it: I *credit*.“ (`chat_marit`). Gute Sätze anderer greift sie mit Dank auf, nie still.
- **Anrede für Rowan:** laut „Rowan Vance“ (Vor- und Nachname), als Rolle „BROODING STRANGER“ (nur mit `marit_cast_rowan`; die Titelrolle ihres Stücks „The Second Storm Cloud“, s. Kontinuität), „STORM-BRINGER“ (nach `flag_marit_game`), „PROTAGONIST“, öffentlich „the Wildcard“; selten „darling“ (nur in der großen Stimme). In der leisen Stimme schlicht „Rowan“ („Night, Rowan.“, `tod_night`).
- **Tic:** theatralischer Auftakt („**BEHOLD!**“, „**ALAS!**“), höchstens einmal je Szene, in den meisten gar nicht. Die Pool-Zeile „ALAS! … it builds up“ ist schon die Pointe dazu; nicht erklären.
- **Was sie NIE sagt:** „calm down“ zu irgendwem; etwas Zynisches über Dinge, die andere lieben; Spott über jemanden, der vor Publikum zittert; etwas Privates in der großen Stimme (Privates kommt nur leise). In Akt 1 nie den Tod ihres Bruders, nie „drowned“, nie Jonas' Namen vor der Freigabe (s. Geheimnisse). Sie bittet nie um Mitleid und sagt nie schlicht „I'm sad“; sie sagt „A bit.“
- **Länge:** große Zeilen dürfen voll sein, die leise Hälfte bleibt unter ~90 Zeichen. Ein Vergleich je Box höchstens, meist gar keiner; die Bühne ist ihr Bild, nicht „like a …“.

## Dialogproben
- Stranger, Begrüßung: "Rowan Vance! *Enter*, stage left! You've walked into the middle of a scene." Ordinary: "It's a good one. Stay for the end."
- Friendly, Begrüßung (mit `marit_cast_rowan`): "The **BROODING STRANGER**, on schedule!" Ordinary: "I was hoping you'd come this way. I didn't plan it. Much."
- Friend, Begrüßung: "There you are." The ordinary voice first, for once; then, catching up with herself: "I mean — *behold!*"
- Trusted, Begrüßung: "Hi." She leaves it there. "That's all. I wanted to say it at normal size."
- Ärger: "No. Don't 'Marit' me in that voice." Ordinary, and flat. "Say the actual thing, or don't."
- Ärger über Spott an Schwachen: "Laugh at the play all you like. Laugh at the girl who forgot her line and you're out of my theater. *Out.*"
- Verlegenheit: "I'm not blushing. It's the lighting." There is no lighting. "It's *ambient* lighting."
- Freude: "Nathan came to rehearsal! With a *notebook!* He wrote down the **BLOCKING!**" Ordinary: "Nobody's ever written down my blocking."
- Karten: "The Phoenix came on turn nine. *Nine!* I'd lost everything I loved by turn six." Ordinary: "That's the deck working. That's how it's meant to feel."
- Deck, auf „play something faster“: "Faster decks end faster." Ordinary: "I like a long last act. Somebody has to."
- Wenn Rowan von dem leeren Kissen weiß und nicht nachfragt: "You didn't ask about the cushion again." Ordinary, after a while. "Thank you. That's the whole review."
- Vor einem großen Auftritt Rowans (mit `marit_knows_stagefright`): "Front row, left of the aisle. Don't look for me before the first card. After that, look all you like."

## Geheimnisse
- **Jonas (tief, Bibel `secret`, `marit_9`).** Ein sechs Jahre älterer Bruder, das ganze Publikum ihrer Kindheit; er ertrank vor einem Trawler, als sie fünfzehn war. Auf der Insel weiß es niemand. Erzählt ist nur der Rand: Er spielte den Jungen in „The Sandwich of Destiny“ (`marit_x_brother`, `chat_marit`), das leere Kissen ist „for somebody who used to clap at everything I did … Not here.“ (`mn_dark_marit`, nur mit Nähe), und die Eltern „don't come to things anymore“ (`talk_marit_club_fair`, Fehlgriff-Zweig). **Freigabe:** Name „Jonas“ frühestens ab Trusted bzw. Romanzenstufe „Dating“ (`marit_9`), dann nur als Kindheitsanekdote in der Vergangenheit, ohne Erklärung. Dass er tot ist und wie, gehört `marit_e4` („Seat C-3“, Akt 2 nach Beginn der Ausgangssperre). In Akt 1 keine Trauerszene, kein „was“ mit Endgültigkeit, keine Anspielung aufs Meer als Gefahr.
- **Die tragende Fassade.** Dass sie aus Entschluss laut wurde, „because the house had gone silent“, sagt sie in Akt 1 nicht. Sichtbar ist nur die Wirkung (`marit_x_cant_stand_quiet`, `marit_x_silence_costs` sicher seit `tod_night`).
- **Seat C-3** im Little Theater, bei jeder Probe frei, offiziell „reserved for the critics“. Der Witz darf ab Friendly fallen (Rowan sieht den Zettel auf dem Sitz); keine Erklärung vor `marit_e4`.
- **Der Vater**, Fischer, der kaum redet (Bibel). Darf ab Friend als leichtes Detail kommen (neu, Vorschlag `marit_x_father_quiet`): "My dad says about four words a day. I say the rest. It's a system."
- **Der gewöhnliche Dienstag.** Niemand hat sie unbeobachtet gesehen; Rowan weiß höchstens „I make tea and I talk to it“ (`date_marit`, nur Romanzenroute). Ab Trusted darf er es erleben (eine Szene ohne Publikum, in der sie nichts ansagt).
- **Gefühle für Rowan** (`marit_x_sweet_on_rowan`): öffentlich als Bühnenflirt, privat vorsichtig. Romantik nur über ihren Strang (`romance_marit`), nicht beiläufig in Freetime.

## Wünsche und Ängste
- Will ein volles Haus und *einen* Menschen, der auch im leeren sitzt (`marit_want`). Konkret in Akt 1: dass jemand zu ihren Proben kommt (`marit_like_5`, offen), dass jemand auf die leise Stimme antwortet, ein Platz an Mamas Tafel (`marit_x_commons_supper`), die Abende ab sieben füllen („a SEASON“).
- Sie will gut sein, nicht nur laut: Ms. Laurents „better“ zählt mehr als Applaus; sie neidet Cas sein Timing und Santángel seine elf Wörter.
- Angst vor Stille, genauer: vor der Stille „after a door shuts“ (`talk_marit_bonfire`); gute Stille mit Menschen darin hält sie aus (`marit_x_shared_quiet`).
- Angst vor Versprechen, die nicht gehalten werden („People say they'll come.“) und davor, ohne Bühne nicht erkannt zu werden (`marit_8`). Kleinere Wunde: „too much“, Rekord vier Minuten.

## Stärken und Schwächen
- **Stärken:** großzügig zu anderen Darstellern (probt Victorias eine Zeile vierzigmal, wartet auf Cas' Stocken, liebt Walk-ins, „they haven't had time to be frightened“); stellt sich vor Leute, denen die Hände zittern; organisiert mühelos (elf von sechzehn Neuen); ehrlich in Notizen („No, you're right. It was 'gray as dishwater' first.“); mutig, wo es sie etwas kostet (die stille Minute).
- **Schwächen:** kann eine Pause kaum stehen lassen und rettet sich mit „ANYWAY!“; überrollt Stille Menschen (Sammy nahm ihr die Club-Fair-Ansage übel); dreht Kränkung in einen Bit, statt sie zu sagen; ist DIE schwächste Spielerin der Akademie (entschieden, Spielgestalter 9.12.2026; Placements 0–3, Platz 144; geheime Stärke in `50l-ladder.js` die niedrigste) und verliert viel und forciert gegen steinerne Gegner den Phoenix zu früh (Bibel `duel.tilt`); merkt nicht, wem Cas seine Zeilen aufsagt.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Er ist Publikum und Rolle. Volle Lautstärke, Ansagen, Termine („COMING SOON!“), höchstens eine leise Randbemerkung.
  - Bietet: eine Rolle, einen Hut, einen Platz „next to me“, ein Spiel mit Kommentar.
  - Sinnvolle Optionen: Rolle annehmen, nach dem Deck fragen, herausfordern, mitspielen (Zeile laut vorlesen).
- **Friendly (26–50):** Erkennt seinen Beitrag wieder („with your name on it“), prüft montags seinen Platz auf dem Sheet, lädt zu Proben ein (ohne Route noch nicht geschrieben: eine Probe von „The Second Storm Cloud“ als `marit_e1`).
  - Themen: Theater-Club, Top Deck, ihr Aufstieg auf der Ladder, Eloise, Ms. Laurent.
  - Neue Optionen: zur Probe kommen (`marit_e1`), ihr eine Zeile schenken, nach der stillen Minute fragen, Ehrlichkeit über ihr Spiel.
- **Friend (51–75):** Die leise Stimme kommt früher, manchmal zuerst. Sie bittet ihn, nach der Probe zu bleiben und Stühle zu stapeln; erzählt Kleines von zu Hause (Dorf, Hund, Vater, Moomin). Neckt ihn über seine Hände, aber nur, wenn er es selbst erzählt hat.
  - Neue Optionen: eine echte Frage stellen und den Witz abwarten (`marit_e2`), den Rest der „Sandwich of Destiny“ mit echtem Sandwich einfordern, ihr ehrlich sagen, wann sie zu laut war (ohne „too much“).
- **Trusted (76–100):** Sie lässt ihn einen gewöhnlichen Moment sehen: Tee, kein Ansagen, eine Minute Stille, die sie selbst vorschlägt. Bittet ihn, zu etwas zu kommen, und rechnet fest damit.
  - Neue Optionen: im leeren Theater sitzen, nach Seat C-3 fragen (Akt 1: sie weicht aus, „critics“, und bedankt sich fürs Nichtnachbohren), ein Versprechen geben, das sie ernst nimmt. Name „Jonas“ höchstens hier (s. Geheimnisse).
- **Romanzenroute** (`romance_marit`): öffentlich der volle Bühnenflirt, unter vier Augen leiser als bei jedem anderen. Nach `date_kiss_marit` ist der Bezugspunkt „the one that wasn't for the back row“. Auf der Route spielt Rowan wirklich mit: Probe im Little Theater (Tag 14–18) und Sonntagsmatinee (Tag 21), `42c-marit-play.js`; dort fragt sie vor dem Bühnenkuss ausdrücklich und nimmt eine Verbeugung ebenso gern. Nach `romance_declined_marit` bleibt sie freundlich und laut, hält aber ab und zu eine Armlänge Abstand und flirtet nicht mehr auf Rowan.

## Wissenstore
- `marit_x_brother` (+ `marit_x_saved_cushion`) → **weiß er es:** ab Friend darf sie Kindheitsszenen mit „my brother“ beiläufig erzählen (Vergangenheit, nur Spiel und Theater), ohne Erklärung; Rowans Nachfrage bekommt eine kurze, freundliche Tür zu. **Weiß er es nicht:** „somebody at home“ bleibt das Äußerste; kein Bruder in ihrem Mund.
- `marit_x_shared_quiet` (bzw. Flags `mn_marit_quiet`, `date_marit_quiet`) → **weiß er es:** sie kann selbst um Stille bitten („Do the thing. The quiet one.“) und erträgt sie neben ihm länger. **Nicht:** sie füllt jede Pause, auch neben ihm.
- `rowan_x_stage_fright` auf ihrer Seite (Flag `marit_knows_stagefright`) → **weiß sie es:** sie stellt sich zwischen ihn und Zuschauer, bietet vor Freshman Cup und Arena „one face“ an, macht nie einen Witz über seine Hände. **Nicht:** sie hält ihn für kühl und neckt ihn als „brooding“.
- `marit_x_sandwich_destiny` → **weiß er es:** offene Schuld „the rest, on land, with a real sandwich“; einlösbar ab Friend. **Nicht:** sie kann ihr Lieblingsstück noch als Neuigkeit anbieten.
- „too much“ gesagt (`rowan_x_marit_too_much` bzw. Flag `mn_marit_toomuch`, Freetime-Option −2) → sie spielt sich bei ihm eine Weile auf „half“ herunter und kündigt das an („This is me at half, for you.“), bis er zweimal mitspielt; nie Vorwurf.

## Kontinuität
- **Schon erzählt, nie wiederholen** (Tag 1, `meet_marit`):
  - Fähre: Poller, Möwen „a dreadful house“, „gray as a forgotten promise“, BROODING STRANGER/„underdressed“, Theatergruppe bei Sonnenaufgang mit „one gull, on probation“, „too much“-Rekord vier Minuten (Rowan hält fünf).
  - `chat_marit`: die Besetzung „WITHOUT CONSENT“ als BROODING STRANGER in ihrem eigenen Stück „The Second Storm Cloud“ (Flag `marit_cast_rowan`), „He has a *look*“; oder Rowans höfliches Nein („I'd rather watch“, nur `chat_marit_3`): „The part will keep.“
  - `chat_marit`: „stand next to me … Nobody looks at the person next to me“, 400 Einwohner, der Hund, der weinte, „The Sandwich of Destiny“ (mit zwölf, neun Minuten; der Rest ist geschuldet „with a real sandwich“), der Bruder spielte den Jungen.
  - Spiel am Poller: „a very quiet kind of thunder“, 14 Smug Coins im Blazer gesammelt.
  - `isle_marit`: Schallprobe im Vorhof von Rare Hall, Koffer als Bühne, Suppe für Eloise, „dark at seven, all year, like a shop“, „a SEASON“.
- **Freetime Woche 1–2:**
  - Placements 0–3 (Noor, Mikoto, Rafa mit Keks), Platz 144, Woche 2: Platz 129 (`talk_marit_post_placement`, `_day2`, `_week2`)
  - Ms. Laurents stille Minute, „better“ (`_classes`)
  - Club Fair: Auditions Donnerstag, elf von sechzehn, Eloises schiefes Banner (`_club_fair`)
  - Laterne die Düne hinunter, zweimal hingefallen (`_bonfire`, `date_marit_dune`)
  - Madame Oru: „a lamp in a room with too many windows“, Laterne gekauft, „every second Saturday“ (`_town`, `nm_far_end`)
  - schwarzer Badeanzug mit Clips, Pippas vierzig Bilder (`_beach`)
  - Top Deck „camera on me twice“, „pure Utena shadow-play“, elf Reaktionen, „we were all trees“ (`_week2`).
- **Truth or Dare** (`tod_night`):
  - auf Ashtons Dare eine Minute still, „Don't do that to me again“ (`tod_marit_hushed`)
  - Ashton „nemesis“ mit Todesszene
  - Fiona „saved me an entrance“
  - der Krabben-Ablenker für Rowan, wenn er von seinen Händen erzählt.
- **Date** (nur Route, Tag 5): elf Proben, eine Zeile (`s.vars.marit_line`), „I make tea and I talk to it“, Tanz in der Stille, Bühnenkuss und zweiter Kuss (`date_marit`, `date_dance_marit`, `date_after_marit`).
- **Kino** (Tag 11): zwei Kissen, eins „Saved“, „Pirates are research“, Kopf an der Schulter (`mn_p_marit`, `mn_dark_marit`).
- **Das Stück „The Second Storm Cloud“** (Spielgestalter 9.12.2026, eine Fassung für Code, Bibel und Akte): Marits eigenes Stück, „a doomed romance of the far north, in one act. By M. Solberg“, das erste ihrer Drama Society (die Phoenix Revue ist das spätere große Programm). Ein Dorf oben auf der Karte in der letzten Woche vor der Dunkelheit; die erste Sturmwolke bringt den Winter, die zweite den BROODING STRANGER, den das Dorf darum „the second storm cloud“ nennt (Titelrolle, Rowan). Marit ist das Lantern Girl, das das Licht auf dem Hügel hütet und nie richtig angesehen wurde; Cas ist Herold, Dorf, Wetter und Souffleur (Blechtafel als Donner). Szene drei: eine Kartenpartie bei Laternenlicht mit gestapelten Decks; am Ende geht der Stranger mit der letzten Kutsche über den Pass vor dem Schnee und hat genau eine Zeile. Kein Meer, keine Boote (Jonas).
  - **Probe** (nur Route, `marit_rehearsal`, Tag 14–18): Sammy als „Berater“ fürs Brüten, „The back row can't see longing from over there“, Marits Ladder-Zeile gegen Rowans (gut: „I've written it true“; schlecht: er gewinnt „by a gust of wind“), Rowans Zeile (`s.vars.marit_storm_line`: „I'll be back when the road opens.“ / „I only came in out of the rain.“ / „Keep the light on.“), Kuss oder Verbeugung (`s.vars.marit_storm_kiss` 1/2), danach Stühle und eine echte Frage („everything good happens in the last week before the dark“). Flag `marit_reh_done`; „Not today“ verschiebt (`s.vars.marit_reh_skip`).
  - **Matinee** (nur Route, `marit_matinee`, Sonntag Tag 21, mittags): sieben Zuschauer (Nathan mit Notizbuch, Pippa, Eloise, Noor, Victoria, Sammy, Ms. Laurent), Rowans zitternde Hände als Marits Improvisation („nobody has ever looked at him like THIS“), Jacke um ihre Schultern, er lässt sie im eigenen Stück gewinnen oder verpasst absichtlich die Kutsche („It's a *comedy* now!“), Kuss nach Frage („Not a stage one?“) oder Verbeugung; beim zweiten Vorhang überlässt sie ihm die Bühne allein. Ms. Laurent: „That's the first thing you've done on that stage I couldn't have taught you.“ Danach „Full house“ zu den leeren Sitzen. Flag `marit_matinee_done`; verpasst: Cas las den Stranger (`marit_matinee_missed`).
- **Feste Details:**
  - Rare Hall 201 (Ecke, Fenster zum Meer, Eloise lässt es offen)
  - Commentary track, Casting One (sie ist „color“, Cas „play-by-play“)
  - Ms. Laurent (Voice and Stage Presence, Little Theater)
  - Proben im Little Theater, der Tee dort ist schlecht (Rafa)
  - morgens Aufwärmen am Torbogen
  - sieben identische Clip-Sets
  - Teobalt reparierte ihren Fensterladen.
- **Flags, auf die Text reagieren MUSS:** `marit_cast_rowan` (Rolle), `flag_marit_game` (Storm-Bringer), `marit_knows_stagefright`, `tod_named_marit`/`tod_kissed_marit`/`tod_marit_turn_warm`, `tod_marit_hushed`, `romance_marit` bzw. `romance_declined_marit`, `date_kiss_marit`, `date_marit_quiet`, `mn_marit_toomuch`, `mn_marit_shoulder`, `marit_reh_done`, `marit_matinee_done` bzw. `marit_matinee_missed`.
- **Gesetzt, aber nirgends gelesen (Anknüpfungspunkte):** `talk_marit_maybe` (Club Fair „maybe“: eine spätere Probe kann den „maybe in very large letters“ einlösen), `marit_gave_coins`/`marit_collection_returned`, `chal_marit_no`, `deck_skipped_marit`, `bf_danced_marit`, `mn_marit_shoulder`, `rel_ashton_marit`, `rel_eloise_marit`, `romance_marit`, `romance_declined_marit`.
- Ohne Route: erste Probe der Society (`marit_open_rehearsal`, Tag 9–13) mit Rowan als Stranger oder Publikum (hintere Reihe, nie Reihe C). Nach dem Mixer: „Act Three got a standing ovation … From me. Sitting down.“; Route: „LEADING MAN“; abgelehnt: „The critics were divided!“
- **Quest „Name a Set“ (Mikoto):** Lieblingskarte Harpyformer Choir („nobody in it is the lead“), Vorschlag „Behold: Everyone.“ (`marit_x_set_choir`).

## Beziehungen
- **Eloise** (Zimmer 201): Marit bringt ihr Suppe, schließt nie das Fenster, hat sie als „Tragic Artist“ besetzt; Eloise hat Marit neunmal gemalt und malte statt Mitgliedschaft das Theater-Banner. Marit spricht über sie immer zärtlich, nie über ihre Vergesslichkeit als Witz.
- **Noor:** schlug sie in Runde 1 („ruled on my opening while beating me with it“); Marit hat sie zur „stern confidante“ ernannt und holt sich nummerierte Gutachten ab.
- **Cas:** ihr Herald und Rivale um Timing; sie wartet, wenn er an einem Wort hängt, und merkt nicht, für wen er seine Zeilen sagt. Nie verraten.
- **Ashton** (Nemesis, Todesszene; in einem Zweig gesteht sie, sein Deck zu bewundern), **Fiona** („the Raven“, Presence ohne Projection), **Sammy** (Dark Stranger; die Club-Fair-Ansage hat ihn gekränkt, die Rolle versöhnt), **Victoria** (eine Zeile, vierzig Proben), **Pippa** (Fotografin über den Flur), **Mikoto** („apologized all the way to my Hero“), **Teobalt** (Fensterladen; sie kommentiert morgens seine Schwimmstunden), **Nathan** (ihr lautester Fan).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **weiblich (she/her)** · CM · rare R201 · Deck „Phoenix Encore (Cute, Cute Phoenix)“ · romanceable

### Auftritte in erzählten Szenen (36)

- Tag 1 08:00 · `meet_marit` (character/optional, 117 Zeilen) — Auf einem Poller am Heck rezitiert Marit Solberg mit unsichtbarem Schwert für die Möwen, begrüßt Rowan als „AUDIENCE!“ und „BROODING STRANGER“, gründet für ihn…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 8 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 10:40 · `ferry_docks` (spine/mandatory, 3 Zeilen) — Kapitän Stroud zählt alle von Bord, Rowan betritt den Steg und lernt Cati von der Post kennen. Auf dem Quad begrüßt Kanzlerin Vicar den Jahrgang, Octavia Sterl…
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 3 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 14:40 · `pl_r2_watch` (spine/optional, 3 Zeilen) — Zuschau- und Danach-Szenen für alle Tische der Runde 2.
- Tag 2 09:00 · `or_hall` (spine/mandatory, 3 Zeilen) — Rowan wählt einen Platz (bei den Commons, vorn an der Grube, am Gang bei Fiona oder hinten) und erlebt die Orientation in fünf Teilen:
- Tag 2 · `rl_teammates` (spine/optional, 3 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 3 21:45 · `tod_night` (side/mandatory, 45 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 4 11:15 · `lunch_4_tables` (frame/branch, 6 Zeilen) — Bei Nathan und Baylee wird die Feuerregel geprüft: Hat Rowan am Vortag „alles“ versprochen, fordert Nathan es ein. Bei der Kandidatin aus Truth or Dare (oder o…
- Tag 4–5 12:00 · `mixer_ask` (side/branch, 8 Zeilen) — Die Kandidatin aus Truth or Dare sucht Rowan selbst auf und fragt ihn, ob er mit ihr zum Bonfire Mixer am Freitag geht. Sagt er ja, ist die Route für Akt 1 fes…
- Tag 4–5 12:00 · `tf_advice` (side/optional, 3 Zeilen) — Mittags auf dem Quad bittet Teobalt Rowan um vier Minuten für ein „logistisches Problem“: Er hat gemerkt, dass er Freddie mag, und einen Plan für ein zufällige…
- Tag 5 11:15 · `lunch_5_tables` (frame/branch, 6 Zeilen) — Bei Nathan und Baylee geht es um die Hausaufgabe (eine Karte fragen, warum man sie liebt) und um Baylees Unbehagen am Wasser. Bei der Partnerin des Mixers (ode…
- Tag 5 14:30 · `date_marit` (side/branch, 23 Zeilen) — Marit holt Rowan zur Probe ins leere Little Theater: Ihr gemeinsamer Auftritt die Düne hinunter wird elfmal geprobt, Rowan bekommt eine Zeile. Beim ersten Tanz…
- Tag 5 19:10 · `date_marit_dune` (side/branch, 3 Zeilen) — In der Dämmerung kommt Marit mit Laterne und Umhang zu Rowan – einen Augenblick lang sieht sie verängstigt aus, weil sie nicht sicher war, ob er kommt. Dann st…
- Tag 6 20:00 · `nm_far_end` (spine/skippable, 3 Zeilen) — Am hinteren Ende des Hofs steht Madame Orus violette Markise mit Sternen. Ed kommt strahlend heraus, Marit nach zehn stillen Sekunden, Cas traut sich nicht hin…
- Tag 8–78 08:00 · `q_mikoto_asks` (side/optional, 3 Zeilen) — Solange Stufe 1 läuft, kann Rowan dreizehn Leute fragen, jeweils als Gesprächsoption bei der Figur („Two questions, for Mikoto“): welche Karte sie lieben und w…
- Tag 9–13 15:00 · `marit_open_rehearsal` (side/optional, 14 Zeilen) — Die erste Probe von „The Second Storm Cloud“ ohne Romance-Route (Bibel marit_e1). Hat Rowan die Rolle angenommen, spielt er den Stranger; sonst sitzt er in der…
- Tag 11–90 15:00 · `q_victoria_askers` (side/skippable, 5 Zeilen) — Nathan, Marit und Ravi kommen an je einem Tag an Victorias Bank und fragen nach der Schwester. Rowan kann sie abfangen, bevor die Frage ganz gestellt ist; sons…
- Tag 11 19:30 · `mn_marit` (character/branch, 20 Zeilen) — Marit hat vorn unter der Leinwand zwei Kissen ausgelegt und hält eines leer. Sitzt Rowan neben ihr, erträgt sie nach dem Kissentreffer die Stille kaum: Er flüs…
- Tag 11 20:00 · `mn_film` (spine/skippable, 5 Zeilen) — Licht aus: ein schwarz-weißer Piratenfilm mit Modellschiff. Marit kommentiert, bis ein Kissen sie trifft (von Rowan oder von Inya), die Rolle springt und Bex b…
- Tag 12 07:45 · `sf_defend` (side/optional, 3 Zeilen) — Vor dem Ladder Board auf dem Quad spottet Gideon Pryce über „the cove's witch“ und ihren „apprentice“. Je nachdem, ob Rowan einschreitet, Sammy Raum lässt oder…
- Tag 14–18 15:00 · `marit_rehearsal` (side/optional, 40 Zeilen) — Marit holt Rowan zur Probe ins Little Theater: Er ist der Brooding Stranger in ihrem Stück „The Second Storm Cloud“. Cas spielt den Herold, Sammy „berät“, Rowa…
- Tag 21 11:15 · `marit_matinee` (side/mandatory, 28 Zeilen) — Sonntagsvorstellung von „The Second Storm Cloud“ vor sieben Zuschauern. Marit überspielt Rowans zitternde Hände; er kann ihr die Jacke geben, sie gewinnen lass…
- Tag 21–25 13:30 · `marit_matinee_missed` (side/optional, 5 Zeilen) — Rowan hat die Matinee verpasst. Cas hat den Stranger vom Blatt gelesen; Marit sagt es ihm in der großen Stimme und meint es in der kleinen.
- Kurzauftritte (1–2 Zeilen): `pl_r3_watch`, `or_lunch_tables`, `or_tour_rare_tower_talks`, `lore1_frame`, `sf_shadow`, `pick_5`, `end_5`, `bf_crowd`, `bf_dance`, `tf_choice`, `tf_coda`, `lilia_gossip`

### Kennenlernen (`met_marit`)

- **Sicher** kennengelernt in: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Marit Solberg **nie wieder vor**.
- Möglich auch in: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“), `mn_marit` (Tag 11, „Neben Marit im Kino“), `mn_film` (Tag 11, „Der Piratenfilm“), Freetime marit, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Marit Solberg erfahren kann (70 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `marit_habit` [habit] a theatrical exclamation ('Behold!', 'Alas!') to launch a turn — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [über isle_marit › wenn nicht isle_marit_done › Option „Challenge Marit to a due…]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; +2
- `marit_x_anime` [hobby] She grew up on Moomin and one season of Sailor Moon during a two-month night, and will perform both transformation sequences on request. — **offen**
- `marit_x_ashton_nemesis` [relation] She has declared Ashton her nemesis, apparently on the spot. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `marit_x_brother` [family, tief] She has a brother; the one monologue she wrote with him is her favorite. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
- `marit_x_calls_fiona_raven` [habit] She calls Fiona 'the Raven'. — *möglich*: `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“)
- `marit_x_commentary_track` [history] She is on the Commentary track. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“); `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]
- `marit_x_commentates_lessons` [habit] She comes down to the Commons cove at dawn to commentate Teobalt's swimming lessons. — *möglich*: `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn tf_together]
- `marit_x_declaims` [habit] She recites and declaims aloud to anything, gulls and ferries included. — *möglich*: `stern_first` (Tag 1, „Erster Gang zum Achterdeck“); `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(met_marit)]; `mn_film` (Tag 11, „Der Piratenfilm“) [wenn nicht !!mn_late]
- `marit_x_dorm` [history] She lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `tf_advice` (Tag 4–5, „Plan für einen Zufall“)
- `marit_x_named_at_tod` [relation] She has thought all day about Rowan saying her name at Truth or Dare, and will not say what she thought. — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_roommate_eloise` [relation] She rooms with Eloise Lafayette in Rare Hall 201, has cast her as the Tragic Artist and brings her soup. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_rooms_with_eloise` [relation] She shares Rare Hall 201 with Eloise Lafayette, who painted the theater banner for her. — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_sandwich_destiny` [history] Her favorite piece is 'The Sandwich of Destiny', a nine-minute monologue she wrote at twelve. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
- `marit_x_saved_cushion` [habit] At movie night she keeps the cushion beside her empty, 'saved', and will not say for whom. — *möglich*: `mn_marit` (Tag 11, „Neben Marit im Kino“) [wenn nicht SEAT(s) === "marit" › Option „"Whose is the other cushion?"“ › wenn …]; `mn_marit` (Tag 11, „Neben Marit im Kino“) [wenn nicht !!mn_marit_toomuch › Option „"Who's the cushion for?"“ › wenn !mn_ma…]
- `marit_x_silent_minute` [skill] In Voice and Stage Presence she stood the silent minute on stage like a statue that has been told a secret. — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_staged_entrance` [habit] She stages her own entrances, down to waiting behind the rocks for her cue. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `marit_x_storm_cloud_play` [hobby] Her own play, the first of her drama society, is 'The Second Storm Cloud', a doomed romance of the far north in one act. The Brooding Stranger, whom the village calls the second storm cloud, is its lead; she cast Rowan in it on the ferry. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]; `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“); `marit_matinee` (Tag 21, „Die Matinee“) [wenn !f(s)]; `marit_open_rehearsal` (Tag 9–13, „Offene Probe der Drama Society“)
- `marit_x_sunsets` [habit] She comes down to the Commons beach for every sunset; she has decided. — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_sweet_on_rowan` [relation, tief] She is sweeter on Rowan than her performance lets on. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn TOD_FS(s) && freya_open_secret]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn nicht…]
- `marit_x_theater_kid` [history] She is on the commentary track and calls herself a 'theater kid extraordinaire'. — *möglich*: `mn_marit` (Tag 11, „Neben Marit im Kino“) [wenn nicht !!mn_marit_seen]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn !(s.flag…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_tod_kiss_nice` [relation] She said plainly, without a bit, that the kiss at Truth or Dare was nice. — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_1` [trait] She narrates her own duels aloud, with voices for each Creature. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn $tod_…]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [über isle_marit › wenn nicht isle_marit_done › Option „Challenge Marit to a due…]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; +2
- `marit_2` [trait] She has already founded a drama society and cast people who did not audition. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn nicht…]; `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“); +2
- `marit_3` [trait] She is from a town of four hundred people at the top of the map and was every part in every school play. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
- `marit_4` [trait] She wears the enamel flame clips in her hair every day and has seven identical sets. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“); `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“); Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_5` [trait] Her win condition takes the whole game to arrive and she has never once switched to something faster. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [Option „"It takes the whole game to arrive. Don't you ever want something faste…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_6` [trait] She keeps a notebook of other people's best lines and credits them when she reuses them. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › Option „"Fill it with a show. Seven o'clock, every…]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › Option „Carry the other end of the trunk up the st…]; `mn_film` (Tag 11, „Der Piratenfilm“) [wenn nicht !!mn_late › Option „Feed her a line: "And the parrot is the real cap…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_7` [trait] Winter darkness back home lasts two months, and she taught herself to be loud to get through it. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]; `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“) [Option „"Why does it have to be doomed?"“]
- `marit_8` [trait] Offstage and alone, she is very quiet and a little afraid that nobody would recognize her like that. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let you.“ › we…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn nicht…]
- `marit_9` [trait] Her older brother Jonas used to be the audience for everything; she still looks for his seat. — **offen**
- `marit_x_loud` [trait] She is very loud. — **offen**
- `marit_x_real_voice` [trait] Under the big stage voice she has a quick, wry ordinary one, which she rarely lets out. — *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]; `mn_marit` (Tag 11, „Neben Marit im Kino“) [wenn nicht KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("ma…]; `mn_marit` (Tag 11, „Neben Marit im Kino“) [wenn KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("marit")(…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_deck_reading` [event] She had her deck read at the Night Market and was delighted that it was 'tragically vague'. — *möglich*: `nm_far_end` (Tag 6, „Madame Orus violettes Zelt“); Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime pippa [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_lantern_entrance` [event] She made an entrance down the dunes with a lantern at the Bonfire Mixer, and had Cas describe it back to her twice. — *möglich*: `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“) [wenn !(s.flags || {})[k]]; `date_marit_dune` (Tag 5, „Der Auftritt auf der Düne“); Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_matinee` [event] She put on 'The Second Storm Cloud' as a Sunday matinee in the Little Theater, the day after the Freshman Cup, for seven people, and played the Lantern Girl opposite Rowan's Brooding Stranger. — **sicher**: `marit_matinee` (Tag 21, „Die Matinee“)
- `marit_x_movie_narrates` [event] At the first Movie Night she narrated the pirate film to the room until somebody silenced her with a cushion. — *möglich*: `mn_film` (Tag 11, „Der Piratenfilm“) [wenn nicht !!mn_late]
- `marit_x_placement` [event] She went 0–3 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_final` (Tag 1, „Rangkarten“) [wenn PW(s) === 0]; Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime rafa [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; +2
- `marit_x_placement_r1` [event] She lost to Noor in her first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_placement_r2` [event] She lost to Mikoto in her second placement game. — *möglich*: `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_theater_recruiter` [event] She recruited for the theater club from a trunk at the Club Fair: eleven of its sixteen new members are hers. — *möglich*: `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“); Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime victoria [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_tod_silence` [event] At Fiona's Truth or Dare she kept a whole minute of silence on Ashton's dare; she hated every second and is proud of every second. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_top_deck_react` [event] Bex let her sit in the audience of The Top Deck's season premiere on the ninth to 'react'; they put a camera on her twice. — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_ashton_villain` [opinion] She casts Ashton as the villain of her shows and has written him a death scene. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn nicht…]
- `marit_x_casts_rowan_lead` [opinion] She would cast Rowan as her leading man. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn nicht…]
- `marit_x_set_choir` [opinion] Her favorite card is Harpyformer Choir, 'a chorus: nobody in it is the lead'. Her name for a set that thanks everybody: 'Behold: Everyone.' (colon optional). — *möglich*: `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“)
- `marit_want` [want, tief] A full house, and one person who will also sit with her when the house is empty. — **offen**
- `marit_x_commons_supper` [want] She would love to be invited to Mama Odalys's table in the Commons. — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_fear` [fear, tief] Silence — the kind that came into the house after Jonas. — **offen**
- `marit_x_cant_stand_quiet` [fear, tief] She narrates everything because she cannot stand the quiet. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]; `mn_marit` (Tag 11, „Neben Marit im Kino“); Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_long_evenings` [fear, tief] Darkness at seven all year round unsettles her: she does not know what to do with that much evening. — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_quiet_afterward` [fear, tief] She did not mind losing her placements; she minded the quiet afterward, when they wrote down the result and nobody said anything. — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_x_silence_costs` [fear, tief] Being made to keep silent frightens her; a quiet minute costs her far more than it should. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `marit_like_1` [like] Playing along with a bit, fully — *möglich*: `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“) [Option „Brood. Chin down, collar up, a long look at the village.“]; `mn_film` (Tag 11, „Der Piratenfilm“) [wenn nicht !!mn_late › Option „Throw a cushion at her.“]
- `marit_like_2` [like] Being given a good line (and credit) — *möglich*: `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“); `mn_film` (Tag 11, „Der Piratenfilm“) [wenn nicht !!mn_late › Option „Feed her a line: "And the parrot is the real cap…]
- `marit_like_3` [like] Grand gestures, however cheap — *möglich*: Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_like_4` [like] Being asked what she is like when nobody is watching — gently — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn nicht…]
- `marit_like_5` [like] Turning up to her rehearsals — *möglich*: `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“)
- `marit_like_6` [like] People who are kind to the shy ones in her cast — **offen**
- `marit_like_7` [like] Storms, bonfires, fireworks — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_like_8` [like] Applause — **sicher**: `marit_matinee` (Tag 21, „Die Matinee“)
- `marit_x_shared_quiet` [like] She can bear quiet if somebody shares it without filling it: "Quiet's easier with people in it." — *möglich*: `mn_marit` (Tag 11, „Neben Marit im Kino“) [wenn nicht KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("ma…]; `mn_marit` (Tag 11, „Neben Marit im Kino“) [wenn KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("marit")(…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_dislike_1` [dislike] 'Calm down' and 'you're too much' — *möglich*: `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit › Option „"Is all this a hobby, or a calling? You're very …]; `mn_film` (Tag 11, „Der Piratenfilm“) [wenn nicht !!mn_late › Option „"Shh."“]; `mn_marit` (Tag 11, „Neben Marit im Kino“) [wenn nicht KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("ma…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_dislike_2` [dislike] Being upstaged meanly — **offen**
- `marit_dislike_3` [dislike] Cynicism about things people love — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_dislike_4` [dislike] Being ignored — *möglich*: Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_dislike_5` [dislike] Dead silences at a meal — **offen**
- `marit_dislike_6` [dislike] Anyone mocking a nervous performer — **offen**
- `marit_dislike_7` [dislike] Promises to come that are not kept — *möglich*: `marit_matinee_missed` (Tag 21–25, „Die verpasste Matinee“); Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `marit_secret` [secret, tief] Marit grew up in the far-northern back of beyond, two months of polar night a year, with a fisherman father who does not talk and a brother, Jonas, six years older, who was her entire audience: he clapped for every living-room play. Jonas drowned off a trawler when she was fifteen. She did not get quieter; she got louder, deliberately, as a decision, because the house had gone silent and somebody had to fill it. The persona is not fake — she genuinely adores spectacle and is very good at it — but it is load-bearing. Her wound: she believes that if she stops performing, the silence gets in. Her contradiction: the most extroverted person on the island has never let anyone see her on an ordinary Tuesday. The Cute Phoenix is not a joke to her; a thing that comes back is the only win condition she believes in. Private joke: she keeps seat C-3 in the theater empty at every rehearsal and tells people it is 'reserved for the critics'.
She flirts first, fast and as a production — declarations, nicknames, a staged 'arc' — and is completely thrown when someone answers the quiet voice instead of the loud one. Her route is about being allowed an interval.
{H=marit?IN A MARIT RUN (the Visitor wears her from Day 27, HOSTS.marit) this dark turn is not hers to play: the copy runs the Night of Masks to the minute, plays the pageant word-perfect and proposes no game to anyone (it never plays where Rowan can see); the masked question in the theater notes (places) is asked of nobody. Under curfew it keeps the drama society going exactly as she would have, doors locked, every rehearsal on time. Her silence belongs to her return (marit_e4/e5 rest, HOSTS._common.standing).|Dark turn: she adores the Night of Masks (Day 54) and organizes half of it; '{H}' is fascinated by her that night ('you are several people; how?') and she, flattered and teasing, nearly lets a playful quarrel with it turn into a formal challenge (it plays for memories, and says so) — a real danger point Rowan can interrupt. Once the curfew comes she does the bravest thing she knows: she keeps the drama society going under curfew, in the theater, with the doors locked, because frightened people need somewhere to be loud. If someone she loves is taken she stops performing entirely for a while, and that silence should frighten everyone who knows her.} — **offen**
- `marit_deck` [deck] Plays Phoenix Encore (Cute, Cute Phoenix). — **offen**

### Was Marit Solberg über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_stage_fright` He dreads playing, or even walking, with a lot of people watching him. — `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit › Option „"What kind of arc? I'd like to know wh…]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_ma…]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit › Option „"What kind of arc? I'd like to know wh…]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“); `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_ma…]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [Option „"Was I shaking? With all of them watching?"“]; +4
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“)
- `rowan_deck` Plays Gather That Storm!. — `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“)
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn marit_knows_stagefright && placemen…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `rowan_x_fiona_candle` On the ferry he kept Fiona's candle alight for her in a high wind. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn fiona_ferry_candle]
- `rowan_x_tod_thought_freya` At Fiona's Truth or Dare he said Freya was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_pippa` At Fiona's Truth or Dare he said Pippa was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Pippa."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_fiona` At Fiona's Truth or Dare he said Fiona was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Fiona."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_ashton` At Fiona's Truth or Dare he named Ashton, dryly, as the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Ashton. Somebody ought to."“ › wenn TOD_…]
- `rowan_x_tod_thought_marit` At Fiona's Truth or Dare he said Marit was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_thought_inya` At Fiona's Truth or Dare he said Inya was the one he had thought about kissing. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Inya."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_tod_kiss_freya` On a dare at Fiona's bonfire he kissed Freya. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20]
- `rowan_x_kissed_freya` He has kissed Freya. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 …]
- `rowan_x_tod_kiss_pippa` On a dare at Fiona's bonfire he kissed Pippa on the cheek. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Kiss Pippa on the cheek.“ › wenn TOD_AFF(s…]
- `rowan_x_tod_kiss_marit` On a dare at Fiona's bonfire he kissed Marit on the cheek. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let …]
- `rowan_x_tod_kiss_inya` At Fiona's Truth or Dare he asked Inya, on Freya's dare, and she kissed him: 'Now it's not a dare, it's a dec… — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Inya, across the fire, if she wants to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]
- `rowan_x_tod_kiss_fiona_hand` On a dare at Fiona's bonfire he kissed the back of Fiona's hand. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Cross the circle and kiss the back of Fion…]
- `rowan_x_tod_kiss_bottle` Dared to kiss somebody at Fiona's bonfire, he kissed the bottle instead. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Pick up the bottle and kiss that.“]
- `rowan_x_tod_worst_loss` On Inya's dare at Fiona's fire he told the whole circle his worst ranked loss, move by move. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › wen…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `teobalt_x_fond_of_freddie` He has fallen for Freddie, visibly to everyone before himself. — `tf_advice` (Tag 4–5, „Plan für einen Zufall“)
- `rowan_x_firelight_duel` He played a firelight duel on plank two at the Bonfire Mixer. — `bf_duels` (Tag 5, „Duelle im Feuerschein“) [wenn !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_movie_night` He came to the first Movie Night in the Student Lounge. — `mn_film` (Tag 11, „Der Piratenfilm“) [wenn SEAT(s) === id]
- `rowan_x_marit_too_much` He told Marit in the dark at movie night that she was a lot. — `mn_marit` (Tag 11, „Neben Marit im Kino“) [wenn nicht KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 ||…]
- `eloise_x_theater_banner` She painted the theater club's banner at the Club Fair instead of joining anything; her letters are not level. — Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100 (Romanze: `system.ROMANCE_STAGES`). Im Code: `AFFV("marit", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (139):
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Stopped to listen“ [wenn nicht met_marit › Option „"Too much for whom? The gulls were following it.…]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Gave an honest note“ [wenn nicht met_marit › Option „"A bit. Promises aren't gray."“]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Asked what happens next“ [wenn nicht met_marit › Option „"What happens in that hour? You stopped before t…]
  - +3 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Told her a true thing“ [wenn nicht met_marit › Option „"What kind of arc? I'd like to know what I'm sig…]
  - +1 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Lied entertainingly“ [wenn nicht met_marit › Option „"What kind of arc? I'd like to know what I'm sig…]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Knows how a play works“ [wenn nicht met_marit › Option „"What kind of arc? I'd like to know what I'm sig…]
  - +3 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Saw behind the act“ [wenn nicht met_marit › Option „"Is all this a hobby, or a calling? You're very …]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Let her be loud“ [wenn nicht met_marit › Option „"Is all this a hobby, or a calling? You're very …]
  - +1 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Asked a fair question“ [wenn nicht met_marit › Option „"Do I get a say in it?"“]
  - +1 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Called her hard to miss“ [wenn nicht met_marit › Option „"I'm trying to look at everybody once. You're ha…]
  - +3 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Good game“ [Sieg]
  - +3 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Played with her“ [Niederlage]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Asked about her past“ [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
  - -1 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Wished me some quiet“ [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
  - +3 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Asked what she's like alone“ [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
  - +3 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Would have looked twice“ [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Accepted the part“ [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Said no and got a hat“ [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
  - +1 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Said no kindly“ [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
  - +3 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Heard about the Sandwich“ [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && …]
  - +3 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Read her from her look“ [Option „"Hair like two flames, little enamel flames pinned all through it, and …]
  - -1 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Called my deck sad“ [Option „"It's a lot of dying for one deck. Doesn't it get a bit sad?"“]
  - +1 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Talked it through“
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Tried the echo“ [wenn nicht isle_marit_done › Option „Clap once from the gate, to hear what she …]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Gave her a season“ [wenn nicht isle_marit_done › Option „"Fill it with a show. Seven o'clock, every…]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Carried the stage“ [wenn nicht isle_marit_done › Option „Carry the other end of the trunk up the st…]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Played to the echo“ [über isle_marit › wenn nicht isle_marit_done › Option „Challenge Marit to a due…]
  - +2 `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) „Played to the echo“ [über isle_marit › wenn nicht isle_marit_done › Option „Challenge Marit to a due…]
  - +1 `or_hall` (Tag 2, „Orientation in der Monia Hall“) „Talked staging with her“ [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k › Option „"You'd hav…]
  - +3 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Got past the act“ [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Kissed me, not the scene“ [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let you.“ › we…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Helped me hold the quiet“ [Option „Catch her eye, and shake your head, very slightly.“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Let me say it kindly“ [Option „Give her a small nod. Let her fill it.“]
  - +3 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked after the quiet me“ [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn nicht…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Let me off lightly“ [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn nicht…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Gave me the casting“ [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn nicht…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Gave me the microphone“ [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn $tod_…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „A wicked dare, well chosen“ [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › wenn $tod_…]
  - +2 `mixer_ask` (Tag 4–5, „Einladung zum Bonfire Mixer“) „Said yes to the real line“ [über mixer_ask › wenn R.candidate(s) === id › Option „"Not as a bit. Yes."“]
  - +1 `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) „Gave her the title“ [über lt4_love › wenn ASK(s) === id › Option „"Put the first one down as 'Debut.…]
  - +1 `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) „Asked for the real one“ [über lt4_love › wenn ASK(s) === id › Option „"Your first line should be the rea…]
  - +1 `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) „Promised to be on time“ [über lt5_love › wenn ROUTE(s) === id › Option „"I'll be on time."“]
  - +1 `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) „Asked about the line“ [über lt5_love › wenn ROUTE(s) === id › Option „"What do I say, in the scene?"“]
  - +1 `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“) „Praised the entrance“ [Option „Tell Marit that was a proper entrance.“ › wenn !(s.flags || {})[k]]
  - +2 `date_marit` (Tag 5, „Das Date mit Marit“) „Asked gently, and waited“ [Option „"What are you like when nobody's watching?"“ › wenn !KNOWS(s, "marit_8")]
  - +2 `date_marit` (Tag 5, „Das Date mit Marit“) „Remembered, and asked gently“ [Option „"You said you're quiet when nobody's watching. What do you do?"“ › wenn…]
  - +1 `date_marit` (Tag 5, „Das Date mit Marit“) „Stayed to stack chairs“ [Option „Help her stack the chairs.“]
  - +1 `date_marit` (Tag 5, „Das Date mit Marit“) „Played along, fully“ [Option „"Again. From the top."“]
  - +1 `date_marit_dune` (Tag 5, „Der Auftritt auf der Düne“) „Came to the dune“
  - +3 `date_marit` (Tag 5, „Das Date mit Marit“) „Kept dancing in the quiet“ [Option „Keep dancing, in the quiet.“]
  - +2 `date_marit` (Tag 5, „Das Date mit Marit“) „Filled the quiet with me“ [Option „Hum the tune until the music comes back.“]
  - +3 `date_marit` (Tag 5, „Das Date mit Marit“) „The second kiss“ [Option „Kiss her again, without a script.“]
  - +2 `date_marit` (Tag 5, „Das Date mit Marit“) „Sat in the quiet with me“ [Option „Take her hand, and let it be quiet.“]
  - +1 `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) „Played my scene partner“ [Option „Ask Marit.“ › wenn f.every(g => g(s))]
  - +1 `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) „Played along with the set name“
  - +1 `marit_open_rehearsal` (Tag 9–13, „Offene Probe der Drama Society“) „Played the Stranger at the first rehearsal“ [wenn !!(s.flags || {})[k] › Option „Brood. Chin down, collar up.“]
  - +1 `marit_open_rehearsal` (Tag 9–13, „Offene Probe der Drama Society“) „Played the Stranger at the first rehearsal“ [wenn !!(s.flags || {})[k] › Option „Just walk on, as yourself.“]
  - +1 `marit_open_rehearsal` (Tag 9–13, „Offene Probe der Drama Society“) „Stood in for the Stranger“ [wenn !f(s) › Option „Go up and do the entrance.“]
  - +1 `marit_open_rehearsal` (Tag 9–13, „Offene Probe der Drama Society“) „Stayed to stack the chairs“ [Option „Help her stack the chairs.“]
  - +1 `mn_film` (Tag 11, „Der Piratenfilm“) „Played along with her bit“ [wenn nicht !!mn_late › Option „Throw a cushion at her.“]
  - -1 `mn_film` (Tag 11, „Der Piratenfilm“) „Shushed her“ [wenn nicht !!mn_late › Option „"Shh."“]
  - +1 `mn_film` (Tag 11, „Der Piratenfilm“) „Gave her a good line“ [wenn nicht !!mn_late › Option „Feed her a line: "And the parrot is the real cap…]
  - +1 `mn_marit` (Tag 11, „Neben Marit im Kino“) „Whispered along with her in the dark“ [wenn nicht KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("ma…]
  - +2 `mn_marit` (Tag 11, „Neben Marit im Kino“) „Shared the quiet with her“ [wenn nicht KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("ma…]
  - -2 `mn_marit` (Tag 11, „Neben Marit im Kino“) „Told her she was too much“ [wenn nicht KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("ma…]
  - +2 `mn_marit` (Tag 11, „Neben Marit im Kino“) „Shared the quiet with her“ [wenn KNOWS(s, "marit_x_shared_quiet") || AF(s, "marit") >= 4 || ROUTE("marit")(…]
  - +1 `mn_marit` (Tag 11, „Neben Marit im Kino“) „Asked about the cushion, and let it be“ [wenn nicht !!mn_marit_toomuch › Option „"Who's the cushion for?"“ › wenn !mn_ma…]
  - +1 `mn_marit` (Tag 11, „Neben Marit im Kino“) „Let her lean on him in the dark“ [wenn !mn_marit_toomuch && (AF(s, "marit") >= 6 || !!tod_kissed_marit || !!tod_n…]
  - +1 `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“) „Called me director“ [Option „"Lead the way, director."“]
  - +1 `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“) „Played along, fully“ [Option „Brood. Chin down, collar up, a long look at the village.“]
  - … und 69 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>marit -1 ab Tag 7 „rivals“: Two peacocks, one stage: a theatrical feud they both thoroughly enjoy.
- jessica>marit +2 ab Tag 5 „friends“: Commentary-track classmates and complete opposites; Marit makes her laugh in public.
- marit>ashton -1 ab Tag 7 „rivals“: Her declared nemesis. She has written him a death scene.
- marit>jessica +2 ab Tag 5 „friends“: The only person who can out-entrance her by standing still.
- marit>pippa +2 ab Tag 3 „friends“: Her official photographer and long-suffering audience from across the landing.
- marit>bex +1 ab Tag 14 „teammates“: Guest co-host on the Top Deck; they talk over each other beautifully.
- marit>vivienne +2 ab Tag 4 „protégé“: Idolizes her; cannot understand why she gets the hardest notes in the class.
- marit>felix +2 ab Tag 9 „friends“: He paints her backdrops and she gives him the run of the theater.
- marit>noor +2 ab Tag 6 „friends“: Has decided the quiet judge is her 'stern confidante' and will not be told otherwise.
- marit>eloise +1 ab Tag 1 „roommates“: Rare Hall 201. Her roommate paints all night, forgets to eat and keeps the window open in a gale; Marit has cast her as 'the tragic artist'…
- marit>sammy +2 ab Tag 10 „friends“: Her Dark Stranger: perfect costume, no projection whatever. She is working on it.
- marit>victoria +2 ab Tag 5 „friends“: Has made her 'the Lady in the Tower' in the revue: one line, no lights, no surprises, and Marit rehearsed it with her forty times.
- marit>fiona -1 ab Tag 5 „rivals“: 'The Raven' has presence without projection, which Marit considers cheating. She has written her a part.
- marit>cas +2 ab Tag 5 „friends“: Her Herald: the only cast member who knows everybody's lines. She has not noticed whom he says them to.
- marit>pilar +2 ab Tag 10 „friends“: The council's events secretary gave the Phoenix Revue a stage, a budget and a list of things she is not to set alight.
- noor>marit +2 ab Tag 6 „friends“: Gives Marit numbered advisory opinions and laughs at her more than she lets on.
- pippa>marit +2 ab Tag 3 „friends“: Knowing Marit is like living next to a rehearsal. Pippa has seven thousand photos of it.
- bex>marit +1 ab Tag 14 „teammates“: Best on-air chaos she has ever booked.
- felix>marit +2 ab Tag 9 „friends“: The loudest muse he has ever had.
- vivienne>marit +2 ab Tag 4 „mentor“: Is hard on her because Marit is what she herself was before she was sanded down.
- sammy>marit +2 ab Tag 10 „friends“: She cast him as the villain in her revue on sight. It is the first thing he has ever been picked for.
- victoria>marit +2 ab Tag 5 „friends“: Marit is extremely loud, but she announces it beforehand, which is considerate.
- fiona>marit -1 ab Tag 5 „rivals“: Two stage managers of their own entrances. Fiona thinks Marit is all footlights; she also goes to every rehearsal.
- eloise>marit +1 ab Tag 1 „roommates“: Marit is very loud and a wonderful color. Eloise has painted her nine times and remembers her name every morning.
- cas>marit +2 ab Tag 5 „friends“: She performs for joy; he performs because he must. He would give a great deal to know how she does it.
- pilar>marit +2 ab Tag 10 „friends“: The only first-year whose events need no supervision and all the fire permits.
- gani>marit +2 ab Tag 5 „friends“: Theater club. She hits every mark and thanks the booth by name.

Änderungen in Szenen:
- Haltung eloise→marit +1 (Heard she was loud: "nearly always a warm color") — `meet_eloise` (Tag 1, „Eloise malt den Salon“) [wenn nicht chat_eloise_1 && chat_eloise_2 && chat_eloise_3 …]
- Haltung eloise→marit +1 (Heard she was loud: "nearly always a warm color") — `meet_eloise` (Tag 1, „Eloise malt den Salon“) [wenn nicht chat_eloise_1 && chat_eloise_2 && chat_eloise_3 …]
- Haltung eloise→marit +1 (Opened the window before she asked) — `meet_eloise` (Tag 1, „Eloise malt den Salon“) [wenn nicht isle_eloise_done]
- Haltung marit→nathan +1 (Called her the best person he had ever heard) — `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit › wenn follow_nathan]
- Haltung marit→fiona +1 (Saved her an entrance) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung marit→ashton -1 (Dared her into a minute of silence) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung marit→inya +1 (Took her dare at full volume) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung fiona→marit +1 (Filled the silence after her secret kindly) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Give her a small nod. Let her fill it.“]
- Haltung fiona→marit +1 (Commentated a round with nobody the joke) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dare…]
- Haltung ashton→marit +1 (Praised his deck and meant it) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dare…]
- Haltung marit→ashton +1 (Found she admired his deck) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dare…]
- Haltung sammy→marit -1 (Narrated his shadowing to the whole Quad) — `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“)
- Haltung sammy→marit +1 (Wanted him as her Dark Stranger) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [wenn sf_sammy_spoke]
- Haltung mikoto→marit +1 (She threw an arm round him after he beat her, and called it…) — `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- Haltung marit→mikoto +1 (He apologized her to death and she found him lovely) — `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- Haltung mikoto→marit +1 (She called him a worthy foe after he beat her) — Freetime mikoto [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id…]
- Haltung jessica→marit +1 (Made her laugh in public at the commentary desk) — Freetime jessica [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn…]

### Flags rund um Marit Solberg (gesetzt → gelesen)

- `bf_danced_marit` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → nirgends gelesen
- `bf_praised_marit` ← `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“) → Freetime marit
- `chal_marit_no` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) → nirgends gelesen
- `date_kiss_marit` ← `date_marit` (Tag 5, „Das Date mit Marit“) → `marit_matinee` (Tag 21, „Die Matinee“)
- `date_marit_met` ← `date_marit` (Tag 5, „Das Date mit Marit“) → `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“), `date_marit` (Tag 5, „Das Date mit Marit“), `date_marit_dune` (Tag 5, „Der Auftritt auf der Düne“)
- `date_marit_quiet` ← `date_marit` (Tag 5, „Das Date mit Marit“) → `date_marit` (Tag 5, „Das Date mit Marit“)
- `deck_skipped_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) → nirgends gelesen
- `flag_marit_game` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) → `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `marit_cast_rowan` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) → `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `mn_marit` (Tag 11, „Neben Marit im Kino“), Freetime marit, +2
- `marit_collection_returned` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) → nirgends gelesen
- `marit_gave_coins` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) → nirgends gelesen
- `marit_go_game` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) → `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“)
- `marit_knows_stagefright` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“), `marit_matinee` (Tag 21, „Die Matinee“) → `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime marit, Logik in 42c-marit-play.js
- `marit_matinee_missed` ← `marit_matinee_missed` (Tag 21–25, „Die verpasste Matinee“) → Logik in 42c-marit-play.js, Logik in 93-talk-g3.js
- `marit_said_society` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) → `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“)
- `mn_marit_cushion_asked` ← `mn_marit` (Tag 11, „Neben Marit im Kino“) → `mn_marit` (Tag 11, „Neben Marit im Kino“)
- `mn_marit_quiet` ← `mn_marit` (Tag 11, „Neben Marit im Kino“) → `mn_marit` (Tag 11, „Neben Marit im Kino“), Logik in 93-talk-g3.js
- `mn_marit_shoulder` ← `mn_marit` (Tag 11, „Neben Marit im Kino“) → nirgends gelesen
- `mn_marit_toomuch` ← `mn_marit` (Tag 11, „Neben Marit im Kino“) → `mn_marit` (Tag 11, „Neben Marit im Kino“)
- `rel_ashton_marit` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_eloise_marit` ← `meet_eloise` (Tag 1, „Eloise malt den Salon“) → nirgends gelesen
- `tod_asked_marit` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_dared_marit` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_kissed_marit` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `date_marit` (Tag 5, „Das Date mit Marit“), `mn_marit` (Tag 11, „Neben Marit im Kino“), Freetime marit
- `tod_marit_hushed` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime marit, Logik in 42-truth-or-dare.js
- `tod_marit_known` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_marit_turn_warm` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_named_marit` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `mn_marit` (Tag 11, „Neben Marit im Kino“), Freetime marit

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
