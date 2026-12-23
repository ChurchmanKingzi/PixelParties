---
id: umb_scullery
title: Durch die Spülküche ins Haus
day: 18-21
time: "22:30"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_scullery]
status: ok
---

# Durch die Spülküche ins Haus

## Kurzfassung
Viktor führt Rowan nachts hinter der Sternwarte den Kamm hinauf, durch die von ihm geflickte Zaunlücke zu einem lockeren Laden an der Spülküche. Rowan hält draußen Wache oder geht mit hinein: ein angehaltener Oktober – Teller im Trockengestell, ein Küchenplan mit „J. HART“, ein Kalender mit eingekreistem THURSDAY 13, schwarze Kragen an den Haken, ein halb gespieltes Duell, oben acht offene Zimmer und die verschlossene Tür von Zimmer 9 mit einem abgegriffenen hellen Fleck. Nichts wird mitgenommen.

## Festgelegt
Auf jedem Pfad (wenn die Szene läuft):
- Treffpunkt: Mauer hinter der Old Observatory, Schild KEEP OFF; 40 Minuten bergauf. Baustelle nachts: Mischer, Farbdosen, Radio; Nordseite vernagelt; Vorhang oben zurückgebunden.
- Die geflickte Zaunlücke an der Nordseite gehört Viktor (er öffnet den Gartendraht "like a man opening a parcel he has opened before" und dreht ihn hinter beiden wieder zu); kannte Rowan die Lücke (`umb_fence_cut_seen`), wird ihm das klar.
- Hinten unter der Traufe ein niedriger Laden, einen Finger schief: "Scullery. … Somebody oils this one too. Not me." → `viktor_x_scullery`.
- „In, or watch?“: Wache → `umb_lookout`; Rowan sieht den Lichtschlitz von Fenster zu Fenster nach oben wandern; Viktor kommt mit leeren Händen: "Every room but one." +1.
- Hinein → `umbra_entered`, `rowan_x_inside_umbra` (Viktor weiß es). Spülküche: saubere Teller seit neun Jahren im Gestell, ein steifes Geschirrtuch, Kiste Marmeladengläser in vier Handschriften. Nichts ist kaputt, Böden eben, Türen gerade; kein Arbeiterstiefel im Staub, aber zwei Fährten: Viktors und eine zweite (Silas, hier unerkannt). "It isn't damage. It's a pause. An October nine years gone." Viktor: "Touch nothing that moves."
- Räume (je einmal wählbar): Küchenwand: Plan, eine Zeile ausgefüllt – Abwasch Mo–Do "J. HART" in runder, sorgfältiger Schrift, Freitag leer (`umb_sc_rota_seen`). Gemeinschaftsraum: sechs Becher mit eingetrocknetem Tee, Taschenbuch aufgeklappt, Strickjacke, ein aufrecht stehender Dominostein; Kalender der Chandlery in Port Mulligan, OCTOBER, roter Kreis um THURSDAY 13, danach nichts abgestrichen ("I know."). Flur: Jacken in Rot, Gold, Schwarz (alle drei Majors), alle mit schwarzem Kragen. Duellraum: drei Steintische, auf dem mittleren ein laufendes Spiel (Heroes, eine halb gespielte Potion, Zähler auf sechs) unter Staub.
- Oben: die dritte Stufe knarrt ("Third one talks."); im zweiten Stock Türen 1–8 offen (gemachtes Bett, abgezogenes Bett, Postkarte im Spiegel, Socke); am Ende Tür 9 zu, Messingziffer, eigenes schweres Schloss, in Kopfhöhe ein von einer Hand blank gegriffener heller Fleck. Der Vorhang, den man von außen sieht, gehört zu keinem der acht offenen Zimmer, also zu Nummer 9. "Every room but that one." → `umb_saw_room9_door`.
- Rückweg über Sternwarte und Bibliotheksmauer, nicht über den Quad; Bungalow 7 um 01:10, Nathan schläft mit einem Arm aus dem Bett, Baylee rührt sich nicht. `umb_sc_done`; Müdigkeit am Morgen.

Je nach Wahl:
- J. Hart erkennen (mit `umb_mulligan_sign`): "She pours me doubles. She tears up my tab, every time. She's never once said why." → `josie_x_umbra_first_year`, `umb_sc_jhart`, +1. Sonst bleibt der Name für Rowan leer.
- Duellraum mit Courier-Index: "'House cup: Umbra take the stone table.' … You're standing next to the stone table." Brett lesen: Gewinnzug im nächsten Zug, nie gespielt.
- Jacke vom Haken nehmen → "Put it back. We don't take." Rowan hängt sie exakt zurück → `umb_took`, −2. In `umb_door` hängt sie noch genau so, und Rowan kann es Silas gestehen.
- Tür 9: Scharniere frisch geölt, staubfrei ("Oiled. Somebody counts them." `umb_hinges_oiled`); Schlüssel: "The keeper. On an old ring by his door at the light. Tag nine, worn bright. I've seen it through his window."; Hand auf den Fleck ("Somebody has stood here a great many times, deciding whether to go in.").
- Schlussworte an Bungalow 5: drin und nichts genommen → "You didn't take anything. Good."; Jacke → "You put it back. … Keep them in your pockets next time."; Wache → "Next time you come in."

Nicht aufgeklärt: wer die Tür 9 berührt und die Scharniere ölt (Silas, `umb_door`), was dahinter ist. Kein Spuk: alles hat eine menschliche Erklärung (Viktor sucht, Silas ölt). Rowan betritt das Haus in Bewegung III nur dieses eine Mal (F1).

## Ton
Atemlose, aber ruhige Einbruchsszene; das Haus als angehaltene Zeit, nicht als Geisterhaus. Viktor trägt mit Flüstersätzen, Rowan sieht.

## Offene Fäden
- Zimmer 9 und wer es pflegt (`umb_star_fig`, `umb_door`).
- J. Hart = Josie (ihre Geschichte bleibt späteren Akten; Bibel: c_m6_josie_night).
- Das halb gespielte Spiel und die schwarzen Kragen (Wiederbelebung des Hauses).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1821 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_scullery` — 58-arc1-inside.js:376 · ~1821 Wörter

**Auslöser:**
- Ereignis `umb_sc_go` → `umb_scullery` 22:00–23:20, wiederholbar
- aufgerufen von `umb_sc_leave` in `umb_sc_leave` (Tag 18–21, „Zehn Uhr: losgehen oder bleiben“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_courier_index` ← `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“) [über umb_yearbook › Option „Find the Courier for the same year.“]
- `umb_fence_cut_seen` ← `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [Option „Walk the fence line.“ › wenn !(s.flags || {})[k]]
- `umb_mulligan_sign` ← `umb_mulligan` (Tag 6–20, „Viktor in der Mulligan“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'll keep watch."“ → +umb_lookout
  - „"I'm coming in."“
- Auswahl [Option „"I'm coming in."“ › Option „The kitchen wall.“ › wenn !(s.flags || {})[k] › wenn …]
  - „"J. Hart. The sign over the Mulligan says J. Hart."“ → Rowan erfährt josie_x_umbra_first_year („The Umbra House kitchen rota, stopped nine years ago, has one name on it, four days runni…“); +umb_sc_jhart; Affection viktor +1 (Made the connection, quietly)
  - „Keep it to yourself for now.“
- Auswahl [Option „"I'm coming in."“ › Option „The coat hooks in the hall.“ › wenn !(s.flags || {})[…]
  - „Take one of the jackets down.“ → +umb_took; Affection viktor -2 (Took a jacket off its hook)
  - „Leave them where they are.“
- Auswahl [Option „"I'm coming in."“ › Option „The duel room.“ › wenn !(s.flags || {})[k]]
  - „Read the board. Who was winning?“
  - „Don't even lean over it.“
- Auswahl [Option „"I'm coming in."“]
  - „The kitchen wall.“ (nur wenn !(s.flags || {})[k]) → +umb_sc_k; +umb_sc_rota_seen
  - „The common room.“ (nur wenn !(s.flags || {})[k]) → +umb_sc_c
  - „The coat hooks in the hall.“ (nur wenn !(s.flags || {})[k]) → +umb_sc_h
  - „The duel room.“ (nur wenn !(s.flags || {})[k]) → +umb_sc_d
  - „Go upstairs.“
- Auswahl [Option „"I'm coming in."“]
  - „"Lift it off its hinges."“ (nur wenn !(s.flags || {})[k]) → +umb_sc_hinge; +umb_hinges_oiled
  - „"Who has the key?"“ (nur wenn !(s.flags || {})[k]) → +umb_sc_key
  - „Put your hand on the pale patch.“ (nur wenn !(s.flags || {})[k]) → +umb_sc_palm
  - „"Leave it. For tonight."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_sc_done
- Rowan erfährt viktor_x_scullery („He gets into Umbra House by a loose scullery shutter behind the house, through a gap in t…“)
- Affection viktor +1 (Kept watch)

**Figuren (Anzahl Redezeilen):** viktor (17)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_sc_done` → Logik in 58-arc1-inside.js
- `umb_lookout` → `umb_ghost_watch` (Tag 22, „Geisterwache auf dem Quad“), `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“), Logik in 58-arc1-inside.js
- `umbra_entered` → `umb_tired` (Tag 9–22, „Wie eine gebrauchte Socke“), `umb_ed_two` (Tag 16–18, „Eds Expedition zum Zaun“), `umb_ghost_watch` (Tag 22, „Geisterwache auf dem Quad“), `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“), Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js, +1
- `umb_took` → `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
- `umb_saw_room9_door` → `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“)
- `umb_hinges_oiled` → `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“)
<!-- GEN:END -->
