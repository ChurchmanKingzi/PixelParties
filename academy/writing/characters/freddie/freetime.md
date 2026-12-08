---
id: freddie
kind: freetime
---

# Freddie — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_freddie_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht


**Plätze im Spiel** (`STORY.talkAt`, 8): `tide_pools` (g2_freddie_post), `commons_shore` (g2_freddie_eve), `quad` (g2_freddie_fair), `bonfire_pit` (g2_freddie_bonf), `fish_market` (g2_freddie_town), `beach_cove` (g2_freddie_beach), `commons_shore` (g2_freddie_swim), `spectral_terrace` (g2_freddie_terrace)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js freddie --day N`.

### Gesprächsstufen (`talk_freddie_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 15 | 6 | 0 | **0** | 7 Fakten |
| evening1 | 1 | `Grund` | 14 | 7 | 0 | **0** | 2 Fakten |
| day2 | 2 | `Grund` `tide_pools` `campus_store` `spectral_terrace` | 31 | 12 | 0 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 15 | 6 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 14 | 6 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 14 | 5 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 12 | 4 | 0 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 11 | 3 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 14 | 5 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 11 | 3 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:3577` (8 Zeilen):

- [UPK()] "Ooh! …! Is there water involved? There should always be water involved."
- [(s) => s.minutes >= 420 && s.minutes < 540] "Morning swim behind the Commons row, half past seven till nine! The water's warm and the fish are rude!"
- [(s) => s.minutes >= 660 && s.minutes < 1020] "I'm at the tide pools till five, most days. There's a starfish called Gerald who's been ignoring me all week."
- [(s) => DOW(s) !== 6 && s.minutes >= 1020 && s.minutes < 1200] "I'm on the till at the campus store from five! Come and buy something! Not sleeves. Tomi says they're overpriced, and Tomi's always right about sleeves."
- [AFTN] "Isn't it GORGEOUS? Thirty degrees and the sea's like soup! Lovely soup! Soup with fish in it!"
- [immer] "I'm in the hundred-and-thirties on the ladder! It's like being a very old lady. I'm enjoying it enormously."
- [KN("freddie_x_mizune")] freddie_x_mizune … "Mizune won me a game on the Terraces yesterday. I just held the cards. He's very modest about it."
- [immer] "The Tower's lovely, but it's QUIET. I go down to the Commons for the noise." A conspiratorial lean. "Don't tell the concierge."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("freddie", n)` bzw. `BOND(s, "freddie")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- keine
<!-- GEN:END -->
