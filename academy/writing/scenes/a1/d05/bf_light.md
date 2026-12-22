---
id: bf_light
title: Mama Odalys zündet das Feuer an
day: 5
time: "18:45"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_light]
status: ok
---

# Mama Odalys zündet das Feuer an

## Kurzfassung
Mama Odalys kommt mit Küchenstreichhölzern aus der Küche und zündet den Holzstoß an, wie seit zwölf Jahren. Sie zählt Scheite und Gesichter, Teobalt notiert die Minute, und dann geht sie zurück, um die Nachzügler zu füttern: „Nobody drinks before they eat.“

## Festgelegt
- Ereignis an der Bonfire Pit, Tag 5, 18:45–19:20; setzt `bf_light_done`, `bf_attended`. Kommt Rowan bis 18:50: „A quarter to seven“; später „Nearly seven, and late“.
- Odalys: „Twelve years I light this fire. Twelve years nobody burns down … I say who stands where.“ Mit `bf_no_log`: „Eighteen of you. Seventeen logs.“ (−1 Zuneigung); mit `bf_log`: „Eighteen of you. Eighteen logs … nobody owes me anything but dishes.“; ohne `bf_wood`: „Everybody carried one log? Good.“
- Teobalt bis 18:50: „Six forty-nine. Four minutes.“ (Abweichung vom Plan, „Nobody wrote it down for them“); später: „Late … You can't put a stew on a rota. I've tried.“
- Brennt das Feuer spät: Flag `bf_light_late` (Teobalts und Jun-hos Zeilen an Tag 6 loben die vier Minuten nur ohne das Flag).
- Mit `bf5_good_later` fragt Mama jetzt nach der einen guten Sache vom Frühstück. Mit `bf4_wood_yes`/`_no`/`_other` spielt Teobalt bzw. spielen Livvie und Rafa auf Rowans Antwort von Donnerstag an.
- Odalys kommt um halb acht mit dem Topf wieder; Hausregel „Nobody drinks before they eat. Nobody.“
- Wahl ohne Flag: anbieten, den Topf zu tragen („Nobody carries my pot … Ask again next year.“, Wangentätscheln), Hände wärmen, oder Baylee nach den Kisten fragen (Saft, Cola, Ginger Beer und „Four bottles at the bottom. Not mine.“ – die findet Freya in `bf_crowd`).

## Ton
Feierlich-mütterlich mit Augenzwinkern; Odalys trägt den Moment, Teobalt ist gerührt von einer Uhrzeit.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~490 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_light` — 52-bonfire.js:122 · ~490 Wörter

**Auslöser:**
- Ereignis `bf_light` → `bf_light`, Tag 5 18:45–19:20

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf5_good_later` ← `bf_5` (Tag 5, „Frühstück, Freitag (one good thing)“) [Option „"Ask me at dinner. The week isn't over."“]
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `bf_log` ← `bf_wood` (Tag 5, „Holz für das Feuer“) [Option „Carry a log down from the stack by the boardwalk.“]; `bf_wood` (Tag 5, „Holz für das Feuer“) [Option „Take two logs, then go back up with Baylee for a crate.“]
- `bf_no_log` ← `bf_wood` (Tag 5, „Holz für das Feuer“) [Option „Sit on the woodpile and watch the others carry.“]
- `met_teobalt` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_teobalt]; +7

**Entscheidungen des Spielers:**
- Auswahl [wenn !!(s.flags || {})[k]]
  - „"This one. Now."“ → Affection odalys +1 (Kept his good thing for the fire)
  - „"I got through a whole week."“
- Auswahl
  - „"I'll carry the pot down for you at half past."“ → Affection odalys +1 (Offered to carry the pot); Rowan erfährt odalys_like_1 („Help in the kitchen, offered not assigned“)
  - „Stand close and warm your hands.“
  - „Ask Baylee what's in the crates.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +bf_light_late — wenn s.minutes > HM(18, 50)
- Rowan erfährt odalys_5 („She has been warden for all twelve years and remembers every student who came through.“)
- Affection odalys -1 (Didn't carry a log) — wenn !!(s.flags || {})[k]
- Rowan und 4 Anwesende bezeugen teobalt_x_bonfire_on_time („He was moved that the Commons bonfire ran to schedule within four min…“) — wenn s.minutes <= HM(18, 50)
- Rowan erfährt odalys_x_house_rules („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet from ten, and if you …“)

**Figuren (Anzahl Redezeilen):** odalys (9), teobalt (2), baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_light_late` → Freetime teobalt, Freetime junho
- weiß `odalys_x_house_rules` („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet f…“) → `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“)
<!-- GEN:END -->
