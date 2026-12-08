---
id: meet_hedda
title: TODO
day: 1
time: "08:00"
block: 
strand: character
duty: optional
covers: [ferry_hedda, chat_hedda_ferry, chal_hedda]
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

**Code-Szenen** (3, zusammen ~1859 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_hedda` — 37-bridge.js:1273 · ~793 Wörter
- `chat_hedda_ferry` — 37-bridge.js:1404 · ~734 Wörter
- `chal_hedda` — 46-isle-challenge.js:13 · ~332 Wörter

**Auslöser:**
- Platz `ferry_stern` (hedda) → `ferry_hedda`
- aufgerufen von `chat_row_b2` in `row_b2` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `hedda_signed` ← `row_b2` (Tag 1) [Option „Stay with Hedda and her banner.“ › wenn !chat_hedda_done › Op…]
- `met_hedda` ← `row_b2` (Tag 1); `placement_r2` (Tag 1); `placement_r3` (Tag 1); `supper_call` (Tag 1); +5
- `hedda_sausage_joke` ← `row_b2` (Tag 1) [Option „"Is the sausage a witness, or a defendant?"“]

**Entscheidungen des Spielers:**
- `ferry_hedda` Auswahl
  - „"What would I be signing?"“ → Affection hedda +1 (Asked to read it first)
  - „"I'll sign anything that gets me past."“ → Rowan erfährt hedda_like_1 („Signing the petition and meaning it“); Affection hedda -1 (Offered an empty signature)
  - „"Is it for something, or against something?"“
- `ferry_hedda` Auswahl [Option „"'Legibly.' Who decides what counts as legible?"“]
  - „"Then I'd better."“ → hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +3 (Argued, then signed)
  - „"Let me see what's in the pot first. Then I'll know what I'm asking for."“ → Affection hedda +2 (Disagreed honestly)
- `ferry_hedda` Auswahl
  - „Take the pen and sign it.“ → Rowan erfährt hedda_like_1 („Signing the petition and meaning it“); hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +3 (Signed and meant it)
  - „"'Legibly.' Who decides what counts as legible?"“ → Rowan erfährt hedda_like_2 („Honest disagreement that stays in the room“)
  - „"I don't sign things on my first morning anywhere. Ask me when I've eaten there."“ → Affection hedda +1 (Said no straight)
- `ferry_hedda` Auswahl
  - „"Toast, mostly. Whatever's cheap and still there at midnight."“ → hedda erfährt von Rowan rowan_x_eats_cheap („He lives mostly on toast and whatever is cheap and still there at midnight.“); Affection hedda +1 (Gave a straight answer)
  - „"Meat, sometimes. I'd rather you heard it from me."“ → hedda erfährt von Rowan rowan_x_eats_meat („He eats meat sometimes.“); Affection hedda +2 (Told her to her face)
  - „"Is that part of the petition?"“
- `ferry_hedda` Auswahl
  - „"Give me the pen. I've thought about it."“ (nur wenn !hedda_signed) → hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +2 (Came back to sign)
  - „"Have you got a minute that isn't for the petition?"“ (nur wenn !chat_hedda_ferry_done)
  - „"Good luck with the rest of the ship."“
- `chat_hedda_ferry` Auswahl [Option „Her eyes keep going up, past your shoulder. Ask what's up there.“ › wenn !chat_he…]
  - „"You counted them? From the harbor?"“
  - „"Which one's your favorite?"“ → Rowan erfährt hedda_8 („She cries at injured animals, privately and furiously.“)
- `chat_hedda_ferry` Auswahl [Option „"That's a lot of shelter for one pot of lavender."“ › wenn !chat_hedda_ferry_2]
  - „"It looks as if it believes you."“ → Affection hedda +2 (Kind about the lavender)
  - „"A Commons bungalow. Is that a good fourth windowsill?"“ → Affection hedda +1 (Thought about the plant)
- `chat_hedda_ferry` Auswahl [Option „"That's a lot of shelter for one pot of lavender."“ › wenn !chat_hedda_ferry_2]
  - „"A spider plant, at the laundromat where I work. It was there before me. I just didn't stop."“ → hedda erfährt von Rowan rowan_x_laundromat_work („He folds sheets at his Aunt Dee's laundromat.“)
  - „"No. I've never had anywhere to put it."“ → hedda erfährt von Rowan rowan_x_no_place_own („He has never had a place of his own to keep anything in.“)
- `chat_hedda_ferry` Auswahl [Option „"Who's been the hardest to get onto that list?"“ › wenn !chat_hedda_ferry_3]
  - „"And the ones who said no?"“ → Rowan erfährt hedda_x_no_page („She keeps a separate page of everybody who said no, so that she can go back to them.“); Affection hedda +1 (Asked about the noes)
  - „"You've spoken to more people this morning than I have all year."“ → Affection hedda +2 (Asked about her, not the cause)
- `chat_hedda_ferry` Auswahl
  - „Her eyes keep going up, past your shoulder. Ask what's up there.“ (nur wenn !chat_hedda_ferry_1) → Rowan erfährt hedda_5 („She counts the birds on the island every morning and keeps the figures in a notebook.“); Rowan erfährt hedda_like_6 („Being asked about the birds“); Affection hedda +2 (Asked about the gulls); +chat_hedda_ferry_1; Notiz hedda: „Counts …
  - „"That's a lot of shelter for one pot of lavender."“ (nur wenn !chat_hedda_ferry_2) → Rowan erfährt hedda_x_lavender („She carries a pot of lavender that has been moved across three windowsills, and has promi…“); +chat_hedda_ferry_2; Notiz hedda: „Has carried one pot of lavender across three windowsills. She has promised it the island …“
  - „"Who's been the hardest to get onto that list?"“ (nur wenn !chat_hedda_ferry_3) → Rowan erfährt teobalt_x_signed_hedda („He signed Hedda's petition only after telling her that her margins were uneven and ruling…“); Rowan erfährt freya_x_signed_petition („She signed Hedda's petition from under her book, and likes Hedda for not stopping.“); …
  - „"I'll let you get on. There's a ship to collect."“ → Rowan erfährt hedda_habit („reaching for the megaphone when she is already perfectly audible“)
- `chal_hedda` Auswahl
  - „"Deal. If I lose, I sign."“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…)
  - „"I'd rather sign because I've read it than because I lost."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- hedda erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) (`ferry_hedda`)
- Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“), hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in each dish: 'Ask wha…“) (`ferry_hedda`)
- lernt hedda kennen (Hedda Njord) (`ferry_hedda`)
- Rowan erfährt hedda_2 („She eats nothing from an animal and regards people who do as morally lost, at least until…“) (`ferry_hedda`)
- nathan, baylee bezeugen hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in…“) — wenn follow_nathan (`ferry_hedda`)
- Haltung hedda→nathan -1 (Signed her petition twice) — wenn follow_nathan (`ferry_hedda`)
- $ferry_talked += 1 (`ferry_hedda`)
- Notiz hedda: „Collecting signatures on the ferry: every kitchen on the island should post what is in th…“ (`ferry_hedda`)
- +chat_hedda_ferry_done (`chat_hedda_ferry`)
- +chal_hedda_no (`chal_hedda`)
- Rowan erfährt hedda_like_1 („Signing the petition and meaning it“) (`chal_hedda`)
- Rowan erfährt hedda_6 („Her deck is a forest that defends itself, and she will not add a card she thinks is cruel.“), hedda_like_3 („Care for an animal, shown not announced“) — Sieg (`chal_hedda`)
- Affection hedda +1 (Played her straight) — Sieg (`chal_hedda`)
- Notiz hedda: „Lost a game to you on the island, before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_hedda`)
- Rowan erfährt hedda_6 („Her deck is a forest that defends itself, and she will not add a card she thinks is cruel.“), hedda_like_3 („Care for an animal, shown not announced“) — Niederlage (`chal_hedda`)
- Affection hedda +1 (Took the forest seriously) — Niederlage (`chal_hedda`)
- Notiz hedda: „Beat you in a game on the island, before the placements.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_hedda`)
- +chal_hedda_done (`chal_hedda`)
- Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“) (`chal_hedda`)
- Rowan erfährt hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in each dish: 'Ask wha…“) — wenn !KNOWS_PETITION(s) (`chal_hedda`)
- +hedda_bet_lost — Sieg (`chal_hedda`)
- Notiz hedda: „Lost a game to you for your signature, and promised to stop asking until supper.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_hedda`)
- +hedda_signed — Niederlage (`chal_hedda`)
- +hedda_signed_bet — Niederlage (`chal_hedda`)
- hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“) — Niederlage (`chal_hedda`)
- Notiz hedda: „Played you for your signature on her petition, and won it.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_hedda`)

**Figuren (Anzahl Redezeilen):** hedda (67), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `hedda_4` („She starts a new petition roughly every week and actually collects th…“) → Freetime teobalt
- `hedda_signed` → `row_b2` (Tag 1), `ferry_arrival` (Tag 1), `tod_night` (Tag 3), Freetime hedda, Logik in 37-bridge.js, Logik in 42-truth-or-dare.js, +1
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- weiß `hedda_5` („She counts the birds on the island every morning and keeps the figure…“) → Freetime hedda
- `hedda_signed_bet` → `row_b2` (Tag 1), Logik in 37-bridge.js
<!-- GEN:END -->
