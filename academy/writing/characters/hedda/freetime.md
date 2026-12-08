---
id: hedda
kind: freetime
---

# Hedda Njord — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_hedda_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.hedda.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon quad, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday fish_market, Afternoon greenhouse, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 8): `quad` (g1_2), `commons_beach` (g1_11), `quad` (g1_25), `commons_shore` (g1_26), `quad` (g1_34), `bonfire_pit` (g1_43), `harbor` (g1_51), `beach_cove` (g1_63)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js hedda --day N`.

### Gesprächsstufen (`talk_hedda_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 28 | 8 | 1 | **0** | 9 Fakten |
| evening1 | 1 | `Grund` | 15 | 6 | 1 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `commons_shore` `cafeteria` `gym` `job_board` `commons_laundry` | 55 | 22 | 0 | **0** | 5 Fakten |
| classes | 3, 5 | `Grund` | 18 | 7 | 0 | **0** | 4 Fakten |
| club_fair | 3–4 | `Grund` | 13 | 4 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 19 | 8 | 1 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 15 | 6 | 1 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 18 | 9 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 15 | 4 | 0 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 18 | 5 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:812` (8 Zeilen):

- [UPK()] \"Reminder: … .\" A leaflet is already on its way to your hand. \"It's on the leaflet. Everything is on a leaflet.\"
- [(s) => HE_BIRDS(s) && MORN(s)] \"Forty gulls on the beach this morning, give or take the one that won't hold still. I've given him a name. It's a stern name.\"
- [immer] \"Twenty places either way, that's the ladder rule. I've read the rule. I've read the APPENDIX. Nobody reads the appendix.\"
- [(s) => s.day >= 3] \"Judge Circle, Mondays at seven, Seminar Room 2B. Bring a ruling you got wrong. I'm bringing three, and one of them was somebody else's.\"
- [(s) => !!s.flags["met_trixie"] && s.minutes >= 840 && s.minutes < 1140] met_trixie … \"Trixie's usually in the greenhouse in the afternoons. If you can't see her, listen for the humming. Some of it is the bees.\"
- [AFTN] \"It's hot. The gulls are standing in the shade of the boats. The gulls have more sense than the Tower, and I'm prepared to say so on a banner.\"
- [(s) => s.minutes >= 1110 && s.minutes < 1320] \"Laundry. The second machine eats socks. I've drafted a motion. It's a sock motion.\"
- [immer] \"The Battle Team has no sign-up sheet. A team that picks its own members with no posted criteria? I have QUESTIONS. Nobody will take them.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("hedda", n)` bzw. `BOND(s, "hedda")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:hedda_x_keeps_petitions` „She keeps every petition; somebody has to.“ in `talk_hedda_post_placement`
- `knows:hedda_5` „She counts the birds on the island every morning and keeps the figures in a not…“ in `talk_hedda_evening1`
- `knows:hedda_x_reasonable_adults` „She keeps a short list of 'reasonable adults': Professor Ashdown, the nurse pro…“ in `talk_hedda_bonfire`
- `knows:hedda_7` „She grew up on the Gannet Isles in a family of fishermen, and has not been home…“ in `talk_hedda_town`
<!-- GEN:END -->
