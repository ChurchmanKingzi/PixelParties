---
id: inya_gid_lunch
title: Gideon über Hände
day: 23-25
time: "12:00"
block: 
strand: side
duty: optional
thread: romance
covers: [inya_gid_lunch]
status: neu
---

# Gideon über Hände

## Kurzfassung
Mittag in der Mensa. Gideon setzt sich dazu und spricht über Inyas Hand am Bleistift und eine Organisatorin auf dem Festland mit denselben Händen. Wer ihn danach nach Inya fragt, verliert bei ihr.

## Festgelegt
- Tag 23–25, 12:00–13:30, Campus, einmal; Inya-Route oder Bindung ≥ 2.
- Wahl (`vars.inya_gid_l`): stehen bleiben (Radieschen statt Worte, Inya +1), Gideon nach ihr fragen (Inya −2) oder einfach essen (+1).
- Mit `knows_inya_name` nur ein Gedanke Rowans (derzeit inaktiv, O-130). Flag `inya_gid_lunch_done`.
- Mit `inya_e2_done` (Bucht, `55j-cup-week.js`) ein Gedanke zu „Miss Bell“; nach `vars.cupwk_cove` = `fail` kommt die Einladung nicht.
- Mit `inya_equal` (Feuerstelle, `inya_just_bell`) und ohne „ask“: „He'd love to know why I'm in the Commons. … You know. That's one more person than I planned on.“

## Ton
Gedämpft, unangenehm nah an Tag 26, aber ohne Vorzeichen.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~565 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_gid_lunch` — 55g-victims-weave2.js:391 · ~565 Wörter

**Auslöser:**
- Ereignis `pp_inya_gid_lunch` → `inya_gid_lunch` 12:00–13:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `inya_e2_done` ← `cupwk_cove` (Tag 19–24, „Inya in der Bucht“) [wenn nicht V(s)[k] === v › wenn nicht s.day > 22]
- `inya_equal` ← `inya_just_bell` (Tag 21–26, „Just Bell: Inya an der Feuerstelle“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Lead on."“
  - „"Not today."“ → +inya_gid_lunch_done
- Auswahl
  - „"You're in her light, Gideon."“ → Haltung gideon→rowan -1 (Moved me out of the light)
  - „Slide the crunchiest thing on your tray over to her, and ignore him.“
  - „"What did she organize?"“
  - „Say nothing. Eat.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt gideon kennen (Gideon Pryce) — wenn !(s.flags || {})["met_" + id]
- Affection inya +1 (Radishes, not words) — wenn V(s).inya_gid_l === "stand"
- Affection inya -2 (Asked Pryce about me) — wenn V(s).inya_gid_l === "ask"
- Haltung inya→rowan -1 (Asked Pryce about me instead of me) — wenn V(s).inya_gid_l === "ask"
- Affection inya +1 (Just ate) — wenn V(s).inya_gid_l === "quiet"
- rowan bezeugen gideon_x_measures_inya („Whenever he passes Miss Bell he stops long enough to say something co…“)
- Haltung inya→gideon -1 (Talked about hands and organizers at my table)
- Notiz inya: „Had lunch with Rowan in the Mess. Gideon stopped behind her and talked about the way she …“
- Notiz gideon: „Stopped behind Miss Bell in the Mess and mentioned an organizer on the mainland who held …“
- +inya_gid_lunch_done

**Figuren (Anzahl Redezeilen):** inya (10), gideon (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_gid_lunch_done` → Logik in 55g-victims-weave2.js
<!-- GEN:END -->
