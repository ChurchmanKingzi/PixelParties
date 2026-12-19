---
id: q_tobias_nell
title: Keeley VI – Das Mädchen auf dem Dach
day: 19-77
time: "19:00"
block: Dämmerung / Fishermen's Row, Dach der Netzloft
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_nell, q_tobias_pryor, q_tobias_found_told, magpie_tin_look]
status: neu
---

# Keeley VI – Das Mädchen auf dem Dach

## Kurzfassung
Nell sitzt auf dem Dach der Netzloft und zählt Münzen in eine Dose mit Fährfahrplan. Sie hat das Deck „gefunden“ und Enzo für drei Münzen gebracht, ohne hinzusehen, wem es gehört. Rowan bringt sie zur Polizistin (Constable Pryor) (Tobias geht, die Quest endet ohne Form), lässt sie laufen und nimmt Enzo, oder holt sie dazu.

## Festgelegt
- Ereignis `ev_q_tobias_nell` 19:00–21:30 am Tag N auf Fishermen's Row. Verpasst: ein zweiter Abend am Tag danach (`q_tobias_nell_late`, „Second go, Vance. There ain't a third.“), dann Verfall.
- Hat Rowan Enzo in der Stadtgeschichte schon zu „nur noch Muscheln“ gebracht (`t8_enzo_returned`), sagt Nell, dass er für ein ganzes Deck sein Wort brach.
- Pryor-Weg: Rowan gibt die blaue Murmel mit ab; kennt er Pryor noch nicht, stellt sie sich vor.
- `q_tobias_route` = pryor | enzo | nell. Pryor: Form elf, drei Münzen zurück, Enzo gibt das Deck über die Polizei zurück, Tobias −6 und eine Woche wortkarg (`q_tobias_cold`), Quest beendet ohne Schlüssel.
- Enzo-Satz mit „as well“ statt „an' all“ (Maisies Merkmal).
- Nell (route nell) kennt Kassette, Schuppen und Zählzeit; ihr Name steht in keinem Buch.
- Dose auf dem Dach rückwirkend 18:00–08:00 sichtbar (`magpie_tin_look`).
- Tobias nennt den Tag des Verschwindens nach Abstand (`LOSTAGO`: „Saturday“, „last Saturday“, „Saturday before last“, „three Saturdays back“; der Samstag vor dem Netztag), weil die Spur bis zu zwei Wochen nach den Netzen liegen kann. Die Dose „catches what light there is“ (sichtbar auch nachts und frühmorgens).
- Pryor-Weg endet auf der Main Street (`endAt` von `q_tobias_nell` hängt an `q_tobias_route`); ist die Post schon gelaufen, bleibt `q_tobias_post` stehen.

## Ton
Nell schnell und frech, dann klein. Tobias sehr still, erkennt sich.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~991 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_nell` — 71-q-tobias.js:633 · ~665 Wörter
- `q_tobias_pryor` — 71-q-tobias.js:689 · ~234 Wörter
- `q_tobias_found_told` — 71-q-tobias.js:953 · ~46 Wörter
- `magpie_tin_look` — 71-q-tobias-case.js:52 · ~46 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_nell` → `q_tobias_nell` 19:00–21:30
- aufgerufen von `talkw_tobias_post_placement` in Freetime tobias
- aufgerufen von `talkw_tobias_evening1` in Freetime tobias
- aufgerufen von `talkw_tobias_day2` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@quad` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@cafeteria` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@gym` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@boathouse` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@harbor` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@commons_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_classes` in Freetime tobias
- aufgerufen von `talkw_tobias_club_fair` in Freetime tobias
- aufgerufen von `talkw_tobias_bonfire` in Freetime tobias
- aufgerufen von `talkw_tobias_town` in Freetime tobias
- aufgerufen von `talkw_tobias_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_week2` in Freetime tobias
- aufgerufen von `talkw_tobias_tod` in Freetime tobias
- aufgerufen von `talkw_eve_tobias_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_tobias_evening1` in Freetime eve
- aufgerufen von `talkw_eve_tobias_day2` in Freetime eve
- aufgerufen von `talkw_eve_tobias_classes` in Freetime eve
- aufgerufen von `talkw_eve_tobias_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_tobias_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_tobias_town` in Freetime eve
- aufgerufen von `talkw_eve_tobias_beach` in Freetime eve
- … und 2 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `t8_enzo_returned` ← System 94-town-d.js [wenn nicht !open(s) › Option „"Some of your stock comes from a barefo…]

**Entscheidungen des Spielers:**
- `q_tobias_nell` Auswahl
  - „"We should take this to the constable."“ → set q_tobias_route
  - „"Let her be. It's the dealer we want."“ → set q_tobias_route; Affection tobias +3 (Let the kid go, went after the dealer); Affection nell +1 (Didn't take her to Pryor)
  - „"Help us instead. You know where he keeps things."“ → set q_tobias_route; Affection tobias +3 (Asked the kid in, not out); Affection nell +3 (Asked for her help); Rowan erfährt enzo_x_q_ledger („He writes every purchase in a little black ledger with the seller's initials, keeps it in…“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt nell kennen (Nell Fairweather) — wenn !f(s) (`q_tobias_nell`)
- Rowan erfährt nell_x_q_three_coins („She took Leo's deck off the quay wall without looking whose it was and sold it to Enzo fo…“), nell_x_q_roof („At dusk she climbs onto the net-loft roof and counts her coins into a tin with a ferry ti…“), nell_2 („She 'finds' things that belong to others.“) (`q_tobias_nell`)
- Notiz nell: „Took Leo's deck off the quay wall without looking whose it was, and sold it to Enzo for t…“ (`q_tobias_nell`)
- Rowan erfährt nell_x_q_three_coins („She took Leo's deck off the quay wall without looking whose it was and sold it to Enzo fo…“) (`q_tobias_found_told`)
- +q_tobias_found_told (`q_tobias_found_told`)
- +magpie_tin_seen (`magpie_tin_look`)

**Figuren (Anzahl Redezeilen):** nell (11), tobias (11), dot (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_tobias_found_told` → Logik in 71-q-tobias.js
<!-- GEN:END -->
