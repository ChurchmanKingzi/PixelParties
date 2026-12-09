---
id: trixie_cake
title: Trixies Geburtstagskuchen
day: 10
time: "19:00"
block: 
strand: side
duty: optional
thread: trixie
covers: [trixie_cake]
status: neu
---

# Trixies Geburtstagskuchen

## Kurzfassung
Trixies Geburtstag als kleine Familienszene in Mamas Küche, mit Trixie, Mama Odalys und Hedda. Rowan hat es versprochen und kommt (oder nicht).

## Festgelegt
- Tag 10, 19:00–21:30; Flags `trixie_cake_promised`, `trixie_cake_came`; Variable `trixie_cake_told`.
- Einmalige Zeile beim ersten Treffen danach (talk_trixie_week2).

## Ton
Gemütlich, Honig und Kerzen; Mama trägt die Wärme.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~244 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `trixie_cake` — 43c-freetime-duos.js:224 · ~244 Wörter

**Auslöser:**
- Ereignis `ev_trixie_cake` → `trixie_cake`, Tag 10 19:00–21:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `trixie_cake_promised` ← Freetime trixie [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht s.day >= 13 && s.day <…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Happy birthday, Trixie."“
  - „"Save me a wing."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +trixie_cake_came
- Affection trixie +2 (Came to my birthday cake)
- Notiz trixie: „Had her birthday cake in Mama's kitchen after supper on her birthday: a yellow cake with …“

**Figuren (Anzahl Redezeilen):** trixie (5), hedda (1), odalys (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `trixie_cake_came` → Freetime trixie
<!-- GEN:END -->
