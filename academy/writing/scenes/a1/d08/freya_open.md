---
id: freya_open
title: Das offene Geheimnis am Commons-Tisch
day: 8-26
time: "18:00"
block: Abendessen
strand: side
duty: optional
thread: freya-nights
covers: [freya_open]
status: ok
---

# Das offene Geheimnis am Commons-Tisch

## Kurzfassung
Beim Abendessen fragt Trixie vor dem ganzen Tisch, ob Rowan jetzt bei ihnen wohnt, "for the honey rota"; Freya bestätigt seelenruhig, dass er manchmal übernachtet, und lenkt auf Heddas Krabbe ab. Rowan steht dazu, zuckt die Schultern oder wird rot.

## Festgelegt
- Auslöser: im Abendessen ab Tag 4 eingehängt, faktisch frühestens Tag 8; nur wenn FOPEN (mindestens drei Nächte und Flirt-Stufe 3; mit `freya_porch_only` erst ab sechs Nächten) oder direkt aus `freya_public` (`freya_open_pub`). Setzt `freya_open_secret`.
- Ab jetzt wissen alle am Commons-Tisch, dass Rowan manchmal bei Freya schläft (Zeugen Hedda, Trixie, Mama Odalys, Nathan, Baylee; `rowan_x_slept_with_freya`). Freya: "He sleeps over, sometimes. It is very casual and extremely good." und "the least interesting thing at this table".
- Trixie führt eine Honig-Rota für Bungalow 2. Hedda hat schon mehrmals draußen geschlafen, "for MOTHS". Mit `met_tomi`: Tomi hatte darauf gewettet ("I had this week. Friend price") und weiß es.
- Wahlen: dazu stehen ("It's true … casual") → ruhige Hände, Freya +1; Salz verlangen → "Cold. Very cold. You are learning from the north."; rot werden → Freya rettet ihn mit Mamas Eintopf.
- Mit `freya_nathan_secret`: Nathan bricht vor Erleichterung zusammen, musste "Motten mögen" und hat ein Mottenbuch gekauft ("It's a good book." – Baylee). Er darf jetzt offen darüber reden.

## Ton
Tischkomödie mit Pointe: neunzehn Leute hören auf zu kauen, Freya völlig unbeeindruckt, Nathans Erleichterung als Schlussgag.

## Offene Fäden
- Romance-Stränge (Pippa, Fiona, Marit, Inya) sollen `freya_open_secret` lesen: Gerede, Eifersucht.
- Nathans lautes "How's FREYA?" in späteren Morgen (bereits in `freya_night_again`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~342 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `freya_open` — 41-freya-evenings.js:1119 · ~342 Wörter

**Auslöser:**
- aufgerufen von `freya_public` in `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“)
- aufgerufen von `commons_supper` in `commons_supper` (täglich, „Abendessen in den Commons“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `freya_nathan_secret` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done › Option „"That's the ri…]; `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [über freya_morning › wenn !freya_nathan_done › Option „"You'll last u…]
- `freya_open_pub` ← `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“) [Option „"They're only wrists. You should see me pass the salt."“ › we…]
- `met_tomi` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht isle_tomi_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +6

**Entscheidungen des Spielers:**
- Auswahl
  - „"It's true. And she's right — it's casual."“ → Affection freya +1 (Owned it at the table)
  - „Shrug, and ask for the salt.“
  - „Go red, and look very hard at the stew.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +freya_open_secret
- Notiz trixie: „Keeps a honey rota for bungalow 2.“
- Rowan erfährt trixie_x_honey_rota („She keeps a honey rota for Bungalow 2 and gives honey on toast to anyone who stays over.“)
- Notiz tomi: „Ran a bet on Rowan and Freya at the Commons table, and won it.“ — wenn met_tomi
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn met_tomi
- tomi erfährt von Rowan rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it is casual.“) — wenn met_tomi
- Notiz hedda: „Has slept outside more than once so that Freya could have the bungalow.“
- Rowan erfährt hedda_x_slept_outside („She has slept outside more than once so that Freya could have the bungalow, 'for moths', …“)
- 5 Anwesende bezeugen rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it i…“)
- Notiz nathan: „Bought a book about moths while keeping the Freya secret, and is very relieved it is out.“ — wenn freya_nathan_secret
- Rowan erfährt nathan_x_moth_book („While keeping the Freya secret he had to pretend to like moths, and bought a book about t…“) — wenn freya_nathan_secret
- −freya_open_pub
- Notiz freya: „Everyone on the Commons knows he sleeps over at bungalow 2 sometimes. Freya could not be …“

**Figuren (Anzahl Redezeilen):** freya (4), nathan (2), baylee (1), hedda (1), tomi (1), trixie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `freya_open_secret` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sunny_stand` (Tag 20, „Where do I stand“), `commons_supper` (täglich, „Abendessen in den Commons“), `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“), +4
<!-- GEN:END -->
