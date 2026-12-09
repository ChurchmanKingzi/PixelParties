---
id: sunfred_count
title: Sunny zählt Freddie
day: 13-19
time: "17:00"
block: 
strand: side
duty: optional
covers: [sunfred_count]
status: neu
---

# Sunny zählt Freddie

## Kurzfassung
Vor Mamas Abendessen zählt Sunny in der Commons-Bucht laut Freddies Tauchgänge, seit der Fähre und immer abgerundet; Freddie bleibt jedes Mal länger unten. Rowan soll als Neutraler mitzählen. Am Ende steht die Abmachung: Wer bei der Zahl falsch liegt, sagt zuerst „well swum“.

## Festgelegt
- Tag 13–19, 17:00–18:00, Wasserkante der Commons-Bucht, nach `met_sunny`, auch ohne Route; einmal.
- 320 s (Teobalt, mit `tf_together`, stoppt 326 und einen Bruchteil); Sunny rundet ab.
- Ehrlich zählen: Freddie +1 (`freddie_like_1`). Mit Sunny abrunden: Sunny +1. Mittauchen (≈ 40 s): beide +1 (`freddie_like_4`). Gehen: nur die Beziehung wird gesetzt.
- Setzt `rel_sunny_freddie`, Zuneigung beidseitig, Fakten `sunny_x_counts_freddie`, `freddie_x_stays_down`, `freddie_1`.
- Opferbindung (Bibel plot.HOSTS.sunny.victims): Freddie ist die einzige, die so tief taucht wie Sunny, und wird im Sunny-Lauf merken, dass „Sunny“ nicht mehr zum Atmen hochkommt. In Akt 1 nur Freundschaft.

## Ton
Sonnig, laut, Wettstreit unter Freundinnen; Sunny und Freddie tragen, Rowan ist Schiedsrichter.

## Offene Fäden
- Freddie fürchtet laut Profil Zahlen, freut sich hier aber über „ten more“; bewusst so belassen, weil Sunny zählt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~559 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sunfred_count` — 43c-freetime-duos.js:341 · ~559 Wörter

**Auslöser:**
- Platz `commons_beach` (sunny) → `sunfred_count`
- Platz `commons_beach` (freddie) → `sunfred_count`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_sunny` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn !met_sunny]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sunny]; +5
- `tf_together` ← `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Ask her to teach you. Lanes and all. You time her, she times…]; `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]; `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]

**Entscheidungen des Spielers:**
- Auswahl
  - „Count her honestly, and say the number.“ → Rowan erfährt freddie_like_1 („Being timed properly, with every length counted“); Affection freddie +1 (Counted me properly)
  - „Count her, and round down with Sunny.“ → Affection sunny +1 (Rounded down with me)
  - „Go down with her.“ → Rowan erfährt freddie_like_4 („Anyone who gets in the water, however badly“); Affection freddie +1 (Came down with me); Affection sunny +1 (Got in the water)
  - „Leave them to it.“ → weiß von Beziehung sunny–freddie; +rel_sunny_freddie

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sunny_x_counts_freddie („She has counted Freddie's dives since the ferry: every day before Mama's supper, in the C…“)
- lernt freddie kennen (Freddie Camara)
- Rowan erfährt freddie_1 („She teaches people to lose: whoever loses says 'well swum' first and argues after breakfa…“)
- weiß von Beziehung sunny–freddie
- +rel_sunny_freddie
- Haltung sunny→freddie +1 (Stays down longer every time I count)
- Haltung freddie→sunny +1 (Counts me every day, nearly properly)
- Rowan erfährt freddie_x_stays_down („Every time Sunny counts her, she stays down a little longer; Sunny thinks it is to keep h…“)
- Notiz sunny: „Counts Freddie's dives in the Commons cove before Mama's supper, every day since the ferr…“
- Notiz freddie: „Dives in the Commons cove before Mama's supper while Sunny counts her, and stays down lon…“

**Figuren (Anzahl Redezeilen):** sunny (11), freddie (10), teobalt (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
