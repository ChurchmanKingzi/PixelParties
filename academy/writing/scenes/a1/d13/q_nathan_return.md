---
id: q_nathan_return
title: The Evidence V – Case closed
day: 13-25
time: "18:30"
block: Abend
strand: side
duty: skippable
thread: quest-nathan
covers: [q_nathan_return]
status: neu
---

# The Evidence V – Case closed

## Kurzfassung
Brant gibt die Karten zurück, eine nach der anderen, und Nathan liest zu jeder die Zeile aus dem Heft. Mit Mamas Satz im Ohr kann Rowan ihn bitten, es leise zu machen; dann spielt Brant zum ersten Mal nicht. Danach schreibt Nathan auf den Stufen von Bungalow 7 „CASE CLOSED. I WAS RIGHT.“ und trägt Rowan ganz hinten ins Heft ein: THE ONE WITNESS I TRUST.

## Festgelegt
- Ort: Row nach dem Abendessen (Tavita- und Bex-Weg, auch nach verlorener Charter oder wenn Nathan das Heft selbst zu Tavita brachte) oder direkt auf den Terraces nach dem Charter-Sieg. Der Auslöser greift überall in den Commons 17:30–23:00; ist Rowan im Bungalow, klopft Nathan („He's HERE. On the Row.“).
- Vorgelesen werden die stehenden Karten-Zeilen (höchstens zwei in der Szene): Trixie, Tomi, ein berichtigter Sammy nur als SOMEBODY, Ed („came back by itself, still counts“).
- Tavita-Weg: Tavita kommt mit der Laterne und Brant die Row herunter: „Nobody's going to make a song about it. Are they, Whisper.“ Bex-Weg: halb Commons auf den Veranden; Brant: „Heard I was on the radio.“
- Leise (nur mit `q_nathan_mama`; `q_nathan_quiet`): Nathan liest mit halber Stimme, niemand jubelt; Brants Witz bleibt stecken. Brant: „…Somebody took mine. Third week. Fourth-year. Nobody wrote it down either.“ (Rowan und Nathan lernen `brant_5`.) Er legt die Rares, die er Nathan fair abgewonnen hat, dazu und geht. Brant +2, Nathan +2.
- Laut (`q_nathan_loud`): Jubel je Zeile, Brant geht mit „Relax. It's a joke.“, niemand lacht. Brant −1.
- Nach dem Charter-Sieg: Revanche ohne Einsatz anbieten (`q_nathan_rematch`, Bibel brant_e2: „A rematch offered without mockery“, `brant_like_6`), Brant +2: „…Yeah. Sometime.“
- `STORY.casebook.returned` (Akt 2: Brants Tisch), Fakten `brant_x_returned_cards`, `nathan_x_case_closed`, `nathan_x_witness_trust`. `QUEST.finish("nathan")` gibt den Skill „Straight In“ (Andenken: Nathan's notebook); die Szene zeigt nur das Heft.
- Danach zeigen Tomis und Trixies Gesprächszeilen die Rückgabe (Binder ganz, „Sir Dusty's home!“), sofern ihre Zeile im Heft stand.

## Ton
Erleichterung mit Nathans Lautstärke; im leisen Fall ein kurzer, unbehaglicher Moment echter Stille bei Brant. Keine Vorahnung, kein Abschiedston (RULES 9).

## Offene Fäden
- Brants weiterer Weg im Akt 2 (Bibel: erreichbar, wenn ihn jemand fair schlägt und nicht demütigt) hängt am Visitor-Plot. Entschieden (Spielgestalter 18.12.2026): Sind die Erpressungen durch die Quest schon beendet, kommt der Streit mit dem Wirt trotzdem, nur umgekehrt (Brant stellt sich zwischen Wirt und Erstsemesterin); gewonnene und leise Fassung zählen als `brant_saved`. Bau mit Akt 2: OPEN O-137.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~644 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_nathan_return` — 71-q-nathan.js:726 · ~644 Wörter

**Auslöser:**
- Ereignis `ev_q_nathan_return` → `q_nathan_return` 18:30–23:00, wiederholbar
- aufgerufen von `q_nathan_charter` in `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_nathan_mama` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“)
- `q_nathan_won` ← `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“) [wenn nicht !!(s.flags || {})[k] › Sieg]; `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“) [wenn !!(s.flags || {})[k] › wenn !!(s.flags || {})[k]]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Nathan. Read it quietly. You don't have to win twice."“ (nur wenn !!(s.flags || {})[k]) → +q_nathan_quiet
  - „Let him read it out, as loud as he likes.“ → +q_nathan_loud
  - „Stand beside him and say nothing.“ → +q_nathan_loud
- Auswahl [wenn !!(s.flags || {})[k]]
  - „"Brant. Rematch sometime. No ante."“ → +q_nathan_rematch; Affection brant +2 (Offered a rematch without the mockery); Rowan erfährt brant_like_6 („A rematch offered without mockery“)
  - „Let him go.“
- Auswahl
  - „"Thanks, Nathan."“
  - „"You wrote it. I just read it."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt brant kennen (Brant Kessler)
- Affection brant -1 (Made a show of it) — wenn nicht !!(s.flags || {})[k]
- Rowan erfährt brant_5 („He was a Commons kid himself in first year and had his own cards taken.“) — wenn !!(s.flags || {})[k]
- nathan bezeugen brant_5 („He was a Commons kid himself in first year and had his own cards take…“) — wenn !!(s.flags || {})[k]
- Affection brant +2 (Didn't make me perform it) — wenn !!(s.flags || {})[k]
- Affection nathan +2 (Asked me to do it quiet) — wenn !!(s.flags || {})[k]
- casebook returned
- Rowan erfährt brant_x_returned_cards („He handed the Commons first-years' cards back one by one while Nathan read the owners' na…“)
- Rowan erfährt nathan_x_case_closed („His case closed when Brant handed the cards back one by one while Nathan read the owners'…“), nathan_x_witness_trust („At the very back of the evidence notebook, in block letters inside a box, he wrote Rowan'…“)
- nathan bezeugen nathan_x_case_closed („His case closed when Brant handed the cards back one by one while Nat…“)
- Affection nathan +2 (Closed the case with me)
- Notiz nathan: „Case closed: Brant handed the cards back one by one while Nathan read the owners' names f…“
- Notiz brant: „Gave the Commons first-years their cards back on the Row while Nathan read the names quie…“ — wenn !!(s.flags || {})[k]
- Notiz brant: „Gave the Commons first-years their cards back on the Row while Nathan read the names out …“ — wenn !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** nathan (9), brant (6), tavita (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
