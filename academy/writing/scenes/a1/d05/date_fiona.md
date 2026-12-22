---
id: date_fiona
title: Das Date mit Fiona
day: 5
time: "18:50"
block: Bonfire Mixer
strand: side
duty: branch
thread: romance
covers: [date_fiona, date_dance_fiona, date_after_fiona]
status: ok
---

# Das Date mit Fiona

## Kurzfassung
Fiona erscheint pünktlich zur Dämmerung, steckt Rowan eine getrocknete Rose an den Kragen und kündigt „a long plan“ an. Am Feuer tanzt sie mit ihm einen langsamen Walzer, wie man ihn in Hollowcliff nach Beerdigungen tanzt, und lacht beim Dip in ihrer echten Stimme. Danach führt sie ihn über den Klippenpfad zum Mulligan Point Light, bis um Mitternacht die Glocke schlägt.

## Festgelegt
- Nur mit `romance_route` = fiona. Ereignis Tag 5, 18:50–19:45, wo Rowan gerade ist; setzt `date_fiona_met`, bringt ihn zur Bonfire Pit (`bf_attended`). Tanz (`date_dance_fiona`) aus `bf_dance`, Danach (`date_after_fiona`) aus `bf_embers`.
- „Dusk. My hour … It is now indecently decent.“ Getrocknete Rose „the color of old wine“: „It died beautifully.“ Der lange Plan geht „Until the bell“. Rowan: „I'm yours until you say otherwise.“ (Fiona: „In my family that is how contracts begin.“, +1) oder „How long a plan?“.
- Tanz: Fiona bittet Jessica um „Something slow, in three-four. If possible about death.“ Tobias erkennt Chopin (für Geige arrangiert). „At home we dance after the funerals … to show the dead that it can still be done.“ Rowan tritt zweimal auf ihren Saum; beim Dip lacht sie eine Oktave höher, als Rückbezug auf ihr Lachen am eigenen Feuer um Mitternacht. Schweigen → `date_fiona_laugh` (+3); „Do that again“ → zweites Lachen, „A sepulchral cough“ (+2). Sammy schaut zu und merkt sich den Schritt (mit `tod_kissed_fiona`: er schaut wieder zu wie beim Handkuss am Feuer und hat diesmal das Notizbuch draußen).
- Danach über den Klippenpfad: „Tell me about the family business. Properly.“ – Firmenname und Beruf (`fiona_5`) wiederholt sie nicht mehr; Großmutter und Mutter haben je die halbe Stadt aufgebahrt; mit `fiona_funeral_home` „You asked about my mother's trade on the first day … Nobody asks twice.“, sonst „Nobody asks past the first question.“ (+2) – oder nach der Geistergeschichte („The bell was. The rest was craft.“). Mit `tod_fiona_secret` dazu der Leuchtturm als „only a candle with ambition“.
- Mulligan Point Light: Strahl alle elf Sekunden, eine Stunde auf warmen Felsen (Seenebel vs. „sea fret“, unter welchem Stern sie begraben sein will). Um Mitternacht schlägt unten auf der Landspitze einmal eine Glocke ohne Nebel: „Now the plan is finished. And I am still here, which was not in it.“ Kuss → `date_kiss_fiona` (ihr echtes Lachen darf bleiben; mit `tod_kissed_fiona` „Not the hand, this time. Also correctly done.“), oder Rowans Jacke („a poor trade … I accept it“).
- Maisie (engste Person, nur Alltag): Vor dem Tanz hängt sie an der Bonfire Pit Lichterketten in eine Palme („Me overalls are like a colander“ – Fiona hat die Rosennadel an ihr geprobt: „Maisie was the rehearsal. She fidgets. You do not.“), dann Abgang. Bei Bungalow 4 wartet sie im Morgenmantel unter der Verandalampe („I weren't waiting up, love. Lamp were flickering.“ – „It was not flickering.“), geht hinein, Tür einen Zoll offen. Mit `date_fiona_laugh` danach: Flüstern „Well?“ – „Go to sleep, Maisie.“
- Gegen eins bringt Rowan sie zu Bungalow 4: „Sleep. I shall know if you don't.“ Danach direkt `sleep` (als einziges Date geht es über Mitternacht).

## Ton
Gotische Romantik mit trockenem Witz; langsam, feierlich, nachtschwarz. Fionas echte Stimme ist der rote Faden.

## Offene Fäden
- Die Glocke am Mulligan Point, die ohne Nebel läutet.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1048 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `date_fiona` — 52b-mixer-dance.js:275 · ~235 Wörter
- `date_dance_fiona` — 52b-mixer-dance.js:385 · ~263 Wörter
- `date_after_fiona` — 52b-mixer-dance.js:542 · ~550 Wörter

**Auslöser:**
- Ereignis `date_fiona` → `date_fiona`, Tag 5 18:50–19:45
- aufgerufen von `bf_dance` in `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- aufgerufen von `date_after` in `date_after` (Tag 5, „Nach dem Feuer mit dem Date (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `tod_kissed_fiona` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Cross the circle and kiss the back of Fion…]
- `fiona_funeral_home` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › Option „"That is a very good pin, Fiona. Where di…]
- `tod_fiona_secret` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)

**Entscheidungen des Spielers:**
- `date_fiona` Auswahl
  - „"I'm yours until you say otherwise."“ → Affection fiona +1 (Said yes to the long plan)
  - „"How long a plan?"“
- `date_dance_fiona` Auswahl
  - „Say nothing about it.“ → +date_fiona_laugh; Rowan erfährt fiona_like_6 („Being caught laughing and not teased for it“); Affection fiona +3 (Caught my laugh and kept it)
  - „"Do that again."“ → Affection fiona +2 (Made me laugh twice)
- `date_after_fiona` Auswahl
  - „"Tell me about the family business. Properly."“ → Notiz fiona: „The family business is three generations of women in Hollowcliff; her grandmother laid ou…“; Affection fiona +2 (Asked about the trade, properly)
  - „"Was the ghost story true?"“ → Affection fiona +1 (Asked about the story)
- `date_after_fiona` Auswahl
  - „Kiss her.“ → +date_kiss_fiona; Notiz fiona: „Kissed Rowan under Mulligan Point Light after the bell, and let her real laugh stay after…“; Affection fiona +2 (Under the light)
  - „Give her your jacket.“ → Affection fiona +2 (Gave me his jacket)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +date_fiona_met (`date_fiona`)
- Rowan erfährt rowan_x_mixer_date („He went to the Bonfire Mixer with a date who had asked him herself.“) (`date_fiona`)
- Notiz fiona: „Came for Rowan at dusk on mixer night, not a minute before, with a dried rose for his col…“ (`date_fiona`)
- Notiz fiona: „Waltzed with Rowan at the mixer, the way they dance after funerals at Hollowcliff; laughe…“ (`date_dance_fiona`)
- Notiz fiona: „Kept Rowan out until long past one on mixer night: the cliff path, the lighthouse, 'until…“ (`date_after_fiona`)

**Figuren (Anzahl Redezeilen):** fiona (21), maisie (3), jessica (1), tobias (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `date_fiona_laugh` → `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- `date_kiss_fiona` → `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), `fiona_porch_supper` (Tag 18–23, „Abendessen auf der Veranda“), `mn_fiona` (Tag 11, „Neben Fiona im Kino“)
<!-- GEN:END -->
