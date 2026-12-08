---
id: umb_wrist
title: Viktor ist aus dem Bett gefallen
day: 9-14
time: "07:00"
block: Bewegung II „Rope“
strand: main
duty: branch
thread: umbra
covers: [umb_wrist]
status: ok
---

# Viktor ist aus dem Bett gefallen

## Kurzfassung
Fallback, wenn Rowan das Seil nicht gehalten hat: Ab Tag 9 trägt Viktor das linke Handgelenk verbunden und behauptet, er sei aus dem Bett gefallen. Ed findet das herrlich, Tomi wettet zehn Münzen gegen ein einhändiges Mischen und gewinnt. Hat Rowan zugesagt und ist nicht gekommen, sagt Viktor: „Nine o'clock came. You didn't.“

## Festgelegt
- Ohne `umb_rope_held` hat Viktor in der Nacht von Tag 8 die Brücke allein gequert und sich das linke Handgelenk verstaucht. Ab Tag 9 gilt `umb_viktor_wrist` (nachts in sleep gesetzt). Szene einmal, Tag 9–14 morgens in den Commons (bei Mama oder auf den Stufen von Bungalow 5) → `umb_wrist_seen`, `viktor_x_sprained_wrist`.
- Verband von den Knöcheln bis zur Mitte des Unterarms. Ed: "He says he fell out of BED. Our beds are a foot off the floor!" Viktor: "Mm. Long way down." Tomi hält nur die Wette, spielt nie selbst; Viktor zahlt zehn Smug Coins ohne ein Wort (Tomi mag ihn dafür).
- Hat Rowan zugesagt (`umb_rope_yes`) oder versetzt (`umb_rope_stood_up`): "Nine o'clock came. You didn't." Entschuldigung → "Mm. Yes." viktor −1; Schweigen → −2.
- Sonst: „Fell out of bed. Sure.“ / Karten aufheben (+1) / gehen.
- Folgen des Fallbacks: Tagebuch (`umb_journal`) frühestens Tag 20; Ashdown sieht den Verband bei der Field Section; in Lore kann Rowan wahrheitsgemäß „Infirmary“ sagen (`umb_covered_wrist`); in `umb_ruins_ask` erwähnt Viktor das Handgelenk. Die im Kopf von 57 genannte Verschiebung der Ruinennacht auf Tag 17 ist im Code nicht umgesetzt (dort Tag 15 oder 17 unabhängig vom Handgelenk).
- Wahrheit (nicht gesagt): Viktor ist allein über die Brücke; „fell out of bed“ ist eine Ausrede, die nur Rowan durchschauen kann.

## Ton
Frühstückskomödie (Ed, Tomi), darunter ein stiller Vorwurf, wenn Rowan ihn versetzt hat.

## Offene Fäden
- Der verbundene Arm begleitet Viktor durch Bewegung II (Field Section, Einladung, Ruinenfrage).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~300 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_wrist` — 57-arc1-rope.js:375 · ~300 Wörter

**Auslöser:**
- Ereignis `umb_wrist` → `umb_wrist` 07:00–11:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_rope_stood_up` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) [Option „Let it go.“]
- `umb_rope_yes` ← `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) [Option „Nod, once.“]; `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) [Option „"I don't ask questions."“]; `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) [Option „Say nothing. Wait.“]; `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) [Option „"No questions. I'm in."“]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Fell out of bed. Sure."“
  - „Pick up the cards that went under the bench.“ → Affection viktor +1 (Picked up the cards)
  - „Leave him to it.“
- Auswahl
  - „"I'm sorry. I should have been there."“ → Affection viktor -1 (Stood me up at the gorge)
  - „Say nothing.“ → Affection viktor -2 (Stood me up at the gorge)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_wrist_seen
- +umb_viktor_wrist
- Haltung tomi→viktor +1 (Paid up without complaint)
- Rowan erfährt viktor_x_sprained_wrist („In the second week he turned up with his left wrist strapped and said he fell out of bed;…“)
- Notiz viktor: „Turned up in the second week with his left wrist strapped; says he fell out of bed. Lost …“

**Figuren (Anzahl Redezeilen):** viktor (5), ed (1), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_wrist_seen` → Logik in 57-arc1-rope.js
- `umb_viktor_wrist` → `sleep` (täglich, „Schlafen und Aufwachen“), `umb_lore_hint` (Tag 10, „Viktors Bett ist wieder leer“), `umb_lore10_bell` (Tag 10, „Lore, zweite Woche: Rowan deckt Viktor“), `umb_invite` (Tag 10–26, „Thursday. Dusk. The falls.“), `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“), Logik in 57-arc1-rope.js
<!-- GEN:END -->
