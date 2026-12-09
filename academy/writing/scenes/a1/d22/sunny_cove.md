---
id: sunny_cove
title: "Driftwood Cove: Baylee schwimmt, zweite Tauchstunde"
day: 22-25
time: "16:45"
block: 
strand: side
duty: optional
thread: romance
covers: [sunny_cove]
status: neu
---

# Driftwood Cove: Baylee schwimmt, zweite Tauchstunde

## Kurzfassung
Baylee schwimmt zwölf Sekunden allein (Bibel `sunny_e2`). Danach zweite Tauchstunde: Druckausgleich und Flossen, auf fünf Meter. Rowan holt sich einen Sonnenbrand.

## Festgelegt
- Schritt 3, 16:45–18:15, nicht an Tag 23; „Not today“ verschiebt auf den nächsten Tag.
- Sonnenbrand ist erlaubt (keine bleibenden Folgen).
- Freddie (engste Person) taucht an der Boje auf (Vorstellung, falls noch kein `met_freddie`), wird Rowans „buddy“ („Nobody dives alone. Not even you.“) und zeigt vom Sand aus Fische; Sunny zählt sie nach Rowans erstem Tauchgang (mit `sunfred_count` „on a streak … till Thursday“). Freddie: „How long? No. Don't tell me. I've got a till.“, schwimmt ab. Setzt `rel_sunny_freddie`.
- Nur bei Route Sunny (`STORY.romance.route(s) === "sunny"`), höchstens ein Schritt pro Tag, spätestens Tag 25.

## Ton
Warm und stolz; Baylees Moment gehört ihm.

## Offene Fäden
- Läuft das Nachtschwimmen spät (Tag 23–25), bleiben spätere Schritte für Akt 2 übrig.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~855 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sunny_cove` — 42c-sunny-route.js:380 · ~855 Wörter

**Auslöser:**
- Ereignis `pp_sunny_cove` → `sunny_cove` 16:45–18:15, wiederholbar
- Ereignis `pp_sunny_cove_ind` → `sunny_cove` 12:30–14:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; +8

**Entscheidungen des Spielers:**
- Auswahl
  - „"Lead the way."“
  - „"Not today, Sunny."“
- Auswahl
  - „Hold his shoulders, and talk to him about nothing.“
  - „Lie back on the water beside him, so he can see how.“
- Auswahl
  - „Let her keep hold.“ → $sunny_cling += 1; Affection sunny +1 (Let me hold on)
  - „Tap her hand, gently, and go down on your own.“ → $sunny_cling += -1; Affection sunny +1 (Did it on his own)
  - „Grab her ankle back.“ → Affection sunny +1 (Played back)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sunny_like_7 („Kindness to Baylee“)
- Haltung baylee→rowan +1 (Held him up in the water)
- Affection sunny +2 (Helped with Baylee)
- lernt freddie kennen (Freddie Camara)
- Rowan erfährt sunny_x_counts_freddie („She has counted Freddie's dives since the ferry: every day before Mama's supper, in the C…“) — wenn !(s.scenesDone || {})[id]
- weiß von Beziehung sunny–freddie
- +rel_sunny_freddie
- $sunny_step = 2
- Notiz sunny: „Taught Rowan to equalize and dive with fins at Driftwood Cove, after Baylee floated on hi…“

**Figuren (Anzahl Redezeilen):** sunny (15), freddie (3), baylee (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
