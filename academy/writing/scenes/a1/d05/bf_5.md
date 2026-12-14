---
id: bf_5
title: Frühstück, Freitag (one good thing)
day: 5
time: "07:10"
block: Morgen
strand: frame
duty: mandatory
thread: weekday
covers: [bf_5]
status: ok
---

# Frühstück, Freitag (one good thing)

## Kurzfassung
Freitag, Ende der ersten Woche: Mama lässt jeden „one good thing“ sagen, verteilt Papierservietten für Chucks Kurs und kündigt Holz um sechs und Feuer um Viertel vor sieben an. Die Date-Partnerin sitzt am Tisch, wenn sie in den Commons wohnt (Inya, Fiona); Marit und Pippa kommen nur als Gerücht, ohne Route ist Nathan der aufgeregte Mixer-Fan.

## Festgelegt
- Zeit 07:10–07:45 in Mamas Küche; Endort `commons_beach`. Danach freie Stunde bis 08:55.
- Anwesend: Mama, Nathan, Baylee, Freya, Hedda, Trixie, Inya, Livvie, Rana, Maisie, Fiona, Leona, Viktor, Ed, Sammy, Tobias, Dmitri (wach seit gestern, „I haven't actually been to bed“). Abwesend: Tomi (aß um sechs im Stehen und arbeitet am Mixer). Kein Besucher.
- Servietten: Mama gibt jedem Servietten für Card Design (Chuck hat zwölf Jahre auf ihren Servietten unterrichtet, ohne eine zu bezahlen; „Return the good ones“); Trixie zeichnet sofort den Käfer mit Schwert (greift Chucks Stunde `umb_design_class` auf).
- Date-Partnerin (`STORY.romance.route`): Inya (Liste, „after Practicum“, „Surprise is an ambush with manners“), Fiona („Dusk … Wear shoes you can lose.“, Leona: „I give it four chapters“, Sammy: „I'll be at the fire. Not near. At.“), Marit (Hämmern im Little Theatre seit sechs), Pippa (Fotos des Meeres vor Sonnenaufgang); ohne Route Nathans Mixer-Plan auf dem Platzdeckchen.
- „One good thing“-Runde (Hedda: keine Feuer seit Montag; Maisie, Ed, Livvie, Rana, Tobias, Trixie, Freya). Wahl 1 für Rowan: „This table.“ (`bf5_good_table`, Mama +1), die Rallye (`bf5_good_rally`, Inya: „We were TACTICAL“), Nathan (`bf5_good_nathan`, Nathan +1) oder „Ask me at dinner“ (`bf5_good_later`; Mama: „Good answer. I will ask.“, noch ohne Folge).
- Mit `tf_stage` ≥ 3 berichtet Baylee von Teobalt und einem Mädchen mit Handtuch am Strand um halb sieben, sonst nur von Teobalt am Wasserrand.
- Viktor zeichnet Brennholz („Eleven logs per bundle“); fester Fall „The Case of the Twelfth Log“ (Leona fragt, er schließt ihn).
- Mixer: Holz um sechs, Feuer um Viertel vor sieben (Mama); Hedda hakt je nach `bf4_wood_*` die Freiwilligen ab. Wahl 2: ja, ehrlich (`bf5_mixer_keen`), „for the food“ (`bf5_mixer_food`) oder „Nathan's dancing first“ (`bf5_mixer_nathan`, Baylee +1).
- Wissen: LEARN `odalys_x_chuck_napkins`, `odalys_x_good_thing_friday`; WITNESS `odalys_x_good_thing_friday`.
- Heute: Card Design Basics (Chuck Kaboom) um neun im Design Lab, Table Practicum um halb eins.

## Ton
Fröhlich und ein wenig feierlich: Ende der Woche, Mama ist stolz. Das Date wird nur als Vorfreude gezeigt; die Date-Szenen selbst bleiben Stubs bis zur Überarbeitung.

## Offene Fäden
- `bf5_good_later`: Mama kündigt an, abends zu fragen; ein Abendessen-Aufgriff (Freitag nach dem Mixer) fehlt noch.
- `bf5_mixer_*` wird noch nicht gelesen (Mixer-Szenen in 52b könnten darauf antworten).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~937 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_5` — 46e-breakfast.js:297 · ~937 Wörter

**Auslöser:**
- aufgerufen von `wd_bf_5` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf4_wood_no` ← `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) [Option „Keep your head down. Wood isn't your problem.“]
- `bf4_wood_yes` ← `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) [Option „"Put my name down for the wood."“]

**Entscheidungen des Spielers:**
- Auswahl
  - „"This table."“ → +bf5_good_table; Affection odalys +1 (Named her table as the best part of the week)
  - „"The Rally. Even the part where we got lost."“ → +bf5_good_rally
  - „"Nathan, every morning."“ → +bf5_good_nathan; Affection nathan +1 (Said something kind about him)
  - „"Ask me at dinner. The week isn't over."“ → +bf5_good_later
- Auswahl
  - „"Honestly? Yes."“ → +bf5_mixer_keen
  - „"For the food, mainly."“ → +bf5_mixer_food
  - „"Nathan's dancing first."“ → +bf5_mixer_nathan; Affection baylee +1 (Quiet fellow feeling)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt odalys_x_chuck_napkins („Chuck Kaboom has taught Card Design on her paper napkins for twelve years and has never p…“)
- Rowan erfährt odalys_x_good_thing_friday („On Fridays everybody at her breakfast table says one good thing from the week, and the sp…“)
- Rowan und 17 Anwesende bezeugen odalys_x_good_thing_friday („On Fridays everybody at her breakfast table says one good thing from …“)

**Figuren (Anzahl Redezeilen):** odalys (10), nathan (6), hedda (5), inya (4), baylee (3), trixie (3), ed (2), leona (2), maisie (2), viktor (2), dmitri (1), fiona (1), freya (1), livvie (1), rana (1), sammy (1), tobias (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
