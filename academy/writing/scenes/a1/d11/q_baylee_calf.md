---
id: q_baylee_calf
title: Before the Storm IV – Rund und langsam
day: 11-69
time: "20:20"
block: Nacht / Mulligan Fields im Gewitter
strand: side
duty: skippable
thread: quest-baylee
covers: [q_baylee_calf, q_baylee_calf_late, q_baylee_wrap]
status: neu
---

# Before the Storm IV – Rund und langsam

## Kurzfassung
Um zwanzig nach acht reißt eine Bö die Vorderhürde vom Pferch, und Lyta steht bockend im Hof. Rowan schickt Baylee an ein Gatter (Brunnen, Karren oder Steg; Baylee rät „Bridge.“) und treibt das Kalb Kachel für Kachel im Bogen zur Scheune, während der Graben überläuft und eine Hürde vor die Scheune weht. Danach Kakao in Hatties Küche und der Heimweg durch die Pfützen.

## Festgelegt
- Das Treiben ist ein Logik-Rätsel (Pfeiltasten/WASD oder Tippen/Klicken auf die Karte: ein Schritt in Richtung der Stelle) im geschlossenen Modul 71-q-baylee-herd.js (`STORY.herd.play`): Lyta weicht aus, zu nah bricht sie geradeaus aus, frontal auf das Tor scheut sie mit dem Wind nach Osten, ins Tor geht sie nur längs der Wand. Die Regel steht vorher in einer Erzählzeile (ausweichen auf zwei Schritte, ausbrechen ganz nah). Hattie hält die Scheunentür (Figur in der Tür, die Kachel ist für Rowan gesperrt) und tritt beim Sieg zur Seite. Ab Schritt 14 Flut am Steg, ab Schritt 24 eine Hürde vor der Scheune. Mit jedem Gatter lösbar; geradeaus von Süden nur mit dem Karren-Gatter.
- Kein hartes Scheitern: nach drei Fällen (Graben oder weggelaufen) oder 60 Schritten trägt Baylee sie hinein, er war schon im Graben, bevor Rowan da war (`q_baylee_calf` = 2, Fakt `baylee_x_ditch`). Gewonnen: 1 (+3 Baylee, mit Graben +2).
- Ist Rowan um 20:20 nicht auf dem Hof oder kommt später: q_baylee_calf_late (Hattie: „She went in the ditch. He went in after her.“).
- q_baylee_wrap (Stelle an Hatties Küchentür oder direkt nach calf_late): Kakao, das Gewitter zieht ab, „The water's been at the barn steps … Morning's soon enough.“ – „Half past four.“ Heimweg, Schlaf. Stufe 3.

## Ton
Das Rätsel ist still und konzentriert mitten im Lärm; Hattie brüllt Anweisungen, Baylee sagt drei Wörter. In der Küche löst sich alles in Wärme und Müdigkeit.

## Offene Fäden
- Der Morgen danach (q_baylee_steps).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~496 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_baylee_calf` — 71-q-baylee.js:516 · ~297 Wörter
- `q_baylee_calf_late` — 71-q-baylee.js:557 · ~81 Wörter
- `q_baylee_wrap` — 71-q-baylee.js:569 · ~118 Wörter

**Auslöser:**
- aufgerufen von `q_baylee_tick` in `q_baylee_storm` (Tag 11–69, „Before the Storm III – Fünf Aufgaben, drei Paar Hände“)
- Ereignis `ev_q_baylee_calf_late` → `q_baylee_calf_late` 20:20–23:00
- aufgerufen von `q_baylee_storm` in `q_baylee_storm` (Tag 11–69, „Before the Storm III – Fünf Aufgaben, drei Paar Hände“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_baylee_calf` Auswahl
  - „"Take the gap by the flower tub."“ → herd gate well
  - „"Take the gap by the cart."“ → herd gate cart
  - „"Take the bridge."“ → herd gate bridge

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- herd fall fence (`q_baylee_calf`)
- set q_baylee_calf (`q_baylee_calf`)
- set q_baylee_ditch (`q_baylee_calf`)
- set q_baylee_herded (`q_baylee_calf`)
- herd lyta barn (`q_baylee_calf`)
- Affection baylee +3 (Got Lyta in round and slow) — wenn nicht V(s, "q_baylee_calf") === 2 › wenn !V(s, "q_baylee_ditch") (`q_baylee_calf`)
- Affection baylee +2 (Got Lyta in, in the end) — wenn nicht V(s, "q_baylee_calf") === 2 › wenn V(s, "q_baylee_ditch") > 0 (`q_baylee_calf`)
- Rowan erfährt baylee_x_ditch („On the night of the storm he went into Hattie's flooded ditch alone, in the dark, after h…“) — wenn V(s, "q_baylee_calf") === 2 (`q_baylee_calf`)
- Affection baylee +1 (Was out in the storm for Lyta) — wenn V(s, "q_baylee_calf") === 2 (`q_baylee_calf`)
- set q_baylee_calf (`q_baylee_calf_late`)
- set q_baylee_herded (`q_baylee_calf_late`)
- Rowan erfährt baylee_x_ditch („On the night of the storm he went into Hattie's flooded ditch alone, in the dark, after h…“) (`q_baylee_calf_late`)
- set q_baylee_wrap (`q_baylee_wrap`)

**Figuren (Anzahl Redezeilen):** hattie (7), baylee (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
