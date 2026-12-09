---
id: stern_cage
title: Der Gepäckkäfig am Heck
day: 1
time: 
block: Fähre (Heck)
strand: spine
duty: optional
covers: [stern_cage]
status: ok
---

# Der Gepäckkäfig am Heck

## Kurzfassung
Rowan liest die Anhänger im Gepäckkäfig am Heck und findet ganz unten seine eigene Reisetasche mit einer Nachricht von Aunt Dee.

## Festgelegt
- Im Käfig: Koffer, Reisetaschen und „one inexplicable tuba“; jedes Stück mit handgeschriebenem Papieranhänger.
- Anhänger (Kanon): „HALVORSEN B. — FRAGILE“ (Baylee; großer Hartschalenkoffer, vermutlich nichts Zerbrechliches darin); „WHISPER N. — OPEN ME AND DIE“ (Nathan; ramponierte Tasche, darunter in anderer Handschrift „*please don't*“, `nathan_x_duffel_label`); „CAPULET V. — HANDLE WITH GRACE“ (Victoria); „LUND P. — CAMERA, DON'T.“ (Pippa, `pippa_x_camera`); „THANA O. — one small bag, tied twice“ (Livvie, `livvie_x_one_small_bag`).
- Rowans eigene Tasche liegt ganz unten, durchgesackt; Anhänger in Aunt Dees Handschrift: „ROWAN — CALL HER WHEN YOU LAND.“ Rowan nimmt sich vor, sie anzurufen, „the minute I know what to say“. Setzt `found_duffel`.
- Mit Nathan: „Which one is ours?“; Baylee: „No.“

## Ton
Leise Komik über die Anhänger, dann ein kurzer warmer, etwas wehmütiger Moment mit Aunt Dee.

## Offene Fäden
- Rowans Versprechen, Aunt Dee nach der Landung anzurufen.
- Die Tuba im Gepäckkäfig (Besitzer unbekannt).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~143 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `stern_cage` — 12-12-ferry-stern-bridge.js:62 · ~143 Wörter

**Auslöser:**
- Platz `ferry_stern` → `stern_cage`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt nathan_x_duffel_label („His duffel is labeled OPEN ME AND DIE, with a tidier 'please don't' beneath it in another…“), pippa_x_camera („She carries a camera everywhere and labels its gear with her name.“), livvie_x_one_small_bag („She came to the island with one small bag, tied twice.“)
- +found_duffel

**Figuren (Anzahl Redezeilen):** baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `found_duffel` → `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“)
<!-- GEN:END -->
