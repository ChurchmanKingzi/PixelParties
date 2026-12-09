---
id: inya_gid_bday
title: Inyas Geburtstag
day: 18
time: "16:00"
block: 
strand: side
duty: optional
thread: romance
covers: [inya_gid_bday]
status: neu
---

# Inyas Geburtstag

## Kurzfassung
Auf Inyas Route flieht Inya vor ihrem Geburtstag über den Quad. Gideon gratuliert ihr laut: „Registrars keep such interesting files.“ Rowan kann sagen, der Geburtstag gehöre zu ihm, und Inya lädt ihn zum Kuchen um sieben in Mamas Küche ein.

## Festgelegt
- Tag 18, 16:00–18:30, Quad, nur mit Inya-Route, einmal.
- Fakt `inya_x_birthday`. Wahl (`vars.inya_gid_b`): „She's with me“ (Inya +2) oder sie selbst antworten lassen (+1).
- Flag `inya_gid_bday_done`.

## Ton
Gestört-festlich; Inya stachlig, Gideon samtig-unangenehm.

## Offene Fäden
- Die Kuchenszene um sieben ist `inya_bday_cake`, der Abend danach `inya_bday_walk` (beide 55i-inya-pippa.js); sie lesen `inya_gid_bday_done` (eingeladen, aber nicht gekommen: Inya −1 auf dem Boardwalk).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~373 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_gid_bday` — 55g-victims-weave2.js:332 · ~373 Wörter

**Auslöser:**
- Ereignis `pp_inya_gid_bday` → `inya_gid_bday`, Tag 18 16:00–18:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Happy birthday."“ → Affection inya +1 (Said it anyway, once)
  - „Walk beside her and say nothing at all about it.“ → Affection inya +1 (Didn't say it)
  - „"Who told Mama?"“
- Auswahl
  - „"Read something else, Pryce."“ → Haltung gideon→rowan -1 (Told me what to read)
  - „"Happy birthday from me too. Mine's not on a file."“
  - „Let her answer him.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_x_birthday („Her birthday is on day 18, the third Thursday; she cannot stand having it said at her, an…“)
- lernt gideon kennen (Gideon Pryce) — wenn !(s.flags || {})["met_" + id]
- Affection inya +2 (Took my birthday back off him) — wenn V(s).inya_gid_b === "mine"
- Affection inya +1 (Let me answer him) — wenn V(s).inya_gid_b === "quiet"
- rowan bezeugen gideon_x_measures_inya („Whenever he passes Miss Bell he stops long enough to say something co…“)
- Haltung inya→gideon -1 (Read my birthday off a file and said so)
- Notiz inya: „Fled her own birthday across the Quad with Rowan. Gideon wished her many happy returns: h…“
- Notiz gideon: „Wished Miss Bell many happy returns on the Quad. He had the date from a registrar's file,…“
- +inya_gid_bday_done

**Figuren (Anzahl Redezeilen):** inya (10), gideon (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_gid_bday_done` → `cup_roster` (Tag 19, „KABOOM, Inya“), Logik in 55g-victims-weave2.js, Logik in 55i-inya-pippa.js
<!-- GEN:END -->
