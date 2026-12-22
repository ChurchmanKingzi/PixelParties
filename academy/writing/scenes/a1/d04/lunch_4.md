---
id: lunch_4
title: Mittagessen in der Mess (Donnerstag)
day: 4
time: "11:00"
block: Mittag
strand: frame
duty: mandatory
thread: weekday
covers: [lunch_4]
status: ok
---

# Mittagessen in der Mess (Donnerstag)

## Kurzfassung
Das Mittagessen an Tag 4 spielt in der Mess zwischen Tempo & Resource (Santángel, Hauptbuch zu jeder Partie) und Rules & Judging. Die Tafel verspricht Curry („ask at your peril“). Wer am Feuer war (`tod_attended`), hat noch Sand im Schuh; wer nicht, spürt, dass alle anderen irgendwo waren. Rowan wählt einen von vier Plätzen. Hat er eine Kandidatin aus Truth or Dare und wurde noch nicht gefragt, kann sein zweiter Platz bei ihr stehen; dort spielt am Ende `mixer_ask`.

## Festgelegt
- Beginn: Ort `cafeteria` (`goto`, `travel: 0`), Uhr mindestens 11:00; Ende: Uhr mindestens 12:10, Szene endet in der Mess (`endAt`). Unterricht 2 (Rules & Judging) beginnt um 12:30.
- Wahl „Where do you sit?“ mit genau vier Plätzen. Der zweite Platz hängt an `STORY.romance.candidate(s)`, solange die Mixer-Frage aussteht (`mixer_asked` fehlt, nicht `romance_committed`, nicht `romance_none`): Fiona → Bungalow 4, Inya → Bungalow 3, Marit → Rare-Hall-Bank, Pippa → Rare-Hall-Bank. Sonst Bungalow 4 ohne Frage. Platz drei: Bungalow 2 (`commons`). Platz vier: Tower-Ende (`far`). Setzt `vars.wd_lunch_table` auf `nathan`, `love`, `commons` oder `far`.
- Mit `tod_attended`: Nachklang vom Feuer (Sand im Schuh; Jessica über die Flasche, mit `tod_bottle_named` „Bertrand … is a terrible gossip“; Freya spricht von ihrem Sprung). Ohne: Das Wort „bottle“ geht um einen Tisch und erntet ein Lachen.

## Ton
Komisch-warm, mit dem Nachklang eines langen Abends.

## Offene Fäden
- Die Frage der Kandidatin (`mixer_ask`) setzt `mixer_asked` und Route oder `romance_none`; das Parent-Ereignis `pp_mixer_ask` (Tag 4, ab 12:00) greift dann nicht mehr.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~349 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lunch_4` — 46g-lunch.js:173 · ~349 Wörter

**Auslöser:**
- aufgerufen von `wd_b_4` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- „Where do you sit?“
  - „[[nathan|The spiky-haired boy]] is standing on a bench with both arms up. [[baylee|Baylee]] is sitting beside the bench…“
  - „[[fiona|Fiona]] has the parasol furled across the Bungalow 4 table like a drawn sword, with [[maisie|Maisie]] and [[leo…“ (nur wenn ASK(s) === id)
  - „[[inya|Inya]] has the Bungalow 3 table by the window, with [[livvie|Livvie]] and [[rana|Rana]]. She sees you and stops …“ (nur wenn ASK(s) === id)
  - „[[marit|Marit]] is holding court at the Rare Hall bench, standing, with a fork as a scepter. [[eloise|The girl in the r…“ (nur wenn ASK(s) === id)
  - „[[pippa|Pippa]] is at the end of the Rare Hall bench with the camera in her lap and [[victoria|the girl with the paraso…“ (nur wenn ASK(s) === id)
  - „The Bungalow 4 table: [[fiona|Fiona]], [[maisie|Maisie]] and [[leona|Leona]], with a ledger open between the plates.“ (nur wenn !ASK(s))
  - „The Bungalow 2 table by the pillar: [[freya|the tall girl with the pale braid]] under a paperback, [[hedda|Hedda]] on h…“
  - „The far end, the Tower end, where the napkins are linen. [[anni|The girl with the red pen]] is at the head, [[jessica|J…“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** noor (1), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
