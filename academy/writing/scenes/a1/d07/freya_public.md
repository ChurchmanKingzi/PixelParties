---
id: freya_public
title: Freya flirtet beim Abendessen vor allen
day: 7-26
time: "18:00"
block: Abendessen
strand: side
duty: optional
thread: freya-nights
covers: [freya_public]
status: ok
---

# Freya flirtet beim Abendessen vor allen

## Kurzfassung
Beim Commons-Abendessen an Mamas langem Tisch sitzt Freya Rowan gegenüber und lobt vor allen seine Handgelenke. Rowan spielt mit, lenkt auf Mamas Eintopf ab oder bittet sie leise, es für die Veranda aufzuheben.

## Festgelegt
- Läuft einmalig aus `commons_supper` (ab Tag 3 eingehängt, faktisch frühestens Tag 7), nur bei Flirt-Stufe ≥ 2 und ohne `freya_porch_only`; setzt `freya_public_done`.
- Neunzehn Leute am Tisch, Boleros aus dem Radio. "You have lovely wrists. I have been meaning to say so in public." Hedda, Trixie, Nathan, Baylee und Mama Odalys sehen Freya mit Rowan flirten (`freya_x_flirting_rowan`). Trixie: "it's like a sunset, only in a face." Mama: "Freya. Eat."
- Nathan: ohne Geheimnis "You're the SAME COLOR AS THE STEW!"; mit `freya_nathan_secret` hustet er "Moths", Baylee schiebt das Brot weg.
- Wahlen: mitspielen ("You should see me pass the salt") → Freya +1; auf Stufe 3 mit mindestens zwei Nächten und ohne offenes Geheimnis führt das sofort zu `freya_open` (`freya_open_pub`). Ablenken → Hedda will wissen, was im Eintopf ist, Freya formt "coward". Leise bitten → `freya_porch_only`, Freya +1; sie benimmt sich den Rest des Essens tadellos.

## Ton
Tischkomödie, laut und schnell; Freya souverän, Rowan rot, Hedda empört, Nathan zu laut.

## Offene Fäden
- `freya_porch_only` verschiebt das offene Geheimnis auf frühestens sechs Nächte (dann über Trixie).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~280 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `freya_public` — 41-freya-evenings.js:1013 · ~280 Wörter

**Auslöser:**
- aufgerufen von `commons_supper` in `commons_supper` (täglich, „Abendessen in den Commons“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `freya_nathan_secret` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done › Option „"That's the ri…]; `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done › Option „"You'll last u…]
- `freya_open_secret` ← `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"They're only wrists. You should see me pass the salt."“ → Affection freya +1 (Bit back in public)
  - „"Mama, this stew's excellent. What's in it?"“ → Notiz hedda: „Will always, at once, demand to know what is in Mama's stew.“; Rowan erfährt hedda_2 („She eats nothing from an animal and regards people who do as morally lost, at least until…“)
  - „Lean across, and ask her quietly to keep it for the porch.“ → Notiz freya: „When he asked her quietly to keep the flirting for the porch, she did, at once.“; Affection freya +1 (Asked her quietly); +freya_porch_only

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +freya_public_done
- 5 Anwesende bezeugen freya_x_flirting_rowan („She flirts openly with Rowan on her step in the evenings, in front of…“)
- Notiz nathan: „Keeps the Freya secret, but keeps alluding to it: moths, coughs, the porch light, second …“ — wenn freya_nathan_secret && !freya_open_secret

**Figuren (Anzahl Redezeilen):** freya (4), hedda (3), nathan (2), odalys (1), trixie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `freya_public_done` → `commons_supper` (täglich, „Abendessen in den Commons“)
- `freya_open_pub` → `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
- `freya_porch_only` → Logik in 41-freya-evenings.js
<!-- GEN:END -->
