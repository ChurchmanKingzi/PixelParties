---
id: w2_brant
title: Nathan gegen Brant
day: 8
time: "15:00"
block: 
strand: side
duty: optional
thread: nathan
covers: [w2_brant]
status: neu
---

# Nathan gegen Brant

## Kurzfassung
Auf den Terraces luchst Brant Kessler Mikoto eine Rare ab. Nathan stellt sich ihm, spielt Brant, verliert zwei eigene Rares und gewinnt Mikotos zurück. Rowan kann ihn unterstützen, warnen, sich heraushalten oder es abtun.

## Festgelegt
- Tage 8–12, werktags, Terraces; Flags `nathan_brant_backed`/`warned`/`alone`/`shrugged`.
- Brants erster Auftritt (Bibel: Nathan stellt sich ihm in Woche 2).

## Ton
Laut und mutig; Nathans Loyalität trägt die Szene.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~544 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `w2_brant` — 55d-week2-events.js:42 · ~544 Wörter

**Auslöser:**
- Ereignis `w2_brant` → `w2_brant` 11:30–14:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Stand at his shoulder while he plays.“ → +nathan_brant_backed; Affection nathan +2 (Stood next to me against Brant)
  - „"Nathan. Don't take the bet."“ → +nathan_brant_warned; Affection nathan +1 (Stayed, even though I didn't listen)
  - „Stay at your own table.“ → +nathan_brant_alone
  - „"Come on, Nathan. It's just a trade."“ → +nathan_brant_shrugged; Affection nathan -2 (Called it just a trade)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt brant_x_bad_trades („He offers first-years trades with a gold chain, a smile and a hand on their shoulder; Oph…“), brant_2 („He calls younger students by their ladder rank.“)
- Rowan erfährt nathan_x_stood_up_to_brant („In the second week he stood up to Brant Kessler on the Terraces, loudly, over Mikoto's Ra…“)
- Notiz nathan: „Took on Brant Kessler on the Terraces over Mikoto's Rare and lost two of his own. Gave yo…“ — wenn !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** nathan (6), brant (3), mikoto (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `nathan_brant_backed` → Logik in 93-talk-g2.js
- `nathan_brant_warned` → Logik in 93-talk-g2.js
- `nathan_brant_alone` → Logik in 93-talk-g2.js
- `nathan_brant_shrugged` → Logik in 93-talk-g2.js
<!-- GEN:END -->
