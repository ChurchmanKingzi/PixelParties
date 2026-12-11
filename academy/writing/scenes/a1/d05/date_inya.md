---
id: date_inya
title: Das Date mit Inya
day: 5
time: "10:00"
block: Vormittag
strand: side
duty: branch
thread: romance
covers: [date_inya, date_dance_inya, date_after_inya]
status: ok
---

# Das Date mit Inya

## Kurzfassung
Inya holt Rowan ab, sobald die Freizeit beginnt, mit einer gerankten Liste für den ganzen Freitag: Tanzautomat in Coin-Op Cove, Möhren auf der Hafenmauer, Deck-Tuning auf ihren Stufen. Am Feuer macht sie aus dem Tanzen ein Spiel mit Punkten, und nach der Glut streiten sie auf der Planke über Sterne, bis einer von beiden aufhört zu reden.

## Festgelegt
- Nur mit `romance_route` = inya (`mixer_date_inya`). Ereignis Tag 5, 10:00–15:00, wo Rowan gerade ist; setzt `date_inya_met`. Tanz (`date_dance_inya`) aus `bf_dance`, Danach (`date_after_inya`) aus `bf_embers` über `date_after`.
- „Free time started four minutes ago. You've wasted four minutes. I've made a list.“ – „Friday is all of it, not just the fire.“ Rowan hat eine Stimme, Inya ein Veto; er darf den Snack wählen.
- Coin-Op Cove: Am Tanzautomaten steht oben anonym „???: 99,980“; laut Kassenmann „somebody quiet on Saturdays“. Inya schafft 97.000. Rowan spielt ehrlich (41.000), tritt gegen sie an und verliert um 300 Punkte, oder lässt sie gewinnen (−1; sie merkt es immer: `inya_dislike_1`; kennt Rowan das schon, „You *know* I hate that … On a date.“).
- Hafenmauer: Möhren aus der Markttüte, Beine über dem Wasser; kennt Rowan `inya_5` (tiefes Wasser), sitzt sie weit weg von der Kante und er fragt nicht. Kaninchenzähne wachsen drei Millimeter pro Woche. Mit `inya_cocoa_owed` kauft Rowan die geschuldeten Kakaos, Inya hakt es ab (Flag wird entfernt); mit `tod_inya_draw` ohne Schuld kauft jeder seinen, Inya zahlt zuerst. Kaninchen nach Fähren-Kanon: neun Tiere, Colonel ist das große; fragt Rowan nach Namen, nennt sie die Lops Biscuit und Mortimer und den Zwerg Admiral Fluff, der über Colonel steht (+2, `inya_x_colonel`). Kennt Rowan Colonel schon, fragt er „Who else is there at home, besides Colonel?“ („You remembered Colonel.“).
- Stufen von Bungalow 3: Deck „Hop & Pop“; eine Karte bleibt nur, wenn Rowan sie ihr nicht ausreden kann – er redet ihr eine aus. Dann ein Nickerchen („Professionals nap before a tournament“) und „Six o'clock. The pit. We carry the biggest log.“
- Tanz: eine Punktewertung (ein Punkt pro Lied ohne Tritt, minus eins pro Entschuldigung); Ergebnis „Seven points … a good score“. Mit einem Flag erzählt Nathan vom „Arcade-Geist“, Inya will Samstag Revanche mit Rowan als Zeugen. Rowan dreht sie (mint-grüne Haare überall) oder lässt sie führen.
- Danach: Inya sitzt mit Kapuze auf der Planke (sechs Siege, dann Gideon). Rowan neckt („Six is good“), rät zur Revanche (+2) oder setzt sich schweigend dazu. Streit über den hellsten Stern („Planes are stars with jobs“): Kuss mitten im Argument → `date_kiss_inya` („Do it again, so I can check.“; mit `tod_inya_tomorrow` „That was the tomorrow. Two days late.“, mit `tod_kissed_inya` „The fire one's in the notebook. This one goes under it.“), Rowan lässt sie gewinnen, oder sie schläft an seiner Schulter ein. Er bringt sie zu Bungalow 3: „That was a good date. I'm writing that down too.“

## Ton
Schnell, kompetitiv, verlegen-zärtlich; Inya führt durch jede Minute, Zuneigung zeigt sich als Regelwerk.

## Offene Fäden
- Wer hinter „???: 99,980“ steckt.
- Inyas Revanche am Samstag (die ganze Liste, Gideon).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1259 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `date_inya` — 52b-mixer-dance.js:59 · ~755 Wörter
- `date_dance_inya` — 52b-mixer-dance.js:309 · ~175 Wörter
- `date_after_inya` — 52b-mixer-dance.js:423 · ~329 Wörter

**Auslöser:**
- Ereignis `date_inya` → `date_inya`, Tag 5 10:00–15:00
- aufgerufen von `bf_dance` in `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- aufgerufen von `date_after` in `date_after` (Tag 5, „Nach dem Feuer mit dem Date (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `inya_cocoa_owed` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"Pass. You win. I'll buy the cocoa."“]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]
- `tod_inya_draw` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]
- weiß `inya_5` („She is afraid of deep water and has never told the pool crowd why she…“) ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past…]; `mn_inya` (Tag 11, „Neben Inya im Kino“) [wenn AF(s, "inya") >= 5 › wenn nicht KNOWS(s, "inya_5")]
- weiß `inya_dislike_1` („Being let win, or 'going easy'“) ← `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“) [wenn !(!met_inya) › wenn !(flag_inya_played)]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn !inya_after_said › wenn nicht ferry_inya_won …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [Option „"Bunnies? I'll have to go easy on them. It feels mean, hittin…]; +7
- weiß `inya_x_colonel` („She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pou…“) ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn !(chat_inya_1 && chat_inya_2 && chat_inya_3 && chat_inya_x && (d…]; `q_inya_dusk` (Tag 10–70, „Under the Bunk III – Die Fütterungen in der Dämmerung“) [über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k › Opt…]; Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Rabbits really turn nine…]; Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Which one's your favorit…]
- `tod_inya_tomorrow` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]
- `tod_kissed_inya` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › Option „Ask Inya, across the fire, if she wants to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]

**Entscheidungen des Spielers:**
- `date_inya` Auswahl
  - „"What's number one?"“
  - „"Do I get a say in the list?"“ → Affection inya +1 (Teased me back)
- `date_inya` Auswahl
  - „Play properly, and lose by a mile.“ → Affection inya +1 (Lost honestly)
  - „Challenge her: one round, head to head.“ → Affection inya +2 (Didn't go easy)
  - „Challenge her, and let her win the last chorus.“ → Notiz inya: „Can tell at once when somebody lets her win, and hates it.“; Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“); Affection inya -1 (Let me win)
- `date_inya` Auswahl
  - „"What are your rabbits called?"“ (nur wenn !KNOWS(s, "inya_x_colonel")) → Rowan erfährt inya_x_colonel („She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pound Giant who sits on…“); Notiz inya: „Among her nine rabbits: Colonel, the lops Biscuit and Mortimer, and the dwarf Admiral Flu…“; Affection inya +2 (Asked the…
  - „"Who else is there at home, besides Colonel?"“ (nur wenn KNOWS(s, "inya_x_colonel")) → Notiz inya: „Among her nine rabbits: Colonel, the lops Biscuit and Mortimer, and the dwarf Admiral Flu…“; Affection inya +2 (Remembered Colonel)
  - „"Do you ever not compete?"“
- `date_dance_inya` Auswahl
  - „Spin her.“ → Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“); Affection inya +1 (Spun me)
  - „Let her lead, and keep up.“
- `date_after_inya` Auswahl
  - „"Six is good."“ → Affection inya +1 (Teased me back)
  - „"He beat you honestly. Rematch him."“ → Rowan erfährt inya_like_1 („Being beaten honestly, and rematched immediately“); Affection inya +2 (Talked rematch, not comfort)
  - „Sit down beside her and say nothing.“ → Affection inya +1 (Sat with me)
- `date_after_inya` Auswahl
  - „Kiss her, mid-argument.“ → +date_kiss_inya; Notiz inya: „Kissed Rowan back mid-argument on the plank after the mixer, then demanded another 'so sh…“; Affection inya +2 (Didn't wait for the point to end)
  - „Let her win the argument.“
  - „Keep arguing until she falls asleep on your shoulder.“ → Affection inya +1 (Let me fall asleep there)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +date_inya_met (`date_inya`)
- Rowan erfährt rowan_x_mixer_date („He went to the Bonfire Mixer with a date who had asked him herself.“) (`date_inya`)
- −inya_cocoa_owed — wenn !!(s.flags || {})[k] (`date_inya`)
- Notiz inya: „Tuned her deck with Rowan on her bungalow steps before the mixer: a card stays only if he…“ (`date_inya`)
- Notiz inya: „Spent the Friday before the mixer working through her ranked list with Rowan: the dance m…“ (`date_inya`)
- Notiz inya: „Turned dancing at the mixer into a game with points: seven, 'a good score'.“ (`date_dance_inya`)
- Notiz inya: „After the mixer: 'That was a good date. I'm writing that down too.'“ (`date_after_inya`)

**Figuren (Anzahl Redezeilen):** inya (35)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `inya_x_colonel` („She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pou…“) → `q_inya_dusk` (Tag 10–70, „Under the Bunk III – Die Fütterungen in der Dämmerung“), Freetime inya
<!-- GEN:END -->
