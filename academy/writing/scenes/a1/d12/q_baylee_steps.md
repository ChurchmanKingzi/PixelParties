---
id: q_baylee_steps
title: Before the Storm V – Die Stufen im Morgengrauen
day: 12-73
time: "04:30"
block: Morgengrauen / Mulligan Fields
strand: side
duty: skippable
thread: quest-baylee
covers: [q_baylee_steps, q_baylee_steps_farm]
status: neu
---

# Before the Storm V – Die Stufen im Morgengrauen

## Kurzfassung
Am Morgen nach dem Sturm sitzt Baylee um halb fünf mit dem Hammer auf Rowans Bett. Oben am Hof hat das Wasser die zwei Holzstufen vor der Scheunentür gehoben. Rowan nagelt, rutscht im Schlamm ab, und Baylee gibt ihm den Rat: „Plant your feet first. Then let the weather come.“ Beim Frühstück die Folgen der Nacht.

## Festgelegt
- Geteilt (Gegenlesen, OPEN O-177): `q_baylee_steps` ist Wecken und Weg im Zimmer (endet 05:30 bzw. 07:00), `q_baylee_steps_farm` die Stufen und das Frühstück, gestartet von `ev_q_baylee_arrive`.
- Der Rat (neun Wörter, Baylees einzige Wörter an diesem Morgen) ist die Form des Skills „Plant Your Feet“; Fakt `baylee_x_plant_your_feet`, Notiz.
- Folgen je nach der Nacht: Heu drin oder das letzte Stück an den Graben verloren; Hühner drin oder zwei fehlen drei Tage (Sprite); Lyta (ernste Zeilen, wenn Baylee allein im Graben war: Hattie „Don't you let him do that again.“; Baylee sagt dazu nichts, sein Blick sagt „next time, come sooner“); Ansel (Läden fest → „Cap held. Fig rolls.“ +2; sonst ein Laden weg, „Cap held. Just.“); Edda (Stöcke beschwert → Lindenhonig, +2; sonst zwei Hüte weg, die Völker leben). Kein bleibender Schaden (Akt 1).
- Lohn (OPEN O-172): Job erledigt, je Schicht 8 SC, 12 SC für die Nacht, eine Karte (Sacred Cattle, Gathering Storm, Divine Gift of Rain, Animal Training). Karte und Hattie +2 nur, wenn Rowan mindestens eine Schicht oder die Nacht gearbeitet hat. `STORY.herd.AFTER`, Stufe 4.
- „Five more minutes.“: Baylee geht allein; er weckt noch bis T+4 (die zweite Stufe ist noch los). Danach endet die Quest still (`q_baylee_lapsed`).
- Danach (OPEN O-174): In den fünf Tagen ab diesem Morgen (`STORY.herd.since` 0–4, so lange wie Ansels abgerissener Laden und Eddas umgestürzte Körbe) beginnt die Begrüßung bei Ansel (96-food.js) und Edda (96-outer.js) mit der Nacht: Ansel blickt zur Kappe („Your knots held.“ bzw. „Shutter's in Hattie's ditch.“), Edda an den Stöcken („They have kept the stones. I have told them it was you.“ bzw. „Still angry.“ mit gestochenem Daumen; bei Regen bleibt ihre Regenzeile vorn).
- Wer die Nacht verpasst hat, kommt trotzdem hierher; Hattie: „We missed you last night, Vance.“ (nur, wenn sie Rowan schon vor diesem Morgen kannte; sonst stellt sie sich hier vor).

## Ton
Rein gewaschene Stille nach dem Sturm, Arbeit mit den Händen, ein einziger Satz von Baylee, der bleibt. Das Frühstück ist Bilanz, nicht Strafe.

## Offene Fäden
- Der lange Kartentext (q_baylee_read).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~617 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_baylee_steps` — 71-q-baylee.js:590 · ~107 Wörter
- `q_baylee_steps_farm` — 71-q-baylee.js:609 · ~510 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)
- aufgerufen von `q_baylee_arrive` in `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_ansel` ← `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn KOF(s) !== 1 › wenn nicht KOF(s) !== 2]; `q_baylee_storm` (Tag 11–69, „Before the Storm III – Fünf Aufgaben, drei Paar Hände“); System 96-food.js [wenn nicht !!(s.flags || {})[k]]; System 96-jobs_b.js
- `met_edda` ← `q_baylee_storm` (Tag 11–69, „Before the Storm III – Fünf Aufgaben, drei Paar Hände“); System 96-outer.js [wenn nicht !!(s.flags || {})[k]]
- `met_hattie` ← `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn nicht KOF(s) !== 1]; `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn KOF(s) !== 1 › wenn nicht KOF(s) !== 2]; `q_baylee_dawn` (Tag 9–69, „Before the Storm II – Drei Morgen im Heu“) [wenn KOF(s) !== 1 › wenn KOF(s) !== 2]; `q_baylee_storm` (Tag 11–69, „Before the Storm III – Fünf Aufgaben, drei Paar Hände“) [wenn nicht s.minutes >= MIN(20, 20)]; +2

**Entscheidungen des Spielers:**
- `q_baylee_steps` Auswahl
  - „Get up.“ → set q_baylee_going
  - „"Five more minutes."“ → set q_baylee_after_no

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_baylee_hm (`q_baylee_steps_farm`)
- Rowan erfährt baylee_x_plant_your_feet („Mending Hattie's barn steps at dawn after the storm, he told Rowan: 'Plant your feet firs…“) (`q_baylee_steps_farm`)
- Notiz baylee: „Fixed Hattie's barn steps with you the morning after the storm. "Plant your feet first. T…“ (`q_baylee_steps_farm`)
- lernt hattie kennen (Hattie Tuttle) (`q_baylee_steps_farm`)
- Affection ansel +2 (Saved the cap of my mill) — wenn !!HQ("done", s, k) (`q_baylee_steps_farm`)
- lernt ansel kennen (Ansel Pruitt) (`q_baylee_steps_farm`)
- Affection edda +2 (Saved my hives in the storm) — wenn !!HQ("done", s, k) (`q_baylee_steps_farm`)
- lernt edda kennen (Edda Vossberg) (`q_baylee_steps_farm`)
- herd after (`q_baylee_steps_farm`)
- set q_baylee_after (`q_baylee_steps_farm`)
- Affection hattie +2 (Came through the storm with us) — wenn DONE_N(s) > 0 || V(s, "q_baylee_calf") !== 3 (`q_baylee_steps_farm`)

**Figuren (Anzahl Redezeilen):** hattie (14), ansel (2), edda (2), baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
