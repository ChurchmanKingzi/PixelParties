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
| M2 | Der Mitbewohner, der aus dem Krater zurückkam | erst ab Tag 26/27; wer es ist, entscheidet das Spiel; in Akt 1 niemand hervorheben, schützen oder betrauern |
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

**Prämisse.** Umbra House, das geschlossene vierte Haus der Akademie, wird dieses Jahr wiederbelebt und renoviert (Handwerker werktags 07–15 Uhr, nur außen: „Inside's Mr. Kaboom's"). Vor neun Jahren, an einem Donnerstag, dem 13. Oktober, ging Hausvorsteher Hale mit acht Umbra-Schülern los; niemand kam zurück. Offiziell: Höhleneinsturz. Viktor, Umbra-Erstsemester und Bruder eines der Verschwundenen (Dmitri), will hinein. Rowan wird – je nach Vertrauen – sein Begleiter, sein Deckmantel oder sein Verräter. Der Arc endet an der Tür im Keller und mit einem Termin bei Silas in Raum 9 (Sonntag, Tag 28).

**Die vier Bewegungen**
- **I „Closed" (Tag 3–7, offen bis ~26):** Lore-Stunde (Tag 3) und Design-Stunde (Tag 5) setzen das Thema; Erkundung frei wählbar: Zaun, Jahrbuch (31 Gesichter, 8 ausgeschnitten + Hausvorsteher; Courier-Index „survey party delayed by weather"), Konservierung (Tariq), Pfarrer-Spaziergänge, Ed und Teobalt am Zaun, Chuck auf dem Dach (Tag 5–22), Mulligan (Tag 6–20), Pfandleihe (Stub Sa 15. Okt.: die „four on the Saturday boat" sind die übrigen Umbras).
- **II „Rope" (Tag 7–14):** Seilnacht mit Viktor (Tag 7/8) bzw. Schlucht (Tag 8); Folge: Müdigkeit oder Handgelenk (`umb_viktor_wrist` als Rückfallpfad). Silas' Lampe, Schlösser, Ausrutscher; zweiter Gang (Tag 9–14). Ab Tag 10 Lore-Hinweis, Rowans Deckung im Unterricht (`umb_cover`), Einladung, Hales Tagebuch („Tomorrow, the crossing. Imogen will keep the time and hold the line. If I am right, they are not pictures." – zwölf Seiten fehlen, Paket kam vor drei Jahren).
- **III „Inside" (Tag 13–23):** Feld (13), Ruinen-Nacht (15–17), Ashdown danach (= Imogen, Hales Doktorandin, „He was my teacher"), Teobalts Liste, Spülküche (18–21), Eds zweiter Gang, Noors Charter-Notiz (Jahr 3, „twelfth intake"), Geisterwache Tag 22 (draußen oder drinnen) mit Meldung an Tavita oder Schweigen am Tag 23, Sturm.
- **IV „The Door" (Tag 24–26):** Sternenhinweis und -figur (24), Platte (25 vormittags), die Tür (25, 22:30), Morgen danach / Viktors Sonntag (26), letzter Abend.

**Figuren.** Viktor (Antrieb, Bruder Dmitri), Silas (Schlüssel, ölt Schlösser; Schlüssel 9 und schwarzer Steinschlüssel am Leuchtturm-Ring; sitzt in Raum 9, dort hängt Viktors Kinderzeichnung), Tavita (Aufsicht/Regeln), Ashdown/Imogen (Zeugin, Narbe), Josie (= J. HART, Ex-Umbra), Chuck (Dach, Anwerbung offen), Ed, Teobalt, Noor, Mulligan, der Pfarrer, Tariq.

**Spielerentscheidungen und Flags**
- Vertrauen `viktor_trust`: zwei Ausflüge (`umb_rope_held` / `umb_second_walk` / `umb_ruins_night`) oder einer + `umb_covered_viktor`, ergänzend `aff_viktor` ≥ 5 + `umb_trust_extra`. `viktor_cut_off` sperrt alles.
- Lügen gegenüber Silas (`umb_lied_silas`: Linse, Vorhängeschloss, Junge) und Tavita (`umb_lied_tavita`, `umb_tavita_wrote`, `umb_tavita_tea`); Meldung `told_tavita` schließt die Tür.
- Jacke (`umb_took`) in der Spülküche; `umbra_entered`, `umb_lamp_seen`; Tür-Ablehnung `door_declined`.
- Torbedingung Tür: Vertrauen + `umbra_entered` + `umb_lamp_seen`, ohne `told_tavita`/`door_declined`.

**Fest am Ende von Akt 1:** Hale + acht Schüler sind fort, die „Höhleneinsturz"-Version ist brüchig; Gull Rock trägt neun Initialensätze (D.O. und A.H. mit zwei Strichen); Imogen hielt das Seil; Hale glaubte an ein „crossing"; Silas weiß mehr und hat den Termin gesetzt.
**Offen:** was hinter der Tür liegt, ob die Bilder „keine Bilder" sind, die zwölf fehlenden Seiten, wer das Paket schickte, Chucks Anwerbung, Josies Nachtgeschichte (reserviert für `c_m6_josie_night`).

**Bibelgrenzen (mustNotHint Akt 1):** nichts Kosmisches ausgesprochen; niemand verletzt außer dem Handgelenk; Portal nie als Tatsache; Hale nie lebend gezeigt; Charter bleibt Tradition; Chucks Anwerbung bleibt offen; Josies Nacht bleibt aufgespart.

**Bekannte Brüche (siehe Bericht):** `umb_caught` wird nirgends gesetzt (Anhörung tot), `umb_took` vs. Tür-Dialog zur leeren Garderobe, `umb_tired_am` tot, Kinoabend Tag 25 kollidiert mit Kalender.

