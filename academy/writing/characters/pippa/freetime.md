---
id: pippa
kind: freetime
---

# Pippa Lund — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_pippa_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.pippa.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon quad, Evening rare_common_room, Night rare_room · weekend: Morning tide_pools, Midday card_shop, Afternoon maintenance_tunnels, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 6): `great_arena` (g3_pp), `main_gate` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `night_market` (g3_nm), `beach_cove` (g3_bd)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js pippa --day N`.

### Gesprächsstufen (`talk_pippa_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 25 | 6 | 2 | **0** | 17 Fakten |
| evening1 | 1 | `Grund` | 14 | 4 | 1 | **0** | 10 Fakten |
| day2 | 2 | `Grund` `main_street` `rare_lobby` | 26 | 9 | 0 | **0** | 6 Fakten |
| classes | 3, 5 | `Grund` | 11 | 4 | 0 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 10 | 3 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 15 | 8 | 0 | **0** | 5 Fakten |
| town | 6–7 | `Grund` | 15 | 7 | 0 | **0** | 5 Fakten |
| beach | 7 | `Grund` | 9 | 3 | 0 | **0** | 6 Fakten |
| week2 | ab 8 | `Grund` | 23 | 8 | 0 | **0** | 7 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 13 | 3 | 0 | **0** | 8 Fakten |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:2994` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … + e.what + … + e.when + … + e.where +
- [immer] \"Georgie's on the Quad, by the fountain, beating somebody very politely. If you go past, don't watch too hard. She stops when people watch.\"
- [immer] victoria … victoria … \"Victoria's in the Rare Hall lobby until two, on the bench by the window. It's on today's card. She likes it when people come by at the …
- [immer] \"Golden hour's coming. About six. Everything goes warm and forgiving. Stand anywhere near the west side of anything and you'll look like somebody's memory.\"
- [immer] \"Midday light's the worst. Flat, everywhere at once, no shadows to hide in. I take pictures of hands at midday. Hands don't mind.\"
- [immer] \"The darkroom's booked by second-years most nights. I've got rolls in a shoebox under the bed waiting their turn. They're very patient. I'm not.\"
- [immer] \"Saw you on the board this morning! Well. Your name. … It's up in the bit where people stop and point. … It's in the bit where people are still deciding. … Th…
- [immer] \"Rowan! Don't move — no, it's fine, I've got that one already.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("pippa", n)` bzw. `BOND(s, "pippa")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:georgie_x_placement` „She went 3–0 in the placements.“ in `talk_pippa_post_placement`
- `knows:pippa_x_north_window` „She has a north-facing window in Rare Hall, the kindest thing anyone has ever d…“ in `talk_pippa_post_placement`
- `knows:pippa_x_true_photo` „In every roll she hopes for one picture where somebody looks just like themselv…“ in `talk_pippa_evening1`
<!-- GEN:END -->
