---
id: sunny_hold
title: Zu viel
day: 23-25
time: "11:00"
block: 
strand: side
duty: optional
thread: romance
covers: [sunny_hold]
status: neu
---

# Zu viel

## Kurzfassung
Es wird zu viel: Sunny ist überall. Rowan spricht es an; sie sagt „I don't do ‚later‘“ und deutet an, warum sie festhält. Danach neue Regeln: morgens und abends zählen, dazwischen „allowed out of my sight“.

## Festgelegt
- Schritt 4, 11:00–19:30 in den Commons, mit Nathan; liest `sunny_cling`.
- Ihr Geheimnis (Labrum, die Spiele) wird nur angedeutet; Fakt `sunny_x_no_later`.
- Nur bei Route Sunny (`STORY.romance.route(s) === "sunny"`), höchstens ein Schritt pro Tag, spätestens Tag 25.

## Ton
Ehrlich und zart, ohne Drama; Sunny ohne Grinsen, kurz.

## Offene Fäden
- Läuft das Nachtschwimmen spät (Tag 23–25), bleiben spätere Schritte für Akt 2 übrig.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~631 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sunny_hold` — 42c-sunny-route.js:461 · ~631 Wörter

**Auslöser:**
- Ereignis `pp_sunny_hold` → `sunny_hold` 11:00–19:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `sunny_x_shoulder` („Her shoulder went at seventeen: a torn labrum, two surgeries, and her…“) ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht !!(chat_sunny_1 && chat_sunny_2 && chat_sunny_3 && chat_su…]; `q_sunny_start` (Tag 9–66, „Forty Seconds I – Nass beim Frühstück“) [wenn !KNOWS(s, "sunny_x_shoulder")]

**Entscheidungen des Spielers:**
- Auswahl
  - „"It's a lot, Sunny. I'd like a bit of the day to myself."“ → Affection sunny +1 (Said it straight)
  - „Say nothing. Wait and see whether she says it first.“
  - „"I like it when you turn up."“ → $sunny_cling += 1
  - „"Nathan's right. Haven't you got a pool to sit on?"“ → Affection sunny -1 (Shoved me off)
- Auswahl
  - „Stay with her, and don't try to fix it.“ → Affection sunny +2 (Stayed and didn't fix it)
  - „"Hold on, then. Just not so hard. I'm at the pool most mornings."“ → Affection sunny +2 (Gave me a real deal)
  - „"Tell me the long story whenever you want."“ → Affection sunny +1 (Didn't push)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sunny_x_no_later („She doesn't do 'later': if she has something good, she holds on to it now, because things…“)
- $sunny_step = 3
- Notiz sunny: „Told Rowan why she holds on so tight: she doesn't do 'later'. Things have gone before, fr…“

**Figuren (Anzahl Redezeilen):** sunny (15), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
