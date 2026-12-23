---
id: magnus
kind: freetime
---

# Magnus Prospero — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_magnus_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Klang in der Freetime:** Magnus steht immer in Reichweite eines Bildschirms oder des Ladder Boards und hat das Tablet in der Hand. Er beginnt mit einer Zahl, hört Rowan halb zu und rechnet nebenher. Jede gute Stufe hat einen Moment, in dem er vom Tablet aufsieht. Mit wachsender Nähe kommt dieser Moment früher. Die Rangliste ist sein Thema in jeder Phase. Variieren muss, was die Zahl gerade bedeutet: Vorfreude (Woche 1), Langeweile beim Rechthaben (Woche 2), ein Ausreißer, den er nicht erklären kann (Ophelia, Woche 3), eine Frage ohne Zahl (Woche 4). Der Rang-Gruß-Tick höchstens in jeder dritten Stufe. Das Deck immer über `MG_DECK(s)`, Wechsel montags (Tag 8, 15, 22) und am Tag nach einer Niederlage gegen Rowan (`MG_FRESH(s)`).

**Affection:** Mit `magnus_recalled` (+3) und dem Ranglistenspiel ist Friendly früh erreichbar und Friend ab Woche 2. Trusted gehört zu `magnus_e3` (nach Tag 36).

**Plan** (S/F/Fr/T; Optionen ab F):

- **post_placement**
  - S: 2–1, 121, vielleicht über Rowan (vorhanden).
  - F: (mit `magnus_recalled`) Er zeigt Rowan die Placement-Zeile seiner Datei. — "Round two, you took eleven seconds on turn four. You never take eleven seconds. I've flagged it." Option: "I was watching the clock, not you." → AFF +1, LEARN `magnus_x_why_column`.
- **evening1**
  - S: Board-Klappern, „Then let's both be loud.“ (vorhanden).
  - F: Er stellt Rowan seine Sneakers für morgen vor. — "Tomorrow's pair. Unworn. No losses in them yet. Don't touch them." Option: "What happens to a pair after a loss?" → LEARN `magnus_x_event_sneakers`, AFF +1.
- **day2** (Tag 2, nach `or_magnus`)
  - S: Uhrzeit, Ranglistenschuld (vorhanden, liest `magnus_ranked_owed`, `or_magnus_ranked`).
  - F: Je nach `or_swap`: Er hat das Klappern aufgenommen (vorhanden) bzw. bei `or_magnus_later`: "This week, you said. It's Tuesday. I'm not counting. I'm reporting a count." Option: "Thursday. Terraces. Ten o'clock." → Flag-Vorschlag `magnus_date_set`, AFF +1 (`magnus_like_3`).
- **classes**
  - S: Praktikum 61,5 %, Lieblingskarte leer (vorhanden).
  - F: Er fragt Rowan nach seiner Lieblingskarte, als Datenpunkt. — "Yours. Favorite card. For the sample. I'm collecting." Option: Rowan nennt eine Karte aus Gather That Storm → AFF +1, NOTE „he wrote it in the WHY column“.
- **club_fair**
  - S: Battle Team ohne Tisch, Astronomy Club (vorhanden).
  - F: Er rechnet Rowans Chancen auf das Battle Team aus. — "Six places. I've modeled who wants them. You're at forty percent. I'm at thirty-eight. That's the only list I've ever been under you on that I like."
- **bonfire**
  - S: Friday Night Draft statt Bonfire (vorhanden). Begründung, warum es keine Friendly-Fassung am Strand gibt: Er ist nicht dort. Die Friendly-Zeile kommt am nächsten Morgen. — "Two and one. You'd have liked the draft. There was nothing to love in it; you'd have hated it. I meant that kindly."
- **town** (Tag 6)
  - S: Finale gegen den Netzflicker, Zauberer-Vater (vorhanden).
  - F: Er zeigt Rowan die Karte „from before“ auf dem Tablet, vergrößert. — "Not in any database. I checked four. A card I can't chart beat me in a final." Option: "Ask the old man where it's from." → AFF ±0, Flag-Vorschlag `magnus_asked_netmender` (Haken für Akt 2; Grenze beachten: nichts Übernatürliches andeuten, nur „old print“).
  - Fr: Er sagt etwas über den Vater, das nicht technisch ist. — "He'd have loved that old man. A card nobody can explain. He'd have built a whole second half around it."
- **beach** (Tag 7)
  - S: Top Deck, Santa-Revanche (vorhanden).
  - F: Er sitzt in Schuhen im Sand und rechnet die Gezeiten nach. — "High water at four-twelve. The board said four-fifteen. Somebody's rounding." Option: "Take the shoes off." → AFF +1, wenn Fr; bei F nur NOTE „he considered it“.
- **tod** (Abend danach): Stufe fehlt im Code. Vorschlag: Er war nicht dabei (Ranked-Queue), deshalb keine Stufenfassung. Pool-Zeile am Tag danach: "I heard there was a game with no score. I don't understand the format."
- **Woche 2 (Tag 8–14)**
  - S: Grafik, sieben Siege, Deck der Woche (vorhanden).
  - F: neues Deck am Montag (Tag 8), als Textfunktion: `(s) => "\"" + MG_DECK(s).name + ". " + CAP(MG_DECK(s).wr) + " on the old meta.\" " + "He shrugs. \"" + MG_DECK(s).why + "\""`. Option: "What would you play if there were no ladder?" → `magnus_e2`-Anfang; er antwortet nicht. "That's not a question. That's a hypothetical." AFF +1.
  - Fr: Wenn `magnus_recalled`: "You remembered Nightfall. I've been trying to remember something of yours that you don't. It's harder than it looks. You're very consistent." → LEARN `magnus_8`.
- **Woche 3 (Tag 15–21)** — Entwicklung: Ophelia schlägt ihn (ab Tag 20) mit einem Deck, das er abgeschrieben hatte. Zum ersten Mal hat er einen Ausreißer ohne Zahl. Wechsel am Tag 15.
  - S: knapp, gereizt. — "Busy. Re-sampling. Come back when you're a number I need."
  - F: Ophelia. — "She didn't even look pleased. I'd have looked pleased. I'd have looked insufferable." Option: "Maybe she just liked the deck." → AFF +1, LEARN `magnus_x_no_loved_deck` (falls offen), Gedanke: Liebe als Faktor.
  - Fr: geplanter Moment Gather That Storm (05-helpers), nur wenn `mg_drop` oder Wochenrotation es zulassen und Rowan ihn diese Woche geschlagen hat. — "I played your deck for a week. It plays like you. I didn't like it." Option: "What didn't you like?" → "It wanted me to wait. I don't wait." AFF +1.
- **Woche 4 (Tag 22–26)** — Entwicklung: Er schaut vom Tablet auf, bevor er die Zahl sagt.
  - S: Er grüßt mit beiden Plätzen und merkt, dass er sie nicht nachschauen musste. — "I knew both without looking. That's either progress or a problem."
  - F: Er fragt Rowan zum ersten Mal etwas ohne Zahl. — "Do you enjoy it? Not the winning. The other bit." Option: "Yes. Do you?" → "I'll get back to you." AFF +1.
  - Fr: Er lässt sich auf eine Partie ohne Log ein. — "No log. If you win, it didn't happen. If I win, it also didn't happen. I want to see what that's like." Option: annehmen → AFF +2 (selten), Flag-Vorschlag `magnus_unlogged`.
  - T: Akt 2.

## Lücken und Ideen
- [ ] **`or_magnus_later` ohne Leser:** Das „this week“-Versprechen braucht Zeilen an Tag 2–7 und eine kühle Fassung in Woche 2, wenn es gebrochen wurde.
- [ ] **`magnus_recalled` / `magnus_told_hand` ohne Leser:** Mindestens je eine Woche-2-Zeile (s. o. und Pool).
- [ ] **`amb_magnus` unbedingt:** „Still ranked below me“ braucht `MAG_RANK(s) < MYRANK(s)`; sonst die Umkehrung („Still ranked above me. Temporarily.“).
- [ ] **Keine Affection-Abfragen:** Die Hinwendung „Tablet umdrehen“ als Friend-Signal in allen Phasen ab Woche 2.
- [ ] **Deckwechsel-Sätze:** Der Pool sollte am Wechseltag (`MG_FRESH(s)`) eine Zeile haben, die den Wechsel nach einer Niederlage gegen Rowan ausdrücklich macht.
- [ ] **Georgie:** Die Bibel sagt „not in the forty-one, and it should be“. Eine Szene, in der er ihr eine eigene Datei anlegt.

**Neue Vorratszeilen:**
- `{ when: (s) => MG_FRESH(s), t: (s) => "\"New list. " + MG_DECK(s).name + ".\" He doesn't look up. \"" + MG_DECK(s).why + "\"" }`
- `{ when: (s) => KNOWS(s, "magnus_x_hand_tell"), t: "\"I've been timing myself. Six seconds a turn, every turn, answer or no answer. It's agony. Thank you so much.\"" }`
- `{ when: (s) => s.flags.magnus_recalled && s.day >= 8, t: "\"Nightfall, game three. I've watched it again. You were right about the turn. I hate that you remembered it better than I did.\"" }`
- `{ when: BONDV("magnus", 2), t: "He sees you coming and turns the tablet face down. It seems to cost him something. \"Two minutes. Then I've got a queue.\"" }`
- `{ when: (s) => s.day >= 20, t: "\"Capulet. Seventeen turns. I've run it forty times. She wins thirty-one. I don't know why, and she won't tell me.\"" }`
- `{ when: (s) => s.day >= 22, t: "\"Bex said my handle right on air yesterday. I'd submitted no correction. I don't know what to do with my morning.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.magnus.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon trial_dome, Evening spectral_terrace, Night spectral_suite · weekend: Morning spectral_suite, Midday duel_terraces, Afternoon trial_dome, Evening spectral_terrace, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 7): `spectral_lobby` (g4_27), `quad` (g4_28), `quad` (g4_29), `quad` (g4_30), `card_shop` (g4_31), `commons_shore` (sd2_ev), `main_gate` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js magnus --day N`.

### Gesprächsstufen (`talk_magnus_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 18 | 6 | 0 | **0** | 7 Fakten |
| evening1 | 1 | `Grund` | 12 | 4 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `spectral_lobby` `duel_terraces` `card_shop` | 108 | 11 | 0 | **0** | 6 Fakten |
| classes | 3, 5 | `Grund` | 27 | 4 | 1 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 27 | 3 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 27 | 4 | 0 | **0** | 6 Fakten |
| town | 6–7 | `Grund` | 31 | 5 | 0 | **0** | 8 Fakten |
| beach | 7 | `Grund` | 28 | 4 | 0 | **0** | 6 Fakten |
| week2 | ab 8 | `Grund` | 31 | 6 | 0 | **0** | 9 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 10 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:1910` (10 Zeilen):

- [immer] magnus_recalled_echo … "The Nightfall Open. Game three." He doesn't look up from the tablet. "I'd had it on file for a year. I'd stopped expecting anyone else …
- [immer] ` + CAP(e.txt) + `, ` + e.when + `. ` + CAP(e.det) + `. … I've estimated attendance. I'm usually within four people.
- [immer] "First-years have won forty-four percent of ranked games against upper-years since the board opened." A swipe. "Santa's skewing it. Without her it's thirty-eig…
- [immer] "You're … . I check every morning at seven forty-five." A beat. "Not only yours. Mostly yours."
- [immer] "Friday Night Draft at the Sleeve & Binder, and a Sanctioned on Saturdays." He frowns. "Neither counts for the ladder. I go anyway. It's data."
- [immer] "I watched Battle Team practice once. Kenji played eleven games in three hours, and lost two." He sounds shaken. "I'm still processing it."
- [immer] ), MA((s) => ` … + WHERE(s, "georgie") +
- [immer] "This week: … + (d.starter ? … A Structure Deck, … straight out of the box." He turns the tablet: … Heroes, a win rate. " … percent across the public ladders. …
- [immer] "New deck since this morning. … ." Flat, already bored of the question nobody has asked. "No, I didn't get attached to the last one. Nobody should get attached…
- [immer] "You beat my last deck, so I dropped it." Precisely. "That isn't sulking. It's the protocol. A list that loses to you once has a hole in it, and I don't play l…

`93-talk-g4.js:86` (3 Zeilen):

- [immer] "Vance. Magnus Prospero. Prospero_GG: one row beneath you on the online ladder for two years." A swipe at the tablet. "Forty-one losses to you, on file. You ne…
- [immer] magnus_1 … magnus_8
- [immer] rowan_x_online_handle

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
| tod | — | — (gleich) | — (gleich) | — (gleich) |
| Woche 2 (Tag 8–14) | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("magnus", n)` bzw. `BOND(s, "magnus")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:magnus_6` „His father is a famous stage magician, and Magnus was his assistant until he wa…“ in `talk_magnus_classes`
<!-- GEN:END -->
