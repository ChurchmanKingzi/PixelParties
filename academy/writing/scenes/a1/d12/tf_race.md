---
id: tf_race
title: Teobalt verliert ein Rennen
day: 12-26
time: "06:30"
block: Morgen
strand: side
duty: optional
thread: teobalt-freddie
covers: [tf_race]
status: ok
---

# Teobalt verliert ein Rennen

## Kurzfassung
Rowan ist Schiedsrichter bei einem Wettschwimmen über eine Bahn. Freddie gewinnt haushoch, Teobalt bestreitet das Ergebnis und stapft im nassen Mantel davon. Eine Stunde später entschuldigt er sich in vier nummerierten Punkten, und Freddie führt die „well swum“-Regel ein.

## Festgelegt
- Läuft morgens 06:30–07:15 an der Wasserkante, wenn `tf_coda_done`, `!tf_race_done` und seit `tf_coda` mindestens zwei Tage vergangen sind (frühestens Tag 12).
- Zwei Seile, Schild „LANES, VERSION 7. RACE CONDITIONS APPLY.“, Stoppuhr im Marmeladenglas auf einem Pfosten. Freddie: Er übt seit einer Woche, sie seit sie vier war.
- Teobalt verliert um gut fünfzehn Sekunden und bestreitet: Seil vier Zentimeter durchhängend, Strömung auf der Ostseite, das Licht. Freddie: „THE SEA DOESN'T DO APPEALS!“ Er geht tropfend im Mantel; Freddie: Ihre Brüder waren genauso, „Mom always said, give it an hour.“
- Rowans Wahl ohne Flag: ihm nachgehen („I am being unreasonable, and I should like to finish.“), nach der Zeit fragen (47 Sekunden, „four seconds better than Tuesday“) oder nach dem Seil (er hat es am Vorabend mit dem Lineal gemessen, es steht auf der Karte).
- 07:35 auf der Stufe von Bungalow 4, Freddie isst eine Birne: Teobalt widerruft alle drei Einwände und nennt sich als Punkt vier einen schlechten Verlierer. Neue Regel: Wer verliert, sagt zuerst „well swum“; gestritten wird nach dem Frühstück. Teobalt schreibt sie in Gold auf.
- Setzt `tf_race_done`, `vars.tf_race_day`.

## Ton
Komödie über Stolz, laut und nass, dann versöhnlich. Freddie trägt das Rennen, Teobalt die Entschuldigung.

## Offene Fäden
- Zeiten passen nicht zusammen: In `tf_coda` schwimmt Teobalt 41 Sekunden als Bestzeit, hier sind 47 Sekunden „his best time EVER“ und vier besser als „Tuesday“.
- „Practicing for a WEEK“ und „Tuesday“ passen nicht auf die langsame Fassung, in der die erste Stunde erst am Tag nach `tf_coda` stattfindet (Rennen ab zwei Tagen danach möglich).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~628 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tf_race` — 44-teobalt-freddie.js:669 · ~628 Wörter

**Auslöser:**
- Platz `commons_beach` (teobalt) → `tf_race`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `tf_coda_done` ← `tf_coda` (Tag 10–26, „Bahnen in der Bucht“)

**Entscheidungen des Spielers:**
- Auswahl
  - „Go after him.“
  - „"How fast was he, actually?"“
  - „"Was the rope slack?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_9 („He is a truly bad loser: whenever he loses anything, he finds procedural reasons why it w…“), freddie_x_five_brothers („She has five brothers, and says nothing embarrasses her any more.“)
- Rowan erfährt teobalt_10 („He knows it is his worst trait and cannot stop it in the moment; afterwards he always com…“), teobalt_11 („Freddie, who grew up losing at everything to five brothers, is teaching him to lose: loud…“), freddie_x_well_swum („She is teaching Teobalt to lose. Her rule: whoever loses says 'well swum' first, and argu…“)
- Notiz teobalt: „Lost a race to Freddie in the cove and disputed it (slack rope, a current, the light). An…“
- Notiz freddie: „After beating Teobalt in a race, she made a rule: whoever loses says 'well swum' first, a…“
- Haltung freddie→teobalt +1 (He came back and apologized in four numbered items)
- +tf_race_done

**Figuren (Anzahl Redezeilen):** freddie (8), teobalt (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
