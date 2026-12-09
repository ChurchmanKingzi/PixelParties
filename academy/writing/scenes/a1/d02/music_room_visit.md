---
id: music_room_visit
title: Der Musikraum
day: 2-26
time: 
block: Campus
strand: side
duty: optional
thread: music-room
covers: [music_room_visit]
status: ok
---

# Der Musikraum

## Kurzfassung
Hinter der rechten Bühnengasse des Little Theater findet Rowan den Übungsraum: Klavier, eine Wand nummerierter Gitarren, ein Cello, das Ausleihbuch. Er setzt sich kurz ans Klavier, probiert den einen Akkord, den er kann, oder lässt die Instrumente in Ruhe.

## Festgelegt
- Stelle „The music room“ (campus_east__4, 15/3), immer da, an keinen Tag und keine Uhrzeit gebunden; wiederholbar. Beim ersten Mal ausführliche Beschreibung, danach Kurzfassung. Setzt `music_room_seen`.
- Tür: „PRACTICE ROOM — PLEASE KNOCK“, darunter mit Bleistift „NOBODY WILL ANSWER“. Raum: Geruch nach Kolophonium und altem Teppich, ein Klavier mit drei klebenden Tasten, Gitarren an Haken mit weißen Nummern, ein „schlafendes“ Cello, Geigenkästen im Regal.
- Ausleihbuch (Ehrensystem): „TAKE WHAT YOU NEED. WRITE YOUR NAME. BRING IT BACK TUNED.“, darunter „WE KNOW WHO YOU ARE.“ An Tag 5 steht ganz unten Eds Eintrag: „GUITAR NO. 6 — ED VENTURE — FOR THE BONFIRE!!! — WILL BRING IT BACK TUNED (PROBABLY).“ Ab Tag 6 daneben in Kupferstich-Schrift: „Returned. Retuned. J.M.“ (Jessica Montclair, laut Kopfkommentar). Vor Tag 5 steht dazu nichts.
- Wahl ohne Flag: Klavier (10 Minuten), Gitarre Nr. 2 mit Palmen-Aufkleber und Rowans einzigem Akkord („a question nobody has asked yet“; Gedanke „Ed knows three. Maybe I'll ask him.“ nur, wenn Rowan Eds drei Akkorde kennt (`ed_9`, Bonfire `bf_dance`), sonst „One chord. Somebody on this island must know two.“) oder leise wieder gehen.
- Rowan kann ungefähr einen Akkord. Laut Kopfkommentar soll hier später Rowans Gitarre herkommen.

## Ton
Still, staubig, freundlich: ein Ort zum Durchatmen. Kein Gegenüber, nur der Raum und kleine Spuren anderer.

## Offene Fäden
- Rowans eigene Gitarre (für später geplant).
- Eigenes Hintergrundbild fehlt noch (Theaterbild als Ersatz).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~275 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `music_room_visit` — 52c-music-room.js:11 · ~275 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `ed_9` („He signed Guitar No. 6 out of the music room for the Bonfire Mixer an…“) ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)

**Entscheidungen des Spielers:**
- Auswahl
  - „Sit at the piano for a minute.“
  - „Take a guitar down and try a chord.“
  - „Leave the instruments in peace.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +music_room_seen

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
