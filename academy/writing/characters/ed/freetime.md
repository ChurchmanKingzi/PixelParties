---
id: ed
kind: freetime
---

# Ed Venture — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_ed_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Klang:** Ed ist laut, hell und vorwärts gelehnt. Jeder Auftritt bringt einen neuen Ort, einen neuen Plan oder eine neue Schramme, von der er erzählt, aber keine, die man sieht. „Is it dangerous?“ kommt höchstens einmal je Szene, und in den neuen Zeilen eher seltener als bisher, weil der Tic schon dicht verteilt ist.

**Je Stufe:** Er wird mit steigender Zuneigung nicht ruhiger, aber er wendet sich Rowan zu.
- **Stranger:** Er erzählt, wo er hinwill.
- **Friendly:** Er fragt, ob Rowan mitkommt.
- **Friend:** Er fragt Rowan, OB er gehen soll, und hört einmal auf die Antwort.
- **Trusted:** in Akt 1 nicht erreichbar (Spanne bis Tag 26 höchstens 60). Der Hut und Cody gehören nach Tag 27.

**Belohnung und Strafe:**
- **Plus:** mitkommen, ehrlich „das ist wirklich gefährlich“ sagen, Knoten lernen, Jerky teilen, über das Abenteuer lachen.
- **Minus:** „be careful“ als Abschied, Zäune wollen, Stillsitzen verordnen, den Hut anfassen, ihn absichtlich zurücklassen.

**Woche 3/4 zeigen Entwicklung:** nach der Expedition Nummer zwei (Tag 16–18) ein erster Moment, in dem Ed vor einem Ort stehen bleibt, weil Rowan es sagt, und es nicht bereut. Dazu eine Andeutung, dass er Rowan auf seine Liste setzt (als Person, nicht als Ort). Keine Schäden über Kratzer hinaus, keine Krankenstation-Szene, kein Vorzeichen auf Tag 26, und das Verschlafen-Motiv nicht ausbauen.

**PLAN**

Legende: **S** Stranger, **Fy** Friendly, **Fr** Friend. Trusted ist überall „—“ (in Akt 1 nicht erreichbar). Staffeln mit `BOND(s, "ed") >= n`.

- **post_placement (Tag 1):**
  - **S:** Vogel im Dome, Seil (bestehend).
  - **Fy:** Option *"I looked for your bird too. Found it."* (nur `pl_ed_bird`) → „YOU SAW IT? Brown? Little? Mean face?“ Ergebnis: AFF +1 („Saw my bird“).
  - **Fr:** — (Tag 1 höchstens 42).
- **evening1 (Tag 1):**
  - **S:** Mama und die Liste, Palstek (bestehend).
  - **Fy:** Option *"What's at the top of the list?"* → „The crater. Then the lava tubes. Then the crater again, from the other side.“ Ergebnis: `ed_x_forbidden_list` (falls neu), AFF +1.
  - **Fr:** — (Tag 1 nicht erreichbar).
- **day2 (Tag 2):**
  - **S:** „Never alone“, Buddy (bestehend).
  - **Fy:** Option *"Show me the map on your railing."* → „Red's forbidden. Double red's REALLY forbidden. Tick's been there.“ A pause. „No ticks yet. It's day two.“ Ergebnis: `ed_x_forbidden_map`, AFF +1.
  - **Fr:** — (Tag 2 höchstens 50).
- **classes (Tag 3, 5):**
  - **S:** Probability, „Look. Not copy.“ (bestehend).
  - **Fy:** Option *"Do it on the roof with me. You think better up there, right?"* (nur `ed_x_roof_homework`) → „You'd come UP?“ Ergebnis: AFF +2, neu (Vorschlag) `ed_x_roof_buddy`.
  - **Fr:** (Tag 3–5 höchstens ~55.) Option *"Read it to me. Out loud. Once."* → He does. Halfway through he stops. „…Oh. It's just the dice thing.“ Ergebnis: AFF +1 („Helped without a lecture“, `ed_like_5`).
- **club_fair (Tag 3–4):**
  - **S:** Outdoor-Club, Viktor (bestehend).
  - **Fy:** Option *"I'll tell you the safety talk. The short version."* → „There's a SHORT version?“ Ergebnis: `ed_dislike_3` (umgangen), AFF +1.
  - **Fr:** Option *"Sign me up for the next trip. Write 'and back' after my name."* → „Cormac does that! Why does everybody do that?“ Ergebnis: AFF +1, Bezug auf Cormac.
- **bonfire (Tag 5–6):**
  - **S:** Hotdogs, Fionas Geschichte, Krabbe auf dem Hut (bestehend).
  - **Fy:** Guitar No. 6. Option *"Play the cheerful one again."* → „They're ALL the cheerful one!“ Ergebnis: `ed_9`, AFF +1.
  - **Fr:** Option *Sit with him by the fire and let him explain the stars, wrongly.* → „That's the Big Steer. That one's Little Steer. I made them up. They're still there.“ Ergebnis: AFF +1, neu (Vorschlag) `ed_x_made_up_stars`.
- **town (Tag 6–7):**
  - **S:** Seil für vier SC, Wahrsagerin (bestehend).
  - **Fy:** Option *Buy a bag of jerky and split it.* → „Portable FOOD.“ He looks at it the way other people look at jewelry. Ergebnis: `ed_like_7`, AFF +1.
  - **Fr:** Option *"'Further than you should' — should's a fence, isn't it?"* → He stops. „…Huh.“ Then beams. „Yeah. Yeah, it is.“ Ergebnis: `ed_x_fence_means` (falls neu), AFF +1.
- **beach (Tag 7):**
  - **S:** Rocks, Strömung (bestehend).
  - **Fy:** Option *Race him to the waterline, and lose.* → „You LET me —“ He thinks. „No you didn't. I'm fast.“ Ergebnis: AFF +1.
  - **Fr:** nach `ed_x_hears_actually`. „You said that bit was dangerous. Properly. So I didn't.“ A pause. „It was weird. Not bad weird.“ Ergebnis: AFF +1.
- **tod (Tag 3–4):**
  - **S:** um neun eingeschlafen (bestehend).
  - **Fy:** Option *"You'd have won the dares, though."* → „I WOULD have.“ Then, cheerfully: „Next time knock HARD. I sleep like a dropped saddle.“ AFF +1.
  - **Fr:** — (Tag 3–4 höchstens ~50). Das Verschlafen-Motiv nicht vertiefen (reimt auf `ed_6`).
- **Woche 2 (Tag 8–14):**
  - **S:** Expedition Nummer eins (bestehend).
  - **Fy:** Bibel e1. Option *"Cliff path, this afternoon. Just steep. I'll come."* → „JUST steep?“ Then: „Okay. Steep's a start.“ Ergebnis: Flag `ed_e1_walk` (Vorschlag), AFF +2. Rückweg: Er rutscht, Rowan hält ihn am Gürtel, beide lachen.
  - **Fr:** Option *"What's the map over your bunk? The one with the ticks."* (Bibel e2, zweite Hälfte) → „Everything marked DANGER. Ticks are where I've been.“ A pause. „Some of the crosses are from home. I brought them.“ Ergebnis: `ed_2`, neu (Vorschlag) `ed_x_home_crosses`, AFF +1. Nicht weiterfragen lassen.
- **Woche 3 (Tag 15–21):**
  - **S:** Expedition Nummer zwei (Tag 16–18, s. `umb_ed_two`). Danach: „Somebody's been IN! I keep telling people. Nobody's as excited as me.“
  - **Fy:** Nachklang je nach Flag. `umb_ed_belt`: „You grabbed my BELT.“ `umb_ed_ledge`/`steered`: „The LEDGE! Over the WATER!“ `umb_ed_silas`: „The old guy said 'Not that one, lad.' Like he knew which one.“ Ergebnis: je AFF +1, keine neuen Fakten.
  - **Fr:** Ed fragt vorher. „Lava tubes Saturday. Is it dangerous?“ This time it is a real question, to you. Option *"Yes. Go with Viktor or don't go."* → „…Okay. With Viktor.“ Ergebnis: neu (Vorschlag) `ed_x_asks_rowan_first`, AFF +2. Option *"Go on, then."* → AFF +1, aber kein Fakt.
- **Woche 4 (Tag 22–26):**
  - **S:** Geisterwache (Tag 22). Ob Ed dabei war, legt der Code nicht fest; darum nur eine neutrale Zeile: „A GHOST? On the QUAD? Is it dangerous?“ (einmal).
  - **Fy:** Draft-Vorabend (Tag 25). „A hundred and fifty coins and I'm buying ROPE. No. Cards. Rope and cards.“ AFF 0.
  - **Fr:** Er zeigt Rowan die Liste. Unter den Orten steht ein Name. „That's you. You're not a place. I just didn't want to lose you off it.“ Ergebnis: neu (Vorschlag) `ed_x_rowan_on_list`, AFF +2. Ohne Abschiedston (RULES 9).

## Lücken und Ideen
- [ ] **Affection-Staffelung fehlt überall:** Fy/Fr-Zellen oben als `BOND(s, "ed")`-Zweige einbauen.
- [ ] **Woche 3/4 haben keine Zeilen:** Zellen oben in den Vorrat (`93-talk-g2.js:1024`) mit `s.day >= 15` / `>= 22`.
- [ ] **Bibel e1 („Which way“) hat keine Szene:** Klippenpfad/Wasserfall/Gezeitentümpel in Woche 2, nur steil, heil zurück. Kein Schaden.
- [ ] **Bibel e2 („Great bush“):** In Akt 1 höchstens die harmlose Hälfte (Karte über der Koje). Die echte Klemme samt Verarzten nur bis zur Kratzer-Grenze, sonst nach Akt 2.
- [ ] **Flags aus `umb_ed_two` werden nirgends gelesen:** `umb_ed_belt`, `umb_ed_ledge`, `umb_ed_silas`, `umb_ed_steered`, `umb_ed_kept_out`. Nachklang in Woche 3 (s. Plan).
- [ ] **Ungelesen:** `ed_gave_smug_coin` / `ed_gift_refused`. „Still got the coin? Rub it before Ranked.“ bzw. Ed bietet die Karte nicht noch einmal an.
- [ ] **Ungelesen:** `pl_ed_bird`. Der Vogel im Dome als kleiner Running Gag in Woche 2.
- [ ] **`ed_like_2` (Mutprobe) ist offen:** Rowan fordert Ed zu etwas Harmlosem heraus („Eat the whole chili without water“). AFF +1.
- [ ] **`ed_3` (Krankenstation) ist offen:** nur als Erzählung über Camilles Keksdose, keine Szene dort (Akt-1-Grenze).
- [ ] **`ed_deck` ist offen:** Freetime-Zeile über Monkee Rodeo (Profil, Dialogprobe Karten).

Vorratszeilen:
- `{ when: (s) => s.day >= 15, t: "\"Somebody's been IN! At Umbra House! I keep telling people!\" He spreads his hands. \"Nobody's as excited as me. That's okay. I've got enough for everybody.\"" }`
- `{ when: (s) => s.day >= 15 && BOND(s, "ed") >= 1, t: "\"Silas left a rope by the cliff path. Just LEFT it. Coiled up nice.\" A pause. \"I think that's a present. I think old guys give presents like that.\"" }`
- `{ when: (s) => s.day >= 15 && s.minutes < 600, t: "\"Viktor's carrying two water bottles again. One's mine. He won't say it's mine.\" He beams. \"It's mine.\"" }`
- `{ when: (s) => s.day >= 22, t: "\"Four weeks! My list's got twenty-six things on it. Nine ticks!\" A pause. \"Mom says nine's plenty. Mom's never seen the list.\"" }`
- `{ when: (s) => s.day >= 22 && BOND(s, "ed") >= 2, t: "\"Inya called me an idiot three times this week.\" He counts on his fingers, delighted. \"She's never said it to anybody else three times. I asked.\"" }`
- `{ when: (s) => s.minutes >= 1200, t: "\"I wrote home. Two pages. One was a map.\" He grins. \"Dad'll check it against the atlas. He always checks.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.ed.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon jungle_trail, Evening commons_kitchen, Night commons_room · weekend: Morning waterfall, Midday cliff_path, Afternoon tide_pools, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 16): `beach_cove` (g2_ed_post), `commons_beach` (g2_ed_eve), `quad` (g2_ed_fair), `bonfire_pit` (g2_ed_bonf), `main_street` (g2_ed_town), `night_market` (g2_ed_market), `beach_cove` (g2_ed_beach), `beach_cove` (g2_ed_rocks), `w_point_wreck` (q_ed_bell), `w_flow_edge` (q_ed_warm), `sea_cave` (q_ed_organ), `w_stacks_view` (q_ed_stacks), `commons_beach` (q_ed_bunk), `commons_beach` (q_ed_still), `bonfire_pit` (sd2_ev), `commons_kitchen` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js ed --day N`.

### Gesprächsstufen (`talk_ed_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 18 | 6 | 1 | **0** | 12 Fakten |
| evening1 | 1 | `Grund` | 12 | 6 | 0 | **0** | 6 Fakten |
| day2 | 2 | `Grund` `commons_beach` `cafeteria` `gym` `beach_cove` `main_street` | 59 | 20 | 1 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 24 | 5 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 21 | 3 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 29 | 9 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 24 | 6 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 24 | 4 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 29 | 8 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 22 | 3 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:1100` (9 Zeilen):

- [UPK()] "Did you hear? …! Is it dangerous? It's probably not dangerous. I'm going anyway!"
- [(s) => s.minutes >= 420 && s.minutes < 660] "Morning! I'm working on my list! It's onto the back of the page! I'm going to need a second page!"
- [(s) => s.minutes >= 720 && s.minutes < 840] "I'm going to the arcade in town at lunch. There's a claw machine I think is rigged. I'm going to find out HOW rigged."
- [AND(AFTN, SUNNY_)] "There's a WINDOW for the rocks past the cove! After they stop being too hot and before they start being underwater! It's about nine minutes! I've hit it once!"
- [immer] "I played a second-year with spiders on the Terraces! I lost! It was GREAT! He had a spider that ate my monkey!"
- [(s) => !!s.flags["met_viktor"] && s.minutes >= 420 && s.minutes < 840] met_viktor … "Viktor's usually up at the lighthouse in the mornings. He says he's mapping. I think he's just looking at the sea really hard."
- [(s) => s.day === 3 && s.minutes >= 630 && !!s.flags["met_viktor"] && !(s.scenesDone || {}…] met_viktor … umb_rollcall … "Lore was WEIRD. Professor Ashdown read the roll and said Viktor's name like it was HOT. Like a pan handle!" He thinks. "He sat at …
- [ED_EXP] "Expedition Number One! Tide pools, three o'clock …, low water! Bring nothing you mind losing! That's the whole rule!"
- [(s) => s.minutes >= 1080] "The rope man on Main Street says if I can tie a monkey's fist with my eyes shut, I get a whole yard for free!" He shuts his eyes and moves his fingers. "I'm p…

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
| Woche 2 (Tag 8–14) | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("ed", n)` bzw. `BOND(s, "ed")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:ed_dislike_5` „Anyone touching the hat“ in `talk_ed_post_placement`
- `knows:ed_x_arena_ledge` „On the orientation tour he climbed onto the ledge under the Great Arena banners…“ in `talk_ed_day2@cafeteria`
<!-- GEN:END -->
