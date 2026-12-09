---
id: answer_rana
title: Rana nennt ihr Deck
day: 1
time: "08:00"
block: Fähre (Brücke)
strand: character
duty: optional
covers: [answer_rana]
status: ok
---

# Rana nennt ihr Deck

## Kurzfassung
Unterszene von `meet_rana`: Fragt Rowan Rana vorsichtig, was sie spielt („I'm not asking for a game“), nennt sie widerwillig Debug Mode. Rowan zählt die Cybugs und die ungewöhnliche Auffüll-Linie über Troop Annihilation auf, und Rana ist für drei, vier Sekunden schnell, genau und nach vorn gebeugt, bevor sie es merkt. Dann fragt sie zurück, was er spielt.

## Festgelegt
- Läuft nur, solange Rowan Ranas Deck noch nicht kennt; danach kennt er es (`deck_known_rana`, `rana_deck_talk`). Auslöser: `ferry_rana` (Wiederkehr), `deck_rana`, `chat_rana` – auf der Fähre oder an Land.
- Ranas Deck: „Debug Mode“ – verdeckte Karten, „They each wait for one thing you do.“ Cybug LOCUST kopiert, was man an den eigenen Hero hängt; LADYBUG annulliert eine Ability; ANTS bestraft Schaden, der nicht tötet; dazu Bee, Centipede, Rhinoceros, Scarab; Bakhm trifft für jede ausgelöste Surprise, bezahlt durch Löschen des passenden Artifacts; Troop Annihilation füllt nach.
- Laut Rana laufen die Leute am häufigsten in ANTS, dann in LADYBUG.
- Auf jedem Pfad: Rowan liest ihr die Liste vor („Nobody plays it like that“), Rana erfährt `rowan_x_reads_decks` („You read the names. Nobody reads the names.“), Rowan weiß `rana_4` (ihr Cybug-Build ist ganz ihr eigener).
- Antwortet Rowan „Storm. Online, mostly.“, weiß Rana Rowans Deck und `rowan_x_plays_online` („Storm's a ladder deck.“). Sonst vertröstet er sie („Ask me again on the island“ an Bord / „across a table“ an Land): „I wasn't asking.“
- Endet mit Ranas „Whatever.“ (ihre seltene Eigenheit, `rana_habit`).

## Ton
Kurz, karg, fast lautlos; die Wärme liegt im Moment, in dem Ranas Abwehr beim Kartenbau für Sekunden wegfällt. Rana trägt die Szene, Rowan spricht leise und genau.

## Offene Fäden
- Rana weiß, dass Rowan Decks auswendig liest – Anknüpfung für spätere Gespräche über Builds und Linien.
- Rowans Deck bleibt bei der Ausweichantwort für Rana offen („Ask me again …“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~255 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `answer_rana` — 37-bridge.js:781 · ~255 Wörter

**Auslöser:**
- aufgerufen von `ferry_rana` in `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- aufgerufen von `chat_rana` in `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)
- aufgerufen von `deck_rana` in `meet_rana` (Tag 1, „Rana auf der Eisentreppe“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `deck_known_rana` ← `cup_practice` (Tag 16, „Practice Night“) [Option „Sit at the end of the bench. Say nothing.“]; `cup_practice` (Tag 16, „Practice Night“)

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
