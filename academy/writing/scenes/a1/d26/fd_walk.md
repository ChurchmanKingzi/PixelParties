---
id: fd_walk
title: Heimweg mit Nathan
day: 26
time: "21:15"
block: Friday Night Draft
strand: spine
duty: skippable
thread: friday-draft
covers: [fd_walk]
status: ok
---

# Heimweg mit Nathan

## Kurzfassung
Nach dem ersten Draft fährt das Shuttle nicht mehr, und den Nachtkarren will Nathan nicht („You can't sit down after a night like this!“); Rowan und Nathan gehen zu Fuß die Hafenstraße und den Hang hinauf. Nathan redet den ganzen Weg über Picks, Brüder und den Fischer, wird bergauf leiser und sagt dann, mit halber Lautstärke: der beste Monat seines Lebens, und Rowan sei „all right. For a guy who never talks.“ Vor zehn sind sie durchs Tor; Nathan schläft mitten im Satz ein.

## Festgelegt
- Auslöser: Tag 26 nach dem Abend (Knopf „Walk home with Nathan“ in fnd.js oder automatisch nach `fd_rail`). Setzt `fd_walked`. Bibel: GANZ GEWÖHNLICH, kein Omen – der letzte gewöhnliche Abend.
- Das Shuttle den Hügel hinauf fuhr um neun zuletzt; sie gehen die Hafenstraße (Lampen im schwarzen Wasser, Diesel, Fried Dough, ein schlafender Hund vor dem Köderladen), dann die Main Street hinauf.
- Inya-Route: Sie geht den Hafen entlang Hand in Hand mit und biegt an der Ecke zu Livvie ab; der Heimweg den Hang hinauf gehört Nathan.
- Nathan erzählt seine Picks in Reihenfolge, keiner war ein Fehler; seine drei Brüder und was jeder falsch gedraftet hätte. Mit `fd_railed`: „And you watched the whole thing! From the RAIL! Like a scout!“; sonst: „Did you play the fisherman? … He said 'good game, son' and I almost cried. He has a glass eye.“
- „I won one. … It's not a title. It's a win, though. … In front of PEOPLE, Rowan.“
- Auf halber Höhe, leise und unaufgefordert: „This is the best month I've ever had. You know that? Ever. Out of all of them. … And you're all right. For a guy who never talks.“
- „Mine too.“ → Nathan +1, zehn Schritte Schweigen; „I talk.“ → „That's two words. That's a record. I'm telling my brothers.“; Schulterstoß → Nathan +1, er fällt fast in eine Hecke.
- Vor zehn durchs Haupttor (der Wächter nickt; Nathan erzählt ihm vom Fischer). In Bungalow 7 geht Nathan noch redend ins Bett, „halfway through a sentence about pick nine“, als Rowan das Licht ausmacht.
- Nach den Fischer-Zeilen liest Nathan Rowans Abend (`S.fnd.cur`/`S.fnd.history`, Tag 26): Duell gegen Nathan gewonnen („shook my hand like a dad at a bank“) oder verloren („I want it on a plaque“); `top` → „You WON the POD … half mine“; `dropped` → „That's a strategy“; 0–3 → „zero and three is a record too“. Nathans eigene Bilanz nach drei Runden: 0 → „I didn't win one … But I PLAYED three“, ≥2 → „I won TWO“, sonst „I won one“ (O-029).

## Ton
Warm, gewöhnlich, leiser werdend; Nathan trägt den Weg, der Satz über den besten Monat fällt beiläufig und ohne jede Vorahnung.

## Offene Fäden
- Die Nacht von Tag 26 folgt unmittelbar (Akt-Wechsel); der Heimweg darf nichts andeuten (`mustNotHint` Akt 1).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~688 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `fd_walk` — 55b-friday-draft.js:176 · ~688 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `fd_railed` ← `fd_rail` (Tag 26, „Vom Geländer aus zusehen“)
- `team_pick` ← `bt_induction` (Tag 23–26, „Aufnahme ins Battle Team“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Mine too."“ → Affection nathan +1 (Told him it was your best month too)
  - „"I talk."“
  - „Say nothing. Bump his shoulder with yours.“ → Affection nathan +1 (Bumped his shoulder on the walk home)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +fd_walked

**Figuren (Anzahl Redezeilen):** nathan (14), inya (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
