---
id: noor
kind: freetime
---

# Noor Al-Sayed — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_noor_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.noor.schedule`): weekday: Morning classroom, Midday trial_dome, Afternoon library, Evening rare_common_room, Night rare_room · weekend: Morning card_shop, Midday card_shop, Afternoon rooftop_garden, Evening library, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 7): `rare_lobby` (g3_pp), `main_gate` (g3_pp2), `quad` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `beach_cove` (g3_bd), `w_market` (_mk_514)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js noor --day N`.

### Gesprächsstufen (`talk_noor_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 18 | 5 | 1 | **0** | 12 Fakten |
| evening1 | 1 | `Grund` | 13 | 4 | 1 | **0** | 9 Fakten |
| day2 | 2 | `Grund` `rare_lobby` | 23 | 7 | 2 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 10 | 3 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 12 | 7 | 0 | **0** | 5 Fakten |
| bonfire | 5–6 | `Grund` | 13 | 7 | 0 | **0** | 6 Fakten |
| town | 6–7 | `Grund` | 13 | 6 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 10 | 4 | 0 | **0** | 5 Fakten |
| week2 | ab 8 | `Grund` | 11 | 4 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:2506` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … For the record: … + e.when + … + e.where +
- [immer] \"Judge Circle tonight, seven o'clock, Seminar Room 2B. Bring a ruling you got wrong. Everybody has one by Monday. That is not a criticism. It is a statistic.\"
- [immer] \"My roommate is at the pool. She is always at the pool. I have stopped stating it as a location and begun stating it as a condition.\"
- [immer] \"The library from two until six. The third step on the library side is still loose. I have reported it twice. Once is a complaint, twice is a record.\"
- [immer] \"The fountain at this hour is the quietest place on the island. I go there to read the day's rulings back to myself. All of them held. That is a good day.\"
- [immer] \"Card text beats rule text. Cannot beats can. If you remember only two things from this island, remember those. The third is to read to the end of the sentenc…
- [immer] \"The council's Saturday session is closed, the registrar is in town and the library belongs to me and the girl at the tutor desk. We nod. It is the correct am…
- [immer] \"Rowan.\" A nod that counts as a ruling. \"Nothing has changed since this morning. I checked.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("noor", n)` bzw. `BOND(s, "noor")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:noor_2` „She plays a great deal — 'one cannot judge a game one has never properly lost' …“ in `talk_noor_post_placement`
- `knows:noor_x_likes_roommate` „She gets on absurdly well with her roommate, who unpacks by throwing.“ in `talk_noor_evening1`
- `knows:noor_x_kirishima_model` „She means to become the kind of judge Ms. Kirishima is: 'She reads to the end o…“ in `talk_noor_day2`
- `knows:noor_x_house_rules` „She found that two of Rare Hall's twelve framed house rules contradict each oth…“ in `talk_noor_day2@rare_lobby`
<!-- GEN:END -->
