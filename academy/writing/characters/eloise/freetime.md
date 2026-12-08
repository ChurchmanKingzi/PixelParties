---
id: eloise
kind: freetime
---

# Eloise Lafayette — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_eloise_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.eloise.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon design_lab, Evening rare_common_room, Night rare_room · weekend: Morning rooftop_garden, Midday boutique, Afternoon design_lab, Evening night_market, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 7): `tide_pools` (g3_pp), `commons_shore` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `night_market` (g3_nm), `beach_cove` (g3_bd), `commons_shore` (g3_sunset)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js eloise --day N`.

### Gesprächsstufen (`talk_eloise_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 18 | 4 | 1 | **0** | 17 Fakten |
| evening1 | 1 | `Grund` | 13 | 4 | 1 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `cafe` `commons_shore` `rare_lobby` | 35 | 13 | 0 | **0** | 5 Fakten |
| classes | 3, 5 | `Grund` | 12 | 5 | 0 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 9 | 3 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 13 | 6 | 0 | **0** | 6 Fakten |
| town | 6–7 | `Grund` | 16 | 8 | 0 | **0** | 8 Fakten |
| beach | 7 | `Grund` | 12 | 6 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 15 | 8 | 0 | **0** | 8 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 1 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:2218` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … Somebody told me something like weather today: … + e.when + … + e.where + … She shows you. It is mostly a color.
- [immer] victoria … boutique … victoria … \"Victoria's in the boutique on Main Street until five, looking at ribbons. She'll know which one by four. She always knows wh…
- [immer] \"Marit's at the studio tonight, reacting. She practiced in our room. The mirror's still recovering.\"
- [immer] \"The mornings here are a white that's nearly yellow. By ten it's just yellow. I like to be outside before it decides.\"
- [immer] \"Seven o'clock soon. The sky goes orange, then the bruise, then the blue that isn't in my box. I'll be on the Commons beach. I always am, it turns out.\"
- [immer] \"There's a café on Main Street with a yellow wall that changes temperature at three. If you're in town, go and look at it. Don't tell it I sent you.\"
- [immer] \"I'm in the middle of the sheet. Victoria says it's a good middle; it has a view both ways. I haven't looked at it since. It's a very gray piece of paper.\"
- [immer] \"Oh. Rowan.\" She tilts her head. \"You're a bit more blue today. That's all right. It suits the hour.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("eloise", n)` bzw. `BOND(s, "eloise")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:eloise_x_roommate_marit` „Her roommate is Marit Solberg.“ in `talk_eloise_post_placement`
- `knows:eloise_like_5` „Someone keeping track of the time for her without scolding“ in `talk_eloise_evening1`
<!-- GEN:END -->
