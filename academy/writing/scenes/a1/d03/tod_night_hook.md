---
id: tod_night_hook
title: Truth-or-Dare-Abend (Auslöser)
day: 3
time: "21:45"
block: Nacht
strand: side
duty: mandatory
thread: romance
covers: [tod_night_hook]
status: ok
---

# Truth-or-Dare-Abend (Auslöser)

## Kurzfassung
Technischer Auslöser für den Truth-or-Dare-Abend an Tag 3 ab 21:45: Ist Rowan nicht in den Commons, geht er mit Fionas Karte in der Tasche zurück; dann folgt `tod_night` und danach der Schlaf.

## Festgelegt
- Pflicht an Tag 3 ab 21:45 (Ereignis `pp_tod_night`), sofern nicht `tod_attended` oder `tod_skipped`; auch `sleep` leitet an Tag 3 vor 21:45 hierher um.
- Ohne Einladung zuerst `tod_invite_found`.
- „A quarter to ten. Fiona's black-edged card is still in your pocket, and it has begun to feel heavier.“
- Ruft `tod_night`, danach `sleep`, wenn `tod_attended`.

## Ton
Keine eigene Erzählung außer der Überleitungszeile; leise Erwartung.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~26 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tod_night_hook` — 45-days.js:186 · ~26 Wörter

**Auslöser:**
- Ereignis `pp_tod_night` → `tod_night_hook` 21:45–23:59
- Platz `bonfire_pit` (fiona) → `tod_night_hook`
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `tod_attended` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_invited` ← `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); `tod_invite_found` (Tag 3, „Fiona findet Rowan doch noch“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
