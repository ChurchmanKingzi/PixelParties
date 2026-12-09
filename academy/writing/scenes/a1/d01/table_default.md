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
- Entschieden (Spielgestalter 9.12.2026): Ohne Rowan schließt Gideon den Tisch ohne Spiel (`ferry_table_denied`); Bibel `h_ferry_table.ifIgnored`, AGENDA `d1_table` und `t_ferry_debt_default`/`t_ferry_echo_default` sind nachgezogen.

## Ton
Leise Antiklimax: höfliche Kälte von Gideon, Inya als stumme kleine Figur am leeren Tisch; kein Humor.

## Offene Fäden
- Inyas unerfülltes Spiel gegen Gideon (`ferry_table_denied`) – spätere Szenen (`meet_inya`, `ferry_docks`, `meet_tomi`) greifen es auf.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~150 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_default` — 33-lounge-a.js:2696 · ~150 Wörter

**Auslöser:**
- Ereignis `table_default` → `table_default`, Tag 1 10:05

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ferry_inya_lost` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn !(inya_has_tip)]
- `table_resolved` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; +2

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Haltung inya→gideon -1 (Shut the table without ever giving her a game) — wenn !(table_resolved) › wenn nicht !(s.location==="ferry_lounge")
- +ferry_table_denied — wenn !(table_resolved)
- +table_resolved — wenn !(table_resolved)

**Figuren (Anzahl Redezeilen):** gideon (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ferry_table_denied` → `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `table_resolved` → `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), `table_vouch` (Tag 1, „Rowan bürgt für Inya“), `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“), `bridge_overlook` (Tag 1, „Von der Brückennock über das Schiff“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), +11
<!-- GEN:END -->
