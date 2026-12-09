---
id: ff_pit
title: Am kleinen Feuer der Commons
day: 12
time: "19:30"
block: First Friday
strand: character
duty: optional
thread: first-friday
covers: [ff_pit_freya, ff_pit_hedda, ff_pit_trixie]
status: ok
---

# Am kleinen Feuer der Commons

## Kurzfassung
Am gewöhnlichen Freitagsfeuer der Commons-Pit (19:30–20:25) stehen Freyas „Staff“: Freya hakt mit Heddas Klemmbrett Becher ab (und nennt, nüchtern, auf Nachfrage ihre Regel), Hedda zählt Köpfe, Trixie trägt Laternen und ein Glas für Rettungsbedürftiges.

## Festgelegt
- Freya (`ff_pit_freya`): noch nüchtern; Begrüßung je nach Stand (`freya_slept`/`freya_open_secret`, `freya_kissed`, `freya_declined`/`freya_friends`, Verandabesuche) — „This is the small fire. At half past eight I take everybody over the headland to the big one. Have you a cup?“ Mit Becher: „A real cup. From a ferry“; ohne: „Hedda, a mark. … There is a forfeit cup.“
- Freyas Regel (nur wenn Rowan `freya_7` weiß, noch nüchtern bis ca. 20:45): „Never the first time when I am drunk. And never with anyone who is. … I've kept it since I was fifteen.“ → `freya_x_the_rule`, Freya weiß `rowan_x_asked_the_rule`, +1, `ff_rule_asked`. Diese Frage geht auch an der Cove (`ff_arrive`, `ff_talks`), solange sie nüchtern ist.
- „Why a cup?“ → ohne Becher sei man kein Gast, „You're weather“, und Hedda verbietet Papier (`freya_x_northern_home`).
- Hedda (`ff_pit_hedda`): zählt vierzehn am Feuer, zweimal; zählt die Schwimmer hinaus und zurück, „the lifeguard is a guest tonight“; geht um halb elf ins Bett (`hedda_5`, `hedda_x_counts_twice`, `hedda_x_counts_cups`). Mitzählen → Hedda +1, `ff_counted`. „It's a party, Hedda.“ → „a statistic waiting to happen“ (`hedda_dislike_2`).
- Trixie (`ff_pit_trixie`): „Freya says I'm staff tonight. I'm in charge of light and water.“ Sie stellt vor jeder Party ein Glas Wasser an Freyas Koje (`trixie_x_minds_freya`). Laternen tragen → +1, `trixie_x_moth_nights`; „How are you, Trixie?“ → +1, `trixie_like_3` („Nobody asks the staff“).

## Ton
Vorabend-Wuseln, freundlich und geschäftig; Freya noch souverän-nüchtern, Hedda pedantisch-besorgt, Trixie hüpfend.

## Offene Fäden
- Heddas und Trixies Fürsorge für Freya (Wasserglas, Zählen) zahlt sich im Heimweg aus (`ff_late`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~672 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_pit_freya` — 55-first-friday.js:164 · ~374 Wörter
- `ff_pit_hedda` — 55-first-friday.js:192 · ~143 Wörter
- `ff_pit_trixie` — 55-first-friday.js:220 · ~155 Wörter

**Auslöser:**
- Platz `bonfire_pit` (freya) → `ff_pit_freya`
- Platz `bonfire_pit` (hedda) → `ff_pit_hedda`
- Platz `bonfire_pit` (trixie) → `ff_pit_trixie`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_cup` ← `ff_cup` (Tag 12, „Der Blechbecher“)
- `freya_declined` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]; `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“) [über bf_dance › Option „Find Freya.“ › wenn !(s.flags || {})[k] › wen…]
- `freya_ended` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_friends` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_kissed` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `freya_slept` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Yes."“]
- weiß `freya_7` („She has one rule she has never broken, and will tell you what it is i…“) ← Freetime freya [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day >= 13 && s.day <…]

**Entscheidungen des Spielers:**
- `ff_pit_freya` Auswahl
  - „"You said to ask about your rule. Before a party."“ (nur wenn KNOWS(s, "freya_7") && !RULE(s) && SOBER(s)) → Rowan erfährt freya_x_the_rule („Her one rule, never broken: never the first time when she is drunk, and never with anyone…“); freya erfährt von Rowan rowan_x_asked_the_rule („He asked Freya about her rule while she was sober, before her First Friday.“); Affe…
  - „"Why a cup?"“ → Rowan erfährt freya_x_northern_home („She comes from somewhere far north where snow always wins in the end.“)
  - „"See you over the headland."“
- `ff_pit_hedda` Auswahl
  - „"Want me to count with you?"“ → Affection hedda +1 (Offered to count the swimmers); +ff_counted
  - „"It's a party, Hedda."“ → Rowan erfährt hedda_dislike_2 („'It's just how things are'“)
  - „Leave her to her count.“
- `ff_pit_trixie` Auswahl
  - „Carry two of the lanterns.“ → Affection trixie +1 (Carried the lanterns); Rowan erfährt trixie_x_moth_nights („She holds moth nights: a sheet, a lamp behind it, and a census of whatever comes.“)
  - „"How are you, Trixie?"“ → Affection trixie +1 (Asked how she was); Rowan erfährt trixie_like_3 („Honest answers to 'how are you?'“)
  - „"See you over there."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_pit_seen_freya — wenn nicht !!ff_pit_seen_freya (`ff_pit_freya`)
- +ff_pit_seen_hedda — wenn nicht !!ff_pit_seen_hedda (`ff_pit_hedda`)
- Rowan erfährt hedda_x_counts_twice („She counts everything twice.“), hedda_x_counts_cups („At Freya's First Friday she counted the cups and every swimmer out and back, twice, and w…“) — wenn nicht !!ff_pit_seen_hedda (`ff_pit_hedda`)
- Rowan erfährt hedda_5 („She counts the birds on the island every morning and keeps the figures in a notebook.“) — wenn nicht !!ff_pit_seen_hedda (`ff_pit_hedda`)
- +ff_pit_seen_trixie — wenn nicht !!ff_pit_seen_trixie (`ff_pit_trixie`)
- Rowan erfährt trixie_x_minds_freya („She leaves a glass of water by Freya's bunk.“) — wenn nicht !!ff_pit_seen_trixie (`ff_pit_trixie`)

**Figuren (Anzahl Redezeilen):** freya (10), hedda (4), trixie (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) → `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“), `ff_dawn` (Tag 13, „Freya im Morgenwasser“)
- weiß `hedda_5` („She counts the birds on the island every morning and keeps the figure…“) → Freetime hedda
<!-- GEN:END -->
