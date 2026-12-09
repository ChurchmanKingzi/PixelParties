---
id: tod_invite_found
title: Fiona findet Rowan doch noch
day: 3
time: "18:00"
block: Abend
strand: side
duty: branch
thread: truth-or-dare
covers: [tod_invite_found]
status: ok
---

# Fiona findet Rowan doch noch

## Kurzfassung
Wer Fionas Runde an Bungalow 7 verpasst hat, wird von ihr aufgespürt, wo er gerade ist: Sie hält ihm die schwarz geränderte Einladung hin, sichtlich verstimmt, weil sie ihn zweimal nicht angetroffen hat. Rowan sagt zu oder will zusehen.

## Festgelegt
- Läuft nur, wenn `tod_invited` an Tag 3 fehlt: als Ereignis `pp_tod_invite_late` (18:00–21:44, überall), sonst vorgeschaltet in `sleep` (Tag 3 vor 21:45) oder in `tod_night_hook`. Damit erreicht jede Spielerin und jeder Spieler Truth or Dare.
- Fiona: „I have left one of these on every porch on the row, and you were not on yours. Twice.“ Einladungstext wie in `tod_invite`, aber verkürzt (*Candor required. Refusals honored. Adults only. Bring something to sit on.* – ohne den Satz über den Schlüssel).
- Fiona: „You need not answer. I have counted you in.“ Beide Antworten setzen `tod_invited` und `tod_accepted`; „I'll come and watch“ zusätzlich `tod_maybe`.
- Kein Branden, kein Baylee, keine Blumen, kein Georgie-Brief: Diese Fakten erfährt Rowan auf diesem Pfad nicht. Dass Baylee Branden hütet, sieht er trotzdem zu Beginn von `tod_night`.
- Rowan kennt Fiona hier immer (`met_fiona` aus dem Pflicht-`welcome_supper`); die Fassung als „Girl in black lace“ ist gestrichen (OPEN O-003).

## Ton
Kurz und trocken: Fiona als gekränkte Gastgeberin, die trotzdem niemanden auslässt. Ihr Abgang „like a small black moon“ schließt die Szene.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~209 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tod_invite_found` — 42-truth-or-dare.js:259 · ~209 Wörter

**Auslöser:**
- Ereignis `pp_tod_invite_late` → `tod_invite_found`, Tag 3 18:00–21:44
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)
- aufgerufen von `tod_night_hook` in `tod_night_hook` (Tag 3, „Truth-or-Dare-Abend (Auslöser)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_fiona` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]; +5

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'll be there."“
  - „"I'll come and watch."“ → +tod_maybe

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +tod_invited
- +tod_accepted
- lernt fiona kennen (Fiona Blackwood)
- Rowan erfährt fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“)

**Figuren (Anzahl Redezeilen):** fiona (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tod_invited` → `sleep` (täglich, „Schlafen und Aufwachen“), `tod_invite_hook` (Tag 3, „Einladung zu Truth or Dare (Auslöser)“), `tod_night_hook` (Tag 3, „Truth-or-Dare-Abend (Auslöser)“), Logik in 45-days.js, Logik in 93-talk-g4.js
<!-- GEN:END -->
