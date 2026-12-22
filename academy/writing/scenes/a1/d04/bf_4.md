---
id: bf_4
title: Frühstück, Donnerstag (nach Truth or Dare)
day: 4
time: "07:10"
block: Morgen
strand: frame
duty: mandatory
thread: weekday
covers: [bf_4]
status: ok
---

# Frühstück, Donnerstag (nach Truth or Dare)

## Kurzfassung
Der Morgen nach Fionas Feuer: Wer dabei war, ist leise; wer nicht dabei war (Nathan, Trixie), bohrt, und alle Anwesenden antworten mit Regel eins. Mama bringt Fiona wortlos einen Teller, Rowan reagiert auf ihr Heimweh, Eloise kommt als Besucherin der Wandfarbe wegen, und Teobalts Holzliste für den Mixer hängt an Mamas Tür.

## Festgelegt
- Zeit 07:10–07:45 in Mamas Küche; Endort `commons_beach`. Danach freie Stunde bis 08:55.
- Anwesend: Mama, Nathan, Baylee, Freya, Hedda, Trixie, Inya, Livvie, Rana, Maisie, Fiona, Leona, Tomi, Ed, Sammy, Tobias, Dmitri (pünktlich, trinkt Tee und bietet Freya welchen an); Besucherin Eloise (Wand, bis die Sonne über die Wäscherei steigt; hält den Tag für Mittwoch). Abwesend: Viktor (um sechs im Dunkeln mit Seil weg, „back by noon“; Mama wickelt ihm Maisfladen ein).
- Mama zählt Marmeladengläser: neun fehlten, „they come back washed“.
- Nathan (nicht am Feuer) berichtet, dass Baylee im Schlaf mit der Kuh Daisy sprach („not that gate“); Baylee: „Branden wants a rematch. He says he was tired. … He was ten.“ Freya wurde von Dmitri nach Hause gebracht („escorted by a lighthouse“).
- Regel eins als Chor (Hedda, Maisie, Tobias: „I was at the rock“, Nathan: „With your back to it! Counting!“).
- Kandidatin aus Truth or Dare (`STORY.romance.candidate`): Inya (Toastmauer mit Fenster am Rowan-Ende), Fiona (Untertasse, Henkel zu Rowan), Marit/Pippa (Maisie: „somebody'll be asking you to that bonfire“). Ohne Kandidatin keine Zeile.
- Mama stellt Fiona zwei Maisfladen mit eingefaltetem Käse hin („what you give someone who has been away“); Fiona sagt zum ersten Mal „Thank you, Mama.“
- Wahl 1 (nur mit `tod_attended`, sonst nur ein Nicken): Zucker reichen und leise anbieten (`bf4_fiona_kind`, Fiona +1); ihr Heimweh vor dem Tisch aussprechen (`bf4_fiona_blurted`, Fiona −2, FEEL fiona>rowan −1: „Rule one, Rowan Vance“); Käse von eigenem Teller dazulegen und schweigen (`bf4_fiona_silent`, Fiona +1).
- Eloise: „You have blue under your eyes, with a bit of brown in it. You've been somewhere cold. That's a good blue.“ Fiona: „It's a gift. From the circle.“ Ohne `met_eloise` Vorstellung als Eloise Lafayette.
- Mit `bf3_club_none` fragt Mama, was Rowan auf der Club Fair gesehen hat.
- Teobalts Liste (vier Tinten, Spalten für Freiwillige und „people who think they are“) hängt seit sechs Uhr an Mamas Tür: WOOD AT SIX. Mixer ist morgen Abend.
- Wahl 2: Holz tragen (`bf4_wood_yes`, Mama +1, TELL teobalt `rowan_x_wood_volunteer`); etwas Essbares bringen (`bf4_wood_other`); sich raushalten (`bf4_wood_no`, Heddas Spalte).
- Mit `jessica_card_got`: Nathan sieht die cremefarbene Karte; Gedanke an den Tee um vier. Mit `tod_pippa_golden_hour`: Gedanke an Pippas Golden Hour um sechs und an die noch nicht gestellte Mixer-Frage.
- Wissen: LEARN `baylee_x_daisy_sleep_talk`, `eloise_x_breakfast_light`, `teobalt_x_wood_list`; WITNESS `baylee_x_daisy_sleep_talk`.
- Heute: Tempo & Resource (Santángel) um neun, Rules & Judging (Kirishima) um halb eins; Rana und Hedda kündigen sie an.

## Ton
Leise, warm, ein bisschen verkatert; Komik über Regel eins und Daisy. Fionas Geheimnis wird nie wiederholt, nur der Teller sagt es.

## Offene Fäden
- `bf4_fiona_blurted` kann Fiona später kühler grüßen lassen (bisher liest es nur `lt4_nathan`); `bf4_wood_*` liest bf_5.
- Wer die Mixer-Einladung bekommt, steht in `mixer_ask` (ab 14:00); das Frühstück sagt nur, dass sie kommt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1426 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_4` — 46e-breakfast.js:177 · ~1426 Wörter

**Auslöser:**
- aufgerufen von `wd_bf_4` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf3_club_none` ← `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“) [Option „"Maybe nothing, yet."“]
- `jessica_card_got` ← `jessica_tea` (Tag 2–5, „Tee mit Jessica auf der Spectral Terrace“)
- `tod_attended` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_pippa_golden_hour` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Pippa.“ › wenn !tod_asked_pippa && !tod_dared_pippa › …]

**Entscheidungen des Spielers:**
- Auswahl [wenn !!bf3_club_none]
  - „"I'm still thinking about it."“
  - „"I haven't got anything to tell you yet."“ → Affection odalys +1 (Didn't make up a story for her)
- Auswahl [wenn !!tod_attended]
  - „Quietly pass her the sugar. "Anytime you want the circle again, I'm there."“ → +bf4_fiona_kind; Affection fiona +1 (Was gentle about the circle)
  - „"So you miss home. Anyone else ever told you that?"“ → +bf4_fiona_blurted; Affection fiona -2 (Repeated her secret over breakfast); Haltung fiona→rowan -1 (Repeated what was said at the fire)
  - „Say nothing. Put a bit of cheese from your own plate on hers.“ → +bf4_fiona_silent; Affection fiona +1 (Shared his breakfast without making a thing of it)
- Auswahl
  - „"Put my name down for the wood."“ → +bf4_wood_yes; teobalt erfährt von Rowan rowan_x_wood_volunteer („He put his name down for hauling wood to the Bonfire Mixer at six.“); Affection odalys +1 (Volunteered for the bonfire wood)
  - „"I'll find something else to bring."“ → +bf4_wood_other
  - „Keep your head down. Wood isn't your problem.“ → +bf4_wood_no

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt baylee_x_daisy_sleep_talk („He talks to his cow Daisy in his sleep; in the night after Truth or Dare he told her, cle…“)
- Rowan und 17 Anwesende bezeugen baylee_x_daisy_sleep_talk („He talks to his cow Daisy in his sleep; in the night after Truth or D…“)
- lernt eloise kennen (Eloise Lafayette) — wenn !s.flags["met_" + id]
- Rowan erfährt eloise_x_breakfast_light („She drops in on the Commons kitchen at half past seven when the wall turns the yellow she…“)
- Rowan erfährt teobalt_x_wood_list („He taped a four-color list to Mama's door at six the morning before the Mixer: WOOD AT SI…“)

**Figuren (Anzahl Redezeilen):** odalys (15), nathan (7), eloise (5), fiona (5), hedda (5), freya (3), baylee (2), maisie (2), tobias (2), dmitri (1), ed (1), inya (1), rana (1), sammy (1), tomi (1), trixie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf4_fiona_blurted` → `lunch_4_tables` (Tag 4, „Die Mittagstische am Donnerstag“)
- `bf4_wood_yes` → `bf_5` (Tag 5, „Frühstück, Freitag (one good thing)“), `bf_wood` (Tag 5, „Holz für das Feuer“)
- `bf4_wood_other` → `bf_crowd` (Tag 5, „Die anderen Wohnheime kommen“)
- `bf4_wood_no` → `bf_5` (Tag 5, „Frühstück, Freitag (one good thing)“), `bf_wood` (Tag 5, „Holz für das Feuer“)
<!-- GEN:END -->
