---
id: freya
kind: profile
---

# Freya Nordlicht — Profil

> Grundlage: Bibel `cast.CAST.freya` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Freya ist zwanzig, kommt aus Frostmark hoch im Norden und hat ihr Leben so eingerichtet, dass sie nie allein in einem stillen Raum sitzt: Tagsüber liegt sie unter einem Taschenbuch und hört alles, ab zehn Uhr abends ist sie laut, großzügig und offen begehrlich. Sie sagt, was sie an jemandem mag und was sie gern täte, nimmt ein Nein so gern wie ein Ja und will keine Liebesgeschichte, sondern eine gute Nacht und Kaffee am Morgen. Unter dem Lärm liegt der Vater im Stuhl, vier Monate Dunkel, das Radio aus: Sie trinkt „to make it summer“ und verbietet jedem, daraus eine Diagnose zu machen. Ihr Kampf in Akt 1 ist keiner, den sie zugibt; was sie wirklich will, ist jemand, der am grauen Morgen noch da ist und nicht über letzte Nacht redet.

## Stimme
- **Nüchtern (tagsüber, Freetime):** kurze Aussagesätze, gemeldet wie Wetter. „Snow, three tables in a row. It is not personal. It is weather.“ (`talk_freya_post_placement`). Begleitsätze: „Level.“, „A level look.“, „Flat, and faintly amused.“, „The faintest gleam.“ Lange Pausen, die sie aushält und Rowan nicht.
- **Wenig Kurzformen in Gewicht tragenden Sätzen.** Abends und in ernsten Momenten fast keine („It is not milk.“, „I do not do maybe, and I do not do nods in the dark.“, `freya_night`); in beiläufiger Freetime erlaubt („I'll play him before he's had his coffee.“). Je ernster, desto förmlicher.
- **Laut (nach dem dritten Glas):** Großbuchstaben, Arm um den Nächsten, erfundene Regeln. „VANCE. Are you happy? Say yes. It's a rule. Not the rule. A different rule.“ (`ff_t_freya`). Nur auf Feiern, nie in Tages-Freetime.
- **Bilder aus dem Norden** statt Vergleiche: Kälte, Schnee, Bären, Eis, Dunkelheit. „I am not made of glass, Rowan. I come from a long way north of glass.“ (`freya_morning`). Ein Bild je Gespräch reicht.
- **Kleine Definitionen als Pointe:** „It is information. It is not a bill.“ (`ferry_freya`), „A book on the face is not a wall. It is a hide.“
- **Anrede:** tagsüber und in der Freetime „Vance“; auf dem Schritt, abends, an der Tür und bei echten Momenten „Rowan“; nach einem Nein „friend Rowan“/„Friend“ (`freya_visit3`, `ff_pit`); betrunken „VANCE“, einmal „Darling“ (`ff_lecture`). Nicht mischen innerhalb einer Szene.
- **Tic (selten, höchstens einmal je Szene, meist gar nicht):** ein Toast auf etwas Absurdes („To whoever bolted this bench to the deck.“, „To Hedda's moths.“). In Freetime-Grundszenen höchstens jede dritte Stufe.
- **Sagt NIE:** „ice queen“ über sich (Reizwort); etwas Moralisierendes oder Eifersüchtiges; „I love you“ oder „stay“ im Sinn von Bindung (Akt 1); das Wort Alkohol als Problem, „drinking problem“, „addiction“; den Namen ihres Vaters (Arne) oder etwas über die Mutter, solange Rowan nicht Trusted ist. Sie bettelt nie und entschuldigt sich kaum („I apologize afterwards, which is more than a bear does.“).

## Dialogproben
- Stranger, Begrüßung (Morgen): "Vance." The book does not move. "The shade is taken. The step is free after ten."
- Friendly, Begrüßung: "There you are. I bet myself which way you'd come. I lost. I'll pay it tonight."
- Friend, Begrüßung: "Sit. Not that end. The splinter is for people who ask about my liver."
- Trusted, Morgen, nüchtern: "Coffee first. Then one true thing each, and nobody writes it down."
- Ärger (kalt, nicht laut): "No." Level. "Say it again in a different shape, or go and stand somewhere else."
- Verlegenheit (selten, sie wird nicht rot): "…Hm. I had nothing ready for that. Give me a minute and I'll think of something rude."
- Freude: "Rain. Cold rain, Vance. I am going to stand in it until somebody official makes me stop."
- Über ihr Deck: "I freeze it, I wait, I break it. Three verbs. People write whole books with fewer."
- Über Rowans Deck: "Yours is all hurry. Mine is all weather. Weather only has to wait."
- Wenn Rowan den Stuhl kennt (`freya_fear`): "You know about the chair. Good. Then you know why I'm on the step and not inside."
- Wenn Rowan die Regel für sie gehalten hat (`ff_kept_rule`): "You remembered my rule when I didn't. That makes you a lighthouse. Dmitri will have to share."
- Toast (selten): "To the lifeguard's whistle. May it never find out what it's for."

## Geheimnisse
- **Der Vater im Stuhl (tief, `freya_secret`, `freya_fear`, `freya_x_make_it_summer`).** Arne, Vorarbeiter im Bergwerk, trinkt jeden dunklen Winter still durch. Rowan kann es nur auf einem Weg hören: betrunken auf dem Heimweg nach dem First Friday (`ff_walk`, Tag 12), nüchtern bestätigt in `ff_dawn` (Tag 13). Wer es weiß: Rowan (möglich), Hedda ahnt es (sie zählt die Gläser), Josie und Camille erkennen die Art zu trinken (Bibel-Bonds, nicht erzählt). Freetime darf es nur über `KNOWS(s, "freya_fear")` aufgreifen, nie selbst einführen. Den Namen Arne und dass die Mutter in den Süden ging, als Freya elf war, erst ab Trusted, nüchtern, morgens, frühestens Woche 3 (Vorschlag: `freya_x_mother_south`).
- **Die Regel (`freya_7` → `freya_x_the_rule`).** Kein Geheimnis im engen Sinn: Sie nennt sie nüchtern jedem, der vor einer Feier fragt. Wer sie kennt und hält (`ff_kept_rule`), steht bei ihr dauerhaft höher.
- **Das ungelesene Ende (`freya_x_unread_ending`, tief).** Nur als Pfand im Starrspiel (`freya_blink`). Darf später als Insider wiederkehren, nie als Symbol erklärt.
- **Josie hat sie abgewiesen** (Bibel-Bond ab Tag 6, öffentlich): Stoff für Friend-Stufe, ohne Josie als Mahnerin vorzuführen.
- **Camille** hat sie zweimal in schlechtem Zustand gesehen (Bond ab Tag 10, nicht öffentlich): Freya erwähnt das nie von sich aus; höchstens Trusted, Woche 3+.
- **Gesperrt für Akt 1:** alles aus `guest` und der Satz über das Ding in Bungalow 7 (`secret`, letzter Absatz); die Ausgangssperre; jede Andeutung, dass sie „die“ Figur sein könnte (RULES 9).

## Wünsche und Ängste
- **Will:** ein volles Zimmer, ein volles Glas; die kalten Dinge der Insel (Strömung hinter der Landzunge, Meer um halb sieben, Tontaubenschießen); jemanden, der vom Feuer bleibt und morgens ohne Kommentar Kaffee trinkt. Spielerisch: Gegner, die mit ihr reden, und Partien mit Kater, weil dann nur noch Timing übrig ist.
- **Fürchtet:** den stillen Raum um drei Uhr nachmittags; zu werden wie der Mann im Stuhl; behandelt zu werden wie etwas Zerbrechliches; eine Predigt.
- **Gibt nie zu:** dass sie den Weg beobachtet, bis Rowan kommt („I was watching the sea. The path was in the way.“).

## Stärken und Schwächen
- **Stark:** taktisch die Klügste im Bungalow, morgens und verkatert am schärfsten (`freya_8`); ehrlich bis zur Unhöflichkeit; großzügig; nimmt jedes Nein sofort; zählt in Krisen nichts nach (Hedda zählt für sie); kann Stille ertragen, solange jemand in der Nähe ist.
- **Schwach:** trinkt bis sie die eigene Tür nicht findet (`freya_3`); lässt sich nicht helfen, wenn es nach Hilfe aussieht; schließt die Tür, sobald jemand gräbt (`freya_x_asked_not_dug`); verwechselt laut mit warm; spielt betrunken „splendidly badly“ und schlecht gegen langsame, humorlose Gegner (Bibel `duel.tilt`).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** sachlich, liegt unter dem Buch, gibt Lage und Uhrzeiten, erlaubt halbe Bänke. Testet mit einem direkten Kompliment, wie er reagiert. Optionen: Lage fragen, um ein Spiel bitten (sie spielt liegend), auf eine kalte Sache einsteigen (Morgenschwimmen).
- **Friendly (26–50):** erkennt ihn am Schritt, macht Wetten mit sich selbst über ihn, flirtet beiläufig auch tagsüber, lädt ein (Step, Cove-Party, Schwimmen). Erzählt kleine Nordgeschichten (Ski-Lehrer, Cousin als Bär, Großmutter). Neue Optionen: ein Insider (Schritt, Splitter, Wasser statt Schnaps), sie zum Morgenspiel herausfordern, nach Hedda oder Trixie fragen.
- **Friend (51–75):** sucht ihn, neckt öffentlich (sofern nicht `freya_porch_only`), vertraut Alltägliches an (Josie, Bex, Tobias-Strichliste, die Strömung). Lässt ihn morgens ungewaschen und still sehen. Neue Optionen: ehrliche Meinung über ihr Deck, zusammen schweigen, ihr nüchtern etwas Wahres sagen.
- **Trusted (76–100):** lässt ihn am Nachmittag in die Nähe der stillen Stunde; spricht nüchtern einen Satz über Frostmark, der nicht Wetter ist. Bittet nie, aber sagt „You can stay for the coffee“ und meint jeden Morgen (Vorstufe zu `freya_e5`, ohne sie vorwegzunehmen). Neue Optionen: um drei Uhr bei ihr sitzen, ohne Glas; ihr die Wahrheit über ein Glas zu viel sagen und bleiben (`freya_like_7`); nach der Mutter fragen (nur Trusted, nur wenn sie Frostmark selbst anspricht).
- **Parallel zur Stufe gilt der Stand des Abend-Strangs** (wichtiger als die Zahl): `freya_slept` (Standing offer, „Nothing to report“), `freya_declined`/`freya_friends` („friend Rowan“, keine Angebote mehr, außer er sagt es selbst), `freya_not_yet` (sie fragt alle paar Besuche einmal nach, leicht), `freya_stepped_back` (Date eines anderen: flirtet, „no hands, no kisses, no doors“), `freya_porch_only` (in Gesellschaft tadellos), `ff_door_fail` ohne `ff_mended` (kalt, „From the step. Not from the door.“).

## Wissenstore
- `freya_x_the_rule` (bzw. `rowan_x_asked_the_rule`, `ff_kept_rule`) → **weiß er:** sie kann vor Feiern andeuten „you know when I'm keeping it“; mit `ff_kept_rule` dankbar und etwas verlegen, ohne Wiederholung des Wortlauts. **Weiß er nicht, aber `freya_7`:** „Ask me before a party.“ **Weder noch:** kein Wort über eine Regel.
- `freya_fear` / `freya_x_make_it_summer` (Vater, Stuhl) → **weiß er:** keine Erklärung mehr, nur Verweis („the chair“), und sie erträgt ihn in stillen Stunden. Mit `ff_dawn_truth` sagt sie es leichter. **Weiß er nicht:** der Vater bleibt ein halber Satz („My father did not go out, those winters.“) und eine geschlossene Tür (`talk_freya_town`, −1 bei Nachfrage).
- `freya_9` (stiller Raum) → **weiß er:** sie darf ihn bitten, „just be in the next room“. **Nicht:** sie überspielt jede Stille mit einer Einladung.
- `rowan_x_ff_door` → **Pflichtfassung:** bis `ff_mended` kalt und knapp; danach „from the step“, keine Flirts, Zuneigung gedeckelt (`vars.freya_cap`). Nie so tun, als wäre es nicht passiert.
- `rowan_x_ff_lectured` / `ff_lectured` → sie lacht es weg, lädt ihn aber zu nichts mehr ein (`freya_no_invites`, bisher ungelesen); ein „Sorry, it was your party“ ab Friendly heilt es.

## Kontinuität
- **Nie wieder erzählen (je Szene):**
  - `ferry_freya`/`chat_freya_ferry`: Steuerbordbank, Buch als „hide“, Kaffee aus der Stahlflasche, Toast auf den Mann, der die Bank festschraubte; „I like it“ über sein Gesicht; „wicked by ten“; Frostmark, Gewehr an jeder Tür, Cousin als Bär; Petition unter dem Buch unterschrieben.
  - `chal_freya`: Spiel im Liegen, Wasser holen in jedem Fall, „Before ten at night I play badly“.
  - `talk_freya_post_placement`/`evening1`: warmes Meer, „burn, peel, go on“, Toast auf die erste Nacht, Schnaps „licorice and bad decisions“, Cove-Party angekündigt.
  - `talk_freya_day2`–`beach`: Augen zu bei Reden, Delgado („as if I am cold“), Swim Squad und Outdoor Club, „Was I loud?“, Fischmarkt mit vier Schnitten, Strömung hinter der Landzunge.
  - `freya_visit1`–`3`, `freya_blink`, `freya_night`, `freya_morning`: Moth-Lampe und Eieruhr, Splitter-Ende, Starrspiel mit Kerze, Kuss-Frage, „It is not milk“, „no love story“, Kaffee im Bett „the best part“, Hedda zählt Rowan als neununddreißigste Möwe.
  - `freya_public`/`freya_open`: Handgelenke beim Abendessen; Trixies Honig-Rota, „very casual and extremely good“.
  - Tag 12–13: Becher-Pflicht und Ziegen-Glas, drei Toasts, „the headland has become steeper“, Heimweg mit dem Stuhl-Geständnis, Morgen im Meer („What did I say?“).
- **Feste Details:** Bungalow 2 (Hedda, Trixie), Etagenbett „too short“, Decke riecht nach Wolle und Anis; Schnaps klar, Anis, „licorice and bad decisions“; schwarzer Kaffee aus Stahlflasche; Schritt vorn, Hinterstufen zur Cove, oberste Stufe locker („it has opinions“), Splitter-Ende für Unbeliebte; Lied vom Fischer und der Ziege; Clubs: Swim Squad, Outdoor Club (Klettern, Wandern, Tontauben am Nordufer); Deck „Glacier“ (Mischief Militia, Freeze); Rowan hat eine Sommersprosse unter dem linken Auge (`freya_blink`).
- **Entscheidungen, auf die Text reagieren MUSS:** `freya_slept` / `freya_open_secret` (die ganze Reihe weiß es), `freya_declined`, `freya_friends`, `freya_no_kiss`, `freya_not_yet`, `freya_kissed`, `freya_door_open`, `freya_stepped_back`, `freya_porch_only`, `freya_eased`/`vars.freya_cap`, `tod_kissed_freya`, `tod_dared_freya`, `tod_pried_freya`, `ff_door_fail`/`ff_mended`, `ff_kept_rule`, `ff_lectured`, `ff_walked`, `bf_walked_freya`.
- **Gesetzt, aber nirgends gelesen (Anknüpfungspunkte):** `ff_dawn_truth` (er hat ihr den Stuhl gesagt und ist geblieben), `ff_dawn_spared` („a very good kind of liar“), `ff_sat_step` (saß auf der Stufe, bis sie schlief), `ff_danced`, `ff_rule_asked`, `freya_no_invites` (nach der Predigt), `bf_freya_water`, `bf_freya_encore`, `bf_danced_freya`, `freya_sea` (lieber aufs Meer gesehen), `chal_freya_no`, `tod_named_freya`.
- **Running Gags:** Hedda liest ihr die Zutaten vor; Tobias' „working“ mit Strichliste; Trixie stellt Wasser ans Bett, mit Bienen-Zettel; Nathans „moths“ (bis `freya_open`).

## Beziehungen
- **Hedda:** die Einzige, der sie fast alles erzählt (`freya_x_confides_hedda`); lässt sie jeden Streit gewinnen und trinkt trotzdem; legt ihr den Arm um, wenn „home“ fällt (`tod_turn`). Unterschreibt Heddas Petitionen, auch die gegen ihr eigenes Singen.
- **Trixie:** nennt sie nicht beim Kosenamen, aber nimmt ihr Wasser an; Trixie fragt sie direkt, ob sie heute lustig oder traurig ist, und bekommt eine Antwort.
- **Dmitri:** „lighthouse“; sie fragt nie, warum er wach ist. Nicht verraten, warum (seine Akte).
- **Tobias, Ashton, Eberhart:** Flirts aus Prinzip, ohne Absicht; bei Eberhart der Versuch, die Fassung zu knacken (Bibel). Ab Tag 3 ist Eberhart in Hedda vernarrt (M1): Freya findet das komisch und hält sich heraus.
- **Saoirse, Sunny:** stilles kaltes Wasser; Sunny hat sie am First Friday heimgebracht (`ff_sunny_walked`).
- **Bex, Brant, Josie, Camille:** Bex Rivalin im selben Archetyp (ab Tag 7); Brant Feind ab Tag 8 (Goldkette); Josie und Camille wissen mehr über ihr Trinken, als sie sagt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 20 J. · f · CP · commons B2 · Deck „Glacier (Mischief Militia: freeze)“ · nicht romanceable

### Auftritte in erzählten Szenen (34)

- Tag 1 08:00 · `meet_freya` (character/optional, 52 Zeilen) — Auf der Steuerbordseite liegt eine große Blonde mit Taschenbuch über dem Gesicht auf einer Bank im Schatten; Rowan setzt sich ans Ende, und Freya Nordlicht tax…
- Tag 1 11:00 · `row_b2` (character/optional, 22 Zeilen) — Auf der Bungalow-Reihe kommt Rowan an der Veranda von Bungalow 2 vorbei, einem kleinen Kriegsschauplatz aus Bannern, Megafon und Lavendel: Hedda malt ein Prote…
- Tag 1 13:56 · `pl_r1_watch` (spine/optional, 4 Zeilen) — Während Rowan wartet, spielen an den anderen neunzehn Tischen noch alle Paarungen der Runde 1. Er kann jedem Tisch zusehen (plw1) und, sobald ein Spiel vorbei …
- Tag 1 14:29 · `placement_r2` (spine/mandatory, 3 Zeilen) — Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 3 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 2–26 22:00 · `freya_evening` (side/optional, 116 Zeilen) — Ab Tag 2 kann Rowan Freya jeden Abend ab 22:00 auf der Veranda bzw. den Hinterstufen von Bungalow 2 besuchen (ein Besuch pro Abend; am Truth-or-Dare-Abend, Tag…
- Tag 2 · `rl_teammates` (spine/optional, 5 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 3 21:45 · `tod_night` (side/mandatory, 79 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 4–26 22:00 · `freya_step_back` (side/optional, 9 Zeilen) — Hat Rowan einer Partnerin für den Mixer zugesagt, empfängt Freya ihn beim nächsten Abendbesuch auf der Stufe und sagt ihm einmal, nüchtern, wie es jetzt ist: S…
- Tag 5 19:50 · `bf_song` (spine/skippable, 3 Zeilen) — Jemand stimmt ein Lied an, dessen Text niemand kennt, und ab der zweiten Strophe dirigiert Freya die ganze Bucht mit einer Flasche. Cas kommentiert Marshmallow…
- Tag 5 20:05 · `bf_dance` (spine/skippable, 14 Zeilen) — Nach dem Singen tragen Rafa und Baylee ein Bankett auf ausgehängten Bungalowtüren heran, Ed spielt seine drei Akkorde, Jessica holt ihre Geige, Tobias erkennt …
- Tag 5–26 22:00 · `freya_night` (side/optional, 17 Zeilen) — Freya führt Rowan zur Tür von Bungalow 2 und verlangt dort ein lautes Ja; er kann noch abbrechen. Sagt er Ja, folgen Abblende und Morgen danach mit Kaffee aus …
- Tag 7–26 18:00 · `freya_public` (side/optional, 4 Zeilen) — Beim Commons-Abendessen an Mamas langem Tisch sitzt Freya Rowan gegenüber und lobt vor allen seine Handgelenke. Rowan spielt mit, lenkt auf Mamas Eintopf ab od…
- Tag 8–26 18:00 · `freya_open` (side/optional, 4 Zeilen) — Beim Abendessen fragt Trixie vor dem ganzen Tisch, ob Rowan jetzt bei ihnen wohnt, "for the honey rota"; Freya bestätigt seelenruhig, dass er manchmal übernach…
- Tag 12 19:30 · `ff_pit` (character/optional, 10 Zeilen) — Am gewöhnlichen Freitagsfeuer der Commons-Pit (19:30–20:25) stehen Freyas „Staff“: Freya hakt mit Heddas Klemmbrett Becher ab (und nennt, nüchtern, auf Nachfra…
- Tag 12 20:25 · `ff_arrive` (spine/skippable, 13 Zeilen) — An der Cove empfängt Freya jeden Gast „like a head of state“ und prüft den Becher; ohne Becher gibt es das Ziegen-Glas. Sie schenkt Aquavit ein, Rowan trinkt o…
- Tag 12 20:25 · `ff_talks` (character/optional, 7 Zeilen) — An der Cove kann Rowan sieben Figuren ansprechen: Freya (vor dem Trinken oder schon laut), Trixie am leuchtenden Wasser, Hedda mit dem Wasserkrug, die Rettungs…
- Tag 12 21:15 · `ff_swim` (spine/skippable, 3 Zeilen) — Um Viertel nach neun rennen alle ins schwarze, grün leuchtende Wasser. Geht Rowan hinein, hört er eine Stimme im Dunkeln (Freya, Saoirse oder Sunny) und rät, w…
- Tag 12 22:00 · `ff_toasts` (spine/skippable, 6 Zeilen) — Um zehn steigt Freya auf den größten Treibholzstamm und bringt drei Toasts aus, jeder größer als der vorige; Rowan trinkt mit, kippt heimlich in den Sand oder …
- Tag 12 22:50 · `ff_late` (side/skippable, 15 Zeilen) — Die Party dünnt aus: Cas (und ggf. Sammy) gehen, Freya tanzt barfuß am Feuer, Rowan sitzt mit Saoirse, Trixie oder Sunny, bis gegen eins Freyas Glanz plötzlich…
- Tag 13 06:30 · `ff_dawn` (side/optional, 8 Zeilen) — Freya kommt klar und nüchtern aus dem Meer und fragt Rowan, was sie letzte Nacht gesagt hat. Er sagt die Wahrheit über den Vater und den Stuhl und bleibt, scho…
- Tag 13–105 22:00 · `ff_porch_cold` (side/branch, 5 Zeilen) — Nach dem Fehlschlag an der Tür spielt jeder Abendbesuch auf Freyas Veranda zuerst diese Szene: Freya legt das Buch weg und lässt Rowan sagen, was er zu sagen h…
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `supper_call`, `day2_morning`, `day2_walk`, `or_tour_stations`, `or_lunch_tables`, `rl_auction`, `or_tour_commons_talks`, `bf_crowd`, `bf_embers`, `ff_procession`, `ff_lecture`

### Kennenlernen (`met_freya`)

- **Sicher** kennengelernt in: `placement_r2` (Tag 1, „Placement Runde 2“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Freya Nordlicht **nie wieder vor**.
- Möglich auch in: `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“), `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“), Freetime freya, `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Freya Nordlicht erfahren kann (81 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `freya_habit` [habit] proposing a toast to something absurd — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „Take it.“]; `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „"I'm shaky…]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); `ff_toasts` (Tag 12, „Freyas Toasts“)
- `freya_x_always_dare` [habit] At Truth or Dare she always picks dare; truth, she says, she tells for free. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › wenn $tod…]
- `freya_x_anime` [hobby] She approves of exactly one anime, Golden Kamuy, the one with the bears and the rifles; drunk, she will act out Moomin. — **offen**
- `freya_x_announces_deck` [habit] She tells her opponent exactly what her deck will do before the first card, and then does it. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“); `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [Option „"What's the book saying?"“ › wenn s.duels["placement_rana"] === "won"]
- `freya_x_bad_before_ten` [habit] She claims she plays badly before ten in the morning, and loses gracefully. — *möglich*: `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“)
- `freya_x_bear_cousin` [family] She has a cousin who lasted four seconds at the staring game while pretending to be a bear. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [Option „Look away, at the sea.“]
- `freya_x_best_night` [history] Her best night: thirty below, a sauna by a frozen lake, a hole in the ice and a fisherman's son. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
- `freya_x_bets_herself` [habit] She makes bets with herself and pays them off in drink. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_x_book_hide` [habit] She lies with a paperback over her face (a murder in her own language) and hears the whole deck from under it. — *möglich*: `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"Do you alway…]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"A bench this…]; `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"Neither. I was wondering what the book is."“]; `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"You've been under that book a good while. Missed anything?"“ › wenn !c…]
- `freya_x_book_on_face` [habit] She lies on the porch bench with a paperback over her face, sometimes even after dark, in protest against the heat. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [wenn freya_nathan_told]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn FV(0)(s) && FTIER(s) < 3]
- `freya_x_clubs` [hobby] She signed up for the swim squad and the outdoor club: climbing, hiking and clay shooting on the north shore. — *möglich*: Freetime freya; Freetime trixie [Option „"Did you join anything else?"“]
- `freya_x_confides_hedda` [relation] She tells Hedda nearly everything. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya]
- `freya_x_cove_party` [plan] She is throwing a party at the cove on the Friday of the second week and has invited the upper years too. — *möglich*: `ff_card` (Tag 9–12, „Eine Karte unter der Tür“); Freetime freya [Option „"Is it always this loud on the row?"“]; Freetime freya [wenn s.day >= 9 && s.day <= 12]; Freetime saoirse [wenn s.day <= 12 && met_freya]
- `freya_x_dark_winters` [history] She comes from somewhere far north, where the winter dark lasts for months. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [Option „"I'd like to. Can we go slower than that?"“]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [Option „"You did all this in twelve days?"“]
- `freya_x_dmitri_lighthouse` [relation] She calls Dmitri her lighthouse; he comes to walk her home when she has had too much. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `freya_x_dorm` [history] She lives in Bungalow 2 in the Commons, with Hedda and Trixie. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `row_b2` (Tag 1, „Die Veranda von Bungalow 2“); `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); Freetime freya; Freetime hedda; +1
- `freya_x_eyes_closed` [habit] She listens to long speeches at the back with her eyes closed; where she is from, speeches are long and halls are warm. — *möglich*: `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn s.vars.or_seat === k]; Freetime freya [Option „"How was orientation?"“ › wenn s.minutes >= 600]; Freetime freya [Option „"See you at orientation."“ › wenn s.minutes < 540]
- `freya_x_flirting_rowan` [relation] She flirts openly with Rowan on her step in the evenings, in front of anyone. — **offen**
- `freya_x_grandmother` [family] Her grandmother, by her account, was nobody's idea of a prim old lady. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“]
- `freya_x_hedda_labels` [relation] Hedda reads her the ingredients of every bottle; Freya drinks them anyway and lets Hedda win the argument. — *möglich*: Freetime freya
- `freya_x_ice_fishing` [skill] She beat Tobias, a boxer, at arm-wrestling: 'Ice fishing. Forearms.' — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_dared_tobias › Option…]
- `freya_x_morning_swim` [habit] She swims behind the row at half past six, when the sea is 'the only cold thing on this island'. — *möglich*: Freetime freya [Option „"Do you swim every day?"“]
- `freya_x_night_owl` [habit] She is no use to anybody before ten at night, and says she is 'wicked by ten'. — *möglich*: `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !b2_knew_freya && !supper_done]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !b2_knew_freya && supper_done]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"Do you alway…]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"A bench this…]; `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“)
- `freya_x_northern_home` [family] She comes from somewhere far north where snow always wins in the end. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn !R2W(s)]; `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) [Option „"Why a cup?"“]; Freetime freya [wenn s.day % 2 === 1]
- `freya_x_plays_cold` [skill] Coach Delgado told her she plays as if she were cold. She agreed. — *möglich*: Freetime freya [Option „"What did Delgado say about yours?"“]
- `freya_x_polar_night` [history] Where she comes from, the sun goes away for three months, and you learn to make your own entertainment. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `freya_x_sings_loud` [hobby] She sings loudly and without shyness, including a very long song from home about a fisherman and a goat. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn freya_blink_rowan › Option „"Sing something. From home."“]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn FT(1)(s) && FV(1)(s)]; `bf_song` (Tag 5, „Singen am Feuer“) [Option „Shout for an encore until Freya does a second song.“]; `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) [wenn !ff_cup]
- `freya_x_skis` [hobby] She skis, and does impressions of the worst ski instructor she ever had. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [Option „"Not tonight. But I'd like to keep sitting on this step."“]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [Option „"I don't think I want that. But I like this. The step. The talking."“]
- `freya_x_splinter_seat` [habit] She keeps the splintery end of her step for people she dislikes. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_x_staring_game` [hobby] She plays a staring game from the long winters at home: whoever looks away first pays a forfeit. She says she has never lost. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_x_swims_the_point` [hobby] She swims round the point at Driftwood Cove into the cold current past the rocks, which she calls the best thing on this island. — *möglich*: Freetime freya [wenn s.day === 7 && s.minutes >= 840 && s.minutes < 1050]; Freetime freya [wenn !AT_COVE(s)]; Freetime leona
- `freya_x_tobias_tally` [relation] She keeps a tally of how often Tobias answers 'working'. — *möglich*: Freetime freya; Freetime tobias
- `freya_x_watched_path` [relation] She watched the path all evening waiting for Rowan, and claims she was watching the sea. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_1` [trait] She seems aloof and mysterious on first meeting, for about as long as it takes to hand her a drink. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“); `ff_toasts` (Tag 12, „Freyas Toasts“)
- `freya_2` [trait] Her empty bottles are lined up along the bungalow step like trophies. — *möglich*: `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `freya_3` [trait] She can out-drink anyone on the island and still frequently ends the night unable to find her own door. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Sieg]; `bf_embers` (Tag 5, „Glut“) [Option „Help Hedda and Trixie get Freya home.“ › wenn !(s.flags || {})[k]]; `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“); Freetime freya [Option „"I wasn't there."“]; +1
- `freya_4` [trait] She says what she likes about a person to their face, and what she would like to do about it. — *möglich*: `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !b2_knew_freya && !supper_done]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !b2_knew_freya && supper_done]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"You said 'wi…]; `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“); `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); +4
- `freya_5` [trait] She grew up in Frostmark, a mining town on an island in the far north, where there is a rifle by every door because of the bears. — *möglich*: `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"You've found the only strip of shade on this side. On purpose?"“ › wen…]; Freetime freya [Option „"Where's home, then?"“ › wenn !KNOWS(s, "freya_5")]; Freetime freya [Option „"Clay shooting?"“]
- `freya_6` [trait] She skis, shoots and can gut a fish in four cuts, and thinks this island is far too warm. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]; `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“); Freetime freya
- `freya_7` [trait] She has one rule she has never broken, and will tell you what it is if asked sober. — *möglich*: Freetime freya [Option „"Any rules for week two?"“]
- `freya_8` [trait] In the mornings, hung over and quiet, she is the sharpest tactical mind in the bungalow. — *möglich*: Freetime freya [Option „"How's the head?"“]; Freetime freya [Option „"How far did the arrow go?"“]
- `freya_9` [trait] She does not like to be alone in a quiet room, and has arranged her life so that she never is. — *möglich*: `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"People. It passes when I stop being looked at."“]; `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"You've found the only strip of shade on this side. On purpose?"“ › wen…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]; `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [Option „Sit on the step a while, till she's breathing slow.“]; Freetime freya [Option „"Good night, though."“]
- `freya_x_after_ten` [trait] After ten in the evening she turns openly, cheerfully flirtatious: 'wicked by ten'. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn freya_said_wicked]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_x_asks_first` [trait] She asks before she kisses anyone, wants a yes out loud at the door, and takes any no at once. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“); `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `freya_x_burn_peel` [trait] Her answer to sunburn, and most things, is the family method: burn, peel, go on. — *möglich*: Freetime freya [Option „"You'll get sunburned standing like that."“]
- `freya_x_flirts_for_fun` [trait] She flirts because it is fun and means every word, but nothing she has not said. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `freya_x_the_rule` [trait] Her one rule, never broken: never the first time when she is drunk, and never with anyone who is. — *möglich*: `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) [Option „"You said to ask about your rule. Before a party."“ › wenn KNOWS(s, "fr…]; `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) [wenn SOBER(s) && KNOWS(s, "freya_7") && !RULE(s) › Option „"You said to ask abo…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [Option „"You said to ask about your rule. Before a party."“ › wenn KNOWS(s, "fr…]; `ff_dawn` (Tag 13, „Freya im Morgenwasser“)
- `freya_x_unread_ending` [trait, tief] She has never read the end of the book she keeps over her face, though she knows who did it; she does not want to find out she is right. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn freya_blink_rowan › Option „"Tell me one true thing nobody else here knows…]
- `freya_x_bonfire_singing` [event] At the Bonfire Mixer she conducted the singing with a bottle, and somebody walked her home. — *möglich*: `bf_embers` (Tag 5, „Glut“) [Option „Help Hedda and Trixie get Freya home.“ › wenn !(s.flags || {})[k]]; Freetime freya [Option „"I wasn't there."“]; Freetime dmitri [wenn f.every(g => g(s))]
- `freya_x_first_friday` [event] Twelve days into term she threw her First Friday at Driftwood Cove: a driftwood fire, a night swim and toasts in ascending order of grandeur. — *möglich*: `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“)
- `freya_x_mixer_invite` [event] At the Bonfire Mixer she switched to water at the second song so that she could ask Rowan, sober, to her door after the embers. — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `freya_x_placement` [event] She won at least two of her three placement games. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; Freetime freya [wenn NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) === 3]; Freetime freya [wenn NOPLAY("freya")(s) && PL_WINS(s, "freya", 3) < 3]
- `freya_x_placement_r1` [event] She beat Viktor in her first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“)
- `freya_x_signed_petition` [event] She signed Hedda's petition from under her book, and likes Hedda for not stopping. — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [Option „"Who's been the hardest to get onto that list?"“ › wenn !chat_hedda_fer…]; `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"You've been under that book a good while. Missed anything?"“ › wenn !c…]
- `freya_x_steep_headland` [event] About one in the morning at her own party she sat down in the sand and announced that the headland had become steeper. — *möglich*: `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `freya_x_week1_rise` [event] On the first weekly ladder sheet her name had a pencil arrow going up. — *möglich*: Freetime freya
- `freya_x_approves_ashdown` [opinion] She approves of Professor Ashdown, who made a dead king sound like a man you could have a drink with. — *möglich*: Freetime freya
- `freya_want` [want, tief] A full room, a full glass, and — unadmitted — somebody still there in the gray morning. — *möglich*: `ff_dawn` (Tag 13, „Freya im Morgenwasser“) [Option „Tell her. "You talked about your father. The chair."“ › Option „Don't m…]
- `freya_x_make_it_summer` [want, tief] Where she comes from there are four months of dark; she says she drinks 'to make it summer', and that it is not a diagnosis. — *möglich*: `ff_dawn` (Tag 13, „Freya im Morgenwasser“) [Option „Tell her. "You talked about your father. The chair."“]
- `freya_x_no_love_story` [want] She says plainly she does not want a love story: a good night and coffee in the morning is the whole offer. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Should we talk about last night?"“]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `freya_fear` [fear, tief] A silent room in the dark season, and turning into the man who sat in it. — *möglich*: `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `freya_like_1` [like] Plain speaking about wanting — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [Option „"No. I don't think I want that."“]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [Option „"I don't think I want that. But I like this. The step. The talking."“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"No. Not on a dare."“]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [Option „"I don't think I want that. But I liked the dance."“]
- `freya_like_2` [like] People who can keep up, and people who say when they cannot — *möglich*: `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „"I'm shaky…]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [Option „"Water for me, if there's any going."“]; `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) [Option „"Water for me, for now."“]; `ff_toasts` (Tag 12, „Freyas Toasts“) [wenn !ff_water › Option „"I'm done. Water."“]
- `freya_like_3` [like] Cold water, hot saunas, the hot springs at night — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn FNIGHTS(s) % 3 === 0]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]; `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“); Freetime freya; Freetime freya [Option „"Round the headland? On your own?"“]
- `freya_like_4` [like] Being walked home and not pawed — *möglich*: `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [Option „"Not tonight. You've got a rule."“ › wenn KNOWS(s, "freya_x_the_rule")]; `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [Option „"Water first. Then bed. Yours, on your own."“]; `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“); Freetime freya [Option „"I wasn't there."“]
- `freya_like_5` [like] A good toast — *möglich*: Freetime freya
- `freya_like_6` [like] Company in the morning with no talk about last night — *möglich*: `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „Take the coffee and stay.“]; `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Should we talk about last night?"“]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn FNIGHTS(s) % 3 === 2]; `ff_dawn` (Tag 13, „Freya im Morgenwasser“) [Option „"You sang. Mostly the goat."“]; Freetime freya [Option „"You were magnificent."“]
- `freya_like_7` [like] Being told the truth about her drinking by someone who then stays — *möglich*: `bf_song` (Tag 5, „Singen am Feuer“) [Option „Sit beside Freya's log and hand her a glass of water between verses.“]; `ff_dawn` (Tag 13, „Freya im Morgenwasser“) [Option „Tell her. "You talked about your father. The chair."“ › Option „Don't m…]
- `freya_like_8` [like] Dancing — *möglich*: `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“); `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [Option „Dance with her.“]
- `freya_x_aniseed_spirit` [like] She drinks a clear aniseed spirit from home that tastes, she says, of licorice and bad decisions. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [Option „Take the glass.“]; `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) [Option „Drink.“]; Freetime freya [Option „"What's in the glass?"“]
- `freya_dislike_1` [dislike] Prudishness and moralizing — *möglich*: `ff_lecture` (Tag 12, „Freya eine Predigt halten“); Freetime freya [Option „"Should you be drinking that on the first night?"“]; Freetime freya [Option „"Some of those dares went a bit far."“]
- `freya_dislike_2` [dislike] Jealous scenes — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Pippa."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FS…]; Freetime freya [Option „"Whose porch were you on last night?"“ › wenn ((s.vars || {})["freya_ni…]
- `freya_dislike_3` [dislike] Being handled as fragile — *möglich*: `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Should we talk about last night?"“ › Option „"I don't know yet if it s…]; Freetime freya [Option „"You look pale. Do you want to sit down?"“]; Freetime freya [Option „"Show me."“ › wenn TOWNDAY(s) && s.minutes < 780 › Option „"You nicked …]; Freetime freya [Option „"You shouldn't swim out there on your own. What if you cramp?"“]
- `freya_dislike_4` [dislike] Men who try it when she is drunk — *möglich*: `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `freya_dislike_5` [dislike] Quiet evenings indoors — *möglich*: Freetime freya [Option „"How do you swim in it, if it's that warm?"“]
- `freya_dislike_6` [dislike] Heat without water nearby — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn FV(0)(s) && FTIER(s) < 3]
- `freya_dislike_7` [dislike] Being called 'ice queen' — *möglich*: Freetime freya [Option „"Ice queen of bungalow two, then."“]
- `freya_x_asked_not_dug` [dislike] She doesn't mind being asked; she minds being dug. — *möglich*: Freetime freya [wenn tod_pried_freya]
- `freya_x_hates_heat` [dislike] She finds nineteen degrees far too warm. — *möglich*: `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"You've found the only strip of shade on this side. On purpose?"“ › wen…]
- `freya_secret` [secret, tief] Freya grew up in Frostmark, seventy-eight degrees north: two thousand people, four months of night, a rifle by the door. Her father, Arne, a mine foreman, drank silently and steadily every dark season and was a gentle, absent man; her mother went south when Freya was eleven. She learned early that in the dark you can either sit in a quiet room with a bottle like her father, or fill the room with people and noise, and she chose the second with her whole heart. She is an absolute party animal: she loves drink, holds a great deal, and still ends up blind drunk with fair regularity simply because of the volume. She has almost no inhibitions and no shame about desire — she likes sex, says so, flirts and invites openly, and treats a refusal as cheerfully as an acceptance. None of that is a wound in itself; where she comes from, bodies are practical things and winter is long. The wound is the quiet room. Sober and alone at three in the afternoon she is her father's daughter, and she knows it. Contradiction: the least inhibited girl in the year is the most guarded about the one thing that matters — she will take anyone to bed and let nobody see her on an ordinary Tuesday morning.
Her one rule, never broken: never the first time when she is drunk, and never with anyone who is. She will say exactly that. (GM: any intimate scene with her happens when she is sober enough to mean it; drunk Freya flirts outrageously and is then walked home — by Dmitri, usually, who is awake anyway and has never once taken advantage, which is why she trusts him.) She likes Tobias Crowe, who has the same carelessness with rules and a better reason for it, and teases him because he never rises to it. She amuses herself trying to crack Eberhart's composure and has failed for weeks.
Under the noise she is clever, a Mischief Militia player with a real sense of tempo, who plays best with a headache. Josie at the Mulligan has cut her off more than once and is the only person who has told her plainly where this goes. Once the curfew comes, it takes away the parties and leaves her with the quiet room; that is the dangerous stretch for her. The thing in bungalow 7 once sat beside her on the step while she was very drunk and asked why she pours things into herself until she stops; she said 'so the night's shorter', and it replied, 'I do not sleep either. It is the same length.' She was sober for three days afterwards. — **offen**
- `freya_deck` [deck] Plays Glacier (Mischief Militia: freeze). — **sicher**: `placement_r2` (Tag 1, „Placement Runde 2“); *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“)

### Was Freya Nordlicht über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“)
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !b2_knew_freya && supper_done]; **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `placement_r2` (Tag 1, „Placement Runde 2“) [Sieg]; `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“); `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „…]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); +7
- `rowan_deck` Plays Gather That Storm!. — **sicher** `placement_r2` (Tag 1, „Placement Runde 2“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — **sicher** `placement_r2` (Tag 1, „Placement Runde 2“)
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — **sicher** `placement_r2` (Tag 1, „Placement Runde 2“)
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_photographed_pippa` He took Pippa's own photograph with her camera as the island arrived. — **sicher** `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rowan_x_stage_fright` He dreads playing, or even walking, with a lot of people watching him. — `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [Option „"People. It passes when I stop being looked at."“]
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
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_asked_the_rule` He asked Freya about her rule while she was sober, before her First Friday. — `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) [Option „"You said to ask about your rule. Before a party."“ › wenn KN…]; `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) [wenn SOBER(s) && KNOWS(s, "freya_7") && !RULE(s) › Option „"You said …]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [Option „"You said to ask about your rule. Before a party."“ › wenn KN…]
- `rowan_x_ff_lectured` He lectured Freya about her drinking. — `ff_lecture` (Tag 12, „Freya eine Predigt halten“)
- `rowan_x_ff_walked_freya` He walked Freya home over the headland after her First Friday and did not take advantage. — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [Option „"Not tonight. You've got a rule."“ › wenn KNOWS(s, "freya_x_t…]; `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [Option „"Water first. Then bed. Yours, on your own."“]; `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `rowan_x_kept_the_rule` At her door after the First Friday, he reminded Freya of her own rule and went home. — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [Option „"Not tonight. You've got a rule."“ › wenn KNOWS(s, "freya_x_t…]
- `rowan_x_ff_door` After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk; Hedda stopped him a… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `rowan_x_stayed_morning` The morning after the First Friday he told Freya what she had said, and stayed. — `ff_dawn` (Tag 13, „Freya im Morgenwasser“) [Option „Tell her. "You talked about your father. The chair."“ › Optio…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime freya
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [Option „"I'm in."“ › wenn !!beach_vb_won]; Freetime inya [Option „"I'm in."“ › wenn !VB_WON(s)]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("freya", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (100):
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [Sieg]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [Niederlage]
  - +2 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Played along“ [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"Do you alway…]
  - +2 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Played along“ [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"A bench this…]
  - -1 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Called me sensible“ [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"You said 'wi…]
  - +1 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Asked straight“ [Option „Sit by Freya's chairs.“ › wenn !chat_freya_done › Option „"You said 'wi…]
  - +1 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Checked she was alive“ [Option „"Checking you're alive, mostly."“]
  - +1 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Asked for what he wanted“ [Option „"The bench. I've been on my feet since the harbor."“]
  - +2 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Honest about being thrown“ [Option „"Rowan. …Thank you. I have no idea what to do with that."“]
  - +3 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Told her the truth“ [Option „"People. It passes when I stop being looked at."“]
  - -1 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Thought I'd fled home“ [Option „"You've found the only strip of shade on this side. On purpose?"“ › wen…]
  - +2 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Asked about the north“ [Option „"You've found the only strip of shade on this side. On purpose?"“ › wen…]
  - +1 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Asked what she'd heard“ [Option „"You've been under that book a good while. Missed anything?"“ › wenn !c…]
  - +2 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Drank to the bench“ [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „Take it.“]
  - +2 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Said when it was enough“ [Option „"What's in the flask?"“ › wenn !chat_freya_ferry_3 › Option „"I'm shaky…]
  - +1 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Fetched the water“ [Sieg]
  - +1 `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) „Fetched the water“ [Niederlage]
  - +1 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Played along“ [Option „"…Which one?"“]
  - +2 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Said he didn't know how“ [Option „"Honestly? I've no idea how to do this part."“]
  - +1 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Said what he could bear“ [Option „"Being stared at is the one thing I'm bad at. You've seen my hands."“ ›…]
  - +1 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Asked for slower, plainly“ [Option „"I'd like to. Can we go slower than that?"“]
  - +2 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Said no straight out“ [Option „"No. I don't think I want that."“]
  - +1 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Out-stared her“ [Option „Hold her gaze. Breathe the way you do before a ranked final.“]
  - +1 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Saw something true“ [wenn freya_blink_freya › Option „"You sit in a silence like it's a chair."“]
  - +1 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Told her he was scared“ [Option „"I want to. I'm also completely terrified."“]
  - +1 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Said not tonight, kindly“ [Option „"Not tonight. But I'd like to keep sitting on this step."“]
  - +2 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Gave her a real answer“ [Option „"I don't think I want that. But I like this. The step. The talking."“]
  - +1 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Kept coming anyway“
  - +1 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Said it plainly“ [Option „"Ease off a little tonight? You're winning by a mile."“ › wenn FTIER(s)…]
  - +1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Made her laugh“ [Option „"I'm sitting where I like already. Isn't that the point?"“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Kept it, and kept cool“ [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FS(s…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Went red for me“ [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FS(s…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Said it to my face“ [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FK(s…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Said it to my face“ [Option „"Truth."“ › Option „"You."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD_FO(s…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Kept our friendship“ [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 › wenn !TO…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Didn't dither“ [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Didn't dither“ [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Didn't dither“ [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 › wenn !TO…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Didn't dither“ [Option „"Dare."“ › Option „"You, then."“ › wenn TOD_AFF(s, id) >= 20 › wenn TOD…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Said no plainly“ [Option „"Dare."“ › Option „"No. Not on a dare."“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked for the good one“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Didn't make it a thing“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - -1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Asked a second time“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Dared me to swim“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Sneaky, and kind“ [Option „Towards Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › Option „"…]
  - +1 `freya_step_back` (Tag 4–26, „Freya tritt zurück“) „Thanked me for being decent“ [Option „"Thank you. For being decent about it."“]
  - +1 `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) „Stopped at the door“ [Option „"…Actually — not tonight. Sorry."“]
  - +2 `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) „Stayed for coffee“ [Option „Take the coffee and stay.“]
  - +1 `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) „Didn't pretend“ [Option „"Should we talk about last night?"“ › Option „"I don't know yet if it s…]
  - +1 `bf_song` (Tag 5, „Singen am Feuer“) „Brought water and stayed“ [Option „Sit beside Freya's log and hand her a glass of water between verses.“]
  - +1 `bf_song` (Tag 5, „Singen am Feuer“) „Called for an encore“ [Option „Shout for an encore until Freya does a second song.“]
  - +1 `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) „Said not tonight, kindly“ [Option „"Not tonight. But I'm glad you asked."“]
  - +2 `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) „Gave her a real answer“ [Option „"I don't think I want that. But I liked the dance."“]
  - +1 `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) „Danced with me“
  - +1 `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“) „Bit back in public“ [Option „"They're only wrists. You should see me pass the salt."“]
  - +1 `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“) „Asked her quietly“ [Option „Lean across, and ask her quietly to keep it for the porch.“]
  - +1 `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“) „Owned it at the table“ [Option „"It's true. And she's right — it's casual."“]
  - +1 `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) „Asked her rule, sober“ [Option „"You said to ask about your rule. Before a party."“ › wenn KNOWS(s, "fr…]
  - +1 `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) „Brought a cup“ [wenn !!ff_cup]
  - +1 `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) „Asked her rule, sober“ [wenn SOBER(s) && KNOWS(s, "freya_7") && !RULE(s) › Option „"You said to ask abo…]
  - +1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Asked her rule, sober“ [Option „"You said to ask about your rule. Before a party."“ › wenn KNOWS(s, "fr…]
  - +1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Admired the party“ [Option „"You did all this in twelve days?"“]
  - -2 `ff_lecture` (Tag 12, „Freya eine Predigt halten“) „Lectured her about drinking at her own party“
  - +1 `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) „Knew her voice in the dark“ [wenn !!ff_swim_guess_right]
  - +1 `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) „Shared the quiet in the water“ [Option „Say nothing. Float beside her a while.“]
  - +1 `ff_toasts` (Tag 12, „Freyas Toasts“) „Said when he was done“ [wenn !ff_water › Option „"I'm done. Water."“]
  - +1 `ff_toasts` (Tag 12, „Freyas Toasts“) „Said when he was done“ [wenn !ff_water › Option „"I'm done. Water."“]
  - +1 `ff_toasts` (Tag 12, „Freyas Toasts“) „Said when he was done“ [wenn !ff_water › Option „"I'm done. Water."“]
  - +1 `ff_toasts` (Tag 12, „Freyas Toasts“) „Sang the goat song with her“ [wenn !ff_lectured › Option „Sing along.“]
  - +1 `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) „Danced with her by the fire“ [Option „Dance with her.“]
  - … und 30 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- ashton>freya +2 ab Tag 4 „friends“: The only woman who has ever out-flirted him into retreat. He adores her and is slightly afraid.
- brant>freya -3 ab Tag 8 „enemies“: The Commons blonde who made a fool of him. He keeps well away.
- saoirse>freya +2 ab Tag 5 „friends“: Someone else who thinks this sea is warm. Good company at a fire; Saoirse counts her drinks without comment.
- bex>freya -1 ab Tag 7 „rivals“: The first-year from the north runs Militia like a bar fight. Bex wants her on the stream and has been warned to book her before nine.
- camille>freya +2 ab Tag 10 „friends“: Twenty years old and already drinking like her own father. Camille has said so once, kindly, and left the door open.
- odalys>freya +2 ab Tag 2 „friends“: That one drinks her dinner if nobody stops her. Odalys stops her, with a plate.
- josie>freya +2 ab Tag 6 „friends“: She recognizes that kind of drinking. She serves her, waters the third round and sends for the boy in the blanket.
- freya>hedda +1 ab Tag 1 „roommates“: Bungalow 2. Hedda has read her the ingredients of every bottle. Freya drinks them anyway and lets her win the argument.
- freya>trixie +1 ab Tag 1 „roommates“: Bungalow 2. Trixie puts a glass of water by her bunk and tells the bees to hum quietly in the mornings.
- freya>tobias +2 ab Tag 5 „friends“: He turned down a drink because he was 'working', which no man has ever said to her. She flirts with him on principle and he never takes the…
- freya>dmitri +2 ab Tag 5 „friends“: The one on the porch who always knows which bungalow is hers. She trusts him completely and has never asked why he bothers.
- freya>bex -1 ab Tag 7 „rivals“: They play the same deck and both think theirs is the proper build. It has been settled over drinks four times, differently each time.
- freya>josie +2 ab Tag 6 „friends“: The only bartender who has ever cut her off, and the only person who has told her plainly where this road goes.
- freya>saoirse +2 ab Tag 5 „friends“: Cold water and bonfires: she swims out with her at dawn and they share a flask after.
- freya>brant -3 ab Tag 8 „enemies“: He tried it on at a party. She drank him under the table for his gold chain, wore it for a night and handed it back in front of everyone.
- freya>camille +1 ab Tag 10 „owes“: The nurse has seen her at her worst twice, said nothing clever, and sat with her.
- freya>ashton +2 ab Tag 4 „friends“: He offered a rose; she offered him an evening, in plain words; he went scarlet and fled. They get on famously now.
- freya>odalys +2 ab Tag 2 „friends“: Mama's kitchen is the one warm, loud, sober room she likes being in.
- hedda>freya +1 ab Tag 1 „roommates“: Freya drinks too much, eats fish and is impossible to stay angry with. Hedda has stopped trying before noon.
- tobias>freya +2 ab Tag 5 „friends“: Good laugh, hollow legs, no questions. He has carried her home once and locked her door from the outside.
- trixie>freya +1 ab Tag 1 „roommates“: Freya is funny and sad and smells of aniseed. Trixie has asked her straight out which it is today.
- dmitri>freya +2 ab Tag 5 „friends“: He sees her at three in the morning, after the party, and walks her to her door.

Änderungen in Szenen:
- Haltung sammy→freya +1 (Kissed his forehead like a blessing) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- Haltung hedda→freya +1 (Held her when home came up) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Hedda.“ › wenn !tod_asked_hedda && !tod_dar…]
- Haltung tobias→freya +1 (Beat him fairly at arm-wrestling) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Towards Tobias.“ › wenn !tod_asked_tobias && !tod_d…]
- Haltung viktor→freya +1 (She told him her deck first and then did exactly that) — `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“)

### Flags rund um Freya Nordlicht (gesetzt → gelesen)

- `b2_knew_freya` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“)
- `bf_danced_freya` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → nirgends gelesen
- `bf_freya_encore` ← `bf_song` (Tag 5, „Singen am Feuer“) → nirgends gelesen
- `bf_freya_invite` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → `bf_embers` (Tag 5, „Glut“)
- `bf_freya_water` ← `bf_song` (Tag 5, „Singen am Feuer“) → nirgends gelesen
- `bf_walked_freya` ← `bf_embers` (Tag 5, „Glut“) → `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- `chal_freya_no` ← `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) → nirgends gelesen
- `ff_freya_home` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) → Logik in 55-first-friday.js
- `ff_pit_seen_freya` ← `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) → `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“)
- `freya_ask_now` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_blink_freya` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_blink_rowan` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_book_told` ← `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“)
- `freya_declined` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“), `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“), +5
- `freya_door_open` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_eased` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_friends` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“), `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“), +5
- `freya_invited` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `bf_freya_door` (Tag 5, „Mit Freya die Reihe hinauf“)
- `freya_kissed` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“), `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“), `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“), +2
- `freya_lamp_off` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_nathan_secret` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“), `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- `freya_nathan_told` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) → `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“)
- `freya_no_invites` ← `ff_lecture` (Tag 12, „Freya eine Predigt halten“) → nirgends gelesen
- `freya_no_kiss` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `freya_north_doubted` ← `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) → `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“)
- `freya_not_yet` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), Logik in 41-freya-evenings.js
- `freya_open_pub` ← `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“) → `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- `freya_open_secret` ← `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“), `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), +6
- `freya_porch_only` ← `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“) → `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“), Logik in 41-freya-evenings.js
- `freya_reask_final` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), Logik in 41-freya-evenings.js
- `freya_reask_yes` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_reoffered` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_said_t2` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_said_t3` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_said_wicked` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_sea` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → nirgends gelesen
- `freya_slept` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `freya_step_back` (Tag 4–26, „Freya tritt zurück“), +6
- `freya_slow` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_stepped_back` ← `freya_step_back` (Tag 4–26, „Freya tritt zurück“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_tonight` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_v1` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `bf_freya_door` (Tag 5, „Mit Freya die Reihe hinauf“)
- `freya_v2` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `bf_freya_door` (Tag 5, „Mit Freya die Reihe hinauf“)
- `freya_water` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `freya_wicked_scoffed` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“)
- `pl2_freya` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → Freetime freya, Logik in 47-placement-afternoon.js
- `rel_ashton_freya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_freya_dmitri` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_freya_hedda` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_freya_saoirse` ← `ff_talks` (Tag 12, „Gespräche an der Cove“) → nirgends gelesen
- `rel_freya_tobias` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_freya_trixie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `tod_asked_freya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_dared_freya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime freya
- `tod_kissed_freya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime freya
- `tod_named_freya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `tod_pried_freya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime freya

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
