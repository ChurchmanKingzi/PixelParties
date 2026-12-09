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
- **Tag 1 (`meet_odalys`, `row_lunch`, `row_mama`, `supper_call`, `14-14-day1-commons.js`):** „Gray collar. You're one of mine.“; Bohnen, Reis, frittierte Kochbanane; „Twelve years with this stove. The left burner and I are not on speaking terms.“ (`odalys_x_left_burner`); die Regeln mit „TELL THE SPOON“; Vorstellungsrunde „your bungalow, your name and one true thing“; „Stand up, mijo.“ für den Wildcard; „Eighteen. Eight roofs' worth. Every one of them mine.“ (`odalys_x_loud_one`: Nathan ist nicht der meiste Ärger, nur der meiste Lärm).
- **Tag 2 (`day2_morning`, `46-day2-breakfast.js`):** Frühstück von sechs; „Sit! Eat! Today they put your names on a board, and nobody goes up on a board hungry!“; sie zählt die Teller und nennt Dmitri „always coming“.
- **Freetime (`talk_odalys_*`, `93-talk-g7.js`):** Schälen helfen (`talk_odalys_helped`), Pfannen, Grill, Kühlbox, Limetten vom grünen Stand am Kai (`odalys_x_limes`); week2 „The honeymoon is over; now I learn who you all really are“; nach Truth or Dare „I don't ask. I make eggs.“
- **Abend und Nacht:** „Quiet from ten means quiet. I did not say asleep. I said quiet.“; Suppe nach dem Night Market (`nm_soup`); Muschel-Fensterbank (`odalys_x_shell_sill`); Bolero-Radio (`odalys_x_boleros`); Dominosteine statt Karten (`odalys_x_dominoes`).
- **Widersprüche zur Bibel (offen gelassen, nicht vertiefen):** `odalys_x_coast_kitchens` („coast-road kitchens“) neben Bibel `odalys_6` (Lunch Counter in einer Stadt übers Wasser) – beides lässt sich als „erst die Küchen an der Küstenstraße, dann der Tresen“ lesen. `odalys_x_waits_for_abel` sagt zweiundzwanzig Jahre Fisch von Kapitän Stroud, die Bibel sechs Jahre; neue Texte nennen keine Zahl.
- **Rowan im Haus:** Rowan schläft in Bungalow 7 (mit Nathan und Baylee), sie in Bungalow 1. Frühstück 06:00, Abendessen 18:00, Ruhe ab 22:00.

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
