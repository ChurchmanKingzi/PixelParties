---
id: mf_toaster_gift
title: Die Übergabe des Toasters
day: 15-22
time: "21:00"
block: 
strand: side
duty: optional
covers: [mf_toaster_gift]
status: neu
---

# Die Übergabe des Toasters

## Kurzfassung
Maisie übergibt Fiona den fertigen Toaster. Er funkt, Rowan hält die Feuerdecke, und Fiona schenkt Maisie dafür feuerfeste Ärmelschoner.

## Festgelegt
- Tage 15–22, 21:00, nach `mf_toaster_bench` und frühestens vier Tage danach (`vars.mf_toaster_day`; „a week, give or take“); Flag `mf_toaster_gift`. Fällt aus an Tagen, an denen Sammys und Fionas Stufe 3 (`sf_friends`) fällig ist (16–18).
- Harmloses Missgeschick: Rauch, Funke, angekokelter Toast, niemand verletzt.
- Kleine Zuneigung je nach Rowans Hilfe (±1).
- Auf Fionas Route zusätzlich: Maisie hat schon einen zweiten Teller in den Schrank gestellt (Vorlauf zu `fiona_porch_supper`). Mit den Ärmelschonern löscht Maisie dort später den Tischtuch-Brand mit dem Ellbogen.

## Ton
Slapstick mit Herz; das Geschenk zurück ist der leise Moment.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~470 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mf_toaster_gift` — 43c-freetime-duos.js:77 · ~470 Wörter

**Auslöser:**
- Platz `commons_beach` (maisie) → `mf_toaster_gift`
- Platz `commons_beach` (fiona) → `mf_toaster_gift`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mf_toaster_bench` ← `mf_toaster_bench` (Tag 9–14, „Maisie baut den Dunkel-Toaster“) [Option „Leave them to their project.“]; `mf_toaster_bench` (Tag 9–14, „Maisie baut den Dunkel-Toaster“)

**Entscheidungen des Spielers:**
- Auswahl
  - „Drop the fire blanket over it.“ → Affection maisie +1 (Smothered it and didn't flap)
  - „Blow the spark out.“ → Affection maisie -1 (Blew on a spark)
  - „Stand back and let Maisie deal with it.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt maisie_x_dark_toaster („She kept her promise from the Truth or Dare fire and built Fiona a black toaster with a b…“)
- fiona bezeugen maisie_x_dark_toaster („She kept her promise from the Truth or Dare fire and built Fiona a bl…“)
- Haltung fiona→maisie +1 (Kept her promise from the fire)
- Haltung maisie→fiona +1 (Knitted her fireproof sleeves)
- Notiz maisie: „Gave Fiona the dark toaster she promised at the fire: black, with a bicycle bell. It spar…“
- Notiz fiona: „Owns a black toaster that only toasts in the dark. She eats the gold side and keeps the b…“
- +mf_toaster_gift

**Figuren (Anzahl Redezeilen):** maisie (9), fiona (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `mf_toaster_gift` → `fiona_porch_supper` (Tag 18–23, „Abendessen auf der Veranda“), Logik in 90-people.js, Logik in 93-talk-g1.js
<!-- GEN:END -->
