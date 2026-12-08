---
id: umb_rope
title: Wer hält ein Seil?
day: 7-8
time: "18:30"
block: Bewegung II „Rope“
strand: main
duty: skippable
thread: umbra
covers: [umb_rope]
status: ok
---

# Wer hält ein Seil?

## Kurzfassung
Tag 7 oder 8 in der Dämmerung sitzt Viktor auf der obersten Stufe von Bungalow 5, schießt ein Seil auf und fragt ins Leere: „Anyone here not afraid of heights, and bad at asking questions?“ Rowan sagt zu (ohne Frage, mit Nicken oder Schweigen), fragt „What for?“ (das Angebot bleibt einmal offen), lehnt ab oder geht weiter.

## Festgelegt
- Viktor wickelt abends (18:30–20:00) auf der Veranda von Bungalow 5 Seil "the way other people knit"; das Angebot hört Rowan an der Reihe, der Feuerstelle oder am Strand dahinter, einmal je Abend, nur an Tag 7–8.
- Zusage (`umb_rope_yes`): Treffen Montag (= Tag 8) um neun hinter Bungalow 5, mit Stiefeln ("Monday. Nine. Behind five. Boots." bzw. am Tag 8 "Tonight."); "Don't tell Ed." Viktor stellt sich vor, falls nötig: "Viktor. … Wear something with a grip." → `met_viktor` (Viktor Hale). Nicken ohne Rede: viktor +2; „I don't ask questions.“ ("You just did.") oder Warten: +1.
- „What for?“ oder „What's the other half?“ → `umb_rope_whatfor`; am nächsten Abend "Same offer. Without the question this time." – „No questions. I'm in.“ → Zusage; „I'd still like to know what for.“ → `umb_rope_closed`.
- „Ed would go.“ → "Ed is why I'm asking somebody else." → Höhenangst? „I'd rather not.“ → `umb_rope_closed`.
- Weitergehen: kein Flag; das Angebot kommt am nächsten Abend (nur bis Tag 8) wieder.
- Ohne Zusage bis Tag 8 (oder mit Zusage, aber Rowan kommt nicht) quert Viktor in der Nacht von Tag 8 allein: Handgelenk-Fallback (`umb_wrist`).
- Ed wohnt mit Viktor (und Tomi) in Bungalow 5; Viktor will Ed ausdrücklich nicht dabei haben.

## Ton
Lakonisch, Dämmerung, Pointen über Viktors Einsilbigkeit ("A gull on the rail considers it and declines."). Viktor trägt; keine Erklärung, wohin.

## Offene Fäden
- Die Nacht an der Hängebrücke (`umb_gorge`) oder der Fallback (`umb_wrist`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~462 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_rope` — 57-arc1-rope.js:127 · ~462 Wörter

**Auslöser:**
- Ereignis `umb_rope_hear` → `umb_rope` 18:30–20:00, wiederholbar
- Platz `commons_beach` (viktor) → `umb_rope`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_viktor` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done]; `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“) [wenn nicht V(s, "umb_inq_day") === s.day › wenn nicht V(s, "umb_inq_n…]; +3

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") === s.day && !umb_rope_…]
  - „"I'm not afraid of heights."“
  - „"What for?"“ → +umb_rope_whatfor
  - „"Ed would go."“
  - „Nod, once.“ → Affection viktor +2 (Didn't make a speech of it); +umb_rope_yes
  - „Keep walking.“
- Auswahl [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") === s.day && !umb_rope_…]
  - „"Don't mind them."“
  - „"I'd rather not."“ → +umb_rope_closed
- Auswahl [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") === s.day && !umb_rope_…]
  - „"I don't ask questions."“ → Affection viktor +1 (Took the rope); +umb_rope_yes
  - „"What's the other half?"“ → +umb_rope_whatfor
  - „Say nothing. Wait.“ → Affection viktor +1 (Took the rope); +umb_rope_yes
- Auswahl [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") === s.day && !umb_rope_…]
  - „"No questions. I'm in."“ → Affection viktor +1 (Came back without a question); +umb_rope_yes
  - „"I'd still like to know what for."“ → +umb_rope_closed
  - „Keep walking.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt viktor kennen (Viktor Hale) — wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") === s.day && !umb_rope_whatfor › wenn nicht…
- Notiz viktor: „Asked on his porch who wasn't afraid of heights and bad at asking questions. Meeting behi…“ — wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") === s.day && !umb_rope_whatfor › wenn nicht…

**Figuren (Anzahl Redezeilen):** viktor (26)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_rope_yes` → `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“), Logik in 57-arc1-rope.js
- `umb_rope_closed` → Logik in 57-arc1-rope.js
<!-- GEN:END -->
