---
id: isle_freddie
title: Freddie und der Einsiedlerkrebs
day: 1
time: "11:00"
block: Insel (Commons)
strand: character
duty: optional
covers: [isle_freddie]
status: ok
---

# Freddie und der Einsiedlerkrebs

## Kurzfassung
In den Untiefen hinter der Bungalowreihe taucht Freddie mit einem Einsiedlerkrebs in den Händen auf und legt ihn Rowan in die Hand (wenn er will). Sie zeichnet ihn, schwärmt von ihrer Suite im Spectral Tower mit eckigem Terrassenpool, den sie gegen die Bucht eintauscht, und spürt Sunnys Zählen im Nacken. Kennt Rowan sie noch nicht, stellt sie sich hier vor; vor den Placements ist danach eine Herausforderung möglich (eigene Karte `chal_freddie`).

## Festgelegt
- Ort: Untiefen der Commons-Bucht hinter der Bungalowreihe; Freddies goldener Blazer hängt an einem Bungalowpfahl über der Flutlinie. Zeitraum: Tag 1 nach dem Auspacken bis 18:00 (nicht während der Placements).
- Ohne frühere Begegnung stellt sie sich vor: Winifred Camara, Spectral Tower, Game Design; sie weiß `rowan_x_wildcard` (`met_freddie`). Hat Rowan auf der Fähre ihren Blazer gehalten (`freddie_held_jacket`), heißt er „Jacket man“.
- Der Einsiedlerkrebs lebt unter Bungalow 4 (`freddie_x_hermit_crab`), „Bad-tempered. Lovely.“ Will Rowan ihn nicht halten, ist sie leicht gekränkt (Aff −1). Als Karte: „He moves into whatever's empty.“
- Suite im Tower: ein Bett, Badewanne „like a rowing boat“, Pool auf der Terrasse „with *corners*“ – darum schwimmt sie hinter den Commons. Nach `chat_freddie_1`: sie hat vier Regale, auf jedem eine Muschel.
- Ist Freddie beim Anlegen vom Heck gesprungen (`freddie_jumped`): Kapitän Abel hat ihr Regulation 401 vorgehalten (`freddie_x_reg_401`, „It really is very short.“).
- Hat Rowan auf der Fähre beim Inselumschwimmen zugesagt (`freddie_swim_in`): von der Reihe aus wirkt die Insel größer – „two days, and we take sandwiches“.
- Sunny am Strand zählt ihre Tauchzeit; Freddie bleibt absichtlich jedes Mal länger unten (`freddie_x_long_breath`).
- Danach `isle_freddie_done`; beim zweiten Besuch: eine Seegurke, die sie Rowan nicht in die Hand gibt.

## Ton
Hell, nass, verspielt; Freddie trägt die Szene, Rowan ist Zuschauer und Krebs-Halter. Kleine Naturkomik, keine Schwere.

## Offene Fäden
- Inselumschwimmung („two days … sandwiches“).
- „something else down there and it's *bigger*“.
- Freddie und Sunny: Zählen, Wettschwimmen am nächsten Morgen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~649 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `isle_freddie` — 36-stern-b.js:1653 · ~649 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `freddie_held_jacket` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie › Option „"I'm Rowan. I can hold your jacket, …]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `freddie_jumped` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `freddie_swim_in` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie › Option „"I'm in. Slowly."“]
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `sunny_cove` (Tag 22–25, „Driftwood Cove: Baylee schwimmt, zweite Tauchstunde“); +9
- `met_sunny` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn !met_sunny]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sunny]; +5

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht isle_freddie_done]
  - „Hold out your hand.“ → Affection freddie +2 (Held the crab)
  - „"What is it first?"“
  - „"Could you just show me? I'd hate to drop it."“ → Affection freddie -1 (Wouldn't hold the crab)
  - „"Is it alive?"“
- Auswahl [wenn nicht isle_freddie_done]
  - „"What does the crab do, as a card?"“ → Affection freddie +1 (Asked what the crab does)
  - „"Is the lifeguard on the beach bothering you?"“ (nur wenn met_sunny) → Rowan erfährt freddie_x_long_breath („She can float face down for about six minutes at a time, and stays under longer to keep S…“)
  - „"There's a girl on the beach with a towel who hasn't taken her eyes off you."“ (nur wenn !met_sunny) → Rowan erfährt freddie_x_long_breath („She can float face down for about six minutes at a time, and stays under longer to keep S…“)
- Auswahl [wenn nicht isle_freddie_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["ch…]
  - „Challenge Freddie to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the sea.“
- Auswahl [wenn isle_freddie_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" +…]
  - „Challenge Freddie to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the sea.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- freddie erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht isle_freddie_done › wenn !met_freddie
- Rowan erfährt freddie_x_winifred („Her full name is Winifred Camara, and she answers to anything but Winifred.“), freddie_x_spectral_suite („She lives in Spectral Tower, in a suite of her own: the first room she has ever had to he…“), freddie_x_game_design („She studies Game Design and means to draw every creature in the sea as a card.“) — wenn nicht isle_freddie_done › wenn !met_freddie
- lernt freddie kennen (Freddie Camara) — wenn nicht isle_freddie_done › wenn !met_freddie
- Notiz freddie: „Game Design student. Means to draw every creature in the sea as a card.“ — wenn nicht isle_freddie_done › wenn !met_freddie
- Rowan erfährt freddie_x_hermit_crab („She has befriended a hermit crab who lives under Bungalow 4.“) — wenn nicht isle_freddie_done
- Rowan erfährt freddie_x_spectral_suite („She lives in Spectral Tower, in a suite of her own: the first room she has ever had to he…“) — wenn nicht isle_freddie_done
- Notiz freddie: „Lives in Spectral Tower but swims behind the Commons row, because the tower pool has corn…“ — wenn nicht isle_freddie_done
- Rowan erfährt freddie_x_reg_401 („After her jump, Captain Abel gave her a talking-to about Regulation 401.“) — wenn nicht isle_freddie_done › wenn freddie_jumped
- Rowan erfährt freddie_x_swim_island („She means to swim round the whole island in her first week, and then round the other way.“) — wenn nicht isle_freddie_done › wenn freddie_swim_in
- +isle_freddie_done — wenn nicht isle_freddie_done

**Figuren (Anzahl Redezeilen):** freddie (26)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
