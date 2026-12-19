---
id: q_victoria_askers
title: The Whole Truth – Die Frager
day: 11-90
time: "15:00"
block: Nachmittag / Quad; Krankenstation
strand: side
duty: skippable
thread: quest-victoria
covers: [q_victoria_ask_nathan, q_victoria_ask_marit, q_victoria_ask_ravi, q_victoria_hide]
status: neu
---

# The Whole Truth – Die Frager

## Kurzfassung
Nathan, Marit und Ravi kommen an je einem Tag an Victorias Bank und fragen nach der Schwester. Rowan kann sie abfangen, bevor die Frage ganz gestellt ist; sonst erzählt Victoria alles, samt Liste, und die Kanzlerin hört davon (zusätzliche Frage V_LIST). Victoria kann selbst darauf kommen, nicht gefragt zu werden: „I must answer what I am asked. I am not obliged to be asked.“

## Festgelegt
- Frager 15:00–16:30 an N1 (Nathan), N2 (Marit), N3 (Ravi), nur wenn Victoria auf dem Quad sitzt. Tag verpasst: Victoria hat es erzählt (`leak`).
- Rowans Wahl kommt, solange die Frage erst halb ausgesprochen ist („Is it true your sister —“): Eine ganz gestellte Frage beantwortet Victoria immer ganz. „Let him/her ask.“ lässt die Frage zu Ende stellen.
- Die Ziegen-Lüge an Nathan kostet bei Victoria einen Punkt („You said something untrue so that I would not have to say something true.“).
- Ausweichen (`q_victoria_hidden`): ab dem Tag sitzt sie nachmittags im Ruheraum der Krankenstation (Nurse Moreau lässt sie), Frager finden sie nicht. Wird es an der Bank verabredet, geht sie sichtbar los zur Krankenstation; der Brunnen wird nur auf dem Quad genannt.
- Solange sie versteckt ist (bis einschließlich Tag H), sitzt Ophelia nachmittags draußen bei der Bank vor der Krankenstation statt hinter der dritten Säule. Sagt Victoria es ihr im Krankensaal, geht Ophelia danach wieder hinaus auf ihre Bank.

## Ton
Leicht komisch bei den Fragern, dann ernst; Victoria findet ihren Ausweg selbst.

## Offene Fäden
- Ruheraum der Krankenstation als Annahme (OPEN O-320).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~867 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_victoria_ask_nathan` — 71-q-victoria.js:564 · ~271 Wörter
- `q_victoria_ask_marit` — 71-q-victoria.js:590 · ~205 Wörter
- `q_victoria_ask_ravi` — 71-q-victoria.js:613 · ~200 Wörter
- `q_victoria_hide` — 71-q-victoria.js:442 · ~191 Wörter

**Auslöser:**
- Ereignis `ev_q_victoria_nathan` → `q_victoria_ask_nathan` 15:00–16:30
- Ereignis `ev_q_victoria_marit` → `q_victoria_ask_marit` 15:00–16:30
- Ereignis `ev_q_victoria_ravi` → `q_victoria_ask_ravi` 15:00–16:30
- aufgerufen von `q_victoria_menu` in `q_victoria_start` (Tag 10–84, „The Whole Truth – Die Vorladung“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_victoria_ask_nathan` Auswahl
  - „"Nathan. Not now. Ask me later, not her."“ → set q_victoria_ask_nathan; Affection nathan -1 (Shooed me off); Affection victoria +1 (Stood in the way of a question)
  - „"Nathan, Baylee's looking for you. Something about a goat."“ → set q_victoria_ask_nathan; Affection victoria -1 (Told a kind lie in front of me)
  - „Let him ask.“ → set q_victoria_ask_nathan
- `q_victoria_ask_marit` Auswahl
  - „"Marit, she doesn't want to talk about it."“ (nur wenn !!(s.flags || {})["met_" + id]) → set q_victoria_ask_marit; Affection victoria +1 (Stood in the way of a question)
  - „"She doesn't want to talk about it."“ (nur wenn !f(s)) → set q_victoria_ask_marit; Affection victoria +1 (Stood in the way of a question)
  - „Let her ask.“ → set q_victoria_ask_marit
- `q_victoria_ask_ravi` Auswahl
  - „"There's nothing to hear, Ravi."“ (nur wenn !!(s.flags || {})["met_" + id]) → set q_victoria_ask_ravi; Affection victoria +1 (Stood in the way of a question)
  - „"There's nothing to hear."“ (nur wenn !f(s)) → set q_victoria_ask_ravi; Affection victoria +1 (Stood in the way of a question)
  - „Let him ask.“ → set q_victoria_ask_ravi

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_victoria_hidden (`q_victoria_hide`)
- Affection victoria +2 (Let me think of it myself) (`q_victoria_hide`)
- Rowan erfährt victoria_x_q_hides („'I must answer what I am asked. I am not obliged to be asked.' When she does not want to …“) (`q_victoria_hide`)

**Figuren (Anzahl Redezeilen):** victoria (8), nathan (5), marit (5), ravi (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
