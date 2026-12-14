---
id: jessica_tea
title: Tee mit Jessica auf der Spectral Terrace
day: 2-5
time: "16:00"
block: 
strand: side
duty: optional
thread: jessica
covers: [jessica_card, jessica_tea, jessica_tea_cold]
status: neu
---

# Tee mit Jessica auf der Spectral Terrace

## Kurzfassung
Jessica löst ihre versprochene schriftliche Einladung ein: Eine gravierte Karte liegt in Bungalow 7 und lädt Rowan für Donnerstag (Tag 4), 16:00, auf die Spectral Terrace. Dort Tee und ein Duell ohne Einsatz; „Not beautifully. Well.“

## Festgelegt
- `jessica_card` (Tag 2–4): die Karte, Flag `jessica_card_got`; Termin im Kalender.
- `jessica_tea` (Tag 4, 16:00): pünktlich +1, zu spät −1; Flag `jessica_tea_done`. Ashtons Gruß bzw. seine Wette „beautifully“ wird überbracht.
- `jessica_tea_cold`: nicht gekommen → zweite Karte „I drank both cups.“
- Anrede konstant „Mr. Vance“.

## Ton
Förmlich, still, elitär; Wärme nur in der Pünktlichkeit.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~325 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `jessica_card` — 46-isle-challenge.js:711 · ~93 Wörter
- `jessica_tea` — 46-isle-challenge.js:725 · ~176 Wörter
- `jessica_tea_cold` — 46-isle-challenge.js:749 · ~56 Wörter

**Auslöser:**
- Ereignis `ev_jessica_card` → `jessica_card`
- Ereignis `ev_jessica_tea` → `jessica_tea`, Tag 4 15:45–17:15
- Ereignis `ev_jessica_tea_cold` → `jessica_tea_cold`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Notiz jessica: „Sent an engraved card under the door of bungalow 7: Thursday at four, the Spectral Terrac…“ (`jessica_card`)
- +jessica_card_got (`jessica_card`)
- Affection jessica +1 (Came to tea on time) — wenn s.minutes <= 970 (`jessica_tea`)
- Affection jessica -1 (Came late to tea) — wenn s.minutes > 970 (`jessica_tea`)
- Affection jessica +1 (Played her well) — Sieg (`jessica_tea`)
- Notiz jessica: „Lost to you over tea on the Spectral Terrace, at the time she had set in writing. 'Not be…“ — Sieg (`jessica_tea`)
- Affection jessica +1 (Played to win, not to be watched) — Niederlage (`jessica_tea`)
- Notiz jessica: „Beat you over tea on the Spectral Terrace, at the time she had set in writing, and poured…“ — Niederlage (`jessica_tea`)
- +jessica_tea_done (`jessica_tea`)
- Affection jessica -1 (Didn't come to tea) (`jessica_tea_cold`)
- Notiz jessica: „Waited on the Spectral Terrace with tea and a deck at the time she had set in writing; yo…“ (`jessica_tea_cold`)

**Figuren (Anzahl Redezeilen):** jessica (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `jessica_card_got` → `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“), Logik in 46-isle-challenge.js
- `jessica_tea_done` → Logik in 46-isle-challenge.js
<!-- GEN:END -->
