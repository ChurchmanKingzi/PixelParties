---
id: bf_ghost
title: Fionas Geistergeschichte
day: 5
time: "21:40"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_ghost]
status: ok
---

# Fionas Geistergeschichte

## Kurzfassung
Um zwanzig vor zehn nimmt Mama Nathan die Muschel mitten in der Ziege ab, weil Fiona aufgestanden ist. Fiona erzählt mit dem Feuer im Rücken eine Geschichte von zu Hause, mit einer Glocke, einer Tür und einem fairen Ende. Drei Jungen vergessen zu atmen, Trixie kreischt im schlimmsten Moment, und Sammy fällt vom Stamm.

## Festgelegt
- Ereignis an der Bonfire Pit, Tag 5, 21:40–21:55 (oder direkt nach `bf_shell`); setzt `bf_ghost_done`, `bf_attended`; danach geht es direkt in `bf_round`.
- Fiona: „It has a bell in it, and a door, and an ending. Every clue is in the first part.“ Inhalt: ein Haus am Ende einer Seestraße, eine Glocke, die einmal im Jahr von selbst läutet, in der Nacht, in der die Boote mit einem zu wenig heimkommen; jemand geht zur Tür. Das Ende ist fair und löst sich aus dem ersten Teil auf.
- Sammy (so nah, wie er sich traut), Tobias (auf dem Felsen, Rücken zur Düne) und Gideon am äußersten Rand des Lichts („just about to leave“) hören gebannt zu.
- Wahl: Fiona ansehen; Gideon beobachten (`bf_watched_gideon`: er starrt ins Feuer, um nicht etwas anderes anzusehen, die Handschuhhände schließen sich, als die Tür aufgeht; dann geht er „with great dignity“); oder Sammy das Ende vorwegflüstern (`bf_spoiled`, Fiona −2, Sammy −1: „Endings are a family matter.“).
- Trixie kreischt, Sammy fällt vom Stamm; Fiona: „Thank you, Miss Hollis. Perfectly timed.“ Ohne `bf_watched_gideon` ist Gideon danach einfach weg.

## Ton
Gruselig im besten Lagerfeuer-Sinn, dann ein Lacher als Ventil. Fiona trägt die Szene mit ihrer Kerzenstimme.

## Offene Fäden
- Warum Gideon die Geschichte so trifft (`gideon_x_edge_of_light`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~423 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_ghost` — 52-bonfire.js:382 · ~423 Wörter

**Auslöser:**
- Ereignis `bf_ghost` → `bf_ghost`, Tag 5 21:40–21:55
- aufgerufen von `bf_shell` in `bf_shell` (Tag 5, „Die Muschel“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `bf_nathan_heard` ← `bf_shell` (Tag 5, „Die Muschel“) [Option „Stay and hear the whole thing.“]

**Entscheidungen des Spielers:**
- Auswahl
  - „Keep your eyes on Fiona.“
  - „Watch the boy at the edge of the light instead.“ → Rowan erfährt gideon_x_edge_of_light („During Fiona's ghost story at the Bonfire Mixer he stood at the very edge of the light, p…“); +bf_watched_gideon; Haltung gideon→rowan -1 (Saw me at the cove)
  - „Lean over and whisper the ending to Sammy before she gets there.“ → +bf_spoiled; Affection fiona -2 (Tried to spoil my ending); Affection sammy -1 (Nearly spoiled the ending)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan und 31 Anwesende bezeugen nathan_x_shell_story („At the Bonfire Mixer his shell story about his brothers and a canoe w…“)
- Rowan und 31 Anwesende bezeugen fiona_x_ghost_story („At the Bonfire Mixer she told a proper ghost story from home, with a …“), trixie_x_shrieked („At the Bonfire Mixer she shrieked at exactly the worst moment of Fion…“)

**Figuren (Anzahl Redezeilen):** fiona (3), sammy (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
