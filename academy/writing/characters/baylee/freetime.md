---
id: baylee
kind: freetime
---

# Baylee Halvorsen — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_baylee_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Klang:** Baylee spricht ein bis drei kurze Sätze, dazwischen „A pause.“. Längere Sätze sagt er nur bei Tieren, Wetter und Dinosauriern. Er beginnt selten ein Thema; meistens meldet er einen Zustand („Fixed the step.“, „Sheet's up.“). Rowan bekommt Optionen, die Schweigen erlauben (*Nod.*, *Sit down beside him.*), und die sind oft die besten. Der Tic (er entschuldigt sich, wenn ihn jemand anrempelt) passt in Gedränge-Phasen: Board, Club Fair, Markt.

**Je Stufe:** Bei höherer Zuneigung redet er nicht mehr, aber die Pausen werden kürzer, und er bietet Arbeit an.
- **Stranger:** Er macht Platz.
- **Friendly:** Kaffee, Kartentext, Dinosaurier.
- **Friend:** Er erzählt von der Farm, nachts, unaufgefordert.
- **Trusted:** in Akt 1 nicht erreichbar (Spanne bis Tag 26 höchstens 70). Was dort stünde (`baylee_9`, Bibel e3), gehört nach Tag 27.

**Belohnung und Strafe:**
- **Plus:** stille Gesellschaft, geteilte Arbeit, langsames Lesen, Freundlichkeit zu Tieren und zu Livvie.
- **Minus:** Größenwitze, ihn zum Reden drängen, ihn vor anderen ausrufen, Verschwendung.

**Woche 3/4 zeigen Entwicklung:** Er schwimmt ein Stück (mit Sunny), stellt einmal etwas für sich hin (ein Wunsch, eine Bitte), und er sagt Rowan beim Namen. Keine Hervorhebung als Opfer, keine Vorahnung (RULES 9).

**PLAN**

Legende: **S** Stranger, **Fy** Friendly, **Fr** Friend. Trusted ist überall „—“ (in Akt 1 nicht erreichbar). Staffeln mit `BOND(s, "baylee") >= n`.

- **post_placement (Tag 1):**
  - **S:** Bilanz, „Good game.“ (bestehend).
  - **Fy:** Option *"Show me the Trex. The real one."* → „Bigger than the card. Arms are wrong.“ A pause. „Always wrong.“ Ergebnis: `baylee_4`, `baylee_like_5`, AFF +1.
  - **Fr:** (Tag 1 höchstens 47.) Zelle entfällt.
- **evening1 (Tag 1):**
  - **S:** Meer und Gezeiten (bestehend).
  - **Fy:** Option *"Want the bunk by the window? More sky."* → „…Yup.“ A pause. „Thanks.“ Ergebnis: `baylee_x_likes_sky`, AFF +1, neu (Vorschlag) Flag `baylee_window_bunk`.
  - **Fr:** Zelle entfällt (Tag 1 nicht erreichbar).
- **day2 (Tag 2):**
  - **S:** dritter Schritt (bestehend).
  - **Fy:** Bibel e1. Option *Get up at half past four and hold the board while he nails it.* → „Hold it there.“ Long pause. „Good.“ Ergebnis: `baylee_like_7`, AFF +2, Flag `baylee_e1_morning` (Vorschlag).
  - **Fr:** Option *Sit on the step with him and say nothing.* → After a long time: „Gulls.“ A pause. „Named that one Daisy.“ Ergebnis: neu (Vorschlag) `baylee_x_gull_names` („He names the bungalow gulls after cows“, Bibel), AFF +2.
- **classes (Tag 3, 5):**
  - **S:** Kartentext zweimal lesen (bestehend).
  - **Fy:** Option *"This one says 'may'. Read it with me?"* → „'May'.“ He taps it. „Lose to 'may' all the time.“ Ergebnis: `baylee_like_2`, AFF +1.
  - **Fr:** Bibliothek, Regelstudium (Bibel e2, zweite Hälfte). Option *Stay till he's done the whole sheet.* → „Took an hour.“ A pause. „You stayed the hour.“ Ergebnis: AFF +2.
- **club_fair (Tag 3–4):**
  - **S:** Gartenclub, Lifeguard (bestehend). Tic im Gedränge: „Sorry. Didn't see you behind me.“
  - **Fy:** Option *"Can I come on Thursday? To the greenhouse."* → „Trays need doing.“ A pause. „Bring a hat.“ Ergebnis: `baylee_x_greenhouse`, AFF +1.
  - **Fr:** Die Liste der Schwimmer. „Wrote me down.“ A pause. „Might as well learn, then.“ Kein neuer Fakt; bereitet Sunny (ab Tag 9) vor.
- **bonfire (Tag 5–6):**
  - **S:** Holz, Kalb (bestehend).
  - **Fy:** Option *Carry the last log with him without being asked.* → „Other end.“ That is all. Ergebnis: `baylee_like_7`, AFF +1.
  - **Fr:** Option *"What happened to the calf?"* (nur `baylee_x_shell_story`) → „Grew.“ A pause. „Was a good cow.“ Nur „was“, keine Erklärung. Ergebnis: neu (Vorschlag) `baylee_x_calf_grew`, AFF +1. Gate für `baylee_7` später.
- **town (Tag 6–7):**
  - **S:** Boote schwimmen (bestehend).
  - **Fy:** Pfandleihe, Dinosaurier-Feldführer (Bibel-Geschenk). Option *"There's a dinosaur book in the pawn shop window."* → „Seen it.“ A pause. „Too dear.“ Ergebnis: AFF 0; Geschenk-Anknüpfung.
  - **Fr:** Option *"What's the number for this week?"* (nur `baylee_6`) → „Same as last.“ A pause. „Sent it.“ Ergebnis: AFF +1 („Didn't ask the amount“).
- **beach (Tag 7):**
  - **S:** Knie-Linie, Sonnenbrand (bestehend).
  - **Fy:** Option *Stand at his line in the water with him.* → „Knees.“ A pause. „That's far enough today.“ Ergebnis: `baylee_5` (wenn neu), AFF +1.
  - **Fr:** Option *Hand him the sunscreen without a word.* → He puts it on, slowly, all of it. „…Thanks.“ Ergebnis: AFF +1 (Bibel-Geschenk „Sunscreen“).
- **tod (Tag 3–4):**
  - **S:** Branden (bestehend).
  - **Fy:** Option *"Branden says you let him win."* → „Didn't.“ A longer pause. „He'd know.“ Ergebnis: AFF +1.
  - **Fr:** (Tag 3–4 höchstens ~60.) Option *"You'd have liked the fire."* → „Liked the path better.“ A pause. „Quiet. Kid talked. Good kid.“
- **Woche 2 (Tag 8–14):**
  - **S:** Sheet, Schlafreden (bestehend).
  - **Fy:** Livvie, ab Tag 10. Rowan sieht das halbe Frühstück auf dem Fensterbrett. Option *Say nothing; put an apple next to it.* → Baylee sees. He says nothing either. Later: „Good apple.“ Ergebnis: `baylee_like_6`, AFF +2.
  - **Fr:** Bibel e2, flaches Wasser mit Sunny (ab Tag 9). „Hips.“ A pause. „Then we'll see.“ Danach erzählt er von der Farm: „Seventy head. Before.“ Ergebnis: neu (Vorschlag) `baylee_x_seventy_head`, AFF +2.
- **Woche 3 (Tag 15–21):**
  - **S:** „Swam.“ A pause. „Bit. Sunny counted four strokes. I counted three. She's kinder.“
  - **Fy:** Option *"You named the gulls after your cows?"* (nur `baylee_x_gull_names`) → „Big Ruth's on the roof.“ A pause. „Professor's the one that steals.“ AFF +1.
  - **Fr:** `baylee_7`, nachts in B7, gegatet `s.day >= 15 && BOND(s, "baylee") >= 2 && s.minutes >= 1320`. „Sold the herd. Spring.“ A long pause. „Dad split it five ways. Said go be something that isn't this.“ A longer one. „Didn't want to be anything else.“ Option *"It's not wasted, Baylee."* → AFF +2. Option *Say nothing. Stay awake till he sleeps.* → AFF +2. Option *"So you spent the cow money on cards?"* → AFF −2 („Said it out loud“).
- **Woche 4 (Tag 22–26):**
  - **S:** „Four weeks.“ A pause. „Step's held.“
  - **Fy:** Er bittet um etwas, zum ersten Mal. „Need a hand Saturday. Mama's shutters.“ A pause. „If you're not busy.“ Ergebnis: neu (Vorschlag) Flag `baylee_asked_help`, AFF +1.
  - **Fr:** Er sagt Rowan beim Namen. „…Rowan.“ A pause. „Your hands don't shake so much. At the table.“ Ergebnis: neu (Vorschlag) `baylee_x_taught_stance` („He taught Rowan, without saying so, how to stand so his hands stop shaking“), AFF +1. Nur wenn `rowan_x_hands_shake` bekannt bzw. `told_baylee_nerves`.

## Lücken und Ideen
- [ ] **Affection-Staffelung fehlt überall:** Fy/Fr-Zellen oben als `BOND(s, "baylee")`-Zweige.
- [ ] **Woche 3/4 haben keine Zeilen:** Zellen oben in den Vorrat (`93-talk-g2.js:585`) mit `s.day >= 15` / `>= 22`.
- [ ] **Der Tic ist nie benutzt:** eine Zeile am Board (Tag 8, 15, 22) und eine auf dem Markt.
- [ ] **`told_baylee_nerves` ist ungelesen:** Vor dem ersten Ranked-Spiel in Woche 2 stellt Baylee Rowan wortlos die Füße zurecht. „Stand like that.“ A pause. „Cows stop kicking.“
- [ ] **`baylee_gave_chimera` ist ungelesen:** Woche 2, „Chimera working?“
- [ ] **Bibel e1 („Half past four“) hat keine Szene:** Morgenszene am commons_beach in den ersten zwei Wochen.
- [ ] **`baylee_like_3` / `baylee_dislike_4` (Tiere, Kleinere) sind offen:** Möwen-Szene; jemand wirft nach einer Möwe; Baylee steht nur auf.
- [ ] **`baylee_dislike_6` (laute Streits in B7) ist offen:** Nathan und Rowan streiten laut; Baylee geht wortlos auf die Veranda. Danach: „Too loud for the gulls.“
- [ ] **`baylee_x_anime` ist offen:** einmal über Bex aufgreifen.
- [ ] **Widerspruch Kühe:** Gegenwart in first_night gegen „verkauft“ (s. profile). Die Woche-3-Szene ist der Ort, das aufzulösen.

Vorratszeilen:
- `{ when: (s) => s.day >= 15, t: "\"Swam.\" A pause. \"Bit. Sunny counted four strokes. I counted three.\" Another pause. \"She's kinder.\"" }`
- `{ when: (s) => s.day >= 15 && s.minutes < 600, t: "\"Big Ruth's on the roof again.\" He nods at a gull. \"Named her. Don't tell Nathan. He'll want to name one.\"" }`
- `{ when: (s) => s.day >= 15 && BOND(s, "baylee") >= 1, t: "\"Coffee's on your trunk.\" A pause. \"Black. Guessed right last time. Kept guessing.\"" }`
- `{ when: (s) => s.day >= 22, t: "\"Four weeks.\" He looks at the third step. \"Held.\"" }`
- `{ when: (s) => s.day >= 22 && BOND(s, "baylee") >= 2, t: "\"Tomatoes are coming, in the greenhouse.\" A pause. \"Trixie counts them. I don't.\" Another. \"Twenty-two.\"" }`
- `{ when: (s) => s.day >= 8 && s.minutes >= 465 && s.minutes < 480, t: "Somebody walks straight into his back at the board and bounces off. Baylee turns. \"Sorry.\" A pause. \"Didn't see you there.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.baylee.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon greenhouse, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday orchard, Afternoon job_board, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 15): `commons_beach` (g2_baylee_eve), `quad` (g2_baylee_fair), `bonfire_pit` (g2_baylee_bonf), `harbor` (g2_baylee_town), `beach_cove` (g2_baylee_beach), `commons_beach` (g2_baylee_steps), `commons_beach` (g2_baylee_shutters), `commons_kitchen` (g2_baylee_kitchen), `commons_beach` (g2_baylee_porch), `w_windmill` (q_baylee_shift), `w_windmill` (q_baylee_night), `w_windmill` (q_baylee_kitchen), `commons_beach` (q_baylee_read), `bonfire_pit` (q_branden_fire), `commons_room` (sd2_ev)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js baylee --day N`.

### Gesprächsstufen (`talk_baylee_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 20 | 6 | 3 | **0** | 6 Fakten |
| evening1 | 1 | `Grund` | 11 | 6 | 1 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `greenhouse` `quad` `cafeteria` `gym` `commons_kitchen` `commons_room` | 58 | 25 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 22 | 7 | 0 | **0** | 1 Fakten |
| club_fair | 3–4 | `Grund` | 23 | 9 | 1 | **0** | 5 Fakten |
| bonfire | 5–6 | `Grund` | 25 | 10 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 21 | 8 | 0 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 19 | 6 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 22 | 8 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 20 | 6 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:637` (12 Zeilen):

- [(s) => !!(STORY.quest && STORY.quest.done(s, "inya"))] )), t: ` … He holds a hand out, palm up, to check.
- [UPK()] "…. Nathan's told everybody already. Thought I'd say it quieter."
- [(s) => s.minutes >= 480 && s.minutes < 840] "Greenhouse, mornings. Seedlings want pricking out. Trixie talks to 'em. I don't. They grow either way."
- [AND(AFTN, SUNNY_, NOT(RAIN_LATER))] "Hot." A long look at the sky. "Rain'd be nice. Won't, though. Sky's wrong for it."
- [WET_] "Good rain, this." He has taken his hat off for it. "Soft. Gets all the way down to the roots."
- [immer] "Ladder's like a hill. Walk up slow. Don't look back much."
- [(s) => s.minutes >= 660 && s.minutes < 840] "Nathan's up the Terraces, probably." He tips his head and listens. "Yup."
- [(s) => s.minutes >= 1020 && s.minutes < 1140] "Supper's at six." He is already facing the right way.
- [KN("baylee_4")] baylee_4 … "Saw a Trex on the Terraces." He seems quietly pleased. "Arms still wrong. Always wrong."
- [(s) => s.minutes >= 1260] "Late." He goes by the stars, not a clock. "Four-thirty comes round quick."
- [F("baylee_dawn_fixed")] baylee_dawn_fixed … "Step's holding. Good board."
- [F("baylee_dawn_sat")] baylee_dawn_sat … "Sun was on time again this morning." A pause. "Thought you'd want to know."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("baylee", n)` bzw. `BOND(s, "baylee")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:baylee_1` „He gets up at half past four every morning because he never learned how not to.“ in `talk_baylee_post_placement`
- `knows:baylee_3` „He found the game at nineteen, from a starter deck left on a feed-store counter.“ in `talk_baylee_post_placement`
- `knows:baylee_x_dairy_farm` „He comes from a dairy farm with some corn, 'north of everything'.“ in `talk_baylee_post_placement`
- `knows:baylee_5` „He cannot swim and has never seen the ocean before the ferry.“ in `talk_baylee_evening1`, `talk_baylee_club_fair`
<!-- GEN:END -->
