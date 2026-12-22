---
id: q_dmitri_dark
title: The Card at Three O'Clock II – Kein Mond
day: 49-88
time: "02:45"
block: Nacht / Veranda von Bungalow 6
strand: side
duty: skippable
thread: quest-dmitri
covers: [q_dmitri_night, q_dmitri_dark]
status: neu
---

# The Card at Three O'Clock II – Kein Mond

## Kurzfassung
Um Viertel vor drei geht nebenan eine kleine Lampe an. Rowan geht hinüber auf die Veranda von 6, wo die zweite Tasse schon eingeschenkt ist (der Deckel der Thermoskanne). Kein Mond, nur Sterne bis aufs Meer. Fassung 1 der Karte: „AT THREE O'CLOCK, DEFEAT ONE THING THAT IS TIRED. NO ANSWER.“ Ist sie zu stark? Rowan muss gegen Dmitri bestehen, der sich den ersten Zug und jede Runde eine zweite Action gibt.

## Festgelegt
- `q_dmitri_night` hängt in `sleep` gleich nach dem Licht-aus (fadeout nach `bedtime`) und vor dem Schlafsatz („You sleep. …“, der nach der Rückkehr ins Bett folgt; nach der Wache entfällt er), gemeinsamer Nachtrahmen auch für Fassung 2 und 3. Läuft nur, wenn Rowan wach ist (Kaffee oder Last Call als erstes Getränk, beim Einschlafen festgehalten) oder Dmitri klopft (zweiter Versuch derselben Phase: dreimal, „I am breaking my rules for you“; jede Phase eigener Klopftext). Liegenbleiben zählt als verpasst.
- Verpasst (OPEN O-187): einmal die nächste passende Nacht derselben Phase (1–3 Tage später; für die dunkle Nacht genügt eine junge Sichel bis 10 %, um drei längst untergegangen), dann klopft er; was er dabei sagt, hängt davon ab, ob er es im Gespräch zugesagt hat (`q_dmitri_miss_told`) und schon einmal geklopft hat (`vars.q_dmitri_knocks`); auch die verpasst → er testet allein (`alone`), weiter mit der nächsten Phase. Zwei Phasen allein oder der Vollmond allein: die Quest endet still (`q_dmitri_lapsed`, „The moon does not wait“, −1). Morgens nach einer verschlafenen Nacht brennt die Verandalampe noch, die zweite Tasse steht umgedreht auf dem Geländer.
- Stellvertreter: drei Midnight Assault mit Zettel „3:00“ (Deck `academy_dmitri_dark`). „Tired“ = jede Creature oder ein Hero mit 150 oder weniger (wie Midnight Assault).
- Duell `goal: { survive: 6, foe: { extraAction: true, first: true } }` (OPEN O-188; CPU-Messung: das Durchhalten ist leicht, meist gewinnt Rowan). Gehalten oder gewonnen → „only loud“; gefallen → „a door“ (Rowan darf die Karte verteidigen, +1). Ausgang in `q_dmitri_r1`. +2 fürs Kommen.
- Danach zurück ins Bett gegen vier; am Tag danach ist Rowan müde (Tagesende eine Stunde früher, nicht an gesperrten Tagen).
- Wissen `dmitri_x_three_oclock_card`.
- Jede der drei Nächte hat eigene Zeilen beim Aufwachen, an der Lampe und auf der Veranda (`TONIGHT`), keine wortgleiche Wiederholung.
- Kulisse (OPEN O-190): `commons_beach` zeigt in dieser Nacht die mondlose Nachtfassung `commons_beach_night_nomoon` (Sternenhimmel; `bgFile` in _tail.html wählt sie von selbst über `STORY.moon.shown`), passend zu „There is no moon at all tonight“.

## Ton
Sehr still, kalte Bretter, Brandung unter den Stelzen. Dmitri ist hier zu Hause; Rowan ist Gast in seiner Uhrzeit. Testen, nicht schummeln: „Cheating is when one of us does not know.“

## Offene Fäden
- Halber Mond: Rowan spielt die Karte selbst (q_dmitri_half).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1268 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_dmitri_night` — 71-q-dmitri.js:226 · ~629 Wörter
- `q_dmitri_dark` — 71-q-dmitri.js:298 · ~639 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_dmitri_miss_told` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `q_dmitri_night` Auswahl
  - „Get up and go next door.“ → set q_dmitri_go
  - „Stay in bed.“ (nur wenn !!V(s, "q_dmitri_cup")) → set q_dmitri_go
  - „Pull the pillow over your head.“ (nur wenn !f(s)) → set q_dmitri_go
- `q_dmitri_dark` Auswahl [über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1]
  - „"Two Actions a turn? That's cheating."“
  - „"And if I'm not standing?"“
  - „Shuffle up.“
- `q_dmitri_dark` Auswahl [über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1 › wenn r.indexOf(R_(n)…]
  - „"It was the two Actions, not the card."“ → Affection dmitri +1 (Defended the card)
  - „"It's too strong."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- time_set  (`q_dmitri_night`)
- set q_dmitri_knocks — wenn (V(s, "q_dmitri_try") || 0) >= 1 (`q_dmitri_night`)
- Rowan erfährt dmitri_x_three_oclock_card („He tested 'the last one' with you at three in the morning on his porch: first as a card t…“) — über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1 (`q_dmitri_dark`)
- set q_dmitri_r1 — über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1 (`q_dmitri_dark`)
- time_set  — über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1 (`q_dmitri_dark`)
- set q_dmitri_try — über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1 (`q_dmitri_dark`)
- Notiz dmitri: „Played the first version of his three o'clock card against you with no moon in the sky. N…“ — über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1 (`q_dmitri_dark`)
- Affection dmitri +2 (Came out at three) — über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1 (`q_dmitri_dark`)
- set q_dmitri_tday — über q_dmitri_night › wenn GO(s) && V(s, "q_dmitri_tonight") === 1 (`q_dmitri_dark`)

**Figuren (Anzahl Redezeilen):** dmitri (22)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
