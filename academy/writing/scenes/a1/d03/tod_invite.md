---
id: tod_invite
title: Fionas Einladung zu Truth or Dare
day: 3
time: "07:00"
block: Morgen
strand: side
duty: branch
thread: truth-or-dare
covers: [tod_invite]
status: ok
---

# Fionas Einladung zu Truth or Dare

## Kurzfassung
Fiona verteilt unter dem schwarzen Schirm schwarz geränderte Einladungen auf der Bungalow-Reihe und bringt Rowan seine an die Stufen von Bungalow 7, wo Baylee einen Stuhl repariert. Branden will auch eine und wird freundlich, aber fest abgewiesen; Baylee übernimmt ihn für den Abend. Rowan sagt zu oder will „nur zusehen“.

## Festgelegt
- Termin: Tag 3 (`vars.tod_day` = 3, gesetzt von `tod_invite_hook`), morgens 07:00–08:25 vor Bungalow 7 (Ereignis `pp_tod_invite` und Figuren Fiona/Branden/Baylee), sonst nachmittags 16:45–18:00 nur über die Figuren (vorher ist Fiona bei `sf_shadow` auf dem Quad). Morgen- und Nachmittagstext unterscheiden sich nur im Eingangsbild („Early morning“ / „Late afternoon“) und in Baylees Schlusszeilen („One hand. Then breakfast. Then lectures.“ nur morgens). Wer beide Fenster verpasst, bekommt die Ersatzszene `tod_invite_found`.
- Einladungstext wörtlich: *Miss F. Blackwood requests the pleasure of your company at the Bonfire Pit, ten o'clock tonight, for Truth or Dare, at which the darkest secrets of everyone on this island will be uncovered.* Darunter: *Candor required. Refusals honored. Adults only. Bring something to sit on. Leave at home anything you could not bear to be asked.*
- Kennt Rowan Fiona noch nicht (`tod_fiona_new`), stellt sie sich als „Fiona Blackwood. Bungalow four.“ vor und charakterisiert Bungalow 7 (Baylee: „Fair.“). Praktisch tot, weil `met_fiona` schon aus dem Pflicht-`welcome_supper` kommt.
- Mit `fiona_funeral_home`: Das Briefpapier stammt aus dem Bestattungsgeschäft, die Mutter schickt es „by the ream“.
- Erste Wahl (Geschmack, ohne Flag): Bei „That's ambitious“ erzählt Fiona von unsignierten Blumen aus den Tower-Pflanzkübeln an der Veranda von Bungalow 4 (Erde noch an den Stielen); Rowan, Baylee und Branden wissen davon (`fiona_x_porch_flowers`). Die anderen Antworten erklären die Regel „leave the key at home“ bzw. „played by adults, beside a fire, with a bottle“.
- Branden (zehn, „Ten and three QUARTERS“) wird abgewiesen: „come back in seven years and one quarter“; Fiona gibt zu, dass man ihr das auch gesagt hat und sie es gehasst hat. Georgie hat schon über eine Freundin gefragt und eine Absage als Brief bekommen („the best letter I have written this week“). Branden kennt danach Baylee als „slow“ Kartenspieler.
- Baylee (steht um halb fünf auf) spielt den frühen Abend mit Branden Karten und bringt ihn bis neun in den Tower; Fiona „owes him a candle“, Baylee: „Asleep by then.“ Das wird in `tod_night` eingelöst.
- Flags: `tod_invited`, `tod_accepted` (beide Antworten), bei „I'll come and watch“ zusätzlich `tod_maybe`. Eine Absage gibt es seit der Pflichtregel nicht mehr (`tod_declined`/`tod_skipped` werden nirgends gesetzt).

## Ton
Gotisch-förmlich und trocken komisch: Fiona setzt jede Silbe wie eine Kerze, Branden sprengt die Würde, Baylee antwortet einsilbig. Unter dem Spaß ein kurzer weicher Moment, als Fiona sich zu Brandens Höhe herunterlässt.

## Offene Fäden
- Wer die Blumen an Bungalow 4 bringt, bleibt offen (in `tod_night` passt Tobias auffällig).
- Brandens „secret about a bucket“ wird nicht erzählt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1066 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tod_invite` — 42-truth-or-dare.js:151 · ~1066 Wörter

**Auslöser:**
- aufgerufen von `tod_invite_hook` in `tod_invite_hook` (Tag 3, „Einladung zu Truth or Dare (Auslöser)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `fiona_funeral_home` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › Option „"That is a very good pin, Fiona. Where di…]
- `met_branden` ← `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht met_branden]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht isle_branden_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl_enc_branden]; +3
- `met_fiona` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]; +5
- `met_georgie` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht isle_georgie_done]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn nicht pg_from_pippa]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [wenn pg_from_pippa]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +4

**Entscheidungen des Spielers:**
- Auswahl
  - „"'The darkest secrets of everyone on this island.' That's ambitious."“ → rowan, baylee, branden bezeugen fiona_x_porch_flowers („Somebody keeps leaving unsigned flowers from the Tower planters on he…“); Notiz fiona: „Somebody has been leaving unsigned flowers from the Tower planters on bungalow four's por…“
  - „"'Anything you could not bear to be asked'?"“
  - „"Truth or Dare. Isn't that for sleepovers?"“
- Auswahl
  - „"I'll be there."“ → +tod_accepted
  - „"I'll come and watch. I'm not promising to play."“ → +tod_accepted; +tod_maybe

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +tod_fiona_new — wenn !met_fiona
- +tod_branden_new — wenn !met_branden
- +tod_invited
- Rowan erfährt fiona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Leona.“) — wenn tod_fiona_new
- lernt fiona kennen (Fiona Blackwood)
- Rowan erfährt fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“)
- fiona erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“)
- Rowan erfährt fiona_x_mother_stationery („Her mother sends her the funeral home's black-edged stationery by the ream.“) — wenn fiona_funeral_home
- Notiz fiona: „Her invitations are written on her mother's funeral-home stationery, which her mother sen…“ — wenn fiona_funeral_home
- lernt branden kennen (Branden Sunflower)
- rowan, baylee bezeugen branden_x_ten („He is ten years old.“)
- rowan, fiona, baylee bezeugen branden_dislike_5 („Being left out because he is small“)
- rowan, baylee, branden bezeugen georgie_x_fiona_letter („Fiona told her by wax-sealed letter, very nicely, that she could not …“)
- rowan, branden bezeugen baylee_1 („He gets up at half past four every morning because he never learned h…“)
- lernt baylee kennen (Baylee Halvorsen)
- rowan, branden, fiona bezeugen baylee_x_slow_player („He plays cards slowly and says so himself: 'Slow.'“)
- rowan, fiona, branden bezeugen baylee_2 („He fixes things around the Commons without being asked and gets embar…“)
- Haltung fiona→baylee +1 (Agreed to mind Branden for her evening)

**Figuren (Anzahl Redezeilen):** fiona (22), branden (9), baylee (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tod_invited` → `sleep` (täglich, „Schlafen und Aufwachen“), `tod_invite_hook` (Tag 3, „Einladung zu Truth or Dare (Auslöser)“), `tod_night_hook` (Tag 3, „Truth-or-Dare-Abend (Auslöser)“), Logik in 45-days.js, Logik in 93-talk-g4.js
<!-- GEN:END -->
