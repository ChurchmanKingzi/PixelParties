---
id: umb_sc_ask
title: Halb elf hinter der Sternwarte
day: 16-20
time: "17:30"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_sc_ask]
status: ok
---

# Halb elf hinter der Sternwarte

## Kurzfassung
Nachdem Rowan das Tagebuch gesehen hat, geht Viktor in der Abenddämmerung ein Stück neben ihm her und nennt eine Nacht: „Half past ten. Behind the observatory. Bring nothing that rattles.“ Wohin, muss er nicht sagen. Rowan sagt zu, fragt, ob das klug sei, oder sagt ab; wer nicht kommt, wird genau ein weiteres Mal gefragt.

## Festgelegt
- Nur mit `viktor_journal_seen`, ohne `viktor_cut_off`, Tag 16–20 abends in den Commons, solange Rowan noch nicht drin war (`umbra_entered`/`umb_lookout`) und nicht abgesagt hat.
- Termin `vars.umb_sc_day`: vor Tag 18 gefragt → Donnerstag Tag 18 ("Thursday"), sonst der nächste Tag ("Tomorrow"). Treffen 22:30 hinter der Old Observatory.
- „Is that wise?“ → "No. … It's a house. I've been in it more often than the people who own it."
- Zusage `umb_sc_yes` ("Good."); Absage `umb_sc_no` ("Then I'll go alone. I usually do.") – endgültig.
- Zweite Frage nach Nichterscheinen (`umb_sc_asked2`): "You didn't come. … Once more. Then I stop asking."

## Ton
Beiläufig, fast freundschaftlich; der Ernst steckt in der Uhrzeit.

## Offene Fäden
- `umb_sc_leave` / `umb_scullery`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~116 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_sc_ask` — 58-arc1-inside.js:335 · ~116 Wörter

**Auslöser:**
- Ereignis `umb_sc_ask` → `umb_sc_ask` 17:30–21:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_sc_asked` ← (Motor/Hülle oder nie gesetzt)
- `umb_sc_asked2` ← (Motor/Hülle oder nie gesetzt)
- `umb_sc_missed` ← `umb_sc_leave` (Tag 18–21, „Zehn Uhr: losgehen oder bleiben“) [Option „Stay on the row tonight.“]

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'll be there."“ → +umb_sc_yes
  - „"Is that wise?"“ (nur wenn !(s.flags || {})[k]) → +umb_sc_q
  - „"I can't."“ → +umb_sc_no

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** viktor (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_sc_yes` → `umb_sc_leave` (Tag 18–21, „Zehn Uhr: losgehen oder bleiben“), Logik in 58-arc1-inside.js
<!-- GEN:END -->
