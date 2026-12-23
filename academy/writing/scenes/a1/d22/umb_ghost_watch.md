---
id: umb_ghost_watch
title: Geisterwache auf dem Quad
day: 22
time: "22:15"
block: Bewegung III „Inside“
strand: main
duty: branch
thread: umbra
covers: [umb_ghost_watch]
status: ok
---

# Geisterwache auf dem Quad

## Kurzfassung
Fassung A: Auf den Nordstufen des Quads sitzt ein kleines Publikum in Decken und starrt zum Kamm. Um 22:40 wandert ein Lichtschlitz durch das Erdgeschoss von Umbra House. Tavita kommt mit Laterne und Kakao: „That's not a ghost. Ghosts don't need matches.“ Rowan schiebt es auf Mr. Grieve, spinnt mit Nathan Geistertheorien oder beobachtet Tavita.

## Festgelegt
- Ohne `umb_gw_b`: Tag 22 ab 22:00 auf dem Quad (oder über `umb_gw_fetch`). Setzt `umb_gw_done`, `umb_ghost_seen`.
- Anwesend: Nathan (Pfanne), Ed (Hut, ein halbes Fernglas), Sammy (Mantel), Fiona (abseits auf schwarzer Decke), Trixie (Thermoskanne, Motte auf der Strickjacke), Tomi (Seite "GHOST · EVENS"). Nathans Regeln: "Nobody screams first. If anybody screams first, it's Trixie, and that's fine, she's allowed."
- Ed: "Viktor wouldn't come. He says ghosts are just weather. … Then he went out."
- 22:40: niedriges Licht zwischen zwei Brettern an der Seite ohne Gerüst, wandert Fenster für Fenster durchs Erdgeschoss. Sammy: "It moves like it's looking for something." Fiona: "Ghosts don't look. They wait." Ed: "Can we go UP?" Tavita: "No, Ed."
- Tavita gießt Kakao für alle: "That's not a ghost. Ghosts don't need matches." → `tavita_x_ghost_matches`, `nathan_x_ghost_watch` (alle Anwesenden Zeugen).
- „Probably Mr. Grieve, checking the locks.“ (nur wenn Rowan drin war, Wache hielt oder das Tagebuch kennt) → "A NIGHT JANITOR. That's WORSE." Tavita sieht Rowan lange an → `umb_covered_ghost`; mit Vertrauen viktor +1 (Ed erzählt es ihm).
- Theorien: Nathan: "It's a PROFESSOR. It's always a professor. He's up there looking for his— His HOMEWORK." (geraten; niemand auf dem Quad kennt Hales Geschichte) → „He's still marking it. Nine years of essays.“ (nathan +2; nur ohne `viktor_journal_seen`, sonst „Then he should be allowed to finish it.“, +1) oder „somebody with a flashlight“ ("A flashlight GHOST.", +1).
- Tavita beobachten: Er notiert die Uhrzeit in sein Büchlein, nicht was.
- 22:52 aus. Nathan: "Total success. Didn't need it ONCE." Tavita bringt alle bis zum Strandpfad; er sieht kein einziges Mal zum Kamm.
- Kanon: Das Licht ist Viktors Lampe (er sucht im Haus). Tavita weiß, dass es ein Mensch ist, und schreibt Zeiten auf.

## Ton
Gemütliche Gruselkomödie unter Freunden, Nathan als Zeremonienmeister, Tavita als ruhige Autorität; kein echtes Grauen.

## Offene Fäden
- Tavitas Notizbuch mit Uhrzeiten (nirgends ausgewertet).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~611 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ghost_watch` — 58-arc1-inside.js:745 · ~611 Wörter

**Auslöser:**
- Ereignis `umb_gw_quad` → `umb_ghost_watch`, Tag 22 22:00–22:45
- aufgerufen von `umb_gw_fetch` in `umb_gw_fetch` (Tag 22, „Nathan holt Rowan ab“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_lookout` ← `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“) [Option „"I'll keep watch."“]
- `umbra_entered` ← `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“) [Option „"I'm coming in."“]
- `viktor_journal_seen` ← `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)

**Entscheidungen des Spielers:**
- Auswahl [Option „Join the theories.“]
  - „"Then he should be allowed to finish it."“ (nur wenn !!(s.flags || {})[k]) → Affection nathan +1 (Was nice about the ghost)
  - „"He's still marking it. Nine years of essays."“ (nur wenn !(s.flags || {})[k]) → Affection nathan +2 (Built a ghost with him)
  - „"Or it's somebody with a flashlight."“ → Affection nathan +1 (Kept it friendly)
- Auswahl
  - „"Probably Mr. Grieve, checking the locks."“ (nur wenn f.some(g => g(s))) → +umb_covered_ghost
  - „Join the theories.“
  - „Watch Tavita, not the house.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_gw_done
- +umb_ghost_seen
- Rowan erfährt nathan_x_ghost_watch („He held a ghost watch on the Quad with a frying pan, 'in case', and called it a total suc…“)
- Rowan erfährt tavita_x_ghost_matches („On the ghost light in Umbra House: 'Ghosts don't need matches.'“)
- 6 Anwesende bezeugen tavita_x_ghost_matches („On the ghost light in Umbra House: 'Ghosts don't need matches.'“), nathan_x_ghost_watch („He held a ghost watch on the Quad with a frying pan, 'in case', and c…“)

**Figuren (Anzahl Redezeilen):** nathan (7), tavita (3), ed (2), fiona (1), sammy (1), trixie (1), viktor (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_gw_done` → Logik in 58-arc1-inside.js
- `umb_ghost_seen` → `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“), Logik in 58-arc1-inside.js, Logik in 93-talk-g2.js
<!-- GEN:END -->
