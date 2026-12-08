---
id: umb_invite
title: Thursday. Dusk. The falls.
day: 10-26
time: 
block: Bewegung II „Rope“
strand: main
duty: skippable
thread: umbra
covers: [umb_invite]
status: ok
---

# Thursday. Dusk. The falls.

## Kurzfassung
Sobald Viktor Rowan vertraut, bleibt er neben ihm stehen wie vor einer Aussicht und nennt einen Tag: Dämmerung, die Fälle, der Felssims über dem Wasser. An Tag 10 passiert das an Eds Blowhole (Expedition Nr. 1), sonst abends in den Commons.

## Festgelegt
- Voraussetzung `viktor_trust`, noch keine Einladung, Tagebuch noch nicht gesehen, kein `viktor_cut_off`. Tag 10 15:00–16:45 an den Gezeitentümpeln, sonst abends 18:30–22:30 in den Commons (nicht an Mulligan-Samstagen).
- Blowhole (Tag 10): Ed erklärt Tomi, Trixie und dem Meer das Blasloch; beim dritten Mal macht der Fels WHOOM und durchnässt alle, die dort stehen, wo Ed sie hingestellt hat; Viktor steht genau woanders und bleibt trocken.
- Viktors Begründung: nach Deckung "Ed says you covered. Twice. Once in order."; nach der Ruinennacht "You held the lamp."; sonst "You keep quiet well."
- "<Tag>. Dusk. The falls. … The ledge over the water. You know it." → `umb_journal_invite`, `vars.umb_journal_day` (nächster Tag; im Handgelenk-Fall frühestens Tag 20; nie Tag 13/20).
- Viktor trägt im Handgelenk-Fall den Arm an die Brust gedrückt.

## Ton
Ein Satz, so beiläufig wie eine Gezeitenangabe; die Bedeutung liegt im Ritual.

## Offene Fäden
- `umb_journal`; verpasst: `umb_journal_nudge`.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~161 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_invite` — 57-arc1-rope.js:677 · ~161 Wörter

**Auslöser:**
- Ereignis `umb_invite` → `umb_invite`, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_covered_viktor` ← `umb_lore10_bell` (Tag 10, „Lore, zweite Woche: Rowan deckt Viktor“) [Option „"He's walking the ruins field for your class, Professor."“ › …]; `umb_lore10_bell` (Tag 10, „Lore, zweite Woche: Rowan deckt Viktor“) [Option „"Infirmary, Professor. His wrist."“ › wenn !!umb_viktor_wrist…]
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `umb_ruins_night` ← `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“)
- `umb_viktor_wrist` ← `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_journal_invite
- Notiz viktor: „Asked Rowan to the ledge over Tarleinn's Falls at dusk.“

**Figuren (Anzahl Redezeilen):** viktor (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_journal_invite` → Logik in 57-arc1-rope.js
<!-- GEN:END -->
