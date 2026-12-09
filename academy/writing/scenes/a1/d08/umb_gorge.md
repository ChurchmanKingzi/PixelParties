---
id: umb_gorge
title: Nacht an der Hängebrücke
day: 8
time: "21:00"
block: Bewegung II „Rope“
strand: main
duty: skippable
thread: umbra
covers: [umb_gorge]
status: ok
---

# Nacht an der Hängebrücke

## Kurzfassung
Montag (Tag 8), neun Uhr: Viktor und Rowan gehen ohne Lampen den Jungle Trail hinauf zur Hängebrücke über den Split. Rowan hält das Seil am Ankerbaum; in der Mitte bricht ein Brett, und das Seil reißt durch Rowans Hände – er hält (stemmt sich, ruft, gibt geschickt Lose). Viktor dankt, geht allein weiter nach Norden und schickt Rowan zurück; auf dem Quad wartet Tavita mit der Laterne, oder Rowan nimmt den langen Weg.

## Festgelegt
Voraussetzung `umb_rope_yes`. Ist Rowan um neun nicht in den Commons: hinlaufen (12 Minuten zu spät, `umb_gorge_late`, viktor −1: "Twelve minutes.") oder lassen (`umb_rope_stood_up`, Szene endet; Viktor wartet zehn Minuten und geht allein → `umb_wrist`).

Die Nacht (Kanon):
- Hinter Bungalow 5 zwei Stirnlampen, ausgeschaltet: "On till the last lamp. Off after. Your eyes'll come." Aus Bungalow 5 Eds Schlafreden (ein Pferd, ein Hut).
- Hängebrücke: 60 m Bretter und Kabel über dem Split, singt im Wind; Blechschild "ONE AT A TIME", darunter eingeritzt "STACK LIMIT 1. NO RESPONSES."
- Viktor belegt das Seil zweimal um den Ankerbaum: "Your job is the rope. My job is the planks. … You don't hold me up. You hold the slack out of it. If I go, you sit down hard and let the tree do the work." Fall-Erzählung: "The Hollin Gill crossing, sixty-eight" (zwei Landvermesser, ein Seil, morgens ordentlich aufgeschossen, niemand wusste von wem).
- Etwa in der Mitte bricht ein Brett; Viktor fällt eine Beinlänge, hängt am Kabel. Stemmen → viktor +2; Rufen → "Don't. Sound carries." +1; Lose geben: mit Eds Palstek (`umb_knot` bzw. Eds Zuneigungsgrund „Wanted to learn the knot“) oder 50 % Glück → `umb_slack_ok`, `viktor_like_4`, +3 ("Good."); sonst "Less. Next time, less." +1.
- Drüben: "You didn't ask. … Thank you." → `umb_rope_held`, `rowan_x_held_rope`, `viktor_x_rope_bridge_night` (an Viktor erzählt); Vertrauensprüfung. "Leave the rope tied. I'll want it coming back. … Go back. Tell nobody. Not Ed." Viktor verschwindet allein im Dunkel nördlich der Schlucht (Ruinenfeld).
- Abschied: „Why the ruins at night?“ → "Mm." `umb_asked_once`; „Same time next week?“ → "Maybe." +1, `umb_wants_more` (Tor zu `umb_second_walk`); Hand heben; aufs Brett treten → "Rope. Planks. Go back." `vars.umb_followed` +1, −2.

Rückweg:
- Quad: Tavita auf seiner letzten Runde ("That's not beach on those. That's trail."). Erster Verstoß: „Walking.“ → "First one's free. Bed." `umb_tavita_free`; Lüge („look at the sea“) → `umb_lied_tavita`, tavita −2 ("Okay." sanft, schlimmer als ein Zettel); Wahrheit („the rope bridge“) → Eintrag in sein Büchlein, "Daylight only on the bridge, bro. Now it's on the list." `umb_tavita_wrote`, +1. War schon ein Freischein verbraucht (`ort_free_used`/`umb_tavita_free`, oder nach dem Night Market `nm_gate_warned`: „I remember who has had theirs“): "And that's two. Two's a cup of tea with Mama. Thursday." `umb_tavita_tea`, −1.
- Oder der lange Weg hinter der Bibliothek und die Strandtreppe hinunter (nur eine Krabbe sieht ihn).
- Zurück an der Reihe um 00:40 (Tag 9); Viktors Bett leer, das Seil fort; Viktor kommt laut Dmitris Log um 04:12 zurück. Am Morgen `umb_tired`.

Wer weiß: nur Rowan und Viktor (und je nach Weg Tavita, dass Rowan nachts am Trail war; bei Wahrheit steht die Brücke in seinem Buch). Ed weiß nichts. Was Viktor im Norden tut, bleibt offen.

## Ton
Nachtszene mit echter körperlicher Spannung, sparsam erzählt; Viktors Fallgeschichten flach wie ein Wetterbericht. Kein Übernatürliches, niemand verletzt.

## Offene Fäden
- `umb_wants_more` → Riffgang (`umb_second_walk`); Vertrauen → Tagebuch (`umb_invite`/`umb_journal`).
- Das gebrochene Brett wird ersetzt (neue helle Planke mit Palstek-Knoten in `umb_field`, `umb_ruins_night`).
- Folgen von Tavitas Entscheidung: Tee mit Mama am Donnerstag (`umb_tavita_tea` → `umb_tea`, Tag 11; verpasst: Kekse am Morgen danach); `umb_tavita_wrote` und `umb_lied_tavita` → Tavita an der Pförtnerloge in `umb_field`; `umb_lied_tavita` → "Straight, this time." in `umb_stargazing` („Tell Tavita“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1380 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_gorge` — 57-arc1-rope.js:226 · ~1380 Wörter

**Auslöser:**
- Ereignis `umb_gorge` → `umb_gorge`, Tag 8 20:40–21:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `nm_gate_warned` ← `nm_missed` (Tag 6, „Zu Fuß heim, Tavita am Pförtchen“)
- `ort_free_used` ← (Motor/Hülle oder nie gesetzt)
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl [wenn !INC(s)]
  - „Run for the row.“ → +umb_gorge_late
  - „Let it go.“ → +umb_rope_stood_up
- Auswahl
  - „Brace and hold.“ → Affection viktor +2 (Held the rope)
  - „Shout his name.“ → Affection viktor +1 (Held on, loudly)
  - „Let a little slack out, carefully.“
- Auswahl
  - „"Why the ruins at night?"“ → +umb_asked_once
  - „"Same time next week?"“ → Affection viktor +1 (Wanted to come again); +umb_wants_more
  - „Raise a hand. Go.“
  - „Step onto the bridge after him.“ → Affection viktor -2 (Tried to follow me)
- Auswahl
  - „Cut across the Quad.“
  - „The long way round.“
- Auswahl [wenn nicht !!(ort_free_used || umb_tavita_free || nm_gate_warned)]
  - „"Walking."“ → +umb_tavita_free
  - „"Couldn't sleep. I went down to look at the sea."“ → +umb_lied_tavita; Affection tavita -2 (Lied to me)
  - „"Up the trail. The rope bridge."“ → +umb_tavita_wrote; Affection tavita +1 (Told me straight)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_gorge_done
- Affection viktor -1 (Twelve minutes late) — wenn !!umb_gorge_late
- +umb_rope_held
- Rowan erfährt viktor_x_rope_bridge_night („He crosses the rope bridge at night, alone past the halfway plank if need be, to reach th…“), rowan_x_held_rope („He held the rope for Viktor one night at the rope bridge over the Split and asked no ques…“)
- viktor erfährt von Rowan rowan_x_held_rope („He held the rope for Viktor one night at the rope bridge over the Split and asked no ques…“)
- umb_trust 
- +umb_tavita_tea — wenn !!(ort_free_used || umb_tavita_free || nm_gate_warned)
- Affection tavita -1 (Out late again) — wenn !!(ort_free_used || umb_tavita_free || nm_gate_warned)
- umb_return 40
- umb_tired 

**Figuren (Anzahl Redezeilen):** viktor (14), tavita (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_gorge_done` → Logik in 57-arc1-rope.js
- `umb_rope_stood_up` → `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“)
- `umb_rope_held` → `sleep` (täglich, „Schlafen und Aufwachen“), `umb_locks` (Tag 9–26, „Die Schlösser auf dem Kamm“), `umb_lore_hint` (Tag 10, „Viktors Bett ist wieder leer“), `umb_lore10_bell` (Tag 10, „Lore, zweite Woche: Rowan deckt Viktor“), `umb_invite` (Tag 10–26, „Thursday. Dusk. The falls.“), `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“), +8
- `umb_wants_more` → Logik in 57-arc1-rope.js
- `umb_lied_tavita` → `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“), `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“)
- `umb_tavita_wrote` → `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“)
- `umb_tavita_tea` → `umb_tea` (Tag 11, „Tee mit Mama“), Logik in 57-arc1-rope.js
<!-- GEN:END -->
