---
id: viktor
kind: profile
---

# Viktor Hale — Profil

> Grundlage: Bibel `cast.CAST.viktor` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Viktor Hale, 21, ist der Mann mit dem Kompass. Er kam spät und unter eigenem Namen auf die Insel, um herauszufinden, was vor neun Jahren mit seinem Vater geschah. Das Kartenspiel ist sein Deckmantel, das Zeichnen nicht: Er will wirklich Illustrator werden und zeichnet den Boden unter allem, auf den Meter genau. Er ist langsam, geduldig und vorsichtig, weil er weiß, wie Gelände Menschen verschluckt; darum zählt er Köpfe, liest Gezeiten und geht trotzdem als Erster über jede Brücke. Was ihn antreibt, ist kein Abenteuer, sondern eine Rechnung, die nicht aufgeht: neun Menschen unter einem Berg, keine Leichen, ein Brief, den seine Mutter unterschreiben sollte.

**Verletzungen (Spielgestalter 9.12.2026):** Viktor lebt ständig in Gefahr, sich ernsthaft zu verletzen (Brücke, Seil, Klippen). Verletzungen ohne Folgeschäden sind auch in Akt 1 erlaubt (Verstauchung wie `umb_viktor_wrist`, Schürfwunden, Krankenstation); verboten bleiben Brüche, Koma und alles, was bleibt.

## Stimme
- **Kurz, tief, mit Pausen.** Ein bis drei kurze Sätze, dazwischen „A pause.“ als eigener Takt. Beleg: "Daylight. Two of you. Water." Three rules, said like one. (`talk_viktor_post_placement`).
- **Gelände statt Gefühl.** Persönliches lenkt er mit einer Tatsache über Boden, Wasser oder Wetter ab. Beleg: "Mm." … "The stream's lower today. It rained in the hills on Monday." (`talk_viktor_classes`, Frage nach den Noten).
- **Er beantwortet oft die vorletzte Frage** und misst, statt zu prahlen: "Better than theirs." Not a boast; a measurement. (`talk_viktor_week2`).
- **Trockener, plötzlicher Witz**, immer ohne Lächeln: "Twice. Once in order." (`talk_viktor_day2`), "It's very tiring, being included." (`talk_viktor_club_fair`).
- **Fälle** (höchstens einer je Szene, immer erfunden): Name, Ort, Jahr, flach wie ein Wetterbericht, dann ein Satz, der die Warnung zieht: "Bridges should be where the map says." Nie Höhlen, Lavaröhren, Einstürze, verschwundene Väter oder Lehrer mit Schülern; das liegt zu nah an seinem eigenen Fall (STYLE Regel 11).
- **Anrede:** „Rowan.“ als ganze Begrüßung (`isle_viktor`), sonst meist gar keine. „Vance“ nur einmal, vom Namensaufruf (`isle_viktor`, wenn noch nicht vorgestellt). Kein Spitzname, kein „mate“, kein „buddy“.
- **Tic „Mm.“:** als ganze Antwort, höchstens einmal je Szene, in den meisten Szenen gar nicht. Ein „good mm“ (`umb_second_walk`) ist die wärmste Form.
- **Er sagt NIE:** „I feel …“, „my dad“ (nur „my father“, und erst nach `umb_journal`), „friend“ über Rowan, „portal“, „alive“, „the other side“, eine Deutung von „the crossing“. Keine Ausrufezeichen, keine Fragen in der Runde („I don't do questions in a circle.“), keine Bitte außer „Don't tell Ed.“ und, ein einziges Mal, „Paper. Dry paper. Please.“ (`umb_storm`).
- **Imperative statt Bitten:** "Boots." "Slit until the bridge." "Look at my boots. Not the river."
- Er hat das Sprechen aus einem Buch gelernt (`umb_storm`): manchmal ein altmodisch genauer Satz, nie Slang.

## Dialogproben
- Stranger, Begrüßung: "Rowan." He checks the compass, then the sky. "Wind's out of the west. That's all the news."
- Friendly, Begrüßung: He moves the salt cellar off the corner of the map so you can see. "Ridge is in. Two days' walking. Don't lean on it, it's wet."
- Friend, Begrüßung (nach `umb_rope_held`): "Rope's dry." A pause. "Yours too, I checked."
- Trusted, Begrüßung (nach `viktor_journal_seen`): A second cup is already poured when you get there. He doesn't mention it, so you don't either.
- Ärger (Rowan drängt auf „official“): "They wrote it down." Flat. "That's the whole of what they did."
- Verlegenheit (jemand lobt seine Zeichnung laut): "It's a floor." He turns the sketchbook face down. "Floors hold still. That's the trick."
- Freude (Rowan bringt ihm einen Ort, der nicht auf seiner Karte ist): "Mm." He's already unrolling the paper. "Show me with your finger. Not with words."
- Karten/Deck: "That one was in a bait tin under the jetty. I still don't know what it does." He plays it anyway. "Neither does your deck."
- Karten/Deck, nach einer Niederlage: "Lost." As if he'd read it off a tide table. "The camel was in the bottom six again. It likes it there."
- Fall (Warnung vor Klippe): "The Corran Head picnic, sixty-six. Seven on the cliff, a blanket each. Six blankets folded in the morning." A pause. "Stay back from the edge."
- Geheimnis bekannt (nach `viktor_journal_seen`, unter vier Augen): "I read the last page again." He doesn't say which book. "It still says tomorrow."
- Geheimnis bekannt, Rowan bietet Hilfe an: "You've helped." A pause. "Keep doing it quietly. That's the help."

## Geheimnisse
- **Wer sein Vater ist und warum er hier ist** (`viktor_6`, `viktor_7`, `viktor_8`, `viktor_x_father_aleksander`, `viktor_x_cave_collapse_letter`, `viktor_x_parcel`, `viktor_x_journal_twelve_pages`): Erfährt Rowan nur in `umb_journal` (frühestens Tag 10, Gate `viktor_trust`, als Tausch „one thing for one thing“). Vorher darf keine Freetime-Zeile „father“, „Hale“ als Familienname oder „nine years“ von ihm bringen. Das Bibel-„how“ zu `viktor_6` („It was my father's“ auf die Jackenfrage) ist inzwischen in `umb_journal` aufgegangen; in der Freetime nicht vorziehen.
- **Wer es weiß:** Ashdown ahnt es seit dem Namensaufruf (sie stockt bei „Hale, V.“, `umb_rc_*`), Silas weiß es (Kinderzeichnung VIKTOR in Zimmer 9, „He knew on the quay“, `umb_door`), Josie behandelt ihn wie jemanden, den sie kennt (Doubles, zerrissener Zettel), sagt nichts. Felix merkt, dass seine Hintergründe Vermessungen sind, und fragt nicht. Ed und Leona wissen nichts; Viktor will das so („Not Ed … Not Leona.“, `umb_journal`).
- **Die Träume** (`umb_ruins_night`): auf der Insel jede Nacht dieselbe Stimme des Vaters, die zählt; „Vitya, you've got taller“; er wacht mit Stiefeln an auf dem Pfad auf. Nur wer `viktor_journal_seen` hat, hört das. In der Freetime höchstens als Folge („Slept. Boots off.“), nie als Deutung.
- **Was er nicht weiß und nicht ahnen darf (Akt 1):** Portal, dass der Vater lebt, wer das Paket schickte (Ashdown, offen), was die zwölf fehlenden Blätter enthalten, was hinter der Tür liegt. Er sagt nie etwas, das „crossing“ oder „keep the time“ deutet; er wiederholt den Satz höchstens („Whatever either of those means.“).
- **Kleinere:** Er schläft nicht in Bungalow 5, wenn er es vermeiden kann (`viktor_1`; „It isn't the snoring.“). Er fällt in zwei Kursen durch (`viktor_5`, gelernt in `q_viktor_start` auf Nachfrage). Er hat die Zaunlücke geschnitten und flickt sie selbst („The groundsman thinks the groundsman did it.“).

## Wünsche und Ängste
- **Wunsch** (`viktor_want`): wissen, was wirklich geschah, und heimbringen, was heimzubringen ist. Klein und täglich: das Gelände auf Papier bringen, bevor das Gras zurückkommt („Somebody ought to have it on paper.“).
- **Angst** (`viktor_fear`): dass die Antwort gewöhnlich ist, und ebenso, dass sie es nicht ist. Konkret: Türen („Mine shake at doors.“, `umb_storm`), Wasser über Fels, ein Seil, das morgens ordentlich aufgerollt daliegt.
- Er fürchtet auch, eingeschlossen zu werden: in Runden, in Gemeinschaft, in Eds Liste („It's very tiring, being included.“). Dahinter steht, dass jeder, dem er etwas erzählt, eine Gefahr für die Suche ist.

## Stärken und Schwächen
- **Stärken:** Orientierung, Knoten, Gezeiten, Wetter, Erste Hilfe; schläft überall (`viktor_4`); ein Gedächtnis für Orte, Stände, Fälle und Jahreszahlen („Thirty-one … thirty-two, if the man with the eels counts“); Geduld; er nimmt nichts mit („We don't take.“); hält Wort.
- **Schwächen:** Er geht allein, auch wenn es dumm ist (Brücke ohne Seil, `umb_viktor_wrist`); er schließt Leute aus, um sie zu schützen, und nennt das „It isn't personal“; Noten und Unterricht sind ihm gleich; er vertraut keiner Amtsperson und deutet jedes Ausweichen als Schuld; er kann keine Gesichter zeichnen (Bibel, Bindung zu Eloise).
- **Im Duell:** Skill 3, unsortierter Haufen „Shifting Sandlands“ (Rowan kennt es als „Sand“), spielt neugierig, wie es ausgeht; kippt nie, außer bei einer Karte, die er nur aus einem bestimmten Notizbuch kennt (Bibel `duel.tilt`; in Akt 1 nicht einlösen).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Er nimmt Rowan zur Kenntnis wie eine Landmarke. Ein Satz Gelände, eine Warnung, fertig. Rowan bekommt Fakten über die Insel (Gezeiten, Pfade, Wetter), nie über ihn. Gute Optionen: still bleiben, nach der Richtung fragen. Schlechte: Familie, Noten, „official“.
- **Friendly (26–50):** Er zeigt Routen auf seiner Karte, schenkt Kaffee nach, erzählt Fälle als Warnung. Er sagt, wo er morgen ist („Low water at four tomorrow. In case.“). Optionen: Route zeigen lassen, einen Ort mitbringen, mit ihm zeichnen, schweigend gehen. Noch keine Fragen nach dem Warum.
- **Friend (51–75, ab Tag 8):** Er fragt Rowan um Hilfe (Seil, Lampe, Deckung) und dankt kurz. Er lässt Rowan neben sich sitzen, ohne die Karte wegzuräumen, und gibt beiläufig Kleinigkeiten preis (Eis, Wüste, Mutter schickt Socken nur nach `umb_storm`). Optionen: ihn decken, mitgehen, schweigen; Fragen nach dem Warum kosten erst, wenn sie vor Zeugen fallen.
- **Trusted (76–100, ab Tag 10):** Er ist der Einzige, mit dem Viktor über das Tagebuch redet, aber nur unter vier Augen und nur in Andeutungen. Er wartet auf Rowan, statt allein zu gehen, und sagt es nicht. Er nennt ihn öfter beim Namen. Optionen: eine Seite mit ihm lesen, die Kinderzeichnung erwähnen (nur nach `umb_door`), ihn bremsen („Daylight.“). Er öffnet sich nie vor Ed, Leona oder Staff.
- Die Arc-Stufe zählt mehr als die Zahl: `STORY.umbra.stage(s)` (0 nichts, 1 Seil gehalten oder Handgelenk, 2 `viktor_trust`, 3 Tagebuch plus Ruinen oder Haus, 4 drinnen mit Lampe). Freetime-Zeilen mit Tiefe brauchen beides, `BOND` und `stage`. `viktor_cut_off` setzt alles auf einen Blick und „Mm.“ zurück.

## Wissenstore
- **`viktor_2` (eigene Karte):** Mit: Rowan darf nach dem Stand fragen, Viktor zeigt Neues („Ridge is in.“). Ohne: Viktor zeigt sie nur, wenn Rowan nach dem Weg fragt.
- **`viktor_12` (Fälle):** Mit: Rowan kann einen Fall anfordern oder einen weitererzählen; Viktor antwortet mit dem einen Detail, das zählt. Ohne: Er erzählt ihn ungefragt als Warnung. Geschichten draus machen kostet (`viktor_dislike_7`).
- **`viktor_journal_seen` / `viktor_8`:** Mit: kurze Andeutungen unter vier Augen („the book“, „the last page“), Rowan darf schweigend dabei sein. Ohne: nichts; „Hale“ von Rowan (über `umb_yearbook_seen`) beantwortet er mit „Not your question to ask.“ oder „Common name.“, und es kostet, wenn kein `viktor_trust` besteht.
- **`umb_door_night` / Zimmer 9 (Zeichnung, Silas):** Mit: Er spricht vom Sonntag (Tag 28) „like the name of a place on a map“; nie mehr. Ohne: kein Wort über Silas, nur Leuchtturm als Geländepunkt.
- **`IMOGEN` (Ashdown = Imogen):** Mit und nach Tagebuch: Viktor sagt höchstens „I'll ask her. Not yet.“ Ohne: er beobachtet Ashdown wortlos („the way you'd take a bearing on a landmark“, `viktor_x_watches_ashdown`).

## Kontinuität
- **Fähre und Ankunft** (`ferry_viktor`, `chat_viktor`, `isle_viktor`): Kurs SSW wegen des Riffs; drei Peilungen; die Kerbe am Berg ist ein Tal (`viktor_notch`/`viktor_notch_done`); Deck „Sand“ unter dem Seil (`viktor_said_deck`), Kamel gegen Lesezeichen, Gezeitentafeln; Reiherfeder vom Kai; Eis und Wüste; „Twenty-one. Also late“; Saltwren '61 (`viktor_case_ferry`), Kettlemoor (`viktor_case_crater`); Bucht 112 Schritte (`viktor_baseline`).
- **Woche 1 (Freetime):** Kaffee am Wasserfall-Sims („only good coffee“), Fälle 300 m zu weit östlich, Pfad „newer ink“; zeichnet den Boden unter dem Modell; Outdoor-Club-Brücke 40 m falsch; Ed geht voraus; „I don't do questions in a circle“ (Truth or Dare); Gezeiten-Fels 40 Minuten; alte Karte vom Hafenmeister; Eiswinter.
- **Bereits erzählte Fälle (nicht wiederholen):** Saltwren '61, Kettlemoor, Pennick Strand, Ashbeck '52, Glasshollow '82, Quillan '90, Brackwater Sound '74 (Flag `viktor_case_brackwater`), Hollin Gill '68, Sealstone Steps '59, Ommery '71, Harrowdale '71, Dunmarrick lock '52, Wexley harbor clocks '79. Bibel nennt noch Thornrigg Edge (unerzählt, frei).
- **Arc 1** (MAIN_PLOT): Seil-Anfrage Tag 8 (`umb_rope_yes`/`umb_rope_held`, sonst `umb_viktor_wrist`); Lampe, zweiter Gang (`umb_second_walk`); Deckung (`umb_covered_viktor`); Tagebuch am Wasserfall (`viktor_journal_seen`, Schuld `umb_owes_secret` bis `umb_secret_paid`); Ruinen-Nacht (`umb_ruins_night`, Mosaik „two people at a table“); Spülküche (`umb_scullery`, „We don't take.“); Geisterwache (`umb_ghost_was_us`); Sturm (`umb_storm`, Socken, „I learned to talk from a book“); Sternfigur (`umb_star_fig`, „That's not me. I'm here.“); Tür (`umb_door`, Termin Sonntag Tag 28); `umb_last_evening`.
- **Feste Details:** Bett an der Tür in B5, nie benutzt; Mulligan samstags 18:00 (Tag 6, 13, 20), doppelter Kaffee, Zettel „V. HALE“, Josie zerreißt ihn; ab Tag 15 abends 18–20 Netze flicken im Bootshaus; Gull Rock: „He signed first. He would.“ (`umb_islet_viktor`).
- **Ungelesene Flags als Anknüpfung:** `viktor_case_*` (Rowan hat welchen Fall gehört → später darauf verweisen statt neu erzählen), `viktor_baseline`, `or_viktor_keeper`, `or_viktor_ridgepath`, `umb_rc_viktor`, `umb_boat_viktor` (Finger auf UMBRA II), `umb_islet_viktor`, `umb_star_eye_viktor`, `umb_storm_viktor`, `umb_spoke_for_viktor`, `umb_named_viktor_ashdown`, `chal_viktor_no`, `rel_ed_viktor`, `rel_leona_viktor`; `viktor_warned` hängt an der toten Anhörung.
- **Freetime-Nachklänge (Arc 1, je einmal, `FWL.viktor` in `93-talk-g2.js`; nie mit `viktor_cut_off`):** Handgelenk bis Tag 16 („Fell out of bed.“ … „Left side.“), Seil („You held the rope … You don't talk about it.“ A pause. „Good.“), Vertrauen („Rowan.“ ohne Pause, die Karte rückt zur Seite), Tagebuch („I read the last page again … It still says the same thing.“). Expedition eins: eigene week2-Zeile, wenn Rowan dabei war.
- **Quest „A Face from Life“ (eigene, Akt 3, Tag 62–95):** Im Design Lab, eine Lampe, das leere Oval über dem Klippenpfad; Felix' Zettel (orange Stift, „FROM LIFE“, Donnerstag Tag 95, fünf Uhr). Rowan lernt `viktor_9`, `viktor_13`, auf Nachfrage `viktor_5` (GD140 ist einer der zwei Kurse; ein F wäre das zweite → Probezeit, Liste der Kanzlerin). „You'd have to sit still. And I'd have to look at you.“ Sitzungen jeden zweiten Tag (werktags drei, am Wochenende zehn) am Klippenpfad/Wasserfall oder an Rowans Ort (Fährsteg, Stufen von Bungalow 7, Terrassen); Regen → Design Lab. Die Zeichnung: Höhenlinien (`viktor_x_q_contours`), dann Augen („I've never got as far as eyes.“), dann fertig („Done.“). Er lacht einmal laut, über Leonas Zeugin (`viktor_x_q_laughed`). Vatersatz nur bei Trusted + `viktor_journal_seen`: „I drew my father once. After. Got the nose wrong. Didn't do faces after that.“ (`viktor_x_q_father_nose`; auf „After“ geht er nie wieder ein). Ende A: Auszeichnung, Studie an Rowan, er sieht Rowan an; B (Gretas Foto): knapp bestanden, „Mm.“; C: zweites F, Probezeit, „I'm still here.“ (`viktor_x_q_probation`). Danach hängt das Ergebnis an der Kritikwand. Zeichnet Ed als Affen mit Cowboyhut („Hats hold still.“), wenn Ed die Wette gewinnt. Verpasst Rowan eine Sitzung, sagt Viktor in der nächsten nur, wo er war („Yesterday. I was on the jetty.“ … „The ground held still. It always does.“), kein Vorwurf. Saß Rowan nie, hängt bei C sein altes Blatt (Klippenpfad): „Not your F.“ „My oval.“ Das Foto bei Greta entsteht vor dem Schaufenster von Holm Photographic (kein Innenraum).

## Beziehungen
- **Ed:** Er zählt ihn mit, ohne es zuzugeben („I'm looking at the rocks. He happens to be on them.“), trägt die zweite Flasche, sagt aber „Don't tell Ed“ zu allem, was zählt. Ed bekommt nie das Tagebuch: „He'd go up there with a torch and a song.“
- **Leona:** Kollegin, keine Vertraute. Sie tauschen Fälle über Salz; sie bekommt kein Wort über das Haus („She'd make it a case.“). Vor ihr spricht er schneller, das merkt nur Rowan.
- **Tomi:** praktisch. Tomi fragt nicht und verkauft der Reihe die Schatzsucher-Version. Viktor zahlt dafür nicht, er sorgt nur dafür, dass Tomi nie lügen muss.
- **Josie, Silas, Ashdown, Vicar:** Erwachsene, die etwas wissen. Josie wird geduldet, weil sie nicht fragt; Silas und Ashdown beobachtet er; der Vicar ist das Amt, das den Brief schickte. Freetime zeigt das nur in Blicken.
- **Eloise und Felix:** die zwei, mit denen er zeichnet, ohne zu reden. Eloise am Wochenende (`viktor_11`, noch ungelernt), Felix nur im Studio.
- **Saoirse:** ab Tag 15 die Person mit Boot und ohne Neugier; mehr als Rowan sieht sie nicht.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 21 J. · **männlich (he/him)** · GD · commons B5 · Deck „Shifting Sandlands (explorer pile)“ · nicht romanceable

### Auftritte in erzählten Szenen (46)

- Tag 1 18:00 · `supper_call` (spine/mandatory, 5 Zeilen) — Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, …
- Tag 1 · `meet_viktor` (character/optional, 100 Zeilen) — Ganz vorn am Bug sitzt ein älterer Commons-Student mit Kompass, Seil und Karte und peilt die Insel an; Rowan lernt Viktor Hale kennen, der wenig sagt, die gedr…
- Tag 2 11:00 · `or_tour_stations` (spine/mandatory, 10 Zeilen) — Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde en…
- Tag 3–19 19:30 · `umb_inquest` (main/optional, 8 Zeilen) — Nach dem Abendessen sitzen Viktor und Leona am Ende von Mamas langer Tafel, ein Salzstreuer zwischen ihnen wie eine Schachuhr: Er erzählt alte ungelöste Fälle,…
- Tag 6–20 18:00 · `umb_mulligan` (main/optional, 6 Zeilen) — Samstagabend in der Hafenbar The Mulligan: Über der Tür innen „J. HART · LICENSEE“, am Tresenende Viktor mit doppeltem Kaffee und Karte. Josie zerreißt seinen …
- Tag 7–8 18:30 · `umb_rope` (main/skippable, 26 Zeilen) — Tag 7 oder 8 in der Dämmerung sitzt Viktor auf der obersten Stufe von Bungalow 5, schießt ein Seil auf und fragt ins Leere: „Anyone here not afraid of heights,…
- Tag 8 21:00 · `umb_gorge` (main/skippable, 14 Zeilen) — Montag (Tag 8), neun Uhr: Viktor und Rowan gehen ohne Lampen den Jungle Trail hinauf zur Hängebrücke über den Split. Rowan hält das Seil am Ankerbaum; in der M…
- Tag 9–14 07:00 · `umb_wrist` (main/branch, 5 Zeilen) — Fallback, wenn Rowan das Seil nicht gehalten hat: Ab Tag 9 trägt Viktor das linke Handgelenk verbunden und behauptet, er sei aus dem Bett gefallen. Ed findet d…
- Tag 9–14 19:30 · `umb_second_walk` (main/skippable, 9 Zeilen) — Nach dem Abendessen kommt Viktor mit Stiefeln und abgeblendeter Lampe, ohne Seil, auf den Steg und nickt nach Westen. Geht Rowan mit, wandern sie bei Ebbe im D…
- Tag 10–26 17:30 · `umb_journal` (main/optional, 28 Zeilen) — In der Dämmerung auf dem Felssims über Tarleinn's Falls kocht Viktor Kaffee und erzählt eine Sache gegen eine: Jacke und Kompass waren seines Vaters, das Feldt…
- Tag 10–26 · `umb_invite` (main/skippable, 7 Zeilen) — Sobald Viktor Rowan vertraut, bleibt er neben ihm stehen wie vor einer Aussicht und nennt einen Tag: Dämmerung, die Fälle, der Felssims über dem Wasser. An Tag…
- Tag 13 11:00 · `umb_field` (main/optional, 4 Zeilen) — Samstag, Tag 13: Professor Ashdown führt fünf Studenten (Felix, Noor, Pippa, Rowan, Viktor) über die Hängebrücke zum Ruinenfeld der „tile-makers“. Rowan sieht …
- Tag 15–17 17:30 · `umb_ruins_ask` (main/skippable, 5 Zeilen) — Am Abend von Tag 15 (sonst Tag 17) sitzt Viktor mit Seil und Planrolle auf den Stufen von Bungalow 5: „Tonight. The ruins field. I need somebody to hold a lamp…
- Tag 15–17 22:00 · `umb_ruins_night` (main/skippable, 22 Zeilen) — Um zehn brechen Viktor und Rowan mit einer Messinglaterne auf, über den Trail und die Brücke ins Ruinenfeld. Rowan hält die Lampe flach über ein großes Pflaste…
- Tag 16–20 17:30 · `umb_sc_ask` (main/skippable, 5 Zeilen) — Nachdem Rowan das Tagebuch gesehen hat, geht Viktor in der Abenddämmerung ein Stück neben ihm her und nennt eine Nacht: „Half past ten. Behind the observatory.…
- Tag 18–21 22:30 · `umb_scullery` (main/skippable, 17 Zeilen) — Viktor führt Rowan nachts hinter der Sternwarte den Kamm hinauf, durch die von ihm geflickte Zaunlücke zu einem lockeren Laden an der Spülküche. Rowan hält dra…
- Tag 22 15:00 · `umb_gw_viktor` (main/skippable, 5 Zeilen) — Viktor hat von Ed (zweimal) von der Geisterwache gehört und geht in der Nacht trotzdem hinauf. Wenn Rowan schon im Haus war oder Wache gehalten hat und Viktor …
- Tag 22 21:30 · `umb_ghost_inside` (main/branch, 5 Zeilen) — Fassung B: Rowan folgt Viktor um halb zehn hinauf und hält unter dem Baum Wache, während Viktor mit der Lampe durch das Erdgeschoss geht. Unten auf dem Quad bl…
- Tag 23 18:45 · `umb_storm` (main/skippable, 13 Zeilen) — Der angekündigte Squall fegt über die Commons; Mamas Küche wird zum Rettungsboot. Rowan sucht den Hammer für Baylee, schöpft mit Inya oder kommentiert mit Nath…
- Tag 24 22:00 · `umb_star_fig` (main/optional, 15 Zeilen) — Mittwochnacht öffnet der Astronomieklub die Kuppel. Pippa belichtet eine Platte vierzig Minuten über dem Nordkamm, Georgie zählt Sterne, Noor korrigiert, Dmitr…
- Tag 25 22:30 · `umb_door` (main/skippable, 18 Zeilen) — Höhepunkt des Arcs. Donnerstagnacht gehen Viktor und Rowan mit Taschenlampe und Brechstange durch Zaun und Spülküche ins Haus und hinauf. Unter Tür 9 liegt ein…
- Tag 62–84 16:30 · `q_viktor_start` (side/skippable, 27 Zeilen) — Spätnachmittag auf dem Campus: Im Design Lab brennt nur eine Lampe. Viktor sitzt vor seinem fertigen Hintergrund (der Klippenpfad, metergenau) mit dem leeren O…
- Tag 63–94 15:00 · `q_viktor_sit` (side/skippable, 50 Zeilen) — Jeden zweiten Tag sitzt Rowan Viktor Modell, werktags um drei, am Wochenende um zehn, an Viktors oder Rowans Ort. Rowan wählt, worüber geredet wird (Tante Dee,…
- Tag 70–96 16:00 · `q_viktor_hand` (side/skippable, 6 Zeilen) — Felix steht an der Kritikwand und sieht abwechselnd Rowan und die Zeichnung an. Nach dem Leben gezeichnet (Ende A): „First face you've drawn. It's still a surv…
- Tag 83–90 16:30 · `q_viktor_photo` (side/skippable, 14 Zeilen) — Wenn die Frist drückt, schlägt Rowan vor, Greta Holm ein Foto machen zu lassen. Vor Tag 83 lehnt Viktor ab („Felix said from life.“ … „There's time.“), danach …
- Tag 95 17:00 · `q_viktor_oval` (side/skippable, 11 Zeilen) — Ist am Donnerstag um fünf nichts fertig, findet Viktor Rowan auf dem Campus: Er hat das Blatt angepinnt, Rowans Boden metergenau, in der Mitte das leere Oval. …
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `pl_r1_watch`, `pl_r3_watch`, `or_tour_commons_talks`, `bf_3`, `umb_rollcall`, `bf_5`, `lunch_5_tables`, `umb_mulligan_again`, `umb_lore10_bell`, `ed_exped1`, `umb_journal_nudge`, `umb_boat`, `umb_ed_two_ask`, `umb_ed_two`, `umb_ashdown_after`, `umb_sc_leave`, `umb_ghost_watch`, `umb_viktor_sunday`, `umb_last_evening`

### Kennenlernen (`met_viktor`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“). Ab dann stellt sich Viktor Hale **nie wieder vor**.
- Möglich auch in: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“), `umb_rope` (Tag 7–8, „Wer hält ein Seil?“), `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“), `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“), Freetime viktor

### Was Rowan über Viktor Hale erfahren kann (95 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `viktor_habit` [habit] 'Mm.' as a complete answer. He is a true-crime collector: he drops a strange, unsolved murder case (always invented: case name, place, year) into the conversation, flat as a weather report, to make the point that a place or a plan is dangerous. One case per scene at most — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor › Option „"They're issuing it when we land. The letter sa…]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"Bungalow five. You're sharing with Ed, then. The hat, the rail, no fea…]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [über isle_viktor › wenn nicht isle_viktor_done › wenn CHAL_PRE(s) && !!s.flags[…]; +1
- `viktor_x_age_21` [history] He is twenty-one, older than the rest of the first-years, and came 'late, in a different way'. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor › Option „"Late. You don't look as if you came straight f…]
- `viktor_x_anime` [hobby] He only watches the anime where somebody dies and nobody is sure why, and can name the episode it happened in. — *möglich*: Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]; Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k] › wenn nicht !!s.va…]
- `viktor_x_bunk_by_door` [habit] He took the bunk by the door of Bungalow 5, like Ed, for getting out fast, but for different reasons. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done › Option „"Have you been inside your bungalow at al…]
- `viktor_x_cave_collapse_letter` [history] The Academy wrote that his father died in a cave collapse on an authorized survey on Thursday, the thirteenth of October, nine years ago; there was no body, and his mother signed something. — *möglich*: `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `viktor_x_compass` [tic] He checks his compass more often than he looks at people. — *möglich*: Freetime viktor [wenn !s.flags["met_" + id]]
- `viktor_x_dorm` [history] He lives in Bungalow 5 in the Commons, with Ed and Tomi. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done › wenn !met_viktor]; Freetime ed [wenn nicht !!s.flags[k]]; Freetime tomi [wenn nicht !!s.flags[k]]
- `viktor_x_drawing_room9` [history, tief] A crayon drawing he made at ten, a man with a shovel, signed VIKTOR, hangs over the desk in room 9; he sent it to his father in a letter. — *möglich*: `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
- `viktor_x_expects_ed` [relation] He expects his roommate Ed to follow him around the island, and calls him 'a second water bottle'. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"Bungalow five. You're sharing with Ed, then. The hat, the rail, no fea…]
- `viktor_x_father_aleksander` [family] His father was Professor Aleksander Hale, archaeologist and housemaster of Umbra House. — *möglich*: `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `viktor_x_father_counted_tiles` [family] His father counted tiles out loud in the field, every one; it drove his mother mad. — *möglich*: `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) [wenn !!(s.flags || {})[k] › Option „"What was he counting?"“]
- `viktor_x_flinch_list` [habit] He enrolled under his own name to see who would flinch at it: the Chancellor, Professor Ashdown, and the keeper, who looked at his walk. — *möglich*: `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `viktor_x_gd_major` [history] He is in Game Design (gold jacket) and wears the jacket like something borrowed. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor]
- `viktor_x_goes_first` [plan] Wherever Ed means to climb down, Viktor means to go first and see whether it holds, and to leave somebody at the top. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"Bungalow five. You're sharing with Ed, then. The hat, the rail, no fea…]
- `viktor_x_heron_feather` [history] The pale-blue feather in his hatband is a heron's, picked up on the quay because everyone was stepping over it. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"The feather in your hatband. Is that from somewhere too?"“ › wenn !cha…]
- `viktor_x_keeper_schedule` [habit] He knows the keeper's day to the hour: on the Quad till ten, at the light from four. — *möglich*: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „"You went when you knew he'd be away."“]
- `viktor_x_looks_out_for_ed` [relation] He looks out for Ed on the rocks, though he says he is only looking at the rocks. — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › Option „"You're looking out for him."“]
- `viktor_x_mother_socks` [family] His mother signed the Academy's settlement because she was told to; she sends him socks. Good socks. — *möglich*: `umb_storm` (Tag 23, „Die Bö und das nasse Tagebuch“) [wenn nicht !STORM_V(s) › Option „"What about your mother?"“]
- `viktor_x_off_map_paths` [hobby] He goes exploring on paths that are not on the map, and came late and muddy to the first supper from one past the waterfall. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `viktor_x_outdoor_club` [hobby] He joined the outdoor club, he says only to look at their map; their rope bridge is forty meters out. — *möglich*: Freetime ed [wenn nicht !!s.flags[k]]; Freetime viktor [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]; Freetime viktor [wenn nicht !!s.flags[k] › wenn !f(s)]
- `viktor_x_parcel` [history] His father's field jacket, compass and journal reached him three years ago in a parcel with no letter and no return address. — *möglich*: `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `viktor_x_picks_up_oddities` [habit] He picks up things that are where they shouldn't be, because it is usually worth asking how they got there. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"The feather in your hatband. Is that from somewhere too?"“ › wenn !cha…]
- `viktor_x_plans_climb` [plan] He is reading the winds over the volcano because he means to walk up it. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done › Option „"Everybody else on this beach is looking …]
- `viktor_x_q_father_nose` [history, tief] He drew his father once, afterwards, and got the nose wrong. He did not draw faces after that. — *möglich*: `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) [über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { c…]
- `viktor_x_reads_aloud` [habit] He reads his father's handwriting aloud, and his accent changes when he does: 'I learned to talk from a book.' — *möglich*: `umb_storm` (Tag 23, „Die Bö und das nasse Tagebuch“) [wenn nicht !STORM_V(s)]
- `viktor_x_rope_bridge_night` [habit] He crosses the rope bridge at night, alone past the halfway plank if need be, to reach the ruins field. — *möglich*: `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `viktor_x_rope_on_belt` [body] He carries a coil of real climbing rope at his belt. — *möglich*: `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [Option „Ask whether the crater is where he's headed first.“ › wenn !chat_ed_2]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor]
- `viktor_x_scullery` [habit] He gets into Umbra House by a loose scullery shutter behind the house, through a gap in the north fence that he wires shut again behind him. — *möglich*: `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“)
- `viktor_x_sketches` [hobby] He sketches all the time, usually the ground under whoever he is with. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- `viktor_x_skips_class` [habit] He skips most classes and counts on Ed to tell him what was said: twice, once in order. — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › wenn s.minutes >= 540]; Freetime viktor [wenn nicht !!s.flags[k] › Option „"You'll get in trouble for skipping."“ › wenn…]; Freetime viktor [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]
- `viktor_x_takes_bearings` [habit] He takes compass bearings on the island and corrects the printed map with them. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor]
- `viktor_x_walks_at_night` [habit] He walks the island at night: 'Daylight only is a rule for people who can't see in the dark.' — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › wenn !f(s)]; Freetime viktor [wenn nicht !!s.flags[k] › Option „"What were you doing on the headland at midni…]
- `viktor_x_watches_ashdown` [habit] He came to the first Lore class only, sat at the back, and watched the professor, not the slides. — *möglich*: `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn nicht s.minutes > HM("09:03") › Option „Watch the boy at the back.“]; `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn s.minutes > HM("09:03") › Option „Watch the boy in the corner.“]
- `viktor_1` [trait] He is almost never in bungalow 5; his bed is made and unslept in, with a rope coiled on it. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done › Option „"Have you been inside your bungalow at al…]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht isle_tomi_done]; Freetime ed [wenn nicht !!s.flags[k]]
- `viktor_2` [trait] He is drawing his own map of the island and it is better than the official one. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Join the crowd at th…]; Freetime viktor [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]; Freetime viktor [wenn nicht !!s.flags[k]]; Freetime viktor [wenn nicht !!s.flags[k] › Option „"How's the map coming?"“ › wenn KNOWS(s, k)]
- `viktor_3` [trait] He plays a pile of cards he has found, traded or dug up, and remembers where each came from. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"And the cards? You must have a deck somewhere."“ › wenn !chat_viktor_2]
- `viktor_4` [trait] He has worked on survey crews on a northern ice sheet and in a southern desert and can sleep anywhere. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"The rope, the compass, the boots. You didn't learn any of that at a ca…]; `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) [über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { c…]; Freetime viktor [wenn nicht !!s.flags[k] › Option „"Come and swim."“ › wenn f.every(g => g(s))]
- `viktor_5` [trait] He is failing two courses and does not appear to mind. — *möglich*: `q_viktor_start` (Tag 62–84, „A Face from Life I – Das leere Oval“) [Option „"What happens if the oval's still empty by finals?"“]
- `viktor_6` [trait] The field jacket and the compass belonged to someone else, and he checks the compass when he is thinking. — *möglich*: `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `viktor_7` [trait] He carries an old leather notebook he reads far more often than he writes in. — *möglich*: `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `viktor_8` [trait] He came to the island to find out what happened to someone, and the card game is his cover. — *möglich*: `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `viktor_9` [trait] He is studying to be an illustrator, and the one class he never misses is Felix Okoro's Visual Language studio, where he sits at the back and draws ground. — *möglich*: `q_viktor_start` (Tag 62–84, „A Face from Life I – Das leere Oval“); Freetime viktor [wenn nicht !!s.flags[k] › Option „"Is it for a class?"“]; Freetime viktor [wenn nicht !!s.flags[k]]
- `viktor_10` [trait] Every landscape he draws for a card background is a real place on the island, accurate to the meter. — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › Option „"Is it for a class?"“]
- `viktor_11` [trait] He and Eloise Lafayette sketch the island side by side at weekends: she paints whoever is in the view, he maps the ground under them. — **offen**
- `viktor_12` [trait] He collects true crime: strange, unsolved murder cases that he tells flat, like a weather report, whenever a place or a plan strikes him as dangerous (the Saltwren crossing, the Kettlemoor Crater party, the Pennick Strand footprints, Thornrigg Edge). He remembers every name, place and year. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor › Option „"They're issuing it when we land. The letter sa…]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"Bungalow five. You're sharing with Ed, then. The hat, the rail, no fea…]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; +4
- `viktor_13` [trait] He cannot draw a face. Every GD140 piece he hands in is a perfect background, surveyed to the meter, with an empty oval where the face should be; Felix has given him a last deadline. — *möglich*: `q_viktor_start` (Tag 62–84, „A Face from Life I – Das leere Oval“)
- `viktor_x_journal_twelve_pages` [trait] He carries his father's field journal in oilcloth inside his jacket; its last twelve pages were taken out carefully, and the last line left reads: 'Tomorrow, the crossing. Imogen will keep the time and hold the line. If I am right, they are not pictures.' — *möglich*: `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `viktor_x_knows_better` [trait] He won't tell anyone their map is wrong: he likes knowing something they don't. — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › Option „"Will you tell them their map's wrong?"“]
- `viktor_x_q_contours` [trait] He found the only way he could draw a face: as a survey, with contour lines closing in on the nose and the eyes drawn as two small valleys. — *möglich*: `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) [wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = …]
- `viktor_x_asked_ridge_path` [event] On the tour he asked where the ridge path goes; past the observatory it is keep-off. — **sicher**: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“)
- `viktor_x_counted_initials` [event] On Gull Rock he counted the initials by the bunk without touching them and stopped at A.H.: "Two days' wait. Nine of them. He signed first." — *möglich*: `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“) [über umb_boat › wenn !!(s.flags || {})[k] › wenn f.some(g => g(s)) › Option „As…]
- `viktor_x_falls_measure` [event] He drew the waterfall three hundred meters from where Mr. Kaboom put it and says the falls are where the stream drops, past the bend. — *möglich*: `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) [Option „Ask Viktor about the drawing.“]
- `viktor_x_imogen_line` [event] The last line of his father's journal names 'Imogen', Professor Ashdown's first name: 'Imogen will keep the time and hold the line.' He knows she was his father's graduate student. — *möglich*: `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) [Option „"Imogen. That's Professor Ashdown's first name."“ › wenn { if ((s.flags…]
- `viktor_x_marble_case` [event] His breakfast case, The Case of the Thirty-Nine Marbles: forty were issued at the Square and only thirty-nine came back, and the missing one clicks. — **sicher**: `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“)
- `viktor_x_not_him` [event] On the observatory catwalk, when a lamp came on in Umbra House, he gripped the rail and said: "That's not me. I'm here." — *möglich*: `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn !!viktor_trust && !v…]
- `viktor_x_notch` [event] He found a notch in the island's outline that the printed map does not show; by ten it had proved to be a valley. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor › Option „Look where the third line points. "What is that…]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn met_viktor › wenn viktor_notch&&!viktor_notch_done&&s.minutes>=600]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done › wenn met_viktor&&viktor_notch_done]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done › wenn met_viktor&&viktor_notch&&!viktor_notch_done]
- `viktor_x_placement` [event] He won at most one of his three placement games. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime viktor [wenn nicht !!s.flags[k]]
- `viktor_x_placement_r1` [event] He lost to Freya in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- `viktor_x_q_laughed` [event] He laughed out loud while drawing you, at Leona's witness who could walk a man's route to the half meter but could not describe his face. — *möglich*: `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) [über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { c…]
- `viktor_x_q_probation` [event] Felix's studio was his second F of the term. He went before the Chancellor's office and was put on probation. He is still at the Academy. — **offen**
- `viktor_x_reef_map` [event] On a night reef walk below the cliff path he showed that the official map has the reef about a hundred meters wrong: 'You can't draw a reef from a boat.' — *möglich*: `umb_second_walk` (Tag 9–14, „Riffgang unter dem Cliff Path“)
- `viktor_x_saw_from_light` [event] He had seen Umbra House from the lighthouse before the tour reached it. — **sicher**: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“)
- `viktor_x_skipped_hall` [event] He skipped the morning of Orientation and joined the tour at the Great Arena, walking in from the east, the direction of the Quad and the lighthouse beyond it. — **sicher**: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“)
- `viktor_x_skipped_tod` [event] Fiona asked him to her Truth or Dare and he stayed away: 'I don't do questions in a circle.' He watched the fire from the headland. — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › Option „"Fiona would have asked you along."“]
- `viktor_x_sprained_wrist` [event] In the second week he turned up with his left wrist strapped and said he fell out of bed; he lost ten coins to Tomi trying to shuffle one-handed. — *möglich*: `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“)
- `viktor_x_turned_back` [event] At the ruins field one night he found an overgrown path running on north from the end of the avenue, walked ten steps along it and turned back: 'Not without a plan. Not without daylight.' — *möglich*: `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“)
- `viktor_x_week1_down` [event] He went down on the first weekly sheet: he didn't play. — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › wenn !f(s)]
- `viktor_x_avenue` [opinion] On the ruins field he said of the avenue of stumps: 'Rock faces don't have avenues.' — *möglich*: `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“) [Option „Stay with Viktor at the head of the avenue.“]
- `viktor_x_deck_under_rope` [opinion] He keeps his deck at the bottom of his bag, under the rope: 'The rope gets used more.' — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor › Option „"You know it's a card academy we're going to?"“]
- `viktor_x_everyone_knew` [opinion, tief] After room 9: "He knew on the quay. Everyone on this island knew but me." — *möglich*: `umb_door` (Tag 25, „Die Tür von Zimmer 9“) [wenn !(s.flags || {})[k]]
- `viktor_x_placements_polite` [opinion] He went to his placements only because it seemed polite; the light was better on the beach. — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done › wenn placement_done]
- `viktor_x_script_theory` [opinion] He thinks his father believed the mosaics were a script: 'Not pictures. Words.' — *möglich*: `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) [Option „"What does 'not pictures' mean?"“]
- `viktor_want` [want, tief] To know what really happened to his father, and to bring him home if there is anything to bring. — **offen**
- `viktor_fear` [fear, tief] That the answer is ordinary, and equally that it is not. — **offen**
- `viktor_like_1` [like] Being asked to show a route rather than explain himself — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › Option „"Show me the path."“]
- `viktor_like_2` [like] True crime: old unsolved murder cases, the stranger the better, told plainly — **offen**
- `viktor_like_3` [like] People who can keep quiet on a trail — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor › Option „Stand at the rail near him and say nothing for …]; `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“)
- `viktor_like_4` [like] Practical competence: knots, first aid, reading weather — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor › wenn follow_nathan&&follow_baylee]; `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) [Option „Let a little slack out, carefully.“ › wenn KNOT(s) || V(s, "umb_slack_r…]
- `viktor_like_5` [like] Old maps, old tins, found cards — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › wenn f.every(g => g(s))]
- `viktor_like_6` [like] Good graphite, tracing paper and a flat dry table — **offen**
- `viktor_like_7` [like] Straight answers — **offen**
- `viktor_like_8` [like] Being trusted with a secret, and one in return — **offen**
- `viktor_like_9` [like] Strong coffee from a camp stove — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › Option „"Can I come up here some time?"“]
- `viktor_like_10` [like] Drawing beside someone who does not need to talk — *möglich*: `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) [Option „Hold the lamp steady and say nothing.“]; `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) [Option „"Can I draw a corner?"“]
- `viktor_like_11` [like] Somebody who knows which detail of a case matters (Leona does) — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › Option „"Leona seemed to know your case."“ › wenn !!s…]
- `viktor_dislike_1` [dislike] Official explanations — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › Option „"Probably a landslide. They'd have said if it…]; Freetime viktor [wenn nicht !!s.flags[k] › Option „"Show me the path."“ › Option „"You could ask…]
- `viktor_dislike_2` [dislike] Being asked about his grades — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › Option „"Is it for a class?"“ › Option „"How are you …]; Freetime viktor [wenn nicht !!s.flags[k] › Option „"Won't your grades suffer, missing all this?"“]
- `viktor_dislike_3` [dislike] Questions about his father before he is ready — *möglich*: Freetime viktor [wenn nicht !!s.flags[k] › Option „"Come and swim."“ › wenn f.every(g => g(s)) ›…]
- `viktor_dislike_4` [dislike] Staff who change the subject — **offen**
- `viktor_dislike_5` [dislike] Being followed — *möglich*: Freetime ed [wenn nicht !!s.flags[k] › Option „"Does Viktor mind you following him?"“]; Freetime viktor [wenn nicht !!s.flags[k] › Option „"Ed says you're best friends now."“]
- `viktor_dislike_6` [dislike] Waste of daylight — *möglich*: `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [über isle_viktor › wenn nicht isle_viktor_done › wenn CHAL_PRE(s) && !!s.flags[…]; Freetime viktor [wenn nicht !!s.flags[k] › Option „"Show me where it's wrong."“ › wenn !f(s) › O…]
- `viktor_dislike_7` [dislike] Cases turned into tidy novels that leave out the inconvenient detail — **offen**
- `viktor_secret` [secret, tief] What Viktor knows, exactly (canon v2). He is the only child of Professor Aleksander Hale. He was twelve when his father 'died in a cave collapse during an authorized survey' on Caldera Key, with eight students, nine years ago; no bodies. Three years ago an anonymous parcel (from Ashdown) brought him his father's field jacket, compass and journal; twelve leaves are missing from the back. From the journal he knows that his father was housemaster of Umbra House, that he studied 'the tile-makers' and a gate on the volcano, and that the last lines speak of 'the crossing' and of 'keeping the time'. He does not believe the collapse. He enrolled under his own name as a cover to look for the truth, and he is in the wild more than anyone. He does not know about the portal or that his father is alive on the other side. He is the strongest driver of the expedition in Act 3: when he learns that his father may be alive, nothing will keep him from going. (The Act 1 Umbra scenes built around him were adapted to canon v2 on 8.12.2026: house under scaffolding outside, untouched inside; journal ends 'Tomorrow, the crossing. Imogen will keep the time and hold the line.'; no bodies, eight students.) — **offen**
- `viktor_x_dream_counting` [secret] On the island he dreams every night of his father's voice counting, never anywhere else; once it said he had grown taller, and he woke on the trail with his boots on. — *möglich*: `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) [wenn !!(s.flags || {})[k]]
- `viktor_deck` [deck] Plays Shifting Sandlands (explorer pile). — **offen**

### Was Viktor Hale über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done › wenn !met_viktor]; `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) [Option „"I'm the Wildcard. Last seat of the year."“ › wenn !HEARD(s, …]
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `ed_4` He cannot hear a warning without wanting to go and look. — `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor › wenn met_ed]
- `georgie_x_feather_story` She picked up her dark-purple feather on the steps of the hall where she played her first big final, because … — `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"The feather in your hatband. Is that from somewhere too?"“ ›…]
- `ed_x_crater_plan` He means to walk down into the volcano's crater, and is taking names of who will come. — `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"Bungalow five. You're sharing with Ed, then. The hat, the ra…]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]; `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) [wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = W…]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]; `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) [wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = W…]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]; `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) [wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = W…]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let a very drunk Freya pull him to her door, past her own rule; Hedda and her t… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_held_rope` He held the rope for Viktor one night at the rope bridge over the Split and asked no questions. — `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `rowan_x_covered_viktor` He covered for Viktor at the Lore roll call. — `umb_lore10_bell` (Tag 10, „Lore, zweite Woche: Rowan deckt Viktor“) [über umb_lore10_bell › Option „Go up to the Lecture Hall.“]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) [Option „"My hands shake at a real table. Every time."“ › wenn !HEARD(…]; `umb_storm` (Tag 23, „Die Bö und das nasse Tagebuch“) [wenn nicht !STORM_V(s) › wenn f.every(g => g(s)) › Option „"My hands …]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) [Option „"Online I'm Best_Tarleinn. Top ten."“ › wenn !HEARD(s, "vikto…]; `umb_storm` (Tag 23, „Die Bö und das nasse Tagebuch“) [wenn nicht !STORM_V(s) › wenn f.every(g => g(s)) › Option „"Online I'…]
- `rowan_fear` Being sent home to the laundromat having proved he only ever belonged on a phone. — `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) [Option „"I'm scared they'll send me home to the laundromat. That I on…]
- `rowan_x_inside_umbra` He has been inside Umbra House. — `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“) [Option „"I'm coming in."“]
- `rowan_1` Raised by his aunt Dee above her laundromat in a rainy northern port town. — `umb_storm` (Tag 23, „Die Bö und das nasse Tagebuch“) [wenn nicht !STORM_V(s) › wenn f.every(g => g(s)) › Option „"My aunt l…]; `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) [wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = W…]
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime viktor [wenn nicht !!s.flags[k]]
- `rowan_x_at_truth_or_dare` He was at Fiona's Truth or Dare by the fire at the east end of the cove. — Freetime viktor [wenn nicht !!s.flags[k]]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("viktor", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (144):
  - +2 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Asked about the bearing“ [wenn nicht met_viktor › Option „"What does the compass say?"“]
  - +2 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Kept quiet first“ [wenn nicht met_viktor › Option „Stand at the rail near him and say nothing for …]
  - +1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Wanted quiet too“ [wenn nicht met_viktor › Option „"Is this the quiet end of the ship? I've been l…]
  - +1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Asked the next question“ [wenn nicht met_viktor › Option „"And does it?"“]
  - +1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Took the joke“ [wenn nicht met_viktor › Option „"You know it's a card academy we're going to?"“]
  - +2 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Looked where he pointed“ [wenn nicht met_viktor › Option „Look where the third line points. "What is that…]
  - +1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Came back at ten“ [wenn met_viktor › wenn viktor_notch&&!viktor_notch_done&&s.minutes>=600]
  - -1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Asked about family“ [Option „"The rope, the compass, the boots. You didn't learn any of that at a ca…]
  - +1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Let him finish“ [Option „"The rope, the compass, the boots. You didn't learn any of that at a ca…]
  - +1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Didn't push“ [Option „"The rope, the compass, the boots. You didn't learn any of that at a ca…]
  - +2 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Asked where, not what“ [Option „"And the cards? You must have a deck somewhere."“ › wenn !chat_viktor_2…]
  - +1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Said it straight“ [Option „"And the cards? You must have a deck somewhere."“ › wenn !chat_viktor_2…]
  - -1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Offered to trade them away“ [Option „"And the cards? You must have a deck somewhere."“ › wenn !chat_viktor_2…]
  - +1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Worried about the same boy“ [Option „"Bungalow five. You're sharing with Ed, then. The hat, the rail, no fea…]
  - -1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Sent him to the office“ [wenn nicht isle_viktor_done › Option „"The Academy office must have a proper su…]
  - +2 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Looked the same way“ [wenn nicht isle_viktor_done › Option „"Everybody else on this beach is looking …]
  - +1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Asked a plain question“ [wenn nicht isle_viktor_done › Option „"Have you been inside your bungalow at al…]
  - +2 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Stood where he asked“ [wenn nicht isle_viktor_done › Option „Go and stand by the rock.“]
  - +1 `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) „Asked, then did it“ [wenn nicht isle_viktor_done › Option „"What am I, if I stand there?"“]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Noticed the timing“ [Option „"You went when you knew he'd be away."“]
  - -1 `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“) „Put the house on the table“ [wenn nicht V(s, "umb_inq_day") === s.day › Option „Put the Umbra House case on …]
  - -2 `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“) „Put the house on the table“ [wenn nicht V(s, "umb_inq_day") === s.day › Option „Put the Umbra House case on …]
  - +1 `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“) „Told me privately, not at the table“ [wenn nicht V(s, "umb_inq_day") === s.day › Option „Keep the Umbra House thing f…]
  - +1 `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“) „Brought a real one“ [wenn nicht V(s, "umb_inq_day") === s.day › Option „Bring another case.“ › Optio…]
  - +1 `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“) „Brought a real one“ [wenn nicht V(s, "umb_inq_day") === s.day › Option „Bring another case.“ › Optio…]
  - +1 `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) „Asked about the drawing“ [Option „Ask Viktor about the drawing.“]
  - -1 `umb_mulligan` (Tag 6–20, „Viktor in der Mulligan“) „Asked Josie about Professor Hale“ [Option „Look at the jacket behind the bottles.“ › Option „"Did you know Profess…]
  - -2 `umb_mulligan` (Tag 6–20, „Viktor in der Mulligan“) „Asked Josie about Professor Hale“ [Option „Look at the jacket behind the bottles.“ › Option „"Did you know Profess…]
  - +1 `umb_mulligan` (Tag 6–20, „Viktor in der Mulligan“) „Sat with me without talking much“ [Option „Take your drink down the bar and sit by Viktor.“ › wenn !!(s.flags || {…]
  - +2 `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) „Didn't make a speech of it“ [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") === s.day && …]
  - +1 `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) „Took the rope“ [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") === s.day && …]
  - +1 `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) „Took the rope“ [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") === s.day && …]
  - +1 `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) „Came back without a question“ [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") === s.day && …]
  - -1 `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) „Twelve minutes late“ [wenn !!umb_gorge_late]
  - +2 `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) „Held the rope“ [Option „Brace and hold.“]
  - +1 `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) „Held on, loudly“ [Option „Shout his name.“]
  - +1 `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) „Held on“ [Option „Let a little slack out, carefully.“ › wenn nicht KNOT(s) || V(s, "umb_s…]
  - +3 `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) „Knew what to do with a rope“ [Option „Let a little slack out, carefully.“ › wenn KNOT(s) || V(s, "umb_slack_r…]
  - +1 `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) „Wanted to come again“ [Option „"Same time next week?"“]
  - -2 `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) „Tried to follow me“ [Option „Step onto the bridge after him.“]
  - +1 `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“) „Picked up the cards“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k] › Option „Pic…]
  - -1 `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“) „Stood me up at the gorge“ [Option „"I'm sorry. I should have been there."“]
  - -2 `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“) „Stood me up at the gorge“ [Option „Say nothing.“]
  - +2 `umb_second_walk` (Tag 9–14, „Riffgang unter dem Cliff Path“) „Walked the reef without talking“ [Option „Walk on beside him. Say nothing.“]
  - +2 `umb_second_walk` (Tag 9–14, „Riffgang unter dem Cliff Path“) „Asked to see the route“ [Option „"Show me where your map has it right."“]
  - -1 `umb_second_walk` (Tag 9–14, „Riffgang unter dem Cliff Path“) „Asked who I'm looking for“ [Option „"Who are you looking for, Viktor?"“]
  - -2 `umb_second_walk` (Tag 9–14, „Riffgang unter dem Cliff Path“) „Followed me“ [wenn !!(s.flags || {})[k] › Option „Follow him, at a distance.“]
  - +2 `umb_lore10_bell` (Tag 10, „Lore, zweite Woche: Rowan deckt Viktor“) „Covered for me with her“ [über umb_lore10_bell › Option „Go up to the Lecture Hall.“ › wenn !!(s.flags ||…]
  - +1 `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) „Knew whose name it was“ [Option „"Imogen. That's Professor Ashdown's first name."“ › wenn { if ((s.flags…]
  - +1 `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) „Said sorry and meant it“ [Option „"I'm sorry."“]
  - +3 `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) „Brought me a word I didn't have“ [wenn (umb_courier_index && !umb_viktor_has_courier) || (umb_ferry_stub && !umb_…]
  - +2 `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) „Brought me a date“ [wenn (umb_courier_index && !umb_viktor_has_courier) || (umb_ferry_stub && !umb_…]
  - +1 `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) „Put the yearbook back as it was“ [wenn (umb_courier_index && !umb_viktor_has_courier) || (umb_ferry_stub && !umb_…]
  - +2 `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) „Traded a secret“ [Option „"I'm the Wildcard. Last seat of the year."“ › wenn !HEARD(s, "viktor", …]
  - +2 `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) „Traded a secret“ [Option „"My hands shake at a real table. Every time."“ › wenn !HEARD(s, "viktor…]
  - +2 `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) „Traded a secret“ [Option „"Online I'm Best_Tarleinn. Top ten."“ › wenn !HEARD(s, "viktor", "rowan…]
  - +2 `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) „Traded a secret“ [Option „"I'm scared they'll send me home to the laundromat. That I only ever be…]
  - +1 `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“) „Walked over on my boots“ [Option „Look down. Everybody says not to.“]
  - +1 `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“) „Stood with me at the avenue“ [Option „Stay with Viktor at the head of the avenue.“]
  - -2 `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“) „Asked her about Hale in front of everyone“ [Option „"Professor — did you know a Professor Hale?"“ › wenn !!(umb_yearbook_se…]
  - +1 `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) „Held the light without talking“ [Option „Hold the lamp steady and say nothing.“]
  - +1 `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) „Drew beside him“ [Option „"Can I draw a corner?"“]
  - +1 `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) „Turned back without arguing“ [Option „Turn round with him. Don't argue.“]
  - +1 `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) „Didn't push“ [wenn !(s.flags || {})[k] › Option „"Another time, then."“]
  - +2 `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) „Said nothing when it mattered“ [wenn !(s.flags || {})[k] › Option „Pass him the pot. Say nothing.“]
  - +1 `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) „Gave him a good sentence“ [wenn !!(s.flags || {})[k] › Option „"Dreams use the voices we have."“]
  - +1 `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) „Asked about his father kindly“ [wenn !!(s.flags || {})[k] › Option „"What was he counting?"“]
  - +2 `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) „Said nothing when it mattered“ [wenn !!(s.flags || {})[k] › Option „Pass him the coffee. Say nothing.“]
  - +1 `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) „A second night out with him“ [wenn !(s.flags || {})[k]]
  - +1 `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“) „Left him alone with the name“ [wenn nicht !!(s.flags || {})[k] › Option „Leave Viktor to it.“ › wenn s.minutes…]
  - … und 74 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- viktor>tomi +1 ab Tag 1 „roommates“: The trader asks no questions and tells the row he is a treasure hunter, which is convenient cover.
- viktor>saoirse +2 ab Tag 15 „friends“: She has a boat and no curiosity. He trusts her more than anyone on campus.
- viktor>ashdown -2 ab Tag 1 „distrusts“: She flinched at his surname on the first day and has avoided him since.
- viktor>silas -2 ab Tag 3 „distrusts“: The old man with the keys knows something and looks away.
- viktor>josie +2 ab Tag 6 „friends“: The bartender pours him doubles and does not ask what he is looking for.
- viktor>vicar -2 ab Tag 1 „distrusts“: Her office sent the letter that said 'cave collapse'.
- viktor>ed +1 ab Tag 1 „roommates“: Bungalow 5. The boy in the hat follows him into the jungle like a happy dog; telling him to stop has only taught him to go ahead. Viktor ha…
- viktor>leona +2 ab Tag 1 „fellow sleuths“: At the first Commons supper she finished one of his cases for him and named the rule the novel of it broke. He looked at her instead of the…
- viktor>eloise +2 ab Tag 4 „friends“: Two artists who draw side by side: she paints people as stripes of color, he cannot draw a face and maps the ground under them. They sketch…
- viktor>felix +2 ab Tag 5 „protégé“: The one class he never misses is Felix's studio. Felix has noticed that his backgrounds are surveys and has not asked.
- tomi>viktor +1 ab Tag 1 „roommates“: Bungalow 5. His roommate's bed is made and never slept in, with a rope coiled on it; Tomi sells him batteries and makes a point of not aski…
- saoirse>viktor +2 ab Tag 15 „friends“: Runs him round the coast in her boat and does not ask why.
- vicar>viktor -2 ab Tag 1 „distrusts“: She admitted him knowing exactly who he was, to keep him where she could see him.
- ashdown>viktor +1 ab Tag 1 „owes“: Aleksander's son. She sent him the journal; she owes him the rest and cannot make herself say it.
- silas>viktor +1 ab Tag 3 „owes“: The boy has his father's walk. Silas rowed the others out to Gull Rock and owes him an account of it.
- josie>viktor +2 ab Tag 6 „friends“: She knew the name Hale the first time he signed a tab, and has not told him why.
- leona>viktor +2 ab Tag 1 „fellow sleuths“: At the first Commons supper they found out in two sentences that he knows the real murder cases and she knows the novels made of them, and …
- ed>viktor +1 ab Tag 1 „roommates“: His roommate goes to all the best places and never says a word about them. Ed intends to see every one.
- eloise>viktor +2 ab Tag 4 „friends“: Two artists who draw side by side: the quiet one with the compass maps the ground and leaves the people to her stripes of color. His is a n…
- shirin>viktor -2 ab Tag 9 „distrusts“: Books a west carrel under three different names and has never asked for a tutor.

Änderungen in Szenen:
- Haltung viktor→baylee +1 (Baylee knew a good knot when he saw one) — `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor › wenn follow_nathan&&follow_baylee]
- Haltung viktor→georgie +1 (Heard she picked up a feather everyone else had passed by) — `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [Option „"The feather in your hatband. Is that from somewher…]
- Haltung ed→viktor +1 (Knew where the waterfall comes from) — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „…]
- Haltung viktor→freya +1 (She told him her deck first and then did exactly that) — `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- Haltung tomi→viktor +1 (Paid up without complaint) — `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“)
- Haltung leona→viktor +1 (An hour of agreement over one of his cases) — Freetime leona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id]…]
- Haltung viktor→ed +1 (Carries a second water bottle for him) — Freetime ed [wenn nicht !!s.flags[k] › Option „"Does Viktor mind you fol…]
- Haltung bex→viktor +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→viktor +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→viktor +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→viktor +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→viktor +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→viktor +1 (Caught one of her references) — Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k]…]
- Haltung bex→viktor +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]

### Flags rund um Viktor Hale (gesetzt → gelesen)

- `chal_viktor_no` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) → nirgends gelesen
- `or_viktor_keeper` ← `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) → `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
- `or_viktor_ridgepath` ← `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) → `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
- `q_viktor_alone_told` ← `q_viktor_hand` (Tag 70–96, „A Face from Life IV – Felix sieht hin“) → `q_viktor_hand` (Tag 70–96, „A Face from Life IV – Felix sieht hin“)
- `q_viktor_c_told` ← `q_viktor_oval` (Tag 95, „A Face from Life V – Das leere Oval an der Wand“) → Logik in 71-q-viktor.js
- `q_viktor_case` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → Logik in 71-q-viktor.js
- `q_viktor_ed_carry` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → nirgends gelesen
- `q_viktor_father` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“), Logik in 71-q-viktor.js
- `q_viktor_h_eloise` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → nirgends gelesen
- `q_viktor_h_felix` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → nirgends gelesen
- `q_viktor_h_leona` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → nirgends gelesen
- `q_viktor_note` ← `q_viktor_start` (Tag 62–84, „A Face from Life I – Das leere Oval“) → `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“)
- `q_viktor_t_deck` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → nirgends gelesen
- `q_viktor_t_dee` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → nirgends gelesen
- `q_viktor_t_laund` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → nirgends gelesen
- `q_viktor_talks` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → Logik in 71-q-viktor.js
- `q_viktor_tarp` ← `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“) → Logik in 71-q-viktor.js
- `rel_ed_viktor` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) → nirgends gelesen
- `rel_leona_viktor` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `supper_leona_viktor` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → Freetime leona, Freetime viktor
- `umb_boat_viktor` ← `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“) → nirgends gelesen
- `umb_covered_viktor` ← `umb_lore10_bell` (Tag 10, „Lore, zweite Woche: Rowan deckt Viktor“) → `umb_invite` (Tag 10–26, „Thursday. Dusk. The falls.“), Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js
- `umb_islet_viktor` ← `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“) → nirgends gelesen
- `umb_named_viktor_ashdown` ← `umb_ashdown_after` (Tag 17–19, „Was in Konservierung liegt“) → nirgends gelesen
- `umb_rc_viktor` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) → `lunch_3` (Tag 3, „Mittagessen in der Mess (Mittwoch)“)
- `umb_spoke_for_viktor` ← `umb_door` (Tag 25, „Die Tür von Zimmer 9“) → nirgends gelesen
- `umb_star_eye_viktor` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) → nirgends gelesen
- `umb_storm_viktor` ← `umb_storm` (Tag 23, „Die Bö und das nasse Tagebuch“) → nirgends gelesen
- `umb_viktor_asked_ed` ← `umb_ed_two_ask` (Tag 16–18, „Expedition Number Two“) → `umb_ed_two` (Tag 16–18, „Eds Expedition zum Zaun“)
- `umb_viktor_has_courier` ← `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) → `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“), Logik in 57-arc1-rope.js
- `umb_viktor_has_stub` ← `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) → `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“), Logik in 57-arc1-rope.js
- `umb_viktor_has_yearbook` ← `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) → `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“), Logik in 57-arc1-rope.js
- `umb_viktor_wrist` ← `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“) → `sleep` (täglich, „Schlafen und Aufwachen“), `umb_lore_hint` (Tag 10, „Viktors Bett ist wieder leer“), `umb_lore10_bell` (Tag 10, „Lore, zweite Woche: Rowan deckt Viktor“), `umb_invite` (Tag 10–26, „Thursday. Dusk. The falls.“), +2
- `viktor_baseline` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) → nirgends gelesen
- `viktor_baseline_stick` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) → `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“)
- `viktor_case_ashbeck` ← Freetime viktor → nirgends gelesen
- `viktor_case_brackwater` ← Freetime viktor → nirgends gelesen
- `viktor_case_crater` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) → `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“)
- `viktor_case_ferry` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) → `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“)
- `viktor_case_glasshollow` ← Freetime viktor → nirgends gelesen
- `viktor_case_ommery` ← `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“) → nirgends gelesen
- `viktor_case_quillan` ← Freetime viktor → nirgends gelesen
- `viktor_case_strand` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) → nirgends gelesen
- `viktor_cut_off` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) → `umb_ed_two_ask` (Tag 16–18, „Expedition Number Two“), `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“), `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“), `q_viktor_start` (Tag 62–84, „A Face from Life I – Das leere Oval“), +5
- `viktor_notch` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) → `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `viktor_said_deck` ← `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) → `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“)

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
