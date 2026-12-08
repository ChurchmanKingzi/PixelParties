---
id: viktor
kind: freetime
---

# Viktor Hale — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_viktor_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.viktor.schedule`): weekday: Morning design_lab, Midday ruins_field, Afternoon cliff_path, Evening commons_kitchen, Night campsite · weekend: Morning waterfall, Midday north_shore, Afternoon bar, Evening campsite, Night old_observatory

**Plätze im Spiel** (`STORY.talkAt`, 8): `waterfall` (g2_viktor_post), `commons_kitchen` (g2_viktor_eve), `quad` (g2_viktor_fair), `bonfire_pit` (g2_viktor_bonf), `harbor` (g2_viktor_town), `night_market` (g2_viktor_market), `beach_cove` (g2_viktor_beach), `commons_kitchen` (g2_viktor_map)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js viktor --day N`.

### Gesprächsstufen (`talk_viktor_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 14 | 4 | 0 | **0** | 5 Fakten |
| evening1 | 1 | `Grund` | 12 | 9 | 0 | **0** | 7 Fakten |
| day2 | 2 | `Grund` `commons_kitchen` `pool` `commons_beach` | 29 | 12 | 0 | **0** | 1 Fakten |
| classes | 3, 5 | `Grund` | 15 | 5 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 15 | 7 | 0 | **0** | 5 Fakten |
| bonfire | 5–6 | `Grund` | 11 | 6 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 15 | 8 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 15 | 6 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 15 | 5 | 1 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 13 | 5 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:1882` (8 Zeilen):

- [UPK()] "…." He checks the compass. "In case."
- [(s) => s.minutes >= 420 && s.minutes < 840] "Mornings I'm out at the lighthouse on the point. At low water you can see the reef from the rocks under it."
- [(s) => s.minutes >= 1080] "Evenings I'm usually by the pool, at the south end. The lamps there are good for drawing."
- [immer] "Wind's backed south." A pause. "Means nothing. I just noticed."
- [immer] "Rope bridge sways more after noon. The wind comes up the gorge." A pause. "Cross in the morning."
- [immer] "I went down the ladder again. I didn't play." A long pause. "That's how it works."
- [MT("ed")] "Ed's usually on the steps of five in the mornings, adding to his list." A pause. "Don't encourage it."
- [AFTN] "Hot." He looks at the sky the way other people look at a clock. "It'll hold till dark."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("viktor", n)` bzw. `BOND(s, "viktor")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:viktor_2` „He is drawing his own map of the island and it is better than the official one.“ in `talk_viktor_week2`
<!-- GEN:END -->
