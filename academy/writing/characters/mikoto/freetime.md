---
id: mikoto
kind: freetime
---

# Mikoto Yamaguchi — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_mikoto_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.mikoto.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon rare_common_room, Evening student_lounge, Night rare_room · weekend: Morning rare_room, Midday card_shop, Afternoon arcade, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 8): `main_gate` (g3_pp), `main_gate` (g3_e1), `quad` (g3_brd), `quad` (g3_cf), `bonfire_pit` (g3_bf), `night_market` (g3_nm), `beach_cove` (g3_bd), `main_gate` (g3_steps)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js mikoto --day N`.

### Gesprächsstufen (`talk_mikoto_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 32 | 11 | 4 | **0** | 17 Fakten |
| evening1 | 1 | `Grund` | 12 | 4 | 0 | **0** | 10 Fakten |
| day2 | 2 | `Grund` `design_lab` `main_gate` `rare_lobby` | 44 | 17 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 17 | 9 | 1 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 13 | 5 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 13 | 7 | 0 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 12 | 5 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 13 | 6 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 15 | 5 | 1 | **0** | 6 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:474` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … Oh! Did you know? … + e.when + … + e.where +
- [immer] eberhart … eberhart … \"Ebi's in the gym till six, if you're looking for him. Sorry. Eberhart. That's a coin. He hits the bag as if it owes him an apology.\"
- [immer] eberhart … eberhart … \"Ebi's walking the avenue. One length, there and back. You can walk next to him; he doesn't mind if you don't talk. I talk. He minds a b…
- [immer] mikoto_rowrow … \"Row-Row! Sorry. Hi. It's still the best one I've made. I check it every morning, and it's still there.\"
- [immer] \"Milk tea weather. It's always milk tea weather after six. I've decided. I'm firm about it.\"
- [immer] \"Have you looked at the board today? I went up one and down one. That's a shrug. Maggie says a shrug is statistically fine. Sorry. Magnus.\"
- [immer] \"Mrs. Pemberton's on the nearest roof again. She watches everything like a referee. I think she's on our side. I hope she is.\"
- [immer] \"Hi! Sorry. Hi. I haven't got news, I just saw you and my hand waved. It does that.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("mikoto", n)` bzw. `BOND(s, "mikoto")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:mikoto_x_fears_real_table` „Top of his list of what could go wrong: his first duel on a real table, with pe…“ in `talk_mikoto_post_placement`
- `knows:mikoto_x_gull_pemberton` „A gull took his sandwich on the ferry and has followed him ever since; he calls…“ in `talk_mikoto_post_placement`
- `knows:mikoto_x_nice_list` „He keeps a 'nice list' of things that went well, in ink.“ in `talk_mikoto_post_placement`
- `knows:mikoto_x_private_line` „He has decided there is a line down the middle of Rare Hall 101, for Eberhart's…“ in `talk_mikoto_post_placement`
- `knows:mikoto_10` „He names cards the way he names people — on the spot, sweetly and somehow right…“ in `talk_mikoto_classes`
- `knows:mikoto_x_coin_cup` „He puts a coin in Eberhart's cup every time he calls him 'Ebi'.“ in `talk_mikoto_week2`
<!-- GEN:END -->
