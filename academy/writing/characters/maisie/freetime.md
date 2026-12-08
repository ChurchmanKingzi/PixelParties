---
id: maisie
kind: freetime
---

# Maisie Voltage — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_maisie_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.maisie.schedule`): weekday: Morning broadcast_studio, Midday trial_dome, Afternoon commons_beach, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday pawn_shop, Afternoon trial_dome, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 7): `commons_beach` (g1_7), `commons_laundry` (g1_16), `commons_beach` (g1_30), `quad` (g1_38), `bonfire_pit` (g1_48), `pawn_shop` (g1_56), `beach_cove` (g1_66)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js maisie --day N`.

### Gesprächsstufen (`talk_maisie_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 27 | 6 | 2 | **0** | 13 Fakten |
| evening1 | 1 | `Grund` | 13 | 4 | 0 | **0** | 2 Fakten |
| day2 | 2 | `Grund` `chuck_workshop` `quad` `gym` `harbor` `commons_beach` | 58 | 22 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 14 | 5 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 14 | 4 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 10 | 0 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 13 | 5 | 0 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 12 | 3 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 15 | 5 | 1 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 13 | 2 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:3701` (8 Zeilen):

- [UPK()] \"Oh, and … , love. I've written it on me hand.\" She shows you. It is written in solder.
- [(s) => s.minutes >= 420 && s.minutes < 660] \"Mornings I'm round the back of the Design Lab, at the Founder's workshop. He lets me sort his drawer of bits. It's a very big drawer.\"
- [(s) => s.minutes >= 840 && s.minutes < 1080] \"Afternoons I'm usually down by the boats. The boatmen chuck out the best motors. Perfectly good, just sulking.\"
- [(s) => s.minutes >= 1140 && s.minutes < 1290] \"Bench is open after supper, love. Bring owt that's broken. Or owt that isn't. I'm not fussy.\"
- [AFTN] \"Hot again. Me solder's going soft in the tin.\" Cheerfully. \"That's not a complaint. That's a fact about solder.\"
- [immer] \"Ladder's a machine an' all, love. Put summat in, summat comes out. Mostly what you put in, if you've wired it right.\"
- [(s) => !!s.flags["met_fiona"] && s.minutes >= 1080 && s.minutes < 1260] met_fiona … \"Fiona's usually in the Library after six. Says it's for the quiet. It's for the dark corner by the old atlases.\"
- [immer] \"The holo on one of the Dome tables still comes on a tick late. Somebody'll lose a game over it one day.\" A grim little nod. \"Not if I get there first.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("maisie", n)` bzw. `BOND(s, "maisie")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:maisie_3` „She wants to make a hologram solid enough to touch, and talks about it as a mat…“ in `talk_maisie_post_placement`, `talk_maisie_week2`
- `knows:maisie_x_humming_box` „She warned the staff that the junction box at Dome 2 hums flat, and nobody list…“ in `talk_maisie_post_placement`
<!-- GEN:END -->
