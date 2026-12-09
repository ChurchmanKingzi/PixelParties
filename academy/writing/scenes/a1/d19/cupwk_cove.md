---
id: cupwk_cove
title: Inya in der Bucht
day: 19-24
time: "18:00"
block: 
strand: side
duty: optional
thread: cup
covers: [cupwk_cove]
status: neu
---

# Inya in der Bucht

## Kurzfassung
Nach der Liste sitzt Inya abends in der Driftwood Cove und spielt schlechter. Rowan findet sie dort (ein Tower-Junge verbeugt sich gerade). Wer sie behandelt wie vorher, neckt sie oder spielt ein ganz normales Duell mit Tischpreis, wird ihr dauerhaft wichtig; Ehrfurcht, Fragen nach dem Großvater, ein Gefallen oder Mitleid schließen die Bucht.

## Festgelegt
- Tag 19–22 und 24, 18:00–20:40; Inya als Ort-Objekt, ihre anderen Abendplätze weichen solange.
- Richtig bis Tag 22: Flag `inya_e2_done` (Rowan vorne in ihrem Notizbuch, in Tinte); an Tag 24 nur `cupwk_late_ok` („Five days. I counted.“).
- Falsch: −2 und `vars.cupwk_cove` = fail (sperrt `inya_gid_lunch`); Trost: soft, man kann wiederkommen. `cup_inya` = chuck: Inya weist ihn ab.
- Eröffnung nach `cup_inya`, `inya_told_rowan`, `cupwk_row`; Duell `cupwk_inya`. Gelesen in 55g und P_INYA (93-talk-g1.js).

## Ton
Abendlicht, Treibholz, Trotz; Inya stachlig, Rowan unbeeindruckt.

## Offene Fäden
- Das Duell hier (`vars.cupwk_d`) zählt als Schritt 3 von `q_inya_just_bell`; Schritt 4 ist `inya_just_bell` (Feuerstelle, frühestens am Tag nach der Bucht, setzt `inya_equal`).
- Solange Rowan sie nicht gefunden hat, verliert sie Tag 21–25 auf der Tafel täglich eine Zeile (STORY.ladder.form); ab dem Tag nach der Bucht holt sie sie in einem Aufstieg zurück.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~946 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cupwk_cove` — 55j-cup-week.js:404 · ~946 Wörter

**Auslöser:**
- Platz `beach_cove` (inya) → `cupwk_cove`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht V(s)[k] === v]
  - „"Bell. That's my rock."“
  - „"Deal me in. Whatever the usual is."“ (nur wenn f.every(g => g(s)))
  - „"You still owe me our game."“ (nur wenn f.every(g => g(s)))
  - „Sit down on the rock beside her. Say nothing.“ → Affection inya +1 (Sat down and didn't say anything)
  - „"Are you okay?"“ → Affection inya -1 (Asked if I was okay, like everybody)
  - „"What's he like? Your grandfather."“ → Affection inya -2 (Asked about him)
- Auswahl [wenn nicht V(s)[k] === v]
  - „"Bell. That's my rock."“
  - „"Deal me in. Whatever the usual is."“ (nur wenn f.every(g => g(s)))
  - „"You still owe me our game."“ (nur wenn f.every(g => g(s)))
  - „"I didn't know I'd been playing royalty."“ → Affection inya -2 (Called me royalty)
  - „"Think he'd look at a card I designed?"“ → Affection inya -2 (Wanted something from him)
- Auswahl [wenn nicht V(s)[k] === v]
  - „"Deal."“ (nur wenn f.every(g => g(s)))
  - „"Not tonight. I'm just sitting on my rock."“ → Affection inya +1 (Sat on my rock like it was his)
- Auswahl [wenn nicht V(s)[k] === v › wenn nicht V(s).dp_back === 1 › wenn nicht V(s)[k] === v]
  - „"Again."“ → Affection inya +2 (Beat me and said again)
  - „"You'll get them back. You're just off this week."“ → Affection inya +1 (Meant well)
- Auswahl [wenn nicht V(s)[k] === v › wenn nicht V(s).dp_back === 1]
  - „"You got lucky on turn five."“ → Affection inya +2 (Said turn five was luck)
  - „"Felt like you needed it."“ → Affection inya -2 (Made it sound like he let me win)
- Auswahl [wenn nicht V(s)[k] === v › wenn nicht !!(s.flags || {})[k] › wenn V(s)[k] === v]
  - „"That was a rotten thing to ask. I'm sorry."“ → Affection inya +1 (Apologized for asking)
  - „Leave her to the radio.“
- Auswahl [wenn V(s)[k] === v]
  - „"I was out of line. I'm sorry."“ (nur wenn !f(s)) → Affection inya +1 (Apologized, and went)
  - „Leave her to the radio.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_x_bowed_to („After the roster people started bowing to her: pastries 'for Miss Kaboom' left on the ste…“) — wenn nicht V(s)[k] === v › wenn nicht !!(s.flags || {})[k]
- +cupwk_cove_seen — wenn nicht V(s)[k] === v › wenn nicht !!(s.flags || {})[k]
- Affection inya -1 (Agreed with the row) — wenn nicht V(s)[k] === v › wenn nicht !!(s.flags || {})[k] › wenn nicht V(s)[k] === v › wenn V(s)[k] === v
- Rowan erfährt inya_x_front_rowan („After the roster week she wrote Rowan into the front of her notebook, in ink. Everything …“) — wenn nicht V(s)[k] === v › wenn nicht s.day > 22
- +inya_e2_done — wenn nicht V(s)[k] === v › wenn nicht s.day > 22
- Haltung inya→rowan +2 (The same on my rock as at the door) — wenn nicht V(s)[k] === v › wenn nicht s.day > 22
- Notiz inya: „Hid at Driftwood Cove after the Cup roster. Rowan came and treated her exactly as before;…“ — wenn nicht V(s)[k] === v › wenn nicht s.day > 22
- +cupwk_late_ok — wenn nicht V(s)[k] === v › wenn s.day > 22
- Notiz inya: „Hid at Driftwood Cove the week after the Cup roster. Rowan came on the fifth evening and …“ — wenn nicht V(s)[k] === v › wenn s.day > 22
- Notiz inya: „Hid at Driftwood Cove after the Cup roster. When Rowan found her, he treated her like the…“ — wenn nicht V(s)[k] === v

**Figuren (Anzahl Redezeilen):** inya (31)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_e2_done` → `inya_gid_lunch` (Tag 23–25, „Gideon über Hände“), `cupwk_row` (Tag 21–22, „Die Reihe am Sonntag“), Logik in 55j-cup-week.js, Logik in 93-talk-g1.js
- `cupwk_late_ok` → Logik in 55j-cup-week.js, Logik in 93-talk-g1.js
<!-- GEN:END -->
