---
title: Hauptplot
---

# Hauptplot

> Pflichtlektüre für jede Hauptplot-Szene (ganz), für alle anderen Szenen bis zum Tag der Szene. Der obere Teil ist von Hand geschrieben und fasst den Makroplot zusammen. Der untere Teil („Verlauf“) entsteht aus den Szenenkarten mit `strand: main`.
> **Quelle des Makroplots ist die Bibel** (`academy/pa-data.json`): `plot.CANON` (Autorität für alles Übernatürliche), `plot.ACTS`, `plot.MYSTERIES`, `plot.ENTITIES`, `plot.GUEST`, `plot.TIMELINE`, `plot.STATUS` (was gilt, was OFFEN ist). Hier steht nur die Übersicht. Was als OPEN markiert ist, wird in Szenen **nicht** erfunden.

## Die Kampagne in einem Absatz

Rowan Vance, 19, Online-Top-Ten-Spieler, der noch nie an einem echten Tisch vor Publikum gespielt hat, kommt als „Wildcard“ an die Pixel Academy auf Caldera Key. Das erste Jahr läuft über fünf Akte und 210 Tage. Akt 1 ist eine sonnige Schulkomödie mit einem leisen Rätsel im Hintergrund. Ab der Nacht von Tag 26 kippt sie: Ein Komet schlägt ein, ein Besucher (ein „Analyzer from the Cosmic Depths“, eine Sonde von Argos) nistet sich in einem Erstsemester ein, und hinter allem steht eine reale andere Welt, die Welt von Pixel Parties, die durch ein natürliches Portal im Vault erreichbar ist.

## Akte (Bibel `plot.ACTS`)

| Akt | Tage | Titel | Stimmung (Kurzform) | Stand |
|---|---|---|---|---|
| 1 | 1–26 | Gray Collars | sonnig, witzig, leicht salzig; Ankunftsnerven, erste Tischduelle; darunter ein rosa Licht in der Nacht | **geschrieben** (Tag 1–2 vollständig, danach Ereignisse, Nebenstränge, Arc 1) |
| 2 | 27–60 | The Morning After | dieselbe Schule mit einem falschen Ton; Meteor-Begeisterung, dann leises Unbehagen; Menschen werden krank, wie Medizin es nicht erklärt | geplant (Bibel), nicht geschrieben |
| 3 | 61–105 | The Other Side | die Tür geht auf; eine Handvoll Leute bereitet sich auf die andere Welt vor | geplant, vieles OPEN |
| 4 | 106–165 | The Champion's Table | OPEN, hängt vom Ausgang der Expedition ab; Schulkalender fest | OPEN |
| 5 | 166–210 | What Was Wagered | Interschool Cup, Founder's Festival, Abschluss; Ende OPEN | OPEN |

Jeder Akt hat in der Bibel `foreground` (was im Vordergrund steht) und `mustNotHint` (was **nicht** angedeutet werden darf). `brief.js` druckt beides für den Akt der Szene. Akt 1 verbietet unter anderem jede Vorahnung des Besuchers, des Kometeneinschlags, von Schaden an Menschen, des Portals als Tatsache, der Manifestation von Umbra Rares und der wahren Identität der Helicals.

## Mysterien (Bibel `plot.MYSTERIES`)

| Id | Mysterium | Wo es in Akt 1 steht |
|---|---|---|
| M1 | Das Licht hinter den Bungalows (Hook-Up Haunting, `plot.ENTITIES.hookup_haunting`) | slow burn: rosa Licht und Kichern ab der Nacht 2/3, Eberhart plötzlich in Hedda verliebt; bleibt bei Tag abstreitbar; Mittelteil und Auflösung OPEN |
| M2 | Die Partnerin, die aus dem Krater zurückkam | erst ab Tag 26/27; Host ist immer Rowans Romance-Partnerin (Route → Freya, sofern nicht beendet → höchste Affinität; `src/60v-visitor-host.js`); in Akt 1 jede Romanze als Romanze spielen, niemand hervorheben, schützen oder betrauern; Lilias Captain's Choice und die Aufnahme ins Battle Team (Pflicht) liegen davor |
| M3 | Die Assimilierten | Akt 2 |
| M4 | Chuck Kabooms verlorene Jahre | Akt 1 nur als Komik: Geschichten, die seltsam genau sind |
| M5 | Die Umbra Rares | Akt 1 nur alte Zeitungsmeldung („pyrotechnics“) und Sammlergerüchte |
| M6 | Umbra House und die Neun | **Arc 1 „Keep Off“** (siehe unten), Akt 1 |
| M7 | Der Mann mit dem Begleiter (Lucian Marrow) | Akt 1 höchstens ein Name auf einer Plakette |
| M8 | Der Hüter | später |
| M9 | Zwei Helicals | Akt 1: zwei Leute, die im selben Ton „coincidence“ sagen |

## Was in Akt 1 bisher geschrieben ist

- **Schuljahr (`spine`):** Tag 1 (Fähre, Ankunft, Placements, Abendessen, erste Nacht), Tag 2 (Frühstück, Ladder-Tafel, Orientation, Campus-Tour, Battle Team, Town Rally), dazu die Kalenderabende Bonfire Mixer (5), Night Market (6), Movie Night (11), Freya's First Friday (12) und der Friday Night Draft (26).
- **Nebenstränge (`side`):** Freyas Abende, Fionas Truth or Dare (Tag 3) samt Romance-Route bis zum Mixer-Date, Sammy & Fiona, Teobalt & Freddie.
- **Hauptplot (`main`):** Arc 1 „Keep Off“ um Umbra House und Viktor (Tag 2–26). Der Verlauf steht unten.
- **Freetime:** Gesprächsstufen jeder Figur bis „week2“ (ab Tag 8 bis Aktende dieselbe Stufe plus Zeilenvorrat; siehe FREETIME.md).

Noch nicht geschrieben: Unterricht und Noten, Freshman Cup (Tag 19–20), die übrigen Kalendereinträge der Wochen 2–4, der Mittelteil des Hook-Up Haunting und die Nacht von Tag 26.

## Arc 1 „Keep Off“

**Prämisse.** Umbra House, das geschlossene vierte Haus der Akademie, wird dieses Jahr wiederbelebt und renoviert (Handwerker werktags 07–15 Uhr, nur außen: „Inside's Mr. Kaboom's"). Vor neun Jahren, an einem Donnerstag, dem 13. Oktober, ging Hausvorsteher Hale mit acht Umbra-Schülern los; niemand kam zurück. Offiziell: Höhleneinsturz. Viktor (Commons, Bungalow 5), der einzige Sohn von Prof. Aleksander Hale, will hinein: Er war zwölf, als der Vater verschwand; vor drei Jahren brachte ihm ein anonymes Paket (von Ashdown) Hales Feldjacke, Kompass und Tagebuch. Nicht zu verwechseln mit Dmitri Volkov (Bungalow 6), der mit den Verschwundenen nichts zu tun hat. Rowan wird – je nach Vertrauen – sein Begleiter, sein Deckmantel oder sein Verräter. Der Arc endet an der Tür im Keller und mit einem Termin bei Silas in Raum 9 (Sonntag, Tag 28).

**Die vier Bewegungen**
- **I „Closed" (Tag 3–7, offen bis ~26):** Lore-Stunde (Tag 3) und Design-Stunde (Tag 5) setzen das Thema; Erkundung frei wählbar: Zaun, Jahrbuch (31 Gesichter, 8 ausgeschnitten + Hausvorsteher; Courier-Index „survey party delayed by weather"), Konservierung (Tariq), Pfarrer-Spaziergänge, Ed und Teobalt am Zaun, Chuck auf dem Dach (Tag 5–22), Mulligan (Tag 6–20), Pfandleihe (Stub Sa 15. Okt.: die „four on the Saturday boat" sind die übrigen Umbras).
- **II „Rope" (Tag 7–14):** Seilnacht mit Viktor (Tag 7/8) bzw. Schlucht (Tag 8); Folge: Müdigkeit oder Handgelenk (`umb_viktor_wrist` als Rückfallpfad). Silas' Lampe, Schlösser, Ausrutscher; zweiter Gang (Tag 9–14). Ab Tag 10 Lore-Hinweis, Rowans Deckung im Unterricht (`umb_cover`), Einladung, Hales Tagebuch („Tomorrow, the crossing. Imogen will keep the time and hold the line. If I am right, they are not pictures." – zwölf Seiten fehlen, Paket kam vor drei Jahren).
- **III „Inside" (Tag 13–23):** Feld (13), Ruinen-Nacht (15–17), Ashdown danach (= Imogen, Hales Doktorandin, „He was my teacher"), Teobalts Liste, Spülküche (18–21), Eds zweiter Gang, Noors Charter-Notiz (Jahr 3, „twelfth intake"), Geisterwache Tag 22 (draußen oder drinnen) mit Meldung an Tavita oder Schweigen am Tag 23, Sturm.
- **IV „The Door" (Tag 24–26):** Sternenhinweis und -figur (24), Platte (25 vormittags), die Tür (25, 22:30), Morgen danach / Viktors Sonntag (26), letzter Abend.

**Figuren.** Viktor (Antrieb; Hales Sohn), Silas (Schlüssel, ölt Schlösser; Schlüssel 9 und schwarzer Steinschlüssel am Leuchtturm-Ring; sitzt in Raum 9, dort hängt Viktors Kinderzeichnung), Tavita (Aufsicht/Regeln), Ashdown/Imogen (Zeugin, Narbe), Josie (= J. HART, Ex-Umbra), Chuck (Dach, Anwerbung offen), Ed, Teobalt, Noor, Mulligan, der Pfarrer, Tariq.

**Spielerentscheidungen und Flags**
- Vertrauen `viktor_trust`: zwei Ausflüge (`umb_rope_held` / `umb_second_walk` / `umb_ruins_night`) oder einer + `umb_covered_viktor`, ergänzend `aff_viktor` ≥ 5 + `umb_trust_extra`. `viktor_cut_off` sperrt alles.
- Lügen gegenüber Silas (`umb_lied_silas`: Linse, Vorhängeschloss `umb_lied_silas_lock`, Junge `umb_lied_silas_boy`; Silas hält in `umb_door` die jeweilige vor) und Tavita (`umb_lied_tavita`, `umb_tavita_wrote`, `umb_tavita_tea`); Meldung `told_tavita` schließt die Tür.
- Jacke (`umb_took`) in der Spülküche (vom Haken genommen und sofort zurückgehängt; in `umb_door` gestehbar); `umbra_entered`, `umb_lamp_seen`; Tür-Ablehnung `door_declined`.
- Torbedingung Tür: Vertrauen + `umbra_entered` + `umb_lamp_seen`, ohne `told_tavita`/`door_declined`.

**Fest am Ende von Akt 1:** Hale + acht Schüler sind fort, die „Höhleneinsturz"-Version ist brüchig; Gull Rock trägt neun Initialensätze (D.O. und A.H. mit zwei Strichen); Imogen hielt das Seil; Hale glaubte an ein „crossing"; Silas weiß mehr und hat den Termin gesetzt.
**Offen:** was hinter der Tür liegt, ob die Bilder „keine Bilder" sind, die zwölf fehlenden Seiten, wer das Paket schickte, Chucks Anwerbung, Josies Nachtgeschichte (reserviert für `c_m6_josie_night`).

**Bibelgrenzen (mustNotHint Akt 1):** nichts Kosmisches ausgesprochen; niemand verletzt außer dem Handgelenk; Portal nie als Tatsache; Hale nie lebend gezeigt; Charter bleibt Tradition; Chucks Anwerbung bleibt offen; Josies Nacht bleibt aufgespart.

**Bekannte Brüche:** keine offenen (Jacke `umb_took` und der Kinoabend an Tag 25 sind behoben). (Anhörung `umb_hearing`/`umb_hearing_after` und `umb_tired_am` waren Reste des alten Umbra-Plots und sind entfernt, Spielgestalter 8.12.2026.)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Verlauf des Hauptplots (aus den Karten, Strang `main`)

### Tag 2, 11:10 — Der Blick auf Umbra House am Ende der Quad-Runde (`or_umbra`, Pflicht)

Letzte Station der Quad-Runde: Tavita dreht die Commons-Gruppe nach Norden. Auf dem Grat steht Umbra House, halb eingerüstet. Tavita nennt es „Building site. Keep off.“, die Gruppe liefert Seltenheit, Gerücht, ein gerades Dach und Inyas grüne Tür; bei pünktlichem Start stehen Teobalt und Noor von Rare Hall noch am Becken. Rowan fragt, stachelt Ed an oder schaut nur.

Festgelegt:
- Flag `or_umbra_seen`. Ein dreistöckiges Haus mit Schieferdach auf dem Nordgrat, halb eingerüstet; oben blitzt etwas wie ein geöffnetes Fenster.
- Tavita: „Umbra House. The fourth house. Shut nine years; they've been doing it up since the summer. … Building site. Keep off.“ (`tavita_x_umbra`). Mr. Grieve hat den einzigen Schlüssel zum Tor (`silas_dislike_6`, `ed_4`).
- Nathan: Umbra wie die Seltenheit, die schwarze Kante. Tomi: „Fifteen in ten thousand.“ Nathan wiederholt Tomis Gerücht vom Frühstück (`nathan_x_haunted_theory`).
- Baylee: „Roof's straight. … Damage sags.“ (`baylee_x_roof_straight`).
- Inya: „The door used to be green. … In the brochure.“ (`or_inya_green_door`, `inya_x_green_door`).
- Tomi nimmt Wetten an, wer zuerst durch den Zaun kommt (`tomi_x_umbra_book`).
- Nur wenn Rare Hall noch am Becken steht (`ort_rh_wait`, pünktlicher Start):
  - Teobalt: Die Häuser seien nach der Seltenheitstabelle benannt, die oberste Stufe wurde geschlossen und wird jetzt wieder geöffnet, „nobody has said for whom“ (`teobalt_x_rarity_houses`).
  - Noor: Auf der Karte im Charter-Heft ist Umbra durchgestrichen, als einzige Änderung ohne Datum („That line does not.“, `noor_x_undated_line`). `umb_noor_note` (Tag 18) liest dieses Wissen und erzählt es dann nicht neu.
- Wahl (`vars.or_umbra_pick`):
  - `ask`: „Who's it being done up for?“ → Tavita +1.
  - `fence`: Ed unterstützen → Ed +1, Tavita −1, „First one's free, bro.“ (`ort_free_used`).
  - `rarity`: nur mit Rare Hall am Becken.
  - `watch`: Rowan schweigt und beobachtet (`rowan_x_watched_umbra`); Leona schaut genauso.

### Tag 3–26, 07:00 — Der Morgenrundgang der Kanzlerin (`umb_vicar_walk`, optional)

Werktags um sieben auf dem Quad: Die Kanzlerin geht mit schwarzem Notizbuch die Kolonnade ab und notiert jeden Riss. Am Nordende dreht sie Umbra House auf dem Kamm (Gerüst, Radio, erster Hammer) genau so weit die Schulter zu wie man einem Bekannten ausweicht. Rowan grüßt, fragt nach Umbra House oder schaut nur.

Festgelegt:
- Die Kanzlerin läuft werktags (ab Tag 3) 07:00–07:40 ihren Rundgang über den Quad, notiert Risse, tote Lampen, lose Bänke; Umbra House sieht sie nie an (`vicar_7`). Die Baustelle ist schon um sieben laut (Radio, Hammer).
- Gruß: "Mr. Vance. You're up. Good."
- Frage (nur mit `or_umbra_seen` oder Wissen `tavita_x_umbra`/`vicar_x_umbra_closed`): "Works. The works are the Founder's business. The position is: it is closed to students. That is the whole of the position." → `umb_vw_asked`, `vicar_dislike_3`, Zuneigung vicar −1.
- Setzt immer `umb_vw1` und `vars.umb_vw_day`.
- Die Formel „That is the (whole of the) position“ ist ihr Refrain (auch in `umb_vicar_walk2`). Die Arbeiten erklärt sie zur Sache des Gründers, nicht zu ihrer.

### Tag 3, 08:40 — Glocke zur ersten Lore-Stunde (`umb_lore_bell`, Verzweigung)

Tag 3 (Mittwoch), 08:40: Die Glocke vom Clock Tower ruft zur ersten Stunde Lore & History in der Lecture Hall. Rowan geht hinauf (direkt weiter in `umb_rollcall`) oder schwänzt. Ist er bis 09:00 nicht erreichbar, springt stattdessen `umb_lore_late` ein.

Festgelegt:
- Lore & History of the Game liegt mittwochs um 09:00 in der Lecture Hall; Tag 3 ist die erste Stunde (Unterricht gibt es sonst noch nicht, die Stunde selbst liefert `umb_rollcall`).
- Auf dem Quad strömen die Erstsemester zur Halle; Nathan (falls bekannt): "Lore! First proper class! I've got three pencils! Baylee's got none, he says he'll remember it!"
- „Go up“ setzt `umb_lore_go` und führt pünktlich in `umb_rollcall`. „Skip it“ setzt `umb_lore_skip`: kein Namensaufruf, kein `umb_lore_late`; Ersatz ist Eds Zeile in g2 (liest `scenesDone.umb_rollcall`).
- Diese Karte und `umb_lore_late` sind Alternativen: genau eine der beiden läuft (je nachdem, wo Rowan um 08:40–09:00 ist).

### Tag 3, 09:00 — Zu spät zur ersten Lore-Stunde (`umb_lore_late`, Verzweigung)

Hat Rowan die Glocke verpasst, merkt er zwischen 09:00 und 10:00, dass Lore schon läuft. Er geht trotzdem hinauf (dann `umb_rollcall` in der Fassung „zu spät“) oder lässt es.

Festgelegt:
- Hingehen setzt `umb_lore_go`; `umb_rollcall` springt ab 09:03 in den Zweig „late“: Rowan erlebt den Namensaufruf nicht, bekommt `umb_lore_late` und einen Bleistiftpunkt in Ashdowns Register ("The dot means late. Three dots mean we talk.").
- „Let it go“ setzt `umb_lore_skip` (wie Schwänzen).
- Nur eine der beiden Karten `umb_lore_bell`/`umb_lore_late` läuft.

### Tag 3, 09:00 — Namensaufruf bei Professor Ashdown (`umb_rollcall`, überspringbar)

Erste Lore-Stunde: Professor Ashdown ruft die Namen auf Papier auf. Bei „Hale“ stockt ihr Bleistift einen Atemzug lang, „Hale, V.“, und aus der hintersten Ecke antwortet Viktor „Present“, ohne dass sie aufsieht. Rowan beobachtet sie, beobachtet Viktor oder schreibt mit; danach der Überblick „Spiel, Liga, Academy, Pixel Planet“ (`lore1_frame`) mit Flavor text als Beweismittel und einer Folie vom Ruinenfeld. Wer zu spät kommt, sitzt allein mit Viktor in der letzten Reihe.

Festgelegt:
Auf jedem Pfad, wenn die Szene läuft:
- Ashdown führt als Einzige ein Papierregister, jede Woche ("You'll find I'm the only one who does."); Feldweste, Bleistift im Haarknoten und ein zweiter hinterm Ohr. 38 Leute im Saal (Rowan schreibt als Einziger von Hand).
- Reihenfolge im Register (kanonisch): Abernathy (Cas, "Present and accounted for" in Sendestimme, dann leise "…here."), Al-Sayed (Noor, "Present" auf die halbe Sekunde), Bell, Blackwood, Fullington, Hale, Halvorsen (Baylee, antwortet eine Zeile zu spät und dann laut noch einmal), Helical …, Vance.
- Bei „Hale“ hält ihr Bleistift einen Fingerbreit über dem Papier an; „Hale, V.“; Viktor sitzt in der hintersten Ecke, sie sieht als Einzige bei ihm nicht auf und liest den nächsten Namen zu schnell. Nach der Stunde ist Viktors Platz leer, niemand hat ihn gehen sehen.
- Vortragszitate: "Flavor text is evidence. Weigh it like evidence. The Founder's tales are evidence too. Of what the Founder believes." · "The surface mosaics are decorative. Probably. That's the published view, and it's the one in the exam." · "The island keeps its own counsel. So should a good historian, until she has two sources." Folie: Mosaik vom Ruinenfeld, eine Figur mit breitem Hut und Stab. Trixies Käfer entkommt, Hedda fragt nach dem Fisch.
- Die Vorlesung ab 09:12 steht seit 14.12.2026 in `lore1_frame` (Karte `lore1_frame`: drei Ebenen, Pixel Planet, Monia); die hier genannten Vortragszitate und Folie kommen dort vor.
- Sitzplatz (pünktlich) nach der Wahl beim Frühstück (`bf_3`): Regelfall und `bf3_seat_nathan` neben Nathan und Baylee, eine Reihe vor der leeren Rückreihe (Nathan: "There's NOBODY in the back row. … That's suspicious."); `bf3_seat_rana` zweite Reihe links neben Rana, die wortlos ihre Tasche vom Stuhl nimmt.
- Setzt `umb_lore_attended`, `umb_rollcall_done`; Ende 10:31 am Quad.

Je nach Wahl:
- Ashdown beobachten → `umb_rc_ashdown`, Rowan lernt `ashdown_x_hale_pause` (pünktlich) bzw. `ashdown_8` (zu spät: sie sieht nur zur Rückreihe, wenn Viktor wegsieht).
- Viktor beobachten → `umb_rc_viktor`, `viktor_x_watches_ashdown` (er sieht sie an "the way you'd take a bearing on a landmark").
- Mitschreiben → `umb_rc_notes`, `rowan_x_handwritten_notes`; Ashdown bemerkt den einen Bleistift (TELL an Ashdown) und Rowan sieht `ashdown_8`.
- Zu spät (`umb_lore_late`, Bleistiftpunkt): Kennt Rowan Ed und Viktor, erzählt Ed auf den Stufen "She said Viktor's name like it was HOT" → `ashdown_x_hale_pause`.

Wissen: Viktor wird hier nicht vorgestellt (kein `met_viktor`). Warum Ashdown stockt, bleibt offen; niemand erklärt den Namen.

### Tag 3–19, 19:30 — Die Leichenschau am Tischende (`umb_inquest`, optional)

Nach dem Abendessen sitzen Viktor und Leona am Ende von Mamas langer Tafel, ein Salzstreuer zwischen ihnen wie eine Schachuhr: Er erzählt alte ungelöste Fälle, flach wie ein Wetterbericht, sie zerlegt sie nach Knox' Regeln. Rowan kann den Fall Umbra House öffentlich auf den Tisch legen (Leona ertappt Viktor dabei, einen Fall falsch zu erzählen), ihn Viktor später unter vier Augen sagen, einen anderen Fall bringen oder zuhören.

Festgelegt:
- Termin: Mo/Mi/Fr, Tag 3–19 außer 5, 8, 10, 18 (also Tag 3, 12, 15, 17, 19), 19:30–21:00 in Mamas Küche. Die Reihe nennt es bald „the inquest“.
- Erster Besuch: Pennick Strand (eine Fußspur hinaus, keine zurück) und Knox' zehnte Regel (Zwillinge) → `met_leona`, `met_viktor` (Viktor Hale), `leona_x_viktor_cases`. Später: Dunmarrick lock '52 (Geisterkahn, warmer Kessel; Knox' zweite Regel: nichts Übernatürliches) oder Wexley harbor clocks '79.
- Umbra-Fall öffentlich (wenn Rowan das Haus gesehen hat): Rowan nennt gerades Dach/lotrechte Wände/Gerüst zum Streichen, Baylees "damage sags" und/oder das zerschnittene Jahrbuch. Leona: "A building closed for damage that shows none, and opened again with a paintbrush. … Knox would call that a clue the reader was meant to see." Viktor erzählt schnell "The Harrowdale schoolhouse. Seventy-one" (Schaden wartet manchmal); Leona: "That isn't how the Harrowdale case goes. You told it right last week." (vor Tag 8: "the first time") Viktor wäscht seine Tasse ab und geht. → `umb_inquest_public`, `leona_x_noticed_viktor_lie`, leona +1, viktor −1 (mit Vertrauen) bzw. −2 und Fehltritt (ohne). Leona weiß nun von Rowans Zaunbefund.
- Unter vier Augen (mit `umb_rope_held`): auf den Stufen von Bungalow 5 → "I've seen it. … Not at the table. Good." +1, `umb_inquest_private`, Vertrauensprüfung.
- Anderer Fall (`umb_inquest_other`): Leonas elf Notausgänge (nur wenn bekannt; "You remembered.") oder die Turmuhr, die jeden Sonntag zurückgestellt wird ("That's maintenance." – "It's a case if somebody wanted it fast."). Zuhören → leona +1.
- Leona ist laut Kanon Feldagentin; hier nur Krimi-Liebhaberin, nichts andeuten.

### Tag 4–26, 07:00 — Der Rundgang, ein zweites Mal (`umb_vicar_walk2`, optional)

An einem späteren Werktag dieselbe Runde, dasselbe Schulterdrehen am Nordende, „as if it were a step in a drill“. Rowan grüßt (sie lobt beinahe), fragt (erneut) nach Umbra House oder sieht nur zu.

Festgelegt:
- Läuft frühestens am Tag nach `umb_vicar_walk`, einmal; setzt `umb_vw2`.
- Gruß: "Mr. Vance. Twice in a week. … Keep it up." (höchstens sechs Tage nach dem ersten Rundgang, `umb_vw_day`; später "Mr. Vance. Again.").
- Hat Rowan schon gefragt (`umb_vw_asked`): "Positions do not move, Mr. Vance. That is what makes them positions. … You asked me that already. I remember who asks me things." → vicar −1.
- Hat er noch nicht gefragt (aber kennt das Haus): dieselbe Antwort wie beim ersten Mal, `umb_vw_asked`, `vicar_dislike_3`, vicar −1.
- Die Kanzlerin merkt sich, wer sie nach Umbra House fragt.

### Tag 4–26, 08:00 — Am Zaun von Umbra House (`umb_fence`, optional)

Rowan steigt den Kammweg hinauf zum Bauzaun um Umbra House: Gerüst an der Südfront, Bautrupp, vernagelte Fenster, ein zurückgebundener Vorhang, ein frisch geöltes Vorhängeschloss und ein abgemeißeltes Wappen. Allein oder mit Ed, Leona oder Teobalt ruft er die Arbeiter an, läuft den Zaun ab (die geflickte Lücke), rüttelt am Schloss oder peilt das Dach.

Festgelegt:
Das Haus (Kanon, auf jedem Pfad):
- Drei Stockwerke schwarzer Vulkanstein, Schieferdach; Südfront in Gerüst (drei Lagen, grünes Netz). Bautrupp vom Festland werktags 07:00–15:00 (Radio mit Akkordeon, Schieferdecker, Fensterrahmen); weißer Van auf einem Wirtschaftsweg, der hinter dem Haus nach Norden führt. Außerhalb der Arbeitszeit: Werkzeug unter Plane, Mischer.
- Seite ohne Gerüst: alle Fenster von außen vernagelt, ordentlich. Wände lotrecht, kein Riss, Dachfirst schnurgerade. Oben zwischen zwei Brettern ein Vorhang, noch zurückgebunden.
- Alter Maschendraht mit rostigen „DANGER · UNSAFE STRUCTURE“-Schildern, neue Stahl-Bauzaunfelder daran. Bauschild "RIDGE PROPERTY · RESTORATION WORKS · NO UNAUTHORIZED ENTRY"; am alten Tor älter "STRUCTURAL DAMAGE · NO ENTRY · BY ORDER" ohne Datum, ohne Unterschrift.
- Das Vorhängeschloss (schwarzes Eisen, faustgroß) glänzt vor Öl. Über der Tür das fast weggemeißelte Wappen: ein facettierter Edelstein – ein viertes Wappen für ein viertes Haus.
- Setzt `umb_fence_seen`, `rowan_x_umbra_fence`. Begleitung `vars.umb_with`: Ed (mit `talk_ed_buddy`, "Daylight! Never alone!"), Leona (Zuneigung ab 3, wenn sie nirgends steht) oder Teobalt (über `umb_fence_teobalt`).

Menü (je einmal):
- Arbeiter anrufen (nur werktags 07–15, `umb_fence_called`): "Roof, gutters, windows, paint. Outside. … Inside's not ours, kid. Inside's Mr. Kaboom's. We don't so much as lean on that door." und "the old fella with the keys … He counts us in and he counts us out."
- Zaun ablaufen (`umb_fence_walked`, `umb_fence_cut_seen`): hinten ein Feld von oben bis unten aufgeschnitten und mit grünem Gartendraht wieder zugedreht. Ed will durch: „Ed. No.“ → `umb_ed_kept_out`, ed −1; Lachen → Ed lässt es selbst ("Not YET"). Leona: "Cut with bolt cutters, mended with garden wire. Two different people, or one person on two different days."
- Schloss rütteln (`umb_rattled`): lauter Klang, die Arbeiter starren; kennt Rowan Silas' Abneigung, lernt er `silas_dislike_6`.
- Dach peilen (`umb_fence_roof`): Daumen-Probe, gerade; mit Teobalt → `umb_teobalt_roof`.
- Beim Wiederkommen (Fassung „again“): Ed gibt Tomis Gerücht weiter ("making it a HOUSE again … For the best of the BEST. Black collars! Higher than Spectral!"), Leona: "You hire them to get a house ready. The question is for whom." → `umb_fence_rumor`.

Nicht aufgeklärt: wer den Zaun schneidet und flickt (Viktor, erst `umb_scullery`), wer das Schloss ölt (Silas, `umb_locks`), für wen das Haus hergerichtet wird.

### Tag 4–26, 08:00 — Jahrbuch Band drei und der Courier (`umb_yearbook`, optional)

In der Bibliothek zieht Rowan Band drei der Jahrbücher heraus: die Umbra-House-Seite mit schwarzen Kragen, acht ausgeschnittenen Gesichtern in der ersten Reihe und dem ausgeschnittenen Hausvater („—nder Hale“). Er kopiert die Zeile, zeigt das Buch Shirin oder schaut nur, stellt es exakt oder bündig zurück und findet zwei Fächer weiter im Courier desselben Jahres vier herausgeschnittene Ausgaben, deren Schlagzeilen der Index noch verrät.

Festgelegt:
Auf jedem Pfad (wenn die Szene läuft):
- Am Westfenster stehen elf Jahrbücher in grünem Leinen, eins für jedes Schuljahr der Akademie, REFERENCE ONLY. Band drei steht einen Finger breit vor und ist dünner.
- Umbra-House-Seite: 31 Gesichter vor dem dreistöckigen Haus, alle Kragen schwarz ("No house on campus wears black. Nine years ago, one did."). In der ersten Reihe acht saubere, eckige Löcher, Namen geschwärzt. Auf der Kollegiumsseite fehlt der Hausvater; übrig: "—nder Hale, Archaeology, Housemaster". → `umb_yearbook_seen`, `rowan_x_yearbook_cut`. Acht plus eins: neun.
- Rowans Gedanken knüpfen an, was er kennt: Viktor Hale aus Bungalow 5, „Hale, V.“ beim Namensaufruf, die leere Zeile HALE, V. auf dem Charter-Klemmbrett, „Hale?“ am Brunnen; "Could be a common name. Could be."

Je nach Wahl:
- Abschreiben → `umb_yearbook_copied` (später Tauschgut bei Viktor).
- Zu Shirin (nur wenn sie am Pult ist) → `umb_yearbook_shirin`: "It's cut. It's been cut since before I came. It's reference only, and I'm not allowed to mend it. … Those are three different facts."
- Zurückstellen genau einen Finger vor → `umb_yearbook_exact` (Viktor prüft das: "I checked."); bündig → kein Flag.
- Courier (sofort oder später über die Stelle „Bound volumes of the Courier“): Im Band jenes Jahres fehlen vier Herbstausgaben, sauber an der Falz geschnitten; der Index listet sie: "PROF. HALE TO ADDRESS ASSEMBLY · HOUSE CUP: UMBRA TAKE THE STONE TABLE · UMBRA SURVEY PARTY DELAYED BY WEATHER · NOTICE FROM THE CHANCELLOR'S OFFICE". Kein Unfall, kein Gedenken, nichts im ganzen Herbst. → `umb_courier_index`, `rowan_x_courier_index`.

Nicht aufgeklärt: wer Jahrbuch und Courier geschnitten hat; was „survey party“ war. Viktor hat das Jahrbuch schon in seiner ersten Nacht gefunden (`umb_journal`).

### Tag 4–7, 11:00 — Ed wartet am Zaun (`umb_fence_ed`, optional)

Hat Rowan mit Ed die „buddy“-Abmachung (`talk_ed_buddy`), steht Ed an Tag 4, 5 und 7 mittags selbst am Umbra-Zaun, die Nase im Draht. Ansprechen spielt `umb_fence` in der Fassung mit Ed.

Festgelegt:
- Ed wartet Tag 4, 5 und 7, 11:00–13:00 am Zaun (fehlt solange in der Arkade), bis Rowan einmal oben war (`umb_fence_seen`).
- Setzt `vars.umb_with = "ed"` und `umb_ed_waiting`, dann `umb_fence` mit Eds Einstieg: "BUDDY! Daylight! Never alone! … I didn't touch anything. I wanted to. I didn't. Look at it. They're FIXING it."
- Reine Hülle für `umb_fence`; alle Folgen dort.

### Tag 4–26, 12:00 — Im Katalog steht HALE, A. (`umb_conservation`, optional)

Nach dem Jahrbuch sucht Rowan im Zettelkatalog unter HAB–HAM und findet „HALE, A.“: ein Vermessungsbericht über die Oberflächenmosaike, „IN CONSERVATION“. Ist Tariq an der Archivtür, fragt Rowan ihn; der Archivar sagt, der Bericht liege seit neun Jahren in der Konservierung, und erwähnt eine Schublade, die am Tag von Rowans Fähre einen Finger breit offen stand.

Festgelegt:
- Katalogkarte (nachmittags 12–22, nur mit `umb_yearbook_seen`): "HALE, A. — Surface mosaics of the interior (survey report, 40 pp.) — IN CONSERVATION (Card Archive)." → `umb_catalog_seen`.
- Shirin (wenn am Pult): "In conservation means ask Tariq. Tariq means ask Professor Ashdown." Sonst ein Zettel: CONSERVATION ENQUIRIES · CARD ARCHIVE · STUDENT ARCHIVIST.
- Tariq (Student archivist, Baumwollhandschuhe; steht werktags 14–18, ab Tag 8 am Wochenende 11–15 an der Archivtür, sonst später über „The Card Archive door“): stellt sich vor ("Gloves on, pencils only."), → `met_tariq`. "It's been in conservation for nine years. … That's a long time to conserve forty pages." → `tariq_x_conservation`, `umb_tariq_told`.
- `umb_tariq_told` löst `umb_ashdown_after` aus: Tariq meldet Ashdown jede Anfrage nach diesem Regal.
- „Who asked for it last?“ → "Nobody. Ever. … Somebody looked at that card in the catalog the day your ferry came in, though. The drawer was out by a finger." "I notice drawers." → `umb_tariq_last`, `tariq_3`. (Gemeint ist Viktor, der mit derselben Fähre kam; das wird nirgends ausgesprochen.)
- Nicht aufgeklärt: wo der Bericht wirklich ist und warum er zurückgehalten wird.

### Tag 4–7, 14:00 — Level, level, level (`umb_teobalt_roof`, optional)

Teobalt peilt den Dachfirst von Umbra House mit dem Bleistift auf Armlänge, dreimal, und findet ihn waagerecht. Kennt Rowan seine Theorie noch nicht, erklärt er sie: Die Häuser sind nach der Seltenheitstabelle benannt, und das oberste wurde geschlossen.

Festgelegt:
- Teobalt hat das Dach dreimal vermessen (gegen den Bleistift, den Horizont, den Kamin): "Level, level, level." → `teobalt_x_measured_umbra`.
- Ohne Vorwissen: "Commons. Rare Hall. Spectral Tower. Somebody named the houses up the rarity table. And then closed the top one, and told everybody the roof was falling in. And now they're mending a roof that's level." → `teobalt_x_rarity_houses`.
- Mit Vorwissen: "Top of the rarity table, a straight roof, a notice saying it isn't, and a crew from the mainland mending it anyway. … It's going on the list." → `teobalt_x_unexplained_list` (Teobalt führt eine Liste unerklärter Dinge). Notiz in Teobalts Akte.

### Tag 4–7, 14:00 — Teobalt am Tor von Umbra House (`umb_fence_teobalt`, optional)

Tag 4–7 nachmittags steht Teobalt unten am Tor von Umbra House mit Klemmbrett. Rowan spricht ihn an; er stellt sich vor (falls nötig), will einen Zeugen und vermisst das Dach – davor läuft `umb_fence`, wenn Rowan noch nie oben war.

Festgelegt:
- Teobalt steht Tag 4–7, 14:00–17:00 am Tor, bis er das Dach vermessen hat (`teobalt_x_measured_umbra`).
- Unbekannt: "Teobalt Fullington, Rare Hall. … You're not on any rota for up here. Neither am I. That's why I came." → `met_teobalt`. Bekannt: "Rowan. … Good. A witness. I've been up here forty minutes and I don't trust a thing I've measured on my own."
- Setzt `vars.umb_with = "teobalt"`; ohne `umb_fence_seen` folgt `umb_fence` (darin bei „Dach peilen“ `umb_teobalt_roof`), sonst direkt `umb_teobalt_roof` (`umb_fence_roof` wird nachgetragen).

### Tag 5, 08:40 — Glocke zu Card Design (`umb_design_bell`, Verzweigung)

Tag 5 (Freitag), 08:40: Card Design Basics im Design Lab bei Mr. Kaboom, "Bring scissors, he said." Rowan geht hin (`umb_design_class`) oder schwänzt. Ist er bis 09:00 nicht erreichbar, springt `umb_design_late` ein.

Festgelegt:
- Card Design Basics: freitags 09:00–10:30 im Design Lab, Lehrer Chuck Kaboom.
- Hingehen → `umb_design_go`, weiter in `umb_design_class`; Schwänzen → `umb_design_skip` (dann auch keine Umbra-Frage an Chuck an diesem Tag; Ersatz ab Tag 15 über die Story Hour, `umb_chuck_roof_sh`).
- Alternative zu `umb_design_late`; ist Rowan schon im Design Lab, startet `umb_design_class` direkt.

### Tag 5, 09:00 — Zu spät zu Card Design (`umb_design_late`, Verzweigung)

Hat Rowan die Glocke verpasst: Card Design hat um neun begonnen, "and Mr. Kaboom, they say, starts late himself." Hingehen oder lassen.

Festgelegt:
- Hingehen → `umb_design_go`, `umb_design_class` (kommt Rowan nach 09:10, `umb_design_late`; er ist trotzdem nicht der Letzte, weil der Lehrer noch fehlt). Lassen → `umb_design_skip`.
- Chuck kommt notorisch zu spät (hier 09:10).

### Tag 5, 09:00 — Card Design mit Mr. Kaboom (`umb_design_class`, überspringbar)

Chuck Kaboom kommt zehn Minuten zu spät rückwärts herein, hat seine Notizen verloren und unterrichtet die ganze Stunde von einer Papierserviette – die beste Stunde der Woche. Rowan entwirft eine kleine, ehrliche Common, ein unbezahlbares Monster oder sieht den anderen zu. Am Ende kann er (wenn er Umbra House kennt) zurückbleiben und nach dem Haus fragen.

Festgelegt:
- Design Lab: lange Zeichentische unter Glasdach, Leuchtkasten an jedem Platz, ein Schlafsack in der Ecke, über den niemand spricht. 38 Erstsemester.
- Chuck: alter Mann mit Seemannsbräune, Feldjacke falsch geknöpft, Kiste leerer Kartenrahmen, Tasse. "I had notes. … I've left them on a boat, or a bench, or a beautiful woman I won't name." Unterricht von der Serviette.
- Kernsatz: "A card isn't a picture of a thing. It's a promise somebody made about a thing. Design is deciding which promises you can keep."
- Entwürfe: Trixie ein Käfer mit Kosten eins und kleinem Schwert, Livvie auf der Rückseite eines Kassenbons, Freddie ein Krebs im fremden Haus ("Ah, a squatter!" – Freddie fühlt sich endlich verstanden), Jun-ho (Rare Hall) lässt seine Karte vor allen in vier Strichen umzeichnen und sagt steif, sie sei besser.
- Rowans Wahl: kleine Common ("That one keeps its promise."), Kosten zehn ("A promise nobody will ever be in a position to collect on. Very honest."), oder nur zusehen.
- Chuck erzählt von Tarleinn an einem Wasserfall „on this very island“, so laut, dass sie mit Handzeichen stritten; Viktor zeichnet ohne aufzusehen die Fälle in die Ecke seines Rahmens, 300 Meter von dort, wo Chuck sie hinverlegt. (Chucks Geschichten sind laut Kanon wahr; hier bleiben sie Komik, nichts wird erklärt.)
- Hausaufgabe: "look at a card you love and ask it why. Not me. The card." Ende 10:31.
- Setzt `umb_design_attended` (nach 09:10 zusätzlich `umb_design_late`). Option „Hang back and ask Mr. Kaboom about Umbra House“ nur mit Kenntnis des Hauses und ohne `umb_chuck_asked` → `umb_chuck_roof`.

### Tag 5–22, 10:30 — Good house. Bad roof. (`umb_chuck_roof`, optional)

Rowan fragt Chuck nach Umbra House (nach Card Design an Tag 5 oder nach einer Story Hour ab Tag 15). Für einen Moment fällt Chucks Stimme auf die Hälfte: „Good house. Bad roof. We're seeing to it.“ Dann ist er wieder ganz der Alte und will die Karte mit dem Tippfehler zeigen; Rowan bohrt nach, fragt, für wen das Haus ist, oder lässt sich den Fehldruck zeigen.

Festgelegt:
- Chuck auf die Frage: "Good house." (lange Pause) "Bad roof. … We're seeing to it." → `chuck_x_umbra_roof`, `umb_chuck_asked`. Danach klatscht er und ist wieder laut und warm.
- „The roof looks fine from the ridge.“ → "Then the men are doing a good job." Lachen, das die Augen nicht erreicht; chuck −1, `umb_chuck_pressed`.
- „Who's it for, when it's done?“ → Chuck sieht Rowan einmal richtig an ("The look a man gives a card he hasn't decided about"): "For whoever's ready. … Not you. Not yet. You can't even spell 'opponent'. Nobody can." → `umb_chuck_forwhom` (fehlt in der Flagliste im Kopf der Datei).
- „Show me the typo.“ → die Karte mit "each opponet", vierzigtausend Stück gedruckt: "I keep it to stay humble. It hasn't worked." chuck +1, `umb_chuck_typo`.
- Nach der Story Hour (`umb_chuck_roof_sh`, Werkstatt) geht Chuck nicht weg: Er dreht sich zur Schiffsuhr und zieht sie auf, bis Rowan geht. Im Design Lab nimmt er die Kiste und geht, die Tür beißt ihn.
- Chuck gibt zu, dass er die Arbeiten bezahlt ("as if he'd remembered he was paying for it"). Wer eingeladen wird, bleibt offen; Rowan ist „not yet“ ready (kein Versprechen).

### Tag 6–26, 10:00 — Das Pfandhaus und der Fährschein (`umb_pawn`, optional)

Im Pfandhaus in der Stadt hebt die Zugluft das Tuch über einer Vitrine: eine uralte 'Treasure Chest' und daneben ein Fährschein „SAT 15 OCT“, neun Jahre alt. Der namenlose Pfandleiher will 2500 oder ein Spiel; fragt Rowan, wem es gehörte, erzählt er von vier Schülern aus dem Haus am Hügel, die in Eile das Samstagsschiff nahmen.

Festgelegt:
- Pfandhaus (Di–Sa 10–17, ab Tag 6): drei Stufen hinunter, Gitarren, Sextanten, Taucherhelm, Kartenschalen. Der Pfandleiher hat Lupe im Auge, keinen Namen und keine Grafik (Bibel).
- Unter dem Tuch: 'Treasure Chest' im spröden Toploader, älteste Druckrunde (ein gewöhnliches Sammlerstück, kein Zauber), und ein Fährschein: "SECOND CHANCE · ACADEMY PIER — MAINLAND · SAT 15 OCT", neun Jahre alt.
- "Twenty-five hundred. Or we can play for it." Ein Duell um die Karte gibt es in Akt 1 NICHT. Tomi (wenn da) rät ab.
- „Whose was it?“ → "A student. Nine years back. Needed the fare in a hurry. Half that house did, that week." → „They?“ → "The house on the hill. The ones that were left. Four of 'em on the Saturday boat, and they didn't look back. One had something to sell." → `umb_ferry_stub`, `pawnbroker_x_four_on_the_boat`.
- Kanon-Klarstellung: „the ones that were left“ sind Umbra-Schüler, die NICHT bei der Expedition waren und das Haus nach der Schließung verließen. Es ist niemand von der Expedition zurückgekehrt (CANON; die alte Fassung „vier kamen zurück“ gilt nicht mehr).
- Samstag, 15. Oktober = zwei Tage nach Donnerstag, dem 13. Oktober (Datum aus Viktors Brief); Rowans Gedanke verknüpft das nur, wenn er Jahrbuch bzw. Tagebuch kennt.

### Tag 6–20, 18:00 — Viktor in der Mulligan (`umb_mulligan`, optional)

Samstagabend in der Hafenbar The Mulligan: Über der Tür innen „J. HART · LICENSEE“, am Tresenende Viktor mit doppeltem Kaffee und Karte. Josie zerreißt seinen mit „V. HALE“ unterschriebenen Zettel, „On the house, compass.“ Hinter den Flaschen hängt eine rote Jacke mit schwarzem Kragen. Rowan fragt nach den Freigetränken, nach der Jacke (Josies „eine Frage“) – oder setzt sich schweigend zu Viktor.

Festgelegt:
Auf jedem Pfad (wenn die Szene läuft):
- Viktor sitzt samstags in der Mulligan: Tag 6 18:00–18:30 (vor dem Night Market), Tag 13 und 20 18:00–21:30. Doppelter schwarzer Kaffee, Karte, signiert den Zettel "V. HALE"; Josie zerreißt ihn: "On the house, compass." Viktor: "You said that on Thursday." / "You said that last week."
- Schild innen über der Tür: "J. HART · LICENSEE" → `umb_mulligan_sign` (Schlüssel für `umb_scullery`).
- Josie stellt sich vor (falls nötig): "Josie. It's my bar. … You're from up the hill, so it's ginger beer. I'll call it a mule if it helps." → `met_josie`. Studenten bekommen Ginger Beer.
- Hinter den Flaschen an einem Nagel: rote Competitive-Play-Jacke, alt und gut, mit schwarzem Kragen → `umb_josie_jacket_seen`.

Je nach Wahl:
- „Why does he drink free?“ → "Because I say so, uphill kid. … Next question." → `josie_x_doubles_viktor`.
- Jacke ansehen → Josies Regel: man hat eine Frage zum Kamm (`josie_dislike_6`). „Whose jacket is that?“ → "Mine. It was a good jacket. The house it went with closed. … They can paint it all they like." → `umb_josie_question`. „Did you know Professor Hale?“ (nur mit `umb_yearbook_seen`) → Josie läutet die Glocke zur letzten Runde, josie −2, `umb_josie_barred` (+`vars.umb_josie_barred_day`; die Bibel sieht einen Monat Sperre vor); Viktor −1, mit `viktor_trust` stattdessen −2 und "You don't ask her. Ever."; Viktor geht für den Abend. „Don't ask.“ → "Smart kid." josie +1.
- Neben Viktor setzen (nur wenn bekannt) → "The harbor wall's eleven meters longer than the chart says." viktor +1.

Nicht aufgeklärt: warum Josie Viktor freihält und wessen Haus die Jacke war (Josie war Umbra-Schülerin: erst über den Küchenplan in `umb_scullery` ableitbar; ihre eigene Geschichte gehört späteren Akten).

### Tag 6–20, 18:00 — Wieder an Viktors Tresenende (`umb_mulligan_again`, optional)

Weitere Besuche bei Viktor in der Mulligan nach `umb_mulligan`: Er rückt die Karte eine Handbreit zur Seite und sagt eine Gezeitenzeile – oder, wenn Josie Rowan gesperrt hat, nur einen Blick.

Festgelegt:
- Nach `umb_mulligan_done`; dieselben Samstagsfenster.
- Mit `umb_josie_barred`: Viktor ein Blick über den Kaffee, Josie sehr beschäftigt mit einem Glas.
- Sonst: "Low water at four tomorrow. … In case." (ungerader Tag) oder "Mm." mit Nicken zum Hocker.

### Tag 6–26, 22:30 — Dmitris Nachtlog (`umb_dmitri`, optional)

Nachts ist auf der Reihe nur die Veranda von Bungalow 6 hell: Dmitri sitzt unter einer Decke mit Thermoskanne und Notizbuch und hebt eine zweite Tasse ein Stück an. Er schreibt auf, was die Reihe nach Lichtaus tut – nur Uhrzeiten, keine Namen – und liest Rowan je Nacht ein, zwei neue Einträge vor.

Festgelegt:
- Stelle „The lit porch of bungalow 6“, Tag 6–26, 22:30–23:29, einmal je Nacht; Dmitri +1 in den ersten drei Nächten. Tee schwarz, süß, fast fest.
- Prinzip: "Only the times. No names. A name is gossip. A time is a fact." (`dmitri_9`). „Five“ und „seven“ sind Bungalows; Rowan ist "a very boring seven". → `dmitri_x_log_five`.
- Log-Einträge (je einmal, ab Tag, mit Bedingung): ab 9 ohne Seil: "Twenty-one oh four: five, rope, out. … Oh-four-twelve: five, back. Dust on him like flour." / mit Seil: "five and seven, rope, out … After midnight: seven, back, alone … Oh-four-twelve: five, back." · ab 11 immer: "Oh-one-fifty-five: a lantern on the jungle trail. Going slowly. Coming back at dawn. It does this some nights." · ab 16 mit `umb_ruins_night`: "five and seven, back together. Woodsmoke on both of them." · ab 19 mit `umbra_entered`: "five and seven, back from the north. Quiet as cats." · ab 25 mit `umb_lamp_seen`: "twenty-two forty, a window on the ridge. Twenty-three twenty, the window out. … The same as Pippa's plate." · Tag 26 ohne Türnacht: "Oh-oh-forty-seven: five, back by the front path. With the keeper. The keeper had his lantern." / mit Türnacht: "five and seven, back by the front path. … I wrote it down twice, to be sure."
- Dmitri weiß also (ohne Namen) von allen Nachtgängen; er tratscht nicht.

### Tag 7–8, 18:30 — Wer hält ein Seil? (`umb_rope`, überspringbar)

Tag 7 oder 8 in der Dämmerung sitzt Viktor auf der obersten Stufe von Bungalow 5, schießt ein Seil auf und fragt ins Leere: „Anyone here not afraid of heights, and bad at asking questions?“ Rowan sagt zu (ohne Frage, mit Nicken oder Schweigen), fragt „What for?“ (das Angebot bleibt einmal offen), lehnt ab oder geht weiter.

Festgelegt:
- Viktor wickelt abends (18:30–20:00) auf der Veranda von Bungalow 5 Seil "the way other people knit"; das Angebot hört Rowan an der Reihe, der Feuerstelle oder am Strand dahinter, einmal je Abend, nur an Tag 7–8.
- Zusage (`umb_rope_yes`): Treffen Montag (= Tag 8) um neun hinter Bungalow 5, mit Stiefeln ("Monday. Nine. Behind five. Boots." bzw. am Tag 8 "Tonight."); "Don't tell Ed." Viktor stellt sich vor, falls nötig: "Viktor. … Wear something with a grip." → `met_viktor` (Viktor Hale). Nicken ohne Rede: viktor +2; „I don't ask questions.“ ("You just did.") oder Warten: +1.
- „What for?“ oder „What's the other half?“ → `umb_rope_whatfor`; am nächsten Abend "Same offer. Without the question this time." – „No questions. I'm in.“ → Zusage; „I'd still like to know what for.“ → `umb_rope_closed`.
- „Ed would go.“ → "Ed is why I'm asking somebody else." → Höhenangst? „I'd rather not.“ → `umb_rope_closed`.
- Weitergehen: kein Flag; das Angebot kommt am nächsten Abend (nur bis Tag 8) wieder.
- Ohne Zusage bis Tag 8 (oder mit Zusage, aber Rowan kommt nicht) quert Viktor in der Nacht von Tag 8 allein: Handgelenk-Fallback (`umb_wrist`).
- Ed wohnt mit Viktor (und Tomi) in Bungalow 5; Viktor will Ed ausdrücklich nicht dabei haben.

### Tag 8–26, 08:00 — Gelber Zettel am Job Board (`umb_slip`, optional)

Am Job Board hängt ein gelber Zettel in eckigen Bleistift-Großbuchstaben: Lampenöl und Linse, bei Mr. Grieve am Leuchtturm, Barzahlung am selben Tag. Rowan reißt einen Abschnitt ab oder merkt es sich.

Festgelegt:
- Text: "LAMP OIL & LENS · ASK MR. GRIEVE · THE LIGHT, AFTERNOONS · PAYS CASH, SAME DAY." Sieben Abschnitte, keiner genommen; auf dem Abschnitt eine gute kleine Leuchtturmzeichnung.
- Setzt `umb_lamp_slip` (öffnet `umb_lamp`, 16–18 Uhr). Silas schreibt in eckigen Großbuchstaben (wie später S. GRIEVE).

### Tag 8–26, 16:00 — Die Linse im Leuchtturm (`umb_lamp`, optional)

Rowan meldet sich mit dem gelben Zettel bei Silas Grieve am Leuchtturm und poliert eine Stunde lang allein die große Linse – die Rückseite gewissenhaft oder nicht, und danach ehrlich oder gelogen. Im Häuschen findet er ein abgegriffenes Logbuch mit dem Eintrag über einen Mann von der Nordküste und das Foto eines Jungen am Ruder. Silas zahlt zwölf Münzen und lädt ihn ein, an einem Nachmittag die Schlösser auf dem Kamm zu ölen.

Festgelegt:
- Silas Grieve: "Grieve. Grounds, and the light." → `met_silas` (Mr. Grieve), `silas_4`. Er schließt mit einem Schlüssel vom Gürtelring auf, drückt Rowan Paraffin und Lappen in die Arme und lässt ihn allein ("Rag, not your sleeve. … Every prism. The back as well as the front. I'll be at the kettle.").
- Rückseite sorgfältig → `umb_lamp_honest`, Regenbogen über die Galerie; Silas: "Aye. I saw the rainbow. That'll hold." +1. Rückseite geschlampt: zugeben → er macht sie nach dem Tee, +1; „All of it.“ → `umb_lied_silas`, −1 (Silas merkt es).
- Tee, so braun wie das Bootshaus. Regal mit sechzig Jahren Logbüchern; das abgegriffenste: "Took off one man, N shore, eleven weeks ashore by his count. Would not let go of a sack of notebooks. Did not charge him." Darüber ein Foto: ein dreizehnjähriger Junge an den Riemen, im Heck ein sehr magerer Mann in einer Decke, dunkles Haar, buschige Augenbrauen. → `silas_x_log_north_shore` (vor 45 Jahren).
- Fragen vor dem Anfassen: "Asking's half of it." +1. „Is that you?“ → "Thirteen. … Long time." „Who was he?“ → "A man I took off the north shore. He's done well since." Exakt zurückstellen: Silas nickt einmal.
- Lohn: zwölf Münzen, abgezählt; Unterschrift "S. GRIEVE". Einladung: "There's locks up on the ridge want oiling. The men on the scaffold knock off at three; I go up after … Come an afternoon. Before five. Not after." → `umb_lamp_done`, `vars.umb_lamp_day`.
- Nicht ausgesprochen: Der Mann im Boot ist der junge Chuck (Kanon: Silas holte ihn mit 13 von den Felsen, vor etwa 45 Jahren, Silas ist 58). Rowan erfährt es nicht.

### Tag 8, 21:00 — Nacht an der Hängebrücke (`umb_gorge`, überspringbar)

Montag (Tag 8), neun Uhr: Viktor und Rowan gehen ohne Lampen den Jungle Trail hinauf zur Hängebrücke über den Split. Rowan hält das Seil am Ankerbaum; in der Mitte bricht ein Brett, und das Seil reißt durch Rowans Hände – er hält (stemmt sich, ruft, gibt geschickt Lose). Viktor dankt, geht allein weiter nach Norden und schickt Rowan zurück; auf dem Quad wartet Tavita mit der Laterne, oder Rowan nimmt den langen Weg.

Festgelegt:
Voraussetzung `umb_rope_yes`. Ist Rowan um neun nicht in den Commons: hinlaufen (12 Minuten zu spät, `umb_gorge_late`, viktor −1: "Twelve minutes.") oder lassen (`umb_rope_stood_up`, Szene endet; Viktor wartet zehn Minuten und geht allein → `umb_wrist`).

Die Nacht (Kanon):
- Hinter Bungalow 5 zwei Stirnlampen, ausgeschaltet: "On till the last lamp. Off after. Your eyes'll come." Aus Bungalow 5 Eds Schlafreden (ein Pferd, ein Hut).
- Hängebrücke: 60 m Bretter und Kabel über dem Split, singt im Wind; Blechschild "ONE AT A TIME", darunter eingeritzt "STACK LIMIT 1. NO RESPONSES."
- Viktor belegt das Seil zweimal um den Ankerbaum: "Your job is the rope. My job is the planks. … You don't hold me up. You hold the slack out of it. If I go, you sit down hard and let the tree do the work." Fall-Erzählung: "The Hollin Gill crossing, sixty-eight" (zwei Landvermesser, ein Seil, morgens ordentlich aufgeschossen, niemand wusste von wem).
- Etwa in der Mitte bricht ein Brett; Viktor fällt eine Beinlänge, hängt am Kabel. Stemmen → viktor +2; Rufen → "Don't. Sound carries." +1; Lose geben: mit Eds Palstek (`umb_knot` bzw. Eds Zuneigungsgrund „Wanted to learn the knot“) oder 50 % Glück → `umb_slack_ok`, `viktor_like_4`, +3 ("Good."); sonst "Less. Next time, less." +1.
- Drüben: "You didn't ask. … Thank you." → `umb_rope_held`, `rowan_x_held_rope`, `viktor_x_rope_bridge_night` (an Viktor erzählt); Vertrauensprüfung. "Leave the rope tied. I'll want it coming back. … Go back. Tell nobody. Not Ed." Viktor verschwindet allein im Dunkel nördlich der Schlucht (Ruinenfeld).
- Abschied: „Why the ruins at night?“ → "Mm." `umb_asked_once`; „Same time next week?“ → "Maybe." +1, `umb_wants_more` (Tor zu `umb_second_walk`); Hand heben; aufs Brett treten → "Rope. Planks. Go back." `vars.umb_followed` +1, −2.

Rückweg:
- Quad: Tavita auf seiner letzten Runde ("That's not beach on those. That's trail."). Erster Verstoß: „Walking.“ → "First one's free. Bed." `umb_tavita_free`; Lüge („look at the sea“) → `umb_lied_tavita`, tavita −2 ("Okay." sanft, schlimmer als ein Zettel); Wahrheit („the rope bridge“) → Eintrag in sein Büchlein, "Daylight only on the bridge, bro. Now it's on the list." `umb_tavita_wrote`, +1. War schon ein Freischein verbraucht (`ort_free_used`/`umb_tavita_free`, oder nach dem Night Market `nm_gate_warned`: „I remember who has had theirs“): "And that's two. Two's a cup of tea with Mama. Thursday." `umb_tavita_tea`, −1.
- Oder der lange Weg hinter der Bibliothek und die Strandtreppe hinunter (nur eine Krabbe sieht ihn).
- Zurück an der Reihe um 00:40 (Tag 9); Viktors Bett leer, das Seil fort; Viktor kommt laut Dmitris Log um 04:12 zurück. Am Morgen `umb_tired`.

Wer weiß: nur Rowan und Viktor (und je nach Weg Tavita, dass Rowan nachts am Trail war; bei Wahrheit steht die Brücke in seinem Buch). Ed weiß nichts. Was Viktor im Norden tut, bleibt offen.

### Tag 9–14, 07:00 — Viktor ist aus dem Bett gefallen (`umb_wrist`, Verzweigung)

Fallback, wenn Rowan das Seil nicht gehalten hat: Ab Tag 9 trägt Viktor das linke Handgelenk verbunden und behauptet, er sei aus dem Bett gefallen. Ed findet das herrlich, Tomi wettet zehn Münzen gegen ein einhändiges Mischen und gewinnt. Hat Rowan zugesagt und ist nicht gekommen, sagt Viktor: „Nine o'clock came. You didn't.“

Festgelegt:
- Ohne `umb_rope_held` hat Viktor in der Nacht von Tag 8 die Brücke allein gequert und sich das linke Handgelenk verstaucht. Ab Tag 9 gilt `umb_viktor_wrist` (nachts in sleep gesetzt). Szene einmal, Tag 9–14 morgens in den Commons (bei Mama oder auf den Stufen von Bungalow 5) → `umb_wrist_seen`, `viktor_x_sprained_wrist`.
- Verband von den Knöcheln bis zur Mitte des Unterarms. Ed: "He says he fell out of BED. Our beds are a foot off the floor!" Viktor: "Mm. Long way down." Tomi hält nur die Wette, spielt nie selbst; Viktor zahlt zehn Smug Coins ohne ein Wort (Tomi mag ihn dafür).
- Hat Rowan zugesagt (`umb_rope_yes`) oder versetzt (`umb_rope_stood_up`): "Nine o'clock came. You didn't." Entschuldigung → "Mm. Yes." viktor −1; Schweigen → −2.
- Sonst: „Fell out of bed. Sure.“ / Karten aufheben (+1) / gehen.
- Folgen des Fallbacks: Tagebuch (`umb_journal`) frühestens Tag 20; Ashdown sieht den Verband bei der Field Section; in Lore kann Rowan wahrheitsgemäß „Infirmary“ sagen (`umb_covered_wrist`); in `umb_ruins_ask` erwähnt Viktor das Handgelenk. Die im Kopf von 57 genannte Verschiebung der Ruinennacht auf Tag 17 ist im Code nicht umgesetzt (dort Tag 15 oder 17 unabhängig vom Handgelenk).
- Wahrheit (nicht gesagt): Viktor ist allein über die Brücke; „fell out of bed“ ist eine Ausrede, die nur Rowan durchschauen kann.

### Tag 9–22, 07:00 — Wie eine gebrauchte Socke (`umb_tired`, überspringbar)

Am Morgen nach einer langen Nacht eine Zeile Müdigkeit. Nach der Seilnacht: Nathan in der Tür findet, Rowan sehe aus wie eine Socke, „A used one. Did you sleep on the BEACH?“ Nach den anderen Nächten (Ruinen, Spülküche, Geisterwache) im Wechsel nach Tag: Nathan „A sock somebody WORE“ (beim zweiten Mal „You're the SOCK again! … That's a PAIR.“, danach sagt er es nicht mehr; `vars.umb_sock_n`) oder Baylee stellt wortlos zwei Becher Kaffee hin.

Festgelegt:
- Läuft morgens 07:00–10:00 in den Commons, wenn `vars.umb_tired_day` heute ist; setzt die Variable zurück.
- Gesetzt wird `umb_tired_day` nach der Brückennacht (`umb_gorge`, TIRED setzt zusätzlich `umb_tired_rope`) und nach den Nächten aus 58-arc1-inside.js (`umb_ruins_night`, `umb_scullery`, über BACK). Die frühere Ersatzszene `umb_tired_am` ist entfallen (Spielgestalter 8.12.2026); ihre beiden Zeilen sind hier die allgemeine Fassung.
- Rowans Gedanke „My hands still smell of rope.“ steht nur nach der Seilnacht (`umb_tired_rope`); nach den Ruinen (Rückkehr 05:40) „An hour and a bit of sleep …“, nach der Spülküche (01:10, `vars.umb_tired_h`) „Not enough sleep …“ mit Staub bzw. Kiefernnadeln.

### Tag 9–26, 16:00 — Die Schlösser auf dem Kamm (`umb_locks`, optional)

An einem späteren Nachmittag geht Rowan mit Silas zu Umbra House. Im Leuchtturm sieht er den alten Eisenring mit den Schlüsseln des Hauses, darunter einen blanken Messingschlüssel mit Anhänger 9 und einen schwarzen Steinschlüssel; Silas stellt sich dazwischen. Oben ölt Silas Schloss und Kette, ohne das Haus anzusehen, und prüft Rowan mit zwei Fragen: das gerüttelte Schloss und „the boy in five, with the rope“.

Festgelegt:
- Nur nach `umb_lamp_done`, an einem späteren Tag 16–17 Uhr. Silas: "Ridge, then. Light's good till six."
- Im Leuchtturm an eigenem Haken: ein Eisenring mit einem Dutzend alter Schlüssel, dazu ein Messingschlüssel mit Papieranhänger 9, blank gegriffen, und ein kurzer schwarzer Steinschlüssel, quadratisch im Querschnitt. "Them's for the house on the ridge. … The crew's got the outside. The inside's locked, and the locks are mine." → `silas_x_key_nine`.
- Fragen: „What's the nine for?“ → "A room." · „And the black one?“ → "Found it." · nach dem Ring greifen → "No." `umb_reached_ring`, −1 · Ölkanne tragen und warten → +1 (Silas steckt den Ring in die Manteltasche).
- Am Haus: Gerüst leer (Trupp ab 15 Uhr fort), Dach gerade, Wände lotrecht, die Arbeiter schleifen statt zu reparieren, Vorhang oben noch zurückgebunden. Silas prüft das neue Stahltor und ölt dann auf dem guten Knie das alte schwarze Vorhängeschloss und jedes Kettenglied, "the way you'd see to a horse"; er sieht nie zum Haus hinauf. → `silas_x_oils_umbra_locks`.
- Mit `umb_rattled`: "Somebody had their hands on this gate a while back. Rattled it." – „That was me.“ → "Aye. … Don't." `umb_owned_rattle`, +1; „Not me.“ → `umb_lied_silas`, `umb_lied_silas_lock`, −1; Schweigen.
- Mit `umb_rope_held`: "The boy in five. With the rope. You go out with him?" – „Once.“ → +1; „No.“ (Lüge) → lange Stille, "Tell him the north ridge is rotten after dark." `umb_ridge_said`, `umb_lied_silas`, `umb_lied_silas_boy`, −1. Ohne Seil: „No.“ (wahr) oder „Ask him.“ ("I might."), dann "Tell him the north ridge is rotten after dark. Tell anybody." (`silas_7`).
- Silas weiß also, dass Viktor mit Seil nachts unterwegs ist.
- Ohne Lüge und ohne Griff zum Ring, an der Sternwarte: "You carry a can without asking what's in it. … I row out to Gull Rock some Sundays, when the sea's flat. Seals. There's room in the boat." → `umb_silas_rows` (Folge in `umb_boat`/`umb_islet`: ab Tag 20 sonntags 10:30–14:00 rudert Silas Rowan selbst nach Gull Rock).
- Setzt `umb_locks_done`. Notiz: Silas verwahrt die Umbra-Schlüssel getrennt vom Gürtelring am Haken im Leuchtturm.

### Tag 9–14, 19:30 — Riffgang unter dem Cliff Path (`umb_second_walk`, überspringbar)

Nach dem Abendessen kommt Viktor mit Stiefeln und abgeblendeter Lampe, ohne Seil, auf den Steg und nickt nach Westen. Geht Rowan mit, wandern sie bei Ebbe im Dunkeln über das Riff (der Mond geht an diesen Abenden erst später auf) unter dem Cliff Path; Viktor zeigt, dass die offizielle Karte das Riff hundert Meter falsch hat. Schweigen oder nach seiner Karte fragen bringt Vertrauen; „Who are you looking for?“ beendet den Gang früh.

Festgelegt:
- Nur mit `umb_rope_held` und `umb_wants_more`, ohne `viktor_trust`, Tag 9–14 außer 13, abends 19:30–21:00 in den Commons, höchstens einmal je Abend, nicht nach zweimal Hinterhergehen, nur an Abenden ohne Regen in den nächsten drei Stunden.
- „Not tonight.“ → Viktor geht allein (Angebot an einem späteren Abend erneut).
- Weg: unter Spectral Tower auf den Cliff Path, über Eisensprossen hinab aufs Riff. Viktor hält die amtliche Karte an die Lampe: etwa hundert Meter Abweichung. "They drew it from the boat. You can't draw a reef from a boat." → `viktor_x_reef_map`. Fall-Erzählung "The Sealstone Steps, fifty-nine" (vier Schwestern, der vierte Korb kam voll zurück).
- Schweigend mitgehen → +2, `umb_second_walk`. „Show me where your map has it right.“ → seine handgezeichnete Karte, "Nobody's asked to see it." +2, `umb_second_walk`. „Who are you looking for, Viktor?“ → "Tide's turning." −1, Fehltritt (`vars.umb_trust_extra` +2), `umb_walk_early`; früher Rückweg, Viktor biegt zum Zeltplatz ab; Hinterhergehen → "Don't." `umb_followed` +1, −2.
- Vollständiger Gang zählt als zweite Unternehmung; Vertrauensprüfung. Steht `viktor_trust`: "Twice now. … <Tag>. Dusk. The falls. The ledge over the water." → `umb_journal_invite`, `vars.umb_journal_day` (nächster Tag; im Handgelenk-Fall frühestens Tag 20; nie Tag 13 oder 20).
- Zurück 23:40 ("twenty to twelve"), direkt Schlaf.

### Tag 10, 07:00 — Viktors Bett ist wieder leer (`umb_lore_hint`, überspringbar)

Morgen von Tag 10: Ed steht vor Bungalow 5, zwei Bleistifte hinter jedem Ohr, und meldet fröhlich, Viktors Bett sei schon wieder leer. Wenn Professor Ashdown in Lore fragt, will er „something GOOD“ sagen.

Festgelegt:
- Läuft Tag 10, 07:00–08:40, wenn Rowan in den Commons ist (und `viktor_cut_off` nicht gilt).
- Im Handgelenk-Fall: "He went to get his wrist looked at. Or that's what his note says. His note just says 'wrist'."
- Kündigt die Deckungsfrage in `umb_cover` an; Ed wird sich verplappern, wenn Rowan schweigt.

### Tag 10, 08:40 — Lore, zweite Woche: Rowan deckt Viktor (`umb_lore10_bell`, überspringbar)

Tag 10, zweite Lore-Stunde. Auf der Leseliste steht „compiled by Imogen Ashdown“. Beim Namensaufruf bleibt Viktors Platz leer: Rowan deckt ihn (halb wahr: Ruinenfeld; oder wahr: Krankenstation wegen des Handgelenks) oder schweigt, und Ed verplappert sich vor dem ganzen Saal.

Festgelegt:
- Glocke 08:40 (`umb_lore10_bell`): hingehen → `umb_cover`; schwänzen ("One week without the Cuteness Wars."). Alternativ über die Stelle „Lore & History (9:00)“ vor der Lecture Hall (08:30–09:15).
- Handout "READING FOR WEEK TWO … compiled by Imogen Ashdown" → `ashdown_first_name` auf jedem Pfad der Stunde. `met_ashdown`, falls noch nicht.
- Ashdown: "We have eleven centuries to cover and I have promised to stop at half past ten." … "Mr. Hale?" – Stille.
- Mit `umb_rope_held`: "He's walking the ruins field for your class, Professor." (halb wahr) → "Is he." Sie hakt etwas ab → `umb_covered_viktor`.
- Im Handgelenk-Fall: "Infirmary, Professor. His wrist." (wahr) → "Then he's excused." → `umb_covered_viktor`, `umb_covered_wrist`.
- Bei Deckung: Rowan lernt `rowan_x_covered_viktor`, das auch Ashdown, Ed und Viktor wissen; Ed bewundert ihn stumm (WOW/COWBOY) und erzählt es Viktor "Twice. Once in order." → viktor +2, Vertrauensprüfung (Deckung + eine Unternehmung genügt).
- Schweigen: Ed platzt heraus ("He's ASLEEP! He was out till fou—" bzw. "He's at the INFIRMARY! He fell out of b— he fell."); Ashdown: "Thank you, Mr. Venture." mit einem Strich, der kein Haken ist. Ed danach unter dem Hut: "Why did I say sleeping?"
- Vortrag wiederholt: "The surface mosaics are decorative. Probably." Zweimal spricht sie von den Fliesenmachern, als hätte sie sie gemocht.

### Tag 10–26, 17:30 — Das Tagebuch am Wasserfall (`umb_journal`, optional)

In der Dämmerung auf dem Felssims über Tarleinn's Falls kocht Viktor Kaffee und erzählt eine Sache gegen eine: Jacke und Kompass waren seines Vaters, das Feldtagebuch „A. HALE“ kam vor drei Jahren ohne Brief, zwölf Blätter fehlen, die letzte Zeile spricht von „the crossing“ und „Imogen“. Er nennt den Vater, Professor Aleksander Hale, und den Brief über den Höhleneinsturz. Rowan bringt eigene Funde mit (Courier, Fährschein, Jahrbuch) und tauscht ein eigenes Geheimnis – oder bleibt es schuldig.

Festgelegt:
Auf jedem Pfad (wenn die Szene läuft):
- Ort: Felssims über dem Wasserfall, Campingkocher, faustgroßer Kessel; Dämmerung 17:30–20:30 ab `vars.umb_journal_day`. Eingangssatz je nach Weg: "You held the rope. You didn't ask." / "You held the lamp. You didn't ask." / "You kept quiet when it counted." – "So I'll tell you one thing. And you'll tell me one."
- Feldjacke und Messingkompass waren seines Vaters; kamen vor drei Jahren in einem Paket, ohne Brief, ohne Absender (`viktor_6`, `viktor_x_parcel`).
- Feldtagebuch in Ölzeug, "A. HALE" geprägt, voller Fliesenskizzen; hinten zwölf Blätter sauber an der Falz entfernt (nicht gerissen). Letzte Zeile: "Tomorrow, the crossing. Imogen will keep the time and hold the line. If I am right, they are not pictures." (`viktor_7`, `viktor_x_journal_twelve_pages`).
- "Aleksander Hale. Professor of archaeology. Housemaster of a house on this island." Brief der Akademie: Höhleneinsturz bei einer genehmigten Vermessung in den Lavaröhren, er und acht seiner Schüler, Donnerstag, 13. Oktober, vor neun Jahren. "I was twelve. No bodies. My mother signed something." (`viktor_x_father_aleksander`, `viktor_x_cave_collapse_letter`, `viktor_8`).
- Flinch-Liste: Er kam unter eigenem Namen, "to see who'd flinch": die Kanzlerin (beim Vorlesen einer Liste), die Lore-Professorin, der Hüter (Silas) – "He didn't flinch at the name. He looked at my walk." (`viktor_x_flinch_list`).
- Setzt `viktor_journal_seen`. Versprechen: "Don't show anyone. Don't tell anyone. … Not Ed. Ed would go up there with a torch and a song. Not Leona. She'd make it a case." → `umb_journal_promise` (beide Antworten; „Leona could help“ → "Not yet. If ever, I'll ask her.").

Je nach Wahl:
- „Imogen. That's Professor Ashdown's first name.“ (nur wenn Rowan den Vornamen kennt) → "His graduate student. She kept the time. She held the line. Whatever either of those means." `viktor_x_imogen_line`, +1. Sonst bleibt „Imogen“ für Rowan ein Name.
- „What does 'not pictures' mean?“ → "He thought the mosaics were writing. A script. … Not pictures. Words." `viktor_x_script_theory`.
- „I'm sorry.“ → +1.
- Funde: Courier → Viktor schreibt "NO COLLAPSE" innen auf den Deckel, +3, `umb_viktor_has_courier`; Fährschein → "Saturday the fifteenth. … Two days.", +2, `umb_viktor_has_stub`; Jahrbuch-Abschrift → "I found it the first night." (mit `umb_yearbook_exact`: "A finger's width out. I checked." +1), `umb_viktor_has_yearbook`.
- Tausch (je +2, TELL an Viktor): Wildcard ("Last in sees the room best."), zitternde Hände ("They didn't on the rope."), Online-Name Best_Tarleinn ("Then you're named after the falls. Or they're named after you."), Angst vor dem Waschsalon ("Neither of us is home yet."). Nichts → "Then you owe me one." `umb_owes_secret` (einlösbar in `umb_storm`).

Nicht aufgeklärt: was „the crossing“ war, wer das Paket schickte, wer die zwölf Blätter entnahm, was Imogen „hielt“. Kein Tor, keine andere Welt; „not pictures“ bleibt eine Archäologentheorie.

### Tag 10–26 — Thursday. Dusk. The falls. (`umb_invite`, überspringbar)

Sobald Viktor Rowan vertraut, bleibt er neben ihm stehen wie vor einer Aussicht und nennt einen Tag: Dämmerung, die Fälle, der Felssims über dem Wasser. An Tag 10 passiert das an Eds Blowhole (Expedition Nr. 1), sonst abends in den Commons.

Festgelegt:
- Voraussetzung `viktor_trust`, noch keine Einladung, Tagebuch noch nicht gesehen, kein `viktor_cut_off`. Tag 10 15:00–16:45 an den Gezeitentümpeln, sonst abends 18:30–22:30 in den Commons (nicht an Mulligan-Samstagen).
- Blowhole (Tag 10): Ed erklärt Tomi, Trixie und dem Meer das Blasloch; beim dritten Mal macht der Fels WHOOM und durchnässt alle, die dort stehen, wo Ed sie hingestellt hat; Viktor steht genau woanders und bleibt trocken.
- Viktors Begründung: nach Deckung "Ed says you covered. Twice. Once in order."; nach der Ruinennacht "You held the lamp."; sonst "You keep quiet well."
- "<Tag>. Dusk. The falls. … The ledge over the water. You know it." → `umb_journal_invite`, `vars.umb_journal_day` (nächster Tag; im Handgelenk-Fall frühestens Tag 20; nie Tag 13/20).
- Viktor trägt im Handgelenk-Fall den Arm an die Brust gedrückt.

### Tag 11–26, 07:00 — Dusk. The falls. Till I'm not. (`umb_journal_nudge`, überspringbar)

Ist Rowan am vereinbarten Abend nicht an den Fällen gewesen, geht Viktor am nächsten Morgen auf dem Steg an ihm vorbei, ohne stehen zu bleiben: „Dusk. The falls. Till I'm not.“

Festgelegt:
- Einmal (`umb_journal_nudged`), morgens 07:00–11:00 in den Commons, nach dem vereinbarten Tag, solange das Tagebuch nicht gesehen ist.
- Kein Vorwurf, "a timetable": Das Angebot bleibt offen; Viktor wartet weiter jeden Abend in der Dämmerung am Felssims.

### Tag 12–23, 12:00 — Keine Akte für Umbra House (`umb_teobalt_list`, optional)

Teobalt ist neuerdings Delegierter und hat eine Box mit Akten bekommen. Im Council Chamber oder am Brunnen erzählt er Rowan drei Dinge: der Boiler der Commons ist nicht „adequate“, jedes Gebäude hat eine Akte – nur Umbra House nicht –, und im Haushalt steht seit neun Jahren „LOCKS AND PAINT“ und dieses Jahr eine Zeile, die der Gründer persönlich bezahlt.

Festgelegt:
- Werktags Tag 12–23, 12:00–17:30 im Council Chamber bzw. ab 13:00 am Brunnen auf dem Quad; nur mit `met_teobalt` und wenn Rowan von Umbra House weiß. Einmal (`umb_teobalt_list`).
- Teobalt ist Ratsdelegierter seit Freitag, Tag 12 (Box File, Schlüssel zu einem leeren Schrank): an Tag 12 "Since this morning", Tag 13–18 "Since Friday", Tag 19 "A week today", danach "Since the Friday before last". Er begrüßt Rowan mit "Rowan." (nicht „Vance“).
- Der Rat führt eine Akte zu jedem Gebäude (Bootshaus, Fahrradschuppen …), zu Umbra House nichts, "As if it weren't on the campus". Haushalt der Grounds jährlich: "RIDGE PROPERTY — LOCKS AND PAINT", neun Jahre lang. Dieses Jahr darunter in anderer Tinte: "RESTORATION WORKS. No figure. Just: to be met by the Founder, personally." Das Gerüst hat auch keine Akte. → `teobalt_x_no_umbra_file`, `teobalt_x_unexplained_list` (die Liste ist lang, Umbra steht nicht oben).
- Mit `vars.or_umbra_pick = "rarity"` (Rowans Frage bei der Tour, Dienstag Tag 2): "You asked the right question on our second day, on the tour."
- „Who signs that line?“ → "The Chancellor's office. Initials only." teobalt +1. „Who does the painting?“ → dieses Jahr der Festlandtrupp, die acht Jahre davor niemand ("Not my ridge."); "Somebody is buying oil for the locks." „Leave it, Teobalt.“ → "It's on the list. Things on the list don't leave."
- Wer zahlt: der Gründer (Chuck); wer ölt: unausgesprochen Silas.

### Tag 13, 11:00 — Field Section I: das Ruinenfeld (`umb_field`, optional)

Samstag, Tag 13: Professor Ashdown führt fünf Studenten (Felix, Noor, Pippa, Rowan, Viktor) über die Hängebrücke zum Ruinenfeld der „tile-makers“. Rowan sieht das Reisenden-Mosaik, Ashdowns Narbe und die Allee aus Baumstümpfen, die „to a rock face“ führt. In der Mittagspause bleibt er bei Viktor, bei Pippa und Noor, geht zum abgedeckten Graben oder steckt einen Fliesensplitter ein; beim Abreiben kann er Ashdown nach Hale fragen; am Tor kann er ihr eine echte Frage über die Ränder stellen.

Festgelegt:
Auf jedem Pfad (wenn die Szene läuft):
- Appell 11:00 am Haupttor; Liste "FIELD SECTION I · LEADER: PROF. IMOGEN ASHDOWN" → `ashdown_first_name`, `met_ashdown`. Ohne Anmeldung (`talk_ashdown_field`): "Not on my list. … Boots, water, hat? Then you are now."
- Teilnehmer: Mr. Okoro (Felix, Zweitsemester, Farbe am Kinn), Miss Al-Sayed (Noor), Miss Lund (Pippa), Mr. Vance, Mr. Hale – fünf. Regel: "We look, we draw, we take nothing and we move nothing. And we stay on the path." (`ashdown_dislike_5`). Viktor kommt zuletzt; sie hakt ihn ab, ohne aufzusehen (`ashdown_8`); `met_viktor`. Im Handgelenk-Fall sieht sie einmal auf den Verband.
- Tavita hakt die Gruppe an der Pförtnerloge ab, nur nach seiner Begegnung mit Rowan auf dem Quad (`umb_gorge`): Hat Rowan ihm die Brücke gesagt (`umb_tavita_wrote`): "Daylight. Good. You're on my list as a daylight man now."; hat er gelogen (`umb_lied_tavita`): "Trail again, bro. … The sea's the other way."
- Brücke bei Tag über den Split; Ashdown schickt alle einzeln und zählend hinüber und geht als Letzte. Mit `umb_rope_held`: in der Mitte eine neue, hellere Planke mit Palstek-Knoten.
- Ruinenfeld nördlich des Split: Hochebene, Gras, schwarze Steine, Pflaster aus kleinen quadratischen Fliesen; Schnurraster; ein Graben bleibt unter grüner Plane. "A pre-contact culture. We don't know what they called themselves; I call them the tile-makers." Abreibungen zählen zur Note.
- Erstes Mosaik: ein Reisender mit breitem Hut und Stab auf einer Straße aus Quadraten – fast der Hero vorne in Rowans Deck. Ashdown: "The Founder borrowed from the island's art. Everybody here does." (`ashdown_1`). Pippa fotografiert erst nach dem Hinsehen (`met_pippa`, `ashdown_like_2`, Foto `umb_field_traveler`).
- Ashdowns blasse Narbe quer über dem linken Handrücken.
- Viktor: "Where does the avenue go?" – Ashdown sofort: "To a rock face." (`ashdown_x_rock_face`); danach sieht sie ihm lange nach.
- Zurück 16:30: "Five of five, Mr. Hale included." Setzt `umb_field_done`, `field_section_1_done`; Vertrauensprüfung.

Je nach Wahl:
- Mittag bei Viktor → "Rock faces don't have avenues." `viktor_x_avenue`, +1 (mit Verband hält Rowan ihm das Skizzenbuch fest). Bei Pippa und Noor → `met_noor`, Foto `umb_field_wall`, pippa +1. Zum Graben → "Things that aren't finished stay covered. It's a rule of mine." Splitter einstecken → "Put it back, Mr. Vance. … Exactly where it was." ashdown −2, `umb_field_took`.
- Brücke: nach unten sehen → Viktor: "Look at my boots. Not the river." +1.
- Hale-Frage (wenn Rowan den Namen aus Jahrbuch oder Tagebuch kennt): Bleistift fällt ins Gras, "That's outside the syllabus." → `umb_ashdown_hale` (löst `umb_ashdown_after` aus), ashdown −2, `ashdown_2`; Viktor mit Vertrauen nur ein Blick, sonst "Not your question to ask." −2 und Fehltritt.
- Am Tor (ohne Splitter, ohne Hale-Frage): Frage nach den gleich breiten Rändern → "Because the frame was the rule. … They loved their game more than their gods, Mr. Vance. You can see it in every border. Nobody publishes that. … It isn't on the reading list." → `umb_ashdown_e1`, `ashdown_x_loved_their_game`, +2.

Nicht aufgeklärt: wohin die Allee führt (der Pfad hinter dem Fels erst in `umb_ruins_night`), was unter der Plane liegt, woher die Narbe stammt. Die Mosaike bleiben „old ruins“; kein Tor, keine andere Welt.

### Tag 15–26, 08:00 — UMBRA II und Gull Rock (`umb_boat`, optional)

Im Bootshaus steht ein halb abgeschliffenes Dinghy, unter der neuen Farbe der alte Name UMBRA II. Saoirse liegt darin und hat es dem Hüter für eine Kiste Bier abgekauft; abends flickt Viktor dort Netze und berührt die Buchstaben. Ab Tag 20 rudert Saoirse Rowan (mit Vertrauen auch Viktor) nach Gull Rock, oder, wenn Mr. Grieve es ihm in `umb_locks` angeboten hat, an einem Sonntag der Keeper selbst in seinem Ruderboot: In einer dachlosen Hütte stehen neun Initialenpaare an der Wand, oben A.H., dazu zwei Striche.

Festgelegt:
UMBRA II (ab Tag 15, Bootshaus 08–20 Uhr, Stelle „The dinghy on its trolley“; `umb_boat_seen`):
- Dinghy auf dem Trolley, eine Seite frisch geschliffen; unter weißer Farbe schwarz "UMBRA II". Saoirse (barfuß, salzsteife Kupferlocken; wenn sie dort ist): "She's mine, before you ask. Bought her off the keeper for a crate of beer." → `saoirse_x_umbra_dinghy` (sie weiß nicht, was der Name bedeutet: "Everything here had a boat once.").
- Viktor flickt 18–20 Uhr dort Netze (ohne `viktor_cut_off`); er legt zwei Finger auf U und M, `umb_boat_viktor`. Ihn in Ruhe lassen → mit Vertrauen "Thanks." +1.

Gull Rock (`umb_islet`; ab Tag 20, Wiederbesuch des Bootshauses, Insel noch nicht gesehen). Wer rudert, entschieden nach Bibel `q_islet` („Saoirse's dinghy … or Silas rowing for a favor“), `vars.islet_rower`:
- Mr. Grieve (`umb_silas_rows` aus `umb_locks`, nicht belogen): sonntags 10:30–14:00 (nach dem Aufziehen der Uhr) an der Slipanlage, eigenes geteertes Ruderboot. "Is there still room in the boat?" → "Sea's flat. … Sit in the middle, lad." Er rudert schweigend ("I'll not talk on the way."), kein Viktor. An der Hütte steht er in der Tür und sieht einen Atemzug zu lang auf A.H.; „Who's D.O.?“ → "Folk who sat out a blow here, once. … Not my business to say which." Danach "Seals were out." Silas +1.
- Saoirse rudert (vor 15 Uhr, wenn sie am Bootshaus ist) (bzw. Viktor, wenn er mit darf: mit `viktor_trust` fragt Rowan "Can Viktor come?" → Viktor rudert "as if he had been born doing it", `umb_islet_viktor`).
- Eine Viertelmeile klares Wasser; Fels mit Salzgras, ein windschiefer Baum, Muschelstrand, Robben. Steinhütte ohne Dach, Bettgestell ohne Bett. Tief an der Wand beim Bett: neun Initialenpaare in neun Händen, als Block "the way a team signs something before a match"; lesbar D.O. und oben, größer, A.H.; daneben zwei Striche wie gezählte Tage. → `islet_seen`, `umb_islet_initials`, `rowan_x_gull_rock_initials`.
- Mit Viktor: "Two days' wait. … Nine of them. … He signed first. He would." (`viktor_x_counted_initials`); er sitzt danach lange bei den Robben. Rowan (mit Jahrbuch): "the eight from the yearbook, and the man at the top of the staff page. Two strokes, for two days of weather."
- Ohne Viktor: „Who's D.O.?“ → Saoirse: "Some lot who got stuck out here waiting on weather." Saoirse +1; drei Stunden.
- Kanon-Folgerung (nicht ausgesprochen): Die neun warteten vor der „crossing“ zwei Tage wetterbedingt auf Gull Rock (vgl. Courier „survey party delayed by weather“). Wer D.O. ist, bleibt offen.
- Silas weiß, wessen Initialen es sind (Bibel: er ruderte die Gruppe damals zurück), sagt es in Akt 1 aber nicht.

### Tag 15–22, 15:00 — Nach der Story Hour bei Chuck (`umb_chuck_roof_sh`, optional)

Ersatzweg für die Umbra-Frage: Montags ab Tag 15 nach der Story Hour in Chucks Werkstatt (Stelle „Ask Chuck about Umbra House“), während Chuck eine Schiffsuhr aufzieht, die nie richtig geht. Danach läuft `umb_chuck_roof`.

Festgelegt:
- Story Hour: montags 15:00–16:45 in Chucks Werkstatt (ab Tag 15, also Tag 15 und 22 in Akt 1). Die Stelle erscheint nur, wenn Rowan das Haus kennt und Chuck noch nicht gefragt hat.
- Einleitung: Teetassen, Krümel, ein vergessener Schal; Chuck zieht eine Schiffsuhr auf, "that has never once told the right time". Alle Folgen in `umb_chuck_roof`.

### Tag 15–17, 17:30 — Eine Lampe halten im Ruinenfeld (`umb_ruins_ask`, überspringbar)

Am Abend von Tag 15 (sonst Tag 17) sitzt Viktor mit Seil und Planrolle auf den Stufen von Bungalow 5: „Tonight. The ruins field. I need somebody to hold a lamp who won't talk to it.“ Rowan sagt zu, fragt erst, was man nachts sieht, oder lehnt ab.

Festgelegt:
- Nur mit `viktor_trust`, `umb_rope_held` oder `umb_covered_viktor`, ohne `viktor_cut_off`, Tag 15 oder 17 (auf dem Handgelenk-Pfad, ohne `umb_rope_held`, nur Tag 17), 17:30–21:30 in den Commons; einmal (`umb_ruins_asked`; wer an Tag 15 ablehnt, wird an Tag 17 nicht erneut gefragt).
- Im Handgelenk-Fall: "One hand for the pencil. One for the paper. None left for the light."
- „What can you see at night that you can't see by day?“ → "Shadows. … Lamp on the ground, from the side, and every tile stands up out of the grass. In daylight they lie down flat and pretend to be gravel." (`umb_ruins_q`).
- Zusage → "Ten. Behind five. … Boots. A sweater; it's cold up there by three. Nothing that rattles. Don't tell Ed." `umb_ruins_yes`, `vars.umb_ruins_day`; die Nacht wird dabei klar gebucht (`STORY.weather.book`), außer eine Quest hat das Wetter schon gebucht. Absage → `umb_ruins_no`, ohne Kränkung.

### Tag 15–17, 22:00 — Nacht im Ruinenfeld (`umb_ruins_night`, überspringbar)

Um zehn brechen Viktor und Rowan mit einer Messinglaterne auf, über den Trail und die Brücke ins Ruinenfeld. Rowan hält die Lampe flach über ein großes Pflaster, Viktor paust die Fliesen ab bis halb vier. Danach geht Viktor die Allee hinauf, findet links vom Fels einen zugewachsenen Steinpfad nach Norden, geht zehn Schritte und kehrt um. Am Windbreak-Zeltplatz kocht er Kaffee und erzählt – je nachdem, ob Rowan das Tagebuch kennt – von seinem Traum.

Festgelegt:
Auf jedem Pfad (wenn die Szene läuft):
- 22:00 hinter Bungalow 5; aus Bungalow 5 ein Schnarchen „mit Hut“ (Ed). Messinglaterne mit Blende (offen, halb, Schlitz). Viktor steigt über das eine knarrende Verandabrett, ohne hinzusehen.
- Brücke: mit `umb_rope_held` sieht Rowan die neue Planke: "Put it in on Thursday. … The groundsman thinks the groundsman did it."
- Ruinenfeld unter Sternen: Lampe flach von der Seite, jede Fliese wirft einen kleinen Schatten; Pauspapier mit vier flachen Steinen beschwert, die er schon öfter benutzt hat. Fertig um 03:30: "Every summer the grass comes back over it. Somebody ought to have it on paper."
- Am Ende der Allee, links vom Fels, unter Farn: flache Steine Kante an Kante, ein Pfad nach Norden. Viktor geht zehn Schritte und genau zurück: "Not without a plan. Not without daylight." → `viktor_x_turned_back`. Kein Tor wird gefunden (F5).
- Windbreak-Zeltplatz (Senke mit Kiefern, Steinmauer, leere Zeltplattformen): Feuer, verbeulte Kanne, Kaffee aus dem Unterstand. "I don't sleep in five if I can help it. … Ed thinks it's the snoring. It isn't the snoring."
- Zum Schluss versteckt Viktor die Pausen hinter dem Holzstapel im Unterstand, "beside something wrapped in oilcloth that he doesn't explain". Rückweg über den Strandpfad, nicht über den Quad ("The big proctor walks the Quad with a lantern."). Zurück 05:40; `umb_ruins_night` (zählt als Unternehmung), Vertrauensprüfung, Müdigkeit am Morgen.

Je nach Wahl:
- Lampe halten und schweigen → `viktor_like_10`, +1. „Can I draw a corner?“ → "Better than Ed." `umb_ruins_drew`, +1. „What's it a picture of?“ → "Two people at a table. Squares between them. … Those are the crowd. Same as any card table on a Saturday. People haven't changed much."
- Am Pfad: „We could go a little further.“ → "The Ommery orchard, seventy-one" (der Mann im eigenen Brunnen) "We go back." `viktor_case_ommery`; „Where does it go?“ → "Up. … I'll know when I've drawn it. By daylight."; mit umdrehen → Rowan darf die Lampe tragen, +1.
- Ohne `viktor_journal_seen`: nur angedeutet: "Bad dreams. The same one. Only on this island. Another time." `umb_dream_hinted`; „Another time, then.“ +1 oder Kanne reichen +2; zusätzlich +1 („A second night out with him“).
- Mit `viktor_journal_seen`: "Every night on this island, the same dream. Never at home. Never on the boat. Only here. … My father's voice. Close. Not loud. Counting. … Last night it stopped. And it said, 'Vitya, you've got taller.' … I was twelve when he left. I woke up on the trail with my boots on." → `viktor_x_dream_counting`, `umb_dream_heard`. Antworten: "Dreams use the voices we have." (+1; Viktor: "It's a good sentence. I'll keep telling it."), "What was he counting?" → er zählte auf dem Feld jede Fliese laut, die Mutter wurde verrückt (`viktor_x_father_counted_tiles`, +1), Schlafwandeln ("I don't do my laces in my sleep at home."), Schweigen (+2). Rowans Schlussgedanke deckelt es: "Everybody dreams in a dead man's voice sometimes."

Grenzen: Der Traum ist ein Traum. Hale erscheint nirgends als lebendig; nichts deutet auf eine andere Welt oder ein Portal.

### Tag 16–18, 07:00 — Expedition Number Two (`umb_ed_two_ask`, überspringbar)

Ed stürmt morgens die Stufen von Bungalow 7 hinauf: Expedition Nummer zwei geht nach Umbra House, bei Tageslicht, um drei hinter der Sternwarte, „We just LOOK“. Rowan sagt zu, wendet „keep-off“ ein oder sagt ab. Vertraut Viktor ihm und Rowan sagt zu, bittet Viktor im Vorbeigehen: „The fence on the north side. Keep him off it.“

Festgelegt:
- Tag 16–18 morgens 07:00–09:30 in den Commons, wenn Rowan Ed kennt; einmal (`umb_ed_two_asked`).
- Zusage → `umb_ed_two_yes`, `vars.umb_ed_two_day`, ed +1; Tomi und Trixie ("she wants beetles") kommen mit.
- „Ed. It's keep-off.“ → "Keep off the RIDGE. We'll be on the PATH. … The path's NEAR the ridge."
- Absage → `umb_ed_two_no`: "Another day, then! … I'll tell you about it either way. Twice."
- Mit Zusage, `viktor_trust` und ohne `viktor_cut_off`: Viktor (Seil über der Schulter, auf dem Weg zum Leuchtturm) → `umb_viktor_asked_ed`. Viktor weiß also von der Expedition.

### Tag 16–18, 14:30 — Eds Expedition zum Zaun (`umb_ed_two`, überspringbar)

Ed (mit geborgtem Seil), Tomi (neutral, aber mit Wettbuch) und Trixie (mit Einmachglas) ziehen mit Rowan bei Tag zu Umbra House. Ed findet die mit Gartendraht geflickte Zaunlücke: „Somebody's been IN.“ Rowan lenkt ihn ab (Mr. Grieve), lässt ihn hindurch (am Gürtel zurückziehen oder Silas kommt dazu) oder führt alle zu einem besseren Ziel: dem Felssims über dem Wasserfall.

Festgelegt:
- Ed holt Rowan um 14:30 in den Commons ab ("NOW!"), oder Rowan trifft die Gruppe direkt hinter der Sternwarte. Einmal (`umb_ed_two_done`).
- Tomi: "For the record, my friend, I'm here as a neutral party." Wette: "Ed through the fence, evens" (bzw. Fortsetzung des Buchs von der Tour). Trixie spricht mit einem smaragdgrünen Käfer ("Oh, hello, darling!").
- Bei Tag wirkt das Haus wie eine Baustelle nach Feierabend. Ed läuft den Zaun ab, ohne zu rütteln, und findet die Lücke an der Nordseite: "Somebody's been IN. … Somebody cut it and wired it SHUT again. Neat, too." → `ed_x_expedition_two`, Tomi und Trixie sind Zeugen. Ed weiß damit, dass jemand durch den Zaun geht (nicht wer). War Ed schon in `umb_fence` dabei, als Rowan die Runde ging (`umb_fence_cut_ed`), erkennt er die Stelle wieder: "There it IS! The wire door! It's STILL there!"
- „Probably Mr. Grieve. He looks after the place.“ → "A janitor hole." Tomi: "No contest. All bets returned. Less the handling fee." → `umb_ed_steered`; mit Viktors Bitte viktor +1.
- „Let's see where it goes.“ → Gürtel packen ("Thank you! I'd have been in SO much trouble." `umb_ed_belt`, mit Viktors Bitte −1) oder ihn lassen: Silas erscheint mit Ölkanne, "Not that one, lad. … Twist it back the way you found it. … Now go down, the lot of you. It's a building site, and it's shut." → `umb_ed_silas`, silas −1, viktor −2 (Silas ölt danach das Vorhängeschloss, ohne aufs Haus zu sehen).
- „Forget the fence. I know a ledge over a waterfall.“ (nur mit `viktor_journal_seen`) → Ed ist hingerissen, Tomi stellt den Wasserfall in Rechnung → `umb_ed_ledge`, ed +1, viktor −1 ("Gave away his ledge"): Ed, Tomi und Trixie kennen nun Viktors Felssims.

### Tag 16–20, 17:30 — Halb elf hinter der Sternwarte (`umb_sc_ask`, überspringbar)

Nachdem Rowan das Tagebuch gesehen hat, geht Viktor in der Abenddämmerung ein Stück neben ihm her und nennt eine Nacht: „Half past ten. Behind the observatory. Bring nothing that rattles.“ Wohin, muss er nicht sagen. Rowan sagt zu, fragt, ob das klug sei, oder sagt ab; wer nicht kommt, wird genau ein weiteres Mal gefragt.

Festgelegt:
- Nur mit `viktor_journal_seen`, ohne `viktor_cut_off`, Tag 16–20 abends in den Commons, solange Rowan noch nicht drin war (`umbra_entered`/`umb_lookout`) und nicht abgesagt hat.
- Termin `vars.umb_sc_day`: vor Tag 18 gefragt → Donnerstag Tag 18 ("Thursday"), sonst der nächste Tag ("Tomorrow"). Treffen 22:30 hinter der Old Observatory.
- „Is that wise?“ → "No. … It's a house. I've been in it more often than the people who own it."
- Zusage `umb_sc_yes` ("Good."); Absage `umb_sc_no` ("Then I'll go alone. I usually do.") – endgültig.
- Zweite Frage nach Nichterscheinen (`umb_sc_asked2`): "You didn't come. … Once more. Then I stop asking."

### Tag 16–18, 18:25 — Anmeldung zum Freshman Cup (`cup_signup`, optional)

Practice Night auf den Duel Terraces: Zeynep nimmt neben ihrem Ladder-Stempel die Cup-Anmeldungen an. Rowan unterschreibt, fragt nach dem Preis, sagt „Not this year“ oder „Not yet“. Nachzügler können sich bis Donnerstag um sechs bei Zeynep auf dem Campus eintragen.

Festgelegt:
- Tag 16, 18:25–21:15; Nachtrag `cup_signup_late` Tag 17–18, 12:00–17:30, nur ohne beide Flags.
- Flags `cup_registered` / `cup_declined`; ohne Anmeldung spielt Rowan nicht, sieht aber zu (`cup_watch`) und verliert bei Coach Rox an Ansehen.
- Erstis, freier Eintritt; Preis 400 SC und eine Zeile an der Arena-Wand.

### Tag 17–19, 10:30 — Was in Konservierung liegt (`umb_ashdown_after`, überspringbar)

Weil Rowan nach Hales Bericht gefragt (Tariq hat es gemeldet) oder sie auf dem Feld nach Hale gefragt hat, hält Ashdown ihn an – nach Lore auf dem Quad an Tag 17 oder in ihrer Sprechstunde. Sie sagt den ehrlichsten Satz ihrer Woche: manches liege in Konservierung, weil es zerbrechlich sei, manches, weil die Menschen es sind. Rowan fragt sanft nach, lässt es, oder nennt Viktors Namen.

Festgelegt:
- Auslöser `umb_tariq_told` oder `umb_ashdown_hale`. Tag 17 10:30–11:30 auf dem Quad vor der Lecture Hall (sie trägt einen Holzkasten Dias), sonst Tag 17–19 Sprechstunde Faculty Wing 14–17 ("Shut the door. … No. Leave it open. Sit."). Einmal (`umb_ashdown_after`).
- Narbe am linken Handrücken sichtbar (`ashdown_4`).
- Je nach Auslöser: "Mr. Tariq is very conscientious. He tells me when anyone asks for anything from that shelf." bzw. "You asked me a question at the field section. In front of half the section."
- Kern: "Some things are in conservation because they are fragile. Some because the people are. … That is not a threat. It's the most honest sentence I've said this week."
- „Was he your friend?“ (nur mit Tagebuch und Kenntnis des Vornamens Imogen) → ihre linke Hand schließt sich über der Narbe; "That's outside the syllabus." … "He was my teacher." → `ashdown_x_hale_teacher`, +1.
- „I'll leave it.“ → "Thank you." +1. „What people?“ → "I said a sentence. I didn't say a footnote."
- „Viktor Hale is in your class.“ → "Yes. … Mr. Hale is in my class." ashdown −1, `umb_named_viktor_ashdown`. Auf dem Quad hört Ed alles mit und erzählt es Viktor → viktor −2 (mit Vertrauen) bzw. −1; in der Sprechstunde erfährt Viktor nichts.
- Abschied: "Two pencils next Wednesday, Mr. Vance." bzw. "Office hours are for the reading list. Bring me a question from it next time."
- Ashdown weiß nun, dass Rowan Hale nachspürt. Ihre Rolle (Zeitnehmerin an der Schwelle) wird nicht erzählt.

### Tag 18, 19:00 — Charter Reading Group: Artikel 4, Anmerkung 2 (`umb_noor_note`, optional)

Donnerstagabend in der Bibliothek: Noor und Jun-ho bilden mit Rowan die Charter Reading Group. Bevor sie Artikel eins lesen, zeigt Noor in einer alten Ausgabe der „Notes to the Charter“ eine Anmerkung aus dem dritten Jahr der Akademie: Umbra House ist ein Ort, den kein Student betreten und zu dem kein Student „gerufen“ werden darf. Rowan rechnet nach, fragt warum, oder beginnt mit dem Lesen.

Festgelegt:
- Tag 18 (Do), 19:00–20:30, Bibliothek, Tisch unter dem Westfenster; Karte "CHARTER READING GROUP" ("It is nine articles. You have signed it. Have you read it?").
- Noor Al-Sayed (Rare Hall, blaues Hijab, Regelbuch kantengenau) stellt sich vor, falls nötig (`met_noor`); Jun-ho mit Karteikarten ("Patch one: …", "An observation: …").
- Die neue Ausgabe der Notes hat hinten eine Karte, Umbra House ist ohne Datum durchgestrichen (jede andere Änderung hat ein Datum). Kennt Rowan das schon vom Brunnen (`noor_x_undated_line` aus `or_umbra`), erzählt Noor es nicht neu („You were at the fountain, I think …“). Vier ältere Drucke; im ältesten fehlt der Strich, aber: "Article Four, Note 2. Amended in the Academy's third year: 'Umbra House is a place no student may enter, and to which no student may be called.'"
- Einziges namentlich genanntes Gebäude in den Notes. „Called“ heißt in der Charta: herausgefordert. Noor deutet es als Regel gegen Mutproben: "An empty house on a hill is a dare with a roof on." Nicht geändert, obwohl jetzt Gerüst steht ("I asked at the desk."). → `noor_x_article4_note` (Jun-ho Zeuge).
- „The third year. That's nine years ago.“ → "We are the twelfth intake. Yes." `umb_noor_year`, noor +1. „Why would anybody call a student up there?“ → "I do not know. … I dislike not knowing." „Shall we start on Article One?“ → `umb_noor_read`, noor +1.
- Kanon: Die Akademie ist im zwölften Jahr; ihr drittes Jahr war vor neun Jahren (passt zu Jahrbuch Band drei). `charter_studied` wird NICHT gesetzt (K6). Die Charta bleibt eine Schultradition.
- Danach liest die Gruppe Artikel eins und zwei; um 20:30 gehen die Lampen aus.

### Tag 18–21, 22:00 — Zehn Uhr: losgehen oder bleiben (`umb_sc_leave`, überspringbar)

Am vereinbarten Abend um zehn in den Commons: Wer um halb elf hinter der Sternwarte sein will, muss jetzt gehen. Rowan geht (`umb_scullery`) oder bleibt.

Festgelegt:
- Läuft 22:00–22:30 in den Commons mit `umb_sc_yes` am Tag `vars.umb_sc_day`.
- Bleiben → `umb_sc_missed`, `umb_sc_yes` entfällt, viktor −1; Viktor wartet genau so lange wie gesagt und geht allein. Danach ist eine zweite Einladung möglich (`umb_sc_ask`).

### Tag 18–21, 22:30 — Durch die Spülküche ins Haus (`umb_scullery`, überspringbar)

Viktor führt Rowan nachts hinter der Sternwarte den Kamm hinauf, durch die von ihm geflickte Zaunlücke zu einem lockeren Laden an der Spülküche. Rowan hält draußen Wache oder geht mit hinein: ein angehaltener Oktober – Teller im Trockengestell, ein Küchenplan mit „J. HART“, ein Kalender mit eingekreistem THURSDAY 13, schwarze Kragen an den Haken, ein halb gespieltes Duell, oben acht offene Zimmer und die verschlossene Tür von Zimmer 9 mit einem abgegriffenen hellen Fleck. Nichts wird mitgenommen.

Festgelegt:
Auf jedem Pfad (wenn die Szene läuft):
- Treffpunkt: Mauer hinter der Old Observatory, Schild KEEP OFF; 40 Minuten bergauf. Baustelle nachts: Mischer, Farbdosen, Radio; Nordseite vernagelt; Vorhang oben zurückgebunden.
- Die geflickte Zaunlücke an der Nordseite gehört Viktor (er öffnet den Gartendraht "like a man opening a parcel he has opened before" und dreht ihn hinter beiden wieder zu); kannte Rowan die Lücke (`umb_fence_cut_seen`), wird ihm das klar.
- Hinten unter der Traufe ein niedriger Laden, einen Finger schief: "Scullery. … Somebody oils this one too. Not me." → `viktor_x_scullery`.
- „In, or watch?“: Wache → `umb_lookout`; Rowan sieht den Lichtschlitz von Fenster zu Fenster nach oben wandern; Viktor kommt mit leeren Händen: "Every room but one." +1.
- Hinein → `umbra_entered`, `rowan_x_inside_umbra` (Viktor weiß es). Spülküche: saubere Teller seit neun Jahren im Gestell, ein steifes Geschirrtuch, Kiste Marmeladengläser in vier Handschriften. Nichts ist kaputt, Böden eben, Türen gerade; kein Arbeiterstiefel im Staub, aber zwei Fährten: Viktors und eine zweite (Silas, hier unerkannt). "It isn't damage. It's a pause. An October nine years gone." Viktor: "Touch nothing that moves."
- Räume (je einmal wählbar): Küchenwand: Plan, eine Zeile ausgefüllt – Abwasch Mo–Do "J. HART" in runder, sorgfältiger Schrift, Freitag leer (`umb_sc_rota_seen`). Gemeinschaftsraum: sechs Becher mit eingetrocknetem Tee, Taschenbuch aufgeklappt, Strickjacke, ein aufrecht stehender Dominostein; Kalender der Chandlery in Port Mulligan, OCTOBER, roter Kreis um THURSDAY 13, danach nichts abgestrichen ("I know."). Flur: Jacken in Rot, Gold, Schwarz (alle drei Majors), alle mit schwarzem Kragen. Duellraum: drei Steintische, auf dem mittleren ein laufendes Spiel (Heroes, eine halb gespielte Potion, Zähler auf sechs) unter Staub.
- Oben: die dritte Stufe knarrt ("Third one talks."); im zweiten Stock Türen 1–8 offen (gemachtes Bett, abgezogenes Bett, Postkarte im Spiegel, Socke); am Ende Tür 9 zu, Messingziffer, eigenes schweres Schloss, in Kopfhöhe ein von einer Hand blank gegriffener heller Fleck. Der Vorhang, den man von außen sieht, gehört zu keinem der acht offenen Zimmer, also zu Nummer 9. "Every room but that one." → `umb_saw_room9_door`.
- Rückweg über Sternwarte und Bibliotheksmauer, nicht über den Quad; Bungalow 7 um 01:10, Nathan schläft mit einem Arm aus dem Bett, Baylee rührt sich nicht. `umb_sc_done`; Müdigkeit am Morgen.

Je nach Wahl:
- J. Hart erkennen (mit `umb_mulligan_sign`): "She pours me doubles. She tears up my tab, every time. She's never once said why." → `josie_x_umbra_first_year`, `umb_sc_jhart`, +1. Sonst bleibt der Name für Rowan leer.
- Duellraum mit Courier-Index: "'House cup: Umbra take the stone table.' … You're standing next to the stone table." Brett lesen: Gewinnzug im nächsten Zug, nie gespielt.
- Jacke vom Haken nehmen → "Put it back. We don't take." Rowan hängt sie exakt zurück → `umb_took`, −2. In `umb_door` hängt sie noch genau so, und Rowan kann es Silas gestehen.
- Tür 9: Scharniere frisch geölt, staubfrei ("Oiled. Somebody counts them." `umb_hinges_oiled`); Schlüssel: "The keeper. On an old ring by his door at the light. Tag nine, worn bright. I've seen it through his window."; Hand auf den Fleck ("Somebody has stood here a great many times, deciding whether to go in.").
- Schlussworte an Bungalow 5: drin und nichts genommen → "You didn't take anything. Good."; Jacke → "You put it back. … Keep them in your pockets next time."; Wache → "Next time you come in."

Nicht aufgeklärt: wer die Tür 9 berührt und die Scharniere ölt (Silas, `umb_door`), was dahinter ist. Kein Spuk: alles hat eine menschliche Erklärung (Viktor sucht, Silas ölt). Rowan betritt das Haus in Bewegung III nur dieses eine Mal (F1).

### Tag 19, 07:40 — KABOOM, Inya (`cup_roster`, optional)

Zeynep pinnt die Cup-Liste in Klarnamen an die Arenatüren: „KABOOM, Inya.“ Eine Menge bildet sich, Magnus hält die Heldenkarte neben ihr Gesicht, Gideon sagt „Miss Bell“ wie immer. Wie Rowan sie in dieser Stunde behandelt, zählt viel.

Festgelegt:
- Tag 19 ab 07:40, überall. Setzt `knows_inya_name` und `inya_name_out`; Wissen `inya_secret`, `inya_8`, `inya_x_roster`.
- Wahl `vars.cup_inya`: same +3, quiet +2, shield −1, claim −2 (nur mit `inya_told_rowan`), ask −2, chuck −3. Mit `inya_told_rowan` eigene Fassung.
- same/quiet: Inya setzt sich am Tag 20 nach ihrem Halbfinale neben ihn.

### Tag 19, 09:00 — Cup, Einchecken und Runde 1 (`cup_r1`, optional)

Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung und Rowans erstes Turnierduell; danach auf dem Schirm die zweite Desk: Cas kommentiert, Victoria beschreibt die Karten, Nathan sagt seine Hand laut an und verliert.

Festgelegt:
- Swiss-Paarung nach Bilanz (keine Georgie vor dem K.-o.); Duell `cup_r1`, Gegner `vars.cup_o1`; Tomi spielt nicht, er führt das Buch.
- Georgie gewinnt in elf Minuten, nie im Bild. `vars.cup_st` steuert den Tag (2 eingecheckt, 3 Runde 1).

### Tag 19, 10:40 — Cup von außen (`cup_watch`, optional)

Ohne Anmeldung sieht Rowan den Cup von außen: Pilars Läuferjob (20 SC), Tomis Buch, die zweite Desk, Rana am Geländer, der Cut.

Festgelegt:
- Tag 19, 10:40–14:30, Campus, nur ohne `cup_registered`.

### Tag 19, 11:50 — Cup, Runde 2 und Mittag (`cup_r2`, optional)

Runde 2 nach Bilanz. Gideon spielt Ed an Tisch eins herablassend weg; danach Baylees neun Wörter am Geländer, die Scouts oder Gideons Tisch. Mittagessen mit Tabelle, Tisch-Wahl und einem Tipp zum nächsten Gegner.

Festgelegt:
- Duell `cup_r2`, Gegner `vars.cup_o2`; Baylee gewinnt ein Spiel.

### Tag 19, 13:20 — Cup, Runde 3 und Rana (`cup_r3`, optional)

Rowans dritte Runde, dann die Szene des Tages an einem anderen Tisch: Rana, die das Jahr wiederholt, hat gegen Freya Matchball, und ihre Hände stocken. Ein Blick oder zwei Wörter halten sie; Coaching bringt „Hold.“

Festgelegt:
- Duell `cup_r3`, Gegner `vars.cup_o3` (bei 2–0 Magnus, bei 1–1 Sammy, Tobias oder Mikoto, nie Ashton: sonst stimmt die feste Setzliste nicht); `vars.cup_rana`: steady/coach/choke (Standard laut Bibel: sie verschluckt sich).

### Tag 19, 14:10 — Cup, die Bubble und der Cut (`cup_r4`, optional)

Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.

Festgelegt:
- Duell `cup_r4`. 4 Siege = Setzplatz 2 (statt Ashton fällt raus), 3 Siege = Setzplatz 8, sonst draußen (`vars.cup_seed`).
- Setzliste: Georgie, Gideon, Magnus, Inya, Eberhart, Fiona, Noor, Ashton. Georgie 4–0; Fiona gewinnt ihr drittes (3–1). Sammys „Two and two“ entfällt, wenn er Rowans Gegner war.

### Tag 20, 10:00 — Auslosung und Wooden Spoon (`cup_draw`, optional)

Top 8: Auslosung in der Arena mit Hana; Gani führt über die Bühne, Georgie zählt Schritte. Wer draußen ist, spielt auf den Terraces in Nathans Wooden-Spoon-Klammer ein lockeres Duell.

Festgelegt:
- `cup_draw` nur für die Top 8 (10:00, Arena); `cup_spoon` 11–13 Uhr auf den Terraces für die anderen.
- Klammer siehe `BR(s)`; Standard wie t_cup_final.

### Tag 20, 14:00 — Tunnel und Viertelfinale (`cup_f8_a`, optional)

Türen um 14:00, Rowan wartet im Tunnel, wo der Lärm am schlimmsten ist; Viertelfinale auf der Arena-Bühne (Duell = Spiel 1, Spiel 2 erzählt). Zuschauer wählen ihren Platz.

Festgelegt:
- `vars.cup_seat`: room/maisie/pippa für Zuschauer. Bex nennt Rowan auf der Bühne „the Wildcard“.

### Tag 20, 15:30 — Halbfinale (`cup_f8_b`, optional)

Halbfinale (1–1, das Duell entscheidet). In der Pause der leere Stuhl mit „L. MANN“; Inya setzt sich nach ihrem Halbfinale neben Rowan, wenn er sie an der Tür richtig behandelt hat.

Festgelegt:
- Standard: Georgie schlägt Inya, Gideon schlägt Magnus.

### Tag 20, 16:40 — Finale und Preis (`cup_f8_c`, optional)

Finale: Spiel 1 in Zug sechs verloren, weil Rowan den Counter hielt; Spiel 2 gewonnen; das Duell ist Spiel 3. Preisverleihung um 17:30. Gideon zerbricht im Gang einen Stift. Tomi zahlt offene Wetten nach.

Festgelegt:
- Zuschauer sehen das Finale ausgespielt: Georgie–Gideon 2–0 (drei Eier in Zug sieben; Gideons Hand bleibt am Tischrand liegen) oder, wenn Rowan als Achter Georgie schlägt und gegen Inya verliert, Inya–Gideon 1–2.
- Sieg: 400 SC, Unwarranted Burst of Courage, Flag `freshman_cup_won` (55e setzt daraus `lilia_due`), Rox +1.
- Fertig vor `sunny_stand` (17:45). `cup_tomi_pays` Tag 20 abends bis 22.

### Tag 22–24, 07:30 — Der Herold: Die Kapitänin kommt (`lilia_herald`, überspringbar)

Am Morgen des Rekrutierungstags erzählt Zeynep, die Kapitänin habe alle Game Sheets von Rowan angefordert; Willas sagt im Vorbeigehen: „She's coming to look at you. Don't be weird about it.“

Festgelegt:
- Rekrutierungstag = max(22, Auslösetag + 1) mit `lilia_due` (Cup-Sieg `freshman_cup_won`, Ranked-Sieg gegen Dom/Kenji/Saoirse/Willas, Top 30 ab Tag 21); ohne Auslöser Tag 24 (Captain's Choice auf Grund der Sheets).
- Höchstens zwei Herold-Beats; niemand weiß, wann sie kommt.

### Tag 22, 13:00 — Nathan ruft zur Geisterwache (`umb_gw_invite`, überspringbar)

Montag, Tag 22: Nathan kommt mit einer Bratpfanne angerannt: „GHOST WATCH. Tonight. The Quad. Ten o'clock.“ Leute hätten nachts ein Licht in Umbra House gesehen, und die Bauarbeiter gingen um drei.

Festgelegt:
- Tag 22, 13:00–19:30 in den Commons oder auf dem Quad, wenn Rowan Nathan kennt; einmal (`umb_gw_invited`).
- Antworten nur Farbe: „Why a pan?“ → "IN CASE." · „Ghosts aren't real, Nathan.“ → "Then it'll be a really QUIET watch, won't it, and you'll be RIGHT, and you love being right." · „I'll be there.“ → "Bring a blanket. Bring two. One for the ghost."
- Kommen wollen: Sammy, Trixie, Tomi, Ed; "Fiona says she's not coming, so she's coming."
- Vor Tag 22 haben Leute ein Licht in Umbra House gesehen ("People have SEEN it"); Nathan hat einen Bauarbeiter gefragt ("Go away, kid").

### Tag 22, 15:00 — Viktor geht trotzdem hinauf (`umb_gw_viktor`, überspringbar)

Viktor hat von Ed (zweimal) von der Geisterwache gehört und geht in der Nacht trotzdem hinauf. Wenn Rowan schon im Haus war oder Wache gehalten hat und Viktor ihm vertraut, bietet er an: „You could watch them watch me.“

Festgelegt:
- Nur mit `viktor_trust`, (`umbra_entered` oder `umb_lookout`), ohne `viktor_cut_off`; Tag 22, 15:00–20:30 in den Commons; einmal (`umb_gw_b_asked`).
- „I'll keep watch for you.“ → "Behind the observatory, then. Half past nine." → `umb_gw_b` (Fassung B, `umb_ghost_inside`).
- „I'm going with Nathan.“ → "Then wave." (Fassung A). „Don't go tonight.“ → "They'll see a light. Lights are cheap."
- Kanon: Viktor ist in der Nacht von Tag 22 auf jedem Pfad im Haus; das wandernde Licht der Geisterwache ist seine Lampe.

### Tag 22–25, 18:30 — Captain's Choice: Lilia kommt zur Reihe (`lilia_recruit`, Pflicht)

Lilias erster Auftritt und der größte von Akt 1: Sie kommt allein zur Commons-Reihe (oder dorthin, wo Rowan ist), die Insel verstummt vor ihr. Sie nennt die eine Sache, die sie hergebracht hat, fragt „What were you afraid of?“ und bietet ihm ihre Captain's Choice an.

Festgelegt:
- Pflicht vor der Nacht von Tag 26 (Spielgestalter 9.12.2026); Lilia war Woche 1–3 nicht auf der Insel (Ausland, Pro-League-Tour), zurück Sonntagnacht Tag 21.
- Sie hat von Rowan durch Saoirse gehört: „Saoirse doesn't rate people. She rates you.“ (Bibel `saoirse.rowanFan`).
- Begründung je nach Auslöser (Cup, Ranked-Sieg, Top 30, sonst die Sheets); ehrliche Antwort auf ihre Frage → `lilia_e1_done` und ihr „Good.“
- Setzt `lilia_met`, `lilia_recruited`; Angebot: „I get one pick a year that doesn't go through tryouts. Captain's Choice. I've never used it.“
- Hedda zählt laut „Two full years at line one.“; Pippa, Bex, Tomi reagieren; Saoirse auf der Reling.

### Tag 22, 21:30 — Wache unter dem Baum, während der Quad zusieht (`umb_ghost_inside`, Verzweigung)

Fassung B: Rowan folgt Viktor um halb zehn hinauf und hält unter dem Baum Wache, während Viktor mit der Lampe durch das Erdgeschoss geht. Unten auf dem Quad blitzt zwischen den Taschenlampen Nathans Pfanne. Viktor löscht das Licht und wartet, bis den Zuschauern langweilig wird – elf Minuten.

Festgelegt:
- Nur mit `umb_gw_b`. Rowan betritt das Haus in dieser Nacht NICHT (F1); er steht unter dem Baum, sieht Pfad und Campus.
- Viktor geht "shelf by shelf" durch Küche, Gemeinschaftsraum, Duellraum. 22:44: Rowan flüstert durch den Laden: "Seven. And a pan." – "Your roommate has brought a pan."
- 22:52 Lampe aus: "Twelve minutes. Then they get bored." Es werden elf; die Lampen ziehen ab, angeführt von einer hohen Laterne (Tavita). "He's better at being bored than I'd have thought." Viktor trägt nichts heraus ("He never does").
- Zurück 23:40 über Sternwarte und Bibliotheksmauer. Nathan im Bett, die Pfanne daneben wie ein Schwert: "You MISSED it. There was a GHOST. Tavita brought cocoa."
- Setzt `umb_gw_done`, `umb_ghost_was_us`, `nathan_x_ghost_watch`; viktor +1.
- Später verrät Silas (`umb_door`), dass er in dieser Nacht auf der Treppe im Haus war und die Zuschauer zählte – Rowan und Viktor merken es hier nicht.

### Tag 22, 21:50 — Nathan holt Rowan ab (`umb_gw_fetch`, überspringbar)

Um kurz vor zehn steht Nathan mit Pfanne, zwei Decken und einer knisternden Tüte im Bungalow: „The ghost won't wait! Probably!“ Rowan kommt mit oder geht schlafen.

Festgelegt:
- Tag 22, 21:50–22:20 in den Commons, wenn Fassung B nicht gewählt ist.
- „Coming.“ → `umb_ghost_watch`. „I'm going to bed, Nathan.“ → `umb_gw_skip`; Nathan: "I'll tell you everything. I'll do the voices." (→ `umb_gw_tell`).

### Tag 22, 22:15 — Geisterwache auf dem Quad (`umb_ghost_watch`, Verzweigung)

Fassung A: Auf den Nordstufen des Quads sitzt ein kleines Publikum in Decken und starrt zum Kamm. Um 22:40 wandert ein Lichtschlitz durch das Erdgeschoss von Umbra House. Tavita kommt mit Laterne und Kakao: „That's not a ghost. Ghosts don't need matches.“ Rowan schiebt es auf Mr. Grieve, spinnt mit Nathan Geistertheorien oder beobachtet Tavita.

Festgelegt:
- Ohne `umb_gw_b`: Tag 22 ab 22:00 auf dem Quad (oder über `umb_gw_fetch`). Setzt `umb_gw_done`, `umb_ghost_seen`.
- Anwesend: Nathan (Pfanne), Ed (Hut, ein halbes Fernglas), Sammy (Mantel), Fiona (abseits auf schwarzer Decke), Trixie (Thermoskanne, Motte auf der Strickjacke), Tomi (Seite "GHOST · EVENS"). Nathans Regeln: "Nobody screams first. If anybody screams first, it's Trixie, and that's fine, she's allowed."
- Ed: "Viktor wouldn't come. He says ghosts are just weather. … Then he went out."
- 22:40: niedriges Licht zwischen zwei Brettern an der Seite ohne Gerüst, wandert Fenster für Fenster durchs Erdgeschoss. Sammy: "It moves like it's looking for something." Fiona: "Ghosts don't look. They wait." Ed: "Can we go UP?" Tavita: "No, Ed."
- Tavita gießt Kakao für alle: "That's not a ghost. Ghosts don't need matches." → `tavita_x_ghost_matches`, `nathan_x_ghost_watch` (alle Anwesenden Zeugen).
- „Probably Mr. Grieve, checking the locks.“ (nur wenn Rowan drin war, Wache hielt oder das Tagebuch kennt) → "A NIGHT JANITOR. That's WORSE." Tavita sieht Rowan lange an → `umb_covered_ghost`; mit Vertrauen viktor +1 (Ed erzählt es ihm).
- Theorien: Nathan: "It's a PROFESSOR. It's always a professor. He's up there looking for his— His HOMEWORK." (geraten; niemand auf dem Quad kennt Hales Geschichte) → „He's still marking it. Nine years of essays.“ (nathan +2; nur ohne `viktor_journal_seen`, sonst „Then he should be allowed to finish it.“, +1) oder „somebody with a flashlight“ ("A flashlight GHOST.", +1).
- Tavita beobachten: Er notiert die Uhrzeit in sein Büchlein, nicht was.
- 22:52 aus. Nathan: "Total success. Didn't need it ONCE." Tavita bringt alle bis zum Strandpfad; er sieht kein einziges Mal zum Kamm.
- Kanon: Das Licht ist Viktors Lampe (er sucht im Haus). Tavita weiß, dass es ein Mensch ist, und schreibt Zeiten auf.

### Tag 23, 07:00 — Nathan erzählt von der Geisterwache (`umb_gw_tell`, Verzweigung)

Wer die Geisterwache verpasst hat, bekommt sie am Morgen von Nathan nachgespielt: das Licht, Sammys Satz, Tavitas tiefe Stimme („Ghosts don't need matches.“) und die nie gebrauchte Pfanne.

Festgelegt:
- Tag 23, 07:00–11:00 in den Commons, wenn Rowan weder auf dem Quad noch in Fassung B dabei war.
- Rowan lernt `nathan_x_ghost_watch` und `tavita_x_ghost_matches` aus zweiter Hand; `umb_gw_told`.

### Tag 23–26, 07:30 — Die Insel redet über Lilia (`lilia_gossip`, überspringbar)

Am Morgen nach der Rekrutierung redet die Insel von nichts anderem; Tomis Fassung ist an drei Stellen falsch. Daneben sendet Cas die Geschichte als Reportage für ein Publikum von einer: Marit, die sie als Tragödie nimmt.

Festgelegt:
- Läuft am Morgen nach `lilia_recruit`.
- Cas (unbekannt als „Boy with a microphone“) erzählt den Auftritt der Kapitänin zu Fuß, „I'd have given a year of my life to call that live.“; Marit „ALAS! She walked right past the Little Theater!“, normal: er hat es seit dem Frühstück viermal getan, „still all true“ (Spielgestalter 9.12.2026: Cas sichtbar neben Marit, Tage 18–26).

### Tag 23, 07:30 — Somebody's ghost owes me a night's sleep (`umb_gw_tavita`, Verzweigung)

Nach Fassung B geht Tavita am Morgen mit seinem Kaffee an Rowan vorbei, ohne stehen zu bleiben: „Somebody's ghost owes me a night's sleep.“

Festgelegt:
- Tag 23, 07:30–12:00 in den Commons oder auf dem Quad, nur mit `umb_ghost_was_us`; `umb_gw_tavita_done`.
- Tavita ahnt (ohne es auszusprechen), dass Rowan mit dem Licht zu tun hatte; er meldet nichts.

### Tag 23–26, 14:40 — Aufnahme ins Battle Team (`bt_induction`, Pflicht)

Am Nachmittag nach der Rekrutierung wird Rowan in der Great Arena ins Battle Team aufgenommen; kommt er nicht von selbst, holt Willas ihn („She said you'd come. I said I'd make sure.“). Rox steckt ihm die Nadel schief an, das Team reagiert, Lilia kommt die letzten Minuten herein und sagt einen Satz.

Festgelegt:
- Pflicht; setzt `team_pick`: ab hier ist Rowan im Battle Team (Grund, warum der Visitor ihn in jedem Lauf für wertvoll hält).
- Reaktionen: Willas grummelig froh, Dom kühl und neugierig, Priya korrekt und verletzt, Kenji zählt seine Spiele, Saoirse amüsiert.
- Lilias Satz hängt von `lilia_e1_done` ab.

### Tag 23, 18:45 — Die Bö und das nasse Tagebuch (`umb_storm`, überspringbar)

Der angekündigte Squall fegt über die Commons; Mamas Küche wird zum Rettungsboot. Rowan sucht den Hammer für Baylee, schöpft mit Inya oder kommentiert mit Nathan. Kennt er das Tagebuch, kommt Viktor durchnässt herein, das Buch unter dem Arm: Im Hinterzimmer trocknen sie Seite für Seite, und Viktor liest Zeilen seines Vaters in einer fremden, älteren Stimme.

Festgelegt:
Auf jedem Pfad (wenn die Szene läuft):
- Tag 23 (Di), Kalender „Squall Warning“, 18:45–21:00 in den Commons. Bungalow 1 (Mamas Küche) wird zum Rettungsboot; das Dach über der Speisekammer tropft. Mama: "Pots under the drips! Not the GOOD pots!" Inya und Livvie schöpfen mit Töpfen, Baylee hält einen losgerissenen Laden mit bloßen Händen, Nathan kommentiert ("the farm boy is UNDEFEATED"). Baylee: "Nathan. Hammer."
- Hammer → baylee +1 ("Good hammer."); Schöpfen → inya +1; Kommentieren → nathan +1 ("Al-Sayed would call that a legal play!"). Gegen neun zieht die Bö ab, Kakao für alle.

Mit `viktor_journal_seen` und ohne `viktor_cut_off` (`umb_storm_viktor`):
- 19:20 kommt Viktor durchnässt herein, einen Arm fest vor der Brust, das Gesicht sorgfältig leer. Mama schickt beide ins Hinterzimmer ("Back room, mijo. Nobody's in there but the onions.") und reicht Küchenpapier herein, ohne hinzusehen.
- Eine Ecke des Tagebuchs hat Regen getrunken. Sie legen Küchenpapier zwischen jede Seite. Viktor liest Zeilen laut, etwa: "'Wednesday. Rain all day. The tiles in trench four laid by a careful hand, and one lazy one in the corner. I like the lazy one.'" Seine Stimme wird dabei die eines anderen, älteren Mannes → `viktor_x_reads_aloud`.
- „You sound different when you read him.“ → "I learned to talk from a book. When you've only got the one voice to copy, you copy it." +2. „What about your mother?“ → "She signed. She was told to. … She sends socks. Good socks." `viktor_x_mother_socks`, +1. Kakao bringen, schweigen → +1.
- Schuld aus `umb_journal` (`umb_owes_secret`, noch nicht bezahlt): zitternde Hände ("Good. Mine shake at doors."), Best_Tarleinn ("I've lost to you. Twice. In the spring."), die Tante mit dem Licht über dem Waschsalon ("She doesn't forget. Good."), je +2 und `umb_secret_paid`; oder weiter schuldig ("I'll keep the tab open.").
- Ende: "It held. His ink always held. … Thank you. … Don't tell Ed I ran." Mama hat nichts gesehen (absichtlich).

### Tag 24, 07:00 — Dmitris Tipp: klare Nacht (`umb_star_tip`, überspringbar)

Morgen von Tag 24: Dmitri geht mit Thermoskanne und Decke zu Bett, als alle anderen aufstehen, und legt Rowan einen Satz ab: Heute Nacht ist es klar, der Astronomieklub öffnet um zehn die Sternwarte.

Festgelegt:
- Tag 24, 07:00–10:00 auf dem Steg der Commons, solange `umb_star_heard` fehlt (setzt es). Die Sternennacht steht außerdem im Kalender.
- Dmitri: "Clear tonight. All night. … The astronomy club opens the observatory at ten. I joined the club for the hours. … Bring a jacket. The hill is honest about the cold." "Good night," um Viertel nach sieben morgens. → `dmitri_x_night_person`. Dmitri wohnt in Bungalow 6.

### Tag 24, 22:00 — Sternennacht an der alten Sternwarte (`umb_star_fig`, optional)

Mittwochnacht öffnet der Astronomieklub die Kuppel. Pippa belichtet eine Platte vierzig Minuten über dem Nordkamm, Georgie zählt Sterne, Noor korrigiert, Dmitri führt das Beobachtungslog, Viktor steht an der Nordreling. Um 22:40 geht im Endfenster von Umbra House unter der Traufe ein ruhiges Licht an und bleibt. Mit Viktors Vertrauen entscheidet sich hier, ob Rowan morgen mitgeht („I'm coming.“), Viktor an Mr. Grieve verweist, ihn bittet, es zu lassen – oder Tavita Bescheid gibt.

Festgelegt:
Auf jedem Pfad (wenn die Szene läuft):
- Tag 24 (Mi), Old Observatory, Türen 22:00, Ende 23:20 (Kalender „Stargazing Night“). Einstieg über die Stelle „Stargazing Night“ oder eine der Figuren (Pippa, Noor, Georgie, Dmitri; Viktor ab 22:00 auf dem Laufgang). Kommt Rowan nach 22:38, `umb_star_late`.
- Kupfergrüne kleine Kuppel, Messing-Refraktor, Kakao aus der Flasche. Pippa (gelbe Fliege) mit Stativ: "Star trails. Forty minutes, one plate, over the north ridge. If anyone breathes on the lens I will end them." (`pippa_x_long_exposure`). Georgie mit Plüschdrache zählt, Noor: "That one is a planet. … You may keep it. It's a very good planet." Dmitri auf einer Kiste mit dem Log des Klubs (sechzig Jahre, Uhrzeiten, keine Namen).
- 22:40: Im Endfenster von Umbra House, hoch unter der Traufe, geht ein kleines, ruhiges, gelbes Licht an; es wandert nicht, es flackert nicht, "It sits." Rowan verknüpft je nach Vorwissen (Vorhang vom Zaun, Flur mit Tür 9, das wandernde Licht vom Montag) → `rowan_x_saw_room9_light`. Dmitri: "Twenty-two forty. A window." (`dmitri_x_star_log`).
- 23:20 erlischt es auf einen Schlag, "the way a hand turns down a wick"; Pippas Verschluss klickt: "Forty minutes. Nobody breathed." Foto `umb_star_trails`; `umb_lamp_seen`, `umb_star_done`.
- Kanon: Das Licht ist Mr. Grieve in Zimmer 9 (aufgedeckt in `umb_door` bzw. `umb_viktor_sunday`); hier weiß es niemand.

Vorher je nach Wahl (eine Station): Okular mit Noor und Georgie (Noor: "the light you are seeing left before the Academy was built. … It is not in the Charter. I checked."; Georgies grüner Satellit) `umb_star_eye_noor`; Dmitris Log ("Everybody writes the time. Nobody writes their name. I approve of them.") `umb_star_eye_dmitri`; neben Pippa nichts anfassen ("Grandad said the trick isn't the camera. It's not touching it.") `umb_star_eye_pippa`; an die Reling zu Viktor ("North ridge. Three hundred and ten meters. … Past here, it's keep-off.") `umb_star_eye_viktor`.

Mit `viktor_trust` (ohne `viktor_cut_off`):
- Viktor packt die Reling: "That's not me. … I'm here." (`viktor_x_not_him`). Rowan denkt an den blanken Schlüssel 9 bzw. die geölten Scharniere (wenn bekannt).
- Viktor zum Fenster: "Tomorrow night, then." „I'm coming.“ → war Rowan drin (`umbra_entered`): "The row's quiet by ten. We go after. Half past ten. Behind here. … Bring nothing that rattles." `umb_door_pact`, +1. Sonst lehnt Viktor ab ("You've kept watch at a shutter. … Not your first time." bzw. "You've never been inside. The first time isn't going to be this."), `umb_door_declined`: "I'll tell you what's behind it. If anything is."
- „Ask Mr. Grieve. In daylight.“ → "He'd say no. He'd say it in daylight." `umb_suggested_silas`.
- „Tell Tavita.“ → "Then don't come." Zurücknehmen (−1) oder wirklich zu Tavita gehen (hat Rowan ihn nach der Hängebrücke belogen, `umb_lied_tavita`, zuerst: "Straight, this time."): "Thank you for telling me, bro. … It's Mr. Grieve's lock. I'll tell Mr. Grieve. Go to bed." → `umb_told_tavita`, `viktor_cut_off` (Viktor sieht Rowan nicht mehr an, für den Rest des Arcs), tavita +1. Rowan liegt wach: "It was the right thing, and he isn't ever going to forgive me for it."
- „Leave it, Viktor.“ → "Nine years I've left it." `umb_said_leave`. Schweigend daneben stehen → +1.
- Abschied: mit Pakt "Half past ten."; abgelehnt "I'll tell you. Sunday, maybe. Whenever."

Ohne Vertrauen: Viktor erstarrt nur. „You all right?“ → "Mm."; Pippa auf das Licht hinweisen ("That'll be a dot on the plate. Everything else up there moves, and that doesn't.", `pippa_x_star_plate`; Viktor sieht Rowan an "like somebody writing down a time"); nur zusehen. Mit `viktor_cut_off`: Viktor spricht nicht mit ihm.

Der Komet darf als Szenerie am Himmel stehen; niemand verbindet ihn mit etwas (hier nicht erwähnt).

### Tag 25, 11:00 — Pippas Abzug mit dem Fensterstrich (`umb_plate`, überspringbar)

Am Tag nach der Sternennacht zeigt Pippa ihren entwickelten Abzug: Sternspuren wie Rillen einer Schallplatte über dem Nordkamm und im schwarzen Block des Hauses ein einzelner scharfer Lichtpunkt (die Sterne ziehen Striche, die Lampe steht still). Rowan fragt, welches Gebäude das ist, kauft einen Abzug, bittet sie, ihn nicht herumzuzeigen, oder sagt einfach, dass er schön ist.

Festgelegt:
- Tag 25, 11:00–22:00 dort, wo Pippa gerade steht (Quad 11–14, Main Street 14–18, Rare-Hall-Lobby 18–22); läuft auch ohne Sternennacht (dann zeigt sie ihn „anybody who will stand still“). Einmal (`umb_plate_done`).
- Pippa: Dunkelkammer um sechs, trocken um elf, Finger riechen nach Fixierer. "A light that didn't move for forty minutes. … Somebody sat very still in there." → `pippa_x_star_plate`; Foto `umb_star_trails` entwickelt.
- „Which building is that?“ → "Umbra. The one with the scaffolding. Builders by day, keep off, all that. … A house nobody's allowed in, and somebody's reading in bed." `rowan_x_saw_plate`.
- „Can I have a print?“ → "Two coins. For you, one." Bezahlen (1 Münze, pippa +1) oder pleite ("You can owe me a face. I'll collect.") → Gegenstand „Star-trail print“ (Rückseite: "NORTH RIDGE · 40 MIN · DAY 24 · P.L."), `umb_plate_print`.
- „Don't show it around.“ → „It's a friend's business.“ → "It stays in the box. For now." `umb_pippa_quiet` (Pippa schweigt vorerst); „It's a smudge.“ → "I know my smudges. I've got a drawer of them." `umb_pippa_lied`, −1.
- „It's beautiful, Pippa.“ → "I know. … I mean the sky is."

### Tag 25, 22:30 — Die Tür von Zimmer 9 (`umb_door`, überspringbar)

Höhepunkt des Arcs. Donnerstagnacht gehen Viktor und Rowan mit Taschenlampe und Brechstange durch Zaun und Spülküche ins Haus und hinauf. Unter Tür 9 liegt ein Streifen Lampenlicht. Rowan legt Viktor die Hand auf die Schulter, sagt „Knock“ oder „Use the bar“ – dann dreht sich innen ein Schlüssel: Mr. Grieve sitzt auf einem Feldbett im Arbeitszimmer von Professor Hale. Er erkennt Viktor an seinem Gang, lässt sie von der Schwelle schauen (über dem Schreibtisch Viktors Kinderzeichnung) und bestellt beide für Sonntag zum Leuchtturm: „Ask me then. Ask me straight.“

Festgelegt:
Voraussetzung (JOIN): `viktor_trust`, `umbra_entered`, `umb_lamp_seen`, kein `umb_told_tavita`, kein `umb_door_declined`, kein `viktor_cut_off`; Tag 25, 22:00–22:45 Viktor hinter der Sternwarte. Ohne Rowan geht Viktor allein (`umb_viktor_sunday`).

Auf jedem Pfad (wenn die Szene läuft):
- Viktor auf dem alten Vermessungsstein. Mit `or_viktor_ridgepath` (Tour, Tag 2) denkt Rowan an Viktors Frage am Tor: "Our second day, at the gate, he asked Tavita about this path. Keep-off, Tavita said. Mm, said Viktor." Begrüßung je nach Vornacht: "You came. Good." (Pakt) / "You said daylight. … It isn't." / "You said leave it. … So did I. For nine years." / "You worked it out."
- Rucksack: Taschenlampe mit halb abgeklebtem Glas, Seil, kurze Eisenstange mit flachem Ende ("From the boathouse. If it's locked, it comes off.").
- Weg: Kamm, Zaunlücke (Gartendraht), Spülküche, Küche, Flur mit den Jacken, Treppe; oben alle Türen offen, unter der letzten ein ruhiger gelber Lichtstreifen. Viktor legt die flache Hand auf den abgegriffenen Fleck: "Somebody's done this for years."
- Silas schließt von innen auf, geht zurück und setzt sich, bevor die Tür ganz aufschwingt. Er sitzt auf einem gemachten Feldbett unter der Traufe, Sturmlaterne niedrig, die Mütze in beiden Händen. "Not my business. But it's my lock." → `silas_x_sits_in_room9`. Zu Viktor: "You've his walk. I knew it on the quay. … Your father's. He tipped his hat to this house every morning, going down to his work. Made the lads laugh. He did it anyway." → `silas_x_knew_hale` (Viktor Zeuge).
- Zimmer 9 (nur von der Tür gesehen): schmales Arbeitszimmer unter dem Dach, neun Jahre Staub; Regale mit Grabungsberichten und gebundenen Abreibungen; eine Wand voller Inselkarten mit Nadeln und Faden (zu weit weg zum Lesen); Feldschreibtisch unter dem Fenster mit Silas' Laterne und einer kalten Messing-Öllampe mit trockenem Docht, Pfeife, Becher mit Teerand. Über dem Schreibtisch eine Buntstiftzeichnung: Mann mit großem Hut und einer Schaufel größer als er, signiert VIKTOR. "I drew that. … I was ten. I sent it in a letter." Silas: "He pinned it the day it came. Showed it to the whole house. Said the hat was wrong. Said he'd buy one like it." → `viktor_x_drawing_room9`, `rowan_x_room9_threshold`. Viktor bleibt mit den Stiefelspitzen genau auf der Schwelle; niemand geht hinein, nichts wird mitgenommen ("Nothing goes out of this room.").
- Silas: "Sunday. After I've wound the clock. Come to the light, the both of you. … Ask me then. Ask me straight." → `umb_sunday` (Termin Tag 28, Leuchtturm, nach 09:30), `silas_x_sunday`. Er schließt Zimmer 9 mit dem blanken Schlüssel 9 vom alten Eisenring und führt beide durch die Vordertür hinaus: "You came in like thieves. You can go out like guests." Er geht selbst Richtung Trail davon. Mit `or_viktor_keeper` (Rowan erkannte an der Arena, dass Viktor ging, wenn der Keeper auf dem Quad war) sagt Viktor leise: "After the clock. He's on the Quad till then. … You had his mornings worked out at the Arena."
- Mit `viktor_journal_seen` hat Viktor Silas' Blick schon gedeutet: "I saw you look. Say whose." statt "Whose walk."; unten "I saw him know. On the quay. … I could have asked." Sonst unten an der Sternwarte: "He knew on the quay. … Everyone on this island knew but me." (`viktor_x_everyone_knew`). Rückkehr 00:47 (Tag 26), Dmitris Veranda ist noch hell; `umb_door_night`, `umb_door_done`.

Je nach Wahl:
- Vor der Tür: Hand auf die Schulter (+1); „Knock.“ → Viktor klopft zweimal höflich, `umb_knocked`, Silas: "You knocked. That counts."; „Use the bar.“ → Silas von drinnen: "Don't you mark that door." `umb_bar`, silas −1, dann "Put that down, lad. It's the boathouse's".
- Silas über Rowan: mit `umb_lied_silas` je nach Lüge (`umb_lied_silas_boy` / `umb_lied_silas_lock` / sonst Linse) "And you told me once you'd not been out with him." / "…the padlock wasn't you." / "…the lens was done, back and front." + "I remember what I'm told."; mit `umb_reached_ring` "you're the one reached for my ring at the light"; nach ehrlicher Arbeit "you polished my lens and didn't use your sleeve"; nach Fassung B "Monday last you had a lamp lit downstairs while half the Commons stood on the Quad with a frying pan. … I was on the stair. I counted them."
- An der Schwelle: schweigend daneben stehen (viktor +2, silas +1); „he has a right to be in here“ → "Aye. And I've a right to be asked." (`umb_spoke_for_viktor`; mit Lüge über den Jungen zusätzlich "By folk who don't say 'no' to me when they mean 'once'. … But he didn't lie to me. You did.", mit anderer Lüge "By folk who tell me straight. … He didn't lie to me. You did."); „We were only looking around.“ → Lüge, `umb_lied_silas`, `umb_door_lie`, silas −2 (Akt 2: kein Schlüssel 9 von Silas); „Give him the key.“ → "No." `umb_gave_key_demand`, −1; Jacke gestehen (nur mit `umb_took`: „I took a jacket down off its hook last time. … I put it back.“) → "I know. The dust on the shoulders was wrong. … That was well done, to say it." `umb_jacket_promised` (Name historisch: gestanden, nichts versprochen), silas +2. Im Flur hängt die Jacke, wie Rowan sie zurückgehängt hat.
- Ohne Jacken-Geständnis: "Nine years. You've had the key nine years." – "I have. I've kept it nine years for somebody to ask me for it. In daylight, with a reason. Not through the scullery."
- Mit `umb_suggested_silas`: "Your friend had the right of it."
- Unten: „Now you know he'll talk.“ ("Sunday.") / „Are you all right?“ ("No. Yes. Mm.") / bis Bungalow 5 begleiten (Viktor stellt Ed wie jede Nacht eine zweite Flasche Wasser ans Bett, "Thanks.").

Nicht aufgeklärt: was Silas am Sonntag sagen wird, warum er in Zimmer 9 sitzt (nur dass er es seit Jahren tut), was auf den Karten an der Wand steht. Kein Übernatürliches; das Licht war Mr. Grieve. Hale erscheint nicht als lebendig.

### Tag 26, 06:30 — Der Morgen nach der Tür (`umb_after_door`, Verzweigung)

Nach der Nacht an Zimmer 9 steht auf Rowans Truhe ein sehr großer Becher Kaffee von Baylee, der sagt nichts und weiß die Uhrzeit auf die Minute.

Festgelegt:
- Nur mit `umb_door_night`, Tag 26 06:30–11:00 in den Commons; setzt `umb_tired`.
- Baylee weiß, wann Rowan kam, und schweigt.

### Tag 26, 07:00 — The keeper was in there (`umb_viktor_sunday`, Verzweigung)

War Rowan nicht mit an der Tür, geht Viktor am Morgen von Tag 26 auf dem Steg neben ihm her – nach Kiefern und altem Staub riechend – und meldet in zwei Sätzen: Der Hüter war drin, er will sie am Sonntag sehen, und an seiner Wand hängt eine Zeichnung von Viktor. Hat Rowan es Tavita erzählt, geht Viktor nur vorbei, ohne ihn anzusehen.

Festgelegt:
- Standardfassung von S30 im Off: In der Nacht 25/26 ist Viktor auf jedem Pfad allein (oder mit Rowan) zu Zimmer 9 gegangen und hat Silas dort gefunden; Silas brachte ihn über den Vorderweg zurück (Dmitris Log: 00:47, "with the keeper").
- Läuft Tag 26 07:00–12:00 auf dem Steg, ohne `umb_door_night`, mit `viktor_trust` oder `umb_told_tavita`.
- Mit Vertrauen: "The keeper was in there. … He wants us Sunday." … "There's a drawing of mine on his wall." → `umb_sunday`, `silas_x_sunday`, `silas_x_sits_in_room9`. Was hinter der Tür war, sagt er nicht.
- Mit `umb_told_tavita` (`viktor_cut_off`): Viktor geht dicht an Rowan vorbei "and doesn't look at you. It is very thorough, the way he doesn't look."
- Ohne Vertrauen und ohne Tavita: keine Szene; Rowan erfährt nichts (nur Dmitris Log).

### Tag 26, 18:00 — Der letzte Freitagabend auf den Stufen von Fünf (`umb_last_evening`, überspringbar)

Freitag, Tag 26: Auf den Stufen von Bungalow 5 steht eine umgedrehte Kiste als Kartentisch; Ed und Viktor spielen, Tomi führt Buch (oder ist beim Draft). Viktor sagt „Sunday“, erzählt (falls noch nicht) vom Hüter, nickt nur, oder sieht im Bruch-Fall nicht auf. Rowan fordert Viktor zu einer Partie, sieht zu oder wünscht gute Nacht.

Festgelegt:
- Tag 26, 18:00–22:30 auf dem Steg der Commons; einmal (`umb_last_done`). Nur ein Tupfer, kein Omen: nichts weist auf die Nacht von Tag 26 hin, niemand wird hervorgehoben oder beschützt.
- Bewohner von Bungalow 5: Ed, Tomi, Viktor. Vor 18:20 und ab 21:40 alle drei (Viktor verliert ausnahmsweise eine Hand an Ed und zahlt in Jerky; Tomi spielt nicht, er trägt es ins Buch ein); dazwischen ist Tomi beim Friday Night Draft in der Stadt, Ed verliert "with enormous dignity" ("It's called the long game.").
- Viktor: mit `umb_sunday` nur "Sunday."; mit Vertrauen, ohne Türnacht und noch ohne Sonntag kommt er an die Reling: "The keeper was in there. Last night. … He wants us Sunday." → `umb_sunday`, `silas_x_sunday`, `silas_x_sits_in_room9`; sonst ein Nicken; mit `viktor_cut_off` sieht er nicht auf.
- Partie mit Viktor (nicht im Bruch-Fall) → `duelw_viktor`, +1. Zusehen: "It is an entirely ordinary Friday, and very good." Gute Nacht: Ed sagt es dreimal zurück.
<!-- GEN:END -->
