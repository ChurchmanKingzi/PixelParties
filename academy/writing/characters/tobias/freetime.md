---
id: tobias
kind: freetime
---

# Tobias Crowe — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_tobias_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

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
