---
id: dmitri
kind: freetime
---

# Dmitri Volkov — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_dmitri_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.dmitri.schedule`): weekday: Morning design_lab, Midday commons_room, Afternoon commons_room, Evening commons_kitchen, Night commons_beach · weekend: Morning commons_room, Midday commons_room, Afternoon night_market, Evening bonfire_pit, Night commons_beach

**Plätze im Spiel** (`STORY.talkAt`, 7): `commons_shore` (g2_dmitri_post), `commons_beach` (g2_dmitri_eve), `quad` (g2_dmitri_fair), `bonfire_pit` (g2_dmitri_bonf), `night_market` (g2_dmitri_market), `beach_cove` (g2_dmitri_beach), `commons_beach` (g2_dmitri_porch)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js dmitri --day N`.

### Gesprächsstufen (`talk_dmitri_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 19 | 5 | 2 | **0** | 6 Fakten |
| evening1 | 1 | `Grund` | 10 | 6 | 0 | **0** | 6 Fakten |
| day2 | 2 | `Grund` `cafeteria` `gym` `commons_shore` `student_lounge` `commons_beach` | 50 | 22 | 1 | **0** | 5 Fakten |
| classes | 3, 5 | `Grund` | 12 | 3 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 12 | 3 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 13 | 6 | 0 | **0** | 5 Fakten |
| town | 6–7 | `Grund` | 11 | 3 | 0 | **0** | 1 Fakten |
| beach | 7 | `Grund` | 14 | 7 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 14 | 5 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 14 | 6 | 0 | **0** | 3 Fakten |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:3144` (8 Zeilen):

- [UPK()] "…." Every word paid for. "I mention it. Then I sleep."
- [(s) => s.minutes >= 660 && s.minutes < 900] "Hammock. Behind the row. Eleven till three." A pause. "Wake me if the island sinks."
- [(s) => s.minutes >= 1080 && s.minutes < 1320] "Evenings I am usually in the lounge. The good chair." He is already more awake. "Then the porch, later."
- [(s) => s.minutes >= 1320 || s.minutes < 330] "Ah. The good hour." He tips the thermos at you. "Everyone is home except the ones who are not. I count."
- [MORN] "Morning." He says it like the name of an illness. "Go away. Come back after dark."
- [AFTN] "Hot day. Cool night." A pause. "The night is the part I recommend."
- [immer] "The ladder." A long pause. "I will climb it after dark, when nobody is looking."
- [(s) => s.day >= 3 && DOW(s) === 2 && s.minutes >= 1020] "Wednesday. If it stays clear, astronomy on the roof of the lab." A pause. "Bring a blanket. Not mine."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("dmitri", n)` bzw. `BOND(s, "dmitri")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:dmitri_7` „He is from a port city far in the north, where in summer the sun does not set a…“ in `talk_dmitri_post_placement`
- `knows:dmitri_x_night_person` „He only comes alive after dark.“ in `talk_dmitri_post_placement`
- `knows:dmitri_3` „He knows who came home when, with whom, and in what state, and repeats almost n…“ in `talk_dmitri_day2`
<!-- GEN:END -->
