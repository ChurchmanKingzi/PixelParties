---
id: freddie
kind: freetime
---

# Freddie — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_freddie_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Freddie spricht in der Freetime fast immer vom Wasser aus oder tropfend daneben. Tide Pools, Commons-Ufer, Bucht, Fischmarkt, Spectral-Terrasse, abends der Kassentresen im Campus Store. Jede Begegnung beginnt mit einer Neuigkeit: ein Tier, eine Zeit, ein Fakt. Dann kommt eine Frage an Rowan, dann ein Angebot. Großbuchstaben höchstens einmal je Box; die Selbstkorrektur („It isn't quicker“) ist verbraucht.

Worüber sie redet: **Woche 1** Tiere, Placements, der zu leise Turm, die Commons, Karten ohne Kosten. **Woche 2** Skizzenbücher, Ladder, Teobalt (je nach `tf_*`), die Insel-Umrundung. **Woche 3** der Freshman Cup, an dem sie teilnimmt, weil Mizune will; Moray bekommt eine Kostenzeile; die Umrundung findet statt oder wird verschoben. **Woche 4** wird sie zum ersten Mal leise: Sie merkt, dass jemand wartet, und weiß nicht, was sie damit soll.

Rowan bekommt je Stufe: **Stranger** Tiere und Fakten. **Friendly** die stehende Einladung zu den Tide Pools, Kartenentwürfe, die Brüder. **Friend** den freigehaltenen Stein, Moray zum Fertigmachen, den Grund fürs Meer. **Trusted** (ab Woche 2 erreichbar) das achte Skizzenbuch und die Bitte, die Umrundung ganz mitzuzählen.

Ortsfassungen: Der Code hat acht Plätze (`STORY.talkAt`). Neue Zeilen sollen den Ort nennen, an dem sie steht, und dürfen nie im Trockenen sitzen, ohne das zu bemerken („I've been dry for forty minutes. I'm going strange.“).

### Plan (Phase × Stufe)
**post_placement (Tag 1, Tide Pools)** — Lage: Gerald, Placements 1–2.
- Stranger: Vorstellung steht im Code. Neu nur, wenn `chat_freddie_1` gesetzt ist: "You again! Good. I need a second opinion on whether that's a starfish or a very flat lie."
- Friendly (Fähre gut gelaufen): "I drew the girl who beat me last as an eel. I'm going to give it to her. Do you think she'll be pleased? Eels are very underrated." · Option: "Give it to her. Eels are tremendous." → AFF +1 „Agreed about eels“; Flag neu `freddie_eel_gift`.
- Friend / Trusted: entfallen (Tag 1).

**evening1 (Tag 1, Commons-Ufer nach dem Abendessen)** — Lage: Mamas zwei Portionen, Oktopus auf der Bank.
- Stranger: Codezeilen genügen.
- Friendly: "The Tower's got a man who pours your water. I said I could pour my own. He looked so sad I let him do it twice." · Option: "Come down to the Commons for supper. Every night." → LEARN `freddie_x_prefers_commons`, AFF +1 „Invited me to the noise“.
- Friend / Trusted: entfallen.

**day2 (Tafel, Tower-Führung)** — Lage: „hundred-and-thirties“, Führung „by invitation“.
- Stranger: Codezeilen.
- Friendly: "My room has its own bath. I've never had my own anything. I sat in it with my clothes on, just to see." · Option: "Was it nice?" → "It was QUIET." LEARN `freddie_x_spectral_suite`, AFF +1.
- Friend / Trusted: entfallen.

**classes (Tag 3, 5)** — Lage: Krabbenkarte, Kosten.
- Stranger: "Seven pencils. One's waterproof. I've already used it, so now I've got six and a damp one."
- Friendly: "Chuck says every card is a deal. You give something, you get something. I said a crab doesn't give anything. He said, then it's a very good card." · Option: "Let me try the numbers." → Rowan schlägt Kosten vor; sie streicht sie und schreibt sie wieder hin; LEARN `freddie_x_bad_at_sums`, AFF +1 „Did a sum for me“.
- Friend (Tag 5 möglich): "I've drawn you. As an octopus. You're halfway out of a jar." · Option: "Why halfway?" → "You haven't decided yet. Octopuses never decide until they're already out." LEARN `freddie_x_sea_creatures`, AFF +1.
- Trusted: entfällt.

**club_fair (Tag 3–4)** — Lage: Swim Squad, Outdoor-Club.
- Stranger: Codezeilen.
- Friendly: "Swim squad trains at half past six at the pool. A POOL. It's got corners. Water shouldn't have corners." · Option: "Come to the pool once. For Sunny." → AFF +1 „Talked me into corners“; neu (Vorschlag) `freddie_x_hates_corners`.
- Friend: "The outdoor club decided the sea counts. Technically. I'm the only member who's technically." · Option: "Make me technical too." → gemeinsame Morgenrunde; Flag neu `freddie_outdoor_buddy`, AFF +2.
- Trusted: entfällt.

**bonfire (Tag 5–6)** — Lage: per Meer gekommen, Muschel, Tanz (mit Teobalt, `teobalt_x_danced_freddie`).
- Stranger: Codezeilen (Handtuch-Option bleibt).
- Friendly: mit `teobalt_x_danced_freddie`: "I asked the clipboard man to dance. He wrote it down first. Then he forgot to count. That's the best bit of anyone's evening." · Option: "He likes you, you know." → "Everyone likes me. He *writes it down*." LEARN `teobalt_x_fond_of_freddie`, AFF +1.
- Friend: "Fire makes people kind. Water makes them honest. You want both, really." · Option: "Which one are you?" → "Wet." AFF +1.
- Trusted: entfällt.

**tod (Tag 3–4)** — Sie war nicht dabei (Fiona fragte nicht). Code deckt es ab; eine Zusatzzeile ab Friendly:
- Friendly / Friend: "If anyone had dared me, I'd have done it before they finished the sentence. That's why nobody dares me. It's no fun." · Option: "I dare you to stay dry for an hour." → sie hält es zwölf Minuten aus; AFF +1 „Tried to beat me at my own thing“.
- Stranger / Trusted: entfallen (Stranger: Codezeilen; Trusted nicht erreichbar).

**town (Tag 6–7)** — Lage: Fischmarkt, Oktopus, Skizzenbücher.
- Stranger: Codezeilen. „Bruise“ nicht wieder aufgreifen.
- Friendly: "I asked the fishmonger where they come from. He said 'the sea'. That's the best answer I've had all week." · Option: "Draw him as something." → Sie zeichnet ihn als Zackenbarsch; AFF +1.
- Friend: "I've got seven books now and I don't want to start any of them. Starting's the worst bit. The first page has to be right." · Option: "Start with me. I'll be wrong on purpose." → sie zeichnet Rowan auf Seite eins, absichtlich schief; AFF +2 „Started my book for me“; Flag neu `freddie_book_one_rowan`.
- Trusted: entfällt.

**beach (Tag 7)** — Lage: vier Mal zum Felsen, Insel-Umrundung angeboten.
- Stranger: Codezeilen.
- Friendly: "Sunny whistled. I waved. That's how we talk now." · Option: "Race you to the rock." → Rowan verliert deutlich; „well swum“ von ihr zuerst (Vorstufe zu `freddie_x_well_swum`), AFF +1.
- Friend: mit `talk_freddie_swim_deal`: "Two days and sandwiches. I've decided on the sandwiches already. Cheese, and more cheese." · Option: "I'll walk the coast path while you swim. I'll be at every bay." → AFF +2 „Said he'd be at every bay“; Flag neu `freddie_swim_shore_watch` (Vorstufe zum Warten-Motiv).
- Trusted: entfällt.

**Woche 2 (Tag 8–14)** — Lage: Ladder-Blatt, elf Kreaturen, Teobalt (`tf_coda`), Umrundung geplant.
- Stranger: "Eleven creatures. Four are cards. Seven are friends. One's both, and I'm not telling which."
- Friendly: "Mizune won me another one. I've started thanking him out loud. People stare." · Option: "Let me play you. No Mizune." → Duell; sie verliert gern; LEARN `freddie_x_well_swum`, AFF +1.
- Friend: mit `tf_together`: "06:40, every day, no end date. He wrote that. I've never been on anybody's schedule before." · Option: "How does it feel?" → "Like somebody holding the towel." LEARN `freddie_x_nobody_waited` (wenn noch offen), AFF +2.
- Trusted: "Will you count? The whole way round. Not out loud. Just count, and not skip any." · Option: "I won't skip the sevens." → AFF +3 „Knew about the sevens“ (nur bei `freddie_x_brothers_cheated`); Flag neu `freddie_counter_rowan`.

**Woche 3 (Tag 15–21)** — Lage: Freshman Cup (16–18), Umrundung (zwei Tage) oder Verschiebung.
- Stranger: "I'm in the Cup! Mizune signed me up. Not literally. He's a card."
- Friendly: "Moray's got a cost. Two, and you have to put a card back in the sea. Teobalt cried a bit. Out of relief." · Option: "Play Moray in the Cup." → AFF +1; Flag neu `freddie_moray_cup`.
- Friend: mit `talk_freddie_swim_deal`: Umrundung. "Day one done. I've got blisters on my hands from the water. Is that possible? It's possible. FACT." · Option: Am Ufer warten, wo sie herauskommt. → AFF +2 „Was at the bay“; LEARN neu `freddie_x_round_island` (*Sie ist die Insel einmal ganz umrundet.*).
- Trusted: "Tomorrow I'm going round the other way. You don't have to come. I'd like it if you came." · Option: "I'll be there before you are." → AFF +2; Flag `freddie_swim_in` eingelöst.

**Woche 4 (Tag 22–26)** — Entwicklung: Sie bemerkt das Warten und wird kurz still.
- Stranger: "Twenty-six days and I've drawn a hundred and four creatures. FACT: I've slept about nine hours a night. The sea is very tiring."
- Friendly: "I swam round the point today and there was nobody there, and I didn't mind, and that's how I know I've changed." · Option: "Who'd you want there?" → sie lacht und taucht; AFF +1.
- Friend: "You were on the rock. I saw you from the buoy. I nearly swallowed the sea." · Option: "I'll be on the rock tomorrow, too." → LEARN `freddie_x_nobody_waited`, AFF +2.
- Trusted: Sie zeigt das achte Skizzenbuch (neu, Vorschlag): nur Leute, nicht als Tiere. "This one's different. These are just people. You're on page three. Don't look at page three." · Option: Seite drei nicht ansehen. → AFF +2 „Didn't look“; LEARN neu `freddie_x_eighth_book`.

## Lücken und Ideen
- [ ] **Uhrzeit klären:** Vorratszeile „half past seven till nine“ widerspricht 06:40. Vorschlag: „Buoy at twenty to seven, then the long swim till nine.“
- [ ] **`freddie_gave_arrows` einlösen:** Rowan spielt Aquatic Arrows in einem Duell gegen sie; sie ist empört und gerührt („You *promised* to mostly look at it!“).
- [ ] **`freddie_talked_down` / `freddie_jumped` getrennt fortführen:** je eine Woche-2-Zeile, die an die Fähre erinnert, ohne die andere Fassung zu verraten.
- [ ] **Campus Store ab fünf:** Freetime-Fassung am Kassentresen (bisher nur im Vorrat). Sie verkauft Hüllen und rät davon ab, weil Tomi recht hat.
- [ ] **Familie ab Friendly:** eine kurze Zeile über die Mutter („give it an hour“), ohne Vater, ohne Tragik.
- [ ] **Eberhart als Hummer:** sie zeigt ihm die Zeichnung, er bedankt sich mit Verbeugung. Komische Doppelbegegnung.
- [ ] **Baylee im Flachwasser:** Freddie und Sunny zusammen, Rowan hilft. Bereitet Sunnys Bibel-Event `sunny_e2` vor.
- [ ] **Umrundung als eigene Szene:** zwei Tage in Woche 3, Rowan an der Küste, Sandwiches, die Sieben nicht ausgelassen. Liest `freddie_swim_in` und `talk_freddie_swim_deal`.

Vorrat (neu):
- `{ when: (s) => s.minutes >= 400 && s.minutes < 450, t: "\"Buoy and back! Twenty to seven! I'll be out in fourteen minutes. Thirteen if a fish chases me.\"" }`
- `{ when: (s) => DOW(s) !== 6 && s.minutes >= 1020 && s.minutes < 1200, t: "\"I'm on the till! Don't buy the sleeves. I'm supposed to say that more quietly.\"" }`
- `{ when: F("freddie_gave_arrows"), t: "\"Have you been looking at the Arrows? Only looking? Good. Keep looking.\"" }`
- `{ when: F("freddie_held_jacket"), t: "\"Jacket man! Hold this.\" She hands you a shell with something in it. \"Don't ask what. It's asleep.\"" }`
- `{ when: (s) => s.day >= 15, t: "\"FACT: a sea cucumber can throw its insides at you and grow new ones. I'm telling you because nobody else will.\"" }`
- `{ when: (s) => s.day >= 22 && BOND(s, "freddie") >= 2, t: "\"I looked for you from the buoy this morning. You weren't there. That was fine. I'm only mentioning it.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.freddie.schedule`): weekday: Morning beach_cove, Midday design_lab, Afternoon tide_pools, Evening campus_store, Night spectral_suite · weekend: Morning beach_cove, Midday fish_market, Afternoon tide_pools, Evening commons_shore, Night spectral_terrace

**Plätze im Spiel** (`STORY.talkAt`, 12): `tide_pools` (g2_freddie_post), `commons_shore` (g2_freddie_eve), `quad` (g2_freddie_fair), `bonfire_pit` (g2_freddie_bonf), `fish_market` (g2_freddie_town), `beach_cove` (g2_freddie_beach), `commons_shore` (g2_freddie_swim), `spectral_terrace` (g2_freddie_terrace), `w_breakwater_end` (q_freddie_dive1), `w_breakwater_end` (q_freddie_eels), `commons_shore` (sd2_ev), `commons_shore` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js freddie --day N`.

### Gesprächsstufen (`talk_freddie_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 15 | 6 | 0 | **0** | 7 Fakten |
| evening1 | 1 | `Grund` | 14 | 7 | 0 | **0** | 2 Fakten |
| day2 | 2 | `Grund` `tide_pools` `spectral_terrace` | 25 | 9 | 0 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 15 | 6 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 14 | 6 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 14 | 5 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 12 | 4 | 0 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 11 | 3 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `campus_store` `Grund` | 21 | 8 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 11 | 3 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:3769` (13 Zeilen):

- [UPK()] "Ooh! …! Is there water involved? There should always be water involved."
- [(s) => s.minutes >= 420 && s.minutes < 540] "Morning swim behind the Commons row, twenty to seven, out to the buoy and back! The water's warm and the fish are rude!"
- [(s) => s.minutes >= 660 && s.minutes < 1020] "I'm at the tide pools till five, most days. There's a starfish called Gerald who's been ignoring me all week."
- [(s) => s.day >= 8 && DOW(s) !== 6 && s.minutes >= 1020 && s.minutes < 1200] "I'm on the till at the campus store from five! Come and buy something! Not sleeves. Tomi says they're overpriced, and Tomi's always right about sleeves."
- [AND(AFTN, WET_)] "It's RAINING! Nobody's in! I've got the WHOLE sea! You're wet already in there, so it doesn't count!"
- [AND(AFTN, SUNNY_)] "Isn't it GORGEOUS? Thirty degrees and the sea's like soup! Lovely soup! Soup with fish in it!"
- [immer] "I've made friends with the names either side of mine on the ladder! When one of us goes up, we all wave."
- [KN("freddie_x_mizune")] freddie_x_mizune … "Mizune won me a game on the Terraces yesterday. I just held the cards. He's very modest about it."
- [immer] "The concierge at the Tower has started leaving a towel by the side door. Just the one. Folded." A conspiratorial lean. "I think it's a truce."
- [(s) => s.day >= 8 && !(STORY.quest && ((STORY.quest.done && STORY.quest.done(s, "freddie"…] )) || (STORY.quest.running && STORY.quest.running(s, … )))) && !(s.flags || {}).q_freddie_lapsed, t: `
- [(s) => !!(STORY.quest && STORY.quest.done && STORY.quest.done(s, "freddie"))] )), t: `
- [(s) => !!(s.scenesDone || {}).sunfred_count] "Sunny counts me every day before supper! She rounds DOWN. It's the only thing wrong with her. Well. The main thing."
- [(s) => !!(STORY.romance && STORY.romance.route(s) === "sunny") && ((s.vars || {}).sunny_s…] ) && ((s.vars || {}).sunny_step || 0) >= 2, t: `

### Abdeckung (Ziel: für jede Phase × Stufe eigene Zeilen)

| Phase | Stranger | Friendly | Friend | Trusted |
|---|---|---|---|---|
| post_placement | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| evening1 | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| day2 | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| classes | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| club_fair | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| bonfire | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| town | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| beach | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| tod | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| Woche 2 (Tag 8–14) | week2 + 2 Tageszeilen | week2 + 2 Tageszeilen | week2 + 2 Tageszeilen | week2 + 2 Tageszeilen |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("freddie", n)` bzw. `BOND(s, "freddie")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- keine
<!-- GEN:END -->
