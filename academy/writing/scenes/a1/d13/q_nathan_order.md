---
id: q_nathan_order
title: The Evidence III – Das Heft lesbar machen
day: 13-25
time: "19:00"
block: Abend
strand: side
duty: skippable
thread: quest-nathan
covers: [q_nathan_order]
status: neu
---

# The Evidence III – Das Heft lesbar machen

## Kurzfassung
Rowan liest Nathan seine eigenen Seiten vor und schreibt sie neu: eine Zeile je Karte, Großbuchstaben, Farben statt Wörter. Nathan nimmt an oder wirft um. Schwache Zeilen kommen auf den Tisch, darunter seine eigenen Rares. Zum ersten Mal liest Nathan sein Heft selbst schnell; ab Stufe Friend sagt er den einen leisen Satz über die Schule. Dann wählen sie, wohin der Beweis geht: Tavita, Bex' Sendung oder Brant selbst nach der Charter.

## Festgelegt
- Auslöser: Option „Let's sit down and put it in order“ bei Nathan (ab zwei Spuren) oder von selbst am Vorabend des Freitags oder später abends in den Commons. Stufe 2.
- Ordnung: „one line a card“ (Nathan: „Boring is what Tavita likes“), Großbuchstaben („Capitals stay where you put them“), Farben: rot = Terraces, blau = Freitage, grün = „NECK“ (Eds Zeile).
- Hat Rowan keine Karten-Spur gebracht (weder Trixie noch Ed, Tomi oder ein berichtigter Sammy), trägt Nathan Tomis Freitagsseite selbst ein: Er hat sie gesehen („I'm the witness.“, `q_nathan_thin`). So hat jeder Fall mindestens eine Karte.
- Sammys Zeile: berichtigt → „Keep the card. Lose the name.“ (Nathan schreibt SOMEBODY über SAMMY, Sammy bekommt seine Rare zurück, Nathan +1) oder „Leave him out. He asked.“ (Nathan schwärzt sie, „SECRET“; die Karte bleibt bei Brant); unberichtigt steht sie als „THE DARK“ und ist schwach.
- Nathans Rares: Spricht Rowan an, dass Nathan „deal“ zuerst gesagt hat, streicht Nathan die Zeile selbst, lesbar („so people can see I was HONEST“; `nathan_x_crossed_own_rares`, +2). Sonst bleibt sie schwach stehen.
- Gideon: raus (Nathan will ein eigenes kleines Heft) oder rein. Hat Rowan Gideon Diskretion versprochen und schreibt ihn doch hinein: `q_nathan_gid_broke`.
- `q_nathan_read_fast`, Fakt `nathan_x_reads_fast`: Er liest die Seite zum ersten Mal schnell („usually it's like wading“).
- Ab Stufe Friend und Tag 15: der leise Satz („At school they said I was stupid … till I was fourteen and somebody worked out it was the letters.“), Rowan lernt `nathan_8`. Antwort „You're not.“ oder still nicken (beide +2).
- Weg (`vars.q_nathan_route`, Tag der Wahl `vars.q_nathan_route_day`): `tavita` (Nathan gibt Rowan das Heft, „He listens to you“), `bex` (Nathan hat jede Folge gehört und das Studio bisher nur durch die Scheibe gesehen), `charter` (Rowan spielt: `q_nathan_rowan_plays`, oder Nathan mit seinen drei „lucky“ Rares, Rowan auf der Bank: `q_nathan_nathan_plays`).

## Ton
Die stillste Szene der Quest. Nathan sitzt auf seinen Händen; Rowan liest, Nathan kennt jedes Wort vorher und wartet trotzdem.

## Offene Fäden
- Die drei Wege (q_nathan_ways).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1368 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_nathan_order` — 71-q-nathan.js:387 · ~1368 Wörter

**Auslöser:**
- Ereignis `ev_q_nathan_order` → `q_nathan_order` 19:00–23:00, wiederholbar
- aufgerufen von `q_nathan_check` in `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_nathan_gid_promise` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) [Option „"It stays out of Nathan's notebook. You have my word."“]
- `q_nathan_hedda_signed` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) [Option „Sign it, properly.“]

**Entscheidungen des Spielers:**
- Auswahl
  - „"One line for each card. Whose, what, where, which day."“ → Affection nathan +1 (Made it one line a card)
  - „"One page for each person who lost something."“
  - „"Keep the arrows. They're working for you."“
- Auswahl
  - „"Colors instead of words. Red for the Terraces, blue for Fridays."“ → Affection nathan +1 (Colors instead of words)
  - „"Just capitals. Nice and plain."“
- Auswahl [wenn f.every(g => g(s))]
  - „"Keep the card. Lose the name."“ → casebook sammy; Affection nathan +1 (Kept the card and lost the name)
  - „"Leave him out. He asked."“ → casebook sammy
- Auswahl
  - „"Nathan. You said 'deal' first. Everyone saw that too."“ (nur wenn !!(s.scenesDone || {})[id]) → casebook rares; Rowan erfährt nathan_x_crossed_own_rares („He crossed his own two Rares out of the case himself, because he had said 'deal' first: a…“); Affection nathan +2 (Made me honest about my own line)
  - „"You were playing for Mikoto's card. Write that."“ (nur wenn !!(s.scenesDone || {})[id]) → casebook rares; Rowan erfährt nathan_x_crossed_own_rares („He crossed his own two Rares out of the case himself, because he had said 'deal' first: a…“); Affection nathan +2 (Remembered who I was playing for)
  - „"How did he get yours, exactly?"“ (nur wenn !f(s)) → casebook rares; Rowan erfährt nathan_x_crossed_own_rares („He crossed his own two Rares out of the case himself, because he had said 'deal' first: a…“); Affection nathan +2 (Made me honest about my own line)
  - „Say nothing. It's his line.“ → casebook rares
- Auswahl [wenn CB.has(s, k)]
  - „"Leave Gideon out. He's not who took the cards."“ → casebook gideon
  - „"Put him in. It's true."“ → casebook gideon
- Auswahl [wenn f.every(g => g(s))]
  - „"You're not."“ → Affection nathan +2 (Said I'm not)
  - „Don't make a face. Just nod.“ → Affection nathan +2 (Didn't make the face)
- Auswahl [Option „"Brant himself. Under the Charter."“]
  - „"Let me play him. You read the names."“ → +q_nathan_rowan_plays; Affection nathan +1 (Offered to play Brant for us)
  - „"Your case. Your challenge. I'll be on the bench."“ → +q_nathan_nathan_plays; Affection nathan +1 (Let it be my challenge)
- Auswahl
  - „"Tavita. The proper way. Rules, council, slips."“ → set q_nathan_route
  - „"Bex. The Top Deck. You read it out yourself."“ → set q_nathan_route
  - „"Brant himself. Under the Charter."“ → set q_nathan_route

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_nathan_page_lost — wenn s.day > V(s, "q_nathan_due") || (s.day === V(s, "q_nathan_due") && s.minutes >= 840)
- casebook order
- +q_nathan_thin — wenn !CB.has(s, "moth") && !CB.has(s, "ed") && !CB.has(s, "tomi") && !(CB.has(s, "sammy") && CB.fixed(s, "sam…
- casebook tomi — wenn !!(s.flags || {})[k]
- casebook sammy — wenn nicht f.every(g => g(s)) › wenn CB.has(s, k)
- +q_nathan_read_fast
- Rowan erfährt nathan_x_reads_fast („Since Rowan read him his own notebook aloud and they reordered it (one line a card, capit…“)
- Rowan erfährt nathan_8 („He was told all through school that he was stupid and decided that being honest was the o…“) — wenn f.every(g => g(s))
- set q_nathan_route_day
- Notiz nathan: „Rowan read him his own notebook and they put it in order: one line a card, capitals, colo…“

**Figuren (Anzahl Redezeilen):** nathan (36)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_nathan_gid_broke` → `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
- `q_nathan_rowan_plays` → Logik in 71-q-livvie.js
- `q_nathan_nathan_plays` → `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“), Logik in 71-q-livvie.js
<!-- GEN:END -->
