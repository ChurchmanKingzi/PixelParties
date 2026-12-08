---
id: table_default
title: Gideon schließt den Tisch
day: 1
time: "10:05"
block: Fähre (Lounge)
strand: spine
duty: branch
thread: ferry-table
covers: [table_default]
status: ok
---

# Gideon schließt den Tisch

## Kurzfassung
Hat bis fünf nach zehn niemand den Tisch entschieden, schließt Gideon ihn: „We dock in half an hour. The table is closed.“ Inya bekommt ihr Spiel nie; ist Rowan in der Lounge, sieht er sie stumm warten und dann wortlos aufs Vorderdeck gehen, sonst hört er es aus zweiter Hand an der Reling.

## Festgelegt
- Ereignis 10:05, nur wenn `table_resolved` noch fehlt (Rowan hat sich herausgehalten, ist abgewiesen worden, hat Inya seine Nervosität gestanden oder ist mit seiner Fürsprache gescheitert).
- In der Lounge: Gideon sieht auf die Uhr, sammelt seine Handschuhe, „Do give my regards to the Commons.“ Inya bleibt mit der Deckbox stehen, bis die Bänke leer sind, steckt sie dann ein und geht aufs Vorderdeck. Inya grollt Gideon dafür (−1).
- Anderswo an Bord: Rowan erfährt es an der Reling: Tisch um 10:05 geschlossen, das Mädchen mit den grünen Haaren hat nie gespielt, der Buchmacher zahlte niemandem aus.
- Setzt `ferry_table_denied` und `table_resolved` → `table_payout`.
- Abweichung zur Bibel: `h_ferry_table.ifIgnored` und AGENDA `d1_table` (09:10) sehen vor, dass Inya ohne Rowan die Wette annimmt, zuerst angreift und verliert; der Code lässt den Tisch stattdessen ungespielt schließen.

## Ton
Leise Antiklimax: höfliche Kälte von Gideon, Inya als stumme kleine Figur am leeren Tisch; kein Humor.

## Offene Fäden
- Inyas unerfülltes Spiel gegen Gideon (`ferry_table_denied`) – spätere Szenen (`meet_inya`, `ferry_docks`, `meet_tomi`) greifen es auf.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~150 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_default` — 33-lounge-a.js:2694 · ~150 Wörter

**Auslöser:**
- Ereignis `table_default` → `table_default`, Tag 1 10:05

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ferry_inya_lost` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]; `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“); +1

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Haltung inya→gideon -1 (Shut the table without ever giving her a game)
- +ferry_table_denied
- +table_resolved

**Figuren (Anzahl Redezeilen):** gideon (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ferry_table_denied` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `table_resolved` → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_magnus` (Tag 1, „Magnus, Nummer sechs“), +11
<!-- GEN:END -->
