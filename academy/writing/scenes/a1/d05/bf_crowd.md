---
id: bf_crowd
title: Die anderen Wohnheime kommen
day: 5
time: "19:20"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_crowd]
status: ok
---

# Die anderen Wohnheime kommen

## Kurzfassung
Gegen halb acht füllt sich die Bucht: Marit kommt mit Laterne die Düne herunter, Sunny tropfend aus dem Meer, Victoria mit Spitzenschirm, Jessica „to see how the other half lives“, Ashton verteilt Rosen. Freya findet die vier Flaschen und nimmt gleich die ganze Kiste.

## Festgelegt
- Ereignis an der Bonfire Pit, Tag 5, 19:20–20:15; setzt `bf_crowd_done`, `bf_attended`.
- Marit-Auftritt (ohne `date_marit_entrance`): Papierlaterne über dem Kopf, „**BEHOLD!** The COMMONS FIRE!“; Cas (Schal, ausgestecktes Mikrofon) kommentiert den Abstieg. Mit Marit-Date ist der Auftritt schon gespielt (`date_marit_dune`); dann verbeugt sie sich dreimal und sieht beim dritten Mal Rowan an.
- Sunny kommt direkt aus dem Meer und dampft am Feuer. Victoria kommt an Pippas Arm (ohne Pippa-Date) oder allein, öffnet einen Spitzenschirm gegen die Funken; Ophelia setzt sich „zufällig“ zwei Stämme hinter sie und sieht sie nicht an (`victoria_x_parasol`, `ophelia_x_two_logs`).
- Jessica in Seide, Schwalbenanhänger: „I shall stay for one song.“ Ashton verteilt Rosen an Sunny, Victoria (in den Schirmgriff), Marit und Jessica.
- Freya nimmt die Kiste mit den vier Flaschen („I am everybody“); Hedda: ein Glas Wasser pro Flasche, „I am COUNTING“ (`hedda_x_minds_freya`).
- Wahl: Rose von Ashton (`bf_rose`, hinters Ohr, „Best-dressed man in the Commons. Low bar“), Marit loben (nur ohne Date-Auftritt; „I practiced on the dune for twenty minutes. Don't tell.“ und laut: „The Wildcard says it was PROPER!“), Jessica fragen („Sandy … I had not expected the sincerity.“) oder Freya auf die Kiste ansprechen (sie rückt einen Zoll, trinkt das Wasser, das Rowan weiterreicht).

## Ton
Großes Ensemble im Vorbeigehen, jede Figur mit einem Auftrittsbild. Leicht, festlich, ein bisschen Theater.

## Offene Fäden
- Marit nennt Rowan hier schon „the Wildcard“; den Spitznamen gibt ihm Tomi erst später am Abend in `bf_duels`.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~659 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_crowd` — 52-bonfire.js:170 · ~659 Wörter

**Auslöser:**
- Ereignis `bf_crowd` → `bf_crowd`, Tag 5 19:20–20:15

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf4_wood_other` ← `bf_4` (Tag 4, „Frühstück, Donnerstag (nach Truth or Dare)“) [Option „"I'll find something else to bring."“]
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `date_pippa_met` ← `date_pippa` (Tag 5, „Das Date mit Pippa“)

**Entscheidungen des Spielers:**
- Auswahl
  - „Hold out a hand when Ashton comes past with the bucket.“ → +bf_rose; Affection ashton +1 (Asked for a rose, and wore it)
  - „Tell Marit that was a proper entrance.“ (nur wenn !(s.flags || {})[k]) → Affection marit +1 (Praised the entrance); +bf_praised_marit
  - „Ask Jessica how the other half is looking so far.“ → Affection jessica +1 (Asked how she found us)
  - „Tell Freya the crate is for everybody.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan und 4 Anwesende bezeugen marit_x_lantern_entrance („She made an entrance down the dunes with a lantern at the Bonfire Mix…“) — wenn !(s.flags || {})[k]
- Rowan erfährt victoria_x_parasol („She carries a lace parasol for the sun, and in case the sea tries anything.“), ophelia_x_two_logs („At the Bonfire Mixer she sat two logs behind her sister Victoria, as if by coincidence, a…“)
- Rowan und 5 Anwesende bezeugen jessica_x_other_half („She came down to the Commons bonfire 'to see how the other half lives…“)
- Rowan erfährt ashton_1 („He buys roses at the town boutique on account and has given one to every woman in the yea…“)
- Rowan erfährt freya_1 („She seems aloof and mysterious on first meeting, for about as long as it takes to hand he…“), hedda_x_minds_freya („She counts Freya's glasses and makes her drink a glass of water for each one.“)

**Figuren (Anzahl Redezeilen):** ashton (2), freya (2), jessica (2), marit (2), cas (1), hedda (1), livvie (1), rafa (1), teobalt (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_praised_marit` → Freetime marit
<!-- GEN:END -->
