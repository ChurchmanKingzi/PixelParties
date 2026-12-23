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
Jessica löst ihre versprochene schriftliche Einladung ein: Eine gravierte Karte liegt in Bungalow 7 und lädt Rowan für Donnerstag (Tag 4), 16:00, auf die Spectral Terrace. Dort Tee, ein Duell ohne Einsatz („Not beautifully. Well.“) und danach ein kurzes Gespräch.

## Festgelegt
- `jessica_card` (Tag 2–4): die Karte, Flag `jessica_card_got`; Termin im Kalender.
- `jessica_tea` (Tag 4, 16:00): pünktlich +1, zu spät −1; Flag `jessica_tea_done`. Ashtons Gruß bzw. seine Wette „beautifully“ wird überbracht.
- Nach dem Spiel eine Wahl: warum schriftlich („Something said on a lawn belongs to everybody who was on the lawn“; kennt Rowan den Brief an Ashton: „Beginnings in writing. Once, an end.“), wer sonst dort sitzt (`jessica_x_rarely_invited`; „A coat, quite often“, sie lacht), oder Rowan gießt ihr ein (Tante Dees Kessel im Waschsalon; Jessica weiß `rowan_x_laundromat_work`). Je +1.
- `jessica_tea_cold`: nicht gekommen → zweite Karte „I drank both cups.“
- Anrede konstant „Mr. Vance“.

## Ton
Förmlich, still, elitär; Wärme nur in der Pünktlichkeit.

## Offene Fäden
- „I shall send another card“; Jessicas Gruß an Tante Dee, falls Rowan schreibt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~581 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `jessica_card` — 46-isle-challenge.js:712 · ~93 Wörter
- `jessica_tea` — 46-isle-challenge.js:726 · ~432 Wörter
- `jessica_tea_cold` — 46-isle-challenge.js:776 · ~56 Wörter

**Auslöser:**
- Ereignis `ev_jessica_card` → `jessica_card`
- Ereignis `ev_jessica_tea` → `jessica_tea`, Tag 4 15:45–17:15
- Ereignis `ev_jessica_tea_cold` → `jessica_tea_cold`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `jessica_x_ended_by_letter` („She says she ended it with Ashton, by letter.“) ← `meet_jessica` (Tag 1, „Jessica und die drei Schatullen“) [wenn nicht met_jessica]

**Entscheidungen des Spielers:**
- `jessica_tea` Auswahl
  - „"Why in writing? You could have just told me."“ → Affection jessica +1 (Asked about the card); Notiz jessica: „Why she invites in writing: 'Something said on a lawn belongs to everybody who was on the…“
  - „"Who usually sits here?"“ → Rowan erfährt jessica_x_rarely_invited („She plans outings for other people but is hardly ever invited on one.“); Affection jessica +1 (Asked about the chair)
  - „Pick up the pot and fill her cup.“ → jessica erfährt von Rowan rowan_x_laundromat_work („He folds sheets at his Aunt Dee's laundromat.“); Affection jessica +1 (Poured the tea properly)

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

**Figuren (Anzahl Redezeilen):** jessica (12)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `jessica_card_got` → `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“), Logik in 46-isle-challenge.js
- `jessica_tea_done` → Logik in 46-isle-challenge.js
<!-- GEN:END -->
