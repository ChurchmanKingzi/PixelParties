---
id: meet_tobias
title: Tobias und die silberne Deckbox
day: 1
time: "08:00"
block: Fähre (Deck)
strand: character
duty: optional
covers: [ferry_tobias, chat_tobias_ferry, chal_tobias]
status: ok
---

# Tobias und die silberne Deckbox

## Kurzfassung
Auf der mittleren Bank des Vordecks sitzt ein schwarzhaariger Junge mit gebrochener Nase, Hände in den Taschen, neben einer silbernen Deckbox, die nicht ihm gehört – ein Junge mit blauem Kragen hat sie liegen lassen. Als der Besitzer zurückkommt und vor Tobias' Augen den Inhalt nachzählt, sieht Rowan, wie Tobias das wegsteckt. Im Gespräch geht es um seine Nase, Saltgate, seine eine Reisetasche und den Jungen im schwarzen Mantel; auf der Insel kann Rowan ihn vor den Placements herausfordern.

## Festgelegt
- Tobias (`met_tobias`, `tobias_ferry_met`, Nachname bleibt ungenannt): schwarzes Haar, zweimal gebrochene Nase, grauer Hoodie unter rotem Blazer (Competitive Play) mit schlichtem Kragen (Commons), Hände fast immer in den Taschen; spricht knappe Saltgate-Mundart („ain't“, „you was“, „cheers“, „skint“; britisch wie Maisie, aber nie wie sie). Er schätzt den Wert von Dingen auf einen Blick (`tobias_habit`: „Plate, that. Not solid. Forty quid“).
- Er erwartet, verdächtigt zu werden (`tobias_x_expects_suspicion`), und wahrt Fundsachen, ohne sie anzufassen; der Blaukragen zählt nach, Tobias sagt nur „All there, is it?“ (`tobias_2`). Er weiß, dass Rowan keinen Blazer hat.
- Gespräch (`chat_tobias_ferry`): Erste gebrochene Nase von Dean im kirchlichen Boxclub, die zweite „never had a ring round it“ – „Ask me at Christmas“ (`tobias_x_nose_broken_twice`, `tobias_x_church_boxing`). Er kommt aus Saltgate, einer Mühlenstadt (`tobias_x_from_saltgate`, `tobias_said_saltgate`), und besitzt nur eine Reisetasche (`tobias_x_one_holdall`); Mitleid mag er nicht. Rowan erzählt vom Waschsalon seiner Tante (`rowan_x_aunt_dee`, `tobias_knows_laundromat`): „Her name over the door … keep it that way.“
- Hat Rowan mit Sammy gesprochen: Tobias hält den Jungen im Mantel für den Mutigsten an Deck (`tobias_x_respects_sammy`) und will nicht, dass man es ihm sagt.
- Nathan gafft seine Nase an (Tobias mag Nathan weniger); Baylee entschuldigt sich für Nathan.
- Herausforderung (`chal_tobias`, Verandastufe Bungalow 6, vor den Placements): Um Geld spielt er „auf der Reihe“ nicht, nur mit dem Tower (`tobias_x_no_money_row`); höchstens um einen Gefallen ohne Zahl dran. Gewinnt Rowan die Wette, schuldet Tobias ihm einen Gefallen (`tobias_owes_favor`), verliert er, schuldet Rowan einen (`rowan_owes_tobias`). Schnelle Hände beim Mischen (`tobias_x_fast_hands`).

## Ton
Wortkarg, trocken, aufmerksam; Tobias' Würde und Stolz tragen die Szene, die leise Kränkung durch den Blaukragen bleibt ungesagt stehen. Humor nur als knapper, fast unsichtbarer Atemzug durch die Nase.

## Offene Fäden
- Die zweite gebrochene Nase („Ask me at Christmas“).
- Ggf. offene Gefallen zwischen Rowan und Tobias aus der Herausforderung.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1393 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_tobias` — 38-rows.js:1123 · ~614 Wörter
- `chat_tobias_ferry` — 38-rows.js:1229 · ~480 Wörter
- `chal_tobias` — 46-isle-challenge.js:182 · ~299 Wörter

**Auslöser:**
- Platz `ferry_deck` (tobias) → `ferry_tobias`
- aufgerufen von `chat_row_b6` in `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_tobias` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn $placement_r2 === id]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_tobias]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +4
- `wager_isle_tobias` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `ferry_tobias` Auswahl [wenn nicht met_tobias]
  - „"And you've been guarding it ever since."“ → Affection tobias +1 (Saw what he was doing)
  - „"Why not take it back to him?"“ → Rowan erfährt tobias_x_expects_suspicion („He knows how rich students see a bungalow boy holding their silver, and plans around it.“)
  - „"Somebody could walk off with that."“ → Rowan erfährt tobias_1 („He has a way of looking a room over that makes people check their pockets.“); Affection tobias +1 (Looked at him first)
- `ferry_tobias` Auswahl [wenn nicht met_tobias]
  - „"He counted them. In front of you."“ → Rowan erfährt tobias_x_expects_suspicion („He knows how rich students see a bungalow boy holding their silver, and plans around it.“); Affection tobias +2 (Saw the insult)
  - „"You could have said something."“ → Affection tobias +1 (Wanted better for him)
  - „Say nothing. Sit down where the box was.“ → Affection tobias +2 (Sat and said nothing)
- `ferry_tobias` Auswahl [wenn nicht met_tobias]
  - „"A deck and a phone with a cracked screen."“ → Affection tobias +2 (Straight answer)
  - „"Nothing. I checked before I left."“ → Affection tobias +2 (Nothing to hide)
- `ferry_tobias` Auswahl [wenn met_tobias]
  - „Sit down.“ (nur wenn !chat_tobias_ferry_done)
  - „"Anybody else leave their silver lying about?"“ (nur wenn chat_tobias_ferry_done) → Rowan erfährt tobias_x_minds_lost_property („He keeps an eye on things people leave lying about and coughs when the owner walks past.“)
  - „"Another time."“
- `chat_tobias_ferry` Auswahl [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_tobias_fer…]
  - „"Do you still box?"“ → Rowan erfährt tobias_like_5 („Boxing, done properly“); Affection tobias +2 (Asked about the boxing)
  - „"What happened the second time?"“ → Rowan erfährt tobias_like_1 („Straight dealing“); Affection tobias +1 (Took no for an answer)
- `chat_tobias_ferry` Auswahl [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_tobias_fer…]
  - „"I've heard of mills."“
  - „"What's it like?"“
- `chat_tobias_ferry` Auswahl [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_tobias_fer…]
  - „"Is it a good holdall?"“ → Affection tobias +2 (No pity, one joke)
  - „"Then this had better not go wrong."“ → Affection tobias +1 (Took it seriously)
  - „"That's grim. I'm really sorry."“ → Affection tobias -1 (Pitied him)
- `chat_tobias_ferry` Auswahl [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_tobias_fer…]
  - „"You should tell him that."“
  - „"He thinks you're terrifying."“
- `chat_tobias_ferry` Auswahl [über ferry_tobias › wenn nicht met_tobias › wenn !(chat_tobias_ferry_1 && chat_tobias_fer…]
  - „"The nose. Do I ask?"“ (nur wenn !chat_tobias_ferry_1) → Rowan erfährt tobias_x_nose_broken_twice („His nose has been broken twice: once fairly, in a boxing ring, and once not in a ring.“), tobias_x_church_boxing („He learned to box at a church boxing club.“); Notiz tobias: „His nose has been broken twice; he learn…
  - „"Where's the accent from? I can't place it."“ (nur wenn !chat_tobias_ferry_2) → Rowan erfährt tobias_x_from_saltgate („He comes from Saltgate, a wet brick mill town nobody has heard of.“); +tobias_said_saltgate; tobias erfährt von Rowan rowan_x_aunt_dee („He was raised by his Aunt Dee above her laundromat.“); +tobias_knows_laundromat; Ro…
  - „"The boy in the black coat says you looked at him and he checked his pockets."“ (nur wenn chat_sammy_ferry_3 && !chat_tobias_ferry_3) → Rowan erfährt tobias_1 („He has a way of looking a room over that makes people check their pockets.“); Rowan erfährt tobias_x_respects_sammy („He thinks Sammy, skint and spending all he had on turning up as somebody, is the bravest …“); Haltung tobias→sammy +…
  - „"I'll leave you the bench."“
- `chal_tobias` Auswahl [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780]
  - „"Ten a side?"“ (nur wenn WAGER_EV(a, s) && WAGER_EV(b, s))
  - „"Loser owes the other a favor."“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…) → Rowan erfährt tobias_habit („pricing an object aloud as he looks at it“)
  - „"Nothing. Just the game."“ → Rowan erfährt tobias_x_no_money_row („He will not play the Commons for money; the Tower, he says, he would happily take a week …“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tobias_habit („pricing an object aloud as he looks at it“) — wenn nicht met_tobias (`ferry_tobias`)
- tobias erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_tobias (`ferry_tobias`)
- lernt tobias kennen (Tobias) — wenn nicht met_tobias (`ferry_tobias`)
- +tobias_ferry_met — wenn nicht met_tobias (`ferry_tobias`)
- Rowan erfährt tobias_2 („He is unfailingly decent to anyone poor, small or picked on, and has never taken so much …“) — wenn nicht met_tobias (`ferry_tobias`)
- Haltung tobias→nathan -1 (Gawped at his broken nose) — wenn nicht met_tobias › wenn follow_nathan (`ferry_tobias`)
- Haltung tobias→baylee +1 (Apologized for Nathan) — wenn nicht met_tobias › wenn follow_baylee (`ferry_tobias`)
- $ferry_talked += 1 — wenn nicht met_tobias (`ferry_tobias`)
- +chat_tobias_ferry_done — über ferry_tobias › wenn nicht met_tobias › wenn nicht !(chat_tobias_ferry_1 && chat_tobias_ferry_2) || (chat… (`chat_tobias_ferry`)
- Rowan erfährt tobias_x_fast_hands („He deals with a speed that has nothing to do with card games.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- +tobias_owes_favor — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- +wager_isle_tobias_won — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- +wager_isle_tobias_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- Affection tobias +1 (Played him straight) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- Notiz tobias: „Lost a game to you for a favor, and owes you one: nothing with a number on it.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- Notiz tobias: „Won't play the Commons for money, only for a spare card of his own; says he would only ta…“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- +rowan_owes_tobias — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- +wager_isle_tobias_lost — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- Affection tobias +1 (Didn't sulk) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- Notiz tobias: „Won a favor off you on the porch step: something you would do anyway, for a mate.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- +chal_tobias_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_tobias`)
- Rowan erfährt tobias_x_dorm („He lives in Bungalow 6 in the Commons, with Sammy and Dmitri.“) — wenn !!s.flags[P + "_done"] (`chal_tobias`)
- +chal_tobias_no — wenn !!s.flags[P + "_done"] (`chal_tobias`)

**Figuren (Anzahl Redezeilen):** tobias (58), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tobias_ferry_met` → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `tobias_said_saltgate` → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“), Freetime tobias, Logik in 42-truth-or-dare.js, Logik in 93-talk-g2.js
- `tobias_owes_favor` → Freetime tobias
- `rowan_owes_tobias` → Freetime tobias
<!-- GEN:END -->
