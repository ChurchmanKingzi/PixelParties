---
id: tobias
kind: freetime
---

# Tobias Crowe — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_tobias_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Tobias ist in der Freetime immer bei einer stillen Arbeit, die er nicht so nennt: Taschen bewachen, fremde Wäsche falten, den Boxsack in der Gym-Ecke bearbeiten, am Dock zusehen, wer was ablädt. Er beginnt mit einer Beobachtung (wer was liegen lässt, was etwas wert ist, wer zu spät kommt) und lässt Rowan die Wahl, ob er mitschweigt. Er redet über Geld offen und über sich nie; Fragen nach Herkunft („where'd you get …“), Mitleid, Personal und Rede-Wohltätigkeit kosten (−1 bis −2). Teilen, gerade antworten, mitschweigen und ihm etwas Wertvolles anvertrauen bringen (+1 bis +2). Mit Rowan geht er um wie mit einem aus der eigenen Reihe: „Vance“, kurze Hinweise, nie ein Dank in Worten.

Erreichbarkeit (`state.js`): Tag 1 höchstens 43, Tag 2 51, Tag 3 60, ab Tag 7 65. **Friend ist ab Tag 2 möglich, Trusted in Akt 1 gar nicht.** Trusted-Stoff (Brett, Brecheisen, Liste, Keeleys Geschichte; Bibel `tobias_e3`) bleibt Akt 2.

**Host-Regel (RULES 9):** Tobias ist Host-Kandidat. Keine Zeile hebt ihn vor Tag 26 hervor, beschützt ihn oder klingt nach Abschied; auch der Schutz, den er anderen gibt, bleibt Alltag.

**Schreibweise:** Neue Zeilen amerikanisch (kein „quid“, „Ta“, „lad“, „half nine“, „skint“, „nowt“, „mate“, „I've not“); der Saltgate-Ton liegt in Kürze und Satzbau.

Woche 2 bis 4 zeigen den Riss: Ab Tag 9 tauchen Brants erpresste Karten auf Kopfkissen auf (`tobias_6`), ab Tag 14 redet er nicht mehr über Jessica (Bibel), ab Tag 20 hat Silas ihn am versiegelten Haus gesehen. Er rechnet weiter, aber die Rechnung stimmt nicht mehr ganz.

### Plan (Phase × Stufe)
**post_placement (Tag 1, Fähranleger)**
- Stranger: Er sieht den Trägern zu. "Brass corners on that trunk. Twelve for the lock alone." A pause. "Not shopping."
- Friendly (nach gutem `meet_tobias`): "Vance. Bench is free." Option „"You still owe me a favor."“ (mit `tobias_owes_favor`) → "I do. Don't spend it on something stupid." A pause. "Or do. Your favor." AFF +1 („Remembered the bet“). Gegenstück mit `rowan_owes_tobias`: „"What's my favor, then?"“ → "Something you'd do anyway, for a friend. I'll know it." AFF 0.
- Friend/Trusted: nicht erreichbar (Höchstwert 43).

**evening1 (Tag 1, Stufen von Bungalow 6)**
- Stranger: Tee in der Faust. "Mama's kitchen. Nothing goes missing there." A pause. "Ever."
- Friendly: Option „Share your last cookie from supper, split down the middle.“ → er nimmt die kleinere Hälfte. LEARN `tobias_like_2`, AFF +1 („Split it fair“).
- Friend/Trusted: nicht erreichbar.

**day2 (Tag 2, Tafel/Charter)**
- Stranger: "Bottom block. Nobody looks down." ist vergeben; neu: "Charter's a long paper for 'the house wins'."
- Friendly: Option „"Hold my deck while I read the board?"“ → er hält es, ohne hineinzusehen, und gibt es exakt so zurück. LEARN `tobias_like_6`, AFF +1 („Trusted me with it“).
- Friend (ab 51): Option „"Gym after ranked?"“ → "Corner bag. I'll show you how to wrap." Neu (Vorschlag) `tobias_x_wraps_hands`, AFF +1.
- Trusted: nicht erreichbar.

**classes (Tag 3, 5)**
- Stranger: "Nice room. Nice chairs. Somebody paid for the chairs." A pause. "Not them."
- Friendly: Option „"You stand like the coach."“ → "Church club taught me where to put my feet." LEARN `tobias_x_church_boxing` (falls offen), AFF +1.
- Friend: Option „Hum something classical while you wait for the bell.“ (mit `tobias_10` oder `tobias_x_names_bach`) → er nennt es nach drei Tönen, flucht leise. AFF +1 („Kept it between us“), Fehlgriff vor anderen −1.
- Trusted: nicht erreichbar.

**club_fair (Tag 3–4)**
- Stranger: "Thirty-one tables. Nine with a cash box." A pause. "Six with it open."
- Friendly: Option „"Boxing club. You and me and Ed."“ → "Ed would get hit and say thank you." Neue Fassung, falls die alte gesehen: "Still thinking about it. Ed's still volunteering." AFF +1.
- Friend: Option „"Who's the kid at the chess stall everyone's ignoring?"“ → er geht hin und kauft dem Jungen einen Flyer ab, ohne Wort. LEARN `tobias_x_quiet_favors` (falls offen), AFF +1 („Saw who he saw“).
- Trusted: nicht erreichbar.

**tod (Abend/Tag nach Truth or Dare)**
- Stranger: "Whatever Freya says, I was working." ist vergeben; neu: "Fire's out. I checked. Twice."
- Friendly: Option „"Bacon tomorrow?"“ (mit `tobias_x_bacon`) → "Three strips. Hedda can count them." AFF +1 („Took the joke“).
- Friend: Option „"The photo. I won't ask whose."“ (mit `tobias_x_kid_photo`) → lange Pause. "Good." Nichts weiter. AFF +2 („Didn't ask“). Fehlgriff „"Is it your sister?"“ → "Pass." −1.
- Trusted: nicht erreichbar.

**bonfire (Tag 5–6)**
- Stranger: Rücken zur Düne. "Somebody should see who's coming." ist vergeben; neu: "Twelve marshmallows on that stick. Somebody's showing off."
- Friendly: Option „Sit on the rock with your back to the dune too.“ → "Ways out: three. Four if you swim." Er zeigt sie. LEARN `tobias_x_counts_exits` (falls offen), AFF +1.
- Friend: Option „"Jessica's playing again. You named the last one."“ (mit `tobias_x_names_bach`) → "Radio in the home. One station without ads." A pause. "Don't." LEARN `tobias_10`, AFF +1 („Kept it quiet“).
- Trusted: nicht erreichbar.

**town (Tag 6–7, Main Street/Pfandleihe)**
- Stranger: "Watch is still in the window. Forty." A pause. "Nobody's come for it."
- Friendly: Option „"Want me to watch the window while you get tea?"“ → "Window doesn't need watching. The guy behind it does." AFF 0, LEARN `tobias_dislike_1` (falls offen).
- Friend: Option „"How's your sister?"“ (mit `tobias_x_sister_sixteen`) → "Sharper than me. Writes every other Sunday." neu (Vorschlag) `tobias_x_keeley_letters`, AFF +1. Name noch nicht.
- Trusted: nicht erreichbar.

**beach (Tag 7)**
- Stranger: neben dem Taschenhaufen. "Eleven bags, two watches, one phone face-up." A pause. "That one's asking for it."
- Friendly: Option „Sit and watch the bags with him.“ (vorhanden, +2); neu „Bring him a lemonade without a speech.“ → "…Thanks." He drinks it. LEARN `tobias_dislike_5`, AFF +1.
- Friend: Option „"Who'd you box for, back home?"“ → "Father Callan's. Church hall, Tuesdays and Fridays. Mats smelled like the floor." neu (Vorschlag) `tobias_x_father_callan`, AFF +1.
- Trusted: nicht erreichbar.

**Woche 2 (Tag 8–14; Brants Karten ab 9, Livvie ab 10, Leona ab 12, Inspektion Tag 14)**
- Stranger: "Up six." ist vergeben; neu: "Ladder's a queue. I'm in it." A pause. "Not at the front. Not at the back either."
- Friendly: ab Tag 9: Gerücht, ein Erstsemester habe seine Karte auf dem Kopfkissen wiedergefunden. Option „"Funny place for a card. A pillow."“ → "People look at pillows." Level. "Lucky kid." AFF 0, LEARN `tobias_6` nur, wenn Rowan danach schweigt (Folgebesuch). Fehlgriff „"Was it you?"“ → "No." −1 („Asked where it came from“).
- Friend: Tag 14, Inspektion der Commons-Reihe (Teobalt, Odalys, Tavita). Tobias steht neben seinem Bett, sehr ruhig. Option „Stand on the loose board by his bed and talk about the weather until they've gone.“ → er sagt danach nur "Fair." LEARN `tobias_5`, AFF +2 („Stood on it“). Kein Wort, was darunter ist. Fehlgriff „"That board's loose, ma'am."“ → −3, Bruch des Vertrauens (`tobias_dislike_4`).
- Friend, ab Tag 10: Option „"Livvie's got a look on her today."“ → "She's got a good look." A pause. "Gave me back something I gave her." neu (Vorschlag) `tobias_x_livvie_returned`, AFF +1.

**Woche 3 (Tag 15–21; Swim Meet 17, Freshman Cup 19–20, Silas ab 20)**
- Stranger: Freshman Cup. "Rare kids brought their own chairs." A pause. "Padded."
- Friendly: Option „"Cup's tomorrow. Want to warm up?"“ → er spielt eine Runde, Andras zuerst. LEARN `tobias_3` (falls offen), AFF +1 („Played me straight“).
- Friend: Er spricht über Jessica nicht mehr spöttisch. Option „"You used to call her the caskets girl."“ → "Used to." Level. "Not my business anymore." AFF 0, kein LEARN (Jessica-Strang offen halten).
- Friend, ab Tag 20: Option „"Saw you up by the old house on the ridge."“ → "Looking at a lock." A pause. "Old man said 'not that one'. So, not that one." AFF 0. Kein Umbra-Wissen, keine Verbindung zu Viktor.

**Woche 4 bis Aktende (Tag 22–26; Geisterwache 22, Sturm 23, Draft 26)**
- Stranger: Sturm (Tag 23). "Shutters on six are bolted." A pause. "Five's are flapping. I'll get them."
- Friendly: Option „"Need a hand with five's shutters?"“ → zusammen, im Regen, ohne Gerede. AFF +1 („Got wet with me“).
- Friend: Tag 26, vor dem Friday Night Draft: Er gibt Rowan eine Karte, die nicht in sein Deck passt. "Doesn't fit Andras. Fits you." A pause. "Not hot. I bought it." LEARN `tobias_like_1` (falls offen), AFF +1. Keine Abschiedsgeste, kein Unterton (RULES 9).
- `tobias_fear` und `tobias_e3` bleiben Akt 2.

## Lücken und Ideen
- [ ] Keine Stufe prüft `BOND(s, "tobias")`; Friendly/Friend-Begrüßungen staffeln (Profil-Dialogproben).
- [ ] Woche 3/4 ohne eigene Zeilen: Freshman Cup, Sturm, Draft, `tobias_6` als laufender Faden.
- [ ] Die Wette auf der Insel (`tobias_owes_favor`, `rowan_owes_tobias`) wird nie eingelöst: kleine Einlösung in Woche 2 (er sitzt für Rowan bei den Taschen, oder Rowan hält ihm den Sack).
- [ ] Inspektion Tag 14 als Freetime-Zelle (Brett, `tobias_5`), ohne den Inhalt zu verraten.
- [ ] Vorratszeilen widersprechen der Bibel: Nachmittag „Boathouse … Saoirse“ statt Gym, Mittag „Gym“ statt Klassenzimmer, Nacht „Harbor“ statt Commons-Raum.
- [ ] Neuer Code für Tobias amerikanisch; alte britische Stellen (siehe Bericht) beim nächsten Durchgang mitziehen.
- [ ] `tobias_like_4`/`tobias_dislike_2` (Bullies) offen: Woche 2 mit Gideon oder Brant als Blick, nicht als Prügelei.

Vorratszeilen (für `P_TOBIAS`, `93-talk-g2.js`):
- `{ when: (s) => s.day >= 9, t: "\"Kid in Spectral found his best card on his pillow.\" Level. \"Lucky. Some nights are like that.\"" }`
- `{ when: (s) => s.day >= 14, t: "\"Inspection's done.\" He sits down on his bed, carefully, on the side by the wall. \"Passed. Tavita wrote 'tidy'.\"" }`
- `{ when: AFTN, t: "\"Bag's swinging in the gym.\" He flexes his hand. \"Somebody hit it before me. Badly. I'll show them.\"" }`
- `{ when: (s) => s.day >= 10, t: "\"Tea, three sugars.\" He pushes a second mug at you. \"Three for you too. Or two, if you've never been cold.\"" }`
- `{ when: (s) => s.day >= 19 && s.day <= 20, t: "\"Cup's a queue with prizes.\" A pause. \"Still a queue.\"" }`
- `{ when: (s) => s.day >= 22, t: "\"Glass in five's window's loose.\" A level look at it. \"Forty for the pane. Nobody's going to pay forty.\" He fixes it with tape." }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.tobias.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon gym, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday pawn_shop, Afternoon main_street, Evening bonfire_pit, Night spectral_lobby

**Plätze im Spiel** (`STORY.talkAt`, 7): `ferry_dock` (g2_tobias_post), `commons_beach` (g2_tobias_eve), `quad` (g2_tobias_fair), `bonfire_pit` (g2_tobias_bonf), `main_street` (g2_tobias_town), `beach_cove` (g2_tobias_beach), `gym` (g2_tobias_gym)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js tobias --day N`.

### Gesprächsstufen (`talk_tobias_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 22 | 10 | 1 | **0** | 11 Fakten |
| evening1 | 1 | `Grund` | 11 | 6 | 0 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `quad` `cafeteria` `gym` `boathouse` `harbor` `commons_beach` | 51 | 21 | 0 | **0** | 1 Fakten |
| classes | 3, 5 | `Grund` | 16 | 7 | 1 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 11 | 3 | 0 | **0** | 1 Fakten |
| bonfire | 5–6 | `Grund` | 16 | 9 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 12 | 5 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 14 | 7 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 13 | 4 | 0 | **0** | 2 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 14 | 3 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:2704` (8 Zeilen):

- [UPK()] "…." A level look. "Thought you'd want it."
- [(s) => s.minutes >= 420 && s.minutes < 660] "Laundry, mornings. Machines are free before eleven." A pause. "Mostly."
- [(s) => s.minutes >= 660 && s.minutes < 840] "Gym's open eleven till two. Bag in the corner's mine till somebody says different."
- [(s) => s.minutes >= 840 && s.minutes < 1080] "Boathouse, afternoons. Saoirse lets you scrape hulls." A pause. "Pays in quiet."
- [(s) => s.minutes >= 1080] "Harbor, after dark. Boats coming in." A pause. "Good place to think. Nobody asks what about."
- [F("tobias_said_saltgate")] tobias_said_saltgate … "Warm." He squints at the sky. "Warmer than Saltgate. Everything is."
- [immer] "Ladder's a queue." Level. "Everybody thinks they're at the front."
- [(s) => MT("sammy")(s) && s.minutes >= 840 && s.minutes < 1080] )(s) && s.minutes >= 840 && s.minutes < 1080, t: ` … A pause.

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("tobias", n)` bzw. `BOND(s, "tobias")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:tobias_x_boxing` „He learned to box at a church club back home; his broken nose was a boy called …“ in `talk_tobias_post_placement`, `talk_tobias_classes`
<!-- GEN:END -->
