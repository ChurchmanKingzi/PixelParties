---
id: sammy
kind: freetime
---

# Sammy Counts — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_sammy_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.sammy.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon duel_terraces, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday boutique, Afternoon theatre, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 9): `commons_beach` (g2_sammy_post), `commons_beach` (g2_sammy_eve), `quad` (g2_sammy_fair), `bonfire_pit` (g2_sammy_bonf), `main_street` (g2_sammy_town), `night_market` (g2_sammy_market), `beach_cove` (g2_sammy_beach), `quad` (g2_sammy_quad), `commons_beach` (g2_sammy_porch)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js sammy --day N`.

### Gesprächsstufen (`talk_sammy_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 23 | 6 | 2 | **0** | 11 Fakten |
| evening1 | 1 | `Grund` | 12 | 6 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `cafeteria` `gym` `student_lounge` `theatre` `commons_beach` | 47 | 23 | 0 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 16 | 7 | 1 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 14 | 5 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 12 | 5 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 16 | 8 | 0 | **0** | 1 Fakten |
| beach | 7 | `Grund` | 13 | 6 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 14 | 4 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 15 | 3 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 3 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:2264` (8 Zeilen):

- [UPK()] "…." Low and slow, like a prophecy. Then, ordinary: "It's on the noticeboard. I just wanted to say it like that."
- [(s) => s.minutes >= 840 && s.minutes < 1080] "Afternoons I'm usually in the student lounge. The corner with the bad lamp." Low: "It's very atmospheric."
- [(s) => s.minutes >= 1080 && s.minutes < 1260] "Evenings I'm at the theater. They let me move chairs." Ordinary voice, quickly: "Mysteriously."
- [(s) => MT("fiona")(s) && s.minutes >= 1080 && s.minutes < 1260] )(s) && s.minutes >= 1080 && s.minutes < 1260, t: ` … A pause. Ordinary:
- [AFTN] "It's thirty degrees." Low. "The coat stays." A pause. Ordinary: "It's very hot in the coat."
- [immer] "I'm on the board. Near the bottom. In the dark part." Ordinary: "It's not dark. I've decided it's dark."
- [DK("sammy")] "I stopped a game today. The whole game. With one card." Ordinary, delighted: "He was so annoyed."
- [(s) => s.minutes >= 1260] "Goodnight." Low and slow. A pause. "…Goodnight's too ordinary. I'm still working on it."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("sammy", n)` bzw. `BOND(s, "sammy")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:sammy_x_coat_planned` „He chose the long black coat back in February and spent four months on it.“ in `talk_sammy_post_placement`
- `knows:sammy_x_talc` „He brought talc so he can keep the coat on in the island heat.“ in `talk_sammy_post_placement`
- `knows:sammy_4` „He keeps a small notebook of mysterious things to say, numbered.“ in `talk_sammy_classes`
<!-- GEN:END -->
