---
id: tomi
kind: freetime
---

# Tomás "Tomi" Reyes — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_tomi_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
In der Freetime ist Tomi immer bei der Arbeit: Ordner auf den Knien, Bleistift wie eine Zigarre, ein Buch auf das, was gerade auf der Insel passiert. Jede Begegnung beginnt mit der Lage (Tafel, Ereignis, Preise, Quoten) und einem Tipp mit Uhrzeit; Persönliches kommt nur als eigene Option und nur dort, wo Rowan nach dem *wirklichen* Wert fragt. Je näher Rowan ihm ist, desto weniger Geplapper: Stranger bekommen die Verkaufsrede, Friendly einen Platz auf der Stufe und Insider, Friend ein Gespräch ohne Preis und gelegentlich „Rowan“. Er erzählt nichts weiter, was ihm jemand anvertraut hat, und reagiert auf Fehlgriffe (Gauner, Fäuste, Betrug an Fremden) mit dem ruhigen, ebenen Ton (−1 bis −2).

Erreichbarkeit nach heutigem Code (`state.js`): Tag 1 höchstens 37, Tag 7 höchstens 49, ab Tag 12 höchstens 54. **Friend ist erst ab Tag 12 möglich, Trusted in Akt 1 gar nicht.** Zellen, die nicht erreichbar sind, bleiben leer; Trusted-Stoff (die Wunde, `tomi_8`) wird nicht in Freetime vorgezogen.

Woche 3 und 4 zeigen die Entwicklung: vom Buchmacher zum Mann am Preistisch (Freshman Cup, `tomi_9`/`tomi_11`), dazu die stille Last mit Brant (`tomi_7`) und das Schuldgefühl gegenüber Nathan, sobald diese Story-Szene existiert. Vom Hauptplot weiß er nur, was er sieht: Viktors leeres Bett, Batterien, Eds Expedition, die Geisterwache. Er fragt nie nach.

### Plan (Phase × Stufe)
**post_placement (Tag 1, Stufen 0–1)**
- Stranger: Auszahlung auf der Stufe von 5. "Paid out to the coin. If you came to check, check. People who check come back."
- Friendly (nach gutem `meet_tomi`): erkennt ihn aus der Lounge. "Wildcard. You're in the lid. Good pencil." Option „"Who's first in the OWED column?"“ → er zeigt die zweite Spalte, er zahlt diese zuerst; LEARN `tomi_5`, AFF +1 („Asked about the other ledger“).
- Friend/Trusted: nicht erreichbar (Höchstwert 37).

**evening1 (Tag 1, Stufen 0–1)**
- Stranger: auf der Küchenveranda, Leute abfangen. "Sold the last plantain twice tonight. Only one of them was real."
- Friendly: Option „"What's Mama's supper worth, then?"“ → "Nothing. That's the one thing on this island I won't price. Don't make me." neu (Vorschlag) `tomi_x_mama_unpriced`, AFF +1 („Asked the real worth“).
- Friend/Trusted: nicht erreichbar.

**day2 (Tag 2, Stufen 0–1)**
- Stranger: Tafel und Wochenbuch. "Quarter past nine and the board's already lying to half of you. Give it till Friday."
- Friendly: "Your name moved, Wildcard. Mine didn't. Mine's very loyal." Option „"Teach me to read the faces at the board."“ → drei Zeichen (wer zweimal liest, wer nicht liest, wer laut liest); neu `tomi_x_reads_faces`, AFF +1 („Wanted to learn the trade“).
- Friend/Trusted: nicht erreichbar.

**classes (Tag 3, 5, Stufen 0–1)**
- Stranger: Tische zählen. "Thirty tables, Wildcard. Still thirty. The guy is thinking about it."
- Friendly: Option „"What's the third book?"“ (nur wenn `tomi_5` bekannt) → Beschaffung für Pilar: "Procurement. It's the only ledger that pays me to keep it." LEARN `tomi_10`, AFF +1 („Asked about the work“).
- Friend/Trusted: nicht erreichbar.

**club_fair (Tag 3–4, Stufen 0–1)**
- Stranger: "Trestle nine's still short. There's a hymn book under it now. The choir hasn't noticed."
- Friendly: Option „Hold the sign-up sheets while he fixes the leg.“ → er gibt sie ungezählt ab und sagt nichts dazu; LEARN `tomi_like_6`, AFF +1 („Watched the sheets“).
- Friend/Trusted: nicht erreichbar.

**tod (Abend/Tag nach Truth or Dare, Stufen 0–1)**
- Stranger: "Heard there was a fire. That's all I heard. That's all I'm buying."
- Friendly: Option „"Did Sammy's ankle make your book?"“ (wenn `sammy_x_fell_over_log` bekannt) → "No. Some things you just put ice on." Er hat Sammy Eis gebracht. neu `tomi_x_ice_for_sammy`, AFF +1 („Asked after the kid“).
- Friend/Trusted: nicht erreichbar.

**bonfire (Tag 5–6, Stufen 0–1)**
- Stranger: "Skewers, coins and one sock. That's the whole economy of a bonfire."
- Friendly: Option „"When does Nathan get his sock back?"“ → "Tomorrow, washed. Escrow's not a punishment, Wildcard. It's a promise with a timer on it." LEARN `tomi_like_3`, AFF +1 („Asked how the book ends“).
- Friend/Trusted: nicht erreichbar.

**town (Tag 6–7, Stufen 0–1)**
- Stranger: "Mika undercut me a coin on sleeves. I undercut her two. We'll both be very poor by Tuesday."
- Friendly: Option „"What's the deal with you and Mika?"“ → "Price war. Best one on the island. Don't tell her she's winning." Ohne Erröten zu benennen, nur der Snack in der Hand. neu `tomi_x_mika_war`, AFF +1 („Asked about the war“). Fehlgriff „"You fancy her."“ → "I fancy a margin." −1 („Made it a joke“).
- Friend/Trusted: nicht erreichbar.

**beach (Tag 7, Stufen 0–1)**
- Stranger: "Last bag of ice, Wildcard. Prices are going up, and so is my respect for ice."
- Friendly: Option „"Sell me that bag. For Baylee's shoulders."“ → "Cost. That's not friend price. That's sunburn price." LEARN `tomi_like_4`, AFF +1 („Looked after a Commons kid“).
- Friend/Trusted: nicht erreichbar.

**Woche 2 (Tag 8–14; Friend ab Tag 12)**
- Stranger: Harbor Market (Tag 13), Wochenzettel. "Harbor market Saturday. Bring your disappointed face. Not that one. The sad one."
- Friendly: ab Tag 9 fehlt eine Seite im Ordner. Option „"There's a page gone from the binder."“ → "Sold." Zu schnell; der Ordner klappt zu. neu `tomi_x_missing_page` (Vorstufe zu `tomi_7`), AFF 0, setzt Tor für `tomi_e2`. Fehlgriff „"Who took it?"“ → −1 („Asked who takes my cut“, wie `tomi_dislike_5`).
- Friend (ab Tag 12, mit `mn_tomi_gran`): "Back from the harbor counter. Don't ask how much. Enough for a step." Option „"What's her name? Your gran."“ → "Corazon. She hates 'gran' from anybody but me. Fourth floor. Still." neu `tomi_x_corazon`, AFF +1 („Asked about her by name“).
- Trusted: nicht erreichbar.

**Woche 3 (Tag 15–21: Practice Night 16, Swim Meet 17, Freshman Cup 19–20)**
- Stranger: "Cup book's open. Georgie's favorite at odds nobody'll take, so I've stopped offering. It felt like robbing a library."
- Friendly: Option „"Need hands at the prize table?"“ (Tag 16–19) → Pilar hat ihn für die Preise eingeteilt; Rowan darf tragen. LEARN `tomi_like_5`, AFF +1 („Carried the prize boxes“); Anstoß für `tomi_e4`.
- Friend (ab Tag 20): "I signed for the prize table. Four hundred, counted twice, locked once." Option „"Why do you want the prize table?"“ → "Nobody takes things off the man who signs for them." LEARN `tomi_11`, AFF +1 („Asked what I want“). Mit `KNOWS tomi_x_missing_page` zusätzlich ein Blick, keine Erklärung.
- Trusted: nicht erreichbar.

**Woche 4 (Tag 22–26: Geisterwache 22, Squall 23, Sternennacht 24, Draft 26)**
- Stranger: "Ghost at evens and nobody's collected. Worst market I ever ran. No result."
- Friendly: Option „"Who won the ghost book?"“ (mit `umb_gw_done` oder `umb_gw_told`) → "Void. Tavita brought cocoa. You can't settle against cocoa." AFF +1 („Asked about the book“). Mit `umb_ghost_was_us` sieht er Rowan einmal zu lange an und fragt nichts.
- Friend: mit `tomi_7` bekannt: Option „"Is it still priced in?"“ → "Still." Pause. "Somebody said something loud about it at breakfast. It should've been me." (erst, wenn Nathans Szene existiert) neu `tomi_x_nathan_heat`, AFF +1 („Didn't tell me it was fine“). Ohne Wissen: Draft-Plan, "I'm going for the pod, not the packs."
- Trusted: nicht erreichbar. Falls spätere Quellen Trusted öffnen: die Geschichte vom Stand des Onkels (`tomi_8`), nur auf Rowans stille Option („Sit with him and say nothing.“), nie an Tag 26 (RULES 9).

## Lücken und Ideen
- [ ] Keine Gesprächsstufe prüft Affection: in jeder Stufe eine Friendly-Zeile mit `BONDV("tomi", 1)` (siehe Plan), ab Tag 12 Friend-Zeilen mit `BONDV("tomi", 2)`.
- [ ] Woche 3 und 4 ohne eigene Zeilen: Cup-Preistisch (`tomi_11`), Geisterbuch, Draft als Tageszeilen in `talk_tomi_week2` (`when: (s) => s.day >= 15` / `>= 22`).
- [ ] Wissenstor `tomi_x_ground_floor`/`mn_tomi_gran` wird in Freetime nie gelesen: Friend-Option nach Corazon (W2) und Vorratszeile am post Friday.
- [ ] Flag `mn_tomi_crook` wirkt nur in `mn_tomi`: eine kühlere Begrüßung in Woche 2 (bis Tag 14), danach normal.
- [ ] Flag `mn_tomi_tin` wird nirgends gelesen: Tomi gibt Rowan den Ordner zum Halten (Vorrat).
- [ ] `tomi_7` (Brant) offen: Vorstufe `tomi_x_missing_page` ab Tag 9, Story-Szene `tomi_e2` vorher nötig, bevor Freetime mehr sagt.
- [ ] `tomi_10` wird in `talk_tomi_week2` gezeigt („his third ledger“), aber nie gelernt: in `classes` als Option gaten oder dort `LEARN("tomi_10")` ergänzen.
- [ ] Ausgang von `umb_ed_two` (`umb_ed_steered`/`umb_ed_belt`/`umb_ed_silas`/`umb_ed_ledge`) und `umb_wrist` (zehn Münzen) kommen in Tomis Freetime nicht vor: je eine Vorratszeile.
- [ ] `t8_wynn_tomi` (Wynn: „a business going“) wird nirgends gelesen: Tomi bestätigt oder dementiert es mit einem Preis.

Zeilenvorrat-Ideen (Form `P_TOMI`, `93-talk-g2.js`):
```js
{ when: (s) => s.day >= 12 && !!s.flags.mn_tomi_tin, t: "\"Hold this.\" He hands you the binder and does not look back to check. \"One minute. Possibly four.\"" },
{ when: (s) => s.day >= 9 && s.day < 15 && !!s.flags.mn_tomi_crook, t: "\"Wildcard.\" Polite, and exactly that. He counts his change in front of you, twice, without comment." },
{ when: (s) => (s.day === 12 || s.day === 26) && KNOWS(s, "tomi_6"), t: "\"Harbor counter at half past eight, back by ten. Don't let anybody sell you anything while I'm gone.\"" },
{ when: (s) => s.day >= 16 && s.day <= 20, t: "\"Cup book's open. Georgie's the favorite at odds nobody'll take. I stopped offering. It felt like robbing a library.\"" },
{ when: (s) => !!s.flags.umb_ed_ledge, t: "\"I billed the waterfall for Ed's ledge. Same terms as the sea. Neither of them pays.\"" },
{ when: (s) => !!s.flags.umb_wrist_seen, t: "\"Ten coins off my roommate for a one-handed riffle. He paid without a word. I've put him down as a gentleman.\"" },
{ when: (s) => s.day >= 22 && (!!s.flags.umb_gw_done || !!s.flags.umb_gw_told), t: "\"Ghost book's void. Tavita brought cocoa. You can't settle against cocoa.\"" },
{ when: (s) => s.day >= 12 && BOND(s, "tomi") >= 2, t: "\"Rowan.\" Only the name, for once; then the grin catches up. \"Wildcard. Sorry. Business voice. What do you need?\"" },
```

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.tomi.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon student_lounge, Evening commons_kitchen, Night commons_room · weekend: Morning night_market, Midday card_shop, Afternoon pawn_shop, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 10): `commons_beach` (g2_tomi_post), `commons_beach` (g2_tomi_eve), `quad` (g2_tomi_fair), `bonfire_pit` (g2_tomi_bonf), `main_street` (g2_tomi_town), `night_market` (g2_tomi_market), `beach_cove` (g2_tomi_beach), `commons_beach` (g2_tomi_steps), `commons_beach` (sd2_ev), `quad` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js tomi --day N`.

### Gesprächsstufen (`talk_tomi_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 25 | 11 | 1 | **0** | 11 Fakten |
| evening1 | 1 | `Grund` | 11 | 5 | 0 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `quad` `cafeteria` `gym` `pool` `arcade` | 50 | 18 | 0 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 18 | 4 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 18 | 6 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 22 | 6 | 0 | **0** | 7 Fakten |
| town | 6–7 | `Grund` | 17 | 5 | 0 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 18 | 4 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 19 | 3 | 0 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 15 | 3 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 6 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:1555` (14 Zeilen):

- [UPK()] "Inside information, Wildcard: …. Free of charge." A wink. "First one's always free."
- [(s) => s.minutes >= 660 && s.minutes < 840] "Lounge, eleven till two. That's where the binder lives. Bring your spares and your patience."
- [(s) => s.minutes >= 840 && s.minutes < 1080] "Afternoons I'm usually by the pool. Not in it. By it. People trade more when they're damp."
- [(s) => s.minutes >= 1080 && s.minutes < 1320] "Evenings, the arcade in town. Best odds on the island are on the claw machine. Worst, too. Same machine."
- [LADDER] "Book's got you at …, give or take a bad Tuesday." He rubs a number out and writes in one very near it. "I'd take the give."
- [AFTN] "Cold drinks go up a coin at two o'clock, Wildcard. Class lets out, everybody's thirsty, nobody's counting." A shrug. "Market forces. I didn't invent them. I j…
- [(s) => s.day >= 8 && s.day < 19] "Freshman Cup's on the nineteenth. Four hundred to the winner and a line on the arena wall. The book's already open."
- [(s) => s.day >= 4 && !!s.flags["met_livvie"]] met_livvie … "Livvie checked my book last night. Found three coins I'd lost since the ferry, charged me one, and told me the other two were 'tuition'." A grin.…
- [(s) => s.day >= 4] "Free sample: a real Alpha common went on the mainland last year for more than a Commons kid's whole tuition." He lets that land. "The rest of the story costs …
- [(s) => s.day >= 8] "Rumor of the week, half price: my quiet roommate's a treasure hunter. Mud to the knee, maps in the pack, gold in the ruins." A shrug. "I don't believe it. I'm…
- [(s) => !!s.flags["maisie_table"] && !(STORY.quest && STORY.quest.running(s, "maisie"))] maisie_table … )), t: ` … He pats the binder.
- [immer] "Rule of the binder: nobody cheats a Commons kid." He squares a stack of sleeves until every edge lines up. "That's not policy. That's me."
- [(s) => s.day >= 8 && !s.flags["brant_hollowed"] && !(STORY.casebook && STORY.casebook.isR…] brant_hollowed … )), t: `
- [(s) => !!(STORY.casebook && STORY.casebook.isReturned(s) && STORY.casebook.has(s, "tomi"))] )), t: ` … He pats it.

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
| Woche 2 (Tag 8–14) | week2 + 3 Tageszeilen | week2 + 3 Tageszeilen | week2 + 3 Tageszeilen | week2 + 3 Tageszeilen |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("tomi", n)` bzw. `BOND(s, "tomi")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:tomi_x_placement` „He went 0–3 in the placements.“ in `talk_tomi_post_placement`
<!-- GEN:END -->
