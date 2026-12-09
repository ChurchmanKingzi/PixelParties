---
id: meet_sammy
title: Sammy am Bug, festgehakt
day: 1
time: "08:00"
block: Fähre (Deck)
strand: character
duty: optional
covers: [ferry_sammy, chat_sammy_ferry, chal_sammy]
status: ok
---

# Sammy am Bug, festgehakt

## Kurzfassung
Am Vordeck brütet ein schmächtiger Junge im langen schwarzen Mantel düster auf den Horizont – nur hat sich ein Mantelzipfel an einer Klampe verfangen. Rowan hakt ihn los, wortlos oder auf Bitte, oder lässt sich erst den einstudierten Satz über das Meer vorsprechen; Sammy Counts wechselt dabei ständig zwischen tiefer Grabesstimme und seiner eigentlichen, freundlichen Stimme. Im Gespräch geht es um die zwei Stimmen, den Mantel in der Inselhitze, die beiden Jungen auf den Bänken und Fiona; auf der Insel kann Rowan ihn vor den Placements herausfordern.

## Festgelegt
- Sammy Counts (`met_sammy`, `sammy_ferry_met`, eigentlich Samuel): langer schwarzer Mantel, Pony über einem Auge, silberne Ohrklemme (`sammy_1`); zwei Stimmen (`sammy_x_two_voices`) – die tiefe ist neu und wird „eingelaufen wie Schuhe“, die helle ist seine. Die Klampe (`sammy_ferry_cleat`); hört Rowan den Satz „The sea keeps what it is given“ (`sammy_ferry_line`, `sammy_habit`), hat Sammy ihn bisher nur dem Spiegel gesagt.
- Er hat Rowans fehlenden Blazer bemerkt und „gezählt“, wer hinsah; den Mantel hat er vier Monate geplant, im Februar gekauft (`sammy_x_coat_planned`).
- Nathan (falls dabei) nennt ihn „WET UMBRELLA“ (`sammy_ferry_umbrella`), das kränkt Sammy; Baylee lobt den Mantel.
- Gespräch (`chat_sammy_ferry`): Mittleres von fünf Kindern, immer halb hinter einer Schulter auf Fotos (`sammy_6`); neue Stimme, neuer Mantel, Neuanfang ganz vorn (`sammy_x_fresh_start`). Rowans Bitte, die tiefe Stimme „als Nummer“ vorzuführen, kränkt ihn. Der Mantel bleibt draußen an, auch bei 29 Grad; er hat Talkum dabei (`sammy_x_talc`) und hat sonst alles aufgegeben (`sammy_x_gave_up`). „Cute“ kränkt ihn.
- Er hat Tobias' Blick bemerkt (Tobias lachte nicht über den Mantel, `tobias_1`) und den ganzen Morgen geprüft, ob der Junge unter der Decke atmet (`sammy_x_watched_dmitri`); Dmitri hat es gehört („I am breathing. Thank you. Continue.“). Sagt er es, wohnt er in Bungalow 6 (`sammy_said_six`, `sammy_x_dorm`).
- Fiona: Er kreist auf dem Backbord-Laufgang um sie, ohne ein Wort (`chat_sammy_orbit`, `sammy_x_orbits_fiona`, `sammy_x_admires_fiona`) – „It's not a crush … I just want to know how she does it.“ Hat Fiona es Rowan erzählt, kann Rowan ihm sagen, dass sie mitgezählt hat (Nummer vier).
- Herausforderung (`chal_sammy`, Insel vor den Placements): Grabesstimme und Begeisterung wechseln; Sammy kniet auf seinem eigenen Mantel.

## Ton
Liebevoll-komisch, mit einem Schuss Melancholie: Sammy will geheimnisvoll sein und ist es nie länger als einen Satz. Rowan ist der erste, der der „anderen“ Stimme etwas fragt.

## Offene Fäden
- Sammy und Fiona: Er will „hello“ üben (Notizbuch) – Begegnung steht aus.
- Der Mantel in der Hitze.
- „Who is that“ als nächste Stufe seines Plans.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1645 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_sammy` — 38-rows.js:841 · ~666 Wörter
- `chat_sammy_ferry` — 38-rows.js:957 · ~840 Wörter
- `chal_sammy` — 46-isle-challenge.js:164 · ~139 Wörter

**Auslöser:**
- Platz `ferry_deck` (sammy) → `ferry_sammy`
- aufgerufen von `chat_row_b6` in `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_sammy` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_sammy]; +11
- `met_dmitri` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_dmitri]; +4
- `met_tobias` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn $placement_r2 === id]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“) [wenn nicht met_tobias]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_tobias]; +9
- `sammy_orbit_seen` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]

**Entscheidungen des Spielers:**
- `ferry_sammy` Auswahl [wenn nicht met_sammy]
  - „Unhook the coat without a word.“ → Affection sammy +3 (Freed him and said nothing)
  - „"You look a bit stuck."“ → Affection sammy +2 (Helped when he asked)
  - „"What about the sea?"“ → Rowan erfährt sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checki…“); +sammy_ferry_line; Affection sammy +2 (Asked to hear the line)
- `ferry_sammy` Auswahl [wenn nicht met_sammy]
  - „"No. They just haven't found me one."“ → Rowan erfährt sammy_x_coat_planned („He chose the long black coat back in February and spent four months on it.“); Affection sammy +1 (Didn't pretend)
  - „"Is the coat on purpose?"“ → Rowan erfährt sammy_x_coat_planned („He chose the long black coat back in February and spent four months on it.“); Affection sammy +2 (Asked about the coat)
  - „"They look at me because I look lost."“ → Affection sammy +2 (Told him how it's done)
- `ferry_sammy` Auswahl [wenn nicht met_sammy]
  - „"From a distance, very."“ → Affection sammy +2 (Said it worked)
  - „"You looked like somebody who wanted company."“ → Affection sammy +2 (Saw him, kindly)
- `ferry_sammy` Auswahl [wenn met_sammy]
  - „Stand at the rail with him.“ (nur wenn !chat_sammy_ferry_done)
  - „"That was a good one. The name."“ (nur wenn chat_sammy_ferry_done)
  - „Leave him to the horizon.“
- `chat_sammy_ferry` Auswahl [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sammy_ferry_2…]
  - „"The low voice is great. Do it again, the bit about the horizon."“ → Affection sammy -1 (Asked for the voice as a party piece)
  - „"Why break it in at all?"“
  - „"I liked the other one. It said hello."“
- `chat_sammy_ferry` Auswahl [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sammy_ferry_2…]
  - „"So the coat's so they can find you in the picture."“ → Affection sammy +2 (Understood the coat)
  - „"I asked the other one something. Just now."“ → Affection sammy +2 (Asked the real one)
- `chat_sammy_ferry` Auswahl [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sammy_ferry_2…]
  - „"That's commitment."“ → Rowan erfährt sammy_x_gave_up („The coat is the only thing he has ever seen through: he gave up the recorder, swimming an…“); Affection sammy +2 (Respected the coat)
  - „"You could carry it over one arm. Still counts."“ → Affection sammy +1 (Tried to help)
  - „"Don't worry. I'm sure everyone will think it's cute."“ → Affection sammy -1 (Called the coat cute)
- `chat_sammy_ferry` Auswahl [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sammy_ferry_2…]
  - „"You've been watching over a stranger all morning?"“
  - „"You could go and ask them where they're sleeping. You might be neighbors."“ → Rowan erfährt sammy_x_dorm („He lives in Bungalow 6 in the Commons, with Tobias and Dmitri.“); dmitri erfährt von Rowan sammy_x_dorm („He lives in Bungalow 6 in the Commons, with Tobias and Dmitri.“); +sammy_said_six
- `chat_sammy_ferry` Auswahl [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sammy_ferry_2…]
  - „"She counted, you know. You're on four."“ (nur wenn chat_fiona_ferry_2) → Affection sammy +1 (Told me she'd noticed)
  - „"Next time, try saying hello."“ → Rowan erfährt sammy_4 („He keeps a small notebook of mysterious things to say, numbered.“); Affection sammy +1 (Didn't laugh at me)
  - „"Your secret's safe."“ → Affection sammy +2 (Kept it quiet)
- `chat_sammy_ferry` Auswahl [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 && chat_sammy_ferry_2…]
  - „"You've got two voices. Which one's yours?"“ (nur wenn !chat_sammy_ferry_1) → Rowan erfährt sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“); Rowan erfährt sammy_6 („He was the quiet middle child of five in a flat red-brick city in the middle of the count…“); Rowan erfähr…
  - „"It's going to be hot on that island. What happens to the coat?"“ (nur wenn !chat_sammy_ferry_2) → Rowan erfährt sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“); Rowan erfährt sammy_x_talc („He brought talc so he can keep the coat on in the island heat.“); Notiz sammy: „Means to keep the coat on outdoo…
  - „"Do you know the two on the benches behind us?"“ (nur wenn !chat_sammy_ferry_3) → Rowan erfährt tobias_1 („He has a way of looking a room over that makes people check their pockets.“); Haltung sammy→tobias +1 (Looked at the coat and didn't laugh); Rowan erfährt sammy_x_watched_dmitri („On the ferry he kept checking, from a polite distance,…
  - „"You keep walking past [[fiona|the girl in black]]."“ (nur wenn sammy_orbit_seen && !chat_sammy_orbit) → Rowan erfährt sammy_x_orbits_fiona („On the ferry he kept walking past Fiona, looking, and never managed a word.“); Rowan erfährt sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does it; he insists it is…“); Notiz sammy…
  - „"I'll leave you to the horizon."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“) — wenn nicht met_sammy (`ferry_sammy`)
- Rowan erfährt sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“) — wenn nicht met_sammy (`ferry_sammy`)
- +sammy_ferry_cleat — wenn nicht met_sammy (`ferry_sammy`)
- Rowan erfährt sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checki…“) — wenn nicht met_sammy (`ferry_sammy`)
- lernt sammy kennen (Sammy Counts) — wenn nicht met_sammy (`ferry_sammy`)
- +sammy_ferry_met — wenn nicht met_sammy (`ferry_sammy`)
- sammy erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_sammy (`ferry_sammy`)
- nathan erfährt von Rowan sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“) — wenn nicht met_sammy › wenn follow_nathan (`ferry_sammy`)
- Haltung sammy→nathan -1 (Called his coat a wet umbrella) — wenn nicht met_sammy › wenn follow_nathan (`ferry_sammy`)
- +sammy_ferry_umbrella — wenn nicht met_sammy › wenn follow_nathan (`ferry_sammy`)
- baylee erfährt von Rowan sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“) — wenn nicht met_sammy › wenn follow_baylee (`ferry_sammy`)
- Haltung sammy→baylee +1 (Said it was a good coat) — wenn nicht met_sammy › wenn follow_baylee (`ferry_sammy`)
- $ferry_talked += 1 — wenn nicht met_sammy (`ferry_sammy`)
- +chat_sammy_ferry_done — über ferry_sammy › wenn nicht met_sammy › wenn nicht !(chat_sammy_ferry_1 && chat_sammy_ferry_2 && chat_sammy… (`chat_sammy_ferry`)
- Rowan erfährt sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_sammy`)
- Rowan erfährt sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checki…“), sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_sammy`)
- Affection sammy +2 (Came over to play) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_sammy`)
- Notiz sammy: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_sammy`)
- Notiz sammy: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_sammy`)
- +chal_sammy_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_sammy`)
- +chal_sammy_no — wenn !!s.flags[P + "_done"] (`chal_sammy`)

**Figuren (Anzahl Redezeilen):** sammy (60), baylee (1), nathan (1), dmitri (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `sammy_ferry_met` → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)
- weiß `sammy_x_coat_planned` („He chose the long black coat back in February and spent four months o…“) → Freetime sammy
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `chat_sammy_ferry_1` → `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- weiß `sammy_x_talc` („He brought talc so he can keep the coat on in the island heat.“) → Freetime sammy
- `chat_sammy_ferry_2` → `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)
- `chat_sammy_ferry_3` → `meet_tobias` (Tag 1, „Tobias und die silberne Deckbox“), `row_b6` (Tag 1, „Die Veranda von Bungalow 6“)
- weiß `sammy_4` („He keeps a small notebook of mysterious things to say, numbered.“) → Freetime sammy
- `chat_sammy_orbit` → `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“)
<!-- GEN:END -->
