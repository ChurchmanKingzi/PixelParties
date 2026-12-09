---
id: sunny_notes
title: Zettel an Bungalow 7
day: 21-25
time: "12:30"
block: 
strand: side
duty: optional
thread: romance
covers: [sunny_notes]
status: neu
---

# Zettel an Bungalow 7

## Kurzfassung
Vier Zettel von Sunny an der Tür von Bungalow 7 („Not worried. Counting.“, eine große Eins). Nathan liest sie alle vor und legt eine ROMANCE-Seite an.

## Festgelegt
- Schritt 2, 12:30–18:30 in den Commons.
- Das Anhängliche als Komödie mit Nathan als Drittem.
- Nur bei Route Sunny (`STORY.romance.route(s) === "sunny"`), höchstens ein Schritt pro Tag, spätestens Tag 25.

## Ton
Komödie; Nathan laut und begeistert.

## Offene Fäden
- Läuft das Nachtschwimmen spät (Tag 23–25), bleiben spätere Schritte für Akt 2 übrig.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~388 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sunny_notes` — 42c-sunny-route.js:332 · ~388 Wörter

**Auslöser:**
- Ereignis `pp_sunny_notes` → `sunny_notes` 12:30–18:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"It's a lifeguard thing. She counts people."“
  - „Say nothing. Go slightly red.“
- Auswahl
  - „Take the notes down and keep them.“ → $sunny_cling += 1; Affection sunny +1 (Kept my notes)
  - „"One note's plenty. I'll find you; I know where the pool is."“ → $sunny_cling += -1; Affection sunny +1 (Said it kindly)
  - „"Four by lunchtime. What happens by supper?"“ → Affection sunny +1 (Teased me back)
  - „"Do you ever give anybody a minute off?"“ → $sunny_cling += -1; Affection sunny -1 (Snapped at me)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Notiz sunny: „Left four notes on the door of bungalow 7 in a single morning ('Not worried. Counting.'),…“

**Figuren (Anzahl Redezeilen):** sunny (6), nathan (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
