---
id: date_after
title: Nach dem Feuer mit dem Date (Verteiler)
day: 5
time: "22:10"
block: Bonfire Mixer
strand: side
duty: branch
thread: romance
covers: [date_after]
status: ok
---

# Nach dem Feuer mit dem Date (Verteiler)

## Kurzfassung
Reiner Verteiler ohne eigenen Text: Aus `bf_embers` heraus spielt er das „Danach“ der Partnerin, mit der Rowan beim Mixer ist.

## Festgelegt
- Wird von `bf_embers` aufgerufen, wenn eine Route besteht, `bf_dance` gelaufen ist und `date_after_done` fehlt. Setzt `date_after_done`.
- Ruft je nach `romance_route` `date_after_inya`, `date_after_pippa`, `date_after_marit` oder `date_after_fiona` auf; deren Inhalt steht auf den Karten `date_inya`, `date_pippa`, `date_marit` und `date_fiona`.

## Ton
Kein eigener Text.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~0 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `date_after` — 52b-mixer-dance.js:403 · ~0 Wörter

**Auslöser:**
- aufgerufen von `bf_embers` in `bf_embers` (Tag 5, „Glut“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +date_after_done

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `date_after_done` → `bf_embers` (Tag 5, „Glut“), `mn_pippa` (Tag 11, „Neben Pippa im Kino“)
<!-- GEN:END -->
