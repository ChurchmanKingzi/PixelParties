---
id: hedda
kind: profile
---

# Hedda Njord — Profil

> Grundlage: Bibel `cast.CAST.hedda` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Hedda ist achtzehn, Erstsemester in Game Design, kommt von den Gannet Isles und ist der lauteste Mensch auf Caldera Key. Sie behandelt die Welt wie eine Versammlung, die noch nicht abgestimmt hat: Petitionen, Flugblätter, Zählungen, ein Megafon an einem Fahrradschlauch. Sie unterstellt jedem zuerst schlechten Willen und rechnet es ihm hoch an, wenn er ehrlich widerspricht, statt sie zu beschwichtigen. Unter dem Lärm steht ein dreizehnjähriges Mädchen an einem roten Strand. Seitdem führt sie Krieg, zuerst gegen die eigene Küche, und hat Angst, dass außer dem Zorn nichts von ihr übrig ist. Was sie wirklich will: dass nichts verletzt werden muss. Und dass jemand ihre Zahlen ernst nimmt, ohne sie dabei „süß“ zu finden.

## Stimme
- **Kundgebungssätze:** kurz, behauptend, mit Zahlen. Rhetorische Fragen, die sie selbst beantwortet. „Full of WHAT? Nobody on this boat can tell me.“ (`meet_hedda`), „Forty-one gulls on the beach behind the row this morning.“ (`talk_hedda_day2`).
- **GROSSBUCHSTABEN für das betonte Wort,** nie für ganze Sätze (außer am Megafon: „ATTENTION, EVERYBODY.“, `tod_night`). Höchstens zwei Wörter je Zeile.
- **Verfahrenswitze:** Sie spricht wie ein Protokoll und merkt es. „That's a net of one, which is a trend.“ (`talk_hedda_week2`), „I'm allowed. It's in the rules. I checked.“ (`talk_hedda_tod`), „I've drafted a motion. It's a sock motion.“ Ein solcher Witz je Gespräch reicht.
- **Der Lautstärkesturz:** Bei Tieren, Zuhause und echtem Lob „the volume drops away“. Dann wird sie leise, kurz, ohne Großbuchstaben: „Things get stepped on. That's all.“ (`talk_hedda_beach`). Dieser Wechsel ist ihr wichtigstes Mittel. Er braucht einen Erzählsatz davor und darf nur einmal je Szene kommen.
- **Volle Namen, wenn sie empört ist:** „Nathan Whisper“, „Ashton Beaumont-Lyle“, „Maud Pengelly“. Bei Freunden Vornamen, bei Mama Odalys „Mama“, widerwillig.
- **Anrede für Rowan:** „Vance“ (Kampagnenton, auch freundlich). „Rowan“ nur, wenn es ernst wird oder sie ihn wegschickt („Go home, Rowan.“, `ff_late`). Ab Trusted auch „Rowan“ in leisen Momenten, aber nie zärtlich verkleinert.
- **Lob kommt bei ihr wütend heraus:** „That's exactly right. I hate that it's right.“ (`werft_hedda_bird`). Ein Dank geht ihr nur mit Vorbehalt über die Lippen („…But thank you. I think.“).
- **Tic (selten):** Sie greift zum Megafon, obwohl man sie längst hört. Höchstens einmal je Szene, in Freetime-Grundszenen meist gar nicht. Ersatz ohne Megafon: Eine Möwe fliegt auf, weil sie zu laut ist.
- **Sagt NIE:** „it's just how things are“ oder „only a …“ (ihre Reizwörter, sie schlägt sie anderen um die Ohren); „sweet“, „cute“, „adorable“ über irgendetwas, das ihr wichtig ist; einen Witz über Veganismus; eine Lüge ins Gesicht (`hedda_x_never_lies`). Sie weicht dann aus („Next question.“, „Rule TWO.“). Sie schreit nie Trixie an und nie ein Tier.

## Dialogproben
- Stranger, Begrüßung: "Vance. You're standing on my chalk line. That's where the stall WAS. Before Pilar."
- Friendly, Begrüßung: "There you are. I saved you a leaflet. Not the good one. You have to earn the good one."
- Friend, Begrüßung (Morgen, leise): "Shh. Don't come round that side, you'll lift them. Sit. Count the left half. Out loud is fine, quietly."
- Trusted, Begrüßung: "You. Good. I need somebody to tell me I'm wrong, and you're the only one who does it properly."
- Ärger: "No. NO. You don't get to call it a phase. Phases are for the moon, and I checked the moon."
- Verlegenheit: "I wasn't crying. I was counting with my face. It's a technique."
- Freude: "A TERN. On the drain pipe. The drain pipe they said nothing would ever stand on. I'm putting it in the minutes."
- Über ihr Deck: "Every card in my forest is there to keep something standing. If a card only works by killing, it isn't in the box. It's in the bin."
- Über Rowans Deck: "Your deck hits things until they stop. I'm not saying it's wrong. I'm saying I've written it down."
- Nach einer Niederlage: "You won. Fairly. I hate fairly. It's the only kind I'll accept."
- Wenn Rowan von der Flan weiß (`hedda_9`), ab Trusted, allein: "If you say the word 'flan' in daylight, I will picket you. In capitals."
- Wenn Rowan weiß, dass der Vater schreibt (`hedda_x_dad_writes`), ab Trusted: "Another one came. It's on the windowsill with the others. I haven't decided anything. Don't ask me what I've decided."

## Geheimnisse
- **Der rote Strand (tief, `hedda_secret`).** Treibjagd auf Wale, als sie dreizehn war, das Meer bis zu den Knien rot. **Nicht in Akt 1 erzählen.** Rowan hört in Akt 1 höchstens die Oberfläche: Fischerfamilie, vier Boote, seit zwei Jahren nicht zu Hause (`hedda_7`, `talk_hedda_town`/`tod_night`), der Vater schreibt (`hedda_x_dad_writes`, `tod_night`). Den Strand selbst erzählt sie frühestens beim Bibel-Ereignis `hedda_e4`/`hedda_e5`, nüchtern und ohne Publikum. Wer es weiß: niemand auf der Insel. Freya ahnt „home“ als wunden Punkt (Arm um die Schultern, `tod_night`).
- **Die Flan (`hedda_9`), Absicht (entschieden, Spielgestalter 9.12.2026):** Dass sie es am Truth-or-Dare-Feuer erzählt, ist **gewollt**, kein Widerspruch zur Bibel-Angabe „Commons kitchen at Night, once she trusts you“. Durch `tod_night` (Wahrheitsfrage) ist sie halböffentlich: Der ganze Kreis hat es gehört, Freya hat gejohlt. Das Geheimnis ist also nicht *dass*, sondern *wie oft* und *warum*. Mama Odalys weiß es sicher (sie stellt die Form hin), sagt aber nichts. Freetime darf die Flan nur über `KNOWS(s, "hedda_9")` und nie vor Dritten erwähnen.
- **Die Briefe (Vorschlag: `hedda_x_letters_count`, neu).** Sie hat jeden Brief des Vaters geöffnet und keinen beantwortet. Sie stehen auf dem Fensterbrett neben dem Lavendel. Ab Trusted, wenn `hedda_x_dad_writes` bekannt ist und `!tod_pried_hedda` gilt, frühestens Woche 3.
- **Der Trockenfisch (Vorschlag: `hedda_x_dried_fish`, neu, tief).** Das Paket der Mutter liegt ungeöffnet unter dem Bett, Trixie hat es einmal für Torf gehalten. Erst ab Trusted, Woche 4, nur wenn die Briefe schon erzählt sind. In Akt 1 ist das die tiefste Stufe; den Strand gibt es erst später.
- **Maud (Vorschlag: `hedda_x_maud_notes`, neu).** Sie und Maud Pengelly legen sich Zettel ins Vogelversteck am Spit und sind sich nie begegnet. Hedda würde nie sagen, dass Maud ihr Vorbild ist. Ab Friend; `werft_hedda_bird` zeigt schon, wie empfindlich sie da ist.

## Wünsche und Ängste
- **Will (Akt 1, greifbar):** dass eine Petition einmal durchgeht. Dass der Rat ihre Möwenzahlen liest. Dass jemand morgens freiwillig mitzählt. Ein Spiel, in dem nichts sterben muss, um zu gewinnen (Bibel `hedda_e5`; in Woche 3 über Wren als Designaufgabe, Vorschlag `hedda_x_no_kill_game`).
- **Will (tief):** nach Hause gehen können, ohne zu verraten, was sie am Strand gesehen hat (`hedda_want`). In Akt 1 nur als Ausweichen sichtbar.
- **Fürchtet:** grausam zu sein, nur noch Zorn zu sein (`hedda_fear`). Darum trifft sie „You should relax more, it suits you better than the shouting“ (`talk_hedda_tod`) so. Außerdem fürchtet sie, belächelt zu werden („humored“, „sweet“), und dass etwas verschwindet, ohne dass es jemand gezählt hat.
- **Fürchtet nicht:** Autoritäten, Lautstärke, Streit, Nachtwachen.

## Stärken und Schwächen
- **Stärken:** zählt genau und gibt nie auf (41/38/212, Schwimmer zweimal gezählt in `ff_pit`). Kennt Vögel und Pflanzen beim Namen. Kocht Gemüse gut. Gesteht einen Punkt ein, wenn er gut ist (Änderung „in capitals“, `meet_hedda`). Ist eine verlässliche Mitbewohnerin: Wasser für Freya, die Tür in `ff_late`. Kann eine Pinne führen (Bibel Saoirse, von den Booten der Kindheit; neu als Detail `hedda_x_tiller`, ab Friend).
- **Schwächen:** unterstellt schlechten Willen. Kippt im Duell, sobald eine Karte grausam aussieht (Bibel `duel.tilt`), dann streitet sie mit dem Spieler statt mit dem Brett. Unfähig, einen Tag freizunehmen. Moralisch absolut gegenüber Fremden und nachsichtig gegenüber Freya, was sie selbst nicht erklären kann. Isst heimlich Flan und hält das für Charakterschwäche. Duell-Skill 3: solide, langsam, stur.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Rowan ist eine Unterschrift oder keine. Sie spricht ihn im Kampagnenton an, gibt Flugblätter, nennt Zahlen. Themen: Petition der Woche, Möwen als Statistik, Rangliste, Clubs. Optionen für Rowan: unterschreiben, lesen, ehrlich widersprechen; Fallen sind „sweet“, „only a …“ und Beschwichtigen.
- **Friendly (26–50):** Sie sucht ihn auf, um mit ihm zu streiten, und hebt ihm ein Flugblatt auf (Bibel `flirt`). Sie bietet unspektakuläre Arbeit an: Transparent malen, den Zettel aufhängen, das Lineal halten. Themen: die Zahlen hinter den Zahlen (warum 38), Mama Odalys' Extratopf, Rafa „provisionally“. Neue Optionen: ihr einen Punkt abringen, freiwillig mitarbeiten.
- **Friend (51–75):** Sie lädt ihn zur Morgenzählung ein (Bibel `hedda_e2`), leise, halb sieben. Sie spricht über Maud (Zettel), über Hattie und die Krähen, über ihr Deck und die Karten, die sie aussortiert hat (`hedda_6`). Den Lautstärkesturz gibt es öfter und ohne Tier als Anlass. Optionen: zählen, ohne zu reden; ein Tier retten, ohne es ihr zu sagen (sie erfährt es selbst); sie bei einer Niederlage auf dem Brett nicht trösten.
- **Trusted (76–100):** Sie sagt Rowan, dass sie ihm vertraut, und zwar wütend. Ab Woche 3 erzählt sie von den Briefen (`hedda_x_letters_count`), in Woche 4 vom Trockenfisch (`hedda_x_dried_fish`). Sie fragt ihn um seine ehrliche Meinung über sich selbst („Am I cruel?“, nur einmal, nur nüchtern, nur allein). Rowan bekommt Optionen, die nichts versprechen und nicht trösten: „You're angry. That's not the same thing.“ Kein Romantik-Gate: Sie ist `romance: false` (`romanceLater: true`); in Akt 1 keine Annäherung.

## Wissenstore
- **`hedda_9` (Flan):** *Weiß Rowan es,* darf sie es allein und ab Friend trocken andeuten („Don't look at the fridge.“). Bei `ff`/Partys nie. Hat er sich in `tod_night` darüber lustig gemacht (AFF −2 „Made fun of the cause“), bleibt sie bis Friend eisig bei Essensthemen. *Weiß er es nicht,* kommt die Flan nicht vor. Die Nacht in der Küche (Bibel `hedda_e4`) bleibt für später.
- **`hedda_7` und `hedda_x_dad_writes` (Zuhause):** *Weiß Rowan beides* und gilt `!tod_pried_hedda`, darf sie ab Trusted, frühestens Woche 3, die Briefe nennen. *Gilt `tod_pried_hedda`* (er hat nachgebohrt), lehnt sie jedes Heimat-Thema bis Friend kurz ab („Rule two still stands.“). Ab Friend kann Rowan sich entschuldigen (Vorschlag: Option, AFF +2, setzt `hedda_x_rule_two_kept`). *Weiß er nur `hedda_7`,* bleibt es bei Booten und Möwen; die Briefe tauchen nicht auf.
- **`hedda_5` (Zählungen):** *Weiß er es,* fragt sie ihn ab Friendly nach seiner Zahl, wenn er morgens am Strand war, und lädt ihn ab Friend ein. *Weiß er es nicht,* erklärt sie die Zählung von vorn. Die Zahl nennt sie immer, das Notizbuch zeigt sie erst ab Friendly.
- **`hedda_signed` / `hedda_leaflet_read` (Ernst genommen):** *Hat er unterschrieben und gelesen,* zitiert sie „line twenty-seven“ bzw. seine Einwände als Präzedenzfall. *Hat er nie unterschrieben,* bleibt „the line's still open“ ihr Running Gag bis Friendly. Danach nicht mehr: Ein Nein, das hält, respektiert sie.
- **`ff_door_fail` (die Tür, Tag 12):** *Gesetzt:* Von Tag 13 bis 15 ist sie zu Rowan nur höflich-kalt („Vance.“ und eine Zahl). Ab Tag 16 spricht sie es genau einmal an („You carried her, so you knew.“), dann ist es erledigt, wenn er es nicht wegerklärt. *Nicht gesetzt, aber `bf_embers`-Heimbringen:* Sie verbündet sich mit ihm in Sachen Freya („You're on water duty. Unofficially.“). *`ff_door_hedda` (dieselbe Tür, aber Rowan hat schon mit Freya geschlafen):* Sie hält ihn auf („Not tonight. … Not like this. She won't remember saying yes.“), sagt es außer Freya niemandem (sie lügt nicht, aber sie trägt es nicht herum). Hat er eingesehen oder ihr mit den Stiefeln geholfen, ist es für sie erledigt; einmal, knapp, darf sie es als Zahl verbuchen („One door. One turn-round. I wrote down both.“). Nach `ff_door_argued` („First time, tenth time. It doesn't count if she can't count it.“) ist sie ein paar Tage kurz angebunden, ohne die kalte Fassung oben.

## Kontinuität
- **Tag 1, `meet_hedda` (Fähre, Seitendeck):** Petition ASK WHAT'S IN THE POT; Hedda ist Zeile eins, Rowan Zeile 27 (nur wenn `hedda_signed`). Mögliche Änderung „in capitals“ statt „legibly“. „Full board. Full of WHAT?“ Möwen über Rowans Schulter; der Lavendeltopf. Toast ist „innocent“, Butter „we'll get to butter“. Nathan hat zweimal unterschrieben, eine Zeile ist durchgestrichen.
- **Tag 1, `row_b2`:** Veranda von Bungalow 2 mit Transparenten, Megafon, Lavendel und einer Wasserschale für Möwen. Die Wurst-Frage (vier Seiten Flugblatt). `hedda_sausage_joke` (−2) setzt den Ton. Trixies Biene: „I did NOT. It was the paint.“
- **Tag 1, `pl_r1_opponents`/`pl_r2_opponents`, `talk_hedda_post_placement`:** ABOLISH ROUND THREE am Laternenpfahl; „Pre-Winners' Final“/„Not-Winners' Final“; Thanas „reasonable voice“ (eine Akte dazu). Aufteilung der Veranda: Freya Flaschen, Trixie Bienen, Hedda das Geländer.
- **Tag 1, `talk_hedda_evening1`:** Transparent COMMONS LANE, NOT THE DRAIN. „The rice was good. I'm on record.“ Rowan malt die Buchstaben, sie den Rand mit wütenden Möwen. Zählung um halb sieben hinter der Reihe.
- **Tag 2 (`talk_hedda_day2`, `or_lunch_tables`):** 41 Möwen. Notizbuch mit Spalten GULLS, TERNS, THE BROWN ONE. Lilia Mann ist Nummer eins; Hedda protestiert gegen die Schrift auf dem Brett, nicht gegen die Arithmetik. Möwen bleiben jahrelang beim selben Partner.
- **Tag 3, `talk_hedda_classes`/`club_fair`:** Ashdown auf der Liste vernünftiger Erwachsener, die Krankenschwester „provisionally“, Mama unter Protest. Stand ohne Genehmigung, zweimal von Pilar verschoben, Kreidelinien. Gärtnerclub (sie, Trixie, ein Mann mit Ölkanne), Judge Circle montags 19:00, Seminar Room 2B.
- **Tag 3, `tod_night`:** entweder Flan („I had two.“, `hedda_9`, `hedda_x_never_lies`) oder „Two years. My dad writes. I don't.“ (`hedda_x_dad_writes`; „Rule TWO“ bei Nachbohren = `tod_pried_hedda`) oder Megafon-Dare „Look up.“ bzw. Kuss für Tobias (Bacon). Maisie hat ihr quietschendes Megafon repariert. Wasser für Freya seit neun Uhr bereit (`hedda_x_minds_freya`). Am Tag danach: Ashton isst Kippers, Streit bis eins (`talk_hedda_tod`).
- **Tag 5 (Bonfire):** die saubere Grillstelle (Mais, Paprika, Zucchini), drei Stunden bewacht. Rafas Tablett („what I eat FIRST“, `hedda_x_rafa_tray`). Muschelrunde: „That is NOT TRUE“ gegen Rowans Lügengeschichte (`bf_shell_lie`). Heimbringen von Freya (`bf_embers`): Hedda zählt die Gläser.
- **Tag 6–7:** 38 Möwen (Rauch), 212 am Kai von Port Mulligan, „Four boats“ off the Gannet Isles (`talk_hedda_town`); nie zum Spaß angeln. Krabbe am Beach Day, die Nathan fast zertreten hätte; „Everything's only something.“
- **Woche 2:** Wochenblatt +4/−3, „net of one“. Möwen −9 seit dem Bonfire, Formular des Rats mit Rückseite. Petition gegen die Boardwalk-Lampen wegen der Motten (Trixie). „I share a WALL with Freya“ (bei `freya_open_secret`). Die Moth-Lampe auf der Veranda (`freya_evening`): 40 Motten.
- **Tag 12 (First Friday):** Sie zählt die Schwimmer hinaus und zurück, Becher (19 und ein Marmeladenglas), geht um halb elf ins Bett, Trixie hat dann die Aufsicht. „Thank you for being one fewer.“ In `ff_late` sagt sie an der Tür „No.“ und „Go home, Rowan.“ (−3, `ff_door_fail`); mit `freya_slept` stattdessen „Not tonight.“, „I wrote you down with the gulls.“, „In the morning she'll ask me what happened, and I don't lie.“ (`ff_door_hedda`; −1, mit Stiefel-Hilfe 0, mit Widerspruch −3 und `ff_door_argued`).
- **Ohne Tag, `werft_hedda_bird`:** Spoon-billed Sandpiper (Chukotka). „The first bird in this book I didn't see myself.“ Mauds Geheimnis darf man ihr nicht weitererzählen.
- **Running Gags:** die offene Zeile; „I checked“; Motionen über Kleinkram (Socken, Schrift); Möwen, die bei ihrer Lautstärke auffliegen; die „list of reasonable adults“, die sehr langsam wächst.
- **Feste Zahlen:** 41 (Tag 2), 38 (Tag 6), 212 (Kai), −9 (nach dem Bonfire), Zeile 27, vier Boote, zwei Jahre.
- **Flags, auf die Text reagieren MUSS:** `hedda_signed`, `hedda_leaflet_read`, `hedda_sausage_joke`, `tod_asked_hedda`/`tod_dared_hedda`/`tod_pried_hedda`, `ff_door_fail`, `ff_door_hedda`/`ff_door_argued`, `ws_hedda_spoonbill`, `freya_open_secret`.
- **Ungelesene Flags (für spätere Szenen):** `chal_hedda_no` (Rowan hat ihr Duell abgelehnt), `hedda_bet_lost`, `pl_hedda_signed`, `rel_freya_hedda`, `rel_hedda_trixie`, `t8_bram_hedda`, `t8_hob_hedda`, `rc_ask_hedda`, `ff_counted` (sein Angebot mitzuzählen), `bf_shell_lie` (in ihrer Freetime).
- **Akt-1-Grenzen:** Möwenzahlen schwanken aus natürlichen Gründen (Rauch, Wetter, Sturmwarnung). Kein „None today“, kein Verschwinden der Vögel vor Tag 27 (Bibel `hedda_e3`), keine Andeutung von Besucher oder Komet.

## Beziehungen
- **Freya:** Mitbewohnerin. Hedda liest ihr die Zutaten jeder Flasche vor, hält Wasser bereit und zählt die Gläser. Sie ist die Einzige, die ihr gegenüber nachsichtig ist, und nennt das „a good roommate“, nicht Freundschaft (`ff_talks`). Wer Freya betrunken ausnutzt, ist für sie erledigt, bis er es versteht.
- **Trixie:** Die Einzige, die Hedda nie angeschrieen hat (wegen des Bienenhotels). Gärtnerclub zu zweit. Hedda nimmt Trixies Wissen als Quelle („Trixie says so, and Trixie would know“). Sie verteidigt Trixie, als wäre sie die Ältere.
- **Mama Odalys:** Hedda hat ihre Küche am zweiten Tag öffentlich angeprangert. Mama hat seitdem einen eigenen Topf für sie und streitet nie zurück. Das macht Hedda rasend und hält sie auf der Liste („under protest“).
- **Rafa:** Rivale ab Tag 6. „Acceptable“ ist das höchste Lob, das er bekommt; er kommt trotzdem wieder.
- **Ashton:** Streitpartner mit Respekt (Kippers). „He argues properly. I hate that.“
- **Nathan:** zweimal unterschrieben, laut beim Feiern, beinahe auf die Krabbe getreten. Hedda hat Haltung −; er merkt es nicht.
- **Maisie:** hat das Megafon repariert (+1). Hedda ist ihr etwas schuldig und weiß nicht, wie man das bezahlt.
- **Tobias:** Speck jeden Morgen, ins Gesicht gesagt. Sie hat ihn auf beiden Listen.
- **Pilar, Sebastian, Octavia (ab Tag 14), Vicar:** Autoritäten, die sie zählt („moved on from three pitches“). Octavia lehnt ihre Petitionen wegen Formfehlern ab, Teobalt (ab Tag 10) macht sie lesbar.
- **Baylee (ab Tag 12):** Sie wollte einen Milchbauern anschreien und fand einen Mann, der Möwen Namen gibt. Ab Woche 2 zählen sie manchmal zusammen. Wren ist ab Tag 15 ihre Mentorin für das Spiel ohne Töten. Keoni hat ihr einen Pappkegel gebaut, der das Megafon aufs Meer richtet.
- **Maud, Hattie:** Vorbilder bzw. Verbündete außerhalb der Akademie (Zettel im Versteck, Krähen auf Tuttles Hof). Abel landet Fisch; zweimal hat sie am Fähranleger protestiert.
- **Eberhart (Akt-1-Plan „Hook-Up Haunting“, nur Bibel):** Nach dem rosa Licht in der Nacht von Tag 2 auf 3 ist er hoffnungslos in sie verliebt; sie ist nicht amüsiert und reagiert mit Verfahren („I've asked him to put it in writing. He did. It rhymes.“). Im Code fehlt das bisher. Freetime greift es erst auf, wenn eine Spine-Szene es eingeführt hat, und bleibt dabei Komödie ohne Erklärung.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 18 J. · **weiblich (she/her)** · GD · commons B2 · Deck „Elven Vanguard (Elven)“ · nicht romanceable

### Auftritte in erzählten Szenen (32)

- Tag 1 08:00 · `meet_hedda` (character/optional, 67 Zeilen) — Auf dem schmalen Steuerbord-Seitendeck versperrt eine winzige Grünhaarige mit Blumenkranz, Megafon und Lavendeltopf Rowan den Weg und hält ihm ihre Petition hi…
- Tag 1 11:00 · `row_b2` (character/optional, 43 Zeilen) — Auf der Bungalow-Reihe kommt Rowan an der Veranda von Bungalow 2 vorbei, einem kleinen Kriegsschauplatz aus Bannern, Megafon und Lavendel: Hedda malt ein Prote…
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 6 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:29 · `placement_r2` (spine/mandatory, 3 Zeilen) — Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, …
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 7 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 15:13 · `placement_r3` (spine/mandatory, 3 Zeilen) — Die letzte Runde: elf Schritte von der Tür zum Stuhl. Rowans Gegnerin oder Gegner kommt aus der Commons-Reihe oder deren Umfeld (Nathan, Baylee, Leona, Dmitri,…
- Tag 2 11:00 · `or_tour_stations` (spine/mandatory, 3 Zeilen) — Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde en…
- Tag 2 12:30 · `or_lunch_tables` (spine/branch, 4 Zeilen) — Je nach Tischwahl erlebt Rowan beim Mittag eine kleine Szene. Bei Nathan geht es um Tavita und Eds Umbra-Plan. Bei den Bungalows legt Hedda eine Petition gegen…
- Tag 2–26 22:00 · `freya_evening` (side/optional, 13 Zeilen) — Ab Tag 2 kann Rowan Freya jeden Abend ab 22:00 auf der Veranda bzw. den Hinterstufen von Bungalow 2 besuchen (ein Besuch pro Abend; am Truth-or-Dare-Abend, Tag…
- Tag 3 21:45 · `tod_night` (side/mandatory, 29 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 7–26 18:00 · `freya_public` (side/optional, 3 Zeilen) — Beim Commons-Abendessen an Mamas langem Tisch sitzt Freya Rowan gegenüber und lobt vor allen seine Handgelenke. Rowan spielt mit, lenkt auf Mamas Eintopf ab od…
- Tag 12 19:30 · `ff_pit` (character/optional, 4 Zeilen) — Am gewöhnlichen Freitagsfeuer der Commons-Pit (19:30–20:25) stehen Freyas „Staff“: Freya hakt mit Heddas Klemmbrett Becher ab (und nennt, nüchtern, auf Nachfra…
- Tag 12 20:25 · `ff_talks` (character/optional, 7 Zeilen) — An der Cove kann Rowan sieben Figuren ansprechen: Freya (vor dem Trinken oder schon laut), Trixie am leuchtenden Wasser, Hedda mit dem Wasserkrug, die Rettungs…
- Tag 12 22:50 · `ff_late` (side/skippable, 9 Zeilen) — Die Party dünnt aus: Cas (und ggf. Sammy) gehen, Freya tanzt barfuß am Feuer, Rowan sitzt mit Saoirse, Trixie oder Sunny, bis gegen eins Freyas Glanz plötzlich…
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `ferry_docks`, `pl_r1_watch`, `pl_r3_opponents`, `supper_call`, `day2_morning`, `day2_walk`, `or_hall`, `or_tour_commons_talks`, `rl_teammates`, `bf_wood`, `bf_crowd`, `bf_song`, `bf_shell`, `bf_round`, `freya_night`, `freya_open`, `ff_swim`

### Kennenlernen (`met_hedda`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Hedda Njord **nie wieder vor**.
- Möglich auch in: `placement_r2` (Tag 1, „Placement Runde 2“), `placement_r3` (Tag 1, „Placement Runde 3“), `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“), `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Freetime hedda

### Was Rowan über Hedda Njord erfahren kann (58 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `hedda_habit` [habit] reaching for the megaphone when she is already perfectly audible — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the middle of …]
- `hedda_x_anime` [hobby] She calls Princess Mononoke a documentary and Delicious in Dungeon a crime against monsters. — *möglich*: Freetime bex [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] › wenn !!s.vars && s…]
- `hedda_x_clubs` [hobby] She joined the gardening club (with Trixie) and the Judge Circle, so she knows the rules before she breaks them. — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)]]
- `hedda_x_cordial` [habit] On nights out she drinks cordial, not alcohol. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `hedda_x_counts_twice` [habit] She counts everything twice. — *möglich*: `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]; `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) [wenn nicht !!ff_pit_seen_hedda]; `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) [Option „Stay dry by the fire.“]
- `hedda_x_dad_writes` [family, tief] Her father writes to her; she does not write back, and will not say why. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › wenn nicht…]
- `hedda_x_dorm` [history] She lives in Bungalow 2 in the Commons, with Freya and Trixie. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn…]; Freetime hedda [wenn !s.flags["met_" + id]]; Freetime freya [wenn nicht !!s.flags[SEEN(id, e)]]; +2
- `hedda_x_hates_attacking` [skill] She plays her forest deck a turn too slowly because she hates to attack. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_dared_ashton › wenn $t…]
- `hedda_x_keeps_petitions` [habit] She keeps every petition; somebody has to. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"What happens to the petitions?"“]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Does anyone read these?"“]
- `hedda_x_minds_freya` [relation] She counts Freya's glasses and makes her drink a glass of water for each one. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › wenn $tod_…]; `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“); `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_hedda]
- `hedda_x_moth_guard` [habit] She goes along on Trixie's moth nights to make sure nobody treads on the moths. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn…]
- `hedda_x_moth_lamps` [plan] Her petition in the second week is against the boardwalk lamps that burn all night and drive the moths mad. — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 8 && s.minutes < 465 ›…]
- `hedda_x_no_page` [habit] She keeps a separate page of everybody who said no, so that she can go back to them. — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]
- `hedda_x_pot_petition` [plan] She is campaigning for every kitchen on the island to post what is in each dish: 'Ask what's in the pot'. — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht …]
- `hedda_x_rafa_tray` [relation] At the Bonfire Mixer Rafa, the boy from Rare Hall in the chef's bandana, brought her a whole tray and asked what she eats first, which nobody ever asks. — *möglich*: `bf_song` (Tag 5, „Singen am Feuer“); Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)]]
- `hedda_x_reasonable_adults` [habit] She keeps a short list of 'reasonable adults': Professor Ashdown, the nurse provisionally, and Mama, under protest. — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 5 && s.minutes >= 1080…]
- `hedda_1` [trait] She carries a megaphone and uses it at breakfast. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]; +4
- `hedda_2` [trait] She eats nothing from an animal and regards people who do as morally lost, at least until proven otherwise. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen › Option „"Is the sausage a witness, or a defendant?"“]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn…]; +4
- `hedda_3` [trait] There are protest banners drying on the porch rail of her bungalow most days. — *möglich*: `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn…]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht !SUPPED(s)]; Freetime teobalt [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `hedda_4` [trait] She starts a new petition roughly every week and actually collects the signatures. — **sicher**: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the middle of …]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn…]; +9
- `hedda_5` [trait] She counts the birds on the island every morning and keeps the figures in a notebook. — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]; `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn…]; `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“); `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) [wenn nicht !!ff_pit_seen_hedda]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht !SUPPED(s) › Option „"What's wro…]; +4
- `hedda_6` [trait] Her deck is a forest that defends itself, and she will not add a card she thinks is cruel. — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_…]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht …]
- `hedda_7` [trait] She grew up on the Gannet Isles in a family of fishermen, and has not been home in two years. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › wenn nicht…]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Njord. Is that a fishing name?"“ ›…]
- `hedda_8` [trait] She cries at injured animals, privately and furiously. — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen › wenn trixie_ferry_belinda]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 7 && s.minutes < 840]
- `hedda_9` [trait] There is one dish of Mama Odalys's that she eats in secret, late at night, and it is not on any of her leaflets. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › wenn nicht…]
- `hedda_x_megaphone_size` [trait] She is tiny, and uses the megaphone to be 'the right size' in a crowd. — *möglich*: `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]
- `hedda_x_never_lies` [trait] She has never once told a lie to anybody's face. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › wenn nicht…]
- `hedda_x_clean_grill` [event] She fought for one clean grill, never touched by meat, at the Bonfire Mixer, and guarded it herself. — *möglich*: `bf_wood` (Tag 5, „Holz für das Feuer“); Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 5 && s.minutes >= 1080…]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn s.day === 5 && s.minutes >= 1080]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „"One clean grill?"“]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn s.day === 5 && s.minutes >= 1140 && s.…]
- `hedda_x_counts_cups` [event] At Freya's First Friday she counted the cups and every swimmer out and back, twice, and went to bed at half past ten for the gulls. — *möglich*: `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) [wenn nicht !!ff_pit_seen_hedda]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_hedda]
- `hedda_x_fair_stall` [event] Her unapproved stall at the Club Fair was moved twice by the council; she moved it back once and called it a dialogue. — *möglich*: Freetime freya [wenn nicht !!s.flags[SEEN(id, e)]]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)]]; Freetime trixie [wenn nicht !!s.flags[SEEN(id, e)]]
- `hedda_x_petition_nathan` [event] On placement day she started a petition against shouting in the domes, aimed at Nathan Whisper. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_nathan]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_hedda_seen]; Freetime pippa [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" + id]]
- `hedda_x_placement` [event] She won at most one of her three placement games. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn Y3(s) === "hedda"]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn !WON(id)(s) && !LOST(id)(s)]
- `hedda_x_placement_r1` [event] She lost to Nathan in her first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_nathan]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn X2(s) !== "hedda"]
- `hedda_x_placement_r2` [event] She lost to Livvie in her second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn X2(s) !== "hedda"]
- `hedda_x_slept_outside` [event] She has slept outside more than once so that Freya could have the bungalow, 'for moths', she says. — *möglich*: `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- `hedda_x_week1` [event] On the first weekly sheet she was up four places and down three: a net of one, which she calls a trend. — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 8 && s.minutes < 465]
- `hedda_x_lamp_moths` [opinion] She has counted the moths the Bungalow 2 porch lamp kills, forty a night, and wants it off. — *möglich*: `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn…]
- `hedda_x_sorting` [opinion] She is not against sorting players; she is against pretending it isn't sorting. — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „"What's wrong with round three?"“]
- `hedda_want` [want, tief] A world where nothing has to be hurt — and to be able to go home without betraying that. — **offen**
- `hedda_fear` [fear, tief] That she is the cruel one: that the anger is all she is. — **offen**
- `hedda_like_1` [like] Signing the petition and meaning it — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „"I'll sign anything that gets me past."“]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „Take the pen and sign it.“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_…]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_hedda_seen › Option „Sign it.“]
- `hedda_like_2` [like] Honest disagreement that stays in the room — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „"'Legibly.' Who decides what counts as legible?"“]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen › Option „Take the leaflet and read it.“]
- `hedda_like_3` [like] Care for an animal, shown not announced — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_…]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht …]
- `hedda_like_4` [like] Changing your mind for a reason — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „"What's wrong with round three?"“ ›…]
- `hedda_like_5` [like] Help painting banners — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht !SUPPED(s) › Option „"Need a han…]
- `hedda_like_6` [like] Being asked about the birds — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.minutes < 465 › Option „"Can I…]
- `hedda_like_7` [like] Vegetable dishes cooked with respect — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht !SUPPED(s) › Option „"Was the st…]
- `hedda_like_8` [like] Courage in public — **offen**
- `hedda_x_lavender` [like] She carries a pot of lavender that has been moved across three windowsills, and has promised it the island is the last. — *möglich*: `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]
- `hedda_dislike_1` [dislike] Meat eaten in front of her — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „Fetch a sausage from the next grill…]
- `hedda_dislike_2` [dislike] 'It's just how things are' — *möglich*: `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) [Option „"It's a party, Hedda."“]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „"What's wrong with round three?"“ ›…]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „"It's just how the board works, isn…]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Maybe let him have his kippers? It…]
- `hedda_dislike_3` [dislike] Being called shrill or cute — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.minutes < 465 › Option „"Can I…]
- `hedda_dislike_4` [dislike] Jokes about veganism — *möglich*: `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen › Option „"Is the sausage a witness, or a defendant?"“]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 5 && s.minutes >= 1080…]
- `hedda_dislike_5` [dislike] Indifference — *möglich*: Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht !SUPPED(s) › Option „"It's a dra…]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 7 && s.minutes < 840 ›…]
- `hedda_dislike_6` [dislike] Fishing as sport — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › wenn nicht…]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „"There's a sign for fishing trips o…]
- `hedda_dislike_7` [dislike] Being humored — *möglich*: `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_hedda › Option „"Lighten up, it's Friday."“]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 5 && s.minutes >= 1080…]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 8 && s.minutes < 465 ›…]
- `hedda_secret` [secret, tief] Hedda Njord comes from the Gannet Isles, from five generations of fishermen. At thirteen she stood on a beach and watched her father and uncles take part in a whale drive — the sea red to the knees — and something in her closed like a door. She has been at war with the world ever since, beginning with her own kitchen. She left at sixteen for a school on the mainland and has not been home; her father writes; she does not answer; her mother sends dried fish she cannot bring herself either to eat or to throw away. The militancy is grief in armor. She is loud because she was once a child nobody listened to on a beach, and she has divided the world into people who hurt things and people who stop them because any other map is unbearable. Contradiction: the most uncompromising person in the year is hungry to be proved wrong about people, and is — one enemy at a time, with terrible reluctance. Mama Odalys, whom she denounced on Day 2, keeps a separate pot for her without a word and has never once argued back. Baylee Halvorsen turned out to be a dairy farmer who names seagulls. Rafa Okonjo answered her leaflet by cooking her something. And at night, when the kitchen is empty, she eats Mama's flan, which is made of eggs and milk, and hates herself and has another spoonful.
She is a Game Design student for a reason: she wants to make a game in which nothing has to be killed to win. Her Elven deck is the nearest existing thing.
Plot: she is the island's best naturalist by accident. She counts birds. She is therefore the first person to have NUMBERS for what happens after Day 27 — forty gulls on the Commons roofs, then thirty, then none within the week; the cats; the geckos — and she makes a public cause of it ('WHERE ARE THE BIRDS?', megaphone, quad) weeks before anyone wants to hear. She borrows a boat and finds them all on Gull Rock, silent, facing the row, and for once has nothing to shout. She feuds openly with anyone, which is exactly the opening the thing {H=@near?on the steps of|in} bungalow 7 looks for: a conflict offered. Default, it finds her interesting and does not challenge her ('She is in conflict with everyone. That cannot be the kind you mean'); but if she decides IT is what frightened the animals she will say so to its face, by name, in front of people. Her route is hard-won: she has to stop treating Rowan as a case to be argued. — **offen**
- `hedda_deck` [deck] Plays Elven Vanguard (Elven). — *möglich*: `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn X2(s) === "hedda" && !R2W(s)]

### Was Hedda Njord über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_hedda_seen › Option „"He's my roommate."“]
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `rowan_deck` Plays Gather That Storm!. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry…]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_x_signed_pot_petition` He signed Hedda's 'Ask what's in the pot' petition. — `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „Take the pen and sign it.“]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „"'Legibly.' Who decides what counts as…]; `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn met_hedda › Option „"Give me the pen. I've thought about it."“ ›…]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && …]; +1
- `rowan_x_eats_cheap` He lives mostly on toast and whatever is cheap and still there at midnight. — `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „"Toast, mostly. Whatever's cheap and s…]
- `rowan_x_eats_meat` He eats meat sometimes. — `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › Option „"Meat, sometimes. I'd rather you heard…]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › Option „Fetch a sausage from the …]
- `rowan_x_no_place_own` He has never had a place of his own to keep anything in. — `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry…]
- `rowan_x_photographed_pippa` He took Pippa's own photograph with her camera as the island arrived. — `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]
- `freya_x_flirting_rowan` She flirts openly with Rowan on her step in the evenings, in front of anyone. — `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „Take the coffee and stay.“]; `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „Find your shoes, and slip out before Hedda finishes.“]; `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [wenn TOD_FS(s) && freya_open_secret]; +2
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
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › wen…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_signed_hedda_petition` He signed Hedda's petition during the placements. — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_hedda_seen › Option „Sign it.“]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „Sign whatever she's holding.“ › wenn !pl_hedda_signed2]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_walked_freya` After the Bonfire Mixer he helped Hedda and Trixie get Freya home to bungalow 2, and didn't try anything. — `bf_embers` (Tag 5, „Glut“) [Option „Help Hedda and Trixie get Freya home.“ › wenn !(s.flags || {}…]
- `rowan_x_ff_lectured` He lectured Freya about her drinking. — `ff_lecture` (Tag 12, „Freya eine Predigt halten“) [wenn !ff_dawn_done]
- `rowan_x_ff_swam_out` At Freya's night swim he swam out past the rocks in the dark, and Sunny fetched him back. — `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) [wenn nicht s.vars.ff_voice === "freya"]
- `rowan_x_ff_door` After Freya's First Friday he let her pull him into bungalow 2 while she was blind drunk; Hedda stopped him a… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_ff_door_hedda` After Freya's First Friday he let her, blind drunk, pull him toward her bunk, although they had slept togethe… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_ff_door_argued` When Hedda stopped him at Freya's door after the First Friday, he argued that it would not have been the firs… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)]]; Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.minutes < 465]
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 7 && s.minut…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("hedda", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (90):
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]
  - +1 `placement_r2` (Tag 1, „Placement Runde 2“) „A proper game“ [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht …]
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]
  - +1 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Asked to read it first“ [wenn nicht met_hedda › Option „"What would I be signing?"“]
  - -1 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Offered an empty signature“ [wenn nicht met_hedda › Option „"I'll sign anything that gets me past."“]
  - +3 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Signed and meant it“ [wenn nicht met_hedda › Option „Take the pen and sign it.“]
  - +3 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Argued, then signed“ [wenn nicht met_hedda › Option „"'Legibly.' Who decides what counts as legible?"…]
  - +2 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Disagreed honestly“ [wenn nicht met_hedda › Option „"'Legibly.' Who decides what counts as legible?"…]
  - +1 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Said no straight“ [wenn nicht met_hedda › Option „"I don't sign things on my first morning anywher…]
  - +1 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Gave a straight answer“ [wenn nicht met_hedda › Option „"Toast, mostly. Whatever's cheap and still there…]
  - +2 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Told her to her face“ [wenn nicht met_hedda › Option „"Meat, sometimes. I'd rather you heard it from m…]
  - +2 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Came back to sign“ [wenn met_hedda › Option „"Give me the pen. I've thought about it."“ › wenn !hed…]
  - +2 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Asked about the gulls“ [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]
  - +2 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Kind about the lavender“ [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]
  - +1 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Thought about the plant“ [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]
  - +1 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Asked about the noes“ [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]
  - +2 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Asked about her, not the cause“ [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat…]
  - -2 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Joked about veganism“ [wenn !row_b2_seen › Option „"Is the sausage a witness, or a defendant?"“]
  - +4 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Read the leaflet“ [wenn !row_b2_seen › Option „Take the leaflet and read it.“]
  - +2 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Signed on the porch“ [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]
  - +2 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Asked about her cause“ [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]
  - +2 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Signed on the porch“ [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]
  - +2 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Asked about her cause“ [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]
  - +2 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Signed on the porch“ [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]
  - +2 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Asked about her cause“ [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]
  - +1 `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) „Took the megaphone seriously“ [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && !["hedda",…]
  - +1 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Played her straight“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_…]
  - +1 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Took the forest seriously“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_…]
  - +1 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Played her straight“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht …]
  - +1 `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) „Took the forest seriously“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht …]
  - +1 `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) „Signed her petition“ [wenn nicht pl1_hedda_seen › Option „Sign it.“]
  - +1 `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) „Signed again“ [Option „Sign whatever she's holding.“ › wenn !pl_hedda_signed2]
  - +1 `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) „Sided with the moths“ [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1080 › wenn…]
  - +1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Signed the petition“ [Option „Sign it.“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Got water into Freya“ [Option „Toward Freya.“ › wenn !tod_asked_freya && !tod_dared_freya › wenn $tod_…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Kept the flan quiet“ [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › wenn nicht…]
  - -2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Made fun of the cause“ [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › wenn nicht…]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Let me stop there“ [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › wenn nicht…]
  - -2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Pushed about home“ [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › wenn nicht…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Let me shout something nice“ [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dared_hedda › wenn $tod_…]
  - -1 `bf_song` (Tag 5, „Singen am Feuer“) „Egged Freya on“ [Option „Shout for an encore until Freya does a second song.“]
  - -1 `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) „Lied to the shell“ [Option „Tell them a tall story, and swear it's true.“]
  - +1 `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) „Offered to count the swimmers“ [Option „"Want me to count with you?"“]
  - +1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Saw what she does for Freya“ [wenn nicht !!ff_t_hedda › Option „"You're a good friend to her."“]
  - -1 `ff_talks` (Tag 12, „Gespräche an der Cove“) „Told her to lighten up“ [wenn nicht !!ff_t_hedda › Option „"Lighten up, it's Friday."“]
  - -3 `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) „Tried to go in with Freya when she was blind drunk“ [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › über ff_walk…]
  - -1 `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) „Let Freya pull him in, but turned round when told“ [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › über ff_walk…]
  - -3 `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) „Argued at Freya's door that it wouldn't be the first time“ [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › über ff_walk…]
  - +1 Freetime hedda „Signed the round-three petition“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „Sign it.“]
  - +1 Freetime hedda „Argued back properly“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „"What's wrong with round three?"“ ›…]
  - -1 Freetime hedda „Said it's just how things are“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „"It's just how the board works, isn…]
  - -1 Freetime hedda „Called the gulls adorable“ [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht !SUPPED(s) › Option „"Need a han…]
  - +1 Freetime hedda „Painted the banner“ [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht !SUPPED(s) › Option „"Need a han…]
  - -1 Freetime hedda „Shrugged off the drain“ [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht !SUPPED(s) › Option „"It's a dra…]
  - -1 Freetime hedda „Called my counting sweet“ [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.minutes < 465 › Option „"Can I…]
  - -1 Freetime hedda „Called the gulls rats with wings“ [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.minutes < 465 › Option „"Gulls…]
  - -1 Freetime hedda „Offered to scare the gulls up“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Want me to get them up in the air?…]
  - +2 Freetime hedda „Counted the gulls on the rocks with her“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „Take the rocks and count the gulls …]
  - +2 Freetime hedda „Walked her petition up to the white end“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „"I'll walk up to the white end with…]
  - -1 Freetime hedda „Argued the other side of her petition“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Maybe people just like sitting wit…]
  - -1 Freetime hedda „Suggested she take a day off“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Do you ever take a day off?"“]
  - +1 Freetime hedda „Held the rule for her“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „Hold the other end of the rule for …]
  - +2 Freetime hedda „Promised to look out for the lost cat“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „"I'll keep an eye out for the cat."“]
  - -1 Freetime hedda „Asked her to move her petition off the job slips“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Maybe pin it beside the job slips …]
  - -1 Freetime hedda „Said it was only a sock“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „"It's only a sock, Hedda."“]
  - +2 Freetime hedda „Rescued Trixie's sock from the machine“ [wenn nicht !!s.flags[SEEN(id, e)] › Option „Get down on the floor and fish behi…]
  - -1 Freetime hedda „Offered to sign unread“ [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 5 && s.minutes >= 1080…]
  - +1 Freetime hedda „Took the fish seriously“ [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 5 && s.minutes >= 1080…]
  - -2 Freetime hedda „Joked about her being vegan“ [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 5 && s.minutes >= 1080…]
  - … und 20 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- baylee>hedda +2 ab Tag 12 „friends“: She was cross about cows. He told her their names. They count birds together some mornings.
- teobalt>hedda +1 ab Tag 10 „teammates“: Forty signatures a week, every week. He has had to give her a clipboard quota.
- saoirse>hedda +2 ab Tag 30 „friends“: The small one shouts at fishermen and can handle a tiller better than half of them. Saoirse likes her.
- octavia>hedda -3 ab Tag 14 „enemies“: A megaphone is not a motion. Octavia has said so in writing.
- wren>hedda +2 ab Tag 15 „mentor“: An impossible brief and a real one. Wren has given her three constraints and told her to come back.
- vicar>hedda -2 ab Tag 9 „distrusts“: Miss Njord has been to the office nine times. On the matter of the birds, she was not wrong.
- odalys>hedda +2 ab Tag 2 „friends“: Tiny, furious, and somebody's baby like the rest. She gets her own pot.
- abel>hedda -2 ab Tag 6 „distrusts“: The wee green one with the loudhailer. He raised his cap to her and she called him a murderer; he has not known what to say since.
- freya>hedda +1 ab Tag 1 „roommates“: Bungalow 2. Hedda has read her the ingredients of every bottle. Freya drinks them anyway and lets her win the argument.
- hedda>freya +1 ab Tag 1 „roommates“: Freya drinks too much, eats fish and is impossible to stay angry with. Hedda has stopped trying before noon.
- hedda>trixie +1 ab Tag 1 „roommates“: Bungalow 2. The one person Hedda has never shouted at: the bee hotel under the eaves settled it on the first day.
- hedda>rafa -1 ab Tag 6 „rivals“: She called his jollof a crime. He cooked her a pot with nothing in it that ever breathed. She said it was acceptable, and has been back for…
- hedda>odalys -1 ab Tag 2 „rivals“: Denounced her kitchen on the second day. Mama has kept a separate pot for her ever since and has never argued back, which is infuriating.
- hedda>teobalt +1 ab Tag 10 „teammates“: The only person who can turn her petitions into something the council has to read.
- hedda>octavia -3 ab Tag 14 „enemies“: The council president has ruled four of her petitions out of order on formatting.
- hedda>abel -2 ab Tag 6 „distrusts“: He lands fish. She has picketed the ferry dock twice.
- hedda>baylee +2 ab Tag 12 „friends“: She came to shout at a dairy farmer and found a man who names the seagulls. She has not got over it.
- hedda>vicar -2 ab Tag 9 „distrusts“: Every authority is guilty until it signs something.
- hedda>saoirse +2 ab Tag 30 „friends“: Saoirse lent her a boat to go and look for the gulls, and did not laugh.
- hedda>wren +2 ab Tag 15 „protégé“: The third-year who took 'a game where nothing has to die' seriously as a design problem.
- hedda>sebastian -3 ab Tag 9 „enemies“: He has never said no to her and she has never had a permit. She would prefer an honest enemy.
- hedda>pilar -3 ab Tag 3 „enemies“: The council's smile on legs. Hedda has been moved on from three pitches and counted every one.
- hedda>hattie +2 ab Tag 0 „friends“: She counts the crows at Tuttle's farm every month, and Hattie tells her each one's name.
- hedda>maud +2 ab Tag 0 „admirer“: The island's bird warden, who whispers and has counted birds for thirty-four years. Hedda would never say she is her hero. She is.
- trixie>hedda +1 ab Tag 1 „roommates“: Hedda is cross about nearly everything and cries about the gulls. Trixie thinks she is lovely.
- rafa>hedda +2 ab Tag 6 „friends“: Loudest critic he has ever had. He reads her leaflets to the end and keeps trying to earn a better word than 'acceptable'.
- sebastian>hedda -3 ab Tag 9 „enemies“: Three unlicensed stalls and a megaphone in open session. Not this term.
- pilar>hedda -3 ab Tag 3 „enemies“: An unlicensed stall with a megaphone, next to the fountain, at HER club fair.
- keoni>hedda +2 ab Tag 5 „friends“: A megaphone at seven in the morning. He built her a cardboard cone that points it at the sea.
- maud>hedda +2 ab Tag 0 „admirer“: Hedda's tally book is the first count Maud has ever called better than her own. They have never met; they leave notes for each other in the…
- hattie>hedda +2 ab Tag 0 „friends“: The Academy girl who counts birds comes to the farm to count her crows; Hattie lets her and pretends it is a nuisance.

Änderungen in Szenen:
- Haltung hedda→nathan -1 (Signed her petition twice) — `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) [wenn nicht met_hedda › wenn follow_nathan]
- Haltung hedda→freya +1 (Held her when home came up) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Hedda.“ › wenn !tod_asked_hedda && !tod_dare…]
- Haltung hedda→ashton +1 (Told her a plain true thing about her play) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Ashton.“ › wenn !tod_asked_ashton && !tod_da…]
- Haltung hedda→maisie +1 (Mended her squealing megaphone) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [über tod_turn › Option „Toward Maisie.“ › wenn !tod_asked_m…]
- Haltung hedda→nathan -1 (He celebrated at full volume in a dome while others were st…) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_hedda_seen]
- Haltung vicar→hedda -1 (Asked about Umbra House in front of the hall) — `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“)
- Haltung hedda→rowan +1 (Kept Freya in water) — `bf_song` (Tag 5, „Singen am Feuer“) [Option „Sit beside Freya's log and hand her a glass of wate…]
- Haltung hedda→rowan +1 (Helped get Freya home) — `bf_embers` (Tag 5, „Glut“) [Option „Help Hedda and Trixie get Freya home.“ › wenn !(s.f…]
- Haltung hedda→rowan -1 (Swam out past the rocks after drinking) — `ff_swim` (Tag 12, „Nachtschwimmen im Leuchten“) [wenn nicht s.vars.ff_voice === "freya"]
- Haltung hedda→rowan -3 (Tried to go in with Freya when she was blind drunk) — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take h…]
- Haltung hedda→rowan -1 (Let Freya pull him in, but turned round when told) — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take h…]
- Haltung hedda→rowan -3 (Argued at Freya's door that it wouldn't be the first time) — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take h…]
- Haltung hedda→rafa +1 (Brought her a tray and asked what she eats first) — Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)]]
- Haltung hedda→nathan -1 (Nearly stepped on a crab at Beach Day) — Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day === 7 …]
- Haltung hedda→ashton +1 (Argued with her till one in the morning, properly) — Freetime hedda [wenn nicht !!s.flags[SEEN(id, e)]]
- Haltung livvie→hedda +1 (Asked her nicely to join, for nothing) — Freetime livvie [wenn nicht !!s.flags[SEEN(id, e)]]
- Haltung bex→hedda +1 (Caught one of her references) — Freetime bex [wenn nicht !!s.flags[k] › wenn nicht !s.flags["met_" + id] …]
- Haltung rafa→hedda +2 (Cooked her own recipe exactly as written) — System 95-recipes.js

### Flags rund um Hedda Njord (gesetzt → gelesen)

- `b2_knew_hedda` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“)
- `chal_hedda_no` ← `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) → nirgends gelesen
- `ff_door_hedda` ← `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) → `ff_wake` (Tag 13, „Morgen danach in Bungalow 7“), `ff_dawn` (Tag 13, „Freya im Morgenwasser“)
- `ff_pit_seen_hedda` ← `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“) → `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“)
- `ff_t_hedda` ← `ff_talks` (Tag 12, „Gespräche an der Cove“) → `ff_talks` (Tag 12, „Gespräche an der Cove“), Logik in 55-first-friday.js
- `hedda_bet_lost` ← `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) → nirgends gelesen
- `hedda_leaflet_read` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“)
- `hedda_sausage_joke` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) → `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“)
- `hedda_signed` ← `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“), `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) → `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“), `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), +4
- `hedda_signed_bet` ← `meet_hedda` (Tag 1, „Heddas Petition auf dem Seitendeck“) → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), Logik in 37-bridge.js
- `pl_hedda_signed` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) → nirgends gelesen
- `pl_hedda_signed2` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `rc_ask_hedda` ← System 95-recipes.js → nirgends gelesen
- `rel_freya_hedda` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_hedda_trixie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) → nirgends gelesen
- `t8_bram_hedda` ← System 94-town-a.js → nirgends gelesen
- `t8_hob_hedda` ← System 94-town-c.js → nirgends gelesen
- `tod_asked_hedda` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime hedda
- `tod_dared_hedda` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime hedda
- `tod_pried_hedda` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → Freetime hedda
- `ws_hedda_spoonbill` ← System 96-outer.js → System 96-outer.js

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
