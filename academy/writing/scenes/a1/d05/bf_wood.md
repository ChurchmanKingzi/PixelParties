---
id: bf_wood
title: Holz für das Feuer
day: 5
time: "18:00"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_wood]
status: ok
---

# Holz für das Feuer

## Kurzfassung
Um sechs ist das Ostende der Bucht eine Baustelle: Der Holzstoß wächst, Baylee schleppt Kisten, Teobalt verteilt Holz nach seiner FIRE ROTA, Hedda schrubbt ihren sauberen Grill. Mama Odalys zählt vom Küchenfenster aus, ob jeder ein Scheit trägt, und Rowan trägt eins, zwei plus eine Kiste oder setzt sich auf den Holzstoß.

## Festgelegt
- Erster Beat des Bonfire Mixers (Tag 5, Freitag), Ereignis nur an der Bonfire Pit, 18:00–18:45. Setzt `bf_wood_done` und `bf_attended`. Wer nicht an der Pit ist, verpasst den Beat.
- Regel von Mama Odalys (seit Tag 4): „one log each“; laut Nathan zählt sie „From the KITCHEN WINDOW!“
- Baylee (ohne `met_baylee` „Big quiet boy with a crate“) trägt zwei Getränkekisten und einen Sack Holzkohle, dritte Tour. Teobalt verteilt Scheite „like hymn books“ und teilt Leute für Donnerstag ein. Hedda: Ihr Grill bleibt sauber, nur Mais, Paprika, Zucchini; „If anybody puts a sausage on it, I will know.“ Rafa legt Spieße in schnurgeraden Reihen aus.
- Ausgänge: `bf_log` – ein Scheit, Teobalt: „One log. On time. That's rarer than you'd think.“ `bf_log` + `bf_log2` – zwei Scheite und eine Kiste mit Baylee („Show-off.“ … „Good crate, that. Ta.“). `bf_no_log` – Rowan sitzt auf dem Holzstoß („It is down here as a woodpile. In green.“), Baylee lässt ihm ein Scheit in den Schoß fallen, Rafa bringt einen Spieß. Die Wahl wirkt in `bf_light` nach.

## Ton
Geschäftiges, komisches Vorspiel. Jede Figur in einem Satz, Baylees Wortkargheit und Teobalts Ordnung als Pointen.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~560 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_wood` — 52-bonfire.js:79 · ~560 Wörter

**Auslöser:**
- Ereignis `bf_wood` → `bf_wood`, Tag 5 18:00–18:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf4_wood_no` ← `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) [Option „Keep your head down. Wood isn't your problem.“]
- `bf4_wood_yes` ← `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) [Option „"Put my name down for the wood."“]
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `met_teobalt` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_teobalt]; +7

**Entscheidungen des Spielers:**
- Auswahl
  - „Carry a log down from the stack by the boardwalk.“ → +bf_log
  - „Take two logs, then go back up with Baylee for a crate.“ → +bf_log; +bf_log2; Affection baylee +2 (Carried a crate with him); Rowan erfährt rowan_x_bonfire_log („He carried his log down to the Bonfire Mixer, as Mama asked everybody to.“)
  - „Sit on the woodpile and watch the others carry.“ → +bf_no_log; Affection teobalt -1 (Sat on the woodpile)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_rotas („He draws up rotas for everything: lunch for people who forget it, the bonfire firewood, t…“)
- Rowan erfährt hedda_x_clean_grill („She fought for one clean grill, never touched by meat, at the Bonfire Mixer, and guarded …“)

**Figuren (Anzahl Redezeilen):** teobalt (6), baylee (3), hedda (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_log` → `bf_light` (Tag 5, „Mama Odalys zündet das Feuer an“), Logik in 71-q-teobalt-rota.js, Logik in 71-q-teobalt.js
- `bf_log2` → Logik in 52-bonfire.js
- `bf_no_log` → `bf_light` (Tag 5, „Mama Odalys zündet das Feuer an“)
<!-- GEN:END -->
