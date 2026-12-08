---
id: livvie
kind: freetime
---

# Olivia "Livvie" Thana — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_livvie_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.livvie.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon duel_terraces, Evening commons_kitchen, Night commons_room · weekend: Morning night_market, Midday card_shop, Afternoon duel_terraces, Evening commons_kitchen, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 20): `job_board` (g1_5), `commons_kitchen` (g1_14), `quad` (g1_22), `commons_kitchen` (g1_32), `quad` (g1_37), `bonfire_pit` (g1_46), `card_shop` (g1_53), `night_market` (g1_59), `beach_cove` (g1_64), `duel_terraces` (lw_terr), `ferry_dock` (lw_shift_ferry), `w_net_green` (lw_shift_nets), `greenhouse` (lw_shift_grounds), `card_shop` (lw_shift_card_shop), `pawn_shop` (lw_shift_pawn_sort), `spa` (lw_shift_spa), `design_lab` (lw_shift_playtest), `broadcast_studio` (lw_shift_stream_crew), `bar` (lw_shift_bar), `card_shop` (lw_shift_draft_floor)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js livvie --day N`.

### Gesprächsstufen (`talk_livvie_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 24 | 6 | 1 | **0** | 10 Fakten |
| evening1 | 1 | `Grund` | 11 | 4 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `job_board` `cafeteria` `gym` `commons_beach` `commons_kitchen` | 50 | 19 | 0 | **0** | 6 Fakten |
| classes | 3, 5 | `Grund` | 14 | 5 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 12 | 4 | 0 | **0** | 2 Fakten |
| bonfire | 5–6 | `Grund` | 14 | 5 | 0 | **0** | 6 Fakten |
| town | 6–7 | `Grund` | 17 | 3 | 0 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 13 | 4 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 16 | 5 | 1 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 0 | 0 | 0 | **0** | — |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:2685` (11 Zeilen):

- [UPK()] \"Quick thing — … .\" Eyes down. \"I'm only telling you because telling's free.\"
- [(s) => s.minutes >= 420 && s.minutes < 660] \"Job board's open eight till eleven. The good slips go in the first ten minutes. After that it's glass-washing.\"
- [immer] \"A rank's worth nothing on its own. A rank with the Freshman Cup on the end of it is worth four hundred SC.\" A small sideways look. \"I've done the sums.\"
- [AFTN] \"It's warm. Warm's free.\" A pause. \"I'm enjoying it while it's free.\"
- [MET_("tomi")] \"Tomi's binder pays a coin a dozen for commons. That's under.\" Flat. \"Don't tell him I told you. Do tell him.\"
- [(s) => s.minutes >= 1200 && s.minutes < 1290] \"I'm on Mama's sink from eight. She pays in leftovers.\" The sideways look. \"Best rate on the island.\"
- [(s) => !!s.flags["met_inya"] && s.minutes >= 840 && s.minutes < 1080] met_inya … \"Inya's usually at the arcade in town in the afternoons. If you need her, follow the swearing at the cabinet.\"
- [immer] \"Somebody sold a prismatic on the Terraces today for less than a sleeve costs.\" Very quietly. \"I nearly cried. Professionally.\"
- [immer] \"Quick thing — anything want carrying, sorting, mending, counting? No? Ask me again tomorrow. The answer's the same and I'm cheaper in the mornings.\"
- [(s) => s.day >= 3] \"Ed and Viktor had a row on the steps about whose turn it was in the hammock. I settled it. A coin each.\" A small sideways look. \"Ed paid in buttons. I've a…
- [(s) => s.day >= 4 && !!s.flags["met_tomi"]] met_tomi … \"Tomi wants me on his Friday book as referee. Neutral party, a coin a dispute.\" Flat. \"I said a coin and a half. He said that was robbery. I said…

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("livvie", n)` bzw. `BOND(s, "livvie")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:livvie_2` „She is here on a one-year scholarship and has to find next year's tuition herse…“ in `talk_livvie_post_placement`, `talk_livvie_week2`
<!-- GEN:END -->
