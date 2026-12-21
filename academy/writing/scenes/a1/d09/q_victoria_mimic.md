---
id: q_victoria_mimic
title: The Whole Truth – Brant in der Lobby (rückwirkend)
day: 9-87
time: "18:00"
block: Abend / Rare Hall, Lobby
strand: side
duty: skippable
thread: quest-victoria
covers: [q_victoria_mimic]
status: neu
---

# The Whole Truth – Brant in der Lobby (rückwirkend)

## Kurzfassung
Abends in der Lobby der Rare Hall äfft Brant für zwei Zweitjährige Victorias Stimme nach und lacht einen Takt vor den anderen. Ist Victoria in der Lobby (abends ab 20:00), liest sie am Fenster im Stehen und blättert genau dann um, wann sie wollte; sonst ist sie nicht da, und Brant macht sie trotzdem nach. Rowan kann nicht sagen, ob sie es gehört hat.

## Festgelegt
- Läuft einmal beim Ansprechen Brants (erst nach `met_brant`), solange er abends in der Lobby steht (Tag ≥ 9, vor dem Start der Quest, `q_victoria_mimic_seen`).
- Brants Satz: „Relax. It's a joke. She doesn't even know it's a joke. That's the joke.“
- Rowan lernt hier nichts über Ophelias Liste; die Szene ist nur der sichtbare Vorlauf zum Clip.

## Ton
Beiläufig, unangenehm, kurz. Brant laut, Victoria still.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~198 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_victoria_mimic` — 71-q-victoria.js:203 · ~198 Wörter

**Auslöser:**
- aufgerufen von `talkw_brant_day2` in Freetime brant
- aufgerufen von `talkw_brant_day2@duel_terraces` in Freetime brant
- aufgerufen von `talkw_brant_day2@rare_lobby` in Freetime brant
- aufgerufen von `talkw_brant_classes` in Freetime brant
- aufgerufen von `talkw_brant_club_fair` in Freetime brant
- aufgerufen von `talkw_brant_town` in Freetime brant
- aufgerufen von `talkw_brant_week2` in Freetime brant
- aufgerufen von `talkw_brant_tod` in Freetime brant
- aufgerufen von `talkw_eve_brant_day2` in Freetime eve
- aufgerufen von `talkw_eve_brant_classes` in Freetime eve
- aufgerufen von `talkw_eve_brant_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_brant_town` in Freetime eve
- aufgerufen von `talkw_eve_brant_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_victoria_mimic_seen

**Figuren (Anzahl Redezeilen):** brant (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
