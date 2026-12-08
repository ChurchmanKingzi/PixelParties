---
id: branden
kind: freetime
---

# Branden Sunflower — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_branden_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.branden.schedule`): weekday: Morning lecture_hall, Midday cafeteria, Afternoon duel_terraces, Evening quad, Night spectral_suite · weekend: Morning beach_cove, Midday cafeteria, Afternoon duel_terraces, Evening quad, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 7): `spectral_lobby` (g4_32), `spectral_lobby` (g4_33), `quad` (g4_34), `quad` (g4_35), `bonfire_pit` (g4_36), `arcade` (g4_37), `beach_cove` (g4_38)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js branden --day N`.

### Gesprächsstufen (`talk_branden_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | **fehlt** | | | | | |
| evening1 | 1 | `Grund` | 12 | 4 | 1 | **0** | 8 Fakten |
| day2 | 2 | `Grund` `student_lounge` `spectral_lobby` | 55 | 9 | 0 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 18 | 3 | 0 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 17 | 2 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 19 | 3 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 22 | 4 | 0 | **0** | 5 Fakten |
| beach | 7 | `Grund` | 21 | 7 | 0 | **0** | 6 Fakten |
| week2 | ab 8 | `Grund` | 18 | 3 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 2 | 0 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 5 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:2041` (6 Zeilen):

- [immer] "Do you KNOW what's … + CAP(e.txt) + … + CAP(e.det) + … At full volume.
- [immer] ), BR((s) => ` … + WHERE(s, "georgie") + … Quickly.
- [immer] "The Battle Team trains in the big arena with the BANNERS. The stands are just OPEN. Anybody can go in!" … ` + BTNEXT(s) + `. I'm going to be on it when I'm el…
- [immer] branden_x_outdoor_club … "The Outdoor Club STILL hasn't said if you can toast a marshmallow on the volcano." Darkly. "That means yes. If it meant no they'd say…
- [immer] "New rule: no talking to me before breakfast. It's MY rule. I made it this morning." A beat. "You can talk to me. It's a rule with exceptions."
- [immer] "I challenged a FOURTH-YEAR. He said 'aren't you a bit small?' and then he LOST." Glowing. "Small is a STRATEGY."

`93-talk-g4.js:86` (2 Zeilen):

- [immer] "You're the Wildcard! Branden Sunflower. National champion. Ten and under. Two years running. You can write it down, but I won't wait."
- [immer] branden_1

### Abdeckung (Ziel: für jede Phase × Stufe eigene Zeilen)

| Phase | Stranger | Friendly | Friend | Trusted |
|---|---|---|---|---|
| post_placement | — | — (gleich) | — (gleich) | — (gleich) |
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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("branden", n)` bzw. `BOND(s, "branden")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: post_placement (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:branden_4` „He has asked Georgie for a game at every nationals since he was eight, nine fri…“ in `talk_branden_evening1`
<!-- GEN:END -->
