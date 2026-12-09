---
id: inya_gid_terraces
title: Gideon misst
day: 15-17
time: "16:00"
block: 
strand: side
duty: optional
thread: romance
covers: [inya_gid_terraces]
status: neu
---

# Gideon misst

## Kurzfassung
Inya holt Rowan zu einem Übungsspiel auf die Duel Terraces. Gideon kommt vorbei und sagt höflich Dinge, die stimmen und sie treffen: der Pfad hinter dem Leuchtturm, „summers here“. Rowan versteht die Anspielung nicht; Inya wird schroff.

## Festgelegt
- Tag 15–17, 16:00–18:00, Campus, einmal; Inya-Route oder Bindung ≥ 1.
- Gideon nennt nie einen Namen, nie „Kaboom“, nie „grandfather“. Inya erklärt nichts.
- Wahl (`vars.inya_gid_t`): eingreifen (Inya −1, sie will nicht vertreten werden), stehen bleiben (+1), mit einer Frage unterbrechen (+1; Gideon +1, `gideon_4`) oder kein Aufheben machen (+1).
- Flag `inya_gid_terraces_done`; Fakt `gideon_x_measures_inya`.
- Opferbindung (Bibel plot.HOSTS.inya.victims): Gideon belästigt Inya sichtbar; im Inya-Lauf „erledigt“ Fake-Inya ihn per Charter-Duell.

## Ton
Kühl, Stich unter Höflichkeit; Gideon ruhig, Inya gereizt.

## Offene Fäden
- `knows_inya_name` wird im Code nie gesetzt (Freshman-Cup-Liste fehlt, O-130).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~589 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_gid_terraces` — 55g-victims-weave2.js:259 · ~589 Wörter

**Auslöser:**
- Ereignis `pp_inya_gid_terraces` → `inya_gid_terraces` 16:00–18:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Lead on."“
  - „"Not today."“ → +inya_gid_terraces_done
- Auswahl
  - „"She's busy, Gideon. So am I."“ → Haltung gideon→rowan -1 (Spoke for Miss Bell at the Terraces)
  - „Stay where you are, and look at Gideon until he goes.“
  - „"Which gardener?"“ → Affection gideon +1 (Answered my question with a question); Rowan erfährt gideon_4 („He asks a great many questions about other students and remembers every answer.“)
  - „Say nothing. Play your card.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt gideon kennen (Gideon Pryce) — wenn !(s.flags || {})["met_" + id]
- Rowan erfährt inya_x_green_door („On the tour she said Umbra House's door used to be green, then said she had seen it in th…“)
- Affection inya -1 (Spoke for me to Pryce) — wenn V(s).inya_gid_t === "step"
- Affection inya +1 (Stood there and let me) — wenn V(s).inya_gid_t === "stand"
- Affection inya +1 (Made Pryce stop mid-sentence) — wenn V(s).inya_gid_t === "ask"
- Affection inya +1 (Didn't make it a thing) — wenn V(s).inya_gid_t === "quiet"
- rowan bezeugen gideon_x_measures_inya („Whenever he passes Miss Bell he stops long enough to say something co…“)
- Haltung inya→gideon -1 (Measured me at the Terraces in front of Vance)
- Notiz inya: „Played Rowan a practice game on the Duel Terraces. Gideon stopped at the table and remark…“
- Notiz gideon: „Stopped at Miss Bell's table on the Terraces and remarked, politely, how well she knows t…“
- +inya_gid_terraces_done

**Figuren (Anzahl Redezeilen):** inya (10), gideon (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_gid_terraces_done` → `cup_roster` (Tag 19, „KABOOM, Inya“), Logik in 55g-victims-weave2.js
- weiß `inya_x_green_door` („On the tour she said Umbra House's door used to be green, then said s…“) → `cup_roster` (Tag 19, „KABOOM, Inya“)
<!-- GEN:END -->
