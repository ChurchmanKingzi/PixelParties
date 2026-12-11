---
id: cup_roster
title: KABOOM, Inya
day: 19
time: "07:40"
block: 
strand: main
duty: optional
thread: cup
covers: [cup_roster]
status: neu
---

# KABOOM, Inya

## Kurzfassung
Zeynep pinnt die Cup-Liste in Klarnamen an die Arenatüren: „KABOOM, Inya.“ Eine Menge bildet sich, Magnus hält die Heldenkarte neben ihr Gesicht, Gideon sagt „Miss Bell“ wie immer. Wie Rowan sie in dieser Stunde behandelt, zählt viel.

## Festgelegt
- Tag 19 ab 07:40, überall. Setzt `knows_inya_name` und `inya_name_out`; Wissen `inya_secret`, `inya_8`, `inya_x_roster`.
- Wahl `vars.cup_inya`: same +3, quiet +2, shield −1, claim −2 (nur mit `inya_told_rowan`), ask −2, chuck −3. Mit `inya_told_rowan` eigene Fassung.
- same/quiet: Inya setzt sich am Tag 20 nach ihrem Halbfinale neben ihn.

## Ton
Gedränge, Flüstern, Ehrfurcht, die Inya hasst; Rowans Ruhe ist der Kern.

## Offene Fäden
- keine (`inya_e2`: `cupwk_row` und `cupwk_cove` in `55j-cup-week.js` lesen `vars.cup_inya` und `inya_told_rowan`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~817 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cup_roster` — 55h-freshman-cup.js:384 · ~817 Wörter

**Auslöser:**
- Ereignis `cup_roster` → `cup_roster`, Tag 19 07:40–10:20

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `cup_declined` ← `cup_signup` (Tag 16–18, „Anmeldung zum Freshman Cup“) [Option „"What does the winner get?"“ › Option „"Not this year."“]; `cup_signup` (Tag 16–18, „Anmeldung zum Freshman Cup“) [Option „"Not this year."“]; `cup_signup` (Tag 16–18, „Anmeldung zum Freshman Cup“) [Option „"I'm sitting this one out."“]
- `inya_gid_bday_done` ← `inya_gid_bday` (Tag 18, „Inyas Geburtstag“)
- `inya_gid_terraces_done` ← `inya_gid_terraces` (Tag 15–17, „Gideon misst“) [Option „"Not today."“]; `inya_gid_terraces` (Tag 15–17, „Gideon misst“)
- weiß `inya_x_green_door` („On the tour she said Umbra House's door used to be green, then said s…“) ← `or_umbra` (Tag 2, „Der Blick auf Umbra House am Ende der Quad-Runde“); `inya_gid_terraces` (Tag 15–17, „Gideon misst“)

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht !(s.flags || {})["met_" + id]]
  - „"Bell. Shift. I can't see my table."“ (nur wenn f.every(g => g(s)))
  - „"Bell. Shift. I can't see the list."“ (nur wenn f.every(g => g(s)))
  - „"Morning, Bell. Same as Thursday?"“ (nur wenn !!(s.flags || {})[k])
  - „Stand next to her and read the list. Say nothing.“
  - „Turn round and tell the crowd to give her some room.“
  - „Tell Nathan, loudly enough, that you already knew.“ (nur wenn !!(s.flags || {})[k])
  - „"Is it true? You're his granddaughter?"“ (nur wenn !f(s))
  - „"Any chance you could introduce me to him?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Affection inya +3 (Treated me exactly the same) — wenn nicht !(s.flags || {})["met_" + id] › wenn V(s).cup_inya === "same"
- Haltung inya→rowan +2 (The same as yesterday, in front of the whole door) — wenn nicht !(s.flags || {})["met_" + id] › wenn V(s).cup_inya === "same"
- Affection inya +2 (Stood there and said nothing) — wenn nicht !(s.flags || {})["met_" + id] › wenn V(s).cup_inya === "quiet"
- Affection inya -1 (Spoke for me) — wenn nicht !(s.flags || {})["met_" + id] › wenn V(s).cup_inya === "shield"
- Rowan erfährt inya_x_be_asked („She hates being handled or spoken for; being asked first matters to her.“) — wenn nicht !(s.flags || {})["met_" + id] › wenn V(s).cup_inya === "shield"
- Affection inya -2 (Made it a thing that he knew) — wenn nicht !(s.flags || {})["met_" + id] › wenn V(s).cup_inya === "claim"
- Affection inya -2 (Asked about the name) — wenn nicht !(s.flags || {})["met_" + id] › wenn V(s).cup_inya === "ask"
- Affection inya -3 (Wanted an introduction to my grandfather) — wenn nicht !(s.flags || {})["met_" + id] › wenn V(s).cup_inya === "chuck"
- Haltung inya→rowan -2 (Asked for Grandpa in the first minute) — wenn nicht !(s.flags || {})["met_" + id] › wenn V(s).cup_inya === "chuck"
- Rowan erfährt inya_secret („Inya is Chuck's only grandchild. Her mother, Margit Bell-Kowalczyk, is Chuck's estranged …“), inya_8 („Chuck designed the Hero 'Card Game Player Inya' after her when she was fourteen: long blo…“), inya_x_roster („On the morning of the Freshman Cup the roster went up on the arena doors in legal names, …“)
- nathan, magnus, gideon, zeynep bezeugen inya_x_roster („On the morning of the Freshman Cup the roster went up on the arena do…“)
- Notiz inya: „Her legal name went up on the Freshman Cup roster. Rowan was at the door when it did.“
- +knows_inya_name
- +inya_name_out
- Affection rox -1 (Did not enter the Freshman Cup) — wenn !f(s)

**Figuren (Anzahl Redezeilen):** inya (9), nathan (7), gideon (1), magnus (1), rox (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `knows_inya_name` → Logik in 55g-victims-weave2.js, Logik in 55h-freshman-cup.js
- `inya_name_out` → `q_inya_dusk` (Tag 10–70, „Under the Bunk III – Die Fütterungen in der Dämmerung“), Logik in 55h-freshman-cup.js, Logik in 55j-cup-week.js, Logik in 93-talk-g1.js
<!-- GEN:END -->
