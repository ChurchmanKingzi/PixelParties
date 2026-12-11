---
id: q_inya_hay
title: Under the Bunk – Heu von Hattie
day: 10-63
time: 
block: Mulligan Fields
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_hay]
status: neu
---

# Under the Bunk – Heu von Hattie

## Kurzfassung
Gesprächsoption bei Hattie in Mulligan Fields (Stufe 2–3): „Hay? For a RABBIT?“ Sie hat zwei Scheunen Heu und kein einziges Kaninchen, schreit Pecksniff an und lässt Rowan einen Futtersack füllen, den er zurückbringen soll.

## Festgelegt
- Flag `q_inya_hay`, Fakt `hattie_x_hay_sack`. Ohne Hatties Heu zählt ab der zweiten Fütterung keine als gut (halbe Ration).
- Mama weiß später davon („walks to the Tuttle farm and back for hay, like a donkey“).

## Ton
Hattie laut und kurz angebunden, Großbuchstaben für die Krähe.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~98 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_hay` — 71-q-inya.js:394 · ~98 Wörter

**Auslöser:**
- aufgerufen von `talkw_hattie_day2` in Freetime hattie
- aufgerufen von `talkw_home_hattie_day2` in Freetime home

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_inya_hay
- Rowan erfährt hattie_x_hay_sack („She has two barns of hay at Mulligan Fields and not one rabbit on the place; she'll let y…“)
- Affection hattie +1 (Asked nicely for hay)

**Figuren (Anzahl Redezeilen):** hattie (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_inya_hay` → `q_inya_dusk` (Tag 10–70, „Under the Bunk III – Die Fütterungen in der Dämmerung“), `q_inya_leg` (Tag 12–75, „Under the Bunk IV – Das Bein, und Mama Odalys“), Logik in 71-q-inya.js
<!-- GEN:END -->
