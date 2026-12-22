---
id: q_eberhart_mornings
title: The Regimen III – Sechs Morgen (fünf mit Gewichten)
day: 10-95
time: "05:00"
block: Morgengrauen / Gymnasium
strand: side
duty: skippable
thread: quest-eberhart
covers: [q_eberhart_m1, q_eberhart_m2, q_eberhart_m3, q_eberhart_m4, q_eberhart_m5, q_eberhart_m6]
status: neu
---

# The Regimen III – Sechs Morgen (fünf mit Gewichten)

## Kurzfassung
Um Punkt fünf schließt Eberhart die Halle auf (Schlüssel an einer Schnur), macht eine Lichtreihe an, legt die Matte rechtwinklig zu den Dielen. Zehn Minuten Mischen unter seinen Augen, dann ein Trainings-Duell, in dem er in jeder Action Phase eine Zusatz-Action hat; am vierten Morgen kein Duell, sondern er spielt seine Eröffnungen allein vor und Rowan sieht zu. Jeden Morgen ein anderes Ziel mit eigener Begründung; danach schreibt er ein Wort mit Bleistift auf das Blatt. Um sechs kommt das Battle Team, er gibt den Schlüssel ab, verbeugt sich vor der leeren Matte und geht zur See.

## Festgelegt
- Die Duelle (eigene Züge; `foe.extraAction`, gemessen und begründet im Kopf von 71-q-eberhart.js, OPEN O-194):
  - I STAND: er beginnt, Rowan steht fünf Züge („Do not try to win. Try to be standing.“; Sieg: „You did not stand. You won.“). Löst `eberhart_shuffle_owed` ein („the ten minutes you owe me“).
  - II FINISH: Sieg bis zum achten Zug. Wahl: auf die Uhr sehen („Ten past five. Eight turns isn't much.“), „What if I'm not done by the eighth?“ („Late is not lost.“) oder „Finishing I can do.“
  - III OTHER HANDS: Decktausch: Rowan spielt Iron Parade, Eberhart Rowans Deck mit Zusatz-Action; vier Züge stehen (gemessen CPU gegen CPU: geschafft etwa drei von vier; „Learn the price.“ – was Equipment kostet; Brücke zum Skill „On the Beat“).
  - IV SECOND (O-194, Spielgestalter „wie empfohlen“): **kein Duell.** „Today there is no bout. Today I play, and you watch.“ Er legt Iron Parade aus, Rowans Seite bleibt leer, die Hand offen, und spielt fünf Eröffnungszüge mit beiden Actions gegen niemanden. Wahl: „Watch his hands, not the cards.“ (bzw. „Watch his hands again.“) → `q_eberhart_watch`, Rowan sieht, dass seine zweite Action immer auf Toras geht (`q_eberhart_watched`, Fakt `eberhart_x_second_action`; einzige Stelle); „Watch the board.“ → Toras trägt am Ende fast alles, die anderen beiden kaum etwas; „Talk me through it?“ → „No. If I talk, you listen. Today I want you to look.“ Bleistiftwort WATCHED. Abschied „Bring your deck. And be faster.“
  - V TEMPO: Sieg bis zum siebten Zug (so ein Blatt schrieb Delgado ihm in seiner zweiten Woche, `eberhart_x_harder_regimen`, Kanon 93-talk-g3.js).
  - VI EVERYTHING: Sieg bis zum sechsten Zug, er beginnt („It is meant to be too heavy.“).
- Ergebnisse brechen die Serie nie; auf dem Blatt stehen STOOD, WON, IN TIME, LATE oder FELL (Var `q_eberhart_r1…3`, `r5`, `r6`), am Morgen IV WATCHED. Nur ein verpasster Morgen bricht sie. Fünf Gewichts-Duelle und der Kampf.
- Zuneigung +1 je Morgennummer (einmal, auch über Neustarts hinweg). Fakt `eberhart_x_shuffle_drill`, `eberhart_x_second_action`.
- Liegt ein Ruhetag dazwischen, sagt er den Wochentag an („Until then the sheet says rest. Rest is not a missed morning.“), sonst „Tomorrow at five.“; jeder Morgen mit eigenen Worten (III „You will not need a deck. You will watch.“, IV „Tomorrow, five o'clock.“, V „Five, tomorrow.“, VI „Tomorrow, then. At five.“; Spiel-QA 14.12.2026). Die „At six“-Zeilen stehen auf 06:00 (Text = Uhr); in III und VI sagt er den nächsten Morgen, bevor er in der Tür steht und geht. Danach steht Rowan um 06:05 vor der Halle (campus_sw).
- Anrede „Vance“, bis Eberhart zu „Rowan“ gewechselt hat (Flag `eberhart_calls_rowan`, O-195); danach sagen I, III, IV und der Kampf „Rowan“.
- War der letzte Plan-Morgen wegen Sunnys Klopfen ein Ruhetag (Dawn-Karte), sagt Eberhart am nächsten Morgen einmal: „On the last morning the sheet said rest. I wrote it in myself. At six I saw you at the pool, with Miss Aldane.“

## Ton
Ritual und Wiederholung mit kleinen Verschiebungen (jeder Morgen eigene Eingangs-, Bleistift- und Abschiedszeile; die Duellsprüche wiederholen die Zeile danach nicht); Eberhart spricht über Gewicht, nicht über Gewinnen. Trockene Pointen, keine Wärme in Worten, aber in Gesten (der Mundwinkel, die Verbeugung vor der Matte).

## Offene Fäden
- Morgen VII, der Kampf ohne Gewichte (q_eberhart_bout).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~2044 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_eberhart_m1` — 71-q-eberhart.js:365 · ~418 Wörter
- `q_eberhart_m2` — 71-q-eberhart.js:409 · ~280 Wörter
- `q_eberhart_m3` — 71-q-eberhart.js:443 · ~352 Wörter
- `q_eberhart_m4` — 71-q-eberhart.js:482 · ~408 Wörter
- `q_eberhart_m5` — 71-q-eberhart.js:524 · ~325 Wörter
- `q_eberhart_m6` — 71-q-eberhart.js:564 · ~261 Wörter

**Auslöser:**
- aufgerufen von `q_eberhart_arrive` in `q_eberhart_dawn` (Tag 10–95, „The Regimen II – Halb fünf“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_eberhart_miss_told` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `q_eberhart_m1` Auswahl
  - „"And if I win anyway?"“
  - „"Five turns. Fine."“
  - „Square your deck to the edge of the mat.“
- `q_eberhart_m2` Auswahl
  - „Look at the clock over the door, then back at the mat.“
  - „"What if I'm not done by the eighth?"“
  - „"Finishing I can do."“
- `q_eberhart_m3` Auswahl
  - „Hand him your deck.“
  - „"You'll be gentle with it?"“
  - „"Why do I get the weapons?"“ → Affection eberhart +1 (Asked why the weapons)
- `q_eberhart_m4` Auswahl
  - „Watch his hands, not the cards.“ (nur wenn !(s.flags || {})[k]) → +q_eberhart_watch
  - „Watch his hands again.“ (nur wenn !!(s.flags || {})[k]) → +q_eberhart_watch
  - „Watch the board.“
  - „"Talk me through it?"“
- `q_eberhart_m5` Auswahl
  - „"Can I ask you something first?"“
  - „Start shuffling before he says to.“ → Rowan erfährt eberhart_like_5 („Anyone who trains seriously at anything“); Affection eberhart +1 (Began without being told)
  - „"Ten minutes. I know."“
- `q_eberhart_m5` Auswahl
  - „"Is that why you wrote me one?"“
  - „"Were you angry?"“
  - „Say nothing.“
- `q_eberhart_m6` Auswahl
  - „"Then why do it?"“
  - „"Write it badly, then."“
  - „Roll your shoulders and sit down.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt eberhart_like_1 („Training partners who arrive on time and do not chatter“) — wenn RESETS(s) === 0 (`q_eberhart_m1`)
- set q_eberhart_sunny_told — wenn (V(s, "q_eberhart_sunny") || 0) > (V(s, "q_eberhart_sunny_told") || 0) (`q_eberhart_m1`)
- +talk_eberhart_shuffled — wenn f.every(g => g(s)) (`q_eberhart_m1`)
- Rowan erfährt eberhart_x_shuffle_drill („He drills his shuffle for ten minutes every day: ten riffles, a cut, ten riffles.“) (`q_eberhart_m1`)
- set q_eberhart_r1 (`q_eberhart_m1`)
- time_set  (`q_eberhart_m1`)
- set q_eberhart_k (`q_eberhart_m1`)
- Affection eberhart +1 (Came at five) — wenn !(s.flags || {})[k] (`q_eberhart_m1`)
- +q_eberhart_a1 (`q_eberhart_m1`)
- set q_eberhart_sunny_told — wenn (V(s, "q_eberhart_sunny") || 0) > (V(s, "q_eberhart_sunny_told") || 0) (`q_eberhart_m2`)
- set q_eberhart_r2 (`q_eberhart_m2`)
- time_set  (`q_eberhart_m2`)
- set q_eberhart_k (`q_eberhart_m2`)
- Affection eberhart +1 (Came at five) — wenn !(s.flags || {})[k] (`q_eberhart_m2`)
- +q_eberhart_a2 (`q_eberhart_m2`)
- set q_eberhart_sunny_told — wenn (V(s, "q_eberhart_sunny") || 0) > (V(s, "q_eberhart_sunny_told") || 0) (`q_eberhart_m3`)
- set q_eberhart_r3 (`q_eberhart_m3`)
- time_set  (`q_eberhart_m3`)
- set q_eberhart_k (`q_eberhart_m3`)
- Affection eberhart +1 (Came at five) — wenn !(s.flags || {})[k] (`q_eberhart_m3`)
- +q_eberhart_a3 (`q_eberhart_m3`)
- set q_eberhart_sunny_told — wenn (V(s, "q_eberhart_sunny") || 0) > (V(s, "q_eberhart_sunny_told") || 0) (`q_eberhart_m4`)
- Rowan erfährt eberhart_x_second_action („With an extra Action, his first goes where the board needs it and the second goes on Tora…“) — wenn f.every(g => g(s)) (`q_eberhart_m4`)
- +q_eberhart_watched — wenn !!(s.flags || {})[k] (`q_eberhart_m4`)
- time_set  (`q_eberhart_m4`)
- set q_eberhart_k (`q_eberhart_m4`)
- Affection eberhart +1 (Came at five) — wenn !(s.flags || {})[k] (`q_eberhart_m4`)
- +q_eberhart_a4 (`q_eberhart_m4`)
- set q_eberhart_sunny_told — wenn (V(s, "q_eberhart_sunny") || 0) > (V(s, "q_eberhart_sunny_told") || 0) (`q_eberhart_m5`)
- set q_eberhart_r5 (`q_eberhart_m5`)
- time_set  (`q_eberhart_m5`)
- Rowan erfährt eberhart_x_harder_regimen („Coach Delgado gave him a harder regimen without his asking; he does it, and now rises at …“) (`q_eberhart_m5`)
- set q_eberhart_k (`q_eberhart_m5`)
- Affection eberhart +1 (Came at five) — wenn !(s.flags || {})[k] (`q_eberhart_m5`)
- +q_eberhart_a5 (`q_eberhart_m5`)
- set q_eberhart_sunny_told — wenn (V(s, "q_eberhart_sunny") || 0) > (V(s, "q_eberhart_sunny_told") || 0) (`q_eberhart_m6`)
- set q_eberhart_r6 (`q_eberhart_m6`)
- time_set  (`q_eberhart_m6`)
- set q_eberhart_k (`q_eberhart_m6`)
- Affection eberhart +1 (Came at five) — wenn !(s.flags || {})[k] (`q_eberhart_m6`)
- +q_eberhart_a6 (`q_eberhart_m6`)

**Figuren (Anzahl Redezeilen):** eberhart (71)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `talk_eberhart_shuffled` → Logik in 71-q-eberhart.js
- `q_eberhart_watch` → Logik in 71-q-eberhart.js
- `q_eberhart_watched` → `q_eberhart_bout` (Tag 17–95, „The Regimen IV – Der Kampf“), Logik in 71-q-eberhart.js
- weiß `eberhart_x_harder_regimen` („Coach Delgado gave him a harder regimen without his asking; he does i…“) → `q_eberhart_start` (Tag 9–60, „The Regimen I – Das Blatt“)
<!-- GEN:END -->
