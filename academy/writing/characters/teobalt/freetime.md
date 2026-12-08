---
id: teobalt
kind: freetime
---

# Teobalt Fullington — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_teobalt_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.teobalt.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon council_room, Evening rare_common_room, Night rare_room · weekend: Morning commons_beach, Midday campus_store, Afternoon council_room, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 8): `commons_beach` (g3_pp), `quad` (g3_e1), `quad` (g3_brd), `quad` (g3_cf), `bonfire_pit` (g3_bf), `main_gate` (g3_tw), `beach_cove` (g3_bd), `rare_lobby` (g3_eve)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js teobalt --day N`.

### Gesprächsstufen (`talk_teobalt_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 41 | 7 | 2 | **0** | 15 Fakten |
| evening1 | 1 | `Grund` | 12 | 5 | 0 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `rare_lobby` | 27 | 6 | 1 | **0** | 7 Fakten |
| classes | 3, 5 | `Grund` | 12 | 5 | 0 | **0** | 4 Fakten |
| club_fair | 3–4 | `Grund` | 17 | 7 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 17 | 9 | 0 | **0** | 7 Fakten |
| town | 6–7 | `Grund` | 14 | 5 | 0 | **0** | 6 Fakten |
| beach | 7 | `Grund` | 11 | 4 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 16 | 5 | 0 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 3 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:791` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … + e.what + … + e.when + … + e.where + … He taps the clipboard. \"It's on the rota. Everything is on the rota.\"
- [immer] \"Council session this afternoon, two till five, in the chamber. Open to any student. … Thursdays are petitions and rulings. … Mondays are the agenda. … Nobody…
- [immer] \"Jun-ho is in the student lounge until ten, rearranging the board games by complexity. He says it's a kindness. The lounge hasn't been consulted.\"
- [immer] \"Mornings, I'm in the library until eleven. Third table from the window; it gets the light at a quarter past nine. I've timed it. Item: worth knowing.\"
- [immer] \"Room inspection on the fourteenth. Tell bungalow seven: corners. It's always the corners. And under the beds.\"
- [immer] \"Evening. The Rare common room has a rota for the kettle. It works. I'm told that's unusual. I'm told that in a tone.\"
- [immer] teobalt_teal_noticed … \"Still teal.\" He points the pen at you, kindly. \"Teal is a column, not a criticism.\"
- [immer] \"Three things. One: hello. Two: nothing has gone wrong in the last hour. Three: I'm suspicious of two.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("teobalt", n)` bzw. `BOND(s, "teobalt")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:hedda_4` „She starts a new petition roughly every week and actually collects the signatur…“ in `talk_teobalt_post_placement`
- `knows:maisie_x_talks_to_machines` „She talks to machines like animals: pats a mended lamp and says good morning to…“ in `talk_teobalt_post_placement`
- `knows:teobalt_x_teal` „He color-codes the people on his lists, and Rowan is teal.“ in `talk_teobalt_day2`
<!-- GEN:END -->
