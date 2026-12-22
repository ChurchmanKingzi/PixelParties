---
id: odalys
kind: profile
---

# „Mama“ Odalys Fuentes — Profil

> Grundlage: Bibel `cast.CAST.odalys` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt. Odalys gehört zum Personal, nicht zu den Klassenkameraden: Sie hat keine `freetime.md`; ihre Gespräche (`talk_odalys_<stufe>`) stehen in `src/93-talk-g7.js`. Den GEN-Teil erzeugt `sync.js` über `PROFILE_ONLY` in `tools/writing/chargen.js`, weil diese Akte existiert.

## Kern
Odalys Fuentes, 55, Köchin und Hausmutter der Commons (Bungalow 1: Küche und ihre Kammer), ist seit zwölf Jahren die erste Erwachsene, die ein neuer Commons-Jahrgang trifft, und die letzte, die nachts das Licht ausmacht. Sie füttert Menschen, weil sie so liebt, und sie liebt, weil sie einmal einen Sohn verloren hat: Rafael, neunzehn, der für ein Kartenspiel lebte, das sie nicht verstand, und auf der Schnellstraße vom Turnier nach Hause starb. Jedes Commons-Kind ist ein bisschen Rafa; sie weiß das und hält es für kein Problem. Sie ist die lauteste, fröhlichste Erwachsene der Insel und kocht durch eine Trauer, die sie nie abgelegt hat. Die Kartenwelt, Ranglisten und Inselgeheimnisse interessieren sie nicht; sie kennt Gesichter, Teller und wer heute nicht gegessen hat. In Akt 1 ist sie Halt und Takt der Commons: Frühstück um sechs, Abendessen um sechs, Ruhe ab zehn, und wer traurig ist, sagt es jemandem.

## Stimme
- **Laut, musikalisch, schimpfend und zärtlich im selben Atemzug.** Befehle im Plural, Ausrufe, Aufzählungen. Beleg: „Sit! Sit! Eighteen of you, one bench each, no corners!“; „BREAKFAST! Nobody skips it!“
- **Die Hausregeln als Litanei**, durchnummeriert, vom ganzen Tisch im Chor beendet: „One! Nobody eats alone! Two! Nobody skips breakfast! Three! Quiet from ten! Four! If you are sad, tell somebody! If you cannot tell somebody, tell me! If you cannot tell me, tell the spoon!“ – „TELL THE SPOON.“
- **Satzbau der Zugewanderten, nie gebrochen:** volle Sätze, gelegentlich ein Subjekt zu wenig oder ein „is“ am Satzanfang („Is still not being answered.“), keine Verkleinerungen. Ein spanisches Wort selten und warm: „Ven acá.“
- **Essen als Antwort auf alles.** Beleg: „Sit. Eat. Listen. In that order.“; „Some of you have red eyes this morning, and not from the smoke. I don't ask. I make eggs.“
- **Haushalts-Vergleiche, nie Kartenvokabular.** Beleg: „after ten you come home like a cat, not like a goat.“; „Don't tell me the numbers; I don't understand the numbers. Your face says you won more than you lost.“
- **Der Löffel ist Zeigestock, Taktstock und Urteil.** „She points the spoon at you, which seems to be a compliment.“ Er wird nie geschwungen, um zu treffen.
- **Tic, selten (Bibel):** „mijo“ / „mija“ für wen auch immer vor ihr steht. Beleg: „Stand up, mijo. Everybody is looking at you anyway.“; „You have eaten, mijo. I counted.“ Höchstens einmal je Szene; viele Szenen kommen ohne aus.
- **Wenn sie wirklich wütend ist, wird sie leise.** Bisher im Code nicht ausgespielt; dann kurze Sätze ohne Ausrufezeichen und ohne „mijo“.
- **Anrede:** Rowan heißt „mijo“ oder gar nichts; andere beim Vornamen, Viktor beim ganzen Namen, wenn er spät kommt („Viktor Hale! SIT.“). Sie selbst will „Mama“ heißen: „Not ma'am. In my kitchen, everybody says Mama.“
- **Was sie NIE sagt:** „diet“, „facilities“, ein Urteil über das Kartenspiel eines Kindes, den Namen Rafael vor Trusted, einen Satz über Rang oder Herkunft als Wert. Sie lügt niemandem ins Gesicht (außer über die lose Stufe, die sie „repariert“ hat).

## Dialogproben
- *Begrüßung, Stranger:* „Gray collar. You're one of mine. I am Mama Odalys, this is my kitchen, and you are standing in the middle of it.“
- *Begrüßung, Friendly:* „There you are. Sit. You look like a boy who had toast for lunch and called it lunch.“
- *Begrüßung, Friend:* She doesn't turn from the stove. „Plate's on the warmer, mijo. Yours. I saw you come up the row.“
- *Begrüßung, Trusted (in Akt 1 nicht erreichbar):* „Sit with me. No, I am not cooking. I am sitting. You see? It happens.“
- *Ärger (leise, ein Kind wird bei Tisch klein gemacht):* „Again.“ Very quiet. „Say it again, at my table. I want to hear how it sounds.“
- *Freude (jemand bringt einen hungrigen Freund):* „Two plates! Look at this, he brings me two! Sit, both of you, before I cry in the beans.“
- *Verlegenheit (nach ihr gefragt):* „Me? Tired, happy, and my left burner hates me. Thank you for asking. Nobody asks the kitchen.“
- *Über das Kartenspiel:* „I don't understand your card game and I don't need to. I understand the faces you come home with.“
- *Über die Verwaltung:* „That one in the tower sent me a memo about 'portion control'. I framed it. It's in the bathroom.“
- *Wenn Rowan nicht gegessen hat:* „You! Ven acá. You have not eaten.“ A beat. „That was not a question. Sit.“

## Geheimnisse
- **Rafael (`odalys_8`, Bibel-Geheimnis, Trusted):** Ihr einziger Sohn starb mit neunzehn auf der Rückfahrt von einem Turnier. Ein Foto steht neben dem Herd; Rowan sieht es erst, wenn sie es anbietet. Ihr Deck „The Spoon“ ist Rafas Spice-Deck um Zamorin; sie spielt es nicht, sie bewahrt es. In Akt 1 höchstens eine Andeutung: ein Teller zu viel, ein Blick zu lang auf einen lauten Jungen.
- **Wie sie auf die Insel kam:** Ein Jahr nach Rafas Tod aß ein seltsamer alter Mann mit Schnurrbart (der Gründer) drei Teller an ihrem Tresen und sagte, seine Schule brauche jemanden, „who knows young people need feeding more than teaching“. Seitdem zwölf Jahrgänge. Sie redet nicht darüber; „before that, the old country, but I do not talk about that before supper“.
- **Der leere Teller am Sonntag (`odalys_7`):** für einige, die die Commons verlassen haben, und für einen, der falsch abgebogen ist: Brant Kessler, „a sweet fat boy when he arrived“ (Bibel; `brant_5`). Sie erzählt es nur auf Nachfrage und nie als Vorwurf.
- **Kanon v2 (Akt 2 ff., nicht in Akt 1 andeuten):** Sie merkt als Erste, dass „{H}“ nicht mehr ihr Junge ist, so wie man saure Milch merkt, und antwortet mit Kochen, bis die Möwen von ihrem Dach verschwinden. Ihr Satz dazu („That is not my boy at my table …“) gehört allein in diese spätere Szene.

## Wünsche und Ängste
- **Will:** jedes ihrer „babies“ satt, gewachsen und heil nach Hause (Bibel). Im Alltag: dass gefrühstückt wird; dass niemand allein isst; Hilfe in der Küche, angeboten statt zugeteilt (`odalys_like_1`); dass man ihr die Wahrheit sagt, wie es einem geht; frischer Fisch, reife Kochbananen, guter Klatsch.
- **Fürchtet:** noch einen Anruf wegen eines Jungen, der nicht zurückgekommen ist (Bibel). Darum die Ruhe ab zehn, darum zählt sie Teller und Köpfe, darum ist ihr ein spät heimkommender Viktor eine Sorge, keine Regelfrage.

## Stärken und Schwächen
- **Stärken:** sieht, wer nicht gegessen, nicht geschlafen oder geweint hat (`odalys_2`); lässt sich weder bestechen noch verwalten noch einschüchtern (Bibel; jedes Jahr Streit mit der Kanzlerin ums Budget); kocht für dreißig mit dem halben Budget (`odalys_1`); erinnert sich an jedes Kind aus zwölf Jahren (`odalys_5`); schickt Suppe in die Krankenstation, ohne gefragt zu werden (`odalys_x_feeds_infirmary`).
- **Schwächen:** überfährt Menschen mit Fürsorge; nimmt „nein, danke“ nicht als Antwort; hält Leere im Magen für die Ursache fast jedes Kummers; ist taub für alles, was mit Karten zu tun hat, und darum blind dafür, wie viel ein Spiel einem Kind bedeuten kann; behauptet, die lose Stufe repariert zu haben (`odalys_x_loose_step`).

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Er ist „one of mine“, vom ersten Satz an; das ist keine Nähe, das ist Zuständigkeit. Sie füttert ihn, nennt die Regeln, schickt ihn zum Board nicht hungrig. Optionen: beim Schälen helfen (`talk_odalys_helped`, Bibel `odalys_e1`); essen, was auf den Tisch kommt; fragen, wie es ihr geht (`talk_odalys_asked`).
- **Friendly (26–50):** Sie merkt sich, was er mag, und stellt es hin, ohne zu fragen. Sie schimpft ihn, wenn er spät heimkommt, und lässt ihn trotzdem an den Topf. Neue Optionen: einen hungrigen Freund mitbringen (Livvie, Wren, Kenji, Georgie; Bibel `odalys_e2`); beim Singen mitbrummen (`odalys_4`).
- **Friend (51–75):** Sie lässt ihn an den Sonntagstisch mit den leeren Plätzen und erzählt, für wen sie gedeckt sind; sie fragt ihn umgekehrt, wie es ihm geht, und wartet die ehrliche Antwort ab. Optionen: nach den leeren Plätzen fragen; ihr bei einem Kind helfen, das nicht isst.
- **Trusted (76–100, nach Akt 1):** das Foto neben dem Herd, Rafa, die Schnellstraße. Später (Bibel `odalys_e3`) die Wahrheit über das, was in Rowans Bungalow nicht stimmt.

## Wissenstore
- `odalys_x_house_rules` / `odalys_x_kitchen_rules` → **weiß es:** Rowan darf die Regeln zitieren, sie strahlt („This one listens.“). **Nicht:** Sie erklärt sie ihm am ersten Abend vor allen.
- `odalys_x_nobody_asks` (Flag `talk_odalys_asked`) → **weiß es:** Sie antwortet beim nächsten Mal von selbst mit dem Brenner. **Nicht:** „Nobody asks the kitchen.“ als neue Klage.
- `odalys_x_coast_kitchens` / `odalys_x_old_country` → **weiß es:** Er darf nach dem Abendessen fragen, wo sie kochen gelernt hat (Bibel `odalys_6`: zwanzig Jahre Lunch Counter in einer heißen, lauten Stadt). **Nicht:** Vor dem Abendessen kein Wort über früher.
- `odalys_x_mrs_fuentes` → **weiß es:** Er darf „Mrs. Fuentes“ sagen und wird mit „Mama“ korrigiert. **Nicht:** Ihr Nachname kommt aus ihrem Mund nie.
- `odalys_8` (Sohn) → **weiß es (Trusted):** Sie redet über Rafa in der Gegenwartsform seiner Gewohnheiten. **Nicht:** Rowan sieht nur, dass ein Platz mehr gedeckt ist.

## Kontinuität
- **Quest „The Evidence“ (Nathan):** Über Brant sagt sie in ihrer Küche nur „He was a scared boy once. Mind how you go.“ (`odalys_x_brant_scared`, Flag `q_nathan_mama`); dieser Satz macht die leise Rückgabe möglich.
- **Tag 1 (`meet_odalys`, `row_lunch`, `row_mama`, `supper_call`, `14-14-day1-commons.js`):** „Gray collar. You're one of mine.“; Bohnen, Reis, frittierte Kochbanane; „Twelve years with this stove. The left burner and I are not on speaking terms.“ (`odalys_x_left_burner`); die Regeln mit „TELL THE SPOON“; Vorstellungsrunde „your bungalow, your name and one true thing“; „Stand up, mijo.“ für den Wildcard; „Eighteen. Eight roofs' worth. Every one of them mine.“ (`odalys_x_loud_one`: Nathan ist nicht der meiste Ärger, nur der meiste Lärm).
- **Tag 2 (`day2_morning`, `46-day2-breakfast.js`):** Frühstück von sechs; „Sit! Eat! Today they put your names on a board, and nobody goes up on a board hungry!“; sie zählt die Teller und nennt Dmitri „always coming“.
- **Freetime (`talk_odalys_*`, `93-talk-g7.js`):** Schälen helfen (`talk_odalys_helped`), Pfannen, Grill, Kühlbox, Limetten vom grünen Stand am Kai (`odalys_x_limes`); week2 „The honeymoon is over; now I learn who you all really are“; nach Truth or Dare „I don't ask. I make eggs.“
- **Abend und Nacht:** „Quiet from ten means quiet. I did not say asleep. I said quiet.“; Suppe nach dem Night Market (`nm_soup`); Muschel-Fensterbank (`odalys_x_shell_sill`); Bolero-Radio (`odalys_x_boleros`); Dominosteine statt Karten (`odalys_x_dominoes`).
- **Vor der Insel (abgeglichen 9.12.2026):** zwanzig Jahre Lunch Counter „The Spoon“ in einer heißen, lauten Stadt übers Wasser (Bibel `odalys_6`; so auch `row_mama`); seit zwölf Jahren auf der Insel. Kapitän Stroud schickt ihr seit sechs Jahren den besten Fang (Bibel).
- **Rowan im Haus:** Rowan schläft in Bungalow 7 (mit Nathan und Baylee), sie in Bungalow 1. Frühstück 06:00, Abendessen 18:00, Ruhe ab 22:00.
- **Quest „Under the Bunk“ (Inya):** Sie zählt die Greens wie die Teller und wusste vom Kaninchen („I cook for thirty. I count the greens.“, `odalys_x_counts_greens`, Wortlaut aus QUESTS.md; O-158). Hinter ihrer Küche der alte Auslauf (auf der Karte schon immer da, ohne Dach) „from before the fox. We do not talk about the fox.“ (`odalys_x_old_run`); fünfte Hausregel „Five! Everybody feeds the rabbit!“ Bettwäsche-Runde: montags ab acht von Bungalow 2 aufwärts, donnerstags von 7 abwärts, zwanzig Minuten je Haus, Kreide an der Küchentür, sie schaut unter jedes Bett (`odalys_x_sheets_round`, O-159). Sonntags füttert sie Commodore (Löffelfleck auf der Rota, Salat in der Streu, den Inya nicht mag).
- **Quest „Two Columns“ (Livvie):** Weiß es schon, bevor Rowan fragt („I know everything in this kitchen before it is in this kitchen.“). Lässt beim Abendessen eine alte Keksdose mit Schlitz herumgehen, ohne Rede, gibt selbst fünfzig zuerst und beobachtet ab dann Livvies Teller (`q_livvie_mama`, `q_livvie_tin_done`); „Now you have nothing to count. Eat.“ Die Blechdose steht seitdem auf ihrem Tresen.
- **Quest „The Thing That Can't Be Scheduled“ (Teobalt):** Startet sie, ohne zu bitten: ein Teller unter einem Tuch für „the boy from up the hill with the clipboard“, „Food is not a favor. Food you just bring.“, und sieht Rowan dabei demonstrativ nicht an (`q_teobalt_start`). In ihrer Küche hängen jetzt Teobalts Aushang (über der Arbeitsplatte) und der Boiler mit dem Boilerbuch am Nagel; der Haupthahn der Reihe ist das rote Rad unter ihrer Küchentreppe (Rowan kann sie fragen). Während Teobalts drei Tagen zu Hause zwei Kisten vom Tor, Brot aus the Mess, die Bestellung an den Stadtkarren. Verpasst Rowan Teobalt am Mittwoch bis zwölf, gibt sie ihm den halben Ordner in ihrer Küche („He sat in my kitchen at seven this morning and did not eat“); eine Nachricht für Silas legt sie unter die Zuckerdose („He comes for his bread at ten“). Bei der Rückkehr stellt sie zwei Schüsseln hin.

## Beziehungen
- **Nathan:** „Loud, hungry, rude: exactly her kind of boy.“ Ihr Liebling, den sie nie so nennt; er liest ihr am Montag die ganze Rangliste vor.
- **Baylee:** ihr großer stiller Junge mit den guten Händen; trägt beim Markt, repariert, was sie „repariert“ hat.
- **Livvie:** „Skinny as a fork and proud as a queen“; wird heimlich gefüttert und laut dafür gelobt; später die eigene Pfanne mit dem L.
- **Viktor:** kommt spät, riecht nach Berg, isst trotzdem („There is a path past everything. He still eats.“). Sorge, keine Strafe.
- **Teobalt:** der Klemmbrett-Junge vom Hügel, der ihren Boiler repariert; sie füttert ihn mit Gewalt.
- **Willas:** eins ihrer Kinder, das es geschafft hat; sie hat ihm Reis kochen beigebracht.
- **Brant Kessler:** der leere Sonntagsteller; sie erinnert sich an ihn anders als alle anderen.
- **Captain Abel Stroud:** bringt das Beste vom Fang und bleibt auf einen Kaffee; sie hat immer eine Tasse bereit.
- **Jessica (ab Tag 11, geheim):** die feine Dame, die kein Ei kochen kann und donnerstags wiederkommt, um es zu lernen. Odalys erzählt es niemandem.
- **Die Kanzlerin:** isst wie ein Vogel, redet wie ein Kapitän; das Memo hängt im Bad.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 55 J. · **weiblich (she/her)** · null B1 (kitchen and quarters) · Deck „The Spoon (her late son Rafael's Spice deck around Zamorin)“ · nicht romanceable

### Auftritte in erzählten Szenen (33)

- Tag 1 08:00 · `meet_rafa` (character/optional, 4 Zeilen) — Neben dem Gepäckkäfig steht Rafa Okonjo vor der Kombüsentür und schenkt aus dem größten Kessel des Schiffs Ingwer-Zitronen-Honig mit Pfeffer aus – aber nur an …
- Tag 1 10:40 · `ferry_docks` (spine/mandatory, 7 Zeilen) — Kapitän Stroud zählt alle von Bord, Rowan betritt den Steg und lernt Cati von der Post kennen. Auf dem Quad begrüßt Kanzlerin Vicar den Jahrgang, Octavia Sterl…
- Tag 1 11:00 · `meet_odalys` (character/optional, 6 Zeilen) — Spricht Rowan an Tag 1 Mama Odalys in der Küche (Bungalow 1) an, schickt der Knoten ihn vor 14:00 und ohne Mittagessen zum Mittagessen (`row_lunch`), beim erst…
- Tag 1 11:30 · `row_lunch` (character/optional, 6 Zeilen) — Mama Odalys lässt Rowan gar nicht erst ablehnen: Er bekommt schwarze Bohnen, Reis und frittierte Kochbanane, das beste Essen seit zwei Wochen. Dabei wiederholt…
- Tag 1 11:30 · `row_mama` (character/optional, 4 Zeilen) — Nach dem Mittagessen steht Odalys an einem Topf, „that could comfortably contain a person“. Rowan fragt nach ihrer Geschichte, bietet Hilfe beim Abwasch an ode…
- Tag 1 18:00 · `supper_call` (spine/mandatory, 22 Zeilen) — Um sechs ruft Mama Odalys die Commons zum ersten Abendessen. Alle stellen sich mit Bungalow, Namen und „one true thing“ vor, Freddie kommt aus dem Tower dazu, …
- Tag 2 07:00 · `day2_morning` (spine/mandatory, 11 Zeilen) — Rowan wacht im Bungalow neben Nathan und Baylee auf; Nathan bittet ihn, auf der Ladder-Tafel nach seiner Zeile zu sehen, weil er es selbst nicht kann. Mamas Gl…
- Tag 3 07:10 · `bf_3` (frame/mandatory, 11 Zeilen) — Der Morgen nach der Rallye: Mama Odalys füttert fast alle Commons, die Rallye-Tafel hängt an der Schranktür, Tomi und Nathan rechnen ab, Freddie kommt als Besu…
- Tag 4 07:10 · `bf_4` (frame/mandatory, 15 Zeilen) — Der Morgen nach Fionas Feuer: Wer dabei war, ist leise; wer nicht dabei war (Nathan, Trixie), bohrt, und alle Anwesenden antworten mit Regel eins. Mama bringt …
- Tag 5 07:10 · `bf_5` (frame/mandatory, 10 Zeilen) — Freitag, Ende der ersten Woche: Mama lässt jeden „one good thing“ sagen, verteilt Papierservietten für Chucks Kurs und kündigt Holz um sechs und Feuer um Viert…
- Tag 5 18:45 · `bf_light` (spine/skippable, 9 Zeilen) — Mama Odalys kommt mit Küchenstreichhölzern aus der Küche und zündet den Holzstoß an, wie seit zwölf Jahren. Sie zählt Scheite und Gesichter, Teobalt notiert di…
- Tag 5 20:05 · `bf_dance` (spine/skippable, 3 Zeilen) — Nach dem Singen tragen Rafa und Baylee ein Bankett auf ausgehängten Bungalowtüren heran, Ed spielt seine drei Akkorde, Jessica holt ihre Geige, Tobias erkennt …
- Tag 5 21:55 · `bf_round` (spine/skippable, 4 Zeilen) — Nach der Geistergeschichte wandert die Muschel schneller durch die Dunkelheit: Livvie, Rana, Jessica, Ashton, Freddie, Trixie. Dann kommt sie zu Rowan, und er …
- Tag 6 21:45 · `nm_soup` (spine/skippable, 6 Zeilen) — Wer mit dem letzten Karren heimkommt und in die Commons-Küche geht, findet Mama Odalys mit dem Topf, den sie für die Heimkehrer stehen gelassen hat. Sie will s…
- Tag 11 15:30 · `umb_tea` (side/skippable, 5 Zeilen) — Tavita löst sein „Two's a cup of tea with Mama“ ein: In Odalys' Küche gibt es Kekse statt Strafe und die Frage „Where were you, bro?“, auf die Rowan auf drei A…
- Tag 12–75 18:30 · `q_inya_leg` (side/skippable, 7 Zeilen) — Das Bein ist verheilt, aber schief: Es schiebt nicht mehr. Draußen wäre er ein langsames Kaninchen unter einem Bussard, auf die Fähre will Inya ihn nicht geben…
- Tag 15–25 18:00 · `q_teobalt_start` (side/skippable, 4 Zeilen) — Nach dem Abendessen bei Mama steht ein Teller unter einem Tuch für „the boy from up the hill with the clipboard“. Mama bittet niemanden („Food is not a favor. …
- Tag 18 19:00 · `inya_bday_cake` (side/optional, 4 Zeilen) — Inyas Geburtstag in Mamas Küche: Tres leches mit einem streng blickenden Spritzhasen, Livvie schenkt Batterien fürs Radio, Rana einen Bleistift an einer Schnur…
- täglich 18:00 · `commons_supper` (frame/optional, 4 Zeilen) — Ab Tag 2 steht Mama Odalys von 18:00 bis 19:30 in der Küche und gibt Abendessen aus. An bestimmten Abenden kündigt sie den nächsten Tag an; sonst gibt es eines…
- Kurzauftritte (1–2 Zeilen): `bf_figures`, `bf_song`, `bf_shell`, `bf_embers`, `freya_public`, `trixie_cake`, `q_nathan_leads`, `lilia_recruit`, `umb_storm`, `q_livvie_tin`, `q_teobalt_call`, `q_teobalt_days`, `q_teobalt_pipe`, `q_teobalt_return`

### Kennenlernen (`met_odalys`)

- **Sicher** kennengelernt in: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“). Ab dann stellt sich "Mama" Odalys Fuentes **nie wieder vor**.
- Möglich auch in: Freetime odalys

### Was Rowan über "Mama" Odalys Fuentes erfahren kann (51 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `odalys_habit` [habit] 'mijo' or 'mija' for whoever is in front of her — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !((has_snapper&&!snapper_delivered)) › Option „"Mrs. Fuentes? Captai…]; `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“) [wenn nicht !had_lunch && s.minutes < 840 › wenn isle_odalys_asked]; `commons_supper` (täglich, „Abendessen in den Commons“) [wenn $supper_day === s.day]; Freetime odalys [wenn s.minutes >= 600 && s.minutes < 1080 && EVEN(s)]; +1
- `odalys_x_birthday_list` [habit] Every year the office sends her a list of the students' birthdays and allergies; she bakes for every birthday on it, and says she knows the allergies from their faces. — *möglich*: `inya_bday_cake` (Tag 18, „Inyas Geburtstagskuchen“)
- `odalys_x_coast_kitchens` [history] Before the island she ran a lunch counter across the water for twenty years. — *möglich*: `row_mama` (Tag 1, „Gespräch mit Mama Odalys am Herd“) [Option „"How long have you been running this kitchen, Mrs. Fuentes?"“]
- `odalys_x_counts_greens` [habit] She counts the greens in her kitchen as well as the plates, and noticed within a week when the parsley started leaving the table in a napkin. — *möglich*: `q_inya_leg` (Tag 12–75, „Under the Bunk IV – Das Bein, und Mama Odalys“)
- `odalys_x_dominoes` [hobby] She plays dominoes, not cards, and wins, and nobody asks how. — *möglich*: `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“) [über isle_odalys › wenn nicht !had_lunch && s.minutes < 840 › wenn isle_odalys_…]
- `odalys_x_feeds_infirmary` [habit] She sends soup up to the infirmary without being asked. — *möglich*: Freetime camille [wenn nicht !s.flags["met_" + id] › wenn s.minutes >= 660 && s.minutes < 1080 &&…]
- `odalys_x_kitchen_rules` [habit] She runs the Commons kitchen in Bungalow 1: breakfast at six, supper at six; do not be late, and do not say the word 'diet'. — *möglich*: `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the foot of th…]; Freetime ophelia [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen]]; Freetime odalys [wenn nicht !!s.flags[k]]
- `odalys_x_left_burner` [tic] She has had her stove for twelve years and is 'not on speaking terms' with its left burner. — *möglich*: Freetime odalys [wenn s.minutes >= 600 && s.minutes < 1080 && EVEN(s)]
- `odalys_x_loose_step` [habit] She says she has fixed the loose board on the step at the top of the bungalow row. She has not. — *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(has_snapper)]
- `odalys_x_mrs_fuentes` [history] Her surname is Fuentes: at Orientation the Chancellor introduced her as 'our Mrs. Fuentes', and she waved the spoon. — **sicher**: `or_hall` (Tag 2, „Orientation in der Monia Hall“); *möglich*: Freetime odalys [wenn nicht !!s.flags[k] › wenn s.minutes >= 660]
- `odalys_x_old_country` [history] She comes from "the old country", and does not talk about it before supper. — *möglich*: `row_mama` (Tag 1, „Gespräch mit Mama Odalys am Herd“) [Option „"How long have you been running this kitchen, Mrs. Fuentes?"“]
- `odalys_x_old_run` [history] There is an old rabbit run behind the kitchen bungalow from years ago, empty since a fox got in; she gave it to Inya's rabbit and made a fifth house rule: everybody feeds the rabbit. — *möglich*: `q_inya_leg` (Tag 12–75, „Under the Bunk IV – Das Bein, und Mama Odalys“)
- `odalys_x_sheets_round` [habit] She changes the sheets on the row twice a week, twenty minutes a house: Mondays from bungalow two upward from eight, Thursdays from seven downward. — *möglich*: `q_inya_rounds` (Tag 10–70, „Under the Bunk – Mamas Bettwäsche-Runde“)
- `odalys_x_shell_sill` [habit] Her kitchen windowsill holds a shell from every Commons kid who ever brought her one. — **offen**
- `odalys_x_waits_for_abel` [relation, tief] Captain Stroud has sent her the best of his catch for six years without ever saying a word, and she has noticed. — *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !((has_snapper&&!snapper_delivered)) › Option „"Mrs. Fuentes? Captai…]
- `odalys_1` [trait] She cooks for the whole Commons on half the budget of the other dorms and nobody goes hungry. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: Freetime odalys [wenn nicht !!s.flags[k]]
- `odalys_2` [trait] She knows who has not eaten, who has not slept and who has been crying. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“) [wenn nicht !had_lunch && s.minutes < 840 › wenn isle_odalys_asked]; `commons_supper` (täglich, „Abendessen in den Commons“) [wenn $supper_day === s.day]; Freetime odalys [wenn s.minutes >= 1080]; Freetime odalys [wenn nicht !!s.flags[k]]; +1
- `odalys_3` [trait] The wooden spoon is for stirring, pointing and, in theory, discipline. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn nicht isle_rafa_done › Option „"Does she know you're not one of hers?"“]; `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“) [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snapper && abel_…]; `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“) [wenn nicht !had_lunch && s.minutes < 840 › wenn isle_odalys_asked]; +2
- `odalys_4` [trait] She sings while she cooks and expects harmony from whoever is peeling. — *möglich*: `row_lunch` (Tag 1, „Mittagessen bei Mama Odalys“); `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“) [wenn nicht !had_lunch && s.minutes < 840 › wenn isle_odalys_asked › Option „Sit…]; `commons_supper` (täglich, „Abendessen in den Commons“) [wenn nicht $supper_day === s.day › wenn ((freya_open_secret ? 1 : 0) + (freya_p…]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“); Freetime odalys [wenn nicht !!s.flags[k] › Option „Pick up a knife and help with the plantains.“…]; +2
- `odalys_5` [trait] She has been warden for all twelve years and remembers every student who came through. — *möglich*: `row_lunch` (Tag 1, „Mittagessen bei Mama Odalys“); `row_mama` (Tag 1, „Gespräch mit Mama Odalys am Herd“) [Option „"How long have you been running this kitchen, Mrs. Fuentes?"“]; `row_mama` (Tag 1, „Gespräch mit Mama Odalys am Herd“) [Option „"Who is on the row? I'd like to know whose bungalow is whose."“]; `bf_light` (Tag 5, „Mama Odalys zündet das Feuer an“); Freetime odalys [wenn nicht !!s.flags[k] › wenn s.day !== 5]
- `odalys_6` [trait] She ran a lunch counter in a hot, loud city across the water for twenty years before the island. — **offen**
- `odalys_7` [trait] She sets a place on Sundays for a few students who have left the Commons — and one who went wrong. — *möglich*: Freetime odalys [wenn nicht !!s.flags[k] › wenn s.day !== 6]
- `odalys_8` [trait] She had a son. — **offen**
- `odalys_x_house_rules` [trait] Her Commons rules: nobody eats alone, nobody skips breakfast, quiet from ten, and if you are sad, tell somebody. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“); *möglich*: `row_lunch` (Tag 1, „Mittagessen bei Mama Odalys“); `bf_light` (Tag 5, „Mama Odalys zündet das Feuer an“)
- `odalys_x_kitchen` [trait] Mama Odalys lets students bake in the Commons kitchen outside her cooking hours, as long as they clean up after themselves. — *möglich*: System 96-food.js
- `odalys_x_chuck_napkins` [event] Chuck Kaboom has taught Card Design on her paper napkins for twelve years and has never paid for one; she sends first-years with a stack. — **sicher**: `bf_5` (Tag 5, „Frühstück, Freitag (one good thing)“)
- `odalys_x_club_fair_one` [event] Mama tells every new student to join one thing at the Club Fair: not nothing, not everything. — **sicher**: `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“)
- `odalys_x_good_thing_friday` [event] On Fridays everybody at her breakfast table says one good thing from the week, and the spoon listens. — **sicher**: `bf_5` (Tag 5, „Frühstück, Freitag (one good thing)“)
- `odalys_x_brant_scared` [opinion] She won't say a word against Brant Kessler in her kitchen, only: 'He was a scared boy once. Mind how you go.' — *möglich*: `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“)
- `odalys_x_loud_one` [opinion] She says Nathan is not the most trouble on the row, only the most noise. — *möglich*: `row_mama` (Tag 1, „Gespräch mit Mama Odalys am Herd“) [Option „"Who is on the row? I'd like to know whose bungalow is whose."“]
- `odalys_x_on_chancellor` [opinion] She says the Chancellor eats like a bird and talks like a ship's captain; she framed the Chancellor's memo on portion control and hung it in the bathroom. — *möglich*: Freetime odalys [wenn nicht !!s.flags[k] › Option „"What's the Chancellor like?"“]
- `odalys_want` [want, tief] Every one of her babies fed, grown and gone home safe. — **offen**
- `odalys_fear` [fear, tief] Another phone call about a boy who did not come back. — **offen**
- `odalys_like_1` [like] Help in the kitchen, offered not assigned — *möglich*: `row_mama` (Tag 1, „Gespräch mit Mama Odalys am Herd“) [Option „"Can I help? I'm no cook, but I can wash anything you hand me."“]; `bf_light` (Tag 5, „Mama Odalys zündet das Feuer an“) [Option „"I'll carry the pot down for you at half past."“]; Freetime odalys [wenn nicht !!s.flags[k] › Option „Pick up a knife and help with the plantains.“…]; Freetime odalys [wenn nicht !!s.flags[k] › Option „"Need a hand with the pans?"“ › wenn !s.flags…]
- `odalys_like_2` [like] Clean plates and second helpings — **offen**
- `odalys_like_3` [like] Bringing a friend who needs feeding — **offen**
- `odalys_like_4` [like] Singing along, however badly — *möglich*: `bf_song` (Tag 5, „Singen am Feuer“) [Option „Sing. Loudly, and in no particular key.“]
- `odalys_like_5` [like] Manners toward staff — **offen**
- `odalys_like_6` [like] Being told the truth about how you are — *möglich*: Freetime odalys [wenn nicht !!s.flags[k] › Option „"I left half."“]
- `odalys_like_7` [like] Fresh fish, ripe plantain, good gossip — **offen**
- `odalys_x_boleros` [like] She keeps the kitchen radio tuned to boleros. — *möglich*: Freetime odalys [wenn s.minutes < 600]
- `odalys_x_limes` [like] She buys her limes from the green stall on the quay, never from 'the man with the hat', whose limes are sad. — *möglich*: `nm_soup` (Tag 6, „Mamas Suppe nach dem Karren“); Freetime odalys [wenn nicht !!s.flags[k] › wenn nicht s.day !== 6 › wenn s.minutes < 1080 › Opti…]
- `odalys_x_nobody_asks` [like] Nobody asks the kitchen how she is; asked, she stops everything and answers: tired, happy, and at war with her left burner. — *möglich*: Freetime odalys [wenn nicht !!s.flags[k] › Option „"How are you, Mama?"“ › wenn !s.flags[k]]
- `odalys_dislike_1` [dislike] Skipped meals — *möglich*: `row_lunch` (Tag 1, „Mittagessen bei Mama Odalys“); Freetime odalys [wenn nicht !!s.flags[k] › Option „"I left half."“]; Freetime odalys [wenn nicht !!s.flags[k] › wenn nicht s.day !== 5 › Option „Skip the food and go…]
- `odalys_dislike_2` [dislike] Memos — *möglich*: Freetime odalys [wenn nicht !!s.flags[k] › Option „"What's the Chancellor like?"“]
- `odalys_dislike_3` [dislike] Snobbery about the Commons — *möglich*: `row_lunch` (Tag 1, „Mittagessen bei Mama Odalys“)
- `odalys_dislike_4` [dislike] Lying to her face — *möglich*: `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]; Freetime odalys [wenn nicht !!s.flags[k]]; Freetime odalys [wenn nicht !!s.flags[k] › Option „Say you finished it. (You didn't.)“]
- `odalys_dislike_5` [dislike] Bullies at her table — **offen**
- `odalys_dislike_6` [dislike] Anyone calling her kitchen 'facilities' — *möglich*: Freetime odalys [wenn nicht !!s.flags[k] › Option „"So this is the Commons kitchen facilities?"“]
- `odalys_secret` [secret, tief] Odalys Fuentes ran 'The Spoon', a lunch counter in a hot, loud city across the water, for twenty years. Her only son, Rafael, a gifted, restless kid who lived for a card game she did not understand, died at nineteen in a car on the expressway coming back from a tournament. A year later a strange old man with a mustache came into the lunch counter, ate three plates, and said the school he was building needed someone 'who knows young people need feeding more than teaching'. She has fed twelve intakes since. Every Commons kid is, a little, Rafa; she knows this about herself and does not think it a problem. She knows nothing of the island's secrets and wants none — she knows people. Contradiction: the loudest, most joyful adult on the island cooks through a grief she has never put down. She cannot be bribed, managed or frightened, and has faced down the Chancellor over the food budget every year. She taught Willas Tann to make rice; she still sets a plate for Brant Kessler, who was a sweet fat boy when he arrived. Captain Abel Stroud has been bringing her the best of his catch for six years and stays for a coffee at her counter. Private joke: every memo from the administration goes on the bathroom wall.
{H=nathan?{H} is hers: loud, hungry, rude, exactly her kind.|Every child on the row is hers, and {H} is.} On Day 27 '{H}' comes back and eats nothing for two days, then eleven empanadas, and says 'Thank you. I understand them now.' She feeds it. She knows something is wrong the way she knows milk has turned, before she can say why, and her answer is to cook for it more — until the morning she finds the Commons cat's saucer untouched for a week and the gulls gone from her roof. She says nothing to the administration. She says to Rowan, when he is ready: 'That is not my boy at my table. I have buried one. I know the difference.' She takes on Livvie's diet as a crusade (a separate pan with an L painted on it). Under curfew the Commons kitchen becomes the safest room on the island by sheer force of her. She will hit a cosmic entity with a spoon if it comes for one of hers, and the Visitor — puzzled, polite, and bound never to hurt anyone outside a duel — would let her. — **offen**
- `odalys_deck` [deck] Plays The Spoon (her late son Rafael's Spice deck around Zamorin). — **offen**

### Was "Mama" Odalys Fuentes über Rowan erfahren kann

- `rowan_x_kitchen_help` On his first day he offered to help in Mama Odalys's kitchen without being asked. — `row_mama` (Tag 1, „Gespräch mit Mama Odalys am Herd“) [Option „"Can I help? I'm no cook, but I can wash anything you hand me…]
- `rowan_x_no_cook` He is no cook: he holds a knife as if he were angry at the onion. — `row_mama` (Tag 1, „Gespräch mit Mama Odalys am Herd“) [Option „"Can I help? I'm no cook, but I can wash anything you hand me…]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_deck` Plays Gather That Storm!. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_x_slept_with_freya` He sometimes spends the night with Freya in Bungalow 2; both say it is casual. — `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let a very drunk Freya pull him to her door, past her own rule; Hedda and her t… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_commons` He is housed in the Commons, the gray-collar dorm on the beach. — Freetime odalys [wenn nicht !!s.flags[k]]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime odalys [wenn nicht !!s.flags[k]]
- `rowan_x_lied_breakfast` He told Mama Odalys he had finished his lunch when he hadn't. — Freetime odalys [wenn nicht !!s.flags[k] › Option „Say you finished it. (You didn't.)“]
- `rowan_x_at_truth_or_dare` He was at Fiona's Truth or Dare by the fire at the east end of the cove. — Freetime odalys [wenn nicht !!s.flags[k]]

### Affection zu Rowan

- Start: **12** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("odalys", n)` prüft den Zuwachs ab Start (n = Zielwert − 12).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 12.
- Quellen (35):
  - +1 `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“) „Backed up the house rule“ [Option „"Eat your eggs. The board can wait ten minutes."“]
  - +1 `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) „Didn't make up a story for her“ [wenn !!bf3_club_none › Option „"I haven't got anything to tell you yet."“]
  - +1 `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) „Volunteered for the bonfire wood“ [Option „"Put my name down for the wood."“]
  - +1 `bf_5` (Tag 5, „Frühstück, Freitag (one good thing)“) „Named her table as the best part of the week“ [Option „"This table."“]
  - -1 `bf_light` (Tag 5, „Mama Odalys zündet das Feuer an“) „Didn't carry a log“ [wenn !!(s.flags || {})[k]]
  - +1 `bf_light` (Tag 5, „Mama Odalys zündet das Feuer an“) „Kept his good thing for the fire“ [wenn !!(s.flags || {})[k] › Option „"This one. Now."“]
  - +1 `bf_light` (Tag 5, „Mama Odalys zündet das Feuer an“) „Offered to carry the pot“ [Option „"I'll carry the pot down for you at half past."“]
  - +1 `bf_song` (Tag 5, „Singen am Feuer“) „Sang along“ [Option „Sing. Loudly, and in no particular key.“]
  - -1 `bf_shell` (Tag 5, „Die Muschel“) „Interrupted the shell“ [Option „Heckle him: "Get to the GOAT, Nathan!"“]
  - +2 `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) „Told the shell about his aunt's light“ [Option „Tell them about the light in the laundromat.“]
  - -2 `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) „Lied to the shell“ [Option „Tell them a tall story, and swear it's true.“]
  - +1 `bf_embers` (Tag 5, „Glut“) „Helped put the fire to bed“ [Option „Help Tobias rake the ash over the embers.“]
  - +2 `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) „Danced with Mama“ [Option „Ask Mama Odalys.“ › wenn !(s.flags || {})[k]]
  - +1 `nm_soup` (Tag 6, „Mamas Suppe nach dem Karren“) „Came back on the cart“
  - -1 `umb_tea` (Tag 11, „Tee mit Mama“) „Said 'walking' at my table“ [wenn nicht s.day > 11 › Option „"Walking."“]
  - -1 `umb_tea` (Tag 11, „Tee mit Mama“) „Missed my tea“ [wenn s.day > 11]
  - +1 `q_inya_leg` (Tag 12–75, „Under the Bunk IV – Das Bein, und Mama Odalys“) „Let her ask for herself“ [Option „Say nothing. Stand there.“]
  - -1 `q_inya_leg` (Tag 12–75, „Under the Bunk IV – Das Bein, und Mama Odalys“) „Lied to my face, nicely“ [Option „"It was my idea to keep it quiet."“]
  - +1 `q_livvie_tin` (Tag 25–61, „Two Columns III – Mamas Dose“) „Asked me for the tin“
  - +2 Freetime odalys „Helped with supper without being asked“ [wenn nicht !!s.flags[k] › Option „Pick up a knife and help with the plantains.“…]
  - -1 Freetime odalys „Called my kitchen 'facilities'“ [wenn nicht !!s.flags[k] › Option „"So this is the Commons kitchen facilities?"“]
  - -1 Freetime odalys „Agreed with the memo“ [wenn nicht !!s.flags[k] › Option „"What's the Chancellor like?"“ › Option „"May…]
  - +1 Freetime odalys „Dried the pans“ [wenn nicht !!s.flags[k] › Option „"Need a hand with the pans?"“ › wenn !s.flags…]
  - -2 Freetime odalys „Lied to my face about lunch“ [wenn nicht !!s.flags[k] › Option „Say you finished it. (You didn't.)“]
  - +1 Freetime odalys „Told her the truth about lunch“ [wenn nicht !!s.flags[k] › Option „"I left half."“]
  - +1 Freetime odalys „Worked the grill at the bonfire“ [wenn nicht !!s.flags[k] › wenn nicht s.day !== 5 › Option „"Can I help with the…]
  - -1 Freetime odalys „Skipped the food for the bottles“ [wenn nicht !!s.flags[k] › wenn nicht s.day !== 5 › Option „Skip the food and go…]
  - -1 Freetime odalys „Said to let Baylee burn“ [wenn nicht !!s.flags[k] › wenn nicht s.minutes >= 1080 › Option „"I'll carry th…]
  - +1 Freetime odalys „Carried the lemonade down to the cove“ [wenn nicht !!s.flags[k] › wenn nicht s.minutes >= 1080 › Option „"I'll carry th…]
  - +1 Freetime odalys „Asked how she was“ [wenn nicht !!s.flags[k] › Option „"How are you, Mama?"“ › wenn !s.flags[k]]
  - -1 Freetime odalys „Wanted someone else in my kitchen“ [wenn nicht !!s.flags[k] › Option „"How are you, Mama?"“ › wenn !s.flags[k] › Op…]
  - +1 System 95-recipes.js „Asked for the recipe“
  - +1 System 96-jobs.js „asked the right question“ [Option „"What does a good winner do?"“]
  - +1 System 96-jobs.js „settled it with a cut“ [wenn nicht at(J.n(s, id)) === i › wenn at(J.n(s, id)) === i › Option „"Cut for …]
  - +1 System 96-jobs.js „asked about her game“ [wenn nicht at(J.n(s, id)) === i › wenn nicht at(J.n(s, id)) === i › wenn at(J.n…]

### Grundhaltungen (Wissenskatalog `relBase`)

- willas>odalys +2 ab Tag 0 „friends“: He started in the Commons; her kitchen is still home on Sundays.
- baylee>odalys +2 ab Tag 3 „friends“: Fixes her steps and shutters; she feeds him for three.
- jessica>odalys +2 ab Tag 11 „protégé“: Secret cooking lessons on Thursdays. She has never been so bad at anything or enjoyed it so much.
- livvie>odalys +1 ab Tag 2 „owes“: Second helpings appear on her plate. She eats them and says thank you every time, and Mama pretends not to count.
- nathan>odalys +2 ab Tag 1 „friends“: The only person who can shut him up, usually with food.
- teobalt>odalys +2 ab Tag 13 „friends“: Organizes repair Saturdays for her bungalows though it is not his dorm.
- freddie>odalys +2 ab Tag 1 „friends“: Two helpings and nobody pours anything: the reason she comes down from the Tower for supper.
- joey>odalys +2 ab Tag 0 „friends“: He turns up at the Commons kitchen on Saturdays to flip pancakes. She lets him, and feeds him first.
- camille>odalys +2 ab Tag 0 „friends“: Soup arrives at the infirmary without being asked for.
- odalys>willas +2 ab Tag 0 „friends“: One of her babies who made good. She taught him to make rice.
- odalys>jessica +2 ab Tag 11 „mentor“: The fine lady who cannot boil an egg and comes back every Thursday to try. Odalys tells no one.
- odalys>baylee +2 ab Tag 3 „friends“: Her big quiet boy with the good hands.
- odalys>livvie +2 ab Tag 2 „friends“: Skinny as a fork and proud as a queen. Odalys feeds her by stealth and tells her so, loudly, at every meal.
- odalys>nathan +2 ab Tag 1 „friends“: Loud, hungry, rude: exactly her kind of boy.
- odalys>teobalt +2 ab Tag 13 „friends“: The clipboard boy from up the hill who fixes her boiler. She feeds him by force.
- odalys>camille +2 ab Tag 0 „friends“: That girl feeds everyone's troubles but her own; Odalys sends soup.
- odalys>abel +2 ab Tag 0 „friends“: He brings the best of the catch and stays for coffee. She always has a cup ready.
- odalys>maisie +2 ab Tag 3 „friends“: The girl with the goggles made the back burner work after eleven years. She gets the first plate.
- odalys>freya +2 ab Tag 2 „friends“: That one drinks her dinner if nobody stops her. Odalys stops her, with a plate.
- odalys>hedda +2 ab Tag 2 „friends“: Tiny, furious, and somebody's baby like the rest. She gets her own pot.
- odalys>tobias +2 ab Tag 2 „friends“: Hands like a boxer, manners like an altar boy at her table. She has told him she knows a rascal and to mind himself.
- odalys>trixie +2 ab Tag 2 „friends“: The bee child knows who was crying before Odalys does. Between them nobody on the row gets away with being sad.
- odalys>dmitri +2 ab Tag 3 „friends“: That one is awake when the rest are asleep and asleep when they are fed. She feeds him at midnight.
- odalys>rafa +2 ab Tag 1 „mentor“: The tall one from Rare Hall who walked in on the first day, chopped her onions and washed up her supper unasked. She gave him her sink that…
- odalys>tavita +2 ab Tag 0 „friends“: Her boy for four years and the only officer she lets inspect her kitchen. He washes up first.
- odalys>keoni +2 ab Tag 0 „mentor“: Her steward on the row: mends everything, scolds nobody. She feeds him double and tells him to grow a spine.
- odalys>cati +2 ab Tag 0 „friends“: The post girl can read her sister's handwriting, which is more than Odalys can.
- odalys>joey +2 ab Tag 0 „friends“: A Rare Hall boy who flips her pancakes on Saturdays. She feeds him first, because nobody else thinks to.
- abel>odalys +2 ab Tag 0 „friends“: Six years of snapper, delivered by hand, and a coffee at her counter afterwards.
- maisie>odalys +2 ab Tag 3 „friends“: Rebuilt Mama's oldest stove from pawn-shop parts and has eaten free ever since.
- freya>odalys +2 ab Tag 2 „friends“: Mama's kitchen is the one warm, loud, sober room she likes being in.
- hedda>odalys -1 ab Tag 2 „rivals“: Denounced her kitchen on the second day. Mama has kept a separate pot for her ever since and has never argued back, which is infuriating.
- tobias>odalys +2 ab Tag 2 „friends“: The only person on the island he calls 'ma'am'. Nothing has ever gone missing from her kitchen and nothing will.
- trixie>odalys +2 ab Tag 2 „friends“: Mama gets the first jar. Mama also gets told, every morning, how everyone on the row is feeling.
- dmitri>odalys +2 ab Tag 3 „friends“: Mama leaves a covered plate for him at night, since he misses every breakfast.
- rafa>odalys +2 ab Tag 1 „protégé“: On his first evening he washed up after supper without being asked; Mama asked him three questions and gave him her sink. She gave him a pe…
- tavita>odalys +2 ab Tag 0 „friends“: Four years at her table. He has turned down Rare Hall twice and tells people it is the rice.
- keoni>odalys +2 ab Tag 0 „protégé“: Mama is the warden and he is her hands. She pays him in second helpings and tells him he is too soft.
- cati>odalys +2 ab Tag 0 „friends“: Mama's spice parcels come addressed in three alphabets. Cati has learned to read two of them.
- ola>odalys +2 ab Tag 0 „friends“: Still eats at the Commons on Sundays when she can. Mama sets her a place.
- marisol>odalys +2 ab Tag 0 „friends“: Friends for decades. Odalys feeds them at six, Marisol at eleven.

Änderungen in Szenen:
- Haltung odalys→abel +1 (He sent her the good snapper again.) — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !((has_snapper&&!snapper_delivered)) › Option „"…]
- Haltung rafa→odalys +1 (Gave him her sink) — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- Haltung odalys→rafa +1 (Washed up as if he meant it) — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- Haltung rafa→odalys +1 (She took his onions seriously) — `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn nicht isle_rafa_done]

### Flags rund um "Mama" Odalys Fuentes (gesetzt → gelesen)

- `bf_danced_odalys` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) → nirgends gelesen
- `chal_odalys_no` ← `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“) → nirgends gelesen
- `fd_rev_odalys` ← System 96-market.js → nirgends gelesen
- `isle_odalys_asked` ← `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“) → `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“)
- `isle_odalys_peeled` ← `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“) → `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“)
- `livvie_tip_odalys` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) → nirgends gelesen
- `odalys_snapper` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rc_ask_odalys` ← System 95-recipes.js → nirgends gelesen
- `t8_mar_odalys` ← System 94-town-c.js → nirgends gelesen
- `t8_ola_odalys` ← System 94-town-b.js → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
