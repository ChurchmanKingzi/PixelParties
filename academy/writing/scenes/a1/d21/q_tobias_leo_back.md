---
id: q_tobias_leo_back
title: Keeley IX – LEO in Filzstift
day: 21-92
time: 
block: Hafen oder Main Street
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_leo_back]
status: neu
---

# Keeley IX – LEO in Filzstift

## Kurzfassung
Tobias bringt Leo sein Deck lose zurück (gestohlen war nur der Inhalt); Leo zählt es in seine Box, die Murmel kommt obendrauf. Er will sofort spielen, kann King Trex aber nicht beschwören. Kennt Rowan Baylees Deck, holt er Baylee, der Leo wortlos eine Gigantisaur Triceras gibt. Optional ein Spiel ohne Einsatz.

## Festgelegt
- Ab dem Tag nach der Übergabe: Gespräch mit Leo (talkMood) oder Ereignis am Hafen/Main Street, wo Leo steht; Tobias kommt dazu.
- Duell `q_tobias_leo` ohne Einsatz, Deck `leo_trex` (mit Triceras) oder Leos eigenes.
- Baylee sagt kein Wort (QUESTS.md „wortlos“), tippt nur auf den Nackenschild der Karte.
- `baylee_x_q_gave_leo`. Verpasst (H+8): erledigt ohne Rowan.

## Ton
Kinderjubel, Baylee wortkarg und genau.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~434 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_leo_back` — 71-q-tobias.js:818 · ~434 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_leo` → `q_tobias_leo_back` 10:00–18:30
- aufgerufen von `talkw_leo_day2` in Freetime leo
- aufgerufen von `talkw_home_leo_day2` in Freetime home

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_tobias_form` ← `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“)
- `q_tobias_leo_pryor` ← `q_tobias_form` (Tag 22–93, „Keeley XI – Ein Schlüssel in der Tasche“)
- weiß `baylee_4` („He knows the real dinosaur behind every Gigantisaur card and what the…“) ← `meet_baylee` (Tag 1, „Baylee – Gespräche an der Reling und im Bungalow“) [Option „"How long have you been playing, Baylee?"“ › wenn !chat_bayle…]; Freetime baylee [wenn nicht !!s.flags[k] › Option „"How did the dinosaurs do?"“]
- weiß `baylee_deck` („Plays Big Stomp! (Gigantisaurs).“) ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn $placement_r3 === id]; `meet_baylee` (Tag 1, „Baylee – Gespräche an der Reling und im Bungalow“) [wenn nicht flag_baylee_chat › wenn nicht s.location==="ferry_lounge"]; `meet_baylee` (Tag 1, „Baylee – Gespräche an der Reling und im Bungalow“) [Option „"What do you run, Baylee? Only if you feel like saying."“ › w…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Hang on. I know somebody." Go and fetch Baylee.“ (nur wenn (KNOWS(s, "baylee_deck") || KNOWS(s, "baylee_4")) && UP("baylee")(s)) → +q_tobias_baylee; Affection baylee +1 (Fetched him for it); Affection leo +2 (Brought Baylee)
  - „"Next time."“
- Auswahl
  - „Play Leo. No stakes.“ → +q_tobias_leo_duel
  - „"Another day. Go and show your dad."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_tobias_leo_back
- set q_tobias_leo_t
- Affection leo +3 (Got his deck back)
- Affection luz +2 (Got his deck back)
- Notiz leo: „Got his deck back, counted it into the box with LEO on it, and his blue marble too.“
- Notiz leo: „Baylee gave him a Gigantisaur Triceras without a word, so his King Trex can come out.“ — wenn !!(s.flags || {})[k]
- Rowan erfährt baylee_x_q_gave_leo („He gave Leo a Gigantisaur Triceras without a word, so Leo's King Trex can come out.“) — wenn !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** leo (6), luz (3), tobias (2), baylee (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
