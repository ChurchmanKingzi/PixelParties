---
id: bf_shell
title: TODO
day: 5
time: "21:00"
block: 
strand: spine
duty: mandatory
covers: [bf_shell]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~444 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_shell` — 52-bonfire.js:338 · ~444 Wörter

**Auslöser:**
- Ereignis `bf_shell` → `bf_shell`, Tag 5 21:00–21:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5) [Option „Go down after all.“]
- `talk_eberhart_nine` ← Freetime eberhart [wenn s.day === d › Option „"Come down for ten minutes. You can stand …]

**Entscheidungen des Spielers:**
- Auswahl
  - „Stay and hear the whole thing.“ → Affection nathan +1 (Heard my whole shell story); +bf_nathan_heard
  - „Heckle him: "Get to the GOAT, Nathan!"“ → Affection odalys -1 (Interrupted the shell); Affection nathan -1 (Heckled my shell story)
  - „Slip off to the grill while he talks.“ → rowan, hedda bezeugen rafa_x_bonfire_grill („At the Bonfire Mixer he worked Hedda's clean grill under her supervis…“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan und 31 Anwesende bezeugen baylee_x_shell_story („At the Bonfire Mixer he told the shell about a calf born backwards in…“)
- Rowan und 31 Anwesende bezeugen cas_x_bonfire_quiet („He did not commentate Nathan's forty-minute story at the bonfire, not…“)
- rowan, odalys, mikoto bezeugen eberhart_x_eleven_minutes („He came down to the Bonfire Mixer at nine, as he had promised, said t…“) — wenn !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** odalys (2), baylee (1), hedda (1), nathan (1), rafa (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_nathan_heard` → `bf_ghost` (Tag 5)
<!-- GEN:END -->
