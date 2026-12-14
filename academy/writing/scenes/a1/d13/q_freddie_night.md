---
id: q_freddie_night
title: Every Creature in the Sea V – A Ghost in a Red Scarf
day: 13-80
time: "02:00"
block: Nacht / The Breakwater, Point, Harbor
strand: side
duty: skippable
thread: quest-freddie
covers: [q_freddie_night]
status: neu
---

# Every Creature in the Sea V – A Ghost in a Red Scarf

## Kurzfassung
In der Nacht nach dem Sturm klopft Freddie mit einer Laterne an Rowans Fensterladen, zwanzig Minuten vor der verabredeten Zeit; wer noch wach am Ort ist, trifft sie dort. Sie sitzen mit der Laterne über dem Wasser. Am Molenkopf um halb drei kommt der Decken-Oktopus ins Licht, rot und violett, und hebt zwei Arme. Anderswo bleibt das Wasser leer; am Point um vier fährt Hob mit seiner roten Laterne vorbei.

## Festgelegt
- Haken in `sleep` gleich nach Licht-aus (wie 71-q-dmitri.js); danach zurück ins Bett und der gewohnte Schlafsatz. Wach am Ort: Ereignis 00:30–04:50 am verabredeten Ort, ±30 Minuten um die Uhrzeit. Niemand geht ins Wasser.
- Gefunden: Decken-Oktopus ins Fischbuch, Zeichnung („SHE WAVED. DEFINITE.“), Stufe 3, +3, `freddie_x_q_octopus`. Freddie kennt keinen einzigen Fakt darüber und lacht und weint zugleich.
- Leer: Notiz `miss2`, `q_freddie_miss2` +1, `q_freddie_nmiss`; am Point um vier zusätzlich Notiz `hob_lamp`. +1.
- Wach am Ort ist selten: `pp_late_sleep` schickt Rowan ab Mitternacht ins Bett, dann klopft sie (bis eine halbe Stunde nach der Zeit).
- Verpasst (Rowan schlief nicht in Bungalow 7, z. B. bei Freya): `NIGHT_PAST` bzw. am nächsten Morgen `q_freddie_nmissd`, `q_freddie_nmiss`; „The next storm, then.“ beginnt dann einmal mit Freddies Satz über die Nacht allein mit der Laterne (`q_freddie_nsorry`) und bucht neu.
- Hobs Licht am Point um vier nur, wenn die Nacht nicht auf einen Sonntag fällt (er fährt sonntags nicht raus).
- Gezeichnet mit Kartentext, nach langem Zögern: „WAVES.“
- Die Zimmergenossen werden nicht namentlich genannt (die Nacht kann in Akt 2 liegen).

## Ton
Nachtstill, die leiseste Freddie bisher, bis sie es nicht mehr aushält.

## Offene Fäden
- Seite 3: das Gras (q_freddie_when).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~705 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_freddie_night` — 71-q-freddie.js:547 · ~705 Wörter

**Auslöser:**
- Ereignis `ev_q_freddie_night_awake` → `q_freddie_night` 00:30–04:50, wiederholbar
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- time_set 
- seabook miss2 — wenn nicht V(s, "q_freddie_nok") === 1 › wenn nicht NW(s) === "point" && NT(s) === "four" && DAYNAME(s.day) !…
- seabook hob_lamp — wenn nicht V(s, "q_freddie_nok") === 1 › wenn NW(s) === "point" && NT(s) === "four" && DAYNAME(s.day) !== "Su…
- seabook miss2 — wenn nicht V(s, "q_freddie_nok") === 1 › wenn NW(s) === "point" && NT(s) === "four" && DAYNAME(s.day) !== "Su…
- set q_freddie_miss2 — wenn nicht V(s, "q_freddie_nok") === 1
- set q_freddie_nday — wenn nicht V(s, "q_freddie_nok") === 1
- +q_freddie_nmiss — wenn nicht V(s, "q_freddie_nok") === 1
- Affection freddie +1 (Sat up all night with me for nothing) — wenn nicht V(s, "q_freddie_nok") === 1
- fishbook fish_blanket_octopus — wenn V(s, "q_freddie_nok") === 1
- seabook draw 2 — wenn V(s, "q_freddie_nok") === 1
- set q_freddie_nday — wenn V(s, "q_freddie_nok") === 1
- set q_freddie_p2day — wenn V(s, "q_freddie_nok") === 1
- Affection freddie +3 (Saw the ghost in the red scarf) — wenn V(s, "q_freddie_nok") === 1
- Rowan erfährt freddie_x_q_octopus („The ghost in the red scarf was a blanket octopus, seen by lantern light off the end of th…“) — wenn V(s, "q_freddie_nok") === 1
- Notiz freddie: „The ghost in the red scarf is a blanket octopus. You saw it together by lantern light off…“ — wenn V(s, "q_freddie_nok") === 1

**Figuren (Anzahl Redezeilen):** freddie (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_freddie_nmiss` → Logik in 71-q-freddie.js
<!-- GEN:END -->
