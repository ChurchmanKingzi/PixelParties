---
id: noor
kind: profile
---

# Noor Al-Sayed — Profil

> Grundlage: Bibel `cast.CAST.noor` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Noor ist die Person der Insel, die einen Satz zu Ende liest, bevor sie antwortet, und die Satzzeichen auch beim Sprechen setzt. Regeln sind für sie keine Kälte, sondern Gnade: Niemand soll verlieren, weil man ihm etwas nicht gesagt hat. Deshalb sagt ihr Deck die Zahl seines Siegeszugs an, und deshalb will sie Head Judge werden, nicht Champion („the one nobody is afraid to call“). Unter der Ordnung liegen eine leise Einsamkeit (der halbe Meter um sie herum auf der Fähre) und ein Zweifel: ob sie mit fünfzehn aus Prinzip richtig entschieden hat oder sich hinter dem Prinzip versteckt hat. Ausgerechnet die strengste Verfahrensmenschin der Insel verzeiht am leichtesten. Zu ihrem eigenen Ärger zieht es sie zu Leuten, die außerhalb der Linien malen (Saoirse, Marit, „a certain wildcard“).

## Stimme
- **Vollständige Sätze, keine Verkürzungen.** „I do not“, „It is“, „I shall“, nie „don't“ oder „it's“. Beleg: „"I do not know, and if I did I would not say."“ (`talk_noor_classes`). Sie kommt am Punkt an, weil sie es so will („arrive at the full stop on purpose“, `chat_noor`). Auch in Systemzeilen (Abschied `92-farewell-lines.js`, Ladder `50l-ladder-lines.js`, Rallye `97t-rally-teams.js`; nachgezogen 15.12.2026). Ausnahme nur, wenn sie fremde Rede wörtlich zitiert (Sunnys „the rule I wasn't breaking“).
- **Trockener juristischer Humor, als Befund vorgetragen.** „"I have stopped stating it as a location and begun stating it as a condition."“ (Vorrat g3), „"once is a complaint, twice is a record"“ (`talk_noor_evening1`). Sie lacht nicht über die eigene Pointe. Bei ihr ist es „a small exhale that in somebody else might be a laugh“.
- **Ein Satz, der die Sache entscheidet.** Nach einer Pause kommt die kurze Feststellung: „"It was." She says it plainly, as a finding.“ (`talk_noor_post_placement`). Sie unterbricht nie und beendet fremde Argumente sauber.
- **Respekt im Widerspruch.** Sie widerspricht höflich und ohne Spott: „"They do. That is the point."“ (`talk_noor_day2`). Unhöflichkeit beantwortet sie mit einer genauen Korrektur, nicht mit Ärger.
- **Anrede für Rowan:** offiziell, am Tisch und bei der ersten Begegnung „Mr. Vance“ („Mr. Vance. The entrant in ink.“). Außerhalb des Dienstes nennt sie ihn „Rowan“, als Nicken („"Rowan." A nod that counts as a ruling.“). Andere nennt sie mit Titel (Miss Brandt, Mr. Brennan, Ms. Kirishima). Nathan heißt bei ihr „Mr. Whisper“. Sunny ist „my roommate“, selten mit Namen.
- **Tic:** „To be precise —“ vor einer Korrektur. Laut Bibel höchstens einmal je Szene und in den meisten gar nicht. Der Code benutzt ihn deutlich öfter (Fähre, `table_settle`, `placement_r2`, `post_placement` zweimal). In neuen Szenen bewusst sparen. Wirkt am besten, wenn sie sich mitten im Tic selbst unterbricht („"To be precise —" She stops herself.“).
- **Gesten:** schließt das Buch über dem Bleistift, bevor sie etwas Ernstes sagt, und markiert die Stelle, bevor sie aufsieht. Ihre Wärme zeigt sie über eine Tat (sie schiebt die Lampe einen Zoll näher), nicht über Worte.
- **Was sie NIE sagt:** „it's only casual“, Klatsch über Abwesende, „everyone does it“. Sie lügt nicht und gibt nie ein Urteil, um das niemand gebeten hat (`noor_x_rules_when_asked`). Über ihren Glauben debattiert sie nicht, sie erklärt eine Grenze einmal und freundlich. Ein Kompliment über sich selbst nimmt sie nicht an („Good is for other people to say.“). Sie flirtet nicht: Romanze erst spät, langsam, offen und mit ausgesprochener Absicht (Bibel `route`).

## Dialogproben
- Stranger, Begrüßung: "Mr. Vance. You are early. I note it in your favor; I do not yet know what it is in favor of."
- Friendly, Begrüßung: "Rowan. Sit, if you are staying. If you are not, you may still sit. It costs nothing."
- Friend, Begrüßung: "Rowan." She moves the lamp an inch toward the empty chair before she looks up. "I kept the chair. It was not difficult. Nobody asked for it."
- Trusted, Begrüßung: "I was hoping it would be you. I am telling you so because I said I would say what I mean."
- Ärger (leise): "You may disagree with the ruling. You may not tell me what I meant by it. I am the only one who knows."
- Ärger über Klatsch: "I do not know whose business that is. I am certain that it is not ours."
- Verlegenheit: "That was a kindness. I have no procedure for it." A pause. "I shall write one."
- Freude: "Mr. Brennan let me take table four alone. Two players called 'Judge!' and both of them sat back." A pause. "I should like it entered somewhere."
- Über ihr Deck: "Twenty counters. I will tell you the turn. Most people hear the number and stop listening to everything else. That is usually the turn they lose on."
- Nach einer Niederlage: "You stopped the Clock on eight. That has happened three times now. I shall write to you, as I wrote to the other two."
- Wenn Rowan den alten Fehler mit fünfzehn kennt (nur Trusted): "I was right. I have checked it every year since. Being right has never once kept me company."
- Über Rowans Hände (Rowan weiß `rowan_x_hands_shake` von ihr): "Your hands were steady on the second card. I watched. That is not a ruling; it is only true."

## Geheimnisse
- **Die Wunde mit fünfzehn** (Bibel `secret`, tief): Im Schulfinale gab sie ihrer engsten Freundin eine korrekte Strafe und verlor die Freundin. Seitdem weiß sie nicht, ob sie Prinzip gewählt oder sich dahinter versteckt hat.
  - Weiß es: niemand auf der Insel.
  - Freigabe: nur Trusted, einmal, ruhig, in einem eigenen Gespräch. Neuer Schlüssel (Vorschlag): `noor_x_final_penalty`.
  - Vorher höchstens der Satz „I lost a friend to a correct ruling once.“ ab Friend, ohne Einzelheiten.
- **Die Familie:**
  - Vater Karim Al-Sayed ist Hafenschiedsrichter; sie machte ihre Hausaufgaben hinten in den Anhörungen (`noor_7`, offen). Darf ab Friendly erzählt werden, das ist kein Geheimnis, nur noch nicht gefragt.
  - Mutter Dr. Laila Hassan ist Kinderärztin (nur ab Friend, nur auf Rowans Frage). Die Familie ist warm. Sie möchte nur Dinge erfahren, bevor es der ganze Hafen tut.
  - Von der südlichen Seestadt in die graue Nordhafenstadt mit elf (`noor_6`, möglich).
  - Mit Kopftuch neu sein hieß, dass andere entschieden, was sie sei, bevor sie sprach. Nur ab Friend, nur wenn Rowan ohne Debatte fragt (`noor_like_5`).
- **Glaube** (`noor_4`, offen): Sie betet fünfmal am Tag und weiß, welcher Raum auf dem Campus zu welcher Gebetszeit still ist. Kein Geheimnis, aber privat.
  - Freigabe ab Friendly als beiläufige Ortskenntnis („the music practice room is empty at a quarter past one“).
  - Ab Friend kann sie Rowan einen ruhigen Raum zeigen, wenn er einen braucht. Nie als Exotik oder Debatte inszenieren.
- **Sie hat nie absichtlich eine Regel gebrochen** (`noor_9`, offen) und fragt sich, was für ein Mensch das aus ihr macht. Ab Friend als trockene Selbstauskunft. Sunnys Medaillentabelle (drei Einträge, alle angefochten) ist die öffentliche Seite davon.
- **Advisory opinions** (Bibel `secret`, privater Witz): nummerierte Ratschläge zum Liebesleben ihrer Freundinnen; Marit bekommt sie (relBase). Rowan erfährt davon ab Friend über Marit oder Sunny. Eine Opinion für ihn selbst gibt es erst Trusted, und dann nur „advisory, and not binding“. Neuer Schlüssel (Vorschlag): `noor_x_advisory_opinions`.
- **Charter und Plot:** In Akt 1 ist die Charter Tradition (Bibel `mustNotHint`). Noor darf den Wortlaut zitieren, Widersprüche finden (Artikel 4 Anmerkung 2, Artikel 7) und „I dislike not knowing“ sagen.
  - Sie deutet nichts als bindend, magisch oder älter als die Schule.
  - Den Entwurf des Gründers im Archiv, „copied his homework“, den Proxy von Artikel 5 als Waffe und alles zum Visitor gibt es erst ab Akt 2 (`noor_e4`).

## Wünsche und Ängste
- **Will:** eine Welt, in der die Regeln die Person schützen, die sie am wenigsten kennt, und die Lanyard eines Head Judge (`noor_want`, offen).
  - Kurzfristig: den Judge Circle tragen, Lucas' Übungstische in den Trial Domes richten (`noor_10`, offen), die einunddreißig Briefe an das Komitee schreiben („a list of letters I owe“), die jüngste zertifizierte Floor Judge der Insel werden (Mock Exam Tag 57, Akt 2).
  - Jemanden, der mit ihr über ihre ungerechten Regeln streitet und nachgibt, wenn sie recht hat (`noor_e2`).
- **Mag:** gefragt werden und den Spruch respektiert sehen; „Judge!“ an einem Tisch; Pünktlichkeit; erklärte Absichten; ehrliche Fehler; Tee, lange Spaziergänge, Bibliotheken; das Meer („no exceptions“); einen ehrlichen Kompass (`noor_x_honest_compass`, offen; Geschenkidee).
- **Angst:** dass sie Korrektheit benutzt, um nicht wählen zu müssen, und dass eine Regel, die sie hochgehalten hat, eines Tages jemandem unheilbar schadet (`noor_fear`, offen, nur Trusted). In Akt 1 schimmert das nur durch: „Being allowed is the beginning of a decision. Not the end of one.“ (`talk_noor_beach`).
- **Mag nicht:** „only casual“, Angle-Shooting, Klatsch, Verachtung für Judges, als „walking rulebook“ oder exotisch behandelt werden, Druck zu körperlicher Nähe, Unklarheit darüber, was eine Beziehung ist, eine von mehreren sein.

## Stärken und Schwächen
- **Stärken:**
  - Liest alles zweimal und zu Ende. Findet Widersprüche (Hausregeln 7/11, Artikel 7, die undatierte Linie).
  - Fair bis in die Ansage ihres eigenen Siegeszugs. Gibt Fehler zu und entschuldigt sich auch bei jemandem, der es vergessen hat (`noor_x_ferry_ruling`).
  - Kann ruhig vor einem ganzen Saal entscheiden (`table_settle`). Weiß, wann sie nicht entscheiden soll („Knowing when not to rule is also judging.“).
- **Schwächen:**
  - Steif und formell, wirkt auf Fremde kühl.
  - Hält Abstand, auch körperlich, und merkt erst spät, dass sie einsam ist.
  - Meldet Mängel zweimal und wird damit zur Lästigen (Registrar, Vizepräsident Sebastian).
  - Hält sich an „allowed“ fest, wo sie wählen müsste. Kann eine Freundschaft einer korrekten Entscheidung opfern.
  - Im Spiel verliert sie gegen schnelle Decks, die ihre Warriors vor dem ersten Zähler räumen („The clock does not care about reads.“).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** „Mr. Vance“, der Wildcard-Eintrag in Tinte. Höflich, genau, distanziert. Sie gibt Auskunft, wenn er fragt, und sonst Termine und Regeln.
  - Sinnvolle Optionen: um ein Urteil bitten, eine Frage nach dem Zweck einer Regel stellen, einen Fehler zugeben.
  - Fehlgriffe: Klatsch, „only casual“, „walking rulebook“, Judges verachten, zu nah sitzen.
- **Friendly (26–50):** „Rowan“. Bietet die Bibliothek am Samstag an („You may not turn pages loudly.“) und den Judge Circle. Erzählt kleine Befunde aus dem Alltag (Registrar, Sunnys Berufungen, Hausregeln).
  - Neue Optionen: mit ihr den Judge Circle besuchen, ihr eine eigene falsche Entscheidung bringen, nach dem Vater fragen (`noor_7`), sie als Judge an den eigenen Tisch rufen (`noor_e1`, `noor_e6`).
- **Friend (51–75):** Hält ihm den Stuhl frei, schiebt die Lampe. Öffnet die Liste der einunddreißig ungerechten Regeln, ihren Weg vom Süden in den Norden, die Gebetsräume und Sunnys Medaillentabelle aus ihrer Sicht.
  - Neue Optionen: eine ihrer „unjust but correct“-Regeln ernsthaft mit ihr streiten und nachgeben, wenn sie recht hat (`noor_e2`). Sie zu Lucas' Übungstischen begleiten. Fragen, ob sie je eine Regel gebrochen hat (`noor_9`).
- **Trusted (76–100):** Sagt, was sie meint, auch über ihn. Erzählt die Sache mit fünfzehn und die Angst dahinter. Eine erste „advisory opinion“, nummeriert und ausdrücklich nicht bindend.
  - Neue Optionen: zuhören, ohne sie freizusprechen; ihr sagen, dass ein korrekter Spruch und ein kalter nicht dasselbe sind.
  - Romanze bleibt in Akt 1 außen vor (`noor_e3` erst nach Tag 54, nicht in der 42b-Liste). Keine Option darf Nähe oder Geheimhaltung andeuten.

## Wissenstore
- `noor_article_seven_homework` / `talk_noor_seven`: **hat Rowan es versprochen**, fragt sie am nächsten Tag ab, was dasteht („Exactly what it says“). Liest er es nicht, notiert sie das wortlos und erinnert nie daran. Eingelöst in `talk_noor_classes`/`talk_noor_club_fair` (`noor_seven_read`): Rowan zitiert Artikel 7 im Wortlaut der Bibel oder gibt zu, ihn nicht gelesen zu haben; welche zwei Ausnahmen sie darin sieht, bleibt offen („the second conversation“). **Kein Versprechen:** sie erwähnt Artikel sieben nicht mehr.
- `noor_x_house_rules`: **weiß er es**, fragt er nach Brief Nummer eins an den Hausrat; sie hat ihn geschrieben, zweimal. **Nicht:** sie stellt es als Befund vor.
  - Doppelung: `isle_noor` und `post_placement` erzählen es beide als neu.
- `noor_x_ferry_ruling` / `talk_noor_circle`: **eingetragen und den Fehler gehört:** im Judge Circle ist Rowan „the one who brought the discard pile back“, sie lässt ihn als Zweiten vortragen. **Nicht eingetragen:** sie lädt einmal ein und wiederholt die Einladung nicht.
- `noor_x_undated_line` (Tag 2, `or_umbra`): **weiß er es**, darf `umb_noor_note` die Linie nicht als Neuigkeit präsentieren (umgesetzt: „You were at the fountain, I think …“) („You saw the line at the fountain. Here is what is under it.“). **Nicht:** Grundfassung.
- `sunny_x_medal_table`: **weiß er es**, darf er nach dem Stand fragen; sie gibt die Zahl korrekt an und ficht jeden Eintrag an. **Nicht:** Sunny erzählt es, nicht Noor.
- `noor_x_final_penalty` (neu, Vorschlag, Trusted): **weiß er es**, bittet sie ihn manchmal um ein zweites Urteil („You are not on the track. That is why I am asking you.“). **Nicht:** nur der eine Satz über die verlorene Freundin.

## Kontinuität
- **Schon erzählt, nie wiederholen** (Tag 1):
  - Fähre: halber Meter, „the girl who quotes notices“; Artikel sieben zum dritten Mal; Plakette „A private preference. Binding on whoever accepts it.“ (`noor_ruled`); zweiter Tisch (`table_settle`).
  - Spiel ohne Einsatz, alles angesagt (`flag_noor_played`); Doom Clock, zwanzig Zähler; zweimal gestoppt, beiden Glückwünsche geschrieben.
  - „There is no rule about hands. I looked it up some time ago, for a different person.“
  - Head Judge statt Champion; die Mutter fragte, warum übers Meer; Großmutter: „a promise is only as good as the person who can say what it meant“.
  - Einunddreißig Bleistiftreiter = ungerechte, aber korrekte Regeln (Beispiel Handbook Abschnitt vier, Zuspätkommen).
  - An Land: die Kanzlerin „no exceptions“ gegen Artikel sieben mit zwei Ausnahmen. Zwölf Hausregeln, zwei widersprechen sich. Die Zimmergenossin packt durch Werfen aus.
- **Placements:** 2–1. Runde 1 schlug sie Marit („ruled on my opening while beating me with it“). Runde 2 gegen Rowan (wenn gepaart) oder Teobalt, Runde 3 Pippa oder Freya.
- **Freetime Woche 1:**
  - Fragt Kirishima ab („She reads to the end of the sentence.“), am Brunnen bei Nacht.
  - Die Commons beim Abendessen; die lose dritte Stufe an der Bibliotheksseite.
  - Drei Rulings für Leute, die nicht gegeneinander spielten; „twenty is inside twenty“.
  - Sunnys Berufung an „whoever“; Judge-Circle-Stand mit vier Namen (Teobalt unterschrieb beim Nachdenken).
  - Fehlentscheidung Ablagestapel; Feuer: sieben Rulings, zwei abgelehnt, zwei Stunden statt einer, Gold zu Silber.
  - Grüne Tinte; elf Pfiffe am Strand; „People usually talk. You walked.“
- **Woche 2:** sechs Plätze hoch, zwei Tippfehler gemeldet; erster Judge Circle (zwölf Leute, ein Trigger, 1 h 40); „may“ ist optional.
- **Story:**
  - `umb_field` (Tag 13): mit Pippa, Foto `umb_field_wall`.
  - `umb_noor_note` (Tag 18, Do): Charter Reading Group mit Jun-ho, Artikel 4 Anmerkung 2, „We're the twelfth intake“, „I dislike not knowing“.
  - `umb_star_fig` (Tag 24): „a very good planet“, „It is not in the Charter. I checked.“
  - `bf_dance`: „Point of order“, ein Mixer schließt Tanzen ein.
- **Feste Details:** R202 mit Sunny (Rare Hall). Blauer Hijab mit goldener Hammerbrosche. Schwarze Auxiliary-Jacke mit blauem Kragen, korrekt getragen.
  - Charter in abgegriffenem Blau, im März beim Registrar bestellt.
  - Judge Circle montags 19:00, Seminar Room 2B. Charter Reading Group donnerstags abends in der Bibliothek. Samstags Bibliothek bis sechs.
  - Bibel-Tagesplan am Wochenende morgens Kartenladen: ab Woche 2 als Floor Judge mit Mika, vorher (Tag 6) bewusst nicht in der Stadt.
- **Flags, auf die Text reagieren MUSS:** `noor_ruled`, `flag_noor_played`, `noor_article_seven_homework`, `talk_noor_circle`, `NOOR_VS` (Placement-Paarung), `ferry_table_settled`.
- **Gesetzt, aber nirgends gelesen:**
  - `chal_noor_no`, `fd_rev_noor`, `rc_ask_noor`, `rel_anni_noor`.
  - `umb_noor_read`, `umb_noor_year`, `umb_star_eye_noor`.
- **Quest „Name a Set“ (Mikoto):** Regeln für einen Setnamen: höchstens drei Wörter, kein Doppelpunkt; Lieblingskarte Doom Clock (`noor_x_set_rules`). Schreibt Mikoto auf Bitte den Ablauf des Vortrags nummeriert und unterschrieben auf (`noor_x_pitch_order`, `q_mikoto_rules_noor`).
- **Eigene Quest „The Ruling“ (`71-q-noor.js`, Szenen `q_noor_*`, Start sonntags Tag 14–49 in der Ash and Ante; Modul `STORY.ruling`):** Sitzt sonntags zur Swap Night am Fensterende der Bank mit einer Kanne Tee und richtet von dort (`noor_x_q_sundays`). Sah das Foto vom Inselfinale hinter dem Tresen: „Has anyone ever reviewed it?“; richtet nur auf Bitte einer Partei (`noor_x_rules_when_asked`, `noor_x_q_review_asked`); legte trotzdem eine Akte an („Anyone may keep a file.“) und lieh sie Rowan. Ließ Rowan Vigos letzten Zug selbst nachspielen; ihr Urteil: Ansels Entscheidung richtig, seine Begründung falsch, Vigo hatte die Regel richtig und die Zahl falsch (`noor_x_q_ruling`). Angst ausgesprochen: „I am good at being correct, Rowan. I do not know whether that is the same as being kind.“ (`noor_x_q_kind`). Übergabe bei Vigo am Amboss mit ihrem einzigen „To be precise —“ der Szene; Maeve hängte ihr einen von Vigo geschmiedeten Haken für die Teetasse („Five nights at the table, or one ruling.“, `noor_x_q_hook`). Rowan steht als Zeuge auf der Abschrift (Gegenstand „Noor's Ruling“, `rowan_x_q_witness`); ließ Rowan sie allein gehen: „You let me be correct on my own. I am good at that. I did not want to be.“ (`noor_x_q_alone`). Route in `q_noor_route` (vigo | ansel | alone).
- **Sunnys Quest „Forty Seconds“ (`71-q-sunny.js`):** Auf Rowans Frage rechnet sie aus der Gezeitentafel, die Sunny „zufällig“ auf ihrem Tisch liegen ließ, das Stillwasser an der Landzunge (06:04, die Landzunge acht Minuten später: 06:12; `q_sunny_tide`). „A time without a witness is a rumor.“ Beim Rennen steht sie mit Startliste und eigener Stoppuhr am Slip; schafft Sunny ihre alte Zeit, schreibt Noor sie an die Tafel und zeichnet „WITNESS: N. AL-SAYED“ (`noor_x_crossing_witness`). Nach einem Gewitter rechnet sie im Bett neu, mit Füller.

## Beziehungen
- **Sunny** (R202): anderer Takt, andere Lautstärke, „absurdly well“. Sunny legt Berufung bei „whoever“ ein, führt die Medaillentabelle der Regelbiegungen (drei Einträge, angefochten) und pfeift sie am Strand an.
  - Noor zählt die Pfiffe. Sie entscheidet für den Stundenplan, gegen Sunny, immer freundlich.
- **Marit:** schlug sie in Runde 1. Marit hat sie zur „stern confidante“ ernannt. Noor gibt ihr nummerierte advisory opinions und lacht öfter über sie, als sie zugibt.
- **Teobalt:** verlässlicher Verbündeter in jedem Dienstplan- und Regelstreit; trug sich beim Nachdenken in den Judge Circle ein. Sie hat nicht gemerkt, dass sie Freunde sind.
- **Saoirse** (ab Tag 14): zweimal wegen bloßer Füße an einem sanktionierten Tisch aufgeschrieben. Noor mag sie mehr, als schicklich ist; Saoirse bricht vor ihr absichtlich kleine Regeln.
- **Hana** (Mentorin, „the teacher she means to become“) und **Lucas** (überwacht ihre Floor-Schichten, „checks her calls without ever making her feel checked“). **Ms. Kirishima** ist ihr Maßstab.
- **Anni:** Rivalin auf demselben Track. Anni fragt, wo es steht, Noor wofür es steht; eine laufende Strichliste.
- **Mika:** Co-Judge im Kartenladen ab Tag 13. **Eberhart:** schweigender Bibliothekstisch, verbeugt sich vor einem Duell. **Mikoto:** fragt zweimal, dankt zweimal.
- **Rat:** Imara (Summen, die stimmen), Zeynep (Ladder-Ledger montags), Tavita („the council's conscience“), Pilar (korrigiert den zweiten Teil), Sebastian (bat um ein zurückdatiertes Dokument; sie lehnte schriftlich ab).
- **Gideon:** −1 seit dem Spruch vor der ganzen Lounge. **Inya:** +1, weil Noors Spruch ihr das Spiel verschaffte.
- **Jun-ho:** zweites Mitglied der Charter Reading Group, mit Karteikarten.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **weiblich (she/her)** · CM · rare R202 · Deck „Countdown (Doom Clock)“ · nicht romanceable

### Auftritte in erzählten Szenen (35)

- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 5 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 3 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 14:29 · `placement_r2` (spine/mandatory, 3 Zeilen) — Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 3 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 · `table_settle` (spine/branch, 4 Zeilen) — Mit Noors Charta-Auslegung im Rücken baut Rowan aus zwei Bänken, einer Reisetasche und einer Jacke einen zweiten Tisch an der Kombüse und fordert Gideon öffent…
- Tag 1 · `meet_noor` (character/optional, 124 Zeilen) — Auf einer Fensterbank der Lounge, mit einem halben Meter Abstand rundum, liest Noor zum dritten Mal Artikel sieben der Academy Charter. Fragt Rowan sie nach de…
- Tag 2 12:30 · `or_lunch_tables` (spine/branch, 4 Zeilen) — Je nach Tischwahl erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan geht es um Tavita und Eds Umbra-Plan. Bei den Bungalows legt Hedda eine Petition gegen…
- Tag 2 · `rl_teammates` (spine/optional, 6 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 5 11:15 · `lunch_5_tables` (frame/branch, 6 Zeilen) — Bei Nathan und Baylee geht es um die Hausaufgabe (eine Karte fragen, warum man sie liebt) und um Baylees Unbehagen am Wasser. Bei der Partnerin des Mixers (ode…
- Tag 5 20:15 · `bf_duels` (spine/skippable, 12 Zeilen) — Teobalt läutet die Feuerschein-Duelle ein: keine Hologramme, keine Uhr, keine Rangliste, „Winner stays“. Inya hält die große Planke sechs Spiele lang, bis Gide…
- Tag 8–78 08:00 · `q_mikoto_asks` (side/optional, 3 Zeilen) — Solange Stufe 1 läuft, kann Rowan dreizehn Leute fragen, jeweils als Gesprächsoption bei der Figur („Two questions, for Mikoto“): welche Karte sie lieben und w…
- Tag 9–78 16:00 · `q_mikoto_rehearse` (side/optional, 3 Zeilen) — Im leeren Seminarraum 2B probt Mikoto drei Sätze und einen Namen, mit Rowan in der zweiten Reihe. Er lacht jedes Mal an einer anderen Stelle: im ersten Satz, a…
- Tag 9–80 · `q_sunny_noor` (side/skippable, 7 Zeilen) — Auf Rowans Frage rechnet Noor aus der Gezeitentafel, die ihre Mitbewohnerin „zufällig“ auf ihrem Tisch liegen ließ, wann die Strömung an der Landzunge am schwä…
- Tag 14–49 19:00 · `q_noor_start` (side/skippable, 13 Zeilen) — Swap Night in der Ash and Ante. Noor sitzt am Fensterende der Bank mit einer Kanne Tee und entscheidet zwei Streitfälle von ihrem Platz aus. Merrick erzählt mi…
- Tag 16 19:00 · `cup_practice` (side/optional, 3 Zeilen) — Nach der Anmeldung testet die ganze Klasse auf den Terraces: Rowan spielt ein echtes Testduell gegen Inya, Baylee, Noor, Sunny oder Ashton und schaut danach je…
- Tag 18 19:00 · `umb_noor_note` (main/optional, 12 Zeilen) — Donnerstagabend in der Bibliothek: Noor und Jun-ho bilden mit Rowan die Charter Reading Group. Bevor sie Artikel eins lesen, zeigt Noor in einer alten Ausgabe …
- Tag 19 09:00 · `cup_r1` (main/optional, 3 Zeilen) — Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung u…
- Tag 19 11:50 · `cup_r2` (main/optional, 3 Zeilen) — Runde 2 nach Bilanz. Gideon spielt Ed an Tisch eins herablassend weg; danach Baylees neun Wörter am Geländer, die Scouts oder Gideons Tisch. Mittagessen mit Ta…
- Tag 19 13:20 · `cup_r3` (main/optional, 3 Zeilen) — Rowans dritte Runde, dann die Szene des Tages an einem anderen Tisch: Rana, die das Jahr wiederholt, hat gegen Freya Matchball, und ihre Hände stocken. Ein Bli…
- Tag 19 14:10 · `cup_r4` (main/optional, 3 Zeilen) — Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.
- Tag 20–80 05:30 · `q_sunny_race` (side/skippable, 3 Zeilen) — Samstag früh: Noor mit der Startliste am Slip, Baylee mit dem Handtuch, Saoirse barfuß auf dem Dachfirst. Rowan rudert Sunny zum Lighthouse Rock; sie schwimmt …
- Tag 20–49 19:00 · `q_noor_table` (side/skippable, 25 Zeilen) — An einem Wochenendabend sitzt Noor mit zwei Decks und ihrer Kanne am Fenster der Ash and Ante; Vigo isst am Stammtisch und schaut nicht herüber. Rowan liest di…
- Tag 21–49 12:00 · `q_noor_choice` (side/skippable, 11 Zeilen) — Ab dem Fertig-Tag liest Noor Rowan das Urteil vor, ohne aufs Blatt zu sehen: Ansels Entscheidung richtig, seine Begründung falsch; Vigo hatte die Regel richtig…
- Tag 27–56 10:00 · `q_noor_deliver` (side/skippable, 16 Zeilen) — Weg Vigo: In der Schmiede liest Vigo das Urteil mit Brille, legt die Zange darauf. „I know. I've known for twelve years.“ – „Then you have known longer than an…
- Tag 28–63 19:00 · `q_noor_end` (side/skippable, 7 Zeilen) — Am Sonntag nach der Übergabe sitzen Vigo und Ansel zum ersten Mal seit zwölf Jahren am selben Ende des Stammtischs und verlieren langsam dieselbe Partie. Ist d…
- Kurzauftritte (1–2 Zeilen): `pl_r3_watch`, `or_umbra`, `or_tour_rare_tower_talks`, `lunch_4`, `lunch_4_tables`, `rj101_d4`, `bf_dance`, `umb_field`, `cup_watch`, `umb_star_fig`

### Kennenlernen (`met_noor`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_noor` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `placement_r2` (Tag 1, „Placement Runde 2“), `meet_noor` (Tag 1, „Noor und Artikel sieben“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“), `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“), `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“), `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“), `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“), `cup_watch` (Tag 19, „Cup von außen“), `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“), `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“), `q_sunny_race` (Tag 20–80, „Forty Seconds IV – Die Bay Crossing“), Freetime noor, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Noor Al-Sayed erfahren kann (78 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `noor_habit` [habit] 'To be precise —' before a correction — *möglich*: `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"What does 'winner stays' on that plate actually mean? Does he get to c…]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn !R2W(s)]; +1
- `noor_x_anime` [hobby] She has read the rules written inside the Death Note and has opinions about how badly they were drafted. — **offen**
- `noor_x_charter_early` [history] She wrote to the registrar in March for her own copy of the Charter. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht met_noor › Option „"Is that the rulebook for the whole Academy? I'm …]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht isle_noor_done › wenn nicht met_noor]
- `noor_x_counts_whistles` [habit] She counts the whistles Sunny blows at her on the beach, and may start a table of her own. — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_crossing_witness` [relation] She worked out from the tide table when the current off the headland is weakest for her roommate's crossing, and insists on timing it herself: 'A time without a witness is a rumor.' — *möglich*: `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“)
- `noor_x_dorm` [history] She lives in Rare Hall. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht met_noor]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht isle_noor_done › wenn nicht met_noor]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht isle_noor_done]
- `noor_x_ferry_ruling` [history] The ruling she got wrong: on the ferry she told a boy he could not shuffle his discard pile in a casual game; she apologized at the docks. — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_full_stops` [tic] She finishes every sentence on purpose; corrected in three languages, she learned to arrive at the full stop. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
- `noor_x_gavel_brooch` [body] She pins her hijab with a tiny gold gavel brooch. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht met_noor]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht isle_noor_done]
- `noor_x_grandmother_promise` [family] Her grandmother taught her that a promise is only as good as the person who can say what it meant. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
- `noor_x_green_ink` [hobby] She spent the first town Saturday in the library reading old council minutes, and admires a long-gone secretary who wrote everything in green ink. — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_judge_circle` [hobby] She goes to the Judge Circle on Monday evenings. — *möglich*: Freetime noor [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn at(id, s) …]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime sunny [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_judging_track` [history] She is on the Auxiliary track for judging and refereeing. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_likes_roommate` [relation] She gets on absurdly well with her roommate, who unpacks by throwing. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht isle_noor_done]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime sunny [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_mother_doubts` [family] Her mother asked why she would cross the sea to a card school and not play. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
- `noor_x_plank_clause` [plan] She is drafting a clause for the mixer's winner-stays plank that caps consecutive wins; Rowan helped her pick the number. — *möglich*: `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) [Option „"Five."“]; `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) [Option „"Seven. Let people have a run."“]
- `noor_x_q_sundays` [habit] On Sunday evenings she sits by the window of the Ash and Ante with a pot of tea and judges Swap Night disputes from her seat, one sentence each. — *möglich*: `q_noor_start` (Tag 14–49, „The Ruling I – Das Foto hinter dem Tresen“)
- `noor_x_reads_charter` [hobby] She reads the Academy Charter for pleasure, one article at a time, several times over. — **sicher**: `or_hall` (Tag 2, „Orientation in der Monia Hall“); *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht met_noor]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht isle_noor_done › wenn nicht met_noor]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_reads_twice` [habit] She reads everything twice, to the end, before she reacts. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id]]
- `noor_x_reports_twice` [habit] She reports every fault she finds, twice if need be: 'once is a complaint, twice is a record'. — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_roommate_sunny` [relation] Her roommate is Sunniva Aldane. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]; Freetime sunny [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_rooms_with_sunny` [relation] She shares a Rare Hall room with Sunny Aldane, who unpacks by throwing; they get on absurdly well. — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime sunny [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_rules_when_asked` [habit] She gives rulings only when someone asks her for one. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht met_noor › Option „"Debts. There's a boy over there playing for lugg…]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht met_noor › wenn nicht !(rowan_singled_out && !table_resolved) › Opti…]; `q_noor_start` (Tag 14–49, „The Ruling I – Das Foto hinter dem Tresen“)
- `noor_x_sunny_appeals` [relation] Sunny appeals Noor's rulings to a court of appeal that does not exist, by letter addressed to 'whoever'. — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime sunny [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_1` [trait] She knows the Academy Charter's nine articles by heart and runs a Thursday-evening reading group in the library that almost nobody attends. — *möglich*: `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the foot of th…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_2` [trait] She plays a great deal — 'one cannot judge a game one has never properly lost' — but she wants to be a head judge, not a champion, and says so without apology. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_3` [trait] She volunteers as a floor judge at the card shop's weekend events. — **offen**
- `noor_4` [trait] She prays five times a day and has worked out which campus rooms are quiet at each of them. — **offen**
- `noor_5` [trait] Her deck counts down to a fixed turn, and she always tells her opponent the number. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Would you like a game? No stake."“ › wenn !flag_noor_played]; `meet_noor` (Tag 1, „Noor und Artikel sieben“); `meet_noor` (Tag 1, „Noor und Artikel sieben“) [über isle_noor › wenn nicht isle_noor_done › Option „Challenge Noor to a duel.“…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_6` [trait] She came from an old sea city in the south by way of a great gray northern port, and learned two new languages and the comprehensive rules in the same two years. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
- `noor_7` [trait] Her father is a port arbitrator; she grew up doing homework at the back of hearings. — **offen**
- `noor_8` [trait] She keeps a list of rulings she believes are unjust though correct, and intends to change them one day. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
- `noor_9` [trait] She has never broken a rule on purpose and privately wonders what kind of person that makes her. — **offen**
- `noor_10` [trait] She floor-judges Lucas Brennan's practice tables in the Trial Domes from her first week, and players there have started to call 'Judge!' and mean her. — **offen**
- `noor_11` [trait] Every call she makes on the floor goes into a judge's log in her neat hand, and she rereads the week on Sunday night. — **offen**
- `noor_x_article4_note` [event] She found that in its third year the Academy added Umbra House to the Charter notes as a place no student may enter or be called to; she reads it as a rule against dares. Nobody has amended it, scaffolding or not. — *möglich*: `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“)
- `noor_x_bonfire_two_hours` [event] She stayed at the Bonfire Mixer two hours instead of the one she had stated, and contests the gold medal Sunny gave her for it. — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime sunny [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_house_rules` [event] She found that two of Rare Hall's twelve framed house rules contradict each other: seven and eleven, about the courtyard door. — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_pitch_order` [event] For Mikoto's pitch she wrote down the order of the meeting in full sentences, numbered and signed: where everyone sits, who speaks first and for how long, and what happens afterwards. — *möglich*: `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“)
- `noor_x_placement` [event] She went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime marit [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime pippa [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_placement_r1` [event] She beat Marit in her first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_q_hook` [event] Maeve hung a hook for Noor's teacup at the Ash and Ante, forged by Vigo: five nights at the table, or one ruling. House rule. — *möglich*: `q_noor_end` (Tag 28–63, „The Ruling VI – Ein Haken für eine Tasse“) [wenn nicht ROUTE(s) === "alone"]; `q_noor_end` (Tag 28–63, „The Ruling VI – Ein Haken für eine Tasse“)
- `noor_x_q_ruling` [event] Her ruling on the island final: Ansel's decision was correct and his reason was not; Vigo was right about Arthor and wrong about the count. One card when the King cast, nothing owed. — *möglich*: `q_noor_table` (Tag 20–49, „The Ruling III – Der Zug am Tisch“) [wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0)]
- `noor_x_quotes_notices` [event] On the ferry she quoted the gangway notice at two boys and became "the girl who quotes notices." — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
- `noor_x_signed_last` [event] At Orientation she read the whole Charter booklet, every page, while the hall waited, and signed last. — **sicher**: `or_hall` (Tag 2, „Orientation in der Monia Hall“)
- `noor_x_undated_line` [event] She noticed that Umbra House is struck through on the map in the Charter notes, and that it is the only change in the booklet without a date. — *möglich*: `or_umbra` (Tag 2, „Der Blick auf Umbra House am Ende der Quad-Runde“) [wenn !!V(s, "ort_rh_wait")]
- `noor_x_article_four` [opinion] She thinks the Commons' laughter at supper is a better argument for the Charter's promise that every dorm is equal than the Charter itself. — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_article7_exceptions` [opinion] She noticed that the Chancellor's "no exceptions" is contradicted by article seven, which has two. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht isle_noor_done]
- `noor_x_declined_rulings` [opinion] At the bonfire she declined two rulings because the players were enjoying not knowing: 'Knowing when not to rule is also judging.' — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_x_fair_notice` [opinion] She believes nobody should lose to a thing they were not told about. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"Why tell them at all? You'd win more if you didn't."“]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [über ferry_noor › Option „"Would you like a game? No stake."“ › wenn !flag_noor…]
- `noor_x_judge_view` [opinion] She believes a judge must say what a ruling meant, so that both players can live with it. — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
- `noor_x_q_alone` [opinion, tief] After going to Vigo alone with her ruling she told Rowan: 'You let me be correct on my own. I am good at that. I did not want to be.' — *möglich*: `q_noor_end` (Tag 28–63, „The Ruling VI – Ein Haken für eine Tasse“) [wenn ROUTE(s) === "alone"]
- `noor_x_q_review_asked` [opinion] Seeing the photograph of the island final behind Maeve's bar, she asked whether anyone had ever reviewed the ruling, and said she would not review it unless a party asked. — *möglich*: `q_noor_start` (Tag 14–49, „The Ruling I – Das Foto hinter dem Tresen“)
- `noor_x_set_rules` [opinion] Her rules for a set name: three words at most and no colon ('a colon is a name that could not decide'). Favorite card: Doom Clock, because everyone at the table agrees on the time. — *möglich*: `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“)
- `noor_want` [want, tief] A world where the rules protect the person who knows them least — and a head judge's lanyard, so that she is the one standing at the table when it matters. — **offen**
- `noor_x_kirishima_model` [want] She means to become the kind of judge Ms. Kirishima is: 'She reads to the end of the sentence.' — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_fear` [fear, tief] That she uses correctness to avoid choosing, and that one day a rule she upheld will hurt someone beyond repair. — **offen**
- `noor_x_q_kind` [fear, tief] Before reading her ruling to the men it was about, she said she is good at being correct and does not know whether that is the same as being kind. — *möglich*: `q_noor_choice` (Tag 21–49, „The Ruling IV – Wem zuerst“)
- `noor_like_1` [like] Being asked for a ruling and having it respected — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_like_2` [like] Being called to a table as 'Judge' and seeing both players sit back — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_like_3` [like] Precision, punctuality, kept promises — **offen**
- `noor_like_4` [like] Stated intentions — saying what one means by an invitation — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_like_5` [like] Curiosity about her faith or home that is not a debate — **offen**
- `noor_like_6` [like] People who admit a mistake plainly — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht met_noor › Option „"I haven't read a line of it. I should probably s…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_like_7` [like] Tea, long walks, libraries — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s)]
- `noor_like_8` [like] Respect shown in public as well as private — **offen**
- `noor_like_9` [like] Rule-breakers who are honest about it (she will not admit this) — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
- `noor_x_honest_compass` [like] She likes an honest compass: it points the same way whoever is holding it. — **offen**
- `noor_x_likes_sea` [like] She likes the sea because it has no exceptions: the ruling is the same for everybody on the sand. — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_dislike_1` [dislike] Cheating, angle-shooting, 'it's only casual' — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_dislike_2` [dislike] Being treated as exotic or as a rulebook with legs — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_dislike_3` [dislike] Ambiguity about what a relationship is — **offen**
- `noor_dislike_4` [dislike] Being one of several — **offen**
- `noor_dislike_5` [dislike] Pressure about physical closeness — *möglich*: Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_dislike_6` [dislike] Gossip — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht isle_noor_done › Option „"Did you hear about the boy who cried in Do…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_dislike_7` [dislike] Contempt for judges — *möglich*: `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]; Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
- `noor_secret` [secret, tief] Noor is the second daughter of Karim Al-Sayed, a maritime arbitrator, and Dr. Laila Hassan, a paediatrician; the family moved from an old sea city in the south to a great gray port in the north when she was eleven. She learned early that being the new girl in a headscarf meant people would decide what she was before she spoke, and that rules — real ones, written down, applying to everyone — were the one place that did not happen. Judging is not coldness for her; it is her idea of mercy: nobody should lose because they did not know. Wound: at fifteen she called a correct penalty on her closest friend in a school final and lost the friend; she has never been sure since whether she chose principle or hid behind it. Contradiction: the island's strictest proceduralist is its most genuinely forgiving person, and is drawn — to her own irritation — to people who color outside the lines (Saoirse, Marit, a certain wildcard). Her faith is sincere, unshowy and hers; she is not interested in debating it and is perfectly able to explain a boundary once, pleasantly. She is an adult making her own choices; her family are warm and would simply like to be told things before the rest of the port hears. Private joke: she gives her friends 'advisory opinions' on their love lives, numbered.
Her importance to the plot: she is the Charter expert, and the Charter has exactly nine articles (see the plot file; she quotes them verbatim). She can explain that a challenge must be made aloud, by name, before one who counts (1); that the challenger names the ante and the challenged answers with one of equal weight (2); that a formal challenge may NOT be refused, only deferred once, up to three days (3); the rule about place and invitation (4); the PROXY rule — one who is bound to a party may stand in that party's place (5), which would let one person take another's duel against the Visitor; that the result binds both and is paid at once (6); that what was taken without a game is owed and the debtor may not name the terms (7); that who plays outside the rules forfeits all antes held (8); and that where no one counts, nothing was played (9). She has always found the wording strange for a school document, as if translated from something much older; the founder's annotated first draft in the Archive bears that out: 'I do not believe in coincidences of nine. I believe the Founder copied his homework.' Once she has seen the match log of the first collapse, with its stake written in plain words ('memories'), she rules that what the Visitor won can be staked again and won back by any challenger, victim by victim, and that is how it works. She is appalled by the Visitor's duels on a level the others are not: they are RULES being used to do this. Her arc is from believing rules are safety to understanding rules are a tool, and choosing to wield them: she drafts the wording of every challenge to it so that it cannot be twisted (the form and stake of the final contest are OPEN). On duty as a judge she can also press '{H}' to state for the record who {H:he} is — which it will not do, because it never lies for the record.
Route: slow, formal, sincere. Courtship in the open, with intent stated; she will not be anyone's secret or anyone's experiment, and multiple routes at once is the fastest way to lose her.
Why the Auxiliary. She chose the judging and refereeing track over Competitive Play with her eyes open, and her mother still asks why she would cross the sea to a card school and not play. The answer she gives: she shall play, a great deal — one cannot judge a game one has never properly lost — but she intends to be a head judge, not a champion. The answer underneath: a judge is the one person at a table whose whole job is that nobody loses because they did not know. On the track she floor-judges Lucas Brennan's practice tables, watches Zeynep's ladder rulings, takes Ms. Kirishima's Rules & Judging as the spine of her degree and attends the Judge Circle from its first meeting (Day 8); she means to top the Level-1 mock exam on Day 57 and to be the youngest certified floor judge the island has had. Anni Brandt, on the same track from the Spectral Tower, is her rival in exactly one thing: Anni judges the text and Noor judges the purpose, and both are usually right. The track's first ethic is also the hinge of her arc: a judge may not take a side. In Term 2, when she is asked to draft the wording of a challenge to the Visitor, she has to decide whether that is a judge's act or a player's — and whether, this once, she will stop being neutral on purpose. — **offen**
- `noor_deck` [deck] Plays Countdown (Doom Clock). — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; +1

### Was Noor Al-Sayed über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht met_noor › wenn ship_knows_wildcard]; +3
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `rowan_x_built_table` He built a makeshift second table in the ferry lounge so that Gideon would finally play Inya. — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_deck` Plays Gather That Storm!. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; +1
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]
- `rowan_x_ferry_table` How his game at the ferry lounge table went (against Inya or Gideon, won or lost). — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Niederlage]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `rowan_want` To find out whether he is as good with real cards and real eyes on him as he is behind a screen. — `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x …]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `meet_noor` (Tag 1, „Noor und Artikel sieben“) [über ferry_noor › Option „"Would you like a game? No stake."“ › wenn …]
- `rowan_x_stranger_matinee` He played the Brooding Stranger in Marit's Sunday matinee of 'The Second Storm Cloud' in the Little Theater, … — **sicher** `marit_matinee` (Tag 21, „Die Matinee“)
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_q_came_along` He went with Noor when she read her ruling on the island final to the men it was about. — `q_noor_deliver` (Tag 27–56, „The Ruling V – Am Amboss“) [wenn nicht ROUTE(s) === "ansel"]; `q_noor_deliver` (Tag 27–56, „The Ruling V – Am Amboss“) [wenn ROUTE(s) === "ansel"]
- `rowan_x_q_witness` He is named as witness on Noor's ruling on the island final; she gave him the fair copy. — `q_noor_end` (Tag 28–63, „The Ruling VI – Ein Haken für eine Tasse“) [wenn nicht ROUTE(s) === "alone"]; `q_noor_end` (Tag 28–63, „The Ruling VI – Ein Haken für eine Tasse“)
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `sunny_x_medal_table` She keeps a medal table of her roommate Noor's rare moments of rule-bending. — Freetime noor [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("noor", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (88):
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Admitted it plainly“ [wenn nicht met_noor › Option „"I haven't read a line of it. I should probably s…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Answered straight“ [wenn nicht met_noor › wenn nicht !(rowan_singled_out && !table_resolved) › Opti…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Said what he wanted“ [wenn nicht met_noor › wenn nicht !(rowan_singled_out && !table_resolved) › Opti…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Asked for a ruling“ [Option „"What does 'winner stays' on that plate actually mean? Does he get to c…]
  - +3 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Fair loss“ [Option „"Would you like a game? No stake."“ › wenn !flag_noor_played › Sieg]
  - +3 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Played straight“ [Option „"Would you like a game? No stake."“ › wenn !flag_noor_played › Niederla…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Gave the exact answer“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - -1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Called it only casual“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Said it plainly“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Asked the hard half“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Honest about it“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Made her joke“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Heard how she speaks“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Saw past the order“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - -1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Said nobody likes the referee“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - +3 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Sat in the half-meter“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Took her side“ [wenn nicht chat_noor_1 && chat_noor_2 && chat_noor_3 && (chat_noor_x || !(s.day…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Knew her deck“ [Option „"Why tell them at all? You'd win more if you didn't."“]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Knew her deck“ [Option „"Has anybody ever stopped it, knowing?"“]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Talked it through“ [über ferry_noor › Option „"Would you like a game? No stake."“ › wenn !flag_noor…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Talked it through“ [über ferry_noor › Option „"Would you like a game? No stake."“ › wenn !flag_noor…]
  - +1 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Followed the argument“ [wenn nicht isle_noor_done › Option „"So the Chancellor got her own Charter wron…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Agreed to check her“ [wenn nicht isle_noor_done › Option „"What are the two exceptions?"“]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Listened to her“ [über isle_noor › wenn nicht isle_noor_done › Option „Challenge Noor to a duel.“…]
  - +2 `meet_noor` (Tag 1, „Noor und Artikel sieben“) „Played straight“ [über isle_noor › wenn nicht isle_noor_done › Option „Challenge Noor to a duel.“…]
  - +1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Read page nine himself“ [wenn F(s, "or_saw_misprint") › Option „"'Shall' for 'may'. I saw it too."“]
  - +1 `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) „Helped with the plank clause“ [Option „"Five."“]
  - +1 `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“) „Asked for the rules“
  - +1 `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) „Asked her to write down the order of the pitch“
  - +1 `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“) „Took the ruling“ [Option „"Sunny said you'd say that."“]
  - +1 `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“) „Took the ruling“ [Option „"Thank you. I'll tell her six twelve."“]
  - -1 `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“) „Argued with the arithmetic“ [Option „"Couldn't she just go at first light?"“]
  - +1 `q_noor_start` (Tag 14–49, „The Ruling I – Das Foto hinter dem Tresen“) „Didn't laugh at the joke“
  - +1 `cup_practice` (Tag 16, „Practice Night“) „Tested with me at Practice Night“ [Option „Ask Noor for a game.“ › wenn f.every(g => g(s))]
  - +1 `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“) „Did the arithmetic“ [Option „"The third year. That's nine years ago."“]
  - +1 `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“) „Came for the reading“ [Option „"Shall we start on Article One?"“]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +2 `q_noor_table` (Tag 20–49, „The Ruling III – Der Zug am Tisch“) „Played it through instead of taking my word“ [wenn nicht RU.tries(s) === (V(s, "q_noor_tries0") || 0)]
  - +1 `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) „Shared the eyepiece“ [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})[k] …]
  - +3 `q_noor_deliver` (Tag 27–56, „The Ruling V – Am Amboss“) „Went with me to the smithy“ [wenn nicht ROUTE(s) === "ansel"]
  - +2 `q_noor_deliver` (Tag 27–56, „The Ruling V – Am Amboss“) „Took it to the man who asked, then down the hill“ [wenn ROUTE(s) === "ansel"]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 Freetime noor „Asked which rules“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime noor „Remembered the assignment“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime noor „Asked what she thought“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime noor „Called their game a good one“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime noor „Called her a walking rulebook“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime noor „Asked the right question“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime noor „Asked what she was reading“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime noor „Said it's only casual“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -2 Freetime noor „Was contemptuous of judges“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime noor „Promised to read article seven“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime noor „Asked about her teacher“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime noor „Said nobody reads the rules“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime noor „Asked for my favorite rule“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime noor „Asked about the house rules“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +2 Freetime noor „Kept his word on article seven“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - +1 Freetime noor „Admitted he had not read it“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - -1 Freetime noor „Fished for gossip“ [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wenn nicht !(…]
  - … und 18 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- marit>noor +2 ab Tag 6 „friends“: Has decided the quiet judge is her 'stern confidante' and will not be told otherwise.
- noor>saoirse -2 ab Tag 14 „distrusts“: Has written her up twice for bare feet at a sanctioned table and likes her more than is proper.
- noor>teobalt +2 ab Tag 4 „friends“: A dependable ally in every rota and rules dispute. She has not noticed.
- noor>marit +2 ab Tag 6 „friends“: Gives Marit numbered advisory opinions and laughs at her more than she lets on.
- noor>hana +2 ab Tag 4 „protégé“: The teacher she means to become.
- noor>mika +1 ab Tag 13 „teammates“: Floor-judges the shop's weekend events with her.
- noor>sunny +1 ab Tag 1 „roommates“: Her roommate is on a different timetable and a different volume. They get on absurdly well.
- noor>eberhart +2 ab Tag 9 „friends“: He bows before a duel and accepts a ruling without a word. She finds his company restful, and notices that she finds it so.
- noor>mikoto +2 ab Tag 7 „friends“: He checks every call twice and thanks her for both. Patience is not difficult with someone so sincere.
- noor>anni -1 ab Tag 4 „rivals“: Miss Brandt is never wrong on the text and sometimes wrong on the purpose. They share the judging track and a running tally of who was righ…
- noor>lucas +2 ab Tag 4 „protégé“: Mr. Brennan checks her calls without ever making her feel checked.
- noor>sebastian -2 ab Tag 12 „distrusts“: The vice-president once asked her to enter a late filing under an earlier date. She declined, in writing.
- noor>imara +2 ab Tag 8 „friends“: The treasurer is exact, kind and never rounds. Noor trusts her figures as she trusts the text.
- noor>tavita +2 ab Tag 14 „friends“: The head proctor asks before he acts and applies one rule to everybody. She considers him the council's conscience.
- noor>pilar +1 ab Tag 8 „colleagues“: Miss Estévez writes very well and not always accurately. Noor corrects the second part.
- noor>zeynep +2 ab Tag 12 „protégé“: The ladder registrar lets her check the ledger sums on Mondays. Noor has not found an error and keeps looking.
- sunny>noor +1 ab Tag 1 „roommates“: Keeps a medal table of Noor's rare moments of rule-bending.
- saoirse>noor +2 ab Tag 14 „friends“: Loves winding up the judge; breaks small rules in front of her on purpose.
- hana>noor +2 ab Tag 4 „mentor“: The best judging mind in the first year.
- mika>noor +1 ab Tag 13 „teammates“: Her favorite co-judge: never wrong and never loud.
- eberhart>noor +2 ab Tag 9 „friends“: Miss Al-Sayed rules correctly and greets correctly. They share a library table in silence.
- mikoto>noor +2 ab Tag 7 „friends“: She tells him exactly what the rule is, every time he asks, and has never sighed.
- anni>noor -1 ab Tag 4 „rivals“: The other judge of the year. Noor asks what a rule is for; Anni asks where it is written. They check each other's calls.
- lucas>noor +2 ab Tag 4 „mentor“: She will be a better judge than he is, and he has told her so. He supervises her floor shifts.
- sebastian>noor +1 ab Tag 12 „colleagues“: The first-year clerk knows the Charter better than he does and has twice returned his rulings with the clause marked.
- imara>noor +2 ab Tag 8 „friends“: A clerk whose register balances. They check each other's totals for pleasure.
- tavita>noor +2 ab Tag 14 „friends“: She tells him what a proctor may and may not do under the Charter, and he does precisely that.
- pilar>noor +1 ab Tag 8 „colleagues“: The clerk proof-reads every formal notice and has never let one adjective through.
- zeynep>noor +2 ab Tag 12 „mentor“: The first-year who reads the Charter for pleasure checks the ledger sums on Mondays and has not yet found an error. Nor made one.
- shirin>noor +2 ab Tag 8 „friends“: The first-year who returns a borrowed past paper with an erratum sheet.

Änderungen in Szenen:
- Haltung gideon→noor -1 (She ruled against him in front of the whole lounge.) — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- Haltung inya→noor +1 (Her ruling got Inya the game she had waited for.) — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]

### Flags rund um Noor Al-Sayed (gesetzt → gelesen)

- `chal_noor_no` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“) → nirgends gelesen
- `fd_rev_noor` ← System 96-market.js → nirgends gelesen
- `flag_noor_played` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“) → `meet_noor` (Tag 1, „Noor und Artikel sieben“), Freetime noor
- `lt5_noor_clause` ← `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“) → Logik in 52-bonfire.js
- `noor_article_seven_homework` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“) → Freetime noor
- `noor_ruled` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“) → `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_noor` (Tag 1, „Noor und Artikel sieben“)
- `noor_seven_read` ← Freetime noor → Logik in 93-talk-g3.js
- `pl2_noor` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → Logik in 47-placement-afternoon.js
- `q_mikoto_rules_noor` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) → `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“)
- `q_noor_ansel` ← `q_noor_ask` (Tag 15–49, „The Ruling II – Aussagen“) → Logik in 71-q-noor-ruling.js, Logik in 71-q-noor.js
- `q_noor_carry` ← `q_noor_end` (Tag 28–63, „The Ruling VI – Ein Haken für eine Tasse“) → `q_noor_end` (Tag 28–63, „The Ruling VI – Ein Haken für eine Tasse“), Logik in 71-q-noor.js
- `q_noor_ended` ← `q_noor_end` (Tag 28–63, „The Ruling VI – Ein Haken für eine Tasse“) → `q_noor_end` (Tag 28–63, „The Ruling VI – Ein Haken für eine Tasse“), Logik in 71-q-noor.js
- `q_noor_hint` ← `q_noor_start` (Tag 14–49, „The Ruling I – Das Foto hinter dem Tresen“) → Logik in 71-q-noor.js
- `q_noor_letter_open` ← `q_noor_deliver` (Tag 27–56, „The Ruling V – Am Amboss“), `q_noor_end` (Tag 28–63, „The Ruling VI – Ein Haken für eine Tasse“) → Logik in 71-q-noor.js, Logik in 96-food.js
- `q_noor_self` ← `q_noor_table` (Tag 20–49, „The Ruling III – Der Zug am Tisch“) → Logik in 71-q-noor.js
- `q_noor_wrong` ← `q_noor_table` (Tag 20–49, „The Ruling III – Der Zug am Tisch“) → nirgends gelesen
- `q_sunny_noor_asked` ← `q_sunny_noor` (Tag 9–80, „Forty Seconds – Noor rechnet die Strömung“) → Logik in 71-q-sunny.js
- `rc_ask_noor` ← System 95-recipes.js → nirgends gelesen
- `rel_anni_noor` ← Freetime anni → nirgends gelesen
- `umb_noor_note` ← `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“) → Logik in 58-arc1-inside.js
- `umb_noor_read` ← `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“) → nirgends gelesen
- `umb_noor_year` ← `umb_noor_note` (Tag 18, „Charter Reading Group: Artikel 4, Anmerkung 2“) → nirgends gelesen
- `umb_star_eye_noor` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
