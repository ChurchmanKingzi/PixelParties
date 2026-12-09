---
id: meet_hedda
title: Heddas Petition auf dem Seitendeck
day: 1
time: "08:00"
block: Fähre (Heck)
strand: character
duty: optional
covers: [ferry_hedda, chat_hedda_ferry, chal_hedda]
status: ok
---

# Heddas Petition auf dem Seitendeck

## Kurzfassung
Auf dem schmalen Steuerbord-Seitendeck versperrt eine winzige Grünhaarige mit Blumenkranz, Megafon und Lavendeltopf Rowan den Weg und hält ihm ihre Petition hin: Jede Küche auf Caldera Key soll täglich aushängen, was im Topf ist. Rowan kann lesen und unterschreiben, streiten und mit Zusatz unterschreiben oder ablehnen; im Gespräch erzählt Hedda von ihren Möwen, ihrem Lavendel und der Seite für die Neins. Auf der Insel kann er sie vor den Placements auf der Veranda von Bungalow 2 herausfordern, ohne Unterschrift als Wette um seinen Namen.

## Festgelegt
- Hedda Njord (`met_hedda`): sehr klein, moosgrüne Mähne, Wildblumenkranz, goldener Blazer (Game Design) mit schlichtem grauem Kragen (Commons) über einer Gartenschürze, Megafon an einem Fahrradschlauch-Riemen, Lavendeltopf, Klemmbrett mit Stift an der Schnur. Sie weiß, dass Rowan keinen Blazer hat.
- Die Petition „ASK WHAT'S IN THE POT“ (`hedda_x_pot_petition`, `hedda_4`): Zeile eins HEDDA NJORD, darunter rund zwei Dutzend Namen. „The letter said 'full board'. Full of WHAT?“
- Unterschreibt Rowan, steht er auf Zeile 27 (`hedda_signed`, `rowan_x_signed_pot_petition`). Stellt er „legibly“ in Frage, ändert sie es in „in capitals“ (`hedda_like_2`); danach unterschreibt er (Zeile 27 „and an amendment“) oder will erst sehen, was im Topf ist („The line stays open“). Eine Unterschrift „nur um vorbeizukommen“ lehnt sie ab („A signature you didn't mean is litter“), Zuneigung sinkt. Will er am ersten Morgen nichts unterschreiben: „I'll find you after supper.“ Bei späterem Besuch kann er nachträglich unterschreiben.
- Was Rowan isst (`hedda_2`): Toast verrät, dass er knapp bei Kasse ist (`rowan_x_eats_cheap`); Fleisch setzt ihn auf ihre „list of people I'm going to change“ (`rowan_x_eats_meat`).
- Gespräch (`chat_hedda_ferry`): Sie zählt jeden Morgen die Möwen und schreibt die Zahl ins Notizbuch – 14 an der Hafenmauer, drei kehrten an der ersten Boje um, jetzt elf (`hedda_5`); eine Lieblingsmöwe mit lahmem Fuß (`hedda_8`). Der Lavendel hat drei Fensterbretter hinter sich, die Insel ist versprochen die letzte (`hedda_x_lavender`); Rowan erwähnt dabei die Grünlilie im Waschsalon (`rowan_x_laundromat_work`) oder dass er keinen Platz für eine hat (`rowan_x_no_place_own`). „I do *causes*.“
- Weiß über die anderen: Weiße und goldene Kragen unterschreiben am schwersten; der Junge mit dem Klemmbrett (Teobalt) zog erst Ränder und unterschrieb dann (`teobalt_x_signed_hedda`); Freya unterschrieb unter dem Buch. Neins kommen auf eine eigene Seite, damit sie zurückkommen kann (`hedda_x_no_page`). „NEXT!“ ist ihr Abgang (`hedda_habit`).
- Nathan (falls dabei) hat zweimal unterschrieben, einmal wurde gestrichen; das kostet ihn bei Hedda.
- Herausforderung (`chal_hedda`, Veranda Bungalow 2, vor den Placements): Hat Rowan den Wurstwitz gemacht (`hedda_sausage_joke`, aus `row_b2`), verweigert sie. Hat er unterschrieben, ist die Partie ein „perk“. Sonst Wette: verliert Rowan, unterschreibt er (`hedda_signed`, `hedda_signed_bet`); gewinnt er, hört sie bis zum Abendessen auf zu fragen (`hedda_bet_lost`). Lehnt er die Wette ab: „That's the right answer. I hate it.“ Ihr Deck: Elfen und Wald, die „halten“ statt zu erobern (`hedda_6`, `hedda_like_3`).

## Ton
Laut, schnell, kompromisslos und dabei komisch; Hedda trägt die Szene mit Feuer und Buchhaltung zugleich. Unter der Kampagnenwut liegen Zärtlichkeit (Möwen, Lavendel) und echter Respekt vor Leuten, die lesen und widersprechen.

## Offene Fäden
- Ohne Unterschrift: „I'll find you after supper“ bzw. „until supper“ – Hedda kommt mit der Petition wieder.
- Die Petition wächst bis zur Insel auf 81 Namen (`row_b2`); ob die Küchen antworten, ist offen.
- Der Lavendel braucht ein letztes Fensterbrett.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1859 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_hedda` — 37-bridge.js:1273 · ~793 Wörter
- `chat_hedda_ferry` — 37-bridge.js:1404 · ~734 Wörter
- `chal_hedda` — 46-isle-challenge.js:13 · ~332 Wörter

**Auslöser:**
- Platz `ferry_stern` (hedda) → `ferry_hedda`
- aufgerufen von `chat_row_b2` in `row_b2` (Tag 1, „Die Veranda von Bungalow 2“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `hedda_signed` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn nicht chat_hedda_done && chat_freya_done && chat_trixie_done && …]
- `met_hedda` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]; +10
- `hedda_sausage_joke` ← `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen › Option „"Is the sausage a witness, or a defendant…]

**Entscheidungen des Spielers:**
- `ferry_hedda` Auswahl [wenn nicht met_hedda]
  - „"What would I be signing?"“ → Affection hedda +1 (Asked to read it first)
  - „"I'll sign anything that gets me past."“ → Rowan erfährt hedda_like_1 („Signing the petition and meaning it“); Affection hedda -1 (Offered an empty signature)
  - „"Is it for something, or against something?"“
- `ferry_hedda` Auswahl [wenn nicht met_hedda › Option „"'Legibly.' Who decides what counts as legible?"“]
  - „"Then I'd better."“ → hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +3 (Argued, then signed)
  - „"Let me see what's in the pot first. Then I'll know what I'm asking for."“ → Affection hedda +2 (Disagreed honestly)
- `ferry_hedda` Auswahl [wenn nicht met_hedda]
  - „Take the pen and sign it.“ → Rowan erfährt hedda_like_1 („Signing the petition and meaning it“); hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +3 (Signed and meant it)
  - „"'Legibly.' Who decides what counts as legible?"“ → Rowan erfährt hedda_like_2 („Honest disagreement that stays in the room“)
  - „"I don't sign things on my first morning anywhere. Ask me when I've eaten there."“ → Affection hedda +1 (Said no straight)
- `ferry_hedda` Auswahl [wenn nicht met_hedda]
  - „"Toast, mostly. Whatever's cheap and still there at midnight."“ → hedda erfährt von Rowan rowan_x_eats_cheap („He lives mostly on toast and whatever is cheap and still there at midnight.“); Affection hedda +1 (Gave a straight answer)
  - „"Meat, sometimes. I'd rather you heard it from me."“ → hedda erfährt von Rowan rowan_x_eats_meat („He eats meat sometimes.“); Affection hedda +2 (Told her to her face)
  - „"Is that part of the petition?"“
- `ferry_hedda` Auswahl [wenn met_hedda]
  - „"Give me the pen. I've thought about it."“ (nur wenn !hedda_signed) → hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“); +hedda_signed; Affection hedda +2 (Came back to sign)
  - „"Have you got a minute that isn't for the petition?"“ (nur wenn !chat_hedda_ferry_done)
  - „"Good luck with the rest of the ship."“
- `chat_hedda_ferry` Auswahl [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat_hedda_fer…]
  - „"You counted them? From the harbor?"“
  - „"Which one's your favorite?"“ → Rowan erfährt hedda_8 („She cries at injured animals, privately and furiously.“)
- `chat_hedda_ferry` Auswahl [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat_hedda_fer…]
  - „"It looks as if it believes you."“ → Affection hedda +2 (Kind about the lavender)
  - „"A Commons bungalow. Is that a good fourth windowsill?"“ → Affection hedda +1 (Thought about the plant)
- `chat_hedda_ferry` Auswahl [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat_hedda_fer…]
  - „"A spider plant, at the laundromat where I work. It was there before me. I just didn't stop."“ → hedda erfährt von Rowan rowan_x_laundromat_work („He folds sheets at his Aunt Dee's laundromat.“)
  - „"No. I've never had anywhere to put it."“ → hedda erfährt von Rowan rowan_x_no_place_own („He has never had a place of his own to keep anything in.“)
- `chat_hedda_ferry` Auswahl [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat_hedda_fer…]
  - „"And the ones who said no?"“ → Rowan erfährt hedda_x_no_page („She keeps a separate page of everybody who said no, so that she can go back to them.“); Affection hedda +1 (Asked about the noes)
  - „"You've spoken to more people this morning than I have all year."“ → Affection hedda +2 (Asked about her, not the cause)
- `chat_hedda_ferry` Auswahl [über ferry_hedda › wenn nicht met_hedda › wenn nicht chat_hedda_ferry_1 && chat_hedda_fer…]
  - „Her eyes keep going up, past your shoulder. Ask what's up there.“ (nur wenn !chat_hedda_ferry_1) → Rowan erfährt hedda_5 („She counts the birds on the island every morning and keeps the figures in a notebook.“); Rowan erfährt hedda_like_6 („Being asked about the birds“); Affection hedda +2 (Asked about the gulls); +chat_hedda_ferry_1; Notiz hedda: „Counts …
  - „"That's a lot of shelter for one pot of lavender."“ (nur wenn !chat_hedda_ferry_2) → Rowan erfährt hedda_x_lavender („She carries a pot of lavender that has been moved across three windowsills, and has promi…“); +chat_hedda_ferry_2; Notiz hedda: „Has carried one pot of lavender across three windowsills. She has promised it the island …“
  - „"Who's been the hardest to get onto that list?"“ (nur wenn !chat_hedda_ferry_3) → Rowan erfährt teobalt_x_signed_hedda („He signed Hedda's petition only after telling her that her margins were uneven and ruling…“); Rowan erfährt freya_x_signed_petition („She signed Hedda's petition from under her book, and likes Hedda for not stopping.“); …
  - „"I'll let you get on. There's a ship to collect."“ → Rowan erfährt hedda_habit („reaching for the megaphone when she is already perfectly audible“)
- `chal_hedda` Auswahl [wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_sign…]
  - „"Deal. If I lose, I sign."“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…)
  - „"I'd rather sign because I've read it than because I lost."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- hedda erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_hedda (`ferry_hedda`)
- Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“), hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in each dish: 'Ask wha…“) — wenn nicht met_hedda (`ferry_hedda`)
- lernt hedda kennen (Hedda Njord) — wenn nicht met_hedda (`ferry_hedda`)
- Rowan erfährt hedda_2 („She eats nothing from an animal and regards people who do as morally lost, at least until…“) — wenn nicht met_hedda (`ferry_hedda`)
- nathan, baylee bezeugen hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in…“) — wenn nicht met_hedda › wenn follow_nathan (`ferry_hedda`)
- Haltung hedda→nathan -1 (Signed her petition twice) — wenn nicht met_hedda › wenn follow_nathan (`ferry_hedda`)
- $ferry_talked += 1 — wenn nicht met_hedda (`ferry_hedda`)
- Notiz hedda: „Collecting signatures on the ferry: every kitchen on the island should post what is in th…“ — wenn nicht met_hedda (`ferry_hedda`)
- +chat_hedda_ferry_done — über ferry_hedda › wenn nicht met_hedda › wenn chat_hedda_ferry_1 && chat_hedda_ferry_2 && chat_hedda_ferry_3 (`chat_hedda_ferry`)
- +chal_hedda_no — wenn nicht !!s.flags[P + "_done"] › wenn hedda_sausage_joke (`chal_hedda`)
- Rowan erfährt hedda_like_1 („Signing the petition and meaning it“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_signed › wenn nicht s.minutes … (`chal_hedda`)
- Rowan erfährt hedda_6 („Her deck is a forest that defends itself, and she will not add a card she thinks is cruel.“), hedda_like_3 („Care for an animal, shown not announced“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_signed › wenn nicht s.minutes … (`chal_hedda`)
- Affection hedda +1 (Played her straight) — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_signed › wenn nicht s.minutes … (`chal_hedda`)
- Notiz hedda: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_signed › wenn nicht s.minutes … (`chal_hedda`)
- Affection hedda +1 (Took the forest seriously) — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_signed › wenn nicht s.minutes … (`chal_hedda`)
- Notiz hedda: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_signed › wenn nicht s.minutes … (`chal_hedda`)
- +chal_hedda_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn hedda_signed › wenn nicht s.minutes … (`chal_hedda`)
- Rowan erfährt hedda_4 („She starts a new petition roughly every week and actually collects the signatures.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- Rowan erfährt hedda_x_pot_petition („She is campaigning for every kitchen on the island to post what is in each dish: 'Ask wha…“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- +hedda_bet_lost — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- Rowan erfährt hedda_6 („Her deck is a forest that defends itself, and she will not add a card she thinks is cruel.“), hedda_like_3 („Care for an animal, shown not announced“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- Affection hedda +1 (Played her straight) — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- Notiz hedda: „Lost a game to you for your signature, and promised to stop asking until supper.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- +hedda_signed — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- +hedda_signed_bet — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- hedda erfährt von Rowan rowan_x_signed_pot_petition („He signed Hedda's 'Ask what's in the pot' petition.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- Affection hedda +1 (Took the forest seriously) — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- Notiz hedda: „Played you for your signature on her petition, and won it.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- +chal_hedda_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht hedda_sausage_joke › wenn nicht hedda_signed › wenn nicht s.mi… (`chal_hedda`)
- +chal_hedda_no — wenn !!s.flags[P + "_done"] (`chal_hedda`)

**Figuren (Anzahl Redezeilen):** hedda (67), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `hedda_4` („She starts a new petition roughly every week and actually collects th…“) → Freetime teobalt
- `hedda_signed` → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime hedda, Logik in 37-bridge.js, Logik in 42-truth-or-dare.js, +1
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- weiß `hedda_5` („She counts the birds on the island every morning and keeps the figure…“) → Freetime hedda
- `hedda_bet_lost` → Freetime hedda
- `hedda_signed_bet` → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), Logik in 37-bridge.js
<!-- GEN:END -->
