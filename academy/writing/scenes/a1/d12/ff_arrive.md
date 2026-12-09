---
id: ff_arrive
title: Ankunft am Treibholzfeuer
day: 12
time: "20:25"
block: First Friday
strand: spine
duty: skippable
thread: first-friday
covers: [ff_arrive]
status: ok
---

# Ankunft am Treibholzfeuer

## Kurzfassung
An der Cove empfängt Freya jeden Gast „like a head of state“ und prüft den Becher; ohne Becher gibt es das Ziegen-Glas. Sie schenkt Aquavit ein, Rowan trinkt oder nimmt Wasser und kann, solange sie nüchtern ist, nach ihrer Regel fragen. Wer später kommt, platzt ins Schwimmen oder in die schon dünner werdende Party.

## Festgelegt
- Setzt `ff_arrived`, `ff_attended`; Rowan weiß `freya_x_first_friday`. Uhr frühestens 20:30. Freyas Verandaplatz ist an diesem Abend ab 20:25 leer.
- Die Cove: Pyramide aus gebleichten Stämmen, mannshoch; Funken, mehr Sterne als bekannt.
- Mit `ff_cup`: „Accepted. Enter.“ Freya +1. Ohne: Trixie überreicht ein Marmeladenglas mit schlecht gemalter weißer Ziege; Rowan ist der Erste damit; „There is a very long song about that goat.“ (`ff_jar`, `freya_x_sings_loud`).
- Begrüßungszeile je nach Freya-Stand (porch regular / Luftkuss / „My Vance!“ bei offenem Geheimnis / warmer Blick, den Hedda lesen kann / „My friend from the porch who says no and means it“). „Twelve days on the island and I am running its calendar.“ „Drink, or don't. Nobody asks twice.“
- Trinken → `ff_drinks` +1, `freya_x_aniseed_spirit` („licorice and bad decisions“). „Water for me, for now.“ → `ff_water` (gilt für den ganzen Abend), `freya_like_2`; Hedda füllt aus dem Krug.
- Regel-Frage wie an der Pit (nur mit `freya_7`, nüchtern bis ca. 20:45) → `freya_x_the_rule`, `ff_rule_asked`.
- Cas kennt alle Namen und korrigiert jeden. Erstes Mal, dass Rowan den Jahrgang ohne Uniform sieht.
- Spätere Fassungen: 21:15–21:39 „Late! Cup on the sand“ (Freya im Wasser); ab 22:15 „You missed the swimming and all my toasts. I'll do them again later. Louder.“

## Ton
Feierlich-übermütig, Freya als Gastgeberin mit Pomp; viel Licht, Lärm und Charme.

## Offene Fäden
- `ff_water` und `ff_drinks` steuern den späteren Abend (Toasts, Heimweg, `ff_rowan_drunk`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~597 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_arrive` — 55-first-friday.js:276 · ~597 Wörter

**Auslöser:**
- Ereignis `ff_enter` → `ff_arrive`, Tag 12 20:25–23:10
- aufgerufen von `ff_procession` in `ff_procession` (Tag 12, „Über die Landzunge“)
- aufgerufen von `ff_t_freya` in `ff_talks` (Tag 12, „Gespräche an der Cove“)
- aufgerufen von `ff_t_trixie` in `ff_talks` (Tag 12, „Gespräche an der Cove“)
- aufgerufen von `ff_t_hedda` in `ff_talks` (Tag 12, „Gespräche an der Cove“)
- aufgerufen von `ff_t_sunny` in `ff_talks` (Tag 12, „Gespräche an der Cove“)
- aufgerufen von `ff_t_saoirse` in `ff_talks` (Tag 12, „Gespräche an der Cove“)
- aufgerufen von `ff_t_cas` in `ff_talks` (Tag 12, „Gespräche an der Cove“)
- aufgerufen von `ff_t_sammy` in `ff_talks` (Tag 12, „Gespräche an der Cove“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_arrived` ← (Motor/Hülle oder nie gesetzt)
- `ff_attended` ← (Motor/Hülle oder nie gesetzt)
- `ff_cup` ← `ff_cup` (Tag 12, „Der Blechbecher“)
- `freya_declined` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [über bf_dance › Option „Find Freya.“ › wenn !(s.flags || {})[k] › wen…]
- `freya_ended` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_friends` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_kissed` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_open_secret` ← `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- weiß `freya_7` („She has one rule she has never broken, and will tell you what it is i…“) ← Freetime freya [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day >= 13 && s.day <…]

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht s.minutes >= 1335 › wenn nicht s.minutes >= 1275 && s.minutes < 1300]
  - „Drink.“ → $ff_drinks += 1; Rowan erfährt freya_x_aniseed_spirit („She drinks a clear aniseed spirit from home that tastes, she says, of licorice and bad de…“)
  - „"Water for me, for now."“ → Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“); +ff_water
- Auswahl [wenn nicht s.minutes >= 1335 › wenn nicht s.minutes >= 1275 && s.minutes < 1300 › wenn SO…]
  - „"You said to ask about your rule. Before a party."“ (nur wenn KNOWS(s, "freya_7") && !RULE(s) && SOBER(s)) → Rowan erfährt freya_x_the_rule („Her one rule, never broken: never the first time when she is drunk, and never with anyone…“); freya erfährt von Rowan rowan_x_asked_the_rule („He asked Freya about her rule while she was sober, before her First Friday.“); Affe…
  - „Go and find the fire.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt freya_x_first_friday („Twelve days into term she threw her First Friday at Driftwood Cove: a driftwood fire, a n…“)
- Affection freya +1 (Brought a cup) — wenn nicht s.minutes >= 1335 › wenn nicht s.minutes >= 1275 && s.minutes < 1300 › wenn !!ff_cup
- +ff_jar — wenn nicht s.minutes >= 1335 › wenn nicht s.minutes >= 1275 && s.minutes < 1300 › wenn !ff_cup
- Rowan erfährt freya_x_sings_loud („She sings loudly and without shyness, including a very long song from home about a fisher…“) — wenn nicht s.minutes >= 1335 › wenn nicht s.minutes >= 1275 && s.minutes < 1300 › wenn !ff_cup

**Figuren (Anzahl Redezeilen):** freya (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_water` → `ff_toasts` (Tag 12, „Freyas Toasts“), Logik in 55-first-friday.js
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) → `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“), `ff_dawn` (Tag 13, „Freya im Morgenwasser“)
<!-- GEN:END -->
