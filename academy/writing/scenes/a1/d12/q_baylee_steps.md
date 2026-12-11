---
id: q_baylee_steps
title: Before the Storm V – Die Stufen im Morgengrauen
day: 12-73
time: "04:30"
block: Morgengrauen / Mulligan Fields
strand: side
duty: skippable
thread: quest-baylee
covers: [q_baylee_steps]
status: neu
---

# Before the Storm V – Die Stufen im Morgengrauen

## Kurzfassung
Am Morgen nach dem Sturm sitzt Baylee um halb fünf mit dem Hammer auf Rowans Bett. Oben am Hof hat das Wasser die zwei Holzstufen vor der Scheunentür gehoben. Rowan nagelt, rutscht im Schlamm ab, und Baylee gibt ihm den Rat: „Plant your feet first. Then let the weather come.“ Beim Frühstück die Folgen der Nacht.

## Festgelegt
- Der Rat (neun Wörter) ist die Form des Skills „Plant Your Feet“; Fakt `baylee_x_plant_your_feet`, Notiz.
- Folgen je nach der Nacht: Heu drin oder das letzte Stück an den Graben verloren; Hühner drin oder zwei fehlen drei Tage (Sprite); Lyta (ernste Zeilen, wenn Baylee allein im Graben war: Hattie „Don't you let him do that again.“, Baylee „Water was fast. Next time, come sooner.“); Ansel (Läden fest → „Cap held. Fig rolls.“ +2; sonst ein Laden weg, „Cap held. Just.“); Edda (Stöcke beschwert → Lindenhonig, +2; sonst zwei Hüte weg, die Völker leben). Kein bleibender Schaden (Akt 1).
- Lohn (OPEN O-172): Job erledigt, je Schicht 8 SC, 12 SC für die Nacht, eine Karte (Sacred Cattle, Gathering Storm, Divine Gift of Rain, Animal Training). Hattie +2. `STORY.herd.AFTER`, Stufe 4.
- „Five more minutes.“: Baylee geht allein; er weckt noch bis T+4 (die zweite Stufe ist noch los). Danach endet die Quest still (`q_baylee_lapsed`).
- Wer die Nacht verpasst hat, kommt trotzdem hierher; Hattie: „We missed you last night, Vance.“

## Ton
Rein gewaschene Stille nach dem Sturm, Arbeit mit den Händen, ein einziger Satz von Baylee, der bleibt. Das Frühstück ist Bilanz, nicht Strafe.

## Offene Fäden
- Der lange Kartentext (q_baylee_read).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~502 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_baylee_steps` — 71-q-baylee.js:539 · ~502 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Get up.“ → set q_baylee_going
  - „"Five more minutes."“ → set q_baylee_after_no

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt baylee_x_plant_your_feet („Mending Hattie's barn steps at dawn after the storm, he told Rowan: 'Plant your feet firs…“)
- Notiz baylee: „Fixed Hattie's barn steps with you the morning after the storm. "Plant your feet first. T…“
- lernt hattie kennen (Hattie Tuttle)
- Affection ansel +2 (Saved the cap of my mill) — wenn !!HQ("done", s, k)
- lernt ansel kennen (Ansel Pruitt)
- Affection edda +2 (Saved my hives in the storm) — wenn !!HQ("done", s, k)
- lernt edda kennen (Edda Vossberg)
- herd after
- set q_baylee_after
- Affection hattie +2 (Came through the storm with us)

**Figuren (Anzahl Redezeilen):** hattie (9), ansel (2), baylee (2), edda (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
