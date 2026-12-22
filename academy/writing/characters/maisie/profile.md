---
id: maisie
kind: profile
---

# Maisie Voltage — Profil

> Grundlage: Bibel `cast.CAST.maisie` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Maisie ist neunzehn, Table Tech auf dem Auxiliary-Track und die Tochter von Derek Voltage, Schrotthändler und Transportermechaniker am Kanalende einer alten Stahlstadt im Norden. Sie denkt mit den Händen und kann nichts Kaputtes kaputt lassen, auch nicht, was gar nicht kaputt war. An die Akademie kam sie wegen der einzigen funktionierenden Holo-Tische, an die sie herankam. Die flachen, flackernden Hologramme der Insel nimmt sie persönlich. Ihr Traum ist Licht, dem man die Hand geben kann. Unter der Fröhlichkeit sitzt eine Neunjährige, die zugesehen hat, wie ihr Vater zwei Finger an eine Presse verlor. Deshalb fragt sie bei jeder Maschine zuerst nach der Schutzvorrichtung, nie aber, ob man das Ding überhaupt bauen sollte. Diesen Bogen lernt sie erst in Akt 2.

## Stimme
- **Breit, nördlich, britisch (eine der zwei britischen Ausnahmen, mit Tobias):** Spieltext in britischer Schreibweise („colour“, „harbour“, „labelled“, „realise“). Mundart mit Maß, höchstens zwei Merkmale je Zeile: „love“ (zu allen, bedeutet nichts), „ta“, „owt/nowt/summat“, „me dad“, „me mum“, „were“ für „was“ („when I were nine“), „aye“, „champion“, „sound“, „an' all“, „mind“. Beleg: „Sound.“ (`tod_night`), „Ta. There. Fixed.“
- **Abgrenzung zu Tobias** (zweite britische Ausnahme, Spielgestalter 8.12.2026): Maisies Merkmale gehören nur ihr, Tobias' nur ihm. Sie sagt nie „ain't“, „you was“, „never“ für „didn't“, „graft“, „grass“, „skint“, „mither“, „dead easy“, „cheers“, „yeah?“ als Anhängsel. Ihre Rede ist warm und läuft; seine ist knapp und kalt. Prüfen: `python3 academy/tools/dialect.py maisie`.
- **Laut denken in Halbsätzen, während die Hände etwas anderes tun:** „Contact's furred up. Salt gets in, see, goes green, and then the poor thing can't decide if it's on or off.“ (`meet_maisie`). Erzählsätze zeigen ihre Hände (Schraubenzieher, Lötkolben, Haarklammer).
- **Maschinen als leicht unzuverlässige Freunde, Menschen ebenso:** „It's not broken. It's confused. There's a difference, and nobody ever checks.“, „It's just got sand in its feelings.“ (`talk_maisie_beach`). Höchstens ein solches Bild je Gespräch.
- **Fröhliches Fluchen auf Gegenstände,** nie auf Menschen; im Spieltext ohne Kraftausdrücke („you absolute article“, „get in, you beauty“).
- **Der Ernstfall:** Bei Schutzvorrichtungen und Händen in Maschinen wird sie scharf und schnell („Hands OFF the board, love —“, `talk_maisie_club_fair`; „Never, love. Not a quarter inch.“, `talk_maisie_evening1`). Dann entschuldigt sie sich kurz fürs Schreien, nicht für die Sache.
- **Der langsame Modus:** Kommt eine Idee, wird sie langsam und leise („the way she talks when an idea is arriving“, `tod_night`). Sie driftet ab und bittet, nach einer Minute auf die Bank zu klopfen (`maisie_x_drifts_off`).
- **Anrede für Rowan:** „love“ wie alle; „Rowan“, wenn sie ernst wird oder ihn lobt („You've got steady hands, you. Don't waste them.“). „lamp lad“ als Spitzname nur mit `maisie_ferry_met` (`tod_night`).
- **Tic (selten):** „Hold that a sec“, mit dem Reichen dessen, was sie gerade trägt. Höchstens einmal je Szene, viele Szenen ohne.
- **Sagt NIE:** „you can't do that“ zu jemand anderem; „it's sealed, leave it“; etwas Herablassendes über Werkzeug oder Leute, die etwas kaputt gemacht und es zugegeben haben; ein Wort über das Wesen der Hologramme oder „Medium“, das sie nicht kennt (CANON). Sie flirtet in Akt 1 nicht mit Rowan (`romance: false`). „love“ bleibt bedeutungslos.

## Dialogproben
- Stranger, Begrüßung: "Ey up. Mind the cable, love, it's live. Well. It's lively."
- Friendly, Begrüßung: "Rowan! Grand. Hold that a sec. No, the other end. Ta. Now stand there and be useful."
- Friend, Begrüßung (Abend, Bank): "Kettle's on the camping stove. Sugar's in the tin marked FUSES. Don't ask, it's a system."
- Trusted (in Akt 1 nicht erreichbar; für später): "Sit with me while I solder this. You don't have to say owt. It goes steadier with somebody there."
- Ärger (selten, nur bei Sicherheit): "No. Guard stays on. I don't care whose it is or how late we are. Guard. Stays. On."
- Verlegenheit: "I've gone and fixed your torch. You didn't ask. Sorry. I'll unfix it if you like. I won't, mind."
- Freude: "It came on! First time! Every Hero on Table Four, on the beat, like a choir! I could kiss that relay. I won't. It's hot."
- Über ihr Deck: "Robots on tick. They build summat brilliant on money they've not got, and you've to win before the bailiffs turn up."
- Über Rowans Deck: "Yours runs hot and fast. Lovely engine. I'd want a look at your cooling, mind."
- Wenn Rowan vom Vater weiß (`maisie_7`): "Me dad rang. Well, he sent a postcard of a ferry. He's drawn a thumbs-up on it. With the one that's left on that side."
- Wenn Rowan von seiner Trockner-Reparatur erzählt hat (`rowan_x_fixed_dryer`): "You did the belt yourself, on a dryer? Go on, then. Which way round did you put it?"
- Über die Insel-Hologramme (`maisie_x_holo_flat`): "Lantern slides with ambitions, every one. I'm not knocking ambition. I'm knocking the lantern."

## Geheimnisse
- **Maisie hat kein Geheimnis, das sie selbst kennt.** Der Kern der Bibel („What she does not know“) betrifft das Medium aus der anderen Welt, die Umbra Rares und Lucian Marrow, der an Tag 61 kommt. Das ist Akt 2 und **in Akt 1 tabu**. Keine Andeutung, dass „solid light“ möglich ist, kein Staub aus den Mosaiken, kein „additive“. Helical wechselt das Thema (Bibel-Bond), und das darf als Running Gag ohne Auflösung bleiben. Das Brummen der Anlage (`maisie_x_plant_hum`) ist eine bestehende Formulierung; neue Szenen verstärken sie nicht.
- **Der Vater an der Presse (`maisie_7`, `maisie_fear`).** Durch `tod_night` ist es halböffentlich (zwölf Zeugen), aber ruhig erzählt („Don't make it sad. He waves with the other one.“). Mehr gibt es in Akt 1 nicht: kein Unfallhergang, keine Schuldfrage. Ab Friend darf sie die Schutzvorrichtung an ihrer Bank antippen (Bibel `maisie_7` „how“).
- **Die Blechdose (`maisie_8`, offen).** Eine Dose mit jedem Bauteil, das ihr je versagt hat, beschriftet mit dem, was es sie gelehrt hat. Ab Friend als Vertrauensbeweis, frühestens Woche 3 (Vorschlag: Szene „The tin“, Schlüssel `maisie_8`).
- **Ob statt wie (`maisie_9`, offen):** Sie hat nie gefragt, ob etwas gebaut werden sollte. Das ist Material für Akt 2 (`maisie_e3`, Tag 60). In Akt 1 darf Rowan höchstens beiläufig fragen; sie hat darauf noch keine Antwort und merkt es nicht.

## Wünsche und Ängste
- **Will (Akt 1):** in die Anlage unter den Domes (bekommt sie über `maisie_6`). Ein brauchbarer Taucherhelm aus dem Pfandhaus („sixty; I've got eleven and a winch“). Der verspätete Holo-Tisch soll repariert werden, bevor deshalb jemand ein Spiel verliert. Rowan soll zeigen, wo der Lüfter an seinem Tisch sitzt (Versprechen aus `meet_maisie`). Und genug Bänke auf der Reihe, die legal sind.
- **Will (tief):** einem selbstgebauten Hologramm die Hand geben (`maisie_want`).
- **Fürchtet:** diejenige zu sein, die die Schutzvorrichtung abnimmt (`maisie_fear`). In Akt 1 als Reflex sichtbar (Waschmaschine, Lötstelle, Grate). Außerdem fürchtet sie versiegelte Geräte, Geheimniskram über Funktionsweisen und ein „stop“ ohne Begründung.
- **Fürchtet nicht:** Feuer (zu wenig), Lärm, Strom, Höhe (Palmen).

## Stärken und Schwächen
- **Stärken:** repariert alles. Hat ruhige Hände und versteht, dass Rowans Hände unter Beobachtung zittern (`maisie_x_dad_lathe`). Ehrlich, großzügig, fragt nach dem Wie, gibt zu, wenn sie etwas angezündet hat. Eine gute Mitbewohnerin (lässt Leona schlafen, spielt Fiona nicht nach). Hat sich den Zugang zur Anlage in einer Woche verdient.
- **Schwächen:** repariert ungefragt (sie arbeitet daran: `maisie_x_asks_first`). Zündet gelegentlich Dinge an (Fionas Vorhang zweimal, Auntie Brendas Vorzelt). Fragt nie, ob, nur wie. Kippt im Duell bei einem flackernden Holo-Tisch, weil sie dann die Seitenwand abschraubt, statt zu spielen (Bibel `duel.tilt`). Driftet ab. „Allowed's a big word.“

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Rowan ist ein Paar Hände. Sie reicht ihm Dinge, erklärt, was kaputt ist, und fragt, was er spielt. Optionen: halten, was man gereicht bekommt; fragen, wie es funktioniert (`maisie_like_4`); Fallen sind herablassende Werkzeugsprüche, „you can't build that“, ungefragtes Anfassen der Bank, eine Hand in der Maschine.
- **Friendly (26–50):** „Bench is open after supper.“ Er darf löten (unter Aufsicht) und bekommt Tee. Sie erzählt von Dad, vom Schrottplatz, von Auntie Brenda. Sie fragt nach seinem Tisch und seinen Händen. Neue Optionen: ihr etwas Kaputtes bringen (Bibel `maisie_e2`), beim Prototypentest dabeibleiben, auch wenn es brennt.
- **Friend (51–75, Akt-1-Obergrenze 67):** Sie baut ihm etwas (Bibel `flirt`, hier rein freundschaftlich): eine Bunklampe, eine Deckbox mit Scharnier. Sie zeigt die Schutzvorrichtung und die Blechdose. Er darf mit in die Anlage, wenn Helical es erlaubt. Optionen: ehrlich sagen, wenn ihm eine Idee gefährlich vorkommt, mit Begründung (`maisie_like_7`), und bleiben, um sie sicherer zu machen.
- **Trusted (76–100):** in Akt 1 nach heutigem Code nicht erreichbar. Gehört zu `maisie_e3` (um Tag 60). Keine Akt-1-Zeile darf Trusted voraussetzen.

## Wissenstore
- **`maisie_7` / `maisie_fear` (Vater, Schutzvorrichtung):** *Weiß Rowan es,* darf sie ab Friendly die Bank-Schutzvorrichtung antippen und ab Friend sagen, dass sie jede Maschine so baut, „as if me dad's going to use it“. *Weiß er es nicht,* kommt die Presse nicht vor; die Sicherheitsreflexe bleiben unkommentiert.
- **`maisie_3` / `maisie_want` (Hologramm zum Anfassen):** *Weiß er es,* fragt sie ab Friendly, ob er beim ersten Test dabei sein will („You'll get the second look. Leona gets the first.“). *Weiß er es nicht,* bleibt es bei „Projector lamps“.
- **`maisie_6` / `maisie_x_plant_grate` (Anlage):** *Sicher bekannt ist der Gitterrost.* Mit `maisie_6` berichtet sie ab Woche 2 von kleinen Reparaturen unten (Relais, Lüfter, Linsen). Was die Anlage „eigentlich“ tut, bleibt offen; Helical wechselt das Thema.
- **`rowan_x_hands_shake` / `rowan_x_first_table` / `maisie_x_dad_lathe` (Rowans Hände):** *Weiß sie es,* zeigt sie ihm ab Friendly den Lüfter seines Tisches (Erfüllung von `meet_maisie`) und vor der Cup Practice (Tag 16) einen Trick („Look at the fan, love. Not at them.“). *Weiß sie es nicht,* bleibt es bei Technik.
- **`maisie_ferry_met` („lamp lad“):** *Gesetzt:* Ab Friendly gilt der Spitzname; die Schottlampe der Fähre wird zum Running Gag („Still behaving, last I heard.“). *Nicht gesetzt:* kein Spitzname.

## Kontinuität
- **Tag 1, `meet_maisie` (Fähre):** Schottlampe auf dem Backbord-Laufgang, „tick, tick, tick like it wants a word“, Kontakt mit Grünspan. „Taking apart's when there's bits left over.“ Voltage steht auf der Geburtsurkunde: „Me dad says it's destiny. Me mum says it's why she nearly didn't marry him.“ Die Schweißbrille hat sie seit elf, vom Schuppenhaken genommen und später geschenkt bekommen. Versprechen: „I'll show you where the fan is on yours.“ (nicht eingelöst). Robots on credit, „same as me dad's van“.
- **Tag 1, `row_b4`/`talk_maisie_post_placement`:** Werkbank aus Tür und zwei Kisten, Verlängerungskabel; „lantern slide with ambitions“; Abdriften. Die Domes haben drei Projektorlampen weggeworfen. Der Anschlusskasten an Dome 2 brummt falsch (`maisie_x_humming_box`; ein Mann mit Schlüsselband hat es sich auf die Hand geschrieben und abgewaschen). Platzierung: Niederlage gegen Branden, Sieg in Runde 2.
- **Tag 1, `talk_maisie_evening1`:** Waschmaschine, die Socken frisst (elf Einzelsocken), Pfeffermühle mit einem Teil übrig. Fiona hat beim Essen ein tiefes Tischgebet gesprochen. „Never move a machine when somebody's hand's in it.“
- **Tag 2–5:** Gitterrost zur Anlage, Helical „looked at me like I'd licked it“. Mitte der Tafel, „Middle's grand.“ Table Practicum (Tag 3): fragt nach dem trägen Tisch 4, Helical lässt sie in die Anlage, Relais repariert (`maisie_6`). Sie hat Helical gefragt, ob er Leonas Vater sei (−1 bei Leona). Club Fair: Projektor von The Top Deck repariert, Crew-Abzeichen, AV-Crew und Bühnenlicht („dimmer board older than me mam“). Lichterketten in den Palmen am Bonfire, eine Birne geplatzt („ninety-five percent“).
- **Tag 3, `tod_night`:** „lamp lad“. Wahrheit: Fionas Vorhang (zweimal), Auntie Brendas Vorzelt und die Prototypen, die nach ihr heißen; oder „Taking the guard off summat“ und der Vater mit acht Fingern. Pflicht: Sie repariert mit einer Haarklammer das quietschende Megafon von Hedda (`tod_maisie_fix` bei der Mutprobe; Haltung hedda→maisie +1). Fionas Stimme spielt sie nicht nach. Sie schläft eine Stunde an Leonas Schulter.
- **Tag 6–7:** Messing-Taucherhelm im Fenster von Second Draw Pawn and Loan, „sixty; eleven and a winch“; Dad „twenty and a story“. Night Market: „a hundred lanterns and not one of 'em wired“. Funkgerät des Rettungsschwimmers mit Salz in den Kontakten. Fiona unter dem schwarzen Schirm, „I'm dead proud of her.“
- **Woche 2:** Tafel +2/−2, „holding steady“. Die Bank ist legal (Mama hat ein Formular unterschrieben, das Maisie geschrieben hat).
- **Feste Details:** Bungalow 4 mit Fiona und Leona; Overall, schwarze Jacke offen, Ärmel hoch, Sommersprossen; Mama Odalys' ältester Herd ist aus Pfandhausteilen neu gebaut (Bibel ab Tag 3, im Code noch nicht erzählt). „me mum“ (Fähre) und „me mam“ (Club Fair) stehen beide im Code; künftig „me mum“.
- **Flags, auf die Text reagieren MUSS:** `maisie_ferry_met`, `maisie_ferry_holo`, `maisie_bench_held`, `tod_asked_maisie`/`tod_dared_maisie`, `tod_fiona_secret`.
- **Ungelesene Flags:** `chal_maisie_no`, `rel_maisie_fiona`, `rel_maisie_leona`, `maisie_holo_island` (nur in `row_b4`).
- **Akt-1-Grenzen:** keine Andeutung von Medium, Mosaikstaub, Umbra Rares, Marrow (ab Tag 61) oder Santángels „additive“ (ab Tag 62). Kein Flirt mit Rowan.
- **Tag 3, `tod_night` (Ausbau 9.12.2026):** Ihre ungefragte Wahrheit: ein Toaster, der nur im Dunkeln toastet (Lichtsensor verkehrt herum; me dad aß einen Monat lang im Schuppen bei geschlossener Tür). Sie hat Fiona so einen **versprochen** („Done, love. It'll catch fire, mind.“).
- **Woche 2–3, Zweier-Begegnung mit Fiona (`mf_toaster_bench`, Tag 9–14; `mf_toaster_gift`, Tag 15–22; jeweils 21:00 an der Veranda von Bungalow 4, nur nach `tod_attended`):** Versprechen **eingelöst**. Erst baut sie ihn an der Verandabank mit Stirnlampe aus einem Toaster aus einem Skip am Hafen („nowt wrong with it but its manners“), Fiona „consulting“ (Ofenschwärze aus Mamas Schrank, Fahrradklingel, Sensor absichtlich verkehrt; „Fortnight, give or take. And a fire, give or take.“); Rowan kann die Stirnlampe halten (+1) oder „just buy her one“ sagen (−1). Dann die Übergabe: Rowan hält die Löschdecke, der Toaster funkt beim ersten Mal (Decke drauf +1 „Proper drill“, Pusten −1), Toast schwarz/golden. Fiona schenkt ihr **feuerfeste Strickärmel** („I'll be unstoppable.“) und zieht sie sofort an (`maisie_x_dark_toaster`).
- **Auf Fionas Route (Ausbau 9.12.2026; nur Alltag und Komik):** Mixer-Abend: hängt an der Bonfire Pit Lichterketten in eine Palme, war Fionas Probepuppe für die Rosennadel („Me overalls are like a colander.“); wartet nach dem Date im Morgenmantel unter der Verandalampe („I weren't waiting up, love. Lamp were flickering.“), Tür einen Zoll offen, „Well?“. Toaster mit zwei Schlitzen, zweiter Teller im Schrank. **`fiona_porch_supper`** (Tag 18–23, 19:30): „I'm the staff, love. I've got a tea towel and everything.“; Mamas Eintopf getragen („Carrying's half of cooking, mind.“), Tischtuchfransen fangen Feuer und sind sofort aus (mit den Ärmeln per Ellbogen; „Small ones don't count.“); Rowan kann ihr den dritten Stuhl anbieten (Geschichte: Dad startet einen Leichenwagen mit Zaundraht im Regen). „I'm FINE!“ aus der Küche. Will eine Bewertung am Morgen. Vorrat-Zeilen in `P_MAISIE` (Kerzentablett, Ärmel-Funke, „She hums now … Like a fridge“, „never once looked at the fire blanket“).
- **Quest „Ordinary Light“ (Tag 21–66, `71-q-maisie.js`):** Der Studiotisch von The Top Deck stirbt bei einer Aufzeichnung; Gani: „Fix it. Don't improve it. And not projector four.“ Sie baut ihn so um, dass ihr Scrap Plow als erste Creature der Insel läuft (Motor von Merrick, Lötzinn, Dex' Scanner, Silas' Prisma, Wrens acht Bilder, Jun-hos Takt, Helicals Anlage). In der Probenacht will sie die Sicherung überbrücken: Ein Nein **mit Grund** hält sie auf (Begrenzer, halbe Helligkeit); „Don't“ allein ist für sie kein Grund („Don't's a noise“). Brennt es durch, sitzt sie lange am Boden: „I took the guard off.“ Nach der Sendung geht ihre Hand durchs Licht: „Not yet.“, dann leiser. Andenken: die Sicherung aus ihrer Dose mit Etikett (`vars.maisie_fuse`). Danach Flag `maisie_table`, `vars.maisie_table_stage`; der Tisch läuft mit Messingkasten LIMITER. DO NOT BRIDGE. Ab Tag 61 fragt Marrow nach der Linse. Bex' vierzig Coins teilt sie genau mit Tomi (an seinem Geburtstag, Tag 65, „Birthday money and all“; sie verpasst dafür seine Tombola und schickt Rowan danach zu ihm). Holt Rowan Wrens Blätter nie ab, bringt Wren sie am Sendetag selbst; Maisie sagt es ohne Vorwurf („Said you'd be busy“). Am Nachmittag vor der Sendung liegt sie unter dem Tisch im Studio. Auf Sendung spielt sie ihr eigenes Debt-O-Tron-Deck, drei Scrap Plows „for luck“; Gani sagt „no credit on live telly“, sie: „I told him it’s not credit, love. It’s a loan.“
- **Quest „The Thing That Can't Be Scheduled“ (Teobalt):** Beim Rohrbruch in Bungalow 2 kommt sie (getroffen, Zuneigung ab 25) mit Werkzeug und kann das Rohr flicken (`q_teobalt_h_maisie`); warm-ländlich wie immer.

## Beziehungen
- **Fiona:** Mitbewohnerin. Den Spitzenvorhang hat Maisie zweimal angezündet, als Entschuldigung die Kerzenhalterung neu verdrahtet. Fionas Stimme spielt sie nie nach. Sie ist stolz, wenn Fiona in die Sonne geht.
- **Leona:** Mitbewohnerin. „The easiest roommate imaginable“: stellt gute Fragen zum Projektor und ist dann irgendwie nicht mehr im Raum. Maisie hat sie mit der Helical-Frage verletzt und weiß es. Leona darf beim Hologramm als Erste schauen, „she doesn't jump when things go bang“.
- **Helical (ab Tag 4):** der beste Lehrer, den sie je hatte. Er wechselt das Thema, wenn sie fragt, warum Hologramme nicht fest sein können. Das bleibt so.
- **Baylee (ab Tag 4):** Sie reparieren die Reihe zu zweit, er das Holz, sie die Drähte.
- **Hedda:** hat ihr das Megafon repariert und ungefragt eine Haarklammer geopfert. Hedda ist ihr etwas schuldig und weiß nicht, wie man das bezahlt; Maisie hat es vergessen.
- **Mama Odalys (ab Tag 3):** Herd aus Pfandhausteilen, seitdem isst sie umsonst; „Don't tell Mama“ bei jeder Stromabzweigung.
- **Tomi (ab Tag 5), Dex (ab Tag 6), Junho (ab Tag 8):** Teilequellen und Werkstattfreunde (Teile halbe-halbe; tote Vitrinen aus Dex' Laden; Stifthalter für Junho, ungebeten). Keoni (ab Tag 5) hat ihr eine richtige Zuleitung gelegt und die Sicherung beschriftet, statt sie zu melden. Gani (ab Tag 6) gab ihr ein Headset und eine Regel: nicht Projektor vier.
- **Wren (ab Tag 10):** Tinte und Hardware; Wren sagt, wie sich eine Karte anfühlen soll, und Maisie lässt den Tisch das tun.
- **Branden:** hat sie in neun Zügen geschlagen und um eine Revanche gebeten; sie hat „ta, love“ gesagt (Haltung +1 beidseitig).
- **Santángel (ab Tag 62), Marrow (ab Tag 63):** Akt 2; in Akt 1 nicht erwähnen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **weiblich (she/her)** · CM · commons B4 · Deck „Overdraft Mk. III (Debt-O-Trons)“ · nicht romanceable

### Auftritte in erzählten Szenen (34)

- Tag 1 08:00 · `meet_maisie` (character/optional, 61 Zeilen) — Auf dem windgeschützten Backbord-Laufgang steht ein Mädchen in öligem Overall auf einem umgedrehten Eimer, den Arm bis zum Ellbogen in einer tickenden Schottla…
- Tag 1 11:20 · `row_b4` (character/optional, 34 Zeilen) — Auf der Veranda von Bungalow 4 lötet Maisie an den Eingeweiden eines Projektors, Fiona sitzt mit Kerze und Sonnenschirm im tiefen Schatten, und Leona sitzt so …
- Tag 1 13:56 · `pl_r1_opponents` (spine/optional, 6 Zeilen) — Zwischen Runde 1 und 2 stehen die fertigen Spielerinnen und Spieler vor und in den Domes. Rowan spricht mit Rox, Rana, Tomi, Hedda, Inya, Ed und anderen; Natha…
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 7 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 15:13 · `placement_r3` (spine/mandatory, 5 Zeilen) — Die letzte Runde: elf Schritte von der Tür zum Stuhl. Rowans Gegnerin oder Gegner kommt aus der Commons-Reihe oder deren Umfeld (Nathan, Baylee, Leona, Dmitri,…
- Tag 2 11:00 · `or_tour_stations` (spine/mandatory, 5 Zeilen) — Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde en…
- Tag 3 07:10 · `bf_3` (frame/mandatory, 3 Zeilen) — Der Morgen nach der Rallye: Mama Odalys füttert fast alle Commons, die Rallye-Tafel hängt an der Schranktür, Tomi und Nathan rechnen ab, Freddie kommt als Besu…
- Tag 3 21:45 · `tod_night` (side/mandatory, 37 Zeilen) — Fionas Abend an der Bonfire Pit: zwölf Leute im Kreis, eine leere Flasche, vier Regeln. Freyas Truth oder Dare an Rowan entscheidet, wer seine Romance-Kandidat…
- Tag 4 11:15 · `lunch_4_tables` (frame/branch, 4 Zeilen) — Bei Nathan und Baylee wird die Feuerregel geprüft: Hat Rowan am Vortag „alles“ versprochen, fordert Nathan es ein. Bei der Kandidatin aus Truth or Dare (oder o…
- Tag 5 18:50 · `date_fiona` (side/branch, 3 Zeilen) — Fiona erscheint pünktlich zur Dämmerung, steckt Rowan eine getrocknete Rose an den Kragen und kündigt „a long plan“ an. Am Feuer tanzt sie mit ihm einen langsa…
- Tag 9–14 21:00 · `mf_toaster_bench` (side/optional, 7 Zeilen) — Abends auf der Veranda von Bungalow 4 baut Maisie den Toaster, den sie Fiona am Truth-or-Dare-Feuer versprochen hat: einer, der nur im Dunkeln toastet. Fiona „…
- Tag 15–22 21:00 · `mf_toaster_gift` (side/optional, 9 Zeilen) — Maisie übergibt Fiona den fertigen Toaster. Er funkt, Rowan hält die Feuerdecke, und Fiona schenkt Maisie dafür feuerfeste Ärmelschoner.
- Tag 18–23 19:30 · `fiona_porch_supper` (side/optional, 6 Zeilen) — Auf Fionas Route lädt sie Rowan zum Abendessen auf die Veranda von Bungalow 4 ein; Maisie ist „the staff“, mit Geschirrtuch über dem Arm und Mamas Eintopf. Ein…
- Tag 20 14:00 · `cup_f8_a` (main/optional, 3 Zeilen) — Türen um 14:00, Rowan wartet im Tunnel, wo der Lärm am schlimmsten ist; Viertelfinale auf der Arena-Bühne (Duell = Spiel 1, Spiel 2 erzählt). Zuschauer wählen …
- Tag 21–56 08:30 · `q_maisie_start` (side/skippable, 43 Zeilen) — Maisie drückt Rowan an einem Wochenendmorgen ihre Kabeltrommel in die Hand („Hold that a sec“) und nimmt ihn als Gesellschaft für ihren Bereitschaftsdienst mit…
- Tag 29–65 21:45 · `q_maisie_night` (side/skippable, 17 Zeilen) — Am Vorabend der Sendung holt Maisie Rowan ins dunkle Studio. Der Plow steht auf und macht zwei Schritte, dann fliegt die Sicherung. Maisie will sie „for one mi…
- Tag 30–66 18:10 · `q_maisie_show` (side/skippable, 38 Zeilen) — Maisie holt Rowan zur Sendung. Auf dem Tisch ein Messingkasten: LIMITER. DO NOT BRIDGE. Vor dem Spiel legt sie den Scrap Plow für die Kamera auf; er läuft, flü…
- Kurzauftritte (1–2 Zeilen): `ferry_arrival`, `pl_r1_watch`, `pl_r3_opponents`, `supper_call`, `day2_morning`, `day2_walk`, `or_lunch_tables`, `or_tour_commons_talks`, `lore1_frame`, `bf_4`, `bf_5`, `lunch_5_tables`, `sf_lesson`, `sf_friends`, `cup_f8_c`, `q_maisie_solder`, `q_teobalt_pipe`

### Kennenlernen (`met_maisie`)

- **Sicher** kennengelernt in: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“). Ab dann stellt sich Maisie Voltage **nie wieder vor**.
- Möglich auch in: `placement_r3` (Tag 1, „Placement Runde 3“), `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“), `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“), `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), Freetime maisie

### Was Rowan über Maisie Voltage erfahren kann (65 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `maisie_habit` [habit] asking 'hold that a sec' and handing over whatever she is carrying — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [über tod_turn › Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_…]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780]; Freetime maisie [wenn !s.flags["met_" + id]]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_anime` [hobby] She watches any anime where somebody builds something out of scrap, and shouts at the engineering. — *möglich*: Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]; Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k] › wenn nicht !!s.va…]
- `maisie_x_asks_first` [habit] She tries not to mend other people's things unasked, ever since next door's doorbell came back playing three tunes. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]
- `maisie_x_auntie_brenda` [family] She once set fire to her Auntie Brenda's caravan awning, and names her prototypes after her. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › wenn ni…]
- `maisie_x_clubs` [hobby] She joined the AV crew and theater lights, and fixed The Top Deck's projector at the Club Fair for a crew badge. — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_dad_lathe` [family] Her dad works at a lathe; his hands go steady once he stops being watched. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]
- `maisie_x_dad_talker` [family] Her dad can talk a shopkeeper into anything: 'twenty and a story'. — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_dad_watched` [family] When she built her first projector, her dad docked her pocket money, then stood watching it for a long while. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]
- `maisie_x_dorm` [history] She lives in Bungalow 4 in the Commons, with Fiona and Leona. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `meet_leona` (Tag 1, „Leona am Musterplan“) [über ferry_leona › wenn nicht met_leona › wenn !(chat_leona_ferry_1 && chat_leo…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_maisie_seen › wenn !s.flags["met_" + id]]; Freetime maisie [wenn !s.flags["met_" + id]]; +3
- `maisie_x_drifts_off` [tic] When a problem grips her she goes quiet and drifts off mid-task; she asks people to tap the bench if it lasts over a minute. — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "f…]
- `maisie_x_goggles` [history] She has had her welding goggles since she was eleven; she took them off a shed hook and was later given them. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]
- `maisie_x_northern_talk` [tic] She talks broad northern: 'love', 'owt', 'summat', 'me dad'. — *möglich*: `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht !!s.flags[P + "_done"] › wenn s.minutes > 780]
- `maisie_x_q_plow_first` [plan] The first Creature that ever walks across a duel table was to be her own Debt-O-Tron Model Scrap Plow, because it has a face and arms. — *möglich*: `q_maisie_start` (Tag 21–56, „Ordinary Light I – Der Tisch stirbt“)
- `maisie_x_real_surname` [family] Voltage really is on her birth certificate: her dad says it's destiny, her mother says it nearly stopped her marrying him. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie › Option „"Voltage? Is that your real name?"“]
- `maisie_x_ta_love` [tic] She calls everybody 'love' and says 'ta' for thanks. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_branden]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_maisie_seen › wenn !s.flags["met_" + id]]
- `maisie_x_talks_to_machines` [habit] She talks to machines like animals: pats a mended lamp and says good morning to it so it won't sulk. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn met_maisie › Option „"Is the lamp still behaving?"“ › wenn chat_maisie_fer…]; `meet_leona` (Tag 1, „Leona am Musterplan“) [über ferry_leona › wenn nicht met_leona › wenn !(chat_leona_ferry_1 && chat_leo…]
- `maisie_1` [trait] She has a workbench of projector parts on her bungalow porch, running off an extension cord nobody approved. — *möglich*: `row_boardwalk` (Tag 1, „Spaziergang über die Bungalow-Reihe“); `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]; `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; +1
- `maisie_2` [trait] She fixes anything that is put down near her, including things that were not broken. — **sicher**: `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); *möglich*: `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]; `meet_leona` (Tag 1, „Leona am Musterplan“) [über ferry_leona › wenn nicht met_leona › wenn !(chat_leona_ferry_1 && chat_leo…]; +5
- `maisie_3` [trait] She wants to make a hologram solid enough to touch, and talks about it as a matter of when. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "f…]; `q_maisie_start` (Tag 21–56, „Ordinary Light I – Der Tisch stirbt“); Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_4` [trait] Her deck is a row of machines that borrow against the future and has to win before the debt comes due. — *möglich*: `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie › Option „"Whatever wins. What about you?"“]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_maisie_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn Y3(s) === "maisie"]; +1
- `maisie_5` [trait] She grew up in a scrapyard up north and built her first projector from a car headlamp at eleven. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_6` [trait] She is the one student allowed into the hologram plant under the Trial Domes, and she earned it in a week. — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_7` [trait] Her father lost two fingers to a press when she was nine, and she has been making machines safer ever since. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › wenn ni…]
- `maisie_8` [trait] She keeps a tin of every component that ever failed on her, labeled with what it taught her. — *möglich*: `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“)
- `maisie_9` [trait] She has never once asked whether a thing should be built, only how. — **offen**
- `maisie_x_table_tech` [trait] She is a table tech on the Auxiliary track and wears the black jacket open over her overalls, sleeves shoved up. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_maisie]
- `maisie_x_bench_legal` [event] Her porch workbench is legal now: Mama signed a form, which Maisie wrote. — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_burned_curtains` [event] She has set fire to Fiona's curtains twice. — **sicher**: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › wenn ni…]
- `maisie_x_dark_toaster` [event] She kept her promise from the Truth or Dare fire and built Fiona a black toaster with a bicycle bell that only toasts in the dark; it sparked on its first night, and Fiona knitted her fireproof sleeves. — *möglich*: `mf_toaster_gift` (Tag 15–22, „Die Übergabe des Toasters“)
- `maisie_x_fairy_lights` [event] At the Bonfire Mixer she strung fairy lights through the palms off the bungalow four circuit; one bulb went. — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_humming_box` [event] She warned the staff that the junction box at Dome 2 hums flat, and nobody listened. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_maisie_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_parkin_tin` [event] Her dad sent her a tin of parkin from home; she rations it, and gives Tobias exactly two pieces and no more until Friday. — **sicher**: `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“)
- `maisie_x_placement` [event] In the placements she lost to Branden and won her second game; her last game decided between 1–2 and 2–1. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“) [wenn Y3(s) === "maisie"]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_placement_r1` [event] She lost to Branden in her first placement game. — *möglich*: `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_branden]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_maisie_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `maisie_x_placement_r2` [event] She won her second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `maisie_x_plant_grate` [event] On the orientation tour Professor Helical caught her looking down the grate into the hologram plant under the Trial Domes; she means to go back, with a reason. — **sicher**: `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“); *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_q_burned` [event, tief] The night before the live show she bridged a blown fuse on the studio table. Projector four smoked and Gani's spare headset melted on its hook. Nobody was hurt; she sat on the floor a long time: "I took the guard off." — *möglich*: `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) [wenn nicht !NIGHT(s)]; `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“)
- `maisie_x_q_limiter` [event] She built a limiter into the studio table, a brass box marked DO NOT BRIDGE: the hologram runs at half brightness, all the way. — *möglich*: `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) [wenn nicht !NIGHT(s)]; `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) [wenn !NIGHT(s)]; `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“)
- `maisie_x_q_not_yet` [event, tief] After the show she put her hand into the walking Scrap Plow and it went straight through the light. "Not yet," she said, and once more, quieter. — *möglich*: `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“)
- `maisie_x_q_table_died` [event] The studio table of The Top Deck died on camera in the middle of a game. Gani gave her until the live show: "Fix it. Don't improve it. And not projector four." She said "Aye. Course." — *möglich*: `q_maisie_start` (Tag 21–56, „Ordinary Light I – Der Tisch stirbt“)
- `maisie_x_q_walked` [event] On The Top Deck, live, her Scrap Plow walked across the studio table: the first Creature that ever did, on any duel table. — *möglich*: `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“)
- `maisie_x_slept_on_leona` [event] At Fiona's Truth or Dare she fell asleep on Leona's shoulder for an hour; Leona let her, and says it's fine. — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime leona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_week1_steady` [event] On the first weekly sheet she was up two and down two: holding steady, as her dad would say. — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_holo_flat` [opinion] She thinks every hologram she has seen, the island's included, is flat and flickering: 'a lantern slide with ambitions'. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › Option „"What are you building, Maisie? Is that a hologram …]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › Option „"Is that the one you mean to shake hands with, Mais…]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_plant_hum` [opinion] She says the hologram plant under the domes hums, and not like it's meant to: 'like it's got summat to say and nobody's asked'. — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_x_q_inbetween` [opinion] She says the Creatures on the island's duel tables only stand and flicker because nobody ever drew the pictures in between; a walk is a lot of pictures flicked fast. — *möglich*: `q_maisie_start` (Tag 21–56, „Ordinary Light I – Der Tisch stirbt“)
- `maisie_want` [want, tief] To shake hands with a hologram she built. — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › Option „"What are you building, Maisie? Is that a hologram …]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_fear` [fear, tief] Being the one who takes the guard off: hurting somebody with a thing she made. — *möglich*: `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › wenn ni…]; `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) [wenn nicht !NIGHT(s)]
- `maisie_like_1` [like] Being handed a broken thing — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_like_2` [like] An extra pair of hands that does what it is told — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie › Option „Hold the lamp cage steady for her.“]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "f…]
- `maisie_like_3` [like] Scrap, salvage, a good skip — *möglich*: `mf_toaster_bench` (Tag 9–14, „Maisie baut den Dunkel-Toaster“)
- `maisie_like_4` [like] Questions about how it works — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie › Option „"What's wrong with it?"“]; `q_maisie_start` (Tag 21–56, „Ordinary Light I – Der Tisch stirbt“) [Option „"The ones in between?"“]
- `maisie_like_5` [like] People who own up when they break something — **offen**
- `maisie_like_6` [like] Chips, strong tea, bench-side company — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_like_7` [like] Being told honestly when an idea is dangerous — with reasons — *möglich*: `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) [wenn !NIGHT(s)]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_like_8` [like] Her roommates — *möglich*: `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [über chat_row_b4 › wenn !(chat_maisie_done && chat_fiona_done && chat_leona_don…]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_dislike_1` [dislike] 'You can't do that' — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_dislike_2` [dislike] Being told to stop without being told why — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]; Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_dislike_3` [dislike] Sealed units and warranty stickers — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_dislike_4` [dislike] Machines with the guards removed — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_dislike_5` [dislike] Anyone touching the bench mid-solder — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_dislike_6` [dislike] Secrecy about how things work — *möglich*: `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie › Option „"Rowan Vance. Table tech — you mend the holo-ta…]
- `maisie_dislike_7` [dislike] Being patronized about tools — *möglich*: Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
- `maisie_secret` [secret, tief] Maisie is the daughter of Derek Voltage (real name; he says it was destiny), scrap dealer and van mechanic at the canal end of an old steel city up north, and grew up among dead televisions. She is a maker in the bone: she thinks with her hands, cannot leave a broken thing broken, and came to the Academy on the Auxiliary tech track because it has the only working holo-tables she could get near. The island's holograms are rudimentary — flat, flickering, the Creatures not even properly animated — and she regards that as a personal insult. Her dream is touchable light. (canon v2) What she does not know: the medium she lacks exists, and it is not of this world. Solid light needs dust from the island's mosaics, the material of the other world, and the only things ever made with it are the Umbra Rares; she would not even know where to begin reproducing one. Lucian Marrow, arriving on Day 61, already has what she is looking for (the medium in his own Umbra Rare and the frequency that wakes it), and he will become her rival. Her arc: learning to ask whether, and building the guard nobody else thought of. — **offen**
- `maisie_deck` [deck] Plays Overdraft Mk. III (Debt-O-Trons). — *möglich*: `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]

### Was Maisie Voltage über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); **sicher** `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan Vance. Seven. I'm — happy to be here."“]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn row_b4_names]
- `rowan_x_beat_gideon_ferry` He beat Gideon at the ferry table; Gideon carried his duffel down to Bungalow 7. — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `rowan_deck` Plays Gather That Storm!. — `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_x_fast_deck` His deck is very fast; he finishes games long before most tables. — `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]
- `rowan_x_prize_deck` His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and unsleeved. — `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]
- `rowan_x_laundromat_work` He folds sheets at his Aunt Dee's laundromat. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Rowan. I fold sheets. Aunt Dee's laundromat."“]
- `rowan_x_online_handle` Online he plays as Best_Tarleinn and sits in the top ten of the ladder. — `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“) [Option „"Best_Tarleinn."“]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie › Option „"Online, mostly. I've never sat at a …]
- `leona_1` Nobody remembers seeing her at any qualifier, and she changes the subject pleasantly when asked how she got i… — `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_leona]
- `leona_x_unnoticed` People overlook her and forget she is in the room, so they talk and act in front of her; she says it is her f… — `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["m…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Try it.“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"No. Not with everyone watching."“]; `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › Opti…]
- `fiona_x_hides_jokes` She makes deadpan jokes and asks people not to tell the others that she does. — `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [über chat_row_b4 › wenn !(chat_maisie_done && chat_fiona_done && chat…]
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
- `rowan_x_aunt_dee` He was raised by his Aunt Dee above her laundromat. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › wen…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `rowan_x_fixed_dryer` He once broke a dryer at his aunt's laundromat, then fixed it himself (the belt). — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I…]
- `rowan_x_threw_mouse` He once threw a computer mouse at a wall after a bad ranked game. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"A mouse. I threw it at a wall after a ba…]
- `rowan_x_laundromat_light` His aunt leaves the laundromat light on when he is out. — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]; `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them about the light in the laundromat.“]
- `sammy_x_imitates_fiona` He copies Fiona's walk, her pauses and her manner, and takes notes on them. — `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_3` Top ten on the online ladder, and has never once played on a physical table in front of people. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them you learned the game on a cracked phone.“]
- `rowan_x_shell_lie` At the Bonfire Mixer he told the talking shell a tall story and swore it was true; Hedda called it, and Mama … — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“) [Option „Tell them a tall story, and swear it's true.“]
- `rowan_x_shell_story` The talking shell came to him at the Bonfire Mixer. — `bf_round` (Tag 5, „Die Muschel geht noch einmal herum“)
- `rowan_x_ff_door` After Freya's First Friday he let a very drunk Freya pull him to her door, past her own rule; Hedda and her f… — `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“) [über ff_late › wenn nicht DR(s) >= 3 › Option „"I'll take her."“ › üb…]
- `rowan_x_q_maisie_booked` Bex booked him live on The Top Deck against Maisie, on the studio table once Maisie had fixed it: a whole gam… — `q_maisie_start` (Tag 21–56, „Ordinary Light I – Der Tisch stirbt“)
- `rowan_x_q_maisie_dont` The night before the show he only said "Don't" when Maisie bridged the fuse. She did it anyway, and projector… — `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) [wenn nicht !NIGHT(s) › wenn NIGHT(s) === "dont"]
- `rowan_x_q_maisie_lamp` The night before the show he held the work light while Maisie bridged the fuse, and projector four burned. — `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) [wenn nicht !NIGHT(s) › wenn NIGHT(s) === "held"]
- `rowan_x_q_maisie_why` The night before the show he told Maisie no when she wanted to bridge the fuse, and said why. She put the wir… — `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) [wenn !NIGHT(s)]
- `rowan_x_q_maisie_show` He played Maisie live on The Top Deck on the studio table she rebuilt, the night her Scrap Plow walked. She g… — `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“)
- `rowan_x_beach_volleyball` He played volleyball for the Commons on Beach Day. — Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]

### Affection zu Rowan

- Start: **8** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("maisie", n)` prüft den Zuwachs ab Start (n = Zielwert − 8).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 8.
- Quellen (76):
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]
  - +1 `placement_r3` (Tag 1, „Placement Runde 3“) „A proper game“ [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht …]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Fair question, fairly asked“ [wenn nicht met_maisie › Option „"Are you allowed to take the ship apart?"“]
  - +2 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Asked what was wrong“ [wenn nicht met_maisie › Option „"What's wrong with it?"“]
  - +2 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Held the cage“ [wenn nicht met_maisie › Option „Hold the lamp cage steady for her.“]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Knew what table tech is“ [wenn nicht met_maisie › Option „"Rowan Vance. Table tech — you mend the holo-ta…]
  - +2 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Told her straight“ [wenn nicht met_maisie › Option „"Online, mostly. I've never sat at a real table…]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Asked about the bill“ [wenn nicht met_maisie › Option „"Whatever wins. What about you?"“]
  - +2 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Asked about the goggles“ [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Remembered the dog“ [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]
  - +2 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Took the idea seriously“ [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_…]
  - +3 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Asked about her work“ [wenn !row_b4_seen › Option „"What are you building, Maisie? Is that a hologram …]
  - +3 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Remembered the handshake“ [wenn !row_b4_seen › Option „"Is that the one you mean to shake hands with, Mais…]
  - +2 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Asked how it works“ [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "f…]
  - +3 `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) „Lent a hand“ [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "f…]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Held the joint“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › Option „Hold i…]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Knew his own machine“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
  - +1 `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) „Played on the bench“ [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.v…]
  - +1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Looked with her“ [Option „Kneel down next to Maisie and look.“]
  - +1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Got the pea“ [Option „Help Maisie with the pea diagram.“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Fixed his own dryer“ [Option „"Truth."“ › Option „"A dryer. At my aunt's laundromat. Then I fixed it,…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Steadied for me“ [Option „"Dare."“ › Option „Try it.“]
  - +1 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Laughed with me“ [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › wenn ni…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Took it gently“ [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › wenn ni…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Knew when to hush“ [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie › wenn ni…]
  - +2 `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) „Let me fix summat“ [über tod_turn › Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_…]
  - +1 `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) „Chose her ledger“ [über lt4_love › wenn !ASK(s) › Option „Pick Maisie's: a spring.“]
  - +1 `mf_toaster_bench` (Tag 9–14, „Maisie baut den Dunkel-Toaster“) „Tested the sensor for me“ [Option „Hold the headlamp while she tests it.“]
  - -1 `mf_toaster_bench` (Tag 9–14, „Maisie baut den Dunkel-Toaster“) „Said I should just buy one“ [Option „"Wouldn't it be easier to just buy her one?"“]
  - +1 `mf_toaster_gift` (Tag 15–22, „Die Übergabe des Toasters“) „Smothered it and didn't flap“ [Option „Drop the fire blanket over it.“]
  - -1 `mf_toaster_gift` (Tag 15–22, „Die Übergabe des Toasters“) „Blew on a spark“ [Option „Blow the spark out.“]
  - +1 `fiona_porch_supper` (Tag 18–23, „Abendessen auf der Veranda“) „Sat the staff down“ [Option „Pull out the third chair for Maisie.“]
  - +1 `fiona_porch_supper` (Tag 18–23, „Abendessen auf der Veranda“) „Praised the carrying“ [Option „"The stew's excellent, Maisie."“]
  - +1 `q_maisie_start` (Tag 21–56, „Ordinary Light I – Der Tisch stirbt“) „Asked how it works“ [Option „"Coughing how?"“]
  - +1 `q_maisie_start` (Tag 21–56, „Ordinary Light I – Der Tisch stirbt“) „Asked how it works“ [Option „"The ones in between?"“]
  - +1 `q_maisie_start` (Tag 21–56, „Ordinary Light I – Der Tisch stirbt“) „Asked how it works“ [Option „"The ones in between?"“]
  - +1 `q_maisie_solder` (Tag 21–66, „Ordinary Light II – Die zehn Tage“) „Brought the good solder“ [Option „Buy it for Maisie.“ › wenn (s.coins || 0) >= 6]
  - +1 `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) „Said the true reason“ [Option „"No. And here's why."“ › Option „"Your dad's press had a guard on it. F…]
  - -1 `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) „Said don't and nothing else“ [wenn nicht !NIGHT(s) › wenn NIGHT(s) === "dont"]
  - +3 `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) „Told me no, and why“ [wenn !NIGHT(s)]
  - +3 `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“) „The Scrap Plow walked“
  - +1 `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“) „Asked about the show“
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 Freetime maisie „Held the lamp“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Told her she can't“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime maisie „Believed in the hologram“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime maisie „Helped with the machine“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Moved the machine with her arm in it“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Offered to help me get the guard off“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Told her to stop without a why“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Talked down my tools“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +2 Freetime maisie „Sat and listened to the workshop with her“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Offered to knock on the bolted door“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Told her to leave it alone“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +2 Freetime maisie „Listened to the machine with her“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Asked if she ever switches off“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime maisie „Encouraged her to fix the nurse's drawer“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +2 Freetime maisie „Helped her rescue a motor from the skip“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Worried the boatmen would mind“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Said it was too late for soldering“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +2 Freetime maisie „Held the lamp at her bench“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime maisie „Fair question“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Talked down to her about tools“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime maisie „Held the screwdriver“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime maisie „Asked if it was safe“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - -1 Freetime maisie „Touched the bench mid-solder“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime maisie „Held the palm tree still“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - +1 Freetime maisie „Kept lookout for Mama“ [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]
  - … und 6 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- baylee>maisie +2 ab Tag 4 „friends“: She showed him how the generator works and let him hold the heavy end. They don't need to talk much.
- tomi>maisie +1 ab Tag 5 „teammates“: Anything with a wire in it goes to Maisie. She has never once padded a repair bill.
- wren>maisie +2 ab Tag 10 „friends“: The first person on the tech side who asks what the hologram is FOR.
- santangel>maisie +2 ab Tag 62 „protégé“: A first-year who has built by hand what his lab cannot. He means to have her working for him.
- odalys>maisie +2 ab Tag 3 „friends“: The girl with the goggles made the back burner work after eleven years. She gets the first plate.
- dex>maisie +2 ab Tag 6 „friends“: Takes his rubbish away and brings it back working. He has stopped charging her for sleeves.
- marrow>maisie +2 ab Tag 63 „protégé“: She is building blind, on a porch, what he already owns. Given the medium she would be the process; without it she is a rival worth buying …
- leona>maisie +1 ab Tag 1 „roommates“: Maisie talks about her projector to anyone who will listen, and Leona listens to all of it. She likes her more than she meant to.
- maisie>fiona +1 ab Tag 1 „roommates“: Bungalow 4. Maisie has set fire to Fiona's lace curtain twice and rewired her candle sconce as an apology.
- maisie>leona +1 ab Tag 1 „roommates“: Bungalow 4. Leona is the easiest roommate imaginable — she asks good questions about the projector and then somehow is not in the room.
- maisie>helical +2 ab Tag 4 „protégé“: The Prof let her into the plant under the domes within a week. He is the best teacher she has had, and he changes the subject when she asks…
- maisie>wren +2 ab Tag 10 „friends“: Ink and hardware: Wren tells her what a card should feel like and Maisie tries to make the table do it.
- maisie>baylee +2 ab Tag 4 „friends“: They fix the row between them: he does wood, she does wires.
- maisie>odalys +2 ab Tag 3 „friends“: Rebuilt Mama's oldest stove from pawn-shop parts and has eaten free ever since.
- maisie>santangel -2 ab Tag 62 „distrusts“: He came to see her bench, asked which 'additive' she had in mind, and smiled wrong.
- maisie>marrow +1 ab Tag 63 „owes“: The man from the company offered her a lab, a stipend and parts she could never afford. She has not asked what it is for.
- maisie>dex +2 ab Tag 6 „friends“: Lets her have the dead display cases and broken card scanners from the back of the shop.
- maisie>tomi +1 ab Tag 5 „teammates“: He finds parts; she fixes what he sells. They split it straight down the middle.
- maisie>junho +2 ab Tag 8 „friends“: Brings him broken things to be precise about, and built him a stylus holder he did not ask for.
- maisie>gani +2 ab Tag 6 „protégé“: The stage manager gave her a headset and one rule: not projector four.
- maisie>keoni +2 ab Tag 5 „protégé“: The steward ran her porch a proper lead and labeled the fuse instead of reporting it.
- fiona>maisie +1 ab Tag 1 „roommates“: Maisie is noise, sparks and kindness. Fiona knits her fireproof sleeves.
- helical>maisie +2 ab Tag 4 „mentor“: The best student he has ever had, building on a porch what his plant cannot. He is proud of her and uneasy about where it leads.
- junho>maisie +2 ab Tag 8 „friends“: Her tolerances are appalling and everything she makes works. He has started a document about it.
- keoni>maisie +2 ab Tag 5 „mentor“: Her porch workbench is not authorized. He ran her a proper lead and labeled the fuse.
- gani>maisie +2 ab Tag 6 „mentor“: The first-year in welding goggles asks better questions than the second-years. He has given her a headset and forbidden her projector four.

Änderungen in Szenen:
- Haltung leona→maisie +1 (Watched her talk kindly to a lamp) — `meet_leona` (Tag 1, „Leona am Musterplan“) [über ferry_leona › wenn nicht met_leona › wenn !(chat_leona…]
- Haltung leona→maisie +1 (Watched her talk kindly to a lamp) — `meet_leona` (Tag 1, „Leona am Musterplan“) [über ferry_leona › wenn nicht met_leona › wenn !(chat_leona…]
- Haltung fiona→maisie +1 (Refused to do her voice) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_da…]
- Haltung hedda→maisie +1 (Mended her squealing megaphone) — `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [über tod_turn › Option „Toward Maisie.“ › wenn !tod_asked_m…]
- Haltung fiona→maisie +1 (Kept her promise from the fire) — `mf_toaster_gift` (Tag 15–22, „Die Übergabe des Toasters“)
- Haltung maisie→fiona +1 (Knitted her fireproof sleeves) — `mf_toaster_gift` (Tag 15–22, „Die Übergabe des Toasters“)
- Haltung branden→maisie +1 (She said 'ta, love' after he beat her) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_branden]
- Haltung maisie→branden +1 (He beat her in nine turns and asked her for another game) — `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_maisie_seen]
- Haltung leona→maisie -1 (Asked whether Professor Helical is her father) — Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id]…]
- Haltung maisie→leona +1 (Let her sleep on her shoulder at Truth or Dare) — Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id]…]
- Haltung leona→maisie +1 (Slept on her shoulder at Truth or Dare; she didn't mind) — Freetime leona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !(s.day === 7 && s.minutes < from) › wenn !!s.flags[k]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]
- Haltung bex→maisie +1 (Caught one of her references) — Freetime bex [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"]…]

### Flags rund um Maisie Voltage (gesetzt → gelesen)

- `chal_maisie_no` ← `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) → nirgends gelesen
- `lt4_ledger_maisie` ← `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“) → nirgends gelesen
- `maisie_bench_held` ← Freetime maisie → Freetime maisie
- `maisie_ferry_holo` ← `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), Freetime maisie
- `maisie_ferry_met` ← `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Logik in 42-truth-or-dare.js
- `maisie_holo_island` ← `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“)
- `maisie_table` ← `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“) → Logik in 71-q-maisie.js, Logik in 93-talk-g1.js, Logik in 93-talk-g2.js
- `q_maisie_alone_told` ← `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) → `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“), `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“)
- `q_maisie_ended` ← `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“) → Logik in 71-q-maisie.js
- `q_maisie_frames` ← `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“) → `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“), Logik in 71-q-maisie.js
- `q_maisie_gani_told` ← `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) → `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“)
- `q_maisie_limiter` ← `q_maisie_night` (Tag 29–65, „Ordinary Light III – Die Probenacht“) → nirgends gelesen
- `q_maisie_prep_told` ← `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“) → `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“)
- `q_maisie_show_late` ← `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“) → `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“), Logik in 71-q-maisie.js
- `q_maisie_won` ← `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“) → nirgends gelesen
- `q_maisie_wren_self` ← `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“) → `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“), Logik in 71-q-maisie.js
- `q_teobalt_h_maisie` ← `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“) → `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“)
- `rel_maisie_fiona` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → nirgends gelesen
- `rel_maisie_leona` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `meet_leona` (Tag 1, „Leona am Musterplan“) → nirgends gelesen
- `tod_asked_maisie` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime maisie
- `tod_dared_maisie` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime maisie

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
