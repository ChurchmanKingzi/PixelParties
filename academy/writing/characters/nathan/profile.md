---
id: nathan
kind: profile
---

# Nathan Whisper — Profil

> Grundlage: Bibel `cast.CAST.nathan` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Nathan ist der dritte von vier Brüdern aus Brinehaven, der lauteste Mensch auf der Insel und der erste, der Rowans Armut als bloße Tatsache behandelt („he's also broke, it's fine“). Er sagt die taktlose Wahrheit, lacht zuerst über sich selbst und ist ehrlich verblüfft, wenn es wehtut. Unter dem Lärm steckt ein Junge, dem man jahrelang „dumm“ gesagt hat (Legasthenie, erst mit vierzehn erkannt) und der beschlossen hat, wenigstens im Ehrlichsein der Beste zu sein. Er kam auf die Insel, um ein anderes Wort zu werden als „Nathan, SHUT UP“. Der Spieler soll ihn erst anstrengend finden und dann, gegen den eigenen Willen, gern haben.

## Stimme
- **Laut, schnell, Brinehaven.** Großbuchstaben für Betonung, viele Ausrufe, keine Pause zwischen Denken und Mund. Beleg: „I'm going to be in so many clubs. I'm going to be a club.“
- **Lacht zuerst.** Die Pointe kommt bei ihm, bevor jemand anders lachen kann; wenn keiner lacht, hängt er eine zweite an.
- **Die stille Kehrseite:** Ein- bis zweimal je Szene höchstens wird er leise, und der Text sagt es ausdrücklich („Quieter than you've ever heard him.“, „at about half his usual volume“). Das ist sein stärkstes Mittel und darf nicht abgenutzt werden. Beleg: „He can't help being big. Don't. He hears it all the time.“
- **Tic, selten:** „No offense“, immer NACH der Beleidigung, nie davor, höchstens einmal je Szene. Beleg: „And that one's Gideon. I put him under the bed. No offense to Gideon.“
- **Wörtlich und ohne Ironie.** Sarkasmus versteht er nicht und fragt nach („Is that — was that sarcasm?“). Flüstern macht ihn nervös. Er selbst ist nie sarkastisch.
- **Anrede:** im Code „Rowan!“ (oft mit Ausrufezeichen) und gelegentlich „Wildcard“. Entschieden (Spielgestalter 9.12.2026): Nathans Spitzname für Rowan ist und bleibt „Wildcard“; keinen anderen erfinden. Baylee nennt er beim Namen.
- **Lieblingsfiguren der Sprache:** Familien- und Essenvergleiche („It's basically Thanksgiving.“), „Unit.“, „EVIDENCE.“, Mama zitieren.
- **Was er NIE sagt:** etwas hinter jemandes Rücken, das er nicht auch ins Gesicht sagen würde; eine Lüge (auch keine Notlüge, er kann es schlicht nicht); „I'm stupid“ als Witz über sich selbst (das Wort fasst er nicht an); jemanden wegen Geld klein machen.

## Dialogproben
- *Begrüßung, Stranger:* „ROWAN! Bungalow seven! Me! Nathan! You knew that. I'm saying it anyway, it's good to say.“
- *Begrüßung, Friendly:* „There he is! My roommate! Top ten! Broke! It's FINE!“ A beat. „No offense. It's a compliment. Both halves.“
- *Begrüßung, Friend:* „Saved you the end of the bench. I sat on it with my whole leg so nobody else could. It took effort.“
- *Begrüßung, Trusted:* „You're back.“ Not loud, for once. „Good. I don't like it when the bunk's empty. Rule seven. I just made it up.“
- *Ärger (Ungerechtigkeit gegen Kleinere):* „He took a card off a first-year who's like THIS tall. In front of everyone. So I said it in front of everyone. That's how it works.“
- *Ärger (jemand nennt ihn dumm):* „Say it again.“ Very quiet, which is worse. „No. Don't. I heard it the first time. I always hear it the first time.“
- *Verlegenheit (bei Nettigkeit erwischt):* „It was a SPARE. I had spares. I didn't buy them for you, I bought them for — the spares. Take them. Shut up. No offense.“
- *Freude (Sieg):* „I WON! I won a ranked game with six old guys who hate each other! War Room, baby! Thanksgiving!“
- *Freude (still):* „Best month I've ever had“ ist in fd_walk vergeben; Alternative: „Nobody here's said shut up to me in three weeks. I counted. I'm good at counting things I like.“
- *Karten/Deck:* „My deck's six old guys arguing. Your deck's a guy who already won and is waiting for everybody to notice. That's the difference, Rowan.“
- *Wenn Rowan ein Geheimnis kennt (`freya_nathan_secret`):* „You know I know. And I know you know. And I haven't told ANYONE.“ He looks almost frightened of himself. „I bought a book about MOTHS for this.“
- *Wenn Rowan `nathan_8` kennt (Trusted, spät):* „You didn't make a face. When I told you. Everybody makes the face.“ A pause. „Thanks for not having a face.“

## Geheimnisse
- **„Dumm“ (`nathan_8`, `nathan_want`, `nathan_fear`):** Legasthenie, erst mit vierzehn erkannt; Lehrer und zwei Brüder nannten ihn „thick“. Wer es weiß: seine Familie. Auf der Insel niemand. Bibel: „Only if you are a real Friend before the end of September.“ In Akt 1 also nur ab Friend, frühestens Woche 3, als einziger leiser Satz ohne Pointe. Rowan darf es nicht aus dem Notizbuch erraten (die Rechtschreibung im Notizbuch bleibt unkommentiert).
- **Das Freya-Geheimnis (`freya_nathan_secret` / `_told`):** Sein erstes echtes Geheimnis. Er hält es, mit Mottenbuch als Tarnung. Darf in Freetime nur über Andeutung aufgegriffen werden, nie ausgesprochen, solange `freya_open` nicht gelaufen ist.
- **Brant Kessler (Bibel, Woche 2):** Er hat Brant öffentlich wegen erpresster Karten von Tomis Kundschaft gestellt und dafür seine eigenen Rares verloren; er will es „handle“. Erzählt in `w2_brant` (`55d-week2-events.js`, Terraces, Tag 8–12 werktags mittags): Brant drückt Mikoto einen Rare ab, Nathan spielt ihn darum und verliert zwei eigene Rares; Mikoto bekommt seine Karte zurück (`nathan_x_stood_up_to_brant`). Rowan steht neben ihm (`nathan_brant_backed`: Ersatzhüllen, „You stood there. Nobody ever stands there.“), redet ab (`nathan_brant_warned`), bleibt sitzen (`nathan_brant_alone`) oder nennt es „just a trade“ (`nathan_brant_shrugged`, −2).
- **Gast-Bezug (Spielgestalter 9.12.2026):** Nathan wird nie der Wirt (Host ist immer Rowans Romance-Partnerin, Bibel `plot.HOSTS._common.pick`). Er ist in Akt 2 das feste Opfer: Vor Rowan ist er mit der Partnerin ganz normal („LOVEBIRDS“), nie ein Wort des Zweifels; sein Beweisheft gilt ab den ersten Komas dem Krater („the SHIP“). Eines Nachts geht er allein hinauf, um Beweise zu holen, und liegt am Morgen wach und ohne Erinnerung am Fuß des Pfads; alle, auch der Spieler, geben dem Berg die Schuld. Die Wahrheit (auf dem Rückweg um zwei traf er die Partnerin unter Rowans Fenster) bleibt bis kurz vor der Enthüllung verborgen: Dmitris Nachtlog, das Kraterglas in seiner Tasche (`_common.victims`, `nathanAlive`). Er fällt in jedem Lauf; wann, hängt vom Spiel ab. In Akt 1 gibt es dazu nichts, kein Vorzeichen, kein Abschied, keine Sonderbehandlung (RULES 9).

## Wünsche und Ängste
- **Will:** beweisen, dass er nicht der Dumme ist; ein anderes Wort werden als „SHUT UP“ (`nathan_x_shut_up`); ins Battle Team (er will „very, VERY visible“ sein); dass jemand das Notizbuch bis zum Ende anhört (`nathan_like_4`).
- **Will auch:** dass Rowan sein Wort hält (`nathan_like_5`). Wenn Rowan etwas verspricht und es hält, merkt Nathan sich das laut.
- **Fürchtet:** ausgelacht zu werden für etwas, wofür er nichts kann (`nathan_fear`). Er sagt selbst, er habe ständig Angst und mache es nur lauter (`nathan_x_always_scared`, sicher bekannt). Er fürchtet Flüstern, weil dann etwas nicht stimmt.

## Stärken und Schwächen
- **Stärken:**
  - Ehrlichkeit ohne Rest. Loyalität, die laut ist (`nathan_5`).
  - Er liest alles, was an einer Wand hängt.
  - Er merkt, wenn ein Bett leer ist (`nathan_x_checked_bunk`), und lässt das Verandalicht an.
  - Er stellt sich vor Kleinere (`nathan_dislike_3`).
  - Er kann sich entschuldigen, sobald man es ihm langsam erklärt.
- **Schwächen:**
  - Kann keine Neuigkeit halten (`nathan_x_tells_everyone`), außer der einen von Freya.
  - Taktlos.
  - Wettet auf sich selbst und schuldet Tomi Geld (`nathan_4`).
  - Verliert Socken, Handtücher, Zeit.
  - Hält Laut für Mut.
  - Will Dinge „handle“, allein.
  - Kann nicht schwimmen und ist trotzdem im Schwimmteam.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Er findet Rowan sofort großartig, Stufe hin oder her. Bei niedriger Zuneigung ist er derselbe laute Nathan, nur hört er nicht zu. Er erzählt, statt zu fragen. Optionen: seine taktlose Frage gerade beantworten (Bibel e1, +), ihn anschnauzen (−, er wird lauter).
- **Friendly (26–50):** Er sucht Rowan aktiv, schickt ihn zur Ladder-Tafel (`nathan_x_cant_look`), liest ihm aus dem Notizbuch vor. Er bietet Essen an. Themen: Brüder, Mama, Lilia Mann, Umbra-Theorien. Optionen: dem Notizbuch zuhören, ohne zu lachen (+, `nathan_like_4`); ihn „stupid“ nennen (−3, `nathan_dislike_1`).
- **Friend (51–75):** Er wird an Rowans Seite leiser. Er schenkt die Ersatzhüllen und sagt etwas ungeschickt Liebes (Bibel e2: „could beat you with a phone“). Er lässt sich von Rowan sagen, dass er etwas nicht allein „handle“ soll. Themen: Brant, Sonntagsanruf (`nathan_7`), spät `nathan_8`. Optionen: ihn gegen Brant unterstützen (+), versprechen und halten (+).
- **Trusted (76–100, ab Tag 7 theoretisch erreichbar):** Er erzählt den Satz über die Schule. Er macht Raumregeln, die eigentlich für Rowan sind. Er fragt, statt zu erzählen. Optionen: ihm sagen, dass er nicht dumm ist (+), ohne Pathos. Kein Abschiedston, keine Vorahnung (RULES 9).

## Wissenstore
- `nathan_x_shut_up` (Zuhause ist er „Nathan, SHUT UP“) → **weiß er:** Wenn Rowan ihn mitten im Redeschwall nicht unterbricht, bemerkt Nathan es: „You let me finish. Nobody lets me finish.“ **Weiß er nicht:** Nathan erwähnt den Satz von zuhause beiläufig als Witz, nie als Wunde.
- `freya_nathan_secret` → **weiß er:** Codewort „moths“, ein Blick, nichts weiter. **Weiß er nicht:** Nathan redet über Motten, als wären sie sein Hobby, und Rowan wundert sich zu Recht.
- `nathan_x_checked_bunk` (zweimal nachts nach Rowan gesehen) → **weiß er:** Rowan kann sich bedanken; Nathan streitet es lautstark ab („I was checking for MOTHS“). **Weiß er nicht:** Das Verandalicht bleibt kommentarlos an.
- `nathan_6` / Notizbuch → **weiß er:** Nathan liest neue Seiten vor (Seite 12 „Rowan says real“, Seite 14 Haizahn). **Weiß er nicht:** Er stellt das Notizbuch erst vor, ohne Seitenzahl.
- `nathan_x_bet_no_wildcard` → **weiß er:** „I bet you weren't on the boat. I lost four coins. Best four coins I ever lost.“ **Weiß er nicht:** nicht erwähnen (Nathan schämt sich nicht, aber er vergisst es).

## Kontinuität
- **Erstes Duell mit Rowan (`ferry_prologue`, Pflicht):** auf einer Kiste Rettungswesten, weil er sehen will, wie gut Rowan ist. Ergebnis `ferry_nathan_won/lost`; er erzählt es in beiden Fällen dem ganzen Schiff. Seitdem nennt er Rowan und sich „rivals“; das Bettduell ist die Revanche.
- **Paulies Wire Hatchling:** beste Karte des kleinen Bruders, Glücksbringer. Nur im ersten Spiel auf der Fähre im Deck (Versprechen), seither allein im Deckel seiner Deckbox – nie wieder im Duelldeck.
- **Quest „The Evidence“ (`71-q-nathan.js`, Tag 13–25):** Fall „CRADS“ (CARDS) gegen Brant; Rowan fragt, Nathan merkt sich alles. Beim Ordnen liest er sein Heft zum ersten Mal schnell (`nathan_x_reads_fast`) und sagt dort, ab Stufe Friend, den einen leisen Satz zu `nathan_8` – danach nicht wiederholen. Er hat (wenn Rowan es ansprach) seine eigenen Rares selbst gestrichen (`nathan_x_crossed_own_rares`). Ende: „CASE CLOSED. I WAS RIGHT.“ und hinten im Heft Rowan als THE ONE WITNESS I TRUST (`nathan_x_witness_trust`); Fassung Brant fällt: „NOBODY WON“. Bex-Weg: Er war auf der Top Deck (`nathan_x_on_air`). Späteres Material darf das Heft in der neuen Ordnung zeigen (eine Zeile je Ding, Großbuchstaben, rot/blau/grün).
- **Nicht wiederholen:**
  - „friendly chainsaw“ (supper_call, first_night)
  - Die Angst-Beichte der ersten Nacht (first_night: „always scared“, „far from home“)
  - Lilia Mann am Quad (or_season)
  - Haizahn für drei SC (Freetime town)
  - Kanonenkugel auf die Rare-Hall-Matte (Freetime beach)
  - Drei Siege, fünf Niederlagen (Freetime week2)
  - Muschel-Kanugeschichte (bf_ghost / Freetime bonfire)
  - „Tell the spoon“ (Freetime evening1)
  - „Best month I've ever had“ (fd_walk, Tag 26)
  - Krabbe in den Notizen
- **Feste Details:**
  - Brüder Dom (ältester), Nicky, Nathan, Paulie (11). Eltern Ethan (Klempner; umbenannt von „Sal“, Spielgestalter 9.12.2026, wegen des Barbiers Sal) und Angie (Zahnarztempfang) laut Bibel; im Code noch nicht genannt.
  - Duffel „OPEN ME AND DIE“ / „please don't“.
  - Grau ist die beste Farbe.
  - Notizbuch: grün, viertes Fach; Bibel-Titel „STUFF THEY DON'T WANT ME TO KNOW (ME SPECIFICALLY)“.
  - Clubs: Astronomie (klare Mittwoche), Schwimmteam aus Versehen.
  - Raumregeln B7 (Regel 4: Nichtsagen ist erlaubt).
  - Schuldet Tomi sechs.
  - Deck War Room (War Counselors).
  - Kühe aus Baylees Schlafreden: Marigold, Big Ruth, Professor.
- **Running Gags:** Baylee repariert Dinge, die nicht kaputt sind; Ladder nicht ansehen können; „It's FINE“; Bex' Sendung hören, ohne ihr Gesicht zu kennen (Bibel, im Code offen).
- **Ungelesene Flags als Anknüpfung:**
  - `nathan_gave_booster`: Rowan nahm einen von Mamas drei Boostern; Mama bekam eine SMS. Später: „Mom asks if the booster worked. I said YES. Did it?“
  - `nathan_gift_refused`: Nathan bietet nie wieder einen Booster an, aber Essen.
  - `nathan_gave_tour`
  - `nathan_bet_test`
  - `chal_nathan_no`: Nathan fordert trotzdem jede Woche heraus, laut.
  - `pl_nathan_rana`
  - `rel_nathan_baylee`
  - `t8_leo_nathan`, `t8_luz_nathan`
  - `told_row_laundromat`, `row_knows_handle` (gelesen in evening1; weiter nutzen: Nathan erzählt jedem vom Top-Ten-Platz, aber nicht vom Handle, wenn Rowan es nicht will)
- Friday Draft: Nathan kommentiert auf dem Heimweg Rowans Ergebnis und ein Duell gegeneinander (fd_walk); er weiß, ob Rowan dem Feuer fernblieb (bf_stayed_away).
- **Nachklänge (Freetime, einmal):** Moms Booster genommen („She asks in CAPITALS.“) oder abgelehnt („a LUCKY booster now“); Brant mit Rowan („It's mostly arrows. The arrows are MAD.“) oder ohne („Mikoto got his card back, though.“).
- **Quest „Name a Set“ (Mikoto):** Vier Harpyformer Choirs, die er für Erstauflage hielt; sie kommen aus der Community. Vorschlag „CARDS TWO“ (`nathan_x_set_choir`). Echo nach dem Release (`q_mikoto_echo_nathan`).
- **Quest „Under the Bunk“ (Inya):** Gibt Rowan mittags eine halbe Karotte. Namensliste fürs Kaninchen, alle abgelehnt: Sir Hops-a-Lot, General Carrot, Nathan Junior („no offense to me“), General Salad, Lord Wobbles, Kevin (`nathan_x_rabbit_names`); „COMMODORE?“ Donnerstag auf der Rota (drei Ausrufezeichen, Zeichnung). Beim Bettwäsche-Tag liegen seine Socken auf jeder Fläche von Bungalow 7.
- **Quest „The File“ (Gideon):** Gideon fragte ihn an den Terrassen „Mr. Whisper“, ob Rowan schnarcht und Briefe bekommt; Nathan sagte zu beidem ja und erzählte es Rowan beim ersten Frühstück auf der Koje (er isst zwei, eins auf der Koje, eins bei Mama). Auf „What would you tell a stranger about me?“ (ab Friendly): schnarcht wie ein Kessel, isst zwei Frühstücke, „best friend: me“; ab Friend: „He's nice to me when nobody's looking.“ Endet die Quest still mit Gideons eigener Akte, richtet Nathan am ersten Morgen danach aus, was Gideon ihm an den Terraces aufgetragen hat: „Mr. Whisper, would you tell Mr. Vance it went out on Sunday.“ („He'll know, or he won't. Either way, it's gone.“; `q_gideon_sunday`, O-234).
- **Quest „Two Columns“ (Livvie):** Will am Tisch für die Dose klatschen (Baylee hält ihn auf); sein Name für Livvies Postanweisung: „NATHAN WHISPER. Big letters, so they can see it from the boat.“ Meldet die Ohnmacht laut, wenn Rana und Inya nicht da sind.

## Beziehungen
- **Baylee:** „Nathan talks; Baylee listens.“ Nathan übersetzt Baylee für alle anderen und liegt dabei oft falsch („I THINK that's Baylee for 'I love you'“). Bei der Kalbgeschichte hat Nathan geweint; er erzählt das selbst, laut.
- **Ed:** der einzige, der dem Notizbuch jedes Wort glaubt. Zusammen sind sie gefährlich für Zäune.
- **Tomi:** Gläubiger und Märchenverkäufer (Umbra-Klasse). Nathan zahlt nicht und wettet weiter.
- **Freya:** Ihr Geheimnis ist sein erstes. Er ist stolz darauf, wie auf eine Medaille.
- **Fiona:** „The spooky one!“ Sie hat ihn zu Truth or Dare nicht eingeladen, und er gibt ihr recht.
- **Brant Kessler:** Gegner ab Woche 2 (`w2_brant`); „I'm going to HANDLE it“ bleibt offen.
- **Mama Odalys:** die einzige, die ihn zum Schweigen bringt, meist mit Essen.
- **Sammy:** hält ihm die Tür auf, auch wenn er gar nicht an der Tür ist.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **männlich (he/him)** · CP · commons B7 · Deck „War Room (War Counselors)“ · nicht romanceable

### Auftritte in erzählten Szenen (159)

- Tag 1 08:00 · `ferry_prologue` (spine/mandatory, 48 Zeilen) — Rowan wacht um acht Uhr an der Bugreling der Fähre auf, sieht Caldera Key auftauchen und erinnert sich an Laundromat, Online-Ladder, Wildcard-Sieg, Preisdeck u…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 16 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 10:40 · `ferry_docks` (spine/mandatory, 26 Zeilen) — Kapitän Stroud zählt alle von Bord, Rowan betritt den Steg und lernt Cati von der Post kennen. Auf dem Quad begrüßt Kanzlerin Vicar den Jahrgang, Octavia Sterl…
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 25 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 12 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 15:13 · `placement_r3` (spine/mandatory, 4 Zeilen) — Die letzte Runde: elf Schritte von der Tür zum Stuhl. Rowans Gegnerin oder Gegner kommt aus der Commons-Reihe oder deren Umfeld (Nathan, Baylee, Leona, Dmitri,…
- Tag 1 15:24 · `pl_r3_opponents` (spine/optional, 4 Zeilen) — Nach Runde 3 warten alle auf die Karten. Rowans letzter Gegner kommentiert das Spiel, Rana und Nathan nennen ihre Bilanzen, Inya kommt auf ihn zu. Nach den Ran…
- Tag 1 18:00 · `supper_call` (spine/mandatory, 7 Zeilen) — Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, …
- Tag 1 · `bridge_list` (spine/optional, 3 Zeilen) — Rowan liest die Passagierliste auf dem Klemmbrett an der Ruderhaustür: 37 getippte Namen und darunter, schräg mit Tinte nachgetragen, „Vance, R. — Wildcard.“
- Tag 1 · `first_night` (spine/mandatory, 13 Zeilen) — Zurück in Bungalow 7 fragt Nathan im Dunkeln, ob Rowan heute Angst hatte. Je nach Antwort gesteht Nathan, dass er immer Angst hat, oder erzählt von seinen drei…
- Tag 1 · `meet_nathan` (character/optional, 98 Zeilen) — An Bord spricht Rowan Nathan erneut an: Kennt Nathan das Geheimnis noch nicht, erzählt er von der Tintenzeile „Vance, R. — Wildcard“ und Rowan kann es ihn erra…
- Tag 1 · `lounge_first` (spine/optional, 6 Zeilen) — Rowan steigt zum ersten Mal in die Lounge hinab und gerät mitten in den Streit am einzigen echten Kartentisch: Gideon verweigert der grauen Kragenträgerin Inya…
- Tag 2 07:00 · `day2_morning` (spine/mandatory, 8 Zeilen) — Rowan wacht im Bungalow neben Nathan und Baylee auf; Nathan bittet ihn, auf der Ladder-Tafel nach seiner Zeile zu sehen, weil er es selbst nicht kann. Mamas Gl…
- Tag 2 07:30 · `or_board` (spine/mandatory, 4 Zeilen) — Rowan kommt mit den Commons auf den vollen Quad, wo die Fallblatt-Tafel unter dem Uhrturm um 07:45 alle 144 Namen durchklappert. Ganz oben steht MANN, L. mit e…
- Tag 2 08:50 · `or_bell` (spine/branch, 4 Zeilen) — Um 08:50 läutet die Uhrturmglocke (zwei Minuten zu früh), und die First-Years gehen ohne Befehl zur Lecture Hall. Ist Rowan auf dem Quad oder den Terraces, geh…
- Tag 2 09:00 · `or_hall` (spine/mandatory, 4 Zeilen) — Rowan wählt einen Platz (bei den Commons, vorn an der Grube, am Gang bei Fiona oder hinten) und erlebt die Orientation in fünf Teilen:
- Tag 2 11:00 · `or_tour_stations` (spine/mandatory, 6 Zeilen) — Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde en…
- Tag 2 11:10 · `or_umbra` (main/mandatory, 6 Zeilen) — Letzte Station der Quad-Runde: Tavita dreht die Commons-Gruppe nach Norden. Auf dem Grat steht Umbra House, halb eingerüstet. Tavita nennt es „Building site. K…
- Tag 2 11:11 · `or_fetch` (spine/branch, 3 Zeilen) — Sicherheitsnetz für den Tourstart: Ist Rowan um 11:10 nicht auf dem Quad-Gelände, holt ihn auf dem Campus Nathan („Tavita won't start! … he's just standing at …
- Tag 2 12:05 · `or_call` (spine/branch, 3 Zeilen) — Um 12:05 erinnert sich Rowan, falls er nicht an der Arena ist, an den Treffpunkt: Er eilt hin (5 Minuten) oder wird von der Gruppe gesehen. Ist er mehr als 20 …
- Tag 2 12:30 · `or_lunch_tables` (spine/branch, 3 Zeilen) — Je nach Tischwahl erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan geht es um Tavita und Eds Umbra-Plan. Bei den Bungalows legt Hedda eine Petition gegen…
- Tag 2 15:00 · `bt_practice` (spine/skippable, 5 Zeilen) — In der Great Arena stellt Gani über die Lautsprecher das Battle Team vor, jedes Mitglied mit Deck und Hologramm. Lilia Mann ist nur ein leerer Scheinwerfer mit…
- Tag 2 · `rl_teammates` (spine/optional, 3 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 3 07:00 · `wake_3` (frame/mandatory, 4 Zeilen) — Rowan wacht im Bungalow 7 auf: innerer Gedanke zum ersten richtigen Unterrichtstag, Nathan (längst angezogen, zwei Bleistifte hinter den Ohren) mit Wahl, Bayle…
- Tag 3 07:10 · `bf_3` (frame/mandatory, 10 Zeilen) — Der Morgen nach der Rallye: Mama Odalys füttert fast alle Commons, die Rallye-Tafel hängt an der Schranktür, Tomi und Nathan rechnen ab, Freddie kommt als Besu…
- Tag 3 11:15 · `lunch_3_tables` (frame/branch, 11 Zeilen) — Je nach Platz erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan und Baylee gibt es ein Gericht-Turnier und das Versprechen, alles vom Feuer zu erzählen. A…
- Tag 4 07:00 · `wake_4` (frame/mandatory, 3 Zeilen) — Rowan wacht im Bungalow 7 auf; Gedanke zu Truth or Dare und Fionas schwarz gerahmter Karte auf dem Fensterbrett. Nathan hat Angst vor Santángels Aufruf nach La…
- Tag 4 07:10 · `bf_4` (frame/mandatory, 7 Zeilen) — Der Morgen nach Fionas Feuer: Wer dabei war, ist leise; wer nicht dabei war (Nathan, Trixie), bohrt, und alle Anwesenden antworten mit Regel eins. Mama bringt …
- Tag 4 11:15 · `lunch_4_tables` (frame/branch, 16 Zeilen) — Bei Nathan und Baylee wird die Feuerregel geprüft: Hat Rowan am Vortag „alles“ versprochen, fordert Nathan es ein. Bei der Kandidatin aus Truth or Dare (oder o…
- Tag 4 12:30 · `rj101_d4` (spine/mandatory, 4 Zeilen) — Classroom 2B: Ms. Kirishima, Tafel „A JUDGE DOES NOT HAVE AN OPINION“. Fall: ein Spieler berührt das Deck des Gegners; Rowan antwortet (Wahl, richtig = Uhr anh…
- Tag 5 07:00 · `wake_5` (frame/mandatory, 6 Zeilen) — Rowan wacht auf; Gedanke zum Bonfire Mixer und den zwei Stunden davor. Nathan ruft das Lagerfeuer aus und fragt (je nach Route anders) nach einem Date. Wahl: „…
- Tag 5 07:10 · `bf_5` (frame/mandatory, 6 Zeilen) — Freitag, Ende der ersten Woche: Mama lässt jeden „one good thing“ sagen, verteilt Papierservietten für Chucks Kurs und kündigt Holz um sechs und Feuer um Viert…
- Tag 5 11:15 · `lunch_5_tables` (frame/branch, 10 Zeilen) — Bei Nathan und Baylee geht es um die Hausaufgabe (eine Karte fragen, warum man sie liebt) und um Baylees Unbehagen am Wasser. Bei der Partnerin des Mixers (ode…
- Tag 5 20:15 · `bf_duels` (spine/skippable, 5 Zeilen) — Teobalt läutet die Feuerschein-Duelle ein: keine Hologramme, keine Uhr, keine Rangliste, „Winner stays“. Inya hält die große Planke sechs Spiele lang, bis Gide…
- Tag 5–26 22:00 · `freya_night` (side/optional, 26 Zeilen) — Freya führt Rowan zur Tür von Bungalow 2 und verlangt dort ein lautes Ja; er kann noch abbrechen. Sagt er Ja, folgen Abblende und Morgen danach mit Kaffee aus …
- Tag 8–78 08:00 · `q_mikoto_asks` (side/optional, 3 Zeilen) — Solange Stufe 1 läuft, kann Rowan dreizehn Leute fragen, jeweils als Gesprächsoption bei der Figur („Two questions, for Mikoto“): welche Karte sie lieben und w…
- Tag 8 15:00 · `w2_brant` (side/optional, 6 Zeilen) — Auf den Terraces luchst Brant Kessler Mikoto eine Rare ab. Nathan stellt sich ihm, spielt Brant, verliert zwei eigene Rares und gewinnt Mikotos zurück. Rowan k…
- Tag 9–22 07:00 · `umb_tired` (main/skippable, 4 Zeilen) — Am Morgen nach einer langen Nacht eine Zeile Müdigkeit. Nach der Seilnacht: Nathan in der Tür findet, Rowan sehe aus wie eine Socke, „A used one. Did you sleep…
- Tag 11–90 15:00 · `q_victoria_askers` (side/skippable, 5 Zeilen) — Nathan, Marit und Ravi kommen an je einem Tag an Victorias Bank und fragen nach der Schwester. Rowan kann sie abfangen, bevor die Frage ganz gestellt ist; sons…
- Tag 13–25 12:00 · `q_nathan_ways` (side/branch, 39 Zeilen) — Je nach Wahl bringt Rowan Tavita das geordnete Heft (leise, ordentlich, enttäuschend für Nathan), bucht bei Bex einen Sendeplatz, auf dem Nathan live liest, od…
- Tag 13–75 18:00 · `q_inya_hutch` (side/skippable, 3 Zeilen) — Am Abend danach hat der Auslauf hinter Mamas Küche ein neues Dach (Baylee: „Good roof.“), Nathan hat eine Namensliste (General Carrot – Inya: „Carrots are suga…
- Tag 13–25 18:30 · `q_nathan_return` (side/skippable, 9 Zeilen) — Brant gibt die Karten zurück, eine nach der anderen, und Nathan liest zu jeder die Zeile aus dem Heft. Mit Mamas Satz im Ohr kann Rowan ihn bitten, es leise zu…
- Tag 13–25 19:00 · `q_nathan_order` (side/skippable, 36 Zeilen) — Rowan liest Nathan seine eigenen Seiten vor und schreibt sie neu: eine Zeile je Karte, Großbuchstaben, Farben statt Wörter. Nathan nimmt an oder wirft um. Schw…
- Tag 13–25 21:00 · `q_nathan_start` (side/skippable, 45 Zeilen) — Abends in Bungalow 7 oder auf seiner Veranda schlägt Nathan eine neue Seite auf: „CRADS“ (gemeint: CARDS). Bei den Commons-Erstsemestern verschwinden Karten, e…
- Tag 16 19:00 · `cup_practice` (side/optional, 5 Zeilen) — Nach der Anmeldung testet die ganze Klasse auf den Terraces: Rowan spielt ein echtes Testduell gegen Inya, Baylee, Noor, Sunny oder Ashton und schaut danach je…
- Tag 18 19:00 · `inya_bday_cake` (side/optional, 3 Zeilen) — Inyas Geburtstag in Mamas Küche: Tres leches mit einem streng blickenden Spritzhasen, Livvie schenkt Batterien fürs Radio, Rana einen Bleistift an einer Schnur…
- Tag 19 07:40 · `cup_roster` (main/optional, 7 Zeilen) — Zeynep pinnt die Cup-Liste in Klarnamen an die Arenatüren: „KABOOM, Inya.“ Eine Menge bildet sich, Magnus hält die Heldenkarte neben ihr Gesicht, Gideon sagt „…
- Tag 19 09:00 · `cup_r1` (main/optional, 7 Zeilen) — Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung u…
- Tag 19 11:50 · `cup_r2` (main/optional, 4 Zeilen) — Runde 2 nach Bilanz. Gideon spielt Ed an Tisch eins herablassend weg; danach Baylees neun Wörter am Geländer, die Scouts oder Gideons Tisch. Mittagessen mit Ta…
- Tag 19 13:20 · `cup_r3` (main/optional, 3 Zeilen) — Rowans dritte Runde, dann die Szene des Tages an einem anderen Tisch: Rana, die das Jahr wiederholt, hat gegen Freya Matchball, und ihre Hände stocken. Ein Bli…
- Tag 19 14:10 · `cup_r4` (main/optional, 4 Zeilen) — Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.
- Tag 20 10:00 · `cup_draw` (main/optional, 3 Zeilen) — Top 8: Auslosung in der Arena mit Hana; Gani führt über die Bühne, Georgie zählt Schritte. Wer draußen ist, spielt auf den Terraces in Nathans Wooden-Spoon-Kla…
- Tag 20 14:00 · `cup_f8_a` (main/optional, 3 Zeilen) — Türen um 14:00, Rowan wartet im Tunnel, wo der Lärm am schlimmsten ist; Viertelfinale auf der Arena-Bühne (Duell = Spiel 1, Spiel 2 erzählt). Zuschauer wählen …
- Tag 21–22 09:00 · `cupwk_row` (side/optional, 4 Zeilen) — Am Sonntag nach dem Cup liegt Gebäck „FOR MISS KABOOM“ auf Inyas Stufe; Hedda und Tobias fühlen sich belogen, Nathan zählt ihre Ranked-Niederlagen. Rowan bezie…
- Tag 21–25 12:30 · `sunny_notes` (side/optional, 4 Zeilen) — Vier Zettel von Sunny an der Tür von Bungalow 7 („Not worried. Counting.“, eine große Eins). Nathan liest sie alle vor und legt eine ROMANCE-Seite an.
- Tag 22 13:00 · `umb_gw_invite` (main/skippable, 6 Zeilen) — Montag, Tag 22: Nathan kommt mit einer Bratpfanne angerannt: „GHOST WATCH. Tonight. The Quad. Ten o'clock.“ Leute hätten nachts ein Licht in Umbra House gesehe…
- Tag 22–25 18:30 · `lilia_recruit` (main/mandatory, 5 Zeilen) — Lilias erster Auftritt und der größte von Akt 1: Sie kommt allein zur Commons-Reihe (oder dorthin, wo Rowan ist), die Insel verstummt vor ihr. Sie nennt die ei…
- Tag 22 22:15 · `umb_ghost_watch` (main/branch, 7 Zeilen) — Fassung A: Auf den Nordstufen des Quads sitzt ein kleines Publikum in Decken und starrt zum Kamm. Um 22:40 wandert ein Lichtschlitz durch das Erdgeschoss von U…
- Tag 23 07:00 · `umb_gw_tell` (main/branch, 3 Zeilen) — Wer die Geisterwache verpasst hat, bekommt sie am Morgen von Nathan nachgespielt: das Licht, Sammys Satz, Tavitas tiefe Stimme („Ghosts don't need matches.“) u…
- Tag 25 19:00 · `fd_eve_nathan` (spine/skippable, 7 Zeilen) — Am Donnerstagabend sitzt Nathan in Bungalow 7 mit allen seinen Karten im Fächer auf dem Bett und erinnert Rowan an den Draft morgen. Er fragt, etwas zu spät fü…
- Tag 26–60 07:30 · `q_nathan_fallen` (side/branch, 13 Zeilen) — Fällt Brant im Akt 2, während Nathans Quest noch läuft und die Karten nicht zurück sind, hat jemand den Fall über Nacht zu Ende ermittelt: Auf Brants Tisch lag…
- Tag 26 18:30 · `fd_sign` (spine/skippable, 3 Zeilen) — Am Freitagabend sind die hinteren Tische der Sleeve & Binder zu zwei langen Reihen geschoben. Dex lost die Pods aus einem Würfelbeutel aus, Mika sitzt als Judg…
- Tag 26 21:15 · `fd_walk` (spine/skippable, 14 Zeilen) — Nach dem ersten Draft fährt das Shuttle nicht mehr, und den Nachtkarren will Nathan nicht („You can't sit down after a night like this!“); Rowan und Nathan geh…
- Tag 28–56 07:00 · `q_gideon_start` (side/skippable, 6 Zeilen) — Morgens in Bungalow 7 sitzt Nathan mit Toast auf der oberen Koje („first breakfast“) und platzt heraus: „Glove guy asked me if you snore! And if you get letter…
- Tag 31–63 19:20 · `q_gideon_end` (side/skippable, 3 Zeilen) — Sonntagabend nach dem Anruf (ab Tag 61: nach der Übergabe im sechsten Stock; Sonntag 63 erst nach dem Empfang auf der Terrasse, ab 21:20) kommt Gideon auf die …
- täglich · `sleep` (frame/mandatory, 4 Zeilen) — Die allgemeine Schlafszene: Rowan schläft in Bungalow 7 ein und wacht am nächsten Morgen auf, mit einer Nachtzeile, Tageshinweisen der Mitbewohner an bestimmte…
- täglich · `bedtime` (frame/mandatory, 39 Zeilen) — Zwischen Abendende und „You sleep“ (ab der zweiten Nacht, von `sleep` gerufen): Rowan geht heim nach Bungalow 7, Baylee ist ab 22 Uhr „useless“, Nathan redet n…
- Kurzauftritte (1–2 Zeilen): `meet_jessica`, `meet_ashton`, `meet_victoria`, `meet_cas`, `meet_sunny`, `meet_marit`, `ferry_freddie`, `meet_rafa`, `ferry_abel`, `meet_rana`, `meet_teobalt`, `meet_hedda`, `meet_freya`, `meet_trixie`, `meet_maisie`, `meet_fiona`, `meet_leona`, `meet_sammy`, `meet_tobias`, `meet_dmitri`, `pl_r1_watch`, `pl_r2_watch`, `pl_r3_watch`, `deck_rail`, `deck_collars`, `deck_lighthouse`, `deck_seasick`, `lounge_plate`, `lounge_watch`, `lounge_galley`, `lounge_benches`, `lounge_binder`, `inya_rematch`, `stern_wake`, `stern_cage`, `bridge_overlook`, `bridge_chart`, `bridge_binoculars`, `meet_ed`, `meet_viktor`, `meet_mikoto`, `meet_branden`, `meet_eberhart`, `meet_gideon`, `meet_tomi`, `meet_anni`, `table_challenge_gideon`, `inya_rolls`, `ferry_pippa_georgie`, `meet_magnus`, `meet_noor`, `meet_livvie`, `meet_junho`, `meet_eloise`, `day2_walk`, `or_season_pull`, `or_season`, `or_tour`, `bt_fetch`, `rl_start`, `freya_evening`, `or_tour_commons_talks`, `umb_lore_bell`, `pick_3`, `umb_rollcall`, `cp150_d3`, `end_3`, `pick_4`, `end_4`, `pick_5`, `cp150_d5`, `end_5`, `date_pippa`, `bf_wood`, `bf_figures`, `bf_dance`, `bf_shell`, `bf_round`, `freya_public`, `tf_choice`, `freya_open`, `baylee_dawn`, `cup_f8_b`, `cup_f8_c`, `marit_matinee`, `umb_ghost_inside`, `umb_gw_fetch`, `sunny_hold`, `umb_storm`, `fd_rail`, `q_livvie_faint`, `q_mikoto_release`

### Kennenlernen (`met_nathan`)

- **Sicher** kennengelernt in: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“). Ab dann stellt sich Nathan Whisper **nie wieder vor**.
- Möglich auch in: `placement_r3` (Tag 1, „Placement Runde 3“), `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“), `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“), `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“), `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“)

### Was Rowan über Nathan Whisper erfahren kann (76 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `nathan_habit` [habit] 'No offense' — always after the offense — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › Option „"Which sock is me?"“]
- `nathan_x_anime` [hobby] He has seen every fighting anime ever made, argued over at full volume with four brothers, and thinks Dandadan is basically a documentary. — *möglich*: Freetime bex [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]; Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]; Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k] › wenn nicht !!s.va…]
- `nathan_x_asks_before_telling` [family] His mom taught him to ask before telling somebody's secret, not after. — *möglich*: `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done]
- `nathan_x_brothers` [family] His brothers are Dom, the oldest, then Nicky, and Paulie, the baby, who is eleven; Nathan is the third. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"Baylee says you've been like this since the harbor. What were you like…]
- `nathan_x_cant_look` [tic] He cannot bear to look at his own ladder position and sends Rowan to look for him. — **sicher**: `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“); *möglich*: `sleep` (täglich, „Schlafen und Aufwachen“) [wenn nicht s.day === TOD_DAY && !tod_attended && s.minutes >= 330 && s.minutes …]; `or_board` (Tag 2, „Die Ladder-Tafel klappert zum ersten Mal“) [wenn nicht s.minutes >= HM("07:50")]
- `nathan_x_clubs` [hobby] He joined the astronomy club to look for evidence, and the swim squad by accident, though he can't swim. The Battle Team has no sheet. — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; Freetime nathan [wenn nicht !!s.flags[k] › wenn !f(s)]; Freetime nathan [wenn nicht !!s.flags[k] › Option „"What else did you sign?"“]; Freetime tomi [wenn nicht !!s.flags[k] › Option „"So who joined what?"“]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; +1
- `nathan_x_crab_notes` [habit] His class notes are mostly drawings: one very good crab. — *möglich*: `or_hall` (Tag 2, „Orientation in der Monia Hall“) [wenn s.vars.or_seat === k]; Freetime nathan [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Want to go o…]; Freetime dmitri [wenn nicht !!s.flags[k] › wenn nicht f.some(g => g(s))]
- `nathan_x_dorm` [history] He lives in Bungalow 7 in the Commons, with Baylee and Rowan. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons as well, …]; Freetime nathan [wenn nicht !!s.flags[k]]
- `nathan_x_duffel_label` [family] His duffel is labeled OPEN ME AND DIE, with a tidier 'please don't' beneath it in another hand. — *möglich*: `stern_cage` (Tag 1, „Der Gepäckkäfig am Heck“)
- `nathan_x_ed_believer` [relation] He counts Ed, the boy in the cowboy hat, as the one person who believed his fourth-major sum. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"That notebook. Evidence of what?"“ › wenn !chat_nathan_3]
- `nathan_x_loses_socks` [habit] He loses socks constantly: four on the crossing alone. — *möglich*: `lounge_benches` (Tag 1, „Unter den Lounge-Bänken – Teobalts Hefter“) [wenn nicht !(follow_nathan) › wenn nicht !(follow_baylee)]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about Nathan's socks instead.“]
- `nathan_x_marcy` [history] At twelve he shouted 'HI, MARCY' across a silent school bus, and the whole bus said it back for a month; he still says hello first. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"Does it ever go wrong? Saying everything out loud, at that volume?"“ ›…]
- `nathan_x_mom_boosters` [family] His mom packed three booster packs in his bag 'for making friends', and he texts her at once when one works. — *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [Option „"I'd like the sea too. Let's duel for it: the winner gets the window be…]
- `nathan_x_mom_cries` [family] His mom cried when he got in, but she cries at soup commercials too; his brothers asked 'for CARDS?' — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"And what did four boys and one bathroom say when you got in here?"“ › …]
- `nathan_x_narrates_hand` [habit] Under pressure at a table he explains his own hand out loud, card by card, to his opponent, and only notices afterwards. — *möglich*: `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“); `cup_watch` (Tag 19, „Cup von außen“)
- `nathan_x_porch_light` [habit] He has started leaving Bungalow 7's porch light on, 'for moths'. — *möglich*: `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done]
- `nathan_x_reads_fast` [habit] Since Rowan read him his own notebook aloud and they reordered it (one line a card, capitals, colors for places), he can read his case pages back fast himself; usually reading his own notebook is 'like wading'. — *möglich*: `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“)
- `nathan_x_reads_walls` [habit] He reads everything posted on a wall, down to the ferry's passenger list that nobody else reads. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat]
- `nathan_x_roommate_rules` [habit] He is writing roommate rules for Bungalow 7 (rule four: not saying is allowed). — *möglich*: `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done › Option „"I'd rather not say, Nat…]
- `nathan_x_snores` [tic] He snores like a chainsaw, "a friendly chainsaw", as his mom puts it, and warns everyone in advance. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `first_night` (Tag 1, „Die erste Nacht in Bungalow 7“)
- `nathan_1` [trait] He says whatever he is thinking, at full volume, and is honestly surprised when it lands badly. — **sicher**: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); *möglich*: `placement_r3` (Tag 1, „Placement Runde 3“) [wenn $placement_r3 === id]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › wenn follow_nathan]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › wenn nicht !(follow_nathan) › wenn nicht !ship_k…]; +7
- `nathan_2` [trait] He snores, leaves wet towels on other people's beds and eats in his. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `bedtime` (täglich, „Schlafenszeit“) [wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) ===…]; `night_rest` (täglich, „Das Nachtstück (Schlaf, Traum, halbes Aufwachen)“) [wenn pp_day2_note && ((V(s).night_n || 0) % 6) === i]; Freetime nathan [wenn s.minutes >= 600 && EVEN(s)]; Freetime nathan [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › wenn !row_knows_handle]; +3
- `nathan_3` [trait] He is one of four brothers from Brinehaven, a harbor town, and grew up shouting to be heard at dinner. — *möglich*: `first_night` (Tag 1, „Die erste Nacht in Bungalow 7“) [Option „"Were you, Nathan? Scared, I mean?"“]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"Baylee says you've been like this since the harbor. What were you like…]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"How are you finding it so far?"“ › wenn !nathan_room_feel]; Freetime nathan [wenn nicht !!s.flags[k] › Option „"Well played today, Nathan."“]; Freetime nathan [wenn nicht !!s.flags[k] › wenn !f(s)]; +1
- `nathan_4` [trait] He owes the Commons betting pool money and keeps betting on himself. — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › Option „"How much do you owe Tomi now?"“]; Freetime tomi [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]; Freetime tomi [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]
- `nathan_5` [trait] He is loyal in a blunt way: he will insult you to your face and flatten anyone who does it behind your back. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]
- `nathan_6` [trait] He believes in aliens, bigfoot and a secret fourth major, and has a notebook of evidence. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"That notebook. Evidence of what?"“ › wenn !chat_nathan_3]; Freetime nathan [wenn s.minutes >= 600 && ODD(s)]; Freetime nathan [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"What's in the notebook?"…]; Freetime nathan [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"She's real, …]; Freetime nathan [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"What did Ash…]; +1
- `nathan_7` [trait] He calls his mother every Sunday and holds the phone away from his ear. — **offen**
- `nathan_8` [trait] He was told all through school that he was stupid and decided that being honest was the one thing he could be best at. — *möglich*: `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) [wenn f.every(g => g(s))]
- `nathan_x_bad_with_secrets` [trait] He had never kept a real secret; he once told somebody about their own surprise party. — *möglich*: `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done › Option „"That's the right order.…]
- `nathan_x_loud_cover` [trait, tief] When people avoid him he gets louder, so that nobody notices it hurts. — *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Join the crowd at th…]
- `nathan_x_no_coins` [trait] He never seems to have coins on him and offers a button instead. — *möglich*: `lounge_galley` (Tag 1, „An der Kombüsenluke“) [wenn nicht !(follow_nathan)]
- `nathan_x_no_secrets_left` [trait] He says he has no secrets left, because he has told each one to somebody within the hour, so he says he wouldn't have lasted one round of Truth or Dare. — *möglich*: `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“)
- `nathan_x_tells_everyone` [trait] He cannot keep news to himself; whatever he hears, the whole boat hears. — *möglich*: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons as well, …]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]
- `nathan_x_alien_tooth` [event] In Port Mulligan he bought a 'genuine alien tooth' for three SC. Tomi says it's a shark's; it is. — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › wenn d.indexOf(s.day) >= 0]; Freetime nathan [wenn nicht !!s.flags[k] › wenn !f(s)]
- `nathan_x_ask_first` [event] After spreading Rowan's Wildcard news without asking, he wrote ASK on the back of his hand: next time he asks first. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]
- `nathan_x_asked_lilia` [event] When Prof. Santángel opened Season 1 on the Quad, Nathan asked him, loudly, whether Lilia Mann actually exists. ('She exists, Mr. Whisper. She is training.') — **sicher**: `or_season` (Tag 2, „Santángel eröffnet Season 1“)
- `nathan_x_bet_herrings` [event] On Rally day he bet one Smug Coin on Rowan's team, the Herrings, at Tomi's eleven-to-one odds; he was Tomi's only customer on them. — **sicher**: `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“)
- `nathan_x_bet_no_wildcard` [event] He bet four Smug Coins in the lounge pool that the Wildcard was not on the boat at all. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › Option „"Who's yo…]
- `nathan_x_cannonball` [event] On Beach Day he cannonballed between every point and landed on a Rare Hall playmat; Bex filmed it from two angles for the premiere. — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s…]; Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn nicht !!s.flags[seen] && !!s.fla…]; Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn nicht !!s.flags[k] › wenn !f(s)]
- `nathan_x_case_cards` [event] In his third week or later he opened a case in the evidence notebook, one word on a new page: CARDS. Commons first-years were losing cards, he was sure it was Brant Kessler, and he wanted it written down, not just known. — *möglich*: `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“)
- `nathan_x_case_closed` [event] His case closed when Brant handed the cards back one by one while Nathan read the owners' names from the notebook. Last line, in his own capitals: CASE CLOSED. I WAS RIGHT. — *möglich*: `q_nathan_return` (Tag 13–25, „The Evidence V – Case closed“)
- `nathan_x_checked_bunk` [event] He noticed Rowan's empty bunk and checked it twice in the night, at two and at four. — *möglich*: `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done]
- `nathan_x_crossed_own_rares` [event] He crossed his own two Rares out of the case himself, because he had said 'deal' first: a bet, not a mugging. He left the line readable 'so people can see I was HONEST about it'. — *möglich*: `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) [Option „"Nathan. You said 'deal' first. Everyone saw that too."“ › wenn !!(s.sc…]; `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) [Option „"You were playing for Mikoto's card. Write that."“ › wenn !!(s.scenesDo…]; `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) [Option „"How did he get yours, exactly?"“ › wenn !f(s)]
- `nathan_x_ghost_watch` [event] He held a ghost watch on the Quad with a frying pan, 'in case', and called it a total success because he never needed the pan. — *möglich*: `umb_ghost_watch` (Tag 22, „Geisterwache auf dem Quad“); `umb_ghost_inside` (Tag 22, „Wache unter dem Baum, während der Quad zusieht“); `umb_gw_tell` (Tag 23, „Nathan erzählt von der Geisterwache“)
- `nathan_x_moth_book` [event] While keeping the Freya secret he had to pretend to like moths, and bought a book about them. — *möglich*: `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“) [wenn freya_nathan_secret]
- `nathan_x_nobody_won` [event] Brant fell before the case was closed. Nathan read him two names in Ward B and stopped, then wrote CASE CLOSED and, where I WAS RIGHT should have gone, NOBODY WON. — *möglich*: `q_nathan_fallen` (Tag 26–60, „The Evidence – Fassung Brant fällt“) [über q_nathan_fallen › Option „"You don't owe him anything, Nathan."“]
- `nathan_x_not_invited_tod` [event] Fiona didn't invite him to her Truth or Dare: 'not your kind of evening, Nathan.' He agrees he'd have told everybody everything by breakfast. — *möglich*: Freetime nathan [wenn nicht !!s.flags[k]]
- `nathan_x_on_air` [event] He read his case live on The Top Deck from the reordered notebook without stumbling. It was the first time he saw Bex's face; she told him to come back, and meant it. — *möglich*: `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
- `nathan_x_placement` [event] He beat Hedda and Pippa in the placements and finished 2–1 or 3–0, depending on his last game. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn Y3(s) === "nathan"]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn nicht Y3(s) === "nathan"]; Freetime nathan [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; Freetime nathan [wenn nicht !!s.flags[k] › wenn !f(s)]
- `nathan_x_placement_r1` [event] He beat Hedda in his first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_nathan]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_hedda_seen]
- `nathan_x_placement_r2` [event] He beat Pippa in his second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_nathan_done]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_pippa]
- `nathan_x_shell_story` [event] At the Bonfire Mixer his shell story about his brothers and a canoe went on so long that Mama took the shell off him. — *möglich*: `bf_ghost` (Tag 5, „Fionas Geistergeschichte“); Freetime nathan [wenn nicht !!s.flags[k] › wenn !f(s)]; Freetime cas [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `nathan_x_signed_petition` [event] He signed Hedda's petition against his own shouting, twice. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_nathan_done › Option „"Did you sign Hedda's petition?"“]
- `nathan_x_stood_up_to_brant` [event] In the second week he stood up to Brant Kessler on the Terraces, loudly, over Mikoto's Rare, played him for it and lost two of his own Rares; Mikoto got his card back. — *möglich*: `w2_brant` (Tag 8, „Nathan gegen Brant“)
- `nathan_x_week1` [event] In the first ladder week he won three and lost five, and penciled an arrow next to his own name on the printed sheet. — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s))]; Freetime nathan [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"How's the la…]
- `nathan_x_haunted_theory` [opinion] He believes the story that a whole class went up to Umbra House one night and never came down; Tomi sold it to him at breakfast. — **sicher**: `or_umbra` (Tag 2, „Der Blick auf Umbra House am Ende der Quad-Runde“)
- `nathan_x_likes_sammy` [opinion] He thinks Sammy is all right: Sammy holds the door for him even when he isn't near the door. — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › Option „"Sammy fell over a log."“]
- `nathan_x_loves_gray` [opinion] He has decided gray is the best color because it goes with everything. — **sicher**: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); *möglich*: `deck_collars` (Tag 1, „Kragen zählen auf dem Vordeck“) [wenn nicht !(follow_nathan)]
- `nathan_x_rabbit_names` [opinion] He had a list of names ready for the rabbit behind Mama's kitchen. All of them were vetoed. — *möglich*: `q_inya_hutch` (Tag 13–75, „Under the Bunk V – Commodore“) [wenn !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s)]
- `nathan_x_set_choir` [opinion] He has four Harpyformer Choirs and was sure they came from the very first boxed set; they came from the community. His name for the set: CARDS TWO. — *möglich*: `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“)
- `nathan_x_witness_trust` [opinion] At the very back of the evidence notebook, in block letters inside a box, he wrote Rowan's name and underneath: THE ONE WITNESS I TRUST. — *möglich*: `q_nathan_return` (Tag 13–25, „The Evidence V – Case closed“); `q_nathan_fallen` (Tag 26–60, „The Evidence – Fassung Brant fällt“) [über q_nathan_fallen › Option „"You don't owe him anything, Nathan."“]
- `nathan_want` [want, tief] To prove he is not the dumb one. — **offen**
- `nathan_x_shut_up` [want, tief] At home he is 'Nathan, SHUT UP'; he came to the island to become a different word. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"And what did four boys and one bathroom say when you got in here?"“ › …]
- `nathan_fear` [fear, tief] Being laughed at for something he cannot help. — **offen**
- `nathan_x_always_scared` [fear, tief] He says he is scared all the time, of everything, and just does it louder. — *möglich*: `first_night` (Tag 1, „Die erste Nacht in Bungalow 7“) [Option „"I was, honestly. My hands shook the whole time."“]
- `nathan_x_far_from_home` [fear, tief] He admits he is a bit scared: nobody here is from anywhere near where he is from. — *möglich*: `first_night` (Tag 1, „Die erste Nacht in Bungalow 7“) [Option „"Were you, Nathan? Scared, I mean?"“]
- `nathan_like_1` [like] Being argued with loudly — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › Option „"Which sock is me?"“ › Option „"Put him back …]
- `nathan_like_2` [like] Food, any food, shared — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `lounge_galley` (Tag 1, „An der Kombüsenluke“) [wenn nicht !(follow_nathan)]; `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“) [wenn nicht !(follow_nathan)]; Freetime nathan [wenn nicht !!s.flags[k] › Option „"Supper's at six, right?"“]
- `nathan_like_3` [like] People who say what they mean — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › Option „"Which sock is me?"“ › Option „"He'd take off…]
- `nathan_like_4` [like] Anyone who listens to the evidence notebook — *möglich*: `bedtime` (täglich, „Schlafenszeit“) [wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) === k › wenn nicht TOPIC(s) ===…]
- `nathan_like_5` [like] Rowan keeping his word — **offen**
- `nathan_dislike_1` [dislike] Being called stupid — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Nobody's hid…]
- `nathan_dislike_2` [dislike] Whispering, hints, sarcasm he does not get — *möglich*: Freetime nathan [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"What would you tell it?"…]; Freetime nathan [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"Oh, yes. Tell the spoon.…]
- `nathan_dislike_3` [dislike] Bullies who pick on small kids — **offen**
- `nathan_secret` [secret, tief] {H=nathan?THE REAL NATHAN (Days 1–26). |}Third of four sons of a Brinehaven plumber, Ethan Whisper, and a dental receptionist, Angie. Dyslexic, undiagnosed until fourteen, called thick by teachers and by two of his brothers. He made a virtue of the one thing he had: he would never lie, never pretend, never be the kid who smiled and said nothing. He got into the Academy on a regional War Counselors run that surprised everyone including him, and he is so proud he cannot stop talking. He is not clever and he is never malicious; every wound he deals is an accident and he feels terrible when it is explained to him, slowly. He likes Rowan enormously and immediately ('my roommate's top ten on the ladder, he's basically famous, he's also broke, it's fine') and without knowing it he is the first person on the island to treat Rowan's poverty as simply a fact rather than a shame. He stood up to Brant Kessler in week two for squeezing cards out of Tomi's customers — loudly, publicly, got his own rares taken for it, and was planning to 'handle it'. He is a devoted listener of Bex Calloway's show and has never been closer to her than the studio glass. Private joke: his evidence notebook is titled 'STUFF THEY DON'T WANT ME TO KNOW (ME SPECIFICALLY)'.
The GM's job in Days 1–26 is to make the player find him annoying and then, against their will, fond of him — at least one moment of clumsy, real kindness (he gives Rowan his spare sleeves; he tells a sneering Spectral kid that Rowan 'could beat you with a phone'){H=nathan? — so that it lands later, when he is no longer the one behind his own face|}. — **offen**
- `nathan_deck` [deck] Plays War Room (War Counselors). — **sicher**: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [Option „"I'd like the sea too. Let's duel for it: the winner gets the window be…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn $placement_r3 === id]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“); `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; +3

### Was Nathan Whisper über Rowan erfahren kann

- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]
- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); +4
- `rowan_x_plays_online` He knows most decks from playing against them online, never from across a real table. — `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Online? Good. In person? No idea. I've never done it."“]; `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"I've played against it. Online, a lot."“]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — **sicher** `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `first_night` (Tag 1, „Die erste Nacht in Bungalow 7“) [Option „"I was, honestly. My hands shook the whole time."“]
- `rowan_deck` Plays Gather That Storm!. — **sicher** `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [Option „"I'd like the sea too. Let's duel for it: the winner gets the…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn $placement_r3 === id]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]; +4
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › w…]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r3` (Tag 1, „Placement Runde 3“) [wenn $placement_r3 === id]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_nathan › wenn s.duels["placement_rana"] === "won"]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r3` (Tag 1, „Placement Runde 3“) [wenn $placement_r3 === id]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]; Freetime nathan [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › wenn row_knows_handle]
- `rowan_x_no_fanfare` He would rather his news were not shouted from the rooftops; as Nathan puts it, he is not a banner guy. — `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › w…]
- `rowan_x_only_child` He has no brothers or sisters: it is just him and an aunt. — `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"Baylee says you've been like this since the harbor. What wer…]
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“); `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"I read decklists the way other people count sheep."“]
- `rowan_x_ferry_table` How his game at the ferry lounge table went (against Inya or Gideon, won or lost). — `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `maisie_2` She fixes anything that is put down near her, including things that were not broken. — `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie › wenn follow_nathan]
- `fiona_1` She dresses in black lace, speaks in a deliberately deep voice and does her best to be eerie. — `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona › wenn follow_nathan]
- `sammy_1` He wears a long black coat over his uniform in all weathers and has never been seen to take it off outdoors. — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy › wenn follow_nathan]
- `ed_x_lazy_v_ranch` He comes from the Lazy V Ranch up on the high plains: three thousand acres and one road. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Join the c…]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done › Option „"Out."“ › Opti…]; `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done › Option „"With Freya."“]; `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- `rowan_x_stranger_matinee` He played the Brooding Stranger in Marit's Sunday matinee of 'The Second Storm Cloud' in the Little Theater, … — **sicher** `marit_matinee` (Tag 21, „Die Matinee“)
- `teobalt_x_fond_of_freddie` He has fallen for Freddie, visibly to everyone before himself. — `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“)
- `rowan_x_kept_fire_rule` At Thursday lunch he told Nathan that what is said at the fire stays at the fire. — `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) [wenn !!F(s, "tod_attended") › Option „"What's said at the fire stays …]
- `hedda_x_petition_nathan` On placement day she started a petition against shouting in the domes, aimed at Nathan Whisper. — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_nathan]
- `rowan_x_placement_r1` How his first placement game, against Rana Marika, went. — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_nathan › wenn s.duels["placement_rana"] === "won"]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_nathan › wenn !R1W(s)]
- `rowan_x_placement_r2` How his second placement game went. — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_nathan_done › wenn PL_POSTED(s, 3) && Y3(s) === "natha…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_nathan_done › wenn PL_POSTED(s, 3) && Y3(s) === "bayle…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_nathan_done › wenn W2(s) === 1]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_nathan_done › wenn W2(s) === 0]
- `rowan_x_firelight_duel` He played a firelight duel on plank two at the Bonfire Mixer. — `bf_duels` (Tag 5, „Duelle im Feuerschein“) [Option „Sit down at plank two opposite Nathan.“]; `bf_duels` (Tag 5, „Duelle im Feuerschein“) [wenn !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]; Freetime nathan [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › wenn told_row_laundromat]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let a very drunk Freya pull him to her door, past her own rule; Hedda and her f… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_lilia_offer` The captain came to him herself, alone and on foot, on a weekday evening, and offered him her Captain's Choic… — **sicher** `lilia_recruit` (Tag 22–25, „Captain's Choice: Lilia kommt zur Reihe“)
- `rowan_x_cup_top8` Rowan made the Freshman Cup's top eight and played on the arena stage. — `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) [wenn SEED(s) > 0]
- `rowan_x_cup_final` Rowan reached the final of the Freshman Cup. — `cup_f8_b` (Tag 20, „Halbfinale“) [wenn nicht !f(s) › wenn DU(s, "cup_sf")]
- `rowan_x_cup_won` Rowan won the Freshman Cup; his name is to be painted on the arena wall. — `cup_f8_c` (Tag 20, „Finale und Preis“) [wenn CHAMP(s) === "rowan"]
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime nathan [wenn nicht !!s.flags[k]]; Freetime nathan [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › wenn !!$lad…]
- `rowan_x_at_truth_or_dare` He was at Fiona's Truth or Dare by the fire at the east end of the cove. — Freetime nathan [wenn nicht !!s.flags[k]]
- `sammy_x_fell_over_log` At Fiona's Truth or Dare he fell over a log; he says it was planned. It wasn't, and his ankle is purple. — Freetime nathan [wenn nicht !!s.flags[k] › Option „"Sammy fell over a log."“]

### Affection zu Rowan

- Start: **14** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("nathan", n)` prüft den Zuwachs ab Start (n = Zielwert − 14).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 14.
- Quellen (143):
  - +2 `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) „Gave him a real game“ [Sieg]
  - +1 `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) „Let him down easy“ [Sieg › Option „"Tell them it was close."“]
  - +1 `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) „Gave him a real game“ [Niederlage]
  - +1 `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) „Took it well“ [Niederlage › Option „"Good game. You earned that one."“]
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [wenn $placement_r3 === id › Sieg]
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [wenn $placement_r3 === id › Niederlage]
  - +2 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Let him work it out“ [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › Option „"Nathan. …]
  - +1 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Told him first“ [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › Option „"That's m…]
  - +1 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Asked him straight“ [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]
  - +2 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Fair deal“ [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]
  - +1 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Said it plainly“ [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]
  - +2 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Let him have that part“ [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]
  - +1 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Asked him straight“ [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]
  - +2 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Has his back“ [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]
  - +1 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Got the chair“ [Option „"Baylee says you've been like this since the harbor. What were you like…]
  - +2 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Asked him seriously“ [Option „"And what did four boys and one bathroom say when you got in here?"“ › …]
  - +3 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Gave him a better word“ [Option „"And what did four boys and one bathroom say when you got in here?"“ › …]
  - +1 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Saw the point of it“ [Option „"Does it ever go wrong? Saying everything out loud, at that volume?"“ ›…]
  - +1 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Heard the Marcy story“ [Option „"Does it ever go wrong? Saying everything out loud, at that volume?"“ ›…]
  - +2 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Argued with the evidence“ [Option „"That notebook. Evidence of what?"“ › wenn !chat_nathan_3 › Option „"Th…]
  - -1 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Told him to keep it hidden“ [Option „"That notebook. Evidence of what?"“ › wenn !chat_nathan_3 › Option „"Ma…]
  - +2 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Listened to the evidence“ [Option „"That notebook. Evidence of what?"“ › wenn !chat_nathan_3 › Option „"Go…]
  - +2 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Took his deck seriously“ [Option „"I've played against it. Online, a lot."“]
  - +2 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Took his deck seriously“ [Option „"I read decklists the way other people count sheep."“]
  - +1 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Warmed up with him“ [über bungalow_nathan › Option „Challenge Nathan to a duel.“ › wenn CHAL_PRE(s) …]
  - +2 `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) „Let him have a witness“ [über bungalow_nathan › Option „Challenge Nathan to a duel.“ › wenn CHAL_PRE(s) …]
  - +1 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Told him straight“ [wenn nicht pl_enc_nathan › Option „"Her name's Rana."“]
  - +1 `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) „Meant it“ [wenn nicht pl2_nathan_done › Option „"Well played, Nathan. Really."“]
  - +1 `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“) „Cheered him up before the board“ [Option „"Then the only way is up."“]
  - +1 `or_board` (Tag 2, „Die Ladder-Tafel klappert zum ersten Mal“) „Read the board for him“ [wenn nicht s.minutes >= HM("07:50") › Option „Find Nathan's line for him.“ › we…]
  - +1 `or_hall` (Tag 2, „Orientation in der Monia Hall“) „Said everybody's scared of her“ [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k › Option „"Everybody…]
  - +1 `or_hall` (Tag 2, „Orientation in der Monia Hall“) „Admired his crab“ [wenn s.vars.or_seat === k › Option „"That's a really good crab."“]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Agreed with him“ [Option „"Let him. It IS a lot of cards."“]
  - +1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Agreed about Tavita“ [Option „"He's a door I'd want on my side."“]
  - +1 `wake_3` (Tag 3, „Aufwachen, Tag 3 (Mittwoch)“) „Wrong room together“ [wenn !EARLY(s) › Option „"What if I walk into the wrong room?"“]
  - +1 `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“) „Saved him a seat“ [Option „"Back row. With you and Baylee."“]
  - +1 `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“) „Said he'd follow him anywhere“ [Option „"Whatever Nathan joins."“]
  - +1 `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) „Cast the deciding vote“ [Option „Vote for the fish pie.“]
  - +1 `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) „Cast the deciding vote“ [Option „Vote for the Chef's Gamble.“]
  - +1 `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) „Promised him the whole story“ [Option „"Every word. Tomorrow at lunch."“]
  - +1 `wake_4` (Tag 4, „Aufwachen, Tag 4 (Donnerstag)“) „Gave him something to say“ [wenn !EARLY(s) › Option „"Whatever he asks, we say the number and sit down."“]
  - +1 `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) „Kept the rule, kindly“ [wenn !!F(s, "tod_attended") › Option „"What's said at the fire stays at the fir…]
  - +1 `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) „Told the funny parts and kept the rest“ [wenn !!F(s, "tod_attended") › Option „Tell him the loud, public parts: the bott…]
  - +1 `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) „Told me straight“ [über freya_morning › wenn !freya_nathan_done › Option „"With Freya."“]
  - +1 `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) „Blinked twice“ [über freya_morning › wenn !freya_nathan_done › Option „"I'd rather not say, Nat…]
  - +1 `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) „Blinked twice“ [über freya_morning › wenn !freya_nathan_done › Option „"I'd rather not say, Nat…]
  - +2 `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) „Trusted me with it“ [über freya_morning › wenn !freya_nathan_done › Option „"That's the right order.…]
  - +1 `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) „Believed in me, sort of“ [über freya_morning › wenn !freya_nathan_done › Option „"You'll last until lunch…]
  - +1 `wake_5` (Tag 5, „Aufwachen, Tag 5 (Freitag)“) „Teased him with a deal“ [wenn !EARLY(s) › Option „"Ask me at lunch."“]
  - +1 `bf_5` (Tag 5, „Frühstück, Freitag (one good thing)“) „Said something kind about him“ [Option „"Nathan, every morning."“]
  - +1 `cp150_d5` (Tag 5, „Table Practicum, zweite Stunde (die stille Minute)“) „Laughed together“ [Option „Look at Nathan.“]
  - +1 `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) „Told the truth about a hard card“ [Option „The one that nearly lost me a game.“]
  - +1 `bf_shell` (Tag 5, „Die Muschel“) „Heard my whole shell story“ [Option „Stay and hear the whole thing.“]
  - -1 `bf_shell` (Tag 5, „Die Muschel“) „Heckled my shell story“ [Option „Heckle him: "Get to the GOAT, Nathan!"“]
  - -1 `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) „Told everyone about my socks“ [Option „Tell them about Nathan's socks instead.“]
  - +2 `w2_brant` (Tag 8, „Nathan gegen Brant“) „Stood next to me against Brant“ [Option „Stand at his shoulder while he plays.“]
  - +1 `w2_brant` (Tag 8, „Nathan gegen Brant“) „Stayed, even though I didn't listen“ [Option „"Nathan. Don't take the bet."“]
  - -2 `w2_brant` (Tag 8, „Nathan gegen Brant“) „Called it just a trade“ [Option „"Come on, Nathan. It's just a trade."“]
  - +1 `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) „Asked for his name for the set“
  - -1 `q_victoria_askers` (Tag 11–90, „The Whole Truth – Die Frager“) „Shooed me off“ [Option „"Nathan. Not now. Ask me later, not her."“]
  - +1 `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“) „Listened to the notebook“ [Option „"Go on. I'm listening."“]
  - +2 `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“) „Said 'we' about the case“ [Option „"Then we write it down. All of it."“]
  - -1 `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“) „Said nobody would read it“ [Option „"Nathan, nobody's going to read that."“]
  - +1 `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) „Made it one line a card“ [Option „"One line for each card. Whose, what, where, which day."“]
  - +1 `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) „Colors instead of words“ [Option „"Colors instead of words. Red for the Terraces, blue for Fridays."“]
  - +1 `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) „Kept the card and lost the name“ [wenn f.every(g => g(s)) › Option „"Keep the card. Lose the name."“]
  - +2 `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) „Made me honest about my own line“ [Option „"Nathan. You said 'deal' first. Everyone saw that too."“ › wenn !!(s.sc…]
  - +2 `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) „Remembered who I was playing for“ [Option „"You were playing for Mikoto's card. Write that."“ › wenn !!(s.scenesDo…]
  - +2 `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) „Made me honest about my own line“ [Option „"How did he get yours, exactly?"“ › wenn !f(s)]
  - +1 `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) „Kept his word to somebody else“ [wenn CB.has(s, k) › Option „"Leave Gideon out. He's not who took the cards."“ ›…]
  - … und 73 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- rowan>nathan +1 ab Tag 1 „roommates“: Bungalow 7: the loud one in the bed by the door.{H=nathan? From Day 27, see Nathan's notes on the Visitor (field 'guest').|}
- baylee>nathan +1 ab Tag 1 „roommates“: Loud like a heifer he once had. Good animal. Baylee was awake the morning he left.
- nathan>rowan +1 ab Tag 1 „roommates“: 'Wildcard.' His famous, broke, top-ten roommate, of whom he is noisily proud.
- nathan>baylee +1 ab Tag 1 „roommates“: Nathan talks; Baylee listens; it suits them both.
- nathan>tomi +1 ab Tag 5 „owes“: Owes the betting pool and keeps betting on himself.
- nathan>brant -3 ab Tag 12 „enemies“: Called him out in front of everyone for squeezing first-years, and had his own rares taken for it.
- nathan>rana +2 ab Tag 1 „friends“: Thinks they are friends. Announced her hold-back to the whole dock on Day 1.
- nathan>odalys +2 ab Tag 1 „friends“: The only person who can shut him up, usually with food.
- nathan>bex +2 ab Tag 3 „admirer“: A devoted listener of The Top Deck; he has never seen the face that goes with the voice.
- nathan>sammy +2 ab Tag 2 „friends“: The umbrella kid from next door. Nathan thinks they get on great.
- nathan>mikoto +2 ab Tag 3 „friends“: The glasses kid laughs at stuff that isn't funny. Nathan gets it. He says stuff that isn't okay.
- nathan>fiona +2 ab Tag 1 „friends“: The spooky one! Nathan thinks she is hilarious and has told her so, loudly, in the kitchen.
- nathan>ed +2 ab Tag 1 „friends“: The cowboy believes every word of the notebook. Finally, somebody.
- nathan>dmitri +2 ab Tag 2 „friends“: The blanket guy never sleeps. Nathan figures that's a superpower and has told him so.
- nathan>rafa +2 ab Tag 5 „friends“: The food guy. Nathan told him the empanadas needed salt and he fixed it. Legend.
- rana>nathan -2 ab Tag 1 „distrusts“: He read her shame off a noticeboard at full volume. She has not forgiven it, though she knows he meant nothing.
- tomi>nathan +2 ab Tag 5 „friends“: Nathan stood up for him against Brant, loudly, and took the heat. Tomi has not forgiven himself.
- brant>nathan -3 ab Tag 12 „enemies“: The loud Commons kid who embarrassed him in public.
- bex>nathan 0 ab Tag 3 „strangers“: A loud first-year in chat. She does not know him.
- odalys>nathan +2 ab Tag 1 „friends“: Loud, hungry, rude: exactly her kind of boy.
- sammy>nathan -2 ab Tag 2 „distrusts“: On the first day Nathan asked him, at full volume, why he was dressed like a wet umbrella.
- mikoto>nathan +2 ab Tag 3 „friends“: 'Nate-kun' says the wrong thing as often as Mikoto laughs at the wrong time. They sat together at the mixer for that reason.
- fiona>nathan -2 ab Tag 1 „distrusts“: He asked her on the first day whether she was ill or 'doing it on purpose'.
- ed>nathan +2 ab Tag 1 „friends“: Nathan from bungalow 7 has the best theories on the island. Ed slept through the night he went to check one.
- dmitri>nathan +2 ab Tag 2 „friends“: Nathan from next door talks even in his sleep; you can hear it from the porch. Dmitri called 'take water' after him on the night of the ban…
- rafa>nathan +2 ab Tag 5 „friends“: Best eater on the row: finishes everything, says what was wrong with it.
- keoni>nathan +2 ab Tag 1 „friends“: Loudest man on the row. Keoni has rehung B7's door for him twice.

Änderungen in Szenen:
- Haltung gideon→nathan -1 (Nathan barged in as an uninvited second carrier, shouting.) — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost) › O…]
- Haltung baylee→nathan +1 (Nathan admitted in the dark that he is scared all the time) — `first_night` (Tag 1, „Die erste Nacht in Bungalow 7“) [Option „"I was, honestly. My hands shook the whole time."“]
- Haltung nathan→baylee +1 (Baylee called him friendly, not annoying) — `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"And what did four boys and one bathroom say when y…]
- Haltung nathan→branden +1 (Loved the lifebuoy run) — `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht met_branden › wenn follow_nathan]
- Haltung gideon→nathan -1 (Called him the glove guy within earshot) — `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › wenn foll…]
- Haltung marit→nathan +1 (Called her the best person he had ever heard) — `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit › wenn follow_nathan]
- Haltung rafa→nathan +1 (Gave him an honest note on the ginger) — `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn nicht met_rafa › wenn follow_nathan]
- Haltung hedda→nathan -1 (Signed her petition twice) — `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › wenn follow_nathan]
- Haltung sammy→nathan -1 (Called his coat a wet umbrella) — `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy › wenn follow_nathan]
- Haltung tobias→nathan -1 (Gawped at his broken nose) — `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias › wenn follow_nathan]
- Haltung dmitri→nathan -1 (Shouted at him while he lay resting) — `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri › wenn follow_nathan]
- Haltung nathan→rana +1 (Rowan made him hear how 'repeating year' sounds) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_nathan › Option „"Her name's Rana."“]
- Haltung hedda→nathan -1 (He celebrated at full volume in a dome while others were st…) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_hedda_seen]
- Haltung pippa→nathan +1 (He waved at her camera to keep it company during their game) — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl_enc_pippa]
- Haltung hedda→nathan -1 (Nearly stepped on a crab at Beach Day) — Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→nathan +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- … +16

### Flags rund um Nathan Whisper (gesetzt → gelesen)

- `bf3_club_nathan` ← `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“) → nirgends gelesen
- `bf3_seat_nathan` ← `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“) → `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“)
- `bf5_good_nathan` ← `bf_5` (Tag 5, „Frühstück, Freitag (one good thing)“) → nirgends gelesen
- `bf5_mixer_nathan` ← `bf_5` (Tag 5, „Frühstück, Freitag (one good thing)“) → nirgends gelesen
- `bf_duel_nathan` ← `bf_duels` (Tag 5, „Duelle im Feuerschein“) → `bf_duels` (Tag 5, „Duelle im Feuerschein“)
- `bf_nathan_heard` ← `bf_shell` (Tag 5, „Die Muschel“) → `bf_ghost` (Tag 5, „Fionas Geistergeschichte“), Freetime nathan
- `bf_shell_nathan` ← `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) → Logik in 52-bonfire.js
- `bt_nathan_porch_told` ← `bedtime` (täglich, „Schlafenszeit“) → nirgends gelesen
- `chal_nathan_no` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) → nirgends gelesen
- `ferry_nathan_boast` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“)
- `ferry_nathan_lost` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“)
- `ferry_nathan_played` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `placement_r3` (Tag 1, „Placement Runde 3“), `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), +1
- `ferry_nathan_rematch` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `ferry_nathan_won` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“)
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) → `deck_rail` (Tag 1, „An der Bugreling“), `deck_collars` (Tag 1, „Kragen zählen auf dem Vordeck“), `deck_lighthouse` (Tag 1, „Der Leuchtturm am Südkliff“), `deck_seasick` (Tag 1, „Seekrankheit spielen“), +52
- `freya_nathan_secret` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“), `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- `freya_nathan_told` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) → `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“)
- `fw_nathan_boost` ← Freetime nathan → Logik in 93-talk-g2.js
- `fw_nathan_boostno` ← Freetime nathan → Logik in 93-talk-g2.js
- `fw_nathan_brant` ← Freetime nathan → Logik in 93-talk-g2.js
- `fw_nathan_brant2` ← Freetime nathan → Logik in 93-talk-g2.js
- `fw_nathan_cup8` ← Freetime nathan → Logik in 93-talk-g2.js
- `fw_nathan_cupout` ← Freetime nathan → Logik in 93-talk-g2.js
- `fw_nathan_cupwon` ← Freetime nathan → Logik in 93-talk-g2.js
- `fw_nathan_route` ← Freetime nathan → Logik in 93-talk-g2.js
- `lt3_nathan_promise` ← `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“) → `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“)
- `nathan_bet_test` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) → nirgends gelesen
- `nathan_brant_alone` ← `w2_brant` (Tag 8, „Nathan gegen Brant“) → Logik in 93-talk-g2.js
- `nathan_brant_backed` ← `w2_brant` (Tag 8, „Nathan gegen Brant“) → Logik in 93-talk-g2.js
- `nathan_brant_shrugged` ← `w2_brant` (Tag 8, „Nathan gegen Brant“) → Logik in 93-talk-g2.js
- `nathan_brant_warned` ← `w2_brant` (Tag 8, „Nathan gegen Brant“) → Logik in 93-talk-g2.js
- `nathan_carried` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `nathan_count_beat` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“)
- `nathan_gave_booster` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) → Logik in 93-talk-g2.js
- `nathan_gave_tour` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) → `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `nathan_gift_refused` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) → Logik in 93-talk-g2.js
- `nathan_inked` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) → `bridge_list` (Tag 1, „Die Passagierliste am Ruderhaus“), `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“)
- `nathan_list_beat` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“)
- `nathan_lounge_learned` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“)
- `nathan_read_list` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) → `bridge_list` (Tag 1, „Die Passagierliste am Ruderhaus“), `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“)
- `nathan_room_feel` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“)
- `nathan_room_talked` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“)
- `nathan_tell_beat` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“)
- `or_after_nathan` ← `or_bell` (Tag 2, „Die Glocke ruft zur Orientation“) → `or_bell` (Tag 2, „Die Glocke ruft zur Orientation“)
- `pl_enc_nathan` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“)
- `pl_nathan_rana` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → nirgends gelesen
- `q_gideon_nathan` ← `q_gideon_start` (Tag 28–56, „The File I – Zwei Frühstücke“) → Logik in 71-q-gideon.js
- `q_mikoto_echo_nathan` ← `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“) → nirgends gelesen
- `q_nathan_aired` ← `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“) → `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“), Logik in 71-q-nathan.js
- `q_nathan_bex_booked` ← `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“) → `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“), Logik in 71-q-nathan.js
- `q_nathan_challenged` ← `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“) → `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“), `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“), Logik in 71-q-nathan.js
- `q_nathan_coached` ← `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“) → `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
- `q_nathan_dex_once` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) → nirgends gelesen
- `q_nathan_dex_shut` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) → `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“), Logik in 71-q-nathan.js
- `q_nathan_fallen` ← `q_nathan_fallen` (Tag 26–60, „The Evidence – Fassung Brant fällt“) → Logik in 71-q-nathan.js
- `q_nathan_gid_broke` ← `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) → `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
- `q_nathan_gid_lead` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) → `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“)
- `q_nathan_gid_promise` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) → `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“)
- `q_nathan_hedda_signed` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) → `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“), `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“), `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
- `q_nathan_lost` ← `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“) → Logik in 71-q-livvie.js, Logik in 71-q-nathan.js
- … +19

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
