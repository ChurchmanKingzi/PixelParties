// THE PIXEL CUP, Kern: wie stark ein Computergegner spielt (Spielgestalter 2.1.2027). Je CPU einzeln einstellbar (Auswahlschirm). Zeichnet nicht und läuft in Node.
// REGEL: Die Stufe ändert nur, wie gut die CPU spielt, nie Werte: Schaden, HP, Tempo und Zeiten sind für alle gleich. `hard` ist die CPU, mit der die Labore die Balance messen, und rechnet ohne jeden Fehler;
// dort darf hier nichts einen Zufallswert ziehen (Test „Hard rechnet wie ohne Stufe“). Sie gilt von selbst für neue Kämpfer, weil alles an gemeinsamen Stellen der CPU sitzt (cpu.js).
//   reaktion  Sekunden, bis er etwas wahrnimmt            pause     Ruhe zwischen Angriffen (mal)         zoegern   zusätzliches Zögern im Nahkampf (Sekunden)
//   acht      bemerkt Geschosse und Bomben (mal)          radius    so verschätzt er sich bei Gefahrenradien [von, bis] (mal), je Bombe bzw. je Aufladen neu
//   daneben   so viele Pixel liegt seine Vorstellung vom Ort des Ziels daneben (wandert)                  kombo     setzt nach einem Treffer nach (Anteil)
//   stoert    nutzt es, wenn jemand lange ausholt         wirr      Zufall bei der Zielwahl zusätzlich
export const STUFEN = {
  easy: { name: 'Easy', reaktion: .45, pause: 4.5, zoegern: .45, acht: .4, radius: [.3, .85], daneben: 10, kombo: .2, stoert: false, wirr: .5 },
  medium: { name: 'Medium', reaktion: .34, pause: 1.5, zoegern: .14, acht: .7, radius: [.6, 1.1], daneben: 7, kombo: .55, stoert: true, wirr: .2 },
  hard: { name: 'Hard', reaktion: .25, pause: 1, zoegern: 0, acht: 1, radius: null, daneben: 0, kombo: 1, stoert: true, wirr: 0 },
};
export const STUFENFOLGE = Object.keys(STUFEN);
