---
id: commons_supper
title: Abendessen in den Commons
day: rahmen
time: "18:00"
block: Abend
strand: frame
duty: optional
covers: [commons_supper]
status: ok
---

# Abendessen in den Commons

## Kurzfassung
Ab Tag 2 steht Mama Odalys von 18:00 bis 19:30 in der Küche und gibt Abendessen aus. An bestimmten Abenden kündigt sie den nächsten Tag an; sonst gibt es eines von drei kurzen Tischbildern oder eine Freya-Szene.

## Festgelegt
- Figur Odalys in der Küche, ab Tag 2, 18:00–19:30, einmal pro Tag (`supper_day`); ein zweites Mal: „You have eaten, mijo. I counted.“
- Ansagen: Tag 2: morgen Unterricht (erste Glocke 08:40, Stundenpläne auf dem Quad), nachmittags Club Fair ab 14:30, jeder tritt genau einem Club bei. Tag 4: „Tomorrow is Friday“, Lagerfeuer in der eigenen Bucht, Holz um sechs, Feuer um 18:45, die anderen Wohnheime kommen, jeder trägt ein Scheit. Tag 6: morgen Strand um zwei, Schwimmer und Commons laden die ganze Schule ein, Rettungsschwimmerin bis fünf; „Hats! I am not nursing nineteen lobsters.“
- Freya-Szenen: `freya_public` ab Tag 3, `freya_open` ab Tag 4 (Bedingungen in `41-freya-evenings.js`).
- Tischbilder: Nathan erzählt seinen Tag, Baylee nimmt Nachschlag; Hedda fragt, was im Eintopf ist; ein umgestoßener Wasserkrug, Odalys summt weiter. 45 Minuten.

## Ton
Behaglich, wiederkehrend; Odalys als feste Größe.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~224 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `commons_supper` — 45-days.js:148 · ~224 Wörter

**Auslöser:**
- Platz `commons_kitchen` (odalys) → `commons_supper`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `freya_open_secret` ← `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- `freya_public_done` ← `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“)
- $supper_day ← (Motor/Hülle oder nie gesetzt)
- $supper_mark ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“) — wenn nicht $supper_day === s.day › wenn ((freya_open_secret ? 1 : 0) + (freya_public_done ? 2 : 0)) === $supp…
- Rowan erfährt hedda_2 („She eats nothing from an animal and regards people who do as morally lost, at least until…“) — wenn nicht $supper_day === s.day › wenn ((freya_open_secret ? 1 : 0) + (freya_public_done ? 2 : 0)) === $supp…
- Rowan erfährt odalys_4 („She sings while she cooks and expects harmony from whoever is peeling.“) — wenn nicht $supper_day === s.day › wenn ((freya_open_secret ? 1 : 0) + (freya_public_done ? 2 : 0)) === $supp…
- Rowan erfährt odalys_habit („'mijo' or 'mija' for whoever is in front of her“), odalys_2 („She knows who has not eaten, who has not slept and who has been crying.“), odalys_3 („The wooden spoon is for stirring, pointing and, in theory, discipline.“) — wenn $supper_day === s.day

**Figuren (Anzahl Redezeilen):** odalys (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
