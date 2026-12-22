---
id: umb_ed_two
title: Eds Expedition zum Zaun
day: 16-18
time: "14:30"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_ed_two]
status: ok
---

# Eds Expedition zum Zaun

## Kurzfassung
Ed (mit geborgtem Seil), Tomi (neutral, aber mit Wettbuch) und Trixie (mit Einmachglas) ziehen mit Rowan bei Tag zu Umbra House. Ed findet die mit Gartendraht geflickte Zaunlücke: „Somebody's been IN.“ Rowan lenkt ihn ab (Mr. Grieve), lässt ihn hindurch (am Gürtel zurückziehen oder Silas kommt dazu) oder führt alle zu einem besseren Ziel: dem Felssims über dem Wasserfall.

## Festgelegt
- Ed holt Rowan um 14:30 in den Commons ab ("NOW!"), oder Rowan trifft die Gruppe direkt hinter der Sternwarte. Einmal (`umb_ed_two_done`).
- Tomi: "For the record, my friend, I'm here as a neutral party." Wette: "Ed through the fence, evens" (bzw. Fortsetzung des Buchs von der Tour). Trixie spricht mit einem smaragdgrünen Käfer ("Oh, hello, darling!").
- Bei Tag wirkt das Haus wie eine Baustelle nach Feierabend. Ed läuft den Zaun ab, ohne zu rütteln, und findet die Lücke an der Nordseite: "Somebody's been IN. … Somebody cut it and wired it SHUT again. Neat, too." → `ed_x_expedition_two`, Tomi und Trixie sind Zeugen. Ed weiß damit, dass jemand durch den Zaun geht (nicht wer). War Ed schon in `umb_fence` dabei, als Rowan die Runde ging (`umb_fence_cut_ed`), erkennt er die Stelle wieder: "There it IS! The wire door! It's STILL there!"
- „Probably Mr. Grieve. He looks after the place.“ → "A janitor hole." Tomi: "No contest. All bets returned. Less the handling fee." → `umb_ed_steered`; mit Viktors Bitte viktor +1.
- „Let's see where it goes.“ → Gürtel packen ("Thank you! I'd have been in SO much trouble." `umb_ed_belt`, mit Viktors Bitte −1) oder ihn lassen: Silas erscheint mit Ölkanne, "Not that one, lad. … Twist it back the way you found it. … Now go down, the lot of you. It's a building site, and it's shut." → `umb_ed_silas`, silas −1, viktor −2 (Silas ölt danach das Vorhängeschloss, ohne aufs Haus zu sehen).
- „Forget the fence. I know a ledge over a waterfall.“ (nur mit `viktor_journal_seen`) → Ed ist hingerissen, Tomi stellt den Wasserfall in Rechnung → `umb_ed_ledge`, ed +1, viktor −1 ("Gave away his ledge"): Ed, Tomi und Trixie kennen nun Viktors Felssims.

## Ton
Ausgelassener Gruppenausflug, Ed als Motor, Tomi als Buchmacher; kurz gefährlich nur für Rowans Loyalität zu Viktor.

## Offene Fäden
- Ed weiß von der Zaunlücke (darf in späteren Szenen darauf zurückkommen).
- `umb_ed_ledge`: Viktors Ort ist nicht mehr geheim.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~662 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ed_two` — 58-arc1-inside.js:573 · ~662 Wörter

**Auslöser:**
- Ereignis `umb_ed_two_fetch` → `umb_ed_two` 14:30–15:15
- Ereignis `umb_ed_two_go` → `umb_ed_two` 14:30–16:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_fence_cut_ed` ← `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [Option „Walk the fence line.“ › wenn !(s.flags || {})[k] › wenn (s.va…]
- `umb_fence_cut_seen` ← `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [Option „Walk the fence line.“ › wenn !(s.flags || {})[k]]
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `umb_viktor_asked_ed` ← `umb_ed_two_ask` (Tag 16–18, „Expedition Number Two“) [wenn f.every(g => g(s))]
- `umbra_entered` ← `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“) [Option „"I'm coming in."“]

**Entscheidungen des Spielers:**
- Auswahl [Option „"Let's see where it goes."“]
  - „Grab his belt.“ → +umb_ed_belt
  - „Let him go.“ → +umb_ed_silas; Affection silas -1 (Egged a boy through his fence)
- Auswahl
  - „"Probably Mr. Grieve. He looks after the place."“ → +umb_ed_steered
  - „"Let's see where it goes."“
  - „"Forget the fence. I know a ledge over a waterfall."“ (nur wenn !!(s.flags || {})[k]) → +umb_ed_ledge; Affection ed +1 (Found him a better expedition); Affection viktor -1 (Gave away his ledge)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_ed_two_done
- Rowan erfährt ed_x_expedition_two („His Expedition Number Two was Umbra House by daylight; he found the mended gap in the nor…“)
- tomi, trixie bezeugen ed_x_expedition_two („His Expedition Number Two was Umbra House by daylight; he found the m…“)

**Figuren (Anzahl Redezeilen):** ed (10), tomi (5), silas (2), trixie (1), viktor (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ed_two_done` → Logik in 58-arc1-inside.js
- `umb_ed_steered` → Logik in 93-talk-g2.js
- `umb_ed_belt` → Logik in 93-talk-g2.js
- `umb_ed_silas` → Logik in 93-talk-g2.js
- `umb_ed_ledge` → Logik in 93-talk-g2.js
<!-- GEN:END -->
