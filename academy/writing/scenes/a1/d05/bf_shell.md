---
id: bf_shell
title: Die Muschel
day: 5
time: "21:00"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_shell]
status: ok
---

# Die Muschel

## Kurzfassung
Um neun hebt Mama Odalys die Muschel: Wer sie hält, erzählt eine wahre Sache, und niemand unterbricht. Baylee erzählt in vier Sätzen von einem Kalb im Schneesturm, Nathan in vierzig Minuten von vier Brüdern, einem Kanu und einer Ziege. Rowan hört zu, ruft dazwischen oder schleicht zum Grill.

## Festgelegt
- Ereignis an der Bonfire Pit, Tag 5, 21:00–21:40; setzt `bf_shell_done`, `bf_attended`.
- Regel: „Whoever holds it tells one true thing, and nobody interrupts. Nobody. Not if it is long, not if it is sad, not if it is about a goat.“
- Baylee: Kalb, falsch herum, Schneesturm, er und sein Vater haben es gedreht; „She's fine. Big now.“ Nathan weint dabei. Mikoto (dünn, runde Brille) erzählt schnell etwas Wahres über die Fähre. Nathans Geschichte: vier Brüder, ein Kanu, ein See, ein Hund, der vielleicht keiner war, ab Minute zwanzig eine Ziege; Cas hält sich den Kiefer zu.
- Mit `talk_eberhart_nine`: Eberhart (stämmig, Narbe) kommt Punkt neun, steht „at something like parade rest“, singt nicht und geht um 21:11 mit einer Verbeugung (er hatte zehn Minuten gesagt).
- Wahl: ganz zuhören (`bf_nathan_heard`, Nathan +1; Zeit +38, dann direkt `bf_ghost`), „Get to the GOAT, Nathan!“ (Odalys −1, Nathan −1: „Nobody. Interrupts.“; dann `bf_ghost`), oder zu Heddas Grill schleichen (Rafa darf die Zange nur, wenn er laut sagt, was er tut; „Thank you, Rafael.“).

## Ton
Andächtig-komisch: die Stille um die Muschel, Baylees Kürze gegen Nathans Endlosigkeit.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~444 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_shell` — 52-bonfire.js:371 · ~444 Wörter

**Auslöser:**
- Ereignis `bf_shell` → `bf_shell`, Tag 5 21:00–21:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `talk_eberhart_nine` ← Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]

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
- `bf_nathan_heard` → `bf_ghost` (Tag 5, „Fionas Geistergeschichte“), Freetime nathan
<!-- GEN:END -->
