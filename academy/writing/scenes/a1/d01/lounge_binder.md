---
id: lounge_binder
title: Tomis Tauschordner und das Notizbuch
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: optional
thread: ferry-table
covers: [lounge_binder]
status: ok
---

# Tomis Tauschordner und das Notizbuch

## Kurzfassung
Rowan blättert in einem unbeaufsichtigten Tauschordner („TRADES — ASK TOMI“) und findet hinten ein Notizbuch mit Spielstatistiken, darunter Gideons Bilanz und den Hinweis, wie er gewinnt.

## Festgelegt
- Ordner liegt offen auf der Bank bei der Kombüse; jede Hülle mit Bleistiftpreis, jeder Preis mindestens einmal korrigiert. Billigste Karte: ein Common zu 1 Smug Coin; teuerste: ein Rare zu 14, in eigener Hülle. Rowan weiß damit, dass Tomi den inoffiziellen Commons-Tauschordner führt (`tomi_1`).
- Notizbuch in der hinteren Tasche: Initialen und Zahlen, „G.P. 3–0“, daneben „*never first. counters. 3 for 3.*“ → Rowan weiß, dass Tomi Scouting-Notizen führt (`tomi_x_scouting_notes`) und dass Gideon nie zuerst angreift und auf Konter spielt (`gideon_5`). Setzt `saw_counter` (öffnet u. a. Optionen bei Inya, Tomi, Gideon-Herausforderung).
- Rowan schließt das Notizbuch aus Anstand („a very strict aunt“); Tomi weiß nicht, dass Rowan hineingesehen hat.
- Mit Nathan: der Ordner sei „CURSED, it takes your coins!“; Baylee: „That is a rumor.“

## Ton
Neugierig-heimlich, mit trockenem Humor über die ständig korrigierten Preise; Aunt Dee als moralischer Kompass.

## Offene Fäden
- Rowans Wissen über Gideons Kontermuster (Grundlage für Tischspiel und Ratschläge an Inya).
- Tomis Scouting-Notizbuch als Informationsquelle (Tomi weiß nicht, dass Rowan es kennt).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~137 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lounge_binder` — 11-11-ferry-lounge.js:171 · ~137 Wörter

**Auslöser:**
- Platz `ferry_lounge` → `lounge_binder`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `saw_beasts` ← `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“) [wenn !(table_resolved) › wenn !(saw_counter)]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tomi_1 („He runs the unofficial Commons trade binder and knows every price on the island.“)
- Rowan erfährt tomi_x_scouting_notes („He keeps a notebook in the back of his binder with every player's record and how they pla…“), gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“)
- +saw_counter

**Figuren (Anzahl Redezeilen):** baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `saw_counter` → `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“), Logik in 00-world.js
<!-- GEN:END -->
