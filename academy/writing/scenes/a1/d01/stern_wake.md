---
id: stern_wake
title: Am Kielwasser – Pippas Objektivdeckel
day: 1
time: 
block: Fähre (Heck)
strand: spine
duty: optional
thread: ferry-finds
covers: [stern_wake]
status: ok
---

# Am Kielwasser – Pippas Objektivdeckel

## Kurzfassung
Rowan steht still an der Heckreling und genießt, dass niemand etwas von ihm will. Beim ersten Mal findet er in der Ecke an den Speigatten einen Objektivdeckel mit „LUND P.“ darin.

## Festgelegt
- Rowans erster stiller Moment seit dem Einsteigen: „Nobody is looking at me. Nobody is waiting for me to do anything.“ – „It feels, for a moment, like a gift.“
- Einmalig (`found_lenscap`): schwarzer Objektivdeckel, innen sorgfältig in Großbuchstaben eingeritzt „LUND P.“; Rowan nimmt ihn als „Pippa's lens cap“ und weiß, dass jemand mit diesem Namen fotografiert (`pippa_x_camera`).
- Mit Nathan: Die Möwe starrt ihn an; Baylee: „It wants your sandwich.“ – „I haven't GOT a sandwich!“ – „It doesn't know that.“

## Ton
Still, fast meditativ, mit einem leisen Fundmoment; die Begleiter brechen die Ruhe komisch auf (die Möwen „watch the water like accountants“).

## Offene Fäden
- Rückgabe des Objektivdeckels an Pippa (`found_lenscap` → `pippa_lenscap`).
- Code-Unstimmigkeit: Mit `follow_nathan` gilt „the longest you have been quiet“, während Nathan direkt danach neben ihm redet.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~187 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `stern_wake` — 12-12-ferry-stern-bridge.js:24 · ~187 Wörter

**Auslöser:**
- Platz `ferry_stern` → `stern_wake`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt pippa_x_camera („She carries a camera everywhere and labels its gear with her name.“) — wenn nicht !(!found_lenscap)
- +found_lenscap — wenn nicht !(!found_lenscap)

**Figuren (Anzahl Redezeilen):** baylee (2), nathan (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `found_lenscap` → `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“), `pippa_lenscap` (Tag 1, „Pippa bekommt ihren Objektivdeckel zurück“)
<!-- GEN:END -->
