---
id: meet_trixie
title: Trixie und die Biene Belinda an der Reling
day: 1
time: "08:00"
block: Fähre (Heck)
strand: character
duty: optional
covers: [ferry_trixie, chat_trixie_ferry, chal_trixie]
status: ok
---

# Trixie und die Biene Belinda an der Reling

## Kurzfassung
Rowan will an der Steuerbordreling vorbei und wird von einem wippenden Mädchen gestoppt: Direkt unter seiner Hand läuft eine erschöpfte Honigbiene. Trixie Hollis nimmt die Biene Belinda auf den Finger, erklärt, dass sie ohne Land nicht nach Hause findet, und fragt Rowan, ob er traurig ist oder nur nachdenkt. Im Gespräch geht es um Stillhalten, ihr explodierendes Bienen-Deck und darum, ob Belinda auf einen Fremden läuft; auf der Insel kann Rowan sie vor den Placements auf den Verandastufen von Bungalow 2 herausfordern.

## Festgelegt
- Trixie Hollis (`met_trixie`): honigblonde Zöpfe, goldener Blazer (Game Design) offen über gelb-schwarz gestreiftem Shirt, grauer Kragen (Commons) mit Emaille-Biene; ständig auf den Zehen in Bewegung, nur der Finger mit der Biene ist reglos. Hasst es, wenn jemand nach Bienen schlägt (`trixie_dislike_1`).
- Belinda (`trixie_ferry_belinda`, `trixie_x_belinda`) kam im Hafen im Haar eines winzigen grünhaarigen Mädchens mit Blumen an Bord (Hedda, die davon nichts weiß); Trixie trägt sie, bis Land kommt, und will ihr dort „some people“ suchen.
- Trixie sieht, dass Rowan keinen Blazer hat; ihre Frage „Are you sad, or just thinking?“ (`trixie_8`). Antwortet Rowan ehrlich, kennt sie sein Lampenfieber (`rowan_x_stage_fright`) und vergleicht es mit einem neuen Stock, der einen einmal ansieht und dann weitermacht. Weicht er aus, merkt sie es sich (`trixie_dislike_4`): „I'll still want to know.“
- Gespräch (`chat_trixie_ferry`): In der Schule hieß es, sie könne nicht stillhalten; ihr Vater sagte „put a bee on her“ (`trixie_3`, `trixie_x_still_for_bees`). Sie fragt, ob sie „a lot“ ist; „You're a lot. I didn't say stop“ trifft sie tief (`trixie_like_9`), sonst bekommt Rowan eine Woche Bedenkzeit mit Belinda als Zeugin.
- Ihr Deck: Bienen, die explodieren („buzz, buzz, bang“, `trixie_deck`), sie entschuldigt sich bei jeder (`trixie_4`). Rowan verrät sein Deck: „Weather. Mostly bad.“ (`rowan_deck`).
- Lässt Rowan Belinda auf seinen Finger laufen (`trixie_held_belinda`), sieht Trixie seine zitternden Hände (`rowan_x_hands_shake`) – und das Zittern hört auf.
- Zum Schluss wendet sie sich mitten im Satz einer Motte am Rettungsring zu (`trixie_habit`) und lädt Rowan auf die Insel ein.
- Nathan will Belinda halten, Baylee sagt ihr guten Morgen (Trixie mag Baylee danach, beide kennen die Belinda-Geschichte), falls sie Rowan folgen.
- Herausforderung (`chal_trixie`, Verandastufen Bungalow 2, vor den Placements): Einsatz ist ihre glänzende Bomblebee; nach der Partie will sie Hedda beim zweiten Banner helfen (`trixie_x_helps_hedda_banners`) und vertröstet ein Rückspiel auf morgen.

## Ton
Atemlos, warm und herzlich-komisch; Trixie trägt die Szene mit ununterbrochener Bewegung, die an der Biene schlagartig still wird. Unter dem Quatsch liegt Ernst: Bienen allein „wear out“.

## Offene Fäden
- Belinda braucht an Land „some people“; Trixie will einen Bienenhotel-Platz (siehe `row_b2`).
- Wer „Just thinking“ sagt, schuldet ihr noch die andere Antwort.
- Bei „Ask me again in a week“ läuft eine Woche Frist, ob sie „a lot“ ist.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1498 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_trixie` — 37-bridge.js:1733 · ~774 Wörter
- `chat_trixie_ferry` — 37-bridge.js:1846 · ~529 Wörter
- `chal_trixie` — 46-isle-challenge.js:69 · ~195 Wörter

**Auslöser:**
- Platz `ferry_stern` (trixie) → `ferry_trixie`
- aufgerufen von `chat_row_b2` in `row_b2` (Tag 1, „Die Veranda von Bungalow 2“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_trixie` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]; +8

**Entscheidungen des Spielers:**
- `ferry_trixie` Auswahl [wenn nicht met_trixie]
  - „Freeze, with your hand in the air.“ → Rowan erfährt trixie_like_2 („Standing still for an insect“); Affection trixie +3 (Stood still for a bee)
  - „"Who's by my hand?"“ → Affection trixie +2 (Asked who, not what)
  - „Step back, fast.“
- `ferry_trixie` Auswahl [wenn nicht met_trixie]
  - „"What happens to a bee who can't get home?"“ → Affection trixie +2 (Asked the real question)
  - „"Then she's like everybody else on this boat. Nobody here knows anybody."“ → Affection trixie +2 (Counted the bee in)
  - „"Are there bees on the island?"“ → Affection trixie +1 (Thought about the bee)
- `ferry_trixie` Auswahl [wenn nicht met_trixie]
  - „"Tired. That's the third thing it does."“
  - „"A bit of both, honestly."“ → trixie erfährt von Rowan rowan_x_stage_fright („He dreads playing, or even walking, with a lot of people watching him.“); Affection trixie +3 (Answered her honestly)
  - „"Just thinking."“ → Rowan erfährt trixie_dislike_4 („People who say they are fine through their teeth“)
- `ferry_trixie` Auswahl [wenn met_trixie]
  - „"How are the two of you getting on?"“ (nur wenn !chat_trixie_ferry_done)
  - „"I'll come back when she's presentable."“
- `chat_trixie_ferry` Auswahl [über ferry_trixie › wenn nicht met_trixie › wenn nicht chat_trixie_ferry_1 && chat_trixie…]
  - „"You're a lot. I didn't say stop."“ → Rowan erfährt trixie_like_9 („Being told she is not too much“); Affection trixie +3 (Didn't say stop)
  - „"I've known you five minutes. Ask me again in a week."“ → Affection trixie +2 (Offered her a week)
- `chat_trixie_ferry` Auswahl [über ferry_trixie › wenn nicht met_trixie › wenn nicht chat_trixie_ferry_1 && chat_trixie…]
  - „"Exploding bees. What does Belinda make of that?"“
  - „"Do you feel bad when they go off?"“ → Rowan erfährt trixie_4 („Her deck is a swarm of bees that explode, and she apologizes to each one.“)
- `chat_trixie_ferry` Auswahl [über ferry_trixie › wenn nicht met_trixie › wenn nicht chat_trixie_ferry_1 && chat_trixie…]
  - „Hold perfectly still, and say nothing.“
  - „Ask Belinda, quietly, where she'd like to live.“
- `chat_trixie_ferry` Auswahl [über ferry_trixie › wenn nicht met_trixie › wenn nicht chat_trixie_ferry_1 && chat_trixie…]
  - „"Your feet haven't stopped since I got here. That finger hasn't moved once."“ (nur wenn !chat_trixie_ferry_1) → Rowan erfährt trixie_3 („She cannot sit still for the length of a lecture and has been moved to the aisle seat.“), trixie_x_still_for_bees („She cannot keep still, except with a bee on her; then she can stay still for an hour.“); +chat_trixie_ferry_1; Notiz t…
  - „"A real bee on your finger and an enamel one on your collar. Is the deck bees as well?"“ (nur wenn !chat_trixie_ferry_2) → Rowan erfährt trixie_deck („Plays Bzzz-BOOM (Bomblebees).“); trixie erfährt von Rowan rowan_deck („Plays Gather That Storm!.“); Affection trixie +2 (Asked about her bees); +chat_trixie_ferry_2; Notiz trixie: „Plays bees that blow up — "buzz, buzz, bang" — and…
  - „"Would she walk onto a stranger?"“ (nur wenn !chat_trixie_ferry_3) → trixie erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); +trixie_held_belinda; Affection trixie +3 (Held Belinda gently); +chat_trixie_ferry_3; Notiz trixie: „Let you hold Belinda. Your hand stopped…
  - „"I'll let the two of you get on."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt trixie_dislike_1 („Swatting“) — wenn nicht met_trixie (`ferry_trixie`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“) — wenn nicht met_trixie (`ferry_trixie`)
- lernt trixie kennen (Trixie Hollis) — wenn nicht met_trixie (`ferry_trixie`)
- +trixie_ferry_belinda — wenn nicht met_trixie (`ferry_trixie`)
- trixie erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_trixie (`ferry_trixie`)
- Rowan erfährt trixie_x_belinda („She adopted Belinda, a stowaway honeybee who rode aboard the ferry on Hedda's hair, and i…“) — wenn nicht met_trixie (`ferry_trixie`)
- Rowan erfährt trixie_8 („She asks blunt, kind questions about how people are feeling, and waits for the answer.“) — wenn nicht met_trixie (`ferry_trixie`)
- Haltung trixie→baylee +1 (Said good morning to Belinda) — wenn nicht met_trixie › wenn follow_baylee (`ferry_trixie`)
- nathan, baylee bezeugen trixie_x_belinda („She adopted Belinda, a stowaway honeybee who rode aboard the ferry on…“) — wenn nicht met_trixie › wenn follow_baylee (`ferry_trixie`)
- $ferry_talked += 1 — wenn nicht met_trixie (`ferry_trixie`)
- Notiz trixie: „Looking after a stowaway honeybee called Belinda until there is land.“ — wenn nicht met_trixie (`ferry_trixie`)
- +chat_trixie_ferry_done — über ferry_trixie › wenn nicht met_trixie › wenn chat_trixie_ferry_1 && chat_trixie_ferry_2 && chat_trixie_fe… (`chat_trixie_ferry`)
- Rowan erfährt trixie_habit („breaking off to greet a passing bee, moth or beetle“) — über ferry_trixie › wenn nicht met_trixie › wenn chat_trixie_ferry_1 && chat_trixie_ferry_2 && chat_trixie_fe… (`chat_trixie_ferry`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_trixie`)
- +wager_isle_trixie_won — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_trixie`)
- +wager_isle_trixie_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_trixie`)
- Affection trixie +2 (Played on the step) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_trixie`)
- Notiz trixie: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_trixie`)
- Rowan erfährt trixie_4 („Her deck is a swarm of bees that explode, and she apologizes to each one.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_trixie`)
- Affection trixie +1 (Good sport) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_trixie`)
- Notiz trixie: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_trixie`)
- +chal_trixie_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_trixie`)
- Rowan erfährt trixie_x_helps_hedda_banners („She helps Hedda paint the protest banners.“) — wenn !!s.flags[P + "_done"] (`chal_trixie`)
- +chal_trixie_no — wenn !!s.flags[P + "_done"] (`chal_trixie`)

**Figuren (Anzahl Redezeilen):** trixie (54), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `trixie_ferry_belinda` → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), Freetime trixie
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `chat_trixie_ferry_2` → `placement_r2` (Tag 1, „Placement Runde 2“), `placement_r3` (Tag 1, „Placement Runde 3“), Logik in 14-14-day1-commons.js
- `trixie_held_belinda` → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“)
<!-- GEN:END -->
