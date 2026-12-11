---
id: q_ashton_bray
title: A Yellow Rose II – Wo wächst Gelb? (Bray)
day: 9-60
time: 
block: Gespräch
strand: side
duty: skippable
thread: quest-ashton
covers: [q_ashton_bray]
status: neu
---

# A Yellow Rose II – Wo wächst Gelb? (Bray)

## Kurzfassung
Ab zwei Spuren fragt Rowan Reverend Bray, wo es gelbe Rosen gibt, und sagt seine Vermutung an. Kirchhofmauer und Blumenkästen der Main Street sind falsch und kosten je zehn Minuten; „Your garden. Behind the vicarage.“ ist richtig. Bray erlaubt Rowan, sich einen bewurzelten Trieb zu nehmen.

## Festgelegt
- Knobeln nach „Suchen ist Knobeln“: Spuren Aurèle (hinauf zur Orgel, über eine Mauer), Ezekiel (Garten hinter einer Mauer hier oben), Nell („up the top“, „not allowed in“), Hedda (Südmauer).
- Bray: „It's a wall with ambitions. It came with the house, and the roses came with the garden, and I came last, and nobody asked me.“ Er kennt Rosen nur an der Farbe („I know organs“). Fakt `bray_x_vicarage_garden`. Kannte Rowan den Garten schon aus `vg_bray` (71-q-ashton-garden.js), bezieht Bray sich darauf.
- Erlaubnis: „Leave the gate as you found it, which is tied up with string and a prayer.“ Fragt Rowan ausdrücklich nach dem Trieb mit Wurzeln: Bray +1.
- „Is it for a girl?“ – „It's for somebody who gives everyone roses.“ → „That's the way with the givers.“ Stufe 2, Flag `q_ashton_bray_ok`.

- Der Tipp mit der Kirchhofmauer nennt Tinka nur, wenn Rowan sie gefragt hat (sonst „The churchyard wall? People bring flowers up there.“).
- Auf Stufe 2 (Erlaubnis, noch nicht im Garten) erinnert Bray mit „About your garden…“ daran, dass das Tor offen ist.

## Ton
Bray macht einen Witz vor der eigentlichen Antwort; warm, Dubliner Satzbau ohne Schreibweise.

## Offene Fäden
- Der Garten (q_ashton_garden).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~376 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ashton_bray` — 71-q-ashton.js:213 · ~376 Wörter

**Auslöser:**
- aufgerufen von `talkw_bray_day2` in Freetime bray
- aufgerufen von `talkw_home_bray_day2` in Freetime home

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `vg_bray_asked` ← System 71-q-ashton-garden.js

**Entscheidungen des Spielers:**
- Auswahl
  - „"The churchyard wall. Tinka said people bring flowers up."“ (nur wenn f.every(g => g(s))) → +q_ashton_g_yard
  - „"The churchyard wall? People bring flowers up there."“ (nur wenn f.every(g => g(s))) → +q_ashton_g_yard
  - „"The window boxes on Main Street."“ (nur wenn !(s.flags || {})[k]) → +q_ashton_g_boxes
  - „"Your garden. Behind the vicarage."“
  - „"Never mind. I'll keep looking."“
- Auswahl
  - „"Could I take one? A shoot, with its roots."“ → Affection bray +1 (Asked before he went into my garden)
  - „"Would you mind if I had a look?"“
- Auswahl
  - „"It's for a friend."“
  - „"It's for somebody who gives everyone roses."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_ashton_bray_ok
- Rowan erfährt bray_x_vicarage_garden („The walled garden behind the vicarage came with the house; he calls it a wall with ambiti…“)

**Figuren (Anzahl Redezeilen):** bray (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
