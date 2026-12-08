---
id: magnus
kind: freetime
---

# Magnus Prospero — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_magnus_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.magnus.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon trial_dome, Evening spectral_terrace, Night spectral_suite · weekend: Morning spectral_suite, Midday duel_terraces, Afternoon trial_dome, Evening spectral_terrace, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 5): `spectral_lobby` (g4_27), `quad` (g4_28), `quad` (g4_29), `quad` (g4_30), `card_shop` (g4_31)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js magnus --day N`.

### Gesprächsstufen (`talk_magnus_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 18 | 6 | 0 | **0** | 7 Fakten |
| evening1 | 1 | `Grund` | 12 | 4 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `spectral_lobby` `duel_terraces` `card_shop` | 104 | 11 | 0 | **0** | 6 Fakten |
| classes | 3, 5 | `Grund` | 26 | 4 | 1 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 26 | 3 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 26 | 4 | 0 | **0** | 6 Fakten |
| town | 6–7 | `Grund` | 27 | 5 | 0 | **0** | 8 Fakten |
| beach | 7 | `Grund` | 25 | 4 | 0 | **0** | 6 Fakten |
| week2 | ab 8 | `Grund` | 30 | 6 | 0 | **0** | 9 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:1738` (9 Zeilen):

- [immer] ` + CAP(e.txt) + `, ` + e.when + `. ` + CAP(e.det) + `. … I've estimated attendance. I'm usually within four people.
- [immer] "First-years have won forty-four percent of ranked games against upper-years since the board opened." A swipe. "Santa's skewing it. Without her it's thirty-eig…
- [immer] "You're … . I check every morning at seven forty-five." A beat. "Not only yours. Mostly yours."
- [immer] "Friday Night Draft at the Sleeve & Binder, and a Sanctioned on Saturdays." He frowns. "Neither counts for the ladder. I go anyway. It's data."
- [immer] "I watched Battle Team practice once. Kenji played eleven games in three hours, and lost two." He sounds shaken. "I'm still processing it."
- [immer] ), MA((s) => ` … + WHERE(s, "georgie") +
- [immer] "This week: … + (d.starter ? … A Structure Deck, … straight out of the box." He turns the tablet: … Heroes, a win rate. " … percent across the public ladders. …
- [immer] "New deck since this morning. … ." Flat, already bored of the question nobody has asked. "No, I didn't get attached to the last one. Nobody should get attached…
- [immer] "You beat my last deck, so I dropped it." Precisely. "That isn't sulking. It's the protocol. A list that loses to you once has a hole in it, and I don't play l…

`93-talk-g4.js:85` (3 Zeilen):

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
