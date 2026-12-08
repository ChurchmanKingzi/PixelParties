---
id: gideon
kind: freetime
---

# Gideon Pryce — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_gideon_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.gideon.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon council_room, Evening spectral_lobby, Night spectral_suite · weekend: Morning spectral_terrace, Midday harbor, Afternoon cafe, Evening spectral_lobby, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 3): `quad` (g4_24), `spectral_terrace` (g4_25), `quad` (g4_26)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js gideon --day N`.

### Gesprächsstufen (`talk_gideon_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 15 | 4 | 0 | **0** | 8 Fakten |
| evening1 | 1 | `Grund` | 12 | 4 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `duel_terraces` `card_shop` `spectral_terrace` | 67 | 12 | 0 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 14 | 2 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 15 | 3 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 18 | 6 | 0 | **0** | 5 Fakten |
| town | 6–7 | `Grund` | 17 | 5 | 0 | **0** | 5 Fakten |
| beach | 7 | `Grund` | 18 | 5 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 15 | 3 | 1 | **0** | 6 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 1 | 0 | 0 | **0** | — |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:1447` (6 Zeilen):

- [immer] ` + CAP(e.txt) + `, ` + e.when + `. ` + CAP(e.det) + `. … I mention it because the cove is usually late.
- [immer] gideon_x_runs_for_rep … "The ballot for first-year representative is in the second week. Thirty-eight voters; eleven certainties." A thin smile. "You are not o…
- [immer] "Results stamp at the registrar's table, or they never happened. I have watched four first-years forget, and lose a win to vanity."
- [immer] "The Battle Team trains on weekdays at three, in the Great Arena. The stands are open." He folds his gloves. "One learns a great deal from watching whom the co…
- [immer] ), GI((s) => ` … + WHERE(s, "magnus") +
- [immer] "The terrace lamps come on at six. I count the people who look up when they do." A pause. "It is never more than three."

`93-talk-g4.js:84` (2 Zeilen):

- [immer] "Mr. Vance." White gloves, folded. "Gideon Pryce. Spectral Tower. We were on the same ferry. I remember everyone on it."
- [immer] gideon_4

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("gideon", n)` bzw. `BOND(s, "gideon")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:gideon_6` „His family's firm makes licensed Pixel Parties sleeves and deck boxes; half the…“ in `talk_gideon_week2`
<!-- GEN:END -->
