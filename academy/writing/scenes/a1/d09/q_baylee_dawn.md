---
id: q_baylee_dawn
title: Before the Storm II – Drei Morgen im Heu
day: 9-69
time: "04:30"
block: Morgengrauen / Mulligan Fields
strand: side
duty: skippable
thread: quest-baylee
covers: [q_baylee_dawn, q_baylee_shift]
status: neu
---

# Before the Storm II – Drei Morgen im Heu

## Kurzfassung
An den drei Tagen vor dem Sturm (T−2, T−1, T) weckt Baylee Rowan um halb fünf; eine Stunde Weg bis zum Hof. Auf der Wiese hinter dem Graben die Schicht (Job „HATTIE TUTTLE'S HAY“, Stelle auf der Wiese): Schwaden wenden („Gold side up.“), Heuhaufen setzen, am Sturmmorgen einfahren. Hattie stellt sich vor, erzählt, wie Baylee an ihr Tor kam, und zeigt das Kalb Lyta; Ansel sagt am Zaun den Wind an und erwähnt die Läden an der Mühlenkappe.

## Festgelegt
- Wecken über `STORY.earlyWake` (270) und eine eingehängte Szene im Schlaf wie `baylee_dawn` (sleep in 45-days.js); Ankunft auf dem Hof 05:30, Schicht bis etwa 07:30.
- Die Schicht ist ein Job (`q_baylee_hay`, über `STORY.jobsQ`, nie am Brett, in Pockets nur während der Schichtzeit, OPEN O-168). Hattie ruft, wenn Rowan auf dem Hof ist und nicht anfängt („VANCE! Hay doesn't turn itself!“, 06:15–07:59).
- „Five more minutes.“ = Schicht verpasst: Baylee macht sie allein, Hattie sagt es beim nächsten Mal; jede verpasste Schicht kostet in der Sturmnacht zehn Minuten mehr beim Heu und acht SC Lohn.
- Fakten: `hattie_x_baylee_saturdays` (Baylee kam an einem Samstag um fünf und fragte nach dem Melken, OPEN O-170), `hattie_x_lyta` (Lyta, Mayas Kalb, nach „Little Lyta, the Amazon Princess“ benannt vom Enkel, OPEN O-169), `ansel_x_shutters`.
- Schicht 3 am Sturmmorgen: „Supper's at six. Then we fight the sky.“ „I'll be here.“ setzt `q_baylee_promised`.
- Heu auf der Karte: Schwaden, acht Haufen nach Schicht 2, drei Haufen nach Schicht 3 (`STORY.herd.HAY`).

## Ton
Körperarbeit im Morgenlicht, warm und müde. Hattie laut, kurz angebunden, Nachnamen und Großbuchstaben; Ansel langsam, mit langen Pausen; Baylee höchstens ein Satz je Morgen.

## Offene Fäden
- Die Sturmnacht (q_baylee_storm).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~895 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_baylee_dawn` — 71-q-baylee.js:188 · ~238 Wörter
- `q_baylee_shift` — 71-q-baylee.js:216 · ~657 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)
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
- lernt hattie kennen (Hattie Tuttle) — wenn nicht KOF(s) !== 1 (`q_baylee_shift`)
- Rowan erfährt hattie_x_baylee_saturdays („Baylee turned up at her gate one Saturday at five in the morning and asked if she wanted …“) — wenn nicht KOF(s) !== 1 (`q_baylee_shift`)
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

**Figuren (Anzahl Redezeilen):** hattie (14), ansel (3), baylee (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
