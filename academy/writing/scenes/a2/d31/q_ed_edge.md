---
id: q_ed_edge
title: The Last Red Cross III – Der Kamin
day: 31-140
time: "13:00"
block: Nachmittag / Gull Stacks
strand: side
duty: skippable
thread: quest-ed
covers: [q_ed_edge]
status: neu
---

# The Last Red Cross III – Der Kamin

## Kurzfassung
Hinter dem Schild DANGER · UNFENCED CLIFF EDGE sitzt ein alter Eisenring im Fels, darunter spaltet sich die Klippe zu einem Kamin bis zum Sims der Möwen. Ed macht alles richtig: Palstek, Knoten am Ring, das Seil um Rowans Rücken. Dann setzt er sich an die Kante und bricht zusammen. Cody ging immer zuerst und wurde nie verletzt, bis auf einer County Fair ein Bulle auf ihn fiel; Ed war dreizehn und hielt seine Jacke. Seitdem hält Ed nichts mehr für gefährlich. Jetzt will er gar nichts mehr tun. Rowan fordert ihn heraus: Wer aufhören will, muss ihn erst schlagen.

## Festgelegt
- Bühnenplatz an den Stacks ab dem Tag nach der Verabredung, 13:00–17:30, nur wenn der ganze Nachmittag trocken und ohne Nebel ist (sonst Gedanke q_ed_rained_off am Ort). Ohne Seil oder Set: zurück.
- Wissen `ed_x_q_cody`, `ed_x_q_never_scared` (beide deep). Der Hut bleibt auf; Ed legt nur die Hand auf die Krempe (Name im Hut bleibt für Bibel e3, OPEN O-197).
- Wahl: „Then beat me first.“ → normales Duell auf dem flachen Fels, Ed mit seinem Deck (OPEN O-200). „Okay. Let's go home.“ → Ed geht nach Hause (Stufe 4).
- Gewonnen: „A dare's a dare.“ Ed klettert gesichert; von unten: „I'M SCARED.“ Er geht weiter. Oben: aufgeschürfte Knöchel, das Set, „No lecture.“ Dann schneidet er mit Codys Taschenmesser den alten Seilstummel vom Ring (`STORY.dangermap.cut`) und gibt Rowan das Messer: „Dare ya.“ (Cody: „Dare ya to keep it sharp.“). Gegenstand „Cody's Pocketknife“, +5, `ed_x_q_scared`, `ed_x_q_knife`, `QUEST.finish` (Skill „Dare Ya“). Abends Haken am vierten Kreuz.
- Verloren: „I won.“ Ed rollt Rowans Seil auf, gibt es zurück und geht fast rennend (−3, Stufe 3) → q_ed_rift.
- Das zweite Mal (nach Entschuldigung oder nach „Let's go home“): kein Duell. Ed hat dieselbe Angst und entscheidet sich selbst; Rowan hält das Seil.
- Sicherheit: Rowan klettert nicht, Ed nur gesichert, bei Tag, trocken, mit Set.

## Ton
Langsam. Eds Sätze ohne Großbuchstaben, bis er von unten schreit. Kein Pathos, keine Rettungsmusik: Mut ist hier, Angst zu haben und es mit Seil trotzdem zu tun.

## Offene Fäden
- Nachklänge in Akt 2 (OPEN O-201).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1730 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ed_edge` — 71-q-ed.js:451 · ~1730 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `dangermap_cut` ← (Motor/Hülle oder nie gesetzt)
- `q_ed_second` ← `q_ed_rift` (Tag 31–140, „The Last Red Cross IV – Die Grenze“)

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht !!(s.flags || {})[k]]
  - „"Then beat me first."“
  - „"Okay. Let's go home."“
- Auswahl [wenn nicht !!(s.flags || {})[k] › wenn nicht ROCK(s) !== "won"]
  - „"I've got you."“
  - „"Then come back up. That's allowed."“
  - „Hold the rope and say nothing.“
- Auswahl [wenn !!(s.flags || {})[k]]
  - „"I'm not daring you. I'm holding the rope."“
  - „"We can go home again. I mean it."“
  - „Take the rope round your back and wait.“
- Auswahl [wenn !!(s.flags || {})[k]]
  - „"I've got you."“
  - „"Then come back up. That's allowed."“
  - „Hold the rope and say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt ed_x_q_cody („His older brother Cody went first at everything and never got hurt, until a bull fell on …“), ed_x_q_never_scared („After Cody died he decided the worst thing had already happened and nothing else could, s…“) — wenn nicht !!(s.flags || {})[k]
- set q_ed_rock — wenn nicht !!(s.flags || {})[k]
- dangermap_cut  — wenn nicht !!(s.flags || {})[k] › wenn nicht ROCK(s) !== "won"
- dangermap_tick stacks — wenn nicht !!(s.flags || {})[k] › wenn nicht ROCK(s) !== "won"
- Affection ed +5 (Held the rope at the Gull Chimney) — wenn nicht !!(s.flags || {})[k] › wenn nicht ROCK(s) !== "won"
- Rowan erfährt ed_x_q_scared („At the Gull Stacks he climbed down the chimney on your rope, properly frightened for the …“), ed_x_q_knife („His bone-handled pocketknife was Cody's, given to him at eight with 'Dare ya to keep it s…“) — wenn nicht !!(s.flags || {})[k] › wenn nicht ROCK(s) !== "won"
- Notiz ed: „Climbed down the Gull Chimney on your rope, properly frightened for the first time in fiv…“ — wenn nicht !!(s.flags || {})[k] › wenn nicht ROCK(s) !== "won"
- set q_ed_fday — wenn nicht !!(s.flags || {})[k] › wenn nicht ROCK(s) !== "won"
- set q_ed_trip — wenn nicht !!(s.flags || {})[k] › wenn nicht ROCK(s) !== "won"
- set q_ed_rday — wenn nicht !!(s.flags || {})[k] › wenn ROCK(s) !== "won"
- set q_ed_rmin — wenn nicht !!(s.flags || {})[k] › wenn ROCK(s) !== "won"
- set q_ed_trip — wenn nicht !!(s.flags || {})[k] › wenn ROCK(s) !== "won"
- Affection ed -3 (Dared me about Cody) — wenn nicht !!(s.flags || {})[k] › wenn ROCK(s) !== "won"
- set q_ed_rock — wenn !!(s.flags || {})[k]
- dangermap_cut  — wenn !!(s.flags || {})[k]
- dangermap_tick stacks — wenn !!(s.flags || {})[k]
- Affection ed +5 (Held the rope at the Gull Chimney) — wenn !!(s.flags || {})[k]
- Rowan erfährt ed_x_q_scared („At the Gull Stacks he climbed down the chimney on your rope, properly frightened for the …“), ed_x_q_knife („His bone-handled pocketknife was Cody's, given to him at eight with 'Dare ya to keep it s…“) — wenn !!(s.flags || {})[k]
- Notiz ed: „Climbed down the Gull Chimney on your rope, properly frightened for the first time in fiv…“ — wenn !!(s.flags || {})[k]
- set q_ed_fday — wenn !!(s.flags || {})[k]
- set q_ed_trip — wenn !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** ed (38)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
