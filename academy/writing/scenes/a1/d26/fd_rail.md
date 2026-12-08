---
id: fd_rail
title: Vom Geländer aus zusehen
day: 26
time: "19:00"
block: Friday Night Draft
strand: spine
duty: branch
thread: friday-draft
covers: [fd_rail]
status: ok
---

# Vom Geländer aus zusehen

## Kurzfassung
Spielt Rowan nicht mit, sieht er vom Geländer an der Rückwand kostenlos zu: Nathan draftet laut und schlecht und hat den Spaß seines Lebens, verliert gegen Inya und den Fischer Hob, gewinnt die dritte Runde aus Versehen und steigt auf den Stuhl. Mika entscheidet zweimal, ohne aufzustehen.

## Festgelegt
- Nur am Tag 26, wenn Rowan zusieht statt zu spielen (fnd.js `watch`). Setzt `fd_railed` (liest `fd_walk`).
- Nathan: „I GOT A FOIL. Is it good? It's purple. … Kenji, is purple good.“ Kenji draftet in völligem Schweigen, Tomi preist jedes Pack laut aus „like an auctioneer at a very small auction“.
- Runde 1: Nathan gegen Inya, elf Minuten; Inya schüttelt ihm die Hand und sagt etwas, worüber er lacht. Runde 2: gegen Hob („plays like the tide: slowly, and then all at once“), Nathan verliert und bittet um ein Foto. Runde 3: Nathan gewinnt, niemand weiß wie; auf dem Stuhl: „THAT'S A TITLE. … One and two is a TITLE where I come from!“ – Dex: „Get off the chair.“ Nathan geht also 1–2 aus dem Abend.
- Mika entscheidet zweimal vom Hocker, einmal in unter drei Sekunden: „No. The Potion goes first. ...Yes, I'm sure. I'm always sure. Play on.“
- Rowans Schlussgedanke: „Next Friday I'm at the table, not the rail.“ Danach läuft automatisch `fd_walk`.

## Ton
Zuschauerperspektive, komisch und warm; Nathans Begeisterung trägt alles.

## Offene Fäden
- Nathans „story he will tell until Christmas“ (das Foto mit Hob).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~297 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `fd_rail` — 55b-friday-draft.js:127 · ~297 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +fd_railed

**Figuren (Anzahl Redezeilen):** nathan (2), dex (1), mika (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `fd_railed` → `fd_walk` (Tag 26, „Heimweg mit Nathan“)
<!-- GEN:END -->
