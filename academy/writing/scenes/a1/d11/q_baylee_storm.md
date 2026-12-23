---
id: q_baylee_storm
title: Before the Storm III – Fünf Aufgaben, drei Paar Hände
day: 11-69
time: "17:00"
block: Abend / Mulligan Fields im Gewitter
strand: side
duty: skippable
thread: quest-baylee
covers: [q_baylee_fetch, q_baylee_storm, q_baylee_t_hay, q_baylee_t_shut, q_baylee_t_hens, q_baylee_t_trough, q_baylee_t_hives, q_baylee_t_climb, q_baylee_t_ask, q_baylee_t_hattie, q_baylee_tick]
status: neu
---

# Before the Storm III – Fünf Aufgaben, drei Paar Hände

## Kurzfassung
Am Sturmabend holt Baylee Rowan mit zwei Ölzeugen an den Commons ab („Time.“), oder Rowan kommt selbst. Auf dem Hof zählt Hattie im Regen fünf Aufgaben auf: das letzte Heu, Ansels Läden, die Hühner, der Trog, Eddas Stöcke in Honey Hollow. Rowan entscheidet, was er tut; jede Aufgabe ist eine Stelle auf der Karte und kostet Zeit, und der Sturm nimmt sich Wege: ein Ast über dem Weg nach Honey Hollow, die Flut auf der Wiese.

## Festgelegt
- Kein Kalendereintrag für den Abend (ein Termin würde das Wetter in weather.js trocknen). Abholen 17:00–17:50 an den Commons; selbst kommen 17:30–22:00. Ab 20:20 Ankunft: Baylee hat das Kalb schon allein geholt (q_baylee_calf_late).
- Aufgaben und Zeiten (OPEN O-171): Heu 40 Min. (+10 je verpasste Schicht), Läden 30 (Leiter, Ansel hält), Hühner 20, Trog 10 (die Flut kommt dann 20:10 statt 19:50), Eddas Stöcke 45 mit Weg (zwei Steine je Hut). Wer was erledigt hat, steht in `STORY.herd.done`.
- Baylee an der Scheune rät ehrlich, aber nicht immer richtig: zuerst Heu, dann Hühner; die Läden („Ansel's got rope.“) und die Bienen („Bees'll keep.“) unterschätzt er, an den Trog denkt er zuletzt.
- Sperren mit Ton (71-q-baylee-herd.js): 19:10 Ast (Westrand des Hofs; hinüber nur über die Stelle am Ast, 10 Min.), 19:50/20:10 Flut (Wiese gesperrt, Heu weg, wenn nicht drin), 20:20 der Pferch (q_baylee_calf). Rowan anderswo: dieselben Sperren ohne Text; auf dem Hof sieht er hinterher, was passiert ist.
- Wer Hattie, Ansel oder Edda noch nicht kennt, sieht sie zuerst als „a short woman in a wide straw hat“ / „a tall, stooped man in a flat cap“ und hört die Vorstellung („You'll be Baylee's! Tuttle! Hattie!“, „Ansel. The mill.“); Edda lässt Rowan wie bei edda_1 zweimal mit dem Stein um den Stock gehen, bevor sie ihren Namen sagt.
- „I'm not coming, Baylee.“ −2 (`q_baylee_refused`); Läden +1 Ansel, Stöcke +1 Edda.
- Figuren auf der Karte (Bühnenplätze `stage: true` in `STORY.talkAt`, 99-talk-route.js; Tagesplan und Wohnsitze weichen): Baylee an der Scheune ab 17:50 (bzw. 17:00 nach „Go on ahead“/Absage), Hattie am Kälberpferch ab 17:30, beide bis zum Kalb oder 22:00; danach beide in Hatties Küche (`fields__1`) bis zur Küchenszene. Ein Klick auf Baylee fragt ihn (`q_baylee_t_ask`), auf Hattie hört man nur sie am Pferch (`q_baylee_t_hattie`, drei Zeilen nach Sturmstärke, kein Rat).

## Ton
Laut, nass, gehetzt; Hattie als Leuchtturm mit Hut. Die Entscheidung soll wehtun: es passt nicht alles in den Abend. Baylee arbeitet die ganze Zeit für sich und sagt nur ein Wort, wenn man ihn fragt.

## Offene Fäden
- Das Kalb (q_baylee_calf), Folgen am Morgen (q_baylee_steps).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (11, zusammen ~1344 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_baylee_fetch` — 71-q-baylee.js:312 · ~114 Wörter
- `q_baylee_storm` — 71-q-baylee.js:337 · ~205 Wörter
- `q_baylee_t_hay` — 71-q-baylee.js:371 · ~102 Wörter
- `q_baylee_t_shut` — 71-q-baylee.js:387 · ~174 Wörter
- `q_baylee_t_hens` — 71-q-baylee.js:405 · ~107 Wörter
- `q_baylee_t_trough` — 71-q-baylee.js:416 · ~67 Wörter
- `q_baylee_t_hives` — 71-q-baylee.js:426 · ~228 Wörter
- `q_baylee_t_climb` — 71-q-baylee.js:446 · ~49 Wörter
- `q_baylee_t_ask` — 71-q-baylee.js:457 · ~16 Wörter
- `q_baylee_t_hattie` — 71-q-baylee.js:478 · ~78 Wörter
- `q_baylee_tick` — 71-q-baylee.js:492 · ~204 Wörter

**Auslöser:**
- Ereignis `ev_q_baylee_fetch` → `q_baylee_fetch` 17:00–17:50
- Ereignis `ev_q_baylee_storm` → `q_baylee_storm` 17:30–22:00, wiederholbar
- Ereignis `ev_q_baylee_tick` → `q_baylee_tick` 18:00–23:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_hattie` ← `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn nicht KOF(s) !== 1]; `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn KOF(s) !== 1 › wenn nicht KOF(s) !== 2]; `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn KOF(s) !== 1 › wenn KOF(s) !== 2]; `q_baylee_steps` (Tag 12–73, „Before the Storm V – Die Stufen im Morgengrauen“); +2
- `met_ansel` ← `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn KOF(s) !== 1 › wenn nicht KOF(s) !== 2]; `q_baylee_steps` (Tag 12–73, „Before the Storm V – Die Stufen im Morgengrauen“); System 96-food.js [wenn nicht !!(s.flags || {})[k]]; System 96-jobs_b.js
- `met_edda` ← `q_baylee_steps` (Tag 12–73, „Before the Storm V – Die Stufen im Morgengrauen“); System 96-outer.js [wenn nicht !!(s.flags || {})[k]]

**Entscheidungen des Spielers:**
- `q_baylee_fetch` Auswahl
  - „Take the oilskin.“
  - „"Go on ahead. I'll come up after."“ → +q_baylee_later
  - „"I'm not coming, Baylee."“ → +q_baylee_refused; Affection baylee -2 (Didn't come to Hattie's in the storm)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- herd night 1 (`q_baylee_storm`)
- lernt hattie kennen (Hattie Tuttle) — wenn nicht s.minutes >= MIN(20, 20) (`q_baylee_storm`)
- herd fall branch — wenn s.minutes >= MIN(20, 20) (`q_baylee_storm`)
- herd fall flood — wenn s.minutes >= MIN(20, 20) (`q_baylee_storm`)
- herd fall fence — wenn s.minutes >= MIN(20, 20) (`q_baylee_storm`)
- herd lyta barn — wenn s.minutes >= MIN(20, 20) (`q_baylee_storm`)
- set q_baylee_calf — wenn s.minutes >= MIN(20, 20) (`q_baylee_storm`)
- set q_baylee_worse (`q_baylee_t_hay`)
- herd do hay (`q_baylee_t_hay`)
- herd hay 4 (`q_baylee_t_hay`)
- lernt ansel kennen (Ansel Pruitt) (`q_baylee_t_shut`)
- set q_baylee_worse (`q_baylee_t_shut`)
- herd do shutters (`q_baylee_t_shut`)
- Affection ansel +1 (Tied my shutters in a gale) (`q_baylee_t_shut`)
- set q_baylee_worse (`q_baylee_t_hens`)
- herd do hens (`q_baylee_t_hens`)
- herd do trough (`q_baylee_t_trough`)
- set q_baylee_worse (`q_baylee_t_hives`)
- lernt edda kennen (Edda Vossberg) (`q_baylee_t_hives`)
- herd do hives (`q_baylee_t_hives`)
- Affection edda +1 (Weighted my hives in the storm) (`q_baylee_t_hives`)
- set q_baylee_ask (`q_baylee_t_ask`)
- herd fall branch — wenn nicht s.minutes < MIN(19, 10) || FELL("branch")(s) (`q_baylee_tick`)
- herd fall flood — wenn nicht s.minutes < FLOOD_AT(s) || FELL("flood")(s) (`q_baylee_tick`)
- herd fall fence (`q_baylee_tick`)
- herd lyta barn (`q_baylee_tick`)
- set q_baylee_calf (`q_baylee_tick`)

**Figuren (Anzahl Redezeilen):** hattie (11), baylee (10), edda (4), ansel (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_baylee_later` → Logik in 71-q-baylee.js
- `q_baylee_refused` → Logik in 71-q-baylee.js
<!-- GEN:END -->
