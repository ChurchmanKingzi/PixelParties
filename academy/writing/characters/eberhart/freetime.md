---
id: eberhart
kind: freetime
---

# Eberhart von Düsterwald — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_eberhart_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Eberhart steht in der Freetime immer dort, wo er gerade etwas tut: auf den Stufen von Rare Hall beim Mischen, am Tor um zehn, an der Tafel mit Notizbuch, an der Tür der Turnhalle, am Strand um sechs. Er unterbricht das Tun nicht für Rowan, er lässt ihn daneben stehen. Jede Begegnung beginnt mit einem Bericht (Ergebnis, Uhrzeit, Zustand), dann eine genaue Beobachtung, dann wartet er. Angebote macht er nicht; er nimmt ordentlich gestellte Bitten an.

Worüber er redet: **Woche 1** Placements, Regeln, Tor, Mikoto, warum er nein sagt. **Ab Tag 3** zusätzlich, gegen seinen Willen, Hedda (Bibel `hookup_haunting`; im Code noch nirgends). Er erwähnt sie nicht, aber seine Taten verraten ihn, und ab Friendly sagt er einen Satz dazu. **Woche 2** Regime, Ladder-Blatt, Cup-Anmeldung, das ordentlich erbetene Spiel. **Woche 3** Freshman Cup (16–18), Gegnerstudium, Niederlage oder Sieg im Cup. **Woche 4** wird er beweglicher: er lässt einmal das Training ausfallen, erträgt eine Absage von Hedda ohne Steifheit, nennt Rowan beim Vornamen.

Rowan bekommt je Stufe: **Stranger** Informationen und Regeln. **Friendly** Kritik an seinem Spiel, Platz neben ihm um fünf und am Tor. **Friend** (frühestens Woche 3, Spanne höchstens 55) den Vornamen, den Titel ohne Geld, die Frage nach Hedda. **Trusted** nach Akt 1.

Hedda-Regeln für alle Zellen: alltäglich erklärbar, kein Zauber bei Tag; Hedda sagt nein, er hört es, er leidet ordentlich und kommt höflich wieder; keine Bedrängung. Rowan kann ihn bremsen oder ermutigen, nie lächerlich machen, ohne dass Eberhart sich zurückzieht.

### Plan (Phase × Stufe)
**post_placement (Tag 1, Stufen von Rare Hall)** — Lage: 3–0, Stühle zu niedrig.
- Stranger: Code reicht (36 Zeilen). Keine neue Zeile.
- Friendly (Fährgespräch gut, `eberhart_knows_screen`): "You played on a screen for years. Today the table did not move under you. Good. The floor was only different." · Option: "Watch my next game and tell me what I did wrong." → "I will write it down. You will not enjoy it." AFF +1 „Asked for criticism“; LEARN `eberhart_like_2`.
- Friend / Trusted: entfallen (Tag 1).

**evening1 (Tag 1, Tor)** — Lage: Tor um zehn, Kreidelinie, Katze.
- Stranger: Code reicht.
- Friendly: "The porter has a key and a chair. The chair is the one that is used." · Option: "I'll check the gate with you tomorrow." → Er nickt; Flag neu `eberhart_gate_partner`, AFF +1 „Took a share of the gate“.
- Friend / Trusted: entfallen.

**day2 (Tafel, Rare-Hall-Lobby, Haupttor)** — Lage: „Near the top of the bottom“, Beobachten statt Fordern.
- Stranger: Code reicht.
- Friendly: "I have watched three games and written them down. One of them was yours. You may see the page. It is short." · Option: "Show me." → er liest zwei Sätze vor; AFF +1; LEARN `eberhart_x_scouts_first`.
- Friend / Trusted: entfallen.

**classes (Tag 3, 5)** — Lage: Delgado, Santángel, Ashdown. **Hedda beginnt (Tag 3).**
- Stranger: "Professor Ashdown asked me what the story on a Toras card was. I said it was for the art department. She has given me an essay."
- Friendly (Tag 3, Hedda sichtbar): Er steht nach Lore vor der Tür, bis die Commons-Gruppe vorbei ist, und weiß nicht, warum. "I waited for the corridor to clear. That is all it was." · Option: "It's cleared. You can go." → "Yes." Er geht nicht. AFF ±0; LEARN neu `eberhart_x_smitten_hedda` (nur als Beobachtung: *Seit Tag 3 bleibt er stehen, wo Hedda Njord vorbeikommt.*).
- Friend / Trusted: entfallen (Spanne).

**club_fair (Tag 3–4)** — Lage: kein Fechtklub, „declined presence“; Heddas Stand mit Megafon am Brunnen.
- Stranger: Code reicht.
- Friendly: Er hat an Heddas nicht genehmigtem Stand eine Petition unterschrieben, ohne sie zu lesen. "I signed a petition. I do not know what against. I have asked for it back, and she said a signature is a signature." · Option: "What was it against?" → "Something cruel, presumably. I would have signed anyway." AFF +1 „Did not laugh“; Flag neu `eberhart_signed_petition`.
- Friend / Trusted: entfallen.

**bonfire (Tag 5–6)** — Lage: elf Minuten um neun (`talk_eberhart_nine`), Mikotos Bericht zweimal.
- Stranger: Code reicht.
- Friendly: mit `eberhart_x_eleven_minutes`: "Eleven minutes. I said ten. The fire was not the reason." Er sieht zur Commons-Reihe. · Option: "Hedda was at the fire." → Er schweigt lange; AFF +1 „Did not say it loudly“; LEARN `eberhart_x_smitten_hedda`.
- Friend / Trusted: entfallen.

**tod (Tag 3–4)** — **entfällt.** Er war nicht dabei und hätte nie mitgespielt (kein Alkohol, „correct no“). Keine eigene Stufe nötig; die jüngere Stufe (classes/club_fair) gilt weiter.

**town (Tag 6–7)** — Lage: leere Turnhalle, die Liste.
- Stranger: Code reicht.
- Friendly: "There is a fourth item on the list this week. I have not written it down. One does not write down flowers." · Option: "Get the blue ones. Not roses." → AFF +1 „Gave advice without laughing“; Flag neu `eberhart_flowers_hedda`. (Hedda nimmt sie in einer späteren Szene höflich nicht an.)
- Friend / Trusted: entfallen.

**beach (Tag 7)** — Lage: Schwimmen um sechs, Seil-Schaukel.
- Stranger: Code reicht.
- Friendly: "I swam at six. The sea was empty except for Miss Camara, who was going the other way and waved with her whole arm." · Option: "Swim with me tomorrow at six." → "If you are on time." Flag neu `eberhart_dawn_swim_rowan`, AFF +1; LEARN `eberhart_x_dawn_swim`.
- Friend / Trusted: entfallen.

**Woche 2 (Tag 8–14)** — Lage: 4:30-Regime, Cup-Anmeldung, das ordentlich erbetene Spiel (`eberhart_x_ask_properly`).
- Stranger: "The sheet. I do not look between Mondays. I looked once on Wednesday. That was a mistake, and I have recorded it."
- Friendly: Hedda hat Nein gesagt. "Miss Njord said that she would prefer I did not carry things for her. I have stopped. It is very difficult to see a crate and not carry it." · Option: "Then carry Baylee's crates. He won't mind." → AFF +1 „Gave me somewhere to put it“; Flag neu `eberhart_hedda_no`.
- Friend: entfällt (Spanne in Woche 2 nicht erreichbar).
- Trusted: entfällt.

**Woche 3 (Tag 15–21)** — Lage: Freshman Cup (16–18). Er studiert Gegner, Rowan kann mitstudieren.
- Stranger: "Cup draw: I have the second table at ten. I have watched my opponent four times. She plays as if the cards were hot."
- Friendly: nach dem Cup. "I lost in the semi-final. To a second turn faster than mine and just as honest." Pause. "I am going to the gym." · Option: "Come and eat first. Then the gym." → Er isst. AFF +2 „Ate before the gym“ (Bruch mit dem Regime, klein).
- Friend: Er bittet zum ersten Mal um etwas. "Rowan." Er hat den Namen gewählt. "Miss Njord. You live on her row. Tell me honestly whether I should stop entirely." · Option: "Stop. If it's real, it'll keep." → AFF +2 „Told me the truth“; LEARN `eberhart_x_smitten_hedda` (von ihm bestätigt); Flag neu `eberhart_told_stop`. · Option: "Don't stop. Ask her properly, once." → AFF +1; Flag neu `eberhart_asked_once`.
- Trusted: entfällt.

**Woche 4 (Tag 22–26)** — Entwicklung: weniger starr.
- Stranger: "I missed the five o'clock on Tuesday. I was asleep. Nothing happened. I am still thinking about it."
- Friendly: "Yamaguchi calls me the old name in his sleep now. I have decided this does not count." · Option: "It counts a bit." → Er verbeugt sich, zu tief; AFF +1.
- Friend: mit `eberhart_8`-Gespräch: "My father manages a car park. He does it with more dignity than most men manage a country. I wanted you to know where the 'von' parks." · Option: "Does he know you play?" → "He knows I train. That is the same sentence at home." LEARN `eberhart_8`, AFF +2.
- Trusted: nach Akt 1 (Konrad, das Buch). Kein Text in Akt 1.

## Lücken und Ideen
- [ ] **Hedda-Strang anlegen (Bibel ab Tag 3, im Code fehlt er ganz):** drei kleine Szenen in Woche 1–3 (Kiste, Tor, Blumen), jeweils alltäglich erklärbar; Heddas Seite in ihrer Akte abstimmen. Flag-Vorschlag `eberhart_x_smitten_hedda`.
- [ ] **Shuffle einlösen:** Wenn `eberhart_shuffle_owed` und nicht `talk_eberhart_shuffled`, in Woche 2 eine kurze Szene vor der Turnhalle; danach einmal anerkennen („Your hands no longer notice me.“).
- [ ] **`chal_eberhart_no` lesen:** eine Woche-2-Zeile, dass Rowans Nein auf der Fähre korrekt war, und das ordentlich erbetene Spiel als Antwort.
- [ ] **Tod-Stufe:** bewusst leer; im Motor darf die Lücke bleiben. Falls der Motor eine Zeile braucht: "There was a fire on the Commons beach at night. I heard it from the gate. It went out at a reasonable hour."
- [ ] **Katze (Bibel `eberhart_e2`):** eine Szene, in der Rowan sieht, wie er sie füttert, und die Fiktion behält. Bis dahin nur Andeutungen.
- [ ] **Victoria (Bibel-Bond ab Tag 7):** er trägt den Schirmständer zwei Treppen hoch und verbeugt sich; sie grüßt ihn täglich zur selben Stunde. Bisher im Code nicht vorhanden.
- [ ] **Fechtklub im Frühjahr:** in Woche 4 fragt Rowan ordentlich; Eberhart schreibt eine Liste mit drei Namen, Rowans an zweiter Stelle.

Vorrat (neu; Feldname `w:` wie in `POOL.eberhart`):
- `{ w: (s) => s.day >= 3, t: "\"The Commons row has a gate at the end. It is not mine to check. I have checked it.\"" }`
- `{ w: (s) => s.minutes >= 360 && s.minutes < 420, t: "\"Six. The buoy is where it was yesterday. That is all one asks of a buoy.\"" }`
- `{ w: F("talk_eberhart_shuffled"), t: "\"Your shuffle has improved. You need not thank me. You did the ten minutes.\"" }`
- `{ w: (s) => s.day >= 9, t: "\"Half past four. The gym is dark until five, so I use the steps. They are honest. There are ninety.\"" }`
- `{ w: (s) => s.day >= 15 && s.day <= 18, t: "\"Cup today. I have eaten. Yamaguchi watched me do it and wrote it down.\"" }`
- `{ w: (s) => s.day >= 22, t: "\"Vance.\" A pause. \"No. I had decided. Rowan. Good afternoon.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.eberhart.schedule`): weekday: Morning gym, Midday lecture_hall, Afternoon duel_terraces, Evening rare_common_room, Night rare_room · weekend: Morning gym, Midday cliff_path, Afternoon trial_dome, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 7): `gym` (g3_pp), `main_gate` (g3_e1), `quad` (g3_brd), `quad` (g3_cf), `gym` (g3_dawn), `bonfire_pit` (sd2_ev), `main_gate` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js eberhart --day N`.

### Gesprächsstufen (`talk_eberhart_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 36 | 9 | 1 | **0** | 13 Fakten |
| evening1 | 1 | `Grund` | 14 | 5 | 0 | **0** | 9 Fakten |
| day2 | 2 | `Grund` `gym` `main_gate` `rare_lobby` | 53 | 21 | 2 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 18 | 10 | 1 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 11 | 4 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 14 | 7 | 0 | **0** | 6 Fakten |
| town | 6–7 | `Grund` | 11 | 4 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 8 | 3 | 1 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 15 | 4 | 0 | **0** | 6 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:196` (11 Zeilen):

- [immer] eberhart … eberhart … + CAP(e.what) + … + e.when + … + e.where + … He says it like a weather report. \"I mention it. What you do with it is yours.\"
- [immer] \"Good morning. I have been up since … half past four … . That is not a reproach, … . It is only the time.\"
- [immer] ), (s) => !s.flags.team_pick), t: … Coach Delgado has the Battle Team in the Great Arena until six. The stands are open. If one sits correctly, one can hear th…
- [immer] \"Mann is off the island again. At weekends she plays for money.\" A small pause. \"Her name stays at the top of the board without her. That is also a kind of …
- [immer] \"The gate shuts at ten. I will check it. You need not; I mention it so that you know somebody does.\"
- [immer] \"Yamaguchi's skeletons get up again every time. I have stopped finding it unfair. I have not stopped finding it slow.\"
- [immer] \"Ten riffles, a cut, ten riffles.\" He does not look up from the deck. \"Ten minutes. You may stand there. Not talking is permitted.\"
- [immer] \"I carried Miss Njord's crate to the kitchen. She had not asked. She said so, twice.\" He looks at his hands. \"They did it before I had decided to.\"
- [immer] ), EVE), t: … I check the gate at ten. Then the end of the Commons row.\" A pause. \"It is not on the way. I go anyway. It is not in the regimen.\"
- [immer] \"Miss Njord brought a petition to the Terrace steps. I signed it.\" A pause. \"I have not read it. I will read it. Afterward.\"
- [immer] + EBN(s) + … The short bow. \"Nothing to report. That is a good report.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("eberhart", n)` bzw. `BOND(s, "eberhart")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:eberhart_x_chairs_low` „He thinks the chairs in the domes are too low, and told the floor judge so.“ in `talk_eberhart_post_placement`
- `knows:eberhart_x_scouts_first` „Before he challenges anyone, he watches their games and writes down what he see…“ in `talk_eberhart_day2`
- `knows:eberhart_6` „His roommate calls him by a cutesy nickname, and he has asked him to stop every…“ in `talk_eberhart_day2@rare_lobby`
- `knows:eberhart_x_bad_at_lore` „He is bad at Lore & History: he told Prof. Ashdown that the story on a card is …“ in `talk_eberhart_classes`
- `knows:eberhart_x_dry_humor` „He makes very dry jokes, and it takes a moment to notice them.“ in `talk_eberhart_beach`
<!-- GEN:END -->
