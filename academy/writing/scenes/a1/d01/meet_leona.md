---
id: meet_leona
title: Leona am Musterplan
day: 1
time: "08:00"
block: Fähre (Deck)
strand: character
duty: optional
covers: [ferry_leona, chat_leona_ferry, leona_books_ferry, chal_leona]
status: ok
---

# Leona am Musterplan

## Kurzfassung
Am Bug-Ende des Backbord-Laufgangs bemerkt Rowan beim dritten Vorbeigehen ein Mädchen vor dem Rettungsplan – und ahnt, dass sie die beiden Male davor auch schon dort stand. Leona hat die Rettungsboote gezählt, spricht mild und genau und stellt Rowan Fragen, die niemand sonst stellt. Im Gespräch geht es um ihre zu große Uhr, was sie an Deck beobachtet hat, Bungalow 4 und ihre Detektivromane; auf der Insel kann Rowan sie vor den Placements auf der Verandastufe herausfordern.

## Festgelegt
- Leona (`met_leona`, `leona_ferry_met`, Nachname bleibt ungenannt): „medium everything“, mausbraunes Haar mit Mittelscheitel, graublaue Augen, goldener Blazer (Game Design) mit grauem Kragen (Commons) wie ausgegeben geknöpft (`leona_x_design_major`), Leinentasche mit kaputter Schnalle und Taschenbuch, eine Nummer zu große Stahluhr (`leona_8`). Man übersieht sie (`leona_x_unnoticed`): „It isn't a talent. It's a face.“ (`leona_said_face`).
- Zwei Boote zu je dreißig Personen, 48 Schwimmwesten in vier Spinden – sie prüft, wie etwas geordnet ist, bevor sie ihm traut (`leona_like_4`). Fragt Rowan nach ihrem Qualifier, weicht sie aus („There was a form“, `leona_1`, `leona_asked_form`) und lenkt auf eine andere Frage um (`leona_habit`).
- Sie weiß, dass Rowan keinen Blazer hat, und schließt das Thema höflich.
- Gespräch (`chat_leona_ferry`): Die Uhr geht fünf Minuten vor, damit sie nie die ist, die zu spät kommt (`leona_x_always_early`); sie hat sie geerbt (`leona_x_watch_inherited`), mehr sagt sie nicht. Sie hat Maisies Lampe, Fionas Streichhölzer und Sammys Umkreisen gesehen. Rowans Frage „Did a scout pick you?“ kränkt sie. Sie bemerkt, dass Rowan die rechte Hand in die Tasche steckt, wenn jemand hinsieht (`rowan_x_hides_hand`), und fragt nicht nach.
- Sie hat in Maisies Gesäßtasche die Zimmerzeile gelesen: Maisie und sie wohnen in Bungalow 4 (`maisie_x_dorm`, `leona_x_dorm`, `leona_x_notices_details`, `leona_told_b4`). Rowan verspricht, es Maisie nicht zu sagen („It is hers to find“); Leona mag Maisie schon jetzt.
- Bücher (`leona_books_ferry`): Sie liest einen Agatha-Christie-Krimi zum vierten Mal, um zu prüfen, wie fair die Autorin ist (`leona_13`); sie kann Father Knox' zehn Regeln aufsagen, ohne die fünfte (`leona_said_knox`), und kennt van Dines zwanzig.
- Nathan bemerkt sie erst spät und laut; Baylee: „Was there before.“
- Herausforderung (`chal_leona`, Verandastufe, vor den Placements): Einsatz kann ein Krimi-Tipp sein. Gewinnt Rowan, nennt sie „The Murder of Roger Ackroyd“ (`leona_book`); verliert er bei der beidseitigen Wette, muss er ihn zu Ende lesen und ehrlich sagen, wo er falsch geraten hat (`leona_book_owed`).

## Ton
Leise, mild, trocken – Leonas Witz ist so unbewegt, dass Rowan erst eine Sekunde später merkt, dass es einer war. Die Szene lebt vom Gefühl, gesehen zu werden, gerade von der, die niemand sieht.

## Offene Fäden
- Wem die Uhr gehörte; woher Leona wirklich kommt (Qualifier, „There was a form“).
- Rowans Hand in der Tasche – Leona hat es „unter dem richtigen Buchstaben abgelegt“.
- Leonas Geheimnis über Bungalow 4 bleibt ihres; ggf. das geschuldete Leseurteil zu Roger Ackroyd.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~2057 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_leona` — 38-rows.js:540 · ~667 Wörter
- `chat_leona_ferry` — 38-rows.js:649 · ~903 Wörter
- `leona_books_ferry` — 38-rows.js:807 · ~182 Wörter
- `chal_leona` — 46-isle-challenge.js:137 · ~305 Wörter

**Auslöser:**
- Platz `ferry_deck` (leona) → `ferry_leona`
- aufgerufen von `chat_row_b4` in `row_b4` (Tag 1, „Die Veranda von Bungalow 4“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `met_leona` ← `row_b4` (Tag 1, „Die Veranda von Bungalow 4“); `placement_r3` (Tag 1, „Placement Runde 3“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +4
- `leona_said_novels` ← Freetime leona [Option „"Which detective novels?"“ › wenn !LE_NOVELS(s)]
- `met_maisie` ← `row_b4` (Tag 1, „Die Veranda von Bungalow 4“); `placement_r3` (Tag 1, „Placement Runde 3“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“); +5

**Entscheidungen des Spielers:**
- `ferry_leona` Auswahl
  - „"Sorry. I didn't see you there."“ → Rowan erfährt leona_x_unnoticed („People overlook her and forget she is in the room, so they talk and act in front of her; …“); +leona_said_face
  - „"You counted the lifeboats?"“ → Rowan erfährt leona_like_4 („Knowing how a building or an office works“); Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“); +leona_said_novels; Affection leona +2 (Asked what she was doi…
  - „"Is it enough? I never thought to check."“ → Affection leona +1 (Admitted he hadn't checked)
- `ferry_leona` Auswahl
  - „"What would you have done if there weren't enough boats?"“ → Rowan erfährt leona_like_10 („Being asked what she thinks rather than who she is“); Affection leona +2 (Asked what she thinks)
  - „"How did you get in? Which qualifier?"“ → Rowan erfährt leona_1 („Nobody remembers seeing her at any qualifier, and she changes the subject pleasantly when…“), leona_habit („answering a personal question with a small factual one of her own. The one subject on whi…“); +leona_asked_form
  - „"Then if anything happens, I'll stand near you."“ → Affection leona +2 (Put her in his plan)
- `ferry_leona` Auswahl
  - „"I find out as I go. It's worked so far. Mostly."“
  - „"I check the cards. Never the boat."“
- `ferry_leona` Auswahl
  - „Stand at the rail beside her for a while.“ (nur wenn !chat_leona_ferry_done)
  - „"Still enough lifeboats?"“ (nur wenn chat_leona_ferry_done)
  - „Nod and walk on.“
- `chat_leona_ferry` Auswahl [Option „"That watch is a size too big for you."“ › wenn !chat_leona_ferry_1 › Option „"Wh…]
  - „"Sorry. I shouldn't pry."“ → Affection leona +2 (Asked once and stopped)
  - „"All right. It suits you."“ → Affection leona +1 (Let it go)
- `chat_leona_ferry` Auswahl [Option „"That watch is a size too big for you."“ › wenn !chat_leona_ferry_1]
  - „"Why five minutes fast?"“ → Rowan erfährt leona_x_always_early („She keeps her watch fast so that she is always in the room first; nobody remembers who wa…“); Affection leona +1 (Asked a small exact question)
  - „"Whose was it?"“ → Rowan erfährt leona_x_watch_inherited („Her too-large steel watch belonged to somebody before her, and she will not say whom.“)
- `chat_leona_ferry` Auswahl [Option „"You've been standing here a while. What have you seen?"“ › wenn !chat_leona_ferr…]
  - „"…Thanks."“ → Rowan erfährt leona_x_broken_buckle („She has never replaced the broken buckle on her satchel, and would rather not explain why.“); Affection leona +2 (A fair exchange)
  - „"It's cold out here, that's all."“
- `chat_leona_ferry` Auswahl [Option „"You've been standing here a while. What have you seen?"“ › wenn !chat_leona_ferr…]
  - „"You notice everything. Is that how you got in? Did a scout pick you?"“ → Affection leona -1 (Asked how I got in)
  - „"Anything about me?"“ → leona erfährt von Rowan rowan_x_hides_hand („He puts his right hand in his pocket when somebody looks at it.“)
  - „"Do they ever notice you noticing?"“ → Affection leona +2 (Noticed her noticing)
- `chat_leona_ferry` Auswahl [Option „"The girl in the overalls, with the lamp. Do you know her?"“ › wenn chat_leona_fe…]
  - „"You haven't told her?"“ → Rowan erfährt leona_x_always_early („She keeps her watch fast so that she is always in the room first; nobody remembers who wa…“)
  - „"How do you read a letter in somebody's back pocket?"“ → Rowan erfährt leona_x_deadpan („She makes jokes without the slightest change of expression.“); Affection leona +1 (Caught the joke)
- `chat_leona_ferry` Auswahl [Option „"The girl with the lamp is Maisie, by the way. Do you know her?"“ › wenn chat_leo…]
  - „"You haven't told her?"“ → Rowan erfährt leona_x_always_early („She keeps her watch fast so that she is always in the room first; nobody remembers who wa…“)
  - „"How do you read a letter in somebody's back pocket?"“ → Rowan erfährt leona_x_deadpan („She makes jokes without the slightest change of expression.“); Affection leona +1 (Caught the joke)
- `chat_leona_ferry` Auswahl
  - „"That watch is a size too big for you."“ (nur wenn !chat_leona_ferry_1) → Rowan erfährt leona_8 („She wears a plain steel wristwatch a size too large, set five minutes fast, and winds it …“); Notiz leona: „Wears a steel wristwatch a size too large, set five minutes fast.“; +chat_leona_ferry_1
  - „"You've been standing here a while. What have you seen?"“ (nur wenn !chat_leona_ferry_2) → Rowan erfährt maisie_2 („She fixes anything that is put down near her, including things that were not broken.“), sammy_x_orbits_fiona („On the ferry he kept walking past Fiona, looking, and never managed a word.“); leona erfährt von Rowan maisie_2 („She fixes…
  - „"The girl in the overalls, with the lamp. Do you know her?"“ (nur wenn chat_leona_ferry_2 && !chat_leona_ferry_3 && !met_maisie) → Rowan erfährt maisie_x_dorm („She lives in Bungalow 4 in the Commons, with Fiona and Leona.“), leona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Fiona.“), leona_x_notices_details („She notices small details: the room line on a folded lett…
  - „"The girl with the lamp is Maisie, by the way. Do you know her?"“ (nur wenn chat_leona_ferry_2 && !chat_leona_ferry_3 && met_maisie) → Rowan erfährt maisie_x_dorm („She lives in Bungalow 4 in the Commons, with Fiona and Leona.“), leona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Fiona.“), leona_x_notices_details („She notices small details: the room line on a folded lett…
  - „"Detective or first body. You've read a lot of murders."“ (nur wenn leona_said_novels && !chat_leona_ferry_4) → Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“)
  - „"There's a paperback in your satchel. What are you reading?"“ (nur wenn !leona_said_novels && !chat_leona_ferry_4) → Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“)
  - „"I'll let you get back to the notice."“
- `leona_books_ferry` Auswahl
  - „"Fair? To whom?"“ → Rowan erfährt leona_13 („She is devoted to classic detective novels (Agatha Christie, S. S. van Dine, Dorothy L. S…“); +leona_said_knox; Notiz leona: „Can recite Father Knox's ten rules for a fair detective story, all but the fifth.“; Affection leona +2 (Aske…
  - „"Four times? I'd want a new one by now."“ → Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“); Affection leona +1 (Asked what she thinks)
  - „"So which of us on this boat is the murderer?"“ → Affection leona +1 (Played along)
- `chal_leona` Auswahl [Option „"Play for a book? If I win, you tell me which detective novel to read first."“]
  - „"Both ways. Deal."“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…)
  - „"Just the table stakes, then."“
- `chal_leona` Auswahl
  - „"Play for a book? If I win, you tell me which detective novel to read first."“
  - „Just play.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt leona_x_unnoticed („People overlook her and forget she is in the room, so they talk and act in front of her; …“) (`ferry_leona`)
- Rowan erfährt leona_x_design_major („She studies Game Design and wears the gold jacket, collar buttoned exactly as issued.“) (`ferry_leona`)
- Rowan erfährt leona_8 („She wears a plain steel wristwatch a size too large, set five minutes fast, and winds it …“) (`ferry_leona`)
- lernt leona kennen (Leona) (`ferry_leona`)
- +leona_ferry_met (`ferry_leona`)
- leona erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) (`ferry_leona`)
- $ferry_talked += 1 (`ferry_leona`)
- +chat_leona_ferry_done (`chat_leona_ferry`)
- Rowan erfährt leona_13 („She is devoted to classic detective novels (Agatha Christie, S. S. van Dine, Dorothy L. S…“) (`leona_books_ferry`)
- Notiz leona: „Loves classic detective novels (Agatha Christie, S. S. van Dine) and rereads them to see …“ (`leona_books_ferry`)
- +chat_leona_ferry_4 (`leona_books_ferry`)
- +leona_book — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“) — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- +wager_isle_leona_won — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- +wager_isle_leona_done — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- Affection leona +1 (Noticed the third turn) — Sieg (`chal_leona`)
- Notiz leona: „Lost a game to you on the step, and told you which detective novel to read first: The Mur…“ — Sieg › wenn s.vars[V] === i (`chal_leona`)
- Notiz leona: „Lost a game to you on the island, before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_leona`)
- Rowan erfährt leona_x_overlooked („People tend to overlook her, and she says so mildly: they generally have to look for her.“) — Niederlage (`chal_leona`)
- +wager_isle_leona_done — Niederlage › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- +leona_book_owed — Niederlage › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“) — Niederlage › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- +wager_isle_leona_lost — Niederlage › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- Affection leona +1 (Played her properly) — Niederlage (`chal_leona`)
- Notiz leona: „Beat you on the step and set you a detective novel to read to the end; you owe her an hon…“ — Niederlage › wenn s.vars[V] === i (`chal_leona`)
- Notiz leona: „Beat you on the porch step before the placements, so quietly you could hardly say how.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_leona`)
- +chal_leona_done (`chal_leona`)
- Rowan erfährt leona_like_1 („Being remembered — a name, a detail, where she said she would be“) (`chal_leona`)
- +chal_leona_no (`chal_leona`)

**Figuren (Anzahl Redezeilen):** leona (80), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `leona_said_face` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“)
- `leona_said_novels` → Freetime leona, Logik in 93-talk-g1.js
- `leona_ferry_met` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- weiß `maisie_x_talks_to_machines` („She talks to machines like animals: pats a mended lamp and says good …“) → Freetime teobalt
- `leona_told_b4` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“)
- weiß `leona_13` („She is devoted to classic detective novels (Agatha Christie, S. S. va…“) → Freetime leona
- `leona_said_knox` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), Freetime leona
<!-- GEN:END -->
