---
id: q_inya_crate
title: Under the Bunk II – Die Kiste (kein Tam-Tam)
day: 9-63
time: 
block: Abend
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_crate]
status: neu
---

# Under the Bunk II – Die Kiste (kein Tam-Tam)

## Kurzfassung
Inya zeigt Rowan die Kiste: ein junges Wildkaninchen, braun mit weißer Blume, ein Hinterlauf zwischen zwei Eisstielen geschient. Ein Bussard hatte es fallen lassen, vor ein paar Abenden in den Dünen hinter der Reihe (zwei Abende vor dem Start, im Text mitgezählt). Richtig ist, anzupacken und praktisch zu fragen (Kiste halten, Wasser); „cute“, Belehren, Kirchenstimme oder „we should tell Mama“ schicken Rowan hinaus.

## Festgelegt
- Kern der Quest „no fuss“: Wer richtig reagiert, bekommt die sechs Regeln (q_inya_rules, Stufe 3). Ein Fehlgriff setzt Stufe 2 (`vars.q_inya_cool`), Zuneigung −1/−2, und schaltet die Kräuterstellen frei.
- „Nobody knows. Not Livvie, not Rana, not Mama. Now you. That's the list.“ Fakt `inya_x_rabbit_crate`.
- Visitor: kein kühler Zweig, jede Antwort führt weiter; sie kniet und rückt zur Seite.

## Ton
Leise, nah am Boden. Inyas Härte schützt das Tier.

## Offene Fäden
- Kühle Tage (q_inya_amends) oder direkt die Regeln.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~493 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_crate` — 71-q-inya.js:289 · ~493 Wörter

**Auslöser:**
- aufgerufen von `q_inya_window` in `q_inya_window` (Tag 9–63, „Under the Bunk – Unter dem Fenster“)
- aufgerufen von `q_inya_crate_look` in `q_inya_crate_look` (Tag 9–63, „Under the Bunk – Die Apfelkiste“)
- aufgerufen von `q_inya_caught` in `q_inya_caught` (Tag 11–63, „Under the Bunk – Am dritten Abend“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Kneel down and hold the crate steady for her.“ → Affection inya +2 (Held the crate and kept quiet)
  - „"That's so cute."“
  - „"You can't keep a wild animal in a bungalow!"“
- Auswahl [wenn nicht V(s, "q_inya_bad") === 1]
  - „"Has he had water?"“ → Affection inya +1 (Asked about water first)
  - „"That's a really good thing you're doing, Inya."“
  - „"We should tell Mama Odalys."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_inya_bad
- Rowan erfährt inya_x_rabbit_crate („She kept a young wild rabbit with a hurt hind leg in an apple crate under her bunk in bun…“) — wenn nicht V(s, "q_inya_bad") === 1 › wenn nicht V(s, "q_inya_bad") === 1
- Rowan erfährt inya_x_rabbit_crate („She kept a young wild rabbit with a hurt hind leg in an apple crate under her bunk in bun…“)
- set q_inya_cool
- hutch_forage true
- Notiz inya: „Is keeping a hurt wild rabbit in an apple crate under her bunk. You said the wrong thing …“

**Figuren (Anzahl Redezeilen):** inya (21)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
