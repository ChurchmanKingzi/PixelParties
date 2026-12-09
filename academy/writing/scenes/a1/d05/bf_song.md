---
id: bf_song
title: Singen am Feuer
day: 5
time: "19:50"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_song]
status: ok
---

# Singen am Feuer

## Kurzfassung
Jemand stimmt ein Lied an, dessen Text niemand kennt, und ab der zweiten Strophe dirigiert Freya die ganze Bucht mit einer Flasche. Cas kommentiert Marshmallows wie Sport, Rafa füttert die Traurigsten zuerst, Mama Odalys singt alles mit. Rowan singt, bringt Freya Wasser, fordert eine Zugabe oder steht mit Sammy am Rand des Lichts.

## Festgelegt
- Ereignis an der Bonfire Pit, Tag 5, 19:50–20:15, nur nach `bf_crowd`; setzt `bf_song_done`, `bf_attended`.
- Freya: „Altos! You are ALL altos!“ Cas lobt Yamaguchis (Mikotos) goldenen Marshmallow. Rafa kommt zu Rowan als Drittem. Hedda nimmt zuerst Mais und prüft ihn. Trixie trägt etwas in hohlen Händen von Stamm zu Stamm (laut Kopfkommentar die Motte Florence). Sammy steht am Rand des Lichts, „being mysterious at nobody“. Odalys ist mit dem Topf da und wendet Spieße mit bloßen Fingern.
- Wahl: Singen (Odalys: „Now you are Commons!“), Freya Wasser bringen (`bf_freya_water`; „Hedda sent you.“ – „No.“ – „Then you're worse.“ – „This one! An alto!“), Zugabe rufen (`bf_freya_encore`; ein langes Lied von zu Hause über einen Fischer und eine Ziege; Hedda −1), oder mit Sammy „mysterious together“ sein, eine ganze Strophe lang.
- Auf jedem Pfad gilt: Freya steigt ab der zweiten Strophe auf Wasser um (so sagt sie es in `bf_dance`); `bf_freya_water` und `bf_freya_encore` werden dort nicht abgefragt.

## Ton
Laut, schief, herzlich. Freya ist die Bühne, alle anderen sind Chor; Sammys Moment am Rand ist die leise Gegenstimme.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~368 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_song` — 52-bonfire.js:203 · ~368 Wörter

**Auslöser:**
- Ereignis `bf_song` → `bf_song`, Tag 5 19:50–20:15

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]

**Entscheidungen des Spielers:**
- Auswahl
  - „Sing. Loudly, and in no particular key.“ → Rowan erfährt odalys_like_4 („Singing along, however badly“); Affection odalys +1 (Sang along)
  - „Sit beside Freya's log and hand her a glass of water between verses.“ → +bf_freya_water; Affection freya +1 (Brought water and stayed); Haltung hedda→rowan +1 (Kept Freya in water); Rowan erfährt freya_like_7 („Being told the truth about her drinking by someone who then stays“)
  - „Shout for an encore until Freya does a second song.“ → Rowan erfährt freya_x_sings_loud („She sings loudly and without shyness, including a very long song from home about a fisher…“); +bf_freya_encore; Affection freya +1 (Called for an encore); Affection hedda -1 (Egged Freya on)
  - „Go over and stand with the boy at the edge of the light.“ → Affection sammy +1 (Stood with me at the edge)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- rowan, hedda, rafa bezeugen hedda_x_rafa_tray („At the Bonfire Mixer Rafa, the boy from Rare Hall in the chef's banda…“)

**Figuren (Anzahl Redezeilen):** freya (3), cas (1), hedda (1), odalys (1), sammy (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
