---
id: fd_sign
title: Anmeldung an den hinteren Tischen
day: 26
time: "18:30"
block: Friday Night Draft
strand: spine
duty: skippable
thread: friday-draft
covers: [fd_sign]
status: ok
---

# Anmeldung an den hinteren Tischen

## Kurzfassung
Am Freitagabend sind die hinteren Tische der Sleeve & Binder zu zwei langen Reihen geschoben. Dex lost die Pods aus einem Würfelbeutel aus, Mika sitzt als Judge mit Tasse und Pfeife auf dem Hochstuhl, Nathan hat Rowan „emotionally“ einen Platz frei gehalten. Rowans Pod: Nathan, Inya, Tomi, Kenji und drei Stadtleute.

## Festgelegt
- Auslöser: erster Klick auf den Draft-Tisch an Tag 26 (fnd.js, vor dem Anmeldefenster). Setzt `fd_sign_seen`.
- Dex: „Pay at the counter, names in the bag. Eight to a pod. … nobody swaps seats to sit next to their girlfriend. That means you, table four.“ Mikas Tasse: WORLD'S OKAYEST JUDGE. Mika: „If it's a dumb question, raise it higher. I'm sleepy and I'll need the help.“
- Der Pod (Bibel AGENDA 26): Nathan, Inya (Hasen-Schlüsselanhänger, Kinn auf der Faust), Tomi (Preisbinder), Kenji (Kopfhörer um den Hals, schaut nicht auf) und drei Stadtleute: Hob (alter Fischer mit Glasauge), Ola (Straßenmusikerin in geflickter Latzhose), Laszlo (Mann in Weste, Ring an jedem Finger, mischt sehr schnell).
- Mit `team_pick` (Battle Team) hat Kenji den Abend schon als Training eingetragen („Dom checks.“). Inya-Route: Sie zieht ihm wortlos den Stuhl neben sich heraus.
- Eintritt 150 SC, 48 Karten bleiben; der Abend selbst (Draft, Deckbau, drei Runden, Preise) läuft in fnd.js. Ohne 150 SC: „The rail it is, then.“
- Mit `fd_eve_find`: genug Geld → Nathan „You FOUND it? … Was it Tomi?“; zu wenig → „You didn't find it.“ … „The rail's better anyway.“ (O-029).

## Ton
Belebt, ein wenig verschwitzt-gemütlich (Neonröhren, verschüttete Limo); Dex und Mika als trockene Hausherren, Nathan als Lautsprecher.

## Offene Fäden
- Ergebnis der Runden steht in fnd.js (Nathan verliert gegen Inya und Hob, gewinnt höchstens eine).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~416 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `fd_sign` — 55b-friday-draft.js:113 · ~416 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `fd_eve_find` ← `fd_eve_nathan` (Tag 25, „Nathan am Vorabend des Drafts“) [wenn !RICH(s) › Option „"I'll find it somehow."“]
- `team_pick` ← `bt_induction` (Tag 23–26, „Aufnahme ins Battle Team“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +fd_sign_seen

**Figuren (Anzahl Redezeilen):** nathan (3), dex (1), inya (1), kenji (1), mika (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
