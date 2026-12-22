---
id: umb_fence
title: Am Zaun von Umbra House
day: 4-26
time: "08:00"
block: Bewegung I „Closed“
strand: main
duty: optional
thread: umbra
covers: [umb_fence]
status: ok
---

# Am Zaun von Umbra House

## Kurzfassung
Rowan steigt den Kammweg hinauf zum Bauzaun um Umbra House: Gerüst an der Südfront, Bautrupp, vernagelte Fenster, ein zurückgebundener Vorhang, ein frisch geöltes Vorhängeschloss und ein abgemeißeltes Wappen. Allein oder mit Ed, Leona oder Teobalt ruft er die Arbeiter an, läuft den Zaun ab (die geflickte Lücke), rüttelt am Schloss oder peilt das Dach.

## Festgelegt
Das Haus (Kanon, auf jedem Pfad):
- Drei Stockwerke schwarzer Vulkanstein, Schieferdach; Südfront in Gerüst (drei Lagen, grünes Netz). Bautrupp vom Festland werktags 07:00–15:00 (Radio mit Akkordeon, Schieferdecker, Fensterrahmen); weißer Van auf einem Wirtschaftsweg, der hinter dem Haus nach Norden führt. Außerhalb der Arbeitszeit: Werkzeug unter Plane, Mischer.
- Seite ohne Gerüst: alle Fenster von außen vernagelt, ordentlich. Wände lotrecht, kein Riss, Dachfirst schnurgerade. Oben zwischen zwei Brettern ein Vorhang, noch zurückgebunden.
- Alter Maschendraht mit rostigen „DANGER · UNSAFE STRUCTURE“-Schildern, neue Stahl-Bauzaunfelder daran. Bauschild "RIDGE PROPERTY · RESTORATION WORKS · NO UNAUTHORIZED ENTRY"; am alten Tor älter "STRUCTURAL DAMAGE · NO ENTRY · BY ORDER" ohne Datum, ohne Unterschrift.
- Das Vorhängeschloss (schwarzes Eisen, faustgroß) glänzt vor Öl. Über der Tür das fast weggemeißelte Wappen: ein facettierter Edelstein – ein viertes Wappen für ein viertes Haus.
- Setzt `umb_fence_seen`, `rowan_x_umbra_fence`. Begleitung `vars.umb_with`: Ed (mit `talk_ed_buddy`, "Daylight! Never alone!"), Leona (Zuneigung ab 3, wenn sie nirgends steht) oder Teobalt (über `umb_fence_teobalt`).

Menü (je einmal):
- Arbeiter anrufen (nur werktags 07–15, `umb_fence_called`): "Roof, gutters, windows, paint. Outside. … Inside's not ours, kid. Inside's Mr. Kaboom's. We don't so much as lean on that door." und "the old fella with the keys … He counts us in and he counts us out."
- Zaun ablaufen (`umb_fence_walked`, `umb_fence_cut_seen`): hinten ein Feld von oben bis unten aufgeschnitten und mit grünem Gartendraht wieder zugedreht. Ed will durch: „Ed. No.“ → `umb_ed_kept_out`, ed −1; Lachen → Ed lässt es selbst ("Not YET"). Leona: "Cut with bolt cutters, mended with garden wire. Two different people, or one person on two different days."
- Schloss rütteln (`umb_rattled`): lauter Klang, die Arbeiter starren; kennt Rowan Silas' Abneigung, lernt er `silas_dislike_6`.
- Dach peilen (`umb_fence_roof`): Daumen-Probe, gerade; mit Teobalt → `umb_teobalt_roof`.
- Beim Wiederkommen (Fassung „again“): Ed gibt Tomis Gerücht weiter ("making it a HOUSE again … For the best of the BEST. Black collars! Higher than Spectral!"), Leona: "You hire them to get a house ready. The question is for whom." → `umb_fence_rumor`.

Nicht aufgeklärt: wer den Zaun schneidet und flickt (Viktor, erst `umb_scullery`), wer das Schloss ölt (Silas, `umb_locks`), für wen das Haus hergerichtet wird.

## Ton
Neugieriger Erkundungsgang bei Tageslicht, Komik durch Ed oder Leona; das Haus selbst ist still, gerade und wirkt eher gepflegt als verfallen. Kein Spuk.

## Offene Fäden
- Die geflickte Zaunlücke (`umb_scullery`, `umb_ed_two`).
- Das geölte Schloss und „the old fella with the keys“ (Silas, `umb_lamp`/`umb_locks`).
- Gerücht vom Elitehaus mit schwarzen Kragen (Chucks Anwerbung ist in der Bibel OPEN; nicht in Akt 1 auflösen).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1475 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_fence` — 56-arc1-closed.js:259 · ~1475 Wörter

**Auslöser:**
- aufgerufen von `umb_fence_ed` in `umb_fence_ed` (Tag 4–7, „Ed wartet am Zaun“)
- aufgerufen von `umb_fence_teobalt` in `umb_fence_teobalt` (Tag 4–7, „Teobalt am Tor von Umbra House“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_ed` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [wenn nicht met_ed]; `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [wenn nicht isle_ed_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Join the c…]; +3
- `met_leona` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_leona` (Tag 1, „Leona am Musterplan“) [wenn nicht met_leona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_leona]; +10
- `talk_ed_buddy` ← Freetime ed [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"I'…]
- `umb_ed_waiting` ← (Motor/Hülle oder nie gesetzt)
- weiß `baylee_x_roof_straight` („He looked at Umbra House from the Quad and said the roof was straight…“) ← `or_umbra` (Tag 2, „Der Blick auf Umbra House am Ende der Quad-Runde“)
- weiß `silas_dislike_6` („Anyone rattling the Umbra padlock“) ← `or_umbra` (Tag 2, „Der Blick auf Umbra House am Ende der Quad-Runde“)

**Entscheidungen des Spielers:**
- Auswahl [Option „Walk the fence line.“ › wenn !(s.flags || {})[k] › wenn (s.vars || {}).umb_with =…]
  - „Stop him. "Ed. No."“ → Affection ed -1 (Wouldn't let me through the fence); +umb_ed_kept_out
  - „Laugh, and shake your head.“
- Auswahl
  - „Call up to the men on the scaffolding.“ (nur wenn f.every(g => g(s))) → +umb_fence_called
  - „Walk the fence line.“ (nur wenn !(s.flags || {})[k]) → +umb_fence_walked; +umb_fence_cut_seen
  - „Rattle the padlock.“ (nur wenn !(s.flags || {})[k]) → +umb_rattled; Rowan erfährt silas_dislike_6 („Anyone rattling the Umbra padlock“)
  - „Stand back and study the roof.“ (nur wenn !(s.flags || {})[k]) → +umb_fence_roof
  - „Leave it for today.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_fence_seen — wenn nicht !!(s.flags || {})[k]
- +umb_fence_leona — wenn nicht !!(s.flags || {})[k] › wenn (s.vars || {}).umb_with === id
- Rowan erfährt rowan_x_umbra_fence („He has walked up to the Umbra House fence.“) — wenn nicht !!(s.flags || {})[k]
- +umb_fence_leona — wenn !!(s.flags || {})[k] › wenn (s.vars || {}).umb_with === id
- +umb_fence_rumor — wenn !!(s.flags || {})[k]
- $umb_with = ""
- −umb_ed_waiting

**Figuren (Anzahl Redezeilen):** ed (9), leona (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_fence_seen` → `umb_fence_teobalt` (Tag 4–7, „Teobalt am Tor von Umbra House“), `umb_locks` (Tag 9–26, „Die Schlösser auf dem Kamm“), `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“), `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“), Logik in 56-arc1-closed.js, Logik in 57-arc1-rope.js, +1
- `umb_fence_leona` → `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“)
- `umb_fence_walked` → Logik in 56-arc1-closed.js
- `umb_fence_cut_seen` → `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“), `umb_ed_two` (Tag 16–18, „Eds Expedition zum Zaun“)
- `umb_fence_cut_ed` → `umb_ed_two` (Tag 16–18, „Eds Expedition zum Zaun“)
- `umb_ed_kept_out` → Logik in 93-talk-g2.js
- `umb_rattled` → `umb_locks` (Tag 9–26, „Die Schlösser auf dem Kamm“), Logik in 56-arc1-closed.js
- `umb_fence_roof` → `umb_fence_teobalt` (Tag 4–7, „Teobalt am Tor von Umbra House“), Logik in 56-arc1-closed.js
<!-- GEN:END -->
