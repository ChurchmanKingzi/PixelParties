---
id: inya_just_bell
title: "Just Bell: Inya an der Feuerstelle"
day: 21-26
time: "19:45"
block: 
strand: side
duty: optional
thread: cup
covers: [inya_just_bell]
status: neu
---

# Just Bell: Inya an der Feuerstelle

## Kurzfassung
Nach einem echten Spiel gegen sie nach der Liste und frühestens am Tag nach der Bucht holt Inya Rowan an ihr kleines Feuer in der Bonfire Pit. Sie gibt zu, dass sie um die Commons gebeten hat, damit niemand sagen kann, der Name habe ihr das Bett gekauft, und schenkt ihm zwei Ersatzhasen: „Equal's equal.“ (Bibel-Quest `q_inya_just_bell`, Schritt 4.)

## Festgelegt
- Tag 21–26, 19:45–21:45, Commons (QUIET); nach `inya_e2_done` oder `cupwk_late_ok`, frühestens am Tag nach der Bucht.
- Schritt 3 (ein Spiel „for real“ nach der Liste): Cup-Halbfinale gegen sie (`cup_seed` 8, `duels.cup_sf`), Ranked ab Tag 21 (`lad_vs_inya`, `duels.lr_inya_<Tag>`) oder das Duell in der Bucht (`vars.cupwk_d`).
- Nie nach `cup_inya` = chuck oder `vars.cupwk_cove` = fail (Quest-Fail).
- Belohnung: Cute Bunny und Bunny Bombs (Common, `from: "inya"`), Inya +4, Flag `inya_equal` (gelesen in P_INYA und `inya_gid_lunch`; Bibel: Chuck erzählt die Wahrheit lieber Inya und Rowan zusammen). Fakten `inya_x_commons_name`, `inya_x_equal`.
- Der tiefere Grund für die Commons (`inya_e4`) bleibt offen.

## Ton
Ruhig, trocken, warm; Inya sachlich, ein kleiner Witz zum Schluss (Rana glaubt, sie sei wegen des Radios da).

## Offene Fäden
- „Will not practice with him until Term 2“ (Quest-Fail) und die „technique“ `go_wide` haben im Code kein System.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~570 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_just_bell` — 55j-cup-week.js:607 · ~570 Wörter

**Auslöser:**
- Ereignis `inya_just_bell` → `inya_just_bell` 19:45–21:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `inya_1` („She asked to be housed in the Commons even though her entrance rank w…“) ← Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] › Option „"You're sharing with Rana…]
- weiß `inya_x_likes_loud` („She likes loud: hearing the whole row from her bed is part of why the…“) ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn nicht isle_inya_done › Option „"The best? It's a third of a bung…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Inya.“ › wenn !tod_asked_inya && !tod_dared_inya › wen…]; Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] › Option „"You're sharing with Rana…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"It's a good bed. I can hear your radio from mine."“ → Affection inya +1 (Made it about the radio)
  - „"Nobody's going to say that. I've watched you play."“
  - „Pass her a stick for the fire. Say nothing.“ → Affection inya +1 (Passed me a stick and didn't talk)
  - „"You could've had carpets. Nobody would've said a word to your face."“ → Affection inya -1 (Thought 'not to my face' was good enough)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_1 („She asked to be housed in the Commons even though her entrance rank would have put her hi…“), inya_x_commons_name („She asked for the Commons partly so nobody could ever say her name had bought her a bed: …“)
- +inya_equal
- Rowan erfährt inya_x_equal („After the roster week she counts Rowan as an equal: the one who played her properly while…“)
- Affection inya +4 (Played me properly, the week everybody else didn't)
- Haltung inya→rowan +2 (Didn't let me have anything the week of the list)
- Notiz inya: „At the bonfire pit she told Rowan why she asked for the Commons: so nobody could say the …“

**Figuren (Anzahl Redezeilen):** inya (18)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_equal` → `inya_gid_lunch` (Tag 23–25, „Gideon über Hände“), Logik in 55j-cup-week.js, Logik in 93-talk-g1.js
<!-- GEN:END -->
