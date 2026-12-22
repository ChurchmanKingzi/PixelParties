---
id: branden
kind: freetime
---

# Branden Sunflower — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_branden_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Klang in der Freetime:** Branden ist immer schon in Bewegung, wenn Rowan ankommt. Er misst etwas, baut etwas oder steht auf etwas, worauf man nicht stehen soll. Jede Stufe beginnt mit einer Zahl oder einem Rekord, kippt einmal ins Kleine („Don't write that down.“) und endet mit Lärm. Er hat feste Zeiten: Um sieben ist er drinnen (Thandi), abends kein Bonfire nach halb neun. Freetime-Fassungen nach 19 Uhr spielen deshalb auf der Turmtreppe oder in der Spectral-Lobby. Wichtig: Er ist zehn. Er ist nie Teil von Erwachsenenrunden und wettet weder Münzen noch Karten; seine „Einsätze“ sind Marshmallows, Muscheln, Rekorde. Der Rival-Strang mit Georgie (`h_branden_rival`) ist ein Haken für später, den der Autor freigeben muss. Die Freetime hält ihn auf der Ebene von Ranglistenzahlen und einer geliehenen Hülle.

**Affection:** Branden belohnt schnell (+1/+2 für „show me“, „stay“), Friend ist ab Ende Woche 1 erreichbar. Trusted ist in Akt 1 nicht vorgesehen; Begründung im Profil.

**Plan** (S/F/Fr; Optionen ab F):

- **post_placement** — fehlt im Code. Vorschlag: Er ist mit Thandi beim Abendessen, die Stufe entfällt; evening1 erzählt das Placement schon.
- **evening1**
  - S: Kiesel, 2–1, Georgie „SORRY“ (vorhanden).
  - F (`branden_prank_buddy`): "TIMEKEEPER! You came! The steps are a hundred percent faster than this morning. Don't ask how. Science." Option: "Again, with the stopwatch on me?" → AFF +1 („a record needs a witness“).
- **day2**
  - S: 111, Georgie 107 (vorhanden).
  - F: Er zeigt Rowan seine Liste von Herausforderungen „in alphabetical order“. — "A, B, C… I'm on D. D was really good. D said 'well done, kiddo.' I'm going back to D." Option: "Who's on G?" → AFF +1, LEARN `branden_x_georgie_nemesis`.
  - Fr: in Woche 1 erst ab Bonfire realistisch; Grundfassung genügt.
- **classes**
  - S: Ashdown, Nachsitzen (vorhanden).
  - F: Nachsitzen in der Bibliothek, er hat ein Deck dabei. — "Detention's a holiday with a desk. Sit there. Not *there*. That's Anni's chair. She sat in it to watch me. She thought I didn't see." Option: "Did she write you up?" → AFF ±0, NOTE „Anni watched his detention“.
- **club_fair**
  - S: Outdoor Club, dreimal eingetragen (vorhanden).
  - F (`branden_marshmallow_pact`): "You've got the marshmallows, right? It's in my head. That's a contract. Heads are legal." Option: "I'll buy a bag in town." → Flag-Vorschlag `branden_bag_promised` (Leser: town), AFF +1.
- **bonfire**
  - S: Mama Odalys, Thandi um halb neun (vorhanden).
  - F: wie S, dazu die Champion-Marshmallow-Option (vorhanden).
  - Fr: Er fragt, ob Rowan ihn um halb neun begleitet. — "Thandi says I can have an escort. An ESCORT. Like a king. You'd have to walk slow. On purpose." Option: mitgehen → AFF +1, Rowan verpasst den ersten Firelight-Duellblock (Kosten sichtbar machen).
- **town** (Tag 6)
  - S: Flammenhüllen, Fischer (vorhanden).
  - F: mit `branden_bag_promised`: "Did you get them? The BIG bag? Not the small bag. Small bags are for ancient people with rules."
  - Fr: Er kauft eine Postkarte und schreibt nichts darauf. — "It's for my mom. I'll write it later. Later exists, sometimes." (Vorschlag `branden_x_homesick`, nur NOTE.)
- **beach** (Tag 7)
  - S: Sandvulkan, Georgie schlägt einen Viertjährigen (vorhanden).
  - F/Fr: Die Fassungen „Stayed and dug“ (+2) tragen schon; Friend-Zusatz: Er baut Georgie einen kleinen Vulkan daneben und sagt es keinem. — "That one's not for anyone. It's a spare. Volcanoes need spares."
- **tod**
  - S: Baylee, „because I'm small“ (vorhanden).
  - F: Rowan kann bleiben statt zu gehen. Vorschlag: eine Option „Teach me the pebble record instead.“ → AFF +1 und tröstet ohne Trost.
- **Woche 2 (Tag 8–14)**
  - S: 89, Georgie 64, Drachenhülle (vorhanden).
  - F: Die versprochene Revanche (`beat_branden`), endlich. — "I said TOMORROW. On the ferry. It's been loads of tomorrows. I've been ready for all of them." Option: Duell annehmen → AFF +1. Branden darf gewinnen oder verlieren, beides mit einer Zeile.
  - Fr: Vulkanwanderung mit dem Outdoor Club (`branden_x_outdoor_club`). Er darf mit, wenn ein Erwachsener „mitzählt“. — "They said I need someone ancient. I said I know the MOST ancient person. That's you." Option: mitgehen → AFF +2 (einmalig), LEARN neu (Vorschlag) `branden_x_toasted_on_volcano` (geht nicht, zu kalt oben; er ist trotzdem stolz: „Now we KNOW.“). Grenze Akt 1: kein unheimliches Detail am Vulkan.
- **Woche 3 (Tag 15–21)** — Entwicklung: Er wird bei Rowan leiser. Den Rekord jagt er weiter, aber er wartet jetzt, bis Rowan zuschaut.
  - S: "Seventy-something. I stopped saying the exact number. Anni says that's maturity. I say it's TACTICS."
  - F: Er hat Georgie herausgefordert, ranked, und ist zu nervös, um zu spielen (Haken `h_branden_rival`, nur Vorbau, Ausgang offen). — "Thursday. It's on the board. My tummy's on its own again." Option: "I'll be in the front row." → AFF +1.
  - Fr: "If I lose, don't say it was luck. And don't say it wasn't. Just say 'Branden'. Like a fact."
- **Woche 4 (Tag 22–26)** — Entwicklung: „too much“ wird zu „enough“. Er gibt Rowan einen Booster aus dem Ärmel, ohne ein Spiel zu verlieren.
  - S: "You haven't timed me in AGES. Records are piling up with no witnesses. It's a crisis."
  - F: "Here." A booster, warm from the sleeve. "That's not a loser's one. It's a different rule. It's — I'll think of the name."
  - Fr: Er fragt, ob Rowan nächstes Jahr noch da ist. — "Next year. When it counts. You'll still be ancient. Will you still be here?" Option: "I'll be in the front row." → AFF +1; keine Vorausdeutung, nur Kinderlogik.

## Lücken und Ideen
- [ ] **post_placement fehlt:** Entweder eine kurze Stufe (er rennt vorbei, „TWO AND ONE!“) oder bewusst weglassen und im GEN-Block als gewollt vermerken.
- [ ] **Revanche `beat_branden` ungelöst:** „Tomorrow“ von der Fähre/isle wird nie eingelöst (Woche 2, s. o.).
- [ ] **Marshmallow-Pakt ohne Abschluss:** `branden_marshmallow_pact` braucht eine Szene am Vulkan (Woche 2, Friend) oder eine Absage, die Branden selbst bestimmt.
- [ ] **Keine Affection-Abfragen:** Friend-Fassungen in bonfire, town, beach (s. o.).
- [ ] **Woche 3/4 fehlen:** Zwei Blöcke in `week2`; der Georgie-Teil (`h_branden_rival`) ist freigegeben, nur Georgie als Rivalin, nie Rowan.
- [ ] **Keine Events in der Bibel:** Branden hat keine `events`. Vorschlag: e1 „Timekeeper“ (Zeitnehmer in drei Rekorden), e2 „Outdoors“ (Vulkanwanderung).

**Neue Vorratszeilen:**
- `{ when: (s) => s.day >= 8, t: "\"New record. Spectral corridor, door eight to door one. Nine point two. Georgie opened her door in the middle. I'm counting it as a WIN.\"" }`
- `{ when: (s) => KNOWS(s, "branden_x_dragon_sleeve"), t: "\"She hasn't asked for the sleeve back.\" Worried. \"Do you think she FORGOT? That would be the worst thing that's ever happened.\"" }`
- `{ when: BONDV("branden", 1), t: "\"Rowan! Time this!\" A pause. \"Actually don't. Just watch. Watching's better than timing. Sometimes.\"" }`
- `{ when: (s) => s.minutes >= HM("18:45") && s.minutes < HM("19:00"), t: "\"Fifteen minutes to indoors. By the CORRECT clock. I'm spending them on one big thing. I haven't picked it.\"" }`
- `{ when: (s) => s.day >= 15, t: "\"Magnus says my rating went up point four. I asked point four of WHAT. He showed me a graph. I'm in it. I'm a dot.\" Delighted. \"A LOUD dot.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.branden.schedule`): weekday: Morning lecture_hall, Midday cafeteria, Afternoon duel_terraces, Evening quad, Night spectral_suite · weekend: Morning beach_cove, Midday cafeteria, Afternoon duel_terraces, Evening quad, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 10): `spectral_lobby` (g4_32), `spectral_lobby` (g4_33), `quad` (g4_34), `quad` (g4_35), `bonfire_pit` (g4_36), `arcade` (g4_37), `beach_cove` (g4_38), `main_gate` (q_branden_bench), `bonfire_pit` (q_branden_fire), `commons_beach` (sd2_ev)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js branden --day N`.

### Gesprächsstufen (`talk_branden_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | **fehlt** | | | | | |
| evening1 | 1 | `Grund` | 12 | 4 | 1 | **0** | 8 Fakten |
| day2 | 2 | `Grund` `student_lounge` `spectral_lobby` | 67 | 9 | 0 | **0** | 5 Fakten |
| classes | 3, 5 | `Grund` | 22 | 3 | 0 | **0** | 7 Fakten |
| club_fair | 3–4 | `Grund` | 21 | 2 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 23 | 3 | 0 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 26 | 4 | 0 | **0** | 7 Fakten |
| beach | 7 | `Grund` | 25 | 7 | 0 | **0** | 8 Fakten |
| week2 | ab 8 | `Grund` | 22 | 3 | 0 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 2 | 0 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 5 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:2225` (11 Zeilen):

- [immer] branden_boost_echo … "Did you open my booster? Was there a fire one?" Narrowly. "If there was a fire one, it's still mine. That's the rule. It's MY rule."
- [immer] branden_boost_echo … "I've still got the booster. Up my sleeve." He pats it. "I haven't opened it. It's a champion's booster. You don't open those. You HAVE th…
- [immer] "Do you KNOW what's … + CAP(e.txt) + … + CAP(e.det) + … At full volume.
- [immer] ), BR((s) => ` … + WHERE(s, "georgie") + … Quickly.
- [immer] "The Battle Team trains in the big arena with the BANNERS. The stands are just OPEN. Anybody can go in!" Up on his toes. "I'm going to be on it when I'm eleven…
- [immer] branden_x_outdoor_club … "The Outdoor Club STILL hasn't said if you can toast a marshmallow on the volcano." Darkly. "That means yes. If it meant no they'd say…
- [immer] "New rule: no talking to me before breakfast. It's MY rule. I made it this morning." A beat. "You can talk to me. It's a rule with exceptions."
- [immer] "I challenged a FOURTH-YEAR. He said 'aren't you a bit small?' and then he LOST." Glowing. "Small is a STRATEGY."
- [immer] "I've got FOUR kitchen timers. A hen, a tomato, a rocket and an egg." Proudly. "I time EVERYTHING. Breakfast. Teeth. Thandi. Thandi's the hardest." … branden_x…
- [immer] "I write down the turn I win on. Every game. In capitals." He shows you a sleeve full of folded paper. "If it goes DOWN, that's improving. If it goes up, that'…
- [immer] "PARTNER." He tries the word out at an ordinary volume and seems to like it there. "I started a new sheet. GAME FOUR is EMPTY. Just so you KNOW."

`93-talk-g4.js:87` (2 Zeilen):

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
