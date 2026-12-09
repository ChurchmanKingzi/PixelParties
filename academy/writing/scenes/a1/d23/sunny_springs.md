---
id: sunny_springs
title: Cliff Path und Hot Springs
day: 23-25
time: "16:00"
block: 
strand: side
duty: optional
thread: romance
covers: [sunny_springs]
status: neu
---

# Cliff Path und Hot Springs

## Kurzfassung
Lauf auf dem Cliff Path mit aufgeschürftem Knie, dann die Hot Springs: ihre Beine auf seinem Schoß, höchstens ein Kuss. Rowan zählt sie zurück: „Two. You forgot yourself.“

## Festgelegt
- Schritt 6, 16:00–17:15, nicht an Tag 23; an Tag 25 vor Cas' Feier.
- Abschluss des Sunny-Bogens in Akt 1; Tag 26 bleibt frei.
- Nur bei Route Sunny (`STORY.romance.route(s) === "sunny"`), höchstens ein Schritt pro Tag, spätestens Tag 25.

## Ton
Erschöpft, warm, albern; der leise Schluss gehört Rowan.

## Offene Fäden
- Läuft das Nachtschwimmen spät (Tag 23–25), bleiben spätere Schritte für Akt 2 übrig. Gewollt (Spielgestalter): Der Übergang Akt 1/2 ist fließend, Akt 2 wird erst nach einer Weile furchterregend; die übrigen Schritte laufen in den ersten Tagen von Akt 2 unverändert leicht nach.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~606 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sunny_springs` — 42c-sunny-route.js:587 · ~606 Wörter

**Auslöser:**
- Ereignis `pp_sunny_springs` → `sunny_springs` 16:00–17:15
- Ereignis `pp_sunny_springs_ind` → `sunny_springs` 12:30–14:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"You're on."“ → Affection sunny +1 (Raced me)
  - „"Head start?"“
  - „"Can we walk it?"“
- Auswahl
  - „"What's the rest of it?"“ → Affection sunny +1 (Asked about the rest)
  - „Kiss her.“ → Affection sunny +1 (Kissed me)
  - „Lean back, and say nothing.“
- Auswahl
  - „"Count me as often as you like."“ → $sunny_cling += 1
  - „"Two. You forgot yourself."“ → Affection sunny +1 (Counted me)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- $sunny_step = 5
- Notiz sunny: „Raced Rowan along the cliff path to the hot springs; he grazed a knee and she patched it.…“

**Figuren (Anzahl Redezeilen):** sunny (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
