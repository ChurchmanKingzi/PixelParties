---
id: tomi
kind: freetime
---

# Tomás "Tomi" Reyes — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_tomi_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.tomi.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon student_lounge, Evening commons_kitchen, Night commons_room · weekend: Morning night_market, Midday card_shop, Afternoon pawn_shop, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 8): `commons_beach` (g2_tomi_post), `commons_beach` (g2_tomi_eve), `quad` (g2_tomi_fair), `bonfire_pit` (g2_tomi_bonf), `main_street` (g2_tomi_town), `night_market` (g2_tomi_market), `beach_cove` (g2_tomi_beach), `commons_beach` (g2_tomi_steps)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js tomi --day N`.

### Gesprächsstufen (`talk_tomi_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 25 | 11 | 1 | **0** | 11 Fakten |
| evening1 | 1 | `Grund` | 11 | 5 | 0 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `quad` `cafeteria` `gym` `pool` `arcade` | 46 | 18 | 0 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 14 | 4 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 14 | 6 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 16 | 6 | 0 | **0** | 7 Fakten |
| town | 6–7 | `Grund` | 13 | 5 | 0 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 14 | 4 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 15 | 3 | 0 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 11 | 3 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:1463` (11 Zeilen):

- [UPK()] "Inside information, Wildcard: …. Free of charge." A wink. "First one's always free."
- [(s) => s.minutes >= 660 && s.minutes < 840] "Lounge, eleven till two. That's where the binder lives. Bring your spares and your patience."
- [(s) => s.minutes >= 840 && s.minutes < 1080] "Afternoons I'm usually by the pool. Not in it. By it. People trade more when they're damp."
- [(s) => s.minutes >= 1080 && s.minutes < 1320] "Evenings, the arcade in town. Best odds on the island are on the claw machine. Worst, too. Same machine."
- [LADDER] "Book's got you at …, give or take a bad Tuesday." He holds the pencil like a cigar. "I'd take the give."
- [AFTN] "Hot day, Wildcard. Cold drinks go up a coin by two o'clock." A shrug. "Market forces. I didn't invent them. I just read them."
- [(s) => s.day >= 8 && s.day < 19] "Freshman Cup's on the nineteenth. Four hundred to the winner and a line on the arena wall. The book's already open."
- [(s) => s.day >= 4 && !!s.flags["met_livvie"]] met_livvie … "Livvie checked my book last night. Found three coins I'd lost since the ferry, charged me one, and told me the other two were 'tuition'." A grin.…
- [(s) => s.day >= 4] "Free sample: a real Alpha common went on the mainland last year for more than a Commons kid's whole tuition." He lets that land. "The rest of the story costs …
- [(s) => s.day >= 8] "Rumor of the week, half price: my quiet roommate's a treasure hunter. Mud to the knee, maps in the pack, gold in the ruins." A shrug. "I don't believe it. I'm…
- [immer] "Rule of the binder: nobody cheats a Commons kid." Flat and quick, no patter in it. "That's not policy. That's me."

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
| Woche 2 (Tag 8–14) | week2 + 2 Tageszeilen | week2 + 2 Tageszeilen | week2 + 2 Tageszeilen | week2 + 2 Tageszeilen |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("tomi", n)` bzw. `BOND(s, "tomi")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:tomi_x_placement` „He went 0–3 in the placements.“ in `talk_tomi_post_placement`
<!-- GEN:END -->
