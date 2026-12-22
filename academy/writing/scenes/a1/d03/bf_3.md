---
id: bf_3
title: Frühstück, Mittwoch (Rally-Nachlese)
day: 3
time: "07:10"
block: Morgen
strand: frame
duty: mandatory
thread: weekday
covers: [bf_3]
status: ok
---

# Frühstück, Mittwoch (Rally-Nachlese)

## Kurzfassung
Der Morgen nach der Rallye: Mama Odalys füttert fast alle Commons, die Rallye-Tafel hängt an der Schranktür, Tomi und Nathan rechnen ab, Freddie kommt als Besucherin direkt vom Schwimmen durch die Vordertür herein, und Rowan wählt Sitzplatz (Lore & History um neun) und Haltung zur Club Fair am Nachmittag. Fionas schwarz geränderte Karten werden nur gezeigt, nicht erklärt; sie gehen nur an von ihr ausgewählte Leute (Nathan fragt und bekommt keine).

## Festgelegt
- Zeit 07:10–07:45 in Mamas Küche (Bungalow 1, `commons_kitchen`); Endort `commons_beach` (vor Bungalow 1 auf der Reihe). Danach eine gute Stunde freie Zeit bis zur Glocke um 08:55.
- Anwesend: Mama, Nathan, Freya, Hedda, Trixie, Inya, Livvie, Rana, Maisie, Fiona, Leona, Viktor, Tomi, Ed, Sammy, Tobias; Besucherin Freddie (nass, durch die Vordertür, sitzt auf Dmitris Platz). Abwesend: Baylee (aß um halb fünf, repariert den Verandastuhl vor Bungalow 7; nur sein Becher steht am Platz, Henkel zu Rowan), Dmitri (aß um drei Uhr nachts und hinterließ einen Zettel).
- Rallye-Nachlese je nach `s.rally.rank`: Platz eins (Tomi zahlt Nathan 11:1 aus, Nathan kauft einen Bleistift) oder sonst (Nathan hat eine Smug Coin auf Rowans Herrings verloren, „the best coin I ever lost“). Nathan war Tomis einziger Kunde.
- Mit `bt_practice_seen`: Rana („Five turns. Dom Achterberg was ahead … and still lost“) und Inya wollen eine Partie gegen Saoirse. Inya zur Rallye: „I'm still arguing with Station Seven in my head.“
- Freddie hat die Insel in gut drei Stunden umschwommen; mit `tf_stage` ≥ 1 sagt sie, jemand habe ihre 9 Minuten 6 Sekunden aufgeschrieben, sonst erwähnt sie den Mann mit dem Klemmbrett am Commons-Ende. Ohne `met_freddie` stellt sich Freddie hier vor (`MET`). Mama: „You are not Commons. You are fed anyway. Next time, knock, and wring the hair out on the step.“
- Ed hat einen Krebs-Kratzer an der Hand (Wharf Four; „a feature of the Rally“); Livvie verbindet ihn neu und hat Mull in der Tasche.
- Trixie will einen Club gründen; Hedda schreibt die Satzung („a quorum. Enough people.“).
- Maisie: Paket von ihrem Vater (Parkin, vier Tage alt); Tobias bekommt zwei Stück, mehr erst am Freitag.
- Viktors erfundener Fall „The Case of the Thirty-Nine Marbles“ (vierzig Lavaglas-Murmeln ausgegeben, neununddreißig zurück): Tomi legt die Murmel auf den Tisch.
- Sammy sitzt schräg, damit er Fionas Seite sieht („It's for the light.“ / „It's moving.“). Fiona hat einen Stapel schwarz geränderter Karten unter der Untertasse („I have letters to deliver today. They are not bills.“ / Leona: „Black ink means a party or a murder.“ / „Both are on offer.“). Es gibt **keine Szene, in der sie die Karten am Tisch erst vorbereitet**; sie hat sie fertig dabei. Sie verteilt am Tisch sieben an von ihr **Ausgesuchte** (Hedda, Leona, Maisie, Tobias, Inya, Freya, Sammy; Reaktionen von Hedda „Candor required … filed it“, Maisie „a wedding or a funeral“, Tobias „I ain't done nothing“), nicht an jeden Bungalow. Nathan: „Is one of those for ME?!“ — Fiona: „A card is not a right … You are also a town crier.“ Rowan: „Yours I shall bring in person.“ (die Einladung draußen, `tod_invite`; dort hat sie nur noch einen dünneren Rest, geht an manchen Veranden vorbei, und Branden taucht auf). Unter dem Fenster verschwindet Brandens orangefarbener Schopf: er hat mitgehört, sein Grund, später um eine Einladung zu bitten.
- Wahl 1 (Sitzplatz in Lore & History, Ashdown ruft Namen): hinten bei Nathan und Baylee (`bf3_seat_nathan`, Nathan +1); Rana fragen (`bf3_seat_rana`, Rana +1: „Second row. Left. Don't talk during.“); irgendwo (`bf3_seat_free`).
- Wahl 2 (Mama: „join one thing“, Club Fair 14:30): erst anschauen (`bf3_club_open`), was Nathan wählt (`bf3_club_nathan`, Nathan +1), vielleicht nichts (`bf3_club_none`, Mama will hören, was er gesehen hat).
- Wissen: LEARN `freddie_x_swam_round`, `viktor_x_marble_case`, `fiona_x_black_cards`, `odalys_x_club_fair_one`; WITNESS `nathan_x_bet_herrings`, `hedda_x_club_charter`, `maisie_x_parkin_tin`, `tomi_x_the_lava_marble`.
- Mama sagt „mijo“ einmal (vor Wahl 2); Glocke ist fünf vor neun, nicht mehr Viertel vor neun wie in älteren Texten.

## Ton
Leicht, laut, Mama am Takt; jeder am Tisch bekommt eine kleine Pointe, aber nichts wiederholt die Gags von Tag 2 (Eier, Honig, Eds Worst Case, Tomis Spanner). Der Teaser auf Truth or Dare bleibt ein Bild; die Einladungen gehen nur an ausgesuchte Personen, nie an ‚jeden Bungalow‘.

## Offene Fäden
- `bf3_seat_nathan` und `bf3_seat_rana` liest die Lore-Stunde (`umb_rollcall`, `lore1_frame`: wer neben Rowan sitzt). `bf3_club_*` ist gesetzt, aber noch nicht gelesen: Club Fair (`sf_shadow`, später Überarbeitung) kann sie aufgreifen; `bf3_club_none` liest `bf_4` (Mama fragt nach).
- Tomis Murmel kann später wieder auftauchen (Lavaglas aus dem Krater).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1703 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_3` — 46e-breakfast.js:34 · ~1703 Wörter

**Auslöser:**
- aufgerufen von `wd_bf_3` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bt_practice_seen` ← `bt_practice` (Tag 2, „Das Battle Team stellt sich vor“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Back row. With you and Baylee."“ → +bf3_seat_nathan; Affection nathan +1 (Saved him a seat)
  - „Ask Rana where she's sitting.“ → +bf3_seat_rana; Affection rana +1 (Asked where she sits)
  - „"Wherever there's a seat."“ → +bf3_seat_free
- Auswahl
  - „"I'll see what's on the tables first."“ → +bf3_club_open
  - „"Whatever Nathan joins."“ → +bf3_club_nathan; Affection nathan +1 (Said he'd follow him anywhere)
  - „"Maybe nothing, yet."“ → +bf3_club_none

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan und 16 Anwesende bezeugen nathan_x_bet_herrings („On Rally day he bet one Smug Coin on Rowan's team, the Herrings, at T…“)
- lernt freddie kennen (Freddie Camara) — wenn !s.flags["met_" + id]
- Rowan erfährt freddie_x_swam_round („She swam all the way round Caldera Key before breakfast, a little over three hours, and c…“)
- Rowan und 16 Anwesende bezeugen hedda_x_club_charter („When Trixie tried to found a club at breakfast before the Club Fair, …“)
- Rowan und 16 Anwesende bezeugen maisie_x_parkin_tin („Her dad sent her a tin of parkin from home; she rations it, and gives…“)
- Rowan erfährt viktor_x_marble_case („His breakfast case, The Case of the Thirty-Nine Marbles: forty were issued at the Square …“)
- Rowan und 16 Anwesende bezeugen tomi_x_the_lava_marble („One of the forty Rally marbles stayed in his breast pocket; Viktor wo…“)
- Rowan erfährt fiona_x_black_cards („She brought a stack of black-edged cards to breakfast and passed seven of them down the t…“)
- Rowan erfährt odalys_x_club_fair_one („Mama tells every new student to join one thing at the Club Fair: not nothing, not everyth…“)

**Figuren (Anzahl Redezeilen):** odalys (11), nathan (10), hedda (9), freddie (6), fiona (4), tomi (4), leona (3), maisie (3), rana (3), tobias (3), trixie (3), inya (2), sammy (2), viktor (2), ed (1), livvie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf3_seat_nathan` → `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“)
- `bf3_seat_rana` → `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“), `lore1_frame` (Tag 3, „Lore & History, Stunde 1 – Überblick: Spiel, Liga, Academy, Pixel Planet“), Logik in 56a-lore-class.js, Logik in 93-talk-sd3-b.js
- `bf3_club_none` → `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“)
<!-- GEN:END -->
