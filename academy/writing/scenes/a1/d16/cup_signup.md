---
id: cup_signup
title: Anmeldung zum Freshman Cup
day: 16-18
time: "18:25"
block: 
strand: main
duty: optional
thread: cup
covers: [cup_signup, cup_signup_late]
status: neu
---

# Anmeldung zum Freshman Cup

## Kurzfassung
Practice Night auf den Duel Terraces: Zeynep nimmt neben ihrem Ladder-Stempel die Cup-Anmeldungen an. Rowan unterschreibt, fragt nach dem Preis, sagt „Not this year“ oder „Not yet“. Nachzügler können sich bis Donnerstag um sechs bei Zeynep auf dem Campus eintragen.

## Festgelegt
- Tag 16, 18:25–21:15; Nachtrag `cup_signup_late` Tag 17–18, 12:00–17:30, nur ohne beide Flags.
- Flags `cup_registered` / `cup_declined`; ohne Anmeldung spielt Rowan nicht, sieht aber zu (`cup_watch`) und verliert bei Coach Rox an Ansehen.
- Erstis, freier Eintritt; Preis 400 SC und eine Zeile an der Arena-Wand.

## Ton
Lebendig, Lampen über den Terraces, alle testen Decks.

## Offene Fäden
- keine (Testen, Tomis Buch, Rana und die Lehre an diesem Abend: `cup_practice` in `55j-cup-week.js`, läuft direkt nach dieser Szene; Anmeldung nur hier).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~527 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cup_signup` — 55h-freshman-cup.js:352 · ~362 Wörter
- `cup_signup_late` — 55h-freshman-cup.js:372 · ~165 Wörter

**Auslöser:**
- Ereignis `cup_signup` → `cup_signup`, Tag 16 18:25–21:15
- Ereignis `cup_signup_late` → `cup_signup_late` 12:00–17:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `cup_signup` Auswahl [Option „"What does the winner get?"“]
  - „"Then I'm in."“ → +cup_registered; Notiz zeynep: „Registered Rowan for the Freshman Cup at Practice Night.“; Affection rox +1 (Signed up for the Cup)
  - „"Let me think about it."“
  - „"Not this year."“ → +cup_declined; Notiz zeynep: „Rowan declined to enter the Freshman Cup.“
- `cup_signup` Auswahl
  - „"I'm in."“ → +cup_registered; Notiz zeynep: „Registered Rowan for the Freshman Cup at Practice Night.“; Affection rox +1 (Signed up for the Cup)
  - „"What does the winner get?"“
  - „"Not this year."“ → +cup_declined; Notiz zeynep: „Rowan declined to enter the Freshman Cup.“
  - „"Not tonight. I'll come back."“
- `cup_signup_late` Auswahl
  - „"Put me down."“ → +cup_registered; Notiz zeynep: „Registered Rowan for the Freshman Cup at Practice Night.“; Affection rox +1 (Signed up for the Cup)
  - „"I'm sitting this one out."“ → +cup_declined; Notiz zeynep: „Rowan declined to enter the Freshman Cup.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** zeynep (17), rox (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `cup_registered` → Logik in 55h-freshman-cup.js, Logik in 55j-cup-week.js, Logik in 93-talk-g2.js
- `cup_declined` → `cup_roster` (Tag 19, „KABOOM, Inya“), `cup_practice` (Tag 16, „Practice Night“), Logik in 55h-freshman-cup.js, Logik in 55j-cup-week.js
<!-- GEN:END -->
