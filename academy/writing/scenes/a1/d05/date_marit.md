---
id: date_marit
title: Das Date mit Marit
day: 5
time: "14:30"
block: Nachmittag
strand: side
duty: branch
thread: romance
covers: [date_marit, date_dance_marit, date_after_marit]
status: ok
---

# Das Date mit Marit

## Kurzfassung
Marit holt Rowan zur Probe ins leere Little Theater: Ihr gemeinsamer Auftritt die Düne hinunter wird elfmal geprobt, Rowan bekommt eine Zeile. Beim ersten Tanz am Feuer reißt Jessicas Saite, und die plötzliche Stille erschreckt Marit. Nach der Glut inszeniert sie einen Bühnenkuss – und vergisst beim zweiten, ihn zu kommentieren.

## Festgelegt
- Nur mit `romance_route` = marit. Ereignis Tag 5, 14:30–17:30, wo Rowan gerade ist; setzt `date_marit_met`. Fortsetzung in `date_marit_dune`, Tanz (`date_dance_marit`) aus `bf_dance`, Danach (`date_after_marit`) aus `bf_embers`.
- Probe: „An entrance is ninety percent rehearsal and ten percent wind!“ Plan: Viertel nach sieben oben auf der großen Düne, Marit mit Laterne vorn, Rowan einen Schritt dahinter links, nicht auf die Füße sehen. Rowans Zeile nach „Behold, the Commons fire!“: `vars.marit_line` 1 „And it was GOOD.“, 2 „We brought marshmallows.“, 3 eine (schlechte) Verbeugung.
- Stille im Theater, Marit redet zu schnell weiter. Wahl: „What are you like when nobody's watching?“ – „…Quieter. I make tea and I talk to it. Don't tell anybody.“ (+2; nur ohne `marit_8`). Kennt Rowan `marit_8` (auf der Marit-Route immer, aus Truth or Dare): „You said you're quiet when nobody's watching. What do you do?“ – „Slander! I was clearly *in character*“, dann Tee, „It doesn't answer, which is restful.“; Stühle stapeln („Nobody stays to stack the chairs.“) oder „Again. From the top.“
- Tanz: Marit kündigt den ersten Tanz laut an, Cas kommentiert. Jessicas E-Saite reißt, Ed stoppt; Marit erstarrt (die Stille macht ihr Angst). Weitertanzen in der Stille → `date_marit_quiet` (+3, „…Thank you“, nicht im Skript; ihr Gesicht ist das von Ashtons Schweigeminute an Fionas Feuer); summen (+2, die halbe Bucht summt mit) oder Ed zurufen (ihre Finger bleiben kalt). Jessica hat die neue Saite in unter einer Minute drauf.
- Danach: Rare Hall geht ohne sie; „Act Three. The embers.“ – Bühnenkuss mit Umhang und Pose. Zweiter Kuss ohne Skript → `date_kiss_marit` („That one wasn't for the back row.“, +3; mit `tod_kissed_marit` „Neither was the one at the fire. I've stopped pretending it was.“), oder ihre Hand nehmen und die Stille zulassen („It's not so bad. With somebody.“). Rowan bringt sie zu Rare Hall, sie verbeugt sich an der Tür, klein und echt.

## Ton
Theatralisch laut mit einem leisen, verletzlichen Kern; das Date kreist um Marits Angst vor der Stille.

## Offene Fäden
- Marits stille Seite (Tee, mit dem sie redet) als späterer Faden.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~878 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `date_marit` — 52b-mixer-dance.js:140 · ~419 Wörter
- `date_dance_marit` — 52b-mixer-dance.js:345 · ~233 Wörter
- `date_after_marit` — 52b-mixer-dance.js:501 · ~226 Wörter

**Auslöser:**
- Ereignis `date_marit` → `date_marit`, Tag 5 14:30–17:30
- aufgerufen von `bf_dance` in `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- aufgerufen von `date_after` in `date_after` (Tag 5, „Nach dem Feuer mit dem Date (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `marit_8` („Offstage and alone, she is very quiet and a little afraid that nobody…“) ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_ma…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let …]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Marit.“ › wenn !tod_asked_marit && !tod_dared_marit › …]
- `tod_kissed_marit` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let …]

**Entscheidungen des Spielers:**
- `date_marit` Auswahl
  - „"And it was GOOD."“ → $marit_line = 1
  - „"We brought marshmallows."“ → $marit_line = 2
  - „Say nothing. Just bow.“ → $marit_line = 3
- `date_marit` Auswahl
  - „"What are you like when nobody's watching?"“ (nur wenn !KNOWS(s, "marit_8")) → Notiz marit: „Admitted, in her ordinary voice, that when nobody is watching she is quieter, and talks t…“; Affection marit +2 (Asked gently, and waited)
  - „"You said you're quiet when nobody's watching. What do you do?"“ (nur wenn KNOWS(s, "marit_8")) → Notiz marit: „When nobody is watching she makes tea and talks to it: 'It doesn't answer, which is restf…“; Affection marit +2 (Remembered, and asked gently)
  - „Help her stack the chairs.“ → Affection marit +1 (Stayed to stack chairs)
  - „"Again. From the top."“ → Affection marit +1 (Played along, fully)
- `date_dance_marit` Auswahl
  - „Keep dancing, in the quiet.“ → +date_marit_quiet; Affection marit +3 (Kept dancing in the quiet)
  - „Hum the tune until the music comes back.“ → Affection marit +2 (Filled the quiet with me)
  - „Shout for Ed to keep playing.“
- `date_after_marit` Auswahl
  - „Kiss her again, without a script.“ → +date_kiss_marit; Notiz marit: „Staged a kiss at the embers after the mixer; the second one, unstaged, she forgot to narr…“; Affection marit +3 (The second kiss)
  - „Take her hand, and let it be quiet.“ → Affection marit +2 (Sat in the quiet with me)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +date_marit_met (`date_marit`)
- Rowan erfährt rowan_x_mixer_date („He went to the Bonfire Mixer with a date who had asked him herself.“) (`date_marit`)
- Notiz marit: „Rehearsed her mixer entrance with Rowan in the empty Little Theater: top of the dune, qua…“ (`date_marit`)
- Notiz marit: „Froze for a second when the music stopped during her first dance at the mixer: the quiet …“ (`date_dance_marit`)

**Figuren (Anzahl Redezeilen):** marit (23), cas (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `date_marit_met` → `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“), `date_marit_dune` (Tag 5, „Der Auftritt auf der Düne“)
- `date_kiss_marit` → `marit_matinee` (Tag 21, „Die Matinee“)
<!-- GEN:END -->
