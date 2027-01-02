// THE PIXEL CUP: EIN KÄMPFER = EIN ORDNER. Dies ist die Beschreibung aller Felder und Haken; die Datei enthält keinen Code und wird nirgends geladen. Ablauf und Regeln für neue Kämpfer: arcade/the-pixel-cup/CLAUDE.md.
// Anlegen: node arcade/the-pixel-cup/tools/neu.mjs <id> "<voller Name der Karte>"   →  ein sofort spielbarer Rohling mit geliehenen Blättern, den man Stück für Stück ersetzt.
// id: nur Kleinbuchstaben a–z. Eigene Namen (Listen, Klänge, Effekte) beginnen mit der id (zoraPfeile, zoraKnistert, fx-zora-netz), damit zwei gleichzeitig gebaute Kämpfer sich nie in die Quere kommen.
// Braucht dein Kämpfer etwas, wofür es keinen Haken gibt: einen NEUEN, allgemeinen Haken in kampf.js, cpu.js oder bild.js ergänzen (nie `f.id === 'zora'` dort), hier eintragen und tools/unveraendert.mjs laufen lassen.
//
// ── daten.js ── nur Zahlen, Texte, kleine Rechnungen; KEINE Importe
//   held        name, voll, lp (Vielfaches von 10), musik (public/music/bgm_<musik>.ogg), passiv [Name, Text], faehig { w, a, s, d }, je { name, art: 'physisch' | 'magisch', vor, nach, treff?, schaden, text, … eigene Werte }.
//               Steht in kampf.js/helden.js erklärt. Ein Paar [anfangs, am Ende] mischt `mische` (helden.js), wenn `werte` in kern.js das will (Ida).
//   skins       { 'name-des-skins': 'Name des Skins' } wie in data/skins.json; alle Skins des Heroes müssen dabei sein
//   koerper     gewicht 'leicht' | 'mittel' | 'schwer', schwebt (Pixel über dem Boden, 0 = läuft), gang ('lauf' oder 'flug': so heißt sein Blatt)
//               wurfhoehe (wie hoch ein Wurf ihn trägt, 14) · wummst (Staub beim Aufschlag) · wehrlos ('s': beim Ausholen dieser Taste bricht JEDER Treffer ab) · schleifen (Ladeschleifen zählen bei jeder Taste zur Gesamtlänge, sonst nur bei S)
//               hoehe(f, p) zusätzliche Höhe während einer Bewegung, p = 0..1 innerhalb des Teils · wurzelt (lässt sich nicht umwerfen) · lockt [Vorrang, Umkreis] (Diener, auf die Gegner gern losgehen)
//   extra       weitere Bewegungen mit eigenem Blatt ('los', 'falter'); sie zählen als Aktion · gleich: davon die, die mit jedem Skin gleich aussehen · zusatz: weitere Blätter mit vollem Namen
//   diener      Beschworenes: Name → { koerper, bewegungen }; es ist eine echte Figur in k.diener mit `herr`
//   ausfall     Tempo des kleinen Ausfallschritts bei D (80) · arm: so weit dreht sich D zum Ziel (38) · biegt { w: 170 }: diese Tasten biegen sich für den Spieler leicht zum Gegner, so weit entfernt er stehen darf
//   effekte     seine Blätter sprites/fx-<name> (ohne fx-) · klaenge { name: ['klang aus MOE Wars', laut, Tonhöhe] | { spiel: 'klang aus public/sounds', volume, rate } }
//   farbteile   { look: { was: [Farbton von, bis] | 'grau' | 'haut', ohne: ['crimson'], umriss? } } nur, wenn die Recolors das Falsche umfärben (recolor.js)
//   raeumt      ['d', 34]: womit und wie weit die CPU fremde Felsen wegräumt · stoert [Startup, Reichweite] oder (d) => […]: womit die CPU am schnellsten jemanden beim Aufladen stört
//   labor       weite { taste: [von, bis, erlaubter Abstand quer] }, platz { taste: Wunschabstand }, mos? (Spielweisen, die für ihn anders aussehen), dreh? (tools/labor.mjs)
//
// ── kern.js ── was er tut; zeichnet nicht, läuft in Node. k = Kampf, f = er, a = Opfer
//   schlag      { w, a, s, d (und extra) }: (k, f, dx, dy, T) => …  im Augenblick des Schlags; (dx, dy) = Richtung, T('w') = Schaden aus daten.js
//               Bausteine: k.andere(f) alle Gegner · k.erreichbar(f, x, y, r) im Umkreis und nicht hinter einem Fels · k.trifft(a, schaden, [vx, vy], 'treffer' | 'schleudern' | 'wackeln', dauer) · k.haken(f, a, wie) Nahkampf, erlaubt Nachsetzen
//               k.knall, k.kreuz (Bomben) · treffDinge, dingBei + beschaedige, deckung (objekte.js) · zerstoere (falter.js) · k.zeige(effekt, x, y, { ebene, z }) · k.klang(name, x) · biege, ruecke (zielhilfe.js) · zustaende.js
//   listen      ['zoraPfeile']: k.zoraPfeile = [] je Kampf · welt [[50, (k, dt) => …]]: ein Schritt für alles, was allein weiterläuft; k.wer = Werfer setzen, am Ende k.wer = null. Rang 50 und mehr
//   dauer(k, f, taste, zeit)   Sekunden in der Ladeschleife · beginnt(k, f, taste)   Taste angenommen · schritt(k, f, dt)   jedes Bild · ende(k, f, anim)   Bewegung ausgelaufen
//   verletzt(k, a, n)   er hat n Schaden genommen · amDing(k, f, d)   er stößt an einen Fels · werte(f, taste)   seine Werte hängen von etwas ab · tempo(k, f)   Faktor auf sein Tempo · mildert [[50, (k, a, n) => n]]   ändert Schaden, den JEMAND nimmt (a prüfen!)
//   diener      { name: { denke(k, d, dt), schlag(k, d), stirb(k, d) } }
//
// ── cpu.js ── er als Computergegner, und wie ALLE anderen auf ihn reagieren. c = die CPU (cpu.js), f = ihr Ziel, wie sie es sieht (verzögert!)
//   waehle(c, f)   → [taste, richtung] oder null; c.besteRichtung, c.linie, c.offen(f), c.laedt(f), c.nah > c.zoegern (Nahkampf), c.trupp(r), ich.abbruch (getroffen: nachsetzen)
//   naehe          Wunschabstände, aus denen seine Laune wählt: Liste oder (c, f) => Liste · dran: Abstand, wenn der Feind offen ist · nahkampf, pause, stoerer: siehe Vorbilder
//   zuerst(c, f)   → [x, y]: vorher dorthin (Setts Staub) · ort(c, f)   → [x, y]: eigener Platz (Karians Deckung) · eigen(c, f, dt, aus)   übernimmt ganz (Beato als Falter) · bleibt(c, f, laedt)   läuft jetzt nicht weg · teuer(c, drauf)
//   FÜR DIE ANDEREN:   warnt(c, f, h)   er holt aus: h.flieh(f.x, f.y, c.weite(f, radius, f.seit)), frühestens nach c.reaktion · gefahren [[50, (c, h) => …]]   vor seinen Geschossen und Flächen ausweichen (c.weicheAus, c.geahnt(ding, Chance), c.harmlos(ding), h.sichtbar(liste))
//                  sanfte   wie gefahren, aber nur nebenbei · laedt(c, f)   er lädt etwas Großes: stören! (mit c.schafftEs(f, vor) nur, wenn es noch reicht) · eilt: dann auch hinlaufen
//                  pauseGegen   Faktor auf die Ruhe zwischen zwei Aktionen gegen ihn (kleiner = man geht entschlossener auf ihn los)
//                  naeheGegen   Liste oder (c, f) => Liste: aus diesen Abständen kämpft man gegen IHN am besten (c.ich.id = wer) · zeigt(f)   zusätzliche Dinge, die man ihm ansieht · reiz   Aggro zu dritt und zu viert (ziele.js)
//
// ── bild.js ── Anzeige. B = Bild (bild.js): B.zelle, B.ellipse, B.ton, B.g
//   symbole     { w, a, s, d }: ({ S, M, g, fx, fig, look }) => …  34 × 34; fig(bewegung, teil, richtung, x, y) zeichnet ihn, fx(name, bild, x, y) einen Effekt
//   unter / ueber (B, f, x, y, reihe, k)   Ebenen hinter und vor ihm · reihe(f), versatz(f) · boden / schatten / oben (B, k) · mitte(B, k) → [[y, zeichne], …] nach Tiefe sortiert · effekt(B, e) → true, wenn er es gezeichnet hat; e.weg = true, wenn es vorbei ist
//   diener      { bild(B, d), darueber(B, d) } · marke(S, f, x, y)   Zeichen neben den HP
//   vorfuehrung (Auswahlschirm)   blick { taste: richtung }, fern { taste: Abstand des Partners }, wartet [Listen, bis zu deren Leerwerden er stehen bleibt], vorher(p, t), beginnt(p, t), takt(p, dt), gegenueber(kampf, ziel)
//
// ── tools/kaempfer/<id>.py ── Sprites, Skins, Porträts, eigene Effekte, PixelLab-Texte (Muster und Erklärung: sett.py)
// ── test/pixel-cup-<id>.test.js ── Standardprüfung und eigene Tests (Muster: pixel-cup-sett.test.js)
