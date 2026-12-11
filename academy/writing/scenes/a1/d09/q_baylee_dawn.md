---
id: q_baylee_dawn
title: Before the Storm II – Drei Morgen im Heu
day: 9-69
time: "04:30"
block: Morgengrauen / Mulligan Fields
strand: side
duty: skippable
thread: quest-baylee
covers: [q_baylee_dawn, q_baylee_arrive, q_baylee_shift]
status: neu
---

# Before the Storm II – Drei Morgen im Heu

## Kurzfassung
An den drei Tagen vor dem Sturm (T−2, T−1, T) weckt Baylee Rowan um halb fünf; eine Stunde Weg bis zum Hof (erzählt im Zimmer, danach bringt das Ereignis `ev_q_baylee_arrive` Rowan um 05:30 an die Windmühle und auf Mulligan Fields). Auf der Wiese hinter dem Graben die Schicht (Job „HATTIE TUTTLE'S HAY“, Stelle auf der Wiese): Schwaden wenden („Gold side up.“), Heuhaufen setzen, am Sturmmorgen einfahren. Hattie stellt sich vor, erzählt, wie Baylee in Rowans erster Woche an ihr Tor kam, und zeigt das Kalb Lyta; Ansel sagt am Zaun den Wind an und erwähnt die Läden an der Mühlenkappe.

## Festgelegt
- Wecken über `STORY.earlyWake` (270) und eine eingehängte Szene im Schlaf wie `baylee_dawn` (sleep in 45-days.js). Die Szene bleibt im Zimmer: „Get up.“ endet um 05:30, „Five more minutes.“ um 07:00 (Catis Zettel und die Wetterzeile entfallen an Quest-Morgen, an denen Rowan aufsteht). Danach `q_baylee_arrive` (Ereignis 05:30–06:00, nur im Zimmer, am Morgen mit `q_baylee_going`): Windmühle, dann Mulligan Fields bzw. am Morgen nach dem Sturm gleich `q_baylee_steps_farm` (OPEN O-177). Schicht bis etwa 07:30.
- Der Himmel der Morgen ist klar (die Schichttermine im Kalender halten 03:30–08:30 trocken); auch der Sturmmorgen ist „clear and much too still“.
- Die Schicht ist ein Job (`q_baylee_hay`, über `STORY.jobsQ`, nie am Brett, in Pockets nur während der Schichtzeit, OPEN O-168). Hattie ruft, wenn Rowan auf dem Hof ist und nicht anfängt („VANCE! Hay doesn't turn itself!“, kennt sie Rowan noch nicht: „YOU! Baylee's one!“, 06:15–07:59). Kennt Rowan Hattie noch nicht, stellt sie sich in jeder Schicht vor („Tuttle. Hattie.“); Zeilen, die Rowans Namen kennen, setzen `met_hattie` voraus.
- „Five more minutes.“ = Schicht verpasst: Baylee macht sie allein, Hattie sagt es beim nächsten Mal; jede verpasste Schicht kostet in der Sturmnacht zehn Minuten mehr beim Heu und acht SC Lohn.
- Fakten: `hattie_x_baylee_gate` (Baylee stand in Rowans erster Woche um fünf an ihrem Tor und bot Hilfe beim Heu an: „That was the interview.“; einmalige Geschichte, keine Samstagsroutine), `hattie_x_lyta` (Lyta, Mayas Kalb, nach „Little Lyta, the Amazon Princess“ benannt vom Enkel; der Enkel ist Kanon aus 96-jobs_d.js), `ansel_x_shutters`.
- Schicht 3 am Sturmmorgen: „Back here for six. Then we fight the sky.“ „I'll be here.“ setzt `q_baylee_promised`.
- Baylee und Hattie stehen 05:30–08:00 an Schichttagen als Figuren auf Mulligan Fields (Bühnenplätze `stage: true`, 99-talk-route.js); ein Klick auf eine der beiden beginnt die Schicht wie die Stelle „Hattie's hay“. Baylees Freizeitzeile `fw_bay_dawn` (93-talk-g2.js, Stufe vor dem Morgengrauen) ruht, solange die Quest läuft.
- Heu auf der Karte: Schwaden, acht Haufen nach Schicht 2, drei Haufen nach Schicht 3 (`STORY.herd.HAY`).

## Ton
Körperarbeit im Morgenlicht, warm und müde. Hattie laut, kurz angebunden, Nachnamen und Großbuchstaben; Ansel langsam, mit langen Pausen; Baylee höchstens ein Satz je Morgen.

## Offene Fäden
- Die Sturmnacht (q_baylee_storm).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~981 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_baylee_dawn` — 71-q-baylee.js:200 · ~232 Wörter
- `q_baylee_arrive` — 71-q-baylee.js:226 · ~11 Wörter
- `q_baylee_shift` — 71-q-baylee.js:238 · ~738 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)
- Ereignis `ev_q_baylee_arrive` → `q_baylee_arrive` 05:30–06:00, wiederholbar
- Ereignis `ev_q_baylee_shift_call` → `q_baylee_shift` 06:15–07:59, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_ansel` ← `q_baylee_storm` (Tag 11–69, „Before the Storm III – Fünf Aufgaben, drei Paar Hände“); `q_baylee_steps` (Tag 12–73, „Before the Storm V – Die Stufen im Morgengrauen“); System 96-food.js [wenn nicht !!(s.flags || {})[k]]; System 96-jobs_b.js
- `met_hattie` ← `q_baylee_storm` (Tag 11–69, „Before the Storm III – Fünf Aufgaben, drei Paar Hände“) [wenn nicht s.minutes >= MIN(20, 20)]; `q_baylee_steps` (Tag 12–73, „Before the Storm V – Die Stufen im Morgengrauen“); System 96-food.js [wenn nicht !!(s.flags || {})[k]]; System 96-jobs_b.js
- `q_baylee_lyta_asked` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `q_baylee_dawn` Auswahl
  - „Get up.“ → set q_baylee_going
  - „"Five more minutes."“
- `q_baylee_shift` Auswahl [wenn KOF(s) !== 1 › wenn KOF(s) !== 2]
  - „"I'll be here."“ → +q_baylee_promised
  - „"I'll try."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_baylee_arrived (`q_baylee_arrive`)
- lernt hattie kennen (Hattie Tuttle) — wenn nicht KOF(s) !== 1 (`q_baylee_shift`)
- Rowan erfährt hattie_x_baylee_gate („Baylee turned up at her gate at five in the morning in his first week on the island and a…“) — wenn nicht KOF(s) !== 1 (`q_baylee_shift`)
- Rowan erfährt hattie_x_lyta („The calf in the pen by her barn is Lyta, Maya's calf, named by Hattie's grandson after hi…“) — wenn nicht KOF(s) !== 1 (`q_baylee_shift`)
- herd hay 1 — wenn nicht KOF(s) !== 1 (`q_baylee_shift`)
- lernt hattie kennen (Hattie Tuttle) — wenn KOF(s) !== 1 › wenn nicht KOF(s) !== 2 (`q_baylee_shift`)
- lernt ansel kennen (Ansel Pruitt) — wenn KOF(s) !== 1 › wenn nicht KOF(s) !== 2 (`q_baylee_shift`)
- Rowan erfährt ansel_x_shutters („The little window in the cap of his mill has two blue shutters, hooked back for the air. …“) — wenn KOF(s) !== 1 › wenn nicht KOF(s) !== 2 (`q_baylee_shift`)
- herd hay 2 — wenn KOF(s) !== 1 › wenn nicht KOF(s) !== 2 (`q_baylee_shift`)
- lernt hattie kennen (Hattie Tuttle) — wenn KOF(s) !== 1 › wenn KOF(s) !== 2 (`q_baylee_shift`)
- herd hay 3 — wenn KOF(s) !== 1 › wenn KOF(s) !== 2 (`q_baylee_shift`)
- Affection baylee +1 (Came up at half past four for Hattie's hay) (`q_baylee_shift`)
- Affection hattie +1 (Worked a morning in the hay) (`q_baylee_shift`)

**Figuren (Anzahl Redezeilen):** hattie (17), ansel (3), baylee (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
