// THE PIXEL CUP, Kern: Zustände, die JEDER Kämpfer einem anderen anhängen kann. Zeichnet nicht und läuft in Node. Wer neue Mechaniken baut, sieht ZUERST hier nach, damit dieselbe Sache nicht zweimal verschieden entsteht:
//   Tempo ändern (verlangsamen, festsetzen, beschleunigen)   `bremse(k, a, 'netz', .5, 2)`          hier
//   stumm (keine Magie)                                       `verstumme(k, a, 1.5)`                sett.js        blind   `a.blind` / `a.blindfrei`, siehe sett.js
//   in ein Kätzchen verwandeln                                `verwandle(k, a, 1)`                  falter.js
//   betäuben, umwerfen, taumeln                               `k.trifft(a, schaden, stoss, 'wackeln' | 'schleudern' | 'treffer', dauer)`      kampf.js
//   Schaden ohne Rückstoß (Stich, Gift, Brand)                `k.zieheAb(a, n, von)`                kampf.js
// REGEL: Ein Zustand braucht ein Zeichen, das man an der Figur sieht, einen Klang und ein Ende, und danach ist man kurz davor sicher (sonst hält man jemanden endlos darin fest).
/** Tempo von a für `dauer` Sekunden mal `mal` (0 = steht fest, .5 = halb so schnell, 1.3 = schneller). name: je Ursache einer; derselbe Name erneuert sich, verschiedene multiplizieren sich. Rückgabe: gewirkt? `frei`: so viele Sekunden danach wirkt derselbe Name nicht noch einmal. */
export function bremse(k, a, name, mal, dauer, frei = mal < 1 ? dauer * .75 : 0) {
  if (a.anim === 'ko' || a.weg || (mal < 1 && (a.schutz > 0 || a.segen > 0))) return false; const T = a.tempi || (a.tempi = {}), q = T[name]; if (q && !(q.rest > 0) && q.frei > 0) return false; T[name] = { mal, rest: dauer, frei }; return true;
}
/** Alles zusammen: So schnell ist er gerade (1 = normal). */
export function tempoVon(a) { if (!a.tempi) return 1; let m = 1; for (const n in a.tempi) if (a.tempi[n].rest > 0) m *= a.tempi[n].mal; return m; }
export const gebremst = (a) => tempoVon(a) < 1;
export function zustaendeSchritt(k, dt) { for (const a of k.alle) if (a.tempi) for (const n in a.tempi) { const q = a.tempi[n]; if (q.rest > 0) q.rest -= dt; else if (q.frei > 0) q.frei -= dt; else delete a.tempi[n]; } }
