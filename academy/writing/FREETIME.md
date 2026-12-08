# Freetime-Gespräche: Regeln für alle Figuren

> Lesen, wenn du Freetime schreibst: Gespräche, die Rowan in der freien Zeit mit einer Figur auf der Karte führt. Davor: README.md, STYLE.md, die `profile.md` und `freetime.md` der Figur. Briefing: `node academy/tools/writing/brief.js --freetime <figur> --day N`.

## Ziel

Jede Klassenkameradin und jeder Klassenkamerad (37 Figuren, `writing/characters/`) soll in der Freetime **für jede Phase, jede Affection-Stufe und die wichtigsten Wissensstände** eigene Zeilen und eigene Dialogoptionen haben. Die Figur soll sich über die Wochen verändern, auf Rowans Nähe reagieren und auf das, was er über sie weiß. Dabei soll sie nichts wiederholen und nichts zurücknehmen.

Das ist ein Raster, kein Kreuzprodukt. „Jeder Tag × jeder Wissensstand × jede Stufe“ als eigene Szene wäre nicht schreib- und nicht wartbar. Stattdessen gilt:

| Achse | Werte | Umsetzung im Code |
|---|---|---|
| **Phase** | Woche 1 nach Stufen des Motors (`post_placement`, `evening1`, `day2`, `classes`, `club_fair`, `bonfire`, `town`, `beach`, `tod`), dann Woche 2 (Tag 8–14), Woche 3 (15–21), Woche 4 (22–26) | eigene Szene `talk_<id>_<stufe>`; Wochen 2–4 laufen im Motor alle unter `week2` → Zeilen und Optionen mit `when: (s) => s.day >= 15` usw. |
| **Affection-Stufe** | 0 Stranger (≤25), 1 Friendly (≤50), 2 Friend (≤75), 3 Trusted (≤100) | `BONDV("<id>", n)` als `when`, `BOND(s, "<id>")` in Textfunktionen (`05-helpers.js`) |
| **Wissenstore** | 2–5 Schlüsselfakten je Figur (Akte, Abschnitt „Wissenstore“) | `KNOWS(s, "<fakt>")`, `HEARD(s, "<figur>", "<fakt>")`, Flags |
| **Ort** | Heimatort der Stufe + Ortsfassungen `talk_<id>_<stufe>@<ort>` | `STORY.talkAt`, `talkHome` (`06-talk.js`, `99-talk-route.js`), prüfen mit `node academy/tools/talkplaces.js` |

**Mindestziel je Figur und Phase:** eine Grundszene der Stufe. Darin je Affection-Stufe mindestens **eine eigene Zeile** oder Begrüßung und ab Friendly **eine eigene Dialogoption**, die es vorher nicht gab. Dazu **4–8 Zeilen im Zeilenvorrat** für Wiederholungsbesuche, gestaffelt nach Tageszeit, Stufe und Wissen. Die Abdeckungstabelle in `freetime.md` zeigt, was fehlt.

## Was Stufen bedeuten (für alle gleich, im Detail je Figur in `profile.md`)

| Stufe | Haltung | Was die Figur anbietet | Typische neue Optionen für Rowan |
|---|---|---|---|
| Stranger | höflich, vorsichtig oder gleichgültig, je nach Figur | Smalltalk, Lage, Hinweise („usually …“) | sich vorstellen (nur wenn nicht `met_`), nach dem Deck fragen, herausfordern |
| Friendly | erkennt ihn, erinnert sich an Gemeinsames | kleine Geschichten, Meinungen über andere | eine Gegenfrage, ein Insider, ein kleiner Gefallen |
| Friend | sucht seine Gesellschaft, neckt, vertraut Alltägliches an | Persönliches (Familie, Herkunft), Bitten um Hilfe | Nachfragen zu Persönlichem, Trost, ehrliche Meinung |
| Trusted | lässt Schutz fallen | tiefe Fakten (in der Akte „tief“) **nur, wenn die Bibel es zulässt** | Geheimnis ansprechen, Konflikt austragen, Versprechen |

Romanceable Figuren haben darüber hinaus `system.ROMANCE_STAGES`. Romantik läuft über ihre Stränge (42b und folgende), nicht über beiläufige Freetime-Zeilen.

## Regeln

1. **Nie wiederholen.** Jede Stufen-Szene hat ein `_seen`-Flag (`talk_<id>_<stufe>_seen`); beim zweiten Ansprechen kommt eine kurze Zeile oder der Vorrat. Kein Fakt, den Rowan **sicher** weiß, wird neu erzählt (Akte: „Was Rowan … erfahren kann“, `state.js`).
2. **Keine zweite Vorstellung.** Vorstellung nur, wenn `met_<id>` fehlt; sonst Wiedersehen.
3. **Frühere Entscheidungen zeigen.** Jede Phase prüft die Flags der Figur aus Story-Szenen der Zeit davor (Akte: „Flags rund um …“). Ein Beispiel: Hat Rowan Viktors Seil gehalten (`umb_rope_yes`), klingt Viktor in Woche 2 anders als ohne. Mindestens eine Zeile je wichtigem Flag.
4. **Wissen ist ein Tor, kein Plauderstoff.** Tiefe Fakten (Geheimnis, Angst, Wunsch) nur ab der passenden Stufe und nie beiläufig. Was Rowan neu erfährt, bekommt `LEARN` und einen Eintrag im Wissenskatalog.
5. **Affection sparsam und begründet.** Freetime-Optionen geben meist +1, selten +2, für Taktloses −1 bis −2, immer mit Grund (`AFF(id, n, "why")`). Je Stufen-Szene höchstens einmal. Große Sprünge gehören in Story-Szenen.
6. **Lage vor Inhalt.** Ab Tag 2 reden Figuren vor allem über die Lage (Ereignisse, Ladder, Wetter, Karten) und geben dezente Tipps, persönlich nur als eigene Option (Kopfkommentar `93-talk-g1.js`). Kalendertermine stammen aus `calendar.EVENTS`; Ortsangaben immer mit „usually“.
7. **Ort und Zeit stimmen.** Eine Zeile, die nur an einem Ort stimmt, braucht `STORY.talkHelp.at_(id, "ort")` oder eine Ortsfassung. Zeilen über die Fähre nur mit `ABOARD`/`FMET`.
8. **Neue Zeilenvorräte einheitlich.** Die Gruppen nutzen bisher unterschiedliche Formen (`P_<ID>`/`POOL(id, …)` in g1/g2, `POOL.<id>` + `SMALL` in g3, `SMALL.<id>` in g4). Erweitere den vorhandenen Vorrat der Figur in ihrer Form; `sync.js` liest alle drei. Bedingungen als `{ when: …, t: … }`.
9. **Akte nachziehen.** Nach jeder Freetime-Arbeit: `sync.js` laufen lassen (aktualisiert die Abdeckung) und von Hand in `profile.md` „Kontinuität“ und „Wissenstore“ ergänzen, in `freetime.md` „Lücken und Ideen“ abhaken.

## Muster

```js
// Stufe und Woche staffeln (im Zeilenvorrat der Figur)
{ when: (s) => s.day >= 15 && BOND(s, "nathan") >= 2, t: "\"Week three! You're basically my brother now. Dom's going to be SO jealous.\"" },
// Wissenstor: nur, wenn Rowan es weiß
{ when: (s) => KNOWS(s, "nathan_6"), t: "\"Page forty of the notebook. Don't laugh. Okay, laugh a LITTLE.\"" },
// Neue Option ab Friend, mit Folge
{ text: "\"Tell me about your brothers.\"", when: BONDV("nathan", 2), steps: [ /* … */ LEARN("nathan_x_brothers"), AFF("nathan", 1, "Asked about home") ] }
```
