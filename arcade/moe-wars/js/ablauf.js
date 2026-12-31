// MOE WARS: der rote Faden als Generator. Er gibt Wünsche an die Anzeige heraus und bekommt die Antwort zurück:
//   zahl            → so viele Sekunden weiterspielen          { bis: fn }     → weiterspielen, bis fn() wahr ist
//   { ruhe: s }     → Zwischenszene: Kulisse läuft, Steuerung nicht (je = Aufruf je Bild)
//   { dialog: id }  → Szene aus story.js                       { titel, unter } → Einblendung, blockiert nicht
//   { geschafft: n } → Stufe n (ab 0) besiegt, die nächste wird frei
//   { wahl: [ids], von: [i, n] } → Verbesserung wählen, Antwort = id        { stand }       → Speicherpunkt am Stufenanfang     { sieg: true } → Abspann
import { B, H, DT } from './spiel.js';
import { STUFEN } from './level.js';
import { BOSSE } from './bosse.js';
import { UPGRADES, ziehe } from './upgrades.js';

function* auftritt(s, id, y, szene) {
  s.raeume(); yield { musik: null }; yield 1.6;
  s.gegner = []; const b = s.boss(id); const y0 = b.y;
  yield { ruhe: 1.5, je: (t) => { b.y = y0 + (y - y0) * (1 - (1 - Math.min(1, t / 1.4)) ** 3); b.t += DT; } };
  yield { dialog: szene }; yield { musik: BOSSE[id].musik };
  yield { titel: b.name, unter: null, boss: true }; b.wecke();
  return b;
}
function* sturzHerzen(s, b, dauer = 1.6) {     // besiegt: Herzen blühen überall an der Figur auf
  s.raeume(); let n = 0;
  yield { ruhe: dauer, je: () => { if (++n % 6 === 0) { const [dx, dy, r] = b.kreise[n / 6 % b.kreise.length]; s.bluehen(b.x + dx + s.zwischen(-r, r), b.y + dy + s.zwischen(-r, r), b.herz); s.melde('bluete'); } b.blitz = n % 10 < 5 ? .05 : 0; } };
  b.blitz = 0;
}
function* abgang(s, b, vx, vy, dauer = 1.3) { yield { ruhe: dauer, je: () => { vx *= 1.04; vy *= 1.04; b.x += vx * DT; b.y += vy * DT; b.t += DT; } }; b.weg = true; s.bosse = s.bosse.filter(o => o !== b); }
function* verbesserung(s, von) { const w = ziehe(s); if (!w.length) return; const id = yield { wahl: w, von }; UPGRADES[id].tu(s.werte, s.spieler); s.melde('upgrade'); }

/** vorwahl: Wer weiter hinten einsteigt, wählt erst die Verbesserungen, die er bis dahin bekommen hätte. */
export function* ablauf(s, ab = 0, vorwahl = false) {
  if (vorwahl) for (let i = 1; i <= ab; i++) yield* verbesserung(s, [i, ab]);
  for (let n = ab; n < STUFEN.length; n++) {
    const st = STUFEN[n];
    s.himmel = n >= 4 ? 1 : 0;
    yield { stand: n }; yield { musik: st.musik };
    yield { titel: 'Stage ' + (n + 1), unter: st.name }; yield 1.4;
    s.starteWellen(st.wellen);
    yield { bis: () => s.wellenFertig && (s.gegner.length === 0 || s.wellen.uhr > st.dauer + 9) };
    s.wellen = null;
    const b = yield* auftritt(s, st.boss, ['mary', 'monami'].includes(st.boss) ? 102 : 86, 'vor_' + st.boss);
    if (st.boss === 'mary') {
      yield { bis: () => b.lp <= b.lpMax * .5 };
      if (!b.besiegt) {                        // bedrängt: Mini und Magenta kommen dazu
        s.raeume(); b.wach = false; b.unverwundbar = b.harmlos = true;
        const mi = s.boss('mini', { gast: true, x: -40, y: 100 }), ma = s.boss('magenta', { gast: true, x: B + 40, y: 100 });
        yield { ruhe: 1.3, je: (t) => { const k = 1 - (1 - Math.min(1, t / 1.2)) ** 3; mi.x = -40 + 150 * k; ma.x = B + 40 - 150 * k; b.x += (B / 2 - b.x) * DT * 3; mi.t += DT; ma.t += DT; b.t += DT; } };
        yield { dialog: 'hilfe_mary' };
        s.gegner = []; mi.wecke(); ma.wecke(); b.wecke();
      }
    }
    yield { bis: () => b.besiegt };
    yield { musik: null };
    yield* sturzHerzen(s, b, st.boss === 'mary' ? 3 : 1.6);
    for (const o of s.bosse) if (o !== b) { o.besiegt = o.unverwundbar = o.harmlos = true; }
    yield { dialog: 'nach_' + st.boss };
    if (st.boss === 'monami') { yield* abgang(s, b, 0, 60, 1.6); s.holeHelferin(); s.helferin.x = b.x; s.helferin.y = H + 40; yield { titel: 'Monami joins you!', unter: 'White hearts and Cute Birds fight at your side.' }; yield { ruhe: 1.6 }; }
    else if (st.boss === 'magenta') {
      // ── Monia: keine Stufe, sie platzt herein, um Magenta zu „retten“ ──
      const m = s.boss('monia', { x: -50, y: 200, ramme: true, dir: 0 }); s.melde('ramme');
      let naechste = 0;
      yield { ruhe: 1.1, je: (t) => { m.x += (b.x - 58 - m.x) * DT * 5; m.y += (b.y + 14 - m.y) * DT * 5; m.t += DT; if (t > naechste && t < .8) { naechste = t + .06; s.flamme(m.x - 14, m.y, .9); } } };
      m.ramme = false;
      yield { dialog: 'vor_monia' }; yield* abgang(s, b, 130, -70, 1.1);
      yield { musik: BOSSE.monia.musik }; yield { titel: m.name, unter: null, boss: true }; s.flammen = []; m.wecke();
      yield { bis: () => m.besiegt };
      yield { musik: null }; m.ramme = false; yield* sturzHerzen(s, m, .9);
      yield { ruhe: .8, je: () => { m.x += (B / 2 - m.x) * DT * 4; m.y += (120 - m.y) * DT * 4; m.t += DT; } };
      yield { dialog: 'nach_monia' };
      // ihr „cooler Abgang“: sie trudelt aus dem Himmel, in den sie nie gehörte
      let v = -150, spur = 0; m.ramme = true; s.melde('sturz');
      yield { ruhe: 2.1, je: (t) => { v += 330 * DT; m.y += v * DT; m.x += 26 * DT; m.dir = Math.floor(t * 9) % 8; m.t += DT; spur -= DT; if (spur <= 0 && m.y < H) { spur = .07; s.flamme(m.x, m.y, .7); } } };
      s.bosse = []; s.melde('aufprallFern');
      yield { ruhe: 2.6, je: (t) => { s.himmel = Math.min(1, t / 2.4); } }; s.himmel = 1;
      yield { dialog: 'himmel_pink' };
    } else if (st.boss !== 'mary') yield* abgang(s, b, b.x < B / 2 ? -90 : 90, -60);
    yield { geschafft: n };
    if (n < STUFEN.length - 1) { s.spieler.herzen = Math.min(s.werte.herzen, s.spieler.herzen + 1); yield* verbesserung(s); }
    yield 1;
  }
  yield { musik: 'win' }; yield { sieg: true };
}
