---
id: victoria
kind: profile
---

# Victoria Capulet — Profil

> Grundlage: Bibel `cast.CAST.victoria` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Victoria ist genau, was sie sagt: eine Dame, die sich aus den Romanen ihrer verstorbenen Mutter und einem Koffer geerbter Kleider einen vollständigen Verhaltenskodex gebaut hat und ihn mit völligem Ernst befolgt. Sie braucht Zeiten, Karten, Wiederholung; Lärm, Flackern und unerwartete Berührung tun ihr weh, und sie geht dann einfach. Ihr Starren ist keine Leere: Sie hat ein genaues Bildgedächtnis und betrachtet auf ihrer Bank Kartenbilder, Pinselstrich für Pinselstrich. Sie liebt das Spiel seiner Bilder wegen und hält die Regeln für einen exzentrischen Rahmen darum; sie ist die schwächste Spielerin der Insel und daran nicht interessiert. Was sie antreibt: einmal selbst etwas wählen und erleben, dass es steht („I chose to come today. I should like it written down that it stood.“, `rl_finale`).

## Stimme
- **Vollständige Sätze, keine Zusammenziehungen.** „I do not“, „It is“, „I shall“, „I should like“; nie „I'm“, „don't“, „okay“. Beleg: „I did not hear you, because I was looking at the wake. I have finished now.“ (`meet_victoria`). Wer für sie schreibt, prüft jede Zeile auf Apostrophe (Genitiv-s ist erlaubt).
- **Eine Sache nach der anderen.** Sie beantwortet Fragen in der Reihenfolge ihres Eintreffens und bittet bei Doppelfragen um Wiederholung: „I answer one thing at a time.“ (`meet_victoria`). Pausen sind Denken, nicht Abwesenheit; danach macht sie genau dort weiter, wo sie aufgehört hat. Erzählung: „A very long silence, in which she is plainly thinking and not ignoring you.“
- **Wörtlich und ohne Polster.** Sie sagt, was sie beobachtet, und merkt nicht, dass es Polster bräuchte: „It was perfectly accurate.“ (über Rowans Urteil zu ihrem Deck). Freundlichkeiten, die nicht stimmen, weist sie zurück: „I can do nothing with a kindness. I cannot plan by it.“
- **Bilder, Farben, Zahlen.** Sie beschreibt Menschen und Dinge über Farbe und Malweise: „the blue of a vein at the wrist“, „wet slate“, „the inside of a mussel shell“, „two colors that have agreed to take turns“. Sie zählt (einundvierzig Palmen, einundvierzig Markisen, „One. That is the interesting number.“).
- **Witze übt sie** und kündigt sie an: „That is a joke. I am told that I do not make them. I was practicing.“ Fremde Witze prüft sie: „Is this a joke? … If it is a joke I will consider it afterwards.“ Sparsam, höchstens einmal je Szene.
- **Tic (RARE, höchstens einmal je Szene, meist gar nicht):** „A lady …“ als Regel, die sie nachschlägt, nicht als Prahlerei: „A lady does not run.“ / „A lady remembers an offer.“
- **Anrede:** Rowan heißt „Rowan.“ (ruhig, oft als ganze erste Zeile). Alle anderen mit Titel und Nachnamen: „Mr. Abernathy“, „Miss Lafayette“, „Miss Montclair“, „Mr. Beaumont-Lyle“, „Miss Aldane“, „Mr. Düsterwald“; Ausnahmen nur „Pippa“ und „Ophelia“/„my sister“.
- **Wörtlich keine Lüge (Spielgestalter 10.12.2026):** Wird sie gefragt, sagt sie immer die ganze Wahrheit und lässt nichts aus, auch kein „I may not say“ und kein Schweigen über ein ihr anvertrautes Geheimnis. Wer sie kennt, überlegt, was er sie vor wem fragt. In Szenen: nie eine Frage an sie stellen lassen, deren volle Antwort die Szene nicht tragen kann, außer genau das ist der Witz oder das Problem.
- **Sie sagt nie:** „I'm fine“, Notlügen, Übertreibungen („the best ever“), Slang, Ausrufe (die laute Tanzzeile in `date_dance_pippa` ist ein Ausreißer, s. Bericht); nichts über Gewinnchancen oder wer führt. Sie spricht nicht über Gefühle anderer, die sie nicht gesagt bekommen hat.

## Dialogproben
- Stranger, Begrüßung: "Rowan. You may stand there. It is not in my light, and it is not in the fountain's."
- Friendly, Begrüßung: "Rowan. It is a quarter past. I did not write you down for it. I find that I had expected you all the same."
- Friend, Begrüßung: "Good afternoon. The left side of the bench is yours, if you would like it. I have stopped putting the parasol there."
- Trusted, Begrüßung: "Rowan. I have something to tell you, and I have decided to tell it before the fountain changes its mind."
- Ärger (Plan geändert): "No. It was written. You have unwritten it without asking me, and now I do not know where to stand."
- Ärger (über sie geredet): "I am on this bench. I can be addressed. A lady is not furniture, even when she sits very still."
- Verlegenheit: "I said that more loudly than I meant to. Please consider it said at the correct size."
- Freude: "Madame asked me which buttons the coat is to have. I chose. Nobody corrected it."
- Über Karten: "Your Hero's cloak is red on the card and orange on the table. The table is wrong. I have told the table."
- Über ihr Deck: "I have won twice. Both times I was surprised, and both times I was polite about it. I should like to be surprised a third time."
- Wenn Rowan ihren Wunsch kennt (`victoria_x_fountain_four`): "It is four. You are not here, and that is correct. At a quarter past, you may be."
- Wenn Rowan von Ophelias Wache weiß (`victoria_x_lets_ophelia_believe`): "She is behind the third pillar. Please do not wave. It is her pillar."

## Geheimnisse
- **Wie ihr Kopf arbeitet** (Bibel: Autismus, mit sechs festgestellt). Wird im Text nie als Etikett von außen benutzt (kein Erzähler, keine Figur stellt eine Diagnose). Sichtbar ist alles Übrige: Karte, Routine, Lärm, wörtliches Verstehen, höchstens zwei Gesprächspartner. Nur wenn Rowan Trusted ist und sie direkt und ruhig fragt, darf sie es selbst sagen, in eigenen Worten und ohne Scham (Vorschlag `victoria_x_own_words`); sie lügt nicht, wenn man fragt, aber man fischt nicht danach.
- **Der Kodex aus den Romanen der Mutter** (Rosalind, starb, als Victoria zehn war). Offen. Ab Friend als Antwort auf „Who taught you what a lady does?“; die Trauer bleibt knapp und sachlich.
- **Vater Edmund**, Antiquar in Wellbourne (alte Kurstadt), liebt seine Töchter und kann keinen Haushalt führen. Offen. Ab Friendly harmlos („My father sells old books. He cannot find his spectacles, but he can find any book.“), das Haushaltsdetail erst Friend.
- **Das Bildgedächtnis** (`victoria_7` möglich): Auf der Bank „sieht“ sie Karten. Offen ist, dass die Bank genau dafür da ist. Ab Friendly: „I am not looking at nothing. I am looking at the Moonlight Butterfly. It is in my head, and it is in better light there.“
- **Chuck ließ sie bei der Aufnahmeprüfung ein** (Bibel, nicht öffentlich): Sie beschrieb ein ganzes Match aus dem Gedächtnis; er fragte, welche Farbe der Umhang eines Heroes „wirklich“ hatte. Sie weiß nicht, warum ihn das überzeugte, und fragt nicht. Nur Friend/Trusted; keine Deutung (Chucks andere Welt ist Akt-3-Stoff).
- **Neun Tage ohne Mittagessen**, bis sie mitdurfte (`victoria_x_refused_lunch`, möglich). Ihr Stolz darauf ist „quiet“.
- **Romanze später** (`romanceLater`): jetzt nicht romanceable. Nähe beginnt, wenn überhaupt, nur von ihr, in Worten, nach Regeln, die sie ausspricht. In Akt 1 keinerlei Flirt an sie heran; Neckereien, die sie nicht parsen kann, sind ein Fehlgriff.
- **Akt-2-Hinweise der Bibel** (Umbra Rare „painted with something that is not paint“, der späte Schatten ab Tag 27): in Akt 1 nicht. Erlaubt ist nur das Harmlose: „Holograms have no brushwork.“

## Wünsche und Ängste
- **Wunsch (Bibel):** etwas für sich wählen und erleben, dass es steht. Belegte Stufen: Bank im Schatten (`meet_victoria`), „the end of a row“ (Tag 2), „enjoyed: beach“ (Tag 7), „Fountain, four o'clock“ (Woche 2), der Mantel, der elf Wochen dauern soll. Jede neue Wahl ist ein kleines Ereignis und wird ernst genommen, nicht gefeiert.
- **Tiefer Wunsch:** „the one who is somewhere near“ sein, wie Ophelia für sie (`victoria_x_followed_ophelia`). Ein Gegenstand dafür wäre: Sie passt einmal auf Georgie oder Pippa auf.
- **Angst (Bibel):** ein Tag ohne Karte an der Tür („a room with no walls“, `victoria_fear`); irgendwo gelassen werden, ohne zu wissen, was kommt.
- **Kleinere Ängste:** der falsche Bänderfarbton (Montag grün, Dienstag blau, Mittwoch gelb, Donnerstag lila, Freitag rosa, Samstag weiß, Sonntag grau; `POOL.victoria`), „the Thursday“, über den sie nicht spricht; gefragt werden, was sie *braucht*, statt was sie *will*.

## Stärken und Schwächen
- **Stärken:** exaktes Bildgedächtnis; vollkommene Ehrlichkeit; Geduld (eine Stunde still sitzen, die schweigende Minute auf der Bühne war „the most restful minute of the day“); Höflichkeit als Haltung; ihr Kommentar ist „a different program“ (Ms. Laurent), und Menschen beginnen mitzuschreiben.
- **Schwächen:** kann Gesichter nicht lesen und Gespräche mit mehr als zwei Leuten nicht folgen; braucht andere für Essen, Wäsche, Geld, Wege (Pippa, Ophelia); geänderte Pläne bringen sie aus der Fassung; im Spiel ohne jede Strategie (spielt die schönste Karte zuerst, greift nur mit Creatures an, die „ready“ aussehen).
- **Am Tisch (Bibel, Skill 1):** zwei Siege bisher, beide belegt: Placement gegen Eloise, Gauntlet der Rallye gegen Sunny („I won. … I should like Pippa to write that on a card.“). Bei Flackern legt sie die Karten hin, faltet die Hände und wartet; sie erlebt das nicht als Verlieren.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** höflich, exakt, abwartend. Sie sagt ihm, was auf der Karte steht und wann. Gute Optionen: um Erlaubnis bitten (sitzen, lesen), still sitzen, nach einem Kartenbild fragen. Fehlgriffe: berühren ohne Fragen (−2), über sie mit Pippa reden (−2), drängen (−1), Notlüge (−1), Planänderung (−1).
- **Friendly (26–50):** sie rechnet mit ihm („a quarter past“), erzählt von Farben, Mantel, Unterricht, Ophelia; sie fragt ihn Dinge, einzeln. Neue Optionen: ihr eine schriftliche Einladung mit Uhrzeit anbieten (Bibel-Gift), ihr eine Karte zeigen und wieder wegnehmen (`victoria_7`), ehrlich sagen, wenn ihm ein Bild nicht gefällt.
- **Friend (51–75):** er darf auf der Bank sitzen, ohne zu fragen (sie sagt es ihm); sein Name kann auf die Karte (Ereignis `victoria_e2`, nur über Pippas oder Ophelias Vertrauen). Themen: Vater, Mutter, der Kodex, das Vorsprechen bei Chuck. Optionen: an einem schlechten Tag (falsches Band) praktisch helfen statt trösten; sie fragen, was *sie* morgen will.
- **Trusted (76–100):** in Akt 1 kaum erreichbar (Spanne bis Tag 21 höchstens 81). Sie sagt Dinge zuerst, nennt Regeln für Nähe, sagt vielleicht „I find that I look for you“ (Bibel `victoria_e3`, eigentlich nach dem Freshman-Cup-Spott; nicht vorziehen). Rowan antwortet ebenso schlicht.

## Wissenstore
- `victoria_x_fountain_four` → weiß er es: „a quarter past“ wird ihr gemeinsamer Satz; er darf um Viertel nach am Brunnen auftauchen (sie hat es auf die Karte geschrieben, Woche 2). Weiß er es nicht: der Brunnen um vier bleibt ihr Ort, er wird nicht eingeladen.
- `victoria_x_lets_ophelia_believe` → weiß er es: er darf Ophelias Wache bemerken, ohne sie zu verraten; Victoria rechnet ihm Verschwiegenheit an. Weiß er es nicht: Ophelia bleibt „somewhere near“, mehr nicht.
- `victoria_x_refused_lunch` → weiß er es: Essen ist bei ihr kein Scherzthema; er bietet nie ungefragt sein Essen an („Want half my toast?“ ist −1). Weiß er es nicht: keine Andeutung.
- `victoria_fear` (Karte als Wände) → weiß er es: er kündigt Pläne an, mit Uhrzeit, auch kleine; neue Option „Tell her tomorrow's plan, with times.“ Weiß er es nicht: sie bittet selbst darum („With times, please.“).
- `victoria_7` / `victoria_like_3` → weiß er es: ernsthafte Kunstgespräche als Hauptweg zu ihr (Ereignis `victoria_e1`). Weiß er es nicht: sie beschreibt trotzdem, aber er bekommt die Gegenfrage nicht.

## Kontinuität
- **Kennt Rowan sicher** ab `ferry_arrival`; sicher weiß er nur `victoria_x_dorm` und `victoria_x_counts`. Alles von der Fähre stammt aus `meet_victoria` (optional) und ist nur mit `KNOWS` vorauszusetzen: Bank unter der Markise, Kielwasser „a decision, not a line“, die Zitrone im Meer (elf Minuten), Bänder „Monday's“, Brief mit Uhrzeiten, einundvierzig Palmen. Erste Fragen, die sie mochte: „Does a number help?“, der zweite Stock („a new thing to want“).
- **Herrings (Tag 2, Pflicht):** Rowan, Victoria, Ashton bilden ein Rallye-Team. Sie hielt das Blatt, wollte „the plan, please. With times.“, sagte „A lady walks with purpose“, zählte einundvierzig Markisen, schlug im Gauntlet Sunny („the parasol“) und dankte Rowan: „It changed a great deal, and you told me every time.“ Platzierung je nach Spiel (`s.rally.rank`): „First … it stood.“ / „middle of the top“ / „I won my game.“ Das Blatt mit den gemalten Murmeln behält sie.
- **Placements 1–2** (`pl_r*_watch`, optional gesehen): verlor gegen Pippa (die sich entschuldigte) und Mr. Abernathy (der erzählte; Boot mit Frosch), schlug Miss Lafayette. In den Domes schloss sie bei fremden Zügen die Augen („I was being efficient.“).
- **Rare Hall 203** mit Pippa; Ophelia stand beim Einzug an der Tür, damit niemand helfen konnte. Pippa schreibt jeden Abend die Karte („P. writes tomorrow's tonight“); Victoria hat inzwischen eigene Zeilen darauf („enjoyed: beach“, „Fountain, four o'clock“).
- **Woche 1:** Orientation am Ende einer Reihe (drei Stunden, bewegte sich nicht; zählte Pippas Bewegungen mit, „Thirty-two.“); Charter: „A beautiful thing with two flaws is the best kind.“; Voice and Stage Presence (die Minute), Casting One mit Cas; Club Fair von der Bank; Bonfire eine Stunde fünfzig („as long as I liked“, Pippa schrieb es auf); Maison Topdeck: Mantel „pigeon's neck“, elf Wochen; Tee mit Miss Montclair sonntags um vier; Strand mit Schuhen, „Sand is for people who enjoy sand“.
- **Woche 2:** Ladderblatt („down two places and up five“); kommentierte ein Übungsspiel, „wet slate“, jemand schrieb mit; Ms. Laurent bot ihr die zweite Desk beim Freshman Cup an, sie sagte zu (Kalender `victoria_first_cast`, Tag 19).
- **Spielstärke (entschieden, Spielgestalter 9.12.2026):** Victoria will nicht „gut“ spielen und steht weit unten, aber nicht ganz unten (Platz 144 ist Marit). Mit ihrer geduldigen Art (jede Karte genau wie geschrieben, kein Bluff, keine Eile, beschreibt laut die Bilder) ist sie gegen ungeduldige, auf Tempo angewiesene Spieler fast unschlagbar: Rallye-Ende gegen Sunny (Gauntlet in `rl_finale`). Ladder-Simulation: `EDGE` in `50l-ladder.js` (Sunny, Ashton, Nathan, Ed, Viktor, Trixie, Magnus). Sie fordert kaum jemanden.
- **Eigene Quest „The Whole Truth“ (gebaut 15.12.2026, 71-q-victoria.js; Start ab Tag 10 werktags nachmittags auf dem Quad):** Nach dem Clip in der Rare Hall (letzter Frühling, Tag der offenen Tür, ihr Kommentar zum Moonlight Butterfly; neu hochgeladen von Brants Telefon; liegt Brant schon im Krankensaal, hat jemand von seinem Flur es benutzt, O-325) löschte Ophelia nachts das ganze Archiv von „The Top Deck“. Victoria sagt die Vorladung Wort für Wort auf und will aussagen: „She has looked after me for eight years. It is my turn.“ Sie sitzt bis zur Anhörung werktags 14–17 auf ihrer Bank (oder im Krankensaal, Ophelia vor der Tür: „I must answer what I am asked. I am not obliged to be asked.“). Gefragt sagt sie alles, auch die Liste (grünes Notizbuch, elf Einträge in sechs Jahren, acht aus Wellbourne, Brant dreimal); was sie nicht weiß, sagt sie nicht („I cannot see into Mr. Abernathy's head.“); um Weglassen gebeten: „You are asking me to be less than true. I cannot be less.“ Interview bei Bex ohne Schnitt („They laughed, and I was describing a very good painting.“). In der Anhörung ihr ungefragter Satz an Ophelia: „I do not need anyone to stand in front of me. I should like you beside me.“ Danach schenkt sie Rowan das Band des Tages („You sat beside me. That is what it is for.“); `q_victoria_ending` A/B/B2/C, `q_victoria_rib` (Farbe), `q_victoria_decided` (Rowan hielt sie mit Ophelia heraus: „You decided for me. You were kind. You decided for me.“). Nicht wiederholen: die Vorladung, „It is my turn“, den Satz an Ophelia, das Band.
- **Running Gags:** „the Thursday“ (nie erklären); einundvierzig; „Is this a joke?“; Herring silver.
- **Flags, auf die Text reagieren muss:** `victoria_plain` / `victoria_sat` (er saß still bzw. fragte schlicht: „the left side of the bench“), `victoria_hurried` (auf der Fähre laut und schnell; bisher ungelesen), `chat_victoria_cold_1` (falsches „it just decided“), `chat_victoria_cold_2` („you won't have to manage“), `victoria_game_after_docks` (Spielversprechen; `post_placement` erinnert daran), `talk_victoria_card` (er las ihre Karte vor, mit Erlaubnis), `mn_pippa_victoria` (Rowan fragte Pippa, ob Victoria jemanden sieht; Pippa versprach, zu fragen).
- **Flags, die niemand liest (Anknüpfung):** `victoria_hurried`, `chal_victoria_no`, `deck_skipped_victoria`, `mn_pippa_victoria` (für Victoria), `t8_tinka_victoria`.
- **Deck:** Pretty Things: Moonlight Butterfly, Golden Apple („a very good gold“), Rainbow's Arrow, Angelfeather Arrow, Cute Bird (ohne Phoenix), Gems, Heal, Healing Melody, Magic Ruby. Rowan las es ihr laut als „No engine. No finisher.“ vor; sie: „It was perfectly accurate.“

## Beziehungen
- **Pippa:** schreibt die Karte, fragt, bevor sie fotografiert, steht selbst jeden Tag ganz oben darauf. Victoria nennt sie als Einzige außer Ophelia beim Vornamen. Ihr Verhältnis ist das Vorbild für „helfen statt verwalten“.
- **Ophelia:** „always somewhere near, and never fussing“; Victoria lässt sie seit elf Jahren glauben, sie bemerke die Wache nicht. Wer Victoria kränkt, bekommt es mit Ophelia zu tun; Ophelia beobachtet Rowan, ohne es zu sagen.
- **Jessica:** Tee sonntags um vier; die einzige, die nie herablassend ist. Victoria ist für Jessica die Einzige, vor der sie nicht spielen muss.
- **Cas:** Partner am Mikrofon („He says what is happening so that she may say what it looks like.“).
- **Eloise, Eberhart, Lucas, Georgie, Camille:** stille Gesellschaft; Eberhart trägt Dinge und redet nicht, Lucas beugt sich zum Sprechen herunter, schreibt Anfangszeiten auf eine Karte und darf das ferne Bankende haben; Georgie isst auch, wo es leise ist.
- **Marit:** laut, „but she announces it beforehand, which is considerate“.
- **Chuck:** „the old gentleman on the panel“; nicht öffentlich.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 18 J. · **weiblich (she/her)** · CM · rare R203 · Deck „Pretty Things (a mishmash chosen for the art)“ · nicht romanceable

### Auftritte in erzählten Szenen (35)

- Tag 1 08:00 · `meet_victoria` (character/optional, 132 Zeilen) — Unter der einzigen trockenen Markise am Heck sitzt Victoria Capulet mit Spitzenschirm und schaut auf das Kielwasser; sie beantwortet eine Sache nach der andere…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 5 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 2 09:00 · `or_hall` (spine/mandatory, 4 Zeilen) — Rowan wählt einen Platz (bei den Commons, vorn an der Grube, am Gang bei Fiona oder hinten) und erlebt die Orientation in fünf Teilen:
- Tag 2 15:50 · `rl_start` (spine/mandatory, 7 Zeilen) — Um 15:50 holt Inya Rowan ab, von den Terraces, vom Campus oder aus der Stadt, denn sie will die Rallye gewinnen. Auf dem Market Square erklären Bürgermeister P…
- Tag 2 16:00 · `rl_tv` (spine/optional, 3 Zeilen) — Während der Rallye kann Rowan Victoria jederzeit ansprechen. Sie fasst die Lage zusammen, deutet eine Rätselzeile des Laufzettels, sagt eine Charakterzeile ode…
- Tag 2 18:00 · `rl_auction` (spine/mandatory, 4 Zeilen) — Um 18 Uhr, nach der dritten Murmel, ruft die Glocke alle Teams in die Fischhalle. Tomasz „Ox“ Wierzbicki versteigert zwei Lose, die nur mit Rally Tokens bezahl…
- Tag 2 19:20 · `rl_finale` (spine/mandatory, 7 Zeilen) — Mit der fünften Murmel laufen die Herrings auf dem Market Square ein, und Petra stempelt die Zeit. Im Gauntlet verliert Ashton gegen Georgie, Victoria schlägt …
- Tag 2 · `rl_draft` (spine/optional, 4 Zeilen) — In Dex' Kartenladen draftet Rowan mit Victoria, Ashton und Mika drei Packs. Er baut ein Deck daraus und spielt genau eine Partie gegen Mika. Ein Sieg bringt di…
- Tag 2 · `rl_swap` (spine/optional, 3 Zeilen) — Vor der geschlossenen Mulligan (dienstags Ruhetag) sitzt Josie auf einer Kiste. Sie spielt Rowans Rallye-Deck, Rowan ihr Kneipen-Deck. Schlägt er sein eigenes …
- Tag 2 · `rl_arcade` (spine/optional, 4 Zeilen) — In Gus' Spielhalle steht ein neuer Automat, „MARBLE RUN“, mit drei Kartenrätseln hintereinander. Jedes muss in einem Zug gelöst werden. Sind alle drei geschaff…
- Tag 2 · `rl_kids` (spine/optional, 4 Zeilen) — Auf der Hafenmauer haben die Zwillinge Leo und Luz Ruiz aus einer Fischkiste einen Spieltisch gebaut. Rowan spielt Skill Test gegen das Kind, das den Münzwurf …
- Tag 2 · `rl_race` (spine/optional, 4 Zeilen) — Am Ende des Stegs wartet Kapitän Abel Stroud, der Fährkapitän der Second Chance, mit Stoppuhr und leichten Rennbooten. Rowan muss ihn bis zum Ende seines fünft…
- Tag 2 · `rl_hold` (spine/optional, 3 Zeilen) — Auf der Helling steht ein halbfertiger Rumpf. Der Schiffbauer Dunstan Keel spielt „die See“: Er beginnt und hat zwei Aktionen pro Phase. Steht Rowan zu Beginn …
- Tag 2 · `rl_customs` (spine/optional, 4 Zeilen) — Im Zollhaus muss Rowan für Kerensa Voss bei zwei Frachtkisten jeweils die eine falsche Zeile in Manifest oder Ladeliste finden. Wer eine wahre Zeile anstreicht…
- Tag 2 · `rl_trade` (spine/optional, 9 Zeilen) — Merrick, der Marktschreier, will Guardian Beast Shu, die Ratte, für sein Tierkreis-Deck. Rowan beginnt mit Cute Cheese und tauscht sich durch die Stadt: bei In…
- Tag 2 · `rl_nell` (spine/optional, 22 Zeilen) — Am Well Court hält die barfüßige Nell Fairweather die goldene Murmel. Sie versteckt sich an einem von sechs Orten und wechselt, wenn Rowan falsch sucht. Die Na…
- Tag 2 · `rl_teammates` (spine/optional, 4 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 4 11:15 · `lunch_4_tables` (frame/branch, 4 Zeilen) — Bei Nathan und Baylee wird die Feuerregel geprüft: Hat Rowan am Vortag „alles“ versprochen, fordert Nathan es ein. Bei der Kandidatin aus Truth or Dare (oder o…
- Tag 5 11:15 · `lunch_5_tables` (frame/branch, 6 Zeilen) — Bei Nathan und Baylee geht es um die Hausaufgabe (eine Karte fragen, warum man sie liebt) und um Baylees Unbehagen am Wasser. Bei der Partnerin des Mixers (ode…
- Tag 10–90 14:00 · `q_victoria_rules` (side/skippable, 5 Zeilen) — Ms. Kirishima kennt die Anhörungsordnung auswendig: Nach Artikel vier werden die Fragen schriftlich vorab gestellt und einzeln beantwortet, eine Stimme zur Zei…
- Tag 10–90 14:00 · `q_victoria_clip` (side/skippable, 12 Zeilen) — Victoria kennt keine Gesichter, aber das Telefon: goldene Hülle, Kratzer, Bulldogge mit Goldkette, Ringe an drei Fingern, lachte zuerst. Bex erkennt ihren eige…
- Tag 10–84 14:15 · `q_victoria_start` (side/skippable, 19 Zeilen) — Victoria kommt über den Quad und sagt die Vorladung ihrer Schwester Wort für Wort auf: Ophelia hat in der Nacht nach dem Clip alle 61 Folgen von „The Top Deck“…
- Tag 11–90 14:00 · `q_victoria_list` (side/skippable, 28 Zeilen) — Victoria sagt die Fragen des Ausschusses der Reihe nach auf. In der Probe antwortet sie genau so, wie sie am Tag antworten wird: Auf „Has your sister done anyt…
- Tag 11–90 15:00 · `q_victoria_askers` (side/skippable, 8 Zeilen) — Nathan, Marit und Ravi kommen an je einem Tag an Victorias Bank und fragen nach der Schwester. Rowan kann sie abfangen, bevor die Frage ganz gestellt ist; sons…
- Tag 11–90 18:00 · `q_victoria_dont` (side/skippable, 12 Zeilen) — Ophelia fängt Rowan abends ab: „Don't.“ Victoria würde vor dem Ausschuss alles sagen, auch was Ophelias ist. Rowan verspricht, sie herauszuhalten (Ophelia verz…
- Tag 12–90 19:00 · `q_victoria_interview` (side/skippable, 3 Zeilen) — Bex nimmt Victoria ohne Schnitt auf, mit dem Telefon auf Kinnhöhe. Victoria beschreibt vier Minuten lang den Moonlight Butterfly. Auf die Frage, ob es sie stör…
- Tag 16–97 15:30 · `q_victoria_hearing` (side/skippable, 29 Zeilen) — Pippa holt Rowan. Mit Antrag liest Ms. Kirishima die Fragen der Reihe nach, Victoria beantwortet jede ganz, Rowan sitzt neben ihr und spricht nicht. Dann ihr u…
- Kurzauftritte (1–2 Zeilen): `pl_r1_watch`, `pl_r2_watch`, `pl_r3_watch`, `or_tour_rare_tower_talks`, `rl_tips`, `date_pippa`, `cup_r1`, `cup_watch`

### Kennenlernen (`met_victoria`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_victoria` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Freetime victoria, `rl_start` (Tag 2, „Auslosung der Rallye-Teams auf dem Market Square“)

### Was Rowan über Victoria Capulet erfahren kann (69 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `victoria_habit` [habit] referring to what 'a lady' does or does not do, as a rule she is consulting rather than a boast — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]; `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [über isle_victoria › wenn nicht isle_victoria_done › wenn CHAL_PRE(s) && !!s.fl…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_x_anime` [hobby] She knows the old anime with beautiful dresses and watched them for the dresses; she describes the plots as 'eventful'. — **offen**
- `victoria_x_counts` [habit] She counts what she looks at, such as the forty-one palm trees on the nearest slope, because she wishes to know. — *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to the stern…]
- `victoria_x_dorm` [history] She lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `victoria_x_followed_ophelia` [family, tief] She followed her sister Ophelia to the Academy, and would like, one day, to be 'the one who is somewhere near'. — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_x_lemon` [history] The best thing she has seen at sea was a lemon floating alone, far from any tree. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
- `victoria_x_lets_ophelia_believe` [relation, tief] She lets her sister Ophelia believe she has not seen her 'being somewhere near', and has for eleven years: 'It is a gift.' — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `victoria_x_one_thing` [habit] She speaks slowly and exactly, and answers one thing at a time. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria]; `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht isle_victoria_done › wenn !met_victoria]
- `victoria_x_ophelia_protects` [relation] Her sister Ophelia has told her to say her name if anybody is unkind. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_x_parasol` [habit] She carries a lace parasol for the sun, and in case the sea tries anything. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria › Option „"Is that for the sun, or in case the sea trie…]; `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria › Option „"Hey, you, in the lace! What's the story with…]; `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“); +1
- `victoria_x_practices_jokes` [habit] She practices jokes, because she has been told that she does not make them. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria › Option „"Excuse me. I'm Rowan. Is it all right if I s…]
- `victoria_x_q_hides` [habit, tief] 'I must answer what I am asked. I am not obliged to be asked.' When she does not want to be asked something, she sits in the back room of the infirmary. — *möglich*: `q_victoria_askers` (Tag 11–90, „The Whole Truth – Die Frager“)
- `victoria_x_rare_hall` [history] She lives in Rare Hall, room 203. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `victoria_x_refused_lunch` [history] She was not meant to come to the Academy, and refused luncheon for nine days until she was allowed. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
- `victoria_x_remembers_colors` [skill] She remembers exactly which blue anything was; she found Eloise's line on the board from across the Quad. — *möglich*: Freetime eloise [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime eloise [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_x_roommate_pippa` [relation] Her roommate is Pippa Lund, who writes her day on a card. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht isle_victoria_done]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `victoria_x_silent_minute` [skill] In Voice and Stage Presence she stood the silent minute on stage as though she had waited all her life to be allowed. — *möglich*: Freetime cas [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `victoria_x_tea_jessica` [relation] She takes tea with Jessica Montclair on Sundays at four, who speaks to her as a lady. — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `victoria_x_watches_wake` [hobby] She watches the place where the wake becomes the sea: "a decision, not a line." — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
- `victoria_1` [trait] She wears a ruffled dress instead of the uniform and has a signed dispensation for it. — *möglich*: `stern_first` (Tag 1, „Erster Gang zum Achterdeck“)
- `victoria_2` [trait] She sits on the same bench on the quad at the same hour each day, looking at nothing in particular. — *möglich*: Freetime ophelia [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k › wenn s.day % 2 === 1]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `victoria_3` [trait] As a commentator she describes the pictures on the cards and has never once said who is winning. — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `victoria_4` [trait] She has no interest in winning and sits near the foot of the ladder, perfectly content there; impatient players lose to her anyway. — **offen**
- `victoria_5` [trait] Her roommate writes the day's times on a card by the door, and Victoria follows it to the minute. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht isle_victoria_done]; `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [über isle_victoria › wenn nicht isle_victoria_done › wenn CHAL_PRE(s) && !!s.fl…]; Freetime victoria [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]; Freetime pippa [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; +3
- `victoria_6` [trait] Her ribbons are a different color for each day of the week, and a wrong one upsets her whole day. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]; Freetime eloise [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `victoria_7` [trait] She can describe from memory the artwork of every card she has ever seen, down to the brushwork. — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_8` [trait] Her older sister is a second-year here and is never far away, though the two are rarely seen speaking. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria]; Freetime ophelia [wenn !s.flags["met_" + id]]; Freetime victoria [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k]; Freetime pippa [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; +2
- `victoria_9` [trait] Loud rooms, flickering holograms and sudden touch are painful to her, and she will simply leave. — *möglich*: Freetime pippa [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn nicht at(i…]; Freetime victoria [wenn !s.flags["met_" + id]]; Freetime victoria [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k]; Freetime pippa [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `victoria_10` [trait] She has never been asked what she wants, only what she needs. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria › Option „"The second floor. Then you might get a view …]; `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht isle_victoria_done › Option „"Did you choose the bench, or did she?"“]
- `victoria_x_looks_beside` [trait] She does not look at you; she looks just next to you, which Pippa thinks is the kindest thing. — *möglich*: Freetime pippa [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})["met_" + id]]; Freetime victoria [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]; Freetime victoria [wenn !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn !(s.flags …]
- `victoria_x_q_phone` [trait] She does not keep faces, but she remembers everything else: the telephone the clip was played on had a gold case, a scratch and a bulldog sticker, and the hand that held it wore rings on three fingers. — *möglich*: `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“)
- `victoria_x_as_long_as_liked` [event] At the Bonfire Mixer she found out that 'as long as I like' is one hour and fifty minutes, and had Pippa write it down. — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `victoria_x_chose_end_of_row` [event] On her first evening she chose something for her own card: 'the end of a row' at Orientation, and sat there three hours without moving. — *möglich*: `or_hall` (Tag 2, „Orientation in der Monia Hall“) [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k]; Freetime pippa [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime pippa [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `victoria_x_gave_map` [event] She drew Pippa's route to the Tide Pools on a napkin and thanked Rowan for asking Pippa the right question. — *möglich*: `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) [über lt5_love › wenn ROUTE(s) === id]
- `victoria_x_pigeon_coat` [event] She is having a coat made at Maison Topdeck in a cloth the color of a pigeon's neck when it turns, and asked for it to take a long time (eleven weeks). — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_x_placement` [event] She went 1–2 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime cas [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime eloise [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `victoria_x_placement_r1` [event] She lost to Pippa in her first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `victoria_x_placement_r2` [event] She lost to Cas in her second placement game. — *möglich*: `pl_r2_watch` (Tag 1, „Pause 2: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `victoria_x_q_motion` [event] She lodged a motion of her own for written questions at Ophelia's hearing: she cannot follow more than two people speaking, and will answer everything she is asked. — *möglich*: `q_victoria_rules` (Tag 10–90, „The Whole Truth – Artikel vier“)
- `victoria_x_q_summons` [event] She read the summons for her sister's hearing because it lay face up, and can say it back word for word, down to the V of the signature going below the line. — *möglich*: `q_victoria_start` (Tag 10–84, „The Whole Truth – Die Vorladung“)
- `victoria_x_second_desk` [event] On the Freshman Cup's second desk she said nothing about the game and described the cards instead, borders, palettes, a sorrowful Creature, in complete sentences; the chat asked for more of her. — *möglich*: `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“); `cup_watch` (Tag 19, „Cup von außen“)
- `victoria_x_writes_on_card` [event] She has begun writing on Pippa's card in her own hand: 'enjoyed: beach', then 'Fountain, four o'clock'. — *möglich*: Freetime victoria [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_x_beaches` [opinion] She says beaches are for people who enjoy sand. — *möglich*: Freetime ophelia [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen]]
- `victoria_x_how_quaint` [opinion] Told by Nathan that Rowan was the Wildcard, she said 'how quaint', nicely. — *möglich*: `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_k…]
- `victoria_x_q_decided` [opinion, tief] When Rowan agreed with Ophelia to keep her out of the hearing: 'You decided for me. You were kind. You decided for me.' — *möglich*: `q_victoria_hearing` (Tag 16–97, „The Whole Truth – Die Anhörung und die Bank“)
- `victoria_x_q_my_turn` [opinion, tief] About Ophelia's hearing: 'She has looked after me for eight years. It is my turn.' — *möglich*: `q_victoria_start` (Tag 10–84, „The Whole Truth – Die Vorladung“)
- `victoria_x_q_sentence` [opinion, tief] To her sister, at the hearing: 'I saw the clip. I did not mind. I do not need anyone to stand in front of me. I should like you beside me.' — *möglich*: `q_victoria_hearing` (Tag 16–97, „The Whole Truth – Die Anhörung und die Bank“) [wenn !!VS(s, "motion")]
- `victoria_want` [want, tief] To be allowed to choose something for herself and have it stand. — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `victoria_x_fountain_club` [want] She would found 'a club for sitting by the fountain at four', with very few members and no meetings, and be its president. — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_x_fountain_four` [want, tief] Given anything for her card, she would choose: 'Fountain. Four o'clock. Alone, but with somebody arriving at a quarter past.' — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_fear` [fear, tief] A day with no card by the door — being left somewhere without knowing what comes next. — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht isle_victoria_done › Option „"What happens when the card runs out?"“]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_like_1` [like] Being told plans in advance, with times — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria]
- `victoria_like_2` [like] Being asked what she wants and then getting exactly that — **offen**
- `victoria_like_3` [like] Beautiful card art, discussed seriously — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“); `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [über isle_victoria › wenn nicht isle_victoria_done › wenn CHAL_PRE(s) && !!s.fl…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_like_4` [like] Quiet, benches, fountains, soft cloth — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [Option „Sit beside her, watch the wake, and say nothing at all.“ › wenn !victor…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_like_5` [like] Good manners: an arm offered, a door held, a hat lifted — *möglich*: Freetime victoria [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]
- `victoria_like_6` [like] Being spoken to directly rather than through her sister — **offen**
- `victoria_like_7` [like] Honest answers, including unwelcome ones — **offen**
- `victoria_like_8` [like] Ribbons in the correct color — **offen**
- `victoria_x_card_art` [like] She cares about the pictures on the cards more than about who is winning. — *möglich*: `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_dislike_1` [dislike] Being touched without being asked — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_dislike_2` [dislike] Jokes at her expense, explained or not — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `victoria_dislike_3` [dislike] Noise, crowds, flickering light — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [Option „"Would you play a game with me at some point? I'd like to see how you p…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › we…]
- `victoria_dislike_4` [dislike] Changed plans — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_dislike_5` [dislike] Being spoken about as if absent — *möglich*: Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_dislike_6` [dislike] Being hurried — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria › Option „"Hey, you, in the lace! What's the story with…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
- `victoria_dislike_7` [dislike] Anyone lying to her 'to be kind' — *möglich*: `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria › Option „"It'll all be organized. Don't worry about it…]; `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]; Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]; Freetime victoria [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn nich…]
- `victoria_secret` [secret, tief] Victoria Capulet is autistic — diagnosed at six, profoundly so in the ways that show: she depends on routine, on written times, on other people to manage food, laundry, money and directions; she does not read faces, does not lie and cannot follow a conversation with more than two people in it. 'Does not lie' is literal (designer 10.12.2026): asked a question, she always answers with the whole truth and leaves nothing out, not even to spare someone or to keep a secret she was trusted with; 'I may not say' is not available to her, because a question is a question. This causes real trouble, and people who know her learn to be careful what they ask her in front of whom. She is also exactly what she says she is, a lady: she has built herself, out of her late mother's novels and a trunk of inherited dresses, a complete code of conduct that tells her what to do in situations nobody ever explained, and she follows it with total seriousness. The staring is not emptiness. She has an exact, involuntary visual memory, and when she sits on the bench she is looking at pictures — card art, mostly, turning it over in detail. She loves the game for its paintings and regards the rules as an eccentric frame around them. The Capulets are a threadbare old family from Wellbourne, an old spa town (father Edmund, an antiquarian bookseller who loves his daughters and cannot manage a household; mother Rosalind died when Victoria was ten). When Ophelia won a place here, Victoria stopped eating until she was allowed to follow; she auditioned for commentary by describing the art of a whole match from memory, and Chuck, who was on the panel, admitted her on the spot. He has never said why. She has no interest in playing well and sits near the foot of the ladder, untroubled (the weakest player on the island is Marit, not her). But her patience is total: she plays every card exactly as written, never bluffs, never hurries, takes no bait and describes the art aloud while she does it, and against certain players (the impatient, the showy, anyone who needs the game to move) she is all but unbeatable; they break themselves on her. The end of the Town Rally shows it: Sunny plays at sprint pace and runs out of things to hit, and Victoria has not.
The cast protects her and the GM must too. Pippa (roommate, timetable, quiet advocate), Ophelia (from the background, fiercely), Jessica (who treats her as a fellow lady and is the only one who never talks down to her), Vivienne (who has realized her aesthetic commentary is oddly popular and guards her from being made a joke), Cas (who 'translates' on the desk), Georgie (they eat in the same quiet places). Nobody is to mock, trick or use her; a scene in which someone tries is a scene in which three people step in. She is not a child and resents being handled as one: the hard part of knowing her is telling help from management.
What she notices (clues): the one Umbra Rare she has seen, behind glass, 'is painted with something that is not paint. The light sits on it wrongly.' The island's ordinary holograms 'have no brushwork'. And from Day 27, about a certain boy from the bungalows: 'He holds himself too still. There is no hurry in him anywhere. His shadow is late.' She says this aloud, in public, as an observation about lighting, and nobody listens. It finds her restful; she tells it its shadow is unpunctual and it apologizes. It can find no conflict with her — she offers none and wagers nothing — and as long as that holds, it never challenges her.
Romance (slow, gentle, wholly on her terms; she must never be taken advantage of): she is eighteen, an adult, and has feelings she names precisely. It can only begin from her, in her own time, and proceeds by rules she states aloud; any pressure, haste or trading on her dependence ends the route at once and brings her sister down like weather. Being asked what she WANTS — and having the answer treated as decisive — is the whole of it. — **offen**
- `victoria_deck` [deck] Plays Pretty Things (a mishmash chosen for the art). — **offen**

### Was Victoria Capulet über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › w…]
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht met_victoria]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sist…]
- `rowan_x_freddie_jump` He held Freddie's jacket and told her to go when she dived off the ferry. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `rowan_x_stranger_matinee` He played the Brooding Stranger in Marit's Sunday matinee of 'The Second Storm Cloud' in the Little Theater, … — **sicher** `marit_matinee` (Tag 21, „Die Matinee“)
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]
- `cas_x_stage_minute` He cannot yet last Ms. Laurent's silent minute on stage: forty-one seconds, then fifty-three, before he descr… — Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]
- `eloise_x_theater_banner` She painted the theater club's banner at the Club Fair instead of joining anything; her letters are not level. — Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]
- `marit_x_theater_recruiter` She recruited for the theater club from a trunk at the Club Fair: eleven of its sixteen new members are hers. — Freetime victoria [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("victoria", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +2 → mindestens 10.
- Quellen (93):
  - +3 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Asked her plainly“ [wenn nicht met_victoria › Option „"Excuse me. I'm Rowan. Is it all right if I s…]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Waited for her answer“ [wenn nicht met_victoria › Option „"Is that for the sun, or in case the sea trie…]
  - -1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Hurried her“ [wenn nicht met_victoria › Option „"Hey, you, in the lace! What's the story with…]
  - +2 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Said he did not know“ [wenn nicht met_victoria › Option „"No. Mine doesn't say either."“]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Labeled his guess“ [wenn nicht met_victoria › Option „"I'd guess somebody meets us and tells us whe…]
  - -1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Called a guess a fact“ [wenn nicht met_victoria › Option „"It'll all be organized. Don't worry about it…]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Gave her something to want“ [wenn nicht met_victoria › Option „"The second floor. Then you might get a view …]
  - +2 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Sat without talking“ [Option „Sit beside her, watch the wake, and say nothing at all.“ › wenn !victor…]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Looked where she looked“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - -1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Said it had decided“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - +2 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Asked about her view“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - -1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Said it had decided“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Looked where she looked“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - +2 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Asked about her view“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Asked whose idea it was“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - -1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Thought I could not manage“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - +2 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Asked about her sister“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Took her system seriously“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - +2 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Noticed the ribbons“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Gave her a second lemon“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - +2 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Heard about the lemon“ [wenn nicht chat_victoria_1 && (chat_victoria_2 || !victoria_said_sister) && cha…]
  - +3 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Understood her deck“ [Option „"The ribbons, the lace, the parasol. Is the deck pretty things? Birds a…]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Was kind about the Apple“ [Option „"The Golden Apple is the best card in it. Borrowing a Hero is a real pl…]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Asked about the picture“ [Option „"And the Moonlight Butterfly? I'd have cut it. I suspect that's the wro…]
  - +2 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Asked what she chose“ [wenn nicht isle_victoria_done › Option „"Did you choose the bench, or did she?"“]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Asked the right worry“ [wenn nicht isle_victoria_done › Option „"What happens when the card runs out?"“]
  - +1 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Remembered her bench“ [wenn nicht isle_victoria_done › Option „"Is it as good as the bench on the ferr…]
  - +2 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Kept his promise“ [über isle_victoria › wenn nicht isle_victoria_done › wenn CHAL_PRE(s) && !!s.fl…]
  - +2 `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) „Kept his promise“ [über isle_victoria › wenn nicht isle_victoria_done › wenn CHAL_PRE(s) && !!s.fl…]
  - +1 `or_hall` (Tag 2, „Orientation in der Monia Hall“) „Asked about her stillness without teasing“ [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k › Option „"How long …]
  - +1 `or_hall` (Tag 2, „Orientation in der Monia Hall“) „Respected the end of her row“ [wenn s.vars.or_seat === k › Option „"I won't be the first."“]
  - **+2** `rl_finale` (Tag 2, „Gauntlet und Siegerehrung der Town Rally“) „Won the Town Rally's Gauntlet board beside you“
  - +2 `q_victoria_start` (Tag 10–84, „The Whole Truth – Die Vorladung“) „Asked what I wanted“ [Option „"What do you want to do?"“]
  - +1 `q_victoria_start` (Tag 10–84, „The Whole Truth – Die Vorladung“) „Said he would find out“ [Option „"I'll find out how it works."“]
  - +2 `q_victoria_rules` (Tag 10–90, „The Whole Truth – Artikel vier“) „Let me write it myself“ [Option „"Let's write it together. You say it, I'll help with the wording."“]
  - -1 `q_victoria_rules` (Tag 10–90, „The Whole Truth – Artikel vier“) „Wrote it for me“ [Option „"I'll write it for you. You just sign."“]
  - -2 `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“) „Promised for me“ [wenn !!(s.flags || {})[k]]
  - +1 `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“) „Did not promise for her“ [wenn !(s.flags || {})[k] › Option „"I don't know. Ask her."“]
  - +1 `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“) „Asked me first“ [wenn !(s.flags || {})[k]]
  - +1 `q_victoria_list` (Tag 11–90, „The Whole Truth – Die Fragen und die Probe“) „Practiced with me“ [wenn !(s.flags || {})[k]]
  - +2 `q_victoria_askers` (Tag 11–90, „The Whole Truth – Die Frager“) „Let me think of it myself“
  - -2 `q_victoria_list` (Tag 11–90, „The Whole Truth – Die Fragen und die Probe“) „Asked me to leave things out“
  - +2 `q_victoria_dont` (Tag 11–90, „The Whole Truth – „Don’t.““) „Let me tell her myself“
  - +1 `q_victoria_dont` (Tag 11–90, „The Whole Truth – „Don’t.““) „Left it to me“ [Option „"It's her decision. Not mine. Not yours."“]
  - +1 `q_victoria_askers` (Tag 11–90, „The Whole Truth – Die Frager“) „Stood in the way of a question“ [Option „"Nathan. Not now. Ask me later, not her."“]
  - -1 `q_victoria_askers` (Tag 11–90, „The Whole Truth – Die Frager“) „Told a kind lie in front of me“ [Option „"Nathan, Baylee's looking for you. Something about a goat."“]
  - +1 `q_victoria_askers` (Tag 11–90, „The Whole Truth – Die Frager“) „Stood in the way of a question“ [Option „"Marit, she doesn't want to talk about it."“ › wenn !!(s.flags || {})["…]
  - +1 `q_victoria_askers` (Tag 11–90, „The Whole Truth – Die Frager“) „Stood in the way of a question“ [Option „"She doesn't want to talk about it."“ › wenn !f(s)]
  - +1 `q_victoria_askers` (Tag 11–90, „The Whole Truth – Die Frager“) „Stood in the way of a question“ [Option „"There's nothing to hear, Ravi."“ › wenn !!(s.flags || {})["met_" + id]]
  - +1 `q_victoria_askers` (Tag 11–90, „The Whole Truth – Die Frager“) „Stood in the way of a question“ [Option „"There's nothing to hear."“ › wenn !f(s)]
  - +2 `q_victoria_interview` (Tag 12–90, „The Whole Truth – Das Interview“) „Sat beside me for the interview“
  - +3 `q_victoria_hearing` (Tag 16–97, „The Whole Truth – Die Anhörung und die Bank“) „Sat beside me“ [wenn !f(s)]
  - +1 `q_victoria_hearing` (Tag 16–97, „The Whole Truth – Die Anhörung und die Bank“) „Came anyway“ [wenn e.indexOf(VS(s, "ending")) >= 0]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 Freetime pippa „Asked before reading her card“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime victoria „Asked whether she had enjoyed it“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -2 Freetime victoria „Touched her without asking“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +2 Freetime victoria „Sat with her without talking“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -1 Freetime victoria „Told me to hold it back“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime victoria „Asked after her sister“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -2 Freetime victoria „Spoke about her as if she weren't there“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime victoria „Approved of her choice“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +2 Freetime victoria „Asked what she would like“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime victoria „Asked about the card gently“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime victoria „Asked about her sister“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - +1 Freetime victoria „Asked her opinion“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -1 Freetime victoria „Wanted to change the plan“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - -1 Freetime victoria „Hurried her“ [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id] › Op…]
  - … und 23 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- chuck>victoria +2 ab Tag 0 „mentor“: At her audition she described the art of a whole match from memory, down to how a Hero held her cloak; it was how he remembers the real one…
- jessica>victoria +2 ab Tag 6 „friends“: The only person on the island with better posture, and the only one Jessica never has to perform for.
- georgie>victoria +2 ab Tag 8 „friends“: Victoria never says anything she does not mean. Georgie finds that restful.
- marit>victoria +2 ab Tag 5 „friends“: Has made her 'the Lady in the Tower' in the revue: one line, no lights, no surprises, and Marit rehearsed it with her forty times.
- pippa>victoria +1 ab Tag 1 „roommates“: Rare Hall 203. Pippa writes the day's times on a card by the door each night and has learned, quickly, the difference between helping and m…
- vivienne>victoria +2 ab Tag 4 „mentor“: The oddest natural talent she has taught: an audience will listen to that girl describe a sky for five minutes. Vivienne guards her like a …
- camille>victoria +2 ab Tag 10 „friends“: Keeps the side room dark and free for her on loud days, and has told the staff why.
- victoria>pippa +1 ab Tag 1 „roommates“: Pippa writes the card. Pippa asks before she takes a photograph. Pippa is on the card herself, every day, at the top.
- victoria>ophelia +4 ab Tag 0 „family“: Her elder sister, who is always somewhere near and never fusses. Victoria followed her here by refusing to eat until she was allowed.
- victoria>vivienne +2 ab Tag 4 „protégé“: Ms. Laurent says her commentary is 'a different program' and has forbidden anyone to laugh at it.
- victoria>jessica +2 ab Tag 6 „friends“: Miss Montclair is a lady and speaks to her as one. They take tea on Sundays at four.
- victoria>georgie +2 ab Tag 8 „friends“: Georgie also eats where it is quiet, and does not mind silence.
- victoria>camille +2 ab Tag 10 „friends“: The nurse has a quiet room with a couch, and one may sit in it without being asked questions.
- victoria>marit +2 ab Tag 5 „friends“: Marit is extremely loud, but she announces it beforehand, which is considerate.
- victoria>chuck +2 ab Tag 0 „protégé“: The old gentleman on the panel asked her what color a Hero's cloak really was, and she told him, and he let her in.
- victoria>cas +1 ab Tag 4 „teammates“: Her partner on the student desk. He says what is happening so that she may say what it looks like.
- victoria>eberhart +2 ab Tag 7 „friends“: He carried her parasol stand up two flights and bowed. By her code that makes him a gentleman; she says good afternoon to him at the same h…
- victoria>eloise +2 ab Tag 10 „friends“: Miss Lafayette paints pictures that are finished. They sit together and do not speak, which is ideal.
- victoria>lucas +2 ab Tag 6 „friends“: Mr. Brennan is very tall and bends down to speak, which is considerate. He writes the start times on a card. She has allowed him the far en…
- ophelia>victoria +4 ab Tag 0 „family“: Her younger sister, whom she has stood guard over since she was twelve — from the background, because Victoria cannot bear to be managed.
- eberhart>victoria +2 ab Tag 7 „friends“: The young lady with the parasol requires that heavy things be carried and that nobody talk. He can do both.
- eloise>victoria +2 ab Tag 10 „friends“: Victoria can tell her which blue it was from memory. Eloise has never met anyone so useful.
- cas>victoria +1 ab Tag 4 „teammates“: He 'translates' for her on air and has never once let her be the joke.
- lucas>victoria +2 ab Tag 6 „friends“: The only honest commentary on the island. He says good afternoon, asks leave to sit, and writes down what she says about the art.

Änderungen in Szenen:
- Haltung victoria→pippa +2 (Asked what she would like on her card) — `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) [wenn nicht isle_victoria_done › Option „"Did you choose the…]
- Haltung eloise→victoria +1 (She said Eloise's Heroes have very kind faces) — `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]

### Flags rund um Victoria Capulet (gesetzt → gelesen)

- `chal_victoria_no` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → nirgends gelesen
- `deck_skipped_victoria` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → nirgends gelesen
- `isle_victoria_knew` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“)
- `mn_pippa_victoria` ← `mn_pippa` (Tag 11, „Neben Pippa im Kino“) → `mn_pippa` (Tag 11, „Neben Pippa im Kino“)
- `q_victoria_after` ← `q_victoria_hearing` (Tag 16–97, „The Whole Truth – Die Anhörung und die Bank“) → `q_victoria_hearing` (Tag 16–97, „The Whole Truth – Die Anhörung und die Bank“)
- `q_victoria_broke` ← `q_victoria_dont` (Tag 11–90, „The Whole Truth – „Don’t.““) → nirgends gelesen
- `q_victoria_c_cut` ← `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“) → nirgends gelesen
- `q_victoria_c_infirmary` ← `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“) → nirgends gelesen
- `q_victoria_c_laugh` ← `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“) → nirgends gelesen
- `q_victoria_c_phone` ← `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“) → nirgends gelesen
- `q_victoria_c_sticker` ← `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“) → nirgends gelesen
- `q_victoria_cas_talk` ← `q_victoria_list` (Tag 11–90, „The Whole Truth – Die Fragen und die Probe“) → nirgends gelesen
- `q_victoria_deal_on` ← `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“) → Logik in 71-q-victoria.js
- `q_victoria_deal_promised` ← `q_victoria_clip` (Tag 10–90, „The Whole Truth – Wer den Clip hochlud“) → nirgends gelesen
- `q_victoria_decided` ← `q_victoria_hearing` (Tag 16–97, „The Whole Truth – Die Anhörung und die Bank“) → nirgends gelesen
- `q_victoria_dont` ← `q_victoria_dont` (Tag 11–90, „The Whole Truth – „Don’t.““) → Logik in 71-q-victoria.js
- `q_victoria_h_told` ← `q_victoria_archive` (Tag 10–90, „The Whole Truth – Das Archiv“) → nirgends gelesen
- `q_victoria_list_heard` ← `q_victoria_list` (Tag 11–90, „The Whole Truth – Die Fragen und die Probe“) → nirgends gelesen
- `q_victoria_omit` ← `q_victoria_list` (Tag 11–90, „The Whole Truth – Die Fragen und die Probe“) → Logik in 71-q-victoria.js
- `q_victoria_oph_cold` ← `q_victoria_rules` (Tag 10–90, „The Whole Truth – Artikel vier“) → `q_victoria_dont` (Tag 11–90, „The Whole Truth – „Don’t.““), Logik in 71-q-victoria.js
- `q_victoria_oph_cold_told` ← `q_victoria_dont` (Tag 11–90, „The Whole Truth – „Don’t.““) → nirgends gelesen
- `q_victoria_rehearsed` ← `q_victoria_list` (Tag 11–90, „The Whole Truth – Die Fragen und die Probe“) → nirgends gelesen
- `q_victoria_ribbon` ← `q_victoria_hearing` (Tag 16–97, „The Whole Truth – Die Anhörung und die Bank“) → nirgends gelesen
- `q_victoria_rules` ← `q_victoria_rules` (Tag 10–90, „The Whole Truth – Artikel vier“) → Logik in 71-q-victoria.js
- `q_victoria_stop_asked` ← `q_victoria_archive` (Tag 10–90, „The Whole Truth – Das Archiv“) → nirgends gelesen
- `q_victoria_told` ← `q_victoria_dont` (Tag 11–90, „The Whole Truth – „Don’t.““) → Logik in 71-q-victoria.js
- `t8_tinka_victoria` ← System 94-town-a.js → nirgends gelesen
- `victoria_game_after_docks` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“), Freetime victoria
- `victoria_hurried` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → nirgends gelesen
- `victoria_knows_name` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“)
- `victoria_parasol` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“)
- `victoria_plain` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“)
- `victoria_said_sister` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“), Freetime victoria
- `victoria_said_something` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“)
- `victoria_sat` ← `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“) → `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“)

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
