---
id: q_ashton_garden
title: A Yellow Rose III – Im Pfarrgarten
day: 9-60
time: 
block: Ort
strand: side
duty: skippable
thread: quest-ashton
covers: [q_ashton_garden]
status: neu
---

# A Yellow Rose III – Im Pfarrgarten

## Kurzfassung
Rowan bindet das Tor des Pfarrgartens auf. Drei Rosen, keine blüht: die Hundsrose am Tor, ein roter Rambler über dem Eisenbogen, ein fast dornenloser Kletterer an der Südmauer. Falsche Wahl kostet zehn Minuten. Am Kletterer findet er einen bewurzelten Absenker mit einer dicken Knospe, topft ihn ein und stellt ihn auf die Mauerkrone in die Sonne.

## Festgelegt
- Stelle „The vicarage garden“ am Tor (church_hill, Kachel 64/12, Tor links vorn; der Garten liegt nördlich hinter dem Pfarrhaus, Kacheln 63–68 × 8–11 gesperrt; Gegenlesen 11.12.2026: vorher stand er hinter dem Nachbarhaus und ließ sich durchlaufen), ab Stufe 2 von der Quest angeboten (STORY.vicarage.claim); nachts (vor sechs, ab neun) nur der Blick über die Mauer.
- Hundsrose gleich innen am Tor: Hagebutten wie an der Kirchhofmauer (mit Ezekiels Spur: „Ezekiel said pink.“). Rambler: verblühte Blüte, neue Knospe dunkelrot.
- Der Kletterer hat auf ganzer Länge zwei Dornen „the size of a fingernail clipping“. Tontöpfe und eine alte Kelle liegen innen am Tor. Der Topf steht auf der Krone der Südmauer, von außen nicht zu sehen (Sprite).
- `STORY.vicarage.pot()`, Stufe 3. Ab jetzt weiß Ashton es spätestens am nächsten Tag von Nell (Gerücht, Quelle „nell“), falls er es nicht schon aus der Maison weiß.

## Ton
Ruhig, Hände in der Erde; Rowan allein im Garten.

## Offene Fäden
- Die Knospe (q_ashton_pot), Nell (q_ashton_nell_news).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~389 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ashton_garden` — 71-q-ashton.js:249 · ~389 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Try the briar by the gate.“ (nur wenn !(s.flags || {})[k]) → +q_ashton_p_briar
  - „Try the rambler on the arch.“ (nur wenn !(s.flags || {})[k]) → +q_ashton_p_arch
  - „Try the climber on the far wall.“
  - „Leave it for today.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- vicarage_pot 
- set q_ashton_rumor

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
