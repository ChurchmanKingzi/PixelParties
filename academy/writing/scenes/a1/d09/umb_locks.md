---
id: umb_locks
title: Die Schlösser auf dem Kamm
day: 9-26
time: "16:00"
block: Bewegung II „Rope“
strand: main
duty: optional
thread: umbra
covers: [umb_locks]
status: ok
---

# Die Schlösser auf dem Kamm

## Kurzfassung
An einem späteren Nachmittag geht Rowan mit Silas zu Umbra House. Im Leuchtturm sieht er den alten Eisenring mit den Schlüsseln des Hauses, darunter einen blanken Messingschlüssel mit Anhänger 9 und einen schwarzen Steinschlüssel; Silas stellt sich dazwischen. Oben ölt Silas Schloss und Kette, ohne das Haus anzusehen, und prüft Rowan mit zwei Fragen: das gerüttelte Schloss und „the boy in five, with the rope“.

## Festgelegt
- Nur nach `umb_lamp_done`, an einem späteren Tag 16–17 Uhr. Silas: "Ridge, then. Light's good till six."
- Im Leuchtturm an eigenem Haken: ein Eisenring mit einem Dutzend alter Schlüssel, dazu ein Messingschlüssel mit Papieranhänger 9, blank gegriffen, und ein kurzer schwarzer Steinschlüssel, quadratisch im Querschnitt. "Them's for the house on the ridge. … The crew's got the outside. The inside's locked, and the locks are mine." → `silas_x_key_nine`.
- Fragen: „What's the nine for?“ → "A room." · „And the black one?“ → "Found it." · nach dem Ring greifen → "No." `umb_reached_ring`, −1 · Ölkanne tragen und warten → +1 (Silas steckt den Ring in die Manteltasche).
- Am Haus: Gerüst leer (Trupp ab 15 Uhr fort), Dach gerade, Wände lotrecht, die Arbeiter schleifen statt zu reparieren, Vorhang oben noch zurückgebunden. Silas prüft das neue Stahltor und ölt dann auf dem guten Knie das alte schwarze Vorhängeschloss und jedes Kettenglied, "the way you'd see to a horse"; er sieht nie zum Haus hinauf. → `silas_x_oils_umbra_locks`.
- Mit `umb_rattled`: "Somebody had their hands on this gate a while back. Rattled it." – „That was me.“ → "Aye. … Don't." `umb_owned_rattle`, +1; „Not me.“ → `umb_lied_silas`, `umb_lied_silas_lock`, −1; Schweigen.
- Mit `umb_rope_held`: "The boy in five. With the rope. You go out with him?" – „Once.“ → +1; „No.“ (Lüge) → lange Stille, "Tell him the north ridge is rotten after dark." `umb_ridge_said`, `umb_lied_silas`, `umb_lied_silas_boy`, −1. Ohne Seil: „No.“ (wahr) oder „Ask him.“ ("I might."), dann "Tell him the north ridge is rotten after dark. Tell anybody." (`silas_7`).
- Silas weiß also, dass Viktor mit Seil nachts unterwegs ist.
- Ohne Lüge und ohne Griff zum Ring, an der Sternwarte: "You carry a can without asking what's in it. … I row out to Gull Rock some Sundays, when the sea's flat. Seals. There's room in the boat." → `umb_silas_rows` (Folge in `umb_boat`/`umb_islet`: ab Tag 20 sonntags 10:30–14:00 rudert Silas Rowan selbst nach Gull Rock).
- Setzt `umb_locks_done`. Notiz: Silas verwahrt die Umbra-Schlüssel getrennt vom Gürtelring am Haken im Leuchtturm.

## Ton
Wortkarge Vertrauensprobe unter freiem Himmel; Silas spricht in Wetter und Handgriffen. Der Steinschlüssel wird nicht erklärt und nicht betont.

## Offene Fäden
- Schlüssel 9 und Zimmer 9 (`umb_scullery`, `umb_door`).
- Der schwarze Steinschlüssel („Found it.“) – in Akt 1 ohne Auflösung; nicht als Torschlüssel deuten (die Bibel kennt keinen Ruin-Gate-Schlüssel).
- `umb_lied_silas` (mit `umb_lied_silas_lock` / `umb_lied_silas_boy`: welche Lüge Silas Rowan vorhält) und `umb_reached_ring` wirken in `umb_door`.
- Silas' Gull-Rock-Angebot (`umb_silas_rows`) wird in `umb_islet` eingelöst (Silas schweigt an der Hütte bei A.H.).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~731 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_locks` — 57-arc1-rope.js:574 · ~731 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_fence_seen` ← `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [wenn nicht !!(s.flags || {})[k]]
- `umb_rattled` ← `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [Option „Rattle the padlock.“ › wenn !(s.flags || {})[k]]
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"What's the nine for?"“
  - „"And the black one?"“
  - „Reach for the ring.“ → +umb_reached_ring; Affection silas -1 (Reached for the keys)
  - „Pick up the oil can and wait.“ → Affection silas +1 (Carried the can and didn't ask)
- Auswahl [wenn !!(s.flags || {})[k]]
  - „"That was me."“ → +umb_owned_rattle; Affection silas +1 (Owned up to the padlock)
  - „"Not me."“ → +umb_lied_silas; +umb_lied_silas_lock; Affection silas -1 (Lied about the padlock)
  - „Say nothing.“
- Auswahl [wenn !!(s.flags || {})[k]]
  - „"Once."“ → Affection silas +1 (Told me straight about the boy)
  - „"No."“ → +umb_ridge_said; +umb_lied_silas; +umb_lied_silas_boy; Affection silas -1 (Lied about the boy)
- Auswahl [wenn !(s.flags || {})[k]]
  - „"No."“
  - „"Ask him."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt silas_x_key_nine („On an old iron ring inside the lighthouse door he keeps the keys of Umbra House: one of b…“)
- Rowan erfährt silas_x_oils_umbra_locks („He oils the old Umbra House padlock and chain after the building crew has gone, without l…“)
- Rowan erfährt silas_7 („He will not go near the north ridge after dark and will not say why.“)
- +umb_silas_rows — wenn f.every(g => g(s))
- Notiz silas: „Rows out to Gull Rock some Sundays when the sea is flat, to see the seals; said there's r…“ — wenn f.every(g => g(s))
- +umb_locks_done
- Notiz silas: „Keeps the Umbra House keys on an old iron ring inside the lighthouse door, apart from the…“

**Figuren (Anzahl Redezeilen):** silas (15)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_reached_ring` → `umb_door` (Tag 25, „Die Tür von Zimmer 9“), Logik in 59-arc1-door.js
- `umb_lied_silas` → `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“), Logik in 59-arc1-door.js
- `umb_lied_silas_lock` → `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
- `umb_lied_silas_boy` → `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
- `umb_silas_rows` → `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“)
- `umb_locks_done` → Logik in 57-arc1-rope.js
<!-- GEN:END -->
