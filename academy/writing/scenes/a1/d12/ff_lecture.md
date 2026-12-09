---
id: ff_lecture
title: Freya eine Predigt halten
day: 12
time: 
block: First Friday
strand: side
duty: branch
thread: first-friday
covers: [ff_lecture]
status: ok
---

# Freya eine Predigt halten

## Kurzfassung
Sagt Rowan Freya, sie habe genug getrunken (an der Cove, bei den Toasts oder am Morgen danach), lacht sie herzlich, küsst ihn fest auf den Scheitel „like a grandmother“ – „Darling. No.“ – und lädt ihn danach nicht mehr ein.

## Festgelegt
- Setzt `ff_lectured` und `freya_no_invites` (Fehlschlag des Strangs: keine Einladungen mehr). Freya −2, Rowan weiß `freya_dislike_1` (Moralisieren); Freya weiß `rowan_x_ff_lectured`, Trixie und Hedda sind Zeugen.
- Aufrufe: `ff_t_freya` (ab 22:00), `ff_toasts` (nach dem dritten Toast), `ff_dawn` (zwei Stellen). Danach bieten die Toasts kein Belehren mehr an.

## Ton
Freya bleibt großzügig und lacht; die Abfuhr ist liebevoll und endgültig.

## Offene Fäden
- `freya_no_invites`: spätere Freya-Einladungen müssen das abfragen.
- Wird die Szene am Morgen (`ff_dawn`) aufgerufen, passt der Text („turns to someone else, still laughing“, Zeugen Trixie/Hedda) nicht zur Lage am leeren Strand – siehe Bericht.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~98 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_lecture` — 55-first-friday.js:353 · ~98 Wörter

**Auslöser:**
- aufgerufen von `ff_t_freya` in `ff_talks` (Tag 12, „Gespräche an der Cove“)
- aufgerufen von `ff_toasts` in `ff_toasts` (Tag 12, „Freyas Toasts“)
- aufgerufen von `ff_dawn` in `ff_dawn` (Tag 13, „Freya im Morgenwasser“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_dawn_done` ← `ff_dawn` (Tag 13, „Freya im Morgenwasser“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_lectured
- +freya_no_invites
- Affection freya -2 (Lectured her about drinking at her own party)
- Rowan erfährt freya_dislike_1 („Prudishness and moralizing“)
- freya erfährt von Rowan rowan_x_ff_lectured („He lectured Freya about her drinking.“)
- trixie, hedda bezeugen rowan_x_ff_lectured („He lectured Freya about her drinking.“) — wenn !ff_dawn_done

**Figuren (Anzahl Redezeilen):** freya (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_lectured` → `ff_talks` (Tag 12, „Gespräche an der Cove“), `ff_toasts` (Tag 12, „Freyas Toasts“), `ff_dawn` (Tag 13, „Freya im Morgenwasser“)
<!-- GEN:END -->
