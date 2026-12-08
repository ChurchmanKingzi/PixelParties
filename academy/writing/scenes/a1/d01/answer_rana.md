---
id: answer_rana
title: TODO
day: 1
time: "08:00"
block: 
strand: spine
duty: optional
covers: [answer_rana]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~255 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `answer_rana` — 37-bridge.js:781 · ~255 Wörter

**Auslöser:**
- aufgerufen von `ferry_rana` in `meet_rana` (Tag 1)
- aufgerufen von `deck_rana` in `meet_rana` (Tag 1)
- aufgerufen von `chat_rana` in `meet_rana` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Say what you know about the deck, quietly.“ → rana erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“); Rowan erfährt rana_4 („Her Cybug list is entirely her own build and nobody on the ladder runs it the same way.“); Affect…
  - „"It sounds interesting to me. Which one do people walk into most?"“ → rana erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“); Rowan erfährt rana_4 („Her Cybug list is entirely her own build and nobody on the ladder runs it the same way.“); Affect…
- Auswahl
  - „"Storm. Online, mostly."“ → rana erfährt von Rowan rowan_deck („Plays Gather That Storm!.“), rowan_x_plays_online („He knows most decks from playing against them online, never from across a real table.“)
  - „"Ask me again across a table."“ (nur wenn !ABOARD(s))
  - „"Ask me again on the island."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Affection rana +1 (Asked, and didn't push)
- Rowan erfährt rana_habit („a muttered 'whatever' to close a subject she cares about“)
- +rana_deck_talk
- kennt Deck von rana

**Figuren (Anzahl Redezeilen):** rana (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `rana_4` („Her Cybug list is entirely her own build and nobody on the ladder run…“) → Freetime rana
<!-- GEN:END -->
