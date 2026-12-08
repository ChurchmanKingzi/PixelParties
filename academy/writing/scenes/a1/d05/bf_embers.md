---
id: bf_embers
title: TODO
day: 5
time: "22:10"
block: 
strand: spine
duty: mandatory
covers: [bf_embers]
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

**Code-Szenen** (1, zusammen ~399 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_embers` — 52-bonfire.js:479 · ~399 Wörter

**Auslöser:**
- Ereignis `bf_embers` → `bf_embers`, Tag 5 22:10–22:45
- aufgerufen von `bf_round` in `bf_round` (Tag 5)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5) [Option „Go down after all.“]
- `bf_freya_invite` ← `bf_dance` (Tag 5) [Option „"Yes. After the embers."“]; `bf_dance` (Tag 5) [Option „"After the embers, then."“]
- `date_after_done` ← `date_after` (Tag 5)

**Entscheidungen des Spielers:**
- Auswahl
  - „Go up the row with Freya.“ (nur wenn !!(s.flags || {})[k])
  - „Help Hedda and Trixie get Freya home.“ (nur wenn !(s.flags || {})[k]) → rowan, hedda, trixie bezeugen rowan_x_walked_freya („After the Bonfire Mixer he helped Hedda and Trixie get Freya home to …“), trixie_x_water_for_freya („After the Bonfire Mixer she left Freya a glass of water and a note wi…“); Rowan erfährt freya_x_bonfire_s…
  - „Help Tobias rake the ash over the embers.“ → Affection tobias +1 (Raked the ash with me); Affection odalys +1 (Helped put the fire to bed)
  - „Sit with the boy under the blanket and watch the last of it.“ → Affection dmitri +1 (Sat with me at the embers)
  - „Go back to bungalow 7.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** dmitri (1), freya (1), odalys (1), tobias (1), trixie (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_walked_freya` → `ff_late` (Tag 12)
<!-- GEN:END -->
