---
id: inya
kind: profile
---

# Inya Kaboom (enrolled as Inya Bell) — Profil

> Grundlage: Bibel `cast.CAST.inya` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Inya ist die Kleinste im Jahrgang und die, die am schnellsten zählt: Siege, Niederlagen, Plätze auf der Tafel, Schulden in beide Richtungen. Sie will einen Profi-Platz „in my own name“ und traut keinem Sieg, der nach Gefälligkeit riecht, weil sie mit elf gehört hat, wie ein Schiedsrichter ihr eine Entscheidung schenkte („it's his granddaughter“). Hasen, Notizbuch, Hoodie und der Nachname ihrer Mutter sind Panzer und zugleich einfach wahr; darunter ist sie ein Mädchen aus Hotelzimmern, das das laute Bungalow 3 für das beste Zimmer ihres Lebens hält. Wer sie fragt statt sie zu „handeln“, sie ernsthaft schlägt oder ernsthaft verliert, und sich ihre Hasen merkt, hat sie. Wer sie schont, hat sie verloren.

## Stimme
- **Kurze Sätze, die sich zu einem Argument stapeln.** „Not today. The ladder counts from tomorrow.“ / „Tomorrow I'll take it, and it'll mean something. Don't back out.“ (`talk_inya_post_placement`). Selten mehr als drei Sätze am Stück, gern Ein-Wort-Antworten: „Twice.“ (`talk_inya_day2`), „Obviously.“ (`talk_inya_tod`).
- **Hasenfakten im Steuerrecht-Ton**, gerne unaufgefordert und mit Nachsatz, dass es nicht relevant ist: „A rabbit's teeth never stop growing. … That isn't relevant. I just thought you should know.“ (Vorrat). Erzählt wird das als „tax-law voice“ oder „flat“; diese Etiketten nicht in jeder Szene wiederholen.
- **Regeln und Policen.** Sie formuliert ihr Leben als Regelwerk: „Challenge up, never down.“, „you stop when you've won. Going on after that's just showing off.“, „I don't keep a third.“ (`talk_inya_week2`).
- **Schulden, Wetten, Einträge.** „I don't forget debts. Mine or yours.“ (`tod_night`); „I wrote it down.“ Das Notizbuch ist ihr Gedächtnis: hinten Niederlagen (eine Zeile, was sie hätte tun sollen), vorne Dinge, die zählen (das Datum von „tomorrow“, „least want in a final“).
- **Schmollen, dann Lachen.** Vier Sekunden Trotz, das Lachen kommt vor dem Ende („Four seconds of sulk, exactly. Then she laughs before it is finished.“, `talk_inya_classes`). Die „vier Sekunden“ sind im Code schon mehrfach erzählt; neu lieber zeigen als zählen.
- **Verlegenheit wird zu Sachlichkeit.** Rote Ohren, Kinn oben, Geschäftston: „It counted. I checked. I'm not taking questions.“ (`talk_inya_tod`). Wenn es eng wird: Kapuze hoch, Ärmel über die Knöchel, Deckbox mit beiden Händen an die Brust.
- **Anrede:** „Vance“ (fest, `tod_night`); den Vornamen nur in einem echten, seltenen Moment ab Trusted (Vorschlag), nie als Kosewort.
- **Tic (selten):** „Rude.“ als Urteil über einen Punkt, den sie gerade zugibt; höchstens einmal je Szene, in den meisten gar nicht. „Accurate, but rude“ ist schon in `talk_inya_post_placement` verbraucht, nicht als Formel wiederholen.
- **Sagt NIE:** „Kaboom“, „my grandfather“, „my grandpa“ von sich aus (vor der Enthüllung gar nicht; danach höchstens „he“); „cute“ über sich; „it's only a game“; „let me“ im Sinn von „lass mich gewinnen“; „thank you“ glatt und ohne Abzug („Thanks.“ nur grollend). Sie bittet nie darum, dass jemand für sie spricht.
- **Die Heldenkarte:** Wird „Card Game Player Inya“ erwähnt, kommt immer dieselbe Abwehr („Yeah, yeah, I know. … I don't play it. Don't care.“) und sofort ein neues Thema. Nicht variieren, nicht erklären lassen; wer nachbohrt, verliert sie für den Tag (−1 bis −2).
- **Vergleiche** kaum; ihre Bilder sind Spielbegriffe („like a new card“) und Tafelplätze.

## Dialogproben
Alle neu, englisch, für Freetime ab Woche 2:
1. Begrüßung Stranger: "You're in my light. The sheet's this side." She doesn't look up from the pencil.
2. Begrüßung Friendly: "Vance. You're eleven places off. Come and be within twenty, I'm bored."
3. Begrüßung Friend: "Sit. No, the other step. That one's Rana's, she'll know." A carrot appears from a sleeve. "Half."
4. Begrüßung Trusted: "There you are." As if you were late for something she never mentioned. "I kept the radio on. Don't make it a thing."
5. Ärger: "You held back on turn four. I saw your hand stop. Do it again and we're done for the week."
6. Verlegenheit: "That was a compliment about my *play*. Say it again slower so I can write it down. Not the other part."
7. Freude: "Up nine. Nine! Somebody tell Colonel." A beat. "That's not possible. I'm telling him anyway."
8. Über ihr Deck: "Every bunny in there is a reason to waste your removal. The one you don't kill is the one that wins."
9. Über Rowans Deck: "Your storms take four turns to arrive. I can do a lot of damage in four turns. Just so you know where you stand."
10. Wenn Rowan von der tiefen See weiß (`inya_5`): "Shallows only. You already know why, so don't ask, and don't stand between me and the deep end like a fence."
11. Nach der Enthüllung, wenn Rowan nichts ändert (Vorschlag): "You said 'Vance, move.' To me. Like Tuesday." She looks at you for a long time. "Do that every day."
12. Über den Ladder-Plan: "Twenty up, every day. If I lose, I come back tomorrow and take the same twenty. They hate it."

## Geheimnisse
- **Kern (tief, `inya_secret`):** Enkelin von Chuck Kaboom; Mutter Margit Bell-Kowalczyk; eingeschrieben als „Inya Bell“. Rowan weiß es in Akt 1 **nicht**. Herauskommen darf es laut Bibel erst mit der Freshman-Cup-Meldeliste (Tag 19, Klarnamen an der Arena-Tür, `calendar`/`93-talk-g3.js`). Die Enthüllung selbst ist noch nicht geschrieben; bis sie im Code steht, setzt keine Freetime-Zeile den Namen voraus. Vorschlag: Flag `inya_name_out` (Tag 19, gesetzt von der Cup-Szene), Wissensschlüssel `inya_secret`.
- **Die Heldenkarte (`inya_8`, offen):** Chuck zeichnete „Card Game Player Inya“ nach ihr mit vierzehn (blond, weiße Schleifen, Matrosenkragen). Vor der Enthüllung bemerkt **niemand** eine Ähnlichkeit, auch der Erzähler nicht. Erlaubt sind nur ihre eigenen Tells: Bringt Rowan die Karte an den Tisch, bleibt ihr Blick daran, der Daumen geht an eine Zopfspitze, der Hero geht zuerst („Nothing personal.“, `inya_x_hero_first`, offen); schenkt er sie ihr, steckt sie sie verkehrt herum hinten in die Box.
- **Die Haarfarbe (`inya_10`):** Mint ist Farbe, ihr eigenes Haar ist blond. Nur nach der Enthüllung und nur von ihr selbst ab Friend. Vorher: kein Ansatz, kein Färbegeruch, keine Bemerkung.
- **Inselkindheit:** Sie kennt Caldera Key aus Kindersommern (Silas, Leuchtturmfelsen, Werkstatt). Einzige erzählte Spur: „The door used to be green. … In the brochure.“ (`or_tour_stations`, `inya_x_green_door`). Weitere Spuren dieser Art sparsam (sie weiß, wo es Wind gibt, kennt einen Felsen beim Leuchtturm), immer abstreitbar, nie ein Name.
- **Tiefe Angst vor tiefem Wasser (`inya_5`):** Rowan kann es wissen aus `tod_night` (Seemutprobe, `tod_inya_sea`) oder aus dem Kino (`mn_inya_overboard`). Warum, bleibt offen; nicht erfinden.
- **Hotelkindheit (`inya_7`):** Sie weicht zweimal aus und antwortet beim dritten Mal (Bibel). Wer in `tod_night` über die dritte Antwort hinausbohrte (`tod_pried_inya`), hat die Regel schon verletzt; dann nicht ein zweites Mal anbieten.
- **Admiral Buttons (`inya_6`, offen):** ihr erstes Kaninchen; die Spange kam in der Woche, in der er starb. Ab Friend, ruhiger Abend am Commons-Strand. Achtung Widerspruch: `date_inya` nennt ein lebendes „Admiral Fluff“ (siehe Kontinuität); Vorschlag zur Versöhnung: Admiral Fluff ist nach Admiral Buttons benannt (`inya_x_admiral_line`, neu).
- **Wer es weiß:** Wren und Silas (immer, ohne es als Geheimnis zu behandeln); Gideon findet es in Woche 2 heraus und spielt darauf an (Bibel `gideon>inya`, ab Tag 14); Chuck. Mama Odalys kennt den Geburtstag (Tag 18), nicht den Namen (keine Festlegung, nicht erfinden).

## Wünsche und Ängste
- **Will:** einen Profi-Platz unter einem Namen, der keine Türen öffnet; jeden im Jahrgang schlagen, „in order“ (Gideon zuerst, Rowan steht auf der Liste); dass ein Sieg über Rowan etwas bedeutet, also dass er besser wird (`inya_x_beat_rowan_meaning`). Klein: gefragt werden, Revanchen, Knackiges aus der Papiertüte, ein Ort, an dem man das ganze Ufer vom Bett aus hört.
- **Fürchtet:** nie wirklich gewonnen zu haben, und dass alle außer ihr es immer wussten; nur im Spiel zu sein, weil ihr Großvater sie hineingezeichnet hat. Konkret in Akt 1: geschont zu werden („If you let me win, I'll know“), Stille („Quiet means everybody's gone.“), tiefes Wasser, dass jemand die Heldenkarte neben ihr Gesicht hält.
- **Wie es sich zeigt:** Angst wird bei ihr zu Tempo. Sie redet schneller, wechselt das Thema „so quickly it leaves a draft“, sagt Termine und Uhrzeiten auf.

## Stärken und Schwächen
- **Stärken:** Sequenzierung weit über Erstsemester-Niveau, Mut vor Publikum (nimmt jede öffentliche Herausforderung an, `inya_x_never_backs_down`), Loyalität zur Reihe (steht für Commons-Kinder ein), zahlt jede Schuld, nimmt Niederlagen als Arbeitsmaterial (Notizbuch), ehrlich bis zur Unhöflichkeit, großzügig mit Revanchen und Karotten.
- **Schwächen:** wittert hinter jeder Freundlichkeit Berechnung (`inya_x_suspects_niceness`), lässt sich nicht helfen (Scouting, Fürsprache, „handeln“ – alles Minus), überzieht, wenn sie glaubt, geschont zu werden oder ihren Namen aus der Menge hört (Bibel `duel.tilt`), schwach in langen Zermürbungsspielen. Kann nicht aufhören, wenn eine Herausforderung öffentlich ist; das ist in Akt 1 Komik (Planke, Tanzwettkampf mit Sunny, Seemutprobe), ab Akt 2 Gefahr (Bibel; in Akt 1 nicht andeuten).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Er ist ein Name auf ihrer Liste und ein Platz auf der Tafel. Kurz angebunden, Lage und Uhrzeiten, „Don't get comfortable.“ Sie fordert ihn heraus, erzählt nichts Persönliches außer Hasenfakten. Optionen: nach Tafel/Termin fragen, ihr ein Spiel anbieten, nach dem Deck fragen; Fehlgriffe: schonen anbieten, „must be used to winning“, Hasen als Essen.
- **Friendly (26–50):** Er ist ein Rivale mit Gesicht. Sie hält ihm einen Platz auf den Stufen frei („not saving it“), schimpft über seine Züge, teilt Radieschen, erzählt Placement- und Ladder-Geschichten und von Livvie und Rana (nur Alltägliches: Radio, Laken). Neue Optionen: ein Insider (Notizbuch, Planke, Zimtschnecken), ein kleiner Gefallen auf Gegenseitigkeit („Bet you can't …“), Kakao einlösen.
- **Friend (51–75):** Sie sucht ihn, neckt mit Zinsen, verlangt Deck-Tuning auf den Stufen von Bungalow 3 nach dem Abendessen (`inya_like_5`). Persönliches tröpfelt: Colonel, die Nachbarin mit der Liste, Konventions-Hotels nach dem dritten Fragen (`inya_7`), ab Woche 3 Admiral Buttons. Optionen: nach Zuhause fragen (zweimal abgewiesen, beim dritten Mal Antwort), ehrliche Meinung über ihr Spiel, ihr eine Niederlage ohne Trost lassen.
- **Trusted (76–100):** Der Schutz fällt, aber nicht der Ton. Sie ist plötzlich direkt („a little bossy about it“, Bibel flirt), sagt, wann sie Gesellschaft will, und lässt ihn eine Zeile in das Notizbuch schreiben (Vorschlag). Tiefes nur nach der Enthüllung: warum Commons (Bibel `inya_e4`, später), die Haarfarbe (`inya_10`). Vor der Enthüllung höchstens: „There's a thing about me you'll hear. When you hear it, be exactly this.“ (Vorschlag, ab Tag 15, ohne Inhalt).
- **Romanze:** läuft nur über `romance_route` = inya (`date_inya`, Folgeszenen), nicht über beiläufige Freetime. Mit `date_kiss_inya` darf sie in Freetime einen Satz dazu sagen, sachlich und rot, nie mehr.

## Wissenstore
- **`inya_5` (tiefes Wasser; Herkunft `tod_inya_sea` oder `mn_inya_overboard`):** Weiß er es: Strand-, Boots- und Badezeilen bekommen eine stille Absprache („Rule one.“ / „It stays in there.“); sie stellt sich in seine Nähe, wenn andere schwimmen. Weiß er es nicht: dieselben Szenen zeigen nur das Ausweichen („This is where the ball lands.“, `inya_x_dodges_swimming`), ohne Erklärung. Hat er sie im Kino ausgelacht (`mn_inya_teased`): sie meidet das Thema ganz und ist eine Woche lang (Tag 11–17) eine Stufe kühler.
- **`inya_3` (Notizbuch):** Weiß er es: Insider („Three new lines. All fixed.“), sie zeigt ihm ab Friend einzelne Zeilen über ihn. Weiß er es nicht: das Notizbuch ist nur ein Gegenstand, in den sie schreibt.
- **`inya_x_hero_card` (Abwehr der Heldenkarte):** Weiß er es: er bekommt nie eine Option, die die Karte erwähnt, außer als Kartenhandel/Geschenk mit ihren Tells. Weiß er es nicht: eine einzige Option darf es anstoßen, mit der festen Abwehr. Hat er nachgebohrt (Aff „Pushed past 'don't care'“): keine weitere Chance in Akt 1.
- **`inya_x_green_door` (sicher, Tag 2):** Sie hat die Ausrede schon benutzt (`inya_deflected_door`, „Brochures lie.“). Kein drittes Nachfragen; nach der Enthüllung (Vorschlag `inya_name_out`) darf sie es selbst auflösen: „It was green. I was seven. Don't tell Tavita I lied about a brochure.“
- **`inya_secret` (ab `inya_name_out`, Vorschlag):** Weiß er es: alles hängt an der Bibel-Regel „treat her exactly as before“ (`inya_e2`); jede Option, die ehrfürchtig klingt, nach dem Großvater fragt oder einen Gefallen will, kostet −2 und schließt Woche 4 für sie. Weiß er es (noch) nicht: keine Andeutung.

## Kontinuität
**Nie wiederholen (schon erzählt):**
- Vorstellung „Inya. Bell. Bungalow three.“ (alle Stufen, `met_inya`); „Bunnies. Don't say anything about the bunnies, you'd be the fifth.“ (`meet_inya`).
- Neun Kaninchen, Colonel (15 Pfund, Flemish Giant, sitzt auf ihren Füßen/der Deckbox), die laminierte Zwei-Seiten-Liste der Nachbarin (`meet_inya`, `talk_inya_evening1`, `talk_inya_tod`).
- Placements 3–0: Anni, Rana, dann der Dritte (`talk_inya_post_placement`); Wunsch nach Commons statt Rare Hall („Carpets are quiet.“, `inya_1`, `inya_x_likes_loud`).
- Radio-Verhandlung mit Livvie (`inya_4`), Wetterberichte „for places I'll never go“.
- Delgados „showing off“-Schnitt (`inya_x_showy_cut`), der eine Gemeine im ältesten Set.
- Planke: sechs Siege, dann Gideon „just leaving“, Notizbuchzeile „never ask the dark if it dares“ (`bf_duels`, `talk_inya_bonfire`).
- Ringwurf-Hase „I'm not keeping it“ (`nm_band`, `talk_inya_town`); Volleyball 15:11 und der Tower-Junge im Seidenhemd (`talk_inya_beach`); erster Wochenzettel: elf Plätze hoch, Pfeil selbst gezogen (`talk_inya_week2`).
- 31 von 52 Rassen auf dem Baumstamm (`tod_night`); Kakaoschuld; „least want in a final“ vorne im Notizbuch.
- Kino: „One whole film“ (Livvies Verbot für Donnerstags-Ranked), „The sword fights were a disgrace.“ (`mn_inya`).

**Feste Details:** Bungalow 3, Bett an der Tür, Hasen-Wimpelkette über der Tür, Hoodies „in an order“, vier Notizbücher, kleines Radio, Karottentüte; Mitbewohnerinnen Livvie (Bett mit Krankenhausecken, Tabelle in der Schranktür) und Rana (Laken). Deck „Hop & Pop“: Bubbles als Kern, Cute Bunny, Cheering Rabbit, Town Guard, Haressassins, Alice, Bunny Bombs, Deepsea Idol, Thicket. Lieblings-Hero laut Wissenskatalog Bubbles, the Bouncy Bunny (`inya_x_bubbles_best`, offen). Geburtstag Tag 18 (Kuchen 19:00 in Mamas Küche; sie sucht, wer es verraten hat). Rallye-Team Gulls (mit Eberhart und Anni). Ranked: Donnerstagsabend auf den Terraces; Duel Society.

**Widerspruch zu beachten:** `date_inya` lässt sie „Biscuit, Mortimer and Admiral Fluff“ als ihre Kaninchen nennen (Notiz: „three rabbits“), `meet_inya` sagt neun mit Colonel. Bis zur Klärung gilt: neun, darunter Colonel; die drei Namen sind drei der neun. Nie „three rabbits“ schreiben.

**Entscheidungs-Flags, auf die künftiger Text reagieren MUSS:**
- `ferry_inya_won` / `ferry_inya_lost` / `ferry_table_won` / `ferry_table_lost` (wer wessen Koffer trug); `rowan_beat_inya` / `rowan_lost_to_inya`; `inya_shut_out` ohne `inya_forgave` (kühl bis zur Entschuldigung); `inya_yielded` (Rowan schuldet ihr ein echtes Spiel, falls er an ihrer Stelle verlor).
- `inya_rematch_promised` (das versprochene Ladder-Spiel; in Woche 2 schon einmal verschoben → „I don't keep a third“: ein zweites Verschieben in Woche 3 kostet −2 und beendet das Thema).
- `inya_cocoa_owed`, `tod_inya_draw`, `tod_inya_tomorrow`, `tod_kissed_inya`, `tod_named_inya`, `tod_inya_final`, `tod_inya_sea`, `tod_pried_inya`, `tod_inya_threw`.
- `romance_inya` / `mixer_date_inya`, `date_kiss_inya`; `romance_declined_inya` (dann will sie ihn auf der Planke schlagen und ist sachlich, nicht beleidigt).
- `mn_inya_overboard` (Versprechen „It stays in there.“) bzw. `mn_inya_teased`.
- `beach_vb_won` / `beach_vb_lost`, `vb_played` (hat er für die Commons gespielt oder nur zugesehen: „Then watch us win.“).

**Gesetzt, aber von niemandem gelesen (Anknüpfungspunkte):** `date_kiss_inya`, `bf_danced_inya`, `bf_bet_inya`, `nm_bet_inya` (er hat auf sie gesetzt: sie weiß es von Tomi), `told_inya_nerves` (er hat ihr seine zitternden Hände gestanden), `inya_qualified`, `inya_rematch_offered` (Revanche an der Reling), `chal_inya_no` (er lehnte ihre Herausforderung an Land ab), `tod_inya_chicken`, `tod_inya_kiss2`, `rl_tm_inya`, `rel_inya_livvie`/`rel_inya_rana`.

## Beziehungen
- **Livvie:** teilt Karotten und hat nicht bemerkt, dass Livvie nie eigenes Essen hat; findet heraus, dass Livvie ihr den Donnerstag verboten hat, und gehorcht, weil Livvie „does the sums“. Inya merkt es als Letzte im Bungalow; wenn sie es merkt (frühestens Woche 3, Vorschlag), wird sie wütend auf sich selbst.
- **Rana:** redet durch das Laken, bittet absichtlich um Deck-Rat; hält Rana für besser als ihren Kragen und sagt es ihr nie. Ab Woche 2 bemerkt sie die schwarz-schwarz gesleevten Cybugs (Vorrat).
- **Gideon:** Feind Nummer eins auf der Liste, aber sie hält ihn für „scared“ (`inya_x_gideon_scared`). Ab Tag 14 fühlt sich seine Höflichkeit an „like being measured“; er hat ihren Namen herausgefunden. Sie spricht davon nie mit Rowan; zeigen nur als Gereiztheit, wenn Gideon in der Nähe ist.
- **Ed:** ab Tag 5 Freund; sie hat beschlossen, dass jemand für ihn mitzählen muss. Gute Quelle für Woche-2/3-Zeilen über seine Umbra-Pläne (sie hält ihn auf, nicht aus Wissen, sondern weil es „stupid“ ist; nichts über ihre Kindheit dort).
- **Georgie:** verlor gegen Georgie bei einem nationalen Jugendturnier vor zwei Jahren und will die Revanche; behandelt sie als Gleiche (kein Einsatz um Münzen, Georgie ist 14).
- **Sunny:** Tanzduell am Mixer verloren, Revanche „on dry land“ gebucht (`inya_x_dance_off_sunny`), noch offen.
- **Marit:** nahm ihre Mutprobe „at full volume“; Inya mag sie, weil Marit nichts leise macht.
- **Silas, Wren, Chuck:** in Akt 1 vor Rowan nie Gesprächsstoff von ihr aus.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 18 J. · f · CP · commons B3 · Deck „Hop & Pop (bunnies)“ · romanceable

### Auftritte in erzählten Szenen (39)

- Tag 1 09:30 · `inya_finds_rowan` (spine/skippable, 13 Zeilen) — Um halb zehn hat Inya alle anderen gefragt und von allen „after docking“ gehört; sie marschiert zu Rowan, wo immer er an Bord ist, und verlangt, dass er sich s…
- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 15 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 10:40 · `ferry_docks` (spine/mandatory, 7 Zeilen) — Kapitän Stroud zählt alle von Bord, Rowan betritt den Steg und lernt Cati von der Post kennen. Auf dem Quad begrüßt Kanzlerin Vicar den Jahrgang, Octavia Sterl…
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 8 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 4 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 15:24 · `pl_r3_opponents` (spine/optional, 17 Zeilen) — Nach Runde 3 warten alle auf die Karten. Rowans letzter Gegner kommentiert das Spiel, Rana und Nathan nennen ihre Bilanzen, Inya kommt auf ihn zu. Nach den Ran…
- Tag 1 18:00 · `supper_call` (spine/mandatory, 5 Zeilen) — Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, …
- Tag 1 · `lounge_first` (spine/optional, 15 Zeilen) — Rowan steigt zum ersten Mal in die Lounge hinab und gerät mitten in den Streit am einzigen echten Kartentisch: Gideon verweigert der grauen Kragenträgerin Inya…
- Tag 1 · `meet_gideon` (character/optional, 3 Zeilen) — Rowan setzt sich auf den Hocker gegenüber Gideon, der ihm Fragen stellt, bevor Rowan welche stellen kann (Regenjacke, Cove), seine Tischregel erklärt und ihn b…
- Tag 1 · `meet_inya` (character/optional, 156 Zeilen) — Rowan spricht Inya am Tischende an, solange sie auf ihr Spiel gegen Gideon wartet: er kann ihr ein echtes Spiel anbieten, für sie sprechen, sie fragen, ob er a…
- Tag 1 · `table_rowan_vs_inya` (spine/branch, 11 Zeilen) — Gideon räumt den Tisch „for the demonstration“, und Rowan spielt vor dem halben Schiff gegen Inya – mit zitternden Händen, was sie sofort sieht. Gewinnt Rowan,…
- Tag 1 · `table_inya_vs_gideon` (spine/branch, 6 Zeilen) — Inya hat sich ihren Platz verdient (durch einen Sieg über Rowan oder durch seine Fürsprache) und spielt Gideon um die vier Koffer, Rowan zwei Bänke entfernt. K…
- Tag 1 · `inya_rematch` (spine/skippable, 8 Zeilen) — Auf Rowans Angebot („Loser buys the rolls“) spielt Inya mit ihm auf einer Bank bei der Kombüse, Einsatz zwei Zimtschnecken für sechs Smug Coins. Gewinnt Rowan,…
- Tag 1 · `inya_rolls` (character/optional, 10 Zeilen) — Nach dem Bankspiel um die Zimtschnecken (`inya_rematch`) zahlt der Verlierer an der Galley-Luke sechs Smug Coins, und Rowan und Inya essen unter dem Fenster mi…
- Tag 2 11:00 · `or_tour_stations` (spine/mandatory, 9 Zeilen) — Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde en…
- Tag 2 15:00 · `bt_practice` (spine/skippable, 4 Zeilen) — In der Great Arena stellt Gani über die Lautsprecher das Battle Team vor, jedes Mitglied mit Deck und Hologramm. Lilia Mann ist nur ein leerer Scheinwerfer mit…
- Tag 2 15:50 · `rl_start` (spine/mandatory, 9 Zeilen) — Um 15:50 holt Inya Rowan ab, von den Terraces, vom Campus oder aus der Stadt, denn sie will die Rallye gewinnen. Auf dem Market Square erklären Bürgermeister P…
- Tag 2 · `rl_teammates` (spine/optional, 11 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 3 21:45 · `tod_night` (side/mandatory, 74 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 4–5 12:00 · `mixer_ask` (side/branch, 6 Zeilen) — Die Kandidatin aus Truth or Dare sucht Rowan selbst auf und fragt ihn, ob er mit ihr zum Bonfire Mixer am Freitag geht. Sagt er ja, ist die Route für Akt 1 fes…
- Tag 5 10:00 · `date_inya` (side/branch, 29 Zeilen) — Inya holt Rowan ab, sobald die Freizeit beginnt, mit einer gerankten Liste für den ganzen Freitag: Tanzautomat in Coin-Op Cove, Möhren auf der Hafenmauer, Deck…
- Tag 5 20:05 · `bf_dance` (spine/skippable, 3 Zeilen) — Nach dem Singen tragen Rafa und Baylee ein Bankett auf ausgehängten Bungalowtüren heran, Ed spielt seine drei Akkorde, Jessica holt ihre Geige, Tobias erkennt …
- Tag 5 20:15 · `bf_duels` (spine/skippable, 4 Zeilen) — Teobalt läutet die Feuerschein-Duelle ein: keine Hologramme, keine Uhr, keine Rangliste, „Winner stays“. Inya hält die große Planke sechs Spiele lang, bis Gide…
- Tag 11 19:30 · `mn_inya` (character/branch, 15 Zeilen) — Inya sitzt mit der Deckbox auf dem grünen Sofa, weil Livvie ihr Ranked am Donnerstag verbietet, bis sie einen ganzen Film gesehen hat. Im Dunkeln teilt sie vie…
- Tag 11 20:00 · `mn_film` (spine/skippable, 3 Zeilen) — Licht aus: ein schwarz-weißer Piratenfilm mit Modellschiff. Marit kommentiert, bis ein Kissen sie trifft (von Rowan oder von Inya), die Rolle springt und Bex b…
- Kurzauftritte (1–2 Zeilen): `pl_r1_watch`, `pl_r2_watch`, `pl_r3_watch`, `table_settle`, `day2_morning`, `day2_walk`, `or_tour`, `or_lunch_tables`, `bt_fetch`, `rl_auction`, `or_tour_commons_talks`, `bf_round`, `nm_band`, `umb_storm`

### Kennenlernen (`met_inya`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Inya Kaboom (enrolled as Inya Bell) **nie wieder vor**.
- Möglich auch in: `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“), `mn_inya` (Tag 11, „Neben Inya im Kino“), `mn_film` (Tag 11, „Der Piratenfilm“), Freetime inya

### Was Rowan über Inya Kaboom (enrolled as Inya Bell) erfahren kann (75 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `inya_habit` [habit] a one-word verdict ('Rude.') on a point she has just conceded — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“); `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“); `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“) [Sieg]; +5
- `inya_x_anime` [hobby] She grew up in tournament and convention hotels with nothing else on, so she knows the famous anime cold and treats that as a fact, not a hobby. — *möglich*: Freetime bex [wenn !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key]; Freetime bex [Option „"Can I pick my own nickname?"“ › wenn !!s.vars && s.vars.bxr_who === id…]
- `inya_x_beat_everyone` [plan] She means to beat everyone in the year, in order; Gideon is first on her list, and Rowan is on it too. — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"First day, and you already look as if you're keeping score. What are y…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Nobody. I'd take any of you."“]
- `inya_x_bungalow3` [history] She has the bed by the door in Bungalow 3 of the Commons, under bunny bunting, and calls it the best room she has ever had. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“); `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"Her name's Rana."“]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn !s.flags["met_" + id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn !s.flags["met_" + id]]
- `inya_x_circled_board` [habit] She has circled on the board everybody within twenty places whom she is allowed to challenge. — *möglich*: Freetime inya [wenn s.minutes >= 465]
- `inya_x_clubs` [hobby] She joined the duel society and plays ranked night on the Terraces; that is all her evenings. — *möglich*: Freetime inya
- `inya_x_colonel` [hobby] She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pound Giant who sits on her feet while she studies. — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"The clip, the charm on the box. Is it only the cards, or are there rea…]; Freetime inya [Option „"Rabbits really turn ninety degrees at full speed?"“ › wenn supper_done]; Freetime inya [Option „"Which one's your favorite?"“]
- `inya_x_dont_be_nice` [tic] After a loss she forbids anyone to be nice about it: "I'll cry, and I don't have time." — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“); `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; Freetime inya [wenn tod_inya_sea › Option „"You did it anyway. That's the part I'll remember."“]
- `inya_x_dorm` [history] She lives in Bungalow 3 in the Commons, with Livvie and Rana. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: Freetime inya; Freetime livvie; Freetime rana
- `inya_x_eats_in_order` [habit] She eats a cinnamon roll in strict order: the outside spiral, then the middle, then the last bite with her eyes shut. — *möglich*: `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“)
- `inya_x_film_footwork` [habit] She heckles the sword fights in films for their footwork, under her breath. — *möglich*: `mn_film` (Tag 11, „Der Piratenfilm“)
- `inya_x_grips_deckbox` [tic] When she is tense she clamps her deck box to her chest in both hands. — *möglich*: `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“); `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Why does it matter this much to you?"“ › wenn !inya_explained › Option…]; `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past the rocks…]; +1
- `inya_x_hero_card` [tic] Mention the Hero 'Card Game Player Inya' and she cuts you off before you have finished: 'Yeah, yeah, I know. I don't play it. Don't care.' — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Inya. Like Card Game Player Inya?"“ › wenn !chat_inya_hero]
- `inya_x_hero_first` [habit] Bring Card Game Player Inya to a game against her and she goes for that Hero first. 'Nothing personal.' — **offen**
- `inya_x_ladder_plan` [plan] On the ladder she means to take on whoever is twenty places above her, every day. — *möglich*: `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [Option „"Who's next for you? Tomorrow, I mean."“]; `or_terraces` (Tag 2, „Die Terraces am Eröffnungsmorgen“) [wenn !!s.flags["met_" + id]]
- `inya_x_rabbit_neighbor` [family] While she is away a neighbor looks after her rabbits from a laminated two-page list; Colonel has his own page. — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"The clip, the charm on the box. Is it only the cards, or are there rea…]
- `inya_x_rematch` [habit] She always plays a rematch, so a loss never gets to be the last thing that happened. — *möglich*: Freetime inya
- `inya_x_showy_cut` [skill] Coach Delgado says her shuffle cut is showing off. It is; it's a very good cut. — *möglich*: Freetime inya
- `inya_x_thinks_rabbit` [habit] She does her best thinking with Colonel sitting on her deck box: if she is not shuffling, she is thinking. — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Does Colonel have anything to do with how you play?"“ › wenn !chat_iny…]
- `inya_x_watched_replays` [history] She has watched Best_Tarleinn's replays online. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `inya_1` [trait] She asked to be housed in the Commons even though her entrance rank would have put her higher. — *möglich*: Freetime inya [Option „"You're sharing with Rana?"“]
- `inya_2` [trait] She has kept rabbits since she was five and can list every breed by ear length. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“); `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"The clip, the charm on the box. Is it only the cards, or are there rea…]; Freetime inya
- `inya_3` [trait] She keeps a tally of every loss in the back of a notebook, with one line on what she should have done. — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“); `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"You hate losing more than anyone I've met today. What do you do when i…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn ferry_inya_lost]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_named_inya ›…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Option „"Wha…]; +3
- `inya_4` [trait] She cannot sleep without noise and leaves a tiny radio on low all night. — *möglich*: Freetime inya
- `inya_5` [trait] She is afraid of deep water and has never told the pool crowd why she stays in the shallow end. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past the rocks…]; `mn_inya` (Tag 11, „Neben Inya im Kino“)
- `inya_6` [trait] Her first rabbit was called Admiral Buttons; the bunny hairclip was bought the week he died. — **offen**
- `inya_7` [trait] She grew up mostly in hotel rooms near tournaments and conventions, with a tutor and a suitcase. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Option „"Whe…]; `mn_film` (Tag 11, „Der Piratenfilm“)
- `inya_8` [trait] Chuck designed the Hero 'Card Game Player Inya' after her when she was fourteen: long blond hair, two big white bows, a sailor collar, a card table. She has never put it in a deck. — **offen**
- `inya_9` [trait] She wants a pro title won under a name nobody handed her, and would rather lose than be waved through. — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"First day, and you already look as if you're keeping score. What are y…]
- `inya_10` [trait] The mint green is dye. She did it herself the summer the card came out, so that nobody would ever hold it up next to her face, and she redoes it every three weeks. — **offen**
- `inya_x_dodges_swimming` [trait] She turns swimming down at once and changes the subject; she keeps to the shallows. — *möglich*: `mn_inya` (Tag 11, „Neben Inya im Kino“) [Option „"Scared of a man with a hose?"“]; Freetime inya [Option „"Swimming's not your thing?"“]; Freetime inya [Option „"You're not going in further?"“ › wenn s.day === 7 && s.minutes >= 840 …]
- `inya_x_never_backs_down` [trait] Once a challenge has been made in front of people, she will not walk away from it. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Honestly, I'd walk away. He's baiting you, and it isn't even about you…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Why does it matter this much to you?"“ › wenn !inya_explained]; `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „Leave it to Inya.“]
- `inya_x_pays_debts` [trait] She always pays what she owes, bets included. — *möglich*: `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“) [Sieg]; Freetime inya [wenn inya_cocoa_owed]
- `inya_x_suspects_niceness` [trait] She distrusts people who are nice to her on purpose. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Inya."“ › wenn TOD_AFF(s, id) >= 20]
- `inya_x_beat_gideon_ferry` [event] She beat Gideon at the ferry table, and he had to carry her rucksack ashore. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `inya_x_cushion_thrower` [event] At the first Movie Night she was the one who threw the cushion that silenced Marit. — *möglich*: `mn_film` (Tag 11, „Der Piratenfilm“) [wenn !mn_cushion_rowan]
- `inya_x_dance_off_sunny` [event] At the Bonfire Mixer she challenged Sunny to a dance-off, lost by a mile knee-deep in the shallows, and booked a rematch on dry land. — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [wenn !f(s)]
- `inya_x_ferry_gideon` [event] How her game against Gideon at the ferry lounge table went, and who carried the four cases. — *möglich*: `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- `inya_x_green_door` [event] On the tour she said Umbra House's door used to be green, then said she had seen it in the brochure. — **sicher**: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“)
- `inya_x_lost_gideon_ferry` [event] She lost to Gideon at the ferry table and carried his four cases herself, letting nobody help. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `inya_x_placement` [event] She went 3–0 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); Freetime inya
- `inya_x_placement_r1` [event] She beat Anni in her first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"What's the book saying?"“ › wenn PL_OVER(s, "inya", 1)]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn !s.flags["met_" + id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `inya_x_placement_r2` [event] She beat Rana in her second placement game. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) !== "p1" && !!PL_GAME(s, "rana", 2) && PL_GAME(s, "rana", 2).won …]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"Standings?"“]
- `inya_x_plank_winner` [event] At the Bonfire Mixer she held the firelight plank, winner stays, for six games. — *möglich*: `bf_duels` (Tag 5, „Duelle im Feuerschein“) [Option „Put ten Smug Coins on Inya to hold the plank until the shell.“ › wenn (…]; `bf_duels` (Tag 5, „Duelle im Feuerschein“) [Option „Just watch the big plank.“]; `bf_duels` (Tag 5, „Duelle im Feuerschein“) [wenn !!bf_duel_nathan || !!bf_duel_sunny]; Freetime inya; Freetime rana [Option „"Who won the plank?"“ › wenn !AT_FIRE(s)]
- `inya_x_plush_rabbit` [event] At the Night Market she won a plush rabbit at the ring toss and says she is not keeping it. She is keeping it. — *möglich*: `nm_band` (Tag 6, „Blaskapelle und Ringwerfen“) [Option „Put ten Smug Coins on Inya.“ › wenn (s.coins || 0) >= 10]; `nm_band` (Tag 6, „Blaskapelle und Ringwerfen“) [Option „Have a go yourself. (3 Smug Coins for three rings)“ › wenn (s.coins || …]; `nm_band` (Tag 6, „Blaskapelle und Ringwerfen“) [Option „Watch.“]; Freetime inya
- `inya_x_volleyball` [event] On Beach Day she played volleyball for the Commons as if somebody owed her money. — *möglich*: Freetime freya [Option „"How's the volleyball going?"“ › wenn !!(beach_vb_won || beach_vb_lost)…]; Freetime inya; Freetime nathan [Option „"Did you win the volleyball?"“ › wenn !f(s)]; Freetime dmitri [Option „"You missed the volleyball."“ › wenn !f(s)]
- `inya_x_week1_rise` [event] On the first weekly sheet she went up eleven places. — *möglich*: Freetime inya
- `inya_x_bubbles_best` [opinion] She thinks Bubbles, the Bouncy Bunny is the best Hero ever printed, and will argue it. — **offen**
- `inya_x_gideon_scared` [opinion] She thinks Gideon is scared of something: people who need a wall that tall are. — *möglich*: `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“)
- `inya_x_rates_rana` [opinion] She thinks Rana is better than her gray collar. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn !R1W(s)]; Freetime inya [Option „"You're sharing with Rana?"“]
- `inya_want` [want, tief] To earn a pro seat under a name that opens no doors for her. — **offen**
- `inya_x_beat_rowan_meaning` [want] She wants Rowan to keep winning, so that beating him means something. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"You."“]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"Good luck in round two."“]
- `inya_fear` [fear, tief] That she has never actually won anything, and that everyone but her has always known it. That she is only in the game because her grandfather drew her into it. — **offen**
- `inya_like_1` [like] Being beaten honestly, and rematched immediately — *möglich*: `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“); `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“) [Sieg]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“); `date_inya` (Tag 5, „Das Date mit Inya“) [Option „"He beat you honestly. Rematch him."“]; Freetime inya [Option „"Duel society. Any good?"“]
- `inya_like_2` [like] People who ask about the rabbits and then remember the answers — *möglich*: Freetime inya [Option „"Rabbits really turn ninety degrees at full speed?"“ › wenn supper_done]
- `inya_like_3` [like] Carrots, radishes, anything crunchy shared from a paper bag — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“); `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"The tower has suites."“]; `mn_inya` (Tag 11, „Neben Inya im Kino“) [wenn !!mn_popcorn › Option „"Go on."“]; `mn_inya` (Tag 11, „Neben Inya im Kino“) [wenn !!mn_popcorn › Option „Hold the bag out without a word.“]; Freetime inya
- `inya_like_4` [like] Being treated the same on Day 20 as on Day 18 — **offen**
- `inya_like_5` [like] Late-night deck tuning on the bungalow steps — **offen**
- `inya_like_6` [like] Teasing that she can return with interest — **offen**
- `inya_like_7` [like] Standing up for Commons kids — *möglich*: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „"Best view of the stage is from the top. Ask anyone who's paid for a ti…]
- `inya_x_be_asked` [like] She hates being handled or spoken for; being asked first matters to her. — *möglich*: `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Would you mind if I took him on instead of you? You've waited long eno…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Step aside. I'll handle him."“]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn ferry_table_lost && !inya_asked_first]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Inya, across the fire, if she wants to.“ › wenn …]; +2
- `inya_x_likes_loud` [like] She likes loud: hearing the whole row from her bed is part of why the bungalow is the best room she has had. — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"The best? It's a third of a bungalow."“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Option „"Whe…]; Freetime inya [Option „"You're sharing with Rana?"“ › Option „"Why?"“]
- `inya_x_rabbit_things` [like] She wears anything with a rabbit on it, and dares people to call it cute. — **offen**
- `inya_x_rabbits` [like] She loves rabbits and brings them into everything. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Option „"Giv…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"You share a bungalow with Rana, don't you?"“]; Freetime inya; Freetime tomi
- `inya_dislike_1` [dislike] Being let win, or 'going easy' — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"He says you have to beat me first. Fine. Sit down, I'll play you."“]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“); `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“); `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“); `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Bunnies? I'll have to go easy on them. It feels mean, hitting a bunny.…]; +6
- `inya_dislike_2` [dislike] Any mention of her surname as a favor, a threat or a compliment — *möglich*: Freetime inya [Option „"Duel society. Any good?"“ › Option „"Storm clouds? Your grandfather wo…]
- `inya_dislike_3` [dislike] Anybody holding 'Card Game Player Inya' up next to her face — **offen**
- `inya_dislike_4` [dislike] Asking her to get something from her grandfather — *möglich*: Freetime inya [Option „"Club Fair this afternoon?"“ › wenn s.day === 3 › Option „"You'll have …]
- `inya_dislike_5` [dislike] Reverent voices — *möglich*: Freetime inya [Option „"Nine rabbits at home? That's a lot of stew."“ › wenn supper_done]
- `inya_dislike_6` [dislike] Jokes about rabbits as food — **offen**
- `inya_dislike_7` [dislike] Being called cute in the middle of a match — **offen**
- `inya_dislike_8` [dislike] Being left out of a plan 'for her safety' — **offen**
- `inya_x_bunny_touchy` [dislike] She does not want anybody to mention her bunny hairclip. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `inya_secret` [secret, tief] Inya is Chuck's only grandchild. Her mother, Margit Bell-Kowalczyk, is Chuck's estranged daughter, a tournament organizer who raised Inya on the convention circuit and taught her that 'Kaboom' is a brand, not a family. Inya adores her grandfather and has seen him perhaps forty days in her life, most of them childhood summers on the island (Silas taught her to fish off the lighthouse rocks; Wren's predecessor let her sort cards in the workshop). Her wound: every adult who was ever kind to her turned out to be kind to the name. At eleven she overheard a judge say 'give the kid the ruling, it's his granddaughter' and has never trusted a win since. THE HERO CARD: when she was fourteen her grandfather drew a Hero after her, 'Card Game Player Inya' (blond, white bows, a sailor collar, a girl at a card table), meant as the nicest present he knew how to give. It was printed the next year, and from then on strangers at every convention held it up next to her face. She dyed her hair mint that summer so that nobody could. (Her own color is blond. Keep that and the card's origin for the surname reveal; before it, nobody notices a resemblance; the only hints are her own small tells around the card, see inya_8.) Her terror is being a nepo baby: the girl who was literally printed into the game by her grandpa. So the card is the one subject she cannot be easy about; she shuts it down before the sentence is finished ('Yeah, yeah, I know. I don't play it. Don't care.'), which is the surest sign that she does. The mint hair, the hoodie and the mother's surname are armor; so are the bunnies, which are also simply true. The lie she lives: that she can keep the two halves of her life apart and be only 'Inya Bell, Commons, rank 140-something'. She knows nothing of the portal, the other world or what her grandfather lived through: only that he has 'stories he won't finish' and a locked drawer.
Arc: Day 19 (Freshman Cup roster with legal names) blows the cover. People who mocked her start bowing; a couple of Commons kids feel lied to. She hides at beach_cove and plays worse for a week. Whoever treats her exactly as before becomes permanently important to her. After the bang she is curious, not scared. Canon v2: she is among the very competitive people the Visitor takes early, because she will not let any challenge pass; if she falls, winning back her memories is one of the strongest reasons to face it. (Details OPEN.) — **offen**
- `inya_deck` [deck] Plays Hop & Pop (bunnies). — *möglich*: `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like a real gam…]; `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“); `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“); `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“)

### Was Inya Kaboom (enrolled as Inya Bell) über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“) [wenn !lounge_seen]; **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); +1
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“) [wenn !lounge_seen]; **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `gideon_5` His deck is a row of guardians that punish whoever attacks first; he never attacks first. — `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"He never attacks first. If you ever get your game, make him …]; `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“)
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]
- `rowan_deck` Plays Gather That Storm!. — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“); `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“); `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_ferry_table` How his game at the ferry lounge table went (against Inya or Gideon, won or lost). — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Niederlage]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]
- `rowan_x_ferry_wins` He beat at least one ranked Spectral first-year on the ferry before it docked. — `table_vouch` (Tag 1, „Rowan bürgt für Inya“)
- `rowan_x_built_table` He built a makeshift second table in the ferry lounge so that Gideon would finally play Inya. — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `rowan_x_replays_losses` He replays his losses in his head. — `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"You hate losing more than anyone I've met today. What do you…]
- `rowan_x_no_sleep` When something is on his mind he does not sleep. — `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Does Colonel have anything to do with how you play?"“ › wenn…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn placement_won || placement_lost]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“); Freetime inya; Freetime inya [wenn s.minutes >= 465]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn TOD_FS(s) && freya_open_secret]
- `rowan_x_freya_porch` He spends evenings on Freya's porch. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && !TOD_FN(s) && freya_kissed]
- `rowan_x_declined_freya` He turned Freya down, kindly, and they stayed friends. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn !TOD_FS(s) && (freya_declined || freya_friends)]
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
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Op…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_placement_r1` How his first placement game, against Rana Marika, went. — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn s.duels["placement_rana"] === "won"]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn !R1W(s)]
- `rowan_x_firelight_duel` He played a firelight duel on plank two at the Bonfire Mixer. — `bf_duels` (Tag 5, „Duelle im Feuerschein“) [wenn !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_movie_night` He came to the first Movie Night in the Student Lounge. — `mn_film` (Tag 11, „Der Piratenfilm“) [wenn SEAT(s) === id]
- `rowan_x_teased_inya_water` He laughed at Inya in the dark at movie night when a man went overboard in the film. — `mn_inya` (Tag 11, „Neben Inya im Kino“) [Option „"Scared of a man with a hose?"“]
- `rowan_x_ff_door` After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk; Hedda stopped him a… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [Option „"I'm in."“ › wenn !!beach_vb_won]; Freetime inya [Option „"I'm in."“ › wenn !VB_WON(s)]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100 (Romanze: `system.ROMANCE_STAGES`). Im Code: `AFFV("inya", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (127):
  - +3 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Wanted a real game“ [Option „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like a real gam…]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Took the challenge“ [Option „"He says you have to beat me first. Fine. Sit down, I'll play you."“]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Offered to speak for her“ [Option „"Let me talk to him. Maybe I can make him listen to a reasonable argume…]
  - +4 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Asked her first“ [Option „"Honestly, I'd walk away. He's baiting you, and it isn't even about you…]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Gave her a way forward“ [Option „"Honestly, I'd walk away. He's baiting you, and it isn't even about you…]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Stood by her“ [Option „"Honestly, I'd walk away. He's baiting you, and it isn't even about you…]
  - +4 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Asked her first“ [Option „"Would you mind if I took him on instead of you? You've waited long eno…]
  - -3 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Talked down to her“ [Option „"Step aside. I'll handle him."“]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Stood by her“ [Option „Stand beside her and say nothing at all.“]
  - +3 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Apologized“ [Option „"I was out of line. You didn't ask me to speak for you, and I did it an…]
  - +3 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Asked her first“ [Option „"Would you let me take him on in your place?"“ › wenn !inya_yielded && …]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Asked why“ [Option „"Why does it matter this much to you?"“ › wenn !inya_explained]
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Noticed, didn't fuss“ [Option „"Why does it matter this much to you?"“ › wenn !inya_explained › Option…]
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Kept her company“ [Option „"Why does it matter this much to you?"“ › wenn !inya_explained › Option…]
  - +3 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Gave her the key“ [Option „"He never attacks first. If you ever get your game, make him come to yo…]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Glad you helped“
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Spotted the bunnies“ [Option „"Bunny hairclip, a bunny charm on the deck box. I'm going to guess a pi…]
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Asked about her deck“ [Option „"What do you play, Inya? I won't say a word about the clip."“ › wenn !i…]
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Asked about her deck“ [Option „"I've sat across from it now. Has the deck got a name?"“ › wenn (rowan_…]
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Asked about her deck“ [Option „"You said bunnies. What's the plan?"“ › wenn inya_said_bunnies && !(row…]
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Understood the plan“
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Talked it through“
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Asked about the rabbits“ [Option „"The clip, the charm on the box. Is it only the cards, or are there rea…]
  - +3 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Wanted the whole list“ [Option „"The clip, the charm on the box. Is it only the cards, or are there rea…]
  - -1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Asked if she sells the babies“ [Option „"The clip, the charm on the box. Is it only the cards, or are there rea…]
  - +3 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Asked who feeds them“ [Option „"The clip, the charm on the box. Is it only the cards, or are there rea…]
  - -1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Told her losses don't count“ [Option „"You hate losing more than anyone I've met today. What do you do when i…]
  - +3 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Didn't laugh“ [Option „"You hate losing more than anyone I've met today. What do you do when i…]
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Saw what she left behind“ [Option „"Does Colonel have anything to do with how you play?"“ › wenn !chat_iny…]
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Compared notes“ [Option „"Does Colonel have anything to do with how you play?"“ › wenn !chat_iny…]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Took the rabbits seriously“ [Option „"Does Colonel have anything to do with how you play?"“ › wenn !chat_iny…]
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Let the card go“ [Option „"Inya. Like Card Game Player Inya?"“ › wenn !chat_inya_hero › Option „"…]
  - -1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Pushed past 'don't care'“ [Option „"Inya. Like Card Game Player Inya?"“ › wenn !chat_inya_hero › Option „"…]
  - +1 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Noticed the bunting“ [Option „"Is the bunting yours?"“]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Got offered a carrot“ [Option „"The tower has suites."“]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Didn't go easy“ [Sieg]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Didn't go easy“ [Niederlage]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Didn't go easy“ [Sieg]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Didn't go easy“ [Niederlage]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Didn't go easy“ [Sieg]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Didn't go easy“ [Niederlage]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Didn't go easy“ [Sieg]
  - +2 `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) „Didn't go easy“ [Niederlage]
  - +1 `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) „Meant it, and kept it short“ [Option „"Congratulations. Really."“]
  - +2 `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) „Gave her something to write“ [Option „"Write something anyway. What you'd do if you'd lost."“]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Stood up for her“ [Option „"Best view of the stage is from the top. Ask anyone who's paid for a ti…]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Up for it“ [Option „"I'll find you after two, Inya."“]
  - +1 `rl_start` (Tag 2, „Auslosung der Rallye-Teams auf dem Market Square“) „Said we'd win it together“ [Option „"I'm in. Let's win it."“]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Said my name to my face“ [Option „"Truth."“ › Option „"Inya."“ › wenn TOD_AFF(s, id) >= 20]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked me first“ [Option „"Dare."“ › Option „Ask Inya, across the fire, if she wants to.“ › wenn …]
  - +3 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Least wants me across the table“ [Option „"Truth."“ › Option „"You."“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Answered properly, even if wrong“ [Option „"Truth."“ › Option „"Tobias. I'd never know what he was holding."“]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Wasn't scared of any of us“ [Option „"Truth."“ › Option „"Nobody. I'd take any of you."“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „A fair opening move“ [Option „"Dare."“ › Option „"Let Freya do your hair. However she likes."“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Lost on purpose, and said so“ [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past the rocks…]
  - +3 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Came into the dark water with me“ [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past the rocks…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Gave me a real dare“ [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past the rocks…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Handed me a win“ [Option „"Dare."“ › Option „"Pass. You win. I'll buy the cocoa."“]
  - +3 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Didn't pass“ [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_named_inya) ›…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Wants it without an audience“ [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_named_inya) ›…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Told me his worst loss straight“ [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_named_inya ›…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked the question under the question“ [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Option „"Wha…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Wanted to see the list“ [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Option „"Wha…]
  - -2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Pushed past the third answer“ [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Option „"Whe…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Stopped at the third answer“ [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Option „"Whe…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Made me lose on purpose“ [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Option „"Pla…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked for the rabbits“ [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › Option „"Giv…]
  - +2 `mixer_ask` (Tag 4–5, „Einladung zum Bonfire Mixer“) „Said yes, no easy wins“ [Option „"It's a date. And I'm not letting you win."“]
  - +1 `bf_duels` (Tag 5, „Duelle im Feuerschein“) „Backed me on the plank“ [Option „Put ten Smug Coins on Inya to hold the plank until the shell.“ › wenn (…]
  - +1 `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) „Told the truth about his start“ [Option „Tell them you learned the game on a cracked phone.“]
  - … und 57 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- chuck>inya +4 ab Tag 0 „family“: His granddaughter, the person he most wants to deserve — and the one he has told least. He drew 'Card Game Player Inya' after her when she …
- inya>livvie +1 ab Tag 1 „roommates“: Bungalow 3. Inya shares her carrots and has not yet noticed that Livvie never brings food of her own.
- inya>rana +1 ab Tag 1 „roommates“: Bungalow 3. Rana has hung a sheet round her bed like a wall; Inya talks to her through it and asks for deck advice on purpose. Friends, mor…
- inya>chuck +4 ab Tag 0 „family“: Her grandfather. She adores him, has seen too little of him, and enrolled under her mother's name to get out from under his.
- inya>georgie -1 ab Tag 0 „rivals“: Lost to her at a national junior event two years ago and has wanted the rematch ever since; likes her anyway.
- inya>gideon -2 ab Tag 14 „distrusts“: He is polite to her in a way that feels like being measured.
- inya>silas +2 ab Tag 0 „friends“: He taught her to fish off the lighthouse rocks on childhood summers and has never once called her by her surname.
- inya>wren +2 ab Tag 0 „friends“: Knows her from summers in the workshop; one of the few students who has always known her real name and never cared.
- inya>ed +2 ab Tag 5 „friends“: He would walk into the volcano if somebody said it was interesting. She has decided someone has to keep count of him.
- georgie>inya +2 ab Tag 0 „friends“: One of the few older students who talks to her like a person and plays her like an equal.
- livvie>inya +1 ab Tag 1 „roommates“: The radio stays on all night. Livvie minds less than she says; it is company.
- rana>inya +1 ab Tag 1 „roommates“: The green-haired one will not stop talking through the sheet. By about the third week Rana has, grudgingly, started answering.
- gideon>inya -1 ab Tag 14 „rivals“: He worked out who 'Inya Bell' really is by the second week, reported it, and could not resist hinting at it to her face.
- wren>inya +2 ab Tag 0 „friends“: Chuck's granddaughter, who sorted cards beside her bench as a child. Wren keeps the secret without thinking of it as one.
- silas>inya +2 ab Tag 0 „friends“: Charlie's girl. He would tell her things her grandfather cannot, if she asked.
- ed>inya +2 ab Tag 5 „friends“: The only person who moves faster than he does, and she calls him an idiot and comes anyway.

Änderungen in Szenen:
- Haltung inya→gideon -2 (Refused her a game for her gray collar in front of the salo…) — `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- Haltung inya→gideon -2 (Kept the table closed to her after her loss, in front of th…) — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]
- Haltung gideon→inya +1 (Out-waited him at his own table) — `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- Haltung inya→gideon -1 (Beat her at his table and sent her up the hill with his cas…) — `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- Haltung inya→gideon -1 (He dismissed her three wins as three nobodies.) — `table_vouch` (Tag 1, „Rowan bürgt für Inya“)
- Haltung inya→gideon +1 (He finally played her and agreed to a rematch.) — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)
- Haltung gideon→inya +1 (She waited him out for six turns at the table.) — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)
- Haltung inya→noor +1 (Her ruling got Inya the game she had waited for.) — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“)
- Haltung inya→gideon -1 (Shut the table without ever giving her a game) — `table_default` (Tag 1, „Gideon schließt den Tisch“)
- Haltung livvie→inya -1 (Heard her future roommate had hounded Gideon all morning) — `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [Option „"They gave me a hundred and forty Smug Coins and no…]
- Haltung gideon→inya +1 (Carried all four cases herself and refused the porter) — `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn ferry_inya_lost]
- Haltung livvie→inya +1 (Left her the bunk by the window) — `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [Option „"Is the bungalow all right?"“]
- Haltung marit→inya +1 (Took her dare at full volume) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung sammy→inya +1 (Let him have the only win he'll ever get off her) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Inya.“ › wenn !tod_asked_inya && !tod_dared…]
- Haltung inya→rowan -1 (Egged Marit on through the film) — `mn_film` (Tag 11, „Der Piratenfilm“) [Option „Feed her a line: "And the parrot is the real captai…]
- Haltung bex→inya +1 (Caught her Evangelion reference at Movie Night) — `mn_film` (Tag 11, „Der Piratenfilm“)
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- Haltung bex→inya +1 (Caught one of her references) — Freetime bex [wenn me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id…]
- … +16

### Flags rund um Inya Kaboom (enrolled as Inya Bell) (gesetzt → gelesen)

- `bet_inya` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“)
- `bf_bet_inya` ← `bf_duels` (Tag 5, „Duelle im Feuerschein“) → nirgends gelesen
- `bf_danced_inya` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → nirgends gelesen
- `chal_inya_no` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) → nirgends gelesen
- `date_inya_met` ← `date_inya` (Tag 5, „Das Date mit Inya“) → `date_inya` (Tag 5, „Das Date mit Inya“)
- `date_kiss_inya` ← `date_inya` (Tag 5, „Das Date mit Inya“) → nirgends gelesen
- `deck_skipped_inya` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `defended_inya_publicly` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- `ferry_inya_lost` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_default` (Tag 1, „Gideon schließt den Tisch“), `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), +5
- `ferry_inya_won` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), +5
- `flag_inya_played` ← `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“) → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“)
- `inya_accepted_rowan` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `inya_after_said` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `inya_asked_back` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- `inya_asked_first` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `inya_cocoa_owed` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `mixer_ask` (Tag 4–5, „Einladung zum Bonfire Mixer“), `date_inya` (Tag 5, „Das Date mit Inya“), Freetime inya
- `inya_deflected_door` ← Freetime inya → Freetime inya
- `inya_engaged` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), +2 → Logik in 00-world.js
- `inya_explained` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `inya_forgave` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `inya_has_tip` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- `inya_paid_rolls` ← `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“) → `inya_rolls` (Tag 1, „Zimtschnecken mit Inya“)
- `inya_qualified` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“), `table_vouch` (Tag 1, „Rowan bürgt für Inya“) → nirgends gelesen
- `inya_rematch_offered` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) → nirgends gelesen
- `inya_rematch_promised` ← Freetime inya → Freetime inya
- `inya_said_bunnies` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `inya_shut_out` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), Logik in 00-world.js
- `inya_waits_nerves` ← `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“) → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `inya_yielded` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- `mn_inya_overboard` ← `mn_inya` (Tag 11, „Neben Inya im Kino“) → `mn_inya` (Tag 11, „Neben Inya im Kino“)
- `mn_inya_teased` ← `mn_inya` (Tag 11, „Neben Inya im Kino“) → `mn_inya` (Tag 11, „Neben Inya im Kino“)
- `nm_bet_inya` ← `nm_band` (Tag 6, „Blaskapelle und Ringwerfen“) → nirgends gelesen
- `or_inya_green_door` ← `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) → Freetime inya
- `pl_enc_inya` ← `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) → `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“)
- `rel_georgie_inya` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) → nirgends gelesen
- `rel_inya_livvie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `rel_inya_rana` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `rel_livvie_inya` ← `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) → nirgends gelesen
- `rl_inya_pickup` ← `rl_start` (Tag 2, „Auslosung der Rallye-Teams auf dem Market Square“) → Logik in 97t-rally-teams.js
- `rl_tm_inya` ← `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“) → nirgends gelesen
- `rowan_beat_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)
- `rowan_lost_to_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)
- `stepped_past_inya` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `supper_with_inya` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → Freetime inya, Freetime livvie
- `t8_wynn_inya` ← System 94-town-d.js → nirgends gelesen
- `tod_asked_inya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_dared_inya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_inya_chicken` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `tod_inya_draw` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime inya
- `tod_inya_final` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime inya
- `tod_inya_kiss2` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `tod_inya_over` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_inya_sea` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime inya
- `tod_inya_threw` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime inya
- `tod_inya_tomorrow` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `mixer_ask` (Tag 4–5, „Einladung zum Bonfire Mixer“), Freetime inya
- `tod_kissed_inya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime inya
- `tod_named_inya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime inya
- `tod_pried_inya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime inya
- `told_inya_nerves` ← `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“), `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) → nirgends gelesen
- `told_inya_patience` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
