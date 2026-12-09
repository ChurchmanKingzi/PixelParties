---
id: meet_freya
title: Freya unter dem Buch auf der Steuerbordbank
day: 1
time: "08:00"
block: Fähre (Heck)
strand: character
duty: optional
covers: [ferry_freya, chat_freya_ferry, chal_freya]
status: ok
---

# Freya unter dem Buch auf der Steuerbordbank

## Kurzfassung
Auf der Steuerbordseite liegt eine große Blonde mit Taschenbuch über dem Gesicht auf einer Bank im Schatten; Rowan setzt sich ans Ende, und Freya Nordlicht taxiert ihn mit einem Auge, Kaffee aus der Stahlflasche und trockenem Witz. Im Gespräch geht es um Hitze, ihre Insel im hohen Norden und die Leute an Deck; auf der Insel kann Rowan sie vor den Placements auf der Veranda von Bungalow 2 zu einer Partie bitten.

## Festgelegt
- Freya Nordlicht (`met_freya`): roter Blazer mit grauem Kragen (Competitive Play, Commons), schmale schwarze Krawatte, eisblonder Zopf; das Buch ist ihr „Dach“ (`freya_x_book_hide`), ein Krimi in ihrer Muttersprache, den Täter kannte sie auf Seite neun (`freya_book_told`, wenn sie es erzählt).
- „No jacket. A face, though. Good. I like it.“ – sie weiß, dass Rowan keinen Blazer hat; sie bemerkt seine zitternden Hände (`rowan_x_hands_shake`).
- Antwortet Rowan ehrlich „People“, kennt sie sein Lampenfieber (`rowan_x_stage_fright`) und gibt zurück: „I go wrong when nobody is looking.“ (`freya_9`).
- „I'm wicked by ten“: Sie ist Nachtmensch (`freya_x_night_owl`, `freya_said_wicked`), wird erst abends gesprächig – die Verabredung für den Abend steht im Raum.
- Gespräch (`chat_freya_ferry`): 19 Grad sind ihr zu heiß (`freya_x_hates_heat`); sie kommt von einer Insel weit im Norden, wo neben jeder Tür ein Gewehr für Bären hängt (`freya_5`). Sagt Rowan „No wonder you left“, sinkt ihre Zuneigung (`freya_north_doubted`): „It is *empty* I am no good at.“
- Sie hat Heddas Petition als dritte unterschrieben, unter dem Buch (`freya_x_signed_petition`); Hedda ist elfmal vorbeigekommen. Sie hat das Mädchen mit der Biene (Trixie) gesehen.
- Ihr Trinkspruch „To whoever bolted this bench to the deck“ (`freya_habit`); lehnt Rowan den Kaffee ab, gefällt ihr das (`freya_like_2`).
- Herausforderung (`chal_freya`, nur auf der Insel vor den Placements, auf der Veranda von Bungalow 2 im Liegen): „Before ten at night I play badly and lose gracefully“ (`freya_x_bad_before_ten`); Wasser holt sie in jedem Fall (`freya_6`), bei Rowans Sieg `freya_3`.
- Nathan (falls er Rowan folgt) kommentiert laut „BOOK on her FACE“.

## Ton
Kühl, trocken, langsam; Freya spricht in knappen, präzisen Sätzen und verschenkt Wärme nur in Andeutungen. Die Szene lebt von der Ruhe im Schatten gegen das Gewusel an Deck.

## Offene Fäden
- „Wicked by ten“: die angedeutete Abendbegegnung (Bungalow-2-Veranda ab zehn) muss später eingelöst werden.
- Ihre Herkunft (Bärengewehr, Leere) ist nur angerissen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1361 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_freya` — 37-bridge.js:1520 · ~571 Wörter
- `chat_freya_ferry` — 37-bridge.js:1620 · ~622 Wörter
- `chal_freya` — 46-isle-challenge.js:50 · ~168 Wörter

**Auslöser:**
- Platz `ferry_stern` (freya) → `ferry_freya`
- aufgerufen von `chat_row_b2` in `row_b2` (Tag 1, „Die Veranda von Bungalow 2“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_freya` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn $placement_r2 === id]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen › wenn !b2_knew_freya && !supper_done]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen]; +5

**Entscheidungen des Spielers:**
- `ferry_freya` Auswahl [wenn nicht met_freya]
  - „"Checking you're alive, mostly."“ → Affection freya +1 (Checked she was alive)
  - „"The bench. I've been on my feet since the harbor."“ → Affection freya +1 (Asked for what he wanted)
  - „"Neither. I was wondering what the book is."“ → Rowan erfährt freya_x_book_hide („She lies with a paperback over her face (a murder in her own language) and hears the whol…“); +freya_book_told
- `ferry_freya` Auswahl [wenn nicht met_freya]
  - „"Rowan Vance. Do you say that to everybody?"“
  - „"Rowan. …Thank you. I have no idea what to do with that."“ → Affection freya +2 (Honest about being thrown)
  - „"Rowan. It's a tired face. You've caught it on a bad day."“
- `ferry_freya` Auswahl [wenn nicht met_freya]
  - „"People. It passes when I stop being looked at."“ → freya erfährt von Rowan rowan_x_stage_fright („He dreads playing, or even walking, with a lot of people watching him.“); Rowan erfährt freya_9 („She does not like to be alone in a quiet room, and has arranged her life so that she neve…“); Affection freya +3 (…
  - „"The boat."“
- `ferry_freya` Auswahl [wenn met_freya]
  - „"Mind if I interrupt the book for a minute?"“ (nur wenn !chat_freya_ferry_done)
  - „"Sleep well."“
- `chat_freya_ferry` Auswahl [über ferry_freya › wenn nicht met_freya › wenn nicht chat_freya_ferry_1 && chat_freya_fer…]
  - „"Sounds like a hard place to grow up. No wonder you left."“ → +freya_north_doubted; Affection freya -1 (Thought I'd fled home)
  - „"Then why come somewhere this warm?"“ → Rowan erfährt freya_9 („She does not like to be alone in a quiet room, and has arranged her life so that she neve…“)
  - „"Have you ever actually needed the rifle?"“
- `chat_freya_ferry` Auswahl [über ferry_freya › wenn nicht met_freya › wenn nicht chat_freya_ferry_1 && chat_freya_fer…]
  - „"You signed a petition from under a book?"“
  - „"And what did you make of me, from under there?"“
  - „"Must be a dull book, if you've had time for all that."“
- `chat_freya_ferry` Auswahl [über ferry_freya › wenn nicht met_freya › wenn nicht chat_freya_ferry_1 && chat_freya_fer…]
  - „Take it.“ → Rowan erfährt freya_habit („proposing a toast to something absurd“); Affection freya +2 (Drank to the bench)
  - „"I'm shaky enough without it. But thank you."“ → freya erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“); Rowan erfährt freya_habit („proposing a toast to s…
- `chat_freya_ferry` Auswahl [über ferry_freya › wenn nicht met_freya › wenn nicht chat_freya_ferry_1 && chat_freya_fer…]
  - „"You've found the only strip of shade on this side. On purpose?"“ (nur wenn !chat_freya_ferry_1) → Rowan erfährt freya_x_hates_heat („She finds nineteen degrees far too warm.“); Rowan erfährt freya_5 („She grew up in Frostmark, a mining town on an island in the far north, where there is a r…“); +chat_freya_ferry_1; Notiz freya: „From an island in the far n…
  - „"You've been under that book a good while. Missed anything?"“ (nur wenn !chat_freya_ferry_2) → Rowan erfährt freya_x_book_hide („She lies with a paperback over her face (a murder in her own language) and hears the whol…“); Rowan erfährt freya_x_signed_petition („She signed Hedda's petition from under her book, and likes Hedda for not stopping.“); Rowan…
  - „"What's in the flask?"“ (nur wenn !chat_freya_ferry_3) → +chat_freya_ferry_3; Notiz freya: „Proposes toasts to absurd things. This morning: the man who bolted her bench to the deck.“
  - „"I'll leave you to your book."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt freya_4 („She says what she likes about a person to their face, and what she would like to do about…“) — wenn nicht met_freya (`ferry_freya`)
- freya erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_freya (`ferry_freya`)
- lernt freya kennen (Freya Nordlicht) — wenn nicht met_freya (`ferry_freya`)
- freya erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) — wenn nicht met_freya (`ferry_freya`)
- Rowan erfährt freya_x_night_owl („She is no fun to anybody before ten at night, and says she is 'wicked by ten'.“) — wenn nicht met_freya (`ferry_freya`)
- +freya_said_wicked — wenn nicht met_freya (`ferry_freya`)
- $ferry_talked += 1 — wenn nicht met_freya (`ferry_freya`)
- Notiz freya: „Lies under a book until evening, and says what she likes about a person straight out.“ — wenn nicht met_freya (`ferry_freya`)
- +chat_freya_ferry_done — über ferry_freya › wenn nicht met_freya › wenn chat_freya_ferry_1 && chat_freya_ferry_2 && chat_freya_ferry_3 (`chat_freya_ferry`)
- Rowan erfährt freya_x_bad_before_ten („She claims she plays badly before ten in the morning, and loses gracefully.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_freya`)
- Rowan erfährt freya_6 („She skis, shoots and can gut a fish in four cuts, and thinks this island is far too warm.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_freya`)
- Rowan erfährt freya_3 („She can out-drink anyone on the island and still frequently ends the night unable to find…“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_freya`)
- Affection freya +1 (Fetched the water) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_freya`)
- Notiz freya: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_freya`)
- Notiz freya: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_freya`)
- +chal_freya_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_freya`)
- +chal_freya_no — wenn !!s.flags[P + "_done"] (`chal_freya`)

**Figuren (Anzahl Redezeilen):** freya (52), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `freya_book_told` → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“)
- `freya_said_wicked` → `row_b2` (Tag 1, „Die Veranda von Bungalow 2“), `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- weiß `freya_5` („She grew up in Frostmark, a mining town on an island in the far north…“) → Freetime freya
<!-- GEN:END -->
