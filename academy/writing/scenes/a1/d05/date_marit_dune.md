---
id: date_marit_dune
title: Der Auftritt auf der Düne
day: 5
time: "19:10"
block: Bonfire Mixer
strand: side
duty: branch
thread: romance
covers: [date_marit_dune]
status: ok
---

# Der Auftritt auf der Düne

## Kurzfassung
In der Dämmerung kommt Marit mit Laterne und Umhang zu Rowan – einen Augenblick lang sieht sie verängstigt aus, weil sie nicht sicher war, ob er kommt. Dann steigen sie gemeinsam die große Düne zur Bonfire Pit hinab, wie geprobt, und auf halbem Weg nimmt sie seine Hand.

## Festgelegt
- Nur mit Marit-Route nach `date_marit` (`date_marit_met`), Ereignis Tag 5, 19:10–19:40, solange `bf_crowd` noch nicht gelaufen ist.
- „You came. People say they'll come.“ (gewöhnliche Stimme), dann, als eigene Erzählzeile angekündigt, „PLACES!“
- Oben auf der Düne: „**BEHOLD!** The COMMONS FIRE! You may all go on!“ Rowan sagt seine geprobte Zeile nach `vars.marit_line` (Standard 1, „And it was GOOD!“) oder verbeugt sich. Cas: „a DOUBLE … the Wildcard one step behind on the left“.
- Marit greift auf halbem Weg nach Rowans Hand, „It was not in the script.“ Setzt `date_marit_entrance` und `bf_attended`; `bf_crowd` zeigt dann statt ihres Soloauftritts die drei Verbeugungen.

## Ton
Kurz, aufgeregt, feierlich; ein kleiner echter Moment unter dem Theaterdonner.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~168 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `date_marit_dune` — 52b-mixer-dance.js:170 · ~168 Wörter

**Auslöser:**
- Ereignis `date_marit_dune` → `date_marit_dune`, Tag 5 19:10–19:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `date_marit_entrance` ← (Motor/Hülle oder nie gesetzt)
- `date_marit_met` ← `date_marit` (Tag 5, „Das Date mit Marit“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan und 30 Anwesende bezeugen marit_x_lantern_entrance („She made an entrance down the dunes with a lantern at the Bonfire Mix…“)
- Affection marit +1 (Came to the dune)

**Figuren (Anzahl Redezeilen):** marit (3), cas (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
