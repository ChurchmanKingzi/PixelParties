---
id: victoria
kind: freetime
---

# Victoria Capulet — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_victoria_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.victoria.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon quad, Evening rare_common_room, Night rare_room · weekend: Morning rare_room, Midday greenhouse, Afternoon quad, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 5): `quad` (g3_pp), `main_gate` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `beach_cove` (g3_bd)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js victoria --day N`.

### Gesprächsstufen (`talk_victoria_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 19 | 7 | 1 | **0** | 20 Fakten |
| evening1 | 1 | `Grund` | 12 | 4 | 0 | **0** | 8 Fakten |
| day2 | 2 | `Grund` `cafeteria` `boutique` | 29 | 12 | 1 | **0** | 7 Fakten |
| classes | 3, 5 | `Grund` | 12 | 3 | 0 | **0** | 7 Fakten |
| club_fair | 3–4 | `Grund` | 9 | 3 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 11 | 5 | 1 | **0** | 9 Fakten |
| town | 6–7 | `Grund` | 10 | 4 | 0 | **0** | 5 Fakten |
| beach | 7 | `Grund` | 11 | 4 | 0 | **0** | 5 Fakten |
| week2 | ab 8 | `Grund` | 8 | 2 | 0 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:3296` (8 Zeilen):

- [immer] victoria … victoria … \"Pippa has written it on tomorrow's card already: … + e.when + … + e.where +
- [immer] \"It is nearly four. The fountain changes its mind at the top at four; the wind comes off the hill. I like to be there for it. You may be there also, at a quar…
- [immer] \"Pippa is in town until six, photographing Main Street. She will come back with three rolls and no lunch. I have put a roll for her in my bag. A bread roll.\"…
- [immer] eberhart … eberhart … \"Mr. Düsterwald is walking the avenue. He does not talk, and he carries things. I find both qualities restful in a person.\"
- [immer] \"Good morning. Today's ribbon is … ][DOW(s)] +
- [immer] \"The printed sheet has my name in a very small font. I find that correct. A small font is restful. Nobody shouts a name in a small font.\"
- [immer] \"Evening. The card for tomorrow is being written. I am waiting for it with my hands folded. That is the correct way to wait for a letter.\"
- [immer] \"Good day.\" Her eyes rest just beside you. \"Nothing has changed. I mention it because it pleases me.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("victoria", n)` bzw. `BOND(s, "victoria")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:victoria_x_ophelia_protects` „Her sister Ophelia has told her to say her name if anybody is unkind.“ in `talk_victoria_post_placement`
- `knows:victoria_8` „Her older sister is a second-year here and is never far away, though the two ar…“ in `talk_victoria_day2`, `talk_victoria_bonfire`
<!-- GEN:END -->
