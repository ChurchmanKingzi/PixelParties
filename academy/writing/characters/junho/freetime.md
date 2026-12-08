---
id: junho
kind: freetime
---

# Park Jun-ho — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_junho_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.junho.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon design_lab, Evening rare_common_room, Night rare_room · weekend: Morning rare_common_room, Midday card_shop, Afternoon design_lab, Evening student_lounge, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 5): `quad` (g3_pp), `quad` (g3_e1), `quad` (g3_brd), `quad` (g3_cf), `beach_cove` (g3_bd)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js junho --day N`.

### Gesprächsstufen (`talk_junho_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 16 | 5 | 0 | **0** | 17 Fakten |
| evening1 | 1 | `Grund` | 11 | 4 | 0 | **0** | 8 Fakten |
| day2 | 2 | `Grund` `card_shop` `main_gate` `student_lounge` `rare_lobby` | 45 | 18 | 0 | **0** | 6 Fakten |
| classes | 3, 5 | `Grund` | 13 | 5 | 0 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 15 | 7 | 0 | **0** | 7 Fakten |
| bonfire | 5–6 | `Grund` | 11 | 2 | 0 | **0** | 6 Fakten |
| town | 6–7 | `Grund` | 11 | 3 | 1 | **0** | 7 Fakten |
| beach | 7 | `Grund` | 11 | 4 | 0 | **0** | 8 Fakten |
| week2 | ab 8 | `Grund` | 17 | 10 | 0 | **0** | 9 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 7 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:1068` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … An observation: … + e.when + … + e.where +
- [immer] \"Teobalt is in the library until eleven. Third table from the window. He says it gets the light at a quarter past nine. I checked. He's right, which I find ve…
- [immer] \"Teobalt is in the Rare Hall lobby until six, redoing the kettle rota. It worked yesterday. He says that's no reason.\"
- [immer] \"The board clattered through at a quarter to eight. Index version nine. It found everybody in under forty seconds. Nobody noticed, which is the correct result…
- [immer] \"The student lounge has twelve board games and three of them are missing pieces. I've made a list of the missing pieces. Somebody has to start somewhere.\"
- [immer] \"Feedback on your deck, since you didn't ask: … it is very fast, and the speed hides two weak turns. Nobody has found them yet. … it is very fast, and people …
- [immer] \"The Sleeve & Binder opens at nine. The singles are sorted by color, then by cost, then by nothing. Dex calls the third part 'the charm'. I'm learning to live…
- [immer] \"Patch report: I now say 'good morning' before the observation. Testing well.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("junho", n)` bzw. `BOND(s, "junho")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:junho_x_unopened_booster` „He bought two hundred labels and one booster in town, and will not open the boo…“ in `talk_junho_town`
<!-- GEN:END -->
